import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { estadoDoLabirinto } from '@/server/labirinto';
import { respostaDoLabirinto } from '@/server/rotaDoLabirinto';
import { limitarPorIp } from '@/server/rateLimit';

/** Labirinto das Raízes: o estado do jogador (tentativas do dia, dificuldades vencidas e a corrida em andamento). */
export async function GET(req: NextRequest) {
  const limiteIp = limitarPorIp(req, 'leitura');
  if (limiteIp) return limiteIp;
  return respostaDoLabirinto('ler o Labirinto', async () => {
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado. Faça login para entrar no Labirinto.' }, { status: 401 });
    return NextResponse.json(await estadoDoLabirinto(user.uid));
  });
}
