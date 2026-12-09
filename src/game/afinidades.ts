import { ELEMENTOS, type Elemento } from '@/rules/elements';
import {
  CHANCE_RELATIVA_DO_MARCO_5,
  CRISTAIS_POR_NIVEL,
  NIVEL_DO_MARCO_DA_AFINIDADE,
  NIVEL_MAXIMO_DA_AFINIDADE,
  PERCENTUAL_POR_NIVEL_DA_AFINIDADE,
  type AfinidadesDoPersonagem,
} from '@/rules/afinidades';

/** Funções puras das Afinidades Elementais. Não tocam o motor: o efeito entra pela ficha (lote seguinte). */

export const ehElemento = (v: unknown): v is Elemento => typeof v === 'string' && (ELEMENTOS as readonly string[]).includes(v);

/** O nível da Afinidade (0 a 10, inteiro); valor estranho do banco vira 0. */
export function nivelDaAfinidade(a: AfinidadesDoPersonagem | undefined, elemento: Elemento): number {
  const n = a?.[elemento];
  return typeof n === 'number' && Number.isInteger(n) ? Math.min(NIVEL_MAXIMO_DA_AFINIDADE, Math.max(0, n)) : 0;
}

/** Cristais para subir do nível anterior para `nivel` (1 a 10): 5 × nível. */
export function custoDoNivelDaAfinidade(nivel: number): number {
  return nivel >= 1 && nivel <= NIVEL_MAXIMO_DA_AFINIDADE ? CRISTAIS_POR_NIVEL * nivel : 0;
}

/** Cristais de 0 até o nível (275 até o 10). */
export function custoTotalAteONivel(nivel: number): number {
  let total = 0;
  for (let n = 1; n <= Math.min(nivel, NIVEL_MAXIMO_DA_AFINIDADE); n++) total += custoDoNivelDaAfinidade(n);
  return total;
}

/** +% de dano e +% de resistência ao elemento (mesmo número nos dois), de 0 a 10. */
export const percentualDaAfinidade = (nivel: number): number => Math.min(NIVEL_MAXIMO_DA_AFINIDADE, Math.max(0, nivel)) * PERCENTUAL_POR_NIVEL_DA_AFINIDADE;

/** +% relativo de chance de aplicar o status do elemento (marco do nível 5). */
export const chanceRelativaDeStatus = (nivel: number): number => (nivel >= NIVEL_DO_MARCO_DA_AFINIDADE ? CHANCE_RELATIVA_DO_MARCO_5 : 0);

/** A assinatura do nível 10 está ativa. */
export const temAssinaturaDaAfinidade = (nivel: number): boolean => nivel >= NIVEL_MAXIMO_DA_AFINIDADE;

/** Sobe 1 nível se houver cristais; devolve o novo nível e os cristais que sobram, ou o motivo de não poder. */
export function subirAfinidade(nivelAtual: number, cristais: number): { ok: true; nivel: number; cristais: number } | { ok: false; motivo: 'maximo' | 'cristais' } {
  if (nivelAtual >= NIVEL_MAXIMO_DA_AFINIDADE) return { ok: false, motivo: 'maximo' };
  const custo = custoDoNivelDaAfinidade(nivelAtual + 1);
  if (cristais < custo) return { ok: false, motivo: 'cristais' };
  return { ok: true, nivel: nivelAtual + 1, cristais: cristais - custo };
}
