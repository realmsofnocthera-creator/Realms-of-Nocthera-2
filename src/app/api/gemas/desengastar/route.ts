import { NextRequest } from 'next/server';
import { desengastarGemaDoEquipamento } from '@/server/gemas';
import { rotaDeGemas } from '@/server/rotaDeGemas';

/** Gemas: tirar uma gema do equipamento. */
export async function POST(req: NextRequest) {
  return rotaDeGemas(req, 'tirar a gema', (uid, corpo) => desengastarGemaDoEquipamento(uid, { item: corpo.item, gemaId: corpo.gemaId }));
}
