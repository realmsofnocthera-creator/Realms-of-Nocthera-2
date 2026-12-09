import { NextRequest } from 'next/server';
import { abrirNoDaArvore } from '@/server/arvore';
import { rotaDaArvore } from '@/server/rotaDaArvore';

/** Árvore dos Caminhos: abrir um nó. */
export async function POST(req: NextRequest) {
  return rotaDaArvore(req, 'abrir o nó', (uid, corpo) => abrirNoDaArvore(uid, { noId: corpo.noId, opcao: corpo.opcao }));
}
