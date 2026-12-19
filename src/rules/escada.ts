import type { RecompensaDeGastos } from '@/rules/eventos';

/**
 * Escada do Crescimento (pedido do Yuri em 19/12/2026): uma corrida por marco. Cada modo é um caminho (lista horizontal) com
 * vários marcos; quem chega primeiro a um marco fica no pódio daquele marco (1º, 2º e 3º levam o prêmio maior e do 4º ao 100º
 * um prêmio menor). Marcos e valores são propostas do Claude, a confirmar.
 */
export type IdDoCaminho = 'cacada' | 'nivel' | 'torre' | 'invertida' | 'labirinto' | 'dragoes' | 'sangrenta' | 'guerreiro' | 'equipe';

/** A corrida vale de 19/12/2026 às 20h até 19/01/2027 às 20h (Brasília), decidido pelo Yuri em 19/12/2026. Só conta o que se atinge nesse período; o pódio fica para sempre. */
export const ESCADA_INICIO = '2026-12-19T23:00:00.000Z';
export const ESCADA_FIM = '2027-01-19T23:00:00.000Z';

export type CondicaoDaEscada =
  | { tipo: 'nivel'; min: number }
  | { tipo: 'torre'; min: number }
  | { tipo: 'invertida'; min: number }
  | { tipo: 'labirinto'; dificuldade: 'normal' | 'infernal'; min: number }
  /** Vencer o monstro-chave da estrela. */
  | { tipo: 'chave'; estrela: number }
  /** Vencer qualquer dragão nessa dificuldade (estrela). */
  | { tipo: 'dragao'; estrela: number }
  /** Vencer a dificuldade da Batalha Sangrenta (id da dificuldade). */
  | { tipo: 'sangrenta'; dificuldade: string }
  /** Vencer a dificuldade (1 a 10) da Provação do Guerreiro. */
  | { tipo: 'guerreiro'; dificuldade: number }
  /** Concluir `min` testes do Teste de Equipe. */
  | { tipo: 'equipe'; min: number };

/** 1 leve, 2 médio, 3 difícil: define o prêmio do marco. */
export type PesoDoMarco = 1 | 2 | 3;

/** 1 = conteúdo até o nível 30; 2 = Grau II (nível 31 em diante): define os extras do prêmio. */
export type GrauDoMarco = 1 | 2;

export interface MarcoDaEscada {
  grau: GrauDoMarco;
  /** Só letras, números e "_" (vira nome de campo no banco). */
  id: string;
  caminho: IdDoCaminho;
  nome: string;
  peso: PesoDoMarco;
  condicao: CondicaoDaEscada;
}

export interface CaminhoDaEscada {
  id: IdDoCaminho;
  nome: string;
  icone: string;
  descricao: string;
}

export const CAMINHOS_DA_ESCADA: readonly CaminhoDaEscada[] = [
  { id: 'cacada', nome: 'Caçada', icone: '🐺', descricao: 'Vença o monstro-chave de cada estrela.' },
  { id: 'nivel', nome: 'Nível', icone: '⭐', descricao: 'Suba de nível antes de todo mundo.' },
  { id: 'torre', nome: 'Torre', icone: '🗼', descricao: 'Suba os andares da Torre.' },
  { id: 'invertida', nome: 'Torre Invertida', icone: '🔻', descricao: 'Desça os andares da Torre Invertida (Grau II).' },
  { id: 'labirinto', nome: 'Labirinto', icone: '🌿', descricao: 'Chegue fundo no Labirinto das Raízes.' },
  { id: 'dragoes', nome: 'Dragões', icone: '🐉', descricao: 'Vença um dragão em cada dificuldade.' },
  { id: 'sangrenta', nome: 'Batalha Sangrenta', icone: '🩸', descricao: 'Vença cada dificuldade da Batalha Sangrenta.' },
  { id: 'guerreiro', nome: 'Guerreiro', icone: '⚔️', descricao: 'Vença as dificuldades da Provação do Guerreiro.' },
  { id: 'equipe', nome: 'Teste de Equipe', icone: '🤝', descricao: 'Conclua testes com a sua equipe.' },
];

const grauDe = (c: CondicaoDaEscada): GrauDoMarco => {
  switch (c.tipo) {
    case 'nivel': return c.min > 30 ? 2 : 1;
    case 'chave': return c.estrela >= 10 ? 2 : 1;
    case 'invertida':
    case 'labirinto':
    case 'dragao': return 2;
    default: return 1;
  }
};
const m = (id: string, caminho: IdDoCaminho, nome: string, peso: PesoDoMarco, condicao: CondicaoDaEscada): MarcoDaEscada => ({ id, caminho, nome, peso, condicao, grau: grauDe(condicao) });

