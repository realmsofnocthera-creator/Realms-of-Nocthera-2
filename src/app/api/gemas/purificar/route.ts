import { NextRequest } from 'next/server';
import { purificarGemasDoPersonagem } from '@/server/gemas';
import { rotaDeGemas } from '@/server/rotaDeGemas';

/** Gemas: purificar gemas brutas (1, 10 ou 50). */
export async function POST(req: NextRequest) {
  return rotaDeGemas(req, 'purificar gemas', (uid, corpo) => purificarGemasDoPersonagem(uid, { estado: corpo.estado, quantidade: corpo.quantidade }));
}
