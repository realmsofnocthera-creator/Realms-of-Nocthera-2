import { MONSTROS_CACADA_DADOS } from '@/rules/cacada';
import { MARCOS_DA_ESCADA, type CondicaoDaEscada } from '@/rules/escada';
import type { RegistroDosDragoes } from '@/game/cacadaDosDragoes';
import type { RegistroDoLabirinto } from '@/game/labirinto';
import type { RegistroDosEventos } from '@/game/eventos';

/** O que a Escada lê do personagem (só leitura). */
export interface ProgressoParaAEscada {
  nivel: number;
  torreAndar?: number;
  torreInvertidaAndar?: number;
  monstrosDerrotados?: readonly string[];
  labirinto?: Pick<RegistroDoLabirinto, 'melhor'>;
  dragoes?: Pick<RegistroDosDragoes, 'vencidas'>;
  eventos?: RegistroDosEventos;
}

/** Os campos do personagem que podem fazer um marco ser atingido (só nesses se confere, para não pesar em toda gravação). */
export const CAMPOS_DA_ESCADA = ['nivel', 'torreAndar', 'torreInvertidaAndar', 'monstrosDerrotados', 'labirinto', 'dragoes'] as const;

const CHAVE_DA_ESTRELA: Readonly<Record<number, string>> = Object.fromEntries(MONSTROS_CACADA_DADOS.filter((d) => d.chave).map((d) => [d.estrela, d.id]));

export function condicaoDaEscadaCumprida(c: ProgressoParaAEscada, cond: CondicaoDaEscada): boolean {
  switch (cond.tipo) {
    case 'nivel':
      return c.nivel >= cond.min;
    case 'torre':
      return (c.torreAndar ?? 0) >= cond.min;
    case 'invertida':
      return (c.torreInvertidaAndar ?? 0) >= cond.min;
    case 'labirinto':
      return (c.labirinto?.melhor?.[cond.dificuldade] ?? 0) >= cond.min;
    case 'chave': {
      const id = CHAVE_DA_ESTRELA[cond.estrela];
      return !!id && (c.monstrosDerrotados ?? []).includes(id);
    }
    case 'dragao':
      return Object.values(c.dragoes?.vencidas ?? {}).some((lista) => lista?.includes(cond.estrela));
  }
}

/**
 * Carimba, no registro de eventos, a hora em que cada marco novo foi atingido (a corrida vale por essa hora).
 * Devolve o registro novo, ou null se nada mudou. Quem já tem o carimbo nunca o perde nem o refaz.
 */
export function carimbarMarcosDaEscada(c: ProgressoParaAEscada, agora: Date): RegistroDosEventos | null {
  const atuais = c.eventos?.escada ?? {};
  let novos: Record<string, string> | null = null;
  for (const marco of MARCOS_DA_ESCADA) {
    if (atuais[marco.id] || !condicaoDaEscadaCumprida(c, marco.condicao)) continue;
    (novos ??= {})[marco.id] = agora.toISOString();
  }
  return novos ? { ...c.eventos, escada: { ...atuais, ...novos } } : null;
}
