import {
  BONUS_DE_GEMA_ATIVOS,
  CHANCE_DA_RARIDADE_NA_PURIFICACAO,
  CUSTO_DE_LAPIDACAO,
  CUSTO_DE_PURIFICACAO_EM_OURO,
  ENCAIXES_POR_PECA,
  ESTADOS_DA_GEMA_BRUTA,
  PECAS_COM_ENCAIXE,
  PITY_DA_GEMA,
  PITY_ZERADO,
  PO_AO_DERRETER,
  PRECO_DA_GEMA_BRUTA_EM_DIAMANTES,
  RARIDADES_DE_GEMA,
  TETOS_DO_GRUPO_GEMAS,
  intervaloDoBonus,
  type ContadoresDePity,
  type EstadoDaGemaBruta,
  type RaridadeDeGema,
} from '@/rules/gemas';
import { criarSorteioDaSemente, purificarGema } from '@/game/gemas';

/**
 * Simulação de balanceamento das Gemas (G6, 03/12/2026). Funções puras e determinísticas (semente fixa): servem ao relatório
 * `docs/GEMAS_BALANCEAMENTO.md` e aos testes que travam as contas. Não entram no jogo.
 */

const IMITICO = RARIDADES_DE_GEMA.indexOf('mitico');
const IDIVINO = RARIDADES_DE_GEMA.indexOf('divino');

export interface ResumoDePurificacao {
  estado: EstadoDaGemaBruta;
  rolagens: number;
  /** Quantas gemas saíram de cada raridade, na ordem de `RARIDADES_DE_GEMA`. */
  contagem: number[];
  /** O mesmo em %, para comparar com a tabela. */
  observadoPct: number[];
  /** A tabela sem pity (%), a chance "de cartaz". */
  tabelaPct: number[];
  garantidasMitico: number;
  garantidasDivino: number;
  /** Rolagens entre um Mítico+ e o seguinte (média e maior espera). */
  mediaAteMiticoOuMais: number;
  maiorEsperaPorMitico: number;
  mediaAteDivino: number;
  maiorEsperaPorDivino: number;
}

/** Roda `rolagens` purificações seguidas de um mesmo estado, com o pity correndo de uma para a outra. */
export function simularPurificacoes(estado: EstadoDaGemaBruta, rolagens: number, semente: number): ResumoDePurificacao {
  const sorteio = criarSorteioDaSemente(semente);
  const contagem = RARIDADES_DE_GEMA.map(() => 0);
  let pity: ContadoresDePity = { ...PITY_ZERADO };
  let garantidasMitico = 0;
  let garantidasDivino = 0;
  let desdeMitico = 0;
  let desdeDivino = 0;
  const esperasMitico: number[] = [];
  const esperasDivino: number[] = [];
  for (let i = 0; i < rolagens; i++) {
    const r = purificarGema(estado, pity, sorteio);
    pity = r.pity;
    const k = RARIDADES_DE_GEMA.indexOf(r.gema.raridade);
    contagem[k]++;
    desdeMitico++;
    desdeDivino++;
    if (k >= IMITICO) {
      esperasMitico.push(desdeMitico);
      desdeMitico = 0;
      if (r.garantida && k === IMITICO) garantidasMitico++;
    }
    if (k >= IDIVINO) {
      esperasDivino.push(desdeDivino);
      desdeDivino = 0;
      if (r.garantida) garantidasDivino++;
    }
  }
  const media = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : Number.NaN);
  return {
    estado,
    rolagens,
    contagem,
    observadoPct: contagem.map((c) => (c / rolagens) * 100),
    tabelaPct: [...CHANCE_DA_RARIDADE_NA_PURIFICACAO[estado]],
    garantidasMitico,
    garantidasDivino,
    mediaAteMiticoOuMais: media(esperasMitico),
    maiorEsperaPorMitico: Math.max(0, ...esperasMitico),
    mediaAteDivino: media(esperasDivino),
    maiorEsperaPorDivino: Math.max(0, ...esperasDivino),
  };
}

