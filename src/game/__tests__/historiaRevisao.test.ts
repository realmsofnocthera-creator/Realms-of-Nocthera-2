import { describe, expect, it } from 'vitest';
import { CENAS_DA_HISTORIA_MAP } from '@/rules/historia';
import { rotuloDoCapitulo } from '@/rules/historia/capitulos';
import { executarCena } from '@/game/historia/cena';
import { avaliarCondicao, estadoInicialDaHistoria, type EstadoDaHistoria } from '@/game/historia/estado';
import { tipografia } from '@/game/historia/tipografia';
import { visaoDaHistoria } from '@/game/historia/visao';
import { ROTEIRO_B, ROTEIRO_COMUM } from '@/game/historia/roteiroDeTeste';
import type { RespostaDaCena } from '@/game/historia/cena';

/** Correções da revisão de 19/12/2026 (E9, E10, E6, E15, E16). */

const JUNTA = '\u2060';
function jogarLista(lista: [string, RespostaDaCena[]][]): EstadoDaHistoria {
  return lista.reduce((e, [id, r]) => {
    const x = executarCena(CENAS_DA_HISTORIA_MAP[id], e, r);
    return { ...x.estado, vistas: [...x.estado.vistas, id] };
  }, estadoInicialDaHistoria());
}

describe('Modo História: tipografia (E9, E10)', () => {
  it('o hífen do pronome não quebra a linha', () => {
    expect(tipografia('protegendo-a do frio')).toBe(`protegendo${JUNTA}-${JUNTA}a do frio`);
    expect(tipografia('Disse-lhe.')).toBe(`Disse${JUNTA}-${JUNTA}lhe.`);
    // palavras compostas comuns ficam como estão
    expect(tipografia('guarda-chuva')).toBe('guarda-chuva');
  });

  it('aspas retas viram curvas, e o apóstrofo também', () => {
    expect(tipografia('Ele disse "Novato" e saiu.')).toBe('Ele disse “Novato” e saiu.');
    expect(tipografia('("sim")')).toBe('(“sim”)');
    expect(tipografia("um copo d'água")).toBe('um copo d’água');
    expect(tipografia("'ela'")).toBe('‘ela’');
  });
});

describe('Modo História: condições (E16)', () => {
  it('uma flag em 0 sem mínimo conta como ausente; com mínimo 0, conta', () => {
    const e = { ...estadoInicialDaHistoria(), flags: { C: 0 } };
    expect(avaliarCondicao({ flag: { id: 'C' } }, e)).toBe(false);
    expect(avaliarCondicao({ flag: { id: 'C', minimo: 0 } }, e)).toBe(true);
    expect(avaliarCondicao({ flag: { id: 'C' } }, { ...e, flags: { C: 1 } })).toBe(true);
  });
});

describe('Modo História: o mapa muda com o estado (E6, E15)', () => {
  it('na Rota B, Eldervar fechada explica que o Conselho já decidiu', () => {
    const e = jogarLista([...ROTEIRO_COMUM, ...ROTEIRO_B]);
    expect(e.rota).toBe('B');
    const eldervar = visaoDaHistoria(e).localidades.find((l) => l.id === 'eldervar');
    expect(eldervar?.aberta).toBe(false);
    expect(eldervar?.trancada).toContain('O Conselho já decidiu sem você');
  });

  it('o capítulo 1 se chama Prólogo, e os outros levam o nome da rota', () => {
    expect(rotuloDoCapitulo(1, null)).toBe('Prólogo');
    expect(rotuloDoCapitulo(5, 'A')).toContain('O caminho do Conselho');
    expect(rotuloDoCapitulo(5, 'B')).toContain('O caminho do campo');
    expect(visaoDaHistoria(estadoInicialDaHistoria()).capitulo.rotulo).toBe('Prólogo');
  });
});
