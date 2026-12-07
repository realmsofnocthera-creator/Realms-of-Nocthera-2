'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { KIT_DA_FORJA } from '@/assets/forjaUi';
import { CombateCacada } from '@/components/cacada/CombateCacada';
import { BarraDeTitulo, BotaoDoKit, PainelDaForja, TEXTO_PIXEL } from '@/components/forja/KitDaForja';
import { MapaDaCacada as FundoAnimado } from '@/components/cacada/MapaDaCacada';
import { CAIXA_DE_RUNA, FUNDO_DO_POCO, iconeDaCartaDoPoco, MAPA_DO_POCO, MEDALHAS_DO_POCO, PODIO_DO_POCO } from '@/assets/mapasDoPoco';
import { PopupDoKit } from '@/components/forja/PopupDoKit';
import { pocoNaTela, tempoParaFechar, type CartaNaTela, type FaixaNaTela } from '@/lib/pocoTela';
import { DADOS_CACADA_MAP } from '@/rules/cacada';
import { NIVEL_DO_POCO } from '@/rules/poco';
import { TEXTOS_DO_POCO as T } from '@/rules/textosDoPoco';
import type { AcaoDoPoco } from '@/game/poco';
import type { CharacterDocument } from '@/server/characterService';
import type { RespostaDoPoco } from '@/server/poco';

interface PocoScreenProps {
  character: CharacterDocument;
  onCharacterChange: (c: CharacterDocument) => void;
  tokenFresco: () => Promise<string | null>;
  /** Só para a prévia: o estado inicial, sem chamar o servidor. */
  estadoInicial?: RespostaDoPoco;
  /** Só para a prévia: abre o pop-up das caixas. */
  caixasAbertas?: boolean;
}

const pixel: React.CSSProperties = { imageRendering: 'pixelated' };
const COR_DO_BONUS = '#7BE08C';
const COR_DO_ONUS = '#FF8A8A';

/** Uma carta do Poço: nome, texto e, se repetida, quantas vezes. */
function CartaDoPoco({ c, aoEscolher, desabilitada }: { c: CartaNaTela; aoEscolher?: () => void; desabilitada?: boolean }) {
  const conteudo = (
    <>
      <span className="flex items-center gap-[1.2cqw]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={iconeDaCartaDoPoco(c.id)} alt="" aria-hidden="true" draggable={false} className="w-[7cqw] h-[7cqw] shrink-0" style={pixel} />
        <span className="font-cinzel font-extrabold uppercase text-[2.8cqw] leading-tight text-[#E7C46A]">{c.nome}{c.quantidade > 1 ? ` ×${c.quantidade}` : ''}</span>
      </span>
      <span className={`${TEXTO_PIXEL} text-[2.1cqw] leading-snug text-[#C7D8E8]`}>{c.descricao}</span>
    </>
  );
  if (!aoEscolher) return <div className="flex flex-col gap-[0.6cqw] p-[1.4cqw] border border-[#1F3550] bg-[#080C16]/80">{conteudo}</div>;
  return (
    <button type="button" onClick={aoEscolher} disabled={desabilitada} className="flex flex-col gap-[0.8cqw] p-[2cqw] text-left border-2 border-[#3A5B7A] bg-[#0B1424]/90 enabled:hover:border-[#6FE3EE] enabled:active:translate-y-px disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed">
      {conteudo}
    </button>
  );
}

