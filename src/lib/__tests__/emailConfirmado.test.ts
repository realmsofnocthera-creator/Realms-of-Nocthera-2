import { describe, expect, it, vi } from 'vitest';
import { atualizarConfirmacaoDoEmail } from '../emailConfirmado';

function usuario(noToken: boolean, noFirebase: boolean, falha = false) {
  const u = {
    emailVerified: noToken,
    getIdTokenResult: vi.fn(async () => ({ claims: { email_verified: noToken } })),
    reload: vi.fn(async () => { if (falha) throw new Error('sem rede'); u.emailVerified = noFirebase; }),
    getIdToken: vi.fn(async () => 't'),
  };
  return u;
}
const testar = (u: ReturnType<typeof usuario>) => atualizarConfirmacaoDoEmail(u as never);

describe('atualizarConfirmacaoDoEmail', () => {
  it('quem confirmou com o jogo aberto recebe um token novo na hora', async () => {
    const u = usuario(false, true);
    expect(await testar(u)).toBe(true);
    expect(u.getIdToken).toHaveBeenCalledWith(true);
  });
  it('token já confirmado não consulta de novo; e quem não confirmou continua sem', async () => {
    const ok = usuario(true, true);
    expect(await testar(ok)).toBe(true);
    expect(ok.reload).not.toHaveBeenCalled();
    const nao = usuario(false, false);
    expect(await testar(nao)).toBe(false);
    expect(nao.getIdToken).not.toHaveBeenCalled();
  });
  it('sem conexão ou sem login não quebra', async () => {
    expect(await testar(usuario(false, true, true))).toBe(false);
    expect(await atualizarConfirmacaoDoEmail(null)).toBe(false);
  });
});
