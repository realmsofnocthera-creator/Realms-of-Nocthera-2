import type { CharacterDocument } from '@/server/characterService';
import { TEXTOS_DA_ARVORE as T } from '@/rules/textosDaArvore';

export interface RespostaDaArvoreTela {
  character: CharacterDocument;
  devolvidos?: Record<string, number>;
}

/** Chama uma rota da Árvore e devolve a resposta (ou lança a mensagem de erro do servidor). */
export async function chamarArvore(rota: string, corpo: unknown, tokenFresco: () => Promise<string | null>): Promise<RespostaDaArvoreTela> {
  const token = await tokenFresco();
  if (!token) throw new Error(T.sessaoExpirada);
  const res = await fetch(rota, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(corpo) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || T.falha);
  return data as RespostaDaArvoreTela;
}
