/**
 * Gemas e Engastes (Grau II): dados e regras puras. Planejamento em `docs/GEMAS_PLANEJAMENTO.md` (decidido pelo Yuri em 02/12/2026).
 * Os números marcados "proposta" saem do planejamento e seguem a confirmar na fase G6 (balanceamento por simulação).
 */

export const TIPOS_DE_GEMA = ['ofensiva', 'defensiva', 'magica', 'suporte'] as const;
export type TipoDeGema = (typeof TIPOS_DE_GEMA)[number];

export const NOMES_DOS_TIPOS_DE_GEMA: Readonly<Record<TipoDeGema, string>> = {
  ofensiva: 'Ofensiva',
  defensiva: 'Defensiva',
  magica: 'Mágica',
  suporte: 'Suporte',
};

/** Sem "Incomum" (decidido pelo Yuri). */
export const RARIDADES_DE_GEMA = ['comum', 'raro', 'muitoRaro', 'epico', 'lendario', 'mitico', 'divino'] as const;
export type RaridadeDeGema = (typeof RARIDADES_DE_GEMA)[number];

export const NOMES_DAS_RARIDADES_DE_GEMA: Readonly<Record<RaridadeDeGema, string>> = {
  comum: 'Comum',
  raro: 'Raro',
  muitoRaro: 'Muito raro',
  epico: 'Épico',
  lendario: 'Lendário',
  mitico: 'Mítico',
  divino: 'Divino',
};

/** Quantos atributos secundários cada raridade tem (decidido pelo Yuri). */
export const SECUNDARIOS_POR_RARIDADE: Readonly<Record<RaridadeDeGema, number>> = {
  comum: 0,
  raro: 1,
  muitoRaro: 1,
  epico: 2,
  lendario: 3,
  mitico: 4,
  divino: 5,
};

/** A habilidade principal vale sempre 1 nível (decidido pelo Yuri). */
export const NIVEL_DA_HABILIDADE_DA_GEMA = 1;

/** Categoria de desejo: 1 básica, 2 útil, 3 forte, 4 cobiçada. */
export type CategoriaDeDesejo = 1 | 2 | 3 | 4;
export type ChancesPorCategoria = readonly [number, number, number, number];

/** Chance (%) de cada categoria da habilidade principal, por raridade. T4 Divino 25% (Yuri); o resto é proposta. */
export const CHANCE_DA_HABILIDADE_POR_RARIDADE: Readonly<Record<RaridadeDeGema, ChancesPorCategoria>> = {
  comum: [70, 30, 0, 0],
  raro: [55, 35, 10, 0],
  muitoRaro: [43, 40, 16.5, 0.5],
  epico: [27, 43, 28, 2],
  lendario: [12, 34, 48, 6],
  mitico: [3, 25, 58, 14],
  divino: [0, 15, 60, 25],
};

/** Chance (%) de cada categoria do bônus secundário, por raridade. T4 Divino 10% (Yuri); o resto é proposta. */
export const CHANCE_DO_SECUNDARIO_POR_RARIDADE: Readonly<Record<RaridadeDeGema, ChancesPorCategoria>> = {
  comum: [100, 0, 0, 0],
  raro: [70, 30, 0, 0],
  muitoRaro: [55, 35, 10, 0],
  epico: [38, 40, 21, 1],
  lendario: [24, 38, 35, 3],
  mitico: [12, 33, 50, 5],
  divino: [0, 20, 70, 10],
};

// ---------------------------------------------------------------------------------------------------------------------
// Gema bruta, drop, Loja e Purificação

export const ESTADOS_DA_GEMA_BRUTA = ['danificada', 'bruta', 'perfeita'] as const;
export type EstadoDaGemaBruta = (typeof ESTADOS_DA_GEMA_BRUTA)[number];

export const NOMES_DOS_ESTADOS_DA_GEMA_BRUTA: Readonly<Record<EstadoDaGemaBruta, string>> = {
  danificada: 'Danificada',
  bruta: 'Bruta',
  perfeita: 'Perfeita',
};

