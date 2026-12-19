'use client';

import React, { useMemo, useState } from 'react';
import { Feather, MapPin, Hourglass, Check, BookMarked, Clock, ChevronDown, Skull } from 'lucide-react';
import type { VisaoDaHistoria } from '@/game/historia/visao';
import type { CategoriaDeMissao } from '@/rules/historia/tipos';
import type { EntradaDoDiario, SituacaoDaMissao } from '@/game/historia/missoes';
import { imagemDoRetrato } from './ArteDaHistoria';

const CATEGORIA: Record<CategoriaDeMissao, string> = {
  personagem: 'Personagem',
  contrato: 'Contrato de caça',
  investigacao: 'Investigação',
  exploracao: 'Exploração',
  narrativa: 'História',
};

type Grupo = SituacaoDaMissao | 'espera';
const GRUPO: Record<Grupo, string> = {
  andamento: 'Em andamento',
  disponivel: 'Disponíveis',
  espera: 'Ainda não',
  perdida: 'Que ficaram para trás',
  concluida: 'Concluídas',
};
const ORDEM: Grupo[] = ['andamento', 'disponivel', 'espera', 'perdida', 'concluida'];

/** Quantas missões disponíveis o Diário mostra antes do "mostrar mais" (melhoria 24, proposta a confirmar). */
export const MISSOES_VISIVEIS = 8;

const grupoDe = (e: EntradaDoDiario): Grupo => (e.espera && (e.situacao === 'disponivel' || e.situacao === 'andamento') ? 'espera' : e.situacao);

/** Quantas missões dá para jogar agora (o número do botão do Diário): as abertas que não estão em "ainda não". */
export function missoesParaJogar(visao: VisaoDaHistoria): number {
  return visao.diario.filter((e) => (e.situacao === 'disponivel' || e.situacao === 'andamento') && !e.espera).length;
}

type Aba = 'missoes' | 'personagens' | 'caminho' | 'verbetes';

/**
 * O Diário do modo História, em papel (T5 da revisão de 19/12/2026): as missões (com filtro por lugar e por urgência,
 * e "ainda não" com o motivo), os personagens que o jogador conhece, o caminho até aqui e os verbetes. Só mostra o que
 * o servidor manda (sem condições nem números); a missão perdida aparece com "a situação mudou".
 */
