import { describe, it, expect } from 'vitest';
import { lerSituacaoDoPersonagem, MENSAGEM_DE_PERSONAGEM_INDISPONIVEL } from '@/lib/respostaDoPersonagem';

const resposta = (status: number, corpo: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => corpo });

/** BUG-LOGIN-01 (ciclo de testes, 09/12/2026): erro do servidor não pode virar "conta sem personagem". */
describe('situação do personagem a partir de /api/character/me', () => {
  it('200 com personagem e 200 sem personagem', async () => {
    expect((await lerSituacaoDoPersonagem(resposta(200, { character: { nome: 'K' } }))).tipo).toBe('personagem');
    expect(await lerSituacaoDoPersonagem(resposta(200, { character: null }))).toEqual({ tipo: 'semPersonagem' });
  });

  it('503 da manutenção vai para a manutenção, não para a criação', async () => {
    expect(await lerSituacaoDoPersonagem(resposta(503, { error: 'FIM DO BETA!', manutencao: true }))).toEqual({ tipo: 'manutencao' });
  });

  it('403 de conta sancionada', async () => {
    expect(await lerSituacaoDoPersonagem(resposta(403, { contaSancionada: true }))).toEqual({ tipo: 'sancionada' });
  });

  it('401 (token revogado em outra sessão) encerra a sessão, não abre a criação', async () => {
    expect(await lerSituacaoDoPersonagem(resposta(401, { error: 'Não autorizado. Faça login para acessar seus dados.' }))).toEqual({ tipo: 'semSessao' });
  });

  it('503 do banco, 429 e 500 são "indisponível" (com a mensagem do servidor ou a padrão)', async () => {
    expect(await lerSituacaoDoPersonagem(resposta(503, { error: 'Banco indisponível.' }))).toEqual({ tipo: 'indisponivel', mensagem: 'Banco indisponível.' });
    expect((await lerSituacaoDoPersonagem(resposta(429, null))).tipo).toBe('indisponivel');
    expect(await lerSituacaoDoPersonagem({ ok: false, status: 500, json: async () => { throw new Error('html'); } })).toEqual({ tipo: 'indisponivel', mensagem: MENSAGEM_DE_PERSONAGEM_INDISPONIVEL });
  });
});
