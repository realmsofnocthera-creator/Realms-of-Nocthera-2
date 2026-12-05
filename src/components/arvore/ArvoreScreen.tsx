'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { KIT_DA_FORJA } from '@/assets/forjaUi';
import { ICONE_DO_ITEM_DO_LABIRINTO } from '@/assets/labirintoUi';
import { COR_DO_CAMINHO, MOLDURA_DO_NO, TAMANHO_DO_NO, iconeDoGlifo } from '@/assets/arvoreUi';
import { Abas, BarraDeTitulo, BotaoDoKit, FundoDaForja, PainelDaForja, PalcoDaForja, TEXTO_PIXEL } from '@/components/forja/KitDaForja';
import { PopupDoKit } from '@/components/forja/PopupDoKit';
import { arvoreDaTela, type CaminhoNaTela, type NoNaTela } from '@/lib/arvoreTela';
import { ID_DA_MOEDA, NOME_DA_MOEDA, NOS_POR_LINHA, type MoedaDaArvore } from '@/rules/arvoreDosCaminhos';
import { TEXTOS_DA_ARVORE as T } from '@/rules/textosDaArvore';
import { formatarCompacto } from '@/rules/numerosCompactos';
import type { CharacterDocument } from '@/server/characterService';
import { chamarArvore } from './chamarArvore';

interface ArvoreScreenProps {
  character: CharacterDocument;
  onCharacterChange: (c: CharacterDocument) => void;
  tokenFresco: () => Promise<string | null>;
  /** Só para a prévia: o Caminho e o nó que já abrem na tela. */
  caminhoInicial?: number;
  noInicial?: string;
}

const pixel: React.CSSProperties = { imageRendering: 'pixelated' };
const MOEDAS: readonly MoedaDaArvore[] = ['fragmento', 'nucleo', 'seiva', 'amago'];
/** Altura de cada linha da Árvore (cqw) e a largura útil do painel que o desenho das ligações assume. */
const ALTURA_DA_LINHA = 22;
const LARGURA_UTIL = 86;
const CENTRO_DA_COLUNA = [17, 50, 83] as const;
const nomeCurto = (nome: string) => nome.replace(/^Caminho d[aeo]s? /, '');

const ESTILOS = `
@keyframes arv-pulso { 0%,100% { filter: drop-shadow(0 0 0.6cqw var(--arv-cor)) brightness(1); } 50% { filter: drop-shadow(0 0 1.8cqw var(--arv-cor)) brightness(1.25); } }
@media (prefers-reduced-motion: reduce) { .arv-pulsa { animation: none !important; } }
`;

const Img = ({ src, className, style }: { src: string; className?: string; style?: React.CSSProperties }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt="" aria-hidden="true" draggable={false} className={className} style={{ ...pixel, ...style }} />
);

/** A moldura do nó com o glifo dentro (a Escolha fechada mostra os dois). */
function FiguraDoNo({ n, cor, tamanho }: { n: NoNaTela; cor: string; tamanho: number }) {
  const fechada = n.estado === 'linhaFechada';
  const duplo = n.no.tipo === 'escolha' && n.opcaoEscolhida === undefined;
  const filtro = fechada ? 'grayscale(1) brightness(0.45)' : n.estado === 'aberto' ? `drop-shadow(0 0 1.2cqw ${cor})` : n.estado === 'disponivel' ? undefined : 'grayscale(0.5) brightness(0.7)';
  return (
    <span className={`relative block ${n.estado === 'disponivel' ? 'arv-pulsa' : ''}`} style={{ width: `${tamanho}cqw`, height: `${tamanho}cqw`, filter: filtro, animation: n.estado === 'disponivel' ? 'arv-pulso 1.8s ease-in-out infinite' : undefined, ['--arv-cor' as string]: cor }}>
      <Img src={MOLDURA_DO_NO[n.no.tipo]} className="absolute inset-0 w-full h-full" />
      {duplo ? (
        <>
          <Img src={iconeDoGlifo(n.glifos[0])} className="absolute w-[34%] h-[34%] left-[14%] top-[33%]" />
          <Img src={iconeDoGlifo(n.glifos[1])} className="absolute w-[34%] h-[34%] right-[14%] top-[33%]" />
        </>
      ) : (
        <Img src={iconeDoGlifo(n.glifo)} className="absolute w-[54%] h-[54%] left-[23%] top-[23%]" style={{ opacity: n.estado === 'aberto' ? 1 : 0.85 }} />
      )}
      {fechada && <Img src={KIT_DA_FORJA.proibido} className="absolute w-[34%] h-[34%] -right-[6%] -bottom-[6%]" />}
    </span>
  );
}

