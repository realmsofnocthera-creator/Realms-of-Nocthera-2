'use client';

import React, { useCallback, useState } from 'react';
import Link from 'next/link';
import { Crown, Skull, TreeDeciduous } from 'lucide-react';
import type { CharacterDocument, RespostaTorreInvertida } from '@/server/characterService';
import { estrelaDoAndarInvertido, montarMonstroDaTorreInvertida } from '@/game/torreInvertida';
import { andaresDaListaInvertida, cenarioDoAndarInvertido, torreInvertidaDoPersonagem } from '@/lib/torreInvertidaTela';
import type { RecompensaInvertidaTela } from '@/lib/torreInvertidaTela';
import { TORRE_INVERTIDA } from '@/rules/torreInvertida';
import { nivelMaximoDoPersonagem } from '@/rules/grau';
import { TEXTOS_DA_TORRE_INVERTIDA as T } from '@/rules/textosDaTorreInvertida';
import { CENARIOS_DA_TORRE, FUNDOS_DA_TORRE, TORRE_UI } from '@/assets/torreUi';
import { MAPA_DO_POCO } from '@/assets/mapasDoPoco';
import { HUD_ICONS } from '@/assets/hud';
import { NOCTHERA_THEME } from '@/theme/theme';
import { CombateCacada } from '@/components/cacada/CombateCacada';
import { Pergaminho } from '@/components/torreCelestial/TorreCelestialScreen';

interface TorreInvertidaScreenProps {
  character: CharacterDocument;
  onCharacterChange: (c: CharacterDocument) => void;
  tokenFresco: () => Promise<string | null>;
  /** Começa numa etapa (para os testes e a pré-visualização); sem ela, começa na torre. */
  etapaInicial?: EtapaInvertida;
}

export type EtapaInvertida =
  | { tipo: 'torre' }
  | { tipo: 'combate'; antes: CharacterDocument; resposta: RespostaTorreInvertida }
  | { tipo: 'resultado'; antes: CharacterDocument; resposta: RespostaTorreInvertida };

const TINTA = '#3B2412';
const pixel = { imageRendering: 'pixelated' } as const;
/** A torre de cabeça para baixo: o fundo da Torre Celestial virado e tingido de violeta (provisório, feito por código). */
const FILTRO_DO_FUNDO = 'hue-rotate(60deg) saturate(0.85) brightness(0.7)';

/**
 * XP, ouro e o ponto da Árvore de um andar, em quadros pequenos. No nível máximo o XP não entra (o servidor descarta), então
 * a tela diz isso em vez de prometer "XP +120" (BAL-09).
 */
export function Recompensa({ r, tamanho = 38, noTeto = false }: { r: RecompensaInvertidaTela; tamanho?: number; noTeto?: boolean }) {
  const quadro = { width: tamanho, height: tamanho, backgroundImage: `url(${TORRE_UI.molduraPequena})`, backgroundSize: '100% 100%', ...pixel } as const;
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      <div className="relative shrink-0 flex items-center justify-center" style={quadro} title={T.ouro(r.ouro)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={HUD_ICONS.ouro} alt="Ouro" className="w-[62%] h-[62%] object-contain" draggable={false} />
        <span className="absolute -bottom-1 right-0 text-[9px] font-black leading-none px-0.5 rounded-sm" style={{ backgroundColor: '#000000cc', color: '#F5E3B3' }}>{r.ouro}</span>
      </div>
      {r.pontoDaArvore && (
        <div className="relative shrink-0 flex items-center justify-center" style={quadro} title={T.pontoDaArvore} role="img" aria-label={T.pontoDaArvore}>
          <TreeDeciduous className="w-[58%] h-[58%]" style={{ color: '#F3C769' }} />
          <span className="absolute -bottom-1 right-0 text-[9px] font-black leading-none px-0.5 rounded-sm" style={{ backgroundColor: '#000000cc', color: '#F5E3B3' }}>+1</span>
        </div>
      )}
      <b className="text-[11px]">{noTeto ? T.xpNoTeto : T.xp(r.xp)}</b>
    </div>
  );
}

