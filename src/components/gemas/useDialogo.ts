import { useEffect, useRef } from 'react';

/**
 * O comportamento de um pop-up acessível: o foco vai para dentro ao abrir (e volta para quem abriu ao fechar), o Esc fecha
 * e o Tab não escapa para a tela de trás. O elemento que recebe `ref` é o pop-up.
 */
export function useDialogo<T extends HTMLElement>(aoFechar: () => void) {
  const ref = useRef<T>(null);
  const fechar = useRef(aoFechar);
  fechar.current = aoFechar;
  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    const no = ref.current;
    const focaveis = () => Array.from(no?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])') ?? []);
    (focaveis()[0] ?? no)?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        fechar.current();
      } else if (e.key === 'Tab') {
        const itens = focaveis();
        if (itens.length === 0) return;
        const primeiro = itens[0];
        const ultimo = itens[itens.length - 1];
        if (e.shiftKey && document.activeElement === primeiro) {
          e.preventDefault();
          ultimo.focus();
        } else if (!e.shiftKey && document.activeElement === ultimo) {
          e.preventDefault();
          primeiro.focus();
        }
      }
    };
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('keydown', tecla);
      antes?.focus?.();
    };
  }, []);
  return ref;
}
