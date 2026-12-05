import { curaPorRodadaDaArvore } from './arvoreCombate';
import { BONUS_ELEMENTO_ARMA_PERCENTUAL } from '@/rules/armas';
import type { Elemento } from '@/rules/elements';
import { EFEITOS_STATUS, EfeitoStatus } from '@/rules/statusEffects';
import { PASSIVAS_COM_EFEITO_FIXO, PASSIVAS_PERIODICAS, type EfeitoFixoDePassiva } from '@/rules/bonusDeConjunto';
import { IDS_DAS_GEMAS_DE_ASSINATURA } from '@/rules/gemasHabilidades';
import {
  bonusChanceStatusDeGemas,
  bonusCuraDeGemas,
  bonusDeGema,
  bonusDanoDeStatusDeGemas,
  imunidadeInicialDeGemas,
  reflexoDeDanoDeGemas,
  reflexoFisicoDeGemas,
  regeneracaoDeGemas,
  resistenciaAStatusDeGemas,
} from './gemasCombate';

/**
 * Habilidades de armadura que dependem do estado da luta (partes 2 e 3): dano e crítico condicionais, a mitigação do
 * Heroísmo, o dano elemental e os status de ataque. O motor não conhece peças: recebe só o nível já somado de cada habilidade (a ficha do equipamento) e
 * pergunta aqui quanto cada uma vale no golpe. Tudo aditivo (regra 1.2.2); "dano" vale para físico e mágico.
 * Os números por nível (índice 0 = nível 1) seguem os textos de `src/rules/habilidadesArmadura.ts`.
 */

export type HabilidadesArmaduraAtivas = Readonly<Record<string, number>>;

export interface EstadoGolpeArmadura {
  hpAtacante: number;
  hpMaxAtacante: number;
  sobreescudoAtacante: number;
  sobreescudoMaxAtacante: number;
  hpAlvo: number;
  hpMaxAlvo: number;
  /** O alvo é um monstro Enfurecido e está abaixo de 50% de HP. */
  alvoEnfurecido: boolean;
  /** Rodada da luta (começa em 1); sem ela, vale 1. */
  rodada?: number;
  /** É a primeira ação de quem ataca na luta (Saque Crítico vale para o primeiro golpe dela). */
  primeiraAcao?: boolean;
  /** Frenesi: ainda restam golpes com o bônus (depois de usar uma habilidade). */
  frenesiAtivo?: boolean;
  /** Aura Gélida: o bônus está pronto (começo da luta ou 3 rodadas sem atacar). */
  auraGelidaPronta?: boolean;
  /** Bloqueio Ofensivo: uma habilidade defensiva foi usada e o próximo golpe ganha o bônus. */
  bloqueioOfensivoPronto?: boolean;
}

const por = (valores: readonly number[], nivel: number): number => valores[Math.min(nivel, valores.length) - 1] ?? 0;
const abaixo = (hp: number, hpMax: number, limitePercentual: number) => hpMax > 0 && hp * 100 < hpMax * limitePercentual;

/**
 * Exclusivas dos conjuntos Míticos e Divinos do Grau II (10★ a 12★, propostas de 01/12/2026, a confirmar): quais elementos cada uma reforça
 * (+5%, +10% e +15% de dano) e que status ela deixa mais provável (bônus RELATIVO por nível). O resto de cada uma (Agilidade, mitigação,
 * resistência e Sobreescudo inicial) vive em `habilidadesArmaduraEfeitos.ts`.
 */
