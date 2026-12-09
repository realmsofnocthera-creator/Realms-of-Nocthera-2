// @vitest-environment node
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { simularCorrida, simularLabirinto } from '@/game/labirintoSimulacao';

describe('simulação do Labirinto', () => {
  it('uma corrida termina e é determinística', () => {
    const a = simularCorrida('barbaro', 'divino12', 'buildNaMedia', 'normal', '2026-12-03', 1);
    expect(a.fase).toBe('fim');
    expect(simularCorrida('barbaro', 'divino12', 'buildNaMedia', 'normal', '2026-12-03', 1)).toEqual(a);
  });

  it.runIf(!!process.env.RELATORIO_LABIRINTO)('gera os números do relatório', () => {
    const classes = ['barbaro', 'cavaleiro', 'feiticeiro', 'bandido', 'profeta', 'samurai'];
    const linhas = simularLabirinto(classes, [{ equipamento: 'mitico10', cenario: 'semGemas' }, { equipamento: 'divino12', cenario: 'buildNaMedia' }, { equipamento: 'divino12', cenario: 'buildNoPico' }], ['normal', 'infernal'], 20);
    writeFileSync(process.env.RELATORIO_LABIRINTO as string, JSON.stringify(linhas, null, 2));
    expect(linhas.length).toBe(36);
  });
});
