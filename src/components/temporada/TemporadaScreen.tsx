'use client';

import React from 'react';
import { ARENA_UI } from '@/assets/arenaUi';
import { TELAS_UI } from '@/assets/telasSociaisUi';
import { TEMPORADA_UI } from '@/assets/temporadaUi';
import { PalcoPixel, Texto, u } from '@/components/pixel/GradePixel';
import { AreaQueRola, Cabecalho, DOURADO, FaixaDeArte, Icone, Rotulo, SUB } from '@/components/pixel/PecasDeTela';
import { diasParaOFimDaTemporada, TEMPORADA_ATUAL, temporadaAberta } from '@/rules/temporada';

const ALTURA = 42;

/**
 * A tela da Temporada (17/12/2026): o início. Mostra o nome, o prazo (quando houver datas) e as quatro partes, ainda
 * travadas. O conteúdo de cada parte entra aos poucos, com as decisões do Yuri.
 */
export function TemporadaScreen({ agora = new Date() }: { agora?: Date }) {
  const t = TEMPORADA_ATUAL;
  const dias = diasParaOFimDaTemporada(t, agora);
  const prazo = temporadaAberta(t, agora) && dias !== null ? `Termina em ${dias} ${dias === 1 ? 'dia' : 'dias'}` : 'Datas em breve';
  return (
    <PalcoPixel fundo={TELAS_UI.fundoPerfil}>
      <Cabecalho titulo="Temporada" voltar="/hub" rotuloVoltar="Voltar ao Hub" />
      <Texto x={180} y={79} tamanho={6.4} caixaAlta largura={300} cor={SUB} negrito={false}>{`Temporada ${t.numero} · ${prazo}`}</Texto>
      <Icone src={TEMPORADA_UI.botao} x={10} y={92} l={340} a={113} alt={t.nome} />
      <AreaQueRola topo={212} base={532} rotulo="Partes da temporada">
        {t.secoes.map((s) => (
          <FaixaDeArte key={s.id} src={ARENA_UI.card.neutro} a={ALTURA} esq={85} dir={22}>
            <Icone src={TELAS_UI.cadeado} x={10} y={6} l={30} a={30} />
            <Rotulo x={60} y={15} tamanho={8} largura={200}>{s.nome}</Rotulo>
            <Rotulo x={60} y={28} tamanho={5.6} largura={200} cor="#D9CBB0" negrito={false}>{s.apoio}</Rotulo>
            <span className="absolute font-cinzel font-black uppercase" style={{ right: u(16), top: u(18), fontSize: u(6.4), color: DOURADO, textShadow: '0 1px 0 #000' }}>Em breve</span>
          </FaixaDeArte>
        ))}
      </AreaQueRola>
    </PalcoPixel>
  );
}
