import { GAME_CONFIG } from '@/rules/config';
import {
  DADOS_CACADA_MAP,
  ESTRELAS_CACADA,
  EstrelaCacada,
  MONSTROS_CACADA_MAP,
  MonstroCacadaDados,
  RanqueCacada,
} from '@/rules/cacada';
import { MATERIAIS_MAP } from '@/rules/materiais';
import { RARIDADE_MAP, RaridadeMaterial } from '@/rules/raridades';
import { CUSTOMIZACAO } from '@/rules/armas';
import { BILHETE_DE_MELHORIA, BILHETE_DIVINO, diversosDaRaridade } from './forja';
import { MATERIAIS_MUNDO, type RaridadeMundo } from '@/rules/materiaisArmas';
import { GRAU_2, grauDoPersonagem } from '@/rules/grau';
import type { MonsterDefinition } from '@/rules/monsters';
import { temId } from '@/lib/mapaSeguro';

/**
 * Provação da Caçada — regras puras (sem banco): liberação das estrelas, XP com a trava contra farm
 * e sorteio dos drops. Decididas pelo Yuri em 12/10/2026.
 */

export type MotivoBloqueioEstrela = 'estrelaInvalida' | 'nivelInsuficiente' | 'chaveAnteriorPendente';

/**
 * Uma estrela abre com o nível mínimo e o monstro-chave da estrela anterior vencido.
 * A 1★ só pede o nível; a 6★ (ranque alto) pede o nível 20 e o chave da 5★.
 */
export function estadoDaEstrela(
  estrela: number,
  nivel: number,
  chavesVencidas: readonly number[] | undefined
): { liberada: true } | { liberada: false; motivo: MotivoBloqueioEstrela } {
  const def = ESTRELAS_CACADA.find((e) => e.estrela === estrela);
  if (!def) return { liberada: false, motivo: 'estrelaInvalida' };
  if (nivel < def.nivelMinimo) return { liberada: false, motivo: 'nivelInsuficiente' };
  if (estrela > 1 && !def.semChaveAnterior && !(chavesVencidas ?? []).includes(estrela - 1)) {
    return { liberada: false, motivo: 'chaveAnteriorPendente' };
  }
  return { liberada: true };
}

export function estrelasLiberadas(nivel: number, chavesVencidas: readonly number[] | undefined): number[] {
  return ESTRELAS_CACADA.filter((e) => estadoDaEstrela(e.estrela, nivel, chavesVencidas).liberada).map((e) => e.estrela);
}

/** O ranque abre quando a primeira estrela dele abre (baixo: 1★ no nível 2; alto: 6★). */
export function ranqueLiberado(ranque: RanqueCacada, nivel: number, chavesVencidas: readonly number[] | undefined): boolean {
  const primeira = ESTRELAS_CACADA.find((e) => e.ranque === ranque);
  return !!primeira && estadoDaEstrela(primeira.estrela, nivel, chavesVencidas).liberada;
}

/**
 * XP curto da Caçada com a trava contra farm: cheio até o nível mínimo da estrela + 3 (ou os `niveisCheios` da estrela); depois cai 25% por nível.
 * Ex.: 1★ (nível 2): cheio do 2 ao 5, 75% no 6, 50% no 7, 25% no 8 e zero do 9 em diante.
 */
export function xpDaCacada(
  xpBase: number,
  nivelMinimoEstrela: number,
  nivelPersonagem: number,
  niveisCheios: number = GAME_CONFIG.CACADA_XP_NIVEIS_CHEIOS
): number {
  const acima = nivelPersonagem - (nivelMinimoEstrela + niveisCheios);
  if (acima <= 0) return xpBase;
  const percentual = Math.max(0, 100 - acima * GAME_CONFIG.CACADA_XP_QUEDA_POR_NIVEL_PERCENTUAL);
  return Math.floor((xpBase * percentual) / 100);
}

export interface DropSorteado {
  materialId: string;
  quantidade: number;
}

