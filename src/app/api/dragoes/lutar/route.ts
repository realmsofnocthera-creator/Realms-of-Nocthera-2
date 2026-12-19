import { NextRequest } from 'next/server';
import { lutarContraODragao } from '@/server/cacadaDosDragoes';
import { acaoDosDragoes } from '@/server/rotaDosDragoes';

/** Caçadas dos Dragões: uma luta contra o dragão (gasta 1 Entrada; a semente e o sorteio são do servidor). */
export async function POST(req: NextRequest) {
  return acaoDosDragoes(req, 'lutar contra o Dragão', (uid, corpo) => lutarContraODragao(uid, { dragao: corpo.dragao, estrela: corpo.estrela }));
}
