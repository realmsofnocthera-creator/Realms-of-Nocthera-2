import { describe, expect, it } from 'vitest';
import { criarSorteioDaSemente } from '@/game/gemas';
import { entradaDoPocoDoDocumento, FAIXAS_DO_POCO, faixaDoPoco, participacoesDoPocoDoDocumento, pontosDoPoco, sementeDoTexto, sortearCaixaDoPoco, sortearRaridadeDaFaixa } from '@/rules/pocoRanking';
import { RARIDADES_DA_RUNA, RUNAS_MAP } from '@/rules/runas';

describe('Ranking do Poço sem Fundo (regras)', () => {
  it('as faixas seguem a tabela do Yuri e cobrem todas as posições', () => {
    expect(FAIXAS_DO_POCO.map((f) => [f.id, f.sorteios])).toEqual([['primeiro', 4], ['segundo', 3], ['terceiro', 2], ['top10', 2], ['top50', 4], ['top100', 3], ['participou', 2]]);
    for (const f of FAIXAS_DO_POCO) expect(Object.values(f.chances).reduce((s, v) => s + v, 0)).toBeCloseTo(100, 5);
    const ids = [1, 2, 3, 4, 10, 11, 50, 51, 100, 101, 5000].map((p) => faixaDoPoco(p).id);
    expect(ids).toEqual(['primeiro', 'segundo', 'terceiro', 'top10', 'top10', 'top50', 'top50', 'top100', 'top100', 'participou', 'participou']);
    expect(faixaDoPoco(null).id).toBe('participou');
  });
  it('a chance da raridade mais alta de cada faixa é a do Yuri', () => {
    const alta = (id: string) => {
      const f = FAIXAS_DO_POCO.find((x) => x.id === id)!;
      return [...RARIDADES_DA_RUNA].reverse().map((r) => [r, f.chances[r]] as const).find(([, v]) => v)!;
    };
    expect(alta('primeiro')).toEqual(['divino', 2]);
    expect(alta('segundo')).toEqual(['divino', 1]);
    expect(alta('terceiro')).toEqual(['divino', 0.9]);
    expect(alta('top10')).toEqual(['mitico', 3]);
    expect(alta('top50')).toEqual(['lendario', 3]);
    expect(alta('top100')).toEqual(['epico', 7]);
    expect(alta('participou')).toEqual(['muitoRaro', 17]);
  });
  it('mais inimigos vence; no empate, menos rodadas', () => {
    expect(pontosDoPoco(10, 60)).toBeGreaterThan(pontosDoPoco(9, 1));
    expect(pontosDoPoco(10, 40)).toBeGreaterThan(pontosDoPoco(10, 41));
    expect(pontosDoPoco(10, 40)).toBe(pontosDoPoco(10, 40));
  });
  it('a caixa tem runas diferentes, só dos donos dados, nas raridades da faixa', () => {
    const faixa = faixaDoPoco(1);
    for (let semente = 1; semente <= 200; semente++) {
      const caixa = sortearCaixaDoPoco(faixa, ['cavaleiro', 'bastiao'], criarSorteioDaSemente(semente));
      expect(caixa).toHaveLength(4);
      expect(new Set(caixa.map((c) => c.id)).size).toBe(4);
      for (const c of caixa) {
        expect(['cavaleiro', 'bastiao']).toContain(RUNAS_MAP[c.id].donoId);
        expect(['lendario', 'mitico', 'divino']).toContain(c.raridade);
      }
    }
  });
  it('sem subclasse, o pool é só o da classe (6 runas) e a caixa maior que isso não passa', () => {
    const caixa = sortearCaixaDoPoco({ ...faixaDoPoco(1), sorteios: 9 }, ['cavaleiro'], criarSorteioDaSemente(5));
    expect(caixa).toHaveLength(6);
    expect(caixa.every((c) => RUNAS_MAP[c.id].donoId === 'cavaleiro')).toBe(true);
  });
  it('a distribuição segue as chances (1º lugar: ~2% de Divino)', () => {
    const sorteio = criarSorteioDaSemente(42);
    const n = 20000;
    const cont: Record<string, number> = {};
    for (let i = 0; i < n; i++) {
      const r = sortearRaridadeDaFaixa(faixaDoPoco(1), sorteio);
      cont[r] = (cont[r] ?? 0) + 1;
    }
    expect(cont.divino / n).toBeGreaterThan(0.015);
    expect(cont.divino / n).toBeLessThan(0.026);
    expect(cont.lendario / n).toBeGreaterThan(0.66);
    expect(Object.keys(cont).sort()).toEqual(['divino', 'lendario', 'mitico']);
  });
  it('a semente do texto é estável e muda com o jogador e o dia', () => {
    expect(sementeDoTexto('poco:2026-12-07:a')).toBe(sementeDoTexto('poco:2026-12-07:a'));
    expect(sementeDoTexto('poco:2026-12-07:a')).not.toBe(sementeDoTexto('poco:2026-12-07:b'));
    expect(sementeDoTexto('poco:2026-12-07:a')).not.toBe(sementeDoTexto('poco:2026-12-08:a'));
  });
  it('lê do banco só o que é válido', () => {
    expect(entradaDoPocoDoDocumento({ dia: '2026-12-07', uid: 'u', nome: 'N', inimigos: 12, rodadas: 50, pontos: 1 })).toEqual({ dia: '2026-12-07', uid: 'u', nome: 'N', inimigos: 12, rodadas: 50, pontos: pontosDoPoco(12, 50) });
    expect(entradaDoPocoDoDocumento({ uid: 'u' })).toBeNull();
    expect(participacoesDoPocoDoDocumento([{ dia: '2026-12-07', enviada: true }, { dia: 'x' }, null])).toEqual([{ dia: '2026-12-07', enviada: true }]);
    expect(participacoesDoPocoDoDocumento('x')).toBeUndefined();
  });
});
