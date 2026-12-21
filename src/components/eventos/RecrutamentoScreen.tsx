'use client';

import React, { useState } from 'react';
import type { CharacterDocument } from '@/server/characterService';
import type { RespostaDoRecrutamento } from '@/server/recrutamento';
import type { RecompensaDeEvento } from '@/rules/eventos';
import { EVENTOS_UI } from '@/assets/eventosUi';
import { HUD_ICONS } from '@/assets/hud';
import { Img, Mensagens, MolduraDeEventos, OURO, PAINEL } from './Moldura';
import { useEventos } from './useEventos';

interface Props {
  character: CharacterDocument;
  onCharacterChange: (c: CharacterDocument) => void;
  tokenFresco: () => Promise<string | null>;
  estadoInicial?: RespostaDoRecrutamento;
}

const NOME_DO_MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const nomeDoMes = (mes: string) => `${NOME_DO_MES[Number(mes.slice(5, 7)) - 1]} de ${mes.slice(0, 4)}`;

function Premio({ r }: { r: RecompensaDeEvento }) {
  return (
    <span className="flex items-center gap-2">
      {r.diamantes ? (
        <span className="flex items-center gap-1 text-[12px] font-cinzel font-bold" style={{ color: '#9fd8ff' }}>
          <Img src={EVENTOS_UI.diamante} className="w-5 h-5 object-contain" />×{r.diamantes.toLocaleString('pt-BR')}
        </span>
      ) : null}
      {r.ouro ? (
        <span className="flex items-center gap-1 text-[12px] font-cinzel font-bold" style={{ color: OURO }}>
          <Img src={HUD_ICONS.ouro} className="w-4 h-4 object-contain" />×{r.ouro.toLocaleString('pt-BR')}
        </span>
      ) : null}
    </span>
  );
}

const MEDALHA = ['🥇', '🥈', '🥉'];

