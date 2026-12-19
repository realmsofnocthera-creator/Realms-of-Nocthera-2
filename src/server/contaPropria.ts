import { donosDoAmbiente, papelDoUsuario } from '@/server/mestre';
import { adminAuth } from '@/server/firebaseAdmin';
import { apagarMensagensDoJogador } from '@/server/chat';
import { tirarDaGuildaAntesDeExcluir } from '@/server/guildas';
import { registrarLog } from '@/server/log';
import { repositorio } from '@/server/persistencia';
import { chaveDoNome } from '@/server/persistencia/tipos';
import { sancaoDocumentoVazio } from '@/rules/sancoes';
import { atualizarCacheDeSancao } from '@/server/sancoes';

export class ErroDaConta extends Error {
  constructor(message: string, public readonly status = 400) {
    super(message);
    this.name = 'ErroDaConta';
  }
}

export interface ResultadoDaExclusaoPropria {
  excluido: true;
  /** O login também foi removido; false se a API falhou (o jogador some do jogo do mesmo jeito). */
  loginRemovido: boolean;
}

/**
 * O jogador exclui a própria conta (LGPD): personagem, reserva do nome, transações, sanção e mensagens do chat saem, a pessoa sai da guilda
 * (a liderança passa adiante) e o login é removido. Só vale digitando o nome do personagem. Contas com papel no painel do Mestre não se
 * excluem por aqui. Os registros de compras ficam no Mercado Pago (que os guarda por obrigação fiscal); excluir não devolve dinheiro.
 */
export async function excluirMinhaConta(uid: string, confirmarNome: unknown): Promise<ResultadoDaExclusaoPropria> {
  if (donosDoAmbiente().has(uid) || (await papelDoUsuario(uid))) {
    throw new ErroDaConta('Contas com papel no painel do jogo não podem ser excluídas por aqui. Fale com o suporte.', 403);
  }
  const personagem = await repositorio.lerPersonagem(uid);
  if (!personagem) throw new ErroDaConta('Personagem não encontrado.', 404);
  if (typeof confirmarNome !== 'string' || confirmarNome.trim() !== personagem.nome) {
    throw new ErroDaConta('Confirmação incorreta: digite o nome do personagem exatamente como ele é.');
  }
  await tirarDaGuildaAntesDeExcluir(uid);
  await apagarMensagensDoJogador(uid, personagem.guildaId);
  await repositorio.excluirDadosDoJogador(uid, chaveDoNome(personagem.nome));
  atualizarCacheDeSancao(sancaoDocumentoVazio(uid));
  let loginRemovido = true;
  try {
    await adminAuth.deleteUser(uid);
  } catch (error) {
    if ((error as { code?: string })?.code !== 'auth/user-not-found') {
      loginRemovido = false;
      registrarLog('WARNING', 'conta.excluir_login_falhou', { codigo: (error as { code?: string })?.code ?? 'desconhecido' });
    }
  }
  registrarLog('INFO', 'conta.excluida_pelo_jogador', { loginRemovido });
  return { excluido: true, loginRemovido };
}
