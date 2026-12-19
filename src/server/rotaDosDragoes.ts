import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { ERROS_DE_REGRA_DOS_DRAGOES } from '@/server/cacadaDosDragoes';
import { respostaErroPersistencia } from '@/server/respostaErro';
import { limitarPorConta, limitarPorIp } from '@/server/rateLimit';

/** Os erros das Caçadas dos Dragões: banco (503), personagem (404), regra e saldo (400) e o resto (500). */
export async function respostaDosDragoes(rotulo: string, executar: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await executar();
  } catch (error) {
    const erroBanco = respostaErroPersistencia(error);
    if (erroBanco) return erroBanco;
    const message = error instanceof Error ? error.message : '';
    if (message.includes('Personagem não encontrado')) return NextResponse.json({ error: message }, { status: 404 });
    if (ERROS_DE_REGRA_DOS_DRAGOES.has(message) || /insuficientes?\.?$/.test(message) || message.includes('Temporada 0')) return NextResponse.json({ error: message }, { status: 400 });
    return NextResponse.json({ error: `Ocorreu um erro interno ao ${rotulo}.` }, { status: 500 });
  }
}

/** Uma ação de escrita autenticada nas Caçadas: limite por IP e por conta, o uid e o corpo (JSON) já lidos. */
export async function acaoDosDragoes(req: NextRequest, rotulo: string, executar: (uid: string, corpo: Record<string, unknown>) => Promise<unknown>): Promise<NextResponse> {
  const limiteIp = limitarPorIp(req, 'escrita');
  if (limiteIp) return limiteIp;
  return respostaDosDragoes(rotulo, async () => {
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado. Faça login para caçar os Dragões.' }, { status: 401 });
    const limiteConta = limitarPorConta(user.uid, 'escrita');
    if (limiteConta) return limiteConta;
    const corpo = ((await req.json().catch(() => ({}))) ?? {}) as Record<string, unknown>;
    return NextResponse.json(await executar(user.uid, corpo));
  });
}
