import { NextRequest } from 'next/server';
import { trocarFragmentos } from '@/server/cacadaDosDragoes';
import { acaoDosDragoes } from '@/server/rotaDosDragoes';

/** Caçadas dos Dragões: troca Fragmentos por materiais de Comum a Épico. */
export async function POST(req: NextRequest) {
  return acaoDosDragoes(req, 'trocar Fragmentos', (uid, corpo) => trocarFragmentos(uid, { materialId: corpo.materialId, quantidade: corpo.quantidade }));
}
