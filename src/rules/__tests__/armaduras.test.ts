import { describe, it, expect } from 'vitest';
import {
  ATRIBUTOS_SORTEAVEIS_ARMADURA,
  ESPACOS_ARMADURA,
  FAIXA_SORTEIO_ARMADURA,
  NIVEIS_HABILIDADE_CONJUNTO,
  ORBES_ARMADURA,
  XP_POR_NIVEL_ARMADURA,
  XP_TOTAL_ARMADURA,
  fixoDaPeca,
  nivelDoXpArmadura,
  somarHabilidades,
  sortearAtributoDaArmadura,
  sortearPontosDaArmadura,
  xpAcumuladoAteNivel,
} from '@/rules/armaduras';
import { PECAS_ARMADURA } from '@/rules/armadurasCatalogo';
import { HABILIDADES_ARMADURA, HABILIDADES_ARMADURA_MAP } from '@/rules/habilidadesArmadura';
import { DADOS_CACADA_MAP, MONSTROS_CACADA_DADOS } from '@/rules/cacada';
import { MATERIAIS_MAP } from '@/rules/materiais';
import { MATERIAIS_MUNDO_MAP } from '@/rules/materiaisArmas';
import type { RaridadeArma } from '@/rules/armas';

/** Armaduras — regras e catálogo decididos pelo Yuri em 13/10/2026. */

const ORDEM: RaridadeArma[] = ['comum', 'raro', 'muitoRaro', 'epico', 'lendario', 'mitico'];
const conjuntos = () => {
  const m = new Map<string, typeof PECAS_ARMADURA[number][]>();
  for (const p of PECAS_ARMADURA) m.set(p.conjuntoId, [...(m.get(p.conjuntoId) ?? []), p]);
  return m;
};

describe('Regras da armadura', () => {
  it('5 espaços: Elmo e Luvas dão Vida, Peitoral e Perneiras dão Defesa, Botas dão Agilidade', () => {
    expect(ESPACOS_ARMADURA.map((e) => [e.id, e.fixo])).toEqual([
      ['elmo', 'vida'], ['peitoral', 'defesa'], ['luvas', 'vida'], ['perneiras', 'defesa'], ['botas', 'agilidade'],
    ]);
  });

  it('fixo pela base da estrela e +1% por nível da peça (até o 30)', () => {
    expect([fixoDaPeca(9, 'peitoral'), fixoDaPeca(9, 'perneiras'), fixoDaPeca(9, 'elmo'), fixoDaPeca(9, 'luvas'), fixoDaPeca(9, 'botas')]).toEqual([42, 35, 141, 88, 18]);
    expect(fixoDaPeca(9, 'peitoral', 30)).toBe(55);
    expect(fixoDaPeca(9, 'peitoral', 99)).toBe(55);
    expect(() => fixoDaPeca(13, 'elmo')).toThrow();
    expect(fixoDaPeca(12, 'elmo')).toBe(204); // 12★: 204 × 0,2 × 5 de Vida (proposta de 01/12/2026)
  });

  it('sorteio só entre Arcano, Vigor e Vitalidade, na faixa da raridade', () => {
    expect(ATRIBUTOS_SORTEAVEIS_ARMADURA).toEqual(['arcano', 'vigor', 'vitalidade']);
    expect(sortearAtributoDaArmadura(() => 0)).toBe('arcano');
    expect(sortearAtributoDaArmadura(() => 0.999)).toBe('vitalidade');
    for (const r of ORDEM) {
      expect(sortearPontosDaArmadura(r, () => 0)).toBe(FAIXA_SORTEIO_ARMADURA[r].min);
      expect(sortearPontosDaArmadura(r, () => 0.9999)).toBe(FAIXA_SORTEIO_ARMADURA[r].max);
    }
  });

  it('XP: 30 níveis somando 10.000; o nível sai do XP acumulado', () => {
    expect(XP_POR_NIVEL_ARMADURA).toHaveLength(30);
    expect(XP_POR_NIVEL_ARMADURA.reduce((s, c) => s + c, 0)).toBe(XP_TOTAL_ARMADURA);
    expect(XP_POR_NIVEL_ARMADURA[0]).toBe(22);
    expect(xpAcumuladoAteNivel(30)).toBe(10000);
    expect(nivelDoXpArmadura(0)).toBe(0);
    expect(nivelDoXpArmadura(21)).toBe(0);
    expect(nivelDoXpArmadura(22)).toBe(1);
    expect(nivelDoXpArmadura(9999)).toBe(29);
    expect(nivelDoXpArmadura(50000)).toBe(30);
  });

  it('5 orbes, um por raridade de material, de +10 a +1.000 de XP', () => {
    expect(ORBES_ARMADURA.map((o) => [o.raridade, o.xp])).toEqual([
      ['comum', 10], ['raro', 50], ['muitoRaro', 200], ['epico', 500], ['lendario', 1000],
    ]);
  });

  it('habilidades de peças diferentes somam até o nível máximo', () => {
    const total = somarHabilidades(
      [{ habilidades: [{ id: 'reforco-de-vida', nivel: 2 }] }, { habilidades: [{ id: 'reforco-de-vida', nivel: 2 }, { id: 'olho-critico', nivel: 1 }] }],
      (id) => HABILIDADES_ARMADURA_MAP[id].nivelMaximo
    );
    expect(total).toEqual({ 'reforco-de-vida': 3, 'olho-critico': 1 });
  });
});

