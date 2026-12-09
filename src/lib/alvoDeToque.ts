/**
 * Área de toque mínima de 44 px (WCAG 2.5.5 e o guia da Apple) sem mudar o desenho: um pseudo-elemento invisível que cresce até 44 x 44
 * em volta de um botão menor. Os percentuais do `inset` são da largura (esquerda/direita) e da altura (cima/baixo) do próprio botão, então
 * `(100% - 44px) / 2` é negativo só quando o botão é menor que 44 px. O botão precisa ter posição (`relative` ou `absolute`). BUG-UI-03.
 */
export const ALVO_DE_TOQUE = "before:absolute before:content-[''] before:inset-[min(0px,calc((100%_-_44px)/2))]";

/** O mesmo, com uma folga extra (em cqw) para as setas do livro, que já tinham a área de toque crescida. */
export const ALVO_DE_TOQUE_DA_SETA = "before:absolute before:content-[''] before:inset-[min(-1.6cqw,calc((100%_-_44px)/2))]";
