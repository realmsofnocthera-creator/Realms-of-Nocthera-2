/**
 * O tradutor do jogo (21/12/2026, pedido do Yuri). O português do código é a fonte e também a chave: o dicionário leva cada texto em
 * português ao texto em inglês. Um texto com valores ("Nível {0}", "Faltam {n} dias") vira um padrão, e o que cai no lugar do valor também
 * é traduzido. Tudo puro: quem lê e escreve na tela é `traduzirTela.ts`.
 */
export type Dicionario = Readonly<Record<string, string>>;

export interface Tradutor {
  /** O texto traduzido; o próprio texto quando não há tradução. */
  traduzir(texto: string): string;
  /** Existe tradução para o texto, mesmo que um pedaço dele (um nome de jogador, por exemplo) fique como está? */
  conhece(texto: string): boolean;
  /** Tudo no texto tem tradução? Quando é falso, algum pedaço continua em português: a auditoria mostra esses textos. */
  completo(texto: string): boolean;
}

interface Padrao {
  ancora: string;
  peso: number;
  /** Quase só lacunas: ver PADRAO_FRACO. */
  fraco: boolean;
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
/** Uma letra sozinha não é palavra: "10,7K", "R$ 1.000", "4º" e "2x" são números. */
const temPalavra = (s: string) => /\p{L}{2}/u.test(s);
/** Menos letras fixas que isto ("{0} de {1}") e o padrão só vale quando todos os valores têm tradução: senão sairia "Fragmento of Roots". */
const PADRAO_FRACO = 6;

interface Achado {
  texto: string;
  /** Falso quando algum valor ou parte ficou em português. */
  inteiro: boolean;
}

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
    ancora, ancoraAlta: ancora.toUpperCase(), peso: literal.length, fraco: literal.replace(/[^\p{L}]/gu, '').length < PADRAO_FRACO, nomes, ordinais, saida,
    regex: new RegExp(`${regex}${escapar(resto)}$`), regexAlta: new RegExp(`${alta}${escapar(resto.toUpperCase())}$`),
  };
}

