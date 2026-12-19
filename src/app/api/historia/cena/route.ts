import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { respostaErroPersistencia } from '@/server/respostaErro';
import { limitarPorConta, limitarPorIp } from '@/server/rateLimit';
import { ErroDaHistoria, ErroSemPersonagemNaHistoria, mostrarCenaDaHistoria, respostasValidas } from '@/server/historia';

/**
 * Modo História: roda a cena até a próxima decisão, sem gravar nada. O navegador manda as respostas dadas até agora
 * e recebe só os passos já alcançados (os ramos e os efeitos ficam no servidor).
 */
export async function POST(req: NextRequest) {
  try {
    const limiteIp = limitarPorIp(req, 'leitura');
    if (limiteIp) return limiteIp;
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado. Faça login para jogar a história.' }, { status: 401 });
    const limiteConta = limitarPorConta(user.uid, 'leitura');
    if (limiteConta) return limiteConta;

    const body = await req.json().catch(() => ({}));
    const { cenaId, respostas = [] } = body ?? {};
    if (typeof cenaId !== 'string' || cenaId.length > 60 || !respostasValidas(respostas)) {
      return NextResponse.json({ error: 'Pedido inválido.' }, { status: 400 });
    }
    return NextResponse.json(await mostrarCenaDaHistoria(user.uid, cenaId, respostas), { status: 200 });
  } catch (error) {
    const erroBanco = respostaErroPersistencia(error);
    if (erroBanco) return erroBanco;
    if (error instanceof ErroDaHistoria) return NextResponse.json({ error: error.message }, { status: 400 });
    if (error instanceof ErroSemPersonagemNaHistoria) return NextResponse.json({ error: error.message }, { status: 404 });
    return NextResponse.json({ error: 'Ocorreu um erro interno na cena.' }, { status: 500 });
  }
}
