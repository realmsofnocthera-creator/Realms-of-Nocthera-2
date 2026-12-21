/**
 * O tradutor do jogo (21/12/2026, pedido do Yuri). O português do código é a fonte e também a chave: o dicionário leva cada texto em
 * português ao texto em inglês. Um texto com valores ("Nível {0}", "Faltam {n} dias") vira um padrão, e o que cai no lugar do valor também
 * é traduzido. Tudo puro: quem lê e escreve na tela é `traduzirTela.ts`.
 */
export type Dicionario = Readonly<Record<string, string>>;

export interface Tradutor {
  /** O texto traduzido; o próprio texto quando não há tradução. */
  traduzir(texto: string): string;
  /** Existe tradução para o texto inteiro (ou para todas as partes dele)? */
  conhece(texto: string): boolean;
}

interface Padrao {
  ancora: string;
  peso: number;
  regex: RegExp;
  /** A mesma frase toda em maiúsculas (botões e títulos em caixa alta). */
  ancoraAlta: string;
  regexAlta: RegExp;
  nomes: string[];
  /** Lacunas seguidas de º: o valor vira ordinal ("{0}º lugar" é "{0} place" no dicionário). */
  ordinais: ReadonlySet<string>;
  saida: string;
}

// "{0}", "{nome}" e "{apelido:edran}" (o nome que cada personagem da História dá ao Guardião)
const LACUNA = /\{([\w:]+)\}/g;
const LIMITE_DO_CACHE = 5000;
const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const juntarEspacos = (s: string) => s.replace(/\s+/g, ' ').trim();
/** A forma em que os textos são comparados: a História chega com aspas curvas e hífens que não quebram (`tipografia.ts`). */
const normalizar = (s: string) => juntarEspacos(s.replace(/\u2060/g, '').replace(/[“”]/g, '"').replace(/[‘’]/g, "'"));
/** Devolve as aspas curvas ao texto traduzido quando o original as tinha. */
const curvar = (s: string) => s.replace(/(^|[\s(\[—–])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s(\[—–“])'/g, '$1‘').replace(/'/g, '’');
const temLetra = (s: string) => /\p{L}/u.test(s);

/** 1 vira "1st", 22 vira "22nd". */
function ordinal(n: string): string {
  const fim = Number(n) % 100;
  return n + (fim >= 11 && fim <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][fim % 10] ?? 'th');
}

/** "1.234,5" vira "1,234.5" e "2,5" vira "2.5"; o que já está no formato inglês fica como está. */
export function numerosEmIngles(s: string): string {
  return s
    .replace(/(\d+)[ºª]/g, (_, n: string) => ordinal(n))
    .replace(/(?<![\d.,])\d{1,3}(?:\.\d{3})+(?:,\d+)?(?![\d.,]*\d)/g, (n) => n.replace(/[.,]/g, (c) => (c === '.' ? ',' : '.')))
    .replace(/(?<![\d.,])(\d+),(\d{1,2})(?![\d.,]*\d)/g, '$1.$2');
}

function criarPadrao(chave: string, saida: string): Padrao | null {
  const literais = chave.split(/\{[\w:]+\}/);
  const ancora = [...literais].sort((a, b) => b.trim().length - a.trim().length)[0];
  const literal = literais.join('');
  if (!temLetra(literal)) return null;
  const nomes: string[] = [];
  const ordinais = new Set([...chave.matchAll(/\{([\w:]+)\}[ºª]/g)].map((m) => m[1]));
  let regex = '^';
  let alta = '^';
  let fim = 0;
  for (const m of chave.matchAll(LACUNA)) {
    const fixo = chave.slice(fim, m.index);
    regex += escapar(fixo) + '(.*?)';
    alta += escapar(fixo.toUpperCase()) + '(.*?)';
    nomes.push(m[1]);
    fim = (m.index ?? 0) + m[0].length;
  }
  const resto = chave.slice(fim);
  return {
    ancora, ancoraAlta: ancora.toUpperCase(), peso: literal.length, nomes, ordinais, saida,
    regex: new RegExp(`${regex}${escapar(resto)}$`), regexAlta: new RegExp(`${alta}${escapar(resto.toUpperCase())}$`),
  };
}

/** Os separadores que o jogo usa para juntar textos prontos; cada parte é traduzida sozinha. */
const SEPARADORES = [/( · )/, /((?<=[.!?…])\s+(?=\p{Lu}|\())/u, /( \| )/, /( — )/, /(: )/, /(; )/, /(, )/, /( \+ )/, /(\s?\/\s?)/, /( \()/];

export function criarTradutor(dicionario: Dicionario): Tradutor {
  const exatos = new Map<string, string>();
  const maiusculos = new Map<string, string>();
  const padroes: Padrao[] = [];
  for (const [chave, valor] of Object.entries(dicionario)) {
    const k = normalizar(chave);
    exatos.set(k, valor);
    if (!maiusculos.has(k.toUpperCase())) maiusculos.set(k.toUpperCase(), valor);
    if (k.includes('{')) {
      const p = criarPadrao(k, valor);
      if (p) padroes.push(p);
    }
  }
  // o padrão mais específico (mais texto fixo) ganha
  padroes.sort((a, b) => b.peso - a.peso);

  const cache = new Map<string, string | null>();

  function porPadrao(s: string, nivel: number, alta: boolean): string | null {
    for (const p of padroes) {
      if (!s.includes(alta ? p.ancoraAlta : p.ancora)) continue;
      const m = (alta ? p.regexAlta : p.regex).exec(s);
      if (!m) continue;
      const valores = new Map<string, string>();
      p.nomes.forEach((n, i) => {
        const v = m[i + 1];
        valores.set(n, p.ordinais.has(n) && /^\d+$/.test(v) ? ordinal(v) : buscar(v, nivel + 1) ?? numerosEmIngles(v));
      });
      const saida = p.saida.replace(LACUNA, (t, n: string) => valores.get(n) ?? t);
      return alta ? saida.toUpperCase() : saida;
    }
    return null;
  }

  function porPartes(s: string, nivel: number): string | null {
    for (const sep of SEPARADORES) {
      const partes = s.split(sep);
      if (partes.length < 3) continue;
      let achou = false;
      const saida = partes.map((parte, i) => {
        if (i % 2 === 1 || !temLetra(parte)) return i % 2 === 1 ? parte : numerosEmIngles(parte);
        const t = buscar(parte, nivel + 1);
        if (t !== null) achou = true;
        return t ?? parte;
      });
      if (achou) return saida.join('');
    }
    // "+12% Dano final", "3x Pele", "Dano final +5%", "Nome!": o miolo com letras é traduzido e o resto fica
    const m = /^([^\p{L}]*)(\p{L}[\s\S]*?)([^\p{L}]*)$/u.exec(s);
    if (m && (m[1] || m[3])) {
      const t = buscar(m[2], nivel + 1);
      if (t !== null) return numerosEmIngles(m[1]) + t + numerosEmIngles(m[3]);
    }
    return null;
  }

  function calcular(s: string, nivel: number): string | null {
    const exato = exatos.get(s);
    if (exato !== undefined) return exato;
    const alta = s.length > 1 && s === s.toUpperCase();
    if (alta) {
      const m = maiusculos.get(s);
      if (m !== undefined) return m.toUpperCase();
    }
    if (nivel > 5) return null;
    return porPadrao(s, nivel, false) ?? (alta ? porPadrao(s, nivel, true) : null) ?? porPartes(s, nivel);
  }

  /** null = sem tradução. */
  function buscar(texto: string, nivel: number): string | null {
    const s = normalizar(texto);
    if (!s || !temLetra(s)) return null;
    let r = cache.get(s);
    if (r === undefined) {
      r = calcular(s, nivel);
      if (cache.size >= LIMITE_DO_CACHE) cache.clear();
      cache.set(s, r);
    }
    if (r === null) return null;
    const antes = /^\s*/.exec(texto)![0];
    const depois = /\s*$/.exec(texto)![0];
    return antes + (/[“”‘’\u2060]/.test(texto) ? curvar(r) : r) + depois;
  }

  return {
    traduzir: (texto) => buscar(texto, 0) ?? (temLetra(texto) ? texto : numerosEmIngles(texto)),
    conhece: (texto) => !temLetra(texto) || buscar(texto, 0) !== null,
  };
}
