import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { estadoDosEventos } from '@/server/eventos';
import { respostaDosEventos } from '@/server/rotaDosEventos';
import { limitarPorIp } from '@/server/rateLimit';

/** Eventos: o estado do jogador (quais eventos aparecem, o Crescimento e o Seguir). */
export async function GET(req: NextRequest) {
  const limiteIp = limitarPorIp(req, 'leitura');
  if (limiteIp) return limiteIp;
  return respostaDosEventos('ler os Eventos', async () => {
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado. Faça login para ver os Eventos.' }, { status: 401 });
    return NextResponse.json(await estadoDosEventos(user.uid));
  });
}
