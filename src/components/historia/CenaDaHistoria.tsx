'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ScrollText, ChevronRight, X, Lock } from 'lucide-react';
import type { LocalidadeNaTela, PontoNaTela } from '@/game/historia/visao';
import { RESPOSTA_DA_LUTA, type PassoDaCena, type RespostaDaCena } from '@/game/historia/cena';
import { FundoDaHistoria, IconeDePapel, RetratoDaHistoria, type NomeDoIcone } from './ArteDaHistoria';
import { CombateCacada } from '@/components/cacada/CombateCacada';
import { resolveAvatarSrc } from '@/assets/avatars';


const MOLDURA = { boxShadow: '0 0 0 2px #1A120B, inset 0 0 0 2px #B2A66C' } as const;

/**
 * O palco da História é vertical (9:16), pensado primeiro para o celular em pé (pedido do Yuri em 14/12/2026):
 * ocupa a largura da tela, sem passar da altura dela; no computador vira uma coluna no centro.
 */
/**
 * Os pontos guardam x e y em % da ilustração inteira; no palco vertical, a faixa de cima (título) e a de baixo
 * (caixa de texto) ficam cobertas, então o y é comprimido para a área livre e o x afastado das bordas.
 */
function noPalco(x: number, y: number, de: number, ate: number): React.CSSProperties {
  return { left: `${6 + x * 0.88}%`, top: `${de + (y * (ate - de)) / 100}%` };
}

const PALCO: React.CSSProperties = { aspectRatio: '9 / 16', width: 'min(100%, calc((100svh - 140px) * 9 / 16))', ...MOLDURA };

const ICONE_DO_PONTO: Record<PontoNaTela['tipo'], NomeDoIcone> = { pessoa: 'pessoa', objeto: 'examinar', porta: 'porta', lugar: 'lugar' };

/** A localidade: a ilustração com os pontos de interesse. Ponto com cena brilha; sem cena, mostra uma observação. */
export function TelaDaLocalidade({ local, onCena, carregando }: { local: LocalidadeNaTela; onCena: (cenaId: string) => void; carregando?: boolean }) {
  const [observacao, setObservacao] = useState<PontoNaTela | null>(null);
  return (
    <div className="relative mx-auto overflow-hidden" style={PALCO}>
        <FundoDaHistoria fundo={local.fundo} />
        {local.pontos.map((p) => {
          const brilha = !!p.cena;
          return (
            <button key={p.id} type="button" disabled={carregando} aria-label={p.cena ? `${p.rotulo}: ${p.cena.titulo}` : p.rotulo}
              onClick={() => (p.cena ? onCena(p.cena.id) : setObservacao(p))}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-0.5"
              style={noPalco(p.x, p.y, 12, 74)}>
              <span className={`relative block w-11 h-11 ${brilha ? 'animate-pulse' : 'opacity-75'}`}
                style={brilha ? { filter: `drop-shadow(0 0 6px ${p.cena!.principal ? '#ED8A0C' : '#E2D6B6'})` } : undefined}>
                <IconeDePapel nome={ICONE_DO_PONTO[p.tipo]} />
                {p.cena?.principal && <span className="absolute -top-2 -right-2 w-6 h-6"><IconeDePapel nome="principal" /></span>}
                {p.cena?.missao && <span className="absolute -top-2 -right-2 w-6 h-6"><IconeDePapel nome="missao" /></span>}
              </span>
              <span className="papel-rotulo px-1.5 text-[9px] sm:text-[11px]">{p.rotulo}</span>
            </button>
          );
        })}
      <div className="absolute left-3 right-3 bottom-3 isolate">
        <div className="papel px-4 py-3 font-serif text-[15px] leading-relaxed">
          {observacao ? (
            <button type="button" className="block w-full text-left" onClick={() => setObservacao(null)}>
              <span className="font-cinzel font-bold">{observacao.rotulo}. </span>
              {observacao.observacao}
            </button>
          ) : (
            <span>{local.descricao}</span>
          )}
        </div>
      </div>
    </div>
  );
}

/** Texto que aparece letra a letra; um toque completa, o seguinte avança. */
function useDatilografia(texto: string, ativo: boolean): [string, boolean, () => void] {
  const [n, setN] = useState(ativo ? 0 : texto.length);
  useEffect(() => {
    setN(ativo ? 0 : texto.length);
  }, [texto, ativo]);
  useEffect(() => {
    if (n >= texto.length) return;
    const t = setTimeout(() => setN((x) => Math.min(texto.length, x + 2)), 18);
    return () => clearTimeout(t);
  }, [n, texto]);
  return [texto.slice(0, n), n >= texto.length, () => setN(texto.length)];
}

