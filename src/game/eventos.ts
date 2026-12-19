import { diaDeBrasilia } from '@/game/batalhaSangrenta';
import {
  CRESCIMENTOS,
  DIAS_PARA_USAR_CODIGO,
  pontosDaCompra,
  FAIXAS_DE_GASTOS,
  LOJA_DE_GASTOS,
  type RecompensaDeGastos,
  ESPERA_DO_SEGUIR_MS,
  type CondicaoDeMissao,
  type DefinicaoDoCrescimento,
  type RedeDoSeguir,
} from '@/rules/eventos';

/** O que o personagem guarda dos eventos (só o servidor escreve). */
export interface RegistroDosEventos {
  /** Dias das missões já resgatadas, por evento, e se a recompensa final saiu. */
  crescimento?: Partial<Record<'crescimento7' | 'crescimento14', { dias: number[]; final?: boolean }>>;
  recrutamento?: {
    /** O código do jogador (a conta dona dele fica em recrutamento/codigo-<código>). */
    codigo?: string;
    /** Quantos recrutou, no total. */
    recrutados?: number;
    /** Marcos (número de recrutados) já resgatados. */
    marcos?: number[];
    /** O código que ele usou (só uma vez na vida). */
    usou?: string;
    /** Quem é o dono do código que ele usou. */
    recrutadoPor?: string;
    /** O recrutado já chegou ao nível necessário e contou para quem recrutou. */
    confirmado?: boolean;
    /** Meses (AAAA-MM) cujo prêmio do pódio já foi resgatado. */
    podios?: string[];
  };
  /** Evento de Gastos, por mês (AAAA-MM de Brasília, o mês em que a compra foi paga). */
  gastos?: Record<string, RegistroDosGastosNoMes>;
  /** Escada do Crescimento: marco → hora (ISO) em que foi atingido (a corrida vale por essa hora). Só o servidor escreve. */
  escada?: Record<string, string>;
  /** Quando a Escada viu o personagem pela primeira vez, e os marcos que ele já tinha antes (não contam). */
  escadaDesde?: string;
  escadaAntes?: string[];
  /** Marcos da Escada cujo prêmio já foi resgatado. */
  escadaResgatados?: string[];
  seguir?: { abriu?: Partial<Record<RedeDoSeguir, string>>; resgatadas?: RedeDoSeguir[] };
}

export interface RegistroDosGastosNoMes {
  /** Pontos ganhos (1 por R$ 1,00 de compra paga, menos os estornos). */
  ganhos: number;
  /** Pontos já gastos na loja do evento. */
  gastos?: number;
  /** Faixas (valor em reais) já resgatadas. */
  faixas?: number[];
  /** Itens da loja já comprados: id → quantidade. */
  itens?: Record<string, number>;
}

/** O que as condições leem do personagem. */
export interface DadosParaMissao {
  nivel: number;
  torreAndar?: number;
  estatisticas?: { vitorias?: number; armasForjadas?: number };
}

const diasDesde = (inicio: string, fim: string) => Math.round((Date.UTC(+fim.slice(0, 4), +fim.slice(5, 7) - 1, +fim.slice(8, 10)) - Date.UTC(+inicio.slice(0, 4), +inicio.slice(5, 7) - 1, +inicio.slice(8, 10))) / 86400000);

/** O dia da conta (1 = o dia em que foi criada, no horário de Brasília). */
export function diaDaConta(criadoEm: string, agora: Date): number {
  return Math.max(1, diasDesde(diaDeBrasilia(new Date(criadoEm)), diaDeBrasilia(agora)) + 1);
}

export function condicaoCumprida(d: DadosParaMissao, c: CondicaoDeMissao): boolean {
  switch (c.tipo) {
    case 'login':
      return true;
    case 'nivel':
      return d.nivel >= c.min;
    case 'vitorias':
      return (d.estatisticas?.vitorias ?? 0) >= c.min;
    case 'torre':
      return (d.torreAndar ?? 0) >= c.min;
    case 'armasForjadas':
      return (d.estatisticas?.armasForjadas ?? 0) >= c.min;
  }
}

export type EstadoDaMissao = 'futura' | 'pendente' | 'pronta' | 'resgatada';