function ListaDeAndares({ atual }: { atual: number }) {
  const lista = andaresDaListaInvertida(atual, 5);
  return (
    <ol aria-label="Andares" className="relative flex flex-col gap-2">
      <span aria-hidden className="absolute top-3 bottom-3 w-0.5" style={{ left: 5, backgroundColor: '#6b4a2a' }} />
      {lista.map((a) => (
        <li key={a.andar} className="flex items-center gap-1.5">
          <span className="shrink-0 w-3 h-3 rotate-45 border" style={{ backgroundColor: a.atual ? '#F3C769' : '#6b4a2a', borderColor: '#2b1a0c' }} aria-hidden />
          <div className="relative flex-1 min-w-0" style={{ aspectRatio: '300 / 228', backgroundImage: `url(${CENARIOS_DA_TORRE[cenarioDoAndarInvertido(a.andar)]})`, backgroundSize: '100% 100%', transform: 'scaleY(-1)', filter: a.atual ? 'drop-shadow(0 0 5px #F3C769)' : 'brightness(0.55) saturate(0.7)', ...pixel }}>
            {!a.atual && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={TORRE_UI.iconeCadeado} alt={T.bloqueado} draggable={false} className="absolute inset-0 m-auto w-[44%]" style={{ ...pixel, transform: 'scaleY(-1)' }} />
            )}
          </div>
          <span className="shrink-0 inline-flex items-center gap-0.5 text-[10px] font-cinzel font-black leading-none px-1 py-0.5 rounded-sm min-w-[34px] justify-center" style={{ backgroundColor: '#000000b0', color: a.chefe ? '#F3C769' : '#F5E3B3' }}>
            {a.chefe && <Crown className="w-2.5 h-2.5" aria-label={T.chefe} />}−{a.andar}
          </span>
        </li>
      ))}
    </ol>
  );
}

/**
 * Torre Invertida: o andar atual, o que ele dá (XP, ouro e, em 6 andares, 1 ponto da Árvore), o próximo chefe e a luta (com o replay da Caçada).
 * Toda regra (nível, andar e recompensas) é conferida no servidor; a tela só mostra. Não dá para voltar andares.
 */
