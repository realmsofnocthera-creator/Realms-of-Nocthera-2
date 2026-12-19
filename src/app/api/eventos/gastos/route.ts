import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { MENSAGENS_DE_EVENTOS } from '@/server/eventos';
import { comprarNaLojaDeGastos, estadoDosGastos, resgatarFaixaDeGastos } from '@/server/gastos';
import { acaoDosEventos, respostaDosEventos } from '@/server/rotaDosEventos';
import { limitarPorConta, limitarPorIp } from '@/server/rateLimit';

/** Evento de Gastos: GET o estado do mês; POST `{acao: "faixa", reais}` ou `{acao: "loja", item, quantidade}`. */
export async function GET(req: NextRequest) {
  const limiteIp = limitarPorIp(req, 'leitura');
  if (limiteIp) return limiteIp;
  return respostaDosEventos('abrir o Evento de Gastos', async () => {
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado. Faça login para ver os Eventos.' }, { status: 401 });
    const limiteConta = limitarPorConta(user.uid, 'leitura');
    if (limiteConta) return limiteConta;
    return NextResponse.json(await estadoDosGastos(user.uid));
  });
}

export async function POST(req: NextRequest) {
  return acaoDosEventos(req, 'usar o Evento de Gastos', (uid, corpo) => {
    if (corpo.acao === 'faixa') return resgatarFaixaDeGastos(uid, { reais: corpo.reais });
    if (corpo.acao === 'loja') return comprarNaLojaDeGastos(uid, { item: corpo.item, quantidade: corpo.quantidade });
    throw new Error(MENSAGENS_DE_EVENTOS.acao);
  });
}
