import { MONSTROS_CACADA_DADOS } from '@/rules/cacada';
import { ESCADA_FIM, ESCADA_INICIO, MARCOS_DA_ESCADA, type CondicaoDaEscada } from '@/rules/escada';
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
  batalhaSangrentaVencidas?: readonly string[];
  guerreiroVencidas?: readonly number[];
  testeEquipeConcluidas?: readonly string[];
  eventos?: RegistroDosEventos;
}

/** Os campos do personagem que podem fazer um marco ser atingido (só nesses se confere, para não pesar em toda gravação). */
export const CAMPOS_DA_ESCADA = ['nivel', 'torreAndar', 'torreInvertidaAndar', 'monstrosDerrotados', 'labirinto', 'dragoes', 'batalhaSangrentaVencidas', 'guerreiroVencidas', 'testeEquipeConcluidas'] as const;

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
    case 'sangrenta':
      return (c.batalhaSangrentaVencidas ?? []).includes(cond.dificuldade);
    case 'guerreiro':
      return (c.guerreiroVencidas ?? []).includes(cond.dificuldade);
    case 'equipe':
      return (c.testeEquipeConcluidas?.length ?? 0) >= cond.min;
    case 'dragao':
      return Object.values(c.dragoes?.vencidas ?? {}).some((lista) => lista?.includes(cond.estrela));
  }
}

const atingidos = (c: ProgressoParaAEscada) => MARCOS_DA_ESCADA.filter((m) => condicaoDaEscadaCumprida(c, m.condicao)).map((m) => m.id);

export const escadaEmAndamento = (agora: Date) => agora.toISOString() >= ESCADA_INICIO && agora.toISOString() < ESCADA_FIM;

/**
 * Carimba, no registro de eventos, a hora em que cada marco novo foi atingido (a corrida vale por essa hora), só dentro do período da Escada.
 * Na primeira vez que o personagem é visto dentro do período, o que ele já tinha antes da gravação (`antes`) vira "antes da Escada" e nunca conta.
 * Devolve o registro novo, ou null se nada mudou. Quem já tem o carimbo nunca o perde nem o refaz.
 */
export function carimbarMarcosDaEscada(antes: ProgressoParaAEscada | null, c: ProgressoParaAEscada, agora: Date): RegistroDosEventos | null {
  if (!escadaEmAndamento(agora)) return null;
  let eventos: RegistroDosEventos = c.eventos ?? {};
  let mudou = false;
  if (!eventos.escadaDesde) {
    eventos = { ...eventos, escadaDesde: agora.toISOString(), escadaAntes: atingidos(antes ?? c) };
    mudou = true;
  }
  const atuais = eventos.escada ?? {};
  const jaTinha = new Set(eventos.escadaAntes ?? []);
  let novos: Record<string, string> | null = null;
  for (const id of atingidos(c)) {
    if (atuais[id] || jaTinha.has(id)) continue;
    (novos ??= {})[id] = agora.toISOString();
  }
  if (novos) {
    eventos = { ...eventos, escada: { ...atuais, ...novos } };
    mudou = true;
  }
  return mudou ? eventos : null;
}
