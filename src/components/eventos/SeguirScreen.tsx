'use client';

import React, { useEffect, useState } from 'react';
import type { CharacterDocument } from '@/server/characterService';
import type { RespostaDosEventos } from '@/server/eventos';
import { ESPERA_DO_SEGUIR_MS, type RedeDoSeguir } from '@/rules/eventos';
import { EVENTOS_UI } from '@/assets/eventosUi';
import { Img, Mensagens, MolduraDeEventos, OURO, PAINEL } from './Moldura';
import { useEventos } from './useEventos';

const ICONE: Record<RedeDoSeguir, string> = { whatsapp: EVENTOS_UI.iconeWhatsapp, tiktok: EVENTOS_UI.iconeTiktok, instagram: EVENTOS_UI.iconeInstagram };

interface Props {
  character: CharacterDocument;
  onCharacterChange: (c: CharacterDocument) => void;
  tokenFresco: () => Promise<string | null>;
  estadoInicial?: RespostaDosEventos;
}

/** O Evento de Seguir: abre a página da rede e, passados alguns segundos, o jogador resgata 50 Diamantes (uma vez por rede). */
export function SeguirScreen({ onCharacterChange, tokenFresco, estadoInicial }: Props) {
  const { dados, ocupado, erro, aviso, chamar } = useEventos(tokenFresco, onCharacterChange, estadoInicial);
  // a rede cuja espera ainda corre (só no navegador: o servidor confere o tempo de verdade)
  const [esperando, setEsperando] = useState<Partial<Record<RedeDoSeguir, number>>>({});
  const [, forcar] = useState(0);
  useEffect(() => {
    const t = setInterval(() => forcar((n) => n + 1), 500);
    return () => clearInterval(t);
  }, []);

  const seguir = async (rede: RedeDoSeguir, url: string) => {
    if (url) window.open(url, '_blank', 'noopener,noreferrer');
    setEsperando((e) => ({ ...e, [rede]: Date.now() }));
    await chamar('/api/eventos/seguir', 'POST', { acao: 'abrir', rede });
  };

  return (
    <MolduraDeEventos voltar="/eventos">
      <Img src={EVENTOS_UI.bannerSeguir} className="w-full h-auto" alt="Evento de Seguir" />
      <section className="rounded px-3 py-2 text-[12px] leading-snug" style={PAINEL}>
        <p className="font-cinzel font-black text-sm mb-1" style={{ color: OURO }}>COMO FUNCIONA?</p>
        <ol className="list-decimal pl-4 flex flex-col gap-0.5">
          <li>Toque em &quot;Seguir agora&quot; e siga a nossa página.</li>
          <li>Volte ao jogo, espere alguns segundos e toque em &quot;Resgatar&quot;.</li>
          <li>Cada rede dá <b style={{ color: '#9fd8ff' }}>50 Diamantes</b>, uma vez por conta.</li>
        </ol>
      </section>
      <Mensagens erro={erro} aviso={aviso} />
      {!dados && !erro && <p className="text-center text-sm font-cinzel" style={{ color: '#c9b48a' }}>Carregando...</p>}
      <ul className="flex flex-col gap-2">
        {dados?.visao.seguir.map((r) => {
          const inicio = esperando[r.rede];
          const falta = inicio ? Math.max(0, Math.ceil((ESPERA_DO_SEGUIR_MS - (Date.now() - inicio)) / 1000)) : 0;
          const aberta = r.estado === 'aberta' || !!inicio;
          return (
            <li key={r.rede} className="flex items-center gap-3 rounded px-3 py-2" style={PAINEL}>
              <Img src={ICONE[r.rede]} className="w-12 h-12 object-contain shrink-0" alt={r.nome} />
              <div className="min-w-0 flex-1 leading-tight">
                <p className="font-cinzel font-bold text-sm">{r.nome}</p>
                <p className="flex items-center gap-1 text-[12px] font-bold" style={{ color: '#9fd8ff' }}><Img src={EVENTOS_UI.diamante} className="w-5 h-5 object-contain" />×{r.diamantes}</p>
              </div>
              {r.estado === 'resgatada' ? (
                <span className="shrink-0 w-28 text-center text-[12px] font-cinzel font-bold" style={{ color: '#7BC47F' }}>✓ Resgatado</span>
              ) : aberta ? (
                <button type="button" disabled={ocupado || falta > 0} onClick={() => void chamar('/api/eventos/seguir', 'POST', { acao: 'resgatar', rede: r.rede })} className="relative shrink-0 w-28 active:translate-y-px disabled:cursor-not-allowed cursor-pointer" aria-label={falta > 0 ? `Resgatar em ${falta} segundos` : 'Resgatar'}>
                  <Img src={EVENTOS_UI.btnResgatar} className="w-full h-auto" style={falta > 0 ? { filter: 'grayscale(1) brightness(0.55)' } : undefined} />
                  {falta > 0 && <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center font-cinzel font-black text-sm" style={{ color: '#fff4d6' }}>{falta}s</span>}
                </button>
              ) : (
                <button type="button" disabled={ocupado} onClick={() => void seguir(r.rede, r.url)} className="shrink-0 w-28 active:translate-y-px cursor-pointer disabled:cursor-not-allowed" aria-label={`Seguir ${r.nome}`}>
                  <Img src={EVENTOS_UI.btnSeguir} className="w-full h-auto" />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <p className="text-center text-[11px]" style={{ color: '#c9b48a' }}>Evento permanente</p>
    </MolduraDeEventos>
  );
}
