import { describe, expect, it } from 'vitest';
import {
  CHANCE_DE_MATERIAL,
  DIFICULDADES_DO_DRAGAO,
  DRAGOES,
  ESTRELAS_DOS_DRAGOES,
  MATERIAIS_DOS_DRAGOES,
  MATERIAIS_DOS_DRAGOES_MAP,
  RARIDADES_DO_DRAGAO,
  dificuldadeAberta,
} from '@/rules/cacadaDosDragoes';
import { ARMAS_DOS_DRAGOES, ESTRELA_DE_REFERENCIA, PECAS_DOS_DRAGOES } from '@/rules/equipamentosDosDragoes';
import { ARMAS_BASE, ARMAS_BASE_MAP } from '@/rules/armasCatalogo';
import { PECAS_ARMADURA, PECAS_ARMADURA_MAP } from '@/rules/armadurasCatalogo';
import { NIVEIS_HABILIDADE_CONJUNTO } from '@/rules/armaduras';
import { HABILIDADES_ARMADURA_MAP } from '@/rules/habilidadesArmadura';

describe('Caçadas dos Dragões: regras e dados', () => {
  it('tem 7 dificuldades de 6★ a 12★ que abrem de 3 em 3 dias', () => {
    expect(ESTRELAS_DOS_DRAGOES).toEqual([6, 7, 8, 9, 10, 11, 12]);
    const abre = DIFICULDADES_DO_DRAGAO.map((d) => new Date(d.abreEm).getTime());
    for (let i = 1; i < abre.length; i++) expect(abre[i]).toBeGreaterThan(abre[i - 1]);
    // 22/12 00:00 (3 dias depois de 19/12), 25/12, 28/12, 31/12, 03/01, 06/01
    expect(DIFICULDADES_DO_DRAGAO[1].abreEm).toBe('2026-12-30T00:00:00-03:00');
    expect(DIFICULDADES_DO_DRAGAO[6].abreEm).toBe('2027-01-14T00:00:00-03:00');
  });

  it('a curva segue vida ×1,55, ataque ×1,30, defesa ×1,20 e +3 pontos de resistência', () => {
    expect(DIFICULDADES_DO_DRAGAO.map((d) => d.indiceVida)).toEqual([100, 155, 240, 372, 577, 895, 1387]);
    expect(DIFICULDADES_DO_DRAGAO.map((d) => d.indiceAtaque)).toEqual([100, 130, 169, 220, 286, 371, 483]);
    expect(DIFICULDADES_DO_DRAGAO.map((d) => d.indiceDefesa)).toEqual([100, 120, 144, 173, 207, 249, 299]);
    expect(DIFICULDADES_DO_DRAGAO.map((d) => d.resistenciaPercentual)).toEqual([20, 23, 26, 29, 32, 35, 38]);
  });

  it('a 6★ abre com a temporada e a 12★ só no dia 18', () => {
    expect(dificuldadeAberta(6, new Date('2026-12-27T20:00:00-03:00'))).toBe(true);
    expect(dificuldadeAberta(7, new Date('2026-12-29T23:59:00-03:00'))).toBe(false);
    expect(dificuldadeAberta(7, new Date('2026-12-30T00:00:00-03:00'))).toBe(true);
    expect(dificuldadeAberta(12, new Date('2027-01-13T23:59:00-03:00'))).toBe(false);
    expect(dificuldadeAberta(12, new Date('2027-01-14T00:00:00-03:00'))).toBe(true);
  });

  it('exige o Grau II a partir da 10★', () => {
    expect(DIFICULDADES_DO_DRAGAO.filter((d) => d.grauII).map((d) => d.estrela)).toEqual([10, 11, 12]);
  });

  it('as chances sobem com a estrela e o Divino é 1% na 12★', () => {
    for (const r of RARIDADES_DO_DRAGAO) {
      for (let i = 1; i < ESTRELAS_DOS_DRAGOES.length; i++) {
        expect(CHANCE_DE_MATERIAL[ESTRELAS_DOS_DRAGOES[i]][r]).toBeGreaterThanOrEqual(CHANCE_DE_MATERIAL[ESTRELAS_DOS_DRAGOES[i - 1]][r]);
      }
    }
    expect(CHANCE_DE_MATERIAL[12].divino).toBe(1);
    expect(CHANCE_DE_MATERIAL[6].comum).toBe(100);
  });

  it('cada dragão tem 21 materiais (7 raridades × 3), todos com id e nome únicos', () => {
    for (const d of DRAGOES) {
      const meus = MATERIAIS_DOS_DRAGOES.filter((m) => m.dragao === d.id);
      expect(meus).toHaveLength(21);
      for (const r of RARIDADES_DO_DRAGAO) expect(meus.filter((m) => m.raridade === r)).toHaveLength(3);
    }
    expect(new Set(MATERIAIS_DOS_DRAGOES.map((m) => m.id)).size).toBe(42);
    expect(new Set(MATERIAIS_DOS_DRAGOES.map((m) => m.nome)).size).toBe(42);
  });
});

