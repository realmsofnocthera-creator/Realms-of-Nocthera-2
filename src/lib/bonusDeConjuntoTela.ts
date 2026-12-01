import type { CharacterDocument } from '@/server/characterService';
import { ARMAS_BASE_MAP } from '@/rules/armasCatalogo';
import { PECAS_ARMADURA_MAP } from '@/rules/armadurasCatalogo';
import { ESPACOS_ARMADURA } from '@/rules/armaduras';
import { BONUS_DE_CONJUNTO, BONUS_DE_CONJUNTO_MAP, PECAS_DO_CONJUNTO_COMPLETO } from '@/rules/bonusDeConjunto';
import { DADOS_CACADA_MAP } from '@/rules/cacada';

/** Lógica das telas dos bônus de conjunto Divino (Ficha, Armaduras e Forja), sem React. Os números e textos vêm de `rules/bonusDeConjunto`. */

type Personagem = Pick<CharacterDocument, 'armas' | 'armaduras' | 'equipamento'>;

export interface MarcaDePecaTela {
  rotulo: string;
  /** A peça (ou a arma Divina) do conjunto está equipada. */
  cheia: boolean;
}

export interface DegrauDoConjuntoTela {
  pecas: number;
  nome: string;
  efeito: string;
  ativo: boolean;
  /** Quantas peças faltam para ligar (0 quando já está ativo). */
  faltam: number;
  /** É a passiva única, a das 6 peças. */
  unico: boolean;
}

export interface ConjuntoDaTela {
  conjuntoId: string;
  /** O nome curto do monstro (antes da vírgula). */
  nome: string;
  equipadas: number;
  total: number;
  marcas: MarcaDePecaTela[];
  degraus: DegrauDoConjuntoTela[];
  /** O próximo degrau a ligar (e quantas peças faltam), ou null com o conjunto completo. */
  proximo: { nome: string; faltam: number } | null;
  completo: boolean;
}

export const nomeCurtoDoMonstro = (monstroId: string) => (DADOS_CACADA_MAP[monstroId]?.nome ?? monstroId).split(',')[0];

/** As marcas e a contagem do conjunto: as 5 peças de armadura equipadas do conjunto e a arma Divina do mesmo monstro como a 6ª. */
export function conjuntoDaTela(conjuntoId: string, c: Personagem): ConjuntoDaTela | null {
  const bonus = BONUS_DE_CONJUNTO_MAP[conjuntoId];
  if (!bonus) return null;
  const marcas: MarcaDePecaTela[] = ESPACOS_ARMADURA.map((e) => {
    const id = c.equipamento?.armadura?.[e.id];
    const peca = id ? (c.armaduras ?? []).find((a) => a.id === id) : undefined;
    return { rotulo: e.nome, cheia: !!peca && PECAS_ARMADURA_MAP[peca.pecaId]?.conjuntoId === conjuntoId };
  });
  const arma = c.equipamento?.armaId ? (c.armas ?? []).find((a) => a.id === c.equipamento?.armaId) : undefined;
  const base = arma ? ARMAS_BASE_MAP[arma.baseId] : undefined;
  marcas.push({ rotulo: 'Arma', cheia: !!base && base.raridade === 'divino' && base.monstroId === bonus.monstroId });
  const equipadas = marcas.filter((m) => m.cheia).length;
  const degraus: DegrauDoConjuntoTela[] = bonus.passivas.map((p) => ({
    pecas: p.pecas,
    nome: p.nome,
    efeito: p.efeito,
    ativo: equipadas >= p.pecas,
    faltam: Math.max(0, p.pecas - equipadas),
    unico: p.pecas === PECAS_DO_CONJUNTO_COMPLETO,
  }));
  const proximoDegrau = degraus.find((d) => !d.ativo);
  return {
    conjuntoId,
    nome: nomeCurtoDoMonstro(bonus.monstroId),
    equipadas,
    total: PECAS_DO_CONJUNTO_COMPLETO,
    marcas,
    degraus,
    proximo: proximoDegrau ? { nome: proximoDegrau.nome, faltam: proximoDegrau.faltam } : null,
    completo: equipadas >= PECAS_DO_CONJUNTO_COMPLETO,
  };
}

/** Os conjuntos Divinos de que o personagem tem ao menos uma peça equipada (para a Ficha), do mais completo para o menos. */
export function conjuntosEquipadosDaTela(c: Personagem): ConjuntoDaTela[] {
  return BONUS_DE_CONJUNTO.map((b) => conjuntoDaTela(b.conjuntoId, c))
    .filter((x): x is ConjuntoDaTela => !!x && x.equipadas > 0)
    .sort((a, b) => b.equipadas - a.equipadas || a.nome.localeCompare(b.nome));
}

/** O conjunto de uma peça de armadura Divina (para o painel da peça), ou null se a peça não tem bônus de conjunto. */
export const conjuntoDaPecaDaTela = (pecaId: string, c: Personagem): ConjuntoDaTela | null => {
  const peca = PECAS_ARMADURA_MAP[pecaId];
  return peca && peca.raridade === 'divino' ? conjuntoDaTela(peca.conjuntoId, c) : null;
};

/** O conjunto de uma arma Divina (para o painel da arma), ou null se a arma não é Divina. */
export const conjuntoDaArmaDaTela = (baseId: string, c: Personagem): ConjuntoDaTela | null => {
  const base = ARMAS_BASE_MAP[baseId];
  return base && base.raridade === 'divino' ? conjuntoDaTela(`${base.monstroId}-divino`, c) : null;
};
