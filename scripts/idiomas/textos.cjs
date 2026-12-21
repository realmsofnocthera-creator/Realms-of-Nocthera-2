/**
 * Acha no código todo texto que o jogador pode ver, para a tradução. Uso: node scripts/idiomas/textos.cjs [--faltam] [--area=interface|catalogos|historia]
 * Devolve JSON: { area: { arquivo: [chaves] } }. A chave é o texto em português, com {0}, {1}... no lugar dos valores.
 */
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const RAIZ = path.join(__dirname, '..', '..');
const SRC = path.join(RAIZ, 'src');
/** Fora da tradução: o painel do Mestre (só a equipe usa), a prévia, os testes e os próprios dicionários. */
const FORA = /__tests__|^test\/|^idiomas\/|previa|\/mestre\/|mestre\w*\.ts|Mestre\w*\.ts|rules\/(tileset|verificarMapa|objetosDoMapa|mapa)\.ts|editor|Editor|^app\/mestre|Tela\.test|^server\/persistencia|Simulacao|^content\/(identificacao|termos|privacidade|reembolso)/;
/** Os catálogos: nomes e descrições de itens, monstros, habilidades. O resto das regras vai com a interface. */
const CATALOGOS = /^rules\/(habilidades|armasCatalogo|armadurasCatalogo|arvore|loreColecionaveis|emblemas|materiais|classes|races|conquistas|subclasse|bonusDeConjunto|cartas|almas|monster|monstros|equipamentosDos|gemas|afixos|skills|habilidade|runas|statusEffects|elementos|avatars|titulos|bestiario|missoes|maestrias|dragoes|cosmeticos|lojaPaga|raridade|colecion)/;
const areaDe = (f) => (/historia/i.test(f) && !/landing/.test(f) ? 'historia' : CATALOGOS.test(f) ? 'catalogos' : 'interface');

/** Atributos e propriedades que nunca são texto para o jogador. */
const NAO_TEXTO = new Set(['className', 'style', 'src', 'href', 'key', 'id', 'd', 'viewBox', 'fill', 'stroke', 'type', 'role', 'transform', 'background', 'backgroundImage', 'border', 'boxShadow', 'textShadow', 'filter', 'animation', 'fontFamily', 'transition', 'padding', 'margin', 'gridTemplateColumns', 'aspectRatio', 'clipPath', 'maskImage', 'mask', 'cor', 'sombra', 'autoComplete', 'autoCapitalize', 'inputMode', 'data-tutorial', 'preload', 'sizes', 'evento', 'codigo', 'conteudoSecreto', 'allow']);
const juntar = (s) => s.replace(/\s+/g, ' ').trim();
const LETRAS = /\p{L}{2}/u;

