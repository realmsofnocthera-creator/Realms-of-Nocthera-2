'use client';

import React from 'react';
import type { CharacterDocument } from '@/server/characterService';
import type { RespostaDosEventos } from '@/server/eventos';
import { CRESCIMENTOS, type RecompensaDeEvento } from '@/rules/eventos';
import { EVENTOS_UI } from '@/assets/eventosUi';
import { HUD_ICONS } from '@/assets/hud';
import { Img, Mensagens, MolduraDeEventos, OURO, PAINEL, PilulaDeTempo, tempoRestante } from './Moldura';
import { useEventos } from './useEventos';

interface Props {
  evento: 'crescimento7' | 'crescimento14';
  character: CharacterDocument;
  onCharacterChange: (c: CharacterDocument) => void;
  tokenFresco: () => Promise<string | null>;
  estadoInicial?: RespostaDosEventos;
  agora?: Date;
}

function Premio({ r }: { r: RecompensaDeEvento }) {
  return (
    <span className="flex items-center gap-2">
      {r.diamantes ? (
        <span className="flex items-center gap-1 text-[12px] font-cinzel font-bold" style={{ color: '#9fd8ff' }}>
          <Img src={EVENTOS_UI.diamante} className="w-6 h-6 object-contain" />×{r.diamantes.toLocaleString('pt-BR')}
        </span>
      ) : null}
      {r.ouro ? (
        <span className="flex items-center gap-1 text-[12px] font-cinzel font-bold" style={{ color: OURO }}>
          <Img src={HUD_ICONS.ouro} className="w-5 h-5 object-contain" />×{r.ouro.toLocaleString('pt-BR')}
        </span>
      ) : null}
    </span>
  );
}

/** O Evento de Crescimento (7 ou 14 dias): uma missão abre por dia e a recompensa final sai com as 7 resgatadas. */
export function CrescimentoScreen({ evento, onCharacterChange, tokenFresco, estadoInicial, agora = new Date() }: Props) {
  const def = CRESCIMENTOS[evento];
  const { dados, ocupado, erro, aviso, chamar } = useEventos(tokenFresco, onCharacterChange, estadoInicial);
  const sit = dados?.visao.crescimento.find((s) => s.id === evento);
  const resgatar = (dia: number | 'final') => void chamar('/api/eventos/crescimento', 'POST', { evento, dia });

  return (
    <MolduraDeEventos voltar="/eventos">
      <Img src={evento === 'crescimento7' ? EVENTOS_UI.bannerCrescimento7 : EVENTOS_UI.bannerCrescimento14} className="w-full h-auto" alt={def.nome} />
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-cinzel font-bold" style={{ color: '#fff4d6' }}>{sit?.ativo ? `Dia ${Math.min(sit.diaDoEvento, def.dias)} de ${def.dias}` : 'Evento encerrado para esta conta'}</span>
        {sit?.ativo && <PilulaDeTempo texto={tempoRestante(sit.terminaEm, agora)} />}
      </div>
      <Mensagens erro={erro} aviso={aviso} />
      {!dados && !erro && <p className="text-center text-sm font-cinzel" style={{ color: '#c9b48a' }}>Carregando...</p>}
      <ol className="flex flex-col gap-2">
        {def.missoes.map((m) => {
          const estado = sit?.missoes.find((x) => x.dia === m.dia)?.estado ?? 'futura';
          return (
            <li key={m.dia} className="flex items-center gap-2 rounded px-2 py-2" style={{ ...PAINEL, opacity: estado === 'futura' ? 0.6 : 1 }}>
              <span className="shrink-0 w-14 text-center font-cinzel font-black text-[13px] leading-tight rounded py-1" style={{ background: 'linear-gradient(135deg,#8e1f1a,#4a0d12)', color: '#fff4d6', border: `1px solid ${OURO}88` }}>
                DIA<br />{m.dia}
              </span>
              <div className="min-w-0 flex-1 flex flex-col gap-1">
                <p className="text-[12px] leading-tight">{m.texto}</p>
                <Premio r={m.recompensa} />
              </div>
              <BotaoDaMissao estado={estado} desligado={ocupado} aoResgatar={() => resgatar(m.dia)} />
            </li>
          );
        })}
      </ol>
      <section className="rounded px-3 py-3 flex items-center gap-3" style={PAINEL} aria-label="Recompensa final">
        <Img src={EVENTOS_UI.presente} className="w-16 h-16 object-contain shrink-0" style={sit?.final === 'bloqueada' ? { filter: 'grayscale(0.8) brightness(0.7)' } : undefined} />
        <div className="min-w-0 flex-1 flex flex-col gap-1">
          <p className="font-cinzel font-black text-sm" style={{ color: OURO }}>RECOMPENSA FINAL</p>
          <p className="text-[11px]" style={{ color: '#c9b48a' }}>Recompensa especial ao resgatar os {def.dias} dias!</p>
          <Premio r={def.final} />
        </div>
        <BotaoDaMissao estado={sit?.final === 'resgatada' ? 'resgatada' : sit?.final === 'pronta' ? 'pronta' : 'futura'} desligado={ocupado} aoResgatar={() => resgatar('final')} />
      </section>
    </MolduraDeEventos>
  );
}

function BotaoDaMissao({ estado, desligado, aoResgatar }: { estado: 'futura' | 'pendente' | 'pronta' | 'resgatada'; desligado: boolean; aoResgatar: () => void }) {
  if (estado === 'resgatada') return <span className="shrink-0 w-24 text-center text-[12px] font-cinzel font-bold" style={{ color: '#7BC47F' }}>✓ Resgatado</span>;
  const pronta = estado === 'pronta';
  return (
    <button type="button" disabled={!pronta || desligado} onClick={aoResgatar} aria-label={pronta ? 'Resgatar' : estado === 'pendente' ? 'Missão ainda não cumprida' : 'Ainda bloqueada'} className="relative shrink-0 w-24 active:translate-y-px disabled:cursor-not-allowed cursor-pointer">
      <Img src={EVENTOS_UI.btnResgatar} className="w-full h-auto" style={pronta ? undefined : { filter: 'grayscale(1) brightness(0.55)' }} />
      {!pronta && <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-sm">{estado === 'pendente' ? '⏳' : '🔒'}</span>}
    </button>
  );
}