/** As ligações entre os nós (cada nó liga aos da linha de cima na mesma coluna e nas vizinhas); acesas quando os dois lados estão abertos. */
function Ligacoes({ c, cor }: { c: CaminhoNaTela; cor: string }) {
  const altura = 9 * ALTURA_DA_LINHA;
  const centro = (linha: number, coluna: number) => ({ x: (CENTRO_DA_COLUNA[coluna] / 100) * LARGURA_UTIL, y: (9 - linha) * ALTURA_DA_LINHA + ALTURA_DA_LINHA / 2 - 2 });
  const por = (linha: number, coluna: number) => c.nos.find((n) => n.no.linha === linha && n.no.coluna === coluna)!;
  const linhas: React.ReactNode[] = [];
  for (let l = 1; l < 9; l++)
    for (let col = 0; col < NOS_POR_LINHA; col++)
      for (let d = -1; d <= 1; d++) {
        const col2 = col + d;
        if (col2 < 0 || col2 >= NOS_POR_LINHA) continue;
        const a = por(l, col);
        const b = por(l + 1, col2);
        const acesa = a.estado === 'aberto' && b.estado === 'aberto';
        const quase = a.estado === 'aberto' && b.estado === 'disponivel';
        const p1 = centro(l, col);
        const p2 = centro(l + 1, col2);
        linhas.push(<line key={`${l}-${col}-${col2}`} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={acesa ? cor : quase ? `${cor}88` : '#243552'} strokeWidth={acesa ? 1.1 : 0.7} strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: acesa ? 3 : 2 }} />);
      }
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${LARGURA_UTIL} ${altura}`} preserveAspectRatio="none" className="absolute left-0 top-0 w-full pointer-events-none" style={{ height: `${altura}cqw` }}>
      {linhas}
    </svg>
  );
}

function NoDoCaminho({ n, cor, aoAbrir }: { n: NoNaTela; cor: string; aoAbrir: () => void }) {
  const tamanho = TAMANHO_DO_NO[n.no.tipo];
  const topo = (9 - n.no.linha) * ALTURA_DA_LINHA + ALTURA_DA_LINHA / 2 - 2;
  return (
    <button
      type="button"
      onClick={aoAbrir}
      aria-label={`${n.no.nome}, ${n.tipoNome}, linha ${n.no.linha}: ${T.estado[n.estado]}`}
      className="absolute flex flex-col items-center cursor-pointer active:scale-95 transition-transform"
      style={{ left: `${CENTRO_DA_COLUNA[n.no.coluna]}%`, top: `${topo}cqw`, width: '27cqw', transform: 'translate(-50%, -50%)' }}
    >
      <FiguraDoNo n={n} cor={cor} tamanho={tamanho} />
      <span className={`${TEXTO_PIXEL} mt-[0.6cqw] text-[1.9cqw] leading-[1.15] text-center line-clamp-2 ${n.estado === 'aberto' ? 'text-[#F5F3E0]' : n.estado === 'linhaFechada' ? 'text-[#5E6A82]' : 'text-[#9CC4E0]'}`}>{n.no.nome}</span>
    </button>
  );
}

function Requisito({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-[1.2cqw]">
      <Img src={ok ? KIT_DA_FORJA.ok : KIT_DA_FORJA.proibido} className="w-[3.6cqw] h-[3.6cqw] shrink-0" />
      <span className={`${TEXTO_PIXEL} text-[2.4cqw] leading-snug flex items-center gap-[1cqw] ${ok ? 'text-[#9BE3A0]' : 'text-[#F0B35C]'}`}>{children}</span>
    </li>
  );
}

/** A tela do nó: o ícone, o texto da passiva, os efeitos e o botão de desbloquear com os materiais. */
function DetalheDoNo({ n, caminho, cor, pontosLivres, ocupado, erro, aoFechar, aoDesbloquear }: {
  n: NoNaTela;
  caminho: CaminhoNaTela;
  cor: string;
  pontosLivres: number;
  ocupado: boolean;
  erro: string | null;
  aoFechar: () => void;
  aoDesbloquear: (opcao?: 0 | 1) => void;
}) {
  const escolha = n.no.tipo === 'escolha';
  const [opcao, setOpcao] = useState<0 | 1 | undefined>(n.opcaoEscolhida);
  const aberto = n.estado === 'aberto';
  const moeda = n.no.moeda;
  const podeAbrir = n.estado === 'disponivel' && (!escolha || opcao !== undefined);
  const gancho = n.no.efeitos.some((e) => e.tipo === 'gancho');
  return (
    <PopupDoKit titulo={n.no.nome} aoFechar={aoFechar}>
      <div className="flex flex-col gap-[2cqw]">
        <div className="flex items-center gap-[2.4cqw]">
          <div className="shrink-0 flex items-center justify-center" style={{ width: '24cqw', height: '24cqw' }}>
            <FiguraDoNo n={n} cor={cor} tamanho={n.no.tipo === 'pedra' ? 24 : 19} />
          </div>
          <div className="min-w-0 flex flex-col gap-[0.6cqw]">
            <h2 className="font-cinzel font-extrabold uppercase text-[3.2cqw] leading-tight text-[#F5F3E0]">{n.no.nome}</h2>
            <span className="font-cinzel font-bold text-[2.4cqw]" style={{ color: cor }}>{n.tipoNome}</span>
            <span className={`${TEXTO_PIXEL} text-[2.1cqw] text-[#8FB3D1]`}>{nomeCurto(caminho.caminho.nome)} · {T.linha(n.no.linha)}</span>
            <span className={`font-cinzel font-extrabold uppercase text-[2cqw] ${aberto ? 'text-[#9BE3A0]' : 'text-[#C9B27A]'}`}>{T.estado[n.estado]}</span>
          </div>
        </div>

        <section aria-label={T.efeito} className="flex flex-col gap-[1.2cqw] border border-[#1F3550] bg-[#080C16]/80 p-[1.8cqw]">
          <span className="font-cinzel font-extrabold uppercase text-[2cqw] text-[#C9B27A]">{T.efeito}</span>
          {escolha ? (
            <>
              <p className={`${TEXTO_PIXEL} text-[2.1cqw] leading-snug text-[#8FB3D1]`}>{T.escolhaDescricao}</p>
              <div role="radiogroup" aria-label={T.efeito} className="grid grid-cols-2 gap-[1.2cqw]">
                {n.textos.map((texto, i) => {
                  const marcada = opcao === i;
                  const descartada = aberto && n.opcaoEscolhida !== i;
                  return (
                    <button key={texto} type="button" role="radio" aria-checked={marcada} disabled={aberto} onClick={() => setOpcao(i as 0 | 1)} className={`flex flex-col items-center gap-[1cqw] p-[1.4cqw] border-2 text-center ${aberto ? 'cursor-default' : 'cursor-pointer active:translate-y-px'} ${descartada ? 'opacity-45' : ''}`} style={{ borderColor: marcada ? cor : '#243552', backgroundColor: marcada ? `${cor}1F` : '#0A1020' }}>
                      <Img src={iconeDoGlifo(n.glifos[i])} className="w-[8cqw] h-[8cqw]" />
                      <span className="font-cinzel font-bold text-[1.9cqw] text-[#C9B27A]">{T.opcao(i + 1)}{aberto ? ` · ${marcada ? T.escolhida : T.naoEscolhida}` : ''}</span>
                      <span className={`${TEXTO_PIXEL} text-[2.3cqw] leading-snug text-[#F5F3E0]`}>{texto}</span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              {n.textos.map((texto) => <p key={texto} className={`${TEXTO_PIXEL} text-[2.7cqw] leading-snug text-[#F5F3E0] font-bold`}>{texto}</p>)}
              <p className={`${TEXTO_PIXEL} text-[2.1cqw] leading-snug text-[#8FB3D1]`}>{gancho ? T.ganchoDescricao : T.bonusDescricao}</p>
            </>
          )}
        </section>

        {!aberto && (
          <section aria-label={T.requisitos} className="flex flex-col gap-[1.2cqw]">
            <span className="font-cinzel font-extrabold uppercase text-[2cqw] text-[#C9B27A]">{T.requisitos}</span>
            <ul className="flex flex-col gap-[1cqw]">
              <Requisito ok={n.faltamParaALinha === 0}>{T.reqLinha(n.faltamParaALinha, n.no.linha)}</Requisito>
              <Requisito ok={pontosLivres >= 1}>{T.reqPonto(pontosLivres)}</Requisito>
              <Requisito ok={n.custo.tem >= n.custo.quantidade}>
                <Img src={ICONE_DO_ITEM_DO_LABIRINTO[ID_DA_MOEDA[moeda]]} className="w-[5cqw] h-[5cqw]" />
                {T.reqItem(NOME_DA_MOEDA[moeda], n.custo.quantidade, n.custo.tem)}
              </Requisito>
              {escolha && <Requisito ok={opcao !== undefined}>{T.reqEscolha}</Requisito>}
            </ul>
          </section>
        )}

        {erro && <p role="alert" className={`${TEXTO_PIXEL} text-[2.3cqw] text-[#FF9A8A] border border-[#7A2A2A] bg-[#2A0F10]/80 px-[1.6cqw] py-[1cqw]`}>{erro}</p>}

        {aberto ? (
          <div className="flex items-center justify-center gap-[1.2cqw] py-[1.4cqw] border border-[#2F6B34] bg-[#0E2412]/80">
            <Img src={KIT_DA_FORJA.ok} className="w-[4cqw] h-[4cqw]" />
            <span className="font-cinzel font-extrabold uppercase text-[2.6cqw] text-[#9BE3A0]">{T.noAberto}</span>
          </div>
        ) : (
          <BotaoDoKit onClick={() => podeAbrir && !ocupado && aoDesbloquear(opcao)} disabled={!podeAbrir || ocupado} className="w-full min-h-[11cqw]">
            {ocupado ? T.desbloqueando : T.desbloquear}
          </BotaoDoKit>
        )}
      </div>
    </PopupDoKit>
  );
}

/**
 * A Árvore dos Caminhos (Grau II): os 3 Caminhos da classe como árvores que crescem de baixo para cima. Tocar num nó abre a tela dele
 * (texto da passiva, ícone, efeitos e o botão de desbloquear com os materiais). Só apresentação: o servidor cobra, confere e grava
 * (`/api/arvore/abrir` e `/api/arvore/redistribuir`). Arte dos nós: provisória (scripts/arte/arvore.px.js).
 */
export function ArvoreScreen({ character, onCharacterChange, tokenFresco, caminhoInicial = 0, noInicial }: ArvoreScreenProps) {
  const arvore = useMemo(() => arvoreDaTela(character), [character]);
  const [indice, setIndice] = useState(caminhoInicial);
  const [noAberto, setNoAberto] = useState<string | null>(noInicial ?? null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [confirmarRefazer, setConfirmarRefazer] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  // a Árvore cresce de baixo para cima: abre (e troca de Caminho) olhando para as raízes, onde estão os nós que dá para abrir
  useEffect(() => { raiz.current?.scrollIntoView({ block: 'end' }); }, [indice, arvore.disponivel]);

  const caminho = arvore.caminhos[Math.min(indice, Math.max(0, arvore.caminhos.length - 1))];
  const cor = COR_DO_CAMINHO[Math.min(indice, COR_DO_CAMINHO.length - 1)];
  const selecionado = caminho?.nos.find((n) => n.no.id === noAberto) ?? null;

  const desbloquear = async (n: NoNaTela, opcao?: 0 | 1) => {
    setOcupado(true);
    setErro(null);
    try {
      const r = await chamarArvore('/api/arvore/abrir', { noId: n.no.id, ...(opcao !== undefined ? { opcao } : {}) }, tokenFresco);
      onCharacterChange(r.character);
      setAviso(T.aberto(n.no.nome));
    } catch (e) {
      setErro(e instanceof Error ? e.message : T.falha);
    } finally {
      setOcupado(false);
    }
  };

  const refazer = async () => {
    setOcupado(true);
    setErro(null);
    try {
      const r = await chamarArvore('/api/arvore/redistribuir', {}, tokenFresco);
      onCharacterChange(r.character);
      const itens = Object.entries(r.devolvidos ?? {}).map(([id, q]) => `${q}× ${NOME_DA_MOEDA[MOEDAS.find((m) => ID_DA_MOEDA[m] === id) ?? 'fragmento']}`).join(', ');
      setAviso(T.refeita(itens));
      setConfirmarRefazer(false);
    } catch (e) {
      setErro(e instanceof Error ? e.message : T.falha);
      setConfirmarRefazer(false);
    } finally {
      setOcupado(false);
    }
  };

  return (
    <main className="fixed inset-0 overflow-hidden select-none bg-[#05070D] text-[#F5F3E0]">
      <style>{ESTILOS}</style>
      <FundoDaForja />
      <PalcoDaForja>
        <header className="flex items-center gap-[1.4cqw] px-[3.4cqw] pt-[3.4cqw]">
          <Link href="/desenvolvimento" aria-label={T.voltar} className="w-[9cqw] h-[9cqw] shrink-0 cursor-pointer active:translate-y-px">
            <Img src={KIT_DA_FORJA.voltar} className="w-full h-full object-contain" />
          </Link>
          <BarraDeTitulo titulo={T.tituloCurto} className="w-[66cqw]" />
        </header>

        {!arvore.disponivel ? (
          <div className="px-[3.4cqw] pt-[3cqw]">
            <PainelDaForja as="section" aria-label={T.titulo}>
              <p role="status" className={`${TEXTO_PIXEL} text-[2.8cqw] leading-snug text-[#9CC4E0] text-center py-[4cqw]`}>{arvore.motivo === 'nivelBaixo' ? T.nivelBaixo : T.classeSemArvore}</p>
            </PainelDaForja>
          </div>
        ) : (
          <>
            <section aria-label="Saldos" className="grid grid-cols-5 gap-[1cqw] px-[3.4cqw] pt-[2.4cqw]">
              <div aria-label={T.pontosRotulo(arvore.pontosLivres, arvore.pontosTotais)} className="pilula-pixel flex flex-col items-center justify-center py-[0.8cqw] min-w-0 leading-none">
                <span className={`${TEXTO_PIXEL} text-[3cqw] font-bold tabular-nums ${arvore.pontosLivres > 0 ? 'text-[#6FE3EE]' : 'text-[#F5F3E0]'}`}>{arvore.pontosLivres}<span className="text-[2cqw] text-[#8FB3D1]">/{arvore.pontosTotais}</span></span>
                <span className="font-cinzel font-bold text-[1.7cqw] text-[#C9B27A] mt-[0.5cqw]">{T.pontos}</span>
              </div>
              {MOEDAS.map((m) => {
                const tem = character.inventario?.[ID_DA_MOEDA[m]] ?? 0;
                return (
                  <div key={m} aria-label={`${NOME_DA_MOEDA[m]}: ${tem}`} title={NOME_DA_MOEDA[m]} className="pilula-pixel flex items-center justify-center gap-[0.8cqw] py-[0.8cqw] min-w-0">
                    <Img src={ICONE_DO_ITEM_DO_LABIRINTO[ID_DA_MOEDA[m]]} className="w-[5.6cqw] h-[5.6cqw] shrink-0" />
                    <span className={`${TEXTO_PIXEL} text-[2.5cqw] font-bold text-[#F5F3E0] tabular-nums truncate`}>{formatarCompacto(tem)}</span>
                  </div>
                );
              })}
            </section>

            <div className="px-[3.4cqw] pt-[2cqw]">
              <Abas<string> rotulo={T.caminhos} ativa={String(indice)} aoMudar={(i) => { setIndice(Number(i)); setErro(null); }} abas={arvore.caminhos.map((c, i) => ({ id: String(i), nome: nomeCurto(c.caminho.nome), contagem: c.gastos }))} />
            </div>

            <div className="flex-1 min-h-0 px-[3.4cqw] pt-[1.4cqw]">
              <PainelDaForja as="section" aria-label={caminho.caminho.nome} className="h-full overflow-y-auto forja-rolagem">
                <p className={`${TEXTO_PIXEL} text-[2.2cqw] leading-snug text-[#9CC4E0] mb-[1cqw]`}>{caminho.caminho.tema}</p>
                <p className="font-cinzel font-bold text-[2cqw] mb-[1cqw]" style={{ color: cor }}>{T.gastosNoCaminho(caminho.gastos)}</p>
                <div className="relative w-full" style={{ height: `${9 * ALTURA_DA_LINHA}cqw` }}>
                  <Ligacoes c={caminho} cor={cor} />
                  {caminho.linhas.map((l) => (
                    <span key={l.linha} className={`absolute left-0 ${TEXTO_PIXEL} text-[1.7cqw] ${l.faltam > 0 ? 'text-[#5E6A82]' : 'text-[#6FA0C0]'}`} style={{ top: `${(9 - l.linha) * ALTURA_DA_LINHA}cqw` }}>
                      {l.faltam > 0 ? T.linhaFalta(l.linha, l.faltam) : T.linha(l.linha)}
                    </span>
                  ))}
                  <span ref={raiz} aria-hidden="true" className="absolute left-0 bottom-0 w-px h-px" />
                  {caminho.nos.map((n) => <NoDoCaminho key={n.no.id} n={n} cor={cor} aoAbrir={() => { setNoAberto(n.no.id); setErro(null); }} />)}
                </div>
              </PainelDaForja>
            </div>

            <footer className="flex items-center gap-[2cqw] px-[3.4cqw] py-[2cqw]">
              <p role="status" className={`${TEXTO_PIXEL} flex-1 min-w-0 text-[2.2cqw] leading-snug ${erro && !selecionado ? 'text-[#FF9A8A]' : 'text-[#9BE3A0]'}`}>{!selecionado && (erro ?? aviso)}</p>
              <BotaoDoKit onClick={() => setConfirmarRefazer(true)} disabled={arvore.pontosGastos === 0 || ocupado} className="shrink-0 min-w-[30cqw]">{T.refazer}</BotaoDoKit>
            </footer>
          </>
        )}
      </PalcoDaForja>

      {selecionado && caminho && (
        <DetalheDoNo key={selecionado.no.id} n={selecionado} caminho={caminho} cor={cor} pontosLivres={arvore.pontosLivres} ocupado={ocupado} erro={erro} aoFechar={() => { setNoAberto(null); setErro(null); }} aoDesbloquear={(o) => void desbloquear(selecionado, o)} />
      )}

      {confirmarRefazer && (
        <PopupDoKit titulo={T.refazerTitulo} aoFechar={() => setConfirmarRefazer(false)}>
          <div className="flex flex-col gap-[2cqw]">
            <h2 className="font-cinzel font-extrabold uppercase text-[3.2cqw] text-[#E7C46A] text-center">{T.refazerTitulo}</h2>
            <p className={`${TEXTO_PIXEL} text-[2.5cqw] leading-snug text-[#C7D8E8] text-center`}>{T.refazerTexto}</p>
            <div className="grid grid-cols-2 gap-[1.6cqw]">
              <BotaoDoKit onClick={() => setConfirmarRefazer(false)} disabled={ocupado}>{T.refazerCancelar}</BotaoDoKit>
              <BotaoDoKit onClick={() => void refazer()} disabled={ocupado}>{T.refazerConfirmar}</BotaoDoKit>
            </div>
          </div>
        </PopupDoKit>
      )}
    </main>
  );
}
