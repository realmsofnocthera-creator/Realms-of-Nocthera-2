import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { respostaErroPersistencia } from '@/server/respostaErro';
import { limitarPorConta, limitarPorIp } from '@/server/rateLimit';
import { codigoDeConclusaoValido, concluirCenaDaHistoria, ErroDaHistoria, MENSAGEM_SEM_PERSONAGEM_NA_HISTORIA, respostasValidas } from '@/server/historia';

/**
 * Modo História: conclui a cena. O servidor roda a cena de novo a partir do estado salvo, confere o caminho,
 * aplica os efeitos e grava numa transação. O código de uso único torna o pedido idempotente.
 */
export async function POST(req: NextRequest) {
  try {
    const limiteIp = limitarPorIp(req, 'escrita');
    if (limiteIp) return limiteIp;
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado. Faça login para jogar a história.' }, { status: 401 });
    const limiteConta = limitarPorConta(user.uid, 'escrita');
    if (limiteConta) return limiteConta;

    const body = await req.json().catch(() => ({}));
    const { cenaId, respostas = [], codigo } = body ?? {};
    if (typeof cenaId !== 'string' || cenaId.length > 60 || !respostasValidas(respostas) || !codigoDeConclusaoValido(codigo)) {
      return NextResponse.json({ error: 'Pedido inválido.' }, { status: 400 });
    }
    return NextResponse.json(await concluirCenaDaHistoria(user.uid, cenaId, respostas, codigo), { status: 200 });
  } catch (error) {
    const erroBanco = respostaErroPersistencia(error);
    if (erroBanco) return erroBanco;
    if (error instanceof ErroDaHistoria) return NextResponse.json({ error: error.message }, { status: 400 });
    if (error instanceof Error && error.message === MENSAGEM_SEM_PERSONAGEM_NA_HISTORIA) return NextResponse.json({ error: error.message }, { status: 404 });
    return NextResponse.json({ error: 'Ocorreu um erro interno ao concluir a cena.' }, { status: 500 });
  }
}
