/**
 * Abre as duas árvores num navegador sem tela e confere: carregam sem erro, nenhum nó fica inalcançável e cada eco
 * da árvore principal está ligado ao ponto que afeta. Precisa do Playwright (fora das dependências do projeto):
 *   npx -y playwright@1 install chromium   (uma vez)
 *   node scripts/narrativa/verificar_arvores.cjs
 */
const path = require('node:path');
const { chromium } = require('playwright');

const PASTA = path.resolve(__dirname, '..', '..', 'docs', 'narrativa');

async function abrir(navegador, arquivo, conferir) {
  const pagina = await navegador.newPage();
  const erros = [];
  pagina.on('pageerror', (e) => erros.push(e.message));
  pagina.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  await pagina.goto('file://' + path.join(PASTA, arquivo));
  await pagina.waitForTimeout(800);
  const r = await pagina.evaluate(conferir);
  await pagina.close();
  return { ...r, erros };
}

(async () => {
  const navegador = await chromium.launch();
  const principal = await abrir(navegador, 'arvore_narrativa_nocthera.html', () => ({
    nos: Object.keys(byId).length,
    // as partes da ficha de cada NPC (identidade, história...) abrem no painel lateral, não como nós da árvore
    inalcancaveis: Object.keys(byId).filter((k) => !reach.has(k) && !/_(identity|history|dream|fear|contradiction|relations|rel_\d+|destiny)$/.test(k)),
    ecosSoltos: SQ_ECHOES.filter((e) => !byId[e.parent] || !byId[e.parent].kids.includes(byId[e.id])).map((e) => e.id),
  }));
  const secundarias = await abrir(navegador, 'arvore_missoes_secundarias.html', () => ({
    nos: Object.keys(byId).length,
    inalcancaveis: Object.keys(byId).filter((k) => !reach.has(k)),
    missoes: SQ_QUESTS.length,
  }));
  await navegador.close();
  console.log(JSON.stringify({ principal, secundarias }, null, 1));
  const falhou = [principal, secundarias].some((r) => r.erros.length || r.inalcancaveis.length) || principal.ecosSoltos.length || secundarias.missoes !== 60;
  process.exit(falhou ? 1 : 0);
})();
