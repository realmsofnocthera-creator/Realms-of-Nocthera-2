import { describe, expect, it } from 'vitest';
import { iconeDaHabilidade } from '@/assets/habilidadesArmadura';
import { HABILIDADES_ARMADURA } from '@/rules/habilidadesArmadura';

describe('ícones das habilidades de armadura', () => {
  // As 20 exclusivas dos conjuntos 10★, 11★ e 12★ (Grau II, 01/12/2026) esperam o ícone (arte no final). Quando entrar, esvazie esta lista (o teste avisa).
  const SEM_ICONE_AINDA = ['casca-de-gravoskar', 'brasa-de-nythralis', 'veu-de-umbrakhaan', 'fome-de-morthalak', 'sentenca-de-aurelhion', 'teia-de-nhyssara', 'tempestade-de-veyranthor', 'coroa-de-valdrakhor', 'asas-de-seraphyel', 'forja-de-kragmoor', 'olhar-de-ishvaleth', 'mare-de-thyrmakar', 'monte-de-vhorgrim', 'veus-de-nyxarael', 'geada-de-cryshanth', 'instante-de-zhallurex', 'cobranca-de-morgaroth', 'coro-de-elythrael', 'ruina-de-drazhkorath', 'julgamento-de-ozrakhael'];

  it('toda habilidade tem ícone (são 106; as 20 exclusivas da 10★ ao 12★ esperam a arte)', () => {
    expect(HABILIDADES_ARMADURA).toHaveLength(106);
    for (const id of SEM_ICONE_AINDA) expect(iconeDaHabilidade(id), `${id} já tem ícone: tire da lista`).toBeNull();
    expect(HABILIDADES_ARMADURA.filter((h) => !iconeDaHabilidade(h.id) && !SEM_ICONE_AINDA.includes(h.id)).map((h) => h.id)).toEqual([]);
  });
  it('habilidade que não existe fica sem ícone', () => {
    expect(iconeDaHabilidade('nao-existe')).toBeNull();
  });
});
