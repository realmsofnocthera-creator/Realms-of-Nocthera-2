import { describe, expect, it } from 'vitest';
import {
  criarSorteioDaSemente,
  custoDeLapidacao,
  lapidarGema,
  poAoDerreter,
  purificarGema,
  purificarVarias,
  reajustarPesosPorCategoria,
  sortearDropDeGemaBruta,
  sortearHabilidadePrincipal,
  sortearRaridadeDaPurificacao,
  sortearSecundarios,
  validarTravas,
  valoresDaFaixa,
  pesosDosValoresDaFaixa,
  type Gema,
} from '@/game/gemas';
import { BONUS_DE_GEMA_ATIVOS, BONUS_DE_GEMA_MAP, CUSTO_DE_LAPIDACAO, PITY_DA_GEMA, PITY_ZERADO, SECUNDARIOS_POR_RARIDADE, TIPOS_DE_GEMA, intervaloDoBonus, type DefinicaoDeBonusDeGema } from '@/rules/gemas';
import { HABILIDADES_DE_GEMA, HABILIDADES_DE_GEMA_ATIVAS, type HabilidadeDeGemaCompleta } from '@/rules/gemasHabilidades';

const TIPOS = TIPOS_DE_GEMA;
/** Catálogo sintético com 3 habilidades por tipo e categoria, para medir as chances sem o efeito de categorias vazias. */
const CATALOGO_COMPLETO: HabilidadeDeGemaCompleta[] = TIPOS.flatMap((tipo) =>
  ([1, 2, 3, 4] as const).flatMap((categoria) =>
    [0, 1, 2].map((n) => ({ id: `${tipo}-${categoria}-${n}`, nome: `${tipo} ${categoria} ${n}`, tipo, categoria, origem: 'armadura' as const })),
  ),
);
const BONUS_COMPLETO: DefinicaoDeBonusDeGema[] = ([1, 2, 3, 4] as const).flatMap((categoria) =>
  Array.from({ length: 12 }, (_, n) => ({
    id: `b-${categoria}-${n}`,
    nome: `b${categoria}${n}`,
    categoria,
    unidade: 'percentual' as const,
    passo: 0.1,
    pico: 9,
    motor: 'ja' as const,
  })),
);

describe('sorteio determinístico', () => {
  it('a mesma semente dá a mesma gema; outra semente dá outra', () => {
    const a = purificarGema('perfeita', PITY_ZERADO, criarSorteioDaSemente(42));
    const b = purificarGema('perfeita', PITY_ZERADO, criarSorteioDaSemente(42));
    expect(a).toEqual(b);
    const diferentes = new Set(Array.from({ length: 20 }, (_, i) => JSON.stringify(purificarGema('bruta', PITY_ZERADO, criarSorteioDaSemente(i)).gema)));
    expect(diferentes.size).toBeGreaterThan(10);
  });
});

describe('drop da gema bruta', () => {
  const medir = (estrela: number, n = 100000) => {
    const sorteio = criarSorteioDaSemente(estrela);
    const c = { danificada: 0, bruta: 0, perfeita: 0 };
    for (let i = 0; i < n; i++) c[sortearDropDeGemaBruta(estrela, sorteio)!]++;
    return [c.danificada, c.bruta, c.perfeita].map((x) => (100 * x) / n);
  };
  it('10★ 80/19,9/0,1, 11★ 60/39/1 e 12★ 30/65/5 (com tolerância)', () => {
    const [d10, b10] = medir(10);
    expect(d10).toBeGreaterThan(79);
    expect(b10).toBeGreaterThan(19);
    const m11 = medir(11);
    expect(m11[0]).toBeGreaterThan(59);
    expect(m11[2]).toBeGreaterThan(0.7);
    expect(m11[2]).toBeLessThan(1.3);
    const m12 = medir(12);
    expect(m12[2]).toBeGreaterThan(4.5);
    expect(m12[2]).toBeLessThan(5.5);
  });
  it('estrelas sem tabela não dropam gema', () => {
    expect(sortearDropDeGemaBruta(9, () => 0.5)).toBeNull();
  });
});

