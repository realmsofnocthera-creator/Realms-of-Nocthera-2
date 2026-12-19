import type { ArmaBase, CategoriaArma, RaridadeArma, ReceitaArma } from '@/rules/armas';
import type { EspacoArmadura, EstiloArmadura, PecaArmadura } from '@/rules/armaduras';
import {
  DRAGOES,
  FRAGMENTOS_DOS_DRAGOES,
  RARIDADES_DO_DRAGAO,
  idDoMaterialDoDragao,
  type IdDoDragao,
  type TipoDeMaterialDoDragao,
} from '@/rules/cacadaDosDragoes';

/**
 * A Forja do Dragão (planejamento em `docs/CACADAS_DOS_DRAGOES.md`, item 4): 11 peças por dragão (6 armas e 5 armaduras) em 7 raridades.
 * Cada raridade evolui a anterior (que é consumida) com os 3 materiais da nova raridade, Fragmentos e ouro; a Comum sai direto dos materiais.
 * Receitas, nomes das raridades baixas e habilidades das armaduras: proposta, a confirmar pelo Yuri.
 */

/** A estrela de referência de cada raridade (define o dano fixo da arma e o fixo da armadura). */
export const ESTRELA_DE_REFERENCIA: Readonly<Record<RaridadeArma, number>> = { comum: 5, raro: 6, muitoRaro: 7, epico: 8, lendario: 9, mitico: 11, divino: 12 };

/** Receita por raridade: unidades de A, B e C, Fragmentos e ouro (arma completa). */
const RECEITA_BASE: Readonly<Record<RaridadeArma, { a: number; b: number; c: number; fragmentos: number; ouro: number }>> = {
  comum: { a: 6, b: 4, c: 2, fragmentos: 10, ouro: 1000 },
  raro: { a: 4, b: 3, c: 2, fragmentos: 25, ouro: 2500 },
  muitoRaro: { a: 3, b: 2, c: 1, fragmentos: 60, ouro: 6000 },
  epico: { a: 2, b: 2, c: 1, fragmentos: 140, ouro: 15000 },
  lendario: { a: 2, b: 1, c: 1, fragmentos: 320, ouro: 40000 },
  mitico: { a: 1, b: 1, c: 1, fragmentos: 700, ouro: 100000 },
  divino: { a: 1, b: 1, c: 1, fragmentos: 1400, ouro: 250000 },
};

const CATEGORIAS: readonly CategoriaArma[] = ['espadaGrande', 'katana', 'lanca', 'espadaEscudo', 'grimorio', 'cajado'];

/** Os nomes das armas do Yuri (as artes da Mítica e da Divina), por dragão e categoria. */
const NOME_DA_ARMA: Readonly<Record<IdDoDragao, Readonly<Record<CategoriaArma, string>>>> = {
  kaldrun: { espadaGrande: 'Juramento Dourado', katana: 'Fio de Aurora', lanca: 'Cravo do Ancião', espadaEscudo: 'Baluarte Ancestral', grimorio: 'Cântico do Protetor', cajado: 'Vigília de Âmbar' },
  'devorador-de-essencia': { espadaGrande: 'Mordida Voraz', katana: 'Corte de Essência', lanca: 'Ferrão da Fome', espadaEscudo: 'Escudo Devorador', grimorio: 'Livro das Almas Devoradas', cajado: 'Eclipse Rubro' },
};

const ROMANOS = ['I', 'II', 'III', 'IV', 'V'];

/** Comum a Lendário levam o número romano; o Mítico leva o nome puro; o Divino leva "(Divino)". */
function nomeNaRaridade(base: string, raridade: RaridadeArma): string {
  const i = RARIDADES_DO_DRAGAO.indexOf(raridade);
  if (raridade === 'mitico') return base;
  if (raridade === 'divino') return `${base} (Divino)`;
  return `${base} ${ROMANOS[i]}`;
}