export function DiarioDaHistoria({ visao, onIr, avatar }: { visao: VisaoDaHistoria; onIr?: (localidade: string) => void; avatar?: string }) {
  const [aba, setAba] = useState<Aba>('missoes');
  const [verbete, setVerbete] = useState<string | null>(visao.verbetes[0]?.id ?? null);
  const [lugar, setLugar] = useState<string>('');
  const [urgentes, setUrgentes] = useState(false);
  const [todas, setTodas] = useState(false);
  // as perdidas e as concluídas ficam recolhidas (o que importa é o que dá para jogar)
  const [abertos, setAbertos] = useState<Grupo[]>([]);
  const aberto = visao.verbetes.find((v) => v.id === verbete);

  const lugares = useMemo(() => [...new Set(visao.diario.flatMap((e) => (e.onde && (e.situacao === 'disponivel' || e.situacao === 'andamento') ? [e.onde] : [])))].sort(), [visao.diario]);
  const filtradas = visao.diario.filter((e) => (!lugar || e.onde === lugar) && (!urgentes || (e.urgencia ?? 0) > 0));
  const abas: [Aba, string][] = [
    ['missoes', `Missões (${missoesParaJogar(visao)})`],
    ['personagens', `Personagens (${visao.personagens.length})`],
    ['caminho', 'O caminho'],
    ['verbetes', `Verbetes (${visao.verbetes.length})`],
  ];

  return (
    <div className="isolate flex flex-col gap-3 mx-auto w-full max-w-2xl">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Seções do Diário">
        {abas.map(([id, rotulo]) => (
          <button key={id} type="button" role="tab" aria-selected={aba === id} onClick={() => setAba(id)}
            className={aba === id ? 'papel-etiqueta px-3 py-1.5 text-xs' : 'papel-rotulo px-3 py-1.5 text-xs'} style={aba === id ? { transform: 'rotate(-1deg)' } : undefined}>
            {rotulo}
          </button>
        ))}
      </div>

      {aba === 'missoes' && (
        visao.diario.length === 0 ? (
          <p className="papel px-4 py-3 text-sm font-serif">Nenhuma missão ainda. Pelo caminho, há quem precise de ajuda: os pontos com uma pena no mapa são missões.</p>
        ) : (
          <>
            {/* filtros: por lugar e só as urgentes (melhoria 25) */}
            <div className="flex flex-wrap items-center gap-2">
              <label className="papel-rotulo flex items-center gap-1.5 px-2 py-1 text-xs">
                <MapPin size={12} aria-hidden />
                <span className="sr-only">Filtrar por lugar</span>
                <select value={lugar} onChange={(e) => setLugar(e.target.value)} className="bg-transparent font-serif text-xs outline-none" style={{ color: '#3d2617' }}>
                  <option value="">Todos os lugares</option>
                  {lugares.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </label>
              <button type="button" aria-pressed={urgentes} onClick={() => setUrgentes((u) => !u)}
                className={urgentes ? 'papel-etiqueta flex items-center gap-1 px-2 py-1 text-xs' : 'papel-rotulo flex items-center gap-1 px-2 py-1 text-xs'}>
                <Hourglass size={12} aria-hidden /> Só as urgentes
              </button>
            </div>
            {filtradas.length === 0 && <p className="papel px-4 py-3 text-sm font-serif italic">Nenhuma missão com esse filtro.</p>}
            {ORDEM.filter((g) => filtradas.some((e) => grupoDe(e) === g)).map((g) => {
              const doGrupo = filtradas.filter((e) => grupoDe(e) === g);
              // muitas missões abertas: as mais urgentes primeiro, o resto atrás do "mostrar mais" (melhoria 24)
              const recolhido = (g === 'perdida' || g === 'concluida') && !abertos.includes(g);
              const limite = recolhido ? 0 : g === 'disponivel' && !todas && !lugar && !urgentes ? MISSOES_VISIVEIS : Infinity;
              return (
                <section key={g} className="flex flex-col gap-2.5" aria-label={GRUPO[g]}>
                  <h2 className="text-[11px] uppercase tracking-widest font-cinzel font-bold" style={{ color: '#e6d3ad' }}>{GRUPO[g]} ({doGrupo.length})</h2>
                  {doGrupo.slice(0, limite).map((e) => <CartaoDaMissao key={e.id} e={e} grupo={g} onIr={onIr} />)}
                  {doGrupo.length > limite && (
                    <button type="button" onClick={() => (recolhido ? setAbertos((a) => [...a, g]) : setTodas(true))} className="papel-rotulo self-start flex items-center gap-1 px-3 py-1.5 text-xs">
                      <ChevronDown size={12} aria-hidden /> {recolhido ? `Mostrar ${doGrupo.length}` : `Mostrar mais ${doGrupo.length - limite}`}
                    </button>
                  )}
                </section>
              );
            })}
          </>
        )
      )}

      {aba === 'personagens' && (
        visao.personagens.length === 0 ? (
          <p className="papel px-4 py-3 text-sm font-serif">Ninguém ainda. Quem cruzar o seu caminho fica anotado aqui.</p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {visao.personagens.map((p) => {
              const retrato = imagemDoRetrato(p.id, 'neutro', avatar);
              return (
                <li key={p.id} className="papel flex items-center gap-3 px-3 py-2.5" style={{ opacity: p.vivo ? 1 : 0.75 }}>
                  <span className="papel-disco w-12 h-12 shrink-0 overflow-hidden" aria-hidden>
                    {retrato ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={retrato} alt="" className="w-full h-full object-cover" style={{ filter: p.vivo ? undefined : 'grayscale(1)' }} />
                    ) : (
                      <span className="font-cinzel font-bold">{p.nome[0]}</span>
                    )}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-cinzel font-bold text-sm truncate flex items-center gap-1">
                      {p.nome}
                      {!p.vivo && <Skull size={12} aria-label="morto" />}
                    </h3>
                    <p className="text-xs font-serif" style={{ color: '#6b4a2e' }}>
                      {p.vivo ? <>Te chama de <i>“{p.comoTeChama}”</i></> : 'Não está mais entre os vivos.'}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )
      )}

      {aba === 'caminho' && (
        visao.historico.length === 0 ? (
          <p className="papel px-4 py-3 text-sm font-serif">A história ainda não começou.</p>
        ) : (
          <ol className="flex flex-col gap-2.5">
            {visao.historico.map((h) => (
              <li key={h.capitulo} className="papel px-4 py-3">
                <h3 className="font-cinzel font-bold text-sm mb-1">{h.titulo}</h3>
                <p className="text-sm font-serif leading-relaxed" style={{ color: '#4a3020' }}>{h.cenas.join(' · ')}</p>
              </li>
            ))}
          </ol>
        )
      )}

      {aba === 'verbetes' && (
        visao.verbetes.length === 0 ? (
          <p className="papel px-4 py-3 text-sm font-serif">Nenhum verbete ainda. O que você descobrir sobre o mundo fica guardado aqui.</p>
        ) : (
          <div className="flex flex-col gap-2.5">
            <div className="flex flex-wrap gap-2">
              {visao.verbetes.map((v) => (
                <button key={v.id} type="button" onClick={() => setVerbete(v.id)} aria-pressed={v.id === verbete}
                  className={v.id === verbete ? 'papel-etiqueta px-3 py-1.5 text-xs flex items-center gap-1' : 'papel-rotulo px-3 py-1.5 text-xs flex items-center gap-1'}>
                  <BookMarked size={12} aria-hidden /> {v.titulo}
                </button>
              ))}
            </div>
            {aberto && (
              <article className="papel px-4 py-3">
                <h3 className="font-cinzel font-bold mb-1">{aberto.titulo}</h3>
                <p className="text-sm font-serif leading-relaxed">{aberto.texto}</p>
              </article>
            )}
          </div>
        )
      )}
    </div>
  );
}

function CartaoDaMissao({ e, grupo, onIr }: { e: EntradaDoDiario; grupo: Grupo; onIr?: (localidade: string) => void }) {
  const apagada = e.situacao === 'perdida' || e.situacao === 'concluida';
  const podeIr = !!(onIr && e.localidade && grupo !== 'espera' && !apagada);
  return (
    <article className="papel px-4 py-3 flex gap-3" style={{ opacity: e.situacao === 'perdida' || grupo === 'espera' ? 0.78 : 1 }}>
      <span className="shrink-0 mt-0.5" style={{ color: e.situacao === 'concluida' ? '#3f6b2a' : grupo === 'espera' ? '#8a7660' : '#8b2a1f' }} aria-hidden>
        {e.situacao === 'concluida' ? <Check size={16} /> : grupo === 'espera' ? <Clock size={16} /> : <Feather size={16} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] uppercase tracking-widest font-cinzel" style={{ color: '#6b4a2e' }}>{CATEGORIA[e.categoria]}</p>
        <h3 className="font-cinzel font-bold text-sm" style={{ textDecoration: e.situacao === 'perdida' ? 'line-through' : undefined }}>{e.titulo}</h3>
        <p className="text-sm font-serif leading-relaxed">{e.texto}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-serif">
          {e.onde && (podeIr ? (
            <button type="button" onClick={() => onIr!(e.localidade!)} className="papel-rotulo flex items-center gap-1 px-2 py-0.5 text-xs" aria-label={`Ir para ${e.onde}`}>
              <MapPin size={12} aria-hidden /> {e.onde}
            </button>
          ) : (
            <span className="flex items-center gap-1"><MapPin size={12} aria-hidden /> {e.onde}</span>
          ))}
          {e.espera && grupo === 'espera' && <span className="italic" style={{ color: '#6b4a2e' }}>{e.espera}</span>}
          {e.aviso && (
            <span className="flex items-center gap-1 italic font-bold" style={{ color: e.situacao === 'perdida' ? '#6b4a2e' : '#8b2a1f' }}><Hourglass size={12} aria-hidden /> {e.aviso}</span>
          )}
        </div>
      </div>
    </article>
  );
}
