import type { CharacterDocument } from '@/server/characterService';

/**
 * O que a resposta de /api/character/me diz sobre o jogador (ciclo de testes, 09/12/2026). Antes, a tela de login tratava
 * qualquer erro (manutenção, banco fora do ar, limite de pedidos) como "conta sem personagem" e abria a criação: quem já
 * tinha personagem achava que tinha perdido tudo.
 */
export type SituacaoDoPersonagem =
  | { tipo: 'personagem'; character: CharacterDocument }
  | { tipo: 'semPersonagem' }
  | { tipo: 'manutencao' }
  | { tipo: 'sancionada' }
  /** 401: o token foi revogado (logout em outro aparelho, novo login do painel) ou expirou; a sessão local tem de acabar. */
  | { tipo: 'semSessao' }
  | { tipo: 'indisponivel'; mensagem: string };

export const MENSAGEM_DE_PERSONAGEM_INDISPONIVEL = 'Não foi possível carregar seu personagem agora. Tente de novo em instantes.';

export async function lerSituacaoDoPersonagem(res: Pick<Response, 'ok' | 'status' | 'json'>): Promise<SituacaoDoPersonagem> {
  const corpo = (await res.json().catch(() => null)) as
    | { character?: CharacterDocument | null; manutencao?: boolean; contaSancionada?: boolean; error?: unknown }
    | null;
  if (res.ok) return corpo?.character ? { tipo: 'personagem', character: corpo.character } : { tipo: 'semPersonagem' };
  if (res.status === 503 && corpo?.manutencao === true) return { tipo: 'manutencao' };
  if (res.status === 403 && corpo?.contaSancionada === true) return { tipo: 'sancionada' };
  if (res.status === 401) return { tipo: 'semSessao' };
  const mensagem = typeof corpo?.error === 'string' && corpo.error.trim() ? corpo.error.trim() : MENSAGEM_DE_PERSONAGEM_INDISPONIVEL;
  return { tipo: 'indisponivel', mensagem };
}
