'use client';

import { traduzir } from '@/idiomas/traduzir';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollText, ChevronRight, X, Lock, Play, Pause, FastForward, Undo2, Gauge } from 'lucide-react';
import type { LocalidadeNaTela, PontoNaTela } from '@/game/historia/visao';
import { RESPOSTA_DA_LUTA, type PassoDaCena, type RespostaDaCena } from '@/game/historia/cena';
import { FundoDaHistoria, IconeDePapel, RetratoDaHistoria, type NomeDoIcone } from './ArteDaHistoria';
import { CombateCacada } from '@/components/cacada/CombateCacada';
import { resolveAvatarSrc } from '@/assets/avatars';
import { quemVaiLembrar } from './textosDaHistoria';

const MOLDURA = { boxShadow: '0 0 0 2px #1A120B, inset 0 0 0 2px #B2A66C' } as const;

/**
 * O palco da História é vertical (9:16), pensado primeiro para o celular em pé (pedido do Yuri em 14/12/2026):
 * ocupa a largura da tela, sem passar da altura dela; no computador vira uma coluna no centro.
 * A localidade desconta o topo (título e objetivo); a cena não tem topo e usa a altura toda (T2).
 */
const PALCO_DA_LOCALIDADE: React.CSSProperties = { aspectRatio: '9 / 16', width: 'min(100%, calc((100svh - 150px) * 9 / 16))', ...MOLDURA };
const PALCO_DA_CENA: React.CSSProperties = { aspectRatio: '9 / 16', width: 'min(100%, calc((100svh - 32px) * 9 / 16))', ...MOLDURA };

/**
 * Os pontos guardam x e y em % da ilustração inteira; no palco vertical, a faixa de cima (título) e a de baixo
 * (caixa de texto) ficam cobertas, então o y é comprimido para a área livre e o x afastado das bordas.
 */
function noPalco(x: number, y: number, de: number, ate: number): React.CSSProperties {
  return { left: `${6 + x * 0.88}%`, top: `${de + (y * (ate - de)) / 100}%` };
}

const ICONE_DO_PONTO: Record<PontoNaTela['tipo'], NomeDoIcone> = { pessoa: 'pessoa', objeto: 'examinar', porta: 'porta', lugar: 'lugar' };

/**
 * A localidade: a ilustração com os pontos de interesse. Ponto com cena brilha; sem cena, mostra uma observação.
 * `foco`: o ponto do objetivo (quando o jogador vem pela tira do objetivo), destacado com um anel.
 */
