import { beforeEach, describe, expect, it } from 'vitest';
import { createCharacter, getCharacterByUid, updateCharacter } from '@/server/characterService';
import { abrirRedeDoSeguir, estadoDosEventos, MENSAGENS_DE_EVENTOS, resgatarCrescimento, resgatarSeguir } from '@/server/eventos';
import { resetCharacterStore, setTestPersistenceFailHook } from '@/test/repositorioMemoria';

const dia = (n: number, hora = 12) => new Date(Date.now() + n * 86400000 + (hora - 12) * 3600000);

describe('Eventos (servidor)', () => {
  beforeEach(() => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
    setTestPersistenceFailHook(null);
  });

  async function setup(uid: string, extra: Record<string, unknown> = {}) {
    await createCharacter(uid, { nome: 'Ev_' + uid, racaId: 'elfo', classeId: 'cavaleiro', pontos: { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 } });
    await updateCharacter(uid, { diamantes: 0, ouro: 0, ...extra });
  }

  it('conta nova vê o Crescimento de 7 dias, o Seguir e a Escada abertos; o de 14 só aparece depois', async () => {
    await setup('e1');
    const r = await estadoDosEventos('e1');
    const ids = r.visao.eventos.map((e) => e.id);
    expect(ids).toContain('crescimento7');
    expect(ids).not.toContain('crescimento14');
    expect(r.visao.eventos.find((e) => e.id === 'seguir')?.terminaEm).toBeNull();
    expect((await estadoDosEventos('e1', new Date('2026-12-25T12:00:00Z'))).visao.eventos.find((e) => e.id === 'escada')).toMatchObject({ situacao: 'aberto', terminaEm: '2027-01-19T23:00:00.000Z' });
    expect((await estadoDosEventos('e1', new Date('2026-12-19T22:00:00Z'))).visao.eventos.find((e) => e.id === 'escada')?.situacao).toBe('em-breve');
    const depois = await estadoDosEventos('e1', dia(8));
    const idsDepois = depois.visao.eventos.map((e) => e.id);
    expect(idsDepois).toContain('crescimento14');
    expect(idsDepois).not.toContain('crescimento7');
  });

  it('resgata a missão do dia 1 (login), uma vez só, e paga Diamantes e ouro', async () => {
    await setup('e2');
    const r = await resgatarCrescimento('e2', { evento: 'crescimento7', dia: 1 });
    expect(r.character.diamantes).toBe(30);
    expect(r.character.ouro).toBe(3000);
    await expect(resgatarCrescimento('e2', { evento: 'crescimento7', dia: 1 })).rejects.toThrow(MENSAGENS_DE_EVENTOS.jaResgatada);
    expect((await getCharacterByUid('e2'))!.diamantes).toBe(30);
  });

  it('não resgata o que ainda não abriu nem o que não foi cumprido', async () => {
    await setup('e3');
    await expect(resgatarCrescimento('e3', { evento: 'crescimento7', dia: 2 })).rejects.toThrow(MENSAGENS_DE_EVENTOS.naoLiberada);
    await expect(resgatarCrescimento('e3', { evento: 'crescimento7', dia: 2 }, dia(1))).rejects.toThrow(MENSAGENS_DE_EVENTOS.naoCumprida);
    await updateCharacter('e3', { nivel: 5 });
    const r = await resgatarCrescimento('e3', { evento: 'crescimento7', dia: 2 }, dia(1));
    expect(r.character.diamantes).toBe(30);
    await expect(resgatarCrescimento('e3', { evento: 'crescimento7', dia: 9 }, dia(1))).rejects.toThrow(MENSAGENS_DE_EVENTOS.dia);
    await expect(resgatarCrescimento('e3', { evento: 'outro', dia: 1 })).rejects.toThrow(MENSAGENS_DE_EVENTOS.evento);
  });

  it('o evento de 14 dias não vale no começo da conta e o de 7 expira', async () => {
    await setup('e4');
    await expect(resgatarCrescimento('e4', { evento: 'crescimento14', dia: 1 })).rejects.toThrow(MENSAGENS_DE_EVENTOS.inativo);
    await expect(resgatarCrescimento('e4', { evento: 'crescimento7', dia: 1 }, dia(8))).rejects.toThrow(MENSAGENS_DE_EVENTOS.inativo);
  });

  it('a recompensa final sai depois das 7 missões, uma vez', async () => {
    await setup('e5', { nivel: 50, torreAndar: 10, estatisticas: { vitorias: 100, armasForjadas: 2 } });
    const sete = dia(6);
    await expect(resgatarCrescimento('e5', { evento: 'crescimento7', dia: 'final' }, sete)).rejects.toThrow(MENSAGENS_DE_EVENTOS.finalBloqueada);
    for (let d = 1; d <= 7; d++) await resgatarCrescimento('e5', { evento: 'crescimento7', dia: d }, sete);
    const r = await resgatarCrescimento('e5', { evento: 'crescimento7', dia: 'final' }, sete);
    expect(r.character.diamantes).toBe(30 + 30 + 45 + 45 + 60 + 60 + 90 + 300);
    await expect(resgatarCrescimento('e5', { evento: 'crescimento7', dia: 'final' }, sete)).rejects.toThrow(MENSAGENS_DE_EVENTOS.jaResgatada);
  });

  it('Seguir: precisa abrir a rede, esperar, e paga 50 Diamantes uma vez por rede', async () => {
    await setup('e6');
    const t0 = new Date();
    await expect(resgatarSeguir('e6', { rede: 'whatsapp' }, t0)).rejects.toThrow(MENSAGENS_DE_EVENTOS.semAbrir);
    await abrirRedeDoSeguir('e6', { rede: 'whatsapp' }, t0);
    await expect(resgatarSeguir('e6', { rede: 'whatsapp' }, new Date(t0.getTime() + 2000))).rejects.toThrow(MENSAGENS_DE_EVENTOS.cedo);
    const r = await resgatarSeguir('e6', { rede: 'whatsapp' }, new Date(t0.getTime() + 10000));
    expect(r.character.diamantes).toBe(50);
    expect(r.visao.seguir.find((s) => s.rede === 'whatsapp')?.estado).toBe('resgatada');
    await expect(resgatarSeguir('e6', { rede: 'whatsapp' }, new Date(t0.getTime() + 20000))).rejects.toThrow(MENSAGENS_DE_EVENTOS.jaResgatada);
    await expect(abrirRedeDoSeguir('e6', { rede: 'youtube' })).rejects.toThrow(MENSAGENS_DE_EVENTOS.rede);
    // abrir de novo depois de resgatar não zera nada
    await abrirRedeDoSeguir('e6', { rede: 'whatsapp' }, new Date(t0.getTime() + 30000));
    expect((await getCharacterByUid('e6'))!.diamantes).toBe(50);
  });
});
