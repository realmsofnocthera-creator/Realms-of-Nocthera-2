import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { respostaErroPersistencia } from '@/server/respostaErro';
import { limitarPorConta, limitarPorIp } from '@/server/rateLimit';
import { ErroDaHistoria, recomecarHistoria } from '@/server/historia';

/**
 * Modo História: Novo Jogo+ (só depois do fim da campanha). A história volta ao prólogo; os verbetes, a conta das
 * campanhas e os finais já vistos ficam. Numa transação.
 */
export async function POST(req: NextRequest) {
  try {
    const limiteIp = limitarPorIp(req, 'escrita');
    if (limiteIp) return limiteIp;
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado. Faça login para jogar a história.' }, { status: 401 });
    const limiteConta = limitarPorConta(user.uid, 'escrita');
    if (limiteConta) return limiteConta;
    return NextResponse.json({ visao: await recomecarHistoria(user.uid) }, { status: 200 });
  } catch (error) {
    const erroBanco = respostaErroPersistencia(error);
    if (erroBanco) return erroBanco;
    if (error instanceof ErroDaHistoria) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ error: 'Ocorreu um erro interno ao recomeçar a história.' }, { status: 500 });
  }
}
