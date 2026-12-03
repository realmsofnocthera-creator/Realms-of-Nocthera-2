'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { KIT_DA_FORJA } from '@/assets/forjaUi';
import { FUNDO_DA_MOCHILA } from '@/assets/mochilaUi';
import { HUD_ICONS } from '@/assets/hud';
import { ICONE_DA_GEMA_BRUTA, ICONE_DO_PO_PRISMATICO, ICONE_DO_SELO_DE_FIXACAO } from '@/assets/gemasUi';
import { Abas, BarraDeTitulo, BotaoDoKit, BotaoRedondo, FundoDaForja, PainelDaForja, PalcoDaForja, PlacaDeRaridade, TEXTO_PIXEL } from '@/components/forja/KitDaForja';
import { CabecalhoDaSecao, Info } from '@/components/forja/PainelDaArma';
import type { CharacterDocument } from '@/server/characterService';
import { poAoDerreter } from '@/game/gemas';
import {
  custosDeLapidacao,
  gemasDaTela,
  habilidadesDasGemas,
  bonusDasGemas,
  type FiltrosDeGemas,
  pityDaTela,
  purificacaoDaTela,
  type FiltroDeGemas,
  type GemaTela,
} from '@/lib/gemasTela';
import { ID_DO_PO_PRISMATICO, ID_DO_SELO_DE_FIXACAO, LIMITE_DE_GEMAS_GUARDADAS, NOMES_DAS_RARIDADES_DE_GEMA, NOMES_DOS_TIPOS_DE_GEMA, RARIDADES_DE_GEMA, TIPOS_DE_GEMA, type EstadoDaGemaBruta } from '@/rules/gemas';
import { formatarCompacto } from '@/rules/numerosCompactos';
import { chancesDaLapidacao } from '@/lib/gemasBonus';
import { alternarFavorita, gravarFavoritas, lerFavoritas, podeDerreterEmLote } from '@/lib/gemasFavoritas';
import { chamarGemas } from './chamarGemas';
import { IconeDaGema, LinhaDeBonus, SlotDeGema, TextoDaGema } from './pecasDeGema';
import { useDialogo } from './useDialogo';

const pixel: React.CSSProperties = { imageRendering: 'pixelated' };
type Aba = 'purificar' | 'gemas' | 'lapidar';
const ABAS: readonly { id: Aba; nome: string }[] = [
  { id: 'purificar', nome: 'Purificar' },
  { id: 'gemas', nome: 'Minhas gemas' },
  { id: 'lapidar', nome: 'Lapidar' },
];
const COLUNAS = 5;

