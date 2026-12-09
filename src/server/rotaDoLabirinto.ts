import { NextResponse } from 'next/server';
import { ERROS_DE_REGRA_DO_LABIRINTO } from '@/server/labirinto';
import { respostaErroPersistencia } from '@/server/respostaErro';
import { descreverErro, registrarLog } from '@/server/log';

/** Os erros do Labirinto: banco (503), personagem (404), regra e saldo (400) e o resto (500). */
export async function respostaDoLabirinto(rotulo: string, executar: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await executar();
  } catch (error) {
    const erroBanco = respostaErroPersistencia(error);
    if (erroBanco) return erroBanco;
    const message = error instanceof Error ? error.message : '';
    if (message.includes('Personagem não encontrado')) return NextResponse.json({ error: message }, { status: 404 });
    if (ERROS_DE_REGRA_DO_LABIRINTO.has(message) || /insuficientes?\.?$/.test(message)) return NextResponse.json({ error: message }, { status: 400 });
    registrarLog('ERROR', 'labirinto.erro_interno', { rotulo, ...descreverErro(error) });
    return NextResponse.json({ error: `Ocorreu um erro interno ao ${rotulo}.` }, { status: 500 });
  }
}
