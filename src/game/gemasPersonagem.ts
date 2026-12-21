import type { ArmaPersonagem } from '@/game/forja';
import type { ArmaduraPersonagem } from '@/game/armaduraForja';
import {
  custoDeLapidacao,
  lapidarGema,
  purificarVarias,
  poAoDerreter,
  sortearDropDeGemaBruta,
  validarTravas,
  type Gema,
  type Sorteio,
} from '@/game/gemas';
import { ARMAS_BASE_MAP } from '@/rules/armasCatalogo';
import { PECAS_ARMADURA_MAP } from '@/rules/armadurasCatalogo';
import {
  CHANCE_DO_SELO_DE_FIXACAO_POR_ESTRELA,
  CUSTO_DE_PURIFICACAO_EM_OURO,
  ESTADOS_DA_GEMA_BRUTA,
  ID_DA_GEMA_BRUTA,
  ID_DO_PO_PRISMATICO,
  ID_DO_SELO_DE_FIXACAO,
  LIMITE_DE_GEMAS_AO_DERRETER,
  LIMITE_DE_GEMAS_GUARDADAS,
  LIMITE_DIARIO_DA_LOJA_DE_GEMAS,
  PITY_ZERADO,
  PRECO_DA_GEMA_BRUTA_EM_DIAMANTES,
  PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR,
  QUANTIDADES_DE_PURIFICACAO,
  RARIDADES_DE_GEMA,
  TIPOS_DE_GEMA,
  quantidadeDeEncaixes,
  type ContadoresDePity,
  type EstadoDaGemaBruta,
  type PecaComEncaixe,
} from '@/rules/gemas';
import { HABILIDADES_ARMADURA_MAP } from '@/rules/habilidadesArmadura';
import { IDS_DAS_GEMAS_DE_ASSINATURA } from '@/rules/gemasHabilidades';

/**
 * Gemas do personagem (Grau II, G2): as regras puras de guardar, purificar, derreter, lapidar, engastar e comprar.
 * Nada aqui mexe no banco: cada função recebe o estado e devolve o novo estado (ou o motivo de não poder), e o
 * `src/server/gemas.ts` faz a transação. Planejamento: `docs/GEMAS_PLANEJAMENTO.md`.
 */

/** Gema purificada guardada no personagem. */
export interface GemaDoPersonagem extends Gema {
  id: string;
  criadaEm: string;
}

/** Loja de gemas: o dia (em Brasília) e quantas gemas brutas de cada estado já foram compradas nele. */
export interface LojaDeGemasDoDia {
  dia: string;
  comprados: Partial<Record<EstadoDaGemaBruta, number>>;
}

// ---------------------------------------------------------------------------------------------------------------------
// Leitura do banco (descarta o que é inválido; documento antigo fica sem os campos)

const ehTexto = (v: unknown): v is string => typeof v === 'string' && v.length > 0;
const ehContagem = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;

/** As gemas guardadas no documento: só as que têm id, tipo, raridade e habilidade válidos (ids repetidos ficam só uma vez). */
export function lerGemasPersonagem(valor: unknown): GemaDoPersonagem[] | undefined {
  if (!Array.isArray(valor)) return undefined;
  const vistas = new Set<string>();
  const gemas: GemaDoPersonagem[] = [];
  for (const v of valor) {
    if (!v || typeof v !== 'object') continue;
    const g = v as Record<string, unknown>;
    if (!ehTexto(g.id) || vistas.has(g.id) || !ehTexto(g.habilidadeId)) continue;
    if (!(TIPOS_DE_GEMA as readonly unknown[]).includes(g.tipo) || !(RARIDADES_DE_GEMA as readonly unknown[]).includes(g.raridade)) continue;
    const secundarios = Array.isArray(g.secundarios)
      ? g.secundarios.flatMap((x) => {
          const s = (x ?? {}) as Record<string, unknown>;
          return ehTexto(s.bonusId) && typeof s.valor === 'number' && Number.isFinite(s.valor) ? [{ bonusId: s.bonusId, valor: s.valor }] : [];
        })
      : [];
    vistas.add(g.id);
    gemas.push({ id: g.id, tipo: g.tipo as Gema['tipo'], raridade: g.raridade as Gema['raridade'], habilidadeId: g.habilidadeId, secundarios, criadaEm: typeof g.criadaEm === 'string' ? g.criadaEm : '' });
  }
  return gemas;
}

