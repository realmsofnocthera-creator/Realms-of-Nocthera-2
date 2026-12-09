import { describe, it, expect } from 'vitest';
import {
  DESENVOLVIMENTO_MENU,
  DESENVOLVIMENTO_SECAO_PADRAO,
  secoesVisiveis,
} from '@/rules/desenvolvimentoMenu';

describe('DESENVOLVIMENTO_MENU', () => {
  it('contém exatamente 8 itens na ordem esperada', () => {
    expect(DESENVOLVIMENTO_MENU).toHaveLength(8);
    const ids = DESENVOLVIMENTO_MENU.map((item) => item.id);
    expect(ids).toEqual([
      'atributos',
      'subclasse',
      'melhorarHabilidade',
      'avancoHabilidade',
      'maestrias',
      'arvore',
      'runas',
      'grau2',
    ]);
  });

  it('o Grau II só aparece no menu a partir do nível 20', () => {
    expect(secoesVisiveis(1).map((i) => i.id)).not.toContain('grau2');
    expect(secoesVisiveis(19).map((i) => i.id)).not.toContain('grau2');
    expect(secoesVisiveis(20).map((i) => i.id)).toContain('grau2');
    expect(secoesVisiveis(60).map((i) => i.id)).toContain('grau2');
    expect(secoesVisiveis(1)).toHaveLength(5);
    // a Árvore dos Caminhos só aparece a partir do nível 31
    expect(secoesVisiveis(30).map((i) => i.id)).not.toContain('arvore');
    expect(secoesVisiveis(31).map((i) => i.id)).toContain('arvore');
    expect(secoesVisiveis(30).map((i) => i.id)).not.toContain('runas');
    expect(secoesVisiveis(31).map((i) => i.id)).toContain('runas');
  });

  it('todos os itens estão liberados (Maestrias liberadas em 23/10/2026)', () => {
    expect(DESENVOLVIMENTO_MENU.every((item) => item.disponivel)).toBe(true);
  });

  it('DESENVOLVIMENTO_SECAO_PADRAO é "atributos"', () => {
    expect(DESENVOLVIMENTO_SECAO_PADRAO).toBe('atributos');
  });
});