const EXCLUSIVAS_DE_ELEMENTO: Readonly<Record<string, readonly Elemento[]>> = {
  'brasa-de-nythralis': ['fogo', 'sombrio'],
  'veu-de-umbrakhaan': ['sombrio'],
  'sentenca-de-aurelhion': ['sagrado'],
  'teia-de-nhyssara': ['gelo'],
  'tempestade-de-veyranthor': ['relampago'],
  'coroa-de-valdrakhor': ['vento'],
  'asas-de-seraphyel': ['fogo', 'sagrado'],
  'forja-de-kragmoor': ['fogo'],
  'olhar-de-ishvaleth': ['sombrio'],
  'mare-de-thyrmakar': ['relampago'],
  'monte-de-vhorgrim': ['terra'],
  'veus-de-nyxarael': ['sombrio'],
  'geada-de-cryshanth': ['gelo'],
  'cobranca-de-morgaroth': ['fogo', 'sombrio'],
  'coro-de-elythrael': ['sagrado'],
  'ruina-de-drazhkorath': ['fogo', 'vento'],
  'julgamento-de-ozrakhael': ['sagrado', 'sombrio'],
};
const SO_NIVEL_3 = [0, 0, 10] as const;
const DE_10_A_20 = [10, 15, 20] as const;
const EXCLUSIVAS_DE_STATUS: Readonly<Record<string, { status: EfeitoStatus; porNivel: readonly number[] }>> = {
  'brasa-de-nythralis': { status: 'queimadura', porNivel: SO_NIVEL_3 },
  'veu-de-umbrakhaan': { status: 'maldicao', porNivel: SO_NIVEL_3 },
  'fome-de-morthalak': { status: 'podridaoEscarlate', porNivel: SO_NIVEL_3 },
  'sentenca-de-aurelhion': { status: 'loucura', porNivel: DE_10_A_20 },
  'teia-de-nhyssara': { status: 'congelamento', porNivel: SO_NIVEL_3 },
  'tempestade-de-veyranthor': { status: 'paralisia', porNivel: DE_10_A_20 },
  'coroa-de-valdrakhor': { status: 'sono', porNivel: SO_NIVEL_3 },
  'asas-de-seraphyel': { status: 'queimadura', porNivel: SO_NIVEL_3 },
  'olhar-de-ishvaleth': { status: 'maldicao', porNivel: SO_NIVEL_3 },
  'mare-de-thyrmakar': { status: 'paralisia', porNivel: DE_10_A_20 },
  'monte-de-vhorgrim': { status: 'paralisia', porNivel: SO_NIVEL_3 },
  'veus-de-nyxarael': { status: 'veneno', porNivel: SO_NIVEL_3 },
  'geada-de-cryshanth': { status: 'congelamento', porNivel: DE_10_A_20 },
  'instante-de-zhallurex': { status: 'sono', porNivel: DE_10_A_20 },
  'cobranca-de-morgaroth': { status: 'sangramento', porNivel: DE_10_A_20 },
  'coro-de-elythrael': { status: 'loucura', porNivel: SO_NIVEL_3 },
  'ruina-de-drazhkorath': { status: 'queimadura', porNivel: DE_10_A_20 },
  'julgamento-de-ozrakhael': { status: 'podridaoEscarlate', porNivel: SO_NIVEL_3 },
};
/** Exclusivas que somam +5% de dano com o HP de quem ataca abaixo de 50%, no nível 3. */
const EXCLUSIVAS_DE_DANO_COM_POUCA_VIDA: readonly string[] = ['tempestade-de-veyranthor', 'mare-de-thyrmakar', 'geada-de-cryshanth', 'ruina-de-drazhkorath'];
/** Exclusivas que devolvem HP pelo dano causado: % por nível. */
const EXCLUSIVAS_DE_ROUBO_DE_VIDA: Readonly<Record<string, readonly number[]>> = {
  'veu-de-umbrakhaan': [1, 2, 3],
  'fome-de-morthalak': [2, 3, 5],
  'olhar-de-ishvaleth': [1, 2, 3],
  'cobranca-de-morgaroth': [0, 0, 3],
  'julgamento-de-ozrakhael': [1, 2, 3],
};

/** As passivas de conjunto Divino ativas (ids `conjunto:<conjunto>:<peças>`, com nível 1) e o efeito fixo de cada uma. */
function passivasDeConjuntoAtivas(h: HabilidadesArmaduraAtivas): EfeitoFixoDePassiva[] {
  const lista: EfeitoFixoDePassiva[] = [];
  for (const [id, nivel] of Object.entries(h)) {
    if (nivel > 0 && id.startsWith('conjunto:') && PASSIVAS_COM_EFEITO_FIXO[id]) lista.push(PASSIVAS_COM_EFEITO_FIXO[id]);
  }
  return lista;
}