/** Os dois contadores do pity das gemas (inteiros, a partir de 0). */
export function lerPityDeGemas(valor: unknown): ContadoresDePity | undefined {
  const p = (valor ?? {}) as Record<string, unknown>;
  if (!ehContagem(p.semMitico) || !ehContagem(p.semDivino)) return undefined;
  return { semMitico: Math.floor(p.semMitico), semDivino: Math.floor(p.semDivino) };
}

/** As compras do dia na loja de gemas. */
export function lerLojaDeGemas(valor: unknown): LojaDeGemasDoDia | undefined {
  const l = (valor ?? {}) as Record<string, unknown>;
  if (!ehTexto(l.dia)) return undefined;
  const comprados: Partial<Record<EstadoDaGemaBruta, number>> = {};
  const c = (l.comprados ?? {}) as Record<string, unknown>;
  for (const e of ESTADOS_DA_GEMA_BRUTA) if (ehContagem(c[e])) comprados[e] = Math.floor(c[e] as number);
  return { dia: l.dia, comprados };
}

export interface EstadoDeGemas {
  gemas: readonly GemaDoPersonagem[];
  /** Inventário de itens: gemas brutas, Pó Prismático e Selos de Fixação. */
  inventario: Readonly<Record<string, number>>;
  ouro: number;
  diamantes: number;
  pity: ContadoresDePity;
  armas: readonly ArmaPersonagem[];
  armaduras: readonly ArmaduraPersonagem[];
  loja?: LojaDeGemasDoDia;
}

export type MotivoDeGemas =
  | 'quantidadeInvalida'
  | 'estadoInvalido'
  | 'gemasBrutasInsuficientes'
  | 'ouroInsuficiente'
  | 'diamantesInsuficientes'
  | 'poInsuficiente'
  | 'selosInsuficientes'
  | 'limiteDeGemas'
  | 'gemaNaoEncontrada'
  | 'gemaEngastada'
  | 'gemaComum'
  | 'travasInvalidas'
  | 'itemNaoEncontrado'
  | 'itemSemEncaixe'
  | 'semEncaixeLivre'
  | 'gemaJaEngastada'
  | 'gemaNaoEngastada'
  | 'limiteDaLoja';

export const MENSAGEM_DE_GEMAS: Readonly<Record<MotivoDeGemas, string>> = {
  quantidadeInvalida: 'Quantidade inválida.',
  estadoInvalido: 'Tipo de gema bruta inválido.',
  gemasBrutasInsuficientes: 'Gemas brutas insuficientes.',
  ouroInsuficiente: 'Ouro insuficiente',
  diamantesInsuficientes: 'Diamantes insuficientes',
  poInsuficiente: 'Pó Prismático insuficiente.',
  selosInsuficientes: 'Selos de Fixação insuficientes.',
  limiteDeGemas: `Você já guarda ${LIMITE_DE_GEMAS_GUARDADAS} gemas. Derreta algumas para abrir espaço.`,
  gemaNaoEncontrada: 'Gema não encontrada.',
  gemaEngastada: 'Tire a gema do equipamento antes de derretê-la.',
  gemaComum: 'A gema Comum não tem bônus secundários para lapidar.',
  travasInvalidas: 'Escolha de bônus travados inválida.',
  itemNaoEncontrado: 'Equipamento não encontrado.',
  itemSemEncaixe: 'Só equipamento Mítico ou Divino tem encaixe para gema.',
  semEncaixeLivre: 'Este equipamento não tem encaixe livre.',
  gemaJaEngastada: 'Esta gema já está engastada.',
  gemaNaoEngastada: 'Esta gema não está engastada.',
  limiteDaLoja: 'Limite diário da loja de gemas atingido.',
};

