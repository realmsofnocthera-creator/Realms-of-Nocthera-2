import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { agirNosAmigos, ErroDeAmigos, estadoDosAmigos, resumoDosAmigos } from '@/server/amigos';
import { descreverErro, registrarLog } from '@/server/log';
import { limitarPorConta, limitarPorIp } from '@/server/rateLimit';
import { respostaErroPersistencia } from '@/server/respostaErro';

function respostaDeErro(error: unknown, evento: string): NextResponse {
  const resposta = respostaErroPersistencia(error);
  if (resposta) return resposta;
  if (error instanceof ErroDeAmigos) return NextResponse.json({ error: error.message }, { status: error.status });
  if (error instanceof Error && error.message.includes('Personagem não encontrado')) return NextResponse.json({ error: error.message }, { status: 404 });
  registrarLog('ERROR', evento, descreverErro(error));
  return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 });
}

/** Os amigos do jogador (a lista, os pedidos e o que dá para fazer com cada um). Com ?resumo=1, só as contas para o botão do Hub. */
export async function GET(req: NextRequest) {
  try {
    const limiteIp = limitarPorIp(req, 'leitura');
    if (limiteIp) return limiteIp;
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado. Faça login para ver seus amigos.' }, { status: 401 });
    const limiteConta = limitarPorConta(user.uid, 'leitura');
    if (limiteConta) return limiteConta;
    if (req.nextUrl.searchParams.get('resumo') === '1') return NextResponse.json(await resumoDosAmigos(user.uid));
    return NextResponse.json(await estadoDosAmigos(user.uid));
  } catch (error) {
    return respostaDeErro(error, 'amigos.ler_falhou');
  }
}

/** Uma ação: { acao: pedir | aceitar | recusar | cancelar | remover | receberPedidos, nome?, ativo? }. Devolve a mensagem e o estado novo. */
export async function POST(req: NextRequest) {
  try {
    const limiteIp = limitarPorIp(req, 'escrita');
    if (limiteIp) return limiteIp;
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
    const limiteConta = limitarPorConta(user.uid, 'escrita');
    if (limiteConta) return limiteConta;
    const b = (await req.json().catch(() => ({}))) ?? {};
    const { mensagem } = await agirNosAmigos(user.uid, b.acao, { nome: b.nome, ativo: b.ativo });
    return NextResponse.json({ mensagem, estado: await estadoDosAmigos(user.uid) });
  } catch (error) {
    return respostaDeErro(error, 'amigos.acao_falhou');
  }
}
