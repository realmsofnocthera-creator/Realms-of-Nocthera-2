import { NextResponse } from 'next/server';
import { ERROS_DE_REGRA_DO_POCO } from '@/server/poco';
import { respostaErroPersistencia } from '@/server/respostaErro';

/** Os erros do Poço: banco (503), personagem (404), regra (400) e o resto (500). */
export async function respostaDoPoco(rotulo: string, executar: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await executar();
  } catch (error) {
    const erroBanco = respostaErroPersistencia(error);
    if (erroBanco) return erroBanco;
    const message = error instanceof Error ? error.message : '';
    if (message.includes('Personagem não encontrado')) return NextResponse.json({ error: message }, { status: 404 });
    if (ERROS_DE_REGRA_DO_POCO.has(message)) return NextResponse.json({ error: message }, { status: 400 });
    return NextResponse.json({ error: `Ocorreu um erro interno ao ${rotulo}.` }, { status: 500 });
  }
}
