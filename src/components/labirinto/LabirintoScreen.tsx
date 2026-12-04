'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import type { CharacterDocument } from '@/server/characterService';
import type { RespostaDoLabirinto } from '@/server/labirinto';
import type { AcaoDoLabirinto, EstadoDaCorrida } from '@/game/labirinto';
import { valorDaBencao } from '@/game/labirinto';
import { CombateCacada } from '@/components/cacada/CombateCacada';
import { DADOS_CACADA_MAP } from '@/rules/cacada';
import { BENCAOS_DAS_RAIZES_MAP, DEFINICOES_DO_LABIRINTO, ITENS_DO_LABIRINTO, NOME_DA_RARIDADE_DA_BENCAO, NOME_DA_SALA, PRECOS_DO_MERCADOR, RESINA_AO_RECUSAR_BENCAO, type DificuldadeDoLabirinto } from '@/rules/labirinto';
import { BONUS_DE_GEMA_MAP } from '@/rules/gemas';
import { TEXTOS_DO_LABIRINTO as T } from '@/rules/textosDoLabirinto';
import { nomeDoItem } from '@/game/forja';
import { NOCTHERA_THEME } from '@/theme/theme';
import { MAPAS_DO_LABIRINTO } from '@/assets/mapasDoLabirinto';
import { ANIMACAO_DO_GUARDIAO, ICONE_DA_SALA, ICONE_DO_ITEM_DO_LABIRINTO, iconeDaBencao } from '@/assets/labirintoUi';
import { MapaDaCacada } from '@/components/cacada/MapaDaCacada';
import { SpriteAnimado } from '@/components/cena/SpriteAnimado';
import { GUARDIAO } from '@/rules/labirinto';

interface LabirintoScreenProps {
  character: CharacterDocument;
  onCharacterChange: (c: CharacterDocument) => void;
  tokenFresco: () => Promise<string | null>;
  /** Só para a prévia: o estado inicial, sem chamar o servidor. */
  estadoInicial?: RespostaDoLabirinto;
}

const COR_RARIDADE = { comum: '#cfd4dc', rara: '#5aa7ff', lendaria: '#f3c769' } as const;
const PIXEL: React.CSSProperties = { imageRendering: 'pixelated' };
const PAINEL = 'rgba(14, 10, 20, 0.82)';

function Icone({ src, tamanho = 34, alt = '' }: { src: string; tamanho?: number; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} aria-hidden={alt ? undefined : true} width={tamanho} height={tamanho} draggable={false} style={PIXEL} />;
}

/**
 * Labirinto das Raízes: o jogador escolhe a porta, o servidor resolve tudo (lutas, bênçãos, itens). A tela só mostra o estado
 * e manda a ação. Mapas e Guardiões: arte do Yuri (04/12/2026); ícones das portas, itens e bênçãos: provisórios (labirintoUi).
 */
