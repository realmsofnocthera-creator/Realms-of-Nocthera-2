import { diasEntre, somarDias } from './passes';
import { EXPANSOES_DA_MOCHILA, VAGA_EXTRA_DE_EXPEDICAO, type PacoteDaMochila } from './lojaPaga';
import { PACOTES_DA_MOCHILA_MAXIMOS } from './vip';
import { VAGAS_DE_EXPEDICAO, VAGAS_MAXIMAS_DE_EXPEDICAO } from './expedicao';

/**
 * As utilidades da Loja Premium (14/12/2026): a Vaga Extra de Expedição e a Expansão da Mochila. Regras puras; o servidor aplica.
 * Os dias são strings AAAA-MM-DD de Brasília, como nos Passes.
 */

export const pacoteDaMochila = (id: unknown): PacoteDaMochila | undefined => EXPANSOES_DA_MOCHILA.find((p) => p.id === id);
export const ehVagaExtraDeExpedicao = (id: unknown) => id === VAGA_EXTRA_DE_EXPEDICAO.id;

/** O próximo pacote da Expansão da Mochila (null se os 10 já foram comprados). Cada um só se compra depois do anterior. */
export const proximaExpansaoDaMochila = (comprados: number | undefined): PacoteDaMochila | null => EXPANSOES_DA_MOCHILA[Math.min(PACOTES_DA_MOCHILA_MAXIMOS, comprados ?? 0)] ?? null;

/** A Vaga Extra vale hoje? (`ate` é o último dia em que ela vale.) */
export const vagaExtraAtiva = (ate: string | undefined, hoje: string): boolean => !!ate && hoje <= ate;
export const diasRestantesDaVagaExtra = (ate: string | undefined, hoje: string) => (vagaExtraAtiva(ate, hoje) ? diasEntre(hoje, ate!) + 1 : 0);

/** As vagas de expedição: 3 + as da maestria, mais 1 da Vaga Extra, até o limite de 5. */
export const vagasDeExpedicao = (vagasDaMaestria: number, vagaExtra: boolean) => Math.min(VAGAS_MAXIMAS_DE_EXPEDICAO, VAGAS_DE_EXPEDICAO + vagasDaMaestria + (vagaExtra ? 1 : 0));

/** Já está no limite (a maestria sozinha dá as 5 vagas), então a Vaga Extra não serviria para nada. */
export const vagaExtraInutil = (vagasDaMaestria: number) => VAGAS_DE_EXPEDICAO + vagasDaMaestria >= VAGAS_MAXIMAS_DE_EXPEDICAO;

/** O que uma compra feita hoje acrescenta: 30 dias depois do fim, se a Vaga Extra ainda vale; senão a partir de hoje. */
export function janelaDaVagaExtra(ate: string | undefined, hoje: string): { desde: string; ate: string } {
  const desde = vagaExtraAtiva(ate, hoje) ? somarDias(ate!, 1) : hoje;
  return { desde, ate: somarDias(desde, VAGA_EXTRA_DE_EXPEDICAO.duracaoEmDias - 1) };
}

/**
 * Desfaz uma compra estornada: tira os 30 dias do fim. Se o que sobra acaba antes do dia da compra, a Vaga Extra não valia
 * antes dela e some (undefined).
 */
export function semAJanelaDaVagaExtra(ate: string | undefined, diaDaCompra: string): string | undefined {
  if (!ate) return undefined;
  const novo = somarDias(ate, -VAGA_EXTRA_DE_EXPEDICAO.duracaoEmDias);
  return novo < diaDaCompra ? undefined : novo;
}
