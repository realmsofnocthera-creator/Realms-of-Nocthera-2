'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Shield, Swords, UserMinus, UserPlus, X } from 'lucide-react';
import { LIMITE_DE_AMIGOS, type AmigoNaTela, type EstadoDosAmigos, type PessoaNaTela } from '@/rules/amigos';
import { PREFIXO_MINIMO_DA_BUSCA } from '@/rules/social';
import { CLASSES_MAP } from '@/rules/classes';
import { NOCTHERA_THEME } from '@/theme/theme';
import { AvatarRedondo } from '@/components/social/Avatar';
import type { AcaoNaTela, AmigosApi, PerfilPublico, ResultadoDaBusca } from './amigosApi';

type Aba = 'amigos' | 'pedidos' | 'adicionar';

const OURO = '#C8A656';
const BORDA = '#4A3F2A';

function Linha({ p, children, detalhe }: { p: PessoaNaTela; children?: React.ReactNode; detalhe?: React.ReactNode }) {
  const { colors } = NOCTHERA_THEME;
  return (
    <li className="rounded-sm border px-2 py-1.5 flex flex-col gap-1.5" style={{ borderColor: BORDA, backgroundColor: colors.background.secondary }}>
      <div className="flex items-center gap-2">
        <AvatarRedondo avatarId={p.avatarId} classeId={p.classeId} nome={p.nome} />
        <span className="flex-1 min-w-0 flex flex-col leading-tight">
          <span className="font-bold truncate" translate="no">{p.nome}</span>
          <span className="text-[11px]" style={{ color: colors.text.secondary }}>
            {CLASSES_MAP[p.classeId]?.nome ?? p.classeId} · nível {p.nivel}
            {p.guilda ? ` · ${p.guilda}` : ''}
          </span>
          {detalhe}
        </span>
      </div>
      {children && <div className="flex flex-wrap gap-1.5">{children}</div>}
    </li>
  );
}

function Botao({ onClick, children, perigo, desativado, titulo }: { onClick: () => void; children: React.ReactNode; perigo?: boolean; desativado?: boolean; titulo?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={desativado}
      title={titulo}
      className="rounded-sm border px-2 py-1 text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40"
      style={{ borderColor: perigo ? '#B04A4A' : OURO, backgroundColor: perigo ? '#3A1C1C' : '#3A2F18', color: '#F5E3B3' }}
    >
      {children}
    </button>
  );
}

/**
 * Amigos (19/12/2026, proposta a confirmar): até 50 amigos, pedidos de amizade e o atalho para chamar o amigo para a guilda e para o
 * Teste de Equipe. A tela só mostra e pede; quem confere tudo é o servidor.
 */