export type PlanoDeGemas<T> = ({ ok: true } & T) | { ok: false; motivo: MotivoDeGemas };

const falha = (motivo: MotivoDeGemas): { ok: false; motivo: MotivoDeGemas } => ({ ok: false, motivo });
const soma = (inv: Readonly<Record<string, number>>, id: string, delta: number): Record<string, number> => {
  const novo = { ...inv, [id]: (inv[id] ?? 0) + delta };
  if (novo[id] <= 0) delete novo[id];
  return novo;
};

// ---------------------------------------------------------------------------------------------------------------------
// Encaixes

export type ReferenciaDeItem = { tipo: 'arma'; id: string } | { tipo: 'armadura'; id: string };

/** Quantos encaixes o equipamento tem (0 se não for Mítico nem Divino) e a raridade dele. */
export function encaixesDoItem(
  ref: ReferenciaDeItem,
  armas: readonly Pick<ArmaPersonagem, 'id' | 'baseId'>[],
  armaduras: readonly Pick<ArmaduraPersonagem, 'id' | 'pecaId'>[]
): number {
  if (ref.tipo === 'arma') {
    const arma = armas.find((a) => a.id === ref.id);
    const base = arma ? ARMAS_BASE_MAP[arma.baseId] : undefined;
    return base ? quantidadeDeEncaixes(base.raridade, 'arma') : 0;
  }
  const peca = armaduras.find((a) => a.id === ref.id);
  const def = peca ? PECAS_ARMADURA_MAP[peca.pecaId] : undefined;
  return def ? quantidadeDeEncaixes(def.raridade, def.espaco as PecaComEncaixe) : 0;
}

/** Ids de todas as gemas que estão engastadas em algum equipamento. */
export function idsDeGemasEngastadas(armas: readonly Pick<ArmaPersonagem, 'gemas'>[], armaduras: readonly Pick<ArmaduraPersonagem, 'gemas'>[]): Set<string> {
  const ids = new Set<string>();
  for (const i of [...armas, ...armaduras]) for (const g of i.gemas ?? []) ids.add(g);
  return ids;
}

// ---------------------------------------------------------------------------------------------------------------------
// Compra na loja (Diamantes)

export interface PlanoDeCompraNaLoja {
  inventario: Record<string, number>;
  diamantesGastos: number;
  loja: LojaDeGemasDoDia;
}

/** Comprar gemas brutas com Diamantes: limite diário (em Brasília) por estado. A gema purificada não se compra. */
export function planejarCompraDeGemaBruta(estado: EstadoDeGemas, pedido: { estado: unknown; quantidade: unknown }, dia: string): PlanoDeGemas<PlanoDeCompraNaLoja> {
  const e = pedido.estado as EstadoDaGemaBruta;
  if (!ESTADOS_DA_GEMA_BRUTA.includes(e)) return falha('estadoInvalido');
  const q = pedido.quantidade;
  if (typeof q !== 'number' || !Number.isInteger(q) || q < 1 || q > LIMITE_DIARIO_DA_LOJA_DE_GEMAS) return falha('quantidadeInvalida');
  const loja: LojaDeGemasDoDia = estado.loja?.dia === dia ? { dia, comprados: { ...estado.loja.comprados } } : { dia, comprados: {} };
  const jaComprou = loja.comprados[e] ?? 0;
  if (jaComprou + q > LIMITE_DIARIO_DA_LOJA_DE_GEMAS) return falha('limiteDaLoja');
  const custo = PRECO_DA_GEMA_BRUTA_EM_DIAMANTES[e] * q;
  if (estado.diamantes < custo) return falha('diamantesInsuficientes');
  loja.comprados[e] = jaComprou + q;
  return { ok: true, inventario: soma(estado.inventario, ID_DA_GEMA_BRUTA[e], q), diamantesGastos: custo, loja };
}

