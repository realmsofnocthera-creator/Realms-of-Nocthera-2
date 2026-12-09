'use client';

import React, { useCallback, useEffect, useState } from 'react';
import type { CharacterDocument } from '@/server/characterService';
import type { RespostaDoLabirinto } from '@/server/labirinto';
import type { AcaoDoLabirinto, EstadoDaCorrida } from '@/game/labirinto';
import { MENSAGEM_DO_LABIRINTO, valorDaBencao } from '@/game/labirinto';
import { CombateCacada } from '@/components/cacada/CombateCacada';
import { DADOS_CACADA_MAP } from '@/rules/cacada';
import { BENCAOS_DAS_RAIZES_MAP, DEFINICOES_DO_LABIRINTO, GUARDIAO, ITENS_DO_LABIRINTO, NOME_DA_RARIDADE_DA_BENCAO, NOME_DA_SALA, PRECOS_DO_MERCADOR, RESINA_AO_RECUSAR_BENCAO, type DificuldadeDoLabirinto, type TipoDeSala } from '@/rules/labirinto';
import { BONUS_DE_GEMA_MAP } from '@/rules/gemas';
import { TEXTOS_DO_LABIRINTO as T } from '@/rules/textosDoLabirinto';
import { nomeDoItem } from '@/game/forja';
import { NOCTHERA_THEME } from '@/theme/theme';
import { MAPAS_DO_LABIRINTO } from '@/assets/mapasDoLabirinto';
import { ANIMACAO_DO_GUARDIAO, ICONE_DA_SALA, ICONE_DO_ITEM_DO_LABIRINTO, iconeDaBencao, posicoesDasPortas } from '@/assets/labirintoUi';
import { MapaDaCacada } from '@/components/cacada/MapaDaCacada';
import { SpriteAnimado } from '@/components/cena/SpriteAnimado';
import { CabecalhoDoLivro } from '@/components/provacoes/CabecalhoDoLivro';
import { TEXTOS_DAS_PROVACOES } from '@/rules/textosDasProvacoes';
import { textoDaFicha } from '@/rules/textosDaFicha';

interface LabirintoScreenProps {
  character: CharacterDocument;
  onCharacterChange: (c: CharacterDocument) => void;
  tokenFresco: () => Promise<string | null>;
  /** Só para a prévia: o estado inicial, sem chamar o servidor. */
  estadoInicial?: RespostaDoLabirinto;
}

const COR_RARIDADE = { comum: '#cfd4dc', rara: '#5aa7ff', lendaria: '#f3c769' } as const;
const COR_DA_SALA: Record<TipoDeSala, string> = { luta: '#c9b48a', elite: '#e0483c', fonte: '#5fd37a', altar: '#f3c769', mercador: '#d9a441', chefe: '#ffd66a' };
const PIXEL: React.CSSProperties = { imageRendering: 'pixelated' };
const PAINEL = 'rgba(14, 10, 20, 0.84)';
/** O tempo do zoom "entrando na porta" (ms). */
const TEMPO_DO_ZOOM = 760;
const COR_DA_DIFICULDADE: Record<DificuldadeDoLabirinto, string> = { normal: '#6fb04a', infernal: '#e0483c' };

const ESTILOS = `
@keyframes labPulso { 0%,100% { box-shadow: 0 0 0 0 var(--lab-cor), 0 0 12px 2px var(--lab-cor); } 50% { box-shadow: 0 0 0 7px transparent, 0 0 22px 6px var(--lab-cor); } }
@keyframes labFlutua { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
@keyframes labAbrir { from { transform: scale(1.75); opacity: 0; filter: brightness(0.3); } to { transform: scale(1); opacity: 1; filter: none; } }
@keyframes labEntra { from { transform: translateY(14px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .lab-anim { animation: none !important; transition: none !important; } }
`;

const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const semMovimento = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Icone({ src, tamanho = 34, alt = '' }: { src: string; tamanho?: number; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} aria-hidden={alt ? undefined : true} width={tamanho} height={tamanho} draggable={false} style={PIXEL} />;
}