export function AmigosScreen({ api, abaInicial = 'amigos', inicial }: { api: AmigosApi; abaInicial?: Aba; inicial?: EstadoDosAmigos }) {
  const { colors } = NOCTHERA_THEME;
  const [aba, setAba] = useState<Aba>(abaInicial);
  const [estado, setEstado] = useState<EstadoDosAmigos | null>(inicial ?? null);
  const [aviso, setAviso] = useState<{ texto: string; erro: boolean } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [removendo, setRemovendo] = useState<string | null>(null);
  const [perfil, setPerfil] = useState<PerfilPublico | null>(null);
  const [texto, setTexto] = useState('');
  const [resultados, setResultados] = useState<ResultadoDaBusca[] | null>(null);

  const carregar = useCallback(async () => {
    try {
      setEstado(await api.carregar());
    } catch (e) {
      setAviso({ texto: e instanceof Error ? e.message : 'Não foi possível carregar seus amigos.', erro: true });
    }
  }, [api]);
  useEffect(() => {
    if (!inicial) void carregar();
  }, [carregar, inicial]);

  async function tentar(fn: () => Promise<string | void>) {
    if (ocupado) return;
    setOcupado(true);
    try {
      const msg = await fn();
      if (msg) setAviso({ texto: msg, erro: false });
    } catch (e) {
      setAviso({ texto: e instanceof Error ? e.message : 'Não foi possível agora.', erro: true });
    } finally {
      setOcupado(false);
    }
  }
  const agir = (acao: AcaoNaTela, dados: { nome?: string; ativo?: boolean }) =>
    tentar(async () => {
      const r = await api.agir(acao, dados);
      setEstado(r.estado);
      setRemovendo(null);
      return r.mensagem;
    });
  const chamar = (para: 'guilda' | 'party', nome: string) => tentar(() => api.chamar(para, nome));
  const abrirPerfil = (nome: string) =>
    tentar(async () => {
      setPerfil(await api.perfil(nome));
    });
  const buscar = (e: React.FormEvent) => {
    e.preventDefault();
    void tentar(async () => {
      setPerfil(null);
      setResultados(await api.buscar(texto));
    });
  };

  const pedidos = estado ? estado.recebidos.length : 0;
  const abas: { id: Aba; nome: string }[] = [
    { id: 'amigos', nome: `Amigos${estado ? ` (${estado.amigos.length}/${estado.limite})` : ''}` },
    { id: 'pedidos', nome: `Pedidos${pedidos ? ` (${pedidos})` : ''}` },
    { id: 'adicionar', nome: 'Adicionar' },
  ];
  const jaNaLista = (nome: string) => !!estado && (estado.amigos.some((a) => a.nome === nome) || estado.enviados.some((a) => a.nome === nome) || estado.recebidos.some((a) => a.nome === nome));

  return (
    <main className="min-h-dvh w-full flex flex-col items-center px-2.5 sm:px-5 py-3 sm:py-6" style={{ backgroundColor: colors.background.primary, color: colors.text.primary }}>
      <div className="w-full max-w-[480px] flex flex-col gap-3">
        <header className="flex items-center gap-2">
          <Link href="/hub" aria-label="Voltar ao Hub" className="p-1"><ArrowLeft className="w-5 h-5" /></Link>
          <h1 className="text-2xl font-cinzel font-extrabold italic tracking-widest uppercase" style={{ color: '#F5E3B3' }}>Amigos</h1>
        </header>

        <div role="tablist" className="grid grid-cols-3 gap-1">
          {abas.map((a) => (
            <button key={a.id} role="tab" aria-selected={aba === a.id} onClick={() => setAba(a.id)} className="rounded-sm border-2 px-1 py-1.5 text-xs sm:text-sm font-bold" style={{ borderColor: aba === a.id ? OURO : BORDA, backgroundColor: aba === a.id ? '#3A2F18' : 'transparent', color: aba === a.id ? '#F5E3B3' : colors.text.secondary }}>
              {a.nome}
            </button>
          ))}
        </div>

        {aviso && (
          <p role={aviso.erro ? 'alert' : 'status'} className="text-sm" style={{ color: aviso.erro ? '#E5484D' : '#8CCF63' }}>{aviso.texto}</p>
        )}
        {!estado && !aviso && <p className="text-sm" style={{ color: colors.text.secondary }}>Carregando...</p>}

        {estado && aba === 'amigos' && (
          estado.amigos.length === 0 ? (
            <p className="text-sm" style={{ color: colors.text.secondary }}>Você ainda não tem amigos. Na aba Adicionar, procure um jogador pelo nome e mande um pedido. Cabem até {LIMITE_DE_AMIGOS}.</p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {estado.amigos.map((a: AmigoNaTela) => (
                <Linha key={a.nome} p={a} detalhe={(a.naMinhaGuilda || a.naMinhaParty) && <span className="text-[11px]" style={{ color: '#8CCF63' }}>{[a.naMinhaGuilda && 'na sua guilda', a.naMinhaParty && 'na sua party'].filter(Boolean).join(' · ')}</span>}>
                  <Botao onClick={() => void abrirPerfil(a.nome)} desativado={ocupado}>Perfil</Botao>
                  {estado.eu.temGuilda && (
                    <Botao onClick={() => void chamar('guilda', a.nome)} desativado={ocupado || !a.podeChamarParaGuilda} titulo={a.naMinhaGuilda ? 'Já está na sua guilda' : a.guilda ? 'Já está numa guilda' : 'Só Líder e Oficiais chamam'}>
                      <Shield className="w-3.5 h-3.5" /> Chamar para a guilda
                    </Botao>
                  )}
                  {estado.eu.temParty && (
                    <Botao onClick={() => void chamar('party', a.nome)} desativado={ocupado || !a.podeChamarParaParty} titulo={a.naMinhaParty ? 'Já está na sua party' : 'Precisa do nível do Teste de Equipe'}>
                      <Swords className="w-3.5 h-3.5" /> Chamar para o Teste de Equipe
                    </Botao>
                  )}
                  {removendo === a.nome ? (
                    <>
                      <Botao perigo onClick={() => void agir('remover', { nome: a.nome })} desativado={ocupado}>Confirmar remoção</Botao>
                      <Botao onClick={() => setRemovendo(null)}>Cancelar</Botao>
                    </>
                  ) : (
                    <Botao perigo onClick={() => setRemovendo(a.nome)} desativado={ocupado}><UserMinus className="w-3.5 h-3.5" /> Remover</Botao>
                  )}
                </Linha>
              ))}
            </ul>
          )
        )}

        {estado && aba === 'pedidos' && (
          <div className="flex flex-col gap-3">
            <section className="flex flex-col gap-1.5">
              <h2 className="font-cinzel font-bold">Recebidos</h2>
              {estado.recebidos.length === 0 && <p className="text-sm" style={{ color: colors.text.secondary }}>Nenhum pedido esperando.</p>}
              <ul className="flex flex-col gap-1.5">
                {estado.recebidos.map((p) => (
                  <Linha key={p.nome} p={p}>
                    <Botao onClick={() => void agir('aceitar', { nome: p.nome })} desativado={ocupado}><Check className="w-3.5 h-3.5" /> Aceitar</Botao>
                    <Botao perigo onClick={() => void agir('recusar', { nome: p.nome })} desativado={ocupado}><X className="w-3.5 h-3.5" /> Recusar</Botao>
                  </Linha>
                ))}
              </ul>
            </section>
            <section className="flex flex-col gap-1.5">
              <h2 className="font-cinzel font-bold">Enviados</h2>
              {estado.enviados.length === 0 && <p className="text-sm" style={{ color: colors.text.secondary }}>Você não tem pedidos esperando resposta. Eles vencem em 30 dias.</p>}
              <ul className="flex flex-col gap-1.5">
                {estado.enviados.map((p) => (
                  <Linha key={p.nome} p={p}>
                    <Botao onClick={() => void agir('cancelar', { nome: p.nome })} desativado={ocupado}>Cancelar pedido</Botao>
                  </Linha>
                ))}
              </ul>
            </section>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={estado.receboPedidos} disabled={ocupado} onChange={(e) => void agir('receberPedidos', { ativo: e.target.checked })} />
              Receber pedidos de amizade
            </label>
          </div>
        )}

        {estado && aba === 'adicionar' && (
          <div className="flex flex-col gap-2">
            <form onSubmit={buscar} className="flex gap-2">
              <input value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={24} placeholder="Nome do jogador" aria-label="Nome do jogador" className="flex-1 rounded-sm border-2 px-2 py-1.5 text-sm bg-transparent" style={{ borderColor: OURO }} />
              <button type="submit" disabled={ocupado || texto.trim().length < PREFIXO_MINIMO_DA_BUSCA} className="rounded-sm border-2 px-3 text-sm font-bold disabled:opacity-50" style={{ borderColor: OURO, backgroundColor: '#3A2F18' }}>Buscar</button>
            </form>
            <p className="text-xs" style={{ color: colors.text.secondary }}>Digite o começo do nome. Quem se escondeu da Busca só aparece se você digitar o nome inteiro e mandar o pedido.</p>
            {texto.trim().length >= PREFIXO_MINIMO_DA_BUSCA && (
              <div>
                <Botao onClick={() => void agir('pedir', { nome: texto.trim() })} desativado={ocupado}><UserPlus className="w-3.5 h-3.5" /> Mandar pedido para &quot;{texto.trim()}&quot;</Botao>
              </div>
            )}
            {resultados && resultados.length === 0 && <p className="text-sm" style={{ color: colors.text.secondary }}>Nenhum jogador encontrado.</p>}
            <ul className="flex flex-col gap-1.5">
              {(resultados ?? []).map((r) => (
                <Linha key={r.nome} p={r}>
                  <Botao onClick={() => void abrirPerfil(r.nome)} desativado={ocupado}>Perfil</Botao>
                  <Botao onClick={() => void agir('pedir', { nome: r.nome })} desativado={ocupado || jaNaLista(r.nome)}><UserPlus className="w-3.5 h-3.5" /> {jaNaLista(r.nome) ? 'Já na lista' : 'Adicionar'}</Botao>
                </Linha>
              ))}
            </ul>
          </div>
        )}

        {perfil && (
          <section aria-label="Perfil do jogador" className="rounded-sm border-2 p-3 flex flex-col gap-1" style={{ borderColor: OURO, backgroundColor: colors.background.secondary }}>
            <div className="flex items-center justify-between">
              <h2 className="font-cinzel font-bold text-lg" translate="no">{perfil.nome}</h2>
              <button type="button" aria-label="Fechar perfil" onClick={() => setPerfil(null)}><X className="w-4 h-4" /></button>
            </div>
            <p className="text-sm">{perfil.raca} · {perfil.classe} · nível {perfil.nivel}</p>
            <p className="text-sm">Poder total: {perfil.poderTotal}</p>
            {perfil.sobre && <p className="text-sm whitespace-pre-wrap" style={{ color: colors.text.secondary }}>{perfil.sobre}</p>}
          </section>
        )}
      </div>
    </main>
  );
}
