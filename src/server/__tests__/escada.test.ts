import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createCharacter, getCharacterByUid, salvarPersonagem, updateCharacter } from '@/server/characterService';
import { estadoDaEscada, resgatarMarcoDaEscada } from '@/server/escada';
import { MENSAGENS_DE_EVENTOS } from '@/server/eventos';
import { repositorio } from '@/server/persistencia';
import { limparCacheDeSistemas } from '@/server/sistemasLeitura';
import { resetCharacterStore } from '@/test/repositorioMemoria';

const AGORA = new Date('2026-12-25T12:00:00Z');

async function criar(uid: string, nome: string) {
  await createCharacter(uid, { nome, racaId: 'elfo', classeId: 'cavaleiro', pontos: { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 } });
}

/** Sobe o nível pelo caminho real (salvarPersonagem), na hora combinada: é assim que o carimbo nasce. */
async function subirNivel(uid: string, nivel: number, quando: string) {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(quando) });
  try {
    await repositorio.executarTransacao('teste:nivel', async (ctx) => {
      const { carregarPersonagem } = await import('@/server/characterService');
      const c = await carregarPersonagem(ctx, uid);
      salvarPersonagem(ctx, c, { nivel });
    });
  } finally {
    vi.useRealTimers();
  }
}

describe('Escada do Crescimento (servidor)', () => {
  beforeEach(() => {
    resetCharacterStore();
    limparCacheDeSistemas();
  });

  it('a corrida vale pela hora em que o marco foi atingido; o prêmio vem da posição e sai uma vez', async () => {
    await criar('e1', 'Primeiro');
    await criar('e2', 'Segundo');
    await criar('e3', 'Terceiro');
    await subirNivel('e2', 10, '2026-12-20T10:00:00Z');
    await subirNivel('e1', 10, '2026-12-20T09:00:00Z');
    await subirNivel('e3', 10, '2026-12-20T11:00:00Z');

    const r1 = await estadoDaEscada('e1', { marco: 'nivel_10' }, AGORA);
    expect(r1.podio?.entradas.map((e) => e.nome)).toEqual(['Primeiro', 'Segundo', 'Terceiro']);
    expect(r1.podio?.meu).toMatchObject({ posicao: 1, premio: 100, resgatado: false });
    expect((await estadoDaEscada('e3', { marco: 'nivel_10' }, AGORA)).podio?.meu).toMatchObject({ posicao: 3, premio: 30 });

    const antes = (await getCharacterByUid('e2'))!.diamantes ?? 0;
    const r2 = await resgatarMarcoDaEscada('e2', { marco: 'nivel_10' }, AGORA);
    expect(r2.character.diamantes).toBe(antes + 60);
    expect(r2.podio?.meu?.resgatado).toBe(true);
    expect(r2.character.selosDeBusca?.encantado).toBe(40);
    expect(r2.mensagens[0]).toContain('Selo Encantado');
    await expect(resgatarMarcoDaEscada('e2', { marco: 'nivel_10' }, AGORA)).rejects.toThrow(MENSAGENS_DE_EVENTOS.jaResgatada);
  });

  it('marco não atingido ou inexistente não paga', async () => {
    await criar('e4', 'Calouro');
    await expect(resgatarMarcoDaEscada('e4', { marco: 'nivel_20' }, AGORA)).rejects.toThrow(MENSAGENS_DE_EVENTOS.marcoNaoAtingido);
    await expect(resgatarMarcoDaEscada('e4', { marco: 'nada' }, AGORA)).rejects.toThrow(MENSAGENS_DE_EVENTOS.marcoDaEscada);
    await expect(estadoDaEscada('e4', { marco: 'nada' }, AGORA)).rejects.toThrow(MENSAGENS_DE_EVENTOS.marcoDaEscada);
    const v = await estadoDaEscada('e4', { marco: 'nivel_20' }, AGORA);
    expect(v.podio?.meu).toBeNull();
    expect(v.escada.caminhos).toHaveLength(9);
  });

  it('quem já tinha o marco antes da primeira gravação dentro do período não entra na corrida', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-20T08:00:00Z') });
    await criar('e7', 'Veterano');
    await updateCharacter('e7', { nivel: 20 });
    await subirNivel('e7', 21, '2026-12-20T09:00:00Z');
    const v = await estadoDaEscada('e7', { marco: 'nivel_20' }, AGORA);
    expect(v.podio?.meu).toBeNull();
    expect(v.podio?.entradas).toEqual([]);
  });

  it('quem esconde o nome do ranking aparece como jogador oculto no pódio dos outros', async () => {
    await criar('e5', 'Escondido');
    await criar('e6', 'Aberto');
    await updateCharacter('e5', { escondidoNoRanking: true });
    await subirNivel('e5', 10, '2026-12-20T09:00:00Z');
    await subirNivel('e6', 10, '2026-12-20T10:00:00Z');
    const v = await estadoDaEscada('e6', { marco: 'nivel_10' }, AGORA);
    expect(v.podio?.entradas[0]).toMatchObject({ nome: 'Jogador oculto', avatarId: '' });
    expect(v.podio?.entradas[1]).toMatchObject({ nome: 'Aberto', eu: true });
  });
});
