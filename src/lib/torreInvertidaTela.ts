import type { CharacterDocument } from '@/server/characterService';
import {
  andarAtualInvertido,
  conferirEntradaInvertida,
  ehAndarDeChefeInvertido,
  estrelaDoAndarInvertido,
  monstroBaseDoAndarInvertido,
  recompensaDoAndarInvertido,
} from '@/game/torreInvertida';
import { NIVEL_DA_TORRE_INVERTIDA, TORRE_INVERTIDA } from '@/rules/torreInvertida';
import { TEXTOS_DA_TORRE_INVERTIDA as T } from '@/rules/textosDaTorreInvertida';

/** Lógica da tela da Torre Invertida (andar atual, recompensas, próximo chefe e próximo ponto da Árvore), sem React. */

type Personagem = Pick<CharacterDocument, 'nivel' | 'torreInvertidaAndar' | 'arvorePontosExtras'>;

export interface RecompensaInvertidaTela {
  xp: number;
  ouro: number;
  pontoDaArvore: boolean;
}

export interface TorreInvertidaTela {
  /** O andar que o personagem enfrenta agora (1 a 100); null quando a Torre está completa. */
  andar: number | null;
  vencidos: number;
  completa: boolean;
  bloqueio: string | null;
  nome: string | null;
  monstroId: string | null;
  chefe: boolean;
  estrela: number | null;
  recompensa: RecompensaInvertidaTela | null;
  proximoChefe: { andar: number; nome: string; faltam: number } | null;
  proximoPonto: { andar: number; faltam: number } | null;
  pontosGanhos: number;
}

export const recompensaEmTela = (andar: number): RecompensaInvertidaTela => {
  const r = recompensaDoAndarInvertido(andar);
  return { xp: r.xp, ouro: r.ouro, pontoDaArvore: r.pontosDaArvore > 0 };
};

const proximoAndarCom = (de: number, serve: (a: number) => boolean): number | null => {
  for (let a = de; a <= TORRE_INVERTIDA.andares; a++) if (serve(a)) return a;
  return null;
};

export function torreInvertidaDoPersonagem(c: Personagem): TorreInvertidaTela {
  const vencidos = Math.min(TORRE_INVERTIDA.andares, c.torreInvertidaAndar ?? 0);
  const pontosGanhos = Math.min(TORRE_INVERTIDA.andaresComPontoDaArvore.length, c.arvorePontosExtras ?? 0);
  const entrada = conferirEntradaInvertida(c.nivel, c.torreInvertidaAndar);
  if (!entrada.ok && entrada.motivo === 'torreCompleta') {
    return { andar: null, vencidos, completa: true, bloqueio: null, nome: null, monstroId: null, chefe: false, estrela: null, recompensa: null, proximoChefe: null, proximoPonto: null, pontosGanhos };
  }
  const andar = andarAtualInvertido(c.torreInvertidaAndar);
  const monstro = monstroBaseDoAndarInvertido(andar);
  const andarChefe = proximoAndarCom(andar, ehAndarDeChefeInvertido);
  const andarPonto = proximoAndarCom(andar, (a) => recompensaDoAndarInvertido(a).pontosDaArvore > 0);
  return {
    andar,
    vencidos,
    completa: false,
    bloqueio: entrada.ok ? null : T.requerNivel(NIVEL_DA_TORRE_INVERTIDA),
    nome: monstro.nome,
    monstroId: monstro.id,
    chefe: ehAndarDeChefeInvertido(andar),
    estrela: estrelaDoAndarInvertido(andar),
    recompensa: recompensaEmTela(andar),
    proximoChefe: andarChefe ? { andar: andarChefe, nome: monstroBaseDoAndarInvertido(andarChefe).nome, faltam: andarChefe - andar } : null,
    proximoPonto: andarPonto ? { andar: andarPonto, faltam: andarPonto - andar } : null,
    pontosGanhos,
  };
}

export interface AndarDaListaInvertida {
  andar: number;
  chefe: boolean;
  nome: string;
  atual: boolean;
  recompensa: RecompensaInvertidaTela;
}

/** Os andares da lista lateral: o atual e os seguintes (até `quantos`). */
export function andaresDaListaInvertida(atual: number, quantos = 5): AndarDaListaInvertida[] {
  const lista: AndarDaListaInvertida[] = [];
  for (let a = atual; a <= TORRE_INVERTIDA.andares && lista.length < quantos; a++) {
    lista.push({ andar: a, chefe: ehAndarDeChefeInvertido(a), nome: monstroBaseDoAndarInvertido(a).nome, atual: a === atual, recompensa: recompensaEmTela(a) });
  }
  return lista;
}

/** A miniatura de cenário (0 a 5) do andar: uma a cada ~17 andares, mais escura a cada degrau. */
export const cenarioDoAndarInvertido = (andar: number): number => Math.min(5, Math.floor((Math.max(1, andar) - 1) / 17));
