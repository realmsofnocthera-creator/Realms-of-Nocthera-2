import { describe, expect, it } from 'vitest';
import { HABILIDADES_ARMADURA, HABILIDADES_ARMADURA_MAP } from '@/rules/habilidadesArmadura';
import {
  BONUS_DE_GEMA,
  BONUS_DE_GEMA_ATIVOS,
  BONUS_DE_GEMA_MAP,
  CHANCE_DA_HABILIDADE_POR_RARIDADE,
  CHANCE_DA_RARIDADE_NA_PURIFICACAO,
  CHANCE_DO_SECUNDARIO_POR_RARIDADE,
  DROP_DE_GEMA_BRUTA_POR_ESTRELA,
  ENCAIXES_POR_PECA,
  PECAS_COM_ENCAIXE,
  PO_AO_DERRETER,
  RARIDADES_DE_GEMA,
  SECUNDARIOS_POR_RARIDADE,
  intervaloDoBonus,
  quantidadeDeEncaixes,
  type RaridadeDeGema,
} from '@/rules/gemas';
import { HABILIDADES_DE_GEMA, HABILIDADES_DE_GEMA_ATIVAS } from '@/rules/gemasHabilidades';

const soma = (v: readonly number[]) => v.reduce((s, x) => s + x, 0);

describe('tabelas de chance das gemas', () => {
  it('toda linha de chance soma 100%', () => {
    for (const r of RARIDADES_DE_GEMA) {
      expect(soma(CHANCE_DA_HABILIDADE_POR_RARIDADE[r])).toBeCloseTo(100, 6);
      expect(soma(CHANCE_DO_SECUNDARIO_POR_RARIDADE[r])).toBeCloseTo(100, 6);
    }
    for (const t of Object.values(CHANCE_DA_RARIDADE_NA_PURIFICACAO)) {
      expect(t).toHaveLength(RARIDADES_DE_GEMA.length);
      expect(soma(t)).toBeCloseTo(100, 6);
    }
    for (const t of Object.values(DROP_DE_GEMA_BRUTA_POR_ESTRELA)) expect(soma(t)).toBeCloseTo(100, 6);
  });

  it('a recalibragem do Yuri: T4 Divino 25% na habilidade e 10% no secundário', () => {
    expect(CHANCE_DA_HABILIDADE_POR_RARIDADE.divino[3]).toBe(25);
    expect(CHANCE_DO_SECUNDARIO_POR_RARIDADE.divino[3]).toBe(10);
  });

  it('o T4 só sobe com a raridade (nunca desce)', () => {
    for (const tabela of [CHANCE_DA_HABILIDADE_POR_RARIDADE, CHANCE_DO_SECUNDARIO_POR_RARIDADE]) {
      for (let i = 1; i < RARIDADES_DE_GEMA.length; i++) {
        expect(tabela[RARIDADES_DE_GEMA[i]][3]).toBeGreaterThanOrEqual(tabela[RARIDADES_DE_GEMA[i - 1]][3]);
      }
    }
  });

  it('secundários por raridade: 0, 1, 1, 2, 3, 4, 5 e pó 1, 3, 5, 20, 60, 120, 250', () => {
    expect(RARIDADES_DE_GEMA.map((r) => SECUNDARIOS_POR_RARIDADE[r])).toEqual([0, 1, 1, 2, 3, 4, 5]);
    expect(RARIDADES_DE_GEMA.map((r) => PO_AO_DERRETER[r])).toEqual([1, 3, 5, 20, 60, 120, 250]);
  });
});

describe('encaixes', () => {
  it('Mítico tem 8 e Divino tem 11; Épico e abaixo não têm', () => {
    const total = (r: 'mitico' | 'divino') => soma(PECAS_COM_ENCAIXE.map((p) => ENCAIXES_POR_PECA[r][p]));
    expect(total('mitico')).toBe(8);
    expect(total('divino')).toBe(11);
    for (const r of ['comum', 'incomum', 'raro', 'epico', 'lendario']) expect(quantidadeDeEncaixes(r, 'peitoral')).toBe(0);
    expect(quantidadeDeEncaixes('divino', 'peitoral')).toBe(3);
    expect(quantidadeDeEncaixes('mitico', 'arma')).toBe(1);
  });
});

