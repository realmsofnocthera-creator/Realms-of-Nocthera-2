import { BONUS_DE_GEMA_MAP } from '@/rules/gemas';
import { ID_AMAGO_DA_ARVORE_MORTA, ID_FRAGMENTO_DE_RAIZES, ID_NUCLEO_DE_RAIZES, ID_SEIVA_ABISSAL } from '@/rules/labirinto';

/**
 * Árvore dos Caminhos (Grau II, Fase C). Árvore do Cavaleiro APROVADA pelo Yuri em 05/12/2026 (proposta do Claude de 04/12/2026): a estrutura vem de
 * `docs/GRAU_2_MODOS_E_MECANICAS.md` (seção 4) e o uso dos itens do Labirinto foi descrito pelo Yuri em 04/12/2026; os textos,
 * os nomes e os números dos 81 nós do Cavaleiro (piloto) são rascunho dele. Detalhe e tabelas em `docs/ARVORE_DOS_CAMINHOS.md`.
 *
 * - 3 Caminhos por classe, 27 nós cada, em 9 linhas de 3. Cada nó custa **1 ponto da Árvore** (2 por nível de 31 a 60) **mais
 *   itens do Labirinto**, que variam com o tipo do nó (decidido pelo Yuri): Fragmento de Raízes nos Menores do começo, Núcleo de
 *   Raízes nos Notáveis, Seiva Abissal nos Menores seguintes e Âmago da Árvore Morta nos melhores (Modificadores, Escolhas e
 *   Pedra angular). A quantidade cresce a cada nó daquela moeda aberto no Caminho.
 * - Os nós que só dão número reaproveitam os bônus de gema que o motor já aplica (valor = fração do pico do bônus, a mesma
 *   régua calibrada das gemas). Os que mudam a luta (condicionais, Modificadores, Pedra angular) são **ganchos** novos no
 *   motor: ficam fora do combate até cada gancho entrar com o golden master verde.
 */

export type TipoDeNo = 'menor' | 'notavel' | 'modificador' | 'escolha' | 'pedra';
export type MoedaDaArvore = 'fragmento' | 'nucleo' | 'seiva' | 'amago';

export const NOME_DO_TIPO_DE_NO: Readonly<Record<TipoDeNo, string>> = {
  menor: 'Menor',
  notavel: 'Notável',
  modificador: 'Modificador de habilidade',
  escolha: 'Escolha',
  pedra: 'Pedra angular',
};

export const ID_DA_MOEDA: Readonly<Record<MoedaDaArvore, string>> = {
  fragmento: ID_FRAGMENTO_DE_RAIZES,
  nucleo: ID_NUCLEO_DE_RAIZES,
  seiva: ID_SEIVA_ABISSAL,
  amago: ID_AMAGO_DA_ARVORE_MORTA,
};

export const NOME_DA_MOEDA: Readonly<Record<MoedaDaArvore, string>> = {
  fragmento: 'Fragmento de Raízes',
  nucleo: 'Núcleo de Raízes',
  seiva: 'Seiva Abissal',
  amago: 'Âmago da Árvore Morta',
};

// ---------------------------------------------------------------------------------------------------------------------
// Regras gerais

/** As classes cuja Árvore está aberta ao jogo: as 6 classes (Cavaleiro aprovado e as outras 5 abertas pelo Yuri em 05/12/2026). */
export const CLASSES_COM_ARVORE_ABERTA: readonly string[] = ['barbaro', 'cavaleiro', 'feiticeiro', 'bandido', 'profeta', 'samurai'];

export const LINHAS_POR_CAMINHO = 9;
export const NOS_POR_LINHA = 3;
export const NOS_POR_CAMINHO = LINHAS_POR_CAMINHO * NOS_POR_LINHA;
/** Quantos nós de cada tipo um Caminho tem (decidido no plano do Grau II). */
export const NOS_DE_CADA_TIPO: Readonly<Record<TipoDeNo, number>> = { menor: 12, notavel: 7, modificador: 5, escolha: 2, pedra: 1 };

/** Os pontos da Árvore: 2 por nível de 31 a 60, 60 no total (decidido pelo Yuri em 05/12/2026; os pontos da Torre Invertida entram na Fase E/F). */
export const NIVEL_QUE_ABRE_A_ARVORE = 31;
export const NIVEL_MAXIMO_DOS_PONTOS = 60;
export const PONTOS_POR_NIVEL = 2;
export function pontosDaArvore(nivel: number): number {
  return PONTOS_POR_NIVEL * Math.max(0, Math.min(nivel, NIVEL_MAXIMO_DOS_PONTOS) - (NIVEL_QUE_ABRE_A_ARVORE - 1));
}

/** Uma linha abre depois de gastar 3 pontos × (a linha anterior) no Caminho: a 2ª com 3, a 3ª com 6, …, a 9ª com 24. */
export function pontosParaAbrirALinha(linha: number): number {
  return linha <= 1 ? 0 : NOS_POR_LINHA * (linha - 1);
}

/** A moeda de cada nó: Menores do começo (linhas 1 a 3) em Fragmento, Notáveis em Núcleo, Menores seguintes em Seiva, o resto em Âmago. */
export const ULTIMA_LINHA_DOS_MENORES_DE_FRAGMENTO = 3;
export function moedaDoNo(tipo: TipoDeNo, linha: number): MoedaDaArvore {
  if (tipo === 'menor') return linha <= ULTIMA_LINHA_DOS_MENORES_DE_FRAGMENTO ? 'fragmento' : 'seiva';
  if (tipo === 'notavel') return 'nucleo';
  return 'amago';
}

