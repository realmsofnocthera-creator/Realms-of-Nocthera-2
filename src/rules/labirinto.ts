import { mapaDeEntradas } from '@/lib/mapaSeguro';

/**
 * Labirinto das Raízes (Grau II, decidido pelo Yuri em 03/12/2026). Duas dificuldades:
 * - **Labirinto das Raízes**: 15 andares; os andares dão Fragmento de Raízes e o chefe final dá o Núcleo de Raízes.
 * - **Labirinto das Raízes Infernal**: 30 andares seguidos; os andares dão Seiva Abissal e o chefe do 30º dá o Âmago da Árvore Morta.
 * Os 4 itens são usados na Árvore dos Caminhos (`arvoreBase.ts`). Corrida diária, com uma tentativa extra por Diamantes
 * (e, no futuro, por VIP). Não há gemas exclusivas deste modo. Os números marcados "proposta" são a confirmar.
 */

export const NIVEL_DO_LABIRINTO = 31;

export type DificuldadeDoLabirinto = 'normal' | 'infernal';

export interface DefinicaoDoLabirinto {
  id: DificuldadeDoLabirinto;
  nome: string;
  andares: number;
  /** O item que cada andar vencido dá (e quanto, na luta comum e na elite). */
  itemDoAndar: string;
  quantidadeDoAndar: number;
  quantidadeDaElite: number;
  /** O item do chefe do último andar. */
  itemDoChefe: string;
  /** Multiplicadores de vida e ataque dos monstros: o do primeiro andar, o do último comum e o do chefe (proposta). */
  escala: { primeiro: number; ultimoComum: number; chefe: number };
  /** Chance (%) de cair 1 Gema Bruta e 1 de Pó Prismático por andar vencido (proposta). */
  chanceDeGemaBruta: number;
  chanceDePo: number;
}

export const ID_FRAGMENTO_DE_RAIZES = 'fragmento-de-raizes';
export const ID_NUCLEO_DE_RAIZES = 'nucleo-de-raizes';
export const ID_SEIVA_ABISSAL = 'seiva-abissal';
export const ID_AMAGO_DA_ARVORE_MORTA = 'amago-da-arvore-morta';

export const ITENS_DO_LABIRINTO: Readonly<Record<string, { nome: string; descricao: string }>> = {
  [ID_FRAGMENTO_DE_RAIZES]: { nome: 'Fragmento de Raízes', descricao: 'Cai nos andares do Labirinto das Raízes. Usado na Árvore dos Caminhos.' },
  [ID_NUCLEO_DE_RAIZES]: { nome: 'Núcleo de Raízes', descricao: 'Cai da Besta das Raízes, a Guardiã do Labirinto. Usado na Árvore dos Caminhos.' },
  [ID_SEIVA_ABISSAL]: { nome: 'Seiva Abissal', descricao: 'Cai nos andares do Labirinto das Raízes Infernal. Usada na Árvore dos Caminhos.' },
  [ID_AMAGO_DA_ARVORE_MORTA]: { nome: 'Âmago da Árvore Morta', descricao: 'Cai da Viúva Alada, a Guardiã do 30º andar do Labirinto Infernal. Usado na Árvore dos Caminhos.' },
};

export const DEFINICOES_DO_LABIRINTO: readonly DefinicaoDoLabirinto[] = [
  {
    id: 'normal',
    nome: 'Labirinto das Raízes',
    andares: 15,
    itemDoAndar: ID_FRAGMENTO_DE_RAIZES,
    // 2 por andar e 3 na Elite (eram 1 e 2): os 8 nós de Fragmento da Árvore somam 216, e uma corrida inteira rendia ~14
    // (BAL-07, ciclo de testes de 09/12/2026). Proposta, a confirmar pelo Yuri
    quantidadeDoAndar: 2,
    quantidadeDaElite: 3,
    itemDoChefe: ID_NUCLEO_DE_RAIZES,
    escala: { primeiro: 1, ultimoComum: 2.3, chefe: 2.8 },
    chanceDeGemaBruta: 20,
    chanceDePo: 30,
  },
  {
    id: 'infernal',
    nome: 'Labirinto das Raízes Infernal',
    andares: 30,
    itemDoAndar: ID_SEIVA_ABISSAL,
    quantidadeDoAndar: 1,
    quantidadeDaElite: 2,
    itemDoChefe: ID_AMAGO_DA_ARVORE_MORTA,
    escala: { primeiro: 1.4, ultimoComum: 3.4, chefe: 4.2 },
    chanceDeGemaBruta: 30,
    chanceDePo: 40,
  },
];

export const DEFINICOES_DO_LABIRINTO_MAP: Readonly<Record<string, DefinicaoDoLabirinto>> = mapaDeEntradas(DEFINICOES_DO_LABIRINTO.map((d) => [d.id, d]));

export const ehDificuldadeDoLabirinto = (v: unknown): v is DificuldadeDoLabirinto => typeof v === 'string' && v in DEFINICOES_DO_LABIRINTO_MAP;

/** Uma corrida grátis por dia e por dificuldade; a extra custa Diamantes (VIP soma tentativas no futuro). */
export const TENTATIVAS_GRATIS_POR_DIA = 1;
export const CUSTO_DA_TENTATIVA_EXTRA = 20;
/** Máximo de tentativas extras compradas por dia, por dificuldade (proposta). */
export const MAXIMO_DE_EXTRAS_POR_DIA = 3;

export type TipoDeSala = 'luta' | 'elite' | 'fonte' | 'altar' | 'mercador' | 'chefe';

