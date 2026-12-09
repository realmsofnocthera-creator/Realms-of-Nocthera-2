import { mapaDeEntradas } from '@/lib/mapaSeguro';
/**
 * Raridades dos materiais (decididas pelo Yuri em 12/10/2026) e a chance de cada uma por vitória na Caçada.
 * O Comum é garantido; a Sorte do caçador soma na chance das outras.
 */
export type RaridadeMaterial = 'comum' | 'raro' | 'muitoRaro' | 'epico' | 'lendario' | 'divino';

export interface DefinicaoRaridade {
  id: RaridadeMaterial;
  nome: string;
  estrelas: number;
  chancePercentual: number;
}

export const RARIDADES_MATERIAL: readonly DefinicaoRaridade[] = [
  { id: 'comum', nome: 'Comum', estrelas: 1, chancePercentual: 100 },
  { id: 'raro', nome: 'Raro', estrelas: 2, chancePercentual: 35 },
  { id: 'muitoRaro', nome: 'Muito raro', estrelas: 3, chancePercentual: 12 },
  { id: 'epico', nome: 'Épico', estrelas: 4, chancePercentual: 4 },
  { id: 'lendario', nome: 'Lendário', estrelas: 5, chancePercentual: 1 },
  // Divino (decidido pelo Yuri em 30/11/2026, a partir dos monstros 12★; cor branco-pérola aprovada em 01/12/2026). Chance PROPOSTA, a confirmar.
  { id: 'divino', nome: 'Divino', estrelas: 6, chancePercentual: 0.25 },
];

export const RARIDADE_MAP: Readonly<Record<RaridadeMaterial, DefinicaoRaridade>> = mapaDeEntradas(
  RARIDADES_MATERIAL.map((r) => [r.id, r])
) as Record<RaridadeMaterial, DefinicaoRaridade>;