const Icone = ({ src, className }: { src: string; className: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt="" aria-hidden="true" draggable={false} className={`${className} object-contain shrink-0`} style={pixel} />
);

/** Um pop-up do kit: foco dentro, Esc fecha, Tab preso, e o toque fora fecha. */
function Popup({ titulo, aoFechar, children }: { titulo: string; aoFechar: () => void; children: React.ReactNode }) {
  const ref = useDialogo<HTMLDivElement>(aoFechar);
  return (
    <div role="dialog" aria-modal="true" aria-label={titulo} onClick={aoFechar} className="forja-palco !fixed inset-0 !z-50 !items-center !justify-center px-[5cqw]" style={{ backgroundColor: 'rgba(3,6,14,0.62)', left: 0, right: 0 }}>
      <div ref={ref} tabIndex={-1} onClick={(e) => e.stopPropagation()} className="relative w-full max-w-[86cqw] outline-none">
        <BotaoRedondo tipo="x" rotulo="Fechar" onClick={aoFechar} className="absolute -top-[3.4cqw] -right-[2.4cqw] z-10 w-[9cqw] h-[9cqw]" />
        <PainelDaForja aria-label={titulo} borda="3cqw" className="max-h-[86dvh] overflow-y-auto forja-rolagem">{children}</PainelDaForja>
      </div>
    </div>
  );
}

const pct = (x: number): string => `${(x * 100).toLocaleString('pt-BR', { maximumFractionDigits: x < 0.1 ? 2 : 1 })}%`;

/** O "?" da Lapidação: a chance real de cada bônus cair num encaixe livre, a faixa dele nesta raridade e a chance dos valores. */
function PopupDeChances({ raridade, nomeDaRaridade, travados, aoFechar }: { raridade: GemaTela['raridade']; nomeDaRaridade: string; travados: string[]; aoFechar: () => void }) {
  // Os bônus travados ficam na gema; os outros saem do sorteio. O sorteio acontece com os travados já na gema.
  const linhas = useMemo(() => chancesDaLapidacao(raridade, travados.length ? travados : []), [raridade, travados]);
  const porCategoria = [1, 2, 3, 4].map((c) => ({ c, itens: linhas.filter((l) => l.categoria === c), soma: linhas.filter((l) => l.categoria === c).reduce((a, l) => a + l.chance, 0) })).filter((g) => g.itens.length > 0);
  const NOME_DA_CATEGORIA: Record<number, string> = { 1: 'Atributos (pontos)', 2: 'Percentuais e utilidade', 3: 'Combate', 4: 'Raros' };
  return (
    <Popup titulo="Chances da Lapidação" aoFechar={aoFechar}>
      <div className="flex flex-col gap-[1.4cqw]">
        <h2 className="font-cinzel font-extrabold uppercase text-[3cqw] text-[#E7C46A] text-center">Chances reais</h2>
        <p className={`${TEXTO_PIXEL} text-[2.2cqw] leading-snug text-[#9CC4E0]`}>Gema {nomeDaRaridade}. Cada encaixe livre sorteia primeiro o grupo e depois um bônus do grupo, sem repetir os que já estão na gema{travados.length ? ` (os ${travados.length} travados)` : ''}. A faixa é o menor e o maior valor desta raridade; o valor máximo sai com 1% de chance.</p>
        {porCategoria.map((g) => (
          <div key={g.c} className="flex flex-col gap-[0.6cqw]">
            <span className="font-cinzel font-extrabold uppercase text-[2.1cqw] text-[#C9B27A]">{NOME_DA_CATEGORIA[g.c]} · {pct(g.soma)} do sorteio</span>
            <ul className="flex flex-col">
              {g.itens.map((l) => (
                <li key={l.bonusId} className="grid grid-cols-[1fr_auto] gap-x-[2cqw] py-[0.5cqw] border-b border-dashed border-[#2B3F5C]">
                  <span className={`${TEXTO_PIXEL} text-[2.2cqw] text-[#E9DDC0] leading-tight`}>{l.nome}</span>
                  <span className={`${TEXTO_PIXEL} text-[2.2cqw] text-[#6FE3EE] tabular-nums text-right`}>{pct(l.chance)}</span>
                  <span className={`${TEXTO_PIXEL} text-[1.9cqw] text-[#8FB3D1] leading-tight col-span-2`}>Faixa {l.min} a {l.max} · máximo {pct(l.chanceDoMaximo)} · metade de cima {pct(l.chanceDeFicarNaMetadeDeCima)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {porCategoria.length === 0 && <p className={`${TEXTO_PIXEL} text-[2.3cqw] text-[#8FB3D1]`}>Esta raridade não tem bônus.</p>}
      </div>
    </Popup>
  );
}

/** Lapidar: escolher quais bônus travar (cada trava dobra o custo e pede Selos de Fixação) e relançar o resto. */
function PainelDeLapidacao({ gema, character, ocupado, aoLapidar }: { gema: GemaTela; character: CharacterDocument; ocupado: boolean; aoLapidar: (travados: number[]) => void }) {
  const [travados, setTravados] = useState<number[]>([]);
  const [ajuda, setAjuda] = useState(false);
  const custos = custosDeLapidacao(character, { raridade: gema.raridade, secundarios: gema.secundarios.map((s) => ({ bonusId: s, valor: 0 })) });
  const custo = custos[travados.length];
  if (!custo) return <p className={`${TEXTO_PIXEL} text-[2.4cqw] text-[#8FB3D1]`}>Esta gema não tem bônus para lapidar.</p>;
  const alternar = (i: number) => setTravados((t) => (t.includes(i) ? t.filter((x) => x !== i) : t.length < custos.length - 1 ? [...t, i] : t));
  return (
    <div className="flex flex-col gap-[1.2cqw]">
      <div className="flex items-center justify-between gap-[2cqw]">
        <CabecalhoDaSecao>Lapidar</CabecalhoDaSecao>
        <button type="button" onClick={() => setAjuda(true)} aria-label="Ver as chances reais de cada bônus e de cada valor" title="Chances reais" className="w-[7.5cqw] h-[7.5cqw] shrink-0 rounded-full border border-[#6FE3EE] bg-[#0A2A36] font-cinzel font-extrabold text-[3.4cqw] text-[#DFF3FF] cursor-pointer active:translate-y-px">?</button>
      </div>
      {ajuda && <PopupDeChances raridade={gema.raridade} nomeDaRaridade={gema.raridadeNome} travados={travados.map((i) => gema.bonus[i]?.bonusId).filter((x): x is string => !!x)} aoFechar={() => setAjuda(false)} />}
      <p className={`${TEXTO_PIXEL} text-[2.2cqw] text-[#9CC4E0] leading-snug`}>Os bônus que você <strong className="text-[#E7C46A]">não travar</strong> são sorteados de novo. A habilidade principal, o tipo e a raridade nunca mudam. Dá para travar até {custos.length - 1}.</p>
      <ul className="flex flex-col gap-[0.8cqw]">
        {gema.secundarios.map((s, i) => {
          const on = travados.includes(i);
          return (
            <li key={`${s}-${i}`}>
              <button type="button" aria-pressed={on} onClick={() => alternar(i)} className={`w-full flex items-center justify-between gap-[2cqw] px-[1.6cqw] min-h-[7.5cqw] border text-left cursor-pointer ${on ? 'border-[#E7C46A] bg-[#2A2310]' : 'border-[#1F3550] bg-[#080C16]/80'}`}>
                <span className={`${TEXTO_PIXEL} text-[2.3cqw] leading-snug ${gema.bonus[i]?.pulsa ? 'gema-bonus-perola' : ''}`} style={{ color: gema.bonus[i]?.cor }}>{s}{gema.bonus[i]?.maximo ? ' ✦' : ''}</span>
                <span className="font-cinzel font-extrabold uppercase text-[2cqw] shrink-0" style={{ color: on ? '#E7C46A' : '#7C8AA0' }}>{on ? 'Travado' : 'Livre'}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="grid grid-cols-3 gap-[1cqw]">
        {[
          { rotulo: 'Pó Prismático', valor: custo.po, tenho: character.inventario?.[ID_DO_PO_PRISMATICO] ?? 0, icone: ICONE_DO_PO_PRISMATICO },
          { rotulo: 'Ouro', valor: custo.ouro, tenho: character.ouro, icone: HUD_ICONS.ouro },
          { rotulo: 'Selos', valor: custo.selos, tenho: character.inventario?.[ID_DO_SELO_DE_FIXACAO] ?? 0, icone: ICONE_DO_SELO_DE_FIXACAO },
        ].map((c) => (
          <div key={c.rotulo} className={`flex flex-col items-center gap-[0.4cqw] py-[1cqw] border ${c.tenho >= c.valor ? 'border-[#1F3550]' : 'border-[#7A2A2A]'} bg-[#080C16]/80`}>
            <Icone src={c.icone} className="w-[6cqw] h-[6cqw]" />
            <span className={`${TEXTO_PIXEL} text-[2.3cqw] font-bold tabular-nums`} style={{ color: c.tenho >= c.valor ? '#F5F3E0' : '#FF8A8A' }}>{formatarCompacto(c.valor)}</span>
            <span className="font-cinzel font-bold text-[1.8cqw] text-[#C9B27A]">{c.rotulo} (tem {formatarCompacto(c.tenho)})</span>
          </div>
        ))}
      </div>
      {custo.motivoDeNao && <p role="status" className={`${TEXTO_PIXEL} text-[2.3cqw] text-[#FF8A8A]`}>{custo.motivoDeNao}</p>}
      <BotaoDoKit disabled={!!custo.motivoDeNao || ocupado} onClick={() => aoLapidar(travados)} className="w-full min-h-[8cqw]">{ocupado ? 'Lapidando...' : `Lapidar (${travados.length} ${travados.length === 1 ? 'travado' : 'travados'})`}</BotaoDoKit>
    </div>
  );
}

/**
 * Gemas (Grau II) em pixel, no kit azul e dourado: Purificar as gemas brutas (1, 10 ou 50, com a garantia de Mítico e Divino à
 * vista) e Minhas gemas (filtro, detalhe, Lapidar e Derreter). A loja de gemas brutas fica no Resgate. Engastar fica na tela de cada arma e peça.
 * Toda regra é conferida no servidor; a tela só pede e mostra.
 */
export function GemasScreen({ character, onCharacterChange, tokenFresco, abaInicial = 'purificar', gemaAbertaInicial = null, novasIniciais = null, lapidandoInicial = null }: {
  character: CharacterDocument;
  onCharacterChange: (c: CharacterDocument) => void;
  tokenFresco: () => Promise<string | null>;
  abaInicial?: Aba;
  gemaAbertaInicial?: string | null;
  /** Só a prévia: as gemas que acabaram de sair da Purificação. */
  novasIniciais?: string[] | null;
  /** Só a prévia: a gema já escolhida na aba Lapidar. */
  lapidandoInicial?: string | null;
}) {
  const [aba, setAba] = useState<Aba>(abaInicial);
  const [filtro, setFiltro] = useState<FiltroDeGemas>('todas');
  const [filtros, setFiltros] = useState<FiltrosDeGemas>({});
  const [aberta, setAberta] = useState<string | null>(gemaAbertaInicial);
  const [novas, setNovas] = useState<string[] | null>(novasIniciais);
  const [lapidando, setLapidando] = useState<string | null>(lapidandoInicial);
  const [resultado, setResultado] = useState<{ id: string; antes: string[] } | null>(null);
  const [confirmaDerreter, setConfirmaDerreter] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [favoritas, setFavoritas] = useState<string[]>([]);
  const [selecionando, setSelecionando] = useState(false);
  const [marcadas, setMarcadas] = useState<string[]>([]);
  const [confirmaLote, setConfirmaLote] = useState(false);

  useEffect(() => setFavoritas(lerFavoritas()), []);
  const favoritar = (id: string) => setFavoritas((f) => { const n = alternarFavorita(f, id); gravarFavoritas(n); return n; });

  const todas = useMemo(() => gemasDaTela(character, 'todas'), [character]);
  const lista = useMemo(() => gemasDaTela(character, filtro, filtros), [character, filtro, filtros]);
  const habilidades = useMemo(() => habilidadesDasGemas(character), [character]);
  const bonusDisponiveis = useMemo(() => bonusDasGemas(character), [character]);
  const doDetalhe = todas.find((g) => g.id === aberta) ?? null;
  const paraLapidar = todas.filter((g) => g.raridade !== 'comum');
  const gemaDaLapidacao = paraLapidar.find((g) => g.id === lapidando) ?? null;
  const dasNovas = (novas ?? []).map((id) => todas.find((g) => g.id === id)).filter((g): g is GemaTela => !!g);
  const pur = purificacaoDaTela(character);
  const pity = pityDaTela(character);
  const livres = todas.filter((g) => !g.engastadaEm).length;

  useEffect(() => setConfirmaDerreter(false), [aberta]);

  const executar = async (rota: string, corpo: unknown, depois: (r: Awaited<ReturnType<typeof chamarGemas>>) => string | void) => {
    if (ocupado) return;
    setOcupado(true);
    setErro(null);
    setAviso(null);
    try {
      const r = await chamarGemas(rota, corpo, tokenFresco);
      onCharacterChange(r.character);
      const msg = depois(r);
      if (msg) setAviso(msg);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível concluir.');
    } finally {
      setOcupado(false);
    }
  };

  const purificar = (estado: EstadoDaGemaBruta, quantidade: number) =>
    executar('/api/gemas/purificar', { estado, quantidade }, (r) => {
      setNovas((r.gemas ?? []).map((g) => g.id));
    });
  const derreter = (g: GemaTela) =>
    executar('/api/gemas/derreter', { ids: [g.id] }, (r) => {
      setAberta(null);
      return `${g.habilidadeNome} derretida: +${r.po ?? 0} de Pó Prismático.`;
    });
  const marcadasValidas = marcadas.filter((id) => { const g = todas.find((x) => x.id === id); return !!g && podeDerreterEmLote(g, favoritas); });
  const poDoLote = marcadasValidas.reduce((a, id) => { const g = todas.find((x) => x.id === id); return a + (g ? poAoDerreter({ raridade: g.raridade }) : 0); }, 0);
  const alternarMarca = (g: GemaTela) => {
    if (!podeDerreterEmLote(g, favoritas)) { setAviso(null); setErro(g.engastadaEm ? 'Gema engastada não derrete: tire-a do equipamento antes.' : 'Gema favorita não derrete: tire a estrela antes.'); return; }
    setErro(null);
    setMarcadas((m) => (m.includes(g.id) ? m.filter((x) => x !== g.id) : [...m, g.id]));
  };
  const marcarPorRaridade = (ate: GemaTela['raridade'][]) => { setErro(null); setMarcadas(todas.filter((g) => ate.includes(g.raridade) && podeDerreterEmLote(g, favoritas)).map((g) => g.id)); };
  const sairDoLote = () => { setSelecionando(false); setMarcadas([]); setConfirmaLote(false); };
  const derreterLote = () =>
    executar('/api/gemas/derreter', { ids: marcadasValidas }, (r) => {
      const n = marcadasValidas.length;
      sairDoLote();
      return `${n} ${n === 1 ? 'gema derretida' : 'gemas derretidas'}: +${r.po ?? 0} de Pó Prismático.`;
    });
  const lapidar = (g: GemaTela, travados: number[]) => {
    const antes = g.secundarios;
    return executar('/api/gemas/lapidar', { gemaId: g.id, travados }, () => {
      setResultado({ id: g.id, antes });
      return `${g.habilidadeNome} lapidada: veja os novos bônus.`;
    });
  };

  const resumoDasNovas = useMemo(() => {
    const por = new Map<string, { nome: string; cor: string; qtd: number }>();
    for (const g of dasNovas) por.set(g.raridade, { nome: g.raridadeNome, cor: g.cor, qtd: (por.get(g.raridade)?.qtd ?? 0) + 1 });
    return [...por.values()];
  }, [dasNovas]);
  const celulas = Math.max(COLUNAS * 4, Math.ceil(lista.length / COLUNAS) * COLUNAS);

  return (
    <main className="fixed inset-0 overflow-hidden select-none bg-[#05070D]">
      <FundoDaForja />
      <PalcoDaForja>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={FUNDO_DA_MOCHILA} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none" style={{ objectFit: 'fill', zIndex: -1 }} />
        <header className="flex items-center gap-[1.4cqw] px-[3.4cqw] pt-[3.4cqw]">
          <Link href="/menu" aria-label="Voltar ao Menu" className="w-[9cqw] h-[9cqw] shrink-0 cursor-pointer active:translate-y-px">
            <Icone src={KIT_DA_FORJA.voltar} className="w-full h-full" />
          </Link>
          <BarraDeTitulo titulo="Gemas" className="w-[58cqw]" />
        </header>

        <section aria-label="Saldos" className="grid grid-cols-4 gap-[1.2cqw] px-[3.4cqw] pt-[2.4cqw]">
          {[
            { id: 'ouro', rotulo: 'Ouro', valor: character.ouro, icone: HUD_ICONS.ouro },
            { id: 'po', rotulo: 'Pó', valor: character.inventario?.[ID_DO_PO_PRISMATICO] ?? 0, icone: ICONE_DO_PO_PRISMATICO },
            { id: 'selo', rotulo: 'Selos', valor: character.inventario?.[ID_DO_SELO_DE_FIXACAO] ?? 0, icone: ICONE_DO_SELO_DE_FIXACAO },
            { id: 'diamantes', rotulo: 'Diamantes', valor: character.diamantes ?? 0, icone: HUD_ICONS.diamante },
          ].map((s) => (
            <div key={s.id} aria-label={`${s.rotulo}: ${s.valor}`} className="pilula-pixel flex items-center gap-[1cqw] pl-[0.8cqw] pr-[1.2cqw] py-[0.8cqw] min-w-0">
              <Icone src={s.icone} className="w-[6cqw] h-[6cqw]" />
              <span className="flex flex-col min-w-0 leading-none">
                <span className={`${TEXTO_PIXEL} text-[2.8cqw] font-bold text-[#F5F3E0] tabular-nums truncate`}>{formatarCompacto(s.valor)}</span>
                <span className="font-cinzel font-bold text-[1.9cqw] text-[#C9B27A] truncate mt-[0.5cqw]">{s.rotulo}</span>
              </span>
            </div>
          ))}
        </section>

        <div className="px-[3.4cqw] pt-[2cqw]">
          <Abas<Aba> rotulo="Seções de Gemas" ativa={aba} aoMudar={(a) => { setAba(a); setErro(null); setAviso(null); }} abas={ABAS.map((a) => ({ ...a, ...(a.id === 'gemas' ? { contagem: todas.length } : a.id === 'lapidar' ? { contagem: paraLapidar.length } : {}) }))} />
        </div>

        <div className="flex-1 min-h-0 px-[3.4cqw] pt-[1.4cqw]">
          <PainelDaForja as="section" aria-label={ABAS.find((a) => a.id === aba)!.nome} className="h-full overflow-y-auto forja-rolagem">
            {aba === 'purificar' && (
              <div className="flex flex-col gap-[1.6cqw]">
                <p className={`${TEXTO_PIXEL} text-[2.3cqw] leading-snug text-[#9CC4E0]`}>Purificar revela a gema: o tipo, a raridade, a habilidade e os bônus são sorteados. Gemas brutas caem nas Caçadas 10★ a 12★ e se compram no <Link href="/resgate" className="text-[#6FE3EE] underline">Resgate</Link>.</p>
                <div className="grid grid-cols-2 gap-[1.2cqw]">
                  <div className="border border-[#1F3550] bg-[#080C16]/80 px-[1.6cqw] py-[1cqw]">
                    <span className="font-cinzel font-extrabold uppercase text-[2cqw] text-[#C9B27A] block">Mítico garantido em</span>
                    <span className={`${TEXTO_PIXEL} text-[2.8cqw] font-bold text-[#F5F3E0] tabular-nums`}>{pity.mitico} {pity.mitico === 1 ? 'purificação' : 'purificações'}</span>
                  </div>
                  <div className="border border-[#1F3550] bg-[#080C16]/80 px-[1.6cqw] py-[1cqw]">
                    <span className="font-cinzel font-extrabold uppercase text-[2cqw] text-[#C9B27A] block">Divino garantido em</span>
                    <span className={`${TEXTO_PIXEL} text-[2.8cqw] font-bold text-[#F5F3E0] tabular-nums`}>{pity.divino} {pity.divino === 1 ? 'purificação' : 'purificações'}</span>
                  </div>
                </div>
                <p className={`${TEXTO_PIXEL} text-[2cqw] leading-snug text-[#8FB3D1]`}>A gema Danificada não dá Divino e por isso não conta para o Divino garantido (conta para o Mítico).</p>
                {pur.linhas.map((l) => (
                  <div key={l.estado} className="flex flex-col gap-[1cqw] border border-[#1F3550] bg-[#080C16]/80 p-[1.6cqw]">
                    <div className="flex items-center gap-[1.6cqw]">
                      <Icone src={ICONE_DA_GEMA_BRUTA[l.estado]} className="w-[11cqw] h-[11cqw]" />
                      <span className="flex flex-col min-w-0 leading-tight">
                        <span className="font-cinzel font-extrabold text-[2.8cqw] text-[#F5F3E0]">{l.nome}</span>
                        <span className={`${TEXTO_PIXEL} text-[2.3cqw] text-[#9CC4E0] tabular-nums`}>Você tem {l.tenho.toLocaleString('pt-BR')} · {l.ouroPorGema.toLocaleString('pt-BR')} de ouro cada</span>
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-[1cqw]">
                      {l.opcoes.map((o) => (
                        <div key={o.quantidade} className="flex flex-col gap-[0.4cqw]">
                          <BotaoDoKit disabled={!!o.motivoDeNao || ocupado} onClick={() => void purificar(l.estado, o.quantidade)} className="w-full min-h-[8cqw]">×{o.quantidade}</BotaoDoKit>
                          <span className={`${TEXTO_PIXEL} text-[1.9cqw] text-center leading-tight ${o.motivoDeNao ? 'text-[#FF8A8A]' : 'text-[#C9B27A]'}`}>{o.motivoDeNao ?? `${formatarCompacto(o.ouro)} de ouro`}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                <p className={`${TEXTO_PIXEL} text-[2.1cqw] text-[#8FB3D1] leading-snug`}>Espaço para gemas: {todas.length}/{LIMITE_DE_GEMAS_GUARDADAS}. Derreta as que não quer para abrir espaço e ganhar Pó.</p>
              </div>
            )}

            {aba === 'gemas' && (
              <div className="flex flex-col gap-[1.4cqw]">
                <div role="group" aria-label="Filtro" className="grid grid-cols-3 gap-[1cqw]">
                  {([['todas', `Todas (${todas.length})`], ['livres', `Livres (${livres})`], ['engastadas', `Engastadas (${todas.length - livres})`]] as const).map(([id, nome]) => (
                    <button key={id} type="button" aria-pressed={filtro === id} onClick={() => setFiltro(id)} className={`font-cinzel font-extrabold uppercase text-[2.2cqw] min-h-[7.5cqw] border cursor-pointer ${filtro === id ? 'border-[#6FE3EE] text-[#DFF3FF] bg-[#0A2A36]' : 'border-[#1F3550] text-[#9CC4E0] bg-[#080C16]/80'}`}>{nome}</button>
                  ))}
                </div>
                <div role="group" aria-label="Filtrar por tipo, raridade e habilidade" className="grid grid-cols-3 gap-[1cqw]">
                  <select aria-label="Tipo" value={filtros.tipo ?? ''} onChange={(e) => setFiltros((f) => ({ ...f, tipo: (e.target.value || undefined) as FiltrosDeGemas['tipo'] }))} className="font-cinzel font-bold text-[2.2cqw] min-h-[7.5cqw] border border-[#1F3550] text-[#9CC4E0] bg-[#080C16]/80 min-w-0">
                    <option value="">Tipo: todos</option>
                    {TIPOS_DE_GEMA.map((t) => <option key={t} value={t}>{NOMES_DOS_TIPOS_DE_GEMA[t]}</option>)}
                  </select>
                  <select aria-label="Raridade" value={filtros.raridade ?? ''} onChange={(e) => setFiltros((f) => ({ ...f, raridade: (e.target.value || undefined) as FiltrosDeGemas['raridade'] }))} className="font-cinzel font-bold text-[2.2cqw] min-h-[7.5cqw] border border-[#1F3550] text-[#9CC4E0] bg-[#080C16]/80 min-w-0">
                    <option value="">Raridade: todas</option>
                    {[...RARIDADES_DE_GEMA].reverse().map((r) => <option key={r} value={r}>{NOMES_DAS_RARIDADES_DE_GEMA[r]}</option>)}
                  </select>
                  <select aria-label="Habilidade" value={filtros.habilidadeId ?? ''} onChange={(e) => setFiltros((f) => ({ ...f, habilidadeId: e.target.value || undefined }))} className="font-cinzel font-bold text-[2.2cqw] min-h-[7.5cqw] border border-[#1F3550] text-[#9CC4E0] bg-[#080C16]/80 min-w-0">
                    <option value="">Habilidade: todas</option>
                    {habilidades.map((h) => <option key={h.id} value={h.id}>{`${h.nome} (${h.quantidade})`}</option>)}
                  </select>
                </div>
                <div role="group" aria-label="Filtrar por bônus e ordenar" className="grid grid-cols-2 gap-[1cqw]">
                  <select aria-label="Bônus" value={filtros.bonusId ?? ''} onChange={(e) => setFiltros((f) => ({ ...f, bonusId: e.target.value || undefined, ordem: e.target.value ? 'bonus' : f.ordem === 'bonus' ? undefined : f.ordem }))} className="font-cinzel font-bold text-[2.2cqw] min-h-[7.5cqw] border border-[#1F3550] text-[#9CC4E0] bg-[#080C16]/80 min-w-0">
                    <option value="">Bônus: todos</option>
                    {bonusDisponiveis.map((b) => <option key={b.id} value={b.id}>{`${b.nome} (${b.quantidade})`}</option>)}
                  </select>
                  <select aria-label="Ordem" value={filtros.ordem ?? 'raridade'} onChange={(e) => setFiltros((f) => ({ ...f, ordem: e.target.value as FiltrosDeGemas['ordem'] }))} className="font-cinzel font-bold text-[2.2cqw] min-h-[7.5cqw] border border-[#1F3550] text-[#9CC4E0] bg-[#080C16]/80 min-w-0">
                    <option value="raridade">Ordem: raridade</option>
                    <option value="qualidade">Ordem: melhores bônus</option>
                    {filtros.bonusId && <option value="bonus">Ordem: maior valor do bônus</option>}
                  </select>
                </div>
                <div className="flex flex-wrap items-center gap-[1cqw]">
                  <button type="button" aria-pressed={selecionando} onClick={() => (selecionando ? sairDoLote() : setSelecionando(true))} className={`font-cinzel font-extrabold uppercase text-[2.1cqw] px-[2cqw] min-h-[7cqw] border cursor-pointer ${selecionando ? 'border-[#E7C46A] text-[#E7C46A] bg-[#2A2310]' : 'border-[#1F3550] text-[#9CC4E0] bg-[#080C16]/80'}`}>{selecionando ? 'Cancelar seleção' : 'Selecionar para derreter'}</button>
                  {selecionando && (
                    <>
                      <button type="button" onClick={() => marcarPorRaridade(['comum'])} className="font-cinzel font-bold text-[2cqw] px-[1.6cqw] min-h-[7cqw] border border-[#1F3550] text-[#9CC4E0] bg-[#080C16]/80 cursor-pointer">Comuns livres</button>
                      <button type="button" onClick={() => marcarPorRaridade(['comum', 'raro'])} className="font-cinzel font-bold text-[2cqw] px-[1.6cqw] min-h-[7cqw] border border-[#1F3550] text-[#9CC4E0] bg-[#080C16]/80 cursor-pointer">Até Raras</button>
                      <button type="button" onClick={() => setMarcadas([])} className="font-cinzel font-bold text-[2cqw] px-[1.6cqw] min-h-[7cqw] border border-[#1F3550] text-[#9CC4E0] bg-[#080C16]/80 cursor-pointer">Limpar</button>
                    </>
                  )}
                </div>
                {selecionando && (
                  <div role="status" className="flex flex-col gap-[1cqw] border border-[#E7C46A]/60 bg-[#2A2310]/50 p-[1.4cqw]">
                    <span className={`${TEXTO_PIXEL} text-[2.3cqw] text-[#F5F3E0]`}>{marcadasValidas.length} {marcadasValidas.length === 1 ? 'gema marcada' : 'gemas marcadas'} · +{poDoLote} de Pó Prismático. Engastadas e favoritas ★ não entram.</span>
                    {confirmaLote ? (
                      <div className="grid grid-cols-2 gap-[1cqw]">
                        <BotaoDoKit disabled={ocupado || marcadasValidas.length === 0} onClick={() => void derreterLote()} className="w-full min-h-[8cqw]">{ocupado ? 'Derretendo...' : `Derreter ${marcadasValidas.length}`}</BotaoDoKit>
                        <BotaoDoKit onClick={() => setConfirmaLote(false)} className="w-full min-h-[8cqw]">Voltar</BotaoDoKit>
                      </div>
                    ) : (
                      <BotaoDoKit disabled={marcadasValidas.length === 0} onClick={() => setConfirmaLote(true)} className="w-full min-h-[8cqw]">Derreter marcadas (+{poDoLote})</BotaoDoKit>
                    )}
                    {confirmaLote && <p role="alert" className={`${TEXTO_PIXEL} text-[2.2cqw] text-[#E7C46A] leading-snug`}>As gemas marcadas somem para sempre.</p>}
                  </div>
                )}
                <ul className="grid gap-[1cqw]" style={{ gridTemplateColumns: `repeat(${COLUNAS}, 1fr)`, justifyItems: 'center' }}>
                  {Array.from({ length: celulas }, (_, n) => {
                    const g = lista[n];
                    if (!g) return <li key={`v${n}`} aria-hidden="true" className="w-[15cqw] h-[15cqw] border border-[#1F3550] bg-[#080C16]/70" />;
                    return (
                      <li key={g.id} className="relative">
                        <button type="button" onClick={() => (selecionando ? alternarMarca(g) : (setAberta(g.id), setErro(null), setAviso(null)))} aria-pressed={selecionando ? marcadas.includes(g.id) : aberta === g.id} aria-label={`${selecionando ? (marcadas.includes(g.id) ? 'Desmarcar ' : 'Marcar ') : ''}${g.habilidadeNome}, ${g.raridadeNome}${g.engastadaEm ? ', engastada' : ''}${favoritas.includes(g.id) ? ', favorita' : ''}${selecionando ? '' : '. Ver detalhes'}`} className="block cursor-pointer active:translate-y-px">
                          <SlotDeGema g={g} tamanho="15cqw" destaque={selecionando ? marcadas.includes(g.id) : aberta === g.id} />
                        </button>
                        {g.engastadaEm && <span aria-hidden="true" className="absolute top-[0.6cqw] left-[0.8cqw] w-[2.6cqw] h-[2.6cqw] bg-[#6FE3EE] shadow-[0_0_0_1px_#05070D]" />}
                        {favoritas.includes(g.id) && <span aria-hidden="true" className="absolute top-[0.2cqw] right-[0.8cqw] text-[3cqw] leading-none text-[#E7C46A] [text-shadow:0_0_2px_#05070D]">★</span>}
                        {selecionando && marcadas.includes(g.id) && <span aria-hidden="true" className="absolute bottom-[0.6cqw] right-[0.8cqw] text-[3.2cqw] leading-none text-[#7BE08C] [text-shadow:0_0_2px_#05070D]">✔</span>}
                      </li>
                    );
                  })}
                </ul>
                {todas.length === 0 && (
                  <div role="status" className="flex flex-col items-center gap-[1.6cqw] py-[1cqw] text-center">
                    <p className={`${TEXTO_PIXEL} text-[2.6cqw] text-[#8FB3D1] leading-snug px-[3cqw]`}>Você ainda não tem gemas. Purifique gemas brutas ou compre algumas no Resgate.</p>
                    <button type="button" onClick={() => setAba('purificar')} className="font-cinzel font-extrabold uppercase text-[2.8cqw] text-[#DFF3FF] px-[4cqw] min-h-[8cqw] border border-[#3A8FB0] bg-[#0A1B2E] cursor-pointer">Ir purificar</button>
                  </div>
                )}
                {todas.length > 0 && lista.length === 0 && <p role="status" className={`${TEXTO_PIXEL} text-[2.4cqw] text-[#8FB3D1] text-center`}>Nenhuma gema neste filtro.</p>}
              </div>
            )}
            {aba === 'lapidar' && (
              <div className="flex flex-col gap-[1.4cqw]">
                <p className={`${TEXTO_PIXEL} text-[2.3cqw] leading-snug text-[#9CC4E0]`}>Escolha a gema que quer lapidar (as Comuns não têm bônus).</p>
                <ul className="grid gap-[1cqw]" style={{ gridTemplateColumns: `repeat(${COLUNAS}, 1fr)`, justifyItems: 'center' }}>
                  {paraLapidar.map((g) => (
                    <li key={g.id} className="relative">
                      <button type="button" onClick={() => { setLapidando(g.id); setResultado(null); setErro(null); setAviso(null); }} aria-pressed={lapidando === g.id} aria-label={`Lapidar ${g.habilidadeNome}, ${g.raridadeNome}`} className="block cursor-pointer active:translate-y-px">
                        <SlotDeGema g={g} tamanho="15cqw" destaque={lapidando === g.id} />
                      </button>
                    </li>
                  ))}
                </ul>
                {paraLapidar.length === 0 && <p role="status" className={`${TEXTO_PIXEL} text-[2.4cqw] text-[#8FB3D1] text-center py-[3cqw]`}>Você não tem gemas com bônus para lapidar (as Comuns não têm). Purifique mais gemas.</p>}
                {gemaDaLapidacao && (
                  <div className="flex flex-col gap-[1.2cqw] border-t border-[#1F3550] pt-[1.4cqw]">
                    <div className="flex items-start gap-[2cqw]">
                      <SlotDeGema g={gemaDaLapidacao} tamanho="14cqw" />
                      <TextoDaGema g={gemaDaLapidacao} />
                    </div>
                    {resultado?.id === gemaDaLapidacao.id && (
                      <div role="status" className="border border-[#2E6B45] bg-[#0B1F14]/80 p-[1.4cqw]">
                        <span className="font-cinzel font-extrabold uppercase text-[2cqw] text-[#7BE08C] block">Antes da lapidação</span>
                        {resultado.antes.map((b, i) => <span key={`${b}-${i}`} className={`${TEXTO_PIXEL} block text-[2.2cqw] text-[#8FB3D1] line-through`}>{b}</span>)}
                      </div>
                    )}
                    <PainelDeLapidacao key={`${gemaDaLapidacao.id}-${gemaDaLapidacao.secundarios.join('|')}`} gema={gemaDaLapidacao} character={character} ocupado={ocupado} aoLapidar={(t) => void lapidar(gemaDaLapidacao, t)} />
                  </div>
                )}
              </div>
            )}
          </PainelDaForja>
        </div>

        <div className="px-[3.4cqw] pt-[1.2cqw] pb-[3cqw] min-h-[10cqw]">
          {erro && <p role="alert" className={`${TEXTO_PIXEL} text-[2.5cqw] text-[#FF8A8A] leading-snug`}>{erro}</p>}
          {!erro && aviso && <p role="status" className={`${TEXTO_PIXEL} text-[2.5cqw] text-[#7BE08C] leading-snug`}>{aviso}</p>}
          {!erro && !aviso && <p className={`${TEXTO_PIXEL} text-[2.1cqw] text-[#8FB3D1] leading-snug`}>Engaste na <Link href="/forja" className="text-[#6FE3EE] underline">Forja</Link> (aba Minhas, na arma) ou em <Link href="/armaduras" className="text-[#6FE3EE] underline">Armaduras</Link> (aba Minhas, na peça): só Míticas e Divinas têm encaixes. Só vale a gema engastada no que está equipado.</p>}
        </div>
      </PalcoDaForja>

      {dasNovas.length > 0 && (
        <Popup titulo="Gemas reveladas" aoFechar={() => setNovas(null)}>
          <div className="flex flex-col gap-[1.6cqw]">
            <h2 className="font-cinzel font-extrabold uppercase text-[3.2cqw] text-[#E7C46A] text-center">{dasNovas.length === 1 ? 'Gema revelada' : `${dasNovas.length} gemas reveladas`}</h2>
            <p className={`${TEXTO_PIXEL} text-[2.4cqw] text-center text-[#C7D8E8]`}>
              {resumoDasNovas.map((r, i) => (<span key={r.nome}>{i > 0 ? ' · ' : ''}<span style={{ color: r.cor }} className="font-bold">{r.qtd}× {r.nome}</span></span>))}
            </p>
            <ul className="flex flex-col gap-[1cqw]">
              {[...dasNovas].reverse().map((g) => (
                <li key={g.id} className="flex items-start gap-[1.8cqw] p-[1.2cqw] border border-[#1F3550] bg-[#080C16]/80">
                  <SlotDeGema g={g} tamanho="12cqw" />
                  <TextoDaGema g={g} compacto={dasNovas.length > 3} />
                </li>
              ))}
            </ul>
            <BotaoDoKit onClick={() => { setNovas(null); setAba('gemas'); }} className="w-full min-h-[8cqw]">Ver nas minhas gemas</BotaoDoKit>
          </div>
        </Popup>
      )}

      {doDetalhe && !novas && (
        <Popup titulo={`Gema: ${doDetalhe.habilidadeNome}`} aoFechar={() => setAberta(null)}>
          <div className="flex flex-col gap-[1.6cqw]">
            <PlacaDeRaridade raridade={doDetalhe.raridade}>
              <h2 className="font-cinzel font-extrabold text-[3cqw] leading-tight text-[#F5F3E0] [text-shadow:1px_1px_0_#05070D]">{doDetalhe.habilidadeNome}</h2>
            </PlacaDeRaridade>
            <div className="flex items-center justify-center py-[1cqw]">
              <IconeDaGema tipo={doDetalhe.tipo} raridade={doDetalhe.raridade} className="w-[22cqw] h-[22cqw] drop-shadow-[0_0_6px_rgba(111,227,238,0.35)]" />
            </div>
            <div className="flex flex-col">
              <Info rotulo="Tipo">{doDetalhe.tipoNome}</Info>
              <Info rotulo="Raridade" cor={doDetalhe.cor}>{doDetalhe.raridadeNome}</Info>
              <Info rotulo="Situação" cor={doDetalhe.engastadaEm ? '#6FE3EE' : '#C7D8E8'} empilhar>{doDetalhe.engastadaEm ? `Engastada: ${doDetalhe.engastadaEm}` : 'Livre'}</Info>
            </div>
            <CabecalhoDaSecao>Habilidade principal</CabecalhoDaSecao>
            <p className={`${TEXTO_PIXEL} text-[2.4cqw] leading-snug text-[#C7D8E8]`}>{doDetalhe.efeito}</p>
            {doDetalhe.secundarios.length > 0 && (
              <>
                <CabecalhoDaSecao>Bônus</CabecalhoDaSecao>
                <ul className="flex flex-col">
                  {doDetalhe.bonus.map((b, i) => <LinhaDeBonus key={`${b.texto}-${i}`} b={b} className="text-[2.4cqw]" />)}
                </ul>
              </>
            )}
            <BotaoDoKit onClick={() => favoritar(doDetalhe.id)} aria-pressed={favoritas.includes(doDetalhe.id)} className="w-full min-h-[8cqw]">{favoritas.includes(doDetalhe.id) ? '★ Favorita (tocar para tirar)' : '☆ Favoritar (protege de derreter em lote)'}</BotaoDoKit>
            {doDetalhe.raridade !== 'comum' && (
              <BotaoDoKit onClick={() => { setLapidando(doDetalhe.id); setResultado(null); setAberta(null); setAba('lapidar'); }} className="w-full min-h-[8cqw]">Lapidar esta gema</BotaoDoKit>
            )}
            {erro && <p role="alert" className={`${TEXTO_PIXEL} text-[2.4cqw] text-[#FF8A8A] leading-snug`}>{erro}</p>}
            {aviso && <p role="status" className={`${TEXTO_PIXEL} text-[2.4cqw] text-[#7BE08C] leading-snug`}>{aviso}</p>}
            {!doDetalhe.engastadaEm && (
              <p className={`${TEXTO_PIXEL} text-[2.2cqw] text-[#8FB3D1] leading-snug`}>Para usar esta gema, engaste-a em uma arma na <Link href="/forja" className="text-[#6FE3EE] underline">Forja</Link> ou em uma peça em <Link href="/armaduras" className="text-[#6FE3EE] underline">Armaduras</Link> (aba Minhas, no quadro Encaixes).</p>
            )}
            <CabecalhoDaSecao>Derreter</CabecalhoDaSecao>
            {doDetalhe.engastadaEm ? (
              <p className={`${TEXTO_PIXEL} text-[2.2cqw] text-[#8FB3D1] leading-snug`}>Tire a gema do equipamento (na tela da arma ou da peça) antes de derretê-la.</p>
            ) : confirmaDerreter ? (
              <div className="flex flex-col gap-[1cqw]">
                <p role="alert" className={`${TEXTO_PIXEL} text-[2.4cqw] text-[#E7C46A] leading-snug`}>Derreter {doDetalhe.habilidadeNome} ({doDetalhe.raridadeNome}) dá {poAoDerreter({ raridade: doDetalhe.raridade })} de Pó Prismático. A gema some para sempre.</p>
                <div className="grid grid-cols-2 gap-[1cqw]">
                  <BotaoDoKit disabled={ocupado} onClick={() => void derreter(doDetalhe)} className="w-full min-h-[8cqw]">{ocupado ? 'Derretendo...' : 'Derreter'}</BotaoDoKit>
                  <BotaoDoKit onClick={() => setConfirmaDerreter(false)} className="w-full min-h-[8cqw]">Cancelar</BotaoDoKit>
                </div>
              </div>
            ) : (
              <BotaoDoKit disabled={ocupado} onClick={() => setConfirmaDerreter(true)} className="w-full min-h-[8cqw]">Derreter em Pó (+{poAoDerreter({ raridade: doDetalhe.raridade })})</BotaoDoKit>
            )}
          </div>
        </Popup>
      )}
    </main>
  );
}
