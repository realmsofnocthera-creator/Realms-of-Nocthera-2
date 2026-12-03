import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { iniciarLabirinto } from '@/server/labirinto';
import { respostaDoLabirinto } from '@/server/rotaDoLabirinto';
import { limitarPorConta, limitarPorIp } from '@/server/rateLimit';

/** Começa uma corrida do Labirinto (a tentativa extra com Diamantes vem em `comDiamantes`). */
export async function POST(req: NextRequest) {
  const limiteIp = limitarPorIp(req, 'escrita');
  if (limiteIp) return limiteIp;
  return respostaDoLabirinto('entrar no Labirinto', async () => {
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado. Faça login para entrar no Labirinto.' }, { status: 401 });
    const limiteConta = limitarPorConta(user.uid, 'escrita');
    if (limiteConta) return limiteConta;
    const corpo = ((await req.json().catch(() => ({}))) ?? {}) as Record<string, unknown>;
    return NextResponse.json(await iniciarLabirinto(user.uid, { dificuldade: corpo.dificuldade, comDiamantes: corpo.comDiamantes }));
  });
}
