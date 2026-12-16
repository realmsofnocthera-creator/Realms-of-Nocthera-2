/**
 * "Reduzir movimento": vale o pedido do aparelho (prefers-reduced-motion) OU a escolha do jogador em Configurações.
 * A escolha fica só neste aparelho (localStorage) e liga o atributo `data-reduzir-movimento` no <html>, que o CSS global usa para parar animações.
 */
const CHAVE = 'nocthera:reduzir-movimento';
export const EVENTO_DE_MOVIMENTO = 'nocthera:movimento';

export function preferenciaDeMovimento(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(CHAVE) === '1';
  } catch {
    return false;
  }
}

export function aplicarMovimentoNoDocumento(): void {
  if (typeof document === 'undefined') return;
  if (preferenciaDeMovimento()) document.documentElement.setAttribute('data-reduzir-movimento', '');
  else document.documentElement.removeAttribute('data-reduzir-movimento');
}

export function definirReduzirMovimento(ligado: boolean): void {
  try {
    if (ligado) window.localStorage.setItem(CHAVE, '1');
    else window.localStorage.removeItem(CHAVE);
  } catch {
    // sem armazenamento: vale só até recarregar
  }
  aplicarMovimentoNoDocumento();
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EVENTO_DE_MOVIMENTO));
}

/** Vale parar animações e vídeos de efeito? (o aparelho pediu, ou o jogador escolheu) */
export function reduzirMovimento(): boolean {
  if (typeof window === 'undefined') return false;
  const aparelho = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return aparelho || preferenciaDeMovimento();
}
