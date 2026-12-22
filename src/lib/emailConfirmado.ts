import type { User } from 'firebase/auth';

/**
 * O login guarda se o e-mail foi confirmado, mas essa informação fica parada no aparelho até o token vencer (cerca de 1 h): quem confirma com
 * o jogo aberto continua "sem confirmação". Aqui o Firebase é consultado de novo e, se o e-mail já foi confirmado, o token é trocado.
 * Devolve se o e-mail está confirmado; sem internet, devolve o que o aparelho já sabia.
 */
export async function atualizarConfirmacaoDoEmail(usuario: Pick<User, 'emailVerified' | 'reload' | 'getIdToken' | 'getIdTokenResult'> | null | undefined): Promise<boolean> {
  if (!usuario) return false;
  try {
    if ((await usuario.getIdTokenResult()).claims.email_verified === true) return true;
    await usuario.reload();
    if (usuario.emailVerified) await usuario.getIdToken(true);
  } catch {
    // sem conexão: fica o que já se sabia
  }
  return usuario.emailVerified;
}
