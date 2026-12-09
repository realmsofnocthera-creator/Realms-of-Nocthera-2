import { describe, expect, it } from 'vitest';
import { catalogoDaSemana, LIMITE_MENSAL_DE_FRAGMENTOS_DE_ALMA } from '@/rules/loja';
import { CUSTO_TIER_SUBCLASSE } from '@/rules/subclasseTiers';

describe('Fragmentos de Alma na Loja (BAL-04)', () => {
  it('o limite do mês cobre abrir a Subclasse e o 1º nível dela, sem depender da Batalha Sangrenta', () => {
    const produto = catalogoDaSemana('2026-W50').find((p) => p.chave === 'recursos:fragmentosAlma');
    expect(produto?.limiteMensal).toBe(LIMITE_MENSAL_DE_FRAGMENTOS_DE_ALMA);
    expect(LIMITE_MENSAL_DE_FRAGMENTOS_DE_ALMA).toBeGreaterThanOrEqual(CUSTO_TIER_SUBCLASSE[0].fragmentosAlma + CUSTO_TIER_SUBCLASSE[1].fragmentosAlma);
  });
});