function TabelaDasCaixas({ faixas }: { faixas: FaixaNaTela[] }) {
  return (
    <div className="flex flex-col gap-[1.4cqw]">
      <h2 className="font-cinzel font-extrabold uppercase text-[3.2cqw] text-[#E7C46A] text-center flex items-center justify-center gap-[1.6cqw]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={CAIXA_DE_RUNA.fechada} alt="" aria-hidden="true" draggable={false} className="w-[9cqw] h-[9cqw]" style={pixel} />
        {T.caixas}
      </h2>
      <p className={`${TEXTO_PIXEL} text-[2.1cqw] leading-snug text-[#9CC4E0]`}>{T.caixasExplicacao}</p>
      <ul className="flex flex-col gap-[1cqw]">
        {faixas.map((f) => (
          <li key={f.id} className={`p-[1.2cqw] border ${f.minha ? 'border-[#6FE3EE] bg-[#0E2030]' : 'border-[#1F3550] bg-[#080C16]/80'}`}>
            <p className="flex justify-between gap-[1cqw]">
              <span className="font-cinzel font-extrabold text-[2.6cqw] text-[#F5F3E0]">{f.nome}{f.minha ? ' ◂' : ''}</span>
              <span className={`${TEXTO_PIXEL} text-[2.2cqw] text-[#C7D8E8]`}>{f.sorteiosTexto}</span>
            </p>
            <p className={`${TEXTO_PIXEL} text-[1.9cqw] leading-snug flex flex-wrap gap-x-[1.6cqw]`}>
              {f.chances.map((ch) => <span key={ch.raridade} style={{ color: ch.cor }} className="font-bold">{ch.nome} {ch.texto}</span>)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Poço sem Fundo (lote D5): a corrida infinita do dia no kit da Forja. O servidor resolve tudo (lutas, cartas, ranking); a tela
 * mostra o estado, anima a luta e manda a ação. Os textos são rascunho do Claude, a aprovar pelo Yuri.
 */
export function PocoScreen({ character, onCharacterChange, tokenFresco, estadoInicial, caixasAbertas = false }: PocoScreenProps) {
  const [dados, setDados] = useState<RespostaDoPoco | null>(estadoInicial ?? null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, aviso, setErro, setAviso] = useAvisos();
  const [luta, setLuta] = useState<{ resposta: RespostaDoPoco; antes: CharacterDocument } | null>(null);
  const [verCaixas, setVerCaixas] = useState(caixasAbertas);
  /** A diferença entre o relógio do servidor e o do aparelho (para a contagem do fechamento). */
  const deslocamento = useRef(0);
  const [agora, setAgora] = useState(() => Date.now());

  const chamar = useCallback(
    async (caminho: string, metodo: 'GET' | 'POST', corpo?: unknown): Promise<RespostaDoPoco | null> => {
      setOcupado(true);
      setErro(null);
      try {
        const token = await tokenFresco();
        if (!token) throw new Error(T.sessaoExpirada);
        const res = await fetch(caminho, { method: metodo, headers: { Authorization: `Bearer ${token}`, ...(corpo ? { 'Content-Type': 'application/json' } : {}) }, ...(corpo ? { body: JSON.stringify(corpo) } : {}) });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || T.falha);
        return json as RespostaDoPoco;
      } catch (e) {
        setErro(e instanceof Error ? e.message : T.falha);
        return null;
      } finally {
        setOcupado(false);
      }
    },
    [tokenFresco, setErro]
  );

  /** Guarda a resposta; as respostas de ação não trazem o ranking, então fica o que já havia. */
  const aplicar = useCallback(
    (r: RespostaDoPoco) => {
      if (r.classificacao) deslocamento.current = Date.parse(r.classificacao.agora) - Date.now();
      setDados((antes) => ({ ...r, classificacao: r.classificacao ?? antes?.classificacao }));
      onCharacterChange(r.character);
    },
    [onCharacterChange]
  );

  const carregar = useCallback(() => chamar('/api/poco', 'GET').then((r) => r && aplicar(r)), [chamar, aplicar]);

  useEffect(() => {
    if (estadoInicial) return;
    void carregar();
    // só na primeira vez
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = setInterval(() => setAgora(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  const tela = useMemo(() => (dados ? pocoNaTela(dados, character.nome) : null), [dados, character.nome]);
  const aberto = character.grau === 2 && character.nivel >= NIVEL_DO_POCO;

  const descer = async () => {
    const r = await chamar('/api/poco/iniciar', 'POST', {});
    if (r) {
      aplicar(r);
      setAviso(null);
    }
  };

  const agir = async (acao: AcaoDoPoco) => {
    if (!dados?.corrida) return;
    const antes = character;
    const r = await chamar('/api/poco/agir', 'POST', { inimigos: dados.corrida.inimigos, acao });
    if (!r) return;
    if (r.resultado && r.luta) {
      setLuta({ resposta: r, antes });
      return;
    }
    aplicar(r);
    setAviso(r.mensagens[0] ?? null);
    if (r.corrida?.fase === 'fim') void carregar();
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
        titulo={`${T.inimigoNumero(resposta.luta!.inimigo + 1)} · ${monstro.nome}`}
        estrela={DADOS_CACADA_MAP[monstro.id]?.estrela ?? 12}
        mapa={MAPA_DO_POCO}
        semAbertura
        onFim={() => {
          aplicar(resposta);
          setAviso(resposta.mensagens[0] ?? null);
          setLuta(null);
          if (resposta.corrida?.fase === 'fim') void carregar();
        }}
      />
    );
  }

  const c = tela?.corrida ?? null;
  const emCorrida = !!c && c.fase !== 'fim';

  return (
    <main className="fixed inset-0 overflow-y-auto select-none bg-[#05070D] forja-rolagem">
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden">
        <FundoAnimado estrela={0} mapa={FUNDO_DO_POCO} style={{ inset: 0, width: '100%', height: '100%' }} />
        <span className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(5,8,18,0.55) 0%, rgba(7,12,26,0.78) 100%)' }} />
      </div>
      <div className="forja-palco" style={{ height: 'auto', minHeight: '100dvh' }}>
        <header className="flex items-center gap-[1.4cqw] px-[3.4cqw] pt-[3.4cqw]">
          <Link href="/provacoes" aria-label={T.voltar} className="w-[9cqw] h-[9cqw] shrink-0 cursor-pointer active:translate-y-px">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={KIT_DA_FORJA.voltar} alt="" aria-hidden="true" className="w-full h-full object-contain" style={pixel} />
          </Link>
          <BarraDeTitulo titulo={T.titulo} className="w-[72cqw]" />
        </header>

        {!aberto && (
          <PainelDaForja as="section" className="mx-[3.4cqw] mt-[3cqw]">
            <p role="status" className={`${TEXTO_PIXEL} text-[2.8cqw] leading-snug text-[#9CC4E0] text-center py-[4cqw]`}>{T.nivelBaixo}</p>
          </PainelDaForja>
        )}

        {aberto && !tela && <p role="status" className={`${TEXTO_PIXEL} text-[2.6cqw] text-[#9CC4E0] text-center mt-[8cqw]`}>{T.carregando}</p>}

        {aberto && tela && (
          <div className="flex flex-col gap-[2.2cqw] px-[3.4cqw] pt-[2.4cqw] pb-[4cqw]">
            {/* hoje: bônus e ônus elementais e a contagem do fechamento */}
            <PainelDaForja as="section" aria-label={T.hoje}>
              <h2 className={`${TEXTO_PIXEL} text-[2.6cqw] font-bold text-[#6FE3EE] mb-[1.2cqw]`}>{T.hoje}</h2>
              <div className="grid grid-cols-2 gap-[1.6cqw]">
                {[{ rotulo: T.bonusDoDia, m: tela.bonus, cor: COR_DO_BONUS }, { rotulo: T.onusDoDia, m: tela.onus, cor: COR_DO_ONUS }].map(({ rotulo, m, cor }) => (
                  <div key={rotulo} className="flex items-center gap-[1.4cqw] p-[1.2cqw] border bg-[#080C16]/80" style={{ borderColor: `${cor}66` }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.icone} alt={m.nome} width={96} height={96} draggable={false} className="w-[9cqw] h-[9cqw] shrink-0" style={pixel} />
                    <span className="flex flex-col min-w-0">
                      <span className={`${TEXTO_PIXEL} text-[1.8cqw] text-[#8FB3D1]`}>{rotulo}</span>
                      <span className={`${TEXTO_PIXEL} text-[2.3cqw] font-bold leading-tight`} style={{ color: cor }}>{m.texto}</span>
                    </span>
                  </div>
                ))}
              </div>
              {dados?.classificacao && <p className={`${TEXTO_PIXEL} text-[2cqw] text-[#8FB3D1] mt-[1.2cqw]`}>{T.fechaEm(tempoParaFechar(dados.classificacao.fechaEm, agora + deslocamento.current))}</p>}
            </PainelDaForja>

            {/* sem corrida ou no fim: melhor do dia e o botão de descer */}
            {!emCorrida && (
              <PainelDaForja as="section" aria-label={T.melhorDoDia} className="pt-[1.6cqw]">
                {c?.fase === 'fim' && (
                  <div className="mb-[1.6cqw]">
                    <h2 className="font-cinzel font-extrabold uppercase text-[3cqw] text-[#E7C46A]">{T.fimDaCorrida}</h2>
                    <p className={`${TEXTO_PIXEL} text-[2.4cqw] text-[#F5F3E0]`}>{c.motivo ? T.motivo[c.motivo] : ''} {T.resultado(c.inimigos, c.rodadasUsadas)}</p>
                  </div>
                )}
                <p className={`${TEXTO_PIXEL} text-[2.6cqw] font-bold text-[#6FE3EE]`}>{T.melhorDoDia}</p>
                <p className={`${TEXTO_PIXEL} text-[2.6cqw] text-[#F5F3E0] mb-[0.6cqw]`}>{tela.melhor ? `${T.inimigos(tela.melhor.inimigos)} · ${T.rodadas(tela.melhor.rodadas)}` : T.semMelhor}</p>
                <p className={`${TEXTO_PIXEL} text-[2cqw] text-[#8FB3D1] mb-[1.6cqw]`}>{T.corridasHoje(tela.corridasHoje)} · {T.tentativasIlimitadas}</p>
                <BotaoDoKit onClick={() => void descer()} disabled={ocupado} className="w-full min-h-[9cqw]">{c?.fase === 'fim' ? T.novaCorrida : T.descer}</BotaoDoKit>
              </PainelDaForja>
            )}

            {/* a corrida em andamento */}
            {emCorrida && c && (
              <PainelDaForja as="section" aria-label={T.titulo} className="pt-[1.6cqw]">
                <div className="flex justify-between items-baseline gap-[2cqw] mb-[1cqw]">
                  <span className="font-cinzel font-extrabold uppercase text-[3cqw] text-[#E7C46A]">{T.inimigoNumero(c.inimigos + 1)}</span>
                  <span className={`${TEXTO_PIXEL} text-[2.2cqw] text-[#C7D8E8]`}>{T.derrotados}: <b className="text-[#F5F3E0]">{c.inimigos}</b></span>
                </div>
                <div role="progressbar" aria-label={T.vida} aria-valuenow={c.hpPercentual} aria-valuemin={0} aria-valuemax={100} className="relative h-[4.6cqw] bg-black/70 border border-[#1F3550] overflow-hidden">
                  <div className="h-full transition-all duration-500" style={{ width: `${c.hpPercentual}%`, backgroundColor: c.hpPercentual > 50 ? '#3FAE5A' : c.hpPercentual > 25 ? '#D9A441' : '#C0392B' }} />
                  <span className={`${TEXTO_PIXEL} absolute inset-0 text-[2.2cqw] leading-[4.6cqw] text-center font-bold text-white`}>{c.hp.toLocaleString('pt-BR')} / {c.hpMax.toLocaleString('pt-BR')}</span>
                </div>
                <p className={`${TEXTO_PIXEL} text-[2.1cqw] text-[#9CC4E0] mt-[0.8cqw]`}>{T.rodadasRestantes(c.rodadasUsadas, c.orcamento)}</p>

                {c.fase === 'luta' && (
                  <div className="mt-[2cqw] flex flex-col gap-[1.6cqw]">
                    {c.proximo && <p className={`${TEXTO_PIXEL} text-[2.4cqw] text-[#F5F3E0]`}><span className="text-[#8FB3D1]">{T.proximoInimigo}: </span><b>{c.proximo.nome}</b></p>}
                    <div className="flex gap-[2cqw]">
                      <BotaoDoKit onClick={() => void agir({ tipo: 'lutar' })} disabled={ocupado} className="flex-1 min-h-[9cqw]">{T.lutar}</BotaoDoKit>
                      <BotaoDoKit onClick={() => { if (typeof window === 'undefined' || window.confirm(T.confirmarDesistir)) void agir({ tipo: 'desistir' }); }} disabled={ocupado} className="min-h-[9cqw]">{T.desistir}</BotaoDoKit>
                    </div>
                  </div>
                )}

                {c.fase === 'carta' && (
                  <div className="mt-[2cqw] flex flex-col gap-[1.4cqw]">
                    <h3 className="font-cinzel font-extrabold uppercase text-[3cqw] text-[#6FE3EE]">{T.escolhaUmaCarta}</h3>
                    {c.oferta.map((carta, i) => <CartaDoPoco key={carta.id} c={carta} desabilitada={ocupado} aoEscolher={() => void agir({ tipo: 'carta', indice: i })} />)}
                    <button type="button" onClick={() => { if (typeof window === 'undefined' || window.confirm(T.confirmarDesistir)) void agir({ tipo: 'desistir' }); }} disabled={ocupado} className={`${TEXTO_PIXEL} self-end text-[2cqw] underline text-[#8FB3D1] disabled:opacity-50 cursor-pointer`}>{T.desistir}</button>
                  </div>
                )}

                <div className="mt-[2cqw]">
                  <p className={`${TEXTO_PIXEL} text-[2.2cqw] font-bold text-[#6FE3EE] mb-[0.8cqw]`}>{T.suasCartas} ({c.totalDeCartas}/15)</p>
                  {c.cartas.length === 0 ? <p className={`${TEXTO_PIXEL} text-[2cqw] text-[#6FA0C0]`}>{T.nenhumaCarta}</p> : <ul className="grid grid-cols-2 gap-[1cqw]">{c.cartas.map((carta) => <li key={carta.id}><CartaDoPoco c={carta} /></li>)}</ul>}
                  {c.cartasCheias && <p className={`${TEXTO_PIXEL} text-[2cqw] text-[#FFC76B] mt-[0.8cqw]`}>{T.cartasCheias}</p>}
                </div>
              </PainelDaForja>
            )}

            {(erro || aviso) && <p role={erro ? 'alert' : 'status'} className={`${TEXTO_PIXEL} text-[2.4cqw] leading-snug ${erro ? 'text-[#FF8A8A]' : 'text-[#7BE08C]'}`}>{erro ?? aviso}</p>}

            {/* o ranking do dia */}
            <PainelDaForja as="section" aria-label={T.ranking}>
              <h2 className={`${TEXTO_PIXEL} text-[2.6cqw] font-bold text-[#6FE3EE] mb-[1.2cqw]`}>{T.ranking}</h2>
              {tela.ranking.length === 0 ? (
                <p className={`${TEXTO_PIXEL} text-[2.2cqw] text-[#8FB3D1]`}>{T.rankingVazio}</p>
              ) : (
                <>
                {tela.ranking.length >= 1 && (
                  <div className="mb-[1.4cqw]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={PODIO_DO_POCO} alt="" aria-hidden="true" className="w-[62cqw] mx-auto block" style={pixel} />
                    <div className={`${TEXTO_PIXEL} grid grid-cols-3 gap-[1cqw] text-center text-[2cqw] text-[#F5F3E0] mt-[0.6cqw]`}>
                      {[2, 1, 3].map((p) => (
                        <span key={p} className="truncate">{tela.ranking.find((e) => e.posicao === p)?.nome ?? '—'}</span>
                      ))}
                    </div>
                  </div>
                )}
                <ol className="flex flex-col gap-[0.6cqw]">
                  {tela.ranking.map((e) => (
                    <li key={`${e.posicao}-${e.nome}`} className={`flex items-center gap-[1.6cqw] px-[1.2cqw] py-[0.8cqw] ${e.meu ? 'bg-[#12203A] border border-[#6FE3EE]' : 'bg-[#080C16]/70'}`}>
                      <span className="font-cinzel font-extrabold text-[2.8cqw] w-[7cqw] text-[#E7C46A] flex items-center">
                        {e.posicao <= 3 ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={MEDALHAS_DO_POCO[e.posicao as 1 | 2 | 3]} alt={`${e.posicao}º`} className="h-[5.6cqw] w-auto" style={pixel} />
                        ) : `${e.posicao}º`}
                      </span>
                      <span className={`${TEXTO_PIXEL} flex-1 min-w-0 truncate text-[2.4cqw] text-[#F5F3E0]`}>{e.nome}</span>
                      <span className={`${TEXTO_PIXEL} text-[2.1cqw] text-[#C7D8E8] tabular-nums`}>{T.inimigos(e.inimigos)} · {e.rodadas}r</span>
                    </li>
                  ))}
                </ol>
                </>
              )}
              <p className={`${TEXTO_PIXEL} text-[2.2cqw] mt-[1.2cqw] ${tela.minhaPosicao ? 'text-[#7BE08C]' : 'text-[#8FB3D1]'}`}>{tela.minhaPosicao ? T.suaPosicao(tela.minhaPosicao) : T.semPosicao}</p>
              <div className="mt-[1.6cqw]">
                <BotaoDoKit onClick={() => setVerCaixas(true)} className="w-full min-h-[8cqw]">{T.verCaixas}</BotaoDoKit>
              </div>
            </PainelDaForja>

            <p className={`${TEXTO_PIXEL} text-[1.9cqw] leading-snug text-[#6FA0C0]`}>{T.abertura}</p>
          </div>
        )}
      </div>

      {verCaixas && tela && (
        <PopupDoKit titulo={T.caixas} aoFechar={() => setVerCaixas(false)}>
          <TabelaDasCaixas faixas={tela.faixas} />
          <div className="mt-[2cqw] flex justify-center"><BotaoDoKit onClick={() => setVerCaixas(false)}>{T.fechar}</BotaoDoKit></div>
        </PopupDoKit>
      )}
    </main>
  );
}

/** Erro e aviso da tela (um apaga o outro). */
function useAvisos(): [string | null, string | null, (e: string | null) => void, (a: string | null) => void] {
  const [erro, setErroBruto] = useState<string | null>(null);
  const [aviso, setAvisoBruto] = useState<string | null>(null);
  const setErro = useCallback((e: string | null) => {
    setErroBruto(e);
    if (e) setAvisoBruto(null);
  }, []);
  const setAviso = useCallback((a: string | null) => {
    setAvisoBruto(a);
    if (a) setErroBruto(null);
  }, []);
  return [erro, aviso, setErro, setAviso];
}