export const NOME_DA_SALA: Readonly<Record<TipoDeSala, string>> = {
  luta: 'Luta',
  elite: 'Elite',
  fonte: 'Fonte de cura',
  altar: 'Altar das Raízes',
  mercador: 'Mercador das Raízes',
  chefe: 'Guardião',
};

/** Pesos das portas de um andar comum (proposta); a elite e o altar fixos aparecem a cada 5 e 10 andares. */
export const PESO_DAS_SALAS: Readonly<Record<'luta' | 'elite' | 'fonte' | 'altar' | 'mercador', number>> = {
  luta: 50,
  elite: 14,
  fonte: 14,
  altar: 14,
  mercador: 8,
};

/** Chance (%) de um monstro de lutas comuns ser "antigo" (7★ a 9★): raro de propósito (proposta). */
export const CHANCE_DE_MONSTRO_ANTIGO = 12;

/** A cura da Fonte (% do HP máximo) e o preço (em Resina) de cada oferta do Mercador. */
export const CURA_DA_FONTE_PERCENTUAL = 30;
export const PRECOS_DO_MERCADOR = { cura: 2, bencao: 3 } as const;
export const CURA_DO_MERCADOR_PERCENTUAL = 25;
/** Resina: a moeda que só existe dentro da corrida. Cada luta dá 1 e a elite 2; recusar uma bênção dá 2. */
export const RESINA_POR_LUTA = 1;
export const RESINA_DA_ELITE = 2;
export const RESINA_AO_RECUSAR_BENCAO = 2;

/** Ajuste das lutas dentro do Labirinto: a vida passa de uma para a outra, então os monstros valem esta fração do que valem na Caçada (proposta, calibrada por simulação). */
export const AJUSTE_DO_MONSTRO = { vida: 0.27, ataque: 0.27 } as const;
/** A elite tem mais vida e dano que a luta comum. */
export const BONUS_DA_ELITE = { vida: 1.3, ataque: 1.15 } as const;

export type RaridadeDaBencao = 'comum' | 'rara' | 'lendaria';
export const RARIDADES_DA_BENCAO: readonly RaridadeDaBencao[] = ['comum', 'rara', 'lendaria'];
export const NOME_DA_RARIDADE_DA_BENCAO: Readonly<Record<RaridadeDaBencao, string>> = { comum: 'Comum', rara: 'Rara', lendaria: 'Lendária' };
/** Chance de cada raridade na oferta do altar e fração do pico do bônus de gema que a bênção dá. */
export const PESO_DA_RARIDADE_DA_BENCAO: Readonly<Record<RaridadeDaBencao, number>> = { comum: 60, rara: 30, lendaria: 10 };
export const FRACAO_DO_PICO_DA_BENCAO: Readonly<Record<RaridadeDaBencao, number>> = { comum: 1, rara: 2, lendaria: 3 };

/** Bênçãos das Raízes: cada uma é um bônus de gema que só vale na corrida (o motor já aplica todos). Textos provisórios. */
export interface DefinicaoDeBencao {
  id: string;
  nome: string;
  descricao: string;
  /** O id do bônus secundário de gema (`BONUS_DE_GEMA_MAP`). */
  bonusId: string;
}

export const BENCAOS_DAS_RAIZES: readonly DefinicaoDeBencao[] = [
  { id: 'casca-dupla', nome: 'Casca Dupla', descricao: 'Reduz o dano físico que você recebe.', bonusId: 'reducao-de-dano-fisico' },
  { id: 'veu-de-musgo', nome: 'Véu de Musgo', descricao: 'Reduz o dano mágico que você recebe.', bonusId: 'reducao-de-dano-magico' },
  { id: 'seiva-amarga', nome: 'Seiva Amarga', descricao: 'Aumenta o dano final dos seus golpes.', bonusId: 'dano-final' },
  { id: 'raiz-faminta', nome: 'Raiz Faminta', descricao: 'Cura uma parte do dano que você causa.', bonusId: 'roubo-de-vida' },
  { id: 'broto-persistente', nome: 'Broto Persistente', descricao: 'Regenera vida a cada rodada.', bonusId: 'regeneracao-por-rodada' },
  { id: 'espinho-vivo', nome: 'Espinho Vivo', descricao: 'Devolve parte do dano recebido.', bonusId: 'reflexo-de-dano' },
  { id: 'olho-do-galho', nome: 'Olho do Galho', descricao: 'Aumenta o dano dos golpes críticos.', bonusId: 'dano-critico' },
  { id: 'garra-de-raiz', nome: 'Garra de Raiz', descricao: 'Ignora parte da defesa do alvo.', bonusId: 'penetracao-de-defesa' },
];

export const BENCAOS_DAS_RAIZES_MAP: Readonly<Record<string, DefinicaoDeBencao>> = mapaDeEntradas(BENCAOS_DAS_RAIZES.map((b) => [b.id, b]));

export const BENCAOS_NA_OFERTA = 3;

/**
 * Os Guardiões (chefes novos, um por dificuldade; arte e animações do Yuri em 04/12/2026): a Besta das Raízes no fim do
 * Normal e a Viúva Alada no fim do Infernal. Os números saem do chefe-chave 12★ (BASE_DO_GUARDIAO), escalados para o andar.
 */
export const GUARDIAO = {
  normal: { id: 'besta-das-raizes', nome: 'Besta das Raízes' },
  infernal: { id: 'viuva-alada', nome: 'Viúva Alada' },
} as const;
export const BASE_DO_GUARDIAO = 'seraphyel';
