import type { Tradutor } from './tradutor';

/**
 * O tradutor em uso, para os poucos lugares que mexem no texto antes de mostrá-lo (o efeito de máquina de escrever da História, as cores do
 * log de combate) ou que o mostram fora da página (as janelas de confirmação). No resto do jogo a tradução é automática.
 */
let atual: Tradutor | null = null;

export function usarTradutor(t: Tradutor | null): void {
  atual = t;
}

export function traduzir(texto: string): string {
  return atual ? atual.traduzir(texto) : texto;
}
