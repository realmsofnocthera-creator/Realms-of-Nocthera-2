'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, BookOpen, NotebookText, MapPin } from 'lucide-react';
import type { VisaoDaHistoria } from '@/game/historia/visao';
import type { RespostaDaCena } from '@/game/historia/cena';
import type { CenaNaTela, RespostaDaConclusao } from '@/server/historia';
import { MapaDaRegiao, MapaDoContinente } from './MapasDaHistoria';
import { CenaVisual, TelaDaLocalidade } from './CenaDaHistoria';
import { DiarioDaHistoria, missoesParaJogar } from './DiarioDaHistoria';
import { quemVaiLembrar } from './textosDaHistoria';
import { FimDaCampanha } from './FimDaCampanha';
import { NOCTHERA_THEME } from '@/theme/theme';

const { colors } = NOCTHERA_THEME;

export type TelaDaHistoria =
  | { tipo: 'continente' }
  | { tipo: 'regiao'; regiao: string }
  /** `foco`: o ponto a destacar (o objetivo, quando o jogador toca na tira). */
  | { tipo: 'local'; local: string; foco?: string }
  /** O Diário (missões secundárias e verbetes); `de` é a tela para onde voltar. */
  | { tipo: 'diario'; de: Exclude<TelaDaHistoria, { tipo: 'diario' } | { tipo: 'cena' } | { tipo: 'fim' }> }
  /** O fim da campanha (D12) e o Novo Jogo+ (D11). */
  | { tipo: 'fim' }
  /** `codigo`: o código de uso único da conclusão, gerado ao abrir a cena e reaproveitado nas tentativas (E5). */
  | { tipo: 'cena'; local: string; cena: CenaNaTela; respostas: RespostaDaCena[]; codigo?: string };

export interface HistoriaScreenProps {
  tokenFresco: () => Promise<string | null>;
  /** A prévia passa a visão e a tela prontas, sem servidor. */
  visaoInicial?: VisaoDaHistoria;
  telaInicial?: TelaDaHistoria;
  resumoInicial?: RespostaDaConclusao['resumo'];
  passoInicial?: number;
  /** Só para a prévia: abre a arena da luta pendente direto. */
  arenaInicial?: boolean;
  semAnimacao?: boolean;
  /** O id do avatar do jogador (retrato do guardião nas cenas). */
  avatar?: string;
}

// guardado só no navegador (conveniência de quem joga): onde parou e o meio da cena aberta
const CHAVE_DO_LOCAL = 'historia:local';
const CHAVE_DA_CENA = 'historia:cena';
const CHAVE_DA_VISITA = 'historia:visita';
/** Depois de tantos dias longe, a tela abre com um "Anteriormente…" (melhoria 13). */
const DIAS_PARA_O_ANTERIORMENTE = 2;
interface CenaGuardada { cenaId: string; local: string; respostas: RespostaDaCena[]; codigo: string }

