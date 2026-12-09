import { TEXTOS_DO_POCO } from '@/rules/textosDoPoco';
import { describe, expect, it } from 'vitest';
import { agruparCartas, pocoNaTela, tempoParaFechar } from '@/lib/pocoTela';
import { modificadoresDoDia, type EstadoDoPoco } from '@/game/poco';
import { FAIXAS_DO_POCO } from '@/rules/pocoRanking';
import type { RespostaDoPoco } from '@/server/poco';

const DIA = '2026-12-07';
const corrida = (extra: Partial<EstadoDoPoco> = {}): EstadoDoPoco => ({ dia: DIA, fase: 'luta', inimigos: 6, rodadasUsadas: 30, hp: 15000, hpMaxBase: 30000, cartas: ['furia', 'furia', 'folego'], oferta: [], reviveu: false, ...extra });
const resposta = (extra: Partial<RespostaDoPoco> = {}): RespostaDoPoco => ({
  character: {} as never, dia: DIA, modificadores: modificadoresDoDia(DIA), corridasHoje: 2, mensagens: [],
  classificacao: { agora: '2026-12-07T15:00:00.000Z', fechaEm: '2026-12-08T03:00:00.000Z', minhaPosicao: 12, faixas: FAIXAS_DO_POCO, ranking: [{ posicao: 1, nome: 'Ana', inimigos: 20, rodadas: 50 }, { posicao: 2, nome: 'Eu', inimigos: 18, rodadas: 55 }] },
  ...extra,
});

describe('Poço sem Fundo: o que a tela mostra', () => {
  it('bônus e ônus do dia com o elemento e o percentual', () => {
    const t = pocoNaTela(resposta(), 'Eu');
    expect(t.bonus.texto).toMatch(/^\+\d+% de dano /);
    expect(t.onus.texto).toMatch(/^−\d+% de dano /);
    expect(t.bonus.elemento).not.toBe(t.onus.elemento);
    expect(t.bonus.icone).toContain(t.bonus.elemento);
  });
  it('agrupa as cartas repetidas e soma o fôlego no orçamento de rodadas', () => {
    const c = pocoNaTela(resposta({ corrida: corrida() }), 'Eu').corrida!;
    expect(c.cartas.map((x) => [x.id, x.quantidade])).toEqual([['furia', 2], ['folego', 1]]);
    expect(c.totalDeCartas).toBe(3);
    expect(c.orcamento).toBe(64);
    expect(c.hpPercentual).toBeGreaterThan(0);
    expect(c.cartasCheias).toBe(false);
    expect(agruparCartas([])).toEqual([]);
  });
  it('a oferta e o próximo inimigo só aparecem na fase certa', () => {
    const carta = pocoNaTela(resposta({ corrida: corrida({ fase: 'carta', oferta: ['furia', 'sede', 'couraca'] }) }), 'Eu').corrida!;
    expect(carta.oferta.map((x) => x.nome)).toEqual(['Fúria', 'Sede', 'Couraça']);
    expect(carta.proximo).toBeUndefined();
    const luta = pocoNaTela(resposta({ corrida: corrida(), proximoInimigo: { id: 'gravoskar', nome: 'Gravoskar' } as never }), 'Eu').corrida!;
    expect(luta.proximo).toEqual({ id: 'gravoskar', nome: 'Gravoskar', numero: 7 });
    expect(pocoNaTela(resposta(), 'Eu').corrida).toBeNull();
  });
  it('o fim da corrida leva as rodadas da última luta e o texto as mostra (BUG-POCO-01)', () => {
    const c = pocoNaTela(resposta({ corrida: corrida({ fase: 'fim', inimigos: 0, rodadasUsadas: 0, motivo: 'derrota', rodadasDaUltimaLuta: 6 }) }), 'Eu').corrida!;
    expect(c.rodadasDaUltimaLuta).toBe(6);
    expect(TEXTOS_DO_POCO.ultimaLuta(6)).toBe('A última luta durou 6 rodadas.');
    expect(TEXTOS_DO_POCO.ultimaLuta(1)).toBe('A última luta durou 1 rodada.');
  });

  it('o ranking marca a linha do jogador e a faixa dele', () => {
    const t = pocoNaTela(resposta(), 'Eu');
    expect(t.ranking.map((r) => [r.nome, r.meu])).toEqual([['Ana', false], ['Eu', true]]);
    expect(t.faixas.filter((f) => f.minha).map((f) => f.id)).toEqual(['top50']);
    expect(t.faixas.find((f) => f.id === 'primeiro')!.chances.map((c) => c.texto)).toEqual(['70%', '28%', '2%']);
    expect(t.faixas.find((f) => f.id === 'terceiro')!.chances.at(-1)!.texto).toBe('0,9%');
    const sem = pocoNaTela(resposta({ classificacao: { ...resposta().classificacao!, minhaPosicao: null } }), 'Eu');
    expect(sem.faixas.filter((f) => f.minha).map((f) => f.id)).toEqual(['participou']);
  });
  it('a contagem do fechamento', () => {
    const fecha = '2026-12-08T03:00:00.000Z';
    expect(tempoParaFechar(fecha, Date.parse('2026-12-07T15:41:00.000Z'))).toBe('11h 19min');
    expect(tempoParaFechar(fecha, Date.parse('2026-12-08T02:30:00.000Z'))).toBe('30min');
    expect(tempoParaFechar(fecha, Date.parse('2026-12-08T02:59:40.000Z'))).toBe('menos de 1min');
    expect(tempoParaFechar(fecha, Date.parse('2026-12-08T03:00:01.000Z'))).toBe('O ranking está fechando');
  });
});
