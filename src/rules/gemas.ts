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
  /** O valor máximo da gema Divina (o pico). A faixa de cada raridade sai dele (ver `intervaloDoBonus`). Sem teto de soma. */
  pico: number;
  /** 'ja': o motor já aplica; 'gancho': precisa de gancho novo no motor (só entra no sorteio depois dele). */
  motor: 'ja' | 'gancho';
}

export const BONUS_DE_GEMA: readonly DefinicaoDeBonusDeGema[] = [
  { id: 'forca-pontos', nome: 'Força', categoria: 1, unidade: 'pontos', passo: 1, pico: 20, motor: 'ja' },
  { id: 'agilidade-pontos', nome: 'Agilidade', categoria: 1, unidade: 'pontos', passo: 1, pico: 18, motor: 'ja' },
  { id: 'sorte', nome: 'Sorte', categoria: 1, unidade: 'pontos', passo: 1, pico: 14, motor: 'ja' },
  { id: 'inteligencia-pontos', nome: 'Inteligência', categoria: 1, unidade: 'pontos', passo: 1, pico: 20, motor: 'ja' },
  { id: 'arcano', nome: 'Arcano', categoria: 1, unidade: 'pontos', passo: 1, pico: 20, motor: 'ja' },
  { id: 'vitalidade-pontos', nome: 'Vitalidade', categoria: 1, unidade: 'pontos', passo: 1, pico: 20, motor: 'ja' },
  { id: 'vigor-pontos', nome: 'Vigor', categoria: 1, unidade: 'pontos', passo: 1, pico: 20, motor: 'ja' },
  { id: 'hp-maximo-pontos', nome: 'HP máximo', categoria: 1, unidade: 'pontos', passo: 1, pico: 100, motor: 'ja' },
  { id: 'forca-pct', nome: 'Força', categoria: 2, unidade: 'percentual', passo: 0.05, pico: 3, motor: 'ja' },
  { id: 'inteligencia-pct', nome: 'Inteligência', categoria: 2, unidade: 'percentual', passo: 0.05, pico: 3, motor: 'ja' },
  { id: 'vitalidade-pct', nome: 'Vitalidade', categoria: 2, unidade: 'percentual', passo: 0.05, pico: 3, motor: 'ja' },
  { id: 'vigor-pct', nome: 'Vigor', categoria: 2, unidade: 'percentual', passo: 0.05, pico: 3, motor: 'ja' },
  { id: 'agilidade-pct', nome: 'Agilidade', categoria: 2, unidade: 'percentual', passo: 0.05, pico: 3, motor: 'ja' },
  { id: 'hp-maximo-pct', nome: 'HP máximo', categoria: 2, unidade: 'percentual', passo: 0.05, pico: 4, motor: 'ja' },
  { id: 'dano-fisico', nome: 'Dano físico', categoria: 2, unidade: 'percentual', passo: 0.1, pico: 5, motor: 'ja' },
  { id: 'dano-magico', nome: 'Dano mágico', categoria: 2, unidade: 'percentual', passo: 0.1, pico: 5, motor: 'ja' },
  { id: 'chance-de-critico', nome: 'Chance de crítico', categoria: 2, unidade: 'pontosPercentuais', passo: 0.05, pico: 3, motor: 'ja' },
  { id: 'chance-de-aplicar-status', nome: 'Chance de aplicar status', categoria: 2, unidade: 'pontosPercentuais', passo: 0.05, pico: 4, motor: 'ja' },
  { id: 'dano-elemental', nome: 'Dano elemental', categoria: 2, unidade: 'percentual', passo: 0.05, pico: 4, motor: 'ja' },
  { id: 'cura-recebida', nome: 'Cura recebida', categoria: 2, unidade: 'percentual', passo: 0.1, pico: 8, motor: 'ja' },
  { id: 'sobreescudo-no-comeco-da-luta', nome: 'Sobreescudo no começo da luta', categoria: 2, unidade: 'percentualDoHp', passo: 0.1, pico: 6, motor: 'ja' },
  { id: 'ouro-ganho', nome: 'Ouro ganho', categoria: 2, unidade: 'percentual', passo: 0.05, pico: 4, motor: 'ja' },
  { id: 'xp-ganho', nome: 'XP ganho', categoria: 2, unidade: 'percentual', passo: 0.05, pico: 4, motor: 'ja' },
  { id: 'iniciativa', nome: 'Iniciativa', categoria: 2, unidade: 'pontos', passo: 1, pico: 3, motor: 'ja' },
  { id: 'dano-critico', nome: 'Dano crítico', categoria: 3, unidade: 'percentual', passo: 0.1, pico: 8, motor: 'ja' },
  { id: 'penetracao-de-defesa', nome: 'Penetração de defesa', categoria: 3, unidade: 'percentual', passo: 0.1, pico: 5, motor: 'ja' },
  { id: 'penetracao-de-resistencia-magica', nome: 'Penetração de resistência mágica', categoria: 3, unidade: 'percentual', passo: 0.1, pico: 5, motor: 'ja' },
  { id: 'dano-contra-chefes', nome: 'Dano contra chefes', categoria: 3, unidade: 'percentual', passo: 0.05, pico: 4, motor: 'ja' },
  { id: 'dano-em-alvo-com-pouca-vida-abaixo-de-30', nome: 'Dano em alvo com pouca vida (abaixo de 30%)', categoria: 3, unidade: 'percentual', passo: 0.05, pico: 4, motor: 'ja' },
  { id: 'dano-da-habilidade-especial', nome: 'Dano da Habilidade Especial', categoria: 3, unidade: 'percentual', passo: 0.1, pico: 5, motor: 'ja' },
  { id: 'dano-da-ultimate', nome: 'Dano da Ultimate', categoria: 3, unidade: 'percentual', passo: 0.1, pico: 5, motor: 'ja' },
  { id: 'dano-dos-status-que-voce-aplica', nome: 'Dano dos status que você aplica', categoria: 3, unidade: 'percentual', passo: 0.1, pico: 6, motor: 'ja' },
  { id: 'mitigacao', nome: 'Mitigação', categoria: 3, unidade: 'percentual', passo: 0.05, pico: 2, motor: 'ja' },
  { id: 'sobreescudo-maximo', nome: 'Sobreescudo máximo', categoria: 3, unidade: 'percentual', passo: 0.1, pico: 6, motor: 'ja' },
  { id: 'reducao-de-dano-fisico', nome: 'Redução de dano físico', categoria: 3, unidade: 'percentual', passo: 0.1, pico: 5, motor: 'ja' },
  { id: 'reducao-de-dano-magico', nome: 'Redução de dano mágico', categoria: 3, unidade: 'percentual', passo: 0.1, pico: 5, motor: 'ja' },
  { id: 'resistencia-elemental-todos', nome: 'Resistência elemental (todos)', categoria: 3, unidade: 'percentual', passo: 0.05, pico: 4, motor: 'ja' },
  { id: 'resistencia-a-status', nome: 'Resistência a status', categoria: 3, unidade: 'percentual', passo: 0.1, pico: 6, motor: 'ja' },
  { id: 'reducao-de-dano-de-critico', nome: 'Redução de dano de crítico', categoria: 3, unidade: 'percentual', passo: 0.1, pico: 8, motor: 'ja' },
  { id: 'cura-ao-vencer-a-luta', nome: 'Cura ao vencer a luta', categoria: 3, unidade: 'percentualDoHp', passo: 0.05, pico: 3, motor: 'ja' },
  { id: 'reducao-da-recarga-da-habilidade-racial', nome: 'Redução da recarga da habilidade racial', categoria: 3, unidade: 'rodadas', passo: 0.05, pico: 0.4, motor: 'ja' },
  { id: 'dano-final', nome: 'Dano final', categoria: 4, unidade: 'percentual', passo: 0.05, pico: 2.4, motor: 'ja' },
  { id: 'roubo-de-vida', nome: 'Roubo de vida', categoria: 4, unidade: 'percentual', passo: 0.05, pico: 1.6, motor: 'ja' },
  { id: 'regeneracao-por-rodada', nome: 'Regeneração por rodada', categoria: 4, unidade: 'percentualDoHp', passo: 0.05, pico: 0.8, motor: 'ja' },
  { id: 'reflexo-de-dano', nome: 'Reflexo de dano', categoria: 4, unidade: 'percentual', passo: 0.05, pico: 4, motor: 'ja' },
  { id: 'chance-de-repetir-o-golpe-com-50-do-dano', nome: 'Chance de repetir o golpe com 50% do dano', categoria: 4, unidade: 'percentual', passo: 0.05, pico: 4, motor: 'ja' },
  { id: 'chance-de-1-rodada-nos-status-que-voce-aplica', nome: 'Chance de +1 rodada nos status que você aplica', categoria: 4, unidade: 'percentual', passo: 0.1, pico: 6, motor: 'ja' },
  { id: 'contador-da-especial-comeca-com-1', nome: 'Contador da Especial começa com +1', categoria: 4, unidade: 'chance', passo: 0.1, pico: 8, motor: 'ja' },
  { id: 'chance-de-material-raro-sorte-do-cacador', nome: 'Chance de material raro (Sorte do caçador)', categoria: 4, unidade: 'pontosPercentuais', passo: 0.05, pico: 2, motor: 'ja' },
  { id: 'chance-de-ignorar-o-primeiro-golpe-recebido', nome: 'Chance de ignorar o primeiro golpe recebido', categoria: 4, unidade: 'percentual', passo: 0.1, pico: 6, motor: 'ja' },
];