/**
 * Sorteia os drops de uma vitória: o Comum é garantido; cada outro material cai com a chance da raridade
 * mais o bônus de drop da Sorte (em pontos percentuais). `sorteio(i)` devolve um número em [0, 100).
 */
export function sortearDrops(
  drops: readonly string[],
  sorteio: (indice: number) => number,
  bonusChancePercentual = 0
): DropSorteado[] {
  const resultado: DropSorteado[] = [];
  drops.forEach((id, i) => {
    const material = MATERIAIS_MAP[id];
    if (!material) return;
    const chance = material.raridade === 'comum' ? 100 : RARIDADE_MAP[material.raridade].chancePercentual + bonusChancePercentual;
    if (material.raridade === 'comum' || sorteio(i) < chance) {
      resultado.push({ materialId: id, quantidade: 1 });
    }
  });
  return resultado;
}

/** Chance, por vitória, de cair um diverso de mundo (um dos dois) em cada raridade que o monstro dropa. */
export const CHANCE_DIVERSO_PERCENTUAL = 1;
/** Os sorteios dos extras começam aqui, depois dos sorteios dos materiais do monstro. */
const INDICE_SORTEIO_EXTRAS = 50;

/**
 * Extras de uma vitória na Caçada: para cada raridade que o monstro dropa, 1% de cair um dos dois diversos
 * de mundo daquela raridade; nos monstros 9★ em diante, 1% de cair um Bilhete de melhoria; nos 12★, 1% de cair um Bilhete divino.
 * `bonusDiversoPontos` soma pontos percentuais à chance do diverso (Entomologista, habilidade de armadura).
 */
export function sortearDropsExtras(
  drops: readonly string[],
  estrela: number,
  sorteio: (indice: number) => number,
  bonusDiversoPontos = 0
): DropSorteado[] {
  const resultado: DropSorteado[] = [];
  const raridades = [...new Set(drops.map((id) => MATERIAIS_MAP[id]?.raridade).filter((r): r is RaridadeMaterial => !!r))];
  let i = INDICE_SORTEIO_EXTRAS;
  for (const raridade of raridades) {
    const cai = sorteio(i++) < CHANCE_DIVERSO_PERCENTUAL + bonusDiversoPontos;
    const escolha = sorteio(i++);
    const opcoes = diversosDaRaridade(raridade);
    if (cai && opcoes.length > 0) {
      resultado.push({ materialId: opcoes[Math.min(opcoes.length - 1, Math.floor((escolha / 100) * opcoes.length))], quantidade: 1 });
    }
  }
  if (estrela >= 9 && sorteio(i) < CUSTOMIZACAO.chanceBilhete9EstrelasPercentual) {
    resultado.push({ materialId: BILHETE_DE_MELHORIA.id, quantidade: 1 });
  }
  // Bilhete divino (decidido pelo Yuri em 01/12/2026): só nos monstros 12★ (chance proposta, a confirmar).
  if (estrela >= 12 && sorteio(i + 1) < CUSTOMIZACAO.chanceBilheteDivino12EstrelasPercentual) {
    resultado.push({ materialId: BILHETE_DIVINO.id, quantidade: 1 });
  }
  return resultado;
}

/**
 * Materiais de mundo que caem dos monstros da Caçada (decidido pelo Yuri em 14/12/2026: "podem cair dos monstros da caçada de
 * 1 a 12★, de acordo com as raridades"). Para cada raridade que o monstro dropa, um sorteio dá um osso, minério ou planta daquela
 * raridade (um dos 5 não "diversos"), em 1 a 3 unidades. Os monstros 10★ e 11★ também sorteiam a raridade Mítica (osso, minério, planta e um dos
 * dois diversos Míticos); os 12★ já sorteiam a Divina pelos drops. Chances por raridade: PROPOSTA, a confirmar.
 */
