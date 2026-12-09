'use client';

import React, { useState } from 'react';
import { HUD_ICONS } from '@/assets/hud';
import { ICONE_DA_GEMA_BRUTA } from '@/assets/gemasUi';
import { BotaoDoKit, TEXTO_PIXEL } from '@/components/forja/KitDaForja';
import type { CharacterDocument } from '@/server/characterService';
import { lojaDeGemasDaTela } from '@/lib/gemasTela';
import type { EstadoDaGemaBruta } from '@/rules/gemas';
import { chamarGemas } from './chamarGemas';

const pixel: React.CSSProperties = { imageRendering: 'pixelated' };

/**
 * A loja de gemas brutas, dentro do Resgate (decidido pelo Yuri em 02/12/2026): compra com Diamantes e limite por dia.
 * O preço e o limite são conferidos no servidor; a tela só pede e mostra.
 */
export function LojaDeGemas({ character, aoMudarPersonagem, tokenFresco, aoAvisar }: {
  character: CharacterDocument;
  aoMudarPersonagem: (c: CharacterDocument) => void;
  tokenFresco: () => Promise<string | null>;
  /** O Resgate mostra o aviso na barra de estado dele. */
  aoAvisar: (texto: string, erro: boolean) => void;
}) {
  const [ocupado, setOcupado] = useState(false);
  const loja = lojaDeGemasDaTela(character);
  const diamantes = character.diamantes ?? 0;

  const comprar = async (estado: EstadoDaGemaBruta, quantidade: number, nome: string) => {
    if (ocupado) return;
    setOcupado(true);
    try {
      const r = await chamarGemas('/api/gemas/comprar', { estado, quantidade }, tokenFresco);
      aoMudarPersonagem(r.character);
      aoAvisar(`${quantidade}× ${nome} comprada${quantidade > 1 ? 's' : ''}. Purifique em Gemas.`, false);
    } catch (e) {
      aoAvisar(e instanceof Error ? e.message : 'Não foi possível comprar agora.', true);
    } finally {
      setOcupado(false);
    }
  };

  return (
    <div className="flex flex-col gap-[1.4cqw]">
      <p className={`${TEXTO_PIXEL} text-[2.2cqw] leading-snug text-[#9CC4E0]`}>Gemas brutas à venda por Diamantes, com limite por dia (zera à meia-noite, horário de Brasília). Purifique-as na tela de Gemas. A gema purificada não se compra nem se vende.</p>
      {loja.map((p) => (
        <div key={p.estado} className="flex flex-col gap-[1cqw] border border-[#1F3550] bg-[#080C16]/80 p-[1.6cqw]">
          <div className="flex items-center gap-[1.6cqw]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ICONE_DA_GEMA_BRUTA[p.estado]} alt="" aria-hidden="true" draggable={false} className="w-[11cqw] h-[11cqw] object-contain shrink-0" style={pixel} />
            <span className="flex flex-col min-w-0 leading-tight">
              <span className="font-cinzel font-extrabold text-[2.8cqw] text-[#F5F3E0]">Gema {p.nome.toLowerCase()}</span>
              <span className={`${TEXTO_PIXEL} text-[2.3cqw] text-[#9CC4E0] tabular-nums inline-flex items-center gap-[0.8cqw]`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={HUD_ICONS.diamante} alt="" aria-hidden="true" className="w-[3.6cqw] h-[3.6cqw] object-contain" style={pixel} />
                {p.preco} cada · restam {p.restantesHoje} hoje
              </span>
            </span>
          </div>
          <div className="grid grid-cols-2 gap-[1cqw]">
            {[1, 10].map((q) => {
              const motivo = p.restantesHoje < q ? 'Limite de hoje' : diamantes < p.preco * q ? 'Faltam Diamantes' : null;
              return (
                <div key={q} className="flex flex-col gap-[0.4cqw]">
                  <BotaoDoKit disabled={!!motivo || ocupado} onClick={() => void comprar(p.estado, q, p.nome)} className="w-full min-h-[8cqw]">Comprar ×{q}</BotaoDoKit>
                  <span className={`${TEXTO_PIXEL} text-[2.3cqw] text-center ${motivo ? 'text-[#FF8A8A]' : 'text-[#C9B27A]'}`}>{motivo ?? `${p.preco * q} Diamantes`}</span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
