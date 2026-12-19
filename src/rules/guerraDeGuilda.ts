import type { EmblemaRaridade } from './emblemas';
import { bonusDoRamo, NIVEL_MAXIMO_DO_RAMO, RAMOS_DA_PESQUISA, type BonusDeGuilda, type PesquisaDaGuilda, type RamoDaPesquisa } from './pesquisa';
import { semanaDe } from './chefeSemanal';

/**
 * Guerras de guilda e domínio de territórios (nível 5, Proeminente). Proposta do Claude de 19/12/2026 com as respostas do Yuri
 * (`docs/GUILDA_GUERRAS.md`); os NÚMEROS são proposta, a confirmar. Inscrição na quarta, batalha no sábado (assíncrona, 3 ataques por
 * membro, PvP contra as fichas dos membros das outras guildas do mesmo território e contra a Guarnição), resultado no domingo 0h.
 * Regras puras: nada aqui lê o banco.
 */

export const NIVEL_DA_GUILDA_PARA_GUERRA = 5;
export const ATAQUES_POR_MEMBRO = 3;
/** Defensores NPC de cada Guarnição. */
export const DEFENSORES_DA_GUARNICAO = 20;
/** Pontos máximos por defensor, por guilda atacante. */
export const PONTOS_MAXIMOS_POR_DEFENSOR = 2;
/** Uma vitória que deixa mais que isto da vida do atacante vale o dobro. */
export const VIDA_PARA_VITORIA_FORTE = 0.5;
export const DIAMANTES_DO_MELHOR_ATACANTE = 20;

export const FASES_DA_GUERRA = ['espera', 'inscricao', 'preparacao', 'batalha', 'resultado'] as const;
export type FaseDaGuerra = (typeof FASES_DA_GUERRA)[number];