describe('Habilidades de armadura', () => {
  it('106 habilidades com ids únicos, sem a Parte 6 original, e 24 exclusivas (4 dos 9★, 4 dos 10★, 4 dos 11★ e 12 dos 12★)', () => {
    expect(HABILIDADES_ARMADURA).toHaveLength(106);
    // sem itens consumíveis no combate (decidido pelo Yuri em 23/10/2026): Prolongar Item e Perícia em Ferramentas saíram
    expect(HABILIDADES_ARMADURA.some((h) => h.id === 'prolongar-item' || h.id === 'pericia-em-ferramentas')).toBe(false);
    expect(new Set(HABILIDADES_ARMADURA.map((h) => h.id)).size).toBe(106);
    expect(HABILIDADES_ARMADURA.filter((h) => h.exclusivaDe).map((h) => h.exclusivaDe)).toEqual(['oryndrak', 'reydras', 'dravakhar', 'urdumor', 'gravoskar', 'nythralis', 'umbrakhaan', 'morthalak', 'aurelhion', 'nhyssara', 'veyranthor', 'valdrakhor', 'seraphyel', 'kragmoor', 'ishvaleth', 'thyrmakar', 'vhorgrim', 'nyxarael', 'cryshanth', 'zhallurex', 'morgaroth', 'elythrael', 'drazhkorath', 'ozrakhael']);
    for (const h of HABILIDADES_ARMADURA) {
      expect(h.niveis[h.nivelMaximo], h.id).toBeTruthy();
      for (const k of Object.keys(h.niveis)) expect(Number(k)).toBeLessThanOrEqual(h.nivelMaximo);
    }
  });
});