export const CHANCE_MATERIAL_DE_MUNDO_PERCENTUAL: Readonly<Record<RaridadeMundo, number>> = {
  comum: 5,
  raro: 4,
  muitoRaro: 3,
  epico: 2,
  lendario: 1.5,
  // 1% → 5% em 22/12/2026: com 0,2% por material, uma arma 10★ pedia cerca de 1.100 vitórias. Proposta, a confirmar.
  mitico: 5,
  divino: 1,
};
/** Os sorteios dos materiais de mundo têm índices só deles (não mexem nos outros drops). */
const INDICE_SORTEIO_MUNDO = 140;

/** Quando um material de mundo cai da Caçada, caem de 1 a 3 unidades (decidido pelo Yuri em 15/12/2026). */
export const MAXIMO_DE_UNIDADES_DE_MATERIAL_DE_MUNDO = 3;
const unidadesDoDrop = (sorteio: (indice: number) => number, indice: number): number =>
  1 + Math.min(MAXIMO_DE_UNIDADES_DE_MATERIAL_DE_MUNDO - 1, Math.floor((sorteio(indice) / 100) * MAXIMO_DE_UNIDADES_DE_MATERIAL_DE_MUNDO));

/** Só os monstros destas estrelas sorteiam os materiais de mundo Míticos. */
const temMitico = (estrela: number) => estrela === 10 || estrela === 11;

/** As raridades de material de mundo que um monstro sorteia (as dos drops dele e, nos 10★ e 11★, a Mítica por último). */
function raridadesDeMundoDoMonstro(drops: readonly string[], estrela: number): RaridadeMundo[] {
  const raridades: RaridadeMundo[] = [...new Set(drops.map((id) => MATERIAIS_MAP[id]?.raridade).filter((r): r is RaridadeMaterial => !!r))];
  return temMitico(estrela) ? [...raridades, 'mitico'] : raridades;
}

const ORDEM_DE_MUNDO: readonly RaridadeMundo[] = ['comum', 'raro', 'muitoRaro', 'epico', 'lendario', 'mitico', 'divino'];

/** Os materiais de mundo da raridade mais alta do monstro, com a chance de cada um por vitória (para a página da criatura). */
export function materiaisDeMundoDoMonstro(drops: readonly string[], estrela: number): { id: string; chance: number }[] {
  const raridade = raridadesDeMundoDoMonstro(drops, estrela).sort((a, b) => ORDEM_DE_MUNDO.indexOf(b) - ORDEM_DE_MUNDO.indexOf(a))[0];
  if (!raridade) return [];
  const comuns = MATERIAIS_MUNDO.filter((m) => m.raridade === raridade && m.tipo !== 'diverso').map((m) => m.id);
  const diversos = diversosDaRaridade(raridade);
  return [
    ...comuns.map((id) => ({ id, chance: CHANCE_MATERIAL_DE_MUNDO_PERCENTUAL[raridade] / comuns.length })),
    ...diversos.map((id) => ({ id, chance: CHANCE_DIVERSO_PERCENTUAL / diversos.length })),
  ];
}

/** As estrelas da Caçada em que uma raridade de material de mundo cai, da menor para a maior. */
export function estrelasDaRaridadeDeMundo(raridade: RaridadeMundo): number[] {
  const estrelas = Object.values(DADOS_CACADA_MAP).filter((m) => raridadesDeMundoDoMonstro(m.drops, m.estrela).includes(raridade)).map((m) => m.estrela);
  return [...new Set(estrelas)].sort((a, b) => a - b);
}