const DIA_MS = 86_400_000;
const diaDeBrasilia = (data: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(data);

/** O dia da semana no horário de Brasília: 0 = segunda ... 6 = domingo. */
export function diaDaSemanaDeBrasilia(agora: Date): number {
  const dia = diaDeBrasilia(agora);
  return (new Date(`${dia}T12:00:00Z`).getUTCDay() + 6) % 7;
}

/** A guerra da semana (id = a segunda-feira, como no Chefe de guildas). */
export const semanaDaGuerra = semanaDe;

/**
 * Segunda e terça: espera (a guerra nova ainda não abriu); quarta: inscrição; quinta e sexta: preparação; sábado: batalha;
 * domingo: resultado (sai às 0h, antes do fim do Chefe de guildas e da Arena).
 */
export function faseDaGuerra(agora: Date): FaseDaGuerra {
  const d = diaDaSemanaDeBrasilia(agora);
  if (d <= 1) return 'espera';
  if (d === 2) return 'inscricao';
  if (d <= 4) return 'preparacao';
  if (d === 5) return 'batalha';
  return 'resultado';
}

/** O que cada território dá (a fração é do teto da Pesquisa de guilda no ramo: 10 níveis). */
export type BonusDeTerritorio = Partial<Record<RamoDaPesquisa, number>>;

const TETO_DO_RAMO: Readonly<Record<RamoDaPesquisa, number>> = Object.fromEntries(RAMOS_DA_PESQUISA.map((r) => [r.id, r.porNivel * NIVEL_MAXIMO_DO_RAMO])) as Record<RamoDaPesquisa, number>;

export interface Territorio {
  id: string;
  /** O id da localidade no Modo História. */
  nome: string;
  dificuldade: number;
  nivelDeGuilda: number;
  /** Ramos do bônus e a fração do teto da Pesquisa. */
  ramos: readonly RamoDaPesquisa[];
  fracao: number;
  /** Poder da Guarnição em relação à guilda inscrita mais forte. */
  guarnicaoPoder: number;
  /** Parte dos pontos possíveis contra a Guarnição que o vencedor precisa ter feito. */
  minimoContraGuarnicao: number;
  /** Raridade do baú de emblema do 1º lugar. */
  bau: EmblemaRaridade;
}

export const TERRITORIOS: readonly Territorio[] = [
  { id: 'floresta-velaria', nome: 'Floresta de Velária', dificuldade: 1, nivelDeGuilda: 5, ramos: ['xp'], fracao: 0.2, guarnicaoPoder: 0.5, minimoContraGuarnicao: 0.2, bau: 'raro' },
  { id: 'salgueira', nome: 'Salgueira', dificuldade: 2, nivelDeGuilda: 5, ramos: ['ouro'], fracao: 0.3, guarnicaoPoder: 0.6, minimoContraGuarnicao: 0.25, bau: 'raro' },
  { id: 'trigalva', nome: 'Trigalva', dificuldade: 3, nivelDeGuilda: 5, ramos: ['xpGuilda'], fracao: 0.4, guarnicaoPoder: 0.7, minimoContraGuarnicao: 0.3, bau: 'muitoRaro' },
  { id: 'charcos-de-namar', nome: 'Charcos de Namar', dificuldade: 4, nivelDeGuilda: 6, ramos: ['materiais'], fracao: 0.5, guarnicaoPoder: 0.8, minimoContraGuarnicao: 0.35, bau: 'muitoRaro' },
  { id: 'planicies-de-arvend', nome: 'Planícies de Arvend', dificuldade: 5, nivelDeGuilda: 6, ramos: ['contratos'], fracao: 0.6, guarnicaoPoder: 0.9, minimoContraGuarnicao: 0.4, bau: 'epico' },
  { id: 'serra-muda', nome: 'Serra da Caverna Muda', dificuldade: 6, nivelDeGuilda: 7, ramos: ['incursao'], fracao: 0.7, guarnicaoPoder: 1.0, minimoContraGuarnicao: 0.45, bau: 'epico' },
  { id: 'montanhas-de-althor', nome: 'Montanhas Geladas de Althor', dificuldade: 7, nivelDeGuilda: 7, ramos: ['xp', 'ouro'], fracao: 0.85, guarnicaoPoder: 1.1, minimoContraGuarnicao: 0.5, bau: 'lendario' },
  { id: 'eldervar', nome: 'Eldervar', dificuldade: 8, nivelDeGuilda: 8, ramos: ['xp', 'ouro', 'xpGuilda'], fracao: 1, guarnicaoPoder: 1.2, minimoContraGuarnicao: 0.6, bau: 'mitico' },
];
export const TERRITORIOS_MAP: Readonly<Record<string, Territorio>> = Object.fromEntries(TERRITORIOS.map((t) => [t.id, t]));
export const ehTerritorio = (v: unknown): v is string => typeof v === 'string' && !!TERRITORIOS_MAP[v];

/** O bônus do território, por ramo, na unidade do ramo (por exemplo 2 = +2%). */
export function bonusDoTerritorio(id: string | undefined): BonusDeTerritorio {
  const t = id ? TERRITORIOS_MAP[id] : undefined;
  if (!t) return {};
  return Object.fromEntries(t.ramos.map((r) => [r, Math.round(TETO_DO_RAMO[r] * t.fracao * 100) / 100]));
}

/** Pesquisa e Território não somam no mesmo ramo: vale o maior dos dois. */
export function maiorBonusPorRamo(pesquisa: BonusDeTerritorio, territorio: BonusDeTerritorio): BonusDeTerritorio {
  const r: BonusDeTerritorio = {};
  for (const ramo of RAMOS_DA_PESQUISA) {
    const v = Math.max(pesquisa[ramo.id] ?? 0, territorio[ramo.id] ?? 0);
    if (v > 0) r[ramo.id] = v;
  }
  return r;
}

/** O que a guilda usa de bônus por ramo: o maior entre a Pesquisa e o Território que ela domina. */
export function bonusDoRamoDaGuilda(g: { pesquisa?: PesquisaDaGuilda; territorio?: string }, ramo: RamoDaPesquisa): number {
  return Math.max(bonusDoRamo(g.pesquisa, ramo), bonusDoTerritorio(g.territorio)[ramo] ?? 0);
}

/** O que vai para o personagem de cada membro (xp, ouro e materiais), já com o Território. */
export function bonusDosMembrosDaGuilda(g: { pesquisa?: PesquisaDaGuilda; territorio?: string }): BonusDeGuilda | undefined {
  const b = { xp: bonusDoRamoDaGuilda(g, 'xp'), ouro: bonusDoRamoDaGuilda(g, 'ouro'), materiais: bonusDoRamoDaGuilda(g, 'materiais') };
  return b.xp || b.ouro || b.materiais ? b : undefined;
}

export const guildaPodeDisputar = (t: Territorio, nivelDaGuilda: number) => nivelDaGuilda >= Math.max(NIVEL_DA_GUILDA_PARA_GUERRA, t.nivelDeGuilda);

/** O poder de cada defensor da Guarnição, a partir da guilda inscrita mais forte. */
export const poderDaGuarnicao = (t: Territorio, poderDaGuildaMaisForte: number) => Math.round(Math.max(0, poderDaGuildaMaisForte) * t.guarnicaoPoder);

// ---------------------------------------------------------------------------
// Pontuação
// ---------------------------------------------------------------------------

/** 0 (derrota ou empate), 1 (vitória) ou 2 (vitória com mais de 50% da vida do atacante sobrando). */
export function pontosDoAtaque(venceu: boolean, vidaRestante: number, vidaMaxima: number): 0 | 1 | 2 {
  if (!venceu) return 0;
  return vidaMaxima > 0 && vidaRestante / vidaMaxima > VIDA_PARA_VITORIA_FORTE ? 2 : 1;
}

/** O melhor resultado de cada defensor contra esta guilda (defensor → 0, 1 ou 2). */
export type MelhorPorDefensor = Record<string, number>;

export function registrarAtaque(melhor: MelhorPorDefensor, defensor: string, pontos: number): MelhorPorDefensor {
  const atual = melhor[defensor] ?? 0;
  const novo = Math.min(PONTOS_MAXIMOS_POR_DEFENSOR, Math.max(0, Math.floor(pontos)));
  return novo > atual ? { ...melhor, [defensor]: novo } : melhor;
}

export const somaDePontos = (melhor: MelhorPorDefensor) => Object.values(melhor).reduce((s, n) => s + n, 0);

/** Pontos por membro (os que estavam na guilda no sábado 0h), com 2 casas. */
export const notaDaGuilda = (pontos: number, membros: number) => (membros > 0 ? Math.round((pontos / membros) * 100) / 100 : 0);

export const ataquesRestantes = (usados: number) => Math.max(0, ATAQUES_POR_MEMBRO - Math.max(0, Math.floor(usados)));

export interface PlacarDaGuilda {
  guildaId: string;
  /** Pontos contra jogadores de outras guildas e contra a Guarnição, separados. */
  pontosContraJogadores: number;
  pontosContraGuarnicao: number;
  membros: number;
  ataques: number;
  /** ISO: quando se inscreveu (último desempate). */
  inscritaEm: string;
}

export const pontosDoPlacar = (p: PlacarDaGuilda) => p.pontosContraJogadores + p.pontosContraGuarnicao;
export const notaDoPlacar = (p: PlacarDaGuilda) => notaDaGuilda(pontosDoPlacar(p), p.membros);

/** Maior nota; depois mais pontos; depois menos ataques; depois o dono anterior; depois quem se inscreveu primeiro. */
export function ordenarPlacares(placares: readonly PlacarDaGuilda[], donoAnterior?: string): PlacarDaGuilda[] {
  return [...placares].sort(
    (a, b) =>
      notaDoPlacar(b) - notaDoPlacar(a) ||
      pontosDoPlacar(b) - pontosDoPlacar(a) ||
      a.ataques - b.ataques ||
      Number(b.guildaId === donoAnterior) - Number(a.guildaId === donoAnterior) ||
      Date.parse(a.inscritaEm) - Date.parse(b.inscritaEm) ||
      a.guildaId.localeCompare(b.guildaId)
  );
}

export const minimoDePontosContraAGuarnicao = (t: Territorio) => Math.ceil(t.minimoContraGuarnicao * DEFENSORES_DA_GUARNICAO * PONTOS_MAXIMOS_POR_DEFENSOR);

export interface ResultadoDoTerritorio {
  /** Da 1ª à última colocada. */
  ordem: PlacarDaGuilda[];
  /** Quem passa a ser dona: a 1ª, se fez os pontos mínimos contra a Guarnição; senão o dono de antes continua (ou fica vazio). */
  donaDepois: string | null;
  mudou: boolean;
}

export function resultadoDoTerritorio(t: Territorio, placares: readonly PlacarDaGuilda[], donoAnterior: string | null): ResultadoDoTerritorio {
  const ordem = ordenarPlacares(placares, donoAnterior ?? undefined);
  const primeira = ordem[0];
  const conquistou = !!primeira && primeira.pontosContraGuarnicao >= minimoDePontosContraAGuarnicao(t);
  const donaDepois = conquistou ? primeira.guildaId : donoAnterior;
  return { ordem, donaDepois, mudou: donaDepois !== donoAnterior };
}

// ---------------------------------------------------------------------------
// Prêmios
// ---------------------------------------------------------------------------

const RARIDADES: readonly EmblemaRaridade[] = ['comum', 'raro', 'muitoRaro', 'epico', 'lendario', 'mitico'];
export const raridadeAbaixo = (r: EmblemaRaridade): EmblemaRaridade => RARIDADES[Math.max(0, RARIDADES.indexOf(r) - 1)];

/** Os prêmios do território 1 (os outros multiplicam ouro e XP de guilda por `multiplicadorDoTerritorio`). */
export const PREMIOS_BASE_DA_GUERRA = [
  { posicao: 1, ouro: 6000, xpGuilda: 2500 },
  { posicao: 2, ouro: 4000, xpGuilda: 1500 },
  { posicao: 3, ouro: 3000, xpGuilda: 1000 },
  { posicao: 4, ouro: 2500, xpGuilda: 800 },
] as const;

export const multiplicadorDoTerritorio = (t: Territorio) => 1 + 0.1 * (t.dificuldade - 1);

export interface PremioDaGuerra {
  ouro: number;
  xpGuilda: number;
  /** Um baú de emblema por membro que atacou, só para o 1º (raridade do território) e o 2º (uma abaixo). */
  bau?: EmblemaRaridade;
}

/** O prêmio de cada membro que fez pelo menos 1 ataque, pela posição da guilda (1 = vencedora, mesmo sem os pontos mínimos). */
export function premioDaPosicao(t: Territorio, posicao: number): PremioDaGuerra {
  const base = PREMIOS_BASE_DA_GUERRA[Math.min(Math.max(1, Math.floor(posicao)), PREMIOS_BASE_DA_GUERRA.length) - 1];
  const m = multiplicadorDoTerritorio(t);
  const bau = posicao === 1 ? t.bau : posicao === 2 ? raridadeAbaixo(t.bau) : undefined;
  return { ouro: Math.round(base.ouro * m), xpGuilda: Math.round(base.xpGuilda * m), ...(bau ? { bau } : {}) };
}

/** Documento genérico da coleção `guerras` (inscrição, ficha congelada, resultado fechado ou dono do território). */
export type DocDeGuerra = Record<string, unknown>;
/** Filtro por igualdade nos campos do documento. */
export type FiltroDeGuerra = Record<string, string | number | boolean>;