export interface SituacaoDoCrescimento {
  id: 'crescimento7' | 'crescimento14';
  /** A conta está dentro da janela do evento. */
  ativo: boolean;
  /** 1 a 7: o dia do evento (0 se ainda não começou; passa de `dias` quando acabou). */
  diaDoEvento: number;
  missoes: Array<{ dia: number; estado: EstadoDaMissao }>;
  final: 'bloqueada' | 'pronta' | 'resgatada';
  /** Quando a janela acaba (ISO do começo do dia seguinte ao último, em Brasília aproximado: 03:00 UTC). */
  terminaEm: string;
}

export function situacaoDoCrescimento(def: DefinicaoDoCrescimento, registro: RegistroDosEventos | undefined, criadoEm: string, dados: DadosParaMissao, agora: Date): SituacaoDoCrescimento {
  const diaDaContaHoje = diaDaConta(criadoEm, agora);
  const diaDoEvento = diaDaContaHoje - def.inicioNoDia;
  const ativo = diaDoEvento >= 1 && diaDoEvento <= def.dias;
  const feitas = registro?.crescimento?.[def.id]?.dias ?? [];
  const missoes = def.missoes.map((m) => ({
    dia: m.dia,
    estado: (feitas.includes(m.dia) ? 'resgatada' : m.dia > diaDoEvento ? 'futura' : condicaoCumprida(dados, m.condicao) ? 'pronta' : 'pendente') as EstadoDaMissao,
  }));
  const todasResgatadas = def.missoes.every((m) => feitas.includes(m.dia));
  const final = registro?.crescimento?.[def.id]?.final ? 'resgatada' : todasResgatadas ? 'pronta' : 'bloqueada';
  const inicioDaConta = diaDeBrasilia(new Date(criadoEm));
  const ultimo = new Date(Date.parse(`${inicioDaConta}T03:00:00Z`) + (def.inicioNoDia + def.dias) * 86400000);
  return { id: def.id, ativo, diaDoEvento, missoes, final, terminaEm: ultimo.toISOString() };
}

export const situacoesDoCrescimento = (registro: RegistroDosEventos | undefined, criadoEm: string, dados: DadosParaMissao, agora: Date) => [CRESCIMENTOS.crescimento7, CRESCIMENTOS.crescimento14].map((d) => situacaoDoCrescimento(d, registro, criadoEm, dados, agora));

/** O resgate do Seguir só libera depois da espera desde que o jogador abriu a página da rede. */
export function podeResgatarSeguir(registro: RegistroDosEventos | undefined, rede: RedeDoSeguir, agora: Date): 'ja-resgatada' | 'nao-abriu' | 'cedo' | 'ok' {
  if (registro?.seguir?.resgatadas?.includes(rede)) return 'ja-resgatada';
  const abriu = registro?.seguir?.abriu?.[rede];
  if (!abriu) return 'nao-abriu';
  return agora.getTime() - Date.parse(abriu) >= ESPERA_DO_SEGUIR_MS ? 'ok' : 'cedo';
}

// ───────────────────────── Recrutamento ─────────────────────────
export interface EntradaDoPodio {
  uid: string;
  nome: string;
  recrutados: number;
  /** Quando chegou ao número atual (desempate: quem chegou antes fica na frente). */
  em: string;
}

/** O mês em Brasília, "AAAA-MM". */
export const mesDeBrasilia = (agora: Date): string => diaDeBrasilia(agora).slice(0, 7);

export function mesAnterior(mes: string): string {
  const [a, m] = mes.split('-').map(Number);
  return m === 1 ? `${a - 1}-12` : `${a}-${String(m - 1).padStart(2, '0')}`;
}

/** O pódio ordenado: mais recrutados primeiro; empate fica com quem chegou antes. */
export function ordenarPodio(entradas: EntradaDoPodio[]): EntradaDoPodio[] {
  return [...entradas].sort((a, b) => b.recrutados - a.recrutados || a.em.localeCompare(b.em) || a.uid.localeCompare(b.uid));
}

/** Pode usar o código de outro jogador? Só conta nova (primeiros dias), uma vez na vida e nunca o próprio. */
export function podeUsarCodigo(c: { criadoEm: string; eventos?: RegistroDosEventos }, ehProprio: boolean, agora: Date): 'ok' | 'ja-usou' | 'proprio' | 'conta-antiga' {
  if (c.eventos?.recrutamento?.usou) return 'ja-usou';
  if (ehProprio) return 'proprio';
  if (diaDaConta(c.criadoEm, agora) > DIAS_PARA_USAR_CODIGO) return 'conta-antiga';
  return 'ok';
}

