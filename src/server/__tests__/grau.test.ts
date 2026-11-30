import { describe, it, expect, beforeEach } from 'vitest';
import type { ResultadoCombate } from '@/game/combat';
import { sorteioDeDrops, sortearSeloDoGrau2 } from '@/game/cacada';
import { applyCombatResult, createCharacter, executarCacada, getCharacterByUid, updateCharacter } from '@/server/characterService';
import { estadoDoGrau2DoJogador, liberarGrau2 } from '@/server/grau';
import { GRAU_2 } from '@/rules/grau';
import { getTransactionsByUid, resetCharacterStore } from '@/test/repositorioMemoria';

const PONTOS = { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 };
const FORTE = { vigor: 5000, sorte: 0, forca: 5000, vitalidade: 1000, arcano: 0, inteligencia: 0, agilidade: 50 };
const vitoriaCom = (xp: number) =>
  ({ vencedor: 'personagem', logTurnos: [], mensagens: [], xpGanho: xp, ouroGanho: 0, ouroPerdido: 0, personagemFinal: { hp: 10, hpMax: 10, ouro: 0 } }) as unknown as ResultadoCombate;

async function personagem(uid: string, extra: Record<string, unknown> = {}) {
  await createCharacter(uid, { nome: `Heroi_${uid}`, racaId: 'humano', classeId: 'cavaleiro', pontos: PONTOS });
  await updateCharacter(uid, { nivel: 30, ouro: 50_000, inventario: { [GRAU_2.SELO_ID]: 10 }, ...extra });
}

describe('Grau II: liberação no servidor', () => {
  beforeEach(() => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
  });

  it('libera: gasta 10 selos e 40.000 de ouro, vira Grau II e registra o gasto no extrato', async () => {
    await personagem('g1', { inventario: { [GRAU_2.SELO_ID]: 13, 'pele-de-lobo-cinzento': 4 } });
    const r = await liberarGrau2('g1');
    expect(r.character.grau).toBe(2);
    expect(r.character.ouro).toBe(10_000);
    expect(r.character.inventario).toEqual({ [GRAU_2.SELO_ID]: 3, 'pele-de-lobo-cinzento': 4 });
    expect(r.character.nivel).toBe(30);
    const salvo = (await getCharacterByUid('g1'))!;
    expect(salvo.grau).toBe(2);
    const gasto = (await getTransactionsByUid('g1')).find((t) => /Grau II/.test(JSON.stringify(t)));
    expect(gasto).toBeDefined();
  });

  it('com exatamente 10 selos, o selo some do inventário', async () => {
    await personagem('g2', { ouro: 40_000 });
    const r = await liberarGrau2('g2');
    expect(r.character.inventario?.[GRAU_2.SELO_ID]).toBeUndefined();
    expect(r.character.ouro).toBe(0);
  });

  it('recusa sem nada gravado: nível, selos, ouro e Grau II já liberado', async () => {
    await personagem('g3', { nivel: 29 });
    await expect(liberarGrau2('g3')).rejects.toThrow('nível 30');
    await updateCharacter('g3', { nivel: 30, inventario: { [GRAU_2.SELO_ID]: 9 } });
    await expect(liberarGrau2('g3')).rejects.toThrow('10 Selos da Travessia');
    await updateCharacter('g3', { inventario: { [GRAU_2.SELO_ID]: 10 }, ouro: 39_999 });
    await expect(liberarGrau2('g3')).rejects.toThrow('40.000');
    const igual = (await getCharacterByUid('g3'))!;
    expect(igual.grau).toBeUndefined();
    expect(igual.ouro).toBe(39_999);
    expect(igual.inventario?.[GRAU_2.SELO_ID]).toBe(10);

    await updateCharacter('g3', { ouro: 80_000 });
    await liberarGrau2('g3');
    await expect(liberarGrau2('g3')).rejects.toThrow('já está liberado');
    expect((await getCharacterByUid('g3'))!.ouro).toBe(40_000); // não cobra duas vezes
  });

  it('o estado de leitura diz o que falta', async () => {
    await personagem('g4', { inventario: { [GRAU_2.SELO_ID]: 4 } });
    expect(await estadoDoGrau2DoJogador('g4')).toMatchObject({ podeLiberar: false, motivo: 'selosInsuficientes', selos: { tem: 4, precisa: 10 } });
  });

  it('o XP guardado no nível 30 vira níveis na hora da liberação (e respeita o teto de 60)', async () => {
    await personagem('g5', { xpAtual: 4200 + 4470 + 100 });
    const r = await liberarGrau2('g5');
    expect(r.levelUps).toBe(2);
    expect(r.character.nivel).toBe(32);
    expect(r.character.xpAtual).toBe(100);
    expect(r.mensagem).toMatch(/2 nível/);
  });
});