export function TorreInvertidaScreen({ character, onCharacterChange, tokenFresco, etapaInicial }: TorreInvertidaScreenProps) {
  const { colors } = NOCTHERA_THEME;
  const [etapa, setEtapa] = useState<EtapaInvertida>(etapaInicial ?? { tipo: 'torre' });
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const descer = async () => {
    if (ocupado) return;
    setOcupado(true);
    setErro(null);
    try {
      const token = await tokenFresco();
      if (!token) throw new Error(T.sessaoExpirada);
      const res = await fetch('/api/torre-invertida/iniciar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ combateId: `tin-${crypto.randomUUID()}` }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || T.falhaAoDescer);
      setEtapa({ tipo: 'combate', antes: character, resposta: data as RespostaTorreInvertida });
    } catch (e) {
      setErro(e instanceof Error ? e.message : T.erroAoDescer);
    } finally {
      setOcupado(false);
    }
  };

  const terminarCombate = useCallback(() => {
    setEtapa((e) => {
      if (e.tipo !== 'combate') return e;
      onCharacterChange(e.resposta.character);
      return { tipo: 'resultado', antes: e.antes, resposta: e.resposta };
    });
  }, [onCharacterChange]);

  if (etapa.tipo === 'combate') {
    const { resposta, antes } = etapa;
    return (
      <CombateCacada
        resultado={resposta.resultado}
        personagem={antes}
        monstro={montarMonstroDaTorreInvertida(resposta.torre.andar)}
        titulo={`${T.titulo} · ${T.andar(resposta.torre.andar)} · ${resposta.torre.nome}`}
        estrela={estrelaDoAndarInvertido(resposta.torre.andar)}
        mapa={MAPA_DO_POCO}
        onFim={terminarCombate}
      />
    );
  }

  const torre = torreInvertidaDoPersonagem(character);
  const noTeto = character.nivel >= nivelMaximoDoPersonagem(character);
  const fundo = FUNDOS_DA_TORRE[Math.min(3, Math.floor(((torre.andar ?? TORRE_INVERTIDA.andares) - 1) * 4 / TORRE_INVERTIDA.andares))];
  const emTorre = etapa.tipo === 'torre' && !torre.completa && torre.andar !== null;

  return (
    <main className="min-h-dvh w-full flex justify-center select-none" style={{ backgroundColor: '#0b0a14', color: colors.text.primary }}>
      <div className="relative w-full max-w-[480px] h-dvh overflow-hidden flex flex-col">
        <div aria-hidden className="absolute inset-0" style={{ backgroundImage: `url(${fundo})`, backgroundSize: 'cover', backgroundPosition: 'right bottom', transform: 'scaleY(-1)', filter: FILTRO_DO_FUNDO, ...pixel }} />
        <header className="relative z-10 flex items-center gap-1 px-2 pt-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={TORRE_UI.iconeTorre} alt="" className="w-14 h-14 shrink-0" style={{ ...pixel, transform: 'scaleY(-1)' }} draggable={false} />
          <div className="relative flex-1 min-w-0 -ml-2 flex flex-col items-center justify-center" style={{ height: 46, backgroundImage: `url(${TORRE_UI.barraTitulo})`, backgroundSize: '100% 100%', ...pixel }}>
            <span className="font-cinzel font-black text-[13px] tracking-widest uppercase leading-none" style={{ color: '#F5E3B3' }}>{T.titulo}</span>
            <span className="font-cinzel font-bold text-[10px] leading-none mt-0.5" role="progressbar" aria-valuemin={0} aria-valuemax={TORRE_INVERTIDA.andares} aria-valuenow={torre.vencidos} style={{ color: '#C8A8F0' }}>{T.progresso(torre.vencidos, TORRE_INVERTIDA.andares)}</span>
          </div>
          <Link href="/provacoes" aria-label={T.voltar} className="shrink-0 active:scale-95">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={TORRE_UI.iconeCasa} alt="" className="w-14 h-14" style={pixel} draggable={false} />
          </Link>
        </header>

        {erro && <div role="alert" className="relative z-20 mx-3 mt-1 rounded px-2 py-1.5 text-xs font-semibold" style={{ backgroundColor: colors.status.danger, color: colors.text.primary }}>{erro}</div>}

        <div className="relative z-10 flex-1 min-h-0 flex justify-end px-1.5 pt-1">
          {etapa.tipo === 'torre' && torre.completa && (
            <Pergaminho className="self-start w-[62%]" style={{ color: TINTA }}><div className="font-cinzel font-black text-center text-sm" role="status">{T.fundo}</div></Pergaminho>
          )}
          {emTorre && (
            <Pergaminho className="w-[56%] max-h-full overflow-y-auto" style={{ color: TINTA }}>
              <ListaDeAndares atual={torre.andar as number} />
            </Pergaminho>
          )}
        </div>

        <Pergaminho className="relative z-10 mx-1.5 mb-1.5" style={{ color: TINTA }}>
          {emTorre && torre.andar !== null && (
            <>
              <section aria-label="Andar atual" className="flex gap-2">
                <div className="relative shrink-0 w-[34%] self-start" style={{ aspectRatio: '300 / 228', backgroundImage: `url(${CENARIOS_DA_TORRE[cenarioDoAndarInvertido(torre.andar)]})`, backgroundSize: '100% 100%', transform: 'scaleY(-1)', ...pixel }}>
                  <span className="absolute left-1 bottom-1 inline-flex items-center gap-0.5 text-[11px] font-cinzel font-black leading-none px-1.5 py-1 rounded-sm" style={{ backgroundColor: '#000000b8', color: torre.chefe ? '#F3C769' : '#F5E3B3', transform: 'scaleY(-1)' }}>
                    {torre.chefe && <Crown className="w-3 h-3" aria-label={T.chefe} />}{T.andar(torre.andar)}
                  </span>
                </div>
                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                  <div className="flex items-center justify-center text-center" style={{ minHeight: 58, padding: '4px 26px', backgroundImage: `url(${TORRE_UI.barraTitulo})`, backgroundSize: '100% 100%', ...pixel }}>
                    <span className="font-cinzel font-black text-[10px] leading-tight" style={{ color: '#F5E3B3' }}>{torre.nome}</span>
                  </div>
                  <div className="flex items-center justify-center text-center text-[10.5px] leading-snug font-semibold" style={{ minHeight: 62, padding: '14px 18px', backgroundImage: `url(${TORRE_UI.molduraVazia})`, backgroundSize: '100% 100%', color: '#E9D9B0', ...pixel }}>
                    <div>
                      {torre.proximoChefe && !torre.chefe && <div>{T.proximoChefe(torre.proximoChefe.nome, torre.proximoChefe.andar, torre.proximoChefe.faltam)}</div>}
                      {torre.proximoPonto && torre.proximoPonto.faltam > 0 && <div style={{ color: '#C8A8F0' }}>{T.proximoPonto(torre.proximoPonto.andar, torre.proximoPonto.faltam)}</div>}
                    </div>
                  </div>
                </div>
              </section>
              <div className="mt-2 flex items-center gap-1.5">
                <span className="text-[11px] font-cinzel font-black uppercase shrink-0">{T.recompensas}</span>
                <div className="flex-1 min-w-0">{torre.recompensa && <Recompensa r={torre.recompensa} noTeto={noTeto} />}</div>
                {torre.bloqueio && <span className="text-[11px] font-cinzel font-black text-right" style={{ color: '#7a1010' }}>{torre.bloqueio}</span>}
              </div>
              <button type="button" disabled={ocupado || !!torre.bloqueio} onClick={descer} aria-label={T.descer}
                className="mt-2 w-full flex items-center justify-center cursor-pointer disabled:cursor-not-allowed active:scale-[0.98]"
                style={{ height: 46, backgroundImage: `url(${torre.bloqueio ? TORRE_UI.botaoCinza : ocupado ? TORRE_UI.botaoVermelhoEscuro : TORRE_UI.botaoVermelho})`, backgroundSize: '100% 100%', ...pixel }}>
                <span className="font-cinzel font-black text-base tracking-widest uppercase" style={{ color: '#F5E3B3', textShadow: '0 2px 0 #000' }}>{ocupado ? T.descendo : T.descer}</span>
              </button>
              <p className="mt-1.5 text-[10px] leading-snug text-center font-semibold" style={{ opacity: 0.8 }}>{T.regra}</p>
              <p className="mt-0.5 text-[10px] leading-snug text-center font-cinzel font-black" style={{ color: '#5a2a8a' }}>{T.pontosGanhos(torre.pontosGanhos, TORRE_INVERTIDA.andaresComPontoDaArvore.length)}</p>
            </>
          )}

          {etapa.tipo === 'torre' && torre.completa && <div className="font-cinzel font-black text-center text-sm py-2">{T.fundo}</div>}

          {etapa.tipo === 'resultado' && (() => {
            const { resposta } = etapa;
            const t = resposta.torre;
            return (
              <section aria-label="Resultado da Torre Invertida" className="flex flex-col gap-2 text-center">
                <div className="font-cinzel font-black text-xl" style={{ color: t.venceu ? '#7a4a00' : '#7a1010' }}>{t.venceu ? T.vencido(t.andar) : T.derrotado}</div>
                <div className="text-sm flex items-center justify-center gap-1 font-semibold">{t.chefe && <Crown className="w-3.5 h-3.5" style={{ color: '#9a6a00' }} />} {t.nome}</div>
                {t.venceu ? (
                  <div className="flex justify-center">
                    <Recompensa r={{ xp: t.xpGanho, ouro: t.ouroGanho, pontoDaArvore: t.pontosDaArvore > 0 }} tamanho={42} noTeto={etapa.antes.nivel >= nivelMaximoDoPersonagem(etapa.antes)} />
                  </div>
                ) : (
                  <div className="inline-flex items-center justify-center gap-1 text-sm font-semibold" style={{ color: '#7a1010' }}><Skull className="w-4 h-4" /> {T.nadaPerdido(t.andar)}</div>
                )}
                {resposta.levelUps > 0 && <div className="font-cinzel font-bold" style={{ color: '#1f6a29' }}>{T.nivel(resposta.character.nivel)}</div>}
                <button type="button" onClick={() => setEtapa({ tipo: 'torre' })} className="w-full flex items-center justify-center cursor-pointer active:scale-[0.98]"
                  style={{ height: 46, backgroundImage: `url(${TORRE_UI.botaoVermelho})`, backgroundSize: '100% 100%', ...pixel }}>
                  <span className="font-cinzel font-black text-sm tracking-wider uppercase px-3" style={{ color: '#F5E3B3', textShadow: '0 2px 0 #000' }}>
                    {t.proximoAndar === null ? T.voltarTorre : t.venceu ? T.seguir(t.proximoAndar) : T.tentar(t.proximoAndar)}
                  </span>
                </button>
              </section>
            );
          })()}
        </Pergaminho>
      </div>
    </main>
  );
}