function ehTexto(s) {
  if (/^\S+@\S+$/.test(s)) return false;
  if (!LETRAS.test(s.replace(/\{[\w:]+\}/g, ''))) return false;
  if (/^(@\/|\.{1,2}\/|https?:|\/|#[0-9a-f]|data:|url\(|--|var\()/i.test(s)) return false;
  if (/(rgba?\(|gradient\(|calc\(|cubic-bezier|@keyframes|px;|solid #|drop-shadow|translate\(|\bcqw\b|\binset-|flex-|items-center|text-\[|bg-\[|text-shadow|\(\?|\\d|\.webp|\.png|\.mp3|\.ogg|\.mp4)/.test(s)) return false;
  if (/cqw|#[0-9A-Fa-f]{6}|hue-rotate|brightness\(|prefers-reduced|mailto:|^\?|^&\w+=|^[a-z]+:\{|^use client$/.test(s)) return false;
  if (/^[a-z]+(-[\w{}]+)+$|^[a-z-]+\{\d\}(-?\{\d\})*(px|h)?$/.test(s)) return false;
  if (/^[A-Z][a-z]+(-[A-Za-z][a-z]+)?(\.{1,3}|[:!?…])?$/.test(s)) return true; // "Objetivo:", "Forjando...", "Quebra-Gelo"
  if (/[À-ÿ]/.test(s)) return !/^[\p{L}\d-]+-[\p{L}\d-]+$/u.test(s) || /^\p{Lu}/u.test(s);
  if (/^[\w./:-]+$/.test(s)) return /^[A-Z][a-z]+$/.test(s); // id, rota, constante; "Voltar" passa
  if (/^[a-z0-9 :\/.\[\]%-]+$/.test(s)) return / /.test(s) && !/(^| )[a-z]+(-[a-z0-9]+)+( |$)/.test(s) && !/[:\[\]]/.test(s);
  return true;
}

function textosDoArquivo(arquivo, conteudo) {
  const achados = new Set();
  const fonte = ts.createSourceFile(arquivo, conteudo, ts.ScriptTarget.Latest, true, arquivo.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const juntarTexto = (s) => { const k = juntar(s); if (k && ehTexto(k)) achados.add(k); };
  // dentro da tela tudo é texto, até "de" e "faltam" entre dois valores
  const juntarFrase = (s) => { const k = juntar(s); if (LETRAS.test(k.replace(/\{\d+\}/g, '')) && !/[<>;#@]|https?:/.test(k)) achados.add(k); };
  const semLacunaDeNome = (n) => {
    let i = 0;
    return n.head.text + n.templateSpans.map((x) => `{${i++}}${x.literal.text}`).join('');
  };
  /** "dia" em `${n === 1 ? 'dia' : 'dias'}`: a palavra solta que entra numa frase montada. */
  function entraNumaFrase(n) {
    if (!/^[\p{L} -]{2,}$/u.test(n.text)) return false;
    let x = n.parent;
    let escolha = false;
    while (x && (ts.isConditionalExpression(x) || ts.isParenthesizedExpression(x) || (ts.isBinaryExpression(x) && [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken].includes(x.operatorToken.kind)))) { escolha = true; x = x.parent; }
    if (!escolha || !(ts.isTemplateSpan(x) || (ts.isJsxExpression(x) && !ts.isJsxAttribute(x.parent)))) return false;
    for (let a = x; a && !ts.isStatement(a); a = a.parent) if ((ts.isJsxAttribute(a) || ts.isPropertyAssignment(a)) && NAO_TEXTO.has(a.name.getText().replace(/['"]/g, ''))) return false;
    return !/^[a-z]+(-[a-z0-9]+)+$/.test(n.text);
  }
  function ignorar(n) {
    const p = n.parent;
    if (!p) return false;
    if (ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || ts.isLiteralTypeNode(p) || ts.isExternalModuleReference(p)) return true;
    if (ts.isPropertyAssignment(p)) return p.name === n || NAO_TEXTO.has(p.name.getText().replace(/['"]/g, ''));
    if (ts.isJsxAttribute(p)) return NAO_TEXTO.has(p.name.getText());
    if (ts.isElementAccessExpression(p) || ts.isCaseClause(p)) return true;
    if (ts.isBinaryExpression(p) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken].includes(p.operatorToken.kind)) return true;
    if (ts.isCallExpression(p)) return /^(registrarLog|console\.\w+|.*\.(includes|startsWith|endsWith|split|querySelector|getItem|setItem|executarTransacao|collection|doc|where|orderBy)|fetch|createContext|dynamic|require)$/.test(p.expression.getText());
    return false;
  }
  function visitar(n) {
    if (ts.isJsxAttribute(n) && NAO_TEXTO.has(n.name.getText())) return;
    if (ts.isPropertyAssignment(n) && NAO_TEXTO.has(n.name.getText().replace(/['"]/g, ''))) return;
    if (ts.isJsxElement(n) || ts.isJsxFragment(n)) {
      // "Nível {n} de {m}": textos e valores vizinhos são uma frase só na tela
      let frase = '';
      let i = 0;
      const fechar = () => { juntarFrase(frase); frase = ''; i = 0; };
      const temJsx = (x) => { let r = false; const v = (y) => { if (ts.isJsxElement(y) || ts.isJsxSelfClosingElement(y) || ts.isJsxFragment(y)) r = true; else ts.forEachChild(y, v); }; v(x); return r; };
      for (const f of n.children) {
        if (ts.isJsxText(f)) frase += f.text.replace(/\s*\n\s*/g, (q, o) => (o === 0 || o + q.length === f.text.length ? '' : ' ')).replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&apos;/g, "'").replace(/&nbsp;/g, ' ');
        else if (ts.isJsxExpression(f) && f.expression && ts.isStringLiteral(f.expression)) frase += f.expression.text;
        else if (ts.isJsxExpression(f) && f.expression && !temJsx(f)) frase += `{${i++}}`;
        else if (ts.isJsxExpression(f) && !f.expression) continue;
        else fechar();
      }
      fechar();
    }
    if (ts.isStringLiteral(n) && entraNumaFrase(n)) achados.add(juntar(n.text));
    // os arquivos de textos (`rules/textos*.ts`) só têm textos: vale até a palavra solta em minúscula
    if (ts.isStringLiteral(n) && /textos\w*\.ts$/.test(arquivo) && ts.isPropertyAssignment(n.parent) && n.parent.initializer === n && /^[\p{L} ]{2,}$/u.test(n.text) && !NAO_TEXTO.has(n.parent.name.getText())) achados.add(juntar(n.text));
    if (!ignorar(n)) {
      if (ts.isStringLiteral(n) || n.kind === ts.SyntaxKind.NoSubstitutionTemplateLiteral) juntarTexto(n.text);
      else if (ts.isTemplateExpression(n)) juntarTexto(semLacunaDeNome(n));
    }
    ts.forEachChild(n, visitar);
  }
  visitar(fonte);
  return [...achados];
}

function extrair() {
  const areas = { interface: {}, catalogos: {}, historia: {} };
  (function andar(dir) {
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, f.name);
      const rel = path.relative(SRC, p);
      if (FORA.test(rel)) continue;
      if (f.isDirectory()) andar(p);
      else if (/\.tsx?$/.test(f.name)) {
        const t = textosDoArquivo(p, fs.readFileSync(p, 'utf8'));
        if (t.length) areas[areaDe(rel)][rel] = t;
      }
    }
  })(SRC);
  return areas;
}
const dicionario = (area) => JSON.parse(fs.readFileSync(path.join(SRC, 'idiomas/en', `${area}.json`), 'utf8'));

module.exports = { extrair, dicionario, RAIZ };
if (require.main === module) {
  const area = (process.argv.find((a) => a.startsWith('--area=')) ?? '').slice(7);
  const areas = extrair();
  const todos = { ...dicionario('interface'), ...dicionario('catalogos'), ...dicionario('historia') };
  for (const [a, arquivos] of Object.entries(areas)) {
    if (area && a !== area) continue;
    const chaves = new Set(Object.values(arquivos).flat());
    const faltam = [...chaves].filter((k) => !(k in todos));
    console.log(`${a}: ${chaves.size} textos, ${faltam.length} sem tradução, ${faltam.join(' ').split(/\s+/).length} palavras a traduzir`);
    if (process.argv.includes('--faltam')) for (const k of faltam) console.log(`  ${k}`);
  }
}