/** Chance (%) do estado da gema bruta que cai ao vencer o monstro, por estrela (1 gema por vitória). Decidido pelo Yuri. */
export const DROP_DE_GEMA_BRUTA_POR_ESTRELA: Readonly<Record<number, readonly [number, number, number]>> = {
  10: [80, 19.9, 0.1],
  11: [60, 39, 1],
  12: [30, 65, 5],
};

/** Chance (%) de cada raridade ao purificar, por estado da gema bruta (proposta). Ordem de `RARIDADES_DE_GEMA`. */
export const CHANCE_DA_RARIDADE_NA_PURIFICACAO: Readonly<Record<EstadoDaGemaBruta, readonly number[]>> = {
  danificada: [65, 22, 9, 2.9, 1, 0.1, 0],
  bruta: [40, 30, 17, 9, 3.5, 0.45, 0.05],
  perfeita: [25, 28, 24, 14, 7, 1.5, 0.5],
};

/** Ouro por rolagem da Purificação (decidido pelo Yuri). */
export const CUSTO_DE_PURIFICACAO_EM_OURO: Readonly<Record<EstadoDaGemaBruta, number>> = {
  danificada: 500,
  bruta: 2000,
  perfeita: 5000,
};

/** Quantidades oferecidas na tela de Purificação. */
export const QUANTIDADES_DE_PURIFICACAO = [1, 10, 50] as const;

/** Loja: gema bruta em Diamantes, com limite diário por estado (decidido pelo Yuri). A gema purificada não se compra. */
export const PRECO_DA_GEMA_BRUTA_EM_DIAMANTES: Readonly<Record<EstadoDaGemaBruta, number>> = {
  danificada: 10,
  bruta: 40,
  perfeita: 250,
};
export const LIMITE_DIARIO_DA_LOJA_DE_GEMAS = 20;

/** Pity (decidido pelo Yuri, 02/12/2026): dois contadores independentes. A Divina tem prioridade se os dois vencerem juntos. */
export const PITY_DA_GEMA = {
  /** A cada N rolagens sem Mítico (ou melhor), a seguinte é Mítica garantida. */
  mitico: 100,
  /** A cada N rolagens sem Divino (100 + 300), a seguinte é Divina garantida. */
  divino: 400,
} as const;

export interface ContadoresDePity {
  semMitico: number;
  semDivino: number;
}
export const PITY_ZERADO: Readonly<ContadoresDePity> = { semMitico: 0, semDivino: 0 };

// ---------------------------------------------------------------------------------------------------------------------
// Derreter e Lapidar

/** Pó Prismático ao derreter uma gema purificada (decidido pelo Yuri). Pó não cai de monstros. */
export const PO_AO_DERRETER: Readonly<Record<RaridadeDeGema, number>> = {
  comum: 1,
  raro: 3,
  muitoRaro: 5,
  epico: 20,
  lendario: 60,
  mitico: 120,
  divino: 250,
};

/** Custo base da Lapidação (sem trava), por raridade (proposta). A Comum não tem secundários e não se lapida. */
export const CUSTO_DE_LAPIDACAO: Readonly<Record<Exclude<RaridadeDeGema, 'comum'>, { po: number; ouro: number }>> = {
  raro: { po: 20, ouro: 2000 },
  muitoRaro: { po: 40, ouro: 4000 },
  epico: { po: 110, ouro: 10000 },
  lendario: { po: 300, ouro: 25000 },
  mitico: { po: 720, ouro: 60000 },
  divino: { po: 1700, ouro: 150000 },
};

/** Cada secundário travado dobra o custo em Pó e em ouro (decidido pelo Yuri: custo exponencial). */
export const multiplicadorDeTravas = (travados: number): number => 2 ** travados;

/** Selos de Fixação por quantidade de travados (proposta: 1, 3, 9, 27). */
export const SELOS_POR_TRAVAS: readonly number[] = [0, 1, 3, 9, 27];

/** Chance (%) de o Selo de Fixação cair por vitória, por estrela (proposta; só 11★ e 12★). */
export const CHANCE_DO_SELO_DE_FIXACAO_POR_ESTRELA: Readonly<Record<number, number>> = { 11: 5, 12: 8 };

export const ID_DO_PO_PRISMATICO = 'po-prismatico';
export const ID_DO_SELO_DE_FIXACAO = 'selo-de-fixacao';

