import { textoDaRecompensaDeGastos } from '@/game/eventos';
import { EXTRAS_DA_ESCADA, extrasDaPosicao, PREMIO_DA_ESCADA, premioDaPosicao, type MarcoDaEscada } from '@/rules/escada';

/** O que a tela mostra do prêmio de um marco: Diamantes e os extras (em texto) do pódio e do 4º ao 100º. */
export interface PremioDoMarcoNaTela {
  podio: readonly [number, number, number];
  resto: number;
  extrasPodio: string;
  extrasResto: string;
}

export function premioDoMarcoNaTela(marco: Pick<MarcoDaEscada, 'grau' | 'peso'>): PremioDoMarcoNaTela {
  const e = EXTRAS_DA_ESCADA[marco.grau][marco.peso];
  return { ...PREMIO_DA_ESCADA[marco.peso], extrasPodio: textoDaRecompensaDeGastos(e.podio), extrasResto: textoDaRecompensaDeGastos(e.resto) };
}

/** O prêmio completo de quem chegou na posição (Diamantes e extras), e o texto dos extras. */
export function premioDaPosicaoCompleto(marco: Pick<MarcoDaEscada, 'grau' | 'peso'>, posicao: number) {
  const extras = extrasDaPosicao(marco, posicao);
  return { diamantes: premioDaPosicao(marco.peso, posicao), extras, textoDosExtras: textoDaRecompensaDeGastos(extras) };
}
