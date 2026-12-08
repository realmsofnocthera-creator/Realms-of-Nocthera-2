import type { Elemento } from '@/rules/elements';

/**
 * Afinidades Elementais (Grau II, fase E). Decidido pelo Yuri em `docs/GRAU_2_MODOS_E_MECANICAS.md` seção 7; os números são proposta
 * do Claude (08/12/2026), a confirmar. 7 trilhas, uma por elemento, nível 0 a 10, **de toda a conta** (sem equipar nada).
 * Fonte: os Cristais de Afinidade dos Portais Dimensionais (`src/rules/portais.ts`).
 */

export const NIVEL_MAXIMO_DA_AFINIDADE = 10;
/** Marco do nível 5: +10% de chance relativa de aplicar o status do elemento. */
export const NIVEL_DO_MARCO_DA_AFINIDADE = 5;
/** Proposta: subir do nível n−1 para n custa 5 × n cristais (275 no total até o 10). */
export const CRISTAIS_POR_NIVEL = 5;
/** +1% de dano e +1% de resistência ao elemento por nível (+10% no 10). */
export const PERCENTUAL_POR_NIVEL_DA_AFINIDADE = 1;
export const CHANCE_RELATIVA_DO_MARCO_5 = 10;

/** O personagem tem a Afinidade de cada elemento: o nível de 0 a 10. */
export type AfinidadesDoPersonagem = Partial<Record<Elemento, number>>;

/** Cristais de cada elemento (cada portal premia só o do dia). */
export type CristaisDeAfinidade = Partial<Record<Elemento, number>>;

export interface AssinaturaDaAfinidade {
  nome: string;
  texto: string;
}

/** O efeito de assinatura do nível 10 (nomes e textos provisórios; os finais são do Yuri). */
export const ASSINATURA_DA_AFINIDADE: Readonly<Record<Elemento, AssinaturaDaAfinidade>> = {
  fogo: { nome: 'Brasa Persistente', texto: 'A Queimadura dura +1 rodada.' },
  gelo: { nome: 'Geada Profunda', texto: 'O Congelamento tira mais 10% de Agilidade do alvo.' },
  relampago: { nome: 'Descarga', texto: '+10% de chance de Paralisia.' },
  terra: { nome: 'Pele de Pedra', texto: '+10% de Sobreescudo máximo.' },
  vento: { nome: 'Passo do Vendaval', texto: '+10% de Agilidade.' },
  sagrado: { nome: 'Luz Vingadora', texto: '+10% de eficácia de cura e dano extra contra Sombrio.' },
  sombrio: { nome: 'Sede das Trevas', texto: '3% de vida roubada nos golpes sombrios.' },
};

export const MENSAGEM_DAS_AFINIDADES = {
  nivel: 'As Afinidades abrem no nível 31 (Grau II).',
  elemento: 'Elemento inválido.',
  maximo: 'Essa Afinidade já está no nível máximo.',
  cristais: 'Cristais de Afinidade insuficientes.',
} as const;
