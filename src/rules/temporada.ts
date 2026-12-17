/**
 * A Temporada (decidido pelo Yuri em 17/12/2026): duas mecânicas. A **Temporada** reúne todo o conteúdo do período
 * (minigames, modos novos, lojas e o que mais vier); o **Passe de temporada** (60 níveis, versão Free e Premium) é outra
 * mecânica, que vem depois. Aqui fica só a definição; datas e conteúdo de cada parte ainda são decisões do Yuri
 * ("proposta, a confirmar").
 */
export interface SecaoDaTemporada {
  id: 'minigames' | 'modos' | 'loja' | 'passe';
  nome: string;
  apoio: string;
  /** Ainda não construída: aparece travada ("Em breve"). */
  emBreve: boolean;
}

export interface TemporadaDefinida {
  id: string;
  numero: number;
  nome: string;
  /** ISO. Sem data (null) = a temporada ainda não tem início/fim marcados. */
  inicio: string | null;
  fim: string | null;
  secoes: readonly SecaoDaTemporada[];
}

export const TEMPORADA_ATUAL: TemporadaDefinida = {
  id: 'convergencia-draconica',
  numero: 1,
  nome: 'Convergência Dracônica',
  inicio: null,
  fim: null,
  secoes: [
    { id: 'minigames', nome: 'Minigames', apoio: 'Desafios que só existem nesta temporada', emBreve: true },
    { id: 'modos', nome: 'Modos da temporada', apoio: 'Modos novos, com recompensas próprias', emBreve: true },
    { id: 'loja', nome: 'Loja da temporada', apoio: 'Itens e cosméticos do período', emBreve: true },
    { id: 'passe', nome: 'Passe de temporada', apoio: '60 níveis, versão Free e Premium', emBreve: true },
  ],
};

/** A temporada está no ar? (Sem datas marcadas, ainda não.) */
export function temporadaAberta(t: TemporadaDefinida, agora: Date): boolean {
  if (!t.inicio || !t.fim) return false;
  const ms = agora.getTime();
  return ms >= new Date(t.inicio).getTime() && ms < new Date(t.fim).getTime();
}

/** Dias que faltam para o fim (arredondado para cima), ou null se não está no ar. */
export function diasParaOFimDaTemporada(t: TemporadaDefinida, agora: Date): number | null {
  if (!temporadaAberta(t, agora) || !t.fim) return null;
  return Math.ceil((new Date(t.fim).getTime() - agora.getTime()) / 86_400_000);
}
