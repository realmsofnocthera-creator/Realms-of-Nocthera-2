import { NextRequest } from 'next/server';
import { derreterGemasDoPersonagem } from '@/server/gemas';
import { rotaDeGemas } from '@/server/rotaDeGemas';

/** Gemas: derreter gemas em Pó Prismático. */
export async function POST(req: NextRequest) {
  return rotaDeGemas(req, 'derreter gemas', (uid, corpo) => derreterGemasDoPersonagem(uid, corpo.ids));
}
