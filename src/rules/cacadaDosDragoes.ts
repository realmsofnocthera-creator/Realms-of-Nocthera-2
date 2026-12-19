import type { RaridadeArma } from '@/rules/armas';
import type { GlifoDeMaterial } from '@/assets/forjaItens';

/**
 * Caçadas dos Dragões (Temporada 0, planejamento em `docs/CACADAS_DOS_DRAGOES.md`, decidido pelo Yuri em 17 e 19/12/2026).
 * Dois dragões, 7 dificuldades (6★ a 12★) que abrem de 3 em 3 dias, Entradas diárias, 21 materiais por dragão e a Forja do Dragão.
 * Os números que o Yuri ainda não aprovou estão marcados "proposta".
 */

export type IdDoDragao = 'kaldrun' | 'devorador-de-essencia';

export interface DefinicaoDoDragao {
  id: IdDoDragao;
  nome: string;
  titulo: string;
  /** Prefixo dos ids de material, de equipamento e do Fragmento. */
  curto: string;
  elementos: readonly string[];
  efeitoQueCausa: 'sangramento' | 'maldicao';
}

export const DRAGOES: readonly DefinicaoDoDragao[] = [
  { id: 'kaldrun', nome: 'Kaldrun', titulo: 'o Dragão Ancião, o Protetor', curto: 'kaldrun', elementos: ['sagrado', 'terra'], efeitoQueCausa: 'sangramento' },
  { id: 'devorador-de-essencia', nome: 'O Devorador de Essência', titulo: 'o Dragão Demoníaco', curto: 'devorador', elementos: ['sombrio', 'fogo'], efeitoQueCausa: 'maldicao' },
];

export const DRAGOES_MAP: Readonly<Record<IdDoDragao, DefinicaoDoDragao>> = {
  kaldrun: DRAGOES[0],
  'devorador-de-essencia': DRAGOES[1],
};

export const ehDragao = (v: unknown): v is IdDoDragao => v === 'kaldrun' || v === 'devorador-de-essencia';

// ───────────────────────── Dificuldades (6★ a 12★) ─────────────────────────

export type EstrelaDoDragao = 6 | 7 | 8 | 9 | 10 | 11 | 12;
export const ESTRELAS_DOS_DRAGOES: readonly EstrelaDoDragao[] = [6, 7, 8, 9, 10, 11, 12];
export const ehEstrelaDoDragao = (v: unknown): v is EstrelaDoDragao => typeof v === 'number' && (ESTRELAS_DOS_DRAGOES as readonly number[]).includes(v);

export interface DificuldadeDoDragao {
  estrela: EstrelaDoDragao;
  /** Quando abre (Brasília). A 6★ abre com a temporada; as outras de 3 em 3 dias, à 0h. */
  abreEm: string;
  nivelMinimo: number;
  /** Exige o Grau II (a partir da 10★). */
  grauII: boolean;
  /** Índices da curva (6★ = 100): vida ×1,55, ataque ×1,30 e defesa ×1,20 por degrau. */
  indiceVida: number;
  indiceAtaque: number;
  indiceDefesa: number;
  /** Resistência elemental do dragão, em pontos percentuais (20% na 6★, +3 por degrau). */
  resistenciaPercentual: number;
  /** Rodadas esperadas de uma luta e o limite antes da Fúria (+10% de dano por rodada depois). */
  rodadasAlvo: number;
  limiteDaFuria: number;
  /** Fragmentos do dragão e ouro por vitória. */
  fragmentos: number;
  ouro: number;
  /** Primeira vitória em cada dragão (uma vez). */
  primeiraVitoria: { diamantes: number; tickets: number };
}

const degrau = (i: number, base: number, fator: number) => Math.round(base * fator ** i);

