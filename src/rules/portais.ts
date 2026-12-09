import type { Elemento } from '@/rules/elements';

/**
 * Portais Dimensionais (Grau II, fase E). Decidido pelo Yuri em `docs/GRAU_2_MODOS_E_MECANICAS.md` seção 7 (um portal por dia da
 * semana, uma regra por portal, 3 entradas por dia sem acúmulo). Números e o que não estava definido são proposta do Claude
 * (08/12/2026), a confirmar.
 */

export type DificuldadeDoPortal = 'normal' | 'dificil' | 'pesadelo';
export const DIFICULDADES_DO_PORTAL: readonly DificuldadeDoPortal[] = ['normal', 'dificil', 'pesadelo'];
export const NOME_DA_DIFICULDADE_DO_PORTAL: Readonly<Record<DificuldadeDoPortal, string>> = { normal: 'Normal', dificil: 'Difícil', pesadelo: 'Pesadelo' };

/** Cristais de Afinidade por vitória em cada dificuldade (do Yuri). */
export const CRISTAIS_POR_VITORIA: Readonly<Record<DificuldadeDoPortal, number>> = { normal: 3, dificil: 5, pesadelo: 8 };
export const ENTRADAS_POR_DIA = 3;
/** Abrir o portal de outro dia custa 1 Chave de Fenda (50 Diamantes, do Yuri). */
export const DIAMANTES_DA_CHAVE_DE_FENDA = 50;
/** O portal abre no Grau II, como os outros modos. */
export const NIVEL_DOS_PORTAIS = 31;

/** Domingo = 0 ... sábado = 6 (como `Date#getDay`), no horário de Brasília. */
export const ELEMENTO_DO_DIA_DA_SEMANA: readonly Elemento[] = ['sombrio', 'fogo', 'gelo', 'relampago', 'terra', 'vento', 'sagrado'];

/** O que a regra do portal faz na luta. Cada chave tem o par no `ModificadoresDeLuta` ou é um gancho que ainda falta no motor. */
export interface RegraDoPortal {
  elemento: Elemento;
  nome: string;
  texto: string;
  /** A regra precisa de um gancho no motor que ainda não existe (entra com o golden master verde). */
  pedeGanchoNoMotor?: 'sem-cura';
}

export const REGRAS_DOS_PORTAIS: Readonly<Record<Elemento, RegraDoPortal>> = {
  fogo: { elemento: 'fogo', nome: 'Portal das Cinzas', texto: 'Sem cura para os dois lados.', pedeGanchoNoMotor: 'sem-cura' },
  gelo: { elemento: 'gelo', nome: 'Portal da Geada', texto: 'A Agilidade dos dois cai 30%.' },
  relampago: { elemento: 'relampago', nome: 'Portal da Tempestade', texto: 'O dano de todos sobe 30%: lutas curtas e perigosas.' },
  terra: { elemento: 'terra', nome: 'Portal da Pedra', texto: 'Só o dano físico vale: o mágico cai 50%.' },
  vento: { elemento: 'vento', nome: 'Portal do Vendaval', texto: 'O monstro alterna entre dois elementos a cada rodada.' },
  sagrado: { elemento: 'sagrado', nome: 'Portal da Aurora', texto: 'Sem críticos.' },
  sombrio: { elemento: 'sombrio', nome: 'Portal do Eclipse', texto: 'Só o dano mágico vale: o físico cai 50%.' },
};

export const PERCENTUAIS_DOS_PORTAIS = {
  gelo: -30,
  relampago: 30,
  terra: -50,
  sombrio: -50,
} as const;

/** Proposta: os dois elementos do monstro no Portal do Vendaval (o do portal e um oposto no ciclo do jogo). */
export const ELEMENTOS_DO_VENTO: readonly [Elemento, Elemento] = ['vento', 'relampago'];
