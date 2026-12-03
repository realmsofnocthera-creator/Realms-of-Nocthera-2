// @vitest-environment node
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { bonusDaGemaParaTela, chancesDaLapidacao, compararEngaste, corDoBonus, posicaoNaFaixa, rotuloDoBonus, somaDosBonusDeGemas, somaDosBonusEquipados } from '@/lib/gemasBonus';
import { alternarFavorita, podeDerreterEmLote } from '@/lib/gemasFavoritas';
import { BONUS_DE_GEMA_ATIVOS, RARIDADES_DE_GEMA, intervaloDoBonus } from '@/rules/gemas';
import type { CharacterDocument } from '@/server/characterService';
import { limitarReducaoDanoPercentual } from '@/game/combate/efeitos';

const fatiar = (arquivo: string): string[] => (statSync(arquivo).isDirectory() ? readdirSync(arquivo).flatMap((f) => (f === '__tests__' ? [] : fatiar(path.join(arquivo, f)))) : /\.tsx?$/.test(arquivo) ? [arquivo] : []);

describe('cor do bônus pela posição na faixa da raridade', () => {
  it('o pior valor é branco e o máximo é a cor da raridade', () => {
    expect(corDoBonus('muitoRaro', 0)).toBe('#ffffff');
    expect(corDoBonus('muitoRaro', 1)).toBe('#5aa7f0');
    expect(corDoBonus('divino', 1)).toBe('#fff4d6');
  });

  it('a posição vai de 0 (mínimo) a 1 (máximo) em todo bônus e raridade', () => {
    for (const b of BONUS_DE_GEMA_ATIVOS) {
      for (const r of RARIDADES_DE_GEMA.filter((x) => x !== 'comum')) {
        const [min, max] = intervaloDoBonus(b, r);
        expect(posicaoNaFaixa(b.id, r, min)).toBe(0);
        expect(posicaoNaFaixa(b.id, r, max)).toBe(1);
      }
    }
  });

  it('só o valor máximo ganha o selo, e só o Divino pulsa', () => {
    const [, max] = intervaloDoBonus(BONUS_DE_GEMA_ATIVOS.find((b) => b.id === 'dano-final')!, 'divino');
    const topo = bonusDaGemaParaTela('divino', 'dano-final', max, 'x');
    expect(topo).toMatchObject({ maximo: true, pulsa: true });
    expect(bonusDaGemaParaTela('muitoRaro', 'dano-final', intervaloDoBonus(BONUS_DE_GEMA_ATIVOS.find((b) => b.id === 'dano-final')!, 'muitoRaro')[1], 'x')).toMatchObject({ maximo: true, pulsa: false });
    expect(bonusDaGemaParaTela('divino', 'dano-final', intervaloDoBonus(BONUS_DE_GEMA_ATIVOS.find((b) => b.id === 'dano-final')!, 'divino')[0], 'x')).toMatchObject({ maximo: false, pulsa: false, cor: '#ffffff' });
  });
});

