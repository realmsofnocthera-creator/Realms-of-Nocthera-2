import type { MonsterDefinition } from '@/rules/monsters';
import { ESTRELA_DO_CHEFE_DA_TORRE_INVERTIDA, NIVEL_DA_TORRE_INVERTIDA, TORRE_INVERTIDA } from '@/rules/torreInvertida';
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

/** O monstro-base do andar: sorteio fixo pelo número do andar entre os da faixa de estrelas (10★ no começo, 12★ no fim). Os chefes-chave da Caçada ficam para os andares de chefe. */
export function monstroBaseDoAndarInvertido(andar: number): MonsterDefinition {
  if (ehAndarDeChefeInvertido(andar)) {
    const estrela = ESTRELA_DO_CHEFE_DA_TORRE_INVERTIDA[numeroDoChefe(andar) - 1];
    const todos = monstrosPorEstrela(estrela, estrela);
    const lista = todos.filter((m) => m.chefe).length > 0 ? todos.filter((m) => m.chefe) : todos;
    return lista[(numeroDoChefe(andar) - 1) % lista.length];
  }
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

export interface RecompensaInvertida {
  /** O monstro cujos materiais o andar de chefe solta (proposta: a Torre paga o material 10★ do chefe derrotado). */
  materiaisDoMonstro?: string;
  /** Pontos da Árvore: 1 a cada 25 andares. Dependem de a Árvore aceitar pontos de fonte extra (hoje só há os do nível). */
  pontosDaArvore: number;
}

export function recompensaDoAndarInvertido(andar: number): RecompensaInvertida {
  const pontos = andar > 0 && andar <= TORRE_INVERTIDA.andares && andar % TORRE_INVERTIDA.andaresPorPontoDaArvore === 0 ? 1 : 0;
  return { ...(ehAndarDeChefeInvertido(andar) ? { materiaisDoMonstro: monstroBaseDoAndarInvertido(andar).id } : {}), pontosDaArvore: pontos };
}

/** Total de pontos da Árvore até um andar vencido (0 a 4). */
export const pontosDaArvoreAteOAndar = (andarVencido: number): number => Math.min(4, Math.floor(Math.max(0, andarVencido) / TORRE_INVERTIDA.andaresPorPontoDaArvore));
