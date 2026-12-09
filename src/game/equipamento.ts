import type { BonusDeAlma } from '@/game/almas';
import { ATTRIBUTES, AttributeName, Attributes } from '@/rules/attributes';
import {
  ESPACOS_ARMADURA,
  EspacoArmadura,
  fixoDaPeca,
  nivelDoXpArmadura,
  somarHabilidades,
} from '@/rules/armaduras';
import { PECAS_ARMADURA_MAP } from '@/rules/armadurasCatalogo';
import { ARMAS_BASE_MAP } from '@/rules/armasCatalogo';
import { CATEGORIAS_ARMA_MAP, CUSTOMIZACAO, ModificadorArma, atributoDoDanoFixo, danoFixoDaArma } from '@/rules/armas';
import { ELEMENTOS, type Elemento } from '@/rules/elements';
import { HABILIDADES_ARMADURA_MAP } from '@/rules/habilidadesArmadura';
import type { EfeitoStatus } from '@/rules/statusEffects';
import { somarEfeitosEstaticos } from './habilidadesArmaduraEfeitos';
import { contarPecasDeConjunto, passivasAtivasDoMotor, PASSIVAS_COM_EFEITO_FIXO, PASSIVAS_PERIODICAS } from '@/rules/bonusDeConjunto';
import type { ArmaPersonagem } from './forja';
import type { ArmaduraPersonagem } from './armaduraForja';
import { atributosDosEmblemas, EmblemaItem } from './emblemas';
import { bonusDeGema } from './combate/gemasCombate';
import { gemasEquipadas, somarGemasNasHabilidades, type GemaDoPersonagem } from './gemasPersonagem';
import { efeitosEstaticosDosEmblemas, efeitosVazios, EfeitosEstaticosDosEmblemas } from './emblemasEfeitos';

/**
 * Equipamento do personagem (decidido pelo Yuri em 13/10/2026): uma arma e uma peça em cada um dos 5 espaços de
 * armadura, equipados na ficha do personagem. Funções puras: a ficha de combate (`calcularFichaEquipamento`) é
 * a única porta pela qual o equipamento entra nos atributos e no combate; o motor não conhece armas nem peças.
 */

export interface EquipamentoPersonagem {
  /** Id da arma equipada (de `armas`), ou null. */
  armaId: string | null;
  /** Id da peça equipada em cada espaço (de `armaduras`). */
  armadura: Partial<Record<EspacoArmadura, string>>;
}

export const EQUIPAMENTO_VAZIO: EquipamentoPersonagem = { armaId: null, armadura: {} };

export type MotivoBloqueioEquipar = 'itemNaoEncontrado' | 'espacoInvalido';

export const MENSAGEM_BLOQUEIO_EQUIPAR: Readonly<Record<MotivoBloqueioEquipar, string>> = {
  itemNaoEncontrado: 'Item não encontrado no seu inventário de equipamentos.',
  espacoInvalido: 'Espaço de armadura inválido.',
};

export type ResultadoEquipar = { ok: true; equipamento: EquipamentoPersonagem } | { ok: false; motivo: MotivoBloqueioEquipar };

const ESPACOS = ESPACOS_ARMADURA.map((e) => e.id);

/** Lê o equipamento gravado, descartando o que não existe mais ou está no espaço errado (dados antigos ou corrompidos). */
export function lerEquipamentoPersonagem(
  valor: unknown,
  armas: readonly Pick<ArmaPersonagem, 'id'>[],
  armaduras: readonly Pick<ArmaduraPersonagem, 'id' | 'pecaId'>[]
): EquipamentoPersonagem {
  if (!valor || typeof valor !== 'object') return { armaId: null, armadura: {} };
  const v = valor as Record<string, unknown>;
  const armaId = typeof v.armaId === 'string' && armas.some((a) => a.id === v.armaId) ? v.armaId : null;
  const armadura: Partial<Record<EspacoArmadura, string>> = {};
  const gravada = v.armadura && typeof v.armadura === 'object' ? (v.armadura as Record<string, unknown>) : {};
  for (const espaco of ESPACOS) {
    const id = gravada[espaco];
    const peca = typeof id === 'string' ? armaduras.find((a) => a.id === id) : undefined;
    if (peca && PECAS_ARMADURA_MAP[peca.pecaId]?.espaco === espaco) armadura[espaco] = peca.id;
  }
  return { armaId, armadura };
}

