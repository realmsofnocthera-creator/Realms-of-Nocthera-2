'use client';

import React from 'react';
import Link from 'next/link';
import { TEMPORADA_UI } from '@/assets/temporadaUi';
import { TEMPORADA_ATUAL, temporadaAberta } from '@/rules/temporada';

/**
 * O botão da Temporada no Hub, embaixo do de Eventos. A arte é do Yuri (12 quadros, 100 ms cada); a animação é a folha
 * andando em passos. Com "Reduzir movimento" ligado (ou o pedido do aparelho) o CSS desliga a animação e fica o 1º quadro.
 */
export function BotaoTemporada({ agora }: { agora?: Date } = {}) {
  const t = TEMPORADA_ATUAL;
  const inicio = t.inicio ? new Date(t.inicio) : null;
  const antes = inicio !== null && (agora ?? new Date()) < inicio && !temporadaAberta(t, agora ?? new Date());
  if (antes && inicio) {
    // a Temporada 0 ainda não começou (decidido pelo Yuri em 19/12/2026: abre em 27/12): o botão fica à vista, mas travado
    const dia = inicio.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' });
    return (
      <div
        role="img"
        data-tutorial="hub-temporada"
        aria-label={`Temporada: ${t.nome}. Bloqueada: começa em ${dia}.`}
        title={`Temporada: ${t.nome} (começa em ${dia})`}
        className="pointer-events-auto relative block w-32 sm:w-48 md:w-56 aspect-[3/1] overflow-hidden drop-shadow-lg select-none cursor-not-allowed"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={TEMPORADA_UI.botaoFolha} alt="" aria-hidden="true" draggable={false} className="absolute left-0 top-0 h-full max-w-none pointer-events-none" style={{ width: '1200%', imageRendering: 'pixelated', filter: 'grayscale(1) brightness(0.55)' }} />
        <span className="absolute inset-0 flex items-center justify-center gap-1 font-cinzel font-black text-[11px] sm:text-sm uppercase tracking-wider" style={{ color: '#f5e6c0', textShadow: '0 1px 0 #000, 0 0 6px #000' }}>
          <span aria-hidden="true">🔒</span> {dia}
        </span>
      </div>
    );
  }
  return (
    <Link
      href="/temporada"
      data-tutorial="hub-temporada"
      aria-label={`Temporada: ${TEMPORADA_ATUAL.nome}`}
      title={`Temporada: ${TEMPORADA_ATUAL.nome}`}
      className="pointer-events-auto relative block w-32 sm:w-48 md:w-56 aspect-[3/1] overflow-hidden drop-shadow-lg transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={TEMPORADA_UI.botaoFolha}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="botao-temporada-folha absolute left-0 top-0 h-full max-w-none select-none pointer-events-none"
        style={{ width: '1200%', imageRendering: 'pixelated' }}
      />
    </Link>
  );
}
