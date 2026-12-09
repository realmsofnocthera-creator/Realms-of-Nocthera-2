import { NextRequest } from 'next/server';
import { redistribuirArvore } from '@/server/arvore';
import { rotaDaArvore } from '@/server/rotaDaArvore';

/** Árvore dos Caminhos: refazer a Árvore. */
export async function POST(req: NextRequest) {
  return rotaDaArvore(req, 'redistribuir a Árvore', (uid) => redistribuirArvore(uid));
}
