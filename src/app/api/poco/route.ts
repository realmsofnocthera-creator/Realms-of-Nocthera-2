import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { estadoDoPoco } from '@/server/poco';
import { respostaDoPoco } from '@/server/rotaDoPoco';
import { limitarPorIp } from '@/server/rateLimit';

/** Poço sem Fundo: o estado do jogador (bônus e ônus do dia, melhor do dia e a corrida em andamento). */
export async function GET(req: NextRequest) {
  const limiteIp = limitarPorIp(req, 'leitura');
  if (limiteIp) return limiteIp;
  return respostaDoPoco('ler o Poço', async () => {
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado. Faça login para entrar no Poço.' }, { status: 401 });
    return NextResponse.json(await estadoDoPoco(user.uid));
  });
}
