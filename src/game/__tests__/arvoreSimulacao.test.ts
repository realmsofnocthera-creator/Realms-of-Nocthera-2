import { describe, expect, it } from 'vitest';
import { melhorCasoDaClasse } from '@/game/arvoreSimulacao';
import { poderDosGanchosDaArvore } from '@/game/poderDosBonus';
import { poderMaximoDaClasse } from '@/game/poderMaximoSimulacao';
import { CLASSES } from '@/rules/classes';
import { caminhosDaClasse, pontosDaArvore, pontosParaAbrirALinha } from '@/rules/arvoreDosCaminhos';
import { PODER_DA_PEDRA_ANGULAR, PODER_DO_GANCHO_CONDICIONAL, PODER_DO_GANCHO_MODIFICADOR } from '@/rules/poderTotal';

const P = 'arvore:';
const CLASSES_DA_ARVORE = ['barbaro', 'cavaleiro', 'feiticeiro', 'bandido', 'profeta', 'samurai'];

describe('Poder dos ganchos da Árvore', () => {
  it('Pedra 20, condicional 7, Modificador 12; id desconhecido e valor 0 não contam', () => {
    expect(poderDosGanchosDaArvore({ [P + 'pedra-escudo']: 20 })).toBe(PODER_DA_PEDRA_ANGULAR);
    expect(poderDosGanchosDaArvore({ [P + 'cond-hp-alto-dano']: 6 })).toBe(PODER_DO_GANCHO_CONDICIONAL);
    expect(poderDosGanchosDaArvore({ [P + 'bar-cond-hp-baixo-dano']: 8 })).toBe(PODER_DO_GANCHO_CONDICIONAL);
    expect(poderDosGanchosDaArvore({ [P + 'estandarte-dura-mais']: 1 })).toBe(PODER_DO_GANCHO_MODIFICADOR);
    expect(poderDosGanchosDaArvore({ [P + 'nao-existe']: 5, [P + 'pedra-escudo']: 0, 'bonus:dano-final': 3 })).toBe(0);
  });

  it('um nó de gancho aberto aumenta o Poder do personagem', () => {
    const base = poderMaximoDaClasse('cavaleiro').total;
    const c = caminhosDaClasse('cavaleiro')[0];
    const no = c.nos.find((n) => n.efeitos.some((e) => e.tipo === 'gancho'))!;
    expect(poderMaximoDaClasse('cavaleiro', { nos: [no.id], escolhas: {} }).total).toBeGreaterThan(base);
  });
});

describe('Melhor caso da Árvore (60 pontos)', () => {
  for (const classeId of CLASSES_DA_ARVORE) {
    it(`${classeId}: gasta os 60 pontos, respeita as linhas e soma Poder`, () => {
      expect(CLASSES.some((c) => c.id === classeId)).toBe(true);
      const m = melhorCasoDaClasse(classeId);
      expect(m.distribuicao.reduce((a, b) => a + b, 0)).toBe(pontosDaArvore(60));
      expect(m.arvore.nos.length).toBe(60);
      expect(new Set(m.arvore.nos).size).toBe(60);
      m.distribuicao.forEach((k) => expect(k).toBeLessThanOrEqual(27));
      // na ordem em que abrem, cada nó encontra a linha dele aberta
      const caminhos = caminhosDaClasse(classeId);
      const gastos: Record<string, number> = {};
      for (const id of m.arvore.nos) {
        const c = caminhos.find((x) => x.nos.some((n) => n.id === id))!;
        const no = c.nos.find((n) => n.id === id)!;
        expect(gastos[c.id] ?? 0, id).toBeGreaterThanOrEqual(pontosParaAbrirALinha(no.linha));
        gastos[c.id] = (gastos[c.id] ?? 0) + 1;
      }
      expect(m.ganho).toBeGreaterThan(0);
      expect(m.comArvore).toBe(m.semArvore + m.ganho);
      expect(m.reducaoFisica).toBeGreaterThanOrEqual(m.reducaoFisicaSemArvore);
    });
  }
});
