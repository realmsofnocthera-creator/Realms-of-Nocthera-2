'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { CharacterDocument } from '@/server/characterService';
import type { RespostaDaLutaDoDragao, RespostaDaVarredura, RespostaDosDragoes, VisaoDaDificuldade } from '@/server/cacadaDosDragoes';
import { CombateCacada } from '@/components/cacada/CombateCacada';
import { espoliosDaLuta } from '@/components/cacada/espolios';
import { IconeDePeca, IconeDoMaterial } from '@/components/forja/IconeDoMaterial';
import { SlotDeArma } from '@/components/forja/KitDaForja';
import { MapaDaCacada } from '@/components/cacada/MapaDaCacada';
import { ARENAS_DOS_DRAGOES, ARTE_DAS_ARMAS_DOS_DRAGOES, DRAGOES_UI, RETRATO_DO_DRAGAO } from '@/assets/cacadaDragoesUi';
import { ICONE_DA_CATEGORIA } from '@/assets/forjaItens';
import { COR_RARIDADE_MUNDO, NOME_RARIDADE_MUNDO } from '@/lib/cacadaTela';
import { CATEGORIAS_ARMA, type CategoriaArma, type RaridadeArma } from '@/rules/armas';
import { ESPACOS_ARMADURA, type EspacoArmadura } from '@/rules/armaduras';
import {
  CHANCE_DE_MATERIAL,
  CUSTO_DA_ENTRADA,
  DIFICULDADE_DO_DRAGAO_MAP,
  DRAGOES,
  DRAGOES_MAP,
  ESTRELAS_DOS_DRAGOES,
  FRAGMENTOS_DOS_DRAGOES,
  GARANTIA_DO_DIVINO,
  GARANTIA_DO_MITICO,
  HABILIDADES_DOS_DRAGOES,
  PRECO_DA_TROCA,
  RARIDADES_DO_DRAGAO,
  TIPOS_DE_MATERIAL,
  idDoMaterialDoDragao,
  type EstrelaDoDragao,
  type IdDoDragao,
} from '@/rules/cacadaDosDragoes';
import { ARMAS_DOS_DRAGOES_MAP, PECAS_DOS_DRAGOES_MAP } from '@/rules/equipamentosDosDragoes';
import { custoDaReceita, nomeDoItem } from '@/game/forja';
import { XP_TABLE } from '@/rules/xpTable';
import { resolveAvatarSrc } from '@/assets/avatars';
import { NOCTHERA_THEME } from '@/theme/theme';

interface DragoesScreenProps {
  character: CharacterDocument;
  onCharacterChange: (c: CharacterDocument) => void;
  tokenFresco: () => Promise<string | null>;
  dragaoInicial?: IdDoDragao;
  abaInicial?: 'cacar' | 'forja';
  /** Só para a prévia: o estado inicial, sem chamar o servidor. */
  estadoInicial?: RespostaDosDragoes;
  /** Só para a prévia: já abre o item da Forja escolhido. */
  itemInicial?: string;
}

const PIXEL: React.CSSProperties = { imageRendering: 'pixelated' };
const PAINEL = 'rgba(14, 10, 20, 0.86)';
const COR_DO_DRAGAO: Record<IdDoDragao, string> = { kaldrun: '#f3c769', 'devorador-de-essencia': '#e0483c' };
const ITENS_DA_FORJA: ReadonlyArray<{ tipo: 'arma'; categoria: CategoriaArma; nome: string } | { tipo: 'peca'; espaco: EspacoArmadura; nome: string }> = [
  ...CATEGORIAS_ARMA.map((c) => ({ tipo: 'arma' as const, categoria: c.id, nome: c.nome })),
  ...ESPACOS_ARMADURA.map((e) => ({ tipo: 'peca' as const, espaco: e.id, nome: e.nome })),
];

