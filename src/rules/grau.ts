import { GAME_CONFIG } from './config';

/**
 * Grau II (níveis 31 a 60), decidido pelo Yuri em 30/11/2026.
 *
 * O jogador chega ao nível 30 (Grau I) e o Grau II NÃO abre sozinho: é preciso juntar 10 Selos da Travessia e pagar
 * 40.000 de ouro. Os selos caem dos monstros 9★ da Caçada, com 10% de chance por vitória. Depois de liberar, o XP volta a
 * valer e o nível máximo passa a 60. O nome do selo é provisório (o Yuri confirma).
 */
export type Grau = 1 | 2;

export const GRAU_2 = {
  NIVEL_MAXIMO: 60,
  /** O nível em que o Grau II pode ser liberado (o teto do Grau I). */
  NIVEL_PARA_LIBERAR: GAME_CONFIG.NIVEL_MAXIMO_GRAU_1,
  SELO_ID: 'selo-da-travessia',
  SELO_NOME: 'Selo da Travessia',
  SELO_NOME_PLURAL: 'Selos da Travessia',
  SELOS_NECESSARIOS: 10,
  OURO: 40_000,
  /** Estrela dos monstros da Caçada que dropam o selo e a chance por vitória (em %, sem bônus de Sorte). */
  ESTRELA_DO_DROP: 9,
  CHANCE_DO_DROP_PERCENTUAL: 10,
} as const;

/** O grau do personagem (sem o campo, é o Grau I). */
export function grauDoPersonagem(c: { grau?: number } | undefined): Grau {
  return c?.grau === 2 ? 2 : 1;
}

/** O nível máximo do personagem: 30 no Grau I, 60 no Grau II. */
export function nivelMaximoDoPersonagem(c: { grau?: number } | undefined): number {
  return grauDoPersonagem(c) === 2 ? GRAU_2.NIVEL_MAXIMO : GAME_CONFIG.NIVEL_MAXIMO_GRAU_1;
}

export type MotivoBloqueioGrau2 = 'jaLiberado' | 'nivelInsuficiente' | 'selosInsuficientes' | 'ouroInsuficiente';

export interface EstadoDoGrau2 {
  grau: Grau;
  podeLiberar: boolean;
  /** O primeiro motivo que impede (vazio quando pode liberar ou já liberou). */
  motivo?: MotivoBloqueioGrau2;
  selos: { tem: number; precisa: number };
  ouro: { tem: number; precisa: number };
  nivel: { tem: number; precisa: number };
}

export const MENSAGEM_BLOQUEIO_GRAU_2: Readonly<Record<MotivoBloqueioGrau2, string>> = {
  jaLiberado: 'O Grau II já está liberado.',
  nivelInsuficiente: `Chegue ao nível ${GRAU_2.NIVEL_PARA_LIBERAR} para liberar o Grau II.`,
  selosInsuficientes: `Você precisa de ${GRAU_2.SELOS_NECESSARIOS} ${GRAU_2.SELO_NOME_PLURAL}. Eles caem dos monstros ${GRAU_2.ESTRELA_DO_DROP}★ da Caçada.`,
  ouroInsuficiente: `Você precisa de ${GRAU_2.OURO.toLocaleString('pt-BR')} de ouro para liberar o Grau II.`,
};

/** O que falta para liberar o Grau II (tela e servidor leem daqui; o servidor é quem decide). */
export function estadoDoGrau2(c: { grau?: number; nivel: number; ouro: number; inventario?: Record<string, number> }): EstadoDoGrau2 {
  const grau = grauDoPersonagem(c);
  const selos = c.inventario?.[GRAU_2.SELO_ID] ?? 0;
  const base = {
    grau,
    selos: { tem: selos, precisa: GRAU_2.SELOS_NECESSARIOS },
    ouro: { tem: c.ouro, precisa: GRAU_2.OURO },
    nivel: { tem: c.nivel, precisa: GRAU_2.NIVEL_PARA_LIBERAR },
  };
  if (grau === 2) return { ...base, podeLiberar: false, motivo: 'jaLiberado' };
  if (c.nivel < GRAU_2.NIVEL_PARA_LIBERAR) return { ...base, podeLiberar: false, motivo: 'nivelInsuficiente' };
  if (selos < GRAU_2.SELOS_NECESSARIOS) return { ...base, podeLiberar: false, motivo: 'selosInsuficientes' };
  if (c.ouro < GRAU_2.OURO) return { ...base, podeLiberar: false, motivo: 'ouroInsuficiente' };
  return { ...base, podeLiberar: true };
}
