import { NextRequest } from 'next/server';
import { engastarGemaNoEquipamento } from '@/server/gemas';
import { rotaDeGemas } from '@/server/rotaDeGemas';

/** Gemas: engastar uma gema. */
export async function POST(req: NextRequest) {
  return rotaDeGemas(req, 'engastar a gema', (uid, corpo) => engastarGemaNoEquipamento(uid, { item: corpo.item, gemaId: corpo.gemaId }));
}
