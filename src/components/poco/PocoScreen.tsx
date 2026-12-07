'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { KIT_DA_FORJA } from '@/assets/forjaUi';
import { CombateCacada } from '@/components/cacada/CombateCacada';
import { BarraDeTitulo, BotaoDoKit, PainelDaForja, TEXTO_PIXEL } from '@/components/forja/KitDaForja';
import { ArenaDoPoco } from './ArenaDoPoco';
import { CAIXA_DE_RUNA, iconeDaCartaDoPoco, MAPA_DO_POCO, MEDALHAS_DO_POCO, PODIO_DO_POCO } from '@/assets/mapasDoPoco';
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
  /** Só para a prévia: abre o placar (ranking). */
  placarAberto?: boolean;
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
export function PocoScreen({ character, onCharacterChange, tokenFresco, estadoInicial, caixasAbertas = false, placarAberto = false }: PocoScreenProps) {
  const [dados, setDados] = useState<RespostaDoPoco | null>(estadoInicial ?? null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, aviso, setErro, setAviso] = useAvisos();
  const [luta, setLuta] = useState<{ resposta: RespostaDoPoco; antes: CharacterDocument } | null>(null);
  const [verCaixas, setVerCaixas] = useState(caixasAbertas);
  const [verPlacar, setVerPlacar] = useState(placarAberto);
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

  const bonusEOnus = tela && (
    <div className="grid grid-cols-2 gap-[1.2cqw]">
      {[{ rotulo: T.bonusDoDia, m: tela.bonus, cor: COR_DO_BONUS }, { rotulo: T.onusDoDia, m: tela.onus, cor: COR_DO_ONUS }].map(({ rotulo, m, cor }) => (
        <div key={rotulo} className="flex items-center gap-[1.2cqw] px-[1.2cqw] py-[0.8cqw] border bg-[#080C16]/85" style={{ borderColor: `${cor}77` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={m.icone} alt={m.nome} width={96} height={96} draggable={false} className="w-[6.4cqw] h-[6.4cqw] shrink-0" style={pixel} />
          <span className="flex flex-col min-w-0">
            <span className={`${TEXTO_PIXEL} text-[1.5cqw] text-[#8FB3D1]`}>{rotulo}</span>
            <span className={`${TEXTO_PIXEL} text-[1.8cqw] font-bold leading-tight`} style={{ color: cor }}>{m.texto}</span>
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <ArenaDoPoco character={character} monstroId={emCorrida && c?.fase === 'luta' ? c.proximo?.id : undefined} nomeDoInimigo={emCorrida && c?.fase === 'luta' ? c.proximo?.nome : undefined}>
      <div className="forja-palco !fixed inset-0 flex flex-col justify-between pointer-events-none" style={{ left: 0, right: 0, height: '100dvh' }}>
        <div className="pointer-events-auto">
          <header className="flex items-center gap-[1.4cqw] px-[3.4cqw] pt-[3.4cqw]">
            <Link href="/provacoes" aria-label={T.voltar} className="w-[9cqw] h-[9cqw] shrink-0 cursor-pointer active:translate-y-px">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={KIT_DA_FORJA.voltar} alt="" aria-hidden="true" className="w-full h-full object-contain" style={pixel} />
            </Link>
            <BarraDeTitulo titulo={T.titulo} className="w-[72cqw]" />
          </header>
          {aberto && tela && <div className="px-[3.4cqw] pt-[1.6cqw]">{bonusEOnus}</div>}
          {aberto && tela && (
            <div className="flex items-center justify-between gap-[2cqw] px-[3.4cqw] mt-[1.4cqw]">
              {emCorrida && c ? (
                <p className={`${TEXTO_PIXEL} px-[2.4cqw] py-[0.8cqw] text-[2.2cqw] font-bold text-[#E7C46A] bg-[#080C16]/85 border border-[#E7C46A66]`}>
                  {T.inimigoNumero(c.inimigos + 1)} · {T.derrotados}: {c.inimigos}
                </p>
              ) : <span />}
              <BotaoDoKit onClick={() => setVerPlacar(true)} className="shrink-0 min-h-[8cqw] !px-[3cqw]">{T.placar}</BotaoDoKit>
            </div>
          )}
        </div>

        <div className="pointer-events-auto px-[3.4cqw] pb-[3.4cqw] flex flex-col gap-[1.6cqw] max-h-[62dvh] overflow-y-auto forja-rolagem">
          {!aberto && (
            <PainelDaForja as="section">
              <p role="status" className={`${TEXTO_PIXEL} text-[2.8cqw] leading-snug text-[#9CC4E0] text-center py-[3cqw]`}>{T.nivelBaixo}</p>
            </PainelDaForja>
          )}
          {aberto && !tela && <p role="status" className={`${TEXTO_PIXEL} text-[2.6cqw] text-[#9CC4E0] text-center mb-[8cqw]`}>{T.carregando}</p>}

          {(erro || aviso) && <p role={erro ? 'alert' : 'status'} className={`${TEXTO_PIXEL} text-[2.3cqw] leading-snug px-[1.6cqw] py-[0.8cqw] bg-[#080C16]/90 ${erro ? 'text-[#FF8A8A]' : 'text-[#7BE08C]'}`}>{erro ?? aviso}</p>}

          {/* sem corrida ou no fim: o melhor do dia e o botão de descer */}
          {aberto && tela && !emCorrida && (
            <PainelDaForja as="section" aria-label={T.melhorDoDia} className="pt-[1.6cqw]">
              {c?.fase === 'fim' && (
                <div className="mb-[1.4cqw]">
                  <h2 className="font-cinzel font-extrabold uppercase text-[3cqw] text-[#E7C46A]">{T.fimDaCorrida}</h2>
                  <p className={`${TEXTO_PIXEL} text-[2.3cqw] text-[#F5F3E0]`}>{c.motivo ? T.motivo[c.motivo] : ''} {T.resultado(c.inimigos, c.rodadasUsadas)}</p>
                </div>
              )}
              <p className={`${TEXTO_PIXEL} text-[2.4cqw] font-bold text-[#6FE3EE]`}>{T.melhorDoDia}</p>
              <p className={`${TEXTO_PIXEL} text-[2.4cqw] text-[#F5F3E0] mb-[0.4cqw]`}>{tela.melhor ? `${T.inimigos(tela.melhor.inimigos)} · ${T.rodadas(tela.melhor.rodadas)}` : T.semMelhor}</p>
              <p className={`${TEXTO_PIXEL} text-[1.9cqw] text-[#8FB3D1] mb-[1.4cqw]`}>{T.corridasHoje(tela.corridasHoje)} · {T.tentativasIlimitadas}</p>
              <BotaoDoKit onClick={() => void descer()} disabled={ocupado} className="w-full min-h-[9cqw]">{c?.fase === 'fim' ? T.novaCorrida : T.descer}</BotaoDoKit>
              <p className={`${TEXTO_PIXEL} text-[1.7cqw] leading-snug text-[#6FA0C0] mt-[1.2cqw]`}>{T.abertura}</p>
            </PainelDaForja>
          )}

          {/* a corrida em andamento */}
          {aberto && tela && emCorrida && c && (
            <PainelDaForja as="section" aria-label={T.titulo} className="pt-[1.2cqw]">
              <div role="progressbar" aria-label={T.vida} aria-valuenow={c.hpPercentual} aria-valuemin={0} aria-valuemax={100} className="relative h-[4.4cqw] bg-black/70 border border-[#1F3550] overflow-hidden">
                <div className="h-full transition-all duration-500" style={{ width: `${c.hpPercentual}%`, backgroundColor: c.hpPercentual > 50 ? '#3FAE5A' : c.hpPercentual > 25 ? '#D9A441' : '#C0392B' }} />
                <span className={`${TEXTO_PIXEL} absolute inset-0 text-[2cqw] leading-[4.4cqw] text-center font-bold text-white`}>{c.hp.toLocaleString('pt-BR')} / {c.hpMax.toLocaleString('pt-BR')}</span>
              </div>
              <p className={`${TEXTO_PIXEL} text-[1.9cqw] text-[#9CC4E0] mt-[0.6cqw]`}>{T.rodadasRestantes(c.rodadasUsadas, c.orcamento)}</p>

              {c.cartas.length > 0 && (
                <ul className="mt-[1.2cqw] flex flex-wrap gap-[1cqw]" aria-label={`${T.suasCartas} (${c.totalDeCartas}/15)`}>
                  {c.cartas.map((carta) => (
                    <li key={carta.id} title={`${carta.nome}: ${carta.descricao}`} className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={iconeDaCartaDoPoco(carta.id)} alt={`${carta.nome}: ${carta.descricao}`} draggable={false} className="w-[7.4cqw] h-[7.4cqw] bg-[#080C16]/80 border border-[#1F3550] p-[0.4cqw]" style={pixel} />
                      {carta.quantidade > 1 && <span className={`${TEXTO_PIXEL} absolute -right-[0.6cqw] -bottom-[0.6cqw] px-[0.8cqw] text-[1.6cqw] font-bold bg-[#0B1424] text-[#E7C46A] border border-[#E7C46A66]`}>×{carta.quantidade}</span>}
                    </li>
                  ))}
                  <li className={`${TEXTO_PIXEL} self-center text-[1.9cqw] text-[#8FB3D1]`}>{c.totalDeCartas}/15{c.cartasCheias ? ` · ${T.cartasCheias}` : ''}</li>
                </ul>
              )}

              {c.fase === 'luta' && (
                <div className="mt-[1.6cqw] flex gap-[2cqw]">
                  <BotaoDoKit onClick={() => void agir({ tipo: 'lutar' })} disabled={ocupado} className="flex-1 min-h-[9cqw]">{T.lutar}</BotaoDoKit>
                  <BotaoDoKit onClick={() => { if (typeof window === 'undefined' || window.confirm(T.confirmarDesistir)) void agir({ tipo: 'desistir' }); }} disabled={ocupado} className="min-h-[9cqw]">{T.desistir}</BotaoDoKit>
                </div>
              )}

              {c.fase === 'carta' && (
                <div className="mt-[1.6cqw] flex flex-col gap-[1.2cqw]">
                  <h3 className="font-cinzel font-extrabold uppercase text-[2.8cqw] text-[#6FE3EE]">{T.escolhaUmaCarta}</h3>
                  {c.oferta.map((carta, i) => <CartaDoPoco key={carta.id} c={carta} desabilitada={ocupado} aoEscolher={() => void agir({ tipo: 'carta', indice: i })} />)}
                  <button type="button" onClick={() => { if (typeof window === 'undefined' || window.confirm(T.confirmarDesistir)) void agir({ tipo: 'desistir' }); }} disabled={ocupado} className={`${TEXTO_PIXEL} self-end text-[1.9cqw] underline text-[#8FB3D1] disabled:opacity-50 cursor-pointer`}>{T.desistir}</button>
                </div>
              )}
            </PainelDaForja>
          )}
        </div>
      </div>

      {verPlacar && tela && (
        <PopupDoKit titulo={T.placar} aoFechar={() => setVerPlacar(false)}>
          <div className="flex flex-col gap-[1.4cqw]">
            <h2 className="font-cinzel font-extrabold uppercase text-[3.2cqw] text-[#E7C46A] text-center">{T.ranking}</h2>
            {dados?.classificacao && <p className={`${TEXTO_PIXEL} text-[2cqw] text-[#8FB3D1] text-center`}>{T.fechaEm(tempoParaFechar(dados.classificacao.fechaEm, agora + deslocamento.current))}</p>}
            {tela.ranking.length === 0 ? (
              <p className={`${TEXTO_PIXEL} text-[2.2cqw] text-[#8FB3D1]`}>{T.rankingVazio}</p>
            ) : (
              <>
                <div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={PODIO_DO_POCO} alt="" aria-hidden="true" className="w-[56cqw] mx-auto block" style={pixel} />
                  <div className={`${TEXTO_PIXEL} grid grid-cols-3 gap-[1cqw] text-center text-[2cqw] text-[#F5F3E0] mt-[0.6cqw]`}>
                    {[2, 1, 3].map((p) => <span key={p} className="truncate">{tela.ranking.find((e) => e.posicao === p)?.nome ?? '—'}</span>)}
                  </div>
                </div>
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
            <p className={`${TEXTO_PIXEL} text-[2.2cqw] ${tela.minhaPosicao ? 'text-[#7BE08C]' : 'text-[#8FB3D1]'}`}>{tela.minhaPosicao ? T.suaPosicao(tela.minhaPosicao) : T.semPosicao}</p>
            <BotaoDoKit onClick={() => { setVerPlacar(false); setVerCaixas(true); }} className="w-full min-h-[8cqw]">{T.verCaixas}</BotaoDoKit>
          </div>
        </PopupDoKit>
      )}

      {verCaixas && tela && (
        <PopupDoKit titulo={T.caixas} aoFechar={() => setVerCaixas(false)}>
          <TabelaDasCaixas faixas={tela.faixas} />
          <div className="mt-[2cqw] flex justify-center"><BotaoDoKit onClick={() => setVerCaixas(false)}>{T.fechar}</BotaoDoKit></div>
        </PopupDoKit>
      )}
    </ArenaDoPoco>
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