/**
 * Quanto custa o PRÓXIMO nó de cada moeda num Caminho: a posição é quantos nós daquela moeda já foram abertos nele (a tabela
 * cresce a cada nó). Proposta: com uma corrida por dia de um Divino completo (≈ 8 Fragmentos + 1 Núcleo no Normal; ≈ 20 Seivas
 * e 0,7 Âmago no Infernal), um Caminho inteiro leva cerca de 27 dias de Fragmento, 30 de Núcleo, 18 de Seiva e 46 de Âmago.
 */
export const CUSTO_EM_ITENS: Readonly<Record<MoedaDaArvore, readonly number[]>> = {
  fragmento: [12, 15, 19, 23, 28, 33, 40, 46],
  nucleo: [2, 3, 3, 4, 5, 6, 7],
  seiva: [60, 80, 100, 120],
  amago: [2, 2, 3, 3, 4, 5, 6, 7],
};

export function custoDoProximoNo(moeda: MoedaDaArvore, jaAbertosDaMoeda: number): number {
  const tabela = CUSTO_EM_ITENS[moeda];
  return tabela[Math.min(jaAbertosDaMoeda, tabela.length - 1)];
}

/** Refazer a Árvore: custa Diamantes (como o reset de atributos), devolve todos os pontos e parte dos itens gastos (proposta). */
export const CUSTO_DE_REDISTRIBUIR_EM_DIAMANTES = 100;
export const FRACAO_DOS_ITENS_DEVOLVIDA = 0.5;

// ---------------------------------------------------------------------------------------------------------------------
// Efeitos

/** Fração do pico do bônus de gema que cada tipo de nó dá (a régua das gemas). Escolha: cada opção. */
export const FRACAO_DO_PICO_POR_TIPO: Readonly<Record<'menor' | 'notavel' | 'escolha', number>> = { menor: 1 / 3, notavel: 2 / 3, escolha: 1 / 2 };

export interface EfeitoDeBonus {
  tipo: 'bonus';
  /** O id do bônus de gema (`BONUS_DE_GEMA_MAP`); o motor já o aplica. */
  bonusId: string;
}

/** Um gancho: efeito que muda a luta e ainda precisa entrar no motor. `valor` é o número do texto. */
export interface EfeitoDeGancho {
  tipo: 'gancho';
  gancho: string;
  valor?: number;
  texto: string;
}

export type EfeitoDoNo = EfeitoDeBonus | EfeitoDeGancho;

export interface NoDaArvore {
  id: string;
  nome: string;
  tipo: TipoDeNo;
  linha: number;
  /** 0, 1 ou 2 (da esquerda para a direita). */
  coluna: number;
  moeda: MoedaDaArvore;
  /** Um efeito; na Escolha são dois (o jogador fica com um dos dois ao abrir o nó). */
  efeitos: readonly EfeitoDoNo[];
}

export interface CaminhoDaArvore {
  id: string;
  classeId: string;
  nome: string;
  /** A subclasse que o Caminho acompanha (o terceiro Caminho, híbrido, não tem). */
  subclasseId: string | null;
  tema: string;
  nos: readonly NoDaArvore[];
}

/** O valor de um bônus de gema num nó do tipo dado: a fração do pico, no passo do bônus (mínimo 1 passo). */
export function valorDoBonusNoNo(bonusId: string, tipo: 'menor' | 'notavel' | 'escolha'): number {
  const b = BONUS_DE_GEMA_MAP[bonusId];
  const bruto = b.pico * FRACAO_DO_PICO_POR_TIPO[tipo];
  const valor = Math.max(1, Math.round(bruto / b.passo)) * b.passo;
  return Math.round(valor * 10000) / 10000;
}

export const SUFIXO_DA_UNIDADE: Readonly<Record<string, string>> = { pontos: '', percentual: '%', pontosPercentuais: '%', percentualDoHp: '% do HP', chance: '%', rodadas: ' rodada' };

/** O texto de um efeito: "Dano físico +1,7%". */
export function textoDoEfeito(e: EfeitoDoNo, tipo: TipoDeNo): string {
  if (e.tipo === 'gancho') return e.texto;
  const b = BONUS_DE_GEMA_MAP[e.bonusId];
  const valor = valorDoBonusNoNo(e.bonusId, tipo === 'menor' || tipo === 'notavel' || tipo === 'escolha' ? tipo : 'menor');
  const n = valor.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  return `${b.nome} +${n}${SUFIXO_DA_UNIDADE[b.unidade] ?? '%'}`;
}

// ---------------------------------------------------------------------------------------------------------------------
// Construtores (a moeda e o id saem do tipo e da posição)

export const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const bonus = (bonusId: string): EfeitoDeBonus => ({ tipo: 'bonus', bonusId });
export const gancho = (id: string, texto: string, valor?: number): EfeitoDeGancho => ({ tipo: 'gancho', gancho: id, texto, ...(valor !== undefined ? { valor } : {}) });

export function no(caminho: string, tipo: TipoDeNo, linha: number, coluna: number, nome: string, ...efeitos: EfeitoDoNo[]): NoDaArvore {
  return { id: `${caminho}.${slug(nome)}`, nome, tipo, linha, coluna, moeda: moedaDoNo(tipo, linha), efeitos };
}

/** O desenho de um Caminho: que tipo de nó fica em cada lugar das 9 linhas (igual nos 3 Caminhos, de propósito). */
export const DESENHO_DO_CAMINHO: readonly (readonly TipoDeNo[])[] = [
  ['menor', 'menor', 'menor'],
  ['menor', 'menor', 'menor'],
  ['menor', 'menor', 'notavel'],
  ['notavel', 'menor', 'notavel'],
  ['menor', 'notavel', 'notavel'],
  ['menor', 'notavel', 'modificador'],
  ['notavel', 'modificador', 'modificador'],
  ['escolha', 'menor', 'escolha'],
  ['modificador', 'pedra', 'modificador'],
];

