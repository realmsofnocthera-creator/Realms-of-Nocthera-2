/**
 * Gemas favoritas: ficam guardadas só neste aparelho (localStorage) e servem para a tela de Gemas não deixar derreter sem querer.
 * Sem armazenamento (janela privada, dados bloqueados), a lista fica só na memória da aba.
 */
const CHAVE = 'nocthera:gemas-favoritas';

export function lerFavoritas(): string[] {
  try {
    const bruto = typeof window === 'undefined' ? null : window.localStorage.getItem(CHAVE);
    const lista: unknown = bruto ? JSON.parse(bruto) : [];
    return Array.isArray(lista) ? lista.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function gravarFavoritas(ids: readonly string[]): void {
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify([...ids]));
  } catch {
    /* sem armazenamento: vale só nesta aba */
  }
}

/** Alterna uma gema nos favoritos (função pura, devolve a nova lista). */
export const alternarFavorita = (ids: readonly string[], id: string): string[] => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);

/** As gemas que o derreter em lote pode pegar: livres (não engastadas) e não favoritas. */
export function podeDerreterEmLote(g: { id: string; engastadaEm: string | null }, favoritas: readonly string[]): boolean {
  return !g.engastadaEm && !favoritas.includes(g.id);
}
