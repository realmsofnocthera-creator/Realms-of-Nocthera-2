import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/server/auth';
import { ErroDaArena } from '@/server/arena';
import { atacarNaGuerra, ErroDeGuerra, estadoDaGuerra, inscreverGuilda, resgatarDaGuerra, retirarInscricao, verReplayDaGuerra } from '@/server/guerraDeGuilda';
import { descreverErro, registrarLog } from '@/server/log';
import { ipDaRequisicao, limitarPorConta, limitarPorIp } from '@/server/rateLimit';
import { respostaErroPersistencia } from '@/server/respostaErro';

function respostaDeErro(error: unknown, evento: string): NextResponse {
  const resposta = respostaErroPersistencia(error);
  if (resposta) return resposta;
  if (error instanceof ErroDeGuerra) return NextResponse.json({ error: error.message }, { status: error.status });
  if (error instanceof ErroDaArena) return NextResponse.json({ error: error.message }, { status: error.status });
  if (error instanceof Error && error.message.includes('Personagem não encontrado')) return NextResponse.json({ error: error.message }, { status: 404 });
  registrarLog('ERROR', evento, descreverErro(error));
  return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 });
}

/** A Sala de Guerra: a fase, os 8 Territórios, a inscrição, o placar e o resultado da última guerra. Com ?replay=<0-2>, o replay de um ataque meu. */
export async function GET(req: NextRequest) {
  try {
    const limiteIp = limitarPorIp(req, 'leitura');
    if (limiteIp) return limiteIp;
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado. Faça login para ver as Guerras.' }, { status: 401 });
    const limiteConta = limitarPorConta(user.uid, 'leitura');
    if (limiteConta) return limiteConta;
    const replay = req.nextUrl.searchParams.get('replay');
    if (replay !== null) return NextResponse.json(await verReplayDaGuerra(user.uid, Number(replay)));
    return NextResponse.json(await estadoDaGuerra(user.uid));
  } catch (error) {
    return respostaDeErro(error, 'guerra.ler_falhou');
  }
}

/** Uma ação: { acao: inscrever | retirar | atacar | resgatar, territorio?, alvo? }. Devolve a mensagem e o estado novo. */
export async function POST(req: NextRequest) {
  try {
    const limiteIp = limitarPorIp(req, 'escrita');
    if (limiteIp) return limiteIp;
    const user = await verifyAuthToken(req.headers.get('authorization'));
    if (!user) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
    const limiteConta = limitarPorConta(user.uid, 'escrita');
    if (limiteConta) return limiteConta;
    const b = (await req.json().catch(() => ({}))) ?? {};
    if (b.acao === 'inscrever') {
      const { mensagem } = await inscreverGuilda(user.uid, b.territorio);
      return NextResponse.json({ mensagem, estado: await estadoDaGuerra(user.uid) });
    }
    if (b.acao === 'retirar') {
      const { mensagem } = await retirarInscricao(user.uid);
      return NextResponse.json({ mensagem, estado: await estadoDaGuerra(user.uid) });
    }
    if (b.acao === 'atacar') {
      const r = await atacarNaGuerra(user.uid, b.alvo, ipDaRequisicao(req));
      return NextResponse.json({ ...r, estado: await estadoDaGuerra(user.uid) });
    }
    if (b.acao === 'resgatar') {
      const { mensagem } = await resgatarDaGuerra(user.uid);
      return NextResponse.json({ mensagem, estado: await estadoDaGuerra(user.uid) });
    }
    return NextResponse.json({ error: 'Ação desconhecida.' }, { status: 400 });
  } catch (error) {
    return respostaDeErro(error, 'guerra.acao_falhou');
  }
}
