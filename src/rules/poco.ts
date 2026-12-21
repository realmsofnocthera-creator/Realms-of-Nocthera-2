/**
 * Poço sem Fundo (Grau II, desenhado pelo Yuri em 06/12/2026; ver `docs/POCO_SEM_FUNDO.md`).
 * Decidido pelo Yuri: corrida infinita, 3 cartas a cada inimigo morto (de 12), até 15 cartas, ~60 rodadas na corrida inteira.
 * Os números marcados "proposta" são a confirmar.
 */

/** Rodadas da corrida inteira (todas as lutas gastam do mesmo orçamento). */
export const RODADAS_DO_POCO = 60;
export const CARTAS_NA_OFERTA = 3;
export const CARTAS_MAXIMAS = 15;
/** Proposta: cada inimigo morto deixa o próximo mais forte em vida e ataque (composto). */
export const CRESCIMENTO_POR_INIMIGO = 0.08;
/** Proposta: a escala do primeiro inimigo (o Labirinto vai de 1 a 2,3 no Normal; valores da simulação de 07/12/2026). */
export const ESCALA_DO_PRIMEIRO = 0.8;

export type IdDaCartaDoPoco =
  | 'furia' | 'olho-de-aguia' | 'golpe-letal' | 'perfuracao' | 'vitalidade' | 'couraca'
  | 'sede' | 'escudo-vivo' | 'eco-elemental' | 'pressa' | 'folego' | 'segunda-chance';

export interface CartaDoPoco {
  id: IdDaCartaDoPoco;
  nome: string;
  descricao: string;
}

/** As 12 cartas (proposta, a confirmar; nomes e textos são do Yuri). */
export const CARTAS_DO_POCO: readonly CartaDoPoco[] = [
  { id: 'furia', nome: 'Fúria', descricao: '+30% de dano.' },
  { id: 'olho-de-aguia', nome: 'Olho de Águia', descricao: '+30% de chance crítica.' },
  { id: 'golpe-letal', nome: 'Golpe Letal', descricao: '+40% de dano crítico.' },
  { id: 'perfuracao', nome: 'Perfuração', descricao: 'Ignora 15% da defesa.' },
  { id: 'vitalidade', nome: 'Vitalidade', descricao: '+25% de HP máximo.' },
  { id: 'couraca', nome: 'Couraça', descricao: '−15% de dano recebido.' },
  { id: 'sede', nome: 'Sede', descricao: 'Cura 5% do dano causado.' },
  { id: 'escudo-vivo', nome: 'Escudo Vivo', descricao: 'Sobreescudo de 10% do HP no começo de cada luta.' },
  { id: 'eco-elemental', nome: 'Eco Elemental', descricao: '+30% de dano elemental.' },
  { id: 'pressa', nome: 'Pressa', descricao: '+10% de Agilidade.' },
  { id: 'folego', nome: 'Fôlego', descricao: '+4 rodadas no orçamento.' },
  { id: 'segunda-chance', nome: 'Segunda Chance', descricao: 'Revive 1 vez com 30% do HP.' },
];
export const CARTAS_DO_POCO_MAP: Readonly<Record<string, CartaDoPoco>> = Object.fromEntries(CARTAS_DO_POCO.map((c) => [c.id, c]));

export const RODADAS_DO_FOLEGO = 4;
export const VIDA_DA_SEGUNDA_CHANCE_PERCENTUAL = 30;

/** Proposta: o bônus do dia (dano a mais no elemento) e o ônus do dia (dano a menos em outro elemento), em %. O ônus tem teto de 40% (decidido pelo Yuri em 07/12/2026). */
export const BONUS_ELEMENTAL_DO_DIA = [20, 30, 40] as const;
export const ONUS_ELEMENTAL_DO_DIA = [20, 30, 40] as const;

export const FURIA_PERCENTUAL = 30;
export const OLHO_DE_AGUIA_PONTOS = 30;
export const VITALIDADE_PERCENTUAL = 25;
export const ESCUDO_VIVO_PERCENTUAL = 10;
export const PRESSA_PERCENTUAL = 10;

/** O Poço abre no nível 45 (pedido do Yuri em 21/12/2026; antes era 31). */
export const NIVEL_DO_POCO = 45;

/** As Runas continuam abrindo no nível 31 (Grau II); antes usavam a constante do Poço. */
export const NIVEL_DAS_RUNAS = 31;