describe('pity (dois contadores independentes)', () => {
  const sempreComum = () => 0; // o sorteio puro sempre cairia na primeira raridade (Comum)

  it('Mítica na 100ª rolagem e Divina na 400ª, com a Divina na frente', () => {
    let pity = { ...PITY_ZERADO };
    const raridades: string[] = [];
    for (let i = 1; i <= 400; i++) {
      const r = sortearRaridadeDaPurificacao('perfeita', pity, sempreComum);
      pity = r.pity;
      raridades.push(r.raridade);
    }
    expect(raridades.slice(0, 99).every((r) => r === 'comum')).toBe(true);
    expect(raridades[99]).toBe('mitico');
    expect(raridades[199]).toBe('mitico');
    expect(raridades[299]).toBe('mitico');
    expect(raridades[399]).toBe('divino'); // 100 e 400 vencem juntos: a Divina tem prioridade
    expect(pity).toEqual(PITY_ZERADO);
  });

  it('a gema Danificada não dá Divino: não avança o contador do Divino nem recebe a garantia (Yuri, 03/12/2026)', () => {
    let pity = { ...PITY_ZERADO };
    for (let i = 0; i < 500; i++) pity = sortearRaridadeDaPurificacao('danificada', pity, sempreComum).pity;
    expect(pity.semDivino).toBe(0); // 500 Danificadas e o contador do Divino não saiu do lugar
    const quase = sortearRaridadeDaPurificacao('danificada', { semMitico: 0, semDivino: PITY_DA_GEMA.divino }, sempreComum);
    expect(quase.raridade).toBe('comum'); // nem com o contador cheio a Danificada vira Divino
    const b = sortearRaridadeDaPurificacao('bruta', { semMitico: 0, semDivino: PITY_DA_GEMA.divino - 1 }, sempreComum);
    expect(b.raridade).toBe('divino');
  });

  it('uma Mítica por sorte zera só o contador do Mítico; a Divina zera os dois', () => {
    const raridadePorIndice = (indice: number) => {
      // devolve um sorteio que cai exatamente na raridade desejada (índice em RARIDADES_DE_GEMA) na tabela Perfeita
      const acumulado = [25, 53, 77, 91, 98, 99.5, 100];
      return () => (indice === 0 ? 0 : (acumulado[indice - 1] + 0.001) / 100);
    };
    const m = sortearRaridadeDaPurificacao('perfeita', { semMitico: 50, semDivino: 50 }, raridadePorIndice(5));
    expect(m.raridade).toBe('mitico');
    expect(m.pity).toEqual({ semMitico: 0, semDivino: 51 });
    expect(m.garantida).toBe(false);
    const d = sortearRaridadeDaPurificacao('perfeita', { semMitico: 50, semDivino: 50 }, raridadePorIndice(6));
    expect(d.raridade).toBe('divino');
    expect(d.pity).toEqual(PITY_ZERADO);
  });

  it('o pity só sobe a raridade, nunca desce', () => {
    const r = sortearRaridadeDaPurificacao('perfeita', { semMitico: PITY_DA_GEMA.mitico - 1, semDivino: 10 }, () => 0.999999);
    expect(r.raridade).toBe('divino');
    expect(r.garantida).toBe(false);
  });

  it('purificarVarias corre o pity de uma rolagem para a outra', () => {
    const { gemas, pity } = purificarVarias('danificada', 50, { semMitico: 80, semDivino: 80 }, sempreComum, { habilidades: CATALOGO_COMPLETO, bonus: BONUS_COMPLETO });
    expect(gemas).toHaveLength(50);
    expect(gemas[19].raridade).toBe('mitico'); // 80 + 20 = 100
    expect(pity.semMitico).toBe(30);
  });

  it('a média de rolagens por Mítica+ e por Divina fica perto do planejado (≈80 e ≈490, com a Danificada fora do pity do Divino)', () => {
    const sorteio = criarSorteioDaSemente(7);
    let pity = { ...PITY_ZERADO };
    let miticas = 0;
    let divinas = 0;
    const n = 200000;
    for (let i = 0; i < n; i++) {
      const estado = sortearDropDeGemaBruta(12, sorteio)!;
      const r = sortearRaridadeDaPurificacao(estado, pity, sorteio);
      pity = r.pity;
      if (r.raridade === 'mitico' || r.raridade === 'divino') miticas++;
      if (r.raridade === 'divino') divinas++;
    }
    expect(n / miticas).toBeGreaterThan(70);
    expect(n / miticas).toBeLessThan(95);
    expect(n / divinas).toBeGreaterThan(400);
    expect(n / divinas).toBeLessThan(560);
  });
});