export const MARCOS_DA_ESCADA: readonly MarcoDaEscada[] = [
  m('cacada_3', 'cacada', 'Monstro-chave da 3★', 1, { tipo: 'chave', estrela: 3 }),
  m('cacada_5', 'cacada', 'Monstro-chave da 5★', 1, { tipo: 'chave', estrela: 5 }),
  m('cacada_8', 'cacada', 'Monstro-chave da 8★', 2, { tipo: 'chave', estrela: 8 }),
  m('cacada_10', 'cacada', 'Monstro-chave da 10★', 3, { tipo: 'chave', estrela: 10 }),
  m('cacada_11', 'cacada', 'Monstro-chave da 11★', 3, { tipo: 'chave', estrela: 11 }),
  m('cacada_12', 'cacada', 'Monstro-chave da 12★', 3, { tipo: 'chave', estrela: 12 }),

  m('nivel_10', 'nivel', 'Nível 10', 1, { tipo: 'nivel', min: 10 }),
  m('nivel_20', 'nivel', 'Nível 20', 1, { tipo: 'nivel', min: 20 }),
  m('nivel_30', 'nivel', 'Nível 30', 2, { tipo: 'nivel', min: 30 }),
  m('nivel_45', 'nivel', 'Nível 45', 2, { tipo: 'nivel', min: 45 }),
  m('nivel_60', 'nivel', 'Nível 60', 3, { tipo: 'nivel', min: 60 }),

  m('torre_10', 'torre', 'Torre: andar 10', 1, { tipo: 'torre', min: 10 }),
  m('torre_25', 'torre', 'Torre: andar 25', 1, { tipo: 'torre', min: 25 }),
  m('torre_50', 'torre', 'Torre: andar 50', 2, { tipo: 'torre', min: 50 }),
  m('torre_75', 'torre', 'Torre: andar 75', 2, { tipo: 'torre', min: 75 }),
  m('torre_100', 'torre', 'Torre: andar 100', 3, { tipo: 'torre', min: 100 }),

  m('invertida_10', 'invertida', 'Invertida: andar 10', 1, { tipo: 'invertida', min: 10 }),
  m('invertida_25', 'invertida', 'Invertida: andar 25', 2, { tipo: 'invertida', min: 25 }),
  m('invertida_50', 'invertida', 'Invertida: andar 50', 2, { tipo: 'invertida', min: 50 }),
  m('invertida_100', 'invertida', 'Invertida: andar 100', 3, { tipo: 'invertida', min: 100 }),

  m('labirinto_n8', 'labirinto', 'Normal: andar 8', 1, { tipo: 'labirinto', dificuldade: 'normal', min: 8 }),
  m('labirinto_n15', 'labirinto', 'Normal: andar 15', 2, { tipo: 'labirinto', dificuldade: 'normal', min: 15 }),
  m('labirinto_i10', 'labirinto', 'Infernal: andar 10', 2, { tipo: 'labirinto', dificuldade: 'infernal', min: 10 }),
  m('labirinto_i20', 'labirinto', 'Infernal: andar 20', 3, { tipo: 'labirinto', dificuldade: 'infernal', min: 20 }),
  m('labirinto_i30', 'labirinto', 'Infernal: andar 30', 3, { tipo: 'labirinto', dificuldade: 'infernal', min: 30 }),

  m('dragao_6', 'dragoes', 'Dragão 6★', 1, { tipo: 'dragao', estrela: 6 }),
  m('dragao_8', 'dragoes', 'Dragão 8★', 2, { tipo: 'dragao', estrela: 8 }),
  m('dragao_10', 'dragoes', 'Dragão 10★', 2, { tipo: 'dragao', estrela: 10 }),
  m('dragao_12', 'dragoes', 'Dragão 12★', 3, { tipo: 'dragao', estrela: 12 }),

  m('sangrenta_facil', 'sangrenta', 'Fácil', 1, { tipo: 'sangrenta', dificuldade: 'facil' }),
  m('sangrenta_medio', 'sangrenta', 'Médio', 1, { tipo: 'sangrenta', dificuldade: 'medio' }),
  m('sangrenta_dificil', 'sangrenta', 'Difícil', 2, { tipo: 'sangrenta', dificuldade: 'dificil' }),
  m('sangrenta_muito_dificil', 'sangrenta', 'Muito difícil', 2, { tipo: 'sangrenta', dificuldade: 'muitoDificil' }),
  m('sangrenta_inferno', 'sangrenta', 'Inferno', 3, { tipo: 'sangrenta', dificuldade: 'inferno' }),

  m('guerreiro_1', 'guerreiro', 'Dificuldade 1', 1, { tipo: 'guerreiro', dificuldade: 1 }),
  m('guerreiro_3', 'guerreiro', 'Dificuldade 3', 1, { tipo: 'guerreiro', dificuldade: 3 }),
  m('guerreiro_5', 'guerreiro', 'Dificuldade 5', 2, { tipo: 'guerreiro', dificuldade: 5 }),
  m('guerreiro_8', 'guerreiro', 'Dificuldade 8', 2, { tipo: 'guerreiro', dificuldade: 8 }),
  m('guerreiro_10', 'guerreiro', 'Dificuldade 10', 3, { tipo: 'guerreiro', dificuldade: 10 }),

  m('equipe_1', 'equipe', '1 teste', 1, { tipo: 'equipe', min: 1 }),
  m('equipe_3', 'equipe', '3 testes', 1, { tipo: 'equipe', min: 3 }),
  m('equipe_6', 'equipe', '6 testes', 2, { tipo: 'equipe', min: 6 }),
  m('equipe_12', 'equipe', '12 testes', 3, { tipo: 'equipe', min: 12 }),
];

