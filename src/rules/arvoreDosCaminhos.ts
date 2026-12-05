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

const SUFIXO_DA_UNIDADE: Readonly<Record<string, string>> = { pontos: '', percentual: '%', pontosPercentuais: '%', percentualDoHp: '% do HP', chance: '%', rodadas: ' rodada' };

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

const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const bonus = (bonusId: string): EfeitoDeBonus => ({ tipo: 'bonus', bonusId });
const gancho = (id: string, texto: string, valor?: number): EfeitoDeGancho => ({ tipo: 'gancho', gancho: id, texto, ...(valor !== undefined ? { valor } : {}) });

function no(caminho: string, tipo: TipoDeNo, linha: number, coluna: number, nome: string, ...efeitos: EfeitoDoNo[]): NoDaArvore {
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

// ---------------------------------------------------------------------------------------------------------------------
// Cavaleiro (piloto)

const ESTANDARTE = 'cavaleiro-estandarte';
const ESCUDO = 'cavaleiro-escudo';
const JURAMENTO = 'cavaleiro-juramento';

const CAMINHO_DO_ESTANDARTE: CaminhoDaArvore = {
  id: ESTANDARTE,
  classeId: 'cavaleiro',
  nome: 'Caminho do Estandarte',
  subclasseId: 'vanguarda',
  tema: 'O Cavaleiro que lidera o ataque: Marca no alvo, golpes pesados e o Estandarte de Guerra.',
  nos: [
    no(ESTANDARTE, 'menor', 1, 0, 'Punho Firme', bonus('forca-pct')),
    no(ESTANDARTE, 'menor', 1, 1, 'Golpe Pesado', bonus('dano-fisico')),
    no(ESTANDARTE, 'menor', 1, 2, 'Fôlego de Batalha', bonus('vigor-pct')),
    no(ESTANDARTE, 'menor', 2, 0, 'Olho de Marcha', bonus('chance-de-critico')),
    no(ESTANDARTE, 'menor', 2, 1, 'Peito de Ferro', bonus('vitalidade-pct')),
    no(ESTANDARTE, 'menor', 2, 2, 'Lâmina Afiada', bonus('penetracao-de-defesa')),
    no(ESTANDARTE, 'menor', 3, 0, 'Disciplina', bonus('hp-maximo-pct')),
    no(ESTANDARTE, 'menor', 3, 1, 'Carga Constante', bonus('dano-da-habilidade-especial')),
    no(ESTANDARTE, 'notavel', 3, 2, 'Ímpeto do Estandarte', bonus('dano-final')),
    no(ESTANDARTE, 'notavel', 4, 0, 'Sede de Vanguarda', bonus('roubo-de-vida')),
    no(ESTANDARTE, 'menor', 4, 1, 'Estandarte Erguido', bonus('dano-da-ultimate')),
    no(ESTANDARTE, 'notavel', 4, 2, 'Marca Cruel', bonus('dano-contra-chefes')),
    no(ESTANDARTE, 'menor', 5, 0, 'Crítico Brutal', bonus('dano-critico')),
    no(ESTANDARTE, 'notavel', 5, 1, 'Carga Incontida', bonus('chance-de-repetir-o-golpe-com-50-do-dano')),
    no(ESTANDARTE, 'notavel', 5, 2, 'Veterano de Guerra', gancho('cond-hp-alto-dano', '+6% de dano enquanto o seu HP estiver acima de 70%.', 6)),
    no(ESTANDARTE, 'menor', 6, 0, 'Passo de Marcha', bonus('iniciativa')),
    no(ESTANDARTE, 'notavel', 6, 1, 'Executor da Linha', bonus('dano-em-alvo-com-pouca-vida-abaixo-de-30')),
    no(ESTANDARTE, 'modificador', 6, 2, 'Marca Duradoura', gancho('marca-dura-mais', 'A Marca que a Vanguarda coloca no alvo dura +1 rodada.', 1)),
    no(ESTANDARTE, 'notavel', 7, 0, 'Primeiro Sangue', gancho('cond-rodadas-iniciais-dano', '+10% de dano nas 3 primeiras rodadas da luta.', 10)),
    no(ESTANDARTE, 'modificador', 7, 1, 'Carga sem Defesa', gancho('carga-ignora-defesa', 'A Carga Esmagadora ignora mais 15% da defesa do alvo.', 15)),
    no(ESTANDARTE, 'modificador', 7, 2, 'Estandarte Longo', gancho('estandarte-dura-mais', 'O Estandarte de Guerra dá a Força por +1 rodada.', 1)),
    no(ESTANDARTE, 'escolha', 8, 0, 'Voto de Ataque', bonus('dano-final'), bonus('dano-contra-chefes')),
    no(ESTANDARTE, 'menor', 8, 1, 'Escudo de Companhia', bonus('reducao-de-dano-fisico')),
    no(ESTANDARTE, 'escolha', 8, 2, 'Voto de Ruptura', bonus('penetracao-de-defesa'), bonus('dano-critico')),
    no(ESTANDARTE, 'modificador', 9, 0, 'Golpe de Misericórdia', gancho('especial-contra-fraco', 'A Habilidade Especial causa +25% de dano em alvo abaixo de 30% de HP.', 25)),
    no(ESTANDARTE, 'pedra', 9, 1, 'Estandarte Imortal', gancho('pedra-estandarte', 'Ao cair abaixo de 30% de HP: +20% de dano e −10% de dano recebido por 3 rodadas (1× por luta).', 20)),
    no(ESTANDARTE, 'modificador', 9, 2, 'Marca da Condenação', gancho('marcado-recebe-mais', 'O alvo Marcado recebe +8% de dano de todas as fontes.', 8)),
  ],
};

const CAMINHO_DO_ESCUDO: CaminhoDaArvore = {
  id: ESCUDO,
  classeId: 'cavaleiro',
  nome: 'Caminho do Escudo',
  subclasseId: 'bastiao',
  tema: 'O Cavaleiro que não cai: Sobreescudo, resistência e o Último Juramento.',
  nos: [
    no(ESCUDO, 'menor', 1, 0, 'Pele de Ferro', bonus('reducao-de-dano-fisico')),
    no(ESCUDO, 'menor', 1, 1, 'Véu Rúnico', bonus('reducao-de-dano-magico')),
    no(ESCUDO, 'menor', 1, 2, 'Coração Firme', bonus('vitalidade-pct')),
    no(ESCUDO, 'menor', 2, 0, 'Escudo Pesado', bonus('sobreescudo-maximo')),
    no(ESCUDO, 'menor', 2, 1, 'Fôlego do Guardião', bonus('vigor-pct')),
    no(ESCUDO, 'menor', 2, 2, 'Muralha Viva', bonus('hp-maximo-pct')),
    no(ESCUDO, 'menor', 3, 0, 'Postura Sólida', bonus('sobreescudo-no-comeco-da-luta')),
    no(ESCUDO, 'menor', 3, 1, 'Mente Calma', bonus('resistencia-a-status')),
    no(ESCUDO, 'notavel', 3, 2, 'Cravado no Chão', bonus('chance-de-ignorar-o-primeiro-golpe-recebido')),
    no(ESCUDO, 'notavel', 4, 0, 'Sob a Sombra do Escudo', gancho('cond-sobreescudo-reducao', '−8% de dano recebido enquanto houver Sobreescudo.', 8)),
    no(ESCUDO, 'menor', 4, 1, 'Cota de Malha', bonus('reducao-de-dano-de-critico')),
    no(ESCUDO, 'notavel', 4, 2, 'Pele de Pedra', bonus('regeneracao-por-rodada')),
    no(ESCUDO, 'menor', 5, 0, 'Aço Temperado', bonus('resistencia-elemental-todos')),
    no(ESCUDO, 'notavel', 5, 1, 'Contragolpe', bonus('reflexo-de-dano')),
    no(ESCUDO, 'notavel', 5, 2, 'Provação Sobrevivida', bonus('cura-ao-vencer-a-luta')),
    no(ESCUDO, 'menor', 6, 0, 'Joelho Dobrado', bonus('cura-recebida')),
    no(ESCUDO, 'notavel', 6, 1, 'Barreira Reforçada', bonus('mitigacao')),
    no(ESCUDO, 'modificador', 6, 2, 'Postura Reflexiva', gancho('postura-reflete', 'A Postura do Guardião também reflete 10% do dano recebido.', 10)),
    no(ESCUDO, 'notavel', 7, 0, 'Último Alento', gancho('cond-hp-baixo-cura', 'Abaixo de 30% de HP, recupera 4% do HP máximo por rodada.', 4)),
    no(ESCUDO, 'modificador', 7, 1, 'Muralha Prolongada', gancho('muralha-dura-mais', 'A Muralha Inabalável dura +1 rodada.', 1)),
    no(ESCUDO, 'modificador', 7, 2, 'Golpe de Escudo Atordoante', gancho('golpe-escudo-enfraquece', 'O Golpe de Escudo tem 15% de chance de enfraquecer o alvo por 2 rodadas (−10% do dano dele).', 15)),
    no(ESCUDO, 'escolha', 8, 0, 'Juramento de Defesa', bonus('cura-recebida'), bonus('sobreescudo-maximo')),
    no(ESCUDO, 'menor', 8, 1, 'Lições da Guerra', bonus('xp-ganho')),
    no(ESCUDO, 'escolha', 8, 2, 'Juramento de Resistência', bonus('reducao-de-dano-magico'), bonus('resistencia-elemental-todos')),
    no(ESCUDO, 'modificador', 9, 0, 'Juramento Selado', gancho('ultimo-juramento-cura', 'O Último Juramento também cura 10% do HP máximo.', 10)),
    no(ESCUDO, 'pedra', 9, 1, 'Bastião Final', gancho('pedra-escudo', 'Ao cair abaixo de 30% de HP: −20% de dano recebido por 2 rodadas (1× por luta).', 20)),
    no(ESCUDO, 'modificador', 9, 2, 'Escudo Eterno', gancho('sobreescudo-regenera', 'O Sobreescudo se regenera 2% do máximo por rodada.', 2)),
  ],
};

const CAMINHO_DO_JURAMENTO: CaminhoDaArvore = {
  id: JURAMENTO,
  classeId: 'cavaleiro',
  nome: 'Caminho do Juramento',
  subclasseId: null,
  tema: 'O Cavaleiro híbrido, de retaliação e apoio: devolve o que recebe e se fortalece com o Sobreescudo.',
  nos: [
    no(JURAMENTO, 'menor', 1, 0, 'Mão Firme', bonus('forca-pct')),
    no(JURAMENTO, 'menor', 1, 1, 'Guarda Alta', bonus('reducao-de-dano-fisico')),
    no(JURAMENTO, 'menor', 1, 2, 'Vigília', bonus('hp-maximo-pct')),
    no(JURAMENTO, 'menor', 2, 0, 'Voto de Sangue', bonus('dano-fisico')),
    no(JURAMENTO, 'menor', 2, 1, 'Voto de Ferro', bonus('sobreescudo-maximo')),
    no(JURAMENTO, 'menor', 2, 2, 'Voto de Paciência', bonus('cura-recebida')),
    no(JURAMENTO, 'menor', 3, 0, 'Escudeiro Fiel', bonus('resistencia-a-status')),
    no(JURAMENTO, 'menor', 3, 1, 'Olhar de Juiz', bonus('chance-de-aplicar-status')),
    no(JURAMENTO, 'notavel', 3, 2, 'Retaliação', bonus('reflexo-de-dano')),
    no(JURAMENTO, 'notavel', 4, 0, 'Pacto de Guerra', bonus('dano-final')),
    no(JURAMENTO, 'menor', 4, 1, 'Voz do Estandarte', bonus('dano-da-ultimate')),
    no(JURAMENTO, 'notavel', 4, 2, 'Sangue do Juramento', bonus('roubo-de-vida')),
    no(JURAMENTO, 'menor', 5, 0, 'Marcha do Pacto', bonus('iniciativa')),
    no(JURAMENTO, 'notavel', 5, 1, 'Eco do Juramento', bonus('chance-de-repetir-o-golpe-com-50-do-dano')),
    no(JURAMENTO, 'notavel', 5, 2, 'Pele do Pacto', bonus('chance-de-ignorar-o-primeiro-golpe-recebido')),
    no(JURAMENTO, 'menor', 6, 0, 'Selo de Resina', bonus('sobreescudo-no-comeco-da-luta')),
    no(JURAMENTO, 'notavel', 6, 1, 'Voto Quebrado', bonus('dano-contra-chefes')),
    no(JURAMENTO, 'modificador', 6, 2, 'Juramento Retaliador', gancho('juramento-devolve-mais', 'O Juramento do Guardião devolve 40% do dano recebido, em vez de 30%.', 10)),
    no(JURAMENTO, 'notavel', 7, 0, 'Aliança de Aço', gancho('cond-sobreescudo-dano', '+8% de dano enquanto houver Sobreescudo.', 8)),
    no(JURAMENTO, 'modificador', 7, 1, 'Postura do Pacto', gancho('postura-da-dano', 'A Postura do Guardião também dá +5% de dano por 2 rodadas.', 5)),
    no(JURAMENTO, 'modificador', 7, 2, 'Voz Alta', gancho('juramento-gatilho-curto', 'O Juramento do Guardião ativa a cada 6 ataques básicos (em vez de 7), com −15% de efeito.', 6)),
    no(JURAMENTO, 'escolha', 8, 0, 'Voto Final', bonus('dano-final'), bonus('reducao-de-dano-fisico')),
    no(JURAMENTO, 'menor', 8, 1, 'Lições do Pacto', bonus('xp-ganho')),
    no(JURAMENTO, 'escolha', 8, 2, 'Voto de Cura', bonus('cura-ao-vencer-a-luta'), bonus('regeneracao-por-rodada')),
    no(JURAMENTO, 'modificador', 9, 0, 'Retaliação Total', gancho('retaliacao-enfraquece', 'A Retaliação do Juramento também enfraquece o atacante por 2 rodadas (−10% do dano dele).', 10)),
    no(JURAMENTO, 'pedra', 9, 1, 'Pacto Inquebrável', gancho('pedra-juramento', 'Ao cair abaixo de 30% de HP: devolve 25% do dano recebido por 3 rodadas e cura 10% do HP máximo (1× por luta).', 25)),
    no(JURAMENTO, 'modificador', 9, 2, 'Escudo Partilhado', gancho('especial-sobreescudo', 'A Habilidade Especial dá +4% de Sobreescudo máximo (até 3 vezes por luta).', 4)),
  ],
};

/** As Árvores prontas: por enquanto só o Cavaleiro (piloto); as outras 5 classes vêm depois da aprovação dele. */
export const CAMINHOS_DA_ARVORE: readonly CaminhoDaArvore[] = [CAMINHO_DO_ESTANDARTE, CAMINHO_DO_ESCUDO, CAMINHO_DO_JURAMENTO];

export const CAMINHOS_DA_ARVORE_MAP: Readonly<Record<string, CaminhoDaArvore>> = Object.fromEntries(CAMINHOS_DA_ARVORE.map((c) => [c.id, c]));

export const caminhosDaClasse = (classeId: string): CaminhoDaArvore[] => CAMINHOS_DA_ARVORE.filter((c) => c.classeId === classeId);

/** Todos os ganchos que os nós pedem ao motor (sem repetir), com o texto: a lista de trabalho da etapa de combate. */
export function ganchosDaArvore(): { gancho: string; caminho: string; no: string; texto: string }[] {
  const lista: { gancho: string; caminho: string; no: string; texto: string }[] = [];
  for (const c of CAMINHOS_DA_ARVORE) for (const n of c.nos) for (const e of n.efeitos) if (e.tipo === 'gancho') lista.push({ gancho: e.gancho, caminho: c.nome, no: n.nome, texto: e.texto });
  return lista;
}
