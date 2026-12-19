import React from 'react';
import { MATERIAIS_MAP } from '@/rules/materiais';
import { MATERIAIS_MUNDO_MAP } from '@/rules/materiaisArmas';
import { ORBES_ARMADURA_MAP } from '@/rules/armaduras';
import { BILHETE_DE_MELHORIA, BILHETE_DIVINO, nomeDoItem } from '@/game/forja';
import { ICONE_BILHETE } from '@/assets/forjaItens';
import { ICONE_SELO_DA_TRAVESSIA } from '@/assets/grau2Ui';
import { GRAU_2 } from '@/rules/grau';
import { COR_RARIDADE_MUNDO } from '@/lib/cacadaTela';
import type { RaridadeArma } from '@/rules/armas';
import { MATERIAIS_DOS_DRAGOES_MAP } from '@/rules/cacadaDosDragoes';
import type { EspolioDaLuta } from '@/components/cena/TelaDeFimDeLuta';
import { SlotDeArma } from '../forja/KitDaForja';
import { IconeDoMaterial, IconeDoOrbe } from '../forja/IconeDoMaterial';

/**
 * Os espólios de uma luta (o que caiu na mochila) prontos para a tela de vitória: materiais de monstro e de mundo, orbes
 * de armadura e o Bilhete de melhoria, cada um na moldura da sua raridade.
 */
export function espoliosDaLuta(drops: readonly { materialId: string; quantidade: number }[]): EspolioDaLuta[] {
  return drops.map(({ materialId: id, quantidade }) => {
    const nome = nomeDoItem(id);
    const orbe = ORBES_ARMADURA_MAP[id];
    const material = MATERIAIS_MAP[id] ?? MATERIAIS_MUNDO_MAP[id];
    const raridade: RaridadeArma = id === GRAU_2.SELO_ID ? 'lendario' : (MATERIAIS_DOS_DRAGOES_MAP[id]?.raridade ?? orbe?.raridade ?? (material as { raridade?: RaridadeArma } | undefined)?.raridade ?? 'comum');
    const cor = COR_RARIDADE_MUNDO[raridade];
    const miolo =
      id === GRAU_2.SELO_ID ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={ICONE_SELO_DA_TRAVESSIA} alt="" aria-hidden="true" className="w-full h-full object-contain" style={{ imageRendering: 'pixelated' }} />
      ) : id === BILHETE_DE_MELHORIA.id || id === BILHETE_DIVINO.id ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={ICONE_BILHETE} alt="" aria-hidden="true" className="w-full h-full object-contain" style={{ imageRendering: 'pixelated' }} />
      ) : orbe ? (
        <IconeDoOrbe cor={cor} className="w-full h-full" />
      ) : (
        <IconeDoMaterial id={id} nome={nome} cor={cor} className="w-full h-full" tamanhoDaInicial="14px" />
      );
    return { id, nome, quantidade, icone: <SlotDeArma raridade={raridade} tamanho="100%">{miolo}</SlotDeArma> };
  });
}