const PARAMETROS: ReadonlyArray<Omit<DificuldadeDoDragao, 'indiceVida' | 'indiceAtaque' | 'indiceDefesa' | 'resistenciaPercentual'>> = [
  { estrela: 6, abreEm: '2026-12-27T20:00:00-03:00', nivelMinimo: 20, grauII: false, rodadasAlvo: 8, limiteDaFuria: 16, fragmentos: 3, ouro: 250, primeiraVitoria: { diamantes: 30, tickets: 0 } },
  { estrela: 7, abreEm: '2026-12-30T00:00:00-03:00', nivelMinimo: 23, grauII: false, rodadasAlvo: 10, limiteDaFuria: 20, fragmentos: 4, ouro: 400, primeiraVitoria: { diamantes: 40, tickets: 0 } },
  { estrela: 8, abreEm: '2027-01-02T00:00:00-03:00', nivelMinimo: 26, grauII: false, rodadasAlvo: 12, limiteDaFuria: 24, fragmentos: 6, ouro: 600, primeiraVitoria: { diamantes: 60, tickets: 1 } },
  { estrela: 9, abreEm: '2027-01-05T00:00:00-03:00', nivelMinimo: 30, grauII: false, rodadasAlvo: 15, limiteDaFuria: 30, fragmentos: 8, ouro: 900, primeiraVitoria: { diamantes: 80, tickets: 1 } },
  { estrela: 10, abreEm: '2027-01-08T00:00:00-03:00', nivelMinimo: 31, grauII: true, rodadasAlvo: 18, limiteDaFuria: 36, fragmentos: 12, ouro: 1400, primeiraVitoria: { diamantes: 120, tickets: 1 } },
  { estrela: 11, abreEm: '2027-01-11T00:00:00-03:00', nivelMinimo: 40, grauII: true, rodadasAlvo: 21, limiteDaFuria: 42, fragmentos: 18, ouro: 2000, primeiraVitoria: { diamantes: 180, tickets: 2 } },
  { estrela: 12, abreEm: '2027-01-14T00:00:00-03:00', nivelMinimo: 50, grauII: true, rodadasAlvo: 24, limiteDaFuria: 48, fragmentos: 26, ouro: 3000, primeiraVitoria: { diamantes: 300, tickets: 3 } },
];

export const DIFICULDADES_DO_DRAGAO: readonly DificuldadeDoDragao[] = PARAMETROS.map((p, i) => ({
  ...p,
  indiceVida: degrau(i, 100, 1.55),
  indiceAtaque: degrau(i, 100, 1.3),
  indiceDefesa: degrau(i, 100, 1.2),
  resistenciaPercentual: 20 + 3 * i,
}));

export const DIFICULDADE_DO_DRAGAO_MAP: Readonly<Record<number, DificuldadeDoDragao>> = Object.fromEntries(DIFICULDADES_DO_DRAGAO.map((d) => [d.estrela, d]));

/** A 6★ de base: a vida, a força e a DEF de um chefe-chave 6★ (Raizark, 4.190 de vida, 117 de força), proposta a calibrar por simulação. */
export const BASE_DA_6_ESTRELAS = { hp: 4200, forca: 120, nivel: 21, mitigacao: 60 } as const;

/** Quanto sobe o dano por rodada passado o limite da Fúria. */
export const BONUS_DA_FURIA_POR_RODADA = 10;

/** A dificuldade está aberta? (Não precisa ter vencido a anterior; só a data e o nível.) */
export function dificuldadeAberta(estrela: EstrelaDoDragao, agora: Date): boolean {
  return agora.getTime() >= new Date(DIFICULDADE_DO_DRAGAO_MAP[estrela].abreEm).getTime();
}

// ───────────────────────── Entradas e Varredura ─────────────────────────

export const ENTRADAS_GRATIS_POR_DIA = 30;
export const ENTRADAS_COMPRAVEIS_POR_DIA = 30;
export const CUSTO_DA_ENTRADA = 5;
/** A Varredura exige ter vencido a dificuldade uma vez com mais de 50% de vida sobrando. */
export const VIDA_MINIMA_PARA_VARREDURA = 50;
export const MAXIMO_DA_VARREDURA = 30;

// ───────────────────────── Materiais (21 por dragão) ─────────────────────────

export const RARIDADES_DO_DRAGAO: readonly RaridadeArma[] = ['comum', 'raro', 'muitoRaro', 'epico', 'lendario', 'mitico', 'divino'];
export type TipoDeMaterialDoDragao = 'a' | 'b' | 'c';
export const TIPOS_DE_MATERIAL: readonly TipoDeMaterialDoDragao[] = ['a', 'b', 'c'];

export interface MaterialDoDragao {
  id: string;
  dragao: IdDoDragao;
  raridade: RaridadeArma;
  tipo: TipoDeMaterialDoDragao;
  nome: string;
  /** Os glifos dos materiais que já existem; a cor da raridade os pinta. */
  glifo: GlifoDeMaterial;
}