describe('Forja do Dragão: equipamentos', () => {
  it('são 6 armas e 5 peças por raridade e dragão (154 itens)', () => {
    expect(ARMAS_DOS_DRAGOES).toHaveLength(14);
    expect(PECAS_DOS_DRAGOES).toHaveLength(70);
  });

  it('ficam fora das listas da Forja comum, mas são achados por id', () => {
    for (const a of ARMAS_DOS_DRAGOES) {
      expect(ARMAS_BASE.some((b) => b.id === a.id)).toBe(false);
      expect(ARMAS_BASE_MAP[a.id]).toBe(a);
    }
    for (const p of PECAS_DOS_DRAGOES) {
      expect(PECAS_ARMADURA.some((x) => x.id === p.id)).toBe(false);
      expect(PECAS_ARMADURA_MAP[p.id]).toBe(p);
    }
  });

  it('cada raridade evolui a anterior, e a Comum sai direto dos materiais', () => {
    for (const d of DRAGOES) {
      const armas = ARMAS_DOS_DRAGOES.filter((a) => a.monstroId === d.id);
      armas.forEach((a, i) => expect(a.consome).toBe(i === 0 ? null : armas[i - 1].id));
      for (const espaco of ['elmo', 'peitoral', 'luvas', 'perneiras', 'botas']) {
        const pecas = PECAS_DOS_DRAGOES.filter((p) => p.monstroId === d.id && p.espaco === espaco);
        pecas.forEach((p, i) => expect(p.consome).toBe(i === 0 ? null : pecas[i - 1].id));
      }
    }
  });

  it('a receita da arma pede os 3 materiais da raridade, Fragmentos e ouro (tabela do plano)', () => {
    const divina = ARMAS_BASE_MAP['kaldrun-arma-divino'];
    expect(divina.receita.materiaisMonstro.map((i) => i.qtd)).toEqual([1, 1, 1, 1400]);
    expect(divina.receita.ouro).toBe(250000);
    const comum = ARMAS_BASE_MAP['devorador-arma-comum'];
    expect(comum.receita.materiaisMonstro.map((i) => i.qtd)).toEqual([6, 4, 2, 10]);
    for (const a of ARMAS_DOS_DRAGOES) {
      for (const item of a.receita.materiaisMonstro.slice(0, 3)) {
        expect(MATERIAIS_DOS_DRAGOES_MAP[item.id]?.raridade).toBe(a.raridade);
        expect(MATERIAIS_DOS_DRAGOES_MAP[item.id]?.dragao).toBe(a.monstroId);
      }
    }
  });

  it('um conjunto Divino de um dragão pede 13 materiais de Divino (arma e 5 peças)', () => {
    const peso = (receita: { materiaisMonstro: readonly { id: string; qtd: number }[] }) =>
      receita.materiaisMonstro.filter((i) => i.id in MATERIAIS_DOS_DRAGOES_MAP).reduce((s, i) => s + i.qtd, 0);
    const arma = ARMAS_DOS_DRAGOES.find((a) => a.id === 'kaldrun-arma-divino')!;
    const pecas = PECAS_DOS_DRAGOES.filter((p) => p.conjuntoId === 'kaldrun-divino');
    expect(pecas).toHaveLength(5);
    expect(peso(arma.receita) + pecas.reduce((s, p) => s + peso(p.receita), 0)).toBe(13);
  });

  it('os níveis das 5 peças somam os do conjunto da raridade e as habilidades existem', () => {
    for (const d of DRAGOES) {
      for (const r of RARIDADES_DO_DRAGAO) {
        const pecas = PECAS_DOS_DRAGOES.filter((p) => p.monstroId === d.id && p.raridade === r);
        const soma = pecas.reduce((s, p) => s + p.habilidades.reduce((t, h) => t + h.nivel, 0), 0);
        expect(soma).toBe(NIVEIS_HABILIDADE_CONJUNTO[r]);
        for (const p of pecas) for (const h of p.habilidades) expect(HABILIDADES_ARMADURA_MAP[h.id]).toBeTruthy();
      }
    }
  });

  it('as estrelas de referência dão o dano base de 5★ a 12★', () => {
    expect(ESTRELA_DE_REFERENCIA).toEqual({ comum: 5, raro: 6, muitoRaro: 7, epico: 8, lendario: 9, mitico: 11, divino: 12 });
  });
});