/** Habilidades que este módulo aplica no combate. */
export const HABILIDADES_ARMADURA_NO_MOTOR: ReadonlySet<string> = new Set([
  ...Object.keys(PASSIVAS_COM_EFEITO_FIXO),
  ...Object.keys(PASSIVAS_PERIODICAS),
  'resistencia-a-veneno',
  'resistencia-a-paralisia',
  'resistencia-a-sono',
  'resistencia-a-atordoamento',
  'resistencia-a-explosao',
  'resistencia-a-sangramento',
  'resistencia-a-efluvios',
  'resistencia-a-flagelo',
  'especialista-em-efluvios',
  'bloqueio-de-calor',
  'bencao-divina',
  'aumento-de-regeneracao',
  'sobrevivente',
  'no-ar',
  'espancador',
  'frenesi',
  'aura-gelida',
  'ladrao-de-vigor',
  'bloqueio',
  'bloqueio-ofensivo',
  'ressuscitar',
  'bateria',
  'dominio-dos-ceus',
  'espinhos-de-dravakhar',
  'manto-de-urdumor',
  ...Object.keys(EXCLUSIVAS_DE_ELEMENTO),
  ...Object.keys(EXCLUSIVAS_DE_STATUS),
  'fome-de-morthalak',
  'tempestade-de-veyranthor',
  'mare-de-thyrmakar',
  'geada-de-cryshanth',
  'ruina-de-drazhkorath',
  'forja-de-kragmoor',
  'instante-de-zhallurex',
  'reforco-critico',
  'saque-critico',
  'fortificar',
  'velocidade-de-regeneracao',
  'regeneracao-veloz',
  'surto-de-vigor',
  'polimento-protetor',
  'pouso-seguro',
  'chama-restauradora',
  'brilho-critico',
  'fulgor-critico',
  'aumento-de-bloqueio',
  'entomologista',
  'ataque-de-fogo',
  'ataque-de-agua',
  'ataque-de-gelo',
  'ataque-de-raio',
  'ataque-de-dragao',
  'ataque-de-veneno',
  'ataque-de-paralisia',
  'ataque-de-sono',
  'ataque-de-explosao',
  'atordoante',
  'adicao-de-veneno',
  'adicao-de-paralisia',
  'adicao-de-sono',
  'adicao-de-explosao',
  'bombardeiro',
  'coalescencia',
  'poder-de-diablos',
  'tormenta-de-reydras',
  'reforco-de-ataque',
  'olho-critico',
  'exploracao-de-fraqueza',
  'quebra-parte',
  'agitador',
  'desempenho-maximo',
  'heroismo',
  'indignacao',
  'poder-maximo',
  // Gemas (Grau II): as 30 de assinatura; os bônus secundários entram como `bonus:<id>` (ver gemasCombate.ts)
  ...IDS_DAS_GEMAS_DE_ASSINATURA,
]);

/** Dano % somado ao golpe de quem tem as habilidades. */
export function bonusDanoDeArmadura(h: HabilidadesArmaduraAtivas | undefined, e: EstadoGolpeArmadura): number {
  if (!h) return 0;
  let total = 0;
  const nv = (id: string) => h[id] ?? 0;
  if (nv('reforco-de-ataque') > 0) total += por([1, 2, 3, 4, 5, 6, 7], nv('reforco-de-ataque'));
  if (e.alvoEnfurecido) {
    if (nv('quebra-parte') > 0) total += por([5, 10, 15], nv('quebra-parte'));
    if (nv('agitador') > 0) total += por([2, 3, 5, 6, 8, 10, 11], nv('agitador'));
  }
  // Desempenho Máximo: com o HP acima de 90%
  if (nv('desempenho-maximo') > 0 && e.hpMaxAtacante > 0 && e.hpAtacante * 100 > e.hpMaxAtacante * 90) {
    total += por([2, 4, 8], nv('desempenho-maximo'));
  }
  if (nv('heroismo') > 0 && abaixo(e.hpAtacante, e.hpMaxAtacante, 35)) total += por([0, 3, 3, 6, 9, 15, 24], nv('heroismo'));
  if (nv('indignacao') > 0 && abaixo(e.hpAtacante, e.hpMaxAtacante, 60)) total += por([2, 4, 6, 8, 10], nv('indignacao'));
  if (nv('coalescencia') > 0 && abaixo(e.hpAtacante, e.hpMaxAtacante, 50)) total += por([5, 6, 7], nv('coalescencia'));
  if (nv('frenesi') >= 3 && e.frenesiAtivo) total += 6;
  if (nv('aura-gelida') >= 4 && e.auraGelidaPronta) total += 8;
  if (nv('bloqueio-ofensivo') > 0 && e.bloqueioOfensivoPronto) total += por([5, 10, 15], nv('bloqueio-ofensivo'));
  // Fortificar: a cada 3 rodadas de luta, +3% de dano (acumula até 3 vezes)
  if (nv('fortificar') > 0) total += 3 * pilhasDeFortificar(e.rodada ?? 1);
  // Poder de Diablos (nível 3): com o Sobreescudo zerado
  if (nv('poder-de-diablos') >= 3 && e.sobreescudoAtacante <= 0) total += 8;
  // Exclusivas do Grau II: Fome de Morthalak (+4%, +8% e +12% de dano) e +5% de dano com o HP abaixo de 50% (nível 3)
  if (nv('fome-de-morthalak') > 0) total += por([4, 8, 12], nv('fome-de-morthalak'));
  for (const id of EXCLUSIVAS_DE_DANO_COM_POUCA_VIDA) if (nv(id) >= 3 && abaixo(e.hpAtacante, e.hpMaxAtacante, 50)) total += 5;
  // Bônus de conjunto Divino: +% de dano com o HP abaixo de 50%
  if (abaixo(e.hpAtacante, e.hpMaxAtacante, 50)) for (const fx of passivasDeConjuntoAtivas(h)) total += fx.danoComPoucaVida ?? 0;
  return total;
}

