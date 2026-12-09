import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { acaoDoPocoValida, agirNoPoco } from '@/server/poco';
import { MENSAGEM_DO_POCO } from '@/game/poco';
import { respostaDoPoco } from '@/server/rotaDoPoco';
import { limitarPorConta, limitarPorIp } from '@/server/rateLimit';

/** Uma ação na corrida: lutar, escolher a carta ou desistir. O servidor resolve a luta; o cliente nunca manda semente. */
export async function POST(req: NextRequest) {
  const limiteIp = limitarPorIp(req, 'combate');
  if (limiteIp) return limiteIp;
  return respostaDoPoco('agir no Poço', async () => {
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado. Faça login para entrar no Poço.' }, { status: 401 });
    const limiteConta = limitarPorConta(user.uid, 'combate');
    if (limiteConta) return limiteConta;
    const corpo = ((await req.json().catch(() => ({}))) ?? {}) as Record<string, unknown>;
    const acao = acaoDoPocoValida(corpo.acao);
    if (!acao) return NextResponse.json({ error: MENSAGEM_DO_POCO.acaoInvalida }, { status: 400 });
    return NextResponse.json(await agirNoPoco(user.uid, { inimigos: corpo.inimigos, acao }));
  });
}
