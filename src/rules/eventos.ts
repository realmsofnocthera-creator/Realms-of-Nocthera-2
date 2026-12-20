import type { BauDeEscolhaTipo } from '@/rules/arenaRanqueada';
import type { SelosDoJogador } from '@/rules/colecionaveis';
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
  { id: 'recrutamento', nome: 'Evento de Recrutamento (infinito)', construido: true, permanente: true },
  { id: 'gastos', nome: 'Evento de Gastos', construido: true, permanente: false },
  { id: 'escada', nome: 'Escada do Crescimento', construido: true, permanente: true },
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
    { dia: 1, texto: 'Faça login no jogo', condicao: { tipo: 'login' }, recompensa: { diamantes: 30, ouro: 3000 } },
    { dia: 2, texto: 'Chegue ao nível 5', condicao: { tipo: 'nivel', min: 5 }, recompensa: { diamantes: 30, ouro: 4500 } },
    { dia: 3, texto: 'Vença 5 lutas', condicao: { tipo: 'vitorias', min: 5 }, recompensa: { diamantes: 45, ouro: 6000 } },
    { dia: 4, texto: 'Forje 1 arma', condicao: { tipo: 'armasForjadas', min: 1 }, recompensa: { diamantes: 45, ouro: 7500 } },
    { dia: 5, texto: 'Chegue ao 3º andar da Torre', condicao: { tipo: 'torre', min: 3 }, recompensa: { diamantes: 60, ouro: 9000 } },
    { dia: 6, texto: 'Vença 20 lutas', condicao: { tipo: 'vitorias', min: 20 }, recompensa: { diamantes: 60, ouro: 12000 } },
    { dia: 7, texto: 'Faça login e reivindique a recompensa final', condicao: { tipo: 'login' }, recompensa: { diamantes: 90, ouro: 15000 } },
  ],
  final: { diamantes: 300, ouro: 30000 },
};

export const CRESCIMENTO_14: DefinicaoDoCrescimento = {
  id: 'crescimento14',
  nome: 'Crescimento de 14 dias',
  inicioNoDia: 7,
  dias: 7,
  missoes: [
    { dia: 1, texto: 'Chegue ao nível 15', condicao: { tipo: 'nivel', min: 15 }, recompensa: { diamantes: 45, ouro: 9000 } },
    { dia: 2, texto: 'Vença 60 lutas', condicao: { tipo: 'vitorias', min: 60 }, recompensa: { diamantes: 45, ouro: 10500 } },
    { dia: 3, texto: 'Chegue ao 8º andar da Torre', condicao: { tipo: 'torre', min: 8 }, recompensa: { diamantes: 60, ouro: 12000 } },
    { dia: 4, texto: 'Forje 3 armas', condicao: { tipo: 'armasForjadas', min: 3 }, recompensa: { diamantes: 60, ouro: 15000 } },
    { dia: 5, texto: 'Chegue ao nível 22', condicao: { tipo: 'nivel', min: 22 }, recompensa: { diamantes: 75, ouro: 18000 } },
    { dia: 6, texto: 'Vença 150 lutas', condicao: { tipo: 'vitorias', min: 150 }, recompensa: { diamantes: 75, ouro: 21000 } },
    { dia: 7, texto: 'Faça login e reivindique a recompensa final', condicao: { tipo: 'login' }, recompensa: { diamantes: 120, ouro: 30000 } },
  ],
  final: { diamantes: 600, ouro: 75000 },
};

export const CRESCIMENTOS: Readonly<Record<'crescimento7' | 'crescimento14', DefinicaoDoCrescimento>> = { crescimento7: CRESCIMENTO_7, crescimento14: CRESCIMENTO_14 };

// ───────────────────────── Seguir ─────────────────────────
export const DIAMANTES_POR_REDE = 50;
/** O resgate só libera alguns segundos depois de abrir a página da rede (o servidor conta o tempo). */
export const ESPERA_DO_SEGUIR_MS = 8000;
export const REDES_DO_SEGUIR = ['whatsapp', 'tiktok', 'instagram'] as const;
export type RedeDoSeguir = (typeof REDES_DO_SEGUIR)[number];
export const ehRedeDoSeguir = (v: unknown): v is RedeDoSeguir => typeof v === 'string' && (REDES_DO_SEGUIR as readonly string[]).includes(v);
export const REDES_DO_SEGUIR_INFO: Readonly<Record<RedeDoSeguir, { nome: string; url: string }>> = Object.fromEntries(
  REDES_DO_SEGUIR.map((id) => {
    const r = REDES_SOCIAIS.find((x) => x.id === id);
    return [id, { nome: r?.nome ?? id, url: r?.url ?? '' }];
  })
) as Record<RedeDoSeguir, { nome: string; url: string }>;

