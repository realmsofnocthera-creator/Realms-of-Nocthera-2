'use client';

import React from 'react';
import Link from 'next/link';
import { TEMPORADA_UI } from '@/assets/temporadaUi';
import { TEMPORADA_ATUAL } from '@/rules/temporada';

/**
 * O botão da Temporada no Hub, embaixo do de Eventos. A arte é do Yuri (12 quadros, 100 ms cada); a animação é a folha
 * andando em passos. Com "Reduzir movimento" ligado (ou o pedido do aparelho) o CSS desliga a animação e fica o 1º quadro.
 */
export function BotaoTemporada() {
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
