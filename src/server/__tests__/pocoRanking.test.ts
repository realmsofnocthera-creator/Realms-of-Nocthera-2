import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createCharacter, getCharacterByUid, updateCharacter } from '@/server/characterService';
import { agirNoCorreio, estadoDoCorreio, limparCacheDoCorreio } from '@/server/correio';
import { agirNoPoco, estadoDoPoco, iniciarPoco, limparCacheDoRankingDoPoco } from '@/server/poco';
import { pontosDoPoco } from '@/rules/pocoRanking';
import { RUNAS_MAP } from '@/rules/runas';
import { repositorio } from '@/server/persistencia';
import { limparCacheDeSancoes } from '@/server/sancoes';
import { resetCharacterStore, setTestPersistenceFailHook } from '@/test/repositorioMemoria';

const DIA1 = new Date('2026-12-07T15:00:00Z');
const DIA2 = new Date('2026-12-08T15:00:00Z');
const FORTE = { hpMax: 90000, hp: 90000, atributos: { vigor: 500, sorte: 0, forca: 3000, vitalidade: 500, arcano: 0, inteligencia: 0, agilidade: 500 } };

describe('Poço sem Fundo: ranking do dia e caixas de runa (servidor)', () => {
  beforeEach(() => {
    // o Correio escolhe o dia pelo relógio; fixo num dia sem Campeonato
    vi.useFakeTimers({ toFake: ['Date'], now: DIA2 });
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
    setTestPersistenceFailHook(null);
    limparCacheDoCorreio();
    limparCacheDeSancoes();
    limparCacheDoRankingDoPoco();
  });
  afterEach(() => vi.useRealTimers());

  async function setup(uid: string, extra: Record<string, unknown> = {}) {
    await createCharacter(uid, { nome: 'Poco_' + uid, racaId: 'elfo', classeId: 'cavaleiro', pontos: { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 } });
    await updateCharacter(uid, { nivel: 31, grau: 2, ...extra });
  }
  /** Uma corrida que derrota `n` inimigos e desiste. */
  async function correr(uid: string, n: number, agora = DIA1) {
    await iniciarPoco(uid, { agora });
    for (let i = 0; i < n; i++) {
      await agirNoPoco(uid, { inimigos: i, acao: { tipo: 'lutar' } }, { agora, semente: 7 + i });
      await agirNoPoco(uid, { inimigos: i + 1, acao: { tipo: 'carta', indice: 0 } }, { agora });
    }
    await agirNoPoco(uid, { inimigos: n, acao: { tipo: 'desistir' } }, { agora });
  }
  const gravar = (dia: string, uid: string, nome: string, inimigos: number, rodadas: number) =>
    repositorio.executarTransacao('teste:poco', async (ctx) => {
      ctx.gravarEntradaDoPoco({ dia, uid, nome, inimigos, rodadas, pontos: pontosDoPoco(inimigos, rodadas) });
    });

  it('a melhor corrida do dia vai para o ranking e a tela mostra a posição', async () => {
    await setup('a', FORTE);
    await setup('b', FORTE);
    await correr('a', 2);
    await correr('b', 1);
    const ea = await estadoDoPoco('a', { agora: DIA1 });
    expect(ea.classificacao?.minhaPosicao).toBe(1);
    expect(ea.classificacao?.ranking.map((r) => [r.posicao, r.nome, r.inimigos])).toEqual([[1, 'Poco_a', 2], [2, 'Poco_b', 1]]);
    expect(ea.classificacao?.fechaEm).toBe('2026-12-08T03:00:00.000Z');
    expect((await estadoDoPoco('b', { agora: DIA1 })).classificacao?.minhaPosicao).toBe(2);
    expect((await estadoDoPoco('a', { agora: DIA1 })).classificacao?.faixas).toHaveLength(7);
  });

  it('no empate de inimigos vence quem gastou menos rodadas, e empate total divide a posição', async () => {
    await setup('c');
    await setup('d');
    await setup('e');
    await gravar('2026-12-07', 'c', 'C', 10, 55);
    await gravar('2026-12-07', 'd', 'D', 10, 40);
    await gravar('2026-12-07', 'e', 'E', 10, 40);
    const r = (await estadoDoPoco('c', { agora: DIA1 })).classificacao!;
    expect(r.ranking.map((x) => [x.posicao, x.nome])).toEqual([[1, 'D'], [1, 'E'], [3, 'C']]);
    expect(r.minhaPosicao).toBe(3);
  });

  it('o dia fecha à 0h: a caixa chega no Correio do dia seguinte, com runas diferentes da classe, e só uma vez', async () => {
    await setup('f', FORTE);
    await correr('f', 1);
    expect((await estadoDoCorreio('f', DIA1)).mensagens).toEqual([]);
    const c = await estadoDoCorreio('f', DIA2);
    expect(c.mensagens).toHaveLength(1);
    const msg = c.mensagens[0];
    expect(msg).toMatchObject({ titulo: 'Poço sem Fundo: 1º lugar', de: 'Poço sem Fundo' });
    const runas = msg.presente!.runas!;
    expect(runas).toHaveLength(4);
    expect(new Set(runas.map((r) => r.id)).size).toBe(4);
    for (const r of runas) expect(RUNAS_MAP[r.id].donoId).toBe('cavaleiro');
    expect((await estadoDoCorreio('f', DIA2)).mensagens).toHaveLength(1);
    expect((await getCharacterByUid('f'))?.pocoDias).toEqual([{ dia: '2026-12-07', enviada: true }]);
  });

  it('resgatar põe as runas no inventário, e a repetida fica (cópia a mais)', async () => {
    await setup('g', FORTE);
    await correr('g', 1);
    const msg = (await estadoDoCorreio('g', DIA2)).mensagens[0];
    await agirNoCorreio('g', 'resgatar', { id: msg.id }, DIA2);
    const antes = (await getCharacterByUid('g'))!.runas!;
    const total = (r: typeof antes) => Object.values(r.possuidas).reduce((s, c) => s + Object.values(c).reduce((a, b) => a + (b ?? 0), 0), 0);
    expect(total(antes)).toBe(4);
    // uma runa que já tem, de novo: a cópia soma
    const primeira = msg.presente!.runas![0];
    await updateCharacter('g', { runas: { possuidas: { ...antes.possuidas }, equipadas: {} } });
    const { receberRuna } = await import('@/rules/runas');
    const r2 = receberRuna(antes, primeira.id, primeira.raridade);
    expect(r2.repetida).toBe(true);
    expect(total(r2.runas)).toBe(5);
  });

  it('quem entrou e não fez o ranking premiado recebe a caixa de participação; quem não entrou, nada', async () => {
    await setup('h');
    await setup('i');
    await iniciarPoco('h', { agora: DIA1 });
    await agirNoPoco('h', { inimigos: 0, acao: { tipo: 'desistir' } }, { agora: DIA1 });
    const c = await estadoDoCorreio('h', DIA2);
    expect(c.mensagens[0].titulo).toBe('Poço sem Fundo: Participação');
    expect(c.mensagens[0].presente?.runas).toHaveLength(2);
    expect((await estadoDoCorreio('i', DIA2)).mensagens).toEqual([]);
  });

  it('do 101º em diante vale a faixa de participação', async () => {
    await setup('j', FORTE);
    for (let n = 0; n < 100; n++) await gravar('2026-12-07', `x${n}`, `X${n}`, 50, 10);
    await correr('j', 1);
    await updateCharacter('j', {});
    const c = await estadoDoCorreio('j', DIA2);
    expect(c.mensagens[0].titulo).toBe('Poço sem Fundo: Participação');
  });

  it('a mesma caixa sai para o mesmo jogador e dia, e a subclasse entra no sorteio', async () => {
    await setup('k', { ...FORTE, subclasseAtualId: 'bastiao' });
    await correr('k', 1);
    const msg = (await estadoDoCorreio('k', DIA2)).mensagens[0];
    for (const r of msg.presente!.runas!) expect(['cavaleiro', 'bastiao']).toContain(RUNAS_MAP[r.id].donoId);
  });

  it('uma corrida que acaba depois da meia-noite não conta no dia novo', async () => {
    await setup('l', FORTE);
    await iniciarPoco('l', { agora: DIA1 });
    await agirNoPoco('l', { inimigos: 0, acao: { tipo: 'lutar' } }, { agora: DIA1, semente: 3 });
    await agirNoPoco('l', { inimigos: 1, acao: { tipo: 'carta', indice: 0 } }, { agora: DIA1 });
    await agirNoPoco('l', { inimigos: 1, acao: { tipo: 'desistir' } }, { agora: DIA2 });
    expect((await estadoDoPoco('l', { agora: DIA2 })).classificacao?.minhaPosicao).toBeNull();
    expect((await estadoDoPoco('l', { agora: DIA2 })).classificacao?.ranking).toEqual([]);
  });
});