function lerGuardado<T>(chave: string): T | null {
  try {
    const v = localStorage.getItem(chave);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}
function guardar(chave: string, valor: unknown): void {
  try {
    if (valor === null) localStorage.removeItem(chave);
    else localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    /* sem armazenamento: segue sem lembrar */
  }
}

const novoCodigo = () => `h-${typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;

/** Mensagens do servidor que a tela trata sozinha (sem mostrar erro). */
const INDISPONIVEL = 'Essa cena não está disponível agora.';
const ESCOLHA_INVALIDA = 'Essa escolha não existe neste ponto da cena.';

function regioesAbertas(visao: VisaoDaHistoria) {
  return visao.regioes.filter((r) => r.aberta);
}

/**
 * Para onde a tela vai quando o lugar atual deixa de existir (E4): a localidade, se ainda aberta; senão a do objetivo;
 * senão o mapa da região (ou o continente, se houver mais de uma região aberta).
 */
function destinoSeguro(visao: VisaoDaHistoria, local?: string): TelaDaHistoria {
  const aberta = (id?: string) => !!id && visao.localidades.some((l) => l.id === id && l.aberta);
  if (aberta(local)) return { tipo: 'local', local: local! };
  if (aberta(visao.objetivo.localidade)) return { tipo: 'local', local: visao.objetivo.localidade!, foco: visao.objetivo.ponto };
  const abertas = regioesAbertas(visao);
  return abertas.length === 1 ? { tipo: 'regiao', regiao: abertas[0].id } : { tipo: 'continente' };
}

/** A tela ao abrir o modo (melhoria 9): onde o jogador parou, se o lugar ainda está aberto; senão a região. */
function telaDeAbertura(visao: VisaoDaHistoria): TelaDaHistoria {
  const ultimo = lerGuardado<string>(CHAVE_DO_LOCAL);
  if (ultimo && visao.localidades.some((l) => l.id === ultimo && l.aberta)) return { tipo: 'local', local: ultimo };
  const abertas = regioesAbertas(visao);
  return abertas.length === 1 ? { tipo: 'regiao', regiao: abertas[0].id } : { tipo: 'continente' };
}

/** A cena disponível num ponto da visão (para encadear a seguinte no mesmo ponto, melhoria 8). */
function cenaNoPonto(visao: VisaoDaHistoria, local: string, ponto: string) {
  return visao.localidades.find((l) => l.id === local)?.pontos.find((p) => p.id === ponto)?.cena;
}

/**
 * Modo História: mapa do continente → região → localidade (ilustração com pontos de interesse) → cena em estilo
 * visual novel. Toda regra roda no servidor; a tela só mostra o que ele devolve.
 */
export function HistoriaScreen({ tokenFresco, visaoInicial, telaInicial, resumoInicial, passoInicial, arenaInicial, semAnimacao, avatar }: HistoriaScreenProps) {
  const [visao, setVisao] = useState<VisaoDaHistoria | null>(visaoInicial ?? null);
  const [tela, setTela] = useState<TelaDaHistoria>(telaInicial ?? (visaoInicial ? telaDeAbertura(visaoInicial) : { tipo: 'continente' }));
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [resumo, setResumo] = useState<RespostaDaConclusao['resumo'] | null>(resumoInicial ?? null);
  // a cena seguinte no mesmo ponto: o "Continuar" do resumo já abre ela (sem voltar ao mapa)
  const [seguinte, setSeguinte] = useState<{ local: string; cenaId: string; titulo: string } | null>(null);
  const [tentativa, setTentativa] = useState(0);
  const [anteriormente, setAnteriormente] = useState<{ titulo: string; cenas: string[] } | null>(null);

  const chamar = useCallback(
    async <T,>(url: string, corpo?: unknown): Promise<T> => {
      const token = await tokenFresco();
      if (!token) throw new Error('Sua sessão expirou. Entre de novo.');
      const res = await fetch(url, {
        method: corpo === undefined ? 'GET' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        ...(corpo === undefined ? {} : { body: JSON.stringify(corpo) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Não foi possível falar com o servidor.');
      return data as T;
    },
    [tokenFresco],
  );

  useEffect(() => {
    if (visaoInicial) return;
    setErro(null);
    chamar<{ visao: VisaoDaHistoria }>('/api/historia')
      .then((d) => {
        setVisao(d.visao);
        if (!telaInicial) setTela(telaDeAbertura(d.visao));
        // "Anteriormente…": quem volta depois de dias vê as últimas cenas antes de seguir
        const ultima = lerGuardado<number>(CHAVE_DA_VISITA);
        const agora = Date.now();
        const ultimoCapitulo = d.visao.historico[d.visao.historico.length - 1];
        if (ultima && agora - ultima > DIAS_PARA_O_ANTERIORMENTE * 86_400_000 && ultimoCapitulo) {
          setAnteriormente({ titulo: ultimoCapitulo.titulo, cenas: ultimoCapitulo.cenas.slice(-4) });
        }
        guardar(CHAVE_DA_VISITA, agora);
      })
      .catch((e) => setErro(e instanceof Error ? e.message : 'Erro ao abrir a história.'));
  }, [chamar, visaoInicial, telaInicial, tentativa]);

  // lembra a última localidade visitada (abre ali na próxima vez)
  useEffect(() => {
    if (!visaoInicial && (tela.tipo === 'local' || tela.tipo === 'cena')) guardar(CHAVE_DO_LOCAL, tela.local);
  }, [tela, visaoInicial]);

  const recarregarVisao = async (local?: string) => {
    const d = await chamar<{ visao: VisaoDaHistoria }>('/api/historia');
    setVisao(d.visao);
    setTela(destinoSeguro(d.visao, local));
  };

  const abrirCena = async (local: string, cenaId: string, respostas?: RespostaDaCena[], codigo?: string) => {
    if (ocupado) return;
    setOcupado(true);
    setErro(null);
    setAviso(null);
    // ao abrir do mapa, retoma o meio da cena guardado no navegador (melhoria 14)
    const guardada = respostas === undefined ? lerGuardado<CenaGuardada>(CHAVE_DA_CENA) : null;
    const retomar = guardada && guardada.cenaId === cenaId ? guardada : null;
    const resp = respostas ?? retomar?.respostas ?? [];
    const cod = codigo ?? retomar?.codigo ?? novoCodigo();
    try {
      const cena = await chamar<CenaNaTela>('/api/historia/cena', { cenaId, respostas: resp });
      setTela({ tipo: 'cena', local, cena, respostas: resp, codigo: cod });
      if (!visaoInicial) guardar(CHAVE_DA_CENA, { cenaId, local, respostas: resp, codigo: cod } satisfies CenaGuardada);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Erro ao abrir a cena.';
      if (msg === ESCOLHA_INVALIDA && resp.length > 0) {
        // C2: o conteúdo da cena mudou desde a última vez; recomeça sozinha do início
        guardar(CHAVE_DA_CENA, null);
        setOcupado(false);
        await abrirCena(local, cenaId, [], cod);
        setAviso('A cena foi atualizada e recomeçou do início.');
        return;
      }
      if (msg === INDISPONIVEL) {
        guardar(CHAVE_DA_CENA, null);
        await recarregarVisao(local).catch(() => undefined);
      } else setErro(msg);
    } finally {
      setOcupado(false);
    }
  };

  const concluir = async () => {
    if (tela.tipo !== 'cena' || ocupado) return;
    setOcupado(true);
    setErro(null);
    const codigo = tela.codigo ?? novoCodigo();
    if (!tela.codigo) setTela({ ...tela, codigo });
    try {
      const r = await chamar<RespostaDaConclusao>('/api/historia/cena/concluir', { cenaId: tela.cena.cena.id, respostas: tela.respostas, codigo });
      guardar(CHAVE_DA_CENA, null);
      setVisao(r.visao);
      setResumo(r.resumo);
      const prox = cenaNoPonto(r.visao, tela.local, tela.cena.cena.ponto);
      setSeguinte(prox ? { local: tela.local, cenaId: prox.id, titulo: prox.titulo } : null);
      setTela(destinoSeguro(r.visao, tela.local));
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Erro ao concluir a cena.';
      if (msg === INDISPONIVEL) {
        // E5: a conclusão já tinha sido gravada (a rede caiu na volta): recarrega o mapa em vez de travar
        guardar(CHAVE_DA_CENA, null);
        await recarregarVisao(tela.local).catch(() => setErro(msg));
      } else setErro(msg);
    } finally {
      setOcupado(false);
    }
  };

  const recomecar = async () => {
    if (ocupado) return;
    setOcupado(true);
    setErro(null);
    try {
      const d = await chamar<{ visao: VisaoDaHistoria }>('/api/historia/recomecar', {});
      guardar(CHAVE_DA_CENA, null);
      guardar(CHAVE_DO_LOCAL, null);
      setVisao(d.visao);
      setTela(telaDeAbertura(d.visao));
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao recomeçar a história.');
    } finally {
      setOcupado(false);
    }
  };

  const responder = (r: RespostaDaCena) => {
    if (tela.tipo !== 'cena') return;
    abrirCena(tela.local, tela.cena.cena.id, [...tela.respostas, r], tela.codigo);
  };

  const fecharResumo = () => {
    setResumo(null);
    setSeguinte(null);
  };

  const continuar = () => {
    const s = seguinte;
    fecharResumo();
    if (s) abrirCena(s.local, s.cenaId, []);
  };

  const voltar = () => {
    setErro(null);
    setAviso(null);
    if (tela.tipo === 'diario') return setTela(tela.de);
    if (tela.tipo === 'fim') return setTela(destinoSeguro(visao!, undefined));
    if (tela.tipo === 'cena') return setTela(visao ? destinoSeguro(visao, tela.local) : { tipo: 'local', local: tela.local });
    if (tela.tipo === 'local') return setTela({ tipo: 'regiao', regiao: visao?.localidades.find((l) => l.id === tela.local)?.regiao ?? 'sul' });
    if (tela.tipo === 'regiao') return setTela({ tipo: 'continente' });
  };

  const fundoDaPagina = { backgroundColor: colors.background.primary, backgroundImage: 'radial-gradient(ellipse at top, rgba(38,52,94,0.35), transparent 60%)' };

  if (!visao) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-3 px-4" style={fundoDaPagina}>
        <span className="text-sm font-cinzel text-center" role={erro ? 'alert' : 'status'} style={{ color: erro ? '#f87171' : colors.text.primary }}>{erro ?? 'Abrindo o livro da história...'}</span>
        {erro && (
          <div className="isolate flex gap-3">
            <button type="button" onClick={() => setTentativa((t) => t + 1)} className="papel-botao px-5 py-2 text-sm">Tentar de novo</button>
            <Link href="/hub" className="papel-escolha px-4 py-2 text-sm font-cinzel" style={{ width: 'auto' }}>Voltar ao Hub</Link>
          </div>
        )}
      </main>
    );
  }

  // só o Sul aberto: o continente sai do caminho (melhoria 4) e o voltar da região leva ao Hub
  const umaRegiao = regioesAbertas(visao).length <= 1;
  const local = tela.tipo === 'local' || tela.tipo === 'cena' ? visao.localidades.find((l) => l.id === tela.local) : undefined;
  const regiao = tela.tipo === 'regiao' ? visao.regioes.find((r) => r.id === tela.regiao) : undefined;
  const titulo = tela.tipo === 'fim' ? 'Fim da primeira campanha' : tela.tipo === 'diario' ? 'Diário' : tela.tipo === 'continente' ? 'Vhaldoria' : tela.tipo === 'regiao' ? regiao?.nome : local?.nome;
  const subtitulo = tela.tipo === 'fim' ? 'O seu caminho até aqui' : tela.tipo === 'diario' ? 'Missões, personagens e verbetes' : tela.tipo === 'continente' ? 'O Continente' : tela.tipo === 'regiao' ? regiao?.governo : local?.descricao;
  // missões disponíveis ou em andamento: o botão do Diário ganha um ponto
  const missoesAbertas = missoesParaJogar(visao);
  const voltaAoHub = tela.tipo === 'continente' || (tela.tipo === 'regiao' && umaRegiao);
  const objetivoLocal = visao.objetivo.localidade;
  const irAoObjetivo = () => objetivoLocal && setTela({ tipo: 'local', local: objetivoLocal, foco: visao.objetivo.ponto });

  return (
    <main className="min-h-screen px-4 py-4" style={fundoDaPagina}>
      <div className="mx-auto w-full max-w-4xl flex flex-col gap-3">
        {tela.tipo !== 'cena' && (
          <>
            {/* o topo em papel (pedido do Yuri em 14/12/2026): discos para voltar e para o Diário, a placa do título e a tira do objetivo */}
            <div className="flex items-center gap-3">
              {voltaAoHub ? (
                <Link href="/hub" className="papel-disco w-10 h-10 shrink-0" aria-label="Voltar ao Hub" title="Voltar ao Hub">
                  <ChevronLeft size={20} strokeWidth={2.5} />
                </Link>
              ) : (
                <button type="button" onClick={voltar} className="papel-disco w-10 h-10 shrink-0" aria-label="Voltar" title="Voltar">
                  <ChevronLeft size={20} strokeWidth={2.5} />
                </button>
              )}
              <div className="isolate min-w-0 flex-1">
                <div className="papel px-3 py-1.5 text-center" style={{ transform: 'rotate(-0.4deg)' }}>
                  <h1 className="text-base sm:text-lg font-cinzel font-bold truncate">{titulo}</h1>
                  {tela.tipo !== 'local' && <p className="text-[11px] font-serif italic truncate" style={{ color: '#6b4a2e' }}>{subtitulo}</p>}
                </div>
              </div>
              {tela.tipo !== 'diario' && tela.tipo !== 'fim' ? (
                <button type="button" onClick={() => setTela({ tipo: 'diario', de: tela })} className="papel-disco relative w-10 h-10 shrink-0"
                  aria-label={missoesAbertas > 0 ? `Diário: ${missoesAbertas} missões abertas` : 'Diário'} title="Diário">
                  <NotebookText size={19} strokeWidth={2.2} />
                  {missoesAbertas > 0 && (
                    <span className="papel-etiqueta absolute -top-1.5 -right-2 min-w-[18px] h-[18px] px-1 text-[10px] leading-[18px] text-center" style={{ borderRadius: 9999 }}>{missoesAbertas}</span>
                  )}
                </button>
              ) : (
                <span className="w-10 shrink-0" aria-hidden />
              )}
            </div>
            {/* a tira do objetivo: tocar leva à localidade e destaca o ponto (melhoria 7) */}
            <div className="isolate">
              <button type="button" onClick={irAoObjetivo} disabled={!objetivoLocal}
                className="papel relative w-full text-left px-4 pt-5 pb-2.5 mt-2.5 flex items-start gap-3 disabled:cursor-default"
                aria-label={objetivoLocal ? `Objetivo: ${visao.objetivo.texto}. Tocar para ir até lá.` : visao.objetivo.texto}>
                <span className="papel-etiqueta absolute -top-3 left-3 px-2.5 py-0.5 text-[10px] uppercase tracking-widest">
                  {visao.capitulo.rotulo}
                </span>
                <BookOpen size={18} className="shrink-0 mt-0.5" style={{ color: '#8b2a1f' }} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-cinzel font-bold tracking-wide" style={{ color: '#6b4a2e' }}>{visao.capitulo.titulo}</span>
                  <span className="block text-sm font-serif leading-snug" style={{ opacity: visao.continuaEmBreve ? 0.8 : 1 }}>
                    {visao.continuaEmBreve ? visao.objetivo.texto : <><b className="font-cinzel">Objetivo:</b> {visao.objetivo.texto}</>}
                  </span>
                </span>
                {objetivoLocal && <MapPin size={18} className="shrink-0 mt-0.5" style={{ color: '#8b2a1f' }} aria-hidden />}
              </button>
            </div>
          </>
        )}

        {tela.tipo === 'diario' && <DiarioDaHistoria visao={visao} avatar={avatar} onIr={(id) => setTela({ tipo: 'local', local: id })} />}
        {tela.tipo === 'continente' && <MapaDoContinente visao={visao} onRegiao={(id) => setTela({ tipo: 'regiao', regiao: id })} />}
        {tela.tipo === 'fim' && visao.fechamento && <FimDaCampanha fechamento={visao.fechamento} ocupado={ocupado} onRecomecar={recomecar} />}
        {(tela.tipo === 'regiao' || tela.tipo === 'continente') && visao.fechamento && (
          <div className="isolate mx-auto w-full max-w-xl">
            <button type="button" onClick={() => setTela({ tipo: 'fim' })} className="papel w-full px-4 py-3 text-left flex items-center gap-3">
              <BookOpen size={18} aria-hidden style={{ color: '#8b2a1f' }} />
              <span className="min-w-0 flex-1 text-sm font-serif"><b className="font-cinzel">A primeira campanha terminou.</b> Ver o fim, o título e recomeçar.</span>
            </button>
          </div>
        )}
        {tela.tipo === 'regiao' && <MapaDaRegiao visao={visao} regiao={tela.regiao} onLocal={(id) => setTela({ tipo: 'local', local: id })} />}
        {tela.tipo === 'local' && local && <TelaDaLocalidade local={local} foco={tela.foco} carregando={ocupado} onCena={(id) => abrirCena(local.id, id)} />}
        {tela.tipo === 'cena' && (
          <CenaVisual
            key={tela.cena.cena.id}
            titulo={tela.cena.cena.titulo}
            capitulo={tela.cena.cena.capitulo}
            fundo={tela.cena.cena.fundo}
            avatar={avatar}
            passos={tela.cena.passos}
            pendente={tela.cena.pendente}
            fim={tela.cena.fim}
            ocupado={ocupado}
            erro={erro}
            aviso={aviso}
            semAnimacao={semAnimacao}
            inicio={passoInicial ?? (tela.respostas.length > 0 ? tela.cena.passos.length - 1 : 0)}
            arenaInicial={arenaInicial}
            onResponder={responder}
            onConcluir={concluir}
            onSair={voltar}
          />
        )}
        {erro && tela.tipo !== 'cena' && <p className="text-sm" role="alert" style={{ color: '#f87171' }}>{erro}</p>}
      </div>

      {anteriormente && !resumo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }} onClick={() => setAnteriormente(null)}>
          <div className="isolate w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="papel relative px-6 py-5" role="dialog" aria-modal="true" aria-labelledby="titulo-anteriormente">
              <p className="text-[10px] uppercase tracking-widest font-cinzel opacity-70">{anteriormente.titulo}</p>
              <h2 id="titulo-anteriormente" className="text-lg font-cinzel font-bold mb-2">Anteriormente…</h2>
              <ol className="flex flex-col gap-1 text-sm font-serif list-disc pl-5">
                {anteriormente.cenas.map((c, i) => <li key={`${c}-${i}`}>{c}</li>)}
              </ol>
              <div className="mt-4 flex justify-end">
                <button type="button" autoFocus onClick={() => setAnteriormente(null)} className="papel-botao px-5 py-2 text-sm">Seguir</button>
              </div>
            </div>
          </div>
        </div>
      )}
      {resumo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }} onClick={fecharResumo}>
          <div className="isolate w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="papel relative px-6 py-5 text-center" role="dialog" aria-modal="true" aria-labelledby="titulo-do-resumo">
              {resumo.capituloNovo ? (
                <>
                  <p className="text-[10px] uppercase tracking-widest font-cinzel opacity-70">Começa o</p>
                  <h2 id="titulo-do-resumo" className="text-xl font-cinzel font-bold" style={{ color: '#8b2a1f' }}>Capítulo {resumo.capituloNovo.romano}</h2>
                  <p className="font-cinzel mb-2">{resumo.capituloNovo.titulo}</p>
                </>
              ) : (
                <>
                  <p className="text-[10px] uppercase tracking-widest font-cinzel opacity-70">Cena concluída</p>
                  <h2 id="titulo-do-resumo" className="text-lg font-cinzel font-bold mb-2">{resumo.titulo}</h2>
                </>
              )}
              {resumo.lembram.length > 0 && <p className="text-sm font-serif italic mb-2">{quemVaiLembrar(resumo.lembram, 'do que você fez')}</p>}
              {seguinte && <p className="text-xs font-serif opacity-80 mb-1">A seguir: {seguinte.titulo}</p>}
              <div className="mt-2 flex flex-wrap justify-center gap-2">
                {seguinte && (
                  <button type="button" onClick={fecharResumo} className="papel-escolha px-4 py-2 text-sm font-cinzel" style={{ width: 'auto' }}>Ver o mapa</button>
                )}
                <button type="button" autoFocus onClick={continuar} className="papel-botao px-5 py-2 text-sm">Continuar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
