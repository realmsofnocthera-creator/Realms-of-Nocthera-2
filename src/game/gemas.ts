import {
  BONUS_DE_GEMA_ATIVOS,
  CHANCE_DA_HABILIDADE_POR_RARIDADE,
  CHANCE_DA_RARIDADE_NA_PURIFICACAO,
  CHANCE_DO_SECUNDARIO_POR_RARIDADE,
  CUSTO_DE_LAPIDACAO,
  DROP_DE_GEMA_BRUTA_POR_ESTRELA,
  ESTADOS_DA_GEMA_BRUTA,
  PITY_DA_GEMA,
  PO_AO_DERRETER,
  RARIDADES_DE_GEMA,
  SECUNDARIOS_POR_RARIDADE,
  SELOS_POR_TRAVAS,
  TIPOS_DE_GEMA,
  CHANCE_DO_VALOR_MAXIMO_DA_FAIXA,
  intervaloDoBonus,
  multiplicadorDeTravas,
  type CategoriaDeDesejo,
  type ContadoresDePity,
  type DefinicaoDeBonusDeGema,
  type EstadoDaGemaBruta,
  type RaridadeDeGema,
  type TipoDeGema,
} from '@/rules/gemas';
import { HABILIDADES_DE_GEMA_ATIVAS, type HabilidadeDeGemaCompleta } from '@/rules/gemasHabilidades';

/**
 * Sorteio das gemas (Grau II): funções puras. O servidor é quem sorteia e grava; aqui só a regra.
 * Todo sorteio recebe um gerador `() => número em [0, 1)`: o mesmo gerador com a mesma semente dá a mesma gema.
 */
export type Sorteio = () => number;

export interface SecundarioDeGema {
  bonusId: string;
  valor: number;
}

export interface Gema {
  tipo: TipoDeGema;
  raridade: RaridadeDeGema;
  /** Habilidade principal (vale 1 nível). Nunca muda, nem na Lapidação. */
  habilidadeId: string;
  secundarios: SecundarioDeGema[];
}

