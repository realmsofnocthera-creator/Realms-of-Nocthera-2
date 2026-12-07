import { beforeEach, describe, expect, it } from 'vitest';
import { createCharacter, updateCharacter } from '@/server/characterService';
import { acaoDoPocoValida, agirNoPoco, estadoDoPoco, iniciarPoco } from '@/server/poco';
import { MENSAGEM_DO_POCO } from '@/game/poco';
import { resetCharacterStore, setTestPersistenceFailHook } from '@/test/repositorioMemoria';

const DIA1 = new Date('2026-12-07T15:00:00Z');
const DIA2 = new Date('2026-12-08T15:00:00Z');
const FORTE = { hpMax: 90000, hp: 90000, atributos: { vigor: 500, sorte: 0, forca: 3000, vitalidade: 500, arcano: 0, inteligencia: 0, agilidade: 500 } };

describe('Poço sem Fundo (servidor)', () => {
  beforeEach(() => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
    setTestPersistenceFailHook(null);
  });

  async function setup(uid: string, extra: Record<string, unknown> = {}) {
    await createCharacter(uid, { nome: 'Poco_' + uid, racaId: 'elfo', classeId: 'cavaleiro', pontos: { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 } });
    await updateCharacter(uid, { nivel: 31, grau: 2, ...extra });
  }

  it('exige o Grau II e o nível 31', async () => {
    await setup('p0', { grau: 1 });
    await expect(iniciarPoco('p0', { agora: DIA1 })).rejects.toThrow(MENSAGEM_DO_POCO.nivel);
  });

  it('o estado traz o bônus e o ônus do dia, iguais para todos', async () => {
    await setup('p1');
    await setup('p1b');
    const a = await estadoDoPoco('p1', { agora: DIA1 });
    const b = await estadoDoPoco('p1b', { agora: DIA1 });
    expect(a.modificadores).toEqual(b.modificadores);
    expect(a.modificadores.bonus.elemento).not.toBe(a.modificadores.onus.elemento);
    expect(a.corrida).toBeUndefined();
  });

  it('inicia e grava; não começa outra no meio; desistir libera, sem limite de tentativas', async () => {
    await setup('p2');
    const r = await iniciarPoco('p2', { agora: DIA1 });
    expect(r.corrida?.fase).toBe('luta');
    expect(r.proximoInimigo).toBeDefined();
    expect(r.corridasHoje).toBe(1);
    await expect(iniciarPoco('p2', { agora: DIA1 })).rejects.toThrow(MENSAGEM_DO_POCO.emAndamento);
    await agirNoPoco('p2', { inimigos: 0, acao: { tipo: 'desistir' } }, { agora: DIA1 });
    for (let i = 0; i < 3; i++) {
      await iniciarPoco('p2', { agora: DIA1 });
      await agirNoPoco('p2', { inimigos: 0, acao: { tipo: 'desistir' } }, { agora: DIA1 });
    }
    expect((await estadoDoPoco('p2', { agora: DIA1 })).corridasHoje).toBe(4);
  });

  it('agir sem corrida e o clique duplo são recusados', async () => {
    await setup('p3');
    await expect(agirNoPoco('p3', { inimigos: 0, acao: { tipo: 'lutar' } }, { agora: DIA1 })).rejects.toThrow(MENSAGEM_DO_POCO.semCorrida);
    await iniciarPoco('p3', { agora: DIA1 });
    await expect(agirNoPoco('p3', { inimigos: 5, acao: { tipo: 'lutar' } }, { agora: DIA1 })).rejects.toThrow(MENSAGEM_DO_POCO.desatualizado);
  });

  it('uma luta de verdade: vencendo vem a oferta, a carta soma e a pontuação do dia fica', async () => {
    await setup('p4', FORTE);
    await iniciarPoco('p4', { agora: DIA1 });
    const luta = await agirNoPoco('p4', { inimigos: 0, acao: { tipo: 'lutar' } }, { agora: DIA1, semente: 11 });
    expect(luta.resultado).toBeDefined();
    expect(luta.corrida?.inimigos).toBe(1);
    expect(luta.corrida?.fase).toBe('carta');
    expect(luta.corrida?.oferta).toHaveLength(3);
    await expect(agirNoPoco('p4', { inimigos: 1, acao: { tipo: 'lutar' } }, { agora: DIA1 })).rejects.toThrow(MENSAGEM_DO_POCO.acaoInvalida);
    const carta = await agirNoPoco('p4', { inimigos: 1, acao: { tipo: 'carta', indice: 0 } }, { agora: DIA1 });
    expect(carta.corrida?.cartas).toHaveLength(1);
    expect(carta.corrida?.fase).toBe('luta');
    const fim = await agirNoPoco('p4', { inimigos: 1, acao: { tipo: 'desistir' } }, { agora: DIA1 });
    expect(fim.melhorDoDia?.inimigos).toBe(1);
    expect(fim.corrida?.fase).toBe('fim');
  });

  it('a oferta da carta é a mesma em corridas diferentes do mesmo dia', async () => {
    await setup('p5', FORTE);
    const ofertas: unknown[] = [];
    for (let i = 0; i < 2; i++) {
      await iniciarPoco('p5', { agora: DIA1 });
      const r = await agirNoPoco('p5', { inimigos: 0, acao: { tipo: 'lutar' } }, { agora: DIA1, semente: 20 + i });
      ofertas.push(r.corrida?.oferta);
      await agirNoPoco('p5', { inimigos: 1, acao: { tipo: 'desistir' } }, { agora: DIA1 });
    }
    expect(ofertas[0]).toEqual(ofertas[1]);
  });

  it('o dia seguinte zera o melhor e as corridas, e o melhor só sobe', async () => {
    await setup('p6', FORTE);
    await iniciarPoco('p6', { agora: DIA1 });
    await agirNoPoco('p6', { inimigos: 0, acao: { tipo: 'lutar' } }, { agora: DIA1, semente: 3 });
    await agirNoPoco('p6', { inimigos: 1, acao: { tipo: 'desistir' } }, { agora: DIA1 });
    await iniciarPoco('p6', { agora: DIA1 });
    const pior = await agirNoPoco('p6', { inimigos: 0, acao: { tipo: 'desistir' } }, { agora: DIA1 });
    expect(pior.melhorDoDia?.inimigos).toBe(1);
    const amanha = await estadoDoPoco('p6', { agora: DIA2 });
    expect(amanha.melhorDoDia).toBeUndefined();
    expect(amanha.corridasHoje).toBe(0);
  });

  it('só as ações conhecidas passam', () => {
    expect(acaoDoPocoValida({ tipo: 'lutar' })).toEqual({ tipo: 'lutar' });
    expect(acaoDoPocoValida({ tipo: 'carta', indice: 2 })).toEqual({ tipo: 'carta', indice: 2 });
    expect(acaoDoPocoValida({ tipo: 'carta', indice: 3 })).toBeNull();
    expect(acaoDoPocoValida({ tipo: 'carta', indice: 1.5 })).toBeNull();
    expect(acaoDoPocoValida({ tipo: 'x' })).toBeNull();
    expect(acaoDoPocoValida(null)).toBeNull();
  });
});
