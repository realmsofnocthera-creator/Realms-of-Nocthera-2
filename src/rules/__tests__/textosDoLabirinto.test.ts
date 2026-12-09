import { describe, expect, it } from 'vitest';
import { ITENS_DO_LABIRINTO } from '@/rules/labirinto';
import { ID_DA_MOEDA } from '@/rules/arvoreBase';

describe('os itens do Labirinto (TXT-01)', () => {
  it('a Árvore dos Caminhos já usa os 4 itens, então a descrição não fala no futuro', () => {
    const ids = Object.keys(ITENS_DO_LABIRINTO);
    expect(ids).toHaveLength(4);
    for (const id of ids) {
      expect(Object.values(ID_DA_MOEDA), id).toContain(id);
      expect(ITENS_DO_LABIRINTO[id].descricao, id).toMatch(/Usad[oa] na Árvore dos Caminhos\./);
      expect(ITENS_DO_LABIRINTO[id].descricao, id).not.toMatch(/[Ss]erá usad/);
    }
  });
});
