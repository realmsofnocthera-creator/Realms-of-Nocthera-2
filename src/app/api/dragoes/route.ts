import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { estadoDosDragoes } from '@/server/cacadaDosDragoes';
import { respostaDosDragoes } from '@/server/rotaDosDragoes';
import { limitarPorIp } from '@/server/rateLimit';

/** Caçadas dos Dragões: o estado do jogador (Entradas, dificuldades, Varredura e garantia). */
export async function GET(req: NextRequest) {
  const limiteIp = limitarPorIp(req, 'leitura');
  if (limiteIp) return limiteIp;
  return respostaDosDragoes('ler as Caçadas dos Dragões', async () => {
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado. Faça login para caçar os Dragões.' }, { status: 401 });
    return NextResponse.json(await estadoDosDragoes(user.uid));
  });
}