describe('habilidade principal', () => {
  it('respeita o tipo e só sai do catálogo ativo (nunca uma exclusiva de conjunto)', () => {
    const sorteio = criarSorteioDaSemente(3);
    for (let i = 0; i < 2000; i++) {
      const tipo = TIPOS[i % 4];
      const h = sortearHabilidadePrincipal('divino', tipo, sorteio);
      expect(h.tipo).toBe(tipo);
      expect(h.id.startsWith('gema-') || h.origem === 'armadura').toBe(true);
      expect(HABILIDADES_DE_GEMA_ATIVAS.some((x) => x.id === h.id)).toBe(true);
    }
  });

  it('a Comum só dá T1 e T2; a Divina nunca dá T1 (catálogo completo)', () => {
    const sorteio = criarSorteioDaSemente(5);
    for (let i = 0; i < 3000; i++) {
      const tipo = TIPOS[i % 4];
      expect(sortearHabilidadePrincipal('comum', tipo, sorteio, CATALOGO_COMPLETO).categoria).toBeLessThanOrEqual(2);
      expect(sortearHabilidadePrincipal('divino', tipo, sorteio, CATALOGO_COMPLETO).categoria).toBeGreaterThanOrEqual(2);
    }
  });

  it('a Divina dá T4 em 25% das vezes e a Mítica em 14% (catálogo completo)', () => {
    const sorteio = criarSorteioDaSemente(11);
    const contar = (raridade: 'divino' | 'mitico') => {
      let t4 = 0;
      const n = 60000;
      for (let i = 0; i < n; i++) if (sortearHabilidadePrincipal(raridade, TIPOS[i % 4], sorteio, CATALOGO_COMPLETO).categoria === 4) t4++;
      return (100 * t4) / n;
    };
    expect(contar('divino')).toBeGreaterThan(23.5);
    expect(contar('divino')).toBeLessThan(26.5);
    expect(contar('mitico')).toBeGreaterThan(12.5);
    expect(contar('mitico')).toBeLessThan(15.5);
  });

  it('categoria vazia no tipo some e os pesos se reajustam (sem T1 na Ofensiva, a Comum cai toda em T2)', () => {
    const sorteio = criarSorteioDaSemente(13);
    for (let i = 0; i < 500; i++) {
      expect(sortearHabilidadePrincipal('comum', 'ofensiva', sorteio).categoria).toBe(2);
    }
  });

  it('as 30 gemas de assinatura só entram como habilidade principal, quando ativas', () => {
    const assinatura = HABILIDADES_DE_GEMA.filter((h) => h.origem === 'assinatura');
    const sorteio = criarSorteioDaSemente(17);
    const vistas = new Set<string>();
    for (let i = 0; i < 4000; i++) vistas.add(sortearHabilidadePrincipal('divino', TIPOS[i % 4], sorteio, [...HABILIDADES_DE_GEMA]).id);
    expect(assinatura.some((a) => vistas.has(a.id))).toBe(true);
  });
});