export function sortearMateriaisDeMundo(drops: readonly string[], estrela: number, sorteio: (indice: number) => number): DropSorteado[] {
  const resultado: DropSorteado[] = [];
  let i = INDICE_SORTEIO_MUNDO;
  for (const raridade of raridadesDeMundoDoMonstro(drops, estrela)) {
    const cai = sorteio(i++) < CHANCE_MATERIAL_DE_MUNDO_PERCENTUAL[raridade];
    const escolha = sorteio(i++);
    const quantidade = unidadesDoDrop(sorteio, i++);
    const opcoes = MATERIAIS_MUNDO.filter((m) => m.raridade === raridade && m.tipo !== 'diverso');
    if (cai && opcoes.length > 0) resultado.push({ materialId: opcoes[Math.min(opcoes.length - 1, Math.floor((escolha / 100) * opcoes.length))].id, quantidade });
  }
  // Os dois diversos Míticos ainda não tinham fonte: caem dos 10★ e 11★ (1%, como os outros diversos).
  if (temMitico(estrela)) {
    const cai = sorteio(i++) < CHANCE_DIVERSO_PERCENTUAL;
    const escolha = sorteio(i++);
    const quantidade = unidadesDoDrop(sorteio, i++);
    const opcoes = diversosDaRaridade('mitico');
    if (cai && opcoes.length > 0) resultado.push({ materialId: opcoes[Math.min(opcoes.length - 1, Math.floor((escolha / 100) * opcoes.length))], quantidade });
  }
  return resultado;
}

/** O sorteio do Selo da Travessia usa um índice só dele, para não mexer nos sorteios dos outros drops. */
const INDICE_SORTEIO_SELO_DO_GRAU_2 = 120;

/**
 * Selo da Travessia (Grau II): os monstros 9★ dropam 1 com 10% de chance por vitória (sem bônus de Sorte, para a conta
 * de "cerca de 100 vitórias para os 10 selos" valer para todos). Quem já liberou o Grau II não recebe mais.
 */
export function sortearSeloDoGrau2(estrela: number, sorteio: (indice: number) => number, personagem: { grau?: number }): DropSorteado[] {
  if (grauDoPersonagem(personagem) === 2 || estrela !== GRAU_2.ESTRELA_DO_DROP) return [];
  return sorteio(INDICE_SORTEIO_SELO_DO_GRAU_2) < GRAU_2.CHANCE_DO_DROP_PERCENTUAL ? [{ materialId: GRAU_2.SELO_ID, quantidade: 1 }] : [];
}

/** Gerador determinístico dos drops a partir da semente do combate (o drop é reproduzível e não vem do cliente). */
export function sorteioDeDrops(seed: number): (indice: number) => number {
  let s = (Math.abs(Math.floor(seed)) ^ 0x5bd1e995) >>> 0 || 7;
  const valores: number[] = [];
  return (indice: number) => {
    while (valores.length <= indice) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      valores.push((s / 4294967296) * 100);
    }
    return valores[indice];
  };
}

export type MotivoBloqueioCacada = MotivoBloqueioEstrela | 'monstroInvalido';

export const MENSAGEM_BLOQUEIO_CACADA: Readonly<Record<MotivoBloqueioCacada, string>> = {
  monstroInvalido: 'Monstro da Caçada inválido',
  estrelaInvalida: 'Estrela da Caçada inválida',
  nivelInsuficiente: 'Nível insuficiente para esta estrela da Caçada',
  chaveAnteriorPendente: 'Vença o monstro-chave da estrela anterior para liberar esta estrela',
};

export type EntradaCacada =
  | { ok: true; monstro: MonsterDefinition; dados: MonstroCacadaDados; estrela: EstrelaCacada }
  | { ok: false; motivo: MotivoBloqueioCacada };

/** Confere, no servidor, se o personagem pode caçar este monstro (estrela liberada pelo nível e pelo progresso). */
export function validarEntradaCacada(
  monstroId: unknown,
  nivel: number,
  chavesVencidas: readonly number[] | undefined
): EntradaCacada {
  if (!temId(MONSTROS_CACADA_MAP, monstroId)) return { ok: false, motivo: 'monstroInvalido' };
  const dados = DADOS_CACADA_MAP[monstroId];
  const estado = estadoDaEstrela(dados.estrela, nivel, chavesVencidas);
  if (!estado.liberada) return { ok: false, motivo: estado.motivo };
  const estrela = ESTRELAS_CACADA.find((e) => e.estrela === dados.estrela) as EstrelaCacada;
  return { ok: true, monstro: MONSTROS_CACADA_MAP[monstroId], dados, estrela };
}