export function TelaDaLocalidade({ local, onCena, carregando, foco }: { local: LocalidadeNaTela; onCena: (cenaId: string) => void; carregando?: boolean; foco?: string }) {
  const [observacao, setObservacao] = useState<PontoNaTela | null>(null);
  const semNada = !local.pontos.some((p) => p.cena);
  return (
    <div className="relative mx-auto overflow-hidden" style={PALCO_DA_LOCALIDADE}>
      <FundoDaHistoria fundo={local.fundo} />
      {local.pontos.map((p) => {
        const brilha = !!p.cena;
        const focado = foco === p.id && brilha;
        return (
          <button key={p.id} type="button" disabled={carregando} aria-label={p.cena ? `${p.rotulo}: ${p.cena.titulo}` : p.rotulo}
            onClick={() => (p.cena ? onCena(p.cena.id) : setObservacao(p))}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-0.5"
            style={{ ...noPalco(p.x, p.y, 12, 74), zIndex: focado ? 2 : 1 }}>
            <span className={`relative block w-11 h-11 ${brilha ? 'animate-pulse' : 'opacity-75'}`}
              style={brilha ? { filter: `drop-shadow(0 0 ${focado ? 12 : 6}px ${p.cena!.principal ? '#ED8A0C' : '#E2D6B6'})` } : undefined}>
              {focado && <span className="absolute -inset-2 rounded-full" style={{ boxShadow: '0 0 0 3px #ED8A0C' }} aria-hidden />}
              <IconeDePapel nome={ICONE_DO_PONTO[p.tipo]} />
              {p.cena?.principal && <span className="absolute -top-2 -right-2 w-6 h-6"><IconeDePapel nome="principal" /></span>}
              {p.cena?.missao && <span className="absolute -top-2 -right-2 w-6 h-6"><IconeDePapel nome="missao" /></span>}
            </span>
            <span className="papel-rotulo px-1.5 text-[9px] sm:text-[11px]">{p.rotulo}</span>
          </button>
        );
      })}
      <div className="absolute left-3 right-3 bottom-3 isolate">
        <div className="papel px-4 py-3 font-serif text-[15px] leading-relaxed" aria-live="polite">
          {observacao ? (
            <button type="button" className="block w-full text-left" onClick={() => setObservacao(null)}>
              <span className="font-cinzel font-bold">{observacao.rotulo}. </span>
              {observacao.observacao}
            </button>
          ) : (
            <span>
              {local.descricao}
              {semNada && <span className="block mt-1 text-xs italic opacity-75">Nada de novo aqui por enquanto.</span>}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Preferências da leitura (só no navegador): a velocidade do texto

const VELOCIDADES = [
  { id: 'lenta', rotulo: 'Texto lento', letras: 1, ms: 28 },
  { id: 'normal', rotulo: 'Texto normal', letras: 2, ms: 18 },
  { id: 'rapida', rotulo: 'Texto rápido', letras: 4, ms: 12 },
  { id: 'instantanea', rotulo: 'Texto instantâneo', letras: 9999, ms: 0 },
] as const;
type IdDaVelocidade = (typeof VELOCIDADES)[number]['id'];
const CHAVE_DA_VELOCIDADE = 'historia:velocidade';

function lerVelocidade(): IdDaVelocidade {
  try {
    const v = localStorage.getItem(CHAVE_DA_VELOCIDADE);
    return VELOCIDADES.some((x) => x.id === v) ? (v as IdDaVelocidade) : 'normal';
  } catch {
    return 'normal';
  }
}

function prefereMenosMovimento(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.documentElement.hasAttribute('data-reduzir-movimento');
}

/** Texto que aparece letra a letra; um toque completa, o seguinte avança. */
function useDatilografia(emPortugues: string, ativo: boolean, letras: number, ms: number): [string, boolean, () => void] {
  // traduz antes de cortar: a tradução automática da tela só conhece a frase inteira
  const texto = traduzir(emPortugues);
  const instantaneo = !ativo || ms === 0;
  const [n, setN] = useState(instantaneo ? texto.length : 0);
  useEffect(() => {
    setN(instantaneo ? texto.length : 0);
  }, [texto, instantaneo]);
  useEffect(() => {
    if (n >= texto.length) return;
    const t = setTimeout(() => setN((x) => Math.min(texto.length, x + letras)), ms);
    return () => clearTimeout(t);
  }, [n, texto, letras, ms]);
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
  /** Um aviso curto (ex.: a cena foi atualizada e recomeçou). */
  aviso?: string | null;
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

const respondido = (p: PassoDaCena | undefined) =>
  !!p && ((p.tipo === 'escolha' && !!p.escolhida) || (p.tipo === 'investigar' && !!p.examinados) || (p.tipo === 'luta' && !!p.lutou));

/** A cena em estilo visual novel: fundo, retrato de quem fala, caixa de texto, escolhas e investigação por toque. */
export function CenaVisual({ titulo, capitulo, fundo, passos, pendente, fim, ocupado, erro, aviso, inicio = 0, semAnimacao, arenaInicial, avatar, onResponder, onConcluir, onSair }: CenaVisualProps) {
  const [atual, setAtual] = useState(Math.min(inicio, Math.max(0, passos.length - 1)));
  const [historico, setHistorico] = useState(false);
  const [examinados, setExaminados] = useState<string[]>([]);
  const [aberto, setAberto] = useState<string | null>(null);
  const [naArena, setNaArena] = useState(!!arenaInicial);
  const [confirmarSaida, setConfirmarSaida] = useState(false);
  const [auto, setAuto] = useState(false);
  const [pular, setPular] = useState(false);
  const [velocidade, setVelocidade] = useState<IdDaVelocidade>('normal');
  const [menosMovimento, setMenosMovimento] = useState(false);
  const caixaRef = useRef<HTMLDivElement>(null);
  const passo = passos[atual];
  const ultimo = atual === passos.length - 1;

  useEffect(() => {
    setVelocidade(lerVelocidade());
    setMenosMovimento(prefereMenosMovimento());
  }, []);

  // quando chega a resposta do servidor (novos passos), segue para o passo seguinte ao respondido
  useEffect(() => {
    setAtual((a) => (respondido(passos[a]) && a < passos.length - 1 ? a + 1 : Math.min(a, passos.length - 1)));
  }, [passos]);

  useEffect(() => {
    setExaminados([]);
    setAberto(null);
  }, [atual]);

  const vel = VELOCIDADES.find((v) => v.id === velocidade) ?? VELOCIDADES[1];
  const textoDoPasso = passo && (passo.tipo === 'narracao' || passo.tipo === 'fala' || passo.tipo === 'luta') ? passo.texto : passo?.tipo === 'investigar' ? passo.texto : passo?.tipo === 'escolha' ? passo.pergunta ?? '' : '';
  // a digitação letra a letra respeita "reduzir movimento" (T8) e some no modo de avançar rápido
  const [visivel, completo, completar] = useDatilografia(textoDoPasso, !semAnimacao && !menosMovimento && !pular, vel.letras, vel.ms);

  const lembrancas = useMemo(() => {
    const anterior = passos[atual - 1];
    return anterior?.tipo === 'escolha' && anterior.lembram ? anterior.lembram : [];
  }, [passos, atual]);

  const aguardandoResposta = ultimo && pendente && (passo?.tipo === 'escolha' || passo?.tipo === 'investigar' || passo?.tipo === 'luta');
  // passo de leitura: narração, fala ou um passo de decisão já respondido (revendo com "voltar")
  const deLeitura = !!passo && (passo.tipo === 'narracao' || passo.tipo === 'fala' || (respondido(passo) && !ultimo));

  const avancar = useCallback(() => {
    if (!completo) return completar();
    if (!passo || !deLeitura) return;
    if (!ultimo) setAtual((a) => a + 1);
  }, [completo, completar, passo, deLeitura, ultimo]);

  const voltarUmaFala = () => atual > 0 && setAtual(atual - 1);

  // modo automático e avançar rápido: param em qualquer decisão e no fim da cena
  useEffect(() => {
    if ((!auto && !pular) || !deLeitura || ultimo || naArena || historico) {
      if (pular && (!deLeitura || ultimo)) setPular(false);
      return;
    }
    if (!completo) return;
    const espera = pular ? 90 : 1400 + textoDoPasso.length * 25;
    const t = setTimeout(() => setAtual((a) => Math.min(a + 1, passos.length - 1)), espera);
    return () => clearTimeout(t);
  }, [auto, pular, deLeitura, ultimo, completo, textoDoPasso, naArena, historico, passos.length]);

  const sair = () => {
    // o meio da cena fica guardado no navegador; ainda assim, confirma antes de sair (T7)
    if (!fim && passos.length > 1) setConfirmarSaida(true);
    else onSair();
  };

  // teclado (T6): Espaço/Enter/→ avançam, ← volta uma fala, Esc sai (ou fecha o diário da cena)
  useEffect(() => {
    if (naArena) return;
    const tecla = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement | null;
      if (alvo && (alvo.tagName === 'BUTTON' || alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA') && (e.key === ' ' || e.key === 'Enter')) return;
      if (e.key === 'Escape') {
        if (historico) setHistorico(false);
        else if (confirmarSaida) setConfirmarSaida(false);
        else sair();
        return;
      }
      if (historico || confirmarSaida) return;
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
        e.preventDefault();
        avancar();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        voltarUmaFala();
      }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  });

  const trocarVelocidade = () => {
    const i = VELOCIDADES.findIndex((v) => v.id === velocidade);
    const nova = VELOCIDADES[(i + 1) % VELOCIDADES.length].id;
    setVelocidade(nova);
    try {
      localStorage.setItem(CHAVE_DA_VELOCIDADE, nova);
    } catch {
      /* sem armazenamento */
    }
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
  const escolha = passo.tipo === 'escolha' ? passo : null;

  const caixaDeTexto = (
    <div ref={caixaRef} tabIndex={deLeitura ? 0 : -1}
      className={`papel px-4 pb-3 ${escolha && !escolha.pergunta ? 'min-h-0' : 'min-h-[88px]'} ${falante || escolha?.importante ? 'pt-5 mt-3' : 'pt-3'} outline-none focus-visible:ring-2 focus-visible:ring-[#f6ecd6]`}
      onClick={deLeitura ? avancar : undefined} role={deLeitura ? 'button' : undefined}
      aria-label={deLeitura ? 'Avançar o texto' : undefined}>
      {falante && (
        <span className="papel-etiqueta absolute -top-3 left-3 px-2.5 py-0.5 text-sm"
          style={{ '--cor-etiqueta': falante.quem === 'guardiao' ? '#3f4a5c' : '#8b2a1f' } as React.CSSProperties}>{falante.nome}</span>
      )}
      {escolha?.importante && (
        <span className="papel-etiqueta absolute -top-3 left-3 px-2.5 py-0.5 text-[10px] uppercase tracking-widest">Escolha importante</span>
      )}
      {/* o texto novo é anunciado ao leitor de tela (T8); a versão completa vai para ele, não a digitação */}
      <p className="sr-only" aria-live="polite">{falante ? `${falante.nome}: ` : ''}{passo.tipo === 'investigar' && aberto ? passo.pontos.find((p) => p.id === aberto)?.texto : textoDoPasso}</p>
      <p aria-hidden="true" className={`font-serif text-[15px] sm:text-base leading-relaxed ${passo.tipo === 'narracao' ? 'italic opacity-90' : ''}`}>
        {passo.tipo === 'investigar' && aberto ? passo.pontos.find((p) => p.id === aberto)?.texto : visivel}
      </p>
      {passo.tipo === 'investigar' && aberto && (
        <p className="mt-1 text-[11px] font-cinzel font-bold opacity-75">{passo.pontos.find((p) => p.id === aberto)?.rotulo}</p>
      )}
      {completo && deLeitura && !ultimo && (
        <ChevronRight size={18} className="absolute bottom-2 right-3 animate-pulse" style={{ color: '#8b2a1f' }} aria-hidden />
      )}
    </div>
  );

  return (
    <div className="relative mx-auto overflow-hidden select-none" style={PALCO_DA_CENA}>
      <div className="absolute inset-0" onClick={deLeitura ? avancar : undefined} role="presentation">
        <FundoDaHistoria fundo={fundo} escuro={passo.tipo === 'narracao' ? 0.05 : 0.15} />
      </div>

      {/* o topo: voltar uma fala, automático, avançar rápido, velocidade, o diário da cena e sair (discos de papel) */}
      <div className="absolute top-3 left-3 right-3 flex justify-between gap-2">
        <div className="flex gap-1.5">
          <button type="button" onClick={voltarUmaFala} disabled={atual === 0} aria-label="Voltar uma fala" title="Voltar uma fala (←)" className="papel-disco w-9 h-9 disabled:opacity-50">
            <Undo2 size={16} />
          </button>
          <button type="button" onClick={() => { setAuto(!auto); setPular(false); }} aria-pressed={auto} aria-label={auto ? 'Parar o modo automático' : 'Modo automático'} title="Modo automático" className="papel-disco w-9 h-9"
            style={auto ? { boxShadow: '0 0 0 2px #ED8A0C' } : undefined}>
            {auto ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button type="button" onClick={() => { setPular(!pular); setAuto(false); completar(); }} aria-pressed={pular} aria-label="Avançar até a próxima decisão" title="Avançar até a próxima decisão" className="papel-disco w-9 h-9"
            style={pular ? { boxShadow: '0 0 0 2px #ED8A0C' } : undefined}>
            <FastForward size={16} />
          </button>
          <button type="button" onClick={trocarVelocidade} aria-label={`${vel.rotulo}: tocar para trocar`} title={vel.rotulo} className="papel-disco w-9 h-9 relative">
            <Gauge size={16} />
            <span className="absolute -bottom-1 -right-1 text-[8px] font-bold font-cinzel px-0.5" style={{ background: '#f6ecd6', borderRadius: 3 }}>{VELOCIDADES.findIndex((v) => v.id === velocidade) + 1}</span>
          </button>
        </div>
        <div className="flex gap-1.5">
          <button type="button" onClick={() => setHistorico(true)} aria-label="Diário da cena" title="Diário da cena" className="papel-disco w-9 h-9">
            <ScrollText size={16} />
          </button>
          <button type="button" onClick={sair} aria-label="Sair da cena" title="Sair da cena" className="papel-disco w-9 h-9">
            <X size={16} />
          </button>
        </div>
      </div>

      {(lembrancas.length > 0 && (passo.tipo === 'narracao' || passo.tipo === 'fala')) || aviso ? (
        <div className="papel-rotulo absolute top-16 left-1/2 -translate-x-1/2 px-3 py-1 text-[11px] italic text-center max-w-[90%] whitespace-normal" role="status">
          {aviso ?? quemVaiLembrar(lembrancas)}
        </div>
      ) : null}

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

      {/* a parte de baixo: o retrato em pé, a caixa de texto (na escolha, a pergunta vem antes das opções, T1) e os botões */}
      <div className="absolute left-0 right-0 bottom-0 isolate flex flex-col gap-2.5 p-3 max-h-[calc(100%-56px)] overflow-y-auto">
        {falante && (
          <div className={`flex ${ladoDoFalante === 'direita' ? 'justify-end' : 'justify-start'} -mb-3 pointer-events-none`}>
            <div className="w-[52%] max-w-[260px] aspect-square">
              <RetratoDaHistoria quem={falante.quem} nome={falante.nome} lado={ladoDoFalante} expressao={falante.expressao} avatar={avatar} />
            </div>
          </div>
        )}

        {(!escolha || escolha.pergunta || escolha.importante) && caixaDeTexto}

        {completo && escolha && (
          <div className="flex flex-col gap-2">
            {escolha.opcoes.map((o) => {
              const escolhida = escolha.escolhida === o.id;
              if (o.trancada) {
                // um final trancado: papel cinzento e opaco, com a razão (SISTEMAS.md 4.1; E7: legível e com a fonte da cena)
                return (
                  <div key={o.id} aria-disabled="true" className="papel-escolha trancada px-4 py-3 text-[15px] leading-snug font-serif">
                    <span className="flex items-center gap-2"><Lock size={14} aria-hidden="true" /><span>{o.texto}</span></span>
                    <span className="block mt-1 text-xs italic">{o.trancada}</span>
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

        {completo && passo.tipo === 'luta' && aguardandoResposta && passo.dificil && (
          <p role="note" className="papel self-stretch px-3 py-2 text-xs font-semibold" style={{ color: '#8b2a1f' }}>
            Luta difícil: este inimigo é bem mais forte que os da Caçada do seu nível. Prepare o equipamento antes.
          </p>
        )}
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
          <button type="button" disabled={ocupado} onClick={onConcluir} className="papel-botao self-end px-5 py-2 text-sm" autoFocus>
            {ocupado ? 'Guardando...' : 'Concluir cena'}
          </button>
        )}

        {erro && (
          <div className="papel-rotulo px-2 py-1 text-sm whitespace-normal flex items-center gap-2" role="alert" style={{ color: '#8b2a1f' }}>
            <span className="flex-1">{erro}</span>
            {ultimo && fim && <button type="button" onClick={onConcluir} disabled={ocupado} className="underline font-cinzel text-xs">Tentar de novo</button>}
          </div>
        )}
      </div>

      {confirmarSaida && (
        <div className="absolute inset-0 z-40 flex items-center justify-center p-6" style={{ background: 'rgba(0,0,0,0.6)' }} onClick={() => setConfirmarSaida(false)}>
          <div className="isolate w-full" onClick={(e) => e.stopPropagation()}>
            <div className="papel px-5 py-4 text-center" role="dialog" aria-modal="true" aria-labelledby="titulo-da-saida">
              <h3 id="titulo-da-saida" className="font-cinzel font-bold mb-1">Sair da cena?</h3>
              <p className="font-serif text-sm mb-3">O que você já escolheu fica guardado neste aparelho. Ao voltar ao mesmo ponto, a cena continua de onde parou.</p>
              <div className="flex justify-center gap-2">
                <button type="button" onClick={() => setConfirmarSaida(false)} className="papel-escolha px-4 py-2 text-sm font-cinzel" style={{ width: 'auto' }} autoFocus>Ficar</button>
                <button type="button" onClick={onSair} className="papel-botao px-5 py-2 text-sm">Sair</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {historico && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.75)' }} onClick={() => setHistorico(false)}>
          <div className="papel w-full max-w-2xl max-h-[80vh] overflow-y-auto px-5 py-4" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Diário da cena">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-[10px] uppercase tracking-widest font-cinzel opacity-70">{capitulo}</p>
                <h3 className="font-cinzel font-bold">{titulo}</h3>
              </div>
              <button type="button" onClick={() => setHistorico(false)} aria-label="Fechar" className="papel-disco w-8 h-8" autoFocus><X size={15} /></button>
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
