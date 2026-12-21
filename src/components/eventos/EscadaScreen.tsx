'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { CharacterDocument } from '@/server/characterService';
import type { EntradaDoPodioDaEscada, RespostaDaEscada, VisaoDoCaminho, VisaoDoMarco } from '@/server/escada';
import { resolveAvatarSrc } from '@/assets/avatars';
import { arteDaSkin } from '@/assets/cosmeticosArte';
import { FEIXES_DO_PODIO, MEDALHAS_DO_PODIO, PODIO } from '@/assets/rankingUi';
import { EVENTOS_UI, ICONES_DA_ESCADA } from '@/assets/eventosUi';
import { CONTORNO, LUGARES } from '@/components/social/RankingScreen';
import { Img, Mensagens, MolduraDeEventos, OURO, PAINEL, PIXEL, PilulaDeTempo, tempoRestante } from './Moldura';
import { useEventos } from './useEventos';

interface Props {
  character: CharacterDocument;
  onCharacterChange: (c: CharacterDocument) => void;
  tokenFresco: () => Promise<string | null>;
  estadoInicial?: RespostaDaEscada;
  /** Só na prévia: o caminho e o marco que abrem selecionados. */
  caminhoInicial?: string;
  marcoInicial?: string;
}

const hora = (iso: string) => new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(', ', ' ');
const COR_DO_PESO = { 1: '#7fd68a', 2: '#8cc8ff', 3: '#ff9a6a' } as const;

/** A arte do jogador no pódio: a skin equipada (corpo inteiro) ou o avatar. */
function Figura({ e, altura }: { e: EntradaDoPodioDaEscada; altura: number }) {
  const skin = arteDaSkin(e.skinId);
  const src = skin?.corpo ?? skin?.retrato ?? resolveAvatarSrc(e.avatarId, e.classeId);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={`Personagem de ${e.nome}`} draggable={false} className="block object-contain select-none pointer-events-none" style={{ height: `${altura}cqw`, width: `${altura * (2 / 3)}cqw`, filter: 'drop-shadow(0 0.6cqw 0.4cqw rgba(0,0,0,0.6))' }} />
  );
}