describe('os 50 bônus secundários', () => {
  it('são 50, com ids únicos, 8 fracos, 16 médios, 17 fortes e 9 cobiçados', () => {
    expect(BONUS_DE_GEMA).toHaveLength(50);
    expect(new Set(BONUS_DE_GEMA.map((b) => b.id)).size).toBe(50);
    const por = (c: number) => BONUS_DE_GEMA.filter((b) => b.categoria === c).length;
    expect([por(1), por(2), por(3), por(4)]).toEqual([8, 16, 17, 9]);
  });

  it('só os que o motor já aplica entram no sorteio; há ao menos um de cada categoria', () => {
    expect(BONUS_DE_GEMA_ATIVOS.every((b) => b.motor === 'ja')).toBe(true);
    for (const c of [1, 2, 3, 4]) expect(BONUS_DE_GEMA_ATIVOS.some((b) => b.categoria === c)).toBe(true);
  });

  it('a faixa da Força segue o exemplo do Yuri (proporção do pico) e o máximo da Divina é o pico', () => {
    const forca = { ...BONUS_DE_GEMA_MAP['forca-pontos'], pico: 35 };
    const faixas = (['comum', 'raro', 'muitoRaro', 'epico', 'lendario', 'mitico', 'divino'] as const).map((r) => intervaloDoBonus(forca, r));
    expect(faixas).toEqual([[2, 5], [4, 8], [7, 12], [9, 16], [13, 23], [17, 28], [21, 35]]);
  });

  it('o intervalo só cresce com a raridade e o máximo da Divina é o pico', () => {
    for (const b of BONUS_DE_GEMA) {
      expect(intervaloDoBonus(b, 'divino')[1]).toBe(b.pico);
      const ordem: RaridadeDeGema[] = ['comum', 'raro', 'muitoRaro', 'epico', 'lendario', 'mitico', 'divino'];
      for (let i = 1; i < ordem.length; i++) {
        const [a0, a1] = intervaloDoBonus(b, ordem[i - 1]);
        const [b0, b1] = intervaloDoBonus(b, ordem[i]);
        expect(b0).toBeGreaterThanOrEqual(a0);
        expect(b1).toBeGreaterThanOrEqual(a1);
      }
    }
  });
});

describe('habilidades principais possíveis', () => {
  const armadura = HABILIDADES_DE_GEMA.filter((h) => h.origem === 'armadura');
  const assinatura = HABILIDADES_DE_GEMA.filter((h) => h.origem === 'assinatura');

  it('82 de armadura (sem as 24 exclusivas de conjunto) e 30 de assinatura', () => {
    expect(armadura).toHaveLength(82);
    expect(assinatura).toHaveLength(30);
    expect(new Set(HABILIDADES_DE_GEMA.map((h) => h.id)).size).toBe(112);
  });

  it('as de armadura existem no catálogo e nenhuma é exclusiva de conjunto', () => {
    for (const h of armadura) {
      const original = HABILIDADES_ARMADURA_MAP[h.id];
      expect(original, h.id).toBeDefined();
      expect(original.exclusivaDe, h.id).toBeUndefined();
    }
    const fora = HABILIDADES_ARMADURA.filter((h) => !armadura.some((a) => a.id === h.id));
    expect(fora.filter((h) => !h.exclusivaDe)).toEqual([]);
  });

  it('a habilidade de gema nunca é um bônus secundário (e vice-versa)', () => {
    const ids = new Set(HABILIDADES_DE_GEMA.map((h) => h.id));
    for (const b of BONUS_DE_GEMA) expect(ids.has(b.id)).toBe(false);
  });

  it('entram no sorteio as 75 de armadura que o motor aplica e as 30 de assinatura; as 7 de coleta ficam fora', () => {
    const deArmadura = HABILIDADES_DE_GEMA_ATIVAS.filter((h) => h.origem === 'armadura');
    expect(deArmadura).toHaveLength(75);
    expect(deArmadura.every((h) => HABILIDADES_ARMADURA_MAP[h.id].situacao === 'motorAtual')).toBe(true);
    expect(HABILIDADES_DE_GEMA_ATIVAS.filter((h) => h.origem === 'assinatura')).toHaveLength(30);
    const fora = HABILIDADES_DE_GEMA.filter((h) => !HABILIDADES_DE_GEMA_ATIVAS.includes(h));
    expect(fora).toHaveLength(7);
    expect(fora.every((h) => HABILIDADES_ARMADURA_MAP[h.id].situacao === 'sistemaFuturo')).toBe(true); // coleta do mundo: não há sistema ainda
  });

  it('todo tipo tem habilidade em alguma categoria (o sorteio nunca fica sem opção)', () => {
    // Ofensiva e Mágica não têm T1; Defensiva e Mágica não têm T4 ativa: o sorteio reajusta os pesos (ver game/gemas.test.ts).
    for (const tipo of ['ofensiva', 'defensiva', 'magica', 'suporte'] as const) {
      expect(HABILIDADES_DE_GEMA_ATIVAS.some((h) => h.tipo === tipo && (h.categoria === 2 || h.categoria === 3)), tipo).toBe(true);
    }
  });
});

describe('o marcador `situacao` das habilidades de armadura bate com o motor', () => {
  it('toda habilidade marcada motorAtual está aplicada no motor (e nenhuma aplicada fica fora)', async () => {
    const { HABILIDADES_ARMADURA_APLICADAS } = await import('@/game/habilidadesArmaduraEfeitos');
    for (const h of HABILIDADES_ARMADURA) {
      if (h.situacao === 'motorAtual') expect(HABILIDADES_ARMADURA_APLICADAS.has(h.id), h.id).toBe(true);
      else expect(HABILIDADES_ARMADURA_APLICADAS.has(h.id), h.id).toBe(false);
    }
  });
});
