import { NextRequest } from 'next/server';
import { lapidarGemaDoPersonagem } from '@/server/gemas';
import { rotaDeGemas } from '@/server/rotaDeGemas';

/** Gemas: lapidar (relançar os bônus não travados). */
export async function POST(req: NextRequest) {
  return rotaDeGemas(req, 'lapidar a gema', (uid, corpo) => lapidarGemaDoPersonagem(uid, { gemaId: corpo.gemaId, travados: corpo.travados }));
}