const idDaArma = (curto: string, raridade: RaridadeArma) => `${curto}-arma-${raridade}`;
const idDaPeca = (curto: string, raridade: RaridadeArma, espaco: EspacoArmadura) => `${curto}-${raridade}-${espaco}`;

const mat = (dragao: IdDoDragao, raridade: RaridadeArma, tipo: TipoDeMaterialDoDragao, qtd: number) => ({ id: idDoMaterialDoDragao(dragao, raridade, tipo), qtd });

function receitaDaArma(dragao: IdDoDragao, raridade: RaridadeArma): ReceitaArma {
  const r = RECEITA_BASE[raridade];
  return {
    materiaisMonstro: [mat(dragao, raridade, 'a', r.a), mat(dragao, raridade, 'b', r.b), mat(dragao, raridade, 'c', r.c), { id: FRAGMENTOS_DOS_DRAGOES[dragao].id, qtd: r.fragmentos }],
    materiaisMundo: [],
    diversos: null,
    ouro: r.ouro,
  };
}

/** Os dois materiais que cada espaço pede, e quanto da receita da arma (elmo, luvas e botas ×0,5; peitoral e perneiras ×1,5, menos no Mítico e no Divino). */
const MATERIAIS_DO_ESPACO: Readonly<Record<EspacoArmadura, readonly [TipoDeMaterialDoDragao, TipoDeMaterialDoDragao]>> = {
  elmo: ['a', 'c'],
  peitoral: ['a', 'b'],
  luvas: ['b', 'c'],
  perneiras: ['a', 'b'],
  botas: ['b', 'c'],
};
const PEQUENOS: readonly EspacoArmadura[] = ['elmo', 'luvas', 'botas'];

function receitaDaPeca(dragao: IdDoDragao, raridade: RaridadeArma, espaco: EspacoArmadura): ReceitaArma {
  const r = RECEITA_BASE[raridade];
  const pequeno = PEQUENOS.includes(espaco);
  const altos = raridade !== 'mitico' && raridade !== 'divino';
  const q = (n: number) => (pequeno ? Math.max(1, Math.round(n * 0.5)) : altos ? Math.ceil(n * 1.5) : n);
  const [t1, t2] = MATERIAIS_DO_ESPACO[espaco];
  const un = { a: r.a, b: r.b, c: r.c };
  return {
    materiaisMonstro: [mat(dragao, raridade, t1, q(un[t1])), mat(dragao, raridade, t2, q(un[t2])), { id: FRAGMENTOS_DOS_DRAGOES[dragao].id, qtd: Math.max(1, Math.round(r.fragmentos * (pequeno ? 0.5 : 1))) }],
    materiaisMundo: [],
    diversos: null,
    ouro: Math.round(r.ouro * (pequeno ? 0.5 : 1)),
  };
}

export const ARMAS_DOS_DRAGOES: readonly ArmaBase[] = DRAGOES.flatMap((d) =>
  RARIDADES_DO_DRAGAO.map((raridade, i): ArmaBase => ({
    id: idDaArma(d.curto, raridade),
    estrela: ESTRELA_DE_REFERENCIA[raridade],
    monstroId: d.id,
    parte: 'principal',
    posicao: i + 1,
    raridade,
    nomes: Object.fromEntries(CATEGORIAS.map((c) => [c, nomeNaRaridade(NOME_DA_ARMA[d.id][c], raridade)])) as Record<CategoriaArma, string>,
    elementos: d.elementos as ArmaBase['elementos'],
    status: [d.efeitoQueCausa],
    consome: i === 0 ? null : idDaArma(d.curto, RARIDADES_DO_DRAGAO[i - 1]),
    receita: receitaDaArma(d.id, raridade),
  }))
);

const ESPACOS: readonly EspacoArmadura[] = ['elmo', 'peitoral', 'luvas', 'perneiras', 'botas'];

