import { beforeEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { POST as excluirRota } from '@/app/api/character/excluir-conta/route';
import { limparCacheRevogacao } from '@/server/auth';
import { createCharacter } from '@/server/characterService';
import { ErroDaConta, excluirMinhaConta } from '@/server/contaPropria';
import { enviarMensagem, limparCacheDoChat } from '@/server/chat';
import { DONOS_DO_PROJETO } from '@/server/mestre';
import { repositorio } from '@/server/persistencia';
import { chaveDoNome } from '@/server/persistencia/tipos';
import { resetCharacterStore } from '@/test/repositorioMemoria';
import { loginsRemovidos, tokenDeTeste } from '@/test/firebaseAdminMock';

const PONTOS = { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 };

describe('Excluir a própria conta (LGPD)', () => {
  beforeEach(async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    (DONOS_DO_PROJETO as string[]).length = 0;
    process.env.MESTRE_DONO_UIDS = 'dono1';
    resetCharacterStore();
    limparCacheRevogacao();
    limparCacheDoChat();
    await createCharacter('j1', { nome: 'Aldric', racaId: 'elfo', classeId: 'cavaleiro', pontos: PONTOS });
  });

  it('apaga o personagem, libera o nome e remove o login', async () => {
    expect(await excluirMinhaConta('j1', 'Aldric')).toEqual({ excluido: true, loginRemovido: true });
    expect(loginsRemovidos).toContain('j1');
    expect(await repositorio.lerPersonagem('j1')).toBeNull();
    expect(await repositorio.lerDonoDoNome(chaveDoNome('Aldric'))).toBeNull();
    await expect(createCharacter('j2', { nome: 'Aldric', racaId: 'elfo', classeId: 'cavaleiro', pontos: PONTOS })).resolves.toMatchObject({ nome: 'Aldric' });
  });

  it('as mensagens do chat saem junto', async () => {
    const { updateCharacter } = await import('@/server/characterService');
    await updateCharacter('j1', { nivel: 20 });
    await enviarMensagem('j1', 'global', 'oi pessoal', new Date('2026-12-16T15:00:00Z'));
    await excluirMinhaConta('j1', 'Aldric');
    limparCacheDoChat();
    const canal = await repositorio.lerCanalDoChat('global');
    expect(canal?.mensagens.some((m) => m.uid === 'j1') ?? false).toBe(false);
  });

  it('confirmação errada ou ausente: nada é apagado', async () => {
    await expect(excluirMinhaConta('j1', 'aldric')).rejects.toBeInstanceOf(ErroDaConta);
    await expect(excluirMinhaConta('j1', undefined)).rejects.toMatchObject({ status: 400 });
    expect(await repositorio.lerPersonagem('j1')).not.toBeNull();
  });

  it('quem tem papel no painel não exclui por aqui; sem personagem dá 404', async () => {
    await createCharacter('dono1', { nome: 'Chefe', racaId: 'elfo', classeId: 'cavaleiro', pontos: PONTOS });
    await expect(excluirMinhaConta('dono1', 'Chefe')).rejects.toMatchObject({ status: 403 });
    await expect(excluirMinhaConta('ninguem', 'X')).rejects.toMatchObject({ status: 404 });
  });

  it('rota: sem login 401; com login e o nome certo 200 (e só apaga a própria conta)', async () => {
    const req = (token: string | null, nome: string) => new NextRequest('http://t/api/character/excluir-conta', {
      method: 'POST',
      headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), 'content-type': 'application/json' },
      body: JSON.stringify({ confirmarNome: nome }),
    });
    expect((await excluirRota(req(null, 'Aldric'))).status).toBe(401);
    expect((await excluirRota(req(tokenDeTeste('j1'), 'Errado'))).status).toBe(400);
    expect((await excluirRota(req(tokenDeTeste('j1'), 'Aldric'))).status).toBe(200);
    expect(await repositorio.lerPersonagem('j1')).toBeNull();
  });
});