export const BONUS_DE_GEMA_MAP: Readonly<Record<string, DefinicaoDeBonusDeGema>> = Object.fromEntries(BONUS_DE_GEMA.map((b) => [b.id, b]));

/** Bônus que já entram no sorteio (o motor os aplica). Os de gancho entram um a um, com o golden master verde. */
export const BONUS_DE_GEMA_ATIVOS: readonly DefinicaoDeBonusDeGema[] = BONUS_DE_GEMA.filter((b) => b.motor === 'ja');

/**
 * Faixa de cada raridade em proporção do pico da gema Divina (decidido pelo Yuri em 03/12/2026, a partir do exemplo da Força:
 * Comum 2–5, Raro 4–8, Muito raro 7–12, Épico 9–16, Lendário 13–23, Mítico 17–28, Divino 21–35). Sem teto de soma.
 */
export const FAIXA_DA_RARIDADE_EM_PROPORCAO_DO_PICO: Readonly<Record<RaridadeDeGema, readonly [number, number]>> = {
  comum: [2 / 35, 5 / 35],
  raro: [4 / 35, 8 / 35],
  muitoRaro: [7 / 35, 12 / 35],
  epico: [9 / 35, 16 / 35],
  lendario: [13 / 35, 23 / 35],
  mitico: [17 / 35, 28 / 35],
  divino: [21 / 35, 1],
};

/** Valor sorteado do bônus: o máximo da faixa da Divina sai com 1% de chance, em todas as raridades (Yuri, 03/12/2026). */
export const CHANCE_DO_VALOR_MAXIMO_DA_FAIXA = 0.01;

/** Intervalo [mínimo, máximo] sorteado para o bônus numa gema da raridade, arredondado ao passo do bônus. */
export function intervaloDoBonus(bonus: DefinicaoDeBonusDeGema, raridade: RaridadeDeGema): readonly [number, number] {
  const [pMin, pMax] = FAIXA_DA_RARIDADE_EM_PROPORCAO_DO_PICO[raridade];
  const q = (v: number) => Math.round(Math.round(v / bonus.passo) * bonus.passo * 10000) / 10000;
  let min = q(bonus.pico * pMin);
  let max = q(bonus.pico * pMax);
  if (bonus.unidade === 'pontos') {
    min = Math.max(1, min);
    if (max <= min) max = min + 1;
  }
  if (max <= min) max = Math.round((min + bonus.passo) * 10000) / 10000;
  return [min, max];
}

/** Prefixo das chaves dos bônus secundários no mapa de habilidades do combate (`bonus:<id>`, valor na unidade do bônus). */
export const PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR = 'bonus:';
