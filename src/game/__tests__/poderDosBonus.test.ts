// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { poderDosBonus, partesDoPoderDosBonus } from '@/game/poderDosBonus';
import { poderMaximoDaClasse } from '@/game/poderMaximoSimulacao';
import { calcularFichaEquipamento } from '@/game/equipamento';
import { PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR } from '@/rules/gemas';
import { BONUS_DE_GEMA_MAP } from '@/rules/gemas';

describe('Poder dos bônus', () => {
  it('ficha vazia não dá Poder', () => {
    const f = calcularFichaEquipamento(undefined);
    expect(poderDosBonus(f, 0)).toBe(0);
  });

  it('HP vale 1 de Poder a cada 5 e Defesa 1 para 1', () => {
    const f = calcularFichaEquipamento(undefined);
    f.hpExtra = 100;
    expect(poderDosBonus(f, 30)).toBe(50);
  });

  it('bônus de gema no pico vale 20 de Poder; os que a ficha já soma não contam duas vezes', () => {
    const f = calcularFichaEquipamento(undefined);
    f.habilidades[PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR + 'dano-final'] = BONUS_DE_GEMA_MAP['dano-final'].pico;
    expect(poderDosBonus(f, 0)).toBe(20);
    f.habilidades[PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR + 'forca-pontos'] = BONUS_DE_GEMA_MAP['forca-pontos'].pico;
    expect(poderDosBonus(f, 0)).toBe(20);
  });

  it('o bônus de economia vale menos que o de combate', () => {
    const f = calcularFichaEquipamento(undefined);
    f.habilidades[PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR + 'xp-ganho'] = BONUS_DE_GEMA_MAP['xp-ganho'].pico;
    expect(poderDosBonus(f, 0)).toBe(8);
  });

  it('o máximo de cada classe é maior que a soma dos atributos sozinha e tem partes', () => {
    for (const c of ['barbaro', 'cavaleiro', 'feiticeiro', 'bandido', 'profeta', 'samurai']) {
      const m = poderMaximoDaClasse(c);
      expect(m.bonus).toBeGreaterThan(0);
      expect(m.total).toBe(m.atributos + m.habilidadesDeArmadura + m.bonus);
      expect(m.partes.length).toBeGreaterThan(2);
    }
    expect(partesDoPoderDosBonus(calcularFichaEquipamento(undefined), 0)).toEqual([]);
  });

  it('a redução de dano só conta até o teto de 80%', () => {
    const f = (v: number) => {
      const x = calcularFichaEquipamento(undefined);
      x.habilidades[PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR + 'reducao-de-dano-fisico'] = v;
      return poderDosBonus(x, 0);
    };
    expect(f(80)).toBeGreaterThan(0);
    expect(f(150)).toBe(f(80));
    expect(f(40)).toBeLessThan(f(80));
  });
});