export function equiparArma(
  atual: EquipamentoPersonagem,
  armas: readonly Pick<ArmaPersonagem, 'id'>[],
  armaId: unknown
): ResultadoEquipar {
  if (typeof armaId !== 'string' || !armas.some((a) => a.id === armaId)) return { ok: false, motivo: 'itemNaoEncontrado' };
  return { ok: true, equipamento: { ...atual, armaId } };
}

export function desequiparArma(atual: EquipamentoPersonagem): EquipamentoPersonagem {
  return { ...atual, armaId: null };
}

/** Equipa a peça no espaço dela (o espaço sai do catálogo); a peça que estava lá volta para a lista. */
export function equiparPeca(
  atual: EquipamentoPersonagem,
  armaduras: readonly Pick<ArmaduraPersonagem, 'id' | 'pecaId'>[],
  armaduraId: unknown
): ResultadoEquipar {
  const peca = typeof armaduraId === 'string' ? armaduras.find((a) => a.id === armaduraId) : undefined;
  const def = peca ? PECAS_ARMADURA_MAP[peca.pecaId] : undefined;
  if (!peca || !def) return { ok: false, motivo: 'itemNaoEncontrado' };
  return { ok: true, equipamento: { ...atual, armadura: { ...atual.armadura, [def.espaco]: peca.id } } };
}

export function desequiparEspaco(atual: EquipamentoPersonagem, espaco: unknown): ResultadoEquipar {
  if (typeof espaco !== 'string' || !ESPACOS.includes(espaco as EspacoArmadura)) return { ok: false, motivo: 'espacoInvalido' };
  const armadura = { ...atual.armadura };
  delete armadura[espaco as EspacoArmadura];
  return { ok: true, equipamento: { ...atual, armadura } };
}

// ---------------------------------------------------------------------------
// Ficha de combate do equipamento
// ---------------------------------------------------------------------------

export interface PercentuaisEquipamento {
  danoFisico: number;
  danoMagico: number;
  agilidade: number;
  /** Pontos percentuais somados à chance de crítico. */
  chanceCritico: number;
  defesa: number;
  /** Pontos percentuais somados à chance de aplicar status (arma e habilidades). */
  chanceEfeitos: number;
}

export interface ArmaEquipada {
  armaId: string;
  baseId: string;
  nome: string;
  categoria: ArmaPersonagem['categoria'];
  tipoDano: 'fisico' | 'magico';
  subtipoFisico?: 'corte' | 'perfuracao';
  /** Dano fixo já com a Customização (vira Força nas armas físicas e Inteligência nas mágicas). */
  danoFixo: number;
  atributo: AttributeName;
  /** Pontos do atributo sorteado, com a Customização. */
  pontos: number;
  elementos: readonly Elemento[];
  status: readonly EfeitoStatus[];
}