export function LabirintoScreen({ character, onCharacterChange, tokenFresco, estadoInicial }: LabirintoScreenProps) {
  const [dados, setDados] = useState<RespostaDoLabirinto | null>(estadoInicial ?? null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [luta, setLuta] = useState<{ resposta: RespostaDoLabirinto; antes: CharacterDocument } | null>(null);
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
  };

  const entrar = async (dificuldade: DificuldadeDoLabirinto, comDiamantes: boolean) => {
    const r = await chamar('/api/labirinto/iniciar', 'POST', { dificuldade, comDiamantes });
    if (r) aplicar(r);
  };

  const agir = async (corrida: EstadoDaCorrida, acao: AcaoDoLabirinto) => {
    const antes = character;
    const r = await chamar('/api/labirinto/agir', 'POST', { andar: corrida.andar, acao });
    if (!r) return;
    if (r.resultado && r.luta) setLuta({ resposta: r, antes });
    else aplicar(r);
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

  return (
    <main className="relative min-h-screen px-4 py-6 flex flex-col items-center gap-4 overflow-hidden" style={{ backgroundColor: colors.background.primary, color: colors.text.primary }}>
      {/* o mapa da dificuldade (o Normal na escolha), cobrindo a tela, com um véu para o texto ler bem */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none">
        <MapaDaCacada estrela={0} mapa={MAPAS_DO_LABIRINTO[emAndamento ? corrida!.dificuldade : 'normal']} style={{ inset: 0, width: '100%', height: '100%' }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(8,6,12,0.55) 0%, rgba(8,6,12,0.35) 45%, rgba(8,6,12,0.7) 100%)' }} />
      </div>
      <header className="relative w-full max-w-xl flex items-center justify-between rounded px-3 py-2" style={{ backgroundColor: PAINEL }}>
        <Link href="/provacoes" className="text-sm underline" style={{ color: colors.text.secondary }}>{T.voltar}</Link>
        <h1 className="font-cinzel text-xl tracking-wider">{T.titulo}</h1>
        <span className="w-12" />
      </header>
      {erro && <p role="alert" className="w-full max-w-xl rounded border px-3 py-2 text-sm" style={{ borderColor: '#c0392b', color: '#ffb4a8' }}>{erro}</p>}
      {!dados && <p className="text-sm">{T.carregando}</p>}

      {dados && !emAndamento && (
        <section className="relative w-full max-w-xl flex flex-col gap-3">
          <p className="text-sm rounded px-3 py-2" style={{ color: colors.text.secondary, backgroundColor: PAINEL }}>{T.abertura}</p>
          {corrida && corrida.fase === 'fim' && <ResumoDaCorrida corrida={corrida} />}
          {DEFINICOES_DO_LABIRINTO.map((def) => {
            const t = dados.tentativas[def.id];
            const trancado = def.id === 'infernal' && !dados.vencidas.includes('normal');
            const semGratis = t.usadas >= t.gratis + t.extrasCompradas;
            const podeExtra = semGratis && t.extrasCompradas < t.extrasPossiveis;
            return (
              <div key={def.id} className="rounded border p-3 flex flex-col gap-2" style={{ borderColor: def.id === 'infernal' ? '#8a1a14' : '#4f8a3a', backgroundColor: PAINEL }}>
                <div className="flex items-center justify-between">
                  <h2 className="font-cinzel text-lg">{def.nome}</h2>
                  <span className="text-xs">{def.andares} andares</span>
                </div>
                <div className="flex items-center gap-3">
                  <Guardiao dificuldade={def.id} trancado={trancado} />
                  <div className="flex flex-col gap-1 text-xs" style={{ color: colors.text.secondary }}>
                    <span>{T.guardiao}: <b style={{ color: colors.text.primary }}>{GUARDIAO[def.id].nome}</b></span>
                    <span className="flex items-center gap-1"><Icone src={ICONE_DO_ITEM_DO_LABIRINTO[def.id === 'normal' ? 'fragmento-de-raizes' : 'seiva-abissal']} tamanho={24} />{T.nosAndares}: {ITENS_DO_LABIRINTO[def.id === 'normal' ? 'fragmento-de-raizes' : 'seiva-abissal'].nome}</span>
                    <span className="flex items-center gap-1"><Icone src={ICONE_DO_ITEM_DO_LABIRINTO[def.id === 'normal' ? 'nucleo-de-raizes' : 'amago-da-arvore-morta']} tamanho={24} />{T.noGuardiao}: {ITENS_DO_LABIRINTO[def.id === 'normal' ? 'nucleo-de-raizes' : 'amago-da-arvore-morta'].nome}</span>
                  </div>
                </div>
                <p className="text-xs">{trancado ? T.infernalTrancado : semGratis ? T.tentativaUsada : T.tentativaGratis}</p>
                <button
                  type="button"
                  disabled={ocupado || trancado || (semGratis && !podeExtra)}
                  onClick={() => entrar(def.id, semGratis)}
                  className="rounded px-3 py-2 text-sm font-bold disabled:opacity-40"
                  style={{ backgroundColor: '#3b2a6b', color: '#F5E3B3' }}
                >
                  {semGratis ? T.entrarComDiamantes(t.custoDaExtra) : T.entrar}
                </button>
              </div>
            );
          })}
        </section>
      )}

      {dados && corrida && emAndamento && <Corrida corrida={corrida} ocupado={ocupado} agir={(a) => agir(corrida, a)} />}
    </main>
  );
}

/** O Guardião da dificuldade, parado (animado), no cartão de escolha; apagado enquanto a dificuldade está trancada. */
function Guardiao({ dificuldade, trancado }: { dificuldade: DificuldadeDoLabirinto; trancado: boolean }) {
  const anim = ANIMACAO_DO_GUARDIAO(dificuldade);
  if (!anim) return null;
  return (
    <div className="shrink-0" style={{ height: 96, aspectRatio: String(anim.proporcao), filter: trancado ? 'grayscale(1) brightness(0.45)' : undefined }}>
      <SpriteAnimado parado={anim.parado} ataque={anim.ataque} golpe={null} espelhado rotulo={GUARDIAO[dificuldade].nome} />
    </div>
  );
}

function ResumoDaCorrida({ corrida }: { corrida: EstadoDaCorrida }) {
  const texto = corrida.resultado === 'vitoria' ? T.vitoria : corrida.resultado === 'desistiu' ? T.desistiu : T.derrota;
  return (
    <div className="rounded border p-3 text-sm" style={{ borderColor: '#F3C769', backgroundColor: PAINEL }}>
      <p className="font-bold">{texto} ({corrida.andaresVencidos} andares)</p>
      <p className="mt-1">{T.ganhou}:</p>
      <ul className="ml-1 flex flex-col gap-1">
        {Object.entries(corrida.ganhos).map(([id, q]) => <li key={id} className="flex items-center gap-1">{ICONE_DO_ITEM_DO_LABIRINTO[id] && <Icone src={ICONE_DO_ITEM_DO_LABIRINTO[id]} tamanho={24} />}{q}× {ITENS_DO_LABIRINTO[id]?.nome ?? nomeDoItem(id)}</li>)}
        {Object.keys(corrida.ganhos).length === 0 && <li>—</li>}
      </ul>
    </div>
  );
}

function Corrida({ corrida, ocupado, agir }: { corrida: EstadoDaCorrida; ocupado: boolean; agir: (a: AcaoDoLabirinto) => void }) {
  const def = DEFINICOES_DO_LABIRINTO.find((d) => d.id === corrida.dificuldade)!;
  const pct = Math.max(0, Math.min(100, Math.round((corrida.hp / Math.max(1, corrida.hpMax)) * 100)));
  return (
    <section className="relative w-full max-w-xl flex flex-col gap-3">
      <div className="rounded border p-3 flex flex-col gap-2" style={{ borderColor: '#3a3a4a', backgroundColor: PAINEL }}>
        <div className="flex justify-between text-sm"><span className="font-cinzel">{def.nome}</span><span>{T.andar(corrida.andar, def.andares)}</span></div>
        <div role="progressbar" aria-label={T.vida} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-3 rounded bg-black/50 overflow-hidden">
          <div className="h-full" style={{ width: `${pct}%`, backgroundColor: pct > 50 ? '#3fae5a' : pct > 25 ? '#d9a441' : '#c0392b' }} />
        </div>
        <div className="flex justify-between text-xs"><span>{T.vida}: {corrida.hp}/{corrida.hpMax}</span><span>{T.resina}: {corrida.resina}</span></div>
        <div className="text-xs flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>{T.bencaos}:</span>
          {corrida.bencaos.length === 0 ? T.nenhumaBencao : corrida.bencaos.map((b, i) => (
            <span key={i} className="inline-flex items-center gap-1" style={{ color: COR_RARIDADE[b.raridade] }}><Icone src={iconeDaBencao(b.id)} tamanho={20} />{BENCAOS_DAS_RAIZES_MAP[b.id]?.nome} ({NOME_DA_RARIDADE_DA_BENCAO[b.raridade]})</span>
          ))}
        </div>
      </div>

      {corrida.fase === 'portas' && (
        <div className="flex flex-col gap-2">
          <h2 className="font-cinzel text-base rounded px-2 py-1 self-start" style={{ backgroundColor: PAINEL }}>{T.escolhaAPorta}</h2>
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${corrida.portas.length}, minmax(0, 1fr))` }}>
            {corrida.portas.map((tipo, i) => (
              <button key={i} type="button" disabled={ocupado} onClick={() => agir({ tipo: 'porta', indice: i })} className="rounded border p-4 flex flex-col items-center gap-1 disabled:opacity-40" style={{ borderColor: tipo === 'chefe' ? '#F3C769' : tipo === 'elite' ? '#c0392b' : '#5a4a3a', backgroundColor: PAINEL }}>
                <Icone src={ICONE_DA_SALA[tipo]} tamanho={51} />
                <span className="text-sm">{NOME_DA_SALA[tipo]}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {corrida.fase === 'altar' && corrida.oferta && (
        <div className="flex flex-col gap-2">
          <h2 className="font-cinzel text-base rounded px-2 py-1 self-start" style={{ backgroundColor: PAINEL }}>{T.escolhaABencao}</h2>
          {corrida.oferta.map((b, i) => {
            const d = BENCAOS_DAS_RAIZES_MAP[b.id];
            return (
              <button key={i} type="button" disabled={ocupado} onClick={() => agir({ tipo: 'bencao', indice: i })} className="rounded border p-3 text-left flex items-center gap-3 disabled:opacity-40" style={{ borderColor: COR_RARIDADE[b.raridade], backgroundColor: PAINEL }}>
                <Icone src={iconeDaBencao(b.id)} tamanho={51} />
                <span className="flex flex-col">
                  <span className="font-bold" style={{ color: COR_RARIDADE[b.raridade] }}>{d.nome} · {NOME_DA_RARIDADE_DA_BENCAO[b.raridade]}</span>
                  <span className="block text-xs">{d.descricao} (+{valorDaBencao(b)}% {BONUS_DE_GEMA_MAP[d.bonusId].nome})</span>
                </span>
              </button>
            );
          })}
          <button type="button" disabled={ocupado} onClick={() => agir({ tipo: 'recusar' })} className="rounded border px-3 py-2 text-sm disabled:opacity-40" style={{ borderColor: '#3a3a4a' }}>{T.recusar(RESINA_AO_RECUSAR_BENCAO)}</button>
        </div>
      )}

      {corrida.fase === 'mercador' && (
        <div className="flex flex-col gap-2 rounded p-3" style={{ backgroundColor: PAINEL }}>
          <p className="text-sm flex items-center gap-2"><Icone src={ICONE_DA_SALA.mercador} tamanho={34} />{T.mercador}</p>
          <button type="button" disabled={ocupado || corrida.resina < PRECOS_DO_MERCADOR.cura} onClick={() => agir({ tipo: 'comprar', oferta: 'cura' })} className="rounded border px-3 py-2 text-sm disabled:opacity-40" style={{ borderColor: '#3a3a4a' }}>{T.comprarCura(PRECOS_DO_MERCADOR.cura)}</button>
          <button type="button" disabled={ocupado || corrida.resina < PRECOS_DO_MERCADOR.bencao} onClick={() => agir({ tipo: 'comprar', oferta: 'bencao' })} className="rounded border px-3 py-2 text-sm disabled:opacity-40" style={{ borderColor: '#3a3a4a' }}>{T.comprarBencao(PRECOS_DO_MERCADOR.bencao)}</button>
          <button type="button" disabled={ocupado} onClick={() => agir({ tipo: 'sair' })} className="rounded border px-3 py-2 text-sm disabled:opacity-40" style={{ borderColor: '#3a3a4a' }}>{T.sairDoMercador}</button>
        </div>
      )}

      <button type="button" disabled={ocupado} onClick={() => { if (typeof window === 'undefined' || window.confirm(T.confirmarDesistir)) agir({ tipo: 'desistir' }); }} className="self-end text-xs underline disabled:opacity-40">{T.desistir}</button>
    </section>
  );
}