// ───────────────────────── Gastos ─────────────────────────
/** Soma (sinal +1) ou desconta (sinal -1) os pontos de uma compra no mês em que ela foi paga. */
export function comPontosDeGasto(eventos: RegistroDosEventos | undefined, pagoEm: string, centavos: number, sinal: 1 | -1): RegistroDosEventos {
  const mes = mesDeBrasilia(new Date(pagoEm));
  const atual = eventos?.gastos?.[mes] ?? { ganhos: 0 };
  const ganhos = Math.max(0, atual.ganhos + sinal * pontosDaCompra(centavos));
  return { ...eventos, gastos: { ...eventos?.gastos, [mes]: { ...atual, ganhos } } };
}

/** Os pontos que o jogador ainda pode gastar na loja do evento neste mês. */
export const saldoDePontos = (m: RegistroDosGastosNoMes | undefined) => Math.max(0, (m?.ganhos ?? 0) - (m?.gastos ?? 0));

/** O fim do mês (começo do seguinte, 0h de Brasília), em ISO. */
export function fimDoMes(mes: string): string {
  const [a, m] = mes.split('-').map(Number);
  const prox = m === 12 ? `${a + 1}-01` : `${a}-${String(m + 1).padStart(2, '0')}`;
  return new Date(`${prox}-01T00:00:00-03:00`).toISOString();
}

export interface VisaoDosGastos {
  mes: string;
  terminaEm: string;
  /** Reais comprados no mês (1 ponto = R$ 1). */
  ganhos: number;
  saldo: number;
  faixas: Array<{ reais: number; recompensa: RecompensaDeGastos; estado: 'bloqueada' | 'pronta' | 'resgatada' }>;
  loja: Array<{ id: string; nome: string; custo: number; restantes: number; limite: number; recompensa: RecompensaDeGastos }>;
}

export function visaoDosGastos(c: { eventos?: RegistroDosEventos }, agora: Date): VisaoDosGastos {
  const mes = mesDeBrasilia(agora);
  const m = c.eventos?.gastos?.[mes];
  const ganhos = m?.ganhos ?? 0;
  return {
    mes,
    terminaEm: fimDoMes(mes),
    ganhos,
    saldo: saldoDePontos(m),
    faixas: FAIXAS_DE_GASTOS.map((f) => ({ ...f, estado: m?.faixas?.includes(f.reais) ? 'resgatada' : ganhos >= f.reais ? 'pronta' : 'bloqueada' })),
    loja: LOJA_DE_GASTOS.map((i) => ({ ...i, limite: i.limiteNoMes, restantes: Math.max(0, i.limiteNoMes - (m?.itens?.[i.id] ?? 0)) })),
  };
}

const NOME_DO_MATERIAL: Record<string, string> = { 'po-prismatico': 'Pó Prismático', 'selo-de-fixacao': 'Selo de Fixação', 'gema-bruta': 'Gema Bruta', 'gema-bruta-perfeita': 'Gema Bruta Perfeita' };
import { NOME_DO_SELO, type SeloDeBusca } from '@/rules/colecionaveis';
const NOME_DO_BAU_DE_GASTOS: Record<string, string> = { emblemaEpico: 'baú de emblema épico', emblemaLendario: 'baú de emblema lendário', cartaMitica: 'escolha de carta mítica', emblemaMitico: 'escolha de emblema mítico', gemaMitica: 'escolha de gema mítica', gemaDivina: 'escolha de gema divina' };
export const textoDaRecompensaDeGastos = (r: RecompensaDeGastos) =>
  [...Object.entries(r.baus ?? {}).map(([t, q]) => `${q}× ${NOME_DO_BAU_DE_GASTOS[t] ?? t}`), r.diamantes ? `${r.diamantes.toLocaleString('pt-BR')} Diamantes` : '', ...Object.entries(r.selos ?? {}).map(([id, q]) => `${q}× ${NOME_DO_SELO[id as SeloDeBusca] ?? id}`), r.ouro ? `${r.ouro.toLocaleString('pt-BR')} de ouro` : '', ...Object.entries(r.materiais ?? {}).map(([id, q]) => `${q}× ${NOME_DO_MATERIAL[id] ?? id}`)].filter(Boolean).join(', ');

