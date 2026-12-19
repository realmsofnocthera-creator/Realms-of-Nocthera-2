'use client';

import React from 'react';
import Link from 'next/link';
import { EVENTOS_UI } from '@/assets/eventosUi';

export const PIXEL: React.CSSProperties = { imageRendering: 'pixelated' };
export const PAINEL: React.CSSProperties = { backgroundColor: 'rgba(18, 9, 28, 0.88)', border: '2px solid #8a6a2a', boxShadow: '0 0 0 1px #000, inset 0 0 18px rgba(0,0,0,0.5)' };
export const OURO = '#F3C769';

export function Img({ src, className, style, alt = '' }: { src: string; className?: string; style?: React.CSSProperties; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} aria-hidden={alt ? undefined : true} draggable={false} className={className} style={{ ...PIXEL, ...style }} />;
}

/** O fundo do Hub de Eventos (arte do Yuri) com a coluna central onde as telas dos eventos ficam. */
export function MolduraDeEventos({ voltar, children }: { voltar: string; children: React.ReactNode }) {
  return (
    <main className="relative min-h-screen w-full overflow-x-hidden" style={{ backgroundColor: '#12091c', color: '#f5e6c0' }}>
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none">
        <Img src={EVENTOS_UI.fundo} className="w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(8,4,14,0.25) 0%, rgba(8,4,14,0.55) 100%)' }} />
      </div>
      <div className="relative mx-auto w-full max-w-xl px-3 pt-3 pb-8 flex flex-col gap-3">
        <Link href={voltar} className="self-start w-24 active:translate-y-px" aria-label="Voltar">
          <Img src={EVENTOS_UI.btnVoltar} className="w-full h-auto" />
        </Link>
        {children}
      </div>
    </main>
  );
}

/** O tempo que falta, como "6d 23h 59min". */
export function tempoRestante(ate: string, agora: Date): string {
  const ms = Math.max(0, Date.parse(ate) - agora.getTime());
  const min = Math.floor(ms / 60000);
  const d = Math.floor(min / 1440);
  const h = Math.floor((min % 1440) / 60);
  const m = min % 60;
  return d > 0 ? `${d}d ${h}h ${String(m).padStart(2, '0')}min` : `${h}h ${String(m).padStart(2, '0')}min`;
}

export function PilulaDeTempo({ texto }: { texto: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-[12px] font-cinzel font-bold" style={{ background: 'rgba(8,4,14,0.85)', border: `1px solid ${OURO}88`, color: '#fff4d6' }}>
      <Img src={EVENTOS_UI.ampulheta} className="w-4 h-4" />
      {texto}
    </span>
  );
}

export function Mensagens({ erro, aviso }: { erro: string | null; aviso: string | null }) {
  if (erro) return <p role="alert" className="rounded border px-3 py-2 text-sm" style={{ borderColor: '#c0392b', color: '#ffb4a8', background: 'rgba(14,10,20,0.9)' }}>{erro}</p>;
  if (aviso) return <p role="status" className="rounded border px-3 py-2 text-sm" style={{ borderColor: OURO, color: '#f5e6c0', background: 'rgba(14,10,20,0.9)' }}>{aviso}</p>;
  return null;
}
