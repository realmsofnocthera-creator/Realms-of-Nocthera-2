'use client';

import React, { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { sendPasswordResetEmail } from 'firebase/auth';
import { ARENA_UI } from '@/assets/arenaUi';
import { TELAS_UI } from '@/assets/telasSociaisUi';
import { PalcoPixel, Texto, pixel, u } from '@/components/pixel/GradePixel';
import {
  AreaQueRola, AvisoDaTela, BotaoLargo, BotaoPequeno, Cabecalho, CAMPO, DOURADO, FaixaDeArte, Icone, PergaminhoAberto, Rotulo, SUB,
} from '@/components/pixel/PecasDeTela';
import { ASSUNTO_DO_SUPORTE, EMAIL_DO_SUPORTE } from '@/content/suporte';
import { auth, logoutUser } from '@/lib/firebase';
import { definirMudo, definirVolume, observarAudio, preferenciasAtuais, tocar } from '@/lib/audio/motor';
import { definirIdioma, IDIOMAS, idiomaAtual, NOME_DO_IDIOMA, preferenciaDeIdioma, type Idioma, type PreferenciaDeIdioma } from '@/idiomas/idioma';
import { definirReduzirMovimento, EVENTO_DE_MOVIMENTO, preferenciaDeMovimento } from '@/lib/movimento';
import { CANAIS, PREFERENCIAS_PADRAO, ROTULO_DO_CANAL } from '@/rules/audio';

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
  /** Prévia: o código já digitado no campo dos códigos de presente. */
  previaCodigo?: string;
}

interface Privacidade {
  escondidoNoRanking: boolean;
  escondidoNaBusca: boolean;
}

/** O título de um grupo de faixas. */
function Grupo({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-cinzel font-black uppercase shrink-0" style={{ fontSize: u(7.4), color: DOURADO, textShadow: '0 1px 0 #000, 0 0 3px #000', letterSpacing: '0.08em', padding: `${u(3)} ${u(4)} 0` }}>{children}</h2>
  );
}

const ALTURA = 42;

/** Uma faixa com ícone, título, linha de apoio e (opcional) um botão de arte à direita. */
function Linha({ icone, titulo, apoio, botao, aoClicar, rotulo, desligado, perigo, direita = 14 }: {
  icone: string; titulo: string; apoio?: React.ReactNode; botao?: string; aoClicar?: () => void; rotulo?: string; desligado?: boolean; perigo?: boolean; direita?: number;
}) {
  return (
    <FaixaDeArte src={ARENA_UI.card.neutro} a={ALTURA} esq={85} dir={22}>
      <Icone src={icone} x={10} y={6} l={30} a={30} />
      <Rotulo x={60} y={apoio ? 15 : 21} tamanho={8} largura={botao ? 170 : 270}>{titulo}</Rotulo>
      {apoio && <Rotulo x={60} y={28} tamanho={5.6} largura={botao ? 170 : 270} cor="#D9CBB0" negrito={false}>{apoio}</Rotulo>}
      {botao && aoClicar && <BotaoPequeno direita={direita} y={11} largura={84} altura={20} onClick={aoClicar} rotulo={rotulo ?? titulo} desligado={desligado} perigo={perigo}>{botao}</BotaoPequeno>}
    </FaixaDeArte>
  );
}