/** Itens da gema no inventário: a gema bruta de cada estado (empilha) e as duas moedas da Lapidação. */
export const ID_DA_GEMA_BRUTA: Readonly<Record<EstadoDaGemaBruta, string>> = {
  danificada: 'gema-bruta-danificada',
  bruta: 'gema-bruta',
  perfeita: 'gema-bruta-perfeita',
};
export const NOMES_DOS_ITENS_DE_GEMA: Readonly<Record<string, string>> = {
  'gema-bruta-danificada': 'Gema bruta danificada',
  'gema-bruta': 'Gema bruta',
  'gema-bruta-perfeita': 'Gema bruta perfeita',
  [ID_DO_PO_PRISMATICO]: 'Pó Prismático',
  [ID_DO_SELO_DE_FIXACAO]: 'Selo de Fixação',
};

/** Quantas gemas purificadas o personagem guarda (o documento do Firestore tem tamanho máximo). Derreter libera espaço. */
export const LIMITE_DE_GEMAS_GUARDADAS = 300;
/** Quantas gemas se derretem de uma vez. */
export const LIMITE_DE_GEMAS_AO_DERRETER = 100;

// ---------------------------------------------------------------------------------------------------------------------
// Encaixes (só equipamento Mítico e Divino; decidido pelo Yuri)

export const PECAS_COM_ENCAIXE = ['arma', 'elmo', 'peitoral', 'luvas', 'perneiras', 'botas'] as const;
export type PecaComEncaixe = (typeof PECAS_COM_ENCAIXE)[number];
export type RaridadeComEncaixe = 'mitico' | 'divino';

export const ENCAIXES_POR_PECA: Readonly<Record<RaridadeComEncaixe, Readonly<Record<PecaComEncaixe, number>>>> = {
  mitico: { arma: 1, elmo: 1, peitoral: 2, luvas: 1, perneiras: 2, botas: 1 },
  divino: { arma: 2, elmo: 1, peitoral: 3, luvas: 1, perneiras: 2, botas: 2 },
};

/** Quantos encaixes uma peça tem. Épico, Lendário e abaixo não têm nenhum. */
export function quantidadeDeEncaixes(raridade: string, peca: PecaComEncaixe): number {
  return raridade === 'mitico' || raridade === 'divino' ? ENCAIXES_POR_PECA[raridade][peca] : 0;
}

// ---------------------------------------------------------------------------------------------------------------------
// Bônus secundários (50, qualquer um cai em qualquer tipo de gema)

export type UnidadeDoBonus = 'pontos' | 'percentual' | 'pontosPercentuais' | 'percentualDoHp' | 'rodadas' | 'chance';

export interface DefinicaoDeBonusDeGema {
  id: string;
  nome: string;
  /** 1 fraco, 2 médio, 3 forte, 4 cobiçado: quanto mais desejável, mais difícil de cair. */
  categoria: CategoriaDeDesejo;
  unidade: UnidadeDoBonus;
  /** Menor passo do valor sorteado. */
  passo: number;
  /** [mínimo, máximo] sorteado na gema Rara e na Divina; as raridades do meio interpolam em 6 passos. */
  raro: readonly [number, number];
  divino: readonly [number, number];
  /** 'ja': o motor já aplica; 'gancho': precisa de gancho novo no motor (só entra no sorteio depois dele). */
  motor: 'ja' | 'gancho';
}

