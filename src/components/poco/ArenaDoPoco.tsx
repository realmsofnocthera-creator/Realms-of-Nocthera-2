'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { CharacterDocument } from '@/server/characterService';
import { MapaDaCacada } from '@/components/cacada/MapaDaCacada';
import { ESTILOS_DA_LUTA, geometriaDaCena } from '@/components/cacada/CombateCacada';
import { SpriteAnimado } from '@/components/cena/SpriteAnimado';
import { MAPA_DO_POCO } from '@/assets/mapasDoPoco';
import { resolveAvatarSrc } from '@/assets/avatars';
import { ALTURA_DE_REFERENCIA_DA_ARTE, ALTURA_MONSTRO_PADRAO, ANIMACAO_DO_MONSTRO, animacaoDoHeroi, SPRITE_CLASSE, SPRITE_MONSTRO } from '@/lib/cacadaArte';

/**
 * O palco do Poço sem Fundo fora da luta: o mesmo mapa animado do combate, com o próximo inimigo parado de um lado e o herói
 * do outro, nas mesmas posições e escalas da luta (`geometriaDaCena`), para a luta começar sem a cena mudar de lugar. A HUD
 * da corrida (vida, rodadas, cartas, botões) vem por cima, em `children`. É só apresentação: nada de regra aqui.
 */
