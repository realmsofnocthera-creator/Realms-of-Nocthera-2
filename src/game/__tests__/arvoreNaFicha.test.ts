import { describe, expect, it } from 'vitest';
import { bonusDaArvore } from '@/game/arvorePersonagem';
import { calcularFichaEquipamento } from '@/game/equipamento';
import { CAMINHOS_DA_ARVORE_MAP, valorDoBonusNoNo } from '@/rules/arvoreDosCaminhos';

const E = CAMINHOS_DA_ARVORE_MAP['cavaleiro-estandarte'];
const id = (nome: string) => E.nos.find((n) => n.nome === nome)!.id;

describe('Árvore dos Caminhos na ficha', () => {
  it('soma os bônus dos nós abertos como bonus:<id> e respeita a Escolha', () => {
    const arvore = { nos: [id('Golpe Pesado'), id('Olho de Marcha'), id('Voto de Ataque')], escolhas: { [id('Voto de Ataque')]: 1 } };
    const b = bonusDaArvore(arvore, 'cavaleiro');
    expect(b['bonus:dano-fisico']).toBe(valorDoBonusNoNo('dano-fisico', 'menor'));
    expect(b['bonus:chance-de-critico']).toBeGreaterThan(0);
    expect(b['bonus:dano-final']).toBeUndefined();
    expect(b['bonus:dano-contra-chefes']).toBe(valorDoBonusNoNo('dano-contra-chefes', 'escolha'));
  });

  it('ignora nó de outra classe, árvore vazia e sem classe', () => {
    expect(bonusDaArvore({ nos: [id('Golpe Pesado')], escolhas: {} }, 'feiticeiro')).toEqual({});
    expect(bonusDaArvore(undefined, 'cavaleiro')).toEqual({});
    expect(bonusDaArvore({ nos: [id('Golpe Pesado')] }, undefined)).toEqual({});
  });

  it('a ficha do equipamento recebe os bônus extras', () => {
    const base = calcularFichaEquipamento({ armaId: undefined, armadura: {} });
    const com = calcularFichaEquipamento({ armaId: undefined, armadura: {} }, [], [], [], undefined, [], { 'bonus:dano-fisico': 1.7 });
    expect(base.habilidades['bonus:dano-fisico']).toBeUndefined();
    expect(com.habilidades['bonus:dano-fisico']).toBe(1.7);
  });
});