describe('Catálogo de armaduras', () => {
  it('102 conjuntos de 5 peças (510), com ids e nomes únicos', () => {
    expect(PECAS_ARMADURA).toHaveLength(510);
    expect(new Set(PECAS_ARMADURA.map((p) => p.id)).size).toBe(510);
    expect(new Set(PECAS_ARMADURA.map((p) => p.nome)).size).toBe(510);
    const c = conjuntos();
    expect(c.size).toBe(102);
    for (const [id, pecas] of c) expect(pecas.map((p) => p.espaco).sort(), id).toEqual(['botas', 'elmo', 'luvas', 'peitoral', 'perneiras']);
  });

  // As armaduras dos 4 da 10★ (Grau II, 30/11/2026) são o próximo passo, depois dos monstros. Quando entrarem, esvazie esta lista (o teste avisa).
  const SEM_ARMADURA_AINDA: string[] = [];

  it('um conjunto por monstro e subespécie (78) e um Mítico para cada 9★; a 10★ e a 11★ têm só o Mítico e a 12★ só o Divino', () => {
    const c = conjuntos();
    for (const id of SEM_ARMADURA_AINDA) expect(c.has(id), `${id} já tem armadura: tire da lista`).toBe(false);
    // os da 10★ têm só o conjunto Mítico (`<monstro>-mitico`); os demais, o conjunto do próprio monstro
    for (const m of MONSTROS_CACADA_DADOS.filter((x) => !SEM_ARMADURA_AINDA.includes(x.id))) expect(c.has(m.estrela === 10 || m.estrela === 11 ? `${m.id}-mitico` : m.estrela === 12 ? `${m.id}-divino` : m.id), m.id).toBe(true);
    const miticos = [...c.keys()].filter((k) => k.endsWith('-mitico'));
    expect(miticos.sort()).toEqual(['aurelhion-mitico', 'dravakhar-mitico', 'gravoskar-mitico', 'morthalak-mitico', 'nhyssara-mitico', 'nythralis-mitico', 'oryndrak-mitico', 'reydras-mitico', 'umbrakhaan-mitico', 'urdumor-mitico', 'valdrakhor-mitico', 'veyranthor-mitico']);
  });

  it('raridade pela estrela; subespécie uma acima do original (teto Lendário); Mítico só nos 4', () => {
    const porEstrela = (e: number): RaridadeArma => (e <= 2 ? 'comum' : e <= 4 ? 'raro' : e <= 6 ? 'muitoRaro' : e <= 8 ? 'epico' : 'lendario');
    for (const [id, pecas] of conjuntos()) {
      const r = pecas[0].raridade;
      expect(new Set(pecas.map((p) => p.raridade)).size, id).toBe(1);
      const dados = DADOS_CACADA_MAP[pecas[0].monstroId];
      if (id.endsWith('-mitico')) expect(r).toBe('mitico');
      else if (id.endsWith('-divino')) expect(r).toBe('divino');
      else if (dados.subespecie) {
        const original = DADOS_CACADA_MAP[dados.varianteDe!];
        expect(r, id).toBe(ORDEM[Math.min(4, ORDEM.indexOf(porEstrela(original.estrela)) + 1)]);
      } else expect(r, id).toBe(porEstrela(dados.estrela));
    }
  });

  it('níveis de habilidade do conjunto pela raridade, pelo menos 1 por peça e nenhum acima do máximo', () => {
    for (const [id, pecas] of conjuntos()) {
      const total = pecas.reduce((s, p) => s + p.habilidades.reduce((t, h) => t + h.nivel, 0), 0);
      expect(total, id).toBe(NIVEIS_HABILIDADE_CONJUNTO[pecas[0].raridade]);
      for (const p of pecas) expect(p.habilidades.length, p.id).toBeGreaterThan(0);
      const soma: Record<string, number> = {};
      for (const p of pecas) for (const h of p.habilidades) soma[h.id] = (soma[h.id] ?? 0) + h.nivel;
      for (const [h, n] of Object.entries(soma)) {
        expect(HABILIDADES_ARMADURA_MAP[h], h).toBeDefined();
        expect(n, `${id}: ${h}`).toBeLessThanOrEqual(HABILIDADES_ARMADURA_MAP[h].nivelMaximo);
      }
    }
  });

  it('as habilidades exclusivas dos 9★ só aparecem nos conjuntos do próprio monstro', () => {
    for (const p of PECAS_ARMADURA) {
      for (const h of p.habilidades) {
        const exclusiva = HABILIDADES_ARMADURA_MAP[h.id].exclusivaDe;
        if (exclusiva) expect(p.monstroId, p.id).toBe(exclusiva);
      }
    }
  });

  it('receitas: material do próprio monstro e materiais de mundo que existem', () => {
    for (const p of PECAS_ARMADURA) {
      const fonte = DADOS_CACADA_MAP[p.monstroId];
      expect(fonte, p.id).toBeDefined();
      for (const i of p.receita.materiaisMonstro) {
        expect(MATERIAIS_MAP[i.id], `${p.id}: ${i.id}`).toBeDefined();
        expect(fonte.drops, `${p.id}: ${i.id}`).toContain(i.id);
        expect(i.qtd).toBeGreaterThan(0);
      }
      for (const i of p.receita.materiaisMundo) {
        expect(MATERIAIS_MUNDO_MAP[i.id], `${p.id}: ${i.id}`).toBeDefined();
        expect(i.qtd).toBeGreaterThan(0);
      }
      if (p.receita.diversos) expect(['peitoral', 'perneiras']).toContain(p.espaco);
      expect(p.receita.ouro).toBeGreaterThan(0);
    }
  });
});
