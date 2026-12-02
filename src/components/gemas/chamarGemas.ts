import type { CharacterDocument } from '@/server/characterService';
import type { GemaDoPersonagem } from '@/game/gemasPersonagem';

export interface RespostaDeGemasTela {
  character: CharacterDocument;
  gemas?: GemaDoPersonagem[];
  po?: number;
}

/** Chama uma rota de gemas e devolve a resposta (ou lança a mensagem de erro do servidor). */
export async function chamarGemas(rota: string, corpo: unknown, tokenFresco: () => Promise<string | null>): Promise<RespostaDeGemasTela> {
  const token = await tokenFresco();
  if (!token) throw new Error('Sessão expirada. Faça login de novo.');
  const res = await fetch(rota, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(corpo),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Não foi possível concluir.');
  return data as RespostaDeGemasTela;
}