export interface CenaVisualProps {
  /** O id do avatar do jogador: escolhe o retrato de papel do guardião. */
  avatar?: string;
  titulo: string;
  capitulo: string;
  fundo: string;
  passos: PassoDaCena[];
  pendente: boolean;
  fim: boolean;
  ocupado?: boolean;
  erro?: string | null;
  /** Passo em que a tela começa (a prévia usa para mostrar o meio da cena). */
  inicio?: number;
  /** Sem animação de texto (prints e quem prefere). */
  semAnimacao?: boolean;
  /** Só para a prévia: começa já dentro da arena da luta pendente. */
  arenaInicial?: boolean;
  onResponder: (resposta: RespostaDaCena) => void;
  onConcluir: () => void;
  onSair: () => void;
}

/** A cena em estilo visual novel: fundo, retrato de quem fala, caixa de texto, escolhas e investigação por toque. */
export function CenaVisual({ titulo, capitulo, fundo, passos, pendente, fim, ocupado, erro, inicio = 0, semAnimacao, arenaInicial, avatar, onResponder, onConcluir, onSair }: CenaVisualProps) {
  const [atual, setAtual] = useState(Math.min(inicio, Math.max(0, passos.length - 1)));
  const [historico, setHistorico] = useState(false);
  const [examinados, setExaminados] = useState<string[]>([]);
  const [aberto, setAberto] = useState<string | null>(null);
  const [naArena, setNaArena] = useState(!!arenaInicial);
  const passo = passos[atual];
  const ultimo = atual === passos.length - 1;

  // quando chega a resposta do servidor (novos passos), segue para o passo seguinte ao respondido
  useEffect(() => {
    setAtual((a) => {
      const p = passos[a];
      const respondido = !!p && ((p.tipo === 'escolha' && !!p.escolhida) || (p.tipo === 'investigar' && !!p.examinados) || (p.tipo === 'luta' && !!p.lutou));
      return respondido && a < passos.length - 1 ? a + 1 : a;
    });
  }, [passos]);

  useEffect(() => {
    setExaminados([]);
    setAberto(null);
  }, [atual]);

  const textoDoPasso = passo && (passo.tipo === 'narracao' || passo.tipo === 'fala' || passo.tipo === 'luta') ? passo.texto : passo?.tipo === 'investigar' ? passo.texto : passo?.tipo === 'escolha' ? passo.pergunta ?? '' : '';
  const [visivel, completo, completar] = useDatilografia(textoDoPasso, !semAnimacao);

  const lembrancas = useMemo(() => {
    const anterior = passos[atual - 1];
    return anterior?.tipo === 'escolha' && anterior.lembram ? anterior.lembram : [];
  }, [passos, atual]);

  const aguardandoResposta = ultimo && pendente && (passo?.tipo === 'escolha' || passo?.tipo === 'investigar' || passo?.tipo === 'luta');

  const avancar = () => {
    if (!completo) return completar();
    if (!passo || passo.tipo === 'escolha' || passo.tipo === 'investigar') return;
    if (passo.tipo === 'luta' && !passo.lutou) return;
    if (!ultimo) setAtual(atual + 1);
  };

  if (!passo) return null;

  // a luta da história acontece na arena, com o replay da Caçada (nunca só em texto)
  if (naArena && passo.tipo === 'luta' && passo.combate) {
    const { combate } = passo;
    return (
      <div className="fixed inset-0 z-50" style={{ background: '#07050b' }}>
        <CombateCacada
          resultado={combate.resultado}
          personagem={combate.personagem}
          monstro={combate.monstro}
          hpInicialJogador={combate.hpInicial}
          titulo={`${capitulo} · ${passo.nome}`}
          estrela={9}
          onFim={() => undefined}
          // luta da história: sem XP, ouro nem espólios; o botão volta para a cena (na prévia, a tela fica para o print)
          telaDeFim={{
            retrato: resolveAvatarSrc(combate.personagem?.avatarId, combate.personagem?.classeId),
            semRecompensa: 'A luta da história não dá XP, ouro nem espólios.',
            voltar: {
              rotulo: 'Continuar a história',
              acao: () => {
                if (arenaInicial) return;
                setNaArena(false);
                onResponder(RESPOSTA_DA_LUTA);
              },
            },
          }}
        />
      </div>
    );
  }
  const falante = passo.tipo === 'fala' ? passo : null;

  const ladoDoFalante = falante?.quem === 'guardiao' ? 'direita' : 'esquerda';

  return (
    <div className="relative mx-auto overflow-hidden select-none" style={PALCO}>
      <div className="absolute inset-0" onClick={passo.tipo === 'investigar' || passo.tipo === 'escolha' ? undefined : avancar} role="presentation">
        <FundoDaHistoria fundo={fundo} escuro={passo.tipo === 'narracao' ? 0.05 : 0.15} />
      </div>

      {/* o topo: só o diário da cena e sair, dois discos de papel (pedido do Yuri em 14/12/2026) */}
      <div className="absolute top-3 right-3 flex gap-2">
        <button type="button" onClick={() => setHistorico(true)} aria-label="Diário da cena" className="papel-disco w-10 h-10">
          <ScrollText size={18} />
        </button>
        <button type="button" onClick={onSair} aria-label="Sair da cena" className="papel-disco w-10 h-10">
          <X size={18} />
        </button>
      </div>

      {lembrancas.length > 0 && (passo.tipo === 'narracao' || passo.tipo === 'fala') && (
        <div className="papel-rotulo absolute top-16 left-1/2 -translate-x-1/2 px-3 py-1 text-[11px] italic text-center max-w-[90%] whitespace-normal">
          {lembrancas.join(' e ')} vai se lembrar disso.
        </div>
      )}

      {passo.tipo === 'investigar' &&
        passo.pontos.map((p) => {
          const visto = examinados.includes(p.id) || passo.examinados?.includes(p.id);
          return (
            <button key={p.id} type="button" disabled={!aguardandoResposta}
              onClick={(e) => {
                e.stopPropagation();
                setAberto(p.id);
                if (!examinados.includes(p.id)) setExaminados([...examinados, p.id]);
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-0.5 ${visto ? '' : 'animate-pulse'}`}
              style={noPalco(p.x, p.y, 14, 68)} aria-label={p.rotulo}>
              <span className="block w-10 h-10" style={visto ? { opacity: 0.8 } : { filter: 'drop-shadow(0 0 6px #ED8A0C)' }}>
                <IconeDePapel nome={visto ? 'visto' : 'examinar'} />
              </span>
              <span className="papel-rotulo px-1.5 text-[10px] sm:text-[11px]">{p.rotulo}</span>
            </button>
          );
        })}

      {/* a parte de baixo: o retrato em pé sobre a caixa de texto, as escolhas e os botões */}
      <div className="absolute left-0 right-0 bottom-0 isolate flex flex-col gap-2.5 p-3 max-h-full overflow-y-auto">
        {falante && (
          <div className={`flex ${ladoDoFalante === 'direita' ? 'justify-end' : 'justify-start'} -mb-3 pointer-events-none`}>
            <div className="w-[52%] max-w-[260px] aspect-square">
              <RetratoDaHistoria quem={falante.quem} nome={falante.nome} lado={ladoDoFalante} expressao={falante.expressao} avatar={avatar} />
            </div>
          </div>
        )}

        {completo && passo.tipo === 'escolha' && (
          <div className="flex flex-col gap-2">
            {passo.opcoes.map((o) => {
              const escolhida = passo.escolhida === o.id;
              if (o.trancada) {
                // um final trancado: acinzentado, com a razão (SISTEMAS.md 4.1)
                return (
                  <div key={o.id} aria-disabled="true" className="papel-escolha trancada px-4 py-3 text-sm leading-snug">
                    <span className="flex items-center gap-2"><Lock size={14} aria-hidden="true" />{o.texto}</span>
                    <span className="block mt-1 text-xs italic opacity-80">{o.trancada}</span>
                  </div>
                );
              }
              return (
                <button key={o.id} type="button" disabled={!aguardandoResposta || ocupado} onClick={() => onResponder(o.id)}
                  className={`papel-escolha ${escolhida ? 'escolhida' : ''} px-4 py-3 text-[15px] leading-snug font-serif disabled:cursor-default`}
                  style={o.destaque ? { outline: '2px dashed #8b2a1f', outlineOffset: '-5px' } : undefined}>
                  {o.destaque && <span className="block text-[10px] font-cinzel font-bold tracking-widest uppercase mb-1" style={{ color: '#8b2a1f' }}>O seu caminho</span>}
                  {o.texto}
                </button>
              );
            })}
          </div>
        )}

        <div className={`papel px-4 pb-3 min-h-[104px] ${falante || (passo.tipo === 'escolha' && passo.importante) ? 'pt-5 mt-3' : 'pt-3'}`}
          onClick={passo.tipo === 'investigar' || passo.tipo === 'escolha' ? undefined : avancar} role="presentation">
          {falante && (
            <span className="papel-etiqueta absolute -top-3 left-3 px-2.5 py-0.5 text-sm"
              style={{ '--cor-etiqueta': falante.quem === 'guardiao' ? '#3f4a5c' : '#8b2a1f' } as React.CSSProperties}>{falante.nome}</span>
          )}
          {passo.tipo === 'escolha' && passo.importante && (
            <span className="papel-etiqueta absolute -top-3 left-3 px-2.5 py-0.5 text-[10px] uppercase tracking-widest">Escolha importante</span>
          )}
          <p className={`font-serif text-[15px] sm:text-base leading-relaxed ${passo.tipo === 'narracao' ? 'italic opacity-90' : ''}`}>
            {passo.tipo === 'investigar' && aberto ? passo.pontos.find((p) => p.id === aberto)?.texto : visivel}
          </p>
          {passo.tipo === 'investigar' && aberto && (
            <p className="mt-1 text-[11px] font-cinzel font-bold opacity-75">{passo.pontos.find((p) => p.id === aberto)?.rotulo}</p>
          )}
          {completo && (passo.tipo === 'narracao' || passo.tipo === 'fala') && !ultimo && (
            <ChevronRight size={18} className="absolute bottom-2 right-3 animate-pulse" style={{ color: '#8b2a1f' }} />
          )}
        </div>

        {completo && passo.tipo === 'luta' && aguardandoResposta && (
          <button type="button" disabled={!passo.combate || ocupado} onClick={() => setNaArena(true)}
            className="papel-botao self-end px-5 py-2 text-sm">
            {passo.combate ? 'Lutar na arena' : 'Preparando a arena...'}
          </button>
        )}

        {passo.tipo === 'investigar' && aguardandoResposta && (
          <button type="button" disabled={examinados.length < passo.minimo || ocupado} onClick={() => onResponder(examinados)}
            className="papel-botao self-end px-5 py-2 text-sm">
            {examinados.length < passo.minimo ? `Examine ${passo.minimo - examinados.length} ${passo.minimo - examinados.length === 1 ? 'coisa' : 'coisas'}` : 'Continuar'}
          </button>
        )}

        {ultimo && fim && completo && (
          <button type="button" disabled={ocupado} onClick={onConcluir} className="papel-botao self-end px-5 py-2 text-sm">
            {ocupado ? 'Guardando...' : 'Concluir cena'}
          </button>
        )}

        {erro && <p className="papel-rotulo px-2 py-1 text-sm whitespace-normal" style={{ color: '#8b2a1f' }}>{erro}</p>}
      </div>

      {historico && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.75)' }} onClick={() => setHistorico(false)}>
          <div className="papel w-full max-w-2xl max-h-[80vh] overflow-y-auto px-5 py-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-[10px] uppercase tracking-widest font-cinzel opacity-70">{capitulo}</p>
                <h3 className="font-cinzel font-bold">{titulo}</h3>
              </div>
              <button type="button" onClick={() => setHistorico(false)} aria-label="Fechar" className="papel-disco w-8 h-8"><X size={15} /></button>
            </div>
            {passos.slice(0, atual + 1).map((p, i) => (
              <p key={i} className={`font-serif text-sm mb-2 leading-relaxed ${p.tipo === 'narracao' ? 'italic opacity-85' : ''}`}>
                {p.tipo === 'fala' && <span className="font-cinzel font-bold" style={{ color: '#8b2a1f' }}>{p.nome}: </span>}
                {p.tipo === 'narracao' || p.tipo === 'fala' ? p.texto : p.tipo === 'luta' ? `› ${p.texto} (luta contra ${p.nome})` : p.tipo === 'escolha' ? `› ${p.opcoes.find((o) => o.id === p.escolhida)?.texto ?? p.pergunta ?? ''}` : `› Você examinou: ${p.pontos.filter((x) => p.examinados?.includes(x.id)).map((x) => x.rotulo).join(', ') || '...'}`}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