export interface FichaEquipamento {
  /** Pontos somados em cada atributo (dano fixo da arma, atributo sorteado, Agilidade das botas). */
  atributos: Attributes;
  /** HP somado pelas peças de Vida (elmo e luvas). */
  hpExtra: number;
  /** Mitigação física e mágica somada pelas peças de Defesa (peitoral e perneiras). */
  mitigacaoExtra: number;
  percentuais: PercentuaisEquipamento;
  arma: ArmaEquipada | null;
  /** Habilidades de armadura somadas entre as peças, limitadas ao nível máximo de cada uma. */
  habilidades: Record<string, number>;
  /** HP máximo em % do total (Reforço de Vida). */
  hpPercentual: number;
  /** Menos dano recebido por elemento, em % (valor positivo = resistência). */
  resistenciaElemental: Partial<Record<Elemento, number>>;
  /** Sobreescudo extra no começo da luta, em % do HP máximo (Casca de Gravoskar). */
  sobreescudoInicialPercentual?: number;
  /** Sobreescudo máximo a mais, em % do máximo do personagem (gema Couraça Abissal). */
  sobreescudoMaximoPercentual?: number;
  /** Bônus de gema em % do total de um atributo (Força, Inteligência, Vitalidade, Vigor), aplicados depois dos pontos. */
  percentuaisDeAtributo?: Partial<Record<AttributeName, number>>;
  /** Bônus de gema na economia das lutas (sem teto de gema): % de XP, % de ouro e % de chance de material raro. */
  economiaDeGemas?: { xp: number; ouro: number; materialRaro: number };
  /** Ids de motor das passivas de conjunto Divino ativas que dependem do estado da luta (dano por elemento, status, cura e dano com pouca vida). */
  passivasDeConjunto?: string[];
  /** Todas as passivas de conjunto Divino ativas (também as que o motor lê por outro caminho): entram no Poder Total. */
  passivasDeConjuntoAtivas?: string[];
  /** Efeitos fixos das habilidades dos emblemas equipados (o motor lê DEF, dano por elemento e redução de dano). */
  emblemas: EfeitosEstaticosDosEmblemas;
}

function zerarAtributos(): Attributes {
  return Object.fromEntries(ATTRIBUTES.map((a) => [a, 0])) as Attributes;
}

function somarModificador(p: PercentuaisEquipamento, m: ModificadorArma): void {
  const campo = {
    danoFisico: 'danoFisico',
    danoMagico: 'danoMagico',
    agilidade: 'agilidade',
    chanceCritico: 'chanceCritico',
    defesa: 'defesa',
    chanceEfeitos: 'chanceEfeitos',
  } as const;
  p[campo[m.alvo]] += m.percentual;
}