/**
 * Labirinto das Raízes: o jogador escolhe a porta, o servidor resolve tudo (lutas, bênçãos, itens). A tela só mostra o estado
 * e manda a ação. Mapas e Guardiões: arte do Yuri (04/12/2026); ícones das portas, itens e bênçãos: provisórios (labirintoUi).
 * Na corrida o próprio mapa é o palco: as portas ficam sobre as entradas desenhadas nele e, ao escolher uma, a câmera dá zoom
 * até ela (como se entrasse) e escurece, antes de a sala aparecer.
 */
export function LabirintoScreen({ character, onCharacterChange, tokenFresco, estadoInicial }: LabirintoScreenProps) {
  const [dados, setDados] = useState<RespostaDoLabirinto | null>(estadoInicial ?? null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [luta, setLuta] = useState<{ resposta: RespostaDoLabirinto; antes: CharacterDocument } | null>(null);
  /** A porta em que a câmera está entrando (posição no mapa, em %), ou null. */
  const [porta, setPorta] = useState<{ x: number; y: number; indice: number } | null>(null);
  /** Sobe a cada sala nova: reinicia a animação de abrir (a câmera saindo do zoom). */
  const [abertura, setAbertura] = useState(0);
  const { colors } = NOCTHERA_THEME;

  const chamar = useCallback(
    async (caminho: string, metodo: 'GET' | 'POST', corpo?: unknown): Promise<RespostaDoLabirinto | null> => {
      setOcupado(true);
      setErro(null);
      try {
        const token = await tokenFresco();
        if (!token) throw new Error(T.sessaoExpirada);
        const res = await fetch(caminho, {
          method: metodo,
          headers: { Authorization: `Bearer ${token}`, ...(corpo ? { 'Content-Type': 'application/json' } : {}) },
          ...(corpo ? { body: JSON.stringify(corpo) } : {}),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || T.falha);
        return json as RespostaDoLabirinto;
      } catch (e) {
        setErro(e instanceof Error ? e.message : T.falha);
        return null;
      } finally {
        setOcupado(false);
      }
    },
    [tokenFresco]
  );

  useEffect(() => {
    if (estadoInicial) return;
    void chamar('/api/labirinto', 'GET').then((r) => r && setDados(r));
  }, [chamar, estadoInicial]);

  const aplicar = (r: RespostaDoLabirinto) => {
    setDados(r);
    onCharacterChange(r.character);
    setAbertura((n) => n + 1);
  };

  const entrar = async (dificuldade: DificuldadeDoLabirinto, comDiamantes: boolean) => {
    const r = await chamar('/api/labirinto/iniciar', 'POST', { dificuldade, comDiamantes });
    if (r) aplicar(r);
  };

  /** Manda a ação; `minimo` segura a resposta até o fim do zoom (a sala só aparece depois que a câmera "entrou"). */
  const agir = async (corrida: EstadoDaCorrida, acao: AcaoDoLabirinto, minimo = 0) => {
    const antes = character;
    const [r] = await Promise.all([chamar('/api/labirinto/agir', 'POST', { andar: corrida.andar, acao }), minimo > 0 ? esperar(minimo) : Promise.resolve()]);
    if (!r) {
      setPorta(null);
      return;
    }
    if (r.resultado && r.luta) setLuta({ resposta: r, antes });
    else aplicar(r);
    setPorta(null);
  };

  const escolherPorta = (corrida: EstadoDaCorrida, indice: number, ponto: { x: number; y: number }) => {
    if (porta || ocupado) return;
    const animar = !semMovimento();
    if (animar) setPorta({ ...ponto, indice });
    void agir(corrida, { tipo: 'porta', indice }, animar ? TEMPO_DO_ZOOM : 0);
  };

  if (luta?.resposta.resultado && luta.resposta.luta) {
    const { resposta, antes } = luta;
    const monstro = resposta.luta!.monstro;
    return (
      <CombateCacada
        resultado={resposta.resultado!}
        personagem={antes}
        monstro={monstro}
        hpInicialJogador={resposta.luta!.hpInicial}
        titulo={`${T.andar(resposta.luta!.andar, DEFINICOES_DO_LABIRINTO.find((d) => d.id === resposta.corrida?.dificuldade)?.andares ?? 0)} · ${monstro.nome}`}
        estrela={DADOS_CACADA_MAP[monstro.id]?.estrela ?? 12}
        mapa={MAPAS_DO_LABIRINTO[resposta.corrida?.dificuldade ?? 'normal']}
        onFim={() => {
          aplicar(resposta);
          setLuta(null);
        }}
      />
    );
  }

  const corrida = dados?.corrida;
  const emAndamento = !!corrida && corrida.fase !== 'fim';

  if (dados && corrida && emAndamento) {
    return (
      <main className="relative h-[100svh] flex flex-col overflow-hidden" style={{ backgroundColor: '#07050b', color: colors.text.primary }}>
        <style>{ESTILOS}</style>
        {erro && <p role="alert" className="absolute top-14 left-3 right-3 z-30 rounded border px-3 py-2 text-sm" style={{ borderColor: '#c0392b', color: '#ffb4a8', backgroundColor: PAINEL }}>{erro}</p>}
        <Corrida corrida={corrida} ocupado={ocupado || !!porta} porta={porta} abertura={abertura} escolherPorta={(i, p) => escolherPorta(corrida, i, p)} agir={(a) => agir(corrida, a)} />
      </main>
    );
  }

  return (
    <main className="relative min-h-screen px-4 py-6 flex flex-col items-center gap-4 overflow-hidden" style={{ backgroundColor: colors.background.primary, color: colors.text.primary }}>
      <style>{ESTILOS}</style>
      {/* o mapa do Normal ao fundo, com um véu para o texto ler bem */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none">
        <MapaDaCacada estrela={0} mapa={MAPAS_DO_LABIRINTO.normal} style={{ inset: 0, width: '100%', height: '100%' }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(8,6,12,0.65) 0%, rgba(8,6,12,0.5) 45%, rgba(8,6,12,0.82) 100%)' }} />
      </div>
      {/* o mesmo cabeçalho de pergaminho das Provações, de onde o Labirinto sai (BUG-UI-05) */}
      <div className="relative w-full max-w-xl [container-type:inline-size]">
        <CabecalhoDoLivro titulo={T.titulo} voltarPara="/provacoes" rotuloVoltar={T.voltar} jogador={textoDaFicha(TEXTOS_DAS_PROVACOES.jogador, { nome: character.nome, nivel: character.nivel })} />
      </div>
      {erro && <p role="alert" className="relative w-full max-w-xl rounded border px-3 py-2 text-sm" style={{ borderColor: '#c0392b', color: '#ffb4a8', backgroundColor: PAINEL }}>{erro}</p>}
      {!dados && <p className="relative text-sm">{T.carregando}</p>}

      {dados && (
        <section className="relative w-full max-w-xl flex flex-col gap-4">
          <p className="text-sm rounded px-3 py-2" style={{ color: colors.text.secondary, backgroundColor: PAINEL }}>{T.abertura}</p>
          {corrida && corrida.fase === 'fim' && <ResumoDaCorrida corrida={corrida} />}
          {DEFINICOES_DO_LABIRINTO.map((def, ordem) => {
            const t = dados.tentativas[def.id];
            const semNivel = dados.aberto === false;
            const trancado = semNivel || (def.id === 'infernal' && !dados.vencidas.includes('normal'));
            const semGratis = t.usadas >= t.gratis + t.extrasCompradas;
            const podeExtra = semGratis && t.extrasCompradas < t.extrasPossiveis;
            const cor = COR_DA_DIFICULDADE[def.id];
            const itensAndar = def.id === 'normal' ? 'fragmento-de-raizes' : 'seiva-abissal';
            const itemChefe = def.id === 'normal' ? 'nucleo-de-raizes' : 'amago-da-arvore-morta';
            return (
              <article key={def.id} className="lab-anim relative overflow-hidden rounded-lg border-2" style={{ borderColor: trancado ? '#3a3a4a' : cor, minHeight: 250, animation: `labEntra 500ms ease-out ${ordem * 120}ms both`, boxShadow: trancado ? 'none' : `0 0 18px ${cor}55` }}>
                {/* a capa do mapa da dificuldade como fundo do portal */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={MAPAS_DO_LABIRINTO[def.id].imagem} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 w-full h-full object-cover" style={{ ...PIXEL, filter: trancado ? 'grayscale(1) brightness(0.35)' : 'brightness(0.8)' }} />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(8,6,12,0.92) 0%, rgba(8,6,12,0.7) 55%, rgba(8,6,12,0.15) 100%)' }} />
                <div className="relative p-4 flex flex-col gap-2 h-full" style={{ minHeight: 250 }}>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-cinzel text-lg leading-tight" style={{ textShadow: '0 2px 4px #000' }}>{def.nome}</h2>
                    <span className="shrink-0 rounded px-2 py-0.5 text-xs font-bold" style={{ backgroundColor: cor, color: '#120a1c' }}>{def.andares} andares</span>
                  </div>
                  <div className="flex flex-col gap-1 text-xs max-w-[58%]" style={{ textShadow: '0 1px 3px #000' }}>
                    <span className="uppercase tracking-wider opacity-70">{T.recompensas}</span>
                    <span className="flex items-center gap-1"><Icone src={ICONE_DO_ITEM_DO_LABIRINTO[itensAndar]} tamanho={24} />{T.nosAndares}: {ITENS_DO_LABIRINTO[itensAndar].nome}</span>
                    <span className="flex items-center gap-1"><Icone src={ICONE_DO_ITEM_DO_LABIRINTO[itemChefe]} tamanho={24} />{T.noGuardiao}: {ITENS_DO_LABIRINTO[itemChefe].nome}</span>
                    <span className="opacity-80">{T.guardiao}: <b>{GUARDIAO[def.id].nome}</b></span>
                  </div>
                  <div className="mt-auto flex flex-col gap-2 max-w-[54%]">
                    <p className="text-xs" style={{ color: trancado ? '#ffb4a8' : colors.text.secondary, textShadow: '0 1px 3px #000' }}>
                      {semNivel ? `🔒 ${MENSAGEM_DO_LABIRINTO.nivel}` : trancado ? `🔒 ${T.infernalTrancado}` : semGratis ? T.tentativaUsada : T.tentativaGratis}
                    </p>
                    <button
                      type="button"
                      disabled={ocupado || trancado || (semGratis && !podeExtra)}
                      onClick={() => entrar(def.id, semGratis)}
                      className="rounded px-3 py-2 text-sm font-bold disabled:opacity-40 active:scale-95 transition-transform"
                      style={{ backgroundColor: trancado ? '#2a2a36' : cor, color: trancado ? '#9a9aa8' : '#120a1c' }}
                    >
                      {trancado ? T.trancado : semGratis ? T.entrarComDiamantes(t.custoDaExtra) : T.entrar}
                    </button>
                  </div>
                </div>
                <Guardiao dificuldade={def.id} trancado={trancado} />
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}

/** O Guardião da dificuldade, grande e animado, no canto do portal; apagado enquanto a dificuldade está trancada. */
function Guardiao({ dificuldade, trancado }: { dificuldade: DificuldadeDoLabirinto; trancado: boolean }) {
  const anim = ANIMACAO_DO_GUARDIAO(dificuldade);
  if (!anim) return null;
  return (
    <div className="absolute bottom-1 right-1 pointer-events-none" style={{ height: 165, aspectRatio: String(anim.proporcao), maxWidth: '44%', filter: trancado ? 'grayscale(1) brightness(0.4)' : 'drop-shadow(0 4px 6px rgba(0,0,0,0.7))' }}>
      <SpriteAnimado parado={anim.parado} ataque={anim.ataque} golpe={null} espelhado rotulo={GUARDIAO[dificuldade].nome} />
    </div>
  );
}

/** O fim da corrida: quantos andares passou (com ou sem luta), os itens ganhos e as bênçãos. */
export function ResumoDaCorrida({ corrida }: { corrida: EstadoDaCorrida }) {
  const texto = corrida.resultado === 'vitoria' ? T.vitoria : corrida.resultado === 'desistiu' ? T.desistiu : T.derrota;
  const itens = Object.entries(corrida.ganhos);
  return (
    <div className="rounded border p-3 text-sm" style={{ borderColor: '#F3C769', backgroundColor: PAINEL }}>
      <p className="font-bold">{texto} ({T.andaresPassados(corrida.andaresVencidos)})</p>
      <p className="mt-1">{T.ganhou}:</p>
      {itens.length > 0 ? (
        <ul className="ml-1 flex flex-col gap-1">
          {itens.map(([id, q]) => <li key={id} className="flex items-center gap-1">{ICONE_DO_ITEM_DO_LABIRINTO[id] && <Icone src={ICONE_DO_ITEM_DO_LABIRINTO[id]} tamanho={24} />}{q}× {ITENS_DO_LABIRINTO[id]?.nome ?? nomeDoItem(id)}</li>)}
        </ul>
      ) : (
        <p className="ml-1 opacity-80">{T.semItens}</p>
      )}
      {corrida.bencaos.length > 0 && (
        <>
          <p className="mt-2">{T.bencaosDaCorrida}:</p>
          <ul className="ml-1 flex flex-col gap-1">
            {corrida.bencaos.map((b, i) => <li key={`${b.id}-${i}`} className="flex items-center gap-1"><Icone src={iconeDaBencao(b.id)} tamanho={24} />{BENCAOS_DAS_RAIZES_MAP[b.id]?.nome ?? b.id} ({NOME_DA_RARIDADE_DA_BENCAO[b.raridade]})</li>)}
          </ul>
        </>
      )}
    </div>
  );
}

/** A trilha dos andares: um quadradinho por andar (vencido, atual) e a coroa do Guardião no fim. */
function Trilha({ andar, total }: { andar: number; total: number }) {
  return (
    <div className="flex items-center gap-[2px]" role="img" aria-label={T.andar(andar, total)}>
      {Array.from({ length: total }, (_, i) => {
        const n = i + 1;
        const ultimo = n === total;
        return (
          <span key={n} className="flex-1 h-2 rounded-[2px]" style={{ backgroundColor: n < andar ? '#6fb04a' : n === andar ? '#ffd66a' : ultimo ? '#6a4a1c' : '#2c2a38', boxShadow: n === andar ? '0 0 6px #ffd66a' : undefined, outline: ultimo ? '1px solid #c98a2b' : undefined }} />
        );
      })}
    </div>
  );
}

function Corrida({ corrida, ocupado, porta, abertura, escolherPorta, agir }: { corrida: EstadoDaCorrida; ocupado: boolean; porta: { x: number; y: number; indice: number } | null; abertura: number; escolherPorta: (indice: number, ponto: { x: number; y: number }) => void; agir: (a: AcaoDoLabirinto) => void }) {
  const def = DEFINICOES_DO_LABIRINTO.find((d) => d.id === corrida.dificuldade)!;
  const mapa = MAPAS_DO_LABIRINTO[corrida.dificuldade];
  const pct = Math.max(0, Math.min(100, Math.round((corrida.hp / Math.max(1, corrida.hpMax)) * 100)));
  const pontos = posicoesDasPortas(corrida.dificuldade, corrida.portas.length);
  const noPalco = corrida.fase === 'portas';

  return (
    <>
      {/* o painel de cima: dificuldade, trilha, vida, resina e bênçãos */}
      <header className="relative z-20 px-3 pt-2 pb-2 flex flex-col gap-1.5" style={{ backgroundColor: PAINEL, borderBottom: `2px solid ${COR_DA_DIFICULDADE[corrida.dificuldade]}` }}>
        <div className="flex items-center justify-between text-sm">
          <span className="font-cinzel">{def.nome}</span>
          <span className="font-bold" style={{ color: '#ffd66a' }}>{T.andar(corrida.andar, def.andares)}</span>
        </div>
        <Trilha andar={corrida.andar} total={def.andares} />
        <div className="flex items-center gap-2">
          <div role="progressbar" aria-label={T.vida} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="relative flex-1 h-4 rounded bg-black/60 overflow-hidden border border-white/10">
            <div className="h-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: pct > 50 ? '#3fae5a' : pct > 25 ? '#d9a441' : '#c0392b' }} />
            <span className="absolute inset-0 text-[11px] leading-4 text-center font-bold" style={{ textShadow: '0 1px 2px #000' }}>{corrida.hp.toLocaleString('pt-BR')} / {corrida.hpMax.toLocaleString('pt-BR')}</span>
          </div>
          <span className="flex items-center gap-1 text-xs font-bold rounded px-1.5 py-0.5 border border-white/10 bg-black/50" title={T.resina}><Icone src={ICONE_DA_SALA.mercador} tamanho={20} alt={T.resina} />{corrida.resina}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1 min-h-[24px]">
          {corrida.bencaos.length === 0 && <span className="text-[11px] opacity-60">{T.nenhumaBencao}</span>}
          {corrida.bencaos.map((b, i) => (
            <span key={i} title={`${BENCAOS_DAS_RAIZES_MAP[b.id]?.nome} (${NOME_DA_RARIDADE_DA_BENCAO[b.raridade]})`} className="inline-flex items-center rounded border bg-black/50" style={{ borderColor: COR_RARIDADE[b.raridade] }}>
              <Icone src={iconeDaBencao(b.id)} tamanho={24} alt={BENCAOS_DAS_RAIZES_MAP[b.id]?.nome ?? b.id} />
            </span>
          ))}
        </div>
      </header>

      {/* o palco: o mapa em 2:3 que cabe no espaço, com as portas sobre as entradas desenhadas */}
      <div className="relative flex-1 min-h-0" style={{ containerType: 'size' }}>
        <div className="absolute overflow-hidden" style={{ width: 'min(100cqw, 66.66cqh)', aspectRatio: '2 / 3', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', boxShadow: '0 0 0 1px #000, 0 0 30px #000' }}>
          <div
            key={abertura}
            className="lab-anim absolute inset-0"
            style={{
              transform: porta ? 'scale(3.8)' : 'scale(1)',
              transformOrigin: porta ? `${porta.x}% ${porta.y}%` : '50% 50%',
              transition: porta ? `transform ${TEMPO_DO_ZOOM}ms cubic-bezier(0.55, 0, 0.9, 0.5)` : 'none',
              animation: !porta && abertura > 0 ? 'labAbrir 650ms ease-out both' : undefined,
              filter: noPalco ? undefined : 'brightness(0.5) saturate(0.8)',
            }}
          >
            <MapaDaCacada estrela={0} mapa={mapa} style={{ inset: 0, width: '100%', height: '100%' }} />
            {noPalco && corrida.portas.map((tipo, i) => {
              const ponto = pontos[i];
              const cor = COR_DA_SALA[tipo];
              const escolhida = porta?.indice === i;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={ocupado}
                  onClick={() => escolherPorta(i, ponto)}
                  aria-label={T.entrarNaPorta(NOME_DA_SALA[tipo])}
                  className="lab-anim absolute flex items-center justify-center rounded-full border-2 active:scale-90 hover:scale-110 transition-[transform,opacity] disabled:cursor-default"
                  style={{
                    left: `${ponto.x}%`,
                    top: `${ponto.y}%`,
                    width: tipo === 'chefe' ? 68 : 58,
                    height: tipo === 'chefe' ? 68 : 58,
                    translate: '-50% -50%',
                    borderColor: cor,
                    backgroundColor: 'rgba(14,10,20,0.78)',
                    ['--lab-cor' as string]: `${cor}88`,
                    animation: ocupado ? undefined : 'labPulso 2s ease-in-out infinite',
                    opacity: porta && !escolhida ? 0 : 1,
                  }}
                >
                  <span className="lab-anim" style={{ animation: ocupado ? undefined : `labFlutua 2.4s ease-in-out ${i * 0.3}s infinite` }}><Icone src={ICONE_DA_SALA[tipo]} tamanho={tipo === 'chefe' ? 48 : 40} /></span>
                  <span
                    className="absolute top-full mt-1 whitespace-nowrap rounded px-1.5 py-0.5 text-[11px] font-bold"
                    style={{ backgroundColor: 'rgba(8,6,12,0.88)', color: cor, ...(ponto.x > 80 ? { right: -6 } : ponto.x < 20 ? { left: -6 } : { left: '50%', transform: 'translateX(-50%)' }) }}
                  >
                    {NOME_DA_SALA[tipo]}
                  </span>
                </button>
              );
            })}
          </div>
          {/* o escurecer de quem entra pela porta */}
          <div aria-hidden="true" className="lab-anim absolute inset-0 pointer-events-none bg-black" style={{ opacity: porta ? 1 : 0, transition: porta ? `opacity ${TEMPO_DO_ZOOM - 280}ms ease-in 280ms` : 'opacity 450ms ease-out' }} />

          {noPalco && (
            <p className="absolute bottom-2 inset-x-2 text-center text-xs rounded px-2 py-1" style={{ backgroundColor: PAINEL }}>
              {corrida.portas.includes('chefe') ? T.guardiaoDoAndar : T.escolhaAPorta}
            </p>
          )}

          {corrida.fase === 'altar' && corrida.oferta && (
            <div className="lab-anim absolute inset-x-2 bottom-2 flex flex-col gap-2 rounded-lg p-2" style={{ backgroundColor: 'rgba(8,6,12,0.88)', border: '1px solid #f3c76988', animation: 'labEntra 400ms ease-out both' }}>
              <h2 className="font-cinzel text-sm flex items-center gap-2"><Icone src={ICONE_DA_SALA.altar} tamanho={28} />{T.escolhaABencao}</h2>
              {corrida.oferta.map((b, i) => {
                const d = BENCAOS_DAS_RAIZES_MAP[b.id];
                return (
                  <button key={i} type="button" disabled={ocupado} onClick={() => agir({ tipo: 'bencao', indice: i })} className="rounded border p-2 text-left flex items-center gap-3 disabled:opacity-40 active:scale-[0.98] transition-transform" style={{ borderColor: COR_RARIDADE[b.raridade], backgroundColor: 'rgba(28,24,48,0.9)' }}>
                    <Icone src={iconeDaBencao(b.id)} tamanho={46} />
                    <span className="flex flex-col">
                      <span className="font-bold text-sm" style={{ color: COR_RARIDADE[b.raridade] }}>{d.nome} · {NOME_DA_RARIDADE_DA_BENCAO[b.raridade]}</span>
                      <span className="block text-[11px]">{d.descricao} (+{valorDaBencao(b)}% {BONUS_DE_GEMA_MAP[d.bonusId].nome})</span>
                    </span>
                  </button>
                );
              })}
              <button type="button" disabled={ocupado} onClick={() => agir({ tipo: 'recusar' })} className="rounded border px-3 py-1.5 text-xs disabled:opacity-40" style={{ borderColor: '#3a3a4a' }}>{T.recusar(RESINA_AO_RECUSAR_BENCAO)}</button>
            </div>
          )}

          {corrida.fase === 'mercador' && (
            <div className="lab-anim absolute inset-x-2 bottom-2 flex flex-col gap-2 rounded-lg p-2" style={{ backgroundColor: 'rgba(8,6,12,0.88)', border: '1px solid #d9a44188', animation: 'labEntra 400ms ease-out both' }}>
              <p className="text-sm flex items-center gap-2"><Icone src={ICONE_DA_SALA.mercador} tamanho={34} />{T.mercador}</p>
              <button type="button" disabled={ocupado || corrida.resina < PRECOS_DO_MERCADOR.cura} onClick={() => agir({ tipo: 'comprar', oferta: 'cura' })} className="rounded border px-3 py-2 text-sm disabled:opacity-40" style={{ borderColor: '#3a3a4a' }}>{T.comprarCura(PRECOS_DO_MERCADOR.cura)}</button>
              <button type="button" disabled={ocupado || corrida.resina < PRECOS_DO_MERCADOR.bencao} onClick={() => agir({ tipo: 'comprar', oferta: 'bencao' })} className="rounded border px-3 py-2 text-sm disabled:opacity-40" style={{ borderColor: '#3a3a4a' }}>{T.comprarBencao(PRECOS_DO_MERCADOR.bencao)}</button>
              <button type="button" disabled={ocupado} onClick={() => agir({ tipo: 'sair' })} className="rounded border px-3 py-2 text-sm disabled:opacity-40" style={{ borderColor: '#3a3a4a' }}>{T.sairDoMercador}</button>
            </div>
          )}
        </div>
      </div>

      <footer className="relative z-20 flex justify-end px-3 py-1.5" style={{ backgroundColor: PAINEL }}>
        <button type="button" disabled={ocupado} onClick={() => { if (typeof window === 'undefined' || window.confirm(T.confirmarDesistir)) agir({ tipo: 'desistir' }); }} className="text-xs underline disabled:opacity-40">{T.desistir}</button>
      </footer>
    </>
  );
}