export const BONUS_DE_GEMA: readonly DefinicaoDeBonusDeGema[] = [
  { id: 'forca-pontos', nome: 'Força', categoria: 1, unidade: 'pontos', passo: 1, raro: [8, 14], divino: [36, 48], motor: 'ja' },
  { id: 'agilidade-pontos', nome: 'Agilidade', categoria: 1, unidade: 'pontos', passo: 1, raro: [8, 14], divino: [30, 42], motor: 'ja' },
  { id: 'sorte', nome: 'Sorte', categoria: 1, unidade: 'pontos', passo: 1, raro: [6, 10], divino: [24, 34], motor: 'ja' },
  { id: 'inteligencia-pontos', nome: 'Inteligência', categoria: 1, unidade: 'pontos', passo: 1, raro: [8, 14], divino: [36, 48], motor: 'ja' },
  { id: 'arcano', nome: 'Arcano', categoria: 1, unidade: 'pontos', passo: 1, raro: [8, 14], divino: [36, 48], motor: 'ja' },
  { id: 'vitalidade-pontos', nome: 'Vitalidade', categoria: 1, unidade: 'pontos', passo: 1, raro: [8, 14], divino: [36, 48], motor: 'ja' },
  { id: 'vigor-pontos', nome: 'Vigor', categoria: 1, unidade: 'pontos', passo: 1, raro: [8, 14], divino: [36, 48], motor: 'ja' },
  { id: 'hp-maximo-pontos', nome: 'HP máximo', categoria: 1, unidade: 'pontos', passo: 1, raro: [60, 110], divino: [420, 600], motor: 'ja' },
  { id: 'forca-pct', nome: 'Força', categoria: 2, unidade: 'percentual', passo: 0.1, raro: [0.5, 1], divino: [2.5, 3.5], motor: 'ja' },
  { id: 'inteligencia-pct', nome: 'Inteligência', categoria: 2, unidade: 'percentual', passo: 0.1, raro: [0.5, 1], divino: [2.5, 3.5], motor: 'ja' },
  { id: 'vitalidade-pct', nome: 'Vitalidade', categoria: 2, unidade: 'percentual', passo: 0.1, raro: [0.5, 1], divino: [2.5, 3.5], motor: 'ja' },
  { id: 'vigor-pct', nome: 'Vigor', categoria: 2, unidade: 'percentual', passo: 0.1, raro: [0.5, 1], divino: [2.5, 3.5], motor: 'ja' },
  { id: 'agilidade-pct', nome: 'Agilidade', categoria: 2, unidade: 'percentual', passo: 0.1, raro: [0.5, 1], divino: [2.5, 3.5], motor: 'ja' },
  { id: 'hp-maximo-pct', nome: 'HP máximo', categoria: 2, unidade: 'percentual', passo: 0.1, raro: [0.5, 1], divino: [2.5, 4], motor: 'ja' },
  { id: 'dano-fisico', nome: 'Dano físico', categoria: 2, unidade: 'percentual', passo: 0.1, raro: [0.5, 1], divino: [2, 3], motor: 'ja' },
  { id: 'dano-magico', nome: 'Dano mágico', categoria: 2, unidade: 'percentual', passo: 0.1, raro: [0.5, 1], divino: [2, 3], motor: 'ja' },
  { id: 'chance-de-critico', nome: 'Chance de crítico', categoria: 2, unidade: 'pontosPercentuais', passo: 0.05, raro: [0.3, 0.6], divino: [1.5, 2.5], motor: 'ja' },
  { id: 'chance-de-aplicar-status', nome: 'Chance de aplicar status', categoria: 2, unidade: 'pontosPercentuais', passo: 0.1, raro: [0.5, 1], divino: [2.5, 4], motor: 'ja' },
  { id: 'dano-elemental', nome: 'Dano elemental', categoria: 2, unidade: 'percentual', passo: 0.1, raro: [0.5, 1], divino: [2.5, 4], motor: 'ja' },
  { id: 'cura-recebida', nome: 'Cura recebida', categoria: 2, unidade: 'percentual', passo: 0.1, raro: [1, 2], divino: [6, 9], motor: 'ja' },
  { id: 'sobreescudo-no-comeco-da-luta', nome: 'Sobreescudo no começo da luta', categoria: 2, unidade: 'percentualDoHp', passo: 0.1, raro: [0.5, 1], divino: [2.5, 4], motor: 'ja' },
  { id: 'ouro-ganho', nome: 'Ouro ganho', categoria: 2, unidade: 'percentual', passo: 0.1, raro: [1, 2], divino: [6, 9], motor: 'ja' },
  { id: 'xp-ganho', nome: 'XP ganho', categoria: 2, unidade: 'percentual', passo: 0.1, raro: [1, 2], divino: [6, 9], motor: 'ja' },
  { id: 'iniciativa', nome: 'Iniciativa', categoria: 2, unidade: 'pontos', passo: 1, raro: [1, 2], divino: [5, 8], motor: 'ja' },
  { id: 'dano-critico', nome: 'Dano crítico', categoria: 3, unidade: 'percentual', passo: 0.1, raro: [1, 2], divino: [6, 9], motor: 'ja' },
  { id: 'penetracao-de-defesa', nome: 'Penetração de defesa', categoria: 3, unidade: 'percentual', passo: 0.1, raro: [0.5, 1], divino: [3, 4.5], motor: 'ja' },
  { id: 'penetracao-de-resistencia-magica', nome: 'Penetração de resistência mágica', categoria: 3, unidade: 'percentual', passo: 0.1, raro: [0.5, 1], divino: [3, 4.5], motor: 'ja' },
  { id: 'dano-contra-chefes', nome: 'Dano contra chefes', categoria: 3, unidade: 'percentual', passo: 0.1, raro: [0.5, 1], divino: [2.5, 4], motor: 'ja' },
  { id: 'dano-em-alvo-com-pouca-vida-abaixo-de-30', nome: 'Dano em alvo com pouca vida (abaixo de 30%)', categoria: 3, unidade: 'percentual', passo: 0.1, raro: [1, 2], divino: [6, 9], motor: 'ja' },
  { id: 'dano-da-habilidade-especial', nome: 'Dano da Habilidade Especial', categoria: 3, unidade: 'percentual', passo: 0.1, raro: [1, 2], divino: [6, 9], motor: 'ja' },
  { id: 'dano-da-ultimate', nome: 'Dano da Ultimate', categoria: 3, unidade: 'percentual', passo: 0.1, raro: [1, 2], divino: [6, 9], motor: 'ja' },
  { id: 'dano-dos-status-que-voce-aplica', nome: 'Dano dos status que você aplica', categoria: 3, unidade: 'percentual', passo: 0.1, raro: [1, 2], divino: [6, 10], motor: 'ja' },
  { id: 'mitigacao', nome: 'Mitigação', categoria: 3, unidade: 'percentual', passo: 0.05, raro: [0.3, 0.6], divino: [1.5, 2.5], motor: 'ja' },
  { id: 'sobreescudo-maximo', nome: 'Sobreescudo máximo', categoria: 3, unidade: 'percentual', passo: 0.1, raro: [1, 2], divino: [6, 10], motor: 'ja' },
  { id: 'reducao-de-dano-fisico', nome: 'Redução de dano físico', categoria: 3, unidade: 'percentual', passo: 0.1, raro: [0.5, 1], divino: [2.5, 4], motor: 'ja' },
  { id: 'reducao-de-dano-magico', nome: 'Redução de dano mágico', categoria: 3, unidade: 'percentual', passo: 0.1, raro: [0.5, 1], divino: [2.5, 4], motor: 'ja' },
  { id: 'resistencia-elemental-todos', nome: 'Resistência elemental (todos)', categoria: 3, unidade: 'percentual', passo: 0.1, raro: [0.5, 1], divino: [2.5, 4], motor: 'ja' },
  { id: 'resistencia-a-status', nome: 'Resistência a status', categoria: 3, unidade: 'percentual', passo: 0.1, raro: [1, 2], divino: [6, 10], motor: 'ja' },
  { id: 'reducao-de-dano-de-critico', nome: 'Redução de dano de crítico', categoria: 3, unidade: 'percentual', passo: 0.1, raro: [1, 2], divino: [6, 10], motor: 'ja' },
  { id: 'cura-ao-vencer-a-luta', nome: 'Cura ao vencer a luta', categoria: 3, unidade: 'percentualDoHp', passo: 0.1, raro: [0.5, 1], divino: [3, 5], motor: 'ja' },
  { id: 'reducao-da-recarga-da-habilidade-racial', nome: 'Redução da recarga da habilidade racial', categoria: 3, unidade: 'rodadas', passo: 0.05, raro: [0.1, 0.2], divino: [0.6, 1], motor: 'ja' },
  { id: 'dano-final', nome: 'Dano final', categoria: 4, unidade: 'percentual', passo: 0.05, raro: [0.3, 0.5], divino: [1.2, 2], motor: 'ja' },
  { id: 'roubo-de-vida', nome: 'Roubo de vida', categoria: 4, unidade: 'percentual', passo: 0.05, raro: [0.2, 0.4], divino: [1, 1.8], motor: 'ja' },
  { id: 'regeneracao-por-rodada', nome: 'Regeneração por rodada', categoria: 4, unidade: 'percentualDoHp', passo: 0.05, raro: [0.1, 0.2], divino: [0.6, 1], motor: 'ja' },
  { id: 'reflexo-de-dano', nome: 'Reflexo de dano', categoria: 4, unidade: 'percentual', passo: 0.1, raro: [0.5, 1], divino: [3, 5], motor: 'ja' },
  { id: 'chance-de-repetir-o-golpe-com-50-do-dano', nome: 'Chance de repetir o golpe com 50% do dano', categoria: 4, unidade: 'percentual', passo: 0.05, raro: [0.3, 0.6], divino: [1.5, 2.5], motor: 'ja' },
  { id: 'chance-de-1-rodada-nos-status-que-voce-aplica', nome: 'Chance de +1 rodada nos status que você aplica', categoria: 4, unidade: 'percentual', passo: 0.1, raro: [1, 2], divino: [8, 12], motor: 'ja' },
  { id: 'contador-da-especial-comeca-com-1', nome: 'Contador da Especial começa com +1', categoria: 4, unidade: 'chance', passo: 0.1, raro: [2, 4], divino: [15, 25], motor: 'ja' },
  { id: 'chance-de-material-raro-sorte-do-cacador', nome: 'Chance de material raro (Sorte do caçador)', categoria: 4, unidade: 'pontosPercentuais', passo: 0.05, raro: [0.1, 0.2], divino: [0.6, 1], motor: 'ja' },
  { id: 'chance-de-ignorar-o-primeiro-golpe-recebido', nome: 'Chance de ignorar o primeiro golpe recebido', categoria: 4, unidade: 'percentual', passo: 0.1, raro: [1, 2], divino: [6, 10], motor: 'ja' },
];