export function calcularFichaEquipamento(
  equipamento: EquipamentoPersonagem | undefined,
  armas: readonly ArmaPersonagem[] = [],
  armaduras: readonly ArmaduraPersonagem[] = [],
  /** Emblemas equipados: somam os atributos deles (as habilidades entram à parte). */
  emblemasEquipados: readonly EmblemaItem[] = [],
  /** Cartas da Alma equipadas e a coleção (7.8): atributos, percentuais e HP. */
  alma?: BonusDeAlma,
  /** As gemas purificadas do personagem: só as engastadas no que está equipado entram na ficha. */
  gemas: readonly GemaDoPersonagem[] = [],
  /** Bônus `bonus:<id>` de outras fontes que entram como os das gemas (a Árvore dos Caminhos): somados às habilidades da ficha. */
  bonusExtras: Readonly<Record<string, number>> = {}
): FichaEquipamento {
  const ficha: FichaEquipamento = {
    atributos: zerarAtributos(),
    hpExtra: 0,
    mitigacaoExtra: 0,
    percentuais: { danoFisico: 0, danoMagico: 0, agilidade: 0, chanceCritico: 0, defesa: 0, chanceEfeitos: 0 },
    arma: null,
    habilidades: {},
    hpPercentual: 0,
    resistenciaElemental: {},
    emblemas: efeitosVazios(),
  };
  // Emblemas equipados: os atributos e os efeitos fixos das habilidades (ATQ, iniciativa, crítico, HP e resistência elemental)
  const doEmblema = atributosDosEmblemas(emblemasEquipados);
  for (const a of ATTRIBUTES) ficha.atributos[a] += doEmblema[a];
  const fxEmblema = efeitosEstaticosDosEmblemas(emblemasEquipados);
  ficha.percentuais.danoFisico += fxEmblema.atqPercentual;
  ficha.percentuais.danoMagico += fxEmblema.atqPercentual;
  ficha.percentuais.agilidade += fxEmblema.iniciativaPercentual;
  ficha.percentuais.chanceCritico += fxEmblema.criticoPontos;
  ficha.hpPercentual += fxEmblema.hpPercentual;
  ficha.resistenciaElemental = { ...fxEmblema.resistenciaElemental };
  ficha.emblemas = fxEmblema;
  if (alma) {
    for (const a of ATTRIBUTES) ficha.atributos[a] += alma.atributos[a];
    ficha.percentuais.danoFisico += alma.atqFisico;
    ficha.percentuais.danoMagico += alma.atqMagico;
    ficha.percentuais.defesa += alma.defesa;
    ficha.percentuais.agilidade += alma.agilidade;
    ficha.percentuais.chanceCritico += alma.chanceCritico;
    ficha.percentuais.chanceEfeitos += alma.chanceEfeitos;
    ficha.hpPercentual += alma.hp;
  }
  if (!equipamento) return ficha;

  // Peças primeiro: as habilidades delas (somadas) mexem no dano fixo da arma e nos percentuais
  const pecasEquipadas: { habilidades: { id: string; nivel: number }[] }[] = [];
  const conjuntosDasPecas: string[] = [];
  for (const espaco of ESPACOS) {
    const id = equipamento.armadura[espaco];
    const peca = id ? armaduras.find((a) => a.id === id) : undefined;
    const def = peca ? PECAS_ARMADURA_MAP[peca.pecaId] : undefined;
    if (!peca || !def || def.espaco !== espaco) continue;
    const fixo = fixoDaPeca(def.estrela, espaco, nivelDoXpArmadura(peca.xp));
    const tipo = ESPACOS_ARMADURA.find((e) => e.id === espaco)!.fixo;
    if (tipo === 'vida') ficha.hpExtra += fixo;
    else if (tipo === 'defesa') ficha.mitigacaoExtra += fixo;
    else ficha.atributos.agilidade += fixo;
    ficha.atributos[peca.atributo] += peca.pontos;
    pecasEquipadas.push({ habilidades: def.habilidades.map((h) => ({ id: h.id, nivel: h.nivel })) });
    conjuntosDasPecas.push(def.conjuntoId);
  }
  ficha.habilidades = somarHabilidades(pecasEquipadas, (id) => HABILIDADES_ARMADURA_MAP[id]?.nivelMaximo ?? 0);
  // Gemas engastadas na arma e nas peças equipadas: a habilidade principal soma 1 nível e os secundários viram `bonus:<id>`
  if (gemas.length > 0) {
    const itens: { gemas?: string[] }[] = [];
    for (const espaco of ESPACOS) {
      const id = equipamento.armadura[espaco];
      const peca = id ? armaduras.find((a) => a.id === id) : undefined;
      if (peca) itens.push(peca);
    }
    const armaComGemas = equipamento.armaId ? armas.find((a) => a.id === equipamento.armaId) : undefined;
    if (armaComGemas) itens.push(armaComGemas);
    ficha.habilidades = somarGemasNasHabilidades(ficha.habilidades, gemasEquipadas(gemas, itens));
  }
  for (const [chave, valor] of Object.entries(bonusExtras)) ficha.habilidades[chave] = Math.round(((ficha.habilidades[chave] ?? 0) + valor) * 10000) / 10000;
  const efeitos = somarEfeitosEstaticos(ficha.habilidades);
  ficha.mitigacaoExtra += efeitos.mitigacaoFixa;
  ficha.percentuais.defesa += efeitos.mitigacaoPercentual;
  ficha.percentuais.agilidade += efeitos.agilidadePercentual;
  if (efeitos.sobreescudoInicialPercentual > 0) ficha.sobreescudoInicialPercentual = efeitos.sobreescudoInicialPercentual;
  if (efeitos.sobreescudoMaximoPercentual > 0) ficha.sobreescudoMaximoPercentual = efeitos.sobreescudoMaximoPercentual;
  ficha.hpPercentual += efeitos.hpPercentual;
  aplicarBonusDeGemasNaFicha(ficha);
  for (const [el, v] of Object.entries(efeitos.resistenciaElemental) as [Elemento, number][]) {
    ficha.resistenciaElemental[el] = (ficha.resistenciaElemental[el] ?? 0) + v;
  }

  const arma = equipamento.armaId ? armas.find((a) => a.id === equipamento.armaId) : undefined;
  const base = arma ? ARMAS_BASE_MAP[arma.baseId] : undefined;
  if (arma && base) {
    const def = CATEGORIAS_ARMA_MAP[arma.categoria];
    const custom = arma.customizacao ?? {};
    const danoBase = danoFixoDaArma(base.estrela, base.posicao, base.semElementoNemStatus === true);
    const semElementoNemStatus = base.elementos.length === 0 && base.status.length === 0;
    const bonusDanoFixo =
      (custom.dano ?? 0) * CUSTOMIZACAO.danoPercentualPorPonto +
      efeitos.danoFixoArmaPercentual +
      (semElementoNemStatus ? efeitos.danoFixoArmaSemElementoPercentual : 0);
    const danoFixo = Math.round((danoBase * (100 + bonusDanoFixo)) / 100);
    const pontos = arma.pontos + (custom.atributo ?? 0) * CUSTOMIZACAO.atributoPorPonto;
    ficha.atributos[atributoDoDanoFixo(arma.categoria)] += danoFixo;
    ficha.atributos[arma.atributo] += pontos;
    somarModificador(ficha.percentuais, def.bonus);
    somarModificador(ficha.percentuais, def.penalidade);
    // Customização "Mais status": +0,5 ponto percentual na chance do status, só em arma que tem status
    if (base.status.length > 0) ficha.percentuais.chanceEfeitos += (custom.status ?? 0) * CUSTOMIZACAO.statusPontosPercentuaisPorPonto;
    ficha.arma = {
      armaId: arma.id,
      baseId: arma.baseId,
      nome: base.nomes[arma.categoria],
      categoria: arma.categoria,
      tipoDano: def.tipoDano,
      ...(def.subtipoFisico ? { subtipoFisico: def.subtipoFisico } : {}),
      danoFixo,
      atributo: arma.atributo,
      pontos,
      elementos: base.elementos,
      status: base.status,
    };
  }

  // Bônus de conjunto Divino (só o Divino tem): as 5 peças de armadura e a arma Divina do mesmo monstro contam como as 6 peças do conjunto
  const contagem = contarPecasDeConjunto(conjuntosDasPecas, base?.raridade === 'divino' ? base.monstroId : undefined);
  const noMotor: string[] = [];
  const ativas: string[] = [];
  for (const id of passivasAtivasDoMotor(contagem)) {
    ativas.push(id);
    if (PASSIVAS_PERIODICAS[id]) noMotor.push(id);
    const fx = PASSIVAS_COM_EFEITO_FIXO[id];
    if (!fx) continue;
    for (const r of [fx.resistencia, fx.resistenciaExtra]) {
      if (r) for (const el of r.elementos) ficha.resistenciaElemental[el] = (ficha.resistenciaElemental[el] ?? 0) + r.percentual;
    }
    ficha.percentuais.defesa += fx.mitigacaoPercentual ?? 0;
    ficha.percentuais.agilidade += fx.agilidadePercentual ?? 0;
    if (fx.danoElemental || fx.statusPontos || fx.danoComPoucaVida || fx.rouboDeVida) noMotor.push(id);
  }
  if (noMotor.length > 0) ficha.passivasDeConjunto = noMotor;
  if (ativas.length > 0) ficha.passivasDeConjuntoAtivas = ativas;

  return ficha;
}