/** Gerador determinístico a partir de uma semente (mulberry32). */
export function criarSorteioDaSemente(semente: number): Sorteio {
  let a = (Math.floor(semente) ^ 0x9e3779b9) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Escolhe um índice com probabilidade proporcional aos pesos (pesos zero nunca saem). */
export function escolherPorPeso(pesos: readonly number[], sorteio: Sorteio): number {
  const total = pesos.reduce((s, p) => s + p, 0);
  if (!(total > 0)) throw new Error('Sorteio sem opções disponíveis');
  let alvo = sorteio() * total;
  for (let i = 0; i < pesos.length; i++) {
    if (pesos[i] <= 0) continue;
    if (alvo < pesos[i]) return i;
    alvo -= pesos[i];
  }
  return pesos.findLastIndex((p) => p > 0);
}

/**
 * Categoria sem opção no sorteio (ex.: nenhuma habilidade T3 de Suporte ativa): o peso dela vai para a categoria inferior mais
 * próxima que tenha opção (ou, se não houver, para a superior). Assim a chance das outras categorias não se distorce
 * (a T4 da Divina continua 25% onde existe T4, em vez de inflar).
 */
export function reajustarPesosPorCategoria(pesos: readonly number[], existe: readonly boolean[]): number[] {
  const r = pesos.map((p, i) => (existe[i] ? p : 0));
  pesos.forEach((p, i) => {
    if (existe[i] || p <= 0) return;
    let destino = -1;
    for (let j = i - 1; j >= 0 && destino < 0; j--) if (existe[j]) destino = j;
    for (let j = i + 1; j < pesos.length && destino < 0; j++) if (existe[j]) destino = j;
    if (destino >= 0) r[destino] += p;
  });
  return r;
}

// ---------------------------------------------------------------------------------------------------------------------
// Drop da gema bruta

/** Estado da gema bruta que cai ao vencer um monstro da estrela (1 gema por vitória). Estrelas sem tabela não dropam. */
export function sortearDropDeGemaBruta(estrela: number, sorteio: Sorteio): EstadoDaGemaBruta | null {
  const tabela = DROP_DE_GEMA_BRUTA_POR_ESTRELA[estrela];
  if (!tabela) return null;
  return ESTADOS_DA_GEMA_BRUTA[escolherPorPeso(tabela, sorteio)];
}

// ---------------------------------------------------------------------------------------------------------------------
// Purificação (gacha) e pity

export interface ResultadoDaRaridade {
  raridade: RaridadeDeGema;
  pity: ContadoresDePity;
  /** True se a raridade veio do pity (garantida), não do sorteio. */
  garantida: boolean;
}

/**
 * Sorteia a raridade de uma rolagem e atualiza os dois contadores do pity (decidido pelo Yuri): Mítico (ou melhor) a cada
 * 100 rolagens sem Mítico+; Divino a cada 400 sem Divino. A Divina tem prioridade. Sair Mítico+ zera o contador do Mítico;
 * sair Divino zera os dois. A gema Danificada não dá Divino na tabela, então ela **não avança** o contador do Divino nem
 * recebe a garantia dele (decidido pelo Yuri em 03/12/2026); o contador do Mítico avança em todas.
 */
export function sortearRaridadeDaPurificacao(estado: EstadoDaGemaBruta, pityAtual: ContadoresDePity, sorteio: Sorteio): ResultadoDaRaridade {
  const semMitico = pityAtual.semMitico + 1;
  const podeDivino = estado !== 'danificada';
  const semDivino = pityAtual.semDivino + (podeDivino ? 1 : 0);
  const iMitico = RARIDADES_DE_GEMA.indexOf('mitico');
  const iDivino = RARIDADES_DE_GEMA.indexOf('divino');
  let indice = escolherPorPeso(CHANCE_DA_RARIDADE_NA_PURIFICACAO[estado], sorteio);
  let garantida = false;
  if (podeDivino && semDivino >= PITY_DA_GEMA.divino && indice < iDivino) {
    indice = iDivino;
    garantida = true;
  } else if (semMitico >= PITY_DA_GEMA.mitico && indice < iMitico) {
    indice = iMitico;
    garantida = true;
  }
  return {
    raridade: RARIDADES_DE_GEMA[indice],
    garantida,
    pity: { semMitico: indice >= iMitico ? 0 : semMitico, semDivino: indice >= iDivino ? 0 : semDivino },
  };
}

/** Sorteia a habilidade principal: categoria (pela raridade), depois uma habilidade do tipo naquela categoria. */
export function sortearHabilidadePrincipal(
  raridade: RaridadeDeGema,
  tipo: TipoDeGema,
  sorteio: Sorteio,
  catalogo: readonly HabilidadeDeGemaCompleta[] = HABILIDADES_DE_GEMA_ATIVAS,
): HabilidadeDeGemaCompleta {
  const doTipo = catalogo.filter((h) => h.tipo === tipo);
  const categorias = [1, 2, 3, 4] as const satisfies readonly CategoriaDeDesejo[];
  // Categoria sem habilidade do tipo não sai: o peso dela desce para a categoria de baixo.
  const pesos = reajustarPesosPorCategoria(CHANCE_DA_HABILIDADE_POR_RARIDADE[raridade], categorias.map((c) => doTipo.some((h) => h.categoria === c)));
  const categoria = categorias[escolherPorPeso(pesos, sorteio)];
  const candidatas = doTipo.filter((h) => h.categoria === categoria);
  return candidatas[Math.min(candidatas.length - 1, Math.floor(sorteio() * candidatas.length))];
}

/**
 * Pesos dos `n` valores de uma faixa, do menor ao maior: queda geométrica (peso r^i), com r ajustado para o valor mais alto
 * sair com `CHANCE_DO_VALOR_MAXIMO_DA_FAIXA` (1%, decidido pelo Yuri em 03/12/2026). Com 1 valor só, ele sai sempre.
 */
const CACHE_DOS_PESOS = new Map<number, readonly number[]>();
export function pesosDosValoresDaFaixa(n: number): readonly number[] {
  if (n <= 1) return [1];
  const guardado = CACHE_DOS_PESOS.get(n);
  if (guardado) return guardado;
  let lo = 0.0001;
  let hi = 0.9999;
  for (let k = 0; k < 80; k++) {
    const r = (lo + hi) / 2;
    const ultimo = r ** (n - 1) / ((1 - r ** n) / (1 - r));
    if (ultimo > CHANCE_DO_VALOR_MAXIMO_DA_FAIXA) hi = r;
    else lo = r;
  }
  const r = (lo + hi) / 2;
  const pesos = Array.from({ length: n }, (_, i) => r ** i);
  CACHE_DOS_PESOS.set(n, pesos);
  return pesos;
}

/** Os valores possíveis da faixa do bônus na raridade, do menor ao maior. */
export function valoresDaFaixa(bonus: DefinicaoDeBonusDeGema, raridade: RaridadeDeGema): number[] {
  const [min, max] = intervaloDoBonus(bonus, raridade);
  const n = Math.round((max - min) / bonus.passo) + 1;
  return Array.from({ length: n }, (_, i) => Math.round((min + i * bonus.passo) * 10000) / 10000);
}

function sortearValorDoBonus(bonus: DefinicaoDeBonusDeGema, raridade: Exclude<RaridadeDeGema, 'comum'>, sorteio: Sorteio): number {
  const valores = valoresDaFaixa(bonus, raridade);
  return valores[escolherPorPeso(pesosDosValoresDaFaixa(valores.length), sorteio)];
}

/**
 * Sorteia `quantidade` bônus secundários sem repetir (nem repetir os `jaNaGema`): categoria pela raridade, depois um bônus
 * da categoria. Qualquer bônus cai em qualquer tipo de gema (decidido pelo Yuri).
 */
export function sortearSecundarios(
  raridade: RaridadeDeGema,
  quantidade: number,
  sorteio: Sorteio,
  jaNaGema: readonly string[] = [],
  catalogo: readonly DefinicaoDeBonusDeGema[] = BONUS_DE_GEMA_ATIVOS,
): SecundarioDeGema[] {
  if (quantidade <= 0 || raridade === 'comum') return [];
  const usados = new Set(jaNaGema);
  const sorteados: SecundarioDeGema[] = [];
  for (let n = 0; n < quantidade; n++) {
    const livres = catalogo.filter((b) => !usados.has(b.id));
    const categorias = [1, 2, 3, 4] as const;
    const pesos = reajustarPesosPorCategoria(CHANCE_DO_SECUNDARIO_POR_RARIDADE[raridade], categorias.map((c) => livres.some((b) => b.categoria === c)));
    const categoria = categorias[escolherPorPeso(pesos, sorteio)];
    const candidatos = livres.filter((b) => b.categoria === categoria);
    const bonus = candidatos[Math.min(candidatos.length - 1, Math.floor(sorteio() * candidatos.length))];
    usados.add(bonus.id);
    sorteados.push({ bonusId: bonus.id, valor: sortearValorDoBonus(bonus, raridade, sorteio) });
  }
  return sorteados;
}

export interface ResultadoDaPurificacao {
  gema: Gema;
  pity: ContadoresDePity;
  garantida: boolean;
}

/** Uma rolagem da Purificação: raridade (com pity) → tipo → habilidade principal → secundários. */
export function purificarGema(
  estado: EstadoDaGemaBruta,
  pityAtual: ContadoresDePity,
  sorteio: Sorteio,
  catalogos: { habilidades?: readonly HabilidadeDeGemaCompleta[]; bonus?: readonly DefinicaoDeBonusDeGema[] } = {},
): ResultadoDaPurificacao {
  const { raridade, pity, garantida } = sortearRaridadeDaPurificacao(estado, pityAtual, sorteio);
  const tipo = TIPOS_DE_GEMA[Math.min(TIPOS_DE_GEMA.length - 1, Math.floor(sorteio() * TIPOS_DE_GEMA.length))];
  const habilidade = sortearHabilidadePrincipal(raridade, tipo, sorteio, catalogos.habilidades);
  const secundarios = sortearSecundarios(raridade, SECUNDARIOS_POR_RARIDADE[raridade], sorteio, [], catalogos.bonus);
  return { gema: { tipo, raridade, habilidadeId: habilidade.id, secundarios }, pity, garantida };
}

/** Várias rolagens seguidas (1x, 10x, 50x): o pity corre de uma para a outra, na ordem. */
export function purificarVarias(
  estado: EstadoDaGemaBruta,
  quantidade: number,
  pityInicial: ContadoresDePity,
  sorteio: Sorteio,
  catalogos?: Parameters<typeof purificarGema>[3],
): { gemas: Gema[]; pity: ContadoresDePity } {
  const gemas: Gema[] = [];
  let pity = pityInicial;
  for (let i = 0; i < quantidade; i++) {
    const r = purificarGema(estado, pity, sorteio, catalogos);
    gemas.push(r.gema);
    pity = r.pity;
  }
  return { gemas, pity };
}

// ---------------------------------------------------------------------------------------------------------------------
// Derreter e Lapidar

/** Pó Prismático que uma gema purificada rende ao derreter. */
export const poAoDerreter = (gema: Pick<Gema, 'raridade'>): number => PO_AO_DERRETER[gema.raridade];

export interface CustoDeLapidacao {
  po: number;
  ouro: number;
  selos: number;
}

/** Custo da Lapidação com `travados` secundários travados (Pó e ouro dobram a cada trava; os Selos são à parte). */
export function custoDeLapidacao(raridade: RaridadeDeGema, travados: number): CustoDeLapidacao {
  if (raridade === 'comum') throw new Error('A gema Comum não tem secundários para lapidar');
  const base = CUSTO_DE_LAPIDACAO[raridade];
  const m = multiplicadorDeTravas(travados);
  return { po: base.po * m, ouro: base.ouro * m, selos: SELOS_POR_TRAVAS[travados] ?? Number.POSITIVE_INFINITY };
}

export type MotivoDaTravaInvalida = 'semSecundarios' | 'indiceInvalido' | 'indiceRepetido' | 'travasDemais';

/** Pode travar no máximo todos menos um, só índices que existem e sem repetir. Devolve o motivo ou null se estiver certo. */
export function validarTravas(gema: Pick<Gema, 'secundarios'>, travados: readonly number[]): MotivoDaTravaInvalida | null {
  const n = gema.secundarios.length;
  if (n === 0) return 'semSecundarios';
  if (travados.some((i) => !Number.isInteger(i) || i < 0 || i >= n)) return 'indiceInvalido';
  if (new Set(travados).size !== travados.length) return 'indiceRepetido';
  if (travados.length > n - 1) return 'travasDemais';
  return null;
}

/** Relança os secundários que não estão travados. A habilidade principal, o tipo e a raridade nunca mudam. */
export function lapidarGema(gema: Gema, travados: readonly number[], sorteio: Sorteio, catalogo?: readonly DefinicaoDeBonusDeGema[]): Gema {
  const motivo = validarTravas(gema, travados);
  if (motivo) throw new Error(`Travas inválidas: ${motivo}`);
  const fixos = gema.secundarios.filter((_, i) => travados.includes(i));
  const novos = sortearSecundarios(gema.raridade, gema.secundarios.length - fixos.length, sorteio, fixos.map((s) => s.bonusId), catalogo);
  let proximo = 0;
  return { ...gema, secundarios: gema.secundarios.map((s, i) => (travados.includes(i) ? s : novos[proximo++])) };
}
