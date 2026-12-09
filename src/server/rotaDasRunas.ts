import { NextResponse } from 'next/server';
import { ERROS_DE_REGRA_DAS_RUNAS } from '@/server/runas';
import { respostaErroPersistencia } from '@/server/respostaErro';

export async function respostaDasRunas(rotulo: string, executar: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await executar();
  } catch (error) {
    const erroBanco = respostaErroPersistencia(error);
    if (erroBanco) return erroBanco;
    const message = error instanceof Error ? error.message : '';
    if (message.includes('Personagem não encontrado')) return NextResponse.json({ error: message }, { status: 404 });
    if (ERROS_DE_REGRA_DAS_RUNAS.has(message)) return NextResponse.json({ error: message }, { status: 400 });
    return NextResponse.json({ error: `Ocorreu um erro interno ao ${rotulo}.` }, { status: 500 });
  }
}
