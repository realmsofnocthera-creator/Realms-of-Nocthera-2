import { NextRequest } from 'next/server';
import { resgatarCrescimento } from '@/server/eventos';
import { acaoDosEventos } from '@/server/rotaDosEventos';

/** Evento de Crescimento: resgata a missão de um dia (`dia` 1 a 7) ou a recompensa final (`dia: "final"`). */
export async function POST(req: NextRequest) {
  return acaoDosEventos(req, 'resgatar a recompensa', (uid, corpo) => resgatarCrescimento(uid, { evento: corpo.evento, dia: corpo.dia }));
}
