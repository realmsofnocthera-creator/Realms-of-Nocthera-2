import type { Sorteio } from '@/game/gemas';
import { RARIDADES_DA_RUNA, RUNAS, type RaridadeDaRuna } from '@/rules/runas';

/**
 * Ranking do dia do Poço sem Fundo e as caixas de runa (lote D3, decidido pelo Yuri em 06/12/2026; as chances dentro de cada faixa
 * são proposta do Claude, a confirmar, exceto a da raridade mais alta, que é do Yuri).
 *
 * Um ranking único (todas as classes). Vale a melhor corrida do dia: mais inimigos derrotados; empate, menos rodadas gastas; empate
 * total divide a posição. O dia fecha à 0h de Brasília e a caixa chega pelo Correio, com runas diferentes da classe do jogador
 * (e da subclasse, se ele já escolheu uma).
 */

/** Quantas posições a tela mostra no ranking do dia. */
export const JOGADORES_NO_RANKING_DO_POCO = 10;
/** Dias guardados no personagem para mandar a caixa (o mesmo prazo do Correio). */
export const DIAS_GUARDADOS_DO_POCO = 30;
/** Só entra no ranking quem derrotou pelo menos 1 inimigo; quem desistiu na porta fica na faixa de participação. */
export const MINIMO_DE_INIMIGOS_NO_RANKING = 1;
/** O ranking premia até a 100ª posição; depois disso, só a faixa de quem participou. */
export const ULTIMA_POSICAO_PREMIADA = 100;

export interface FaixaDoPoco {
  id: string;
  nome: string;
  de: number;
  ate: number | null;
  /** Quantas runas diferentes a caixa dá. */
  sorteios: number;
  /** Chance (em %) de cada raridade da faixa; soma 100. */
  chances: Partial<Record<RaridadeDaRuna, number>>;
}

/** A tabela do Yuri (posição, sorteios e a chance da raridade mais alta); o resto das chances é proposta. */
export const FAIXAS_DO_POCO: readonly FaixaDoPoco[] = [
  { id: 'primeiro', nome: '1º lugar', de: 1, ate: 1, sorteios: 4, chances: { lendario: 70, mitico: 28, divino: 2 } },
  { id: 'segundo', nome: '2º lugar', de: 2, ate: 2, sorteios: 3, chances: { epico: 60, lendario: 30, mitico: 9, divino: 1 } },
  { id: 'terceiro', nome: '3º lugar', de: 3, ate: 3, sorteios: 2, chances: { epico: 65.1, lendario: 27, mitico: 7, divino: 0.9 } },
  { id: 'top10', nome: '4º ao 10º', de: 4, ate: 10, sorteios: 2, chances: { muitoRaro: 55, epico: 30, lendario: 12, mitico: 3 } },
  { id: 'top50', nome: '11º ao 50º', de: 11, ate: 50, sorteios: 4, chances: { raro: 55, muitoRaro: 30, epico: 12, lendario: 3 } },
  { id: 'top100', nome: '51º ao 100º', de: 51, ate: 100, sorteios: 3, chances: { comum: 45, raro: 30, muitoRaro: 18, epico: 7 } },
  { id: 'participou', nome: 'Participação', de: ULTIMA_POSICAO_PREMIADA + 1, ate: null, sorteios: 2, chances: { comum: 50, raro: 33, muitoRaro: 17 } },
];

/** A faixa da posição (null = não entrou no ranking premiado, vale a de quem participou). */
export function faixaDoPoco(posicao: number | null): FaixaDoPoco {
  if (posicao === null) return FAIXAS_DO_POCO[FAIXAS_DO_POCO.length - 1];
  return FAIXAS_DO_POCO.find((f) => posicao >= f.de && (f.ate === null || posicao <= f.ate))!;
}

/** Um número só para ordenar: mais inimigos primeiro; com os mesmos inimigos, menos rodadas. */
export const pontosDoPoco = (inimigos: number, rodadas: number): number => inimigos * 1000 + (999 - Math.min(Math.max(0, Math.floor(rodadas)), 999));

/** O melhor do jogador num dia: pocoDoDia/{dia}/jogadores/{uid}. */
export interface EntradaDoPoco {
  dia: string;
  uid: string;
  nome: string;
  inimigos: number;
  rodadas: number;
  pontos: number;
  /** Limite silencioso (6.5-7): a entrada fica à parte (pocoDoDia/{dia}/ocultos) e não entra no ranking. */
  oculto?: boolean;
}

const inteiro = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);

export function entradaDoPocoDoDocumento(bruto: unknown): EntradaDoPoco | null {
  const d = bruto as Record<string, unknown> | null;
  if (!d || typeof d !== 'object' || typeof d.dia !== 'string' || typeof d.uid !== 'string') return null;
  const inimigos = inteiro(d.inimigos);
  const rodadas = inteiro(d.rodadas);
  return { dia: d.dia, uid: d.uid, nome: typeof d.nome === 'string' ? d.nome : '', inimigos, rodadas, pontos: pontosDoPoco(inimigos, rodadas), ...(d.oculto === true ? { oculto: true } : {}) };
}

/** Os dias em que o personagem entrou no Poço e se a caixa já foi mandada ao Correio. */
export interface ParticipacaoNoPoco {
  dia: string;
  enviada?: boolean;
}

export function participacoesDoPocoDoDocumento(bruto: unknown): ParticipacaoNoPoco[] | undefined {
  if (!Array.isArray(bruto)) return undefined;
  const lista = bruto.flatMap((p) => {
    const o = p as Record<string, unknown> | null;
    return o && typeof o.dia === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.dia) ? [{ dia: o.dia, ...(o.enviada === true ? { enviada: true } : {}) }] : [];
  });
  return lista.length ? lista.slice(-DIAS_GUARDADOS_DO_POCO) : undefined;
}

/** Sorteia a raridade pelas chances da faixa. */
export function sortearRaridadeDaFaixa(faixa: FaixaDoPoco, sorteio: Sorteio): RaridadeDaRuna {
  const total = RARIDADES_DA_RUNA.reduce((s, r) => s + (faixa.chances[r] ?? 0), 0);
  let alvo = sorteio() * total;
  for (const r of RARIDADES_DA_RUNA) {
    alvo -= faixa.chances[r] ?? 0;
    if (alvo < 0 && (faixa.chances[r] ?? 0) > 0) return r;
  }
  return [...RARIDADES_DA_RUNA].reverse().find((r) => (faixa.chances[r] ?? 0) > 0)!;
}

/** A caixa: `sorteios` runas diferentes dos donos dados (classe e, se houver, subclasse), cada uma com a sua raridade. */
export function sortearCaixaDoPoco(faixa: FaixaDoPoco, donos: readonly string[], sorteio: Sorteio): { id: string; raridade: RaridadeDaRuna }[] {
  const pool = RUNAS.filter((r) => donos.includes(r.donoId)).map((r) => r.id);
  const caixa: { id: string; raridade: RaridadeDaRuna }[] = [];
  while (caixa.length < faixa.sorteios && pool.length) {
    const i = Math.floor(sorteio() * pool.length);
    caixa.push({ id: pool.splice(i, 1)[0], raridade: sortearRaridadeDaFaixa(faixa, sorteio) });
  }
  return caixa;
}

/** Semente de um número a partir do texto (a caixa de um jogador num dia é sempre a mesma). */
export function sementeDoTexto(texto: string): number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