/** Pontos percentuais somados à chance de crítico do golpe. */
export function bonusCriticoDeArmadura(h: HabilidadesArmaduraAtivas | undefined, e: EstadoGolpeArmadura, contraFraqueza: boolean, indiceGolpe = 0): number {
  if (!h) return 0;
  let total = 0;
  const nv = (id: string) => h[id] ?? 0;
  // Saque Crítico: só o primeiro golpe da luta
  if (nv('saque-critico') > 0 && e.primeiraAcao && indiceGolpe === 0) total += por([18, 36, 60], nv('saque-critico'));
  if (nv('reforco-de-ataque') >= 4) total += 3;
  total += bonusDeGema(h, 'chance-de-critico');
  if (nv('olho-critico') > 0) total += por([3, 6, 9, 12, 15, 18, 24], nv('olho-critico'));
  if (e.alvoEnfurecido && nv('agitador') > 0) total += por([3, 3, 4, 4, 6, 9, 12], nv('agitador'));
  if (contraFraqueza && nv('exploracao-de-fraqueza') > 0) {
    const n = nv('exploracao-de-fraqueza');
    total += por([6, 9, 18], n);
    if (abaixo(e.hpAlvo, e.hpMaxAlvo, 50)) total += por([3, 9, 12], n);
  }
  if (nv('tormenta-de-reydras') > 0) total += por([0, 3, 6], nv('tormenta-de-reydras'));
  // Poder Máximo: com o HP cheio; no nível 5, até sofrer o primeiro golpe (HP e Sobreescudo cheios)
  const pm = nv('poder-maximo');
  if (pm > 0 && e.hpAtacante >= e.hpMaxAtacante) {
    if (pm < 5) total += por([6, 12, 18, 24], pm);
    else if (e.sobreescudoAtacante >= e.sobreescudoMaxAtacante) total += 24;
  }
  return total;
}

/** % de mitigação somado à de quem se defende (Heroísmo: com o HP abaixo de 35%). */
export function bonusMitigacaoDeArmadura(h: HabilidadesArmaduraAtivas | undefined, hp: number, hpMax: number, rodada = 1): number {
  const nivel = h?.heroismo ?? 0;
  const heroismo = (nivel > 0 && abaixo(hp, hpMax, 35) ? por([10, 10, 20, 20, 20, 30, 30], nivel) : 0) + bonusDeGema(h, 'mitigacao');
  // Fortificar: a cada 3 rodadas de luta, +5% de mitigação (acumula até 3 vezes)
  return heroismo + ((h?.fortificar ?? 0) > 0 ? 5 * pilhasDeFortificar(rodada) : 0);
}

/** Fortificar: uma pilha a cada 3 rodadas de luta completas, no máximo 3. */
export function pilhasDeFortificar(rodada: number): number {
  return Math.max(0, Math.min(3, Math.floor((rodada - 1) / 3)));
}

const ELEMENTO_DO_ATAQUE: Readonly<Record<string, Elemento>> = {
  'ataque-de-fogo': 'fogo',
  'ataque-de-agua': 'vento',
  'ataque-de-gelo': 'gelo',
  'ataque-de-raio': 'relampago',
  'ataque-de-dragao': 'sombrio',
};

/**
 * Dano % somado ao golpe que tem elemento: o +10% da arma elemental (no elemento dela) e as habilidades de dano
 * elemental (Ataque de Fogo, Água/Vento, Gelo, Raio e Dragão/Sombrio; Artilharia Pesada no Fogo; Tormenta de Reydras
 * no Relâmpago; Coalescência com o HP abaixo de 50%, em qualquer elemento).
 */
export function bonusDanoElementalDeArmadura(
  h: HabilidadesArmaduraAtivas | undefined,
  elementosArma: readonly Elemento[] | undefined,
  elemento: Elemento | undefined,
  e: EstadoGolpeArmadura
): number {
  if (!elemento) return 0;
  let total = elementosArma?.includes(elemento) ? BONUS_ELEMENTO_ARMA_PERCENTUAL : 0;
  if (!h) return total;
  for (const [id, el] of Object.entries(ELEMENTO_DO_ATAQUE)) {
    if (el === elemento && (h[id] ?? 0) > 0) total += por([3, 6, 10, 13, 16, 20], h[id]);
  }
  if (elemento === 'relampago' && (h['tormenta-de-reydras'] ?? 0) > 0) total += por([5, 10, 15], h['tormenta-de-reydras']);
  if (elemento === 'vento' && (h['dominio-dos-ceus'] ?? 0) > 0) total += por([5, 10, 15], h['dominio-dos-ceus']);
  if (elemento === 'fogo' && (h['manto-de-urdumor'] ?? 0) > 0) total += por([5, 10, 15], h['manto-de-urdumor']);
  for (const [id, elementos] of Object.entries(EXCLUSIVAS_DE_ELEMENTO)) {
    if ((h[id] ?? 0) > 0 && elementos.includes(elemento)) total += por([5, 10, 15], h[id]);
  }
  // Bônus de conjunto Divino: +% de dano do elemento
  for (const fx of passivasDeConjuntoAtivas(h)) if (fx.danoElemental?.elementos.includes(elemento)) total += fx.danoElemental.percentual;
  // Instante de Zhallurex nível 3: +10% de dano de Vento
  if (elemento === 'vento' && (h['instante-de-zhallurex'] ?? 0) >= 3) total += 10;
  if ((h['coalescencia'] ?? 0) > 0 && abaixo(e.hpAtacante, e.hpMaxAtacante, 50)) total += por([6, 12, 18], h['coalescencia']);
  return total;
}

