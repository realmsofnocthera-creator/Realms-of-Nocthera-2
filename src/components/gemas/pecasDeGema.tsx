'use client';

import React from 'react';
import { iconeDaGema, ICONE_DO_ENCAIXE_VAZIO } from '@/assets/gemasUi';
import { SlotDeArma, TEXTO_PIXEL } from '@/components/forja/KitDaForja';
import type { GemaTela } from '@/lib/gemasTela';
import type { BonusDaGemaTela } from '@/lib/gemasBonus';
import type { RaridadeArma } from '@/rules/armas';

const pixel: React.CSSProperties = { imageRendering: 'pixelated' };

/** A raridade da gema é a mesma sequência das armas, então a moldura do slot é a da própria raridade. */
export const raridadeDoSlotDeGema = (g: Pick<GemaTela, 'raridade'>): RaridadeArma => g.raridade;

export function IconeDaGema({ tipo, raridade, className }: { tipo: GemaTela['tipo']; raridade: GemaTela['raridade']; className: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={iconeDaGema(tipo, raridade)} alt="" aria-hidden="true" draggable={false} className={`${className} object-contain`} style={pixel} />;
}

/** O slot de uma gema: moldura da raridade e a pedra do tipo dela. */
export function SlotDeGema({ g, tamanho, destaque = false }: { g: GemaTela; tamanho: string; destaque?: boolean }) {
  return (
    <SlotDeArma raridade={raridadeDoSlotDeGema(g)} destaque={destaque} tamanho={tamanho}>
      <IconeDaGema tipo={g.tipo} raridade={g.raridade} className="w-full h-full" />
    </SlotDeArma>
  );
}

/** O encaixe vazio (a cavidade onde a gema assenta). */
export function EncaixeVazio({ tamanho }: { tamanho: string }) {
  return (
    <span className="relative inline-flex items-center justify-center" style={{ width: tamanho, height: tamanho }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ICONE_DO_ENCAIXE_VAZIO} alt="" aria-hidden="true" draggable={false} className="w-[78%] h-[78%] object-contain opacity-80" style={pixel} />
    </span>
  );
}

/**
 * Uma linha de bônus secundário: do branco (pior valor da faixa) à cor da raridade (valor máximo); o máximo ganha o selo ✦
 * (para a cor não ser o único sinal) e, na Divina, o brilho pulsante branco-pérola.
 */
export function LinhaDeBonus({ b, className = '', sufixo }: { b: BonusDaGemaTela; className?: string; sufixo?: React.ReactNode }) {
  return (
    <li className={`${TEXTO_PIXEL} leading-snug ${b.pulsa ? 'gema-bonus-perola' : ''} ${className}`} style={{ color: b.cor }} title={b.maximo ? 'Valor máximo da faixa' : undefined}>
      {b.texto}
      {b.maximo && <span aria-label=" (valor máximo)"> ✦</span>}
      {sufixo}
    </li>
  );
}

/** O texto de uma gema (habilidade, efeito e bônus), o mesmo no detalhe, na escolha de gema do engaste e no resultado da Purificação. */
export function TextoDaGema({ g, compacto = false, comparar }: { g: GemaTela; compacto?: boolean; comparar?: readonly { antes: string; depois: string }[] }) {
  return (
    <div className="flex flex-col gap-[0.6cqw] min-w-0">
      <span className="font-cinzel font-extrabold text-[2.7cqw] leading-tight [text-shadow:1px_1px_0_#05070D]" style={{ color: g.cor }}>
        {g.habilidadeNome}
      </span>
      <span className={`${TEXTO_PIXEL} text-[2.3cqw] leading-snug text-[#C7D8E8]`}>{g.efeito}</span>
      {!compacto && g.secundarios.length > 0 && (
        <ul className="flex flex-col">
          {g.bonus.map((b, i) => (
            <LinhaDeBonus key={`${b.texto}-${i}`} b={b} className="text-[2.3cqw]" sufixo={comparar?.[i] ? <span className="text-[#8FB3D1]"> (total {comparar[i].antes} → {comparar[i].depois})</span> : undefined} />
          ))}
        </ul>
      )}
      {compacto && g.secundarios.length > 0 && <span className={`${TEXTO_PIXEL} text-[2.1cqw] leading-snug text-[#7BE08C]`}>{g.secundarios.length} bônus</span>}
    </div>
  );
}
