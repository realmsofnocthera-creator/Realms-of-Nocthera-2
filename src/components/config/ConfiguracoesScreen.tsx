'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { sendPasswordResetEmail } from 'firebase/auth';
import { ArrowLeft } from 'lucide-react';
import { PainelDeSom } from '@/components/audio/PainelDeSom';
import { PrivacidadeSocial } from '@/components/social/PrivacidadeSocial';
import { ASSUNTO_DO_SUPORTE, EMAIL_DO_SUPORTE } from '@/content/suporte';
import { auth, logoutUser } from '@/lib/firebase';
import { definirReduzirMovimento, EVENTO_DE_MOVIMENTO, preferenciaDeMovimento } from '@/lib/movimento';

const OURO = '#C8A656';
const CREME = '#F5E3B3';
const VERMELHO = '#E5484D';
const VERDE = '#7BC47F';

export interface ConfiguracoesProps {
  nomeDoPersonagem: string;
  email: string | null;
  /** Como a conta entra: com senha (dá para trocar), pelo Google ou outro. */
  entrada: 'senha' | 'google' | 'outro';
  tokenFresco: () => Promise<string | null>;
  /** Prévia (print): não chama a rede nem sai da conta. */
  previa?: boolean;
  /** Prévia: abre a confirmação de exclusão já preenchida. */
  previaExcluindo?: boolean;
}

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section aria-label={titulo} className="w-full flex flex-col gap-2 p-3 border font-cinzel" style={{ borderColor: OURO, backgroundColor: 'rgba(20,14,10,.85)', color: CREME }}>
      <h2 className="text-xs font-bold uppercase tracking-wider">{titulo}</h2>
      {children}
    </section>
  );
}

const botao = 'px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider border cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

