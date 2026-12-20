/**
 * Lê /api/character/me com novas tentativas. Um 429 (limite por IP) ou um erro 5xx não significa "sem personagem":
 * sem isso, o jogador via a tela de criação de novo e batia no "nome já existe" (relato de 19/12/2026).
 * Devolve a última resposta (ok ou não) ou null se a rede falhou em todas as tentativas.
 */
const TENTATIVAS = 4;

export async function buscarMeuPersonagem(token: string): Promise<Response | null> {
  let ultima: Response | null = null;
  for (let i = 0; i < TENTATIVAS; i++) {
    try {
      ultima = await fetch('/api/character/me', { headers: { Authorization: `Bearer ${token}` } });
      // 503 é a tela de manutenção: não se repete
      if (ultima.status !== 429 && (ultima.status < 500 || ultima.status === 503)) return ultima;
    } catch {
      ultima = null;
    }
    if (i < TENTATIVAS - 1) {
      const espera = Number(ultima?.headers.get('Retry-After'));
      await new Promise((r) => setTimeout(r, Math.min(Number.isFinite(espera) && espera > 0 ? espera * 1000 : 1200 * (i + 1), 5000)));
    }
  }
  return ultima;
}
