import { describe, it, expect } from 'vitest';
import { GRAU_2, estadoDoGrau2, grauDoPersonagem, nivelMaximoDoPersonagem } from '@/rules/grau';
import { XP_TABLE } from '@/rules/xpTable';

describe('Grau II: regras', () => {
  it('sem o campo é Grau I (nível máximo 30); com o Grau II, 60', () => {
    expect(grauDoPersonagem(undefined)).toBe(1);
    expect(grauDoPersonagem({})).toBe(1);
    expect(grauDoPersonagem({ grau: 2 })).toBe(2);
    expect(grauDoPersonagem({ grau: 7 })).toBe(1); // lixo no banco não libera nada
    expect(nivelMaximoDoPersonagem({})).toBe(30);
    expect(nivelMaximoDoPersonagem({ grau: 2 })).toBe(60);
  });

  it('o que o Yuri decidiu: 10 selos, 40.000 de ouro, 10% nos monstros 9★', () => {
    expect(GRAU_2.SELOS_NECESSARIOS).toBe(10);
    expect(GRAU_2.OURO).toBe(40_000);
    expect(GRAU_2.CHANCE_DO_DROP_PERCENTUAL).toBe(10);
    expect(GRAU_2.ESTRELA_DO_DROP).toBe(9);
    expect(GRAU_2.NIVEL_MAXIMO).toBe(60);
  });

  const base = { nivel: 30, ouro: 40_000, inventario: { [GRAU_2.SELO_ID]: 10 } };

  it('estado: o primeiro motivo que impede, na ordem nível, selos e ouro', () => {
    expect(estadoDoGrau2(base)).toMatchObject({ podeLiberar: true, grau: 1 });
    expect(estadoDoGrau2({ ...base, nivel: 29 })).toMatchObject({ podeLiberar: false, motivo: 'nivelInsuficiente' });
    expect(estadoDoGrau2({ ...base, inventario: { [GRAU_2.SELO_ID]: 9 } })).toMatchObject({ podeLiberar: false, motivo: 'selosInsuficientes' });
    expect(estadoDoGrau2({ ...base, inventario: {} })).toMatchObject({ podeLiberar: false, motivo: 'selosInsuficientes' });
    expect(estadoDoGrau2({ ...base, ouro: 39_999 })).toMatchObject({ podeLiberar: false, motivo: 'ouroInsuficiente' });
    expect(estadoDoGrau2({ ...base, grau: 2 })).toMatchObject({ podeLiberar: false, motivo: 'jaLiberado', grau: 2 });
    expect(estadoDoGrau2({ ...base, nivel: 45, grau: 2 }).selos).toEqual({ tem: 10, precisa: 10 });
  });
});

describe('Curva de XP do Grau II (+6,5% por nível)', () => {
  it('cobre do nível 1 ao 60, sem buracos', () => {
    for (let n = 1; n <= 60; n++) expect(XP_TABLE[n], `nível ${n}`).toBeGreaterThan(0);
    expect(XP_TABLE[61]).toBeUndefined();
  });

  it('o Grau I continua igual: o nível 30 pede 4.200', () => {
    expect(XP_TABLE[1]).toBe(20);
    expect(XP_TABLE[30]).toBe(4200);
  });

  it('cada nível de 31 a 60 vale o anterior +6,5%, arredondado para a dezena', () => {
    for (let n = 31; n <= 60; n++) {
      const esperado = Math.round((XP_TABLE[n - 1] * 1.065) / 10) * 10;
      expect(XP_TABLE[n], `nível ${n}`).toBe(esperado);
    }
  });

  it('subir do 30 ao 60 pede 362.130 de XP (10,5× o Grau I inteiro, de 34.600)', () => {
    let soma = 0;
    for (let n = 30; n <= 59; n++) soma += XP_TABLE[n];
    expect(soma).toBe(362_130);
  });
});