const NOMES: Record<IdDoDragao, Record<RaridadeArma, readonly [string, string, string]>> = {
  kaldrun: {
    comum: ['Escama de Ouro Gasta', 'Garra Cega', 'Pó Dourado'],
    raro: ['Escama Polida', 'Garra do Protetor', 'Brasa de Âmbar'],
    muitoRaro: ['Placa Ancestral', 'Presa Dourada', 'Lágrima de Sol'],
    epico: ['Couraça do Ancião', 'Olho do Ancião', 'Fragmento de Auréola'],
    lendario: ['Escama Lendária de Kaldrun', 'Garra da Vigília', 'Coração de Âmbar'],
    mitico: ['Escama Mítica da Aurora', 'Chifre Sagrado', 'Núcleo da Aurora'],
    divino: ['Escama Ancestral', 'Presa do Último Juramento', 'Essência Ancestral'],
  },
  'devorador-de-essencia': {
    comum: ['Escama Carmesim', 'Garra Rubra', 'Cinza Faminta'],
    raro: ['Escama Rachada', 'Garra Faminta', 'Brasa Roxa'],
    muitoRaro: ['Placa Devorada', 'Presa Roxa', 'Lágrima de Sangue'],
    epico: ['Couraça Voraz', 'Olho de Brasa', 'Fragmento de Eclipse'],
    lendario: ['Escama Lendária do Devorador', 'Garra do Banquete', 'Coração Voraz'],
    mitico: ['Escama Mítica do Eclipse', 'Chifre da Fome', 'Núcleo do Eclipse'],
    divino: ['Escama Devorada', 'Presa do Último Banquete', 'Essência Devorada'],
  },
};

/** O glifo de cada material, por raridade e tipo (A = couro e escama, B = garra, presa e olho, C = núcleo e essência). */
const GLIFOS: Record<RaridadeArma, readonly [GlifoDeMaterial, GlifoDeMaterial, GlifoDeMaterial]> = {
  comum: ['escama', 'garra', 'po'],
  raro: ['escama', 'garra', 'chama'],
  muitoRaro: ['escama', 'presa', 'gota'],
  epico: ['escama', 'olho', 'cristal'],
  lendario: ['escama', 'garra', 'coracao'],
  mitico: ['escama', 'chifre', 'nucleo'],
  divino: ['escama', 'presa', 'espectral'],
};

export const idDoMaterialDoDragao = (dragao: IdDoDragao, raridade: RaridadeArma, tipo: TipoDeMaterialDoDragao) => `dragao-${DRAGOES_MAP[dragao].curto}-${raridade}-${tipo}`;

export const MATERIAIS_DOS_DRAGOES: readonly MaterialDoDragao[] = DRAGOES.flatMap((d) =>
  RARIDADES_DO_DRAGAO.flatMap((raridade) =>
    TIPOS_DE_MATERIAL.map((tipo, i): MaterialDoDragao => ({
      id: idDoMaterialDoDragao(d.id, raridade, tipo),
      dragao: d.id,
      raridade,
      tipo,
      nome: NOMES[d.id][raridade][i],
      glifo: GLIFOS[raridade][i],
    }))
  )
);

export const MATERIAIS_DOS_DRAGOES_MAP: Readonly<Record<string, MaterialDoDragao>> = Object.fromEntries(MATERIAIS_DOS_DRAGOES.map((m) => [m.id, m]));

export const ehMaterialDeDragao = (id: string): boolean => id in MATERIAIS_DOS_DRAGOES_MAP;

/** O Fragmento do dragão (um por dragão): entra na Forja e na Troca. */
export const idDoFragmento = (d: IdDoDragao) => `fragmento-${DRAGOES_MAP[d].curto}`;
export const FRAGMENTOS_DOS_DRAGOES: Readonly<Record<IdDoDragao, { id: string; nome: string }>> = {
  kaldrun: { id: idDoFragmento('kaldrun'), nome: 'Fragmento de Kaldrun' },
  'devorador-de-essencia': { id: idDoFragmento('devorador-de-essencia'), nome: 'Fragmento do Devorador' },
};

/** Chance (%) por vitória de sair cada raridade, por estrela. O Comum é garantido (100%). Pior que o Divino: proposta a calibrar. */
export const CHANCE_DE_MATERIAL: Readonly<Record<EstrelaDoDragao, Readonly<Record<RaridadeArma, number>>>> = {
  6: { comum: 100, raro: 42, muitoRaro: 14, epico: 5, lendario: 1.4, mitico: 0.25, divino: 0.04 },
  7: { comum: 100, raro: 45, muitoRaro: 17, epico: 6.5, lendario: 2, mitico: 0.4, divino: 0.08 },
  8: { comum: 100, raro: 48, muitoRaro: 20, epico: 8.5, lendario: 2.8, mitico: 0.65, divino: 0.15 },
  9: { comum: 100, raro: 52, muitoRaro: 24, epico: 11, lendario: 4, mitico: 1, divino: 0.27 },
  10: { comum: 100, raro: 56, muitoRaro: 28, epico: 14, lendario: 5.5, mitico: 1.6, divino: 0.48 },
  11: { comum: 100, raro: 60, muitoRaro: 33, epico: 18, lendario: 7.5, mitico: 2.5, divino: 0.75 },
  12: { comum: 100, raro: 65, muitoRaro: 38, epico: 22, lendario: 10, mitico: 4, divino: 1 },
};

