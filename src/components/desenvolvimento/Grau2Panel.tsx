'use client';

import React, { useState } from 'react';
import type { CharacterDocument } from '@/server/characterService';
import { KIT_DA_FORJA } from '@/assets/forjaUi';
import { ICONE_SELO_DA_TRAVESSIA } from '@/assets/grau2Ui';
import { GRAU_2, MENSAGEM_BLOQUEIO_GRAU_2, estadoDoGrau2 } from '@/rules/grau';
import { textoDaFicha, TEXTOS_DA_FICHA } from '@/rules/textosDaFicha';
import { XP_TABLE } from '@/rules/xpTable';
import { BotaoDoKit, BotaoRedondo, PainelDaForja } from '@/components/forja/KitDaForja';
import { CONTORNO_PIXEL } from '@/components/ficha/PlacaPixel';
import { fmt, useAcaoDesenvolvimento } from './progressaoComum';

interface Grau2PanelProps {
  character: CharacterDocument;
  idToken: string | null;
  onCharacterChange: (character: CharacterDocument) => void;
  className?: string;
}

const pixel: React.CSSProperties = { imageRendering: 'pixelated' };

function Requisito({ rotulo, valor, cumprido, progresso, dica, icone }: { rotulo: string; valor: string; cumprido: boolean; progresso: number; dica?: string; icone?: React.ReactNode }) {
  const t = TEXTOS_DA_FICHA.grau2;
  return (
    <div role="group" aria-label={`${rotulo}: ${valor} (${cumprido ? t.ok : t.falta})`} className="flex flex-col gap-[0.6cqw]">
      <div className="flex items-center gap-[1cqw]">
        {icone}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cumprido ? KIT_DA_FORJA.ok : KIT_DA_FORJA.proibido} alt="" aria-hidden="true" draggable={false} className="w-[3.4cqw] h-[3.4cqw] shrink-0 pointer-events-none" style={pixel} />
        <span className="flex-1 font-cinzel font-bold text-[2.3cqw] leading-[1.4] text-[#F5F3E0]">{rotulo}</span>
        <span className={`font-cinzel font-black text-[2.4cqw] leading-[1.4] tabular-nums ${cumprido ? 'text-[#9BE3A0]' : 'text-[#EDB44C]'}`}>{valor}</span>
      </div>
      <div aria-hidden="true" className="h-[1.2cqw] w-full bg-[#05070D] border border-[#2B3F5C]">
        <div className={`h-full ${cumprido ? 'bg-[#6BC27A]' : 'bg-[#EDB44C]'}`} style={{ width: `${Math.round(Math.min(1, Math.max(0, progresso)) * 100)}%` }} />
      </div>
      {dica && <span className="font-cinzel text-[1.9cqw] leading-snug text-[#9CC4E0]">{dica}</span>}
    </div>
  );
}

/**
 * Grau II (30/11/2026): o que falta para atravessar do nível 30 ao Grau II (nível 30, 10 Selos da Travessia e 40.000 de
 * ouro) e, depois de liberado, o estado do Grau II. A conta do que falta sai das mesmas regras do servidor
 * (`estadoDoGrau2`), mas quem decide é o servidor: o botão só chama `/api/character/grau-2`.
 */
