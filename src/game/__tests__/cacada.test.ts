import { describe, it, expect } from 'vitest';
import {
  estadoDaEstrela,
  estrelasLiberadas,
  ranqueLiberado,
  sortearDrops,
  sorteioDeDrops,
  validarEntradaCacada,
  xpDaCacada,
} from '@/game/cacada';

/** Provação da Caçada — liberação, XP com trava e drops (regras de 12/10/2026). */
describe('Liberação das estrelas', () => {
  it('1★ abre só pelo nível 2', () => {
    expect(estadoDaEstrela(1, 1, [])).toEqual({ liberada: false, motivo: 'nivelInsuficiente' });
    expect(estadoDaEstrela(1, 2, [])).toEqual({ liberada: true });
  });

  it('as seguintes pedem o nível mínimo e o monstro-chave da anterior', () => {
    expect(estadoDaEstrela(2, 5, [])).toEqual({ liberada: false, motivo: 'chaveAnteriorPendente' });
    expect(estadoDaEstrela(2, 4, [1])).toEqual({ liberada: false, motivo: 'nivelInsuficiente' });
    expect(estadoDaEstrela(2, 5, [1])).toEqual({ liberada: true });
    expect(estrelasLiberadas(12, [1, 2, 3])).toEqual([1, 2, 3, 4]);
    expect(estadoDaEstrela(99, 60, [])).toEqual({ liberada: false, motivo: 'estrelaInvalida' });
  });

  it('a 10★ (Grau II) abre no nível 31 sem exigir o monstro-chave da 9★ (a 9★ não tem chave)', () => {
    expect(estadoDaEstrela(10, 30, [1, 2, 3, 4, 5, 6, 7, 8])).toEqual({ liberada: false, motivo: 'nivelInsuficiente' });
    expect(estadoDaEstrela(10, 31, [])).toEqual({ liberada: true });
    expect(estrelasLiberadas(31, [1, 2, 3, 4, 5, 6, 7, 8])).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('a 11★ pede o nível 40 e o monstro-chave da 10★ (Morthalak)', () => {
    expect(estadoDaEstrela(11, 39, [10])).toEqual({ liberada: false, motivo: 'nivelInsuficiente' });
    expect(estadoDaEstrela(11, 40, [])).toEqual({ liberada: false, motivo: 'chaveAnteriorPendente' });
    expect(estadoDaEstrela(11, 40, [1, 2, 3, 4, 5, 6, 7, 8, 9])).toEqual({ liberada: false, motivo: 'chaveAnteriorPendente' });
    expect(estadoDaEstrela(11, 40, [10])).toEqual({ liberada: true });
    expect(estrelasLiberadas(40, [10])).toContain(11);
  });

  it('a 12★ pede o nível 50 e o monstro-chave da 11★ (Valdrakhor)', () => {
    expect(estadoDaEstrela(12, 49, [11])).toEqual({ liberada: false, motivo: 'nivelInsuficiente' });
    expect(estadoDaEstrela(12, 50, [10])).toEqual({ liberada: false, motivo: 'chaveAnteriorPendente' });
    expect(estadoDaEstrela(12, 50, [11])).toEqual({ liberada: true });
  });

  it('na 10★ o XP cheio dura 8 níveis acima do mínimo, e depois cai 25% por nível até o piso', () => {
    expect(xpDaCacada(112, 31, 39, 8)).toBe(112);
    expect(xpDaCacada(112, 31, 40, 8)).toBe(84);
    expect(xpDaCacada(112, 31, 42, 8)).toBe(28);
    expect(xpDaCacada(112, 31, 43, 8)).toBe(28); // o piso de 25% (BAL-03): antes zerava
    expect(xpDaCacada(112, 31, 60, 8)).toBe(28);
    expect(xpDaCacada(112, 31, 35)).toBe(84); // o padrão (3 níveis) continua valendo para as outras
  });

  it('ranque alto: nível 20 e o monstro-chave da 5★', () => {
    expect(ranqueLiberado('baixo', 2, [])).toBe(true);
    expect(ranqueLiberado('alto', 30, [1, 2, 3, 4])).toBe(false);
    expect(ranqueLiberado('alto', 19, [1, 2, 3, 4, 5])).toBe(false);
    expect(ranqueLiberado('alto', 20, [1, 2, 3, 4, 5])).toBe(true);
  });

  it('validação da entrada no servidor', () => {
    expect(validarEntradaCacada('rato-da-floresta', 2, [])).toMatchObject({ ok: true });
    expect(validarEntradaCacada('vargheist', 30, [])).toEqual({ ok: false, motivo: 'chaveAnteriorPendente' });
    expect(validarEntradaCacada('rato-da-peste', 30, [])).toEqual({ ok: false, motivo: 'monstroInvalido' });
    expect(validarEntradaCacada(42, 30, [])).toEqual({ ok: false, motivo: 'monstroInvalido' });
  });
});

describe('XP com a trava contra farm', () => {
  it('cheio até o mínimo + 3, depois −25% por nível até o piso de 25% (BAL-03: antes zerava)', () => {
    expect([2, 5, 6, 7, 8, 9, 30].map((n) => xpDaCacada(100, 2, n))).toEqual([100, 100, 75, 50, 25, 25, 25]);
  });
  it('uma luta vencida nunca paga 0 XP: o piso arredonda para no mínimo 1', () => {
    // a 1★ dá 2 XP: 25% seria 0,5
    expect(xpDaCacada(2, 2, 30)).toBe(1);
    expect(xpDaCacada(8, 8, 20)).toBe(2);
    // quem não dá XP continua sem dar
    expect(xpDaCacada(0, 2, 30)).toBe(0);
  });
});

describe('Drops', () => {
  const urso = ['pele-grossa-de-urso', 'garra-de-urso', 'gordura-densa', 'coracao-de-urso-gigante'];

  it('o Comum sempre cai; os outros pela chance da raridade', () => {
    expect(sortearDrops(urso, () => 99.9)).toEqual([{ materialId: 'pele-grossa-de-urso', quantidade: 1 }]);
    expect(sortearDrops(urso, () => 0).map((d) => d.materialId)).toEqual(urso);
    // 34,9 < 35% (Raro) cai; 12% (Muito raro) e 4% (Épico) não
    expect(sortearDrops(urso, () => 34.9).map((d) => d.materialId)).toEqual(['pele-grossa-de-urso', 'garra-de-urso']);
  });

  it('a Sorte soma na chance (em pontos)', () => {
    expect(sortearDrops(urso, () => 36).length).toBe(1);
    expect(sortearDrops(urso, () => 36, 2).length).toBe(2);
  });

  it('o sorteio sai da semente: mesma semente, mesmos drops; a frequência bate com as chances', () => {
    expect(sortearDrops(urso, sorteioDeDrops(123))).toEqual(sortearDrops(urso, sorteioDeDrops(123)));
    let raros = 0;
    for (let seed = 1; seed <= 4000; seed++) {
      if (sortearDrops(urso, sorteioDeDrops(seed)).some((d) => d.materialId === 'garra-de-urso')) raros++;
    }
    expect(raros / 4000).toBeGreaterThan(0.31);
    expect(raros / 4000).toBeLessThan(0.39);
  });
});