describe('soma real dos bônus das gemas', () => {
  const g = (...s: [string, number][]) => ({ secundarios: s.map(([bonusId, valor]) => ({ bonusId, valor })) });
  it('soma o mesmo bônus entre gemas e separa pontos de percentual', () => {
    const linhas = somaDosBonusDeGemas([g(['dano-final', 1.5], ['forca-pontos', 10]), g(['dano-final', 0.5], ['forca-pct', 2])]);
    expect(linhas.find((l) => l.bonusId === 'dano-final')).toMatchObject({ total: 2, gemas: 2, texto: '+2%' });
    expect(linhas.map((l) => l.nome)).toEqual(expect.arrayContaining(['Força (pontos)', 'Força (%)']));
  });

  it('só conta a gema engastada no que está equipado, e compara o que muda', () => {
    const c = {
      gemas: [{ id: 'g1', tipo: 'arcana', raridade: 'divino', habilidadeId: 'x', secundarios: [{ bonusId: 'dano-final', valor: 1 }], criadaEm: '' }, { id: 'g2', tipo: 'arcana', raridade: 'divino', habilidadeId: 'x', secundarios: [{ bonusId: 'dano-final', valor: 2 }], criadaEm: '' }],
      armas: [{ id: 'a1', gemas: ['g1'] }, { id: 'a2', gemas: ['g2'] }],
      armaduras: [],
      equipamento: { armaId: 'a1', armadura: {} },
    } as unknown as Pick<CharacterDocument, 'gemas' | 'armas' | 'armaduras' | 'equipamento'>;
    expect(somaDosBonusEquipados(c).find((l) => l.bonusId === 'dano-final')?.total).toBe(1);
    const dif = compararEngaste(c, { secundarios: [{ bonusId: 'dano-final', valor: 2 }] });
    expect(dif[0]).toMatchObject({ antes: '+1%', depois: '+3%', delta: '+2%' });
  });

  it('o rótulo separa o bônus em pontos do percentual', () => {
    expect(rotuloDoBonus('forca-pontos')).toBe('Força (pontos)');
    expect(rotuloDoBonus('forca-pct')).toBe('Força (%)');
    expect(rotuloDoBonus('dano-final')).toBe('Dano final');
  });
});

describe('chances reais da Lapidação', () => {
  it('as chances dos bônus sorteáveis somam 100% em toda raridade com bônus', () => {
    for (const r of RARIDADES_DE_GEMA.filter((x) => x !== 'comum')) {
      const soma = chancesDaLapidacao(r, []).reduce((a, l) => a + l.chance, 0);
      expect(soma).toBeCloseTo(1, 6);
    }
  });

  it('o valor máximo da faixa tem 1% e o bônus já na gema sai do sorteio', () => {
    const linhas = chancesDaLapidacao('divino', ['dano-final']);
    expect(linhas.find((l) => l.bonusId === 'dano-final')).toBeUndefined();
    for (const l of linhas) expect(l.chanceDoMaximo).toBeCloseTo(0.01, 3);
    expect(linhas.reduce((a, l) => a + l.chance, 0)).toBeCloseTo(1, 6);
    expect(chancesDaLapidacao('comum', [])).toEqual([]);
  });
});

describe('favoritas e derreter em lote', () => {
  it('alterna a favorita e protege favoritas e engastadas do lote', () => {
    expect(alternarFavorita([], 'a')).toEqual(['a']);
    expect(alternarFavorita(['a'], 'a')).toEqual([]);
    expect(podeDerreterEmLote({ id: 'a', engastadaEm: null }, ['a'])).toBe(false);
    expect(podeDerreterEmLote({ id: 'b', engastadaEm: 'Elmo' }, [])).toBe(false);
    expect(podeDerreterEmLote({ id: 'c', engastadaEm: null }, ['a'])).toBe(true);
  });
});

describe('contrato dos bônus secundários', () => {
  it('todo bônus que sorteia tem efeito no código do jogo (ficha ou motor)', () => {
    const fontes = [...fatiar(path.join(process.cwd(), 'src/game')), path.join(process.cwd(), 'src/server/characterService.ts')].map((f) => readFileSync(f, 'utf8')).join('\n');
    const sem = BONUS_DE_GEMA_ATIVOS.filter((b) => !fontes.includes(`'${b.id}'`)).map((b) => b.id);
    // um bônus novo no catálogo só entra no sorteio quando o motor, a ficha ou o servidor (Dano contra chefes) o lê
    expect(sem).toEqual([]);
  });

  it('as reduções de dano das gemas no pico nunca passam do teto de 80% do jogo', () => {
    // 11 gemas Divinas no pico: Redução física 5% × 11 = 55%, somada às outras reduções, o motor limita em 80%
    expect(limitarReducaoDanoPercentual(55 + 60)).toBe(80);
    expect(limitarReducaoDanoPercentual(55)).toBe(55);
  });
});