/**
 * Bônus RELATIVO (%) na chance de aplicar o status: a chance base do status vezes (1 + bônus). Ataque de Veneno,
 * Paralisia, Sono e Explosão (Queimadura), Atordoante (Loucura), Tormenta de Reydras (Paralisia), Poder de Diablos
 * nível 3 (Loucura, com o Sobreescudo zerado) e Coalescência (todos, com o HP abaixo de 50%).
 */
export function bonusChanceStatusRelativa(h: HabilidadesArmaduraAtivas | undefined, status: EfeitoStatus, e: EstadoGolpeArmadura): number {
  if (!h) return 0;
  let total = 0;
  const tabela = [10, 20, 40, 60];
  if (status === 'veneno' && (h['ataque-de-veneno'] ?? 0) > 0) total += por(tabela, h['ataque-de-veneno']);
  if (status === 'paralisia' && (h['ataque-de-paralisia'] ?? 0) > 0) total += por(tabela, h['ataque-de-paralisia']);
  if (status === 'sono' && (h['ataque-de-sono'] ?? 0) > 0) total += por(tabela, h['ataque-de-sono']);
  if (status === 'queimadura' && (h['ataque-de-explosao'] ?? 0) > 0) total += por(tabela, h['ataque-de-explosao']);
  if (status === 'loucura') {
    if ((h['atordoante'] ?? 0) > 0) total += por([20, 30, 40, 50, 60], h['atordoante']);
    if ((h['poder-de-diablos'] ?? 0) >= 3 && e.sobreescudoAtacante <= 0) total += 10;
  }
  if (status === 'paralisia' && (h['tormenta-de-reydras'] ?? 0) > 0) total += por([10, 20, 30], h['tormenta-de-reydras']);
  if (status === 'queimadura' && (h['manto-de-urdumor'] ?? 0) > 0) total += por([0, 20, 40], h['manto-de-urdumor']);
  // Bônus de conjunto Divino: pontos somados à chance base do status, convertidos em bônus relativo (como o resto desta função)
  const baseDoStatus = EFEITOS_STATUS[status]?.chanceAtivacao ?? 0;
  if (baseDoStatus > 0) for (const fx of passivasDeConjuntoAtivas(h)) if (fx.statusPontos?.status === status) total += (fx.statusPontos.pontos * 100) / baseDoStatus;
  for (const [id, x] of Object.entries(EXCLUSIVAS_DE_STATUS)) {
    if (x.status === status && (h[id] ?? 0) > 0) total += por(x.porNivel, h[id]);
  }
  if ((h['coalescencia'] ?? 0) > 0 && abaixo(e.hpAtacante, e.hpMaxAtacante, 50)) total += por([10, 20, 30], h['coalescencia']);
  // Gemas: Mordida Congelante e Fenda Estável
  total += bonusChanceStatusDeGemas(h, status);
  return total;
}

/** Pontos de chance a somar à chance base do status, a partir do bônus relativo (base 8% e +20% = +1,6 pontos). */
export function chanceExtraRelativaEmPontos(status: EfeitoStatus, bonusRelativoPercentual: number): number {
  const base = EFEITOS_STATUS[status]?.chanceAtivacao ?? 0;
  return (base * bonusRelativoPercentual) / 100;
}

const ADICAO: readonly { id: string; status: EfeitoStatus; chancePercentual: number }[] = [
  { id: 'adicao-de-veneno', status: 'veneno', chancePercentual: 3 },
  { id: 'adicao-de-paralisia', status: 'paralisia', chancePercentual: 2 },
  { id: 'adicao-de-sono', status: 'sono', chancePercentual: 2 },
  { id: 'adicao-de-explosao', status: 'queimadura', chancePercentual: 4 },
];

/** Adição de Veneno, Paralisia, Sono e Explosão: chance fixa por golpe, só se a arma não aplicar aquele status. */
export function adicoesDeStatus(h: HabilidadesArmaduraAtivas | undefined, statusDaArma: readonly EfeitoStatus[]): { status: EfeitoStatus; chancePercentual: number }[] {
  if (!h) return [];
  return ADICAO.filter((a) => (h[a.id] ?? 0) > 0 && !statusDaArma.includes(a.status)).map((a) => ({ status: a.status, chancePercentual: a.chancePercentual }));
}

