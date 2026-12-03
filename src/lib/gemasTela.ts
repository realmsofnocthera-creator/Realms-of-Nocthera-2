import type { CharacterDocument } from '@/server/characterService';
import type { ArmaPersonagem } from '@/game/forja';
import type { ArmaduraPersonagem } from '@/game/armaduraForja';
import { custoDeLapidacao } from '@/game/gemas';
import { encaixesDoItem, idsDeGemasEngastadas, type GemaDoPersonagem, type ReferenciaDeItem } from '@/game/gemasPersonagem';
import { ARMAS_BASE_MAP } from '@/rules/armasCatalogo';
import { PECAS_ARMADURA_MAP } from '@/rules/armadurasCatalogo';
import {
  CUSTO_DE_PURIFICACAO_EM_OURO,
  ESTADOS_DA_GEMA_BRUTA,
  ID_DA_GEMA_BRUTA,
  ID_DO_PO_PRISMATICO,
  ID_DO_SELO_DE_FIXACAO,
  LIMITE_DE_GEMAS_GUARDADAS,
  LIMITE_DIARIO_DA_LOJA_DE_GEMAS,
  NOMES_DAS_RARIDADES_DE_GEMA,
  NOMES_DOS_ESTADOS_DA_GEMA_BRUTA,
  NOMES_DOS_TIPOS_DE_GEMA,
  PITY_DA_GEMA,
  PITY_ZERADO,
  PRECO_DA_GEMA_BRUTA_EM_DIAMANTES,
  RARIDADES_DE_GEMA,
  SECUNDARIOS_POR_RARIDADE,
  type EstadoDaGemaBruta,
  type RaridadeDeGema,
} from '@/rules/gemas';
import { HABILIDADES_DE_GEMA } from '@/rules/gemasHabilidades';
import { efeitoDaHabilidadeDeGema, linhaDoBonus } from '@/rules/gemasDescricoes';
import { diaDeBrasilia } from '@/game/batalhaSangrenta';
import { bonusDaGemaParaTela, COR_DO_MELHOR_BONUS, posicaoNaFaixa, rotuloDoBonus, type BonusDaGemaTela } from '@/lib/gemasBonus';

/** Lógica das telas de Gemas e de Engastes (sem React): o que mostrar, em que ordem e quanto custa. */

const ORDEM_DA_RARIDADE: Readonly<Record<RaridadeDeGema, number>> = Object.fromEntries(RARIDADES_DE_GEMA.map((r, i) => [r, i])) as Record<RaridadeDeGema, number>;

export interface GemaTela {
  id: string;
  tipo: GemaDoPersonagem['tipo'];
  tipoNome: string;
  raridade: RaridadeDeGema;
  raridadeNome: string;
  cor: string;
  habilidadeId: string;
  habilidadeNome: string;
  /** O efeito da habilidade principal (a gema vale 1 nível). */
  efeito: string;
  secundarios: string[];
  /** Os mesmos bônus com a cor do valor dentro da faixa da raridade (Yuri, 03/12/2026). */
  bonus: BonusDaGemaTela[];
  /** Média da posição dos bônus na faixa (0 a 1): quão perto do máximo a gema está. Sem bônus: 0. */
  qualidade: number;
  /** O valor de cada bônus secundário (para ordenar e filtrar). */
  valores: Record<string, number>;
  /** Onde está engastada ("Elmo de Oryndrak"), ou null se está livre. */
  engastadaEm: string | null;
}

const nomeDoItem = (c: Pick<CharacterDocument, 'armas' | 'armaduras'>, ref: ReferenciaDeItem): string => {
  if (ref.tipo === 'arma') {
    const a = c.armas?.find((x) => x.id === ref.id);
    const base = a ? ARMAS_BASE_MAP[a.baseId] : undefined;
    return a && base ? base.nomes[a.categoria] : 'Arma';
  }
  const p = c.armaduras?.find((x) => x.id === ref.id);
  return (p && PECAS_ARMADURA_MAP[p.pecaId]?.nome) || 'Peça';
};

