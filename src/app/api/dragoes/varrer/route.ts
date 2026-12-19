import { NextRequest } from 'next/server';
import { varrerODragao } from '@/server/cacadaDosDragoes';
import { acaoDosDragoes } from '@/server/rotaDosDragoes';

/** Caçadas dos Dragões: Varredura (várias lutas sem replay, 1 Entrada cada). */
export async function POST(req: NextRequest) {
  return acaoDosDragoes(req, 'varrer o Dragão', (uid, corpo) => varrerODragao(uid, { dragao: corpo.dragao, estrela: corpo.estrela, vezes: corpo.vezes }));
}
