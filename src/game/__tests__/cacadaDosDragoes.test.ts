import { describe, expect, it } from 'vitest';
import {
  comprarEntradas,
  entradasQuePodeComprarHoje,
  gastarEntradas,
  monstroDoDragao,
  novoRegistroDosDragoes,
  planejarTroca,
  registroDoDia,
  sortearRecompensaDaVitoria,
  totalDeEntradas,
} from '@/game/cacadaDosDragoes';
import { MATERIAIS_DOS_DRAGOES_MAP } from '@/rules/cacadaDosDragoes';
import { sorteioDeDrops } from '@/game/cacada';

const agora = new Date('2026-12-28T12:00:00-03:00');
const aleatorioFixo = (v: number) => () => v;
const sementeria = (seed: number) => {
  const s = sorteioDeDrops(seed);
  let i = 0;
  return () => s(i++) / 100;
};

describe('o dragão como monstro', () => {
  it('a vida, a força e a DEF seguem a curva (6★ = base)', () => {
    const a = monstroDoDragao('kaldrun', 6);
    const b = monstroDoDragao('kaldrun', 12);
    expect(b.hp / a.hp).toBeCloseTo(13.87, 1);
    expect(b.atributos.forca / a.atributos.forca).toBeCloseTo(4.83, 1);
    expect((b.mitigacao ?? 0) / (a.mitigacao ?? 1)).toBeCloseTo(2.99, 1);
    expect(a.chefe).toBe(true);
  });

  it('a resistência sobe 3 pontos por degrau nos elementos dele e a fraqueza é 40%', () => {
    expect(monstroDoDragao('kaldrun', 6).modificadoresElementais).toMatchObject({ sagrado: -20, terra: -20, sombrio: 40, relampago: 40 });
    expect(monstroDoDragao('devorador-de-essencia', 12).modificadoresElementais).toMatchObject({ sombrio: -38, fogo: -38, sagrado: 40, gelo: 40 });
  });

  it('as habilidades abrem pela estrela e a Fúria usa o limite da dificuldade', () => {
    const nomes = (id: 'kaldrun' | 'devorador-de-essencia', e: 6 | 7 | 9) => (monstroDoDragao(id, e).habilidades ?? []).flatMap((h) => h.acoes.map((x) => x.nome));
    expect(nomes('kaldrun', 6)).toEqual([]);
    expect(nomes('kaldrun', 7)).toEqual(['Sopro Sagrado']);
    expect(nomes('kaldrun', 9)).toEqual(['Sopro Sagrado', 'Tremor do Ancião']);
    expect(nomes('devorador-de-essencia', 6)).toEqual(['Mordida Rubra']);
    expect(nomes('devorador-de-essencia', 9)).toContain('Chama Sombria');
    expect(monstroDoDragao('kaldrun', 8).passivas?.furiaPorDemora).toEqual({ limite: 24, percentualPorRodada: 10 });
  });
});

describe('recompensa da vitória', () => {
  const zero = { semMitico: 0, semDivino: 0 };

  it('o Comum sempre cai (2 a 4) e é de um dos 3 materiais do dragão', () => {
    const r = sortearRecompensaDaVitoria('kaldrun', 6, aleatorioFixo(0.99), zero);
    expect(r.materiais).toHaveLength(1);
    const m = r.materiais[0];
    expect(m.raridade).toBe('comum');
    expect(m.quantidade).toBeGreaterThanOrEqual(2);
    expect(m.quantidade).toBeLessThanOrEqual(4);
    expect(MATERIAIS_DOS_DRAGOES_MAP[m.materialId].dragao).toBe('kaldrun');
  });

  it('com tudo em 0 saem todas as raridades; Mítico e Divino sempre 1', () => {
    const r = sortearRecompensaDaVitoria('devorador-de-essencia', 12, aleatorioFixo(0), zero);
    expect(r.materiais.map((m) => m.raridade)).toEqual(['comum', 'raro', 'muitoRaro', 'epico', 'lendario', 'mitico', 'divino']);
    expect(r.materiais.find((m) => m.raridade === 'mitico')?.quantidade).toBe(1);
    expect(r.materiais.find((m) => m.raridade === 'divino')?.quantidade).toBe(1);
  });

  it('a garantia: 80 vitórias sem Divino na 12★ e 40 sem Mítico na 11★ dão o item', () => {
    const r = sortearRecompensaDaVitoria('kaldrun', 12, aleatorioFixo(0.9999), { semMitico: 39, semDivino: 79 });
    expect(r.garantidos).toEqual(['mitico', 'divino']);
    expect(r.contadores).toEqual({ semMitico: 0, semDivino: 0 });
    const r11 = sortearRecompensaDaVitoria('kaldrun', 11, aleatorioFixo(0.9999), { semMitico: 39, semDivino: 500 });
    expect(r11.garantidos).toEqual(['mitico']);
    expect(r11.materiais.some((m) => m.raridade === 'divino')).toBe(false);
  });

  it('o contador sobe a cada vitória sem o item e não anda abaixo da estrela da garantia', () => {
    const alto = sortearRecompensaDaVitoria('kaldrun', 12, aleatorioFixo(0.9999), { semMitico: 3, semDivino: 7 });
    expect(alto.contadores).toEqual({ semMitico: 4, semDivino: 8 });
    const baixo = sortearRecompensaDaVitoria('kaldrun', 8, aleatorioFixo(0.9999), { semMitico: 3, semDivino: 7 });
    expect(baixo.contadores).toEqual({ semMitico: 3, semDivino: 7 });
  });

  it('é determinístico pela semente e a primeira do dia dobra os Fragmentos', () => {
    const a = sortearRecompensaDaVitoria('kaldrun', 9, sementeria(42), zero);
    const b = sortearRecompensaDaVitoria('kaldrun', 9, sementeria(42), zero);
    expect(a).toEqual(b);
    const dobro = sortearRecompensaDaVitoria('kaldrun', 9, sementeria(42), zero, { primeiraDoDia: true });
    expect(dobro.fragmentos).toBe(a.fragmentos * 2);
    expect(a.fragmentos).toBe(8);
    expect(a.ouro).toBe(900);
  });

  it('a taxa do Divino na 12★ fica perto de 1% (com a garantia, um pouco acima)', () => {
    const aleatorio = sementeria(7);
    let c = { semMitico: 0, semDivino: 0 };
    let divinos = 0;
    const N = 20000;
    for (let i = 0; i < N; i++) {
      const r = sortearRecompensaDaVitoria('kaldrun', 12, aleatorio, c);
      c = r.contadores;
      divinos += r.materiais.filter((m) => m.raridade === 'divino').length;
    }
    expect(divinos / N).toBeGreaterThan(0.009);
    expect(divinos / N).toBeLessThan(0.02);
  });
});