export function ConfiguracoesScreen({ nomeDoPersonagem, email, entrada, tokenFresco, previa = false, previaExcluindo = false }: ConfiguracoesProps) {
  const router = useRouter();
  const [reduzir, setReduzir] = useState(false);
  const [aviso, setAviso] = useState<{ texto: string; erro: boolean } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [excluindo, setExcluindo] = useState(previaExcluindo);
  const [confirmar, setConfirmar] = useState(previaExcluindo ? nomeDoPersonagem : '');

  useEffect(() => {
    const ler = () => setReduzir(preferenciaDeMovimento());
    ler();
    window.addEventListener(EVENTO_DE_MOVIMENTO, ler);
    return () => window.removeEventListener(EVENTO_DE_MOVIMENTO, ler);
  }, []);

  const sair = useCallback(async () => {
    if (previa) return;
    setOcupado(true);
    try {
      await logoutUser();
    } finally {
      router.replace('/login');
    }
  }, [previa, router]);

  const trocarSenha = useCallback(async () => {
    if (!email) return;
    setOcupado(true);
    setAviso(null);
    try {
      if (!previa) await sendPasswordResetEmail(auth, email);
      setAviso({ texto: `Enviamos um e-mail para ${email} com o link para criar uma senha nova. Veja também o spam.`, erro: false });
    } catch {
      setAviso({ texto: 'Não foi possível enviar o e-mail agora. Tente de novo em alguns minutos.', erro: true });
    } finally {
      setOcupado(false);
    }
  }, [email, previa]);

  const excluir = useCallback(async () => {
    setOcupado(true);
    setAviso(null);
    try {
      if (previa) return;
      const token = await tokenFresco();
      const res = await fetch('/api/character/excluir-conta', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token ?? ''}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmarNome: confirmar }),
      });
      const dados = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setAviso({ texto: dados.error ?? 'Não foi possível excluir a conta agora.', erro: true });
        return;
      }
      try {
        await logoutUser();
      } catch {
        // o login já foi removido; segue para a tela de entrada
      }
      router.replace('/login');
    } catch {
      setAviso({ texto: 'Erro de conexão. Tente de novo.', erro: true });
    } finally {
      setOcupado(false);
    }
  }, [confirmar, previa, router, tokenFresco]);

  const mailto = `mailto:${EMAIL_DO_SUPORTE}?subject=${encodeURIComponent(ASSUNTO_DO_SUPORTE)}`;

  return (
    <main className="min-h-screen px-3 py-4 flex flex-col items-center" style={{ backgroundColor: '#14110d', color: CREME }}>
      <div className="w-full max-w-md flex flex-col gap-3">
        <header className="flex items-center gap-2 font-cinzel">
          <Link href="/hub" aria-label="Voltar" className="p-1.5 border cursor-pointer" style={{ borderColor: OURO }}>
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="text-sm font-bold uppercase tracking-widest">Configurações</h1>
        </header>

        <PainelDeSom />

        <Secao titulo="Acessibilidade">
          <div className="flex items-center justify-between gap-3">
            <div className="text-[11px] leading-snug">
              <b>Reduzir movimento</b>
              <p style={{ color: '#CDBE96' }}>Para animações, vídeos de efeito e brilhos. Fica só neste aparelho.</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={reduzir}
              onClick={() => definirReduzirMovimento(!reduzir)}
              className={botao}
              style={{ borderColor: OURO, backgroundColor: reduzir ? '#2F6B3A' : 'transparent' }}
            >
              {reduzir ? 'Ligado' : 'Desligado'}
            </button>
          </div>
        </Secao>

        <Secao titulo="Privacidade">
          <p className="text-[11px]" style={{ color: '#CDBE96' }}>O que os outros jogadores veem de você.</p>
          <PrivacidadeSocial tokenFresco={tokenFresco} campo="escondidoNoRanking" />
          <PrivacidadeSocial tokenFresco={tokenFresco} campo="escondidoNaBusca" />
          <p className="text-[11px]" style={{ color: '#CDBE96' }}>Para ver e desbloquear quem você bloqueou no chat, abra o chat e toque em &quot;Bloqueados&quot;.</p>
        </Secao>

        <Secao titulo="Conta">
          <p className="text-[11px]">Personagem: <b>{nomeDoPersonagem}</b></p>
          <p className="text-[11px] break-all">Entrada: <b className="font-sans">{email ?? 'sem e-mail'}</b>{entrada === 'google' ? ' (conectado com o Google)' : ''}</p>
          <div className="flex flex-wrap gap-2">
            {entrada === 'senha' && email && (
              <button type="button" disabled={ocupado} onClick={() => void trocarSenha()} className={botao} style={{ borderColor: OURO }}>Trocar a senha por e-mail</button>
            )}
            <button type="button" disabled={ocupado} onClick={() => void sair()} className={botao} style={{ borderColor: OURO }}>Sair da conta</button>
          </div>
          {entrada === 'google' && <p className="text-[11px]" style={{ color: '#CDBE96' }}>A senha da sua conta é a do Google.</p>}
          {aviso && <p role={aviso.erro ? 'alert' : 'status'} className="text-[11px] font-semibold" style={{ color: aviso.erro ? VERMELHO : VERDE }}>{aviso.texto}</p>}
        </Secao>

        <Secao titulo="Termos, privacidade e reembolso">
          <ul className="flex flex-col gap-1 text-[12px] underline" style={{ color: OURO }}>
            <li><Link href="/termos?de=configuracoes">Termos de Uso</Link></li>
            <li><Link href="/privacidade?de=configuracoes">Política de Privacidade</Link></li>
            <li><Link href="/reembolso?de=configuracoes">Política de Reembolso</Link></li>
          </ul>
        </Secao>

        <Secao titulo="Suporte">
          <p className="text-[11px]" style={{ color: '#CDBE96' }}>Problema com uma compra, bug ou dúvida? Escreva para:</p>
          <a href={mailto} className="text-[12px] font-bold underline break-all font-sans" style={{ color: OURO }}>{EMAIL_DO_SUPORTE}</a>
          <p className="text-[11px]" style={{ color: '#CDBE96' }}>Conte o nome do seu personagem e o que aconteceu (e, se foi compra, o horário aproximado).</p>
        </Secao>

        <Secao titulo="Excluir conta">
          {!excluindo ? (
            <>
              <p className="text-[11px] leading-snug" style={{ color: '#CDBE96' }}>
                Apaga o personagem, o progresso, as mensagens do chat e o seu login. Não tem volta. Compras com dinheiro real não são devolvidas por excluir a conta: se for o caso,
                peça o reembolso antes pelo suporte.
              </p>
              <button type="button" disabled={ocupado} onClick={() => setExcluindo(true)} className={botao} style={{ borderColor: VERMELHO, color: '#FFB4B6' }}>Quero excluir minha conta</button>
            </>
          ) : (
            <>
              <p className="text-[11px] leading-snug" style={{ color: '#FFB4B6' }}>
                Isso apaga <b>{nomeDoPersonagem}</b> para sempre. Para confirmar, digite o nome do personagem exatamente como ele é:
              </p>
              <input
                value={confirmar}
                onChange={(e) => setConfirmar(e.target.value)}
                aria-label="Nome do personagem para confirmar"
                autoComplete="off"
                className="w-full px-2 py-1.5 text-[12px] border bg-black/40"
                style={{ borderColor: VERMELHO, color: CREME }}
              />
              <div className="flex gap-2">
                <button type="button" disabled={ocupado || confirmar.trim() !== nomeDoPersonagem} onClick={() => void excluir()} className={botao} style={{ borderColor: VERMELHO, backgroundColor: '#5a1518', color: '#FFE0E1' }}>Excluir para sempre</button>
                <button type="button" disabled={ocupado} onClick={() => { setExcluindo(false); setConfirmar(''); setAviso(null); }} className={botao} style={{ borderColor: OURO }}>Cancelar</button>
              </div>
              {aviso && <p role={aviso.erro ? 'alert' : 'status'} className="text-[11px] font-semibold" style={{ color: aviso.erro ? VERMELHO : VERDE }}>{aviso.texto}</p>}
            </>
          )}
        </Secao>
      </div>
    </main>
  );
}