/** Dano da Queimadura aplicada por quem tem a armadura: Bombardeiro (+10% a +50%) e Artilharia Pesada (+25% e +50%). */
export function bonusDanoQueimaduraDeArmadura(h: HabilidadesArmaduraAtivas | undefined): number {
  if (!h) return 0;
  return ((h['bombardeiro'] ?? 0) > 0 ? por([10, 20, 30, 40, 50], h['bombardeiro']) : 0) + bonusDanoDeStatusDeGemas(h).queimadura;
}

// ---------------------------------------------------------------------------
// Parte 4: resistência a status, Bênção Divina e cura
// ---------------------------------------------------------------------------

const TABELA_RESISTENCIA_CHANCE: readonly { id: string; status: EfeitoStatus; porNivel: readonly number[] }[] = [
  { id: 'resistencia-a-veneno', status: 'veneno', porNivel: [25, 50, 100] },
  { id: 'resistencia-a-paralisia', status: 'paralisia', porNivel: [30, 60, 100] },
  { id: 'resistencia-a-sono', status: 'sono', porNivel: [30, 60, 100] },
  // O Atordoamento do Monster Hunter virou a Loucura; a Explosão, a Queimadura; os Eflúvios, a Podridão Escarlate
  { id: 'resistencia-a-atordoamento', status: 'loucura', porNivel: [40, 70, 100] },
  { id: 'resistencia-a-explosao', status: 'queimadura', porNivel: [25, 50, 100] },
  { id: 'resistencia-a-efluvios', status: 'podridaoEscarlate', porNivel: [25, 50, 100] },
  // Sangramento: os níveis 1 e 2 reduzem o dano; só o 3 anula (imunidade)
  { id: 'resistencia-a-sangramento', status: 'sangramento', porNivel: [0, 0, 100] },
];

/** % a menos na chance de sofrer o status (100 = imune), somado entre as habilidades. */
export function reducaoChanceStatusDeArmadura(h: HabilidadesArmaduraAtivas | undefined, status: EfeitoStatus, rodada = 99): number {
  if (!h) return 0;
  let total = 0;
  for (const t of TABELA_RESISTENCIA_CHANCE) if (t.status === status && (h[t.id] ?? 0) > 0) total += por(t.porNivel, h[t.id]);
  // Gemas: Resistência a status (secundário) e Raiz Profunda (imune a Sono, Paralisia e Congelamento nas primeiras rodadas)
  total += resistenciaAStatusDeGemas(h) + imunidadeInicialDeGemas(h, status, rodada);
  return Math.min(100, total);
}

/** % a menos no dano do status que o personagem sofre (Queimadura, Sangramento, Podridão Escarlate e Veneno); 100 = anula. */
export function reducaoDanoStatusDeArmadura(h: HabilidadesArmaduraAtivas | undefined, status: EfeitoStatus): number {
  if (!h) return 0;
  const nv = (id: string) => h[id] ?? 0;
  let total = 0;
  if (status === 'queimadura') {
    if (nv('resistencia-a-explosao') > 0) total += por([15, 30, 100], nv('resistencia-a-explosao'));
    if (nv('bloqueio-de-calor') > 0) total += 100;
  }
  if (status === 'sangramento' && nv('resistencia-a-sangramento') > 0) total += por([15, 30, 100], nv('resistencia-a-sangramento'));
  if (status === 'podridaoEscarlate') {
    if (nv('resistencia-a-efluvios') > 0) total += por([15, 30, 100], nv('resistencia-a-efluvios'));
    if (nv('especialista-em-efluvios') > 0) total += 100;
  }
  if (status === 'veneno' && nv('especialista-em-efluvios') > 0) total += 20;
  return Math.min(100, total);
}

/** Resistência a Flagelo: % a menos na duração da Queimadura e da Podridão Escarlate (100 = some no fim da rodada). */
export function reducaoDuracaoStatusDeArmadura(h: HabilidadesArmaduraAtivas | undefined, status: EfeitoStatus): number {
  const nivel = h?.['resistencia-a-flagelo'] ?? 0;
  return nivel > 0 && (status === 'queimadura' || status === 'podridaoEscarlate') ? por([50, 75, 100], nivel) : 0;
}

/**
 * Bênção Divina: a cada golpe recebido há 25% de chance (40% no nível 5) de reduzir o dano em 15%, 30%, 50%, 60% e 60%.
 * Soma com as outras reduções de dano recebido, com o teto de 80% (regra 1.2.2). Sem sorteio, não dispara.
 */
