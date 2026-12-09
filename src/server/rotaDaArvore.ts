import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { ERROS_DE_REGRA_DA_ARVORE, type RespostaDaArvore } from '@/server/arvore';
import { respostaErroPersistencia } from '@/server/respostaErro';
import { limitarPorConta, limitarPorIp } from '@/server/rateLimit';

/** O miolo comum das rotas da Árvore: limite, login, corpo, erros de regra (400) e de banco (503). */
export async function rotaDaArvore(req: NextRequest, rotulo: string, executar: (uid: string, corpo: Record<string, unknown>) => Promise<RespostaDaArvore>): Promise<NextResponse> {
  try {
    const limiteIp = limitarPorIp(req, 'escrita');
    if (limiteIp) return limiteIp;
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: `Não autorizado. Faça login para ${rotulo}.` }, { status: 401 });
    const limiteConta = limitarPorConta(user.uid, 'escrita');
    if (limiteConta) return limiteConta;
    const corpo = (await req.json().catch(() => ({}))) ?? {};
    const resposta = await executar(user.uid, corpo as Record<string, unknown>);
    return NextResponse.json(resposta, { status: 200 });
  } catch (error) {
    const erroBanco = respostaErroPersistencia(error);
    if (erroBanco) return erroBanco;
    const message = error instanceof Error ? error.message : '';
    if (message.includes('Personagem não encontrado')) return NextResponse.json({ error: message }, { status: 404 });
    if (ERROS_DE_REGRA_DA_ARVORE.has(message) || /insuficientes?$/.test(message)) return NextResponse.json({ error: message }, { status: 400 });
    return NextResponse.json({ error: `Ocorreu um erro interno ao ${rotulo}.` }, { status: 500 });
  }
}
