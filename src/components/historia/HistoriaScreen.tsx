'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, BookOpen } from 'lucide-react';
import type { VisaoDaHistoria } from '@/game/historia/visao';
import type { RespostaDaCena } from '@/game/historia/cena';
import type { CenaNaTela, RespostaDaConclusao } from '@/server/historia';
import { MapaDaRegiao, MapaDoContinente } from './MapasDaHistoria';
import { CenaVisual, TelaDaLocalidade } from './CenaDaHistoria';
import { NOCTHERA_THEME } from '@/theme/theme';

const { colors } = NOCTHERA_THEME;

export type TelaDaHistoria =
  | { tipo: 'continente' }
  | { tipo: 'regiao'; regiao: string }
  | { tipo: 'local'; local: string }
  | { tipo: 'cena'; local: string; cena: CenaNaTela; respostas: RespostaDaCena[] };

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
}

/**
 * Modo História: mapa do continente → região → localidade (ilustração com pontos de interesse) → cena em estilo
 * visual novel. Toda regra roda no servidor; a tela só mostra o que ele devolve.
 */
export function HistoriaScreen({ tokenFresco, visaoInicial, telaInicial, resumoInicial, passoInicial, arenaInicial, semAnimacao }: HistoriaScreenProps) {
  const [visao, setVisao] = useState<VisaoDaHistoria | null>(visaoInicial ?? null);
  const [tela, setTela] = useState<TelaDaHistoria>(telaInicial ?? { tipo: 'continente' });
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [resumo, setResumo] = useState<RespostaDaConclusao['resumo'] | null>(resumoInicial ?? null);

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
    chamar<{ visao: VisaoDaHistoria }>('/api/historia')
      .then((d) => setVisao(d.visao))
      .catch((e) => setErro(e instanceof Error ? e.message : 'Erro ao abrir a história.'));
  }, [chamar, visaoInicial]);

  const abrirCena = async (local: string, cenaId: string, respostas: RespostaDaCena[] = []) => {
    if (ocupado) return;
    setOcupado(true);
    setErro(null);
    try {
      const cena = await chamar<CenaNaTela>('/api/historia/cena', { cenaId, respostas });
      setTela({ tipo: 'cena', local, cena, respostas });
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao abrir a cena.');
    } finally {
      setOcupado(false);
    }
  };

  const concluir = async () => {
    if (tela.tipo !== 'cena' || ocupado) return;
    setOcupado(true);
    setErro(null);
    try {
      const r = await chamar<RespostaDaConclusao>('/api/historia/cena/concluir', { cenaId: tela.cena.cena.id, respostas: tela.respostas, codigo: `h-${crypto.randomUUID()}` });
      setVisao(r.visao);
      setResumo(r.resumo);
      setTela({ tipo: 'local', local: tela.local });
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao concluir a cena.');
    } finally {
      setOcupado(false);
    }
  };

  const voltar = () => {
    setErro(null);
    if (tela.tipo === 'cena') return setTela({ tipo: 'local', local: tela.local });
    if (tela.tipo === 'local') return setTela({ tipo: 'regiao', regiao: visao?.localidades.find((l) => l.id === tela.local)?.regiao ?? 'sul' });
    if (tela.tipo === 'regiao') return setTela({ tipo: 'continente' });
  };

  const fundoDaPagina = { backgroundColor: colors.background.primary, backgroundImage: 'radial-gradient(ellipse at top, rgba(38,52,94,0.35), transparent 60%)' };

  if (!visao) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4" style={fundoDaPagina}>
        <span className="text-sm font-cinzel" style={{ color: erro ? '#f87171' : colors.text.primary }}>{erro ?? 'Abrindo o livro da história...'}</span>
      </main>
    );
  }

  const local = tela.tipo === 'local' || tela.tipo === 'cena' ? visao.localidades.find((l) => l.id === tela.local) : undefined;
  const regiao = tela.tipo === 'regiao' ? visao.regioes.find((r) => r.id === tela.regiao) : undefined;
  const titulo = tela.tipo === 'continente' ? 'Vhaldoria' : tela.tipo === 'regiao' ? regiao?.nome : local?.nome;
  const subtitulo = tela.tipo === 'continente' ? 'O Continente' : tela.tipo === 'regiao' ? regiao?.governo : local?.descricao;

  return (
    <main className="min-h-screen px-4 py-4" style={fundoDaPagina}>
      <div className="mx-auto w-full max-w-4xl flex flex-col gap-3">
        {tela.tipo !== 'cena' && (
          <>
            <div className="flex items-center gap-3">
              {tela.tipo === 'continente' ? (
                <Link href="/hub" className="pilula-pixel px-3 py-1.5 text-xs flex items-center gap-1" style={{ color: colors.text.secondary }}>
                  <ChevronLeft size={14} /> Hub
                </Link>
              ) : (
                <button type="button" onClick={voltar} className="pilula-pixel px-3 py-1.5 text-xs flex items-center gap-1" style={{ color: colors.text.secondary }}>
                  <ChevronLeft size={14} /> Voltar
                </button>
              )}
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-cinzel font-bold truncate" style={{ color: colors.text.primary }}>{titulo}</h1>
                {tela.tipo !== 'local' && <p className="text-xs truncate" style={{ color: colors.text.muted }}>{subtitulo}</p>}
              </div>
            </div>
            <div className="caixa-pixel caixa-pixel-arcana relative px-4 py-2.5 flex items-start gap-3">
              <BookOpen size={18} className="shrink-0 mt-0.5" style={{ color: colors.accent.primary }} />
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-widest font-cinzel" style={{ color: colors.text.muted }}>
                  Capítulo {visao.capitulo.romano} · {visao.capitulo.titulo}{visao.rota ? ` · Rota ${visao.rota}` : ''}
                </p>
                <p className="text-sm" style={{ color: visao.continuaEmBreve ? colors.text.secondary : colors.text.primary }}>
                  {visao.continuaEmBreve ? visao.objetivo.texto : `Objetivo: ${visao.objetivo.texto}`}
                </p>
              </div>
            </div>
          </>
        )}

        {tela.tipo === 'continente' && <MapaDoContinente visao={visao} onRegiao={(id) => setTela({ tipo: 'regiao', regiao: id })} />}
        {tela.tipo === 'regiao' && <MapaDaRegiao visao={visao} regiao={tela.regiao} onLocal={(id) => setTela({ tipo: 'local', local: id })} />}
        {tela.tipo === 'local' && local && <TelaDaLocalidade local={local} carregando={ocupado} onCena={(id) => abrirCena(local.id, id)} />}
        {tela.tipo === 'cena' && (
          <CenaVisual
            titulo={tela.cena.cena.titulo}
            capitulo={tela.cena.cena.capitulo}
            fundo={tela.cena.cena.fundo}
            passos={tela.cena.passos}
            pendente={tela.cena.pendente}
            fim={tela.cena.fim}
            ocupado={ocupado}
            erro={erro}
            semAnimacao={semAnimacao}
            inicio={passoInicial}
            arenaInicial={arenaInicial}
            onResponder={(r) => abrirCena(tela.local, tela.cena.cena.id, [...tela.respostas, r])}
            onConcluir={concluir}
            onSair={voltar}
          />
        )}
        {erro && tela.tipo !== 'cena' && <p className="text-sm" style={{ color: '#f87171' }}>{erro}</p>}
      </div>

      {resumo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }} onClick={() => setResumo(null)}>
          <div className="caixa-pixel relative w-full max-w-md px-6 py-5 text-center" onClick={(e) => e.stopPropagation()}>
            {resumo.capituloNovo ? (
              <>
                <p className="text-[10px] uppercase tracking-widest font-cinzel" style={{ color: colors.text.muted }}>Começa o</p>
                <h2 className="text-xl font-cinzel font-bold" style={{ color: colors.accent.primary }}>Capítulo {resumo.capituloNovo.romano}</h2>
                <p className="font-cinzel mb-2" style={{ color: colors.text.primary }}>{resumo.capituloNovo.titulo}</p>
              </>
            ) : (
              <>
                <p className="text-[10px] uppercase tracking-widest font-cinzel" style={{ color: colors.text.muted }}>Cena concluída</p>
                <h2 className="text-lg font-cinzel font-bold mb-2" style={{ color: colors.text.primary }}>{resumo.titulo}</h2>
              </>
            )}
            {resumo.lembram.length > 0 && <p className="text-sm italic mb-2" style={{ color: colors.text.secondary }}>{resumo.lembram.join(' e ')} vai se lembrar do que você fez.</p>}
            <button type="button" onClick={() => setResumo(null)} className="botao-pixel mt-2 px-5 py-2 text-sm font-cinzel font-bold" style={{ color: colors.text.primary }}>Continuar</button>
          </div>
        </div>
      )}
    </main>
  );
}