export function bencaoDivinaDeArmadura(h: HabilidadesArmaduraAtivas | undefined, sorteio: number | undefined): number {
  const nivel = h?.['bencao-divina'] ?? 0;
  if (nivel <= 0 || sorteio === undefined) return 0;
  return sorteio < (nivel >= 5 ? 40 : 25) ? por([15, 30, 50, 60, 60], nivel) : 0;
}

/** Eficácia das curas de quem tem a armadura: Aumento de Regeneração (+10% a +30%) e Sobrevivente (+5% a +10%), na mesma soma. */
export function bonusCuraDeArmadura(h: HabilidadesArmaduraAtivas | undefined): number {
  if (!h) return 0;
  return bonusCuraDeGemas(h) + ((h['aumento-de-regeneracao'] ?? 0) > 0 ? por([10, 20, 30], h['aumento-de-regeneracao']) : 0) + ((h['sobrevivente'] ?? 0) > 0 ? por([5, 8, 10], h['sobrevivente']) : 0);
}

/** No Ar: +10% de dano nas habilidades de vários golpes (a ação com mais de um golpe). */
export function bonusDanoVariosGolpesDeArmadura(h: HabilidadesArmaduraAtivas | undefined, numeroGolpes: number): number {
  return (h?.['no-ar'] ?? 0) > 0 && numeroGolpes > 1 ? 10 : 0;
}

/** Aumento de Bloqueio: com uma habilidade defensiva ativa (reduzindo o dano), ela reduz +10% do dano recebido. */
export function bonusBloqueioDeArmadura(h: HabilidadesArmaduraAtivas | undefined, reducaoDosEfeitosAtivos: number): number {
  if (!h || reducaoDosEfeitosAtivos <= 0) return 0;
  // Bloqueio: −2% a −10% de dano recebido com uma habilidade defensiva ativa (a parte da recarga saiu do jogo)
  return ((h['aumento-de-bloqueio'] ?? 0) > 0 ? 10 : 0) + ((h.bloqueio ?? 0) > 0 ? por([2, 4, 6, 8, 10], h.bloqueio) : 0);
}

/** Entomologista: pontos percentuais somados à chance de cair um "diverso" de mundo ao vencer (1% de base). */
export function bonusDiversoDeArmadura(h: HabilidadesArmaduraAtivas | undefined): number {
  const nivel = h?.['entomologista'] ?? 0;
  return nivel > 0 ? por([0.5, 1, 2], nivel) : 0;
}

/**
 * Multiplicador do golpe crítico: Reforço Crítico soma ao ×2 (×2,1 / ×2,15 / ×2,2) e, num golpe com elemento,
 * Brilho Crítico (nível 3) e Fulgor Crítico (nível 4) somam +10% e +20% ao dano do crítico.
 */
export function multiplicadorCriticoDeArmadura(base: number, h: HabilidadesArmaduraAtivas | undefined, golpeElemental: boolean): number {
  if (!h) return base;
  const reforco = (h['reforco-critico'] ?? 0) > 0 ? por([0.1, 0.15, 0.2], h['reforco-critico']) : 0;
  const elemental = golpeElemental ? ((h['brilho-critico'] ?? 0) >= 3 ? 10 : 0) + ((h['fulgor-critico'] ?? 0) >= 4 ? 20 : 0) : 0;
  return ((base + reforco) * (100 + elemental + bonusDeGema(h, 'dano-critico'))) / 100;
}

/** Chama Restauradora (nível 3): % do HP máximo recuperado por golpe crítico. */
export function curaPorCriticoDeArmadura(h: HabilidadesArmaduraAtivas | undefined, criticos: number): number {
  return (h?.['chama-restauradora'] ?? 0) >= 3 ? 2 * criticos : 0;
}

/** Velocidade de Regeneração (1% a 3%) e Regeneração Veloz (3% com o HP abaixo de 50%): % do HP máximo por rodada. */
export function regeneracaoPorRodadaDeArmadura(h: HabilidadesArmaduraAtivas | undefined, hp: number, hpMax: number): number {
  if (!h) return 0;
  return regeneracaoDeGemas(h) + curaPorRodadaDaArvore(h, hp, hpMax) + ((h['velocidade-de-regeneracao'] ?? 0) > 0 ? por([1, 2, 3], h['velocidade-de-regeneracao']) : 0)
    + ((h['regeneracao-veloz'] ?? 0) > 0 && abaixo(hp, hpMax, 50) ? 3 : 0);
}

/** Surto de Vigor: % do Sobreescudo máximo recuperado por rodada. */
export function surtoDeVigorDeArmadura(h: HabilidadesArmaduraAtivas | undefined): number {
  return (h?.['surto-de-vigor'] ?? 0) > 0 ? por([2, 4, 6], h!['surto-de-vigor']) : 0;
}

