/** Textos de apresentação da História (só formatação; nada de regra). */

/** "Edran", "Edran e Wren", "Edran, Wren e Maren". */
export function listaDeNomes(nomes: readonly string[]): string {
  if (nomes.length <= 1) return nomes[0] ?? '';
  return `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`;
}

/** "Edran vai se lembrar disso." / "Edran e Wren vão se lembrar disso." (E8: concordância). */
export function quemVaiLembrar(nomes: readonly string[], doQue = 'disso'): string {
  return `${listaDeNomes(nomes)} ${nomes.length > 1 ? 'vão' : 'vai'} se lembrar ${doQue}.`;
}