/** O Evento de Recrutamento (infinito): o código do jogador, onde digitar o de um amigo, os marcos de recrutados e o pódio do mês. */
export function RecrutamentoScreen({ onCharacterChange, tokenFresco, estadoInicial }: Props) {
  const { dados, ocupado, erro, aviso, chamar } = useEventos<RespostaDoRecrutamento>(tokenFresco, onCharacterChange, estadoInicial, '/api/eventos/recrutamento');
  const [digitado, setDigitado] = useState('');
  const [copiado, setCopiado] = useState(false);
  const v = dados?.recrutamento;
  const agir = (corpo: Record<string, unknown>) => chamar('/api/eventos/recrutamento', 'POST', corpo);

  const copiar = async () => {
    if (!v) return;
    try {
      await navigator.clipboard.writeText(v.codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* sem permissão da área de transferência: o código está na tela */
    }
  };

  return (
    <MolduraDeEventos voltar="/eventos">
      <Img src={EVENTOS_UI.bannerRecrutamento} className="w-full h-auto" alt="Evento de Recrutamento" />
      <Mensagens erro={erro} aviso={aviso} />
      {!v && !erro && <p className="text-center text-sm font-cinzel" style={{ color: '#c9b48a' }}>Carregando...</p>}
      {v && (
        <>
          <section className="rounded px-3 py-3 flex flex-col gap-2" style={PAINEL} aria-label="Seu código">
            <p className="font-cinzel font-black text-sm" style={{ color: OURO }}>SEU CÓDIGO DE RECRUTAMENTO</p>
            <div className="flex items-center gap-2">
              <span className="flex-1 rounded px-3 py-2 text-center font-mono font-bold text-lg tracking-wider" style={{ background: 'rgba(0,0,0,0.5)', border: `1px solid ${OURO}88`, color: '#fff4d6' }}>{v.codigo}</span>
              <button type="button" onClick={copiar} className="shrink-0 rounded px-3 py-2 text-[12px] font-cinzel font-bold cursor-pointer active:translate-y-px" style={{ background: 'linear-gradient(135deg,#8e1f1a,#4a0d12)', border: `1px solid ${OURO}88`, color: '#fff4d6' }}>{copiado ? 'Copiado!' : 'Copiar'}</button>
            </div>
            <p className="text-[12px] leading-snug" style={{ color: '#c9b48a' }}>
              Para cada amigo novo que digitar o seu código e chegar ao nível {v.nivelParaContar}, você ganha <Premio r={v.recompensaPorRecrutado} />, mais os prêmios dos marcos e do pódio do mês. O seu amigo ganha <Premio r={v.recompensaDeQuemEntra} /> assim que digitar o código.
            </p>
            <p className="text-[13px] font-cinzel font-bold" style={{ color: '#fff4d6' }}>Você já recrutou {v.recrutados} {v.recrutados === 1 ? 'jogador' : 'jogadores'}</p>
          </section>

          <section className="rounded px-3 py-3 flex flex-col gap-2" style={PAINEL} aria-label="Usar o código de um amigo">
            <p className="font-cinzel font-black text-sm" style={{ color: OURO }}>TEM UM CÓDIGO DE AMIGO?</p>
            {v.uso === 'ja-usou' ? (
              <p className="text-[12px]" style={{ color: '#7BC47F' }}>✓ Você já usou o código de um amigo.{v.aguardandoNivel ? ` Chegue ao nível ${v.nivelParaContar} para o seu amigo ganhar a parte dele.` : ''}</p>
            ) : v.uso === 'conta-antiga' ? (
              <p className="text-[12px]" style={{ color: '#c9b48a' }}>O código de um amigo só vale nos primeiros {v.diasParaUsar} dias da conta.</p>
            ) : (
              <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); void agir({ acao: 'usar', codigo: digitado }).then((r) => r && setDigitado('')); }}>
                <input value={digitado} onChange={(e) => setDigitado(e.target.value.toUpperCase())} placeholder="NOCT-XXXX-XXXX" maxLength={14} autoCapitalize="characters" autoComplete="off" aria-label="Código do amigo" className="min-w-0 flex-1 rounded px-3 py-2 font-mono text-base tracking-wider" style={{ background: 'rgba(0,0,0,0.5)', border: `1px solid ${OURO}88`, color: '#fff4d6' }} />
                <button type="submit" disabled={ocupado || digitado.length < 8} className="shrink-0 w-24 active:translate-y-px disabled:cursor-not-allowed cursor-pointer" aria-label="Resgatar código">
                  <Img src={EVENTOS_UI.btnResgatar} className="w-full h-auto" style={ocupado || digitado.length < 8 ? { filter: 'grayscale(1) brightness(0.55)' } : undefined} />
                </button>
              </form>
            )}
          </section>

          <section className="rounded px-3 py-3 flex flex-col gap-2" style={PAINEL} aria-label="Marcos de recrutados">
            <p className="font-cinzel font-black text-sm" style={{ color: OURO }}>QUEM MAIS RECRUTA, MAIS GANHA</p>
            <ul className="flex flex-col gap-1.5">
              {v.marcos.map((m) => (
                <li key={m.recrutados} className="flex items-center gap-2" style={{ opacity: m.estado === 'bloqueado' ? 0.7 : 1 }}>
                  <span className="w-20 shrink-0 text-[12px] font-cinzel font-bold" style={{ color: '#fff4d6' }}>{m.recrutados} amigos</span>
                  <span className="flex-1"><Premio r={m.recompensa} /></span>
                  {m.estado === 'resgatado' ? (
                    <span className="w-24 text-center text-[12px] font-cinzel font-bold" style={{ color: '#7BC47F' }}>✓ Resgatado</span>
                  ) : (
                    <button type="button" disabled={m.estado !== 'pronto' || ocupado} onClick={() => void agir({ acao: 'marco', recrutados: m.recrutados })} className="relative w-24 shrink-0 active:translate-y-px disabled:cursor-not-allowed cursor-pointer" aria-label={m.estado === 'pronto' ? `Resgatar ${m.recrutados} amigos` : `Faltam amigos para ${m.recrutados}`}>
                      <Img src={EVENTOS_UI.btnResgatar} className="w-full h-auto" style={m.estado === 'pronto' ? undefined : { filter: 'grayscale(1) brightness(0.55)' }} />
                      {m.estado !== 'pronto' && <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-sm">🔒</span>}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded px-3 py-3 flex flex-col gap-2" style={PAINEL} aria-label="Pódio do mês">
            <div className="flex items-center gap-2">
              <Img src={EVENTOS_UI.trofeu} className="w-10 h-10 object-contain" />
              <div className="leading-tight">
                <p className="font-cinzel font-black text-sm" style={{ color: OURO }}>PÓDIO DE {nomeDoMes(v.mes).toUpperCase()}</p>
                <p className="text-[11px]" style={{ color: '#c9b48a' }}>Zera todo mês. Os 3 primeiros ganham no mês seguinte.</p>
              </div>
            </div>
            <ol className="flex flex-col gap-1">
              {v.podio.length === 0 && <li className="text-[12px]" style={{ color: '#c9b48a' }}>Ninguém recrutou neste mês ainda. Seja o primeiro!</li>}
              {v.podio.map((e) => (
                <li key={e.posicao} className="flex items-center gap-2 rounded px-2 py-1" style={{ background: e.voce ? 'rgba(201,168,76,0.18)' : 'transparent' }}>
                  <span className="w-8 text-center text-sm font-cinzel font-bold">{MEDALHA[e.posicao - 1] ?? `${e.posicao}º`}</span>
                  <span className="min-w-0 flex-1 truncate text-[13px]"><span translate="no">{e.nome}</span>{e.voce ? ' (você)' : ''}</span>
                  <span className="text-[13px] font-cinzel font-bold" style={{ color: '#fff4d6' }}>{e.recrutados}</span>
                  {e.posicao <= v.premiosDoPodio.length && <span className="w-24 flex justify-end"><Premio r={{ diamantes: v.premiosDoPodio[e.posicao - 1].diamantes }} /></span>}
                </li>
              ))}
            </ol>
            {v.premiosDoPodio[0]?.extras && <p className="text-[12px] rounded px-2 py-1" style={{ background: 'rgba(255,90,90,0.12)', border: '1px solid #FF5A5A66', color: '#ffd9d9' }}>🥇 O 1º lugar ainda leva: {v.premiosDoPodio[0].extras.join(' + ')}.</p>}
            <p className="text-[12px]" style={{ color: '#c9b48a' }}>{v.minhaPosicao ? `Você está em ${v.minhaPosicao}º, com ${v.meusNoMes} neste mês.` : 'Você ainda não recrutou ninguém neste mês.'}</p>
            {v.premioDoMesPassado && (
              <div className="flex items-center gap-2 rounded px-2 py-2" style={{ background: 'rgba(201,168,76,0.12)', border: `1px solid ${OURO}66` }}>
                <span className="flex-1 text-[12px] leading-tight">Você ficou em {v.premioDoMesPassado.posicao}º em {nomeDoMes(v.premioDoMesPassado.mes)}!<br /><Premio r={v.premioDoMesPassado.recompensa} /></span>
                {v.premioDoMesPassado.estado === 'resgatado' ? (
                  <span className="w-24 text-center text-[12px] font-cinzel font-bold" style={{ color: '#7BC47F' }}>✓ Resgatado</span>
                ) : (
                  <button type="button" disabled={ocupado} onClick={() => void agir({ acao: 'podio' })} className="w-24 shrink-0 active:translate-y-px cursor-pointer" aria-label="Resgatar prêmio do pódio">
                    <Img src={EVENTOS_UI.btnResgatar} className="w-full h-auto" />
                  </button>
                )}
              </div>
            )}
          </section>
        </>
      )}
    </MolduraDeEventos>
  );
}
