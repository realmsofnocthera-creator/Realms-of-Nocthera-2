import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { desequiparRuna } from '@/server/runas';
import { respostaDasRunas } from '@/server/rotaDasRunas';
import { limitarPorConta, limitarPorIp } from '@/server/rateLimit';

/** Tira a runa equipada de uma habilidade. */
export async function POST(req: NextRequest) {
  const limiteIp = limitarPorIp(req, 'escrita');
  if (limiteIp) return limiteIp;
  return respostaDasRunas('mexer nas runas', async () => {
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado. Faça login para mexer nas runas.' }, { status: 401 });
    const limiteConta = limitarPorConta(user.uid, 'escrita');
    if (limiteConta) return limiteConta;
    const corpo = ((await req.json().catch(() => ({}))) ?? {}) as Record<string, unknown>;
    return NextResponse.json(await desequiparRuna(user.uid, corpo.espaco));
  });
}