/** Onde cada gema está engastada (id da gema → nome do equipamento). */
export function ondeEstaCadaGema(c: Pick<CharacterDocument, 'armas' | 'armaduras'>): Map<string, string> {
  const mapa = new Map<string, string>();
  for (const a of c.armas ?? []) for (const g of a.gemas ?? []) mapa.set(g, nomeDoItem(c, { tipo: 'arma', id: a.id }));
  for (const p of c.armaduras ?? []) for (const g of p.gemas ?? []) mapa.set(g, nomeDoItem(c, { tipo: 'armadura', id: p.id }));
  return mapa;
}

export function gemaParaTela(g: GemaDoPersonagem, onde: ReadonlyMap<string, string>): GemaTela {
  const hab = HABILIDADES_DE_GEMA.find((h) => h.id === g.habilidadeId);
  return {
    id: g.id,
    tipo: g.tipo,
    tipoNome: NOMES_DOS_TIPOS_DE_GEMA[g.tipo],
    raridade: g.raridade,
    raridadeNome: NOMES_DAS_RARIDADES_DE_GEMA[g.raridade],
    cor: COR_DO_MELHOR_BONUS[g.raridade] ?? '#C7D8E8',
    habilidadeId: g.habilidadeId,
    habilidadeNome: hab?.nome ?? g.habilidadeId,
    efeito: efeitoDaHabilidadeDeGema(g.habilidadeId, 1),
    secundarios: g.secundarios.map((s) => linhaDoBonus(s.bonusId, s.valor)),
    bonus: g.secundarios.map((s) => bonusDaGemaParaTela(g.raridade, s.bonusId, s.valor, linhaDoBonus(s.bonusId, s.valor))),
    qualidade: g.secundarios.length ? g.secundarios.reduce((a, x) => a + posicaoNaFaixa(x.bonusId, g.raridade, x.valor), 0) / g.secundarios.length : 0,
    valores: Object.fromEntries(g.secundarios.map((x) => [x.bonusId, x.valor])),
    engastadaEm: onde.get(g.id) ?? null,
  };
}

export type FiltroDeGemas = 'todas' | 'livres' | 'engastadas';

/** As gemas do personagem, da mais rara para a mais comum (e por nome da habilidade), com o filtro. */
/** Os filtros da lista de gemas (G5, 03/12/2026): cada um é opcional e eles se combinam. */
export interface FiltrosDeGemas {
  tipo?: GemaDoPersonagem['tipo'];
  raridade?: RaridadeDeGema;
  habilidadeId?: string;
  /** Só as gemas que têm este bônus secundário. */
  bonusId?: string;
  /** A ordem: raridade (padrão), qualidade dos bônus (perto do máximo da faixa) ou o valor do bônus filtrado. */
  ordem?: 'raridade' | 'qualidade' | 'bonus';
}

export function gemasDaTela(c: Pick<CharacterDocument, 'gemas' | 'armas' | 'armaduras'>, filtro: FiltroDeGemas = 'todas', filtros: FiltrosDeGemas = {}): GemaTela[] {
  const onde = ondeEstaCadaGema(c);
  return (c.gemas ?? [])
    .filter((g) => (!filtros.tipo || g.tipo === filtros.tipo) && (!filtros.raridade || g.raridade === filtros.raridade) && (!filtros.habilidadeId || g.habilidadeId === filtros.habilidadeId) && (!filtros.bonusId || g.secundarios.some((x) => x.bonusId === filtros.bonusId)))
    .map((g) => ({ g, tela: gemaParaTela(g, onde) }))
    .filter(({ tela }) => (filtro === 'livres' ? !tela.engastadaEm : filtro === 'engastadas' ? !!tela.engastadaEm : true))
    .sort((a, b) => {
      const porRaridade = ORDEM_DA_RARIDADE[b.g.raridade] - ORDEM_DA_RARIDADE[a.g.raridade] || a.tela.habilidadeNome.localeCompare(b.tela.habilidadeNome, 'pt-BR');
      if (filtros.ordem === 'qualidade') return b.tela.qualidade - a.tela.qualidade || porRaridade;
      if (filtros.ordem === 'bonus' && filtros.bonusId) return (b.tela.valores[filtros.bonusId] ?? 0) - (a.tela.valores[filtros.bonusId] ?? 0) || porRaridade;
      return porRaridade;
    })
    .map(({ tela }) => tela);
}

