import type { MonsterDefinition } from '@/rules/monsters';
import { NIVEL_DA_TORRE_INVERTIDA, TORRE_INVERTIDA } from '@/rules/torreInvertida';
import { DADOS_CACADA_MAP } from '@/rules/cacada';
import { CHEFES_DA_TORRE_INVERTIDA, CHEFES_DA_TORRE_INVERTIDA_DADOS } from '@/rules/chefesDaTorreInvertida';
import { escalarMonstro, estrelasDoAndar, monstrosPorEstrela } from './labirinto';

/**
 * Torre Invertida: regras puras (sem banco). Uma luta por andar, o mesmo monstro para todo mundo, sem voltar e sem limite diário;
 * Vida e Sobreescudo voltam ao máximo a cada andar; derrota só perde a luta; cada recompensa vem uma única vez (como a Torre Celestial).
 */

export const ehAndarDeChefeInvertido = (andar: number): boolean => andar > 0 && andar % TORRE_INVERTIDA.andaresPorChefe === 0;

/** O andar que o personagem enfrenta agora: o seguinte ao mais fundo que ele já venceu. */
export const andarAtualInvertido = (andarVencido: number | undefined): number => Math.max(0, Math.floor(andarVencido ?? 0)) + 1;

export function conferirEntradaInvertida(nivel: number, andarVencido: number | undefined): { ok: true; andar: number } | { ok: false; motivo: 'nivelInsuficiente' | 'torreCompleta' } {
  if (nivel < NIVEL_DA_TORRE_INVERTIDA) return { ok: false, motivo: 'nivelInsuficiente' };
  const andar = andarAtualInvertido(andarVencido);
  return andar > TORRE_INVERTIDA.andares ? { ok: false, motivo: 'torreCompleta' } : { ok: true, andar };
}

/** Multiplicador de vida e ataque: linear do −1 ao −99; o −100 é o chefe final. */
export function escalaDoAndarInvertido(andar: number): number {
  const { escala, andares } = TORRE_INVERTIDA;
  if (andar >= andares) return escala.chefeFinal;
  const passos = Math.max(1, andares - 2);
  return escala.primeiro + ((escala.ultimoComum - escala.primeiro) * (Math.max(1, andar) - 1)) / passos;
}

/** O número do chefe (1 a 10) de um andar de chefe. */
const numeroDoChefe = (andar: number): number => andar / TORRE_INVERTIDA.andaresPorChefe;

/** O monstro-base do andar: sorteio fixo pelo número do andar entre os da faixa de estrelas (10★ no começo, 12★ no fim). Os 10 chefes são únicos da Torre (`CHEFES_DA_TORRE_INVERTIDA`); os andares comuns usam o bestiário sem os chefes-chave. */
export function monstroBaseDoAndarInvertido(andar: number): MonsterDefinition {
  if (ehAndarDeChefeInvertido(andar)) return CHEFES_DA_TORRE_INVERTIDA[numeroDoChefe(andar) - 1];
  const [de, ate] = estrelasDoAndar(andar, TORRE_INVERTIDA.andares);
  const todos = monstrosPorEstrela(de, ate);
  const lista = todos.filter((m) => !m.chefe).length > 0 ? todos.filter((m) => !m.chefe) : todos;
  return lista[(andar * 7 + Math.floor(andar / 10)) % lista.length];
}

/** O monstro da luta do andar, já escalado. O chefe é Enfurecido e um pouco mais forte. */
export function montarMonstroDaTorreInvertida(andar: number): MonsterDefinition {
  const chefe = ehAndarDeChefeInvertido(andar);
  const base = monstroBaseDoAndarInvertido(andar);
  const escala = escalaDoAndarInvertido(andar) * (chefe && andar < TORRE_INVERTIDA.andares ? TORRE_INVERTIDA.bonusDoChefe : 1);
  const escalado = escalarMonstro(base, escala, false);
  return { ...escalado, xpConcedido: 0, ouroConcedido: { min: 0, max: 0 }, ...(chefe ? { chefe: true, enfurecido: true } : {}) };
}

/** A estrela do monstro do andar (10 a 12), para o fundo e o título da luta. */
export function estrelaDoAndarInvertido(andar: number): number {
  const id = monstroBaseDoAndarInvertido(andar).id;
  return CHEFES_DA_TORRE_INVERTIDA_DADOS.find((d) => d.id === id)?.estrela ?? DADOS_CACADA_MAP[id]?.estrela ?? 10;
}

export interface RecompensaInvertida {
  /** Pontos da Árvore: 1 nos andares de `andaresComPontoDaArvore` (6 no total). Dependem de a Árvore aceitar pontos de fonte extra. */
  pontosDaArvore: number;
  xp: number;
  ouro: number;
}

export function recompensaDoAndarInvertido(andar: number): RecompensaInvertida {
  if (andar < 1 || andar > TORRE_INVERTIDA.andares) return { pontosDaArvore: 0, xp: 0, ouro: 0 };
  const mult = ehAndarDeChefeInvertido(andar) ? TORRE_INVERTIDA.multiplicadorDoChefe : 1;
  return {
    pontosDaArvore: (TORRE_INVERTIDA.andaresComPontoDaArvore as readonly number[]).includes(andar) ? 1 : 0,
    xp: TORRE_INVERTIDA.xpPorAndar * mult,
    ouro: (TORRE_INVERTIDA.ouroBasePorAndar + TORRE_INVERTIDA.ouroPorAndar * andar) * mult,
  };
}

/** Total de pontos da Árvore até um andar vencido (0 a 6). */
export const pontosDaArvoreAteOAndar = (andarVencido: number): number => TORRE_INVERTIDA.andaresComPontoDaArvore.filter((a) => a <= andarVencido).length;