/** Níveis de habilidade de cada peça por raridade; somam os 7 a 13 do conjunto (`NIVEIS_HABILIDADE_CONJUNTO`). Ordem: elmo, peitoral, luvas, perneiras, botas. */
const NIVEIS_DAS_PECAS: Readonly<Record<RaridadeArma, readonly number[]>> = {
  comum: [1, 2, 1, 2, 1],
  raro: [2, 2, 1, 2, 1],
  muitoRaro: [2, 2, 2, 2, 1],
  epico: [2, 2, 2, 2, 2],
  lendario: [2, 3, 2, 2, 2],
  mitico: [2, 3, 2, 3, 2],
  divino: [3, 3, 2, 3, 2],
};

/** Uma habilidade de armadura por peça (todas de `habilidadesArmadura.ts`, ativas no motor). */
const HABILIDADE_DA_PECA: Readonly<Record<IdDoDragao, Readonly<Record<EspacoArmadura, string>>>> = {
  kaldrun: { elmo: 'reforco-de-defesa', peitoral: 'bencao-divina', luvas: 'reforco-de-vida', perneiras: 'sobrevivente', botas: 'aumento-de-regeneracao' },
  'devorador-de-essencia': { elmo: 'reforco-de-ataque', peitoral: 'agitador', luvas: 'olho-critico', perneiras: 'ataque-de-fogo', botas: 'heroismo' },
};

const ESTILO_DO_DRAGAO: Readonly<Record<IdDoDragao, EstiloArmadura>> = { kaldrun: 'guardiao', 'devorador-de-essencia': 'arcano' };

const NOME_DA_PECA: Readonly<Record<IdDoDragao, Readonly<Record<EspacoArmadura, string>>>> = {
  kaldrun: { elmo: 'Elmo de Kaldrun', peitoral: 'Couraça de Kaldrun', luvas: 'Manoplas de Kaldrun', perneiras: 'Grevas de Kaldrun', botas: 'Botas de Kaldrun' },
  'devorador-de-essencia': { elmo: 'Elmo do Devorador', peitoral: 'Couraça do Devorador', luvas: 'Garras do Devorador', perneiras: 'Grevas do Devorador', botas: 'Botas do Devorador' },
};

export const PECAS_DOS_DRAGOES: readonly PecaArmadura[] = DRAGOES.flatMap((d) =>
  RARIDADES_DO_DRAGAO.flatMap((raridade, i) =>
    ESPACOS.map((espaco, j): PecaArmadura => ({
      id: idDaPeca(d.curto, raridade, espaco),
      conjuntoId: `${d.curto}-${raridade}`,
      monstroId: d.id,
      estrela: ESTRELA_DE_REFERENCIA[raridade],
      raridade,
      estilo: ESTILO_DO_DRAGAO[d.id],
      espaco,
      nome: nomeNaRaridade(NOME_DA_PECA[d.id][espaco], raridade),
      habilidades: [{ id: HABILIDADE_DA_PECA[d.id][espaco], nivel: NIVEIS_DAS_PECAS[raridade][j] }],
      receita: receitaDaPeca(d.id, raridade, espaco),
      consome: i === 0 ? null : idDaPeca(d.curto, RARIDADES_DO_DRAGAO[i - 1], espaco),
    }))
  )
);

export const ARMAS_DOS_DRAGOES_MAP: Readonly<Record<string, ArmaBase>> = Object.fromEntries(ARMAS_DOS_DRAGOES.map((a) => [a.id, a]));
export const PECAS_DOS_DRAGOES_MAP: Readonly<Record<string, PecaArmadura>> = Object.fromEntries(PECAS_DOS_DRAGOES.map((p) => [p.id, p]));

export const ehArmaDeDragao = (baseId: string): boolean => baseId in ARMAS_DOS_DRAGOES_MAP;
export const ehPecaDeDragao = (pecaId: string): boolean => pecaId in PECAS_DOS_DRAGOES_MAP;
