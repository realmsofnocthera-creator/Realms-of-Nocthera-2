'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ARENA_UI, POSICAO } from '@/assets/arenaUi';
import { TELAS_UI } from '@/assets/telasSociaisUi';
import { TEMPORADA_UI } from '@/assets/temporadaUi';
import { PalcoPixel, Texto, pixel, u } from '@/components/pixel/GradePixel';
import { BotaoLargo, DOURADO, PergaminhoAberto, SUB } from '@/components/pixel/PecasDeTela';
import {
  diasParaOFimDaTemporada, PontoDaTemporada, ROTULO_DO_TIPO, situacaoDoPonto, TEMPORADA_ATUAL, temporadaAberta, type SituacaoDoPonto,
} from '@/rules/temporada';

const ALTURA_DA_GRADE = 640;

/** Para onde cada ponto já construído leva (a ficha mostra o botão Entrar quando ele está aberto). */
const DESTINO_DO_PONTO: Readonly<Record<string, string>> = {
  'cacada-ancestral': '/temporada/cacadas?dragao=kaldrun',
  'cacada-demoniaco': '/temporada/cacadas?dragao=devorador-de-essencia',
};

/** Onde cada ponto fica no cenário (grade 360×640; o marcador no centro, a plaquinha embaixo). */
const POSICOES: Readonly<Record<string, { x: number; y: number }>> = {
  oraculo: { x: 62, y: 100 },
  desejo: { x: 298, y: 104 },
  'cacada-ancestral': { x: 128, y: 232 },
  'cacada-demoniaco': { x: 238, y: 232 },
  presentes: { x: 50, y: 392 },
  divergencia: { x: 312, y: 364 },
  abismo: { x: 180, y: 488 },
};

const LARGURA_DA_PLACA = 92;

/** "27/12 às 00:00", no horário de Brasília. */
function quando(iso: string): string {
  const d = new Date(iso);
  const dia = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' });
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
  return `${dia} às ${hora}`;
}

/** O texto de situação de um ponto, curto para a plaquinha. */
function textoDaSituacao(s: SituacaoDoPonto, p: PontoDaTemporada, inicio: string | null): string {
  switch (s) {
    case 'antes-da-temporada': {
      const l = p.liberaEm && inicio && new Date(p.liberaEm) > new Date(inicio) ? p.liberaEm : inicio;
      return l ? `Libera ${quando(l)}` : 'Em breve';
    }
    case 'bloqueado': return `Libera ${quando(p.liberaEm as string)}`;
    case 'sem-data': return 'Em breve';
    case 'em-construcao': return 'Em construção';
    case 'aberto': return 'Aberto';
    case 'encerrada': return 'Encerrada';
  }
}

/**
 * O Hub da Temporada (17/12/2026): o cenário da Convergência Dracônica com um ponto para cada modo (o orbe, a ampulheta, os
 * presentes, o trono, o abismo e os dois dragões). Tocar num ponto abre a ficha dele. As regras de abertura vêm de
 * `rules/temporada.ts`; quando um modo for construído, a ficha ganha o botão de entrar.
 */
