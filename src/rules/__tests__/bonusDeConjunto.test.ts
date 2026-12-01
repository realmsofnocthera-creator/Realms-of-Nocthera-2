import { describe, it, expect } from 'vitest';
import { BONUS_DE_CONJUNTO, BONUS_DE_CONJUNTO_MAP, passivasAtivas, PECAS_DO_CONJUNTO_COMPLETO } from '@/rules/bonusDeConjunto';
import { ARMAS_BASE } from '@/rules/armasCatalogo';
import { MONSTROS_CACADA_DADOS } from '@/rules/cacada';
import { PECAS_ARMADURA as PECAS } from '@/rules/armadurasCatalogo';

describe('Bônus de conjunto Divino (12★)', () => {
  const doze = MONSTROS_CACADA_DADOS.filter((m) => m.estrela === 12).map((m) => m.id);

  it('há um conjunto de bônus para cada um dos 12 monstros 12★, ligado ao conjunto Divino de armadura e à arma Divina', () => {
    expect(BONUS_DE_CONJUNTO.map((b) => b.monstroId).sort()).toEqual([...doze].sort());
    for (const b of BONUS_DE_CONJUNTO) {
      const pecas = PECAS.filter((p) => p.conjuntoId === b.conjuntoId);
      expect(pecas, b.conjuntoId).toHaveLength(5);
      expect(pecas.every((p) => p.raridade === 'divino'), b.conjuntoId).toBe(true);
      expect(ARMAS_BASE.some((a) => a.monstroId === b.monstroId && a.raridade === 'divino'), b.monstroId).toBe(true);
    }
  });

  it('só o Divino tem bônus: o Mítico não tem conjunto de bônus', () => {
    for (const p of PECAS.filter((x) => x.raridade === 'mitico')) expect(BONUS_DE_CONJUNTO_MAP[p.conjuntoId], p.conjuntoId).toBeUndefined();
  });

  it('4 passivas por conjunto, a primeira em 2 ou 3 peças e a única nas 6 peças, com nomes únicos', () => {
    const nomes = new Set<string>();
    for (const b of BONUS_DE_CONJUNTO) {
      expect([2, 3]).toContain(b.degrauInicial);
      expect(b.passivas.map((p) => p.pecas), b.conjuntoId).toEqual([b.degrauInicial, 4, 5, PECAS_DO_CONJUNTO_COMPLETO]);
      for (const p of b.passivas) {
        expect(p.efeito.length, p.nome).toBeGreaterThan(10);
        nomes.add(p.nome);
      }
    }
    expect(nomes.size).toBe(BONUS_DE_CONJUNTO.length * 4);
  });

  it('as passivas somam: com 4 peças valem também as de 2 ou 3, e só 6 peças ativam a única', () => {
    const s = 'seraphyel-divino';
    expect(passivasAtivas(s, 1)).toHaveLength(0);
    expect(passivasAtivas(s, 2).map((p) => p.pecas)).toEqual([2]);
    expect(passivasAtivas(s, 3).map((p) => p.pecas)).toEqual([2]);
    expect(passivasAtivas(s, 4).map((p) => p.pecas)).toEqual([2, 4]);
    expect(passivasAtivas(s, 6).map((p) => p.nome).at(-1)).toBe('Seis Asas');
    expect(passivasAtivas('kragmoor-divino', 2)).toHaveLength(0); // este começa em 3
    expect(passivasAtivas('kragmoor-divino', 3)).toHaveLength(1);
    expect(passivasAtivas('nao-existe', 6)).toEqual([]);
  });
});