// ───────────────────────── Recrutamento (infinito) ─────────────────────────
// PROPOSTA, a confirmar pelo Yuri. Valores já reduzidos a pedido dele (19/12/2026).
/** Quem digita o código só vale se a conta for nova (até este dia da conta). */
export const DIAS_PARA_USAR_CODIGO = 7;
/** O recrutado só conta para quem recruta (prêmio, marcos e pódio) quando chega a este nível (decidido pelo Yuri em 19/12/2026). */
export const NIVEL_PARA_CONTAR_RECRUTADO = 5;
/** Quem usa o código ganha (na hora). */
export const RECOMPENSA_DE_QUEM_ENTRA: RecompensaDeEvento = { diamantes: 30, ouro: 3000 };
/** Quem recruta ganha a cada recrutado (direto na hora). */
export const RECOMPENSA_POR_RECRUTADO: RecompensaDeEvento = { diamantes: 20 };
/** Marcas de recrutados: o prêmio sai com o botão Resgatar. */
export const MARCOS_DO_RECRUTAMENTO: ReadonlyArray<{ recrutados: number; recompensa: RecompensaDeEvento }> = [
  { recrutados: 5, recompensa: { diamantes: 50 } },
  { recrutados: 10, recompensa: { diamantes: 120, ouro: 10000 } },
  { recrutados: 25, recompensa: { diamantes: 300, ouro: 25000 } },
  { recrutados: 50, recompensa: { diamantes: 600, ouro: 50000 } },
  { recrutados: 100, recompensa: { diamantes: 1200, ouro: 100000 } },
];
/** Pódio do mês (reseta todo mês, Brasília): o prêmio do mês anterior é resgatado no mês seguinte. */
export const PREMIOS_DO_PODIO: readonly RecompensaDeEvento[] = [{ diamantes: 500, ouro: 50000 }, { diamantes: 300, ouro: 30000 }, { diamantes: 150, ouro: 15000 }];
/** Extras do 1º lugar do pódio (pedido do Yuri em 19/12/2026; a quantidade de emblemas é proposta): a Caixa de Emblemas Míticos e 20 Pós Prismáticos (material das gemas). */
export const EMBLEMAS_MITICOS_DO_PRIMEIRO = 3;
export const MATERIAL_EXTRA_DO_PRIMEIRO = { id: 'po-prismatico', quantidade: 20 } as const;
export const TAMANHO_DO_PODIO_EXIBIDO = 10;

const ALFABETO_DO_CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
/** NOCT-XXXX-XXXX (sem letras e números que se confundem). `sorteio` devolve 0 a 1. */
export function gerarCodigoDeRecrutamento(sorteio: () => number = Math.random): string {
  const bloco = () => Array.from({ length: 4 }, () => ALFABETO_DO_CODIGO[Math.floor(sorteio() * ALFABETO_DO_CODIGO.length)]).join('');
  return `NOCT-${bloco()}-${bloco()}`;
}
/** Tira espaços e traços e põe em maiúsculas; devolve null se não tiver o formato do código. */
export function normalizarCodigoDeRecrutamento(bruto: unknown): string | null {
  if (typeof bruto !== 'string') return null;
  const limpo = bruto.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const m = /^NOCT([A-Z0-9]{4})([A-Z0-9]{4})$/.exec(limpo);
  return m ? `NOCT-${m[1]}-${m[2]}` : null;
}

// ───────────────────────── Gastos (mensal) ─────────────────────────
// PROPOSTA, a confirmar pelo Yuri (19/12/2026). Pontos vêm das compras pagas na Loja Premium; o evento zera todo mês (Brasília).
/** Pontos por R$ 1,00 de compra paga (as compras estornadas descontam). */
export const CENTAVOS_POR_PONTO = 100;
export const pontosDaCompra = (centavos: number) => Math.floor(Math.max(0, centavos) / CENTAVOS_POR_PONTO);

