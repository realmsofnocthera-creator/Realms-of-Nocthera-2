import { beforeEach, describe, expect, it } from 'vitest';
import { createCharacter, getCharacterByUid, updateCharacter } from '@/server/characterService';
import { MENSAGENS_DE_EVENTOS } from '@/server/eventos';
import { estadoDosEventos } from '@/server/eventos';
import { estadoDoRecrutamento, resgatarMarcoDoRecrutamento, resgatarPodioDoRecrutamento, usarCodigoDeRecrutamento } from '@/server/recrutamento';
import { resetCharacterStore } from '@/test/repositorioMemoria';
import { normalizarCodigoDeRecrutamento } from '@/rules/eventos';

const AGORA = new Date('2026-12-19T15:00:00Z');

describe('Recrutamento (servidor)', () => {
  beforeEach(() => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
  });

  async function setup(uid: string, extra: Record<string, unknown> = {}) {
    await createCharacter(uid, { nome: 'Rc_' + uid, racaId: 'elfo', classeId: 'cavaleiro', pontos: { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 } });
    await updateCharacter(uid, { diamantes: 0, ouro: 0, criadoEm: AGORA.toISOString(), nivel: /^(novo|n2|f\d|x\d)$/.test(uid) ? 5 : 1, ...extra });
  }

  it('cada jogador ganha um código na primeira vez, sempre o mesmo, e o formato é normalizado', async () => {
    await setup('r1');
    const a = await estadoDoRecrutamento('r1', AGORA);
    expect(a.recrutamento.codigo).toMatch(/^NOCT-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    expect((await estadoDoRecrutamento('r1', AGORA)).recrutamento.codigo).toBe(a.recrutamento.codigo);
    expect(normalizarCodigoDeRecrutamento(` ${a.recrutamento.codigo.toLowerCase().replace(/-/g, ' ')} `)).toBe(a.recrutamento.codigo);
    expect(normalizarCodigoDeRecrutamento('abc')).toBeNull();
  });

  it('quem entra e quem recruta ganham; o recrutador sobe no pódio do mês', async () => {
    await setup('dono');
    await setup('novo');
    const { codigo } = (await estadoDoRecrutamento('dono', AGORA)).recrutamento;
    const r = await usarCodigoDeRecrutamento('novo', { codigo }, AGORA);
    expect(r.character.diamantes).toBe(30);
    expect(r.character.ouro).toBe(3000);
    expect((await getCharacterByUid('dono'))!.diamantes).toBe(20);
    const visao = (await estadoDoRecrutamento('dono', AGORA)).recrutamento;
    expect(visao.recrutados).toBe(1);
    expect(visao.podio[0]).toMatchObject({ posicao: 1, recrutados: 1, voce: true });
    expect(visao.mes).toBe('2026-12');
  });

  it('o recrutador só ganha quando o amigo chega ao nível 5 (ao abrir os Eventos)', async () => {
    await setup('d5');
    await setup('baixo', { nivel: 1 });
    const { codigo } = (await estadoDoRecrutamento('d5', AGORA)).recrutamento;
    const r = await usarCodigoDeRecrutamento('baixo', { codigo }, AGORA);
    expect(r.character.diamantes).toBe(30); // quem entra ganha na hora
    expect(r.recrutamento.aguardandoNivel).toBe(true);
    expect((await getCharacterByUid('d5'))!.diamantes).toBe(0);
    expect((await estadoDoRecrutamento('d5', AGORA)).recrutamento.recrutados).toBe(0);
    await estadoDosEventos('baixo', AGORA); // ainda no nível 1: nada muda
    expect((await getCharacterByUid('d5'))!.diamantes).toBe(0);
    await updateCharacter('baixo', { nivel: 5 });
    const v = await estadoDosEventos('baixo', AGORA);
    expect(v.character.eventos?.recrutamento?.confirmado).toBe(true);
    expect((await getCharacterByUid('d5'))!.diamantes).toBe(20);
    expect((await estadoDoRecrutamento('d5', AGORA)).recrutamento.podio[0]).toMatchObject({ recrutados: 1 });
    await estadoDosEventos('baixo', AGORA); // não conta duas vezes
    expect((await getCharacterByUid('d5'))!.diamantes).toBe(20);
  });

  it('não vale o próprio código, nem duas vezes, nem código errado, nem conta antiga', async () => {
    await setup('d2');
    await setup('n2');
    await setup('velho', { criadoEm: new Date(AGORA.getTime() - 30 * 86400000).toISOString() });
    const { codigo } = (await estadoDoRecrutamento('d2', AGORA)).recrutamento;
    await expect(usarCodigoDeRecrutamento('d2', { codigo }, AGORA)).rejects.toThrow(MENSAGENS_DE_EVENTOS.codigoProprio);
    await expect(usarCodigoDeRecrutamento('n2', { codigo: 'NOCT-AAAA-BBBB' }, AGORA)).rejects.toThrow(MENSAGENS_DE_EVENTOS.codigoInvalido);
    await expect(usarCodigoDeRecrutamento('n2', { codigo: 123 }, AGORA)).rejects.toThrow(MENSAGENS_DE_EVENTOS.codigoInvalido);
    await expect(usarCodigoDeRecrutamento('velho', { codigo }, AGORA)).rejects.toThrow(MENSAGENS_DE_EVENTOS.codigoContaAntiga);
    await usarCodigoDeRecrutamento('n2', { codigo }, AGORA);
    await expect(usarCodigoDeRecrutamento('n2', { codigo }, AGORA)).rejects.toThrow(MENSAGENS_DE_EVENTOS.codigoJaUsou);
    expect((await getCharacterByUid('d2'))!.diamantes).toBe(20);
  });

  it('os marcos saem pelo botão, uma vez, só depois de atingidos', async () => {
    await setup('m1');
    await expect(resgatarMarcoDoRecrutamento('m1', { recrutados: 5 }, AGORA)).rejects.toThrow(MENSAGENS_DE_EVENTOS.marcoBloqueado);
    await expect(resgatarMarcoDoRecrutamento('m1', { recrutados: 7 }, AGORA)).rejects.toThrow(MENSAGENS_DE_EVENTOS.marco);
    const { codigo } = (await estadoDoRecrutamento('m1', AGORA)).recrutamento;
    for (let i = 0; i < 5; i++) {
      await setup('f' + i);
      await usarCodigoDeRecrutamento('f' + i, { codigo }, AGORA);
    }
    expect((await getCharacterByUid('m1'))!.diamantes).toBe(100);
    const r = await resgatarMarcoDoRecrutamento('m1', { recrutados: 5 }, AGORA);
    expect(r.character.diamantes).toBe(150);
    expect(r.recrutamento.marcos[0].estado).toBe('resgatado');
    await expect(resgatarMarcoDoRecrutamento('m1', { recrutados: 5 }, AGORA)).rejects.toThrow(MENSAGENS_DE_EVENTOS.jaResgatada);
  });

  it('o pódio reseta no mês seguinte e o prêmio do mês passado sai uma vez, só para o top 3', async () => {
    await setup('p1');
    await setup('p2');
    await setup('x1');
    await setup('x2');
    const c1 = (await estadoDoRecrutamento('p1', AGORA)).recrutamento.codigo;
    const c2 = (await estadoDoRecrutamento('p2', AGORA)).recrutamento.codigo;
    await usarCodigoDeRecrutamento('x1', { codigo: c1 }, AGORA);
    await usarCodigoDeRecrutamento('x2', { codigo: c1 }, AGORA);
    await setup('x3');
    await usarCodigoDeRecrutamento('x3', { codigo: c2 }, AGORA);
    const janeiro = new Date('2027-01-05T15:00:00Z');
    const v = (await estadoDoRecrutamento('p1', janeiro)).recrutamento;
    expect(v.podio).toHaveLength(0); // mês novo, pódio zerado
    expect(v.premioDoMesPassado).toMatchObject({ mes: '2026-12', posicao: 1, estado: 'pronto' });
    const antes = (await getCharacterByUid('p1'))!.diamantes;
    const r = await resgatarPodioDoRecrutamento('p1', janeiro);
    expect(r.character.diamantes).toBe((antes ?? 0) + 500);
    const msg = r.character.correio?.find((m) => m.presente?.emblemas?.length);
    expect(msg?.presente?.emblemas).toHaveLength(3);
    expect(new Set(msg?.presente?.emblemas?.map((e) => e.tipo)).size).toBe(3);
    expect(msg?.presente?.materiais).toEqual({ 'po-prismatico': 20 });
    await expect(resgatarPodioDoRecrutamento('p1', janeiro)).rejects.toThrow(MENSAGENS_DE_EVENTOS.jaResgatada);
    await expect(resgatarPodioDoRecrutamento('x1', janeiro)).rejects.toThrow(MENSAGENS_DE_EVENTOS.semPodio);
    expect((await resgatarPodioDoRecrutamento('p2', janeiro)).character.diamantes).toBeGreaterThanOrEqual(300);
  });
});