const pct = (n: number) => `${n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;
const dataDeAbertura = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' });

function Img({ src, className, style }: { src: string; className?: string; style?: React.CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" aria-hidden="true" draggable={false} className={className} style={{ ...PIXEL, ...style }} />;
}

/**
 * As Caçadas dos Dragões (Temporada 0): caçar Kaldrun e o Devorador de Essência em 7 dificuldades, e forjar os equipamentos deles.
 * A tela só mostra o estado e manda a ação; sorteio, garantia, Entradas e receitas são do servidor. Os ícones dos materiais e das
 * peças são os de sempre, e a cor da raridade os pinta (decidido pelo Yuri em 19/12/2026).
 */
export function DragoesScreen({ character, onCharacterChange, tokenFresco, dragaoInicial = 'kaldrun', abaInicial = 'cacar', estadoInicial, itemInicial }: DragoesScreenProps) {
  const { colors } = NOCTHERA_THEME;
  const [dados, setDados] = useState<RespostaDosDragoes | null>(estadoInicial ?? null);
  const [dragao, setDragao] = useState<IdDoDragao>(dragaoInicial);
  const [aba, setAba] = useState<'cacar' | 'forja'>(abaInicial);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [luta, setLuta] = useState<{ resposta: RespostaDaLutaDoDragao; antes: CharacterDocument; n: number } | null>(null);

  const personagem = dados?.character ?? character;
  const visao = dados?.visao;
  const def = DRAGOES_MAP[dragao];
  const cor = COR_DO_DRAGAO[dragao];
  const arenas = ARENAS_DOS_DRAGOES[dragao];

  const chamar = useCallback(
    async <T extends RespostaDosDragoes>(caminho: string, metodo: 'GET' | 'POST', corpo?: unknown): Promise<T | null> => {
      setOcupado(true);
      setErro(null);
      try {
        const token = await tokenFresco();
        if (!token) throw new Error('Sua sessão expirou. Entre de novo.');
        const res = await fetch(caminho, {
          method: metodo,
          headers: { Authorization: `Bearer ${token}`, ...(corpo ? { 'Content-Type': 'application/json' } : {}) },
          ...(corpo ? { body: JSON.stringify(corpo) } : {}),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Não foi possível concluir. Tente de novo.');
        return json as T;
      } catch (e) {
        setErro(e instanceof Error ? e.message : 'Não foi possível concluir. Tente de novo.');
        return null;
      } finally {
        setOcupado(false);
      }
    },
    [tokenFresco]
  );

  useEffect(() => {
    if (estadoInicial) return;
    void chamar<RespostaDosDragoes>('/api/dragoes', 'GET').then((r) => {
      if (r) {
        setDados(r);
        onCharacterChange(r.character);
      }
    });
    // só ao abrir a tela
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const aplicar = useCallback(
    (r: RespostaDosDragoes) => {
      setDados(r);
      onCharacterChange(r.character);
      setAviso(r.mensagens?.length ? r.mensagens.join(' ') : null);
    },
    [onCharacterChange]
  );

  const cacar = useCallback(
    async (estrela: EstrelaDoDragao) => {
      const antes = dados?.character ?? character;
      const r = await chamar<RespostaDaLutaDoDragao>('/api/dragoes/lutar', 'POST', { dragao, estrela });
      if (r) setLuta((l) => ({ resposta: r, antes, n: (l?.n ?? 0) + 1 }));
    },
    [chamar, character, dados, dragao]
  );

  const varrer = useCallback(
    async (estrela: EstrelaDoDragao, vezes: number) => {
      const r = await chamar<RespostaDaVarredura>('/api/dragoes/varrer', 'POST', { dragao, estrela, vezes });
      if (!r) return;
      aplicar(r);
      const itens = Object.entries(r.materiais).map(([id, q]) => `${q}× ${nomeDoItem(id)}`);
      setAviso(`Varredura: ${r.vitorias} vitória(s)${r.derrotas ? `, ${r.derrotas} derrota(s)` : ''}. ${r.fragmentos} Fragmentos, ${r.ouro.toLocaleString('pt-BR')} de ouro${itens.length ? `. ${itens.join(', ')}` : ''}.`);
    },
    [aplicar, chamar, dragao]
  );

  const comprarEntradas = useCallback(
    async (quantidade: number) => {
      const r = await chamar<RespostaDosDragoes>('/api/dragoes/comprar', 'POST', { quantidade });
      if (r) aplicar(r);
    },
    [aplicar, chamar]
  );

  const trocar = useCallback(
    async (materialId: string) => {
      const r = await chamar<RespostaDosDragoes>('/api/dragoes/trocar', 'POST', { materialId, quantidade: 1 });
      if (r) aplicar(r);
    },
    [aplicar, chamar]
  );

  const forjar = useCallback(
    async (item: { tipo: 'arma'; baseId: string; categoria: CategoriaArma; anteriorId?: string } | { tipo: 'peca'; pecaId: string; anteriorId?: string }) => {
      setOcupado(true);
      setErro(null);
      try {
        const token = await tokenFresco();
        if (!token) throw new Error('Sua sessão expirou. Entre de novo.');
        const res = await fetch(item.tipo === 'arma' ? '/api/forja/fabricar' : '/api/armadura/fabricar', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(item.tipo === 'arma' ? { baseId: item.baseId, categoria: item.categoria, armaAnteriorId: item.anteriorId } : { pecaId: item.pecaId, armaduraAnteriorId: item.anteriorId }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'A Forja não conseguiu fabricar.');
        const novo = json.character as CharacterDocument;
        setDados((d) => (d ? { ...d, character: novo } : d));
        onCharacterChange(novo);
        setAviso('Peça forjada! Ela já está na sua mochila.');
      } catch (e) {
        setErro(e instanceof Error ? e.message : 'A Forja não conseguiu fabricar.');
      } finally {
        setOcupado(false);
      }
    },
    [onCharacterChange, tokenFresco]
  );

  if (luta) {
    const { resposta, antes } = luta;
    const monstro = resposta.luta.monstro;
    const estrela = resposta.luta.estrela;
    const venceu = resposta.resultado.vencedor === 'personagem';
    const rec = resposta.recompensa;
    const xpDoNivel = XP_TABLE[resposta.character.nivel];
    const fragId = FRAGMENTOS_DOS_DRAGOES[resposta.luta.dragao].id;
    const drops = venceu && rec ? [...rec.materiais.map((m) => ({ materialId: m.materialId, quantidade: m.quantidade })), ...(rec.fragmentos ? [{ materialId: fragId, quantidade: rec.fragmentos }] : [])] : [];
    const arena = ARENAS_DOS_DRAGOES[resposta.luta.dragao];
    const extra = rec?.primeiraVitoria ? `Primeira vitória: +${rec.primeiraVitoria.diamantes} Diamantes${rec.primeiraVitoria.tickets ? ` e ${rec.primeiraVitoria.tickets} Ticket(s) do Desejo` : ''}.` : undefined;
    return (
      <CombateCacada
        key={luta.n}
        resultado={resposta.resultado}
        personagem={antes}
        monstro={monstro}
        titulo={`Caçadas dos Dragões · ${estrela}★ ${DRAGOES_MAP[resposta.luta.dragao].nome}`}
        estrela={estrela}
        hpInicialJogador={resposta.luta.hpInicial}
        mapa={arena.fase1}
        mapaFase3={arena.fase3}
        onFim={() => aplicar(resposta)}
        telaDeFim={{
          retrato: venceu ? RETRATO_DO_DRAGAO[resposta.luta.dragao] : resolveAvatarSrc(antes.avatarId, antes.classeId),
          xp: { ganho: Math.max(0, resposta.character.xpAtual - antes.xpAtual), nivelNovo: resposta.character.nivel > antes.nivel ? resposta.character.nivel : undefined, progresso: xpDoNivel ? resposta.character.xpAtual / xpDoNivel : 1 },
          ouro: Math.max(0, resposta.character.ouro - antes.ouro),
          espolios: espoliosDaLuta(drops),
          aviso: [rec?.varreduraLiberada ? 'A Varredura desta dificuldade foi liberada!' : '', extra ?? ''].filter(Boolean).join(' ') || undefined,
          voltar: { rotulo: 'Voltar aos dragões', acao: () => setLuta(null) },
          repetir: { rotulo: venceu ? 'Caçar de novo' : 'Tentar de novo', acao: () => void cacar(estrela), desligado: ocupado },
        }}
      />
    );
  }

  const inventario = personagem.inventario ?? {};
  const entradas = visao?.entradas;
  const garantia = visao?.dragoes.find((d) => d.id === dragao)?.garantia;

  return (
    <main className="relative min-h-screen px-3 py-4 flex flex-col items-center gap-3 overflow-hidden" style={{ backgroundColor: colors.background.primary, color: colors.text.primary }}>
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none">
        <MapaDaCacada estrela={0} mapa={arenas.fase1} style={{ inset: 0, width: '100%', height: '100%' }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(8,6,12,0.7) 0%, rgba(8,6,12,0.55) 40%, rgba(8,6,12,0.85) 100%)' }} />
      </div>

      <div className="relative w-full max-w-xl flex flex-col gap-3">
        <Link href="/temporada" className="self-start text-sm underline rounded px-2 py-1" style={{ color: '#f5e6c0', backgroundColor: PAINEL }}>‹ Voltar à Temporada</Link>
        {/* cabeçalho */}
        <header className="relative w-full" style={{ aspectRatio: '360 / 84' }}>
          <Img src={DRAGOES_UI.cabecalho[dragao]} className="absolute inset-0 w-full h-full" />
          <h1 className="absolute inset-0 flex flex-col items-center justify-center font-cinzel font-black uppercase tracking-widest leading-tight text-center px-[22%]" style={{ color: '#fff4d6', textShadow: '0 2px 0 #000' }}>
            <span className="text-[15px] sm:text-lg">{def.nome}</span>
            <span className="text-[9px] sm:text-[10px] font-semibold normal-case tracking-wide opacity-90">{def.titulo}</span>
          </h1>
        </header>

        {/* seletor dos dois dragões */}
        <div className="flex items-start justify-center gap-5" role="tablist" aria-label="Dragão">
          {DRAGOES.map((d) => (
            <button key={d.id} type="button" role="tab" aria-selected={dragao === d.id} aria-label={d.nome} onClick={() => setDragao(d.id)} className="w-[30%] max-w-[130px] cursor-pointer active:translate-y-px flex flex-col items-center gap-1">
              <span className="relative block w-full" style={{ aspectRatio: '1 / 1' }}>
                <Img src={RETRATO_DO_DRAGAO[d.id]} className="absolute inset-[13%] w-[74%] h-[74%] object-cover" style={{ opacity: dragao === d.id ? 1 : 0.5 }} />
                <Img src={DRAGOES_UI.seletor[d.id][dragao === d.id ? 'aceso' : 'apagado']} className="absolute inset-0 w-full h-full" />
              </span>
              <span className="font-cinzel text-[10px] font-bold text-center leading-tight" style={{ color: dragao === d.id ? '#fff4d6' : '#9c8f74' }}>{d.id === 'kaldrun' ? 'Kaldrun' : 'Devorador'}</span>
            </button>
          ))}
        </div>

        {/* Entradas e garantia */}
        <section className="rounded px-3 py-2 flex flex-col gap-2" style={{ backgroundColor: PAINEL }}>
          <div className="flex items-center gap-2 flex-wrap">
            <Img src={DRAGOES_UI.iconeEntrada} className="w-8 h-8" />
            <div className="leading-tight">
              <p className="font-cinzel text-sm font-bold">Entradas: {entradas?.total ?? '—'}</p>
              <p className="text-[11px]" style={{ color: colors.text.secondary }}>
                {entradas ? `${entradas.gratis} grátis (voltam à 0h) · ${entradas.compradas} compradas` : 'carregando…'}
              </p>
            </div>
            <div className="ml-auto flex gap-1.5">
              {[5, 10].map((q) => (
                <button key={q} type="button" disabled={ocupado || !entradas || entradas.podeComprarHoje < q} onClick={() => void comprarEntradas(q)} className="rounded border px-2 py-1 text-[11px] font-cinzel font-bold disabled:opacity-40 cursor-pointer" style={{ borderColor: cor, color: '#fff4d6', backgroundColor: 'rgba(0,0,0,0.4)' }}>
                  +{q} · {q * CUSTO_DA_ENTRADA}◆
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <BarraDeGarantia rotulo="Mítico" atual={garantia?.semMitico ?? 0} total={GARANTIA_DO_MITICO.vitorias} cor={COR_RARIDADE_MUNDO.mitico} dica={`${GARANTIA_DO_MITICO.estrelaMinima}★+`} />
            <BarraDeGarantia rotulo="Divino" atual={garantia?.semDivino ?? 0} total={GARANTIA_DO_DIVINO.vitorias} cor={COR_RARIDADE_MUNDO.divino} dica={`${GARANTIA_DO_DIVINO.estrelaMinima}★`} />
          </div>
        </section>

        {/* abas */}
        <nav className="flex gap-2" role="tablist" aria-label="Seção">
          {(['cacar', 'forja'] as const).map((a) => (
            <button key={a} type="button" role="tab" aria-selected={aba === a} onClick={() => setAba(a)} className="relative flex-1 cursor-pointer active:translate-y-px">
              <Img src={DRAGOES_UI.abas[a][aba === a ? 'acesa' : 'apagada']} className="w-full h-auto" />
              <span className="absolute inset-y-0 left-[44%] right-[4%] flex items-center font-cinzel font-black uppercase tracking-wider text-[12px]" style={{ color: aba === a ? '#fff4d6' : '#8f8268', textShadow: '0 1px 0 #000' }}>{a === 'cacar' ? 'Caçar' : 'Forja'}</span>
            </button>
          ))}
        </nav>

        {erro && <p role="alert" className="rounded border px-3 py-2 text-sm" style={{ borderColor: '#c0392b', color: '#ffb4a8', backgroundColor: PAINEL }}>{erro}</p>}
        {aviso && !erro && <p role="status" className="rounded border px-3 py-2 text-sm" style={{ borderColor: cor, color: '#f5e6c0', backgroundColor: PAINEL }}>{aviso}</p>}

        {aba === 'cacar' ? (
          <div className="flex flex-col gap-3">
            {ESTRELAS_DOS_DRAGOES.map((e) => {
              const v = visao?.dragoes.find((d) => d.id === dragao)?.dificuldades.find((x) => x.estrela === e);
              return <CartaoDaDificuldade key={e} dragao={dragao} estrela={e} visao={v} entradas={entradas?.total ?? 0} ocupado={ocupado} cacar={() => void cacar(e)} varrer={(n) => void varrer(e, n)} />;
            })}
          </div>
        ) : (
          <ForjaDoDragao dragao={dragao} personagem={personagem} inventario={inventario} ocupado={ocupado} forjar={forjar} trocar={trocar} restanteDaTroca={visao?.troca.restanteHoje ?? 0} itemInicial={itemInicial} />
        )}
      </div>
    </main>
  );
}

function BarraDeGarantia({ rotulo, atual, total, cor, dica }: { rotulo: string; atual: number; total: number; cor: string; dica: string }) {
  const fracao = Math.max(0, Math.min(1, atual / total));
  return (
    <div title={`Garantia de ${rotulo}: a cada ${total} vitórias na ${dica} sem ele, o próximo sai garantido.`}>
      <div className="flex justify-between text-[10px] font-cinzel" style={{ color: cor }}>
        <span>{rotulo} ({dica})</span>
        <span>{atual}/{total}</span>
      </div>
      <div className="relative w-full" style={{ aspectRatio: '160 / 24' }}>
        <div className="absolute inset-[9%_4%]" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="h-full" style={{ width: `${fracao * 100}%`, background: `linear-gradient(90deg, ${cor}99, ${cor})` }} />
        </div>
        <Img src={DRAGOES_UI.barraGarantia} className="absolute inset-0 w-full h-full" />
      </div>
    </div>
  );
}

const TEXTO_DA_SITUACAO: Record<VisaoDaDificuldade['situacao'], (v: VisaoDaDificuldade) => string> = {
  aberta: () => '',
  aguardando: (v) => `Abre em ${dataDeAbertura(v.abreEm)} às 0h`,
  nivel: (v) => `Exige o nível ${v.nivelMinimo}`,
  grau: () => 'Exige o Grau II',
};

function CartaoDaDificuldade({ dragao, estrela, visao, entradas, ocupado, cacar, varrer }: { dragao: IdDoDragao; estrela: EstrelaDoDragao; visao?: VisaoDaDificuldade; entradas: number; ocupado: boolean; cacar: () => void; varrer: (n: number) => void }) {
  const dif = DIFICULDADE_DO_DRAGAO_MAP[estrela];
  const chances = CHANCE_DE_MATERIAL[estrela];
  const habilidades = HABILIDADES_DOS_DRAGOES[dragao].filter((h) => h.desde <= estrela);
  const aberta = visao?.situacao === 'aberta';
  const [aberto, setAberto] = useState(false);
  const trava = visao && !aberta ? TEXTO_DA_SITUACAO[visao.situacao](visao) : '';
  const fragmentoId = FRAGMENTOS_DOS_DRAGOES[dragao].id;
  return (
    <article className="flex flex-col" style={{ opacity: visao && !aberta ? 0.78 : 1 }}>
      <button type="button" onClick={() => setAberto((a) => !a)} aria-expanded={aberto} className="relative w-full cursor-pointer text-left" style={{ aspectRatio: '316 / 76' }}>
        <Img src={DRAGOES_UI.cartao[dragao]} className="absolute inset-0 w-full h-full" />
        <span className="absolute left-[1.5%] top-[8%] bottom-[8%] w-[20%] flex items-center justify-center font-cinzel font-black text-lg leading-none" style={{ color: '#fff4d6', textShadow: '0 2px 0 #000' }}>{estrela}★</span>
        <span className="absolute left-[25%] right-[3%] top-0 bottom-0 flex flex-col justify-center leading-tight">
          <span className="font-cinzel font-bold text-[13px]" style={{ color: '#fff4d6', textShadow: '0 1px 0 #000' }}>{DRAGOES_MAP[dragao].nome} {estrela}★</span>
          <span className="text-[10px]" style={{ color: trava ? '#ffb4a8' : '#e8d9b0' }}>
            {trava || `${dif.fragmentos} Fragmentos · ${dif.ouro.toLocaleString('pt-BR')} de ouro por vitória`}
          </span>
        </span>
        <span className="absolute right-[2%] top-[10%] flex gap-1">
          {visao?.vencida && <Img src={DRAGOES_UI.seloVitoria} className="w-6 h-6" />}
          {visao?.varredura && <Img src={DRAGOES_UI.seloVarredura} className="w-6 h-6" />}
        </span>
      </button>
      <div className="rounded-b px-3 py-2 flex flex-col gap-2 -mt-1" style={{ backgroundColor: PAINEL }}>
        <div className="flex gap-2 flex-wrap">
          <button type="button" disabled={!aberta || ocupado || entradas < 1} onClick={cacar} className="flex-1 min-w-[140px] rounded border px-2 py-1.5 text-xs font-cinzel font-bold disabled:opacity-40 cursor-pointer" style={{ borderColor: COR_DO_DRAGAO[dragao], backgroundColor: 'rgba(0,0,0,0.45)', color: '#fff4d6' }}>
            Caçar (1 Entrada)
          </button>
          {visao?.varredura && [5, 10, 30].map((n) => (
            <button key={n} type="button" disabled={ocupado || entradas < n} onClick={() => varrer(n)} className="rounded border px-2 py-1.5 text-xs font-cinzel disabled:opacity-40 cursor-pointer" style={{ borderColor: '#6b5a3a', color: '#f5e6c0', backgroundColor: 'rgba(0,0,0,0.35)' }}>
              Varrer ×{n}
            </button>
          ))}
        </div>
        {aberto && (
          <div className="flex flex-col gap-2 text-[11px]" style={{ color: '#e8d9b0' }}>
            <div>
              <p className="font-cinzel font-bold text-[11px] mb-1" style={{ color: '#fff4d6' }}>Chance de cada raridade por vitória</p>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-0.5">
                {RARIDADES_DO_DRAGAO.map((r) => (
                  <li key={r} className="flex justify-between"><span style={{ color: COR_RARIDADE_MUNDO[r] }}>{NOME_RARIDADE_MUNDO(r)}</span><span>{pct(chances[r])}</span></li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-cinzel font-bold text-[11px] mb-1" style={{ color: '#fff4d6' }}>Habilidades do dragão</p>
              <ul className="flex flex-col gap-0.5">
                {habilidades.map((h) => (
                  <li key={h.nome}><b style={{ color: '#fff4d6' }}>{h.nome}:</b> {h.descricao}</li>
                ))}
                <li><b style={{ color: '#fff4d6' }}>Fúria:</b> depois de {dif.limiteDaFuria} rodadas, +10% de dano por rodada.</li>
              </ul>
            </div>
            <p className="flex items-center gap-1.5">
              <IconeDoMaterial id={fragmentoId} nome={nomeDoItem(fragmentoId)} cor="#cfd4dc" className="w-5 h-5" tamanhoDaInicial="10px" />
              Primeira vitória: {dif.primeiraVitoria.diamantes} Diamantes{dif.primeiraVitoria.tickets ? ` e ${dif.primeiraVitoria.tickets} Ticket(s) do Desejo` : ''}.
            </p>
          </div>
        )}
      </div>
    </article>
  );
}

function ForjaDoDragao({
  dragao,
  personagem,
  inventario,
  ocupado,
  forjar,
  trocar,
  restanteDaTroca,
  itemInicial,
}: {
  dragao: IdDoDragao;
  personagem: CharacterDocument;
  inventario: Record<string, number>;
  ocupado: boolean;
  forjar: (item: { tipo: 'arma'; baseId: string; categoria: CategoriaArma; anteriorId?: string } | { tipo: 'peca'; pecaId: string; anteriorId?: string }) => Promise<void>;
  trocar: (materialId: string) => Promise<void>;
  restanteDaTroca: number;
  itemInicial?: string;
}) {
  const curto = DRAGOES_MAP[dragao].curto;
  const [indice, setIndice] = useState(() => Math.max(0, ITENS_DA_FORJA.findIndex((i) => (i.tipo === 'arma' ? i.categoria : i.espaco) === itemInicial)));
  const item = ITENS_DA_FORJA[indice];
  const armas = personagem.armas ?? [];
  const armaduras = personagem.armaduras ?? [];
  const cor = COR_DO_DRAGAO[dragao];

  const linhas = useMemo(
    () =>
      RARIDADES_DO_DRAGAO.map((raridade, i) => {
        const anteriorR = i > 0 ? RARIDADES_DO_DRAGAO[i - 1] : null;
        if (item.tipo === 'arma') {
          const baseId = `${curto}-arma-${raridade}`;
          const base = ARMAS_DOS_DRAGOES_MAP[baseId];
          const tenho = armas.find((a) => a.baseId === baseId && a.categoria === item.categoria);
          const anterior = anteriorR ? armas.find((a) => a.baseId === `${curto}-arma-${anteriorR}` && a.categoria === item.categoria) : undefined;
          return { raridade, nome: base.nomes[item.categoria], receita: base.receita, tenho: !!tenho, anteriorId: anterior?.id, temAnterior: !anteriorR || !!anterior, baseId, pecaId: '' };
        }
        const pecaId = `${curto}-${raridade}-${item.espaco}`;
        const peca = PECAS_DOS_DRAGOES_MAP[pecaId];
        const tenho = armaduras.find((a) => a.pecaId === pecaId);
        const anterior = anteriorR ? armaduras.find((a) => a.pecaId === `${curto}-${anteriorR}-${item.espaco}`) : undefined;
        return { raridade, nome: peca.nome, receita: peca.receita, tenho: !!tenho, anteriorId: anterior?.id, temAnterior: !anteriorR || !!anterior, baseId: '', pecaId };
      }),
    [armas, armaduras, curto, item]
  );

  const iconeDoItem = (raridade: RaridadeArma) => {
    const cor = COR_RARIDADE_MUNDO[raridade];
    if (item.tipo === 'peca') return <IconeDePeca espaco={item.espaco} cor={cor} className="w-full h-full" />;
    const arte = ARTE_DAS_ARMAS_DOS_DRAGOES[`${curto}-${raridade}-${item.categoria}`];
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={arte ?? ICONE_DA_CATEGORIA[item.categoria]} alt="" aria-hidden="true" draggable={false} className="w-full h-full object-contain" style={PIXEL} />;
  };

  return (
    <div className="flex flex-col gap-3">
      {/* escolha do item */}
      <div className="rounded px-2 py-2 flex flex-wrap gap-1.5" style={{ backgroundColor: PAINEL }} role="tablist" aria-label="Equipamento">
        {ITENS_DA_FORJA.map((it, i) => (
          <button key={i} type="button" role="tab" aria-selected={indice === i} onClick={() => setIndice(i)} className="rounded border px-2 py-1 text-[11px] font-cinzel cursor-pointer" style={{ borderColor: indice === i ? cor : '#4a3f2e', color: indice === i ? '#fff4d6' : '#c9b48a', backgroundColor: indice === i ? 'rgba(0,0,0,0.55)' : 'rgba(0,0,0,0.3)' }}>
            {it.nome}
          </button>
        ))}
      </div>

      {/* a escada de raridades */}
      <section className="relative" aria-label={`Evolução: ${item.nome}`}>
        <Img src={DRAGOES_UI.painelForja[dragao]} className="absolute inset-0 w-full h-full" style={{ objectFit: 'fill' }} />
        <ol className="relative flex flex-col gap-2 p-[6%]">
          {linhas.map((l) => {
            const custo = custoDaReceita(l.receita);
            const itens = Object.entries(custo.itens);
            const falta = itens.some(([id, q]) => (inventario[id] ?? 0) < q) || personagem.ouro < custo.ouro;
            const pode = !l.tenho && l.temAnterior && !falta;
            return (
              <li key={l.raridade} className="rounded px-2 py-1.5 flex flex-col gap-1.5" style={{ backgroundColor: 'rgba(8,6,12,0.82)', border: `1px solid ${l.tenho ? COR_RARIDADE_MUNDO[l.raridade] : '#3b3226'}` }}>
                <div className="flex items-center gap-2">
                  <SlotDeArma raridade={l.raridade} tamanho={44} apagado={!l.tenho && !l.temAnterior} selo={l.tenho ? 'tenho' : !l.temAnterior ? 'bloqueada' : falta ? 'faltaMaterial' : null}>
                    {iconeDoItem(l.raridade)}
                  </SlotDeArma>
                  <div className="leading-tight min-w-0 flex-1">
                    <p className="font-cinzel font-bold text-[12px] truncate" style={{ color: COR_RARIDADE_MUNDO[l.raridade] }}>{l.nome}</p>
                    <p className="text-[10px]" style={{ color: '#c9b48a' }}>{NOME_RARIDADE_MUNDO(l.raridade)}{l.tenho ? ' · você tem' : !l.temAnterior ? ' · forje a anterior primeiro' : ''}</p>
                  </div>
                  {!l.tenho && (
                    <button
                      type="button"
                      disabled={ocupado || !pode}
                      onClick={() => void forjar(item.tipo === 'arma' ? { tipo: 'arma', baseId: l.baseId, categoria: item.categoria, anteriorId: l.anteriorId } : { tipo: 'peca', pecaId: l.pecaId, anteriorId: l.anteriorId })}
                      className="rounded border px-2 py-1 text-[11px] font-cinzel font-bold disabled:opacity-40 cursor-pointer"
                      style={{ borderColor: cor, color: '#fff4d6', backgroundColor: 'rgba(0,0,0,0.5)' }}
                    >
                      {l.anteriorId ? 'Evoluir' : 'Forjar'}
                    </button>
                  )}
                </div>
                {!l.tenho && (
                  <ul className="flex flex-wrap gap-x-2.5 gap-y-1 items-center">
                    {itens.map(([id, q]) => {
                      const tem = inventario[id] ?? 0;
                      const raridade = (id.startsWith('dragao-') ? (id.split('-')[2] as RaridadeArma) : 'comum');
                      return (
                        <li key={id} className="flex items-center gap-1 text-[10px]" style={{ color: tem >= q ? '#cfe8c0' : '#ffb4a8' }} title={nomeDoItem(id)}>
                          <IconeDoMaterial id={id} nome={nomeDoItem(id)} cor={id.startsWith('fragmento-') ? '#cfd4dc' : COR_RARIDADE_MUNDO[raridade]} className="w-5 h-5" tamanhoDaInicial="10px" />
                          {tem}/{q}
                        </li>
                      );
                    })}
                    <li className="text-[10px]" style={{ color: personagem.ouro >= custo.ouro ? '#cfe8c0' : '#ffb4a8' }}>{custo.ouro.toLocaleString('pt-BR')} ouro</li>
                  </ul>
                )}
                {!l.tenho && l.temAnterior && falta && <p className="text-[10px]" style={{ color: '#ffb4a8' }}>Falta material: volte à aba Caçar para conseguir.</p>}
              </li>
            );
          })}
        </ol>
      </section>

      {/* Troca de Fragmentos */}
      <section className="rounded px-3 py-2 flex flex-col gap-2" style={{ backgroundColor: PAINEL }} aria-label="Troca de Fragmentos">
        <div className="flex items-center gap-2">
          <Img src={DRAGOES_UI.fragmento[dragao]} className="w-7 h-7" />
          <p className="font-cinzel text-sm font-bold">Troca: {inventario[FRAGMENTOS_DOS_DRAGOES[dragao].id] ?? 0} Fragmentos</p>
          <span className="ml-auto text-[10px]" style={{ color: '#c9b48a' }}>Restam {restanteDaTroca} hoje</span>
        </div>
        <ul className="grid grid-cols-2 gap-1.5">
          {RARIDADES_DO_DRAGAO.filter((r) => PRECO_DA_TROCA[r]).flatMap((r) =>
            TIPOS_DE_MATERIAL.map((t) => {
              const id = idDoMaterialDoDragao(dragao, r, t);
              return (
                <li key={id}>
                  <button type="button" disabled={ocupado || (inventario[FRAGMENTOS_DOS_DRAGOES[dragao].id] ?? 0) < (PRECO_DA_TROCA[r] ?? 0) || restanteDaTroca < 1} onClick={() => void trocar(id)} className="w-full flex items-center gap-1.5 rounded border px-1.5 py-1 text-[10px] text-left disabled:opacity-40 cursor-pointer" style={{ borderColor: '#4a3f2e', backgroundColor: 'rgba(0,0,0,0.35)', color: '#e8d9b0' }}>
                    <IconeDoMaterial id={id} nome={nomeDoItem(id)} cor={COR_RARIDADE_MUNDO[r]} className="w-5 h-5 shrink-0" tamanhoDaInicial="10px" />
                    <span className="truncate flex-1">{nomeDoItem(id)}</span>
                    <b>{PRECO_DA_TROCA[r]}</b>
                  </button>
                </li>
              );
            })
          )}
        </ul>
        <p className="text-[10px]" style={{ color: '#9c8f74' }}>Mítico e Divino não se trocam: só caem das caçadas.</p>
      </section>
    </div>
  );
}
