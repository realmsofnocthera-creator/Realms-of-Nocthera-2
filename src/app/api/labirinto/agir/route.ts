import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { acaoDoLabirintoValida, agirNoLabirinto } from '@/server/labirinto';
import { MENSAGEM_DO_LABIRINTO } from '@/game/labirinto';
import { respostaDoLabirinto } from '@/server/rotaDoLabirinto';
import { limitarPorConta, limitarPorIp } from '@/server/rateLimit';

/** Uma ação na corrida: porta, bênção, mercador ou desistir. O servidor resolve a luta; o cliente nunca manda semente. */
export async function POST(req: NextRequest) {
  const limiteIp = limitarPorIp(req, 'combate');
  if (limiteIp) return limiteIp;
  return respostaDoLabirinto('agir no Labirinto', async () => {
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado. Faça login para entrar no Labirinto.' }, { status: 401 });
    const limiteConta = limitarPorConta(user.uid, 'combate');
    if (limiteConta) return limiteConta;
    const corpo = ((await req.json().catch(() => ({}))) ?? {}) as Record<string, unknown>;
    const acao = acaoDoLabirintoValida(corpo.acao);
    if (!acao) return NextResponse.json({ error: MENSAGEM_DO_LABIRINTO.acaoInvalida }, { status: 400 });
    return NextResponse.json(await agirNoLabirinto(user.uid, { andar: corpo.andar, acao }));
  });
}