/** Polimento Protetor: quando o monstro acerta, 20% de chance de ganhar Sobreescudo de 5% do HP máximo (retorna o %). */
export function polimentoProtetorDeArmadura(h: HabilidadesArmaduraAtivas | undefined, sorteio: number | undefined): number {
  return (h?.['polimento-protetor'] ?? 0) > 0 && sorteio !== undefined && sorteio < 20 ? 5 : 0;
}

/** Pouso Seguro: o primeiro golpe que o personagem sofre na luta causa −30% de dano. */
export function reducaoPrimeiroGolpeDeArmadura(h: HabilidadesArmaduraAtivas | undefined, primeiroGolpeRecebido: boolean): number {
  return primeiroGolpeRecebido && (h?.['pouso-seguro'] ?? 0) > 0 ? 30 : 0;
}

/** Espancador: o golpe que quebra o Sobreescudo do alvo causa +15% de dano extra. */
export function bonusEspancadorDeArmadura(h: HabilidadesArmaduraAtivas | undefined): number {
  return (h?.espancador ?? 0) > 0 ? 15 : 0;
}

/** Ladrão de Vigor: Enfraquecimento (−2% a −6% do dano do alvo por 2 rodadas) em cada golpe que acerta. */
export function ladraoDeVigorDeArmadura(h: HabilidadesArmaduraAtivas | undefined): number {
  return (h?.['ladrao-de-vigor'] ?? 0) > 0 ? por([2, 3, 4, 5, 6], h!['ladrao-de-vigor']) : 0;
}

/** Ressuscitar: uma vez por luta, ao cair abaixo de 25% do HP. */
export function ressuscitarDisparaDeArmadura(h: HabilidadesArmaduraAtivas | undefined, hp: number, hpMax: number, jaUsou: boolean): boolean {
  return (h?.ressuscitar ?? 0) > 0 && !jaUsou && hp > 0 && abaixo(hp, hpMax, 25);
}

/** Bateria (nível 5): 3 golpes recebidos dão Sobreescudo de 10% do HP máximo e imunidade a Loucura e Paralisia. */
export function bateriaDeArmadura(h: HabilidadesArmaduraAtivas | undefined): boolean {
  return (h?.bateria ?? 0) >= 5;
}

/** Aura Gélida: o bônus está pronto no começo da luta e volta depois de 3 rodadas sem atacar. */
export function auraGelidaProntaDeArmadura(ultimaRodadaDeAtaque: number | undefined, rodada: number): boolean {
  return ultimaRodadaDeAtaque === undefined || rodada - ultimaRodadaDeAtaque >= 4;
}

/** Espinhos de Dravakhar: % do dano recebido devolvido ao atacante (nível 1 só o dano físico; do nível 2 em diante, todo). */
export function danoRefletidoDeArmadura(h: HabilidadesArmaduraAtivas | undefined, danoRecebido: number, ehDanoFisico: boolean): number {
  const nivel = h?.['espinhos-de-dravakhar'] ?? 0;
  let percentual = 0;
  if (nivel > 0 && !(nivel < 2 && !ehDanoFisico)) percentual += por([5, 10, 15], nivel);
  // Forja de Kragmoor nível 3: devolve 5% do dano físico recebido
  if ((h?.['forja-de-kragmoor'] ?? 0) >= 3 && ehDanoFisico) percentual += 5;
  // Gemas: Pele de Obsidiana (nível 3, físico) e o reflexo de dano secundário
  if (ehDanoFisico) percentual += reflexoFisicoDeGemas(h);
  percentual += reflexoDeDanoDeGemas(h);
  if (percentual <= 0 || danoRecebido <= 0) return 0;
  return Math.floor((danoRecebido * percentual) / 100);
}

/** Espinhos de Dravakhar: chance (%) de o dano devolvido causar Sangramento no atacante. */
export function chanceSangramentoRefletidoDeArmadura(h: HabilidadesArmaduraAtivas | undefined): number {
  const nivel = h?.['espinhos-de-dravakhar'] ?? 0;
  return nivel > 0 ? por([0, 10, 15], nivel) : 0;
}

/** Manto de Urdumor: % do dano causado que volta como HP. */
export function rouboDeVidaDeArmadura(h: HabilidadesArmaduraAtivas | undefined): number {
  const nivel = h?.['manto-de-urdumor'] ?? 0;
  let total = (nivel > 0 ? por([1, 2, 3], nivel) : 0) + bonusDeGema(h, 'roubo-de-vida');
  for (const [id, porNivel] of Object.entries(EXCLUSIVAS_DE_ROUBO_DE_VIDA)) if ((h?.[id] ?? 0) > 0) total += por(porNivel, h![id]);
  if (h) for (const fx of passivasDeConjuntoAtivas(h)) total += fx.rouboDeVida ?? 0;
  return total;
}
