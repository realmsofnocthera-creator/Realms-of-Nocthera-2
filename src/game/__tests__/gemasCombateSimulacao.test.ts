// @vitest-environment node
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { combatenteComGemas, simularLutas, type Cenario } from '@/game/gemasCombateSimulacao';
import { DADOS_CACADA_MAP, MONSTROS_CACADA } from '@/rules/cacada';

const CLASSES = ['barbaro', 'cavaleiro', 'feiticeiro', 'bandido', 'profeta', 'samurai'];
const CENARIOS: Cenario[] = ['semGemas', 'sorteioMedio', 'buildNaMedia', 'buildNoPico'];

function monstrosDoGrau2() {
  const porEstrela = new Map<number, (typeof MONSTROS_CACADA)[number][]>();
  for (const m of MONSTROS_CACADA) {
    const d = DADOS_CACADA_MAP[m.id];
    if (!d || d.estrela < 10 || d.subespecie) continue;
    porEstrela.set(d.estrela, [...(porEstrela.get(d.estrela) ?? []), m]);
  }
  return [10, 11, 12].flatMap((e) => (porEstrela.get(e) ?? []).slice(0, 3));
}

describe('simulação de combate com 11 gemas Divinas', () => {
  it('o build no pico tem mais bônus que o sem gemas, e o motor é determinístico', () => {
    const a = combatenteComGemas('barbaro', 'buildNoPico', 1);
    const b = combatenteComGemas('barbaro', 'semGemas', 1);
    expect(a.atributos.forca).toBeGreaterThan(b.atributos.forca);
    expect(a.equipamento?.habilidadesArmadura?.['bonus:dano-final']).toBeCloseTo(2.4 * 11, 6);
    expect(combatenteComGemas('barbaro', 'sorteioMedio', 3)).toEqual(combatenteComGemas('barbaro', 'sorteioMedio', 3));
  });

  it.runIf(!!process.env.RELATORIO_COMBATE_GEMAS)('gera os números do relatório', () => {
    const monstros = monstrosDoGrau2();
    expect(monstros.length).toBeGreaterThan(0);
    const divino = simularLutas(CLASSES, monstros, CENARIOS, 20, 'divino12');
    const mitico = simularLutas(CLASSES, monstros, CENARIOS, 20, 'mitico10');
    writeFileSync(process.env.RELATORIO_COMBATE_GEMAS as string, JSON.stringify({ monstros: monstros.map((m) => m.id), divino, mitico }, null, 2));
  });
});