/** Quantas unidades saem num sorteio: Comum 2 a 4; Raro a Lendário 1 a 3; Mítico e Divino sempre 1. */
export const QUANTIDADE_POR_SORTEIO: Readonly<Record<RaridadeArma, readonly [number, number]>> = {
  comum: [2, 4],
  raro: [1, 3],
  muitoRaro: [1, 3],
  epico: [1, 3],
  lendario: [1, 3],
  mitico: [1, 1],
  divino: [1, 1],
};

/** Garantia (proposta): vitórias sem o item que garantem a próxima. Um contador por dragão. */
export const GARANTIA_DO_DIVINO = { estrelaMinima: 12 as EstrelaDoDragao, vitorias: 80 };
export const GARANTIA_DO_MITICO = { estrelaMinima: 11 as EstrelaDoDragao, vitorias: 40 };

/** O primeiro dia (Brasília) de cada vitória dá os Fragmentos em dobro. */
export const MULTIPLICADOR_DA_PRIMEIRA_DO_DIA = 2;
/** XP de cada vitória: 2,5% da base de um monstro daquela estrela (proposta). */
export const PERCENTUAL_DE_XP = 2.5;

// ───────────────────────── Troca de materiais ─────────────────────────

/** Fragmentos por unidade na Troca (só Comum a Épico); Lendário, Mítico e Divino não se compram. */
export const PRECO_DA_TROCA: Readonly<Partial<Record<RaridadeArma, number>>> = { comum: 10, raro: 30, muitoRaro: 90, epico: 270 };
export const LIMITE_DA_TROCA_POR_DIA = 100;

export const TITULO_CACADOR_DE_DRAGOES = 'cacador-de-dragoes';

/** O Ticket do Desejo (a primeira vitória a partir da 8★ dá um). Guardado no inventário até o gacha da temporada ficar pronto. */
export const ID_TICKET_DO_DESEJO = 'ticket-do-desejo';

/** Nome dos itens do modo que não são materiais (Fragmentos e o Ticket), para o inventário e as mensagens. */
export const NOME_DO_ITEM_DE_DRAGAO: Readonly<Record<string, string>> = {
  [FRAGMENTOS_DOS_DRAGOES.kaldrun.id]: FRAGMENTOS_DOS_DRAGOES.kaldrun.nome,
  [FRAGMENTOS_DOS_DRAGOES['devorador-de-essencia'].id]: FRAGMENTOS_DOS_DRAGOES['devorador-de-essencia'].nome,
  [ID_TICKET_DO_DESEJO]: 'Ticket do Desejo',
};

export interface HabilidadeDoDragaoNaTela {
  nome: string;
  /** A partir de qual estrela ela aparece. */
  desde: EstrelaDoDragao;
  descricao: string;
}

/**
 * As habilidades dos dragões que o motor já tem (mostradas na tela). As que mudam as regras do motor (Escamas que renovam, Devorar Essência,
 * Despertar, Coro das Almas, Juramento Final e Banquete Final) entram uma de cada vez e só aparecem aqui quando funcionarem de verdade.
 */
export const HABILIDADES_DOS_DRAGOES: Readonly<Record<IdDoDragao, readonly HabilidadeDoDragaoNaTela[]>> = {
  kaldrun: [
    { nome: 'Garra Dourada', desde: 6, descricao: 'Golpe sagrado em toda rodada.' },
    { nome: 'Escamas do Protetor', desde: 6, descricao: 'Começa a luta com um Sobreescudo de 20% da vida.' },
    { nome: 'Sopro Sagrado', desde: 7, descricao: 'A cada 5 rodadas, cerca de 220% de dano sagrado.' },
    { nome: 'Tremor do Ancião', desde: 9, descricao: 'A cada 6 rodadas, cerca de 160% de dano de terra, com Sangramento.' },
  ],
  'devorador-de-essencia': [
    { nome: 'Mordida Rubra', desde: 6, descricao: 'Golpe sombrio que cura o dragão em 15% do dano causado.' },
    { nome: 'Fome', desde: 7, descricao: '+3% de dano por rodada, até 45%.' },
    { nome: 'Chama Sombria', desde: 9, descricao: 'A cada 5 rodadas, 3 golpes de 80% (fogo) com Maldição.' },
  ],
};
