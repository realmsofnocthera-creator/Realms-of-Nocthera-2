'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BotaoDoKit, PainelDaForja, TEXTO_PIXEL } from '@/components/forja/KitDaForja';
import type { CharacterDocument } from '@/server/characterService';
import type { ReferenciaDeItem } from '@/game/gemasPersonagem';
import { compararEngaste, type LinhaDeComparacao } from '@/lib/gemasBonus';
import { encaixesDaTela, type GemaTela } from '@/lib/gemasTela';
import { chamarGemas } from './chamarGemas';
import { EncaixeVazio, SlotDeGema, TextoDaGema } from './pecasDeGema';
import { useDialogo } from './useDialogo';

type Escolha = { tipo: 'livre' } | { tipo: 'gema'; gema: GemaTela };

/** O pop-up de escolha: as gemas livres para pôr num encaixe, ou os detalhes da gema que já está lá (com o botão de tirar). */
function PopupDoEncaixe({ escolha, livres, comparacoes, ocupado, erro, aoFechar, aoEngastar, aoTirar }: {
  comparacoes: Readonly<Record<string, LinhaDeComparacao[]>>;
  escolha: Escolha;
  erro: string | null;
  livres: GemaTela[];
  ocupado: boolean;
  aoFechar: () => void;
  aoEngastar: (g: GemaTela) => void;
  aoTirar: (g: GemaTela) => void;
}) {
  const ref = useDialogo<HTMLDivElement>(aoFechar);
  const titulo = escolha.tipo === 'gema' ? 'Gema engastada' : 'Escolha uma gema';
  return (
    <div role="dialog" aria-modal="true" aria-label={titulo} onClick={aoFechar} data-dialogo-interno="" className="forja-palco !fixed inset-0 !z-[90] !items-center !justify-center px-[5cqw]" style={{ backgroundColor: 'rgba(3,6,14,0.62)', left: 0, right: 0 }}>
      <div ref={ref} tabIndex={-1} onClick={(e) => e.stopPropagation()} className="relative w-full max-w-[86cqw] outline-none">
        <PainelDaForja borda="3cqw" className="max-h-[80dvh] overflow-y-auto forja-rolagem flex flex-col gap-[1.6cqw]">
          <div className="flex items-center justify-between gap-[2cqw]">
            <h2 className="font-cinzel font-extrabold uppercase text-[3cqw] text-[#DFF3FF]">{titulo}</h2>
            <button type="button" onClick={aoFechar} className="font-cinzel font-extrabold uppercase text-[2.4cqw] text-[#DFF3FF] px-[2.4cqw] min-h-[7cqw] border border-[#3A8FB0] bg-[#0A1B2E] cursor-pointer">Fechar</button>
          </div>
          {erro && <p role="alert" className={`${TEXTO_PIXEL} text-[2.4cqw] text-[#FF8A8A] leading-snug`}>{erro}</p>}
          {escolha.tipo === 'gema' ? (
            <>
              <div className="flex items-start gap-[2cqw]">
                <SlotDeGema g={escolha.gema} tamanho="16cqw" />
                <TextoDaGema g={escolha.gema} />
              </div>
              <BotaoDoKit disabled={ocupado} onClick={() => aoTirar(escolha.gema)} className="w-full min-h-[8cqw]">{ocupado ? 'Tirando...' : 'Tirar a gema'}</BotaoDoKit>
              <p className={`${TEXTO_PIXEL} text-[2.1cqw] text-[#8FB3D1] leading-snug`}>Tirar é de graça: a gema volta para as suas gemas livres.</p>
            </>
          ) : livres.length === 0 ? (
            <div role="status" className="flex flex-col items-center gap-[2cqw] py-[2cqw] text-center">
              <p className={`${TEXTO_PIXEL} text-[2.6cqw] text-[#8FB3D1] leading-snug`}>Você não tem gemas livres. Compre ou purifique gemas na tela de Gemas.</p>
              <Link href="/gemas" className="font-cinzel font-extrabold uppercase text-[2.8cqw] text-[#DFF3FF] px-[4cqw] min-h-[8cqw] inline-flex items-center border border-[#3A8FB0] bg-[#0A1B2E]">Abrir Gemas</Link>
            </div>
          ) : (
            <ul className="flex flex-col gap-[1.2cqw]">
              {livres.map((g) => (
                <li key={g.id}>
                  <button type="button" disabled={ocupado} onClick={() => aoEngastar(g)} aria-label={`Engastar ${g.habilidadeNome}, ${g.raridadeNome}`} className="w-full flex items-start gap-[2cqw] text-left p-[1.2cqw] border border-[#1F3550] bg-[#080C16]/80 enabled:cursor-pointer enabled:hover:border-[#3A8FB0] disabled:opacity-50 min-h-[14cqw]">
                    <SlotDeGema g={g} tamanho="12cqw" />
                    <TextoDaGema g={g} comparar={comparacoes[g.id]} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </PainelDaForja>
      </div>
    </div>
  );
}

function Envoltorio({ semPainel, children }: { semPainel: boolean; children: React.ReactNode }) {
  return semPainel
    ? <section aria-label="Encaixes de gema" className="flex flex-col gap-[1.2cqw]">{children}</section>
    : <PainelDaForja as="section" aria-label="Encaixes de gema" borda="2.6cqw" className="flex flex-col gap-[1.2cqw]">{children}</PainelDaForja>;
}

/**
 * Os encaixes de uma arma ou peça (só Mítico e Divino): cada um mostra a gema que está nele ou fica vazio; tocar abre a
 * escolha de gema ou os detalhes da que já está lá. Toda regra é conferida no servidor.
 */
export function EncaixesDoItem({ character, item, aoMudarPersonagem, tokenFresco, semPainel = false }: {
  character: CharacterDocument;
  item: ReferenciaDeItem;
  aoMudarPersonagem: (c: CharacterDocument) => void;
  tokenFresco: () => Promise<string | null>;
  /** Dentro de outro painel (a ficha do personagem), sem a moldura própria. */
  semPainel?: boolean;
}) {
  const [escolha, setEscolha] = useState<Escolha | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const { total, encaixes, livres } = encaixesDaTela(character, item);
  if (total === 0) return null;
  const cheios = encaixes.filter((e) => e.gema).length;
  // O que cada gema livre muda na soma dos bônus das gemas já em uso (Yuri, 03/12/2026: comparar antes de engastar)
  const comparacoes = Object.fromEntries(livres.map((g) => [g.id, compararEngaste(character, character.gemas?.find((x) => x.id === g.id) ?? { secundarios: [] })]));

  const executar = async (rota: string, gema: GemaTela) => {
    if (ocupado) return;
    setOcupado(true);
    setErro(null);
    try {
      const r = await chamarGemas(rota, { item, gemaId: gema.id }, tokenFresco);
      aoMudarPersonagem(r.character);
      setEscolha(null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível concluir.');
    } finally {
      setOcupado(false);
    }
  };

  return (
    <Envoltorio semPainel={semPainel}>
      <div className="flex items-baseline justify-between">
        <h3 className="font-cinzel font-extrabold uppercase text-[2.6cqw] text-[#E7C46A]">Encaixes</h3>
        <span className={`${TEXTO_PIXEL} text-[2.3cqw] text-[#9CC4E0] tabular-nums`}>{cheios}/{total}</span>
      </div>
      <ul className="flex flex-wrap gap-[1.6cqw]">
        {encaixes.map((e, i) => (
          <li key={e.gema?.id ?? `v${i}`}>
            <button
              type="button"
              onClick={() => { setErro(null); setEscolha(e.gema ? { tipo: 'gema', gema: e.gema } : { tipo: 'livre' }); }}
              aria-label={e.gema ? `Encaixe ${i + 1}: ${e.gema.habilidadeNome}, ${e.gema.raridadeNome}. Ver gema` : `Encaixe ${i + 1}: vazio. Escolher gema`}
              className="cursor-pointer active:translate-y-px min-w-[12cqw] min-h-[12cqw]"
            >
              {e.gema ? <SlotDeGema g={e.gema} tamanho="12cqw" /> : <EncaixeVazio tamanho="12cqw" />}
            </button>
          </li>
        ))}
      </ul>
      {encaixes.some((e) => e.gema) && (
        <ul className="flex flex-col gap-[0.8cqw]">
          {encaixes.filter((e) => e.gema).map((e) => (
            <li key={e.gema!.id} className={`${TEXTO_PIXEL} text-[2.2cqw] leading-snug text-[#C7D8E8]`}><span style={{ color: e.gema!.cor }} className="font-bold">{e.gema!.habilidadeNome}</span>: {e.gema!.efeito}</li>
          ))}
        </ul>
      )}
      {cheios < total && livres.length === 0 && <p className={`${TEXTO_PIXEL} text-[2.1cqw] text-[#8FB3D1] leading-snug`}>Encaixe vazio: toque nele para ver as gemas livres.</p>}
      {erro && !escolha && <p role="alert" className={`${TEXTO_PIXEL} text-[2.3cqw] text-[#FF8A8A]`}>{erro}</p>}
      {escolha && (
        <PopupDoEncaixe
          escolha={escolha}
          livres={livres}
          comparacoes={comparacoes}
          ocupado={ocupado}
          erro={erro}
          aoFechar={() => setEscolha(null)}
          aoEngastar={(g) => void executar('/api/gemas/engastar', g)}
          aoTirar={(g) => void executar('/api/gemas/desengastar', g)}
        />
      )}
    </Envoltorio>
  );
}
