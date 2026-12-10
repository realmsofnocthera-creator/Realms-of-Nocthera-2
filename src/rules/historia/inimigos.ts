import type { CategoriaCorporal } from '@/rules/corposMonstros';
import type { Elemento } from '@/rules/elements';

/**
 * Inimigos das lutas da história. Não têm números fixos: o servidor parte do monstro da Caçada da mesma categoria
 * corporal com o nível mais perto do personagem e aplica os multiplicadores (assim a luta acompanha quem joga).
 * Números são **proposta, a confirmar** pelo Yuri. Sem arte própria, a arena mostra a silhueta.
 */
export interface InimigoDaHistoria {
  id: string;
  nome: string;
  categoriaCorporal: CategoriaCorporal;
  elementoAtaque?: Elemento;
  /** Multiplicador da vida do monstro-base. */
  vida: number;
  /** Multiplicador da força e da inteligência do monstro-base. */
  ataque: number;
}

export const INIMIGOS_DA_HISTORIA: readonly InimigoDaHistoria[] = [
  // Cap. VII, P1: o ancião luta para se defender, sem querer matar (muita vida, pouco ataque)
  { id: 'anciao-da-caverna', nome: 'O ancião da Caverna Muda', categoriaCorporal: 'escamoso', elementoAtaque: 'fogo', vida: 1.6, ataque: 0.5 },
];

export const INIMIGOS_DA_HISTORIA_MAP: Readonly<Record<string, InimigoDaHistoria>> = Object.fromEntries(INIMIGOS_DA_HISTORIA.map((i) => [i.id, i]));
