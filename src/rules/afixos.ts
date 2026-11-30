import type { MonsterDefinition } from './monsters';

/**
 * Afixos dos monstros do Ranque Mestre (Grau 2, modo 3: Monstros Abissais). Proposta, a confirmar pelo Yuri.
 * Cada monstro Mestre tem 1 afixo por semana (o mesmo para todos), visível no card antes da luta.
 *
 * Todos usam campos que o monstro já tem (Enfurecido, Blindado, Fúria, redução de dano, efeitos e elemento), então
 * aplicar um afixo é só devolver uma cópia do monstro com esses campos: o motor de combate não muda.
 * Espelhado e Vampírico precisam de gancho novo no motor e entram em outro PR.
 */
export const AFIXOS_IDS = ['enfurecido', 'blindado', 'venenoso', 'glacial', 'implacavel', 'rochoso'] as const;
export type AfixoId = (typeof AFIXOS_IDS)[number];

export interface DefinicaoAfixo {
  id: AfixoId;
  nome: string;
  /** O que o jogador lê no card antes da luta. */
  descricao: string;
  aplicar: (monstro: MonsterDefinition) => MonsterDefinition;
}

/** Soma um item a uma lista sem repetir. */
function com<T>(lista: readonly T[] | undefined, item: T): T[] {
  return [...(lista ?? [])].filter((x) => x !== item).concat(item);
}

export const AFIXOS: Readonly<Record<AfixoId, DefinicaoAfixo>> = {
  enfurecido: {
    id: 'enfurecido',
    nome: 'Enfurecido',
    descricao: 'Abaixo de 50% de vida, o monstro ganha +20% de dano.',
    aplicar: (m) => ({ ...m, enfurecido: true }),
  },
  blindado: {
    id: 'blindado',
    nome: 'Blindado',
    descricao: 'O monstro ganha defesa automática, como os chefes.',
    aplicar: (m) => ({ ...m, blindado: true }),
  },
  venenoso: {
    id: 'venenoso',
    nome: 'Venenoso',
    descricao: 'Os golpes do monstro podem envenenar.',
    aplicar: (m) => ({ ...m, efeitosAplicados: com(m.efeitosAplicados, 'veneno') }),
  },
  glacial: {
    id: 'glacial',
    nome: 'Glacial',
    descricao: 'Os golpes do monstro são de Gelo (+25% de dano elemental) e podem congelar.',
    aplicar: (m) => ({
      ...m,
      elementoAtaque: 'gelo',
      danoElementalPercentual: (m.danoElementalPercentual ?? 0) + 25,
      efeitosAplicados: com(m.efeitosAplicados, 'congelamento'),
    }),
  },
  implacavel: {
    id: 'implacavel',
    nome: 'Implacável',
    descricao: 'A cada rodada que passa, o monstro causa +4% de dano, até +32%.',
    aplicar: (m) => ({ ...m, passivas: { ...m.passivas, furia: { percentualPorAcumulo: 4, maximoAcumulos: 8 } } }),
  },
  rochoso: {
    id: 'rochoso',
    nome: 'Rochoso',
    descricao: 'O monstro recebe 20% a menos de dano físico.',
    aplicar: (m) => ({ ...m, passivas: { ...m.passivas, reducaoDanoFisicoPercentual: 20 } }),
  },
};

export function ehAfixo(v: unknown): v is AfixoId {
  return typeof v === 'string' && (AFIXOS_IDS as readonly string[]).includes(v);
}

/** O monstro com os afixos aplicados, na ordem. Sem afixos, devolve o mesmo objeto. */
export function aplicarAfixos(monstro: MonsterDefinition, afixos: readonly AfixoId[] | undefined): MonsterDefinition {
  if (!afixos || afixos.length === 0) return monstro;
  return afixos.reduce((m, id) => AFIXOS[id].aplicar(m), monstro);
}
