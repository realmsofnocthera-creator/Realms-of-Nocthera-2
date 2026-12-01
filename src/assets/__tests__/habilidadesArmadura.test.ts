import { describe, expect, it } from 'vitest';
import { iconeDaHabilidade } from '@/assets/habilidadesArmadura';
import { HABILIDADES_ARMADURA } from '@/rules/habilidadesArmadura';

describe('ícones das habilidades de armadura', () => {
  // As 4 exclusivas dos conjuntos 10★ (Grau II, 01/12/2026) esperam o ícone (arte no final). Quando entrar, esvazie esta lista (o teste avisa).
  const SEM_ICONE_AINDA = ['casca-de-gravoskar', 'brasa-de-nythralis', 'veu-de-umbrakhaan', 'fome-de-morthalak'];

  it('toda habilidade tem ícone (são 90; as 4 exclusivas da 10★ esperam a arte)', () => {
    expect(HABILIDADES_ARMADURA).toHaveLength(90);
    for (const id of SEM_ICONE_AINDA) expect(iconeDaHabilidade(id), `${id} já tem ícone: tire da lista`).toBeNull();
    expect(HABILIDADES_ARMADURA.filter((h) => !iconeDaHabilidade(h.id) && !SEM_ICONE_AINDA.includes(h.id)).map((h) => h.id)).toEqual([]);
  });
  it('habilidade que não existe fica sem ícone', () => {
    expect(iconeDaHabilidade('nao-existe')).toBeNull();
  });
});