// ---------------------------------------------------------------------------------------------------------------------
// Purificação

export interface PlanoDePurificacao {
  inventario: Record<string, number>;
  ouroGasto: number;
  pity: ContadoresDePity;
  gemas: GemaDoPersonagem[];
  /** Só as gemas que saíram nesta purificação, na ordem. */
  novas: GemaDoPersonagem[];
}

/** Purificar `quantidade` (1, 10 ou 50) gemas brutas de um estado: gasta as brutas e o ouro e sorteia as gemas (com pity). */
export function planejarPurificacao(
  estado: EstadoDeGemas,
  pedido: { estado: unknown; quantidade: unknown },
  contexto: { sorteio: Sorteio; novoId: () => string; agora: string }
): PlanoDeGemas<PlanoDePurificacao> {
  const e = pedido.estado as EstadoDaGemaBruta;
  if (!ESTADOS_DA_GEMA_BRUTA.includes(e)) return falha('estadoInvalido');
  const q = pedido.quantidade as number;
  if (!(QUANTIDADES_DE_PURIFICACAO as readonly unknown[]).includes(q)) return falha('quantidadeInvalida');
  const idBruta = ID_DA_GEMA_BRUTA[e];
  if ((estado.inventario[idBruta] ?? 0) < q) return falha('gemasBrutasInsuficientes');
  const ouroGasto = CUSTO_DE_PURIFICACAO_EM_OURO[e] * q;
  if (estado.ouro < ouroGasto) return falha('ouroInsuficiente');
  if (estado.gemas.length + q > LIMITE_DE_GEMAS_GUARDADAS) return falha('limiteDeGemas');
  const { gemas, pity } = purificarVarias(e, q, estado.pity, contexto.sorteio);
  const novas = gemas.map((g): GemaDoPersonagem => ({ ...g, id: contexto.novoId(), criadaEm: contexto.agora }));
  return { ok: true, inventario: soma(estado.inventario, idBruta, -q), ouroGasto, pity, gemas: [...estado.gemas, ...novas], novas };
}

// ---------------------------------------------------------------------------------------------------------------------
// Derreter

export interface PlanoDeDerretimento {
  inventario: Record<string, number>;
  gemas: GemaDoPersonagem[];
  po: number;
  derretidas: number;
}