/** As habilidades que o personagem tem em gemas (para o filtro por habilidade), em ordem alfabética, com quantas gemas de cada. */
export function habilidadesDasGemas(c: Pick<CharacterDocument, 'gemas'>): { id: string; nome: string; quantidade: number }[] {
  const conta = new Map<string, number>();
  for (const g of c.gemas ?? []) conta.set(g.habilidadeId, (conta.get(g.habilidadeId) ?? 0) + 1);
  return [...conta.entries()]
    .map(([id, quantidade]) => ({ id, nome: HABILIDADES_DE_GEMA.find((h) => h.id === id)?.nome ?? id, quantidade }))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

export interface LinhaDePurificacao {
  estado: EstadoDaGemaBruta;
  nome: string;
  tenho: number;
  ouroPorGema: number;
  /** Quantidades de 1, 10 e 50 que dá para fazer agora, cada uma com o motivo se não der. */
  opcoes: { quantidade: number; ouro: number; motivoDeNao: string | null }[];
}

/** A tela de Purificar: quanto tem de cada gema bruta, o custo e o que bloqueia cada botão (1, 10 e 50). */
export function purificacaoDaTela(c: Pick<CharacterDocument, 'inventario' | 'ouro' | 'gemas'>): { linhas: LinhaDePurificacao[]; espacoLivre: number } {
  const espacoLivre = LIMITE_DE_GEMAS_GUARDADAS - (c.gemas?.length ?? 0);
  return {
    espacoLivre,
    linhas: ESTADOS_DA_GEMA_BRUTA.map((estado) => {
      const tenho = c.inventario?.[ID_DA_GEMA_BRUTA[estado]] ?? 0;
      const ouroPorGema = CUSTO_DE_PURIFICACAO_EM_OURO[estado];
      return {
        estado,
        nome: NOMES_DOS_ESTADOS_DA_GEMA_BRUTA[estado],
        tenho,
        ouroPorGema,
        opcoes: ([1, 10, 50] as const).map((quantidade) => ({
          quantidade,
          ouro: ouroPorGema * quantidade,
          motivoDeNao: tenho < quantidade ? 'Faltam gemas brutas' : c.ouro < ouroPorGema * quantidade ? 'Falta ouro' : espacoLivre < quantidade ? 'Falta espaço para gemas' : null,
        })),
      };
    }),
  };
}

/** Quantas purificações faltam para a garantia de Mítico e de Divino. */
export function pityDaTela(c: Pick<CharacterDocument, 'pityDeGemas'>): { mitico: number; divino: number } {
  const p = c.pityDeGemas ?? PITY_ZERADO;
  return { mitico: Math.max(0, PITY_DA_GEMA.mitico - p.semMitico), divino: Math.max(0, PITY_DA_GEMA.divino - p.semDivino) };
}

export interface CustoDeLapidacaoTela {
  travas: number;
  po: number;
  ouro: number;
  selos: number;
  motivoDeNao: string | null;
}

/** O custo de lapidar uma gema com 0 a (n−1) travas e o que impede (falta Pó, ouro ou Selo). */
export function custosDeLapidacao(c: Pick<CharacterDocument, 'inventario' | 'ouro'>, g: Pick<GemaDoPersonagem, 'raridade' | 'secundarios'>): CustoDeLapidacaoTela[] {
  if (g.raridade === 'comum' || g.secundarios.length === 0) return [];
  return Array.from({ length: g.secundarios.length }, (_, travas) => {
    const custo = custoDeLapidacao(g.raridade, travas);
    const faltas = [
      (c.inventario?.[ID_DO_PO_PRISMATICO] ?? 0) < custo.po ? 'Pó' : '',
      c.ouro < custo.ouro ? 'ouro' : '',
      (c.inventario?.[ID_DO_SELO_DE_FIXACAO] ?? 0) < custo.selos ? 'Selos' : '',
    ].filter(Boolean);
    return { travas, ...custo, motivoDeNao: faltas.length ? `Falta ${faltas.join(' e ')}` : null };
  });
}

export interface EncaixeTela {
  /** A gema que está nele, ou null se está livre. */
  gema: GemaTela | null;
}

export interface EncaixesDoItemTela {
  total: number;
  encaixes: EncaixeTela[];
  /** As gemas livres que ainda cabem (vazio se o item está cheio). */
  livres: GemaTela[];
}

/** Os encaixes de uma arma ou peça (0 se não for Mítica nem Divina) e as gemas livres para engastar. */
export function encaixesDaTela(c: CharacterDocument, ref: ReferenciaDeItem): EncaixesDoItemTela {
  const total = encaixesDoItem(ref, c.armas ?? [], c.armaduras ?? []);
  if (total === 0) return { total: 0, encaixes: [], livres: [] };
  const lista: readonly { id: string; gemas?: string[] }[] = ref.tipo === 'arma' ? (c.armas ?? []) : (c.armaduras ?? []);
  const doItem = lista.find((i) => i.id === ref.id)?.gemas ?? [];
  const onde = ondeEstaCadaGema(c);
  const engastadas = idsDeGemasEngastadas((c.armas ?? []) as ArmaPersonagem[], (c.armaduras ?? []) as ArmaduraPersonagem[]);
  const encaixes: EncaixeTela[] = Array.from({ length: total }, (_, i) => {
    const g = doItem[i] ? (c.gemas ?? []).find((x) => x.id === doItem[i]) : undefined;
    return { gema: g ? gemaParaTela(g, onde) : null };
  });
  const livres = doItem.length >= total ? [] : gemasDaTela(c, 'livres').filter((g) => !engastadas.has(g.id));
  return { total, encaixes, livres };
}

export interface ProdutoDaLoja {
  estado: EstadoDaGemaBruta;
  nome: string;
  preco: number;
  restantesHoje: number;
}

/** A loja de gemas brutas: o preço em Diamantes e quantas ainda dá para comprar hoje. */
export function lojaDeGemasDaTela(c: Pick<CharacterDocument, 'lojaDeGemas'>, agora = new Date()): ProdutoDaLoja[] {
  const hoje = c.lojaDeGemas?.dia === diaDeBrasilia(agora) ? c.lojaDeGemas.comprados : {};
  return ESTADOS_DA_GEMA_BRUTA.map((estado) => ({
    estado,
    nome: NOMES_DOS_ESTADOS_DA_GEMA_BRUTA[estado],
    preco: PRECO_DA_GEMA_BRUTA_EM_DIAMANTES[estado],
    restantesHoje: Math.max(0, LIMITE_DIARIO_DA_LOJA_DE_GEMAS - (hoje[estado] ?? 0)),
  }));
}

export const secundariosDaRaridade = (r: RaridadeDeGema): number => SECUNDARIOS_POR_RARIDADE[r];

/** Os bônus que o personagem tem em gemas (para o filtro por bônus), por nome, com quantas gemas de cada. */
export function bonusDasGemas(c: Pick<CharacterDocument, 'gemas'>): { id: string; nome: string; quantidade: number }[] {
  const conta = new Map<string, number>();
  for (const g of c.gemas ?? []) for (const s of g.secundarios) conta.set(s.bonusId, (conta.get(s.bonusId) ?? 0) + 1);
  return [...conta.entries()]
    .map(([id, quantidade]) => ({ id, nome: rotuloDoBonus(id), quantidade }))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}
