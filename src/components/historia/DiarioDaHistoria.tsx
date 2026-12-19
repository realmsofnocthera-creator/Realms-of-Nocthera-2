'use client';

import React, { useState } from 'react';
import { Feather, MapPin, Hourglass, Check, BookMarked } from 'lucide-react';
import type { VisaoDaHistoria } from '@/game/historia/visao';
import type { CategoriaDeMissao } from '@/rules/historia/tipos';
import type { SituacaoDaMissao } from '@/game/historia/missoes';
import { NOCTHERA_THEME } from '@/theme/theme';

const { colors } = NOCTHERA_THEME;

const CATEGORIA: Record<CategoriaDeMissao, string> = {
  personagem: 'Personagem',
  contrato: 'Contrato de caça',
  investigacao: 'Investigação',
  exploracao: 'Exploração',
  narrativa: 'História',
};

const GRUPO: Record<SituacaoDaMissao, string> = {
  andamento: 'Em andamento',
  disponivel: 'Disponíveis',
  perdida: 'Que ficaram para trás',
  concluida: 'Concluídas',
};

const ORDEM: SituacaoDaMissao[] = ['andamento', 'disponivel', 'perdida', 'concluida'];

/**
 * O Diário do modo História: as missões secundárias que o jogador conhece e os verbetes de lore. Só mostra o que o
 * servidor manda (sem condições nem números); a missão perdida aparece com "a situação mudou", sem dizer o que se perdeu.
 */
export function DiarioDaHistoria({ visao, onIr }: { visao: VisaoDaHistoria; onIr?: (localidade: string) => void }) {
  const [aba, setAba] = useState<'missoes' | 'verbetes'>('missoes');
  const [verbete, setVerbete] = useState<string | null>(visao.verbetes[0]?.id ?? null);
  const aberto = visao.verbetes.find((v) => v.id === verbete);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2" role="tablist">
        {(
          [
            ['missoes', `Missões (${visao.diario.length})`],
            ['verbetes', `Verbetes (${visao.verbetes.length})`],
          ] as const
        ).map(([id, rotulo]) => (
          <button key={id} type="button" role="tab" aria-selected={aba === id} onClick={() => setAba(id)}
            className="pilula-pixel px-3 py-1.5 text-xs font-cinzel font-bold"
            style={{ color: aba === id ? colors.accent.primary : colors.text.secondary, outline: aba === id ? `1px solid ${colors.accent.primary}` : undefined }}>
            {rotulo}
          </button>
        ))}
      </div>

      {aba === 'missoes' && (
        visao.diario.length === 0 ? (
          <p className="caixa-pixel relative px-4 py-3 text-sm" style={{ color: colors.text.secondary }}>
            Nenhuma missão ainda. Pelo caminho, há quem precise de ajuda: os pontos com uma pena no mapa são missões.
          </p>
        ) : (
          ORDEM.filter((s) => visao.diario.some((e) => e.situacao === s)).map((s) => (
            <section key={s} className="flex flex-col gap-2">
              <h2 className="text-[11px] uppercase tracking-widest font-cinzel" style={{ color: colors.text.muted }}>{GRUPO[s]}</h2>
              {visao.diario.filter((e) => e.situacao === s).map((e) => {
                const apagada = e.situacao === 'perdida' || e.situacao === 'concluida';
                return (
                  <article key={e.id} className="caixa-pixel relative px-4 py-3 flex gap-3" style={{ opacity: e.situacao === 'perdida' ? 0.7 : 1 }}>
                    <span className="shrink-0 mt-0.5" style={{ color: e.situacao === 'concluida' ? '#86efac' : apagada ? colors.text.muted : '#E2D6B6' }}>
                      {e.situacao === 'concluida' ? <Check size={16} /> : <Feather size={16} />}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-widest font-cinzel" style={{ color: colors.text.muted }}>{CATEGORIA[e.categoria]}</p>
                      <h3 className="font-cinzel font-bold text-sm" style={{ color: colors.text.primary, textDecoration: e.situacao === 'perdida' ? 'line-through' : undefined }}>{e.titulo}</h3>
                      <p className="text-sm leading-relaxed" style={{ color: colors.text.secondary }}>{e.texto}</p>
                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs">
                        {e.onde && (
                          <span className="flex items-center gap-1" style={{ color: colors.text.primary }}><MapPin size={12} /> {e.onde}</span>
                        )}
                        {e.aviso && (
                          <span className="flex items-center gap-1 italic" style={{ color: e.situacao === 'perdida' ? colors.text.muted : '#fbbf24' }}><Hourglass size={12} /> {e.aviso}</span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          ))
        )
      )}

      {aba === 'verbetes' && (
        visao.verbetes.length === 0 ? (
          <p className="caixa-pixel relative px-4 py-3 text-sm" style={{ color: colors.text.secondary }}>
            Nenhum verbete ainda. O que você descobrir sobre o mundo fica guardado aqui.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              {visao.verbetes.map((v) => (
                <button key={v.id} type="button" onClick={() => setVerbete(v.id)} className="pilula-pixel px-3 py-1.5 text-xs flex items-center gap-1"
                  style={{ color: v.id === verbete ? colors.accent.primary : colors.text.secondary }}>
                  <BookMarked size={12} /> {v.titulo}
                </button>
              ))}
            </div>
            {aberto && (
              <article className="caixa-pixel caixa-pixel-arcana relative px-4 py-3">
                <h3 className="font-cinzel font-bold mb-1" style={{ color: colors.text.primary }}>{aberto.titulo}</h3>
                <p className="text-sm leading-relaxed" style={{ color: colors.text.secondary }}>{aberto.texto}</p>
              </article>
            )}
          </div>
        )
      )}
    </div>
  );
}