export function ArenaDoPoco({ character, monstroId, nomeDoInimigo, children }: { character: CharacterDocument; monstroId?: string; nomeDoInimigo?: string; children?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [caixa, setCaixa] = useState({ w: 390, h: 760 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const medir = () => setCaixa({ w: el.clientWidth || 390, h: el.clientHeight || 760 });
    medir();
    if (typeof ResizeObserver === 'undefined') return;
    const o = new ResizeObserver(medir);
    o.observe(el);
    return () => o.disconnect();
  }, []);

  const animacaoHeroi = animacaoDoHeroi(character.classeId, character.subclasseAtualId)?.costas;
  const spriteJogador = animacaoHeroi ? { src: animacaoHeroi.parado.src, proporcao: animacaoHeroi.proporcao } : SPRITE_CLASSE[character.classeId];
  const animacaoMonstro = monstroId ? ANIMACAO_DO_MONSTRO[monstroId] : undefined;
  const spriteMonstro = monstroId ? SPRITE_MONSTRO[monstroId] : undefined;
  const g = geometriaDaCena(caixa.w, caixa.h);
  const pixelDoHeroi = animacaoHeroi ? Math.min(g.jogador.altura * 0.0102, (caixa.w * 0.8) / animacaoHeroi.largura) : 0;
  const alturaJogador = animacaoHeroi ? animacaoHeroi.altura * pixelDoHeroi : spriteJogador ? g.jogador.altura : g.jogador.altura * 0.7;
  const alturaDoRetrato = spriteMonstro
    ? Math.min(g.monstro.altura * (spriteMonstro.altura / ALTURA_DE_REFERENCIA_DA_ARTE), (caixa.w * 0.46) / spriteMonstro.proporcao)
    : g.monstro.altura * (ALTURA_MONSTRO_PADRAO / 22);
  const alturaMonstro = animacaoMonstro
    ? Math.min(spriteMonstro ? alturaDoRetrato * (animacaoMonstro.altura / spriteMonstro.altura) : g.monstro.altura * (animacaoMonstro.altura / ALTURA_DE_REFERENCIA_DA_ARTE), (caixa.w * 0.46) / animacaoMonstro.proporcao)
    : alturaDoRetrato;
  const larguraJogador = alturaJogador * (spriteJogador?.proporcao ?? 1);
  const larguraMonstro = alturaMonstro * (animacaoMonstro?.proporcao ?? spriteMonstro?.proporcao ?? 1);
  const xJogador = Math.min(g.jogador.x, Math.max(larguraJogador / 2 + 4, caixa.w - larguraJogador / 2 - 4));
  const retrato = resolveAvatarSrc(character.avatarId, character.classeId);

  return (
    <div className="fixed inset-0 select-none overflow-hidden" style={{ backgroundColor: '#07050a' }}>
      <style>{ESTILOS_DA_LUTA}</style>
      <div ref={ref} className="absolute inset-0 overflow-hidden" data-testid="arena-do-poco">
        <MapaDaCacada estrela={0} mapa={MAPA_DO_POCO} style={{ width: g.imgW, height: g.imgH, left: -g.esq, top: -g.topo }} />

        {monstroId && (
          <>
            <Sombra x={g.monstro.x} y={g.monstro.pes} largura={larguraMonstro * 0.8} />
            <div className="absolute -translate-x-1/2 cacada-respira" style={{ left: g.monstro.x, top: g.monstro.pes - alturaMonstro, height: alturaMonstro, aspectRatio: String(animacaoMonstro?.proporcao ?? spriteMonstro?.proporcao ?? 1), zIndex: 4 }}>
              {animacaoMonstro ? (
                <SpriteAnimado parado={animacaoMonstro.parado} ataque={animacaoMonstro.ataque} golpe={null} espelhado rotulo={nomeDoInimigo ?? ''} />
              ) : spriteMonstro ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={spriteMonstro.src} alt={nomeDoInimigo ?? ''} className="w-full h-full object-contain" style={{ imageRendering: 'pixelated' }} draggable={false} />
              ) : (
                <div role="img" aria-label={nomeDoInimigo ?? ''} className="w-full h-full rounded-full flex items-center justify-center" style={{ background: 'radial-gradient(circle at 50% 40%, rgba(25,12,20,0.95), rgba(0,0,0,0.85) 70%)', border: '2px solid #E7C46A55' }}>
                  <span className="font-cinzel font-black text-2xl" style={{ color: '#E7C46A99' }}>?</span>
                </div>
              )}
            </div>
          </>
        )}

        <Sombra x={xJogador} y={g.jogador.pes} largura={larguraJogador * 0.55} />
        <div className="absolute -translate-x-1/2" style={{ left: xJogador, top: g.jogador.pes - alturaJogador, height: alturaJogador, aspectRatio: spriteJogador ? String(spriteJogador.proporcao) : '1', zIndex: 5 }}>
          {animacaoHeroi ? (
            <SpriteAnimado parado={animacaoHeroi.parado} ataque={animacaoHeroi.ataque} golpe={null} espelhado rotulo={character.nome} />
          ) : spriteJogador ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={spriteJogador.src} alt={character.nome} className="w-full h-full object-contain" style={{ transform: 'scaleX(-1)' }} draggable={false} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={retrato} alt={character.nome} className="w-full h-full object-cover rounded-full border-2" style={{ borderColor: '#E7C46A88' }} draggable={false} />
          )}
        </div>

        {/* o nome do inimigo, sobre ele */}
        {monstroId && nomeDoInimigo && (
          <p className="absolute -translate-x-1/2 px-2 py-0.5 text-[12px] font-cinzel font-extrabold uppercase text-[#F5E6C8] whitespace-nowrap pointer-events-none" style={{ left: g.monstro.x, top: Math.max(g.monstro.pes - alturaMonstro - 22, 4), background: 'rgba(8,6,14,0.78)', border: '1px solid #E7C46A66', zIndex: 8 }}>
            {nomeDoInimigo}
          </p>
        )}

        {/* um véu leve em cima e embaixo, para a HUD ler bem sobre o mapa */}
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(180deg, rgba(4,6,12,0.55) 0%, transparent 22%, transparent 55%, rgba(4,6,12,0.82) 100%)' }} />
      </div>
      {children}
    </div>
  );
}

function Sombra({ x, y, largura }: { x: number; y: number; largura: number }) {
  return <span aria-hidden="true" className="absolute -translate-x-1/2 -translate-y-1/2 rounded-[50%] pointer-events-none" style={{ left: x, top: y, width: largura, height: largura * 0.22, background: 'radial-gradient(ellipse, rgba(0,0,0,0.55), transparent 70%)' }} />;
}
