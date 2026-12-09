'use client';

import React from 'react';
import { BotaoRedondo, PainelDaForja } from '@/components/forja/KitDaForja';
import { useDialogo } from '@/components/gemas/useDialogo';

/** Um pop-up do kit: foco dentro, Esc fecha, Tab preso, e o toque fora fecha. */
export function PopupDoKit({ titulo, aoFechar, children }: { titulo: string; aoFechar: () => void; children: React.ReactNode }) {
  const ref = useDialogo<HTMLDivElement>(aoFechar);
  return (
    <div role="dialog" aria-modal="true" aria-label={titulo} onClick={aoFechar} className="forja-palco !fixed inset-0 !z-50 !items-center !justify-center px-[5cqw]" style={{ backgroundColor: 'rgba(3,6,14,0.62)', left: 0, right: 0 }}>
      <div ref={ref} tabIndex={-1} onClick={(e) => e.stopPropagation()} className="relative w-full max-w-[86cqw] outline-none">
        <BotaoRedondo tipo="x" rotulo="Fechar" onClick={aoFechar} className="absolute -top-[3.4cqw] -right-[2.4cqw] z-10 w-[9cqw] h-[9cqw]" />
        <PainelDaForja aria-label={titulo} borda="3cqw" className="max-h-[86dvh] overflow-y-auto forja-rolagem">{children}</PainelDaForja>
      </div>
    </div>
  );
}