export function TemporadaScreen({ agora = new Date(), pontoInicial }: { agora?: Date; pontoInicial?: string }) {
  const t = TEMPORADA_ATUAL;
  const [aberto, setAberto] = useState<string | null>(pontoInicial ?? null);
  const roteador = useRouter();
  const noAr = temporadaAberta(t, agora);
  const dias = diasParaOFimDaTemporada(t, agora);
  const situacaoDaTemporada = noAr && dias !== null ? `Termina em ${dias} ${dias === 1 ? 'dia' : 'dias'}` : new Date(t.inicio as string) > agora ? `Começa em ${quando(t.inicio as string)}` : 'Encerrada';
  const ficha = t.pontos.find((p) => p.id === aberto) ?? null;
  const sit = ficha ? situacaoDoPonto(t, ficha, agora) : null;

  return (
    <PalcoPixel fundo={TEMPORADA_UI.fundo} altura={ALTURA_DA_GRADE}>
      {/* barra de cima: voltar, nome e prazo */}
      <div aria-hidden className="absolute left-0 right-0 top-0 pointer-events-none" style={{ height: u(52), background: 'linear-gradient(to bottom, rgba(8,5,16,.9), rgba(8,5,16,0))' }} />
      <Link href="/hub" aria-label="Voltar ao Hub" className="absolute active:translate-y-px z-10" style={{ left: u(POSICAO.voltar.x), top: u(6), width: u(POSICAO.voltar.l), height: u(POSICAO.voltar.a), backgroundImage: `url(${ARENA_UI.voltar})`, backgroundSize: '100% 100%', ...pixel }} />
      <Texto x={206} y={14} tamanho={8.6} largura={280} cor={DOURADO}>{`Temporada ${t.numero}: ${t.nome}`}</Texto>
      <Texto x={206} y={27} tamanho={5.6} largura={280} cor="#F5E3B3" negrito={false}>{`${quando(t.inicio as string)} — ${quando(t.fim as string)}`}</Texto>
      <Texto x={206} y={38} tamanho={5.6} largura={280} cor={noAr ? '#7BC47F' : SUB} negrito>{situacaoDaTemporada}</Texto>

      {t.pontos.map((p) => {
        const pos = POSICOES[p.id];
        if (!pos) return null;
        const s = situacaoDoPonto(t, p, agora);
        const travado = s !== 'aberto' && s !== 'em-construcao';
        const texto = textoDaSituacao(s, p, t.inicio);
        const esq = Math.min(Math.max(pos.x - LARGURA_DA_PLACA / 2, 3), 357 - LARGURA_DA_PLACA);
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => setAberto(p.id)}
            aria-label={`${p.nome}: ${texto}`}
            className="absolute cursor-pointer"
            style={{ left: u(esq), top: u(pos.y - 14), width: u(LARGURA_DA_PLACA), height: u(60), background: 'none', border: 0, padding: 0 }}
          >
            <span className="ponto-temporada absolute flex items-center justify-center rounded-full" style={{ left: u(LARGURA_DA_PLACA / 2 - 13 + (pos.x - (esq + LARGURA_DA_PLACA / 2))), top: 0, width: u(26), height: u(26), backgroundColor: 'rgba(14,8,26,.82)', border: `${u(1.2)} solid ${travado ? '#8a7a55' : '#F3C769'}`, opacity: travado ? 0.85 : 1 }}>
              {travado
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={TELAS_UI.cadeado} alt="" aria-hidden draggable={false} style={{ width: u(16), height: u(16), objectFit: 'contain', ...pixel }} />
                : <span className="font-cinzel font-black" style={{ fontSize: u(13), color: '#F3C769', lineHeight: 1 }}>◆</span>}
            </span>
            <span className="absolute left-0 right-0 flex flex-col items-center text-center font-cinzel" style={{ top: u(29), padding: `${u(2)} ${u(3)}`, backgroundColor: 'rgba(10,6,20,.84)', border: `${u(0.8)} solid ${travado ? '#6f6244' : '#B8963F'}` }}>
              <span className="font-black leading-tight" style={{ fontSize: u(5.8), color: '#F5E3B3', textShadow: '0 1px 0 #000' }}>{p.nome}</span>
              <span className="leading-tight" style={{ fontSize: u(5), color: travado ? '#C9BC9A' : '#7BC47F', marginTop: u(1) }}>{texto}</span>
            </span>
          </button>
        );
      })}

      {ficha && sit && (
        <PergaminhoAberto
          src={TELAS_UI.pergaminho}
          titulo={ficha.nome}
          aoFechar={() => setAberto(null)}
          rotuloFechar="Fechar"
          rodape={
            <>
              {sit === 'aberto' && DESTINO_DO_PONTO[ficha.id] && <BotaoLargo largura={120} onClick={() => roteador.push(DESTINO_DO_PONTO[ficha.id])}>Entrar</BotaoLargo>}
              <BotaoLargo largura={120} onClick={() => setAberto(null)}>Fechar</BotaoLargo>
            </>
          }
        >
          <p style={{ fontWeight: 800, textTransform: 'uppercase', color: '#7a4a14' }}>{ROTULO_DO_TIPO[ficha.tipo]}</p>
          <p style={{ marginTop: u(4) }}>{ficha.descricao}</p>
          <p style={{ marginTop: u(6), fontWeight: 800 }}>{textoDaSituacao(sit, ficha, t.inicio)}</p>
          {ficha.liberaEm && sit !== 'sem-data' && <p style={{ marginTop: u(2) }}>{`Libera em ${quando(ficha.liberaEm)} (Brasília).`}</p>}
        </PergaminhoAberto>
      )}
    </PalcoPixel>
  );
}
