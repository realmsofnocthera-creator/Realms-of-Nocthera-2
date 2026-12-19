import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { ErroDaConta, excluirMinhaConta } from '@/server/contaPropria';
import { descreverErro, registrarLog } from '@/server/log';
import { limitarPorConta, limitarPorIp } from '@/server/rateLimit';
import { respostaErroPersistencia } from '@/server/respostaErro';

/** O jogador exclui a própria conta: { confirmarNome }. Não tem volta. */
export async function POST(req: NextRequest) {
  try {
    const limiteIp = limitarPorIp(req, 'escrita');
    if (limiteIp) return limiteIp;
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
    const limiteConta = limitarPorConta(user.uid, 'escrita');
    if (limiteConta) return limiteConta;
    const b = (await req.json().catch(() => ({}))) ?? {};
    return NextResponse.json(await excluirMinhaConta(user.uid, b.confirmarNome));
  } catch (error) {
    if (error instanceof ErroDaConta) return NextResponse.json({ error: error.message }, { status: error.status });
    const resposta = respostaErroPersistencia(error);
    if (resposta) return resposta;
    registrarLog('ERROR', 'conta.excluir_falhou', descreverErro(error));
    return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 });
  }
}