export const MARCO_DA_ESCADA_MAP: Readonly<Record<string, MarcoDaEscada>> = Object.fromEntries(MARCOS_DA_ESCADA.map((x) => [x.id, x]));

/** Até que posição vai o prêmio menor (do 4º ao 100º). */
export const POSICOES_COM_PREMIO = 100;

/** Diamantes por peso do marco: 1º, 2º, 3º e do 4º ao 100º (proposta do Claude, na régua do Yuri: o maior prêmio de evento é 300). */
export const PREMIO_DA_ESCADA: Readonly<Record<PesoDoMarco, { podio: readonly [number, number, number]; resto: number }>> = {
  1: { podio: [100, 60, 30], resto: 10 },
  2: { podio: [200, 120, 60], resto: 20 },
  3: { podio: [300, 180, 90], resto: 30 },
};

/** Diamantes do prêmio de quem chegou na posição `posicao` (1 a 100); 0 fora do top 100. */
export function premioDaPosicao(peso: PesoDoMarco, posicao: number): number {
  if (!Number.isInteger(posicao) || posicao < 1 || posicao > POSICOES_COM_PREMIO) return 0;
  const p = PREMIO_DA_ESCADA[peso];
  return posicao <= 3 ? p.podio[posicao - 1] : p.resto;
}

/**
 * Extras além dos Diamantes, por grau e peso do marco (proposta do Claude, a confirmar): `podio` para o 1º, 2º e 3º e `resto` para o 4º ao 100º.
 * Selos de 20 a 100 (pedido do Yuri em 19/12/2026: 1 selo não dá para fazer nada); Selo da Origem só nos marcos mais difíceis do Grau II.
 */
export const EXTRAS_DA_ESCADA: Readonly<Record<GrauDoMarco, Readonly<Record<PesoDoMarco, { podio: RecompensaDeGastos; resto: RecompensaDeGastos }>>>> = {
  1: {
    1: { podio: { selos: { encantado: 40 } }, resto: { selos: { encantado: 20 }, ouro: 5000 } },
    2: { podio: { selos: { encantado: 60 }, baus: { emblemaEpico: 1 } }, resto: { selos: { encantado: 30 } } },
    3: { podio: { selos: { eternidade: 30 }, baus: { emblemaLendario: 1 } }, resto: { selos: { encantado: 40 }, ouro: 20000 } },
  },
  2: {
    1: { podio: { selos: { encantado: 60 }, materiais: { 'po-prismatico': 20 } }, resto: { selos: { encantado: 30 }, materiais: { 'po-prismatico': 5 } } },
    2: { podio: { selos: { eternidade: 50 }, baus: { emblemaLendario: 1 }, materiais: { 'po-prismatico': 40 } }, resto: { selos: { eternidade: 25 }, materiais: { 'po-prismatico': 10 } } },
    3: { podio: { selos: { origem: 20, eternidade: 100 }, baus: { emblemaMitico: 1 }, materiais: { 'po-prismatico': 100, 'selo-de-fixacao': 5 } }, resto: { selos: { eternidade: 40 }, baus: { emblemaEpico: 1 }, materiais: { 'po-prismatico': 20 } } },
  },
};

/** Os extras de quem chegou na posição `posicao` (vazio fora do top 100). */
export function extrasDaPosicao(marco: Pick<MarcoDaEscada, 'grau' | 'peso'>, posicao: number): RecompensaDeGastos {
  if (!Number.isInteger(posicao) || posicao < 1 || posicao > POSICOES_COM_PREMIO) return {};
  const e = EXTRAS_DA_ESCADA[marco.grau][marco.peso];
  return posicao <= 3 ? e.podio : e.resto;
}