/** Os separadores que o jogo usa para juntar textos prontos; cada parte é traduzida sozinha. */
const FRASES = /((?<=[.!?…])\s+(?=\p{Lu}|\())/u;
const SEPARADORES = [/( · )/, FRASES, /( \| )/, /( — )/, /(: )/, /(; )/, /(, )/, /( \+ )/, /(\s?\/\s?)/, /( \()/];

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

  const cache = new Map<string, Achado | null>();

  /** As palavras com maiúscula que já aparecem nos textos em inglês: um nome próprio ("Seraphyel", "Eldervar") não precisa de tradução. */
  const nomesProprios = new Set(Object.values(dicionario).flatMap((v) => v.match(/\p{Lu}[\p{L}'-]*/gu) ?? []));
  const ehNome = (s: string) => (s.match(/[\p{L}'-]{2,}/gu) ?? []).every((p) => nomesProprios.has(p) || /^[IVX]+$/.test(p));

  /** Um valor ou uma parte: traduzido, ou como está (com os números no formato inglês). */
  function pedaco(s: string, nivel: number): Achado {
    return buscar(s, nivel + 1) ?? { texto: temPalavra(s) ? s : numerosEmIngles(s), inteiro: ehNome(s) };
  }

  /** Várias frases: junta de novo as que formam um texto só no dicionário (os textos do jogo costumam ter duas ou três frases). */
  function porFrases(s: string, nivel: number): Achado | null {
    const partes = s.split(FRASES);
    if (partes.length < 3) return null;
    let saida = '';
    let inteiro = true;
    let achou = false;
    for (let i = 0; i < partes.length; ) {
      let fim = partes.length;
      let a: Achado | null = null;
      // o trecho inteiro já falhou: começa pelo maior que é menor que ele
      if (i === 0) fim -= 2;
      for (; fim > i + 1; fim -= 2) {
        a = direto(normalizar(partes.slice(i, fim).join('')), nivel);
        if (a?.inteiro) break;
        a = null;
      }
      if (!a) { fim = i + 1; a = pedaco(partes[i], nivel); }
      if (a.texto !== partes[i]) achou = true;
      if (!a.inteiro) inteiro = false;
      saida += a.texto + (partes[fim] ?? '');
      i = fim + 1;
    }
    return achou || inteiro ? { texto: saida, inteiro } : null;
  }

  /** O primeiro padrão que traduz tudo; na falta dele, o mais específico que não seja fraco. */
  function porPadrao(s: string, nivel: number, alta: boolean): Achado | null {
    let parcial: Achado | null = null;
    for (const p of padroes) {
      if (!s.includes(alta ? p.ancoraAlta : p.ancora)) continue;
      const m = (alta ? p.regexAlta : p.regex).exec(s);
      if (!m) continue;
      const valores = new Map<string, string>();
      let inteiro = true;
      p.nomes.forEach((n, i) => {
        const v = m[i + 1];
        const achado = p.ordinais.has(n) && /^\d+$/.test(v) ? { texto: ordinal(v), inteiro: true } : pedaco(v, nivel);
        valores.set(n, achado.texto);
        if (!achado.inteiro) inteiro = false;
      });
      if (!inteiro && (p.fraco || parcial)) continue;
      const saida = p.saida.replace(LACUNA, (t, n: string) => valores.get(n) ?? t);
      const r = { texto: alta ? saida.toUpperCase() : saida, inteiro };
      if (inteiro) return r;
      parcial = r;
    }
    return parcial;
  }

  function porPartes(s: string, nivel: number): Achado | null {
    let parcial: Achado | null = null;
    for (const sep of SEPARADORES) {
      const partes = s.split(sep);
      if (partes.length < 3) continue;
      if (sep === FRASES) {
        const a = porFrases(s, nivel);
        if (a?.inteiro) return a;
        parcial ??= a;
        continue;
      }
      let achou = false;
      let inteiro = true;
      const saida = partes.map((parte, i) => {
        if (i % 2 === 1) return parte;
        const a = pedaco(parte, nivel);
        if (temPalavra(parte) && a.texto !== parte) achou = true;
        if (!a.inteiro) inteiro = false;
        return a.texto;
      });
      if (inteiro) return { texto: saida.join(''), inteiro };
      if (achou) parcial ??= { texto: saida.join(''), inteiro };
    }
    // "Mordida Voraz III": o numeral romano fica
    const romano = /^(.+) ([IVX]+)$/.exec(s);
    if (romano) {
      const a = buscar(romano[1], nivel + 1);
      if (a?.inteiro) return { texto: `${a.texto} ${romano[2]}`, inteiro: true };
    }
    // "+12% Dano final", "3x Pele", "Dano final +5%", "Nome!": o miolo com letras é traduzido e o resto fica
    const m = /^([^\p{L}]*)(\p{L}[\s\S]*?)([^\p{L}]*)$/u.exec(s) ?? null;
    const x = m && !m[1] && !m[3] ? null : m;
    if (x) {
      const a = buscar(x[2], nivel + 1);
      if (a) return a.inteiro || !parcial ? { texto: numerosEmIngles(x[1]) + a.texto + numerosEmIngles(x[3]), inteiro: a.inteiro } : parcial;
    }
    return parcial;
  }

  /** O texto inteiro no dicionário: igual ou por um padrão. */
  function direto(s: string, nivel: number): Achado | null {
    const exato = exatos.get(s);
    if (exato !== undefined) return { texto: exato, inteiro: true };
    const alta = s.length > 1 && s === s.toUpperCase();
    if (alta) {
      const m = maiusculos.get(s);
      if (m !== undefined) return { texto: m.toUpperCase(), inteiro: true };
    }
    if (nivel > 5) return null;
    const a = porPadrao(s, nivel, false);
    return a?.inteiro || !alta ? a : (porPadrao(s, nivel, true) ?? a);
  }

  function calcular(s: string, nivel: number): Achado | null {
    const a = direto(s, nivel);
    if (a?.inteiro || nivel > 5) return a;
    const b = porPartes(s, nivel);
    return b?.inteiro ? b : (a ?? b);
  }

  /** null = sem tradução. */
  function buscar(texto: string, nivel: number): Achado | null {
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
    return { texto: antes + (/[“”‘’\u2060]/.test(texto) ? curvar(r.texto) : r.texto) + depois, inteiro: r.inteiro };
  }

  return {
    traduzir: (texto) => pedaco(texto, -1).texto,
    conhece: (texto) => !temPalavra(texto) || buscar(texto, 0) !== null,
    completo: (texto) => pedaco(texto, -1).inteiro,
  };
}