/** O pódio do ranking (mesma arte e posições), com a skin de cada jogador em cima e a hora em que chegou ao marco. */
function PodioDaCorrida({ entradas }: { entradas: EntradaDoPodioDaEscada[] }) {
  return (
    <div className="rounded overflow-hidden" style={{ ...PAINEL, containerType: 'inline-size' }}>
      <div className="relative w-full pt-[8cqw]">
        <div role="list" aria-label="Pódio do marco" className="relative w-full" style={{ aspectRatio: '1536 / 965' }}>
          {LUGARES.map((l, i) => (
            <React.Fragment key={`f${i}`}>
              <span aria-hidden="true" className="absolute" style={{ left: `${l.x}%`, top: `${l.topo - (l.altura / 58.5) * 100 - 2}%`, bottom: `${100 - l.topo}%`, width: `${l.feixe}cqw`, transform: 'translateX(-50%)', background: `linear-gradient(180deg, ${FEIXES_DO_PODIO[i]}00 0%, ${FEIXES_DO_PODIO[i]}55 55%, ${FEIXES_DO_PODIO[i]}99 100%)`, clipPath: 'polygon(14% 0, 86% 0, 100% 100%, 0 100%)' }} />
              <span aria-hidden="true" className="absolute font-cinzel font-black leading-none" style={{ left: `${l.x}%`, top: `${l.topo - (l.altura / 58.5) * 100 * 0.55}%`, transform: 'translate(-50%, -50%)', fontSize: `${l.altura * 0.62}cqw`, color: FEIXES_DO_PODIO[i], opacity: 0.32 }}>{i + 1}</span>
            </React.Fragment>
          ))}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PODIO} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 w-full h-full" style={{ ...PIXEL, mixBlendMode: 'lighten', WebkitMaskImage: 'radial-gradient(ellipse 62% 70% at 50% 58%, #000 70%, transparent 100%)', maskImage: 'radial-gradient(ellipse 62% 70% at 50% 58%, #000 70%, transparent 100%)' }} />
          {LUGARES.map((l, i) => {
            const e = entradas[i];
            return (
              <div key={i} role="listitem" aria-label={e ? `${i + 1}º lugar: ${e.nome}, às ${hora(e.em)}` : `${i + 1}º lugar vago`}>
                <div className="absolute flex justify-center" style={{ left: `${l.x}%`, top: `${l.topo}%`, transform: 'translate(-50%, -100%)', marginTop: '0.6cqw' }}>
                  {e ? <Figura e={e} altura={l.altura} /> : <span className="font-cinzel font-bold leading-none" style={{ fontSize: `${l.altura * 0.5}cqw`, color: '#3A5B7A' }}>?</span>}
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={MEDALHAS_DO_PODIO[i]} alt="" aria-hidden="true" draggable={false} className="absolute object-contain" style={{ left: `${l.x}%`, top: `${l.medalha}%`, width: '8cqw', height: '8cqw', transform: 'translate(-50%, -50%)', ...PIXEL }} />
                <p className="absolute text-center font-cinzel font-extrabold leading-none" style={{ left: `${l.x}%`, top: `${l.nome}%`, width: `${l.larguraTexto}cqw`, transform: 'translate(-50%, -50%)', fontSize: '2.3cqw', color: e?.eu ? '#6FE3EE' : '#F5F3E0', textShadow: CONTORNO }}>
                  <span className="block truncate">{e ? <span translate="no">{e.nome}</span> : 'Vago'}</span>
                </p>
                {e && (
                  <p className="absolute text-center font-bold leading-none tabular-nums whitespace-nowrap" style={{ left: `${l.x}%`, top: `${l.valor}%`, transform: 'translate(-50%, -50%)', fontSize: '2.1cqw', color: '#FFF3C4', textShadow: CONTORNO }}>
                    {hora(e.em)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** A Escada do Crescimento: escolha o caminho (modo) na lista horizontal, o marco, e veja o pódio de quem chegou primeiro. */
export function EscadaScreen({ onCharacterChange, tokenFresco, estadoInicial, caminhoInicial, marcoInicial }: Props) {
  const { dados, ocupado, erro, aviso, chamar } = useEventos<RespostaDaEscada>(tokenFresco, onCharacterChange, estadoInicial, '/api/eventos/escada');
  const [caminhoId, setCaminhoId] = useState<string>(caminhoInicial ?? 'cacada');
  const [marcoId, setMarcoId] = useState<string | null>(marcoInicial ?? null);
  const caminhos = dados?.escada.caminhos ?? [];
  const caminho: VisaoDoCaminho | undefined = caminhos.find((c) => c.id === caminhoId) ?? caminhos[0];
  const marco: VisaoDoMarco | undefined = caminho?.marcos.find((m) => m.id === marcoId) ?? caminho?.marcos[0];
  const podio = dados?.podio && dados.podio.marco === marco?.id ? dados.podio : null;

  // Abre o pódio do marco escolhido (a cada troca de caminho ou de marco).
  useEffect(() => {
    if (!marco || podio) return;
    void chamar(`/api/eventos/escada?marco=${marco.id}`, 'GET');
    // só quando o marco muda
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [marco?.id, !!dados]);

  // Mantém o caminho escolhido à vista na lista horizontal.
  const listaRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ativo = listaRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    ativo?.scrollIntoView?.({ inline: 'center', block: 'nearest', behavior: 'auto' });
  }, [caminho?.id, !!dados]);

  const escolherCaminho = (id: string) => {
    setCaminhoId(id);
    setMarcoId(null);
  };

  return (
    <MolduraDeEventos voltar="/eventos">
      <Img src={EVENTOS_UI.bannerEscada} className="w-full h-auto" alt="Escada do Crescimento" />
      <Mensagens erro={erro} aviso={aviso} />
      {!dados && !erro && <p className="text-center text-sm font-cinzel" style={{ color: '#c9b48a' }}>Carregando...</p>}
      {dados && caminho && marco && (
        <>
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-[11px]" style={{ color: '#c9b48a' }}>{new Date() < new Date(dados.escada.fim) ? 'A corrida termina em' : 'Corrida encerrada: o pódio fica registrado.'}</span>
            {new Date() < new Date(dados.escada.fim) && <PilulaDeTempo texto={tempoRestante(dados.escada.fim, new Date())} />}
          </div>
          <p className="text-[12px] px-1" style={{ color: '#c9b48a' }}>Chegue primeiro a cada marco. Quem chega em 1º, 2º e 3º leva o prêmio maior; do 4º ao {dados.escada.posicoesComPremio}º, um prêmio menor.</p>

          <nav aria-label="Caminhos" className="-mx-3 px-3 overflow-x-auto">
            <ul ref={listaRef} className="flex gap-2 w-max pb-1">
              {caminhos.map((c) => {
                const feitos = c.marcos.filter((m) => m.atingido).length;
                const ativo = c.id === caminho.id;
                return (
                  <li key={c.id}>
                    <button type="button" onClick={() => escolherCaminho(c.id)} aria-pressed={ativo} className="flex flex-col items-center gap-0.5 rounded px-3 py-2 min-w-[84px] cursor-pointer active:translate-y-px" style={{ background: ativo ? 'linear-gradient(180deg,#5a1a1c,#2a0a10)' : 'rgba(18,9,28,0.88)', border: `2px solid ${ativo ? OURO : '#4a3d5a'}` }}>
                      <Img src={ICONES_DA_ESCADA[c.id]} className="w-8 h-8" style={PIXEL} />
                      <span className="text-[12px] font-cinzel font-bold whitespace-nowrap" style={{ color: ativo ? '#fff4d6' : '#c9b48a' }}>{c.nome}</span>
                      <span className="text-[10px]" style={{ color: '#9d8fb0' }}>{feitos}/{c.marcos.length}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <section className="rounded px-3 py-3 flex flex-col gap-2" style={PAINEL} aria-label={`Marcos: ${caminho.nome}`}>
            <p className="text-[12px]" style={{ color: '#c9b48a' }}>{caminho.descricao}</p>
            <ol className="-mx-1 px-1 overflow-x-auto">
              <div className="flex items-stretch gap-1 w-max">
                {caminho.marcos.map((m, i) => {
                  const ativo = m.id === marco.id;
                  return (
                    <li key={m.id} className="flex items-center gap-1">
                      <button type="button" onClick={() => setMarcoId(m.id)} aria-pressed={ativo} className="flex flex-col items-center justify-center gap-0.5 rounded px-2 py-2 w-[92px] h-full cursor-pointer active:translate-y-px" style={{ background: ativo ? 'rgba(243,199,105,0.18)' : 'rgba(0,0,0,0.35)', border: `2px solid ${ativo ? OURO : COR_DO_PESO[m.peso] + '66'}` }}>
                        <Img src={ICONES_DA_ESCADA[m.resgatado ? 'resgatado' : m.atingido ? 'atingido' : 'bloqueado']} className="w-6 h-6" style={PIXEL} />
                        <span className="text-[11px] font-cinzel font-bold text-center leading-tight" style={{ color: '#fff4d6' }}>{m.nome}</span>
                        <span className="text-[10px] font-bold" style={{ color: COR_DO_PESO[m.peso] }}>até {m.premio.podio[0]}◆</span>
                      </button>
                      {i < caminho.marcos.length - 1 && <span aria-hidden="true" className="text-[14px]" style={{ color: '#6b5a3a' }}>›</span>}
                    </li>
                  );
                })}
              </div>
            </ol>
          </section>

          <section className="flex flex-col gap-2" aria-label={`Pódio: ${marco.nome}`}>
            <p className="font-cinzel font-black text-sm px-1" style={{ color: OURO }}>{marco.nome.toUpperCase()}</p>
            <PodioDaCorrida entradas={podio?.entradas ?? []} />
            {!podio && <p className="text-center text-[12px]" style={{ color: '#c9b48a' }}>Carregando o pódio...</p>}
            {podio && podio.entradas.length > 3 && (
              <ul className="rounded px-3 py-2 flex flex-col gap-1" style={PAINEL}>
                {podio.entradas.slice(3).map((e) => (
                  <li key={e.posicao} className="flex items-center gap-2 text-[12px]" style={{ color: e.eu ? '#6FE3EE' : '#f5e6c0' }}>
                    <span className="w-6 font-cinzel font-black text-right">{e.posicao}º</span>
                    <span className="flex-1 truncate font-cinzel font-bold" translate="no">{e.nome}</span>
                    <span className="tabular-nums" style={{ color: '#c9b48a' }}>{hora(e.em)}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="rounded px-3 py-3 flex flex-col gap-2" style={PAINEL}>
              <p className="text-[12px]" style={{ color: '#c9b48a' }}>
                Diamantes: 1º <b style={{ color: '#fff4d6' }}>{marco.premio.podio[0]}◆</b> · 2º <b style={{ color: '#fff4d6' }}>{marco.premio.podio[1]}◆</b> · 3º <b style={{ color: '#fff4d6' }}>{marco.premio.podio[2]}◆</b> · 4º ao {dados.escada.posicoesComPremio}º <b style={{ color: '#fff4d6' }}>{marco.premio.resto}◆</b>
              </p>
              <ul className="text-[12px] flex flex-col gap-0.5" style={{ color: '#c9b48a' }}>
                <li><b style={{ color: '#fff4d6' }}>1º ao 3º</b> também levam: <b style={{ color: '#fff4d6' }}>{marco.premio.extrasPodio}</b></li>
                <li><b style={{ color: '#fff4d6' }}>4º ao {dados.escada.posicoesComPremio}º</b> também levam: <b style={{ color: '#fff4d6' }}>{marco.premio.extrasResto}</b></li>
              </ul>
              {podio && !podio.meu && <p className="text-[13px] font-cinzel font-bold" style={{ color: '#9d8fb0' }}>Você ainda não chegou neste marco.</p>}
              {podio?.meu && (
                <div className="flex items-center gap-2">
                  <p className="flex-1 text-[13px] font-cinzel font-bold leading-tight" style={{ color: '#fff4d6' }}>
                    Você chegou em {podio.meu.posicao}º lugar ({hora(podio.meu.em)}).
                    <span className="block text-[11px] font-normal" style={{ color: '#c9b48a' }}>{podio.meu.resgatado ? 'Prêmio já resgatado.' : podio.meu.premio ? `Prêmio: ${podio.meu.premio} Diamantes${podio.meu.extras ? ` + ${podio.meu.extras}` : ''}.` : `Fora do top ${dados.escada.posicoesComPremio}: sem prêmio.`}</span>
                  </p>
                  {!podio.meu.resgatado && podio.meu.premio > 0 && (
                    <button type="button" disabled={ocupado} onClick={() => void chamar('/api/eventos/escada', 'POST', { acao: 'resgatar', marco: marco.id })} className="w-28 shrink-0 active:translate-y-px cursor-pointer" aria-label={`Resgatar prêmio de ${marco.nome}`}>
                      <Img src={EVENTOS_UI.btnResgatar} className="w-full h-auto" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </MolduraDeEventos>
  );
}
