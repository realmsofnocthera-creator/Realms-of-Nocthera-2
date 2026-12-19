import { diaDeBrasilia } from '@/game/batalhaSangrenta';
import {
  CRESCIMENTOS,
  DIAS_PARA_USAR_CODIGO,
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
  seguir?: { abriu?: Partial<Record<RedeDoSeguir, string>>; resgatadas?: RedeDoSeguir[] };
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
