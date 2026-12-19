'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import type { CharacterDocument } from '@/server/characterService';
import type { RespostaDosEventos, VisaoDoEvento } from '@/server/eventos';
import type { IdDoEvento } from '@/rules/eventos';
import { EVENTOS_UI } from '@/assets/eventosUi';
import { Img, Mensagens, MolduraDeEventos, PilulaDeTempo, tempoRestante } from './Moldura';
import { useEventos } from './useEventos';

const BANNER: Record<IdDoEvento, string> = {
  recrutamento: EVENTOS_UI.bannerRecrutamento,
  seguir: EVENTOS_UI.bannerSeguir,
  gastos: EVENTOS_UI.bannerGastos,
  crescimento7: EVENTOS_UI.bannerCrescimento7,
  crescimento14: EVENTOS_UI.bannerCrescimento14,
  escada: EVENTOS_UI.bannerEscada,
};

const DESTINO: Partial<Record<IdDoEvento, string>> = {
  seguir: '/eventos/seguir',
  recrutamento: '/eventos/recrutamento',
  gastos: '/eventos/gastos',
  escada: '/eventos/escada',
  crescimento7: '/eventos/crescimento?e=7',
  crescimento14: '/eventos/crescimento?e=14',
};

interface Props {
  character: CharacterDocument;
  onCharacterChange: (c: CharacterDocument) => void;
  tokenFresco: () => Promise<string | null>;
  /** Só para a prévia: o estado, sem chamar o servidor. */
  estadoInicial?: RespostaDosEventos;
  agora?: Date;
}

/** O Hub de Eventos: um cartão por evento (arte do Yuri). Os que ainda não foram construídos aparecem apagados, "Em breve". */
export function EventosScreen({ onCharacterChange, tokenFresco, estadoInicial, agora: agoraDaProp }: Props) {
  const { dados, erro, aviso } = useEventos(tokenFresco, onCharacterChange, estadoInicial);
  const [agora, setAgora] = useState<Date>(agoraDaProp ?? new Date());
  useEffect(() => {
    if (agoraDaProp) return;
    const t = setInterval(() => setAgora(new Date()), 30000);
    return () => clearInterval(t);
  }, [agoraDaProp]);

  return (
    <MolduraDeEventos voltar="/hub">
      <header className="flex flex-col items-center gap-1 -mt-2">
        <Img src={EVENTOS_UI.titulo} className="w-[72%] h-auto" alt="Eventos" />
        <Img src={EVENTOS_UI.subtitulo} className="w-[78%] h-auto -mt-2" />
      </header>
      <Mensagens erro={erro} aviso={aviso} />
      {!dados && !erro && <p className="text-center text-sm font-cinzel" style={{ color: '#c9b48a' }}>Carregando os eventos...</p>}
      <ul className="flex flex-col gap-3" aria-label="Eventos">
        {dados?.visao.eventos.map((e) => <CartaoDoEvento key={e.id} evento={e} agora={agora} />)}
      </ul>
    </MolduraDeEventos>
  );
}

function CartaoDoEvento({ evento, agora }: { evento: VisaoDoEvento; agora: Date }) {
  const aberto = evento.situacao === 'aberto';
  const destino = DESTINO[evento.id];
  return (
    <li className="relative">
      <Img src={BANNER[evento.id]} className="w-full h-auto" style={aberto ? undefined : { filter: 'grayscale(0.85) brightness(0.6)' }} alt={evento.nome} />
      {evento.novo && <Img src={EVENTOS_UI.novo} className="absolute -top-2 -right-1 w-16 h-auto" />}
      <div className="flex items-center justify-between gap-2 mt-1.5 px-1">
        {aberto ? <PilulaDeTempo texto={evento.terminaEm ? tempoRestante(evento.terminaEm, agora) : 'Evento permanente'} /> : <span className="rounded px-2 py-1 text-[12px] font-cinzel font-bold" style={{ background: 'rgba(8,4,14,0.85)', border: '1px solid #6b5a3a', color: '#c9b48a' }}>Em breve</span>}
        {aberto && destino ? (
          <Link href={destino} className="w-28 shrink-0 active:translate-y-px" aria-label={`Acessar: ${evento.nome}`}>
            <Img src={EVENTOS_UI.btnAcessar} className="w-full h-auto" />
          </Link>
        ) : (
          <span className="w-28 shrink-0" aria-hidden="true" />
        )}
      </div>
    </li>
  );
}