export interface EsperaExata {
  /** Chance por rolagem (em fração) de sair Mítico ou melhor, e de sair Divino, sem pity. */
  chanceMiticoOuMais: number;
  chanceDivino: number;
  /** Rolagens esperadas até o primeiro Mítico+ / Divino COM o pity (conta exata, sem sorteio). */
  rolagensAteMiticoOuMais: number;
  rolagensAteDivino: number;
  /** O mesmo SEM pity (1/p), para ver quanto o pity ajuda. */
  rolagensSemPityMitico: number;
  rolagensSemPityDivino: number;
}

/**
 * Espera exata (cadeia de Markov simples): com teto N, o número de rolagens até o primeiro sucesso é min(Geométrica(p), N), e
 * E = Σ_{k=0}^{N-1} (1-p)^k = (1 - (1-p)^N) / p. Os dois contadores do pity são independentes do ponto de vista do "primeiro
 * Divino": o pity do Mítico nunca entrega Divino, então a conta do Divino usa só o teto de 400 (e o Mítico do 100).
 */
export function esperaExata(estado: EstadoDaGemaBruta): EsperaExata {
  const t = CHANCE_DA_RARIDADE_NA_PURIFICACAO[estado].map((x) => x / 100);
  const pM = t.slice(IMITICO).reduce((a, b) => a + b, 0);
  const pD = t[IDIVINO];
  const comTeto = (p: number, n: number) => (p <= 0 ? n : (1 - (1 - p) ** n) / p);
  return {
    chanceMiticoOuMais: pM,
    chanceDivino: pD,
    rolagensAteMiticoOuMais: comTeto(pM, PITY_DA_GEMA.mitico),
    // Danificada: sem Divino na tabela e sem contador do Divino (decidido pelo Yuri em 03/12/2026), nunca vem Divino.
    rolagensAteDivino: estado === 'danificada' ? Number.POSITIVE_INFINITY : comTeto(pD, PITY_DA_GEMA.divino),
    rolagensSemPityMitico: pM > 0 ? 1 / pM : Number.POSITIVE_INFINITY,
    rolagensSemPityDivino: pD > 0 ? 1 / pD : Number.POSITIVE_INFINITY,
  };
}

export interface CustoPorMeta {
  estado: EstadoDaGemaBruta;
  ouroPorMiticoOuMais: number;
  ouroPorDivino: number;
  diamantesPorMiticoOuMais: number;
  diamantesPorDivino: number;
  /** Dias da loja (20 gemas do estado por dia) para juntar as rolagens esperadas de um Divino. */
  diasDeLojaPorDivino: number;
}

/** Quanto custa, em média, chegar a um Mítico+ e a um Divino rolando só gemas desse estado (comprando na loja). */
export function custoPorMeta(estado: EstadoDaGemaBruta, limiteDiario: number): CustoPorMeta {
  const e = esperaExata(estado);
  const ouro = CUSTO_DE_PURIFICACAO_EM_OURO[estado];
  const dia = PRECO_DA_GEMA_BRUTA_EM_DIAMANTES[estado];
  return {
    estado,
    ouroPorMiticoOuMais: e.rolagensAteMiticoOuMais * ouro,
    ouroPorDivino: e.rolagensAteDivino * ouro,
    diamantesPorMiticoOuMais: e.rolagensAteMiticoOuMais * dia,
    diamantesPorDivino: e.rolagensAteDivino * dia,
    diasDeLojaPorDivino: e.rolagensAteDivino / limiteDiario,
  };
}

/** O Pó médio que cada rolagem do estado rende se a gema for derretida na hora (esperança sobre a tabela, sem pity). */
export function poEsperadoPorRolagem(estado: EstadoDaGemaBruta): number {
  return CHANCE_DA_RARIDADE_NA_PURIFICACAO[estado].reduce((soma, pct, i) => soma + (pct / 100) * PO_AO_DERRETER[RARIDADES_DE_GEMA[i]], 0);
}

export interface LinhaDaLapidacao {
  raridade: Exclude<RaridadeDeGema, 'comum'>;
  secundarios: number;
  /** Custo (Pó e ouro) por relançamento, sem trava e com 1 trava. */
  po0: number;
  ouro0: number;
  po1: number;
  ouro1: number;
  /** Quantas gemas Comuns derretidas pagam 1 relançamento (Pó), e quantas rolagens da bruta "bruta" isso dá. */
  comunsPorRelancamento: number;
  rolagensDeBrutaPorRelancamento: number;
}

