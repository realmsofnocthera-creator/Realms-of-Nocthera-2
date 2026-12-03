import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { LIMITE_DIARIO_DA_LOJA_DE_GEMAS, SECUNDARIOS_POR_RARIDADE, CHANCE_DO_SECUNDARIO_POR_RARIDADE, ESTADOS_DA_GEMA_BRUTA, RARIDADES_DE_GEMA } from '@/rules/gemas';
import { chanceDeCadaBonus, custoPorMeta, esperaExata, poEsperadoPorRolagem, simularPurificacoes, tabelaDeLapidacao, tabelaDeFaixas, totalDeEncaixes } from '@/game/gemasSimulacao';

const ROLAGENS = 200_000;

describe('simulação de balanceamento das gemas (G6)', () => {
  it('a taxa observada acompanha a tabela, e o pity só levanta Mítico e Divino', () => {
    for (const estado of ESTADOS_DA_GEMA_BRUTA) {
      const r = simularPurificacoes(estado, ROLAGENS, 7);
      expect(r.contagem.reduce((a, b) => a + b, 0)).toBe(ROLAGENS);
      // raridades abaixo do Mítico: dentro de 1,5 ponto percentual da tabela (o pity tira só uma fatia ínfima delas)
      for (let i = 0; i < 5; i++) expect(Math.abs(r.observadoPct[i] - r.tabelaPct[i])).toBeLessThan(1.5);
      // o pity nunca deixa passar mais de 100 rolagens sem Mítico+ nem mais de 400 sem Divino
      expect(r.maiorEsperaPorMitico).toBeLessThanOrEqual(100);
      if (estado !== 'danificada') expect(r.maiorEsperaPorDivino).toBeLessThanOrEqual(400);
      // a média simulada bate com a conta exata
      const e = esperaExata(estado);
      // o Mítico simulado fica até 12% abaixo da conta exata: o pity do Divino também entrega um Mítico+ e corta a espera
      expect(r.mediaAteMiticoOuMais / e.rolagensAteMiticoOuMais - 1).toBeGreaterThan(-0.12);
      expect(r.mediaAteMiticoOuMais / e.rolagensAteMiticoOuMais - 1).toBeLessThan(0.03);
      if (estado === 'danificada') expect(r.contagem[6]).toBe(0);
      else expect(Math.abs(r.mediaAteDivino / e.rolagensAteDivino - 1)).toBeLessThan(0.05);
    }
  });

  it('a conta exata: sem pity a perfeita demora 1/0,02 e a danificada nunca dá Divino', () => {
    expect(esperaExata('perfeita').chanceMiticoOuMais).toBeCloseTo(0.02, 10);
    expect(esperaExata('perfeita').rolagensSemPityMitico).toBeCloseTo(50, 6);
    expect(esperaExata('danificada').chanceDivino).toBe(0);
    expect(esperaExata('danificada').rolagensAteDivino).toBe(Number.POSITIVE_INFINITY);
    expect(esperaExata('bruta').rolagensAteMiticoOuMais).toBeLessThan(100);
  });

  it('o Pó que sobra de uma rolagem cresce com a qualidade da gema bruta', () => {
    const [d, b, p] = ESTADOS_DA_GEMA_BRUTA.map(poEsperadoPorRolagem);
    expect(d).toBeLessThan(b);
    expect(b).toBeLessThan(p);
  });

  it('a tabela de faixas: sobe com a raridade, a média da Divina fica abaixo do pico', () => {
    expect(totalDeEncaixes('mitico')).toBe(8);
    expect(totalDeEncaixes('divino')).toBe(11);
    const linhas = tabelaDeFaixas();
    expect(linhas).toHaveLength(50);
    for (const l of linhas) {
      for (let i = 1; i < l.faixas.length; i++) {
        expect(l.faixas[i][0]).toBeGreaterThanOrEqual(l.faixas[i - 1][0]);
        expect(l.faixas[i][1]).toBeGreaterThanOrEqual(l.faixas[i - 1][1]);
      }
      expect(l.mediaDaDivina).toBeLessThan(l.faixas[6][1]);
      expect(l.mediaDaDivina).toBeGreaterThanOrEqual(l.faixas[6][0]);
    }
  });

  // Relatório: `RELATORIO_GEMAS=/caminho/saida.json npx vitest run src/game/__tests__/gemasSimulacao.test.ts`
  it.runIf(!!process.env.RELATORIO_GEMAS)('gera os números do relatório', () => {
    const saida = {
      rolagens: ROLAGENS,
      simulacao: ESTADOS_DA_GEMA_BRUTA.map((e) => simularPurificacoes(e, ROLAGENS, 2026)),
      exata: ESTADOS_DA_GEMA_BRUTA.map((e) => ({ estado: e, ...esperaExata(e) })),
      custos: ESTADOS_DA_GEMA_BRUTA.map((e) => custoPorMeta(e, LIMITE_DIARIO_DA_LOJA_DE_GEMAS)),
      poPorRolagem: ESTADOS_DA_GEMA_BRUTA.map((e) => ({ estado: e, po: poEsperadoPorRolagem(e) })),
      lapidacao: tabelaDeLapidacao(SECUNDARIOS_POR_RARIDADE),
      bonusPorRaridade: RARIDADES_DE_GEMA.filter((r) => r !== 'comum').map((r) => {
        const lista = chanceDeCadaBonus(CHANCE_DO_SECUNDARIO_POR_RARIDADE[r]);
        return { raridade: r, minimo: Math.min(...lista.map((x) => x.chance)), maximo: Math.max(...lista.map((x) => x.chance)), lista };
      }),
      faixas: tabelaDeFaixas(),
    };
    writeFileSync(process.env.RELATORIO_GEMAS as string, JSON.stringify(saida, null, 2));
  });
});
