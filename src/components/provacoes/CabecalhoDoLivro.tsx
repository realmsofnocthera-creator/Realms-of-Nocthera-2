import React from 'react';
import Link from 'next/link';
import { LIVRO_DAS_PROVACOES as P } from '@/assets/provacoesLivroUi';
import { FICHA_UI } from '@/assets/personagemUi';

const pixel: React.CSSProperties = { imageRendering: 'pixelated' };
/** A tinta marrom das letras nos pergaminhos. */
export const TINTA_DO_PERGAMINHO = '#582914';

/**
 * O cabeçalho das telas do livro (Provações, Caçada e os modos que saem delas, como o Labirinto): o botão de voltar
 * em pixel art, o título num pergaminho enrolado e o jogador numa etiqueta. Os tamanhos são em `cqw`: quem usa precisa
 * estar dentro de um contêiner (`forja-palco` ou `[container-type:inline-size]`).
 */
export function CabecalhoDoLivro({ titulo, voltarPara, rotuloVoltar, jogador }: { titulo: string; voltarPara: string; rotuloVoltar: string; jogador: string }) {
  // títulos longos ("Labirinto das Raízes") descem de tamanho para caber no pergaminho
  const longo = titulo.length > 12;
  return (
    <header className="flex items-center gap-[2cqw] px-[2.4cqw] shrink-0">
      <Link href={voltarPara} aria-label={rotuloVoltar} className="relative block w-[8cqw] shrink-0 cursor-pointer active:translate-y-px">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={FICHA_UI.voltar} alt="" aria-hidden="true" draggable={false} className="block w-full h-auto pointer-events-none" style={pixel} />
      </Link>
      <div className="relative w-[50cqw] shrink-0" style={{ aspectRatio: '132 / 30' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={P.pergaminho} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 w-full h-full pointer-events-none" style={pixel} />
        <h1 className={`absolute inset-y-0 left-[9%] right-[9%] flex items-center justify-center pt-[0.6cqw] font-cinzel font-black uppercase leading-none text-center ${longo ? 'tracking-wide text-[2.8cqw]' : 'tracking-widest text-[4cqw]'}`} style={{ color: TINTA_DO_PERGAMINHO }}>{titulo}</h1>
      </div>
      <div className="relative ml-auto w-[27cqw] shrink-0" style={{ aspectRatio: '64 / 22' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={P.etiqueta} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 w-full h-full pointer-events-none" style={pixel} />
        <span className="absolute inset-y-0 left-[12%] right-[12%] flex items-center justify-center pt-[0.4cqw] font-cinzel font-extrabold text-[2cqw] leading-none whitespace-nowrap" style={{ color: TINTA_DO_PERGAMINHO }}>
          <span className="truncate">{jogador}</span>
        </span>
      </div>
    </header>
  );
}
