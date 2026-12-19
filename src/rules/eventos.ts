import { REDES_SOCIAIS } from '@/config/redesSociais';

/**
 * Hub de Eventos (pedido do Yuri em 19/12/2026). Fase 1: Crescimento de 7 e de 14 dias e Evento de Seguir. Recrutamento, Gastos e Escada
 * do Crescimento aparecem como "Em breve". Missões, metas e recompensas abaixo: PROPOSTA, a confirmar pelo Yuri.
 */

export type IdDoEvento = 'recrutamento' | 'seguir' | 'gastos' | 'crescimento7' | 'crescimento14' | 'escada';

export interface DefinicaoDoEvento {
  id: IdDoEvento;
  nome: string;
  /** Construído e jogável agora. */
  construido: boolean;
  /** Dura para sempre (sem contagem regressiva). */
  permanente: boolean;
}

export const EVENTOS: readonly DefinicaoDoEvento[] = [
  { id: 'crescimento7', nome: 'Crescimento de 7 dias', construido: true, permanente: false },
  { id: 'crescimento14', nome: 'Crescimento de 14 dias', construido: true, permanente: false },
  { id: 'seguir', nome: 'Evento de Seguir', construido: true, permanente: true },
  { id: 'recrutamento', nome: 'Evento de Recrutamento (infinito)', construido: false, permanente: true },
  { id: 'gastos', nome: 'Evento de Gastos', construido: false, permanente: false },
  { id: 'escada', nome: 'Escada do Crescimento', construido: false, permanente: false },
];
export const EVENTOS_MAP: Readonly<Record<IdDoEvento, DefinicaoDoEvento>> = Object.fromEntries(EVENTOS.map((e) => [e.id, e])) as Record<IdDoEvento, DefinicaoDoEvento>;

// ───────────────────────── Crescimento ─────────────────────────
export type CondicaoDeMissao =
  | { tipo: 'login' }
  | { tipo: 'nivel'; min: number }
  | { tipo: 'vitorias'; min: number }
  | { tipo: 'torre'; min: number }
  | { tipo: 'armasForjadas'; min: number };

export interface RecompensaDeEvento {
  diamantes?: number;
  ouro?: number;
}

export interface MissaoDoCrescimento {
  /** 1 a 7 dentro do evento. */
  dia: number;
  texto: string;
  condicao: CondicaoDeMissao;
  recompensa: RecompensaDeEvento;
}

export interface DefinicaoDoCrescimento {
  id: 'crescimento7' | 'crescimento14';
  nome: string;
  /** Quantos dias da conta já passaram antes de o evento começar (0 no de 7 dias; 7 no de 14). */
  inicioNoDia: number;
  dias: number;
  missoes: readonly MissaoDoCrescimento[];
  final: RecompensaDeEvento;
}

export const CRESCIMENTO_7: DefinicaoDoCrescimento = {
  id: 'crescimento7',
  nome: 'Crescimento de 7 dias',
  inicioNoDia: 0,
  dias: 7,
  missoes: [
    { dia: 1, texto: 'Faça login no jogo', condicao: { tipo: 'login' }, recompensa: { diamantes: 100, ouro: 10000 } },
    { dia: 2, texto: 'Chegue ao nível 5', condicao: { tipo: 'nivel', min: 5 }, recompensa: { diamantes: 100, ouro: 15000 } },
    { dia: 3, texto: 'Vença 5 lutas', condicao: { tipo: 'vitorias', min: 5 }, recompensa: { diamantes: 150, ouro: 20000 } },
    { dia: 4, texto: 'Forje 1 arma', condicao: { tipo: 'armasForjadas', min: 1 }, recompensa: { diamantes: 150, ouro: 25000 } },
    { dia: 5, texto: 'Chegue ao 3º andar da Torre', condicao: { tipo: 'torre', min: 3 }, recompensa: { diamantes: 200, ouro: 30000 } },
    { dia: 6, texto: 'Vença 20 lutas', condicao: { tipo: 'vitorias', min: 20 }, recompensa: { diamantes: 200, ouro: 40000 } },
    { dia: 7, texto: 'Faça login e reivindique a recompensa final', condicao: { tipo: 'login' }, recompensa: { diamantes: 300, ouro: 50000 } },
  ],
  final: { diamantes: 1000, ouro: 100000 },
};

export const CRESCIMENTO_14: DefinicaoDoCrescimento = {
  id: 'crescimento14',
  nome: 'Crescimento de 14 dias',
  inicioNoDia: 7,
  dias: 7,
  missoes: [
    { dia: 1, texto: 'Chegue ao nível 15', condicao: { tipo: 'nivel', min: 15 }, recompensa: { diamantes: 150, ouro: 30000 } },
    { dia: 2, texto: 'Vença 60 lutas', condicao: { tipo: 'vitorias', min: 60 }, recompensa: { diamantes: 150, ouro: 35000 } },
    { dia: 3, texto: 'Chegue ao 8º andar da Torre', condicao: { tipo: 'torre', min: 8 }, recompensa: { diamantes: 200, ouro: 40000 } },
    { dia: 4, texto: 'Forje 3 armas', condicao: { tipo: 'armasForjadas', min: 3 }, recompensa: { diamantes: 200, ouro: 50000 } },
    { dia: 5, texto: 'Chegue ao nível 22', condicao: { tipo: 'nivel', min: 22 }, recompensa: { diamantes: 250, ouro: 60000 } },
    { dia: 6, texto: 'Vença 150 lutas', condicao: { tipo: 'vitorias', min: 150 }, recompensa: { diamantes: 250, ouro: 70000 } },
    { dia: 7, texto: 'Faça login e reivindique a recompensa final', condicao: { tipo: 'login' }, recompensa: { diamantes: 400, ouro: 100000 } },
  ],
  final: { diamantes: 2000, ouro: 250000 },
};

export const CRESCIMENTOS: Readonly<Record<'crescimento7' | 'crescimento14', DefinicaoDoCrescimento>> = { crescimento7: CRESCIMENTO_7, crescimento14: CRESCIMENTO_14 };

// ───────────────────────── Seguir ─────────────────────────
export const DIAMANTES_POR_REDE = 50;
/** O resgate só libera alguns segundos depois de abrir a página da rede (o servidor conta o tempo). */
export const ESPERA_DO_SEGUIR_MS = 8000;
export const REDES_DO_SEGUIR = ['discord', 'youtube', 'instagram'] as const;
export type RedeDoSeguir = (typeof REDES_DO_SEGUIR)[number];
export const ehRedeDoSeguir = (v: unknown): v is RedeDoSeguir => typeof v === 'string' && (REDES_DO_SEGUIR as readonly string[]).includes(v);
export const REDES_DO_SEGUIR_INFO: Readonly<Record<RedeDoSeguir, { nome: string; url: string }>> = Object.fromEntries(
  REDES_DO_SEGUIR.map((id) => {
    const r = REDES_SOCIAIS.find((x) => x.id === id);
    return [id, { nome: r?.nome ?? id, url: r?.url ?? '' }];
  })
) as Record<RedeDoSeguir, { nome: string; url: string }>;
