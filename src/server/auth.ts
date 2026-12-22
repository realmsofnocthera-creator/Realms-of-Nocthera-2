import { exigirJogoAberto } from '@/server/sistemasLeitura';
import { adminAuth } from '@/server/firebaseAdmin';
import { repositorio } from '@/server/persistencia';
import { exigirContaLivre } from '@/server/sancoes';

export interface AuthenticatedUser {
  uid: string;
  email: string;
  /** Quando o login foi feito (auth_time, em segundos). O painel do Mestre só aceita logins recentes (3.5.1.3). */
  loginEm: number;
  /** O e-mail do login foi confirmado (email_verified do Firebase). Obrigatório para o comércio (6.5-6). */
  emailVerificado: boolean;
}

/** Erro de quem tenta uma ação que pede e-mail confirmado (6.5-6). As rotas respondem 403. */
export class ErroEmailNaoVerificado extends Error {
  readonly status = 403;
  constructor() {
    super('Confirme o seu e-mail para usar o comércio. Procure a mensagem de confirmação na sua caixa de entrada.');
    this.name = 'ErroEmailNaoVerificado';
  }
}

/** Para as ações de comércio entre jogadores (6.5-6): só com o e-mail confirmado. */
export function exigirEmailVerificado(user: Pick<AuthenticatedUser, 'emailVerificado'>): void {
  if (!user.emailVerificado) throw new ErroEmailNaoVerificado();
}

/**
 * O e-mail está confirmado? O token só passa a dizer que sim quando é renovado (até 1 h depois da confirmação); se ele diz que não, vale o que
 * está no cadastro do Firebase agora. Se essa consulta falhar (API desativada), fica a resposta do token.
 */
export async function emailConfirmadoAgora(user: Pick<AuthenticatedUser, 'uid' | 'emailVerificado'>): Promise<boolean> {
  if (user.emailVerificado) return true;
  try {
    return (await adminAuth.getUser(user.uid)).emailVerified === true;
  } catch {
    return false;
  }
}

/**
 * Revogação de sessão por logout (0.5-A4), guardada no Firestore em revogacoes/{uid}.
 *
 * Por que não verifyIdToken(token, true): essa checagem consulta a API de login do Firebase
 * (Identity Toolkit) a cada requisição. Em ambientes em que a conta de serviço pertence a
 * outro projeto (caso do AI Studio) essa API pode estar desativada no projeto da conta e o
 * Admin SDK devolve auth/internal-error. Guardar o instante do logout no Firestore funciona
 * em qualquer ambiente, evita uma chamada de rede por requisição e dá a mesma garantia:
 * um token é recusado se o login que o originou (auth_time) é anterior ao último logout.
 * O auth_time não muda quando o token é renovado, então renovar um login revogado não ajuda;
 * um login novo tem auth_time maior e volta a valer.
 *
 * Limites conhecidos: com várias instâncias, o logout feito em uma pode levar até
 * TTL_CACHE_REVOGACAO_MS para valer nas outras (cache em memória); e, como na checagem
 * antiga, conta desativada no console só deixa de valer quando o token (1 h) expira.
 */
export const TTL_CACHE_REVOGACAO_MS = 30_000;
const MAX_ENTRADAS_CACHE = 10_000;
const cacheRevogacao = new Map<string, { valor: number | null; expiraEm: number }>();

/** Só para testes: esquece o cache de revogações. */
export function limparCacheRevogacao(): void {
  cacheRevogacao.clear();
}

function guardarNoCache(uid: string, valor: number | null): void {
  if (cacheRevogacao.size >= MAX_ENTRADAS_CACHE) {
    cacheRevogacao.clear();
  }
  cacheRevogacao.set(uid, { valor, expiraEm: Date.now() + TTL_CACHE_REVOGACAO_MS });
}

async function instanteDaRevogacao(uid: string): Promise<number | null> {
  const emCache = cacheRevogacao.get(uid);
  if (emCache && emCache.expiraEm > Date.now()) {
    return emCache.valor;
  }
  const valor = await repositorio.lerRevogacaoSessoes(uid);
  guardarNoCache(uid, valor);
  return valor;
}

/**
 * Valida o ID Token do Firebase Auth recebido no cabeçalho Authorization: Bearer <token>.
 *
 * O firebase-admin confere a assinatura do Google, o projeto (aud/iss) e a expiração (exp),
 * sem nenhuma chamada à API de login. Depois o token é comparado com o último logout do
 * usuário e a conta é conferida contra suspensão e banimento. Se o Firestore falhar, lança
 * ErroPersistencia (as rotas respondem 503); conta sancionada lança ErroContaSancionada (403).
 */
export async function verifyAuthToken(authHeader: string | null): Promise<AuthenticatedUser | null> {
  return verificarLogin(authHeader, true);
}

/**
 * Como verifyAuthToken, mas deixa passar a conta suspensa ou banida: só para a apelação (6.5-7), que é justamente o
 * que o jogador sancionado pode fazer.
 */
export async function verificarLoginDaApelacao(authHeader: string | null): Promise<AuthenticatedUser | null> {
  return verificarLogin(authHeader, false);
}

async function verificarLogin(authHeader: string | null, exigirSemSancao: boolean): Promise<AuthenticatedUser | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const idToken = authHeader.substring('Bearer '.length).trim();
  if (!idToken) {
    return null;
  }

  let decoded: { uid: string; email?: string; auth_time?: number; email_verified?: boolean };
  try {
    decoded = await adminAuth.verifyIdToken(idToken);
  } catch {
    return null;
  }

  const revogadoEm = await instanteDaRevogacao(decoded.uid);
  const loginEm = typeof decoded.auth_time === 'number' ? decoded.auth_time : 0;
  if (revogadoEm !== null && loginEm <= revogadoEm) {
    return null;
  }

  // Conta suspensa ou banida (3.5.4.3): lança ErroContaSancionada, que as rotas respondem com 403
  if (exigirSemSancao) await exigirContaLivre(decoded.uid);

  // Manutenção (3.5.5.2): lança ErroManutencao (503) para quem não tem papel no painel
  await exigirJogoAberto(decoded.uid);

  return { uid: decoded.uid, email: decoded.email || '', loginEm, emailVerificado: decoded.email_verified === true };
}

/**
 * Invalida todas as sessões do usuário no servidor (logout): tokens de logins anteriores a
 * este instante passam a ser recusados por verifyAuthToken.
 */
export async function revokeUserSessions(uid: string): Promise<void> {
  const revogadoEm = Math.floor(Date.now() / 1000);
  await repositorio.gravarRevogacaoSessoes(uid, revogadoEm);
  guardarNoCache(uid, revogadoEm);
}
