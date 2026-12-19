import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { estadoDaEscada, resgatarMarcoDaEscada } from '@/server/escada';
import { MENSAGENS_DE_EVENTOS } from '@/server/eventos';
import { acaoDosEventos, respostaDosEventos } from '@/server/rotaDosEventos';
import { limitarPorConta, limitarPorIp } from '@/server/rateLimit';

/** Escada do Crescimento: GET o estado (com `?marco=<id>` traz também o pódio do marco); POST `{acao: "resgatar", marco}`. */
export async function GET(req: NextRequest) {
  const limiteIp = limitarPorIp(req, 'leitura');
  if (limiteIp) return limiteIp;
  return respostaDosEventos('abrir a Escada do Crescimento', async () => {
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado. Faça login para ver os Eventos.' }, { status: 401 });
    const limiteConta = limitarPorConta(user.uid, 'leitura');
    if (limiteConta) return limiteConta;
    return NextResponse.json(await estadoDaEscada(user.uid, { marco: req.nextUrl.searchParams.get('marco') }));
  });
}

export async function POST(req: NextRequest) {
  return acaoDosEventos(req, 'usar a Escada do Crescimento', (uid, corpo) => {
    if (corpo.acao === 'resgatar') return resgatarMarcoDaEscada(uid, { marco: corpo.marco });
    throw new Error(MENSAGENS_DE_EVENTOS.acao);
  });
}