const ATRIBUTO_DO_BONUS_EM_PONTOS: Readonly<Record<string, AttributeName>> = {
  'forca-pontos': 'forca',
  'agilidade-pontos': 'agilidade',
  sorte: 'sorte',
  'inteligencia-pontos': 'inteligencia',
  arcano: 'arcano',
  'vitalidade-pontos': 'vitalidade',
  'vigor-pontos': 'vigor',
};
const ATRIBUTO_DO_BONUS_EM_PERCENTUAL: Readonly<Record<string, AttributeName>> = {
  'forca-pct': 'forca',
  'inteligencia-pct': 'inteligencia',
  'vitalidade-pct': 'vitalidade',
  'vigor-pct': 'vigor',
};

/**
 * Os bônus secundários das gemas que a ficha soma (os de combate, como dano final e roubo de vida, o motor lê direto do
 * mapa de habilidades). Sem teto de gema (Yuri, 03/12/2026).
 */
export function aplicarBonusDeGemasNaFicha(ficha: FichaEquipamento): void {
  const g = (id: string) => bonusDeGema(ficha.habilidades, id);
  for (const [id, attr] of Object.entries(ATRIBUTO_DO_BONUS_EM_PONTOS)) ficha.atributos[attr] += Math.floor(g(id));
  ficha.hpExtra += Math.floor(g('hp-maximo-pontos'));
  ficha.hpPercentual += g('hp-maximo-pct');
  ficha.percentuais.danoFisico += g('dano-fisico');
  ficha.percentuais.danoMagico += g('dano-magico');
  ficha.percentuais.chanceEfeitos += g('chance-de-aplicar-status');
  ficha.percentuais.agilidade += g('agilidade-pct');
  const porAtributo: Partial<Record<AttributeName, number>> = {};
  for (const [id, attr] of Object.entries(ATRIBUTO_DO_BONUS_EM_PERCENTUAL)) if (g(id) > 0) porAtributo[attr] = g(id);
  if (Object.keys(porAtributo).length > 0) ficha.percentuaisDeAtributo = porAtributo;
  const resistencia = g('resistencia-elemental-todos');
  if (resistencia > 0) for (const el of ELEMENTOS) ficha.resistenciaElemental[el] = (ficha.resistenciaElemental[el] ?? 0) + resistencia;
  const inicial = g('sobreescudo-no-comeco-da-luta');
  if (inicial > 0) ficha.sobreescudoInicialPercentual = (ficha.sobreescudoInicialPercentual ?? 0) + inicial;
  const maximo = g('sobreescudo-maximo');
  if (maximo > 0) ficha.sobreescudoMaximoPercentual = (ficha.sobreescudoMaximoPercentual ?? 0) + maximo;
  const economia = { xp: g('xp-ganho'), ouro: g('ouro-ganho'), materialRaro: g('chance-de-material-raro-sorte-do-cacador') };
  if (economia.xp > 0 || economia.ouro > 0 || economia.materialRaro > 0) ficha.economiaDeGemas = economia;
}

/** Atributos com o equipamento: soma os pontos e depois aplica a % de Agilidade da categoria da arma (sobre o total). */
export function aplicarEquipamentoAosAtributos(atributos: Attributes, ficha: FichaEquipamento): Attributes {
  const resultado = { ...atributos };
  for (const a of ATTRIBUTES) resultado[a] = atributos[a] + ficha.atributos[a];
  for (const [attr, pct] of Object.entries(ficha.percentuaisDeAtributo ?? {}) as [AttributeName, number][]) {
    resultado[attr] = Math.floor((resultado[attr] * (100 + pct)) / 100);
  }
  if (ficha.percentuais.agilidade !== 0) {
    resultado.agilidade = Math.max(0, Math.floor((resultado.agilidade * (100 + ficha.percentuais.agilidade)) / 100));
  }
  return resultado;
}

/** Mitigação do equipamento com a % de Defesa da categoria da arma (sobre o total das peças). */
export function mitigacaoDoEquipamento(ficha: FichaEquipamento): number {
  return Math.max(0, Math.floor((ficha.mitigacaoExtra * (100 + ficha.percentuais.defesa)) / 100));
}
