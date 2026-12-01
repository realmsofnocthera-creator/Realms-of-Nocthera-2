'use client';

import React from 'react';
import { Check, Lock } from 'lucide-react';
import { EMBLEMA_DO_CONJUNTO, MARCA_DE_PECA_CHEIA, MARCA_DE_PECA_VAZIA } from '@/assets/conjuntoUi';
import type { ConjuntoDaTela, DegrauDoConjuntoTela } from '@/lib/bonusDeConjuntoTela';
import { TEXTOS_DO_CONJUNTO as T } from '@/rules/textosDoConjunto';
import { textoDaFicha } from '@/rules/textosDaFicha';

const pixel: React.CSSProperties = { imageRendering: 'pixelated' };
const PEROLA = '#FFF4D6';
const OURO = '#EDB44C';
const VERDE = '#9BF0B2';

/** As 6 marcas do conjunto (5 peças e a arma): cheia = equipada. O estado se lê pela forma e pelo texto, não só pela cor. */
function MarcasDoConjunto({ conjunto }: { conjunto: ConjuntoDaTela }) {
  return (
    <ul className="flex items-start justify-between gap-[1cqw] px-[1cqw]" aria-label={textoDaFicha(T.contagemAria, { n: conjunto.equipadas, total: conjunto.total })}>
      {conjunto.marcas.map((m) => (
        <li key={m.rotulo} className="flex flex-col items-center gap-[0.4cqw] min-w-0" aria-label={textoDaFicha(m.cheia ? T.marcaEquipada : T.marcaFalta, { peca: m.rotulo })}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={m.cheia ? MARCA_DE_PECA_CHEIA : MARCA_DE_PECA_VAZIA} alt="" aria-hidden="true" draggable={false} className="w-[8cqw] h-[8cqw] object-contain" style={pixel} />
          <span className="font-cinzel font-bold text-[2cqw] leading-none text-center" style={{ color: m.cheia ? PEROLA : '#9FB3CC' }}>{m.rotulo}</span>
        </li>
      ))}
    </ul>
  );
}

function Degrau({ d }: { d: DegrauDoConjuntoTela }) {
  const falta = d.faltam === 1 ? T.faltam1 : textoDaFicha(T.faltamN, { n: d.faltam });
  return (
    <li
      className="flex flex-col gap-[0.5cqw] py-[1cqw] pl-[1.6cqw] pr-[1cqw]"
      style={{ borderLeft: `0.7cqw solid ${d.ativo ? (d.unico ? PEROLA : OURO) : '#34465F'}`, background: d.ativo ? 'rgba(237,180,76,0.08)' : 'transparent' }}
      aria-label={`${d.nome}, ${textoDaFicha(T.pecasDoDegrau, { n: d.pecas })}, ${d.ativo ? T.ativa : falta}`}
    >
      <span className="flex items-center gap-[1.2cqw] flex-wrap">
        <span className="font-cinzel font-black text-[2cqw] leading-none px-[1.1cqw] py-[0.7cqw] border border-current rounded-[0.6cqw]" style={{ color: d.ativo ? OURO : '#9FB3CC' }}>{textoDaFicha(T.pecasDoDegrau, { n: d.pecas })}</span>
        <span className="font-cinzel font-extrabold text-[2.5cqw] leading-tight [text-shadow:1px_1px_0_#05070D]" style={{ color: d.ativo ? '#F5F3E0' : '#C7D8E8' }}>{d.nome}</span>
        {d.unico && <span className="font-cinzel font-bold uppercase text-[1.9cqw] leading-none" style={{ color: PEROLA }}>✦ {T.unica}</span>}
        <span className="ml-auto flex items-center gap-[0.6cqw] font-cinzel font-bold text-[2cqw] leading-none" style={{ color: d.ativo ? VERDE : '#9FB3CC' }}>
          {d.ativo ? <Check aria-hidden="true" style={{ width: '2.6cqw', height: '2.6cqw' }} /> : <Lock aria-hidden="true" style={{ width: '2.4cqw', height: '2.4cqw' }} />}
          {d.ativo ? T.ativa : falta}
        </span>
      </span>
      <span className="font-cinzel text-[2.1cqw] leading-snug" style={{ color: d.ativo ? '#C7D8E8' : '#9FB3CC' }}>{d.efeito}</span>
    </li>
  );
}

/**
 * Um conjunto Divino: o emblema e o nome com a contagem de peças (3/6), as 6 marcas, os 4 degraus (ativos acesos, bloqueados com cadeado e quantas peças faltam;
 * o de 6 peças é a passiva única) e a linha do próximo degrau. A mesma peça visual na Ficha e nos painéis da peça e da arma.
 */
export function BonusDeConjunto({ conjunto, mostrarRegra = false }: { conjunto: ConjuntoDaTela; mostrarRegra?: boolean }) {
  return (
    <section aria-label={`${T.titulo}: ${textoDaFicha(T.conjunto, { nome: conjunto.nome })}`} className="flex flex-col gap-[1.4cqw]">
      <header className="flex items-center gap-[1.6cqw]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={EMBLEMA_DO_CONJUNTO} alt="" aria-hidden="true" draggable={false} className="w-[8.4cqw] h-[8.4cqw] shrink-0 object-contain" style={pixel} />
        <h3 className="flex-1 min-w-0 font-cinzel font-extrabold text-[2.9cqw] leading-tight text-[#F5F3E0] [text-shadow:1px_1px_0_#05070D]">{textoDaFicha(T.conjunto, { nome: conjunto.nome })}</h3>
        <span className="font-cinzel font-black text-[3cqw] tabular-nums leading-none" style={{ color: conjunto.completo ? PEROLA : OURO }}>{textoDaFicha(T.contagem, { n: conjunto.equipadas, total: conjunto.total })}</span>
      </header>
      <MarcasDoConjunto conjunto={conjunto} />
      <ol className="flex flex-col gap-[0.8cqw]">
        {conjunto.degraus.map((d) => <Degrau key={d.pecas} d={d} />)}
      </ol>
      <p role="status" className="font-cinzel font-bold text-[2.1cqw] leading-snug text-center" style={{ color: conjunto.completo ? PEROLA : '#9CC4E0' }}>
        {conjunto.proximo ? textoDaFicha(conjunto.proximo.faltam === 1 ? T.proximo1 : T.proximoN, { nome: conjunto.proximo.nome, n: conjunto.proximo.faltam }) : T.completo}
      </p>
      {mostrarRegra && <p className="font-cinzel text-[1.9cqw] leading-snug text-center text-[#9FB3CC]">{textoDaFicha(T.regra, { nome: conjunto.nome })}</p>}
    </section>
  );
}
