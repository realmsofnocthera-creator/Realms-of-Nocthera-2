import { describe, expect, it } from 'vitest';
import { estrelasDoGrupo, fitaDaEstrela, grupoDeFitas, gruposDeEstrelas, ladoNaPagina, paginasDeMonstros, primeiraEstrelaDoProximoGrupo } from '../cacadaLivro';
import { monstrosDaEstrela } from '../cacadaTela';

describe('livro da Caçada: páginas', () => {
  it('reparte em páginas de até 3, com quantidades parecidas', () => {
    expect(paginasDeMonstros([1, 2, 3]).map((p) => p.length)).toEqual([3]);
    expect(paginasDeMonstros([1, 2, 3, 4]).map((p) => p.length)).toEqual([2, 2]);
    expect(paginasDeMonstros([1, 2, 3, 4, 5]).map((p) => p.length)).toEqual([3, 2]);
    expect(paginasDeMonstros([1, 2, 3, 4, 5, 6, 7]).map((p) => p.length)).toEqual([3, 2, 2]);
    expect(paginasDeMonstros([])).toEqual([[]]);
  });
  it('mantém a ordem e não perde ninguém', () => {
    expect(paginasDeMonstros([1, 2, 3, 4, 5]).flat()).toEqual([1, 2, 3, 4, 5]);
  });
  it('alterna esquerda e direita', () => {
    expect([0, 1, 2, 3].map(ladoNaPagina)).toEqual(['esq', 'dir', 'esq', 'dir']);
  });
  it('as fitas: 1★ a 5★ no ranque Baixo e, no Alto, 6★ a 10★ e depois 11★ a 15★ (grupos de 5)', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15].map(fitaDaEstrela)).toEqual([0, 1, 2, 3, 4, 0, 1, 2, 3, 4, 0, 1, 4]);
    expect([1, 5, 6, 10, 11, 15, 16].map(grupoDeFitas)).toEqual([0, 0, 0, 0, 1, 1, 2]);
  });
  it('os grupos do seletor: faixa de cada um e se algum dos seus está liberado', () => {
    const alto = [6, 7, 8, 9, 10, 11, 12].map((estrela) => ({ estrela, liberada: estrela <= 11 }));
    expect(gruposDeEstrelas(alto)).toEqual([
      { grupo: 0, primeira: 6, ultima: 10, liberado: true },
      { grupo: 1, primeira: 11, ultima: 12, liberado: true },
    ]);
    const preso = gruposDeEstrelas([6, 7, 8, 9, 10, 11].map((estrela) => ({ estrela, liberada: estrela <= 10 })));
    expect(preso[1]).toEqual({ grupo: 1, primeira: 11, ultima: 11, liberado: false });
    expect(gruposDeEstrelas([1, 2, 3, 4, 5].map((estrela) => ({ estrela, liberada: true })))).toHaveLength(1);
  });
  it('mostra só o grupo da estrela escolhida e troca de grupo em ciclo', () => {
    const alto = [6, 7, 8, 9, 10, 11].map((estrela) => ({ estrela }));
    expect(estrelasDoGrupo(alto, 7).map((e) => e.estrela)).toEqual([6, 7, 8, 9, 10]);
    expect(estrelasDoGrupo(alto, 11).map((e) => e.estrela)).toEqual([11]);
    expect(primeiraEstrelaDoProximoGrupo(alto, 8)).toBe(11);
    expect(primeiraEstrelaDoProximoGrupo(alto, 11)).toBe(6);
    expect(primeiraEstrelaDoProximoGrupo(alto.slice(0, 5), 8)).toBe(8); // um grupo só: nada muda
  });
  it('cada monstro mostra fraquezas e resistências sem repetir', () => {
    for (let e = 1; e <= 9; e++) {
      for (const m of monstrosDaEstrela(e)) {
        expect(new Set(m.fraquezas).size).toBe(m.fraquezas.length);
        expect(new Set(m.resistencias).size).toBe(m.resistencias.length);
      }
    }
  });
});