export const BONUS_DE_GEMA_MAP: Readonly<Record<string, DefinicaoDeBonusDeGema>> = Object.fromEntries(BONUS_DE_GEMA.map((b) => [b.id, b]));

/** Bônus que já entram no sorteio (o motor os aplica). Os de gancho entram um a um, com o golden master verde. */
export const BONUS_DE_GEMA_ATIVOS: readonly DefinicaoDeBonusDeGema[] = BONUS_DE_GEMA.filter((b) => b.motor === 'ja');

/** Intervalo [mínimo, máximo] sorteado para o bônus numa gema da raridade (interpolação linear de Raro a Divino). */
export function intervaloDoBonus(bonus: DefinicaoDeBonusDeGema, raridade: Exclude<RaridadeDeGema, 'comum'>): readonly [number, number] {
  const i = RARIDADES_DE_GEMA.indexOf(raridade) - 1; // Raro = 0 … Divino = 5
  const f = i / 5;
  const arredonda = (v: number) => Math.round(v * 100) / 100;
  return [arredonda(bonus.raro[0] + (bonus.divino[0] - bonus.raro[0]) * f), arredonda(bonus.raro[1] + (bonus.divino[1] - bonus.raro[1]) * f)];
}

/**
 * Teto dos bônus de pontos, por raridade da gema (decidido pelo Yuri em 03/12/2026: "teto por raridade"; a regra de
 * 1,5 gema cheia é proposta do Claude, a confirmar). As gemas de uma raridade só somam, por bônus, até 1,5 vez o máximo
 * que UMA gema dessa raridade pode dar: empilhar gemas Raras baratas não passa de 1,5 Rara, e o teto cresce com a raridade
 * junto com o valor da gema. O teto total do bônus é a soma das raridades (Força: 21 + 32 + 41 + 52 + 62 + 72 = 280, quase
 * impossível de juntar: a Divina nem sorteia bônus de pontos e a Mítica quase não).
 */