describe('categoria sem opção', () => {
  it('o peso da categoria vazia desce para a inferior mais próxima (ou sobe, se não houver)', () => {
    expect(reajustarPesosPorCategoria([0, 15, 60, 25], [false, true, true, false])).toEqual([0, 15, 85, 0]);
    expect(reajustarPesosPorCategoria([0, 15, 60, 25], [true, true, false, true])).toEqual([0, 75, 0, 25]);
    expect(reajustarPesosPorCategoria([70, 30, 0, 0], [false, true, true, true])).toEqual([0, 100, 0, 0]);
  });

  it('com os catálogos de hoje, a Divina de Suporte tem 25% de T4 e a Defensiva (sem T4) nunca a tem', () => {
    const sorteio = criarSorteioDaSemente(37);
    const n = 40000;
    let suporteT4 = 0;
    for (let i = 0; i < n; i++) {
      if (sortearHabilidadePrincipal('divino', 'suporte', sorteio).categoria === 4) suporteT4++;
      expect(sortearHabilidadePrincipal('divino', 'defensiva', sorteio).categoria).toBeLessThan(4);
    }
    expect((100 * suporteT4) / n).toBeGreaterThan(23.5);
    expect((100 * suporteT4) / n).toBeLessThan(26.5);
  });
});

describe('atributos secundários', () => {
  it('a quantidade segue a raridade, sem repetir bônus, com o valor dentro do intervalo', () => {
    const sorteio = criarSorteioDaSemente(19);
    for (const raridade of ['comum', 'raro', 'muitoRaro', 'epico', 'lendario', 'mitico', 'divino'] as const) {
      for (let i = 0; i < 300; i++) {
        const lista = sortearSecundarios(raridade, SECUNDARIOS_POR_RARIDADE[raridade], sorteio);
        expect(lista).toHaveLength(SECUNDARIOS_POR_RARIDADE[raridade]);
        expect(new Set(lista.map((s) => s.bonusId)).size).toBe(lista.length);
        for (const s of lista) {
          const def = BONUS_DE_GEMA_MAP[s.bonusId];
          expect(BONUS_DE_GEMA_ATIVOS).toContain(def);
          const [min, max] = intervaloDoBonus(def, raridade as Exclude<typeof raridade, 'comum'>);
          expect(s.valor).toBeGreaterThanOrEqual(min);
          expect(s.valor).toBeLessThanOrEqual(max);
        }
      }
    }
  });

  it('qualquer tipo de gema recebe qualquer bônus (o tipo não filtra os secundários)', () => {
    const ids = new Set<string>();
    const sorteio = criarSorteioDaSemente(23);
    for (let i = 0; i < 4000; i++) for (const s of purificarGema('perfeita', PITY_ZERADO, sorteio).gema.secundarios) ids.add(s.bonusId);
    expect(ids.size).toBeGreaterThan(BONUS_DE_GEMA_ATIVOS.length * 0.8);
  });

  it('o T4 secundário da Divina sai em 10% dos slots (catálogo completo)', () => {
    const sorteio = criarSorteioDaSemente(29);
    let t4 = 0;
    let total = 0;
    for (let i = 0; i < 20000; i++) {
      for (const s of sortearSecundarios('divino', 5, sorteio, [], BONUS_COMPLETO)) {
        total++;
        if (s.bonusId.startsWith('b-4-')) t4++;
      }
    }
    expect((100 * t4) / total).toBeGreaterThan(9);
    expect((100 * t4) / total).toBeLessThan(11);
  });

  it('o valor da Divina fica na faixa da Divina (de 60% a 100% do pico)', () => {
    const sorteio = criarSorteioDaSemente(31);
    for (let i = 0; i < 500; i++) {
      for (const s of sortearSecundarios('divino', 5, sorteio)) {
        const def = BONUS_DE_GEMA_MAP[s.bonusId];
        expect(s.valor).toBeGreaterThanOrEqual(def.pico * 0.55);
        expect(s.valor).toBeLessThanOrEqual(def.pico + 1e-9);
      }
    }
  });

  it('o valor mais alto da faixa sai com 1% e os valores baixos são os mais comuns (Yuri, 03/12/2026)', () => {
    const forca = BONUS_DE_GEMA_MAP['forca-pontos'];
    const valores = valoresDaFaixa(forca, 'divino');
    const pesos = pesosDosValoresDaFaixa(valores.length);
    const soma = pesos.reduce((a, b) => a + b, 0);
    expect(pesos[pesos.length - 1] / soma).toBeCloseTo(0.01, 4);
    for (let i = 1; i < pesos.length; i++) expect(pesos[i]).toBeLessThan(pesos[i - 1]);
    // vale para qualquer tamanho de faixa
    for (const n of [2, 3, 4, 7, 15, 40]) {
      const p = pesosDosValoresDaFaixa(n);
      expect(p[n - 1] / p.reduce((a, b) => a + b, 0)).toBeCloseTo(0.01, 4);
    }
    // e no sorteio de verdade: perto de 1% de picos em 200 mil valores
    const sorteio = criarSorteioDaSemente(77);
    let picos = 0;
    const N = 200000;
    for (let i = 0; i < N; i++) if (sortearSecundarios('divino', 1, sorteio, [], [forca])[0].valor === valores[valores.length - 1]) picos++;
    expect(picos / N).toBeGreaterThan(0.008);
    expect(picos / N).toBeLessThan(0.012);
  });
});