/** Derreter gemas purificadas (que não estejam engastadas) em Pó Prismático. */
export function planejarDerretimento(estado: EstadoDeGemas, ids: unknown): PlanoDeGemas<PlanoDeDerretimento> {
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > LIMITE_DE_GEMAS_AO_DERRETER || ids.some((i) => typeof i !== 'string')) return falha('quantidadeInvalida');
  const unicos = [...new Set(ids as string[])];
  if (unicos.length !== ids.length) return falha('quantidadeInvalida');
  const engastadas = idsDeGemasEngastadas(estado.armas, estado.armaduras);
  let po = 0;
  for (const id of unicos) {
    const g = estado.gemas.find((x) => x.id === id);
    if (!g) return falha('gemaNaoEncontrada');
    if (engastadas.has(id)) return falha('gemaEngastada');
    po += poAoDerreter(g);
  }
  return {
    ok: true,
    inventario: soma(estado.inventario, ID_DO_PO_PRISMATICO, po),
    gemas: estado.gemas.filter((g) => !unicos.includes(g.id)),
    po,
    derretidas: unicos.length,
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// Lapidação

export interface PlanoDeLapidacao {
  inventario: Record<string, number>;
  ouroGasto: number;
  gemas: GemaDoPersonagem[];
  gema: GemaDoPersonagem;
  custo: { po: number; ouro: number; selos: number };
}

/** Lapidar: relança os bônus secundários não travados, pagando Pó, ouro e (com travas) Selos de Fixação. */
export function planejarLapidacao(
  estado: EstadoDeGemas,
  pedido: { gemaId: unknown; travados: unknown },
  contexto: { sorteio: Sorteio }
): PlanoDeGemas<PlanoDeLapidacao> {
  const gema = estado.gemas.find((g) => g.id === pedido.gemaId);
  if (!gema) return falha('gemaNaoEncontrada');
  if (gema.raridade === 'comum') return falha('gemaComum');
  const travados = pedido.travados === undefined ? [] : pedido.travados;
  if (!Array.isArray(travados) || travados.some((i) => typeof i !== 'number')) return falha('travasInvalidas');
  if (validarTravas(gema, travados as number[])) return falha('travasInvalidas');
  const custo = custoDeLapidacao(gema.raridade, travados.length);
  if ((estado.inventario[ID_DO_PO_PRISMATICO] ?? 0) < custo.po) return falha('poInsuficiente');
  if ((estado.inventario[ID_DO_SELO_DE_FIXACAO] ?? 0) < custo.selos) return falha('selosInsuficientes');
  if (estado.ouro < custo.ouro) return falha('ouroInsuficiente');
  const nova: GemaDoPersonagem = { ...lapidarGema(gema, travados as number[], contexto.sorteio), id: gema.id, criadaEm: gema.criadaEm };
  let inventario = soma(estado.inventario, ID_DO_PO_PRISMATICO, -custo.po);
  if (custo.selos > 0) inventario = soma(inventario, ID_DO_SELO_DE_FIXACAO, -custo.selos);
  return { ok: true, inventario, ouroGasto: custo.ouro, gemas: estado.gemas.map((g) => (g.id === gema.id ? nova : g)), gema: nova, custo };
}

// ---------------------------------------------------------------------------------------------------------------------
// Engastar e tirar

export interface PlanoDeEngaste {
  armas: ArmaPersonagem[];
  armaduras: ArmaduraPersonagem[];
}

function comGemasNoItem(estado: EstadoDeGemas, ref: ReferenciaDeItem, gemas: string[]): PlanoDeEngaste {
  return {
    armas: estado.armas.map((a) => (ref.tipo === 'arma' && a.id === ref.id ? { ...a, gemas } : a)) as ArmaPersonagem[],
    armaduras: estado.armaduras.map((a) => (ref.tipo === 'armadura' && a.id === ref.id ? { ...a, gemas } : a)) as ArmaduraPersonagem[],
  };
}

function gemasDoItem(estado: EstadoDeGemas, ref: ReferenciaDeItem): string[] | null {
  const lista: readonly { id: string; gemas?: string[] }[] = ref.tipo === 'arma' ? estado.armas : estado.armaduras;
  const item = lista.find((i) => i.id === ref.id);
  return item ? (item.gemas ?? []) : null;
}

export function lerReferenciaDeItem(valor: unknown): ReferenciaDeItem | null {
  if (!valor || typeof valor !== 'object') return null;
  const v = valor as { tipo?: unknown; id?: unknown };
  return (v.tipo === 'arma' || v.tipo === 'armadura') && typeof v.id === 'string' ? { tipo: v.tipo, id: v.id } : null;
}

/** Engastar uma gema livre num encaixe livre de uma arma ou peça Mítica ou Divina. */
export function planejarEngaste(estado: EstadoDeGemas, pedido: { item: unknown; gemaId: unknown }): PlanoDeGemas<PlanoDeEngaste> {
  const ref = lerReferenciaDeItem(pedido.item);
  if (!ref) return falha('itemNaoEncontrado');
  const atuais = gemasDoItem(estado, ref);
  if (!atuais) return falha('itemNaoEncontrado');
  if (!estado.gemas.some((g) => g.id === pedido.gemaId)) return falha('gemaNaoEncontrada');
  const total = encaixesDoItem(ref, estado.armas, estado.armaduras);
  if (total === 0) return falha('itemSemEncaixe');
  if (idsDeGemasEngastadas(estado.armas, estado.armaduras).has(pedido.gemaId as string)) return falha('gemaJaEngastada');
  if (atuais.length >= total) return falha('semEncaixeLivre');
  return { ok: true, ...comGemasNoItem(estado, ref, [...atuais, pedido.gemaId as string]) };
}

/** Tirar a gema do equipamento (de graça: ela volta para a lista de gemas livres). */
export function planejarDesengaste(estado: EstadoDeGemas, pedido: { item: unknown; gemaId: unknown }): PlanoDeGemas<PlanoDeEngaste> {
  const ref = lerReferenciaDeItem(pedido.item);
  if (!ref) return falha('itemNaoEncontrado');
  const atuais = gemasDoItem(estado, ref);
  if (!atuais) return falha('itemNaoEncontrado');
  if (!atuais.includes(pedido.gemaId as string)) return falha('gemaNaoEngastada');
  return { ok: true, ...comGemasNoItem(estado, ref, atuais.filter((g) => g !== pedido.gemaId)) };
}

// ---------------------------------------------------------------------------------------------------------------------
// Drops

/** Índices próprios no sorteio de drops da Caçada (os outros ficam abaixo de 120). */
const INDICE_GEMA_BRUTA = 130;
const INDICE_SELO_DE_FIXACAO = 131;

/** Drops de gema da Caçada 10★ a 12★: a gema bruta (sem bônus de Sorte) e, nas estrelas 11 e 12, o Selo de Fixação. */
export function sortearDropsDeGema(estrela: number, sorteio: (indice: number) => number): { materialId: string; quantidade: number }[] {
  const drops: { materialId: string; quantidade: number }[] = [];
  const unidade = (indice: number): number => sorteio(indice) / 100;
  const estado = sortearDropDeGemaBruta(estrela, unidade.bind(null, INDICE_GEMA_BRUTA));
  if (estado) drops.push({ materialId: ID_DA_GEMA_BRUTA[estado], quantidade: 1 });
  const chanceSelo = CHANCE_DO_SELO_DE_FIXACAO_POR_ESTRELA[estrela];
  if (chanceSelo !== undefined && sorteio(INDICE_SELO_DE_FIXACAO) < chanceSelo) drops.push({ materialId: ID_DO_SELO_DE_FIXACAO, quantidade: 1 });
  return drops;
}

// ---------------------------------------------------------------------------------------------------------------------
// Ficha

/** Nível máximo que as gemas podem somar de uma habilidade (a de armadura vale o máximo dela; a de assinatura, 3). */
function nivelMaximoDaHabilidadeDeGema(id: string): number {
  return IDS_DAS_GEMAS_DE_ASSINATURA.has(id) ? 3 : (HABILIDADES_ARMADURA_MAP[id]?.nivelMaximo ?? 0);
}

/**
 * Soma as gemas engastadas no mapa de habilidades da ficha: cada gema dá 1 nível da habilidade principal (junto com as
 * das peças, até o máximo) e os bônus secundários entram como `bonus:<id>` (soma dos valores).
 */
export function somarGemasNasHabilidades(habilidades: Record<string, number>, gemas: readonly Pick<Gema, 'habilidadeId' | 'secundarios'>[]): Record<string, number> {
  const total = { ...habilidades };
  for (const g of gemas) {
    const max = nivelMaximoDaHabilidadeDeGema(g.habilidadeId);
    if (max > 0) total[g.habilidadeId] = Math.min(max, (total[g.habilidadeId] ?? 0) + 1);
    for (const s of g.secundarios) {
      const chave = PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR + s.bonusId;
      total[chave] = Math.round(((total[chave] ?? 0) + s.valor) * 10000) / 10000;
    }
  }
  return total;
}

/** As gemas que estão engastadas no equipamento que o personagem está usando (arma e peças equipadas). */
export function gemasEquipadas(
  gemas: readonly GemaDoPersonagem[],
  itensEquipados: readonly { gemas?: string[] }[]
): GemaDoPersonagem[] {
  const ids = new Set<string>();
  for (const i of itensEquipados) for (const g of i.gemas ?? []) ids.add(g);
  return gemas.filter((g) => ids.has(g.id));
}

export const PITY_INICIAL: Readonly<ContadoresDePity> = PITY_ZERADO;
