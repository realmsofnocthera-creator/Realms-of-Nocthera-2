'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import type { CharacterDocument } from '@/server/characterService';
import type { RespostaDosGastos } from '@/server/gastos';
import { textoDaRecompensaDeGastos } from '@/game/eventos';
import { EVENTOS_UI } from '@/assets/eventosUi';
import { Img, Mensagens, MolduraDeEventos, OURO, PAINEL, PilulaDeTempo, tempoRestante } from './Moldura';
import { useEventos } from './useEventos';

interface Props {
  character: CharacterDocument;
  onCharacterChange: (c: CharacterDocument) => void;
  tokenFresco: () => Promise<string | null>;
  estadoInicial?: RespostaDosGastos;
  agora?: Date;
}

const reais = (n: number) => `R$ ${n.toLocaleString('pt-BR')}`;

/** O Evento de Gastos (mensal): pontos das compras da Loja Premium, faixas pelo total do mês e a loja de pontos. */
export function GastosScreen({ onCharacterChange, tokenFresco, estadoInicial, agora: agoraDaProp }: Props) {
  const { dados, ocupado, erro, aviso, chamar } = useEventos<RespostaDosGastos>(tokenFresco, onCharacterChange, estadoInicial, '/api/eventos/gastos');
  const [agora, setAgora] = useState<Date>(agoraDaProp ?? new Date());
  useEffect(() => {
    if (agoraDaProp) return;
    const t = setInterval(() => setAgora(new Date()), 30000);
    return () => clearInterval(t);
  }, [agoraDaProp]);
  const g = dados?.gastos;
  const agir = (corpo: Record<string, unknown>) => chamar('/api/eventos/gastos', 'POST', corpo);
  const maior = g?.faixas[g.faixas.length - 1]?.reais ?? 1;

  return (
    <MolduraDeEventos voltar="/eventos">
      <Img src={EVENTOS_UI.bannerGastos} className="w-full h-auto" alt="Evento de Gastos" />
      <Mensagens erro={erro} aviso={aviso} />
      {!g && !erro && <p className="text-center text-sm font-cinzel" style={{ color: '#c9b48a' }}>Carregando...</p>}
      {g && (
        <>
          <section className="rounded px-3 py-3 flex flex-col gap-2" style={PAINEL} aria-label="Seus pontos">
            <div className="flex items-center justify-between gap-2">
              <div className="leading-tight">
                <p className="font-cinzel font-black text-sm" style={{ color: OURO }}>SEUS PONTOS</p>
                <p className="text-[11px]" style={{ color: '#c9b48a' }}>1 ponto a cada R$ 1,00 em compras da Loja Premium. Zera todo mês.</p>
              </div>
              <PilulaDeTempo texto={tempoRestante(g.terminaEm, agora)} />
            </div>
            <div className="flex items-end gap-4">
              <div>
                <p className="text-[11px]" style={{ color: '#c9b48a' }}>Para gastar</p>
                <p className="font-cinzel font-black text-3xl" style={{ color: '#fff4d6' }}>{g.saldo.toLocaleString('pt-BR')}</p>
              </div>
              <div>
                <p className="text-[11px]" style={{ color: '#c9b48a' }}>Gasto no mês</p>
                <p className="font-cinzel font-bold text-lg" style={{ color: '#9fd8ff' }}>{reais(g.ganhos)}</p>
              </div>
            </div>
            <div className="h-2 rounded overflow-hidden" style={{ background: 'rgba(0,0,0,0.6)', border: `1px solid ${OURO}55` }} role="progressbar" aria-valuemin={0} aria-valuemax={maior} aria-valuenow={Math.min(g.ganhos, maior)}>
              <div className="h-full" style={{ width: `${Math.min(100, (g.ganhos / maior) * 100)}%`, background: `linear-gradient(90deg,#8e1f1a,${OURO})` }} />
            </div>
            <Link href="/loja-premium" className="self-start rounded px-3 py-1.5 text-[12px] font-cinzel font-bold active:translate-y-px" style={{ background: 'linear-gradient(135deg,#8e1f1a,#4a0d12)', border: `1px solid ${OURO}88`, color: '#fff4d6' }}>Ir à Loja Premium</Link>
          </section>

          <section className="rounded px-3 py-3 flex flex-col gap-2" style={PAINEL} aria-label="Faixas de gasto">
            <p className="font-cinzel font-black text-sm" style={{ color: OURO }}>PRÊMIOS POR GASTO NO MÊS</p>
            <p className="text-[11px]" style={{ color: '#c9b48a' }}>As faixas se acumulam: quanto mais gasta, mais itens ganha.</p>
            <ul className="flex flex-col gap-1.5">
              {g.faixas.map((f) => (
                <li key={f.reais} className="flex items-center gap-2" style={{ opacity: f.estado === 'bloqueada' ? 0.75 : 1 }}>
                  <span className="shrink-0 w-[4.5rem] text-center font-cinzel font-black text-[12px] leading-tight rounded py-1" style={{ background: 'linear-gradient(135deg,#8e1f1a,#4a0d12)', color: '#fff4d6', border: `1px solid ${OURO}88` }}>{reais(f.reais)}</span>
                  <span className="min-w-0 flex-1 text-[12px] leading-tight">{textoDaRecompensaDeGastos(f.recompensa)}</span>
                  {f.estado === 'resgatada' ? (
                    <span className="w-24 shrink-0 text-center text-[12px] font-cinzel font-bold" style={{ color: '#7BC47F' }}>✓ Resgatado</span>
                  ) : (
                    <button type="button" disabled={f.estado !== 'pronta' || ocupado} onClick={() => void agir({ acao: 'faixa', reais: f.reais })} className="relative w-24 shrink-0 active:translate-y-px disabled:cursor-not-allowed cursor-pointer" aria-label={f.estado === 'pronta' ? `Resgatar a faixa de ${reais(f.reais)}` : `Faixa de ${reais(f.reais)} ainda bloqueada`}>
                      <Img src={EVENTOS_UI.btnResgatar} className="w-full h-auto" style={f.estado === 'pronta' ? undefined : { filter: 'grayscale(1) brightness(0.55)' }} />
                      {f.estado !== 'pronta' && <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-sm">🔒</span>}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded px-3 py-3 flex flex-col gap-2" style={PAINEL} aria-label="Loja de pontos">
            <p className="font-cinzel font-black text-sm" style={{ color: OURO }}>LOJA DE PONTOS</p>
            <ul className="flex flex-col gap-1.5">
              {g.loja.map((i) => {
                const pode = g.saldo >= i.custo && i.restantes > 0;
                return (
                  <li key={i.id} className="flex items-center gap-2">
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block text-[13px] font-cinzel font-bold" style={{ color: '#fff4d6' }}>{i.nome}</span>
                      <span className="block text-[11px]" style={{ color: '#c9b48a' }}>Restam {i.restantes} de {i.limite} no mês</span>
                    </span>
                    <button type="button" disabled={!pode || ocupado} onClick={() => void agir({ acao: 'loja', item: i.id, quantidade: 1 })} className="shrink-0 rounded px-3 py-2 text-[12px] font-cinzel font-bold cursor-pointer active:translate-y-px disabled:cursor-not-allowed" style={{ background: pode ? 'linear-gradient(135deg,#8e1f1a,#4a0d12)' : 'rgba(40,30,50,0.8)', border: `1px solid ${pode ? OURO + '88' : '#4a3d5a'}`, color: pode ? '#fff4d6' : '#8a7d9a' }} aria-label={`Comprar ${i.nome} por ${i.custo} pontos`}>
                      {i.custo} pts
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      )}
    </MolduraDeEventos>
  );
}
