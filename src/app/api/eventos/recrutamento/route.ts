import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { MENSAGENS_DE_EVENTOS } from '@/server/eventos';
import { estadoDoRecrutamento, resgatarMarcoDoRecrutamento, resgatarPodioDoRecrutamento, usarCodigoDeRecrutamento } from '@/server/recrutamento';
import { acaoDosEventos, respostaDosEventos } from '@/server/rotaDosEventos';
import { limitarPorConta, limitarPorIp } from '@/server/rateLimit';

/** Recrutamento: GET abre (cria o código e mostra o pódio); POST `{acao: "usar"|"marco"|"podio", ...}`. */
export async function GET(req: NextRequest) {
  const limiteIp = limitarPorIp(req, 'leitura');
  if (limiteIp) return limiteIp;
  return respostaDosEventos('abrir o Recrutamento', async () => {
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado. Faça login para ver os Eventos.' }, { status: 401 });
    const limiteConta = limitarPorConta(user.uid, 'leitura');
    if (limiteConta) return limiteConta;
    return NextResponse.json(await estadoDoRecrutamento(user.uid));
  });
}

export async function POST(req: NextRequest) {
  return acaoDosEventos(req, 'usar o Recrutamento', (uid, corpo) => {
    if (corpo.acao === 'usar') return usarCodigoDeRecrutamento(uid, { codigo: corpo.codigo });
    if (corpo.acao === 'marco') return resgatarMarcoDoRecrutamento(uid, { recrutados: corpo.recrutados });
    if (corpo.acao === 'podio') return resgatarPodioDoRecrutamento(uid);
    throw new Error(MENSAGENS_DE_EVENTOS.acao);
  });
}
