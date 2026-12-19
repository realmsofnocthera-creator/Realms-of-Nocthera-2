import { describe, expect, it } from 'vitest';
import { CENAS_DA_HISTORIA_MAP } from '@/rules/historia';
import { rotuloDoCapitulo } from '@/rules/historia/capitulos';
import { executarCena } from '@/game/historia/cena';
import { avaliarCondicao, estadoInicialDaHistoria, type EstadoDaHistoria } from '@/game/historia/estado';
import { tipografia } from '@/game/historia/tipografia';
import { visaoDaHistoria } from '@/game/historia/visao';
import { ROTEIRO_A, ROTEIRO_A5, ROTEIRO_A6, ROTEIRO_A7, ROTEIRO_A8, ROTEIRO_A9, ROTEIRO_A10, ROTEIRO_B, ROTEIRO_COMUM } from '@/game/historia/roteiroDeTeste';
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

describe('Modo História: o mapa abre aos poucos (D1, D2) e o mundo muda (D3, D6)', () => {
  it('no prólogo, só a estação e a capital aparecem; a floresta, sem cena, ainda não', () => {
    const v = visaoDaHistoria(estadoInicialDaHistoria());
    const ids = v.localidades.map((l) => l.id);
    expect(ids).toContain('estacao-velaria');
    expect(ids).toContain('eldervar');
    expect(ids).not.toContain('floresta-velaria');
    expect(ids).not.toContain('altos-de-kharven');
    const estacao = v.localidades.find((l) => l.id === 'estacao-velaria')!;
    expect(estacao.nova).toBe(true);
    expect(estacao.vazia).toBe(false);
  });

  it('um lugar visitado continua no mapa; sem cena, fica acinzentado', () => {
    const e = jogarLista([...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5]);
    const v = visaoDaHistoria(e);
    const estacao = v.localidades.find((l) => l.id === 'estacao-velaria')!;
    expect(estacao.nova).toBe(false);
    if (!estacao.novidade) expect(estacao.vazia).toBe(true);
    // todo lugar que aparece tem cena agora, ou já foi visitado, ou é conhecido de saída
    for (const l of v.localidades) expect(l.novidade || !l.nova).toBe(true);
  });

  it('depois do Dia da Brasa, Salgueira está queimada no mapa', () => {
    const antes = jogarLista([...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5, ...ROTEIRO_A6, ...ROTEIRO_A7, ...ROTEIRO_A8, ...ROTEIRO_A9]);
    const sal = (e: EstadoDaHistoria) => visaoDaHistoria(e).localidades.find((l) => l.id === 'salgueira');
    expect(sal(antes)?.fundo).toBe('vila');
    const depois = jogarLista([...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5, ...ROTEIRO_A6, ...ROTEIRO_A7, ...ROTEIRO_A8, ...ROTEIRO_A9, ...ROTEIRO_A10]);
    expect(depois.vistas).toContain('c10-brasa');
    expect(sal(depois)?.fundo).toBe('cinzas');
    expect(sal(depois)?.descricao).toContain('Dia da Brasa');
  });
});

describe('Modo História: lutas com peso (D13)', () => {
  it('toda luta tem uma linha de vitória e uma de derrota', () => {
    for (const c of Object.values(CENAS_DA_HISTORIA_MAP)) {
      for (const t of c.telas) if (t.tipo === 'luta') expect(t.vitoria && t.derrota, `${c.id} ${t.id}`).toBeTruthy();
    }
  });

  it('o resultado do servidor escolhe a linha; sem ele, a cena segue sem linha extra', () => {
    const cena = CENAS_DA_HISTORIA_MAP['c14-decisao'];
    const luta = cena.telas.find((t) => t.tipo === 'luta');
    expect(luta).toBeDefined();
    const e = jogarLista([...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5]);
    // uma cena curta com luta: a javalina do HC-01 não está ao alcance aqui; testa direto o executor com uma cena de luta
    const cenaDeLuta = { ...cena, condicao: undefined, telas: [luta!, { tipo: 'narracao' as const, texto: 'depois' }] };
    const derrota = executarCena(cenaDeLuta, e, ['lutou'], { resultadoDaLuta: () => 'derrota' });
    const vitoria = executarCena(cenaDeLuta, e, ['lutou'], { resultadoDaLuta: () => 'vitoria' });
    const sem = executarCena(cenaDeLuta, e, ['lutou']);
    const textos = (r: typeof sem) => r.passos.map((p) => ('texto' in p ? p.texto : ''));
    expect(textos(derrota)).toContain(tipografia(luta!.tipo === 'luta' ? luta!.derrota! : ''));
    expect(textos(vitoria)).toContain(tipografia(luta!.tipo === 'luta' ? luta!.vitoria! : ''));
    expect(sem.passos).toHaveLength(2);
    expect(derrota.passos.find((p) => p.tipo === 'luta')).toMatchObject({ lutou: true, venceu: false });
  });
});

describe('revisão 19/12: aviso de luta difícil (melhoria 30)', () => {
  it('só os Devoradores passam do limiar; o resto da história não avisa', async () => {
    const { INIMIGOS_DA_HISTORIA, lutaDificil } = await import('@/rules/historia/inimigos');
    const dificeis = INIMIGOS_DA_HISTORIA.filter((i) => lutaDificil(i.id)).map((i) => i.id).sort();
    expect(dificeis).toEqual(['devorador-de-essencia', 'devorador-ferido']);
    expect(lutaDificil('nao-existe')).toBe(false);
  });
});
