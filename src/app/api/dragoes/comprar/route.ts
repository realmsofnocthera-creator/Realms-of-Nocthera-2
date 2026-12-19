import { NextRequest } from 'next/server';
import { comprarEntradasDosDragoes } from '@/server/cacadaDosDragoes';
import { acaoDosDragoes } from '@/server/rotaDosDragoes';

/** Caçadas dos Dragões: compra Entradas com Diamantes (até 30 por dia). */
export async function POST(req: NextRequest) {
  return acaoDosDragoes(req, 'comprar Entradas', (uid, corpo) => comprarEntradasDosDragoes(uid, { quantidade: corpo.quantidade }));
}
