import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { iniciarPoco } from '@/server/poco';
import { respostaDoPoco } from '@/server/rotaDoPoco';
import { limitarPorConta, limitarPorIp } from '@/server/rateLimit';

/** Começa uma corrida do Poço (tentativas ilimitadas; vale a melhor do dia). */
export async function POST(req: NextRequest) {
  const limiteIp = limitarPorIp(req, 'escrita');
  if (limiteIp) return limiteIp;
  return respostaDoPoco('entrar no Poço', async () => {
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado. Faça login para entrar no Poço.' }, { status: 401 });
    const limiteConta = limitarPorConta(user.uid, 'escrita');
    if (limiteConta) return limiteConta;
    return NextResponse.json(await iniciarPoco(user.uid));
  });
}