describe('Grau II: o teto de nível', () => {
  beforeEach(() => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
  });

  it('Grau I: no nível 30 o XP não passa de nível', async () => {
    await personagem('t1', { inventario: {} });
    const r = await applyCombatResult('t1', vitoriaCom(50_000), 'Rato');
    expect(r.character.nivel).toBe(30);
    expect(r.levelUps).toBe(0);
  });

  it('Grau II: o XP volta a valer e o teto é 60', async () => {
    await personagem('t2', { inventario: {}, grau: 2 });
    const um = await applyCombatResult('t2', vitoriaCom(4200 + 4470), 'Rato');
    expect(um.character.nivel).toBe(32);
    expect(um.levelUps).toBe(2);
    const tudo = await applyCombatResult('t2', vitoriaCom(10_000_000), 'Rato');
    expect(tudo.character.nivel).toBe(60);
  });
});

describe('Grau II: o Selo da Travessia na Caçada', () => {
  beforeEach(() => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
  });

  const seloCai = (seed: number) => sortearSeloDoGrau2(9, sorteioDeDrops(seed), {}).length === 1;

  it('só os monstros 9★ dropam, só no Grau I, com 10% de chance', () => {
    const sorteioBaixo = () => 9.99;
    const sorteioAlto = () => 10;
    expect(sortearSeloDoGrau2(9, sorteioBaixo, {})).toEqual([{ materialId: GRAU_2.SELO_ID, quantidade: 1 }]);
    expect(sortearSeloDoGrau2(9, sorteioAlto, {})).toEqual([]);
    expect(sortearSeloDoGrau2(8, sorteioBaixo, {})).toEqual([]);
    expect(sortearSeloDoGrau2(1, sorteioBaixo, {})).toEqual([]);
    expect(sortearSeloDoGrau2(9, sorteioBaixo, { grau: 2 })).toEqual([]);
  });

  it('em milhares de sementes, cai perto de 10%', () => {
    let caiu = 0;
    const total = 5000;
    for (let seed = 1; seed <= total; seed++) if (seloCai(seed)) caiu++;
    expect(caiu / total).toBeGreaterThan(0.08);
    expect(caiu / total).toBeLessThan(0.12);
  });

  it('vitória num 9★: a semente que sorteia o selo coloca 1 na mochila; a que não sorteia, não', async () => {
    const cheio = [1, 2, 3, 4, 5, 6, 7, 8];
    let com = 0;
    let sem = 0;
    for (let s = 1; s < 5000 && (!com || !sem); s++) {
      if (seloCai(s)) com ||= s;
      else sem ||= s;
    }
    await personagem('c1', { inventario: {}, atributos: FORTE, cacadaChavesVencidas: cheio });
    const a = await executarCacada('c1', 'oryndrak', { seed: com, combateId: 'grau2-com-selo-0001' });
    expect(a.resultado.vencedor).toBe('personagem');
    expect(a.character.inventario?.[GRAU_2.SELO_ID]).toBe(1);
    expect(a.cacada.drops.some((d) => d.materialId === GRAU_2.SELO_ID)).toBe(true);

    const b = await executarCacada('c1', 'oryndrak', { seed: sem, combateId: 'grau2-sem-selo-0002' });
    expect(b.resultado.vencedor).toBe('personagem');
    expect(b.character.inventario?.[GRAU_2.SELO_ID]).toBe(1);
  });

  it('quem já liberou o Grau II não recebe mais selos', async () => {
    let com = 1;
    while (!seloCai(com)) com++;
    await personagem('c2', { inventario: {}, atributos: FORTE, grau: 2, cacadaChavesVencidas: [1, 2, 3, 4, 5, 6, 7, 8] });
    const r = await executarCacada('c2', 'oryndrak', { seed: com, combateId: 'grau2-ja-liberado-01' });
    expect(r.resultado.vencedor).toBe('personagem');
    expect(r.character.inventario?.[GRAU_2.SELO_ID]).toBeUndefined();
  });
});