export function Grau2Panel({ character, idToken, onCharacterChange, className = '' }: Grau2PanelProps) {
  const t = TEXTOS_DA_FICHA.grau2;
  const estado = estadoDoGrau2(character);
  const { ocupado, feedback, chamar } = useAcaoDesenvolvimento(idToken, onCharacterChange);
  const [confirmando, setConfirmando] = useState(false);
  const liberado = estado.grau === 2;

  const aoConfirmar = async () => {
    const ok = await chamar('/api/character/grau-2', t.sucesso);
    if (ok) setConfirmando(false);
  };

  const iconeDoSelo = (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={ICONE_SELO_DA_TRAVESSIA} alt="" aria-hidden="true" draggable={false} className="w-[5cqw] h-[5cqw] object-contain shrink-0 pointer-events-none" style={pixel} />
  );

  return (
    <div className={`flex flex-col gap-[1.8cqw] w-full select-none ${className}`}>
      {feedback && <p role="alert" className={`font-cinzel font-bold text-[2.4cqw] leading-snug text-center ${feedback.type === 'success' ? 'text-[#9BE3A0]' : 'text-[#FFB4B4]'}`}>{feedback.message}</p>}

      <PainelDaForja borda="2cqw" className="flex gap-[1.8cqw] items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ICONE_SELO_DA_TRAVESSIA} alt="" aria-hidden="true" draggable={false} className="w-[13cqw] h-[13cqw] shrink-0 object-contain pointer-events-none" style={pixel} />
        <div className="flex-1 flex flex-col gap-[0.6cqw]">
          <span className="font-cinzel font-black text-[3cqw] leading-[1.35] text-[#F5F3E0]" style={{ textShadow: CONTORNO_PIXEL }}>{t.titulo}</span>
          <span className="font-cinzel text-[2.1cqw] leading-snug text-[#E9DDC0]">{liberado ? t.historiaLiberado : t.historia}</span>
        </div>
        {liberado && <span className="shrink-0 font-cinzel font-bold text-[2.2cqw] leading-[1.4] px-[1.2cqw] bg-[#05070D]/80 border border-[#B8862B] text-[#EDB44C]">{t.liberado}</span>}
      </PainelDaForja>

      {liberado ? (
        <PainelDaForja borda="2cqw" className="flex flex-col gap-[1cqw]">
          <span className="font-cinzel font-bold text-[2.4cqw] leading-[1.4] text-[#EDB44C]">{textoDaFicha(t.nivelMaximo, { n: character.nivel })}</span>
          {character.nivel < GRAU_2.NIVEL_MAXIMO && (
            <Requisito rotulo={t.proximoNivel} valor={`${fmt(character.xpAtual)} / ${fmt(XP_TABLE[character.nivel] ?? 0)}`} cumprido={false} progresso={character.xpAtual / (XP_TABLE[character.nivel] || 1)} />
          )}
        </PainelDaForja>
      ) : (
        <>
          <PainelDaForja borda="2cqw" className="flex flex-col gap-[1.6cqw]">
            <span className="font-cinzel font-bold uppercase tracking-wider text-[1.9cqw] leading-[1.4] text-[#9CC4E0]">{t.requisitos}</span>
            <Requisito
              rotulo={textoDaFicha(t.nivel, { n: estado.nivel.precisa })}
              valor={`${estado.nivel.tem} / ${estado.nivel.precisa}`}
              cumprido={estado.nivel.tem >= estado.nivel.precisa}
              progresso={estado.nivel.tem / estado.nivel.precisa}
            />
            <Requisito
              rotulo={t.selos}
              valor={`${estado.selos.tem} / ${estado.selos.precisa}`}
              cumprido={estado.selos.tem >= estado.selos.precisa}
              progresso={estado.selos.tem / estado.selos.precisa}
              dica={t.selosDica}
              icone={iconeDoSelo}
            />
            <Requisito
              rotulo={t.ouro}
              valor={`${fmt(estado.ouro.tem)} / ${fmt(estado.ouro.precisa)}`}
              cumprido={estado.ouro.tem >= estado.ouro.precisa}
              progresso={estado.ouro.tem / estado.ouro.precisa}
            />
          </PainelDaForja>

          <div className="flex flex-col items-stretch gap-[0.8cqw]">
            <BotaoDoKit onClick={() => setConfirmando(true)} disabled={!estado.podeLiberar || ocupado} className="w-full !text-[2.3cqw]">
              {ocupado ? t.processando : t.liberar}
            </BotaoDoKit>
            {!estado.podeLiberar && estado.motivo && (
              <span className="font-cinzel font-bold text-[2cqw] leading-snug text-center text-[#9CC4E0]">{MENSAGEM_BLOQUEIO_GRAU_2[estado.motivo]}</span>
            )}
          </div>
        </>
      )}

      {confirmando && (
        <div role="dialog" aria-modal="true" aria-label={t.confirmarTitulo} className="forja-palco !fixed inset-0 !z-[80] !items-center !justify-center px-[4cqw]" style={{ backgroundColor: 'rgba(3,6,14,0.7)', left: 0, right: 0 }}>
          <div className="relative w-full max-w-[88cqw]">
            <BotaoRedondo tipo="x" rotulo={t.cancelar} onClick={() => !ocupado && setConfirmando(false)} className="absolute -top-[3.4cqw] -right-[2cqw] z-10" />
            <PainelDaForja borda="3cqw">
              <div className="flex flex-col gap-[2.4cqw]">
                <h2 className="font-cinzel font-extrabold uppercase text-[3.4cqw] leading-[1.35] text-[#EDB44C]">{t.confirmarTitulo}</h2>
                <p className="font-cinzel text-[2.5cqw] leading-snug text-[#E9DDC0]">{textoDaFicha(t.confirmarTexto, { selos: GRAU_2.SELOS_NECESSARIOS, ouro: fmt(GRAU_2.OURO) })}</p>
                <div className="flex items-center gap-[2cqw]">
                  <BotaoDoKit onClick={() => setConfirmando(false)} disabled={ocupado} className="flex-1">{t.cancelar}</BotaoDoKit>
                  <BotaoDoKit onClick={aoConfirmar} disabled={ocupado} className="flex-1">{ocupado ? t.processando : t.confirmar}</BotaoDoKit>
                </div>
              </div>
            </PainelDaForja>
          </div>
        </div>
      )}
    </div>
  );
}
