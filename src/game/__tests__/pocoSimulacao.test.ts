// @vitest-environment node
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { comModificadoresDoDia, modificadoresDoDia, bonusDasCartas, escalaDoInimigo, rodadasDoOrcamento, sortearOfertaDeCartas } from '@/game/poco';
import { criarSorteioDaSemente } from '@/game/gemas';
import { simularPoco, simularPocoEmLote } from '@/game/pocoSimulacao';

describe('Poço sem Fundo: regras puras', () => {
  it('a oferta tem 3 cartas diferentes e é determinística', () => {
    const a = sortearOfertaDeCartas(criarSorteioDaSemente(5));
    expect(new Set(a).size).toBe(3);
    expect(sortearOfertaDeCartas(criarSorteioDaSemente(5))).toEqual(a);
  });
  it('o inimigo fica mais forte a cada morte', () => {
    expect(escalaDoInimigo(5)).toBeGreaterThan(escalaDoInimigo(4));
  });
  it('Fôlego soma rodadas e as cartas viram bônus por classe', () => {
    expect(rodadasDoOrcamento(['folego', 'folego'])).toBe(68);
    expect(bonusDasCartas(['furia', 'furia'], 'barbaro')['dano-fisico']).toBe(60);
    expect(bonusDasCartas(['furia'], 'feiticeiro')['dano-magico']).toBe(30);
  });
});

describe('Poço sem Fundo: bônus e ônus do dia', () => {
  it('o mesmo dia dá o mesmo resultado, com elementos diferentes', () => {
    const a = modificadoresDoDia('2026-12-07');
    expect(modificadoresDoDia('2026-12-07')).toEqual(a);
    expect(a.bonus.elemento).not.toBe(a.onus.elemento);
    for (let d = 1; d <= 28; d++) {
      const m = modificadoresDoDia(`2026-12-${String(d).padStart(2, '0')}`);
      expect(m.bonus.elemento).not.toBe(m.onus.elemento);
    }
  });
  it('os dias variam', () => {
    const vistos = new Set(Array.from({ length: 30 }, (_, i) => modificadoresDoDia(`2026-12-${String(i + 1).padStart(2, '0')}`).bonus.elemento));
    expect(vistos.size).toBeGreaterThan(3);
  });
  it('soma fraqueza no elemento do bônus e resistência no do ônus, sem mexer no monstro original', () => {
    const base = { modificadoresElementais: { fogo: 40 } } as never;
    const m = comModificadoresDoDia(base, { dia: 'x', bonus: { elemento: 'fogo', percentual: 30 }, onus: { elemento: 'sombrio', percentual: 40 } });
    expect(m.modificadoresElementais).toEqual({ fogo: 70, sombrio: -40 });
    expect((base as { modificadoresElementais: object }).modificadoresElementais).toEqual({ fogo: 40 });
  });
});

describe('simulação do Poço', () => {
  it('uma corrida termina e é determinística', () => {
    const a = simularPoco('barbaro', 'divino12', 'buildNaMedia', 'ofensiva', 1);
    expect(a.inimigos).toBeGreaterThanOrEqual(0);
    expect(simularPoco('barbaro', 'divino12', 'buildNaMedia', 'ofensiva', 1)).toEqual(a);
  });

  it.runIf(!!process.env.RELATORIO_POCO)('gera os números do relatório', () => {
    const classes = ['barbaro', 'cavaleiro', 'feiticeiro', 'bandido', 'profeta', 'samurai'];
    const linhas = simularPocoEmLote(classes, [{ equipamento: 'mitico10', cenario: 'semGemas' }, { equipamento: 'divino12', cenario: 'buildNaMedia' }], ['ofensiva', 'defensiva', 'aleatoria'], 30);
    writeFileSync(process.env.RELATORIO_POCO as string, JSON.stringify(linhas, null, 2));
    expect(linhas.length).toBe(36);
  }, 600000);

  it.runIf(!!process.env.RELATORIO_POCO_DIAS)('compara os 14 dias com bônus e ônus', () => {
    const classes = ['barbaro', 'cavaleiro', 'feiticeiro', 'bandido', 'profeta', 'samurai'];
    const saida = Array.from({ length: 14 }, (_, i) => {
      const dia = `2026-12-${String(i + 1).padStart(2, '0')}`;
      return { dia, mod: modificadoresDoDia(dia), linhas: simularPocoEmLote(classes, [{ equipamento: 'mitico10', cenario: 'semGemas' }, { equipamento: 'divino12', cenario: 'buildNaMedia' }], ['ofensiva'], 10, { dia }) };
    });
    writeFileSync(process.env.RELATORIO_POCO_DIAS as string, JSON.stringify(saida, null, 2));
  }, 900000);

  it.runIf(!!process.env.RELATORIO_POCO_VARREDURA)('varre o crescimento e o orçamento', () => {
    const classes = ['barbaro', 'cavaleiro', 'feiticeiro', 'bandido', 'profeta', 'samurai'];
    const saida: unknown[] = [];
    for (const [crescimento, orcamento, primeiro] of [[0.06, 60, 1.2], [0.1, 60, 1.2], [0.15, 60, 1.2], [0.1, 30, 1.2], [0.08, 60, 0.8], [0.08, 40, 0.8], [0.1, 40, 0.8], [0.1, 40, 0.6]]) {
      const linhas = simularPocoEmLote(classes, [{ equipamento: 'mitico10', cenario: 'semGemas' }, { equipamento: 'divino12', cenario: 'buildNaMedia' }], ['ofensiva'], 20, { crescimento, orcamento, primeiro });
      saida.push({ crescimento, orcamento, primeiro, linhas });
    }
    writeFileSync(process.env.RELATORIO_POCO_VARREDURA as string, JSON.stringify(saida, null, 2));
  }, 900000);
});
