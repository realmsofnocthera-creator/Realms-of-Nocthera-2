'use client';

import React, { useState } from 'react';
import { Award, BookMarked, Feather, RotateCcw } from 'lucide-react';
import type { VisaoDaHistoria } from '@/game/historia/visao';

/**
 * O fim da primeira campanha (D12 da revisão de 19/12/2026, proposta a confirmar): o final pelo nome, o título que ele
 * dá, o caminho, o que aconteceu com quem importa, as missões e os verbetes, os créditos e o Novo Jogo+ (D11). Sem
 * números ocultos.
 */
export function FimDaCampanha({ fechamento, onRecomecar, ocupado }: { fechamento: NonNullable<VisaoDaHistoria['fechamento']>; onRecomecar: () => void; ocupado: boolean }) {
  const [confirmar, setConfirmar] = useState(false);
  return (
    <div className="isolate mx-auto w-full max-w-xl flex flex-col gap-4">
      <section className="papel px-5 py-5 text-center" style={{ transform: 'rotate(-0.3deg)' }}>
        <p className="text-[11px] uppercase tracking-widest font-cinzel" style={{ color: '#6b4a2e' }}>{fechamento.caminho}</p>
        <h2 className="mt-1 text-2xl font-cinzel font-bold">{fechamento.nomeDoFinal}</h2>
        <p className="mt-3 inline-flex items-center gap-2 papel-etiqueta px-3 py-1 text-xs">
          <Award size={14} aria-hidden /> Título: {fechamento.titulo}
        </p>
      </section>

      {fechamento.destinos.length > 0 && (
        <section className="papel px-5 py-4">
          <h3 className="font-cinzel font-bold text-sm mb-2">O que ficou</h3>
          <ul className="flex flex-col gap-1.5 text-sm font-serif leading-relaxed">
            {fechamento.destinos.map((d) => <li key={d}>{d}</li>)}
          </ul>
        </section>
      )}

      <section className="papel px-5 py-4 grid grid-cols-2 gap-3 text-center">
        <div>
          <Feather size={18} className="mx-auto" aria-hidden style={{ color: '#8b2a1f' }} />
          <p className="mt-1 font-cinzel font-bold text-lg">{fechamento.missoes.concluidas} de {fechamento.missoes.total}</p>
          <p className="text-xs font-serif" style={{ color: '#6b4a2e' }}>missões do caminho</p>
        </div>
        <div>
          <BookMarked size={18} className="mx-auto" aria-hidden style={{ color: '#8b2a1f' }} />
          <p className="mt-1 font-cinzel font-bold text-lg">{fechamento.verbetes}</p>
          <p className="text-xs font-serif" style={{ color: '#6b4a2e' }}>verbetes no Diário</p>
        </div>
      </section>

      {fechamento.campanhas > 0 && (
        <section className="papel px-5 py-3 text-sm font-serif">
          <b className="font-cinzel">Campanhas anteriores:</b> {fechamento.finaisAnteriores.join(', ') || fechamento.campanhas}
        </section>
      )}

      <section className="papel px-5 py-4 text-center font-serif">
        <h3 className="font-cinzel font-bold text-sm mb-1">Créditos</h3>
        <p className="text-sm leading-relaxed">Realms of Nocthera · Modo História</p>
        <p className="text-sm leading-relaxed">A primeira campanha: Atos I a V, do Conselho das Coroas à Primeira Fissura.</p>
        <p className="mt-2 text-xs italic" style={{ color: '#6b4a2e' }}>A história continua na próxima campanha.</p>
      </section>

      {/* Novo Jogo+: confirma antes, porque o caminho volta ao prólogo */}
      {!confirmar ? (
        <button type="button" onClick={() => setConfirmar(true)} className="papel-botao self-center flex items-center gap-2 px-5 py-2.5 text-sm">
          <RotateCcw size={16} aria-hidden /> Recomeçar a história
        </button>
      ) : (
        <div className="papel px-5 py-4 text-center" role="alertdialog" aria-label="Recomeçar a história">
          <p className="text-sm font-serif leading-relaxed">
            A história volta ao prólogo, com outras escolhas, outro caminho e os outros finais. Os verbetes do Diário e os finais que você já viu ficam guardados.
          </p>
          <div className="mt-3 flex justify-center gap-3">
            <button type="button" onClick={() => setConfirmar(false)} className="papel-escolha px-4 py-2 text-sm font-cinzel" style={{ width: 'auto' }}>Agora não</button>
            <button type="button" autoFocus disabled={ocupado} onClick={onRecomecar} className="papel-botao px-5 py-2 text-sm">Recomeçar</button>
          </div>
        </div>
      )}
    </div>
  );
}
