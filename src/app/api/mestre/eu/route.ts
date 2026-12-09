import { NextRequest, NextResponse } from 'next/server';
import { exigirSessaoRecente, identificar, papelDoUsuario, respostaErroMestre } from '@/server/mestre';
import { limitarPorConta, limitarPorIp } from '@/server/rateLimit';
import { DESCRICAO_DO_PAPEL, NOME_DO_PAPEL, permissoesDoPapel } from '@/rules/mestre';

/**
 * Quem sou eu no painel: o papel e as permissões, ou 403 com o uid (para o Dono configurar o ambiente). Com `?sondar=1` (o atalho do
 * Menu), quem não tem papel recebe 200 com `papel: null`.
 */
export async function GET(req: NextRequest) {
  try {
    const limiteIp = limitarPorIp(req, 'leitura');
    if (limiteIp) return limiteIp;
    const user = await identificar(req.headers.get('authorization'));
    const limiteConta = limitarPorConta(user.uid, 'leitura');
    if (limiteConta) return limiteConta;

    const papel = await papelDoUsuario(user.uid);
    if (!papel) {
      // o atalho do Menu só sonda: responder 403 a todo jogador comum enchia o console de erro (BUG-OBS-02)
      if (req.nextUrl.searchParams.get('sondar') === '1') return NextResponse.json({ papel: null });
      return NextResponse.json({ error: 'Acesso restrito aos Mestres.', uid: user.uid }, { status: 403 });
    }
    exigirSessaoRecente(user);
    return NextResponse.json({
      uid: user.uid,
      email: user.email,
      papel: papel.papel,
      nomeDoPapel: NOME_DO_PAPEL[papel.papel],
      descricao: DESCRICAO_DO_PAPEL[papel.papel],
      origem: papel.origem,
      permissoes: permissoesDoPapel(papel.papel),
    });
  } catch (error) {
    const resposta = respostaErroMestre(error);
    if (resposta) return resposta;
    return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 });
  }
}
