/**
 * A Temporada (decidido pelo Yuri em 17/12/2026): duas mecânicas. A **Temporada** reúne todo o conteúdo do período
 * (minigames, modos novos, lojas e o que mais vier); o **Passe de temporada** (60 níveis, versão Free e Premium) é outra
 * mecânica, que vem depois. Aqui fica a definição: as datas e os pontos do cenário (cada um é um modo). Horários de
 * Brasília (UTC-3).
 */
export type TipoDoPonto = 'minigame' | 'gacha' | 'checkin' | 'boss' | 'loja' | 'cacada';

export interface PontoDaTemporada {
  id: string;
  nome: string;
  tipo: TipoDoPonto;
  descricao: string;
  /** ISO. Quando o ponto abre. `null` = data ainda não definida. */
  liberaEm: string | null;
  /** O modo já foi construído? Enquanto não, o ponto abre mas mostra "Em construção". */
  construido: boolean;
}

export interface TemporadaDefinida {
  id: string;
  numero: number;
  nome: string;
  /** ISO. */
  inicio: string | null;
  fim: string | null;
  pontos: readonly PontoDaTemporada[];
}

export const ROTULO_DO_TIPO: Readonly<Record<TipoDoPonto, string>> = {
  minigame: 'Minigame',
  gacha: 'Gacha',
  checkin: 'Check-in',
  boss: 'Boss',
  loja: 'Loja',
  cacada: 'Caçada',
};

/** Temporada 0: Convergência Dracônica, de 27/12/2026 20:00 a 20/01/2027 00:00 (Brasília). */
export const TEMPORADA_ATUAL: TemporadaDefinida = {
  id: 'convergencia-draconica',
  numero: 0,
  nome: 'Convergência Dracônica',
  inicio: '2026-12-27T20:00:00-03:00',
  fim: '2027-01-20T00:00:00-03:00',
  pontos: [
    { id: 'oraculo', nome: 'Oráculo das duas almas', tipo: 'minigame', descricao: 'Minigame da temporada.', liberaEm: '2027-01-04T00:00:00-03:00', construido: false },
    { id: 'desejo', nome: 'Desejo por tempo limitado', tipo: 'gacha', descricao: 'Gacha para conseguir uma skin divina exclusiva, cartas únicas e outras recompensas.', liberaEm: '2026-12-27T20:00:00-03:00', construido: false },
    { id: 'presentes', nome: 'Presentes da Convergência', tipo: 'checkin', descricao: 'Check-in diário de 14 dias, com recompensas diversas e tickets do gacha Desejo por tempo limitado.', liberaEm: '2026-12-27T20:00:00-03:00', construido: false },
    { id: 'divergencia', nome: 'Divergência maligna', tipo: 'boss', descricao: 'Boss battles a cada 3 dias, que recompensam o pódio de maior dano. Dá para escolher até dois buffs aleatórios por dia, conforme o Boss; cada Boss tem uma fraqueza e uma mecânica única.', liberaEm: '2026-12-27T20:00:00-03:00', construido: false },
    { id: 'abismo', nome: 'Abismo', tipo: 'loja', descricao: 'Loja especial com itens do evento, que dão itens diversos (emblemas, tickets do gacha e mais).', liberaEm: '2026-12-27T20:00:00-03:00', construido: false },
    { id: 'cacada-ancestral', nome: 'Caçada do Dragão Ancestral', tipo: 'cacada', descricao: 'Kaldrun, o Dragão Ancião, em 7 dificuldades (6★ a 12★), com materiais e equipamentos próprios.', liberaEm: '2026-12-27T20:00:00-03:00', construido: true },
    { id: 'cacada-demoniaco', nome: 'Caçada do Dragão Demoníaco', tipo: 'cacada', descricao: 'O Devorador de Essência, o Dragão Demoníaco, em 7 dificuldades (6★ a 12★), com materiais e equipamentos próprios.', liberaEm: '2026-12-27T20:00:00-03:00', construido: true },
  ],
};

const ms = (iso: string | null) => (iso ? new Date(iso).getTime() : null);

/** A temporada está no ar? */
export function temporadaAberta(t: TemporadaDefinida, agora: Date): boolean {
  const i = ms(t.inicio);
  const f = ms(t.fim);
  if (i === null || f === null) return false;
  return agora.getTime() >= i && agora.getTime() < f;
}

/** Dias que faltam para o fim (arredondado para cima), ou null se não está no ar. */
export function diasParaOFimDaTemporada(t: TemporadaDefinida, agora: Date): number | null {
  const f = ms(t.fim);
  if (!temporadaAberta(t, agora) || f === null) return null;
  return Math.ceil((f - agora.getTime()) / 86_400_000);
}

export type SituacaoDoPonto = 'antes-da-temporada' | 'sem-data' | 'bloqueado' | 'em-construcao' | 'aberto' | 'encerrada';

/**
 * Em que pé está um ponto. Só a temporada no ar e a data do ponto já passada o abrem; sem data definida fica `sem-data`;
 * aberto mas ainda sem o modo pronto é `em-construcao`.
 */
export function situacaoDoPonto(t: TemporadaDefinida, p: PontoDaTemporada, agora: Date): SituacaoDoPonto {
  const i = ms(t.inicio);
  const f = ms(t.fim);
  if (f !== null && agora.getTime() >= f) return 'encerrada';
  if (i !== null && agora.getTime() < i) return 'antes-da-temporada';
  const l = ms(p.liberaEm);
  if (l === null) return 'sem-data';
  if (agora.getTime() < l) return 'bloqueado';
  return p.construido ? 'aberto' : 'em-construcao';
}