describe('Entradas e Troca', () => {
  it('começa com 30 gratuitas e gasta primeiro as do dia', () => {
    const r = registroDoDia(undefined, agora);
    expect(totalDeEntradas(r)).toBe(30);
    const g = gastarEntradas(r, 10);
    expect(g.ok && totalDeEntradas(g.registro)).toBe(20);
  });

  it('as compradas não vencem e as gratuitas voltam no dia seguinte', () => {
    let r = registroDoDia(undefined, agora);
    const c = comprarEntradas(r, 5);
    expect(c.ok && c.custo).toBe(25);
    if (!c.ok) throw new Error('compra');
    r = c.registro;
    const tudo = gastarEntradas(r, 35);
    expect(tudo.ok).toBe(true);
    if (!tudo.ok) throw new Error('gasto');
    expect(totalDeEntradas(tudo.registro)).toBe(0);
    expect(gastarEntradas(tudo.registro, 1).ok).toBe(false);
    const amanha = registroDoDia(tudo.registro, new Date('2026-12-29T01:00:00-03:00'));
    expect(totalDeEntradas(amanha)).toBe(30);
    expect(amanha.compradasNoDia).toBe(0);
  });

  it('compra no máximo 30 por dia', () => {
    const r = registroDoDia(undefined, agora);
    expect(comprarEntradas(r, 31).ok).toBe(false);
    const c = comprarEntradas(r, 30);
    if (!c.ok) throw new Error('compra');
    expect(entradasQuePodeComprarHoje(c.registro)).toBe(0);
    expect(comprarEntradas(c.registro, 1).ok).toBe(false);
  });

  it('a virada do dia usa o horário de Brasília', () => {
    const r = { ...novoRegistroDosDragoes(new Date('2026-12-28T12:00:00-03:00')), gratisUsadas: 30 };
    expect(totalDeEntradas(registroDoDia(r, new Date('2026-12-29T02:59:00Z')))).toBe(0); // 20/12 23:59 em Brasília
    expect(totalDeEntradas(registroDoDia(r, new Date('2026-12-29T03:00:00Z')))).toBe(30); // 21/12 00:00 em Brasília
  });

  it('a Troca vende só Comum a Épico e respeita o limite diário', () => {
    const r = registroDoDia(undefined, agora);
    expect(planejarTroca(r, 'comum', 5, agora)).toEqual({ ok: true, custo: 50 });
    expect(planejarTroca(r, 'epico', 1, agora)).toEqual({ ok: true, custo: 270 });
    expect(planejarTroca(r, 'lendario', 1, agora).ok).toBe(false);
    expect(planejarTroca(r, 'divino', 1, agora).ok).toBe(false);
    expect(planejarTroca(r, 'comum', 101, agora).ok).toBe(false);
    expect(planejarTroca({ ...r, trocaDia: '2026-12-28', trocadasNoDia: 98 }, 'comum', 3, agora).ok).toBe(false);
  });
});