describe('derreter e lapidar', () => {
  const gemaDivina = (): Gema => purificarGema('perfeita', { semMitico: 99, semDivino: 399 }, criarSorteioDaSemente(1)).gema;

  it('a Divina garantida pelo pity vem com 5 secundários', () => {
    const g = gemaDivina();
    expect(g.raridade).toBe('divino');
    expect(g.secundarios).toHaveLength(5);
    expect(poAoDerreter(g)).toBe(250);
  });

  it('a Lapidação troca os secundários e nunca a habilidade, o tipo nem a raridade', () => {
    const g = gemaDivina();
    const nova = lapidarGema(g, [], criarSorteioDaSemente(99));
    expect(nova.habilidadeId).toBe(g.habilidadeId);
    expect(nova.tipo).toBe(g.tipo);
    expect(nova.raridade).toBe(g.raridade);
    expect(nova.secundarios).toHaveLength(5);
    expect(new Set(nova.secundarios.map((s) => s.bonusId)).size).toBe(5);
    expect(nova.secundarios).not.toEqual(g.secundarios);
  });

  it('os travados ficam como estavam (mesma posição) e os novos não repetem os travados', () => {
    const g = gemaDivina();
    for (let semente = 0; semente < 200; semente++) {
      const nova = lapidarGema(g, [1, 3], criarSorteioDaSemente(semente));
      expect(nova.secundarios[1]).toEqual(g.secundarios[1]);
      expect(nova.secundarios[3]).toEqual(g.secundarios[3]);
      expect(new Set(nova.secundarios.map((s) => s.bonusId)).size).toBe(5);
    }
  });

  it('só dá para travar todos menos um, sem índice inválido nem repetido', () => {
    const g = gemaDivina();
    expect(validarTravas(g, [0, 1, 2, 3])).toBeNull();
    expect(validarTravas(g, [0, 1, 2, 3, 4])).toBe('travasDemais');
    expect(validarTravas(g, [5])).toBe('indiceInvalido');
    expect(validarTravas(g, [-1])).toBe('indiceInvalido');
    expect(validarTravas(g, [1, 1])).toBe('indiceRepetido');
    expect(validarTravas({ secundarios: [] }, [])).toBe('semSecundarios');
    expect(() => lapidarGema(g, [0, 1, 2, 3, 4], () => 0.5)).toThrow();
  });

  it('o custo dobra a cada trava e os Selos vão 0, 1, 3, 9, 27', () => {
    const base = CUSTO_DE_LAPIDACAO.divino;
    expect(custoDeLapidacao('divino', 0)).toEqual({ po: base.po, ouro: base.ouro, selos: 0 });
    expect(custoDeLapidacao('divino', 1)).toEqual({ po: base.po * 2, ouro: base.ouro * 2, selos: 1 });
    expect(custoDeLapidacao('divino', 2).selos).toBe(3);
    expect(custoDeLapidacao('divino', 3).po).toBe(base.po * 8);
    expect(custoDeLapidacao('divino', 4)).toEqual({ po: base.po * 16, ouro: base.ouro * 16, selos: 27 });
    expect(() => custoDeLapidacao('comum', 0)).toThrow();
  });
});