export const FATOR_DO_TETO_DE_PONTOS_POR_RARIDADE = 1.5;

/** Os bônus de pontos (valem pontos, não percentual) que passam pelo teto por raridade. */
export const BONUS_DE_PONTOS_COM_TETO_POR_RARIDADE: readonly string[] = ['forca-pontos', 'agilidade-pontos', 'sorte', 'inteligencia-pontos', 'arcano', 'vitalidade-pontos', 'vigor-pontos', 'hp-maximo-pontos', 'iniciativa'];

/** Quanto as gemas de uma raridade podem somar de um bônus de pontos (null se o bônus não tem teto por raridade). */
export function tetoDePontosDaRaridade(bonusId: string, raridade: RaridadeDeGema): number | null {
  if (!BONUS_DE_PONTOS_COM_TETO_POR_RARIDADE.includes(bonusId)) return null;
  const bonus = BONUS_DE_GEMA_MAP[bonusId];
  if (!bonus || raridade === 'comum') return 0;
  const [, maximo] = intervaloDoBonus(bonus, raridade);
  return Math.round(maximo * FATOR_DO_TETO_DE_PONTOS_POR_RARIDADE * 100) / 100;
}

/** O teto da soma de todas as raridades de um bônus de pontos. */
export const TETO_DOS_BONUS_DE_PONTOS: Readonly<Record<string, number>> = Object.fromEntries(
  BONUS_DE_PONTOS_COM_TETO_POR_RARIDADE.map((id) => [id, Math.round(RARIDADES_DE_GEMA.reduce((soma, r) => soma + (tetoDePontosDaRaridade(id, r) ?? 0), 0) * 100) / 100]),
);

