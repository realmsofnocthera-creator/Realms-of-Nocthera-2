import { NextRequest } from 'next/server';
import { comprarGemaBruta } from '@/server/gemas';
import { rotaDeGemas } from '@/server/rotaDeGemas';

/** Gemas: comprar gemas brutas com Diamantes. */
export async function POST(req: NextRequest) {
  return rotaDeGemas(req, 'comprar gemas', (uid, corpo) => comprarGemaBruta(uid, { estado: corpo.estado, quantidade: corpo.quantidade }));
}
