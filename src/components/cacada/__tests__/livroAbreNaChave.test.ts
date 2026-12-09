import { describe, expect, it } from 'vitest';
import { lugarInicial, lugarInicialDoPersonagem } from '../LivroDaCacada';
import { estrelaDaProximaChave, monstroChaveDaEstrela } from '@/lib/cacadaTela';
import { ESTRELAS_CACADA, MONSTROS_CACADA_DADOS } from '@/rules/cacada';

/**
 * BAL-10 (ciclo de testes de 09/12/2026): o monstro-chave fica na última página do livro, e o robô fez 100 lutas na 1★
 * sem achá-lo. O livro passa a abrir no monstro-chave que falta vencer.
 */
describe('o livro da Caçada abre no monstro-chave que falta vencer', () => {
  const p = (nivel: number, chaves: number[] = []) => ({ nivel, cacadaChavesVencidas: chaves });

  it('toda estrela que tranca a seguinte tem um monstro-chave', () => {
    for (const e of ESTRELAS_CACADA) {
      const seguinte = ESTRELAS_CACADA.find((x) => x.estrela === e.estrela + 1);
      if (seguinte && !seguinte.semChaveAnterior) expect(monstroChaveDaEstrela(e.estrela), `${e.estrela}★`).toBeTruthy();
    }
  });

  it('personagem novo abre no monstro-chave da 1★, não no primeiro monstro', () => {
    const lugar = lugarInicialDoPersonagem(p(2));
    expect(lugar).toEqual({ ranque: 'baixo', estrela: 1, monstroId: monstroChaveDaEstrela(1)!.id });
    expect(lugar.monstroId).not.toBe(lugarInicial().monstroId);
  });

  it('com a chave da 1★ vencida e nível para a 2★, abre na chave da 2★', () => {
    expect(estrelaDaProximaChave(p(6, [1]))).toBe(2);
    expect(lugarInicialDoPersonagem(p(6, [1])).monstroId).toBe(monstroChaveDaEstrela(2)!.id);
  });

  it('passa para o ranque Alto quando a chave que falta é de uma estrela alta', () => {
    const lugar = lugarInicialDoPersonagem(p(30, [1, 2, 3, 4, 5]));
    expect(lugar.ranque).toBe('alto');
    expect(lugar.estrela).toBe(estrelaDaProximaChave(p(30, [1, 2, 3, 4, 5])));
  });

  it('sem chave por vencer (todas vencidas), volta ao começo do livro', () => {
    const todas = [...new Set(MONSTROS_CACADA_DADOS.map((m) => m.estrela))];
    expect(estrelaDaProximaChave(p(60, todas))).toBeNull();
    expect(lugarInicialDoPersonagem(p(60, todas))).toEqual(lugarInicial());
  });
});