/**
 * Tetos do grupo "Gemas" (aprovados pelo Yuri em 02/12/2026 como ponto de partida; o ajuste fino é a fase G6). Valem para a
 * soma dos bônus secundários de todas as gemas equipadas; a unidade é a do bônus (% ou pontos percentuais).
 */
export const TETOS_DO_GRUPO_GEMAS: Readonly<Record<string, number>> = {
  ...TETO_DOS_BONUS_DE_PONTOS,
  'dano-final': 12,
  'dano-critico': 40,
  'chance-de-critico': 15,
  'roubo-de-vida': 8,
  mitigacao: 10,
  'regeneracao-por-rodada': 4,
  'reflexo-de-dano': 20,
  // Proposta do Claude (02/12/2026, a confirmar na G6): sem teto, 11 encaixes cheios de secundários somariam demais.
  'dano-fisico': 25,
  'dano-magico': 25,
  'dano-elemental': 20,
  'dano-contra-chefes': 20,
  'dano-em-alvo-com-pouca-vida-abaixo-de-30': 20,
  'dano-da-habilidade-especial': 25,
  'dano-da-ultimate': 25,
  'dano-dos-status-que-voce-aplica': 30,
  'chance-de-aplicar-status': 20,
  'penetracao-de-defesa': 25,
  'penetracao-de-resistencia-magica': 25,
  'reducao-de-dano-fisico': 25,
  'reducao-de-dano-magico': 25,
  'resistencia-elemental-todos': 20,
  'resistencia-a-status': 30,
  'reducao-de-dano-de-critico': 50,
  'cura-recebida': 40,
  'cura-ao-vencer-a-luta': 15,
  'sobreescudo-maximo': 30,
  'sobreescudo-no-comeco-da-luta': 30,
  'chance-de-repetir-o-golpe-com-50-do-dano': 20,
  'chance-de-1-rodada-nos-status-que-voce-aplica': 30,
  'contador-da-especial-comeca-com-1': 50,
  'chance-de-ignorar-o-primeiro-golpe-recebido': 30,
  'reducao-da-recarga-da-habilidade-racial': 2,
  'forca-pct': 15,
  'inteligencia-pct': 15,
  'vitalidade-pct': 15,
  'vigor-pct': 15,
  'agilidade-pct': 15,
  'hp-maximo-pct': 20,
  'xp-ganho': 20,
  'ouro-ganho': 20,
  // Baixado de 20 para 10 (aprovado pelo Yuri em 03/12/2026): o máximo por gema é 1, então 11 encaixes nunca chegavam a 20.
  'chance-de-material-raro-sorte-do-cacador': 10,
};

/** Prefixo das chaves dos bônus secundários no mapa de habilidades do combate (`bonus:<id>`, valor na unidade do bônus). */
export const PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR = 'bonus:';
