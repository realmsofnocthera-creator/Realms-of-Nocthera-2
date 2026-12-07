// @vitest-environment node
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bonusDasCartas, escalaDoInimigo, rodadasDoOrcamento, sortearOfertaDeCartas } from '@/game/poco';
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