export interface RecompensaDeGastos extends RecompensaDeEvento {
  /** Materiais do inventário: id → quantidade. */
  materiais?: Record<string, number>;
  /** Baús de escolha (abrem na aba VIP da Loja): tipo → quantidade. */
  baus?: Partial<Record<BauDeEscolhaTipo, number>>;
  /** Selos de busca (Encantado, Eternidade, Origem...). */
  selos?: SelosDoJogador;
}

/** As faixas por gasto total no mês (em reais). Acumulam: quem chega à de R$ 250 já recebeu as anteriores. Só Diamantes, ouro e materiais das gemas (nada que dê poder de combate direto). */
export const FAIXAS_DE_GASTOS: ReadonlyArray<{ reais: number; recompensa: RecompensaDeGastos }> = [
  { reais: 30, recompensa: { diamantes: 60, ouro: 20000 } },
  { reais: 60, recompensa: { diamantes: 150, materiais: { 'po-prismatico': 10 } } },
  { reais: 120, recompensa: { diamantes: 330, materiais: { 'po-prismatico': 30, 'selo-de-fixacao': 2 } } },
  { reais: 250, recompensa: { diamantes: 700, materiais: { 'po-prismatico': 60, 'selo-de-fixacao': 5 } } },
  { reais: 500, recompensa: { diamantes: 1500, materiais: { 'po-prismatico': 120, 'selo-de-fixacao': 10 } } },
  { reais: 1000, recompensa: { diamantes: 3200, materiais: { 'po-prismatico': 250, 'selo-de-fixacao': 20 } } },
  { reais: 2000, recompensa: { diamantes: 7000, materiais: { 'po-prismatico': 500, 'selo-de-fixacao': 40 } } },
];

/** A loja do evento: troca pontos por itens (com limite por mês). */
export interface ItemDaLojaDeGastos {
  id: string;
  nome: string;
  custo: number;
  limiteNoMes: number;
  recompensa: RecompensaDeGastos;
}
export const LOJA_DE_GASTOS: readonly ItemDaLojaDeGastos[] = [
  { id: 'ouro', nome: 'Bolsa de ouro', custo: 5, limiteNoMes: 20, recompensa: { ouro: 5000 } },
  { id: 'po', nome: 'Pó Prismático ×10', custo: 10, limiteNoMes: 10, recompensa: { materiais: { 'po-prismatico': 10 } } },
  { id: 'selo', nome: 'Selo de Fixação', custo: 15, limiteNoMes: 10, recompensa: { materiais: { 'selo-de-fixacao': 1 } } },
  { id: 'diamantes', nome: 'Diamantes ×100', custo: 25, limiteNoMes: 10, recompensa: { diamantes: 100 } },
  // Propostas do Claude (19/12/2026, a confirmar): mais três itens.
  { id: 'bruta', nome: 'Gema Bruta ×5', custo: 10, limiteNoMes: 10, recompensa: { materiais: { 'gema-bruta': 5 } } },
  { id: 'perfeita', nome: 'Gema Bruta Perfeita ×3', custo: 30, limiteNoMes: 5, recompensa: { materiais: { 'gema-bruta-perfeita': 3 } } },
  { id: 'diamantes500', nome: 'Diamantes ×500', custo: 100, limiteNoMes: 2, recompensa: { diamantes: 500 } },
  // Escolhas (decididas pelo Yuri em 19/12/2026): mítico 50 pontos, divino 150. Cartas e emblemas não têm a raridade Divino.
  { id: 'cartaMitica', nome: 'Escolha de carta mítica', custo: 50, limiteNoMes: 3, recompensa: { baus: { cartaMitica: 1 } } },
  { id: 'emblemaMitico', nome: 'Escolha de emblema mítico', custo: 50, limiteNoMes: 3, recompensa: { baus: { emblemaMitico: 1 } } },
  { id: 'gemaMitica', nome: 'Escolha de gema mítica', custo: 50, limiteNoMes: 3, recompensa: { baus: { gemaMitica: 1 } } },
  { id: 'gemaDivina', nome: 'Escolha de gema divina', custo: 150, limiteNoMes: 1, recompensa: { baus: { gemaDivina: 1 } } },
];