export function ConfiguracoesScreen({ nomeDoPersonagem, email, entrada, tokenFresco, previa = false, previaExcluindo = false, previaCodigo = '' }: ConfiguracoesProps) {
  const router = useRouter();
  const audio = useSyncExternalStore(observarAudio, preferenciasAtuais, () => PREFERENCIAS_PADRAO);
  const [reduzir, setReduzir] = useState(false);
  const [idioma, setIdioma] = useState<{ escolha: PreferenciaDeIdioma; atual: Idioma }>({ escolha: 'auto', atual: 'pt' });
  const [privacidade, setPrivacidade] = useState<Privacidade | null>(previa ? { escondidoNoRanking: false, escondidoNaBusca: true } : null);
  const [aviso, setAviso] = useState<{ texto: string; erro: boolean } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [codigo, setCodigo] = useState(previaCodigo);
  const [excluindo, setExcluindo] = useState(previaExcluindo);
  const [confirmar, setConfirmar] = useState(previaExcluindo ? nomeDoPersonagem : '');

  useEffect(() => {
    const ler = () => setReduzir(preferenciaDeMovimento());
    ler();
    window.addEventListener(EVENTO_DE_MOVIMENTO, ler);
    return () => window.removeEventListener(EVENTO_DE_MOVIMENTO, ler);
  }, []);

  useEffect(() => setIdioma({ escolha: preferenciaDeIdioma(), atual: idiomaAtual() }), []);

  const trocarIdioma = (p: PreferenciaDeIdioma) => {
    tocar('ui_selecao');
    definirIdioma(p);
    setIdioma({ escolha: preferenciaDeIdioma(), atual: idiomaAtual() });
  };

  useEffect(() => {
    if (previa) return;
    let cancelado = false;
    void (async () => {
      try {
        const token = await tokenFresco();
        const res = await fetch('/api/character/privacidade', { headers: { Authorization: `Bearer ${token ?? ''}` } });
        if (res.ok && !cancelado) setPrivacidade((await res.json()) as Privacidade);
      } catch {
        // sem os interruptores de privacidade até a próxima visita
      }
    })();
    return () => {
      cancelado = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previa]);

  const mudarPrivacidade = useCallback(async (campo: keyof Privacidade) => {
    if (!privacidade) return;
    const novo = { ...privacidade, [campo]: !privacidade[campo] };
    if (previa) {
      setPrivacidade(novo);
      return;
    }
    setOcupado(true);
    try {
      const token = await tokenFresco();
      const res = await fetch('/api/character/privacidade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token ?? ''}` },
        body: JSON.stringify({ [campo]: novo[campo] }),
      });
      if (!res.ok) throw new Error('falhou');
      setPrivacidade((await res.json()) as Privacidade);
    } catch {
      setAviso({ texto: 'Não foi possível salvar agora. Tente de novo.', erro: true });
    } finally {
      setOcupado(false);
    }
  }, [previa, privacidade, tokenFresco]);

  const resgatarCodigo = useCallback(async () => {
    const digitado = codigo.trim();
    if (!digitado) return;
    setAviso(null);
    if (previa) {
      setAviso({ texto: 'Presente enviado ao seu Correio.', erro: false });
      setCodigo('');
      return;
    }
    setOcupado(true);
    try {
      const token = await tokenFresco();
      const res = await fetch('/api/codigos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token ?? ''}` },
        body: JSON.stringify({ codigo: digitado }),
      });
      const dados = (await res.json().catch(() => ({}))) as { error?: string; mensagem?: string };
      if (!res.ok) {
        setAviso({ texto: dados.error ?? 'Não foi possível resgatar agora. Tente de novo.', erro: true });
        return;
      }
      setCodigo('');
      setAviso({ texto: dados.mensagem ?? 'Presente enviado ao seu Correio.', erro: false });
    } catch {
      setAviso({ texto: 'Sem conexão. Tente de novo.', erro: true });
    } finally {
      setOcupado(false);
    }
  }, [codigo, previa, tokenFresco]);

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
      setAviso({ texto: 'Enviamos o link para criar uma senha nova no seu e-mail. Veja também o spam.', erro: false });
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

  const abrir = (url: string) => () => router.push(url);

  return (
    <PalcoPixel fundo={TELAS_UI.fundoPerfil}>
      <Cabecalho titulo="Configurações" voltar="/hub" rotuloVoltar="Voltar ao Hub" />
      <Texto x={180} y={79} tamanho={6.4} caixaAlta largura={300} cor={SUB} negrito={false}>Presentes, som, conta, privacidade e suporte</Texto>
      <AvisoDaTela aviso={aviso} y={86} />

      <AreaQueRola topo={92} base={532} rotulo="Configurações">
        <Grupo>Códigos de presente</Grupo>
        <FaixaDeArte src={ARENA_UI.card.neutro} a={ALTURA} esq={85} dir={22}>
          <Icone src={TELAS_UI.presente} x={10} y={6} l={30} a={30} />
          <input
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.toUpperCase())}
            onKeyDown={(e) => { if (e.key === 'Enter') void resgatarCodigo(); }}
            maxLength={24} autoComplete="off" autoCapitalize="characters" spellCheck={false}
            aria-label="Código de presente" placeholder="DIGITE O CÓDIGO"
            className="absolute"
            style={{ ...CAMPO, ...pixel, left: u(60), top: u(11), width: u(170), height: u(20), letterSpacing: '0.12em' }}
          />
          <BotaoPequeno direita={14} y={11} largura={84} altura={20} onClick={() => void resgatarCodigo()} rotulo="Resgatar código" desligado={ocupado || !codigo.trim()}>Resgatar</BotaoPequeno>
        </FaixaDeArte>

        <Grupo>Idioma</Grupo>
        <FaixaDeArte src={ARENA_UI.card.neutro} a={ALTURA} esq={85} dir={22}>
          <Icone src={ARENA_UI.selo} x={10} y={6} l={30} a={30} />
          <Rotulo x={60} y={14} tamanho={8} largura={100}>Idioma do jogo</Rotulo>
          <Rotulo x={60} y={28} tamanho={5.6} largura={100} cor="#D9CBB0" negrito={false}>
            {idioma.escolha === 'auto' ? 'Igual ao do aparelho' : 'Escolhido por você'}
          </Rotulo>
          <select
            value={idioma.escolha} onChange={(e) => trocarIdioma(e.target.value as PreferenciaDeIdioma)} aria-label="Idioma do jogo"
            className="absolute cursor-pointer" style={{ ...CAMPO, ...pixel, left: u(166), top: u(11), width: u(160), height: u(20) }}
          >
            <option value="auto">Automático</option>
            {IDIOMAS.map((i) => <option key={i} value={i} lang={i} translate="no">{NOME_DO_IDIOMA[i]}</option>)}
          </select>
        </FaixaDeArte>

        <Grupo>Som</Grupo>
        {CANAIS.filter((c) => c !== 'ambiente').map((c) => (
          <FaixaDeArte key={c} src={ARENA_UI.card.neutro} a={ALTURA} esq={85} dir={22}>
            <Icone src={ARENA_UI.selo} x={10} y={6} l={30} a={30} />
            <Rotulo x={60} y={14} tamanho={8} largura={120}>{ROTULO_DO_CANAL[c]}</Rotulo>
            <input
              type="range" min={0} max={100} step={5}
              value={Math.round(audio.volumes[c] * 100)} disabled={audio.mudo}
              aria-label={`Volume: ${ROTULO_DO_CANAL[c]}`}
              onChange={(e) => definirVolume(c, Number(e.target.value) / 100)}
              onPointerUp={() => tocar(c === 'efeitos' ? 'sfx_espada_golpe' : 'ui_selecao')}
              className="absolute accent-[#F3C769] cursor-pointer disabled:opacity-40"
              style={{ left: u(60), top: u(23), width: u(208), height: u(12) }}
            />
            <Rotulo x={30} y={29} tamanho={7} largura={40} alinhar="right" cor={DOURADO}>{`${Math.round(audio.volumes[c] * 100)}%`}</Rotulo>
          </FaixaDeArte>
        ))}
        <Linha icone={ARENA_UI.selo} titulo="Mudo" apoio="Silencia todo o jogo neste aparelho" botao={audio.mudo ? 'Ligado' : 'Desligado'} aoClicar={() => definirMudo(!audio.mudo)} rotulo="Alternar mudo" />

        <Grupo>Acessibilidade</Grupo>
        <Linha icone={ARENA_UI.ampulheta} titulo="Reduzir movimento" apoio="Para animações, vídeos de efeito e brilhos" botao={reduzir ? 'Ligado' : 'Desligado'} aoClicar={() => definirReduzirMovimento(!reduzir)} rotulo="Alternar reduzir movimento" />

        {privacidade && (
          <>
            <Grupo>Privacidade</Grupo>
            <Linha icone={TELAS_UI.sigilo} titulo="Aparecer no ranking" apoio="Seu nome nas listas de melhores" botao={privacidade.escondidoNoRanking ? 'Escondido' : 'Visível'} aoClicar={() => void mudarPrivacidade('escondidoNoRanking')} desligado={ocupado} rotulo="Alternar aparecer no ranking" />
            <Linha icone={TELAS_UI.sigilo} titulo="Aparecer na busca" apoio="Outros jogadores acham você pelo nome" botao={privacidade.escondidoNaBusca ? 'Escondido' : 'Visível'} aoClicar={() => void mudarPrivacidade('escondidoNaBusca')} desligado={ocupado} rotulo="Alternar aparecer na busca" />
            <p className="font-cinzel shrink-0" style={{ fontSize: u(5.6), color: '#D9CBB0', textShadow: '0 1px 0 #000, 0 0 3px #000', padding: `0 ${u(4)}` }}>Para desbloquear quem você bloqueou, abra o chat e toque em &quot;Bloqueados&quot;.</p>
          </>
        )}

        <Grupo>Conta</Grupo>
        <Linha icone={ARENA_UI.louros} titulo={nomeDoPersonagem} apoio={`Entrada: ${email ?? 'sem e-mail'}${entrada === 'google' ? ' (Google)' : ''}`} />
        {entrada === 'senha' && email && (
          <Linha icone={TELAS_UI.cadeado} titulo="Trocar a senha" apoio="Enviamos um link para o seu e-mail" botao="Enviar" aoClicar={() => void trocarSenha()} desligado={ocupado} rotulo="Trocar a senha por e-mail" />
        )}
        <Linha icone={ARENA_UI.voltar} titulo="Sair da conta" apoio="Volta para a tela de entrada" botao="Sair" aoClicar={() => void sair()} desligado={ocupado} />

        <Grupo>Termos e suporte</Grupo>
        <Linha icone={TELAS_UI.pergaminho} titulo="Termos de Uso" botao="Ler" aoClicar={abrir('/termos?de=configuracoes')} />
        <Linha icone={TELAS_UI.pergaminho} titulo="Política de Privacidade" botao="Ler" aoClicar={abrir('/privacidade?de=configuracoes')} />
        <Linha icone={TELAS_UI.pergaminho} titulo="Política de Reembolso" botao="Ler" aoClicar={abrir('/reembolso?de=configuracoes')} />
        <Linha icone={TELAS_UI.presente} titulo="Suporte" apoio={EMAIL_DO_SUPORTE} botao="Escrever" aoClicar={() => { window.location.href = `mailto:${EMAIL_DO_SUPORTE}?subject=${encodeURIComponent(ASSUNTO_DO_SUPORTE)}`; }} rotulo="Escrever para o suporte" />

        <Grupo>Zona de perigo</Grupo>
        <Linha icone={TELAS_UI.cadeado} titulo="Excluir conta" apoio="Apaga o personagem e o login. Não tem volta" botao="Excluir" perigo aoClicar={() => setExcluindo(true)} rotulo="Excluir minha conta" />
        <div className="shrink-0" style={{ height: u(8) }} />
      </AreaQueRola>

      {excluindo && (
        <PergaminhoAberto
          src={TELAS_UI.pergaminho}
          titulo="Excluir conta"
          aoFechar={() => { setExcluindo(false); setConfirmar(''); setAviso(null); }}
          rotuloFechar="Cancelar"
          rodape={
            <>
              <BotaoLargo largura={140} perigo desligado={ocupado || confirmar.trim() !== nomeDoPersonagem} onClick={() => void excluir()}>Excluir</BotaoLargo>
              <BotaoLargo largura={110} onClick={() => { setExcluindo(false); setConfirmar(''); setAviso(null); }}>Cancelar</BotaoLargo>
            </>
          }
        >
          <div style={{ paddingRight: u(10) }}>
          <p>Isto apaga <b>{nomeDoPersonagem}</b>, o progresso, as mensagens do chat e o seu login. <b>Não tem volta.</b></p>
          <p style={{ marginTop: u(5) }}>Compras com dinheiro real não são devolvidas ao excluir. Se for o caso, peça o reembolso antes, pelo suporte.</p>
          <p style={{ marginTop: u(5) }}>Para confirmar, digite o nome do personagem exatamente como é:</p>
          <input value={confirmar} onChange={(e) => setConfirmar(e.target.value)} aria-label="Nome do personagem para confirmar" autoComplete="off" className="w-full" style={{ ...CAMPO, marginTop: u(4), ...pixel }} />
          {aviso?.erro && <p role="alert" style={{ marginTop: u(4), color: '#8a1d12', fontWeight: 800 }}>{aviso.texto}</p>}
          </div>
        </PergaminhoAberto>
      )}
    </PalcoPixel>
  );
}