export function tabelaDeLapidacao(secundariosPorRaridade: Readonly<Record<RaridadeDeGema, number>>): LinhaDaLapidacao[] {
  const poPorBruta = poEsperadoPorRolagem('bruta');
  return (RARIDADES_DE_GEMA.filter((r) => r !== 'comum') as Exclude<RaridadeDeGema, 'comum'>[]).map((raridade) => {
    const c = CUSTO_DE_LAPIDACAO[raridade];
    return {
      raridade,
      secundarios: secundariosPorRaridade[raridade],
      po0: c.po,
      ouro0: c.ouro,
      po1: c.po * 2,
      ouro1: c.ouro * 2,
      comunsPorRelancamento: c.po / PO_AO_DERRETER.comum,
      rolagensDeBrutaPorRelancamento: c.po / poPorBruta,
    };
  });
}

/**
 * Relançamentos esperados para acertar UM bônus específico num slot (o "caçador de bônus"): em cada relançamento de um
 * secundário sorteia-se uma categoria (pesos da raridade) e depois um bônus dessa categoria. Devolve a chance de cada bônus
 * ativo ser o sorteado num slot, e portanto 1/p relançamentos de um slot para vê-lo.
 */
export function chanceDeCadaBonus(pesosPorCategoria: readonly number[]): { id: string; categoria: number; chance: number; relancamentos: number }[] {
  const categorias = [1, 2, 3, 4] as const;
  const existe = categorias.map((c) => BONUS_DE_GEMA_ATIVOS.some((b) => b.categoria === c));
  const soma = pesosPorCategoria.reduce((a, p, i) => a + (existe[i] ? p : 0), 0);
  return BONUS_DE_GEMA_ATIVOS.map((b) => {
    const noGrupo = BONUS_DE_GEMA_ATIVOS.filter((x) => x.categoria === b.categoria).length;
    const chance = (pesosPorCategoria[b.categoria - 1] / soma) / noGrupo;
    return { id: b.id, categoria: b.categoria, chance, relancamentos: 1 / chance };
  });
}

export interface LinhaDeTeto {
  bonusId: string;
  nome: string;
  teto: number | null;
  /** Maior valor numa só gema Divina. */
  maxPorGemaDivina: number;
  /** Quantas gemas Divinas cheias (valor máximo) precisam do bônus para bater o teto. */
  gemasParaOTeto: number | null;
  /** Valor se TODOS os encaixes Divinos (11) tivessem esse bônus no máximo, e quanto isso passa do teto (%). */
  somaComOnzeEncaixes: number;
  excessoPct: number | null;
}

/** Para cada bônus ativo: o teto atual, o valor máximo por gema e quantas gemas seriam precisas para bater o teto. */
export function tabelaDeTetos(): LinhaDeTeto[] {
  const encaixes = PECAS_COM_ENCAIXE.reduce((s, p) => s + ENCAIXES_POR_PECA.divino[p], 0);
  return BONUS_DE_GEMA_ATIVOS.map((b) => {
    const max = intervaloDoBonus(b, 'divino')[1];
    const teto = TETOS_DO_GRUPO_GEMAS[b.id] ?? null;
    const soma = max * encaixes;
    return {
      bonusId: b.id,
      nome: b.nome,
      teto,
      maxPorGemaDivina: max,
      gemasParaOTeto: teto === null ? null : Math.ceil(teto / max),
      somaComOnzeEncaixes: soma,
      excessoPct: teto === null ? null : (soma / teto - 1) * 100,
    };
  });
}

/** Número de encaixes por conjunto (8 com tudo Mítico, 11 com tudo Divino). */
export const totalDeEncaixes = (raridade: 'mitico' | 'divino'): number => PECAS_COM_ENCAIXE.reduce((s, p) => s + ENCAIXES_POR_PECA[raridade][p], 0);

export { ESTADOS_DA_GEMA_BRUTA };
