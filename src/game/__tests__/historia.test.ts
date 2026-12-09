import { describe, expect, it } from 'vitest';
import { CENAS_DA_HISTORIA, CENAS_DA_HISTORIA_MAP, LOCALIDADES_DA_HISTORIA, NPCS_DA_HISTORIA_MAP } from '@/rules/historia';
import {
  apelidoDoGuardiao,
  aplicarEfeito,
  avaliarCondicao,
  estadoInicialDaHistoria,
  historiaDoDocumento,
  tendenciaQueConta,
  valorDaRelacao,
  type EstadoDaHistoria,
} from '@/game/historia/estado';
import { caminhosDaCena, executarCena, validarCena } from '@/game/historia/cena';
import { visaoDaHistoria } from '@/game/historia/visao';
import { ROTEIRO_A, ROTEIRO_B, ROTEIRO_COMUM } from '@/game/historia/roteiroDeTeste';
import { FUNDOS_DA_HISTORIA } from '@/components/historia/ArteDaHistoria';

const vazio = () => estadoInicialDaHistoria();

/** Conclui uma cena com as respostas dadas e marca como vista (o que o servidor faz). */
function jogar(estado: EstadoDaHistoria, cenaId: string, respostas: (string | string[])[]): EstadoDaHistoria {
  const r = executarCena(CENAS_DA_HISTORIA_MAP[cenaId], estado, respostas);
  expect(r.fim).toBe(true);
  return { ...r.estado, vistas: [...r.estado.vistas, cenaId] };
}

describe('Modo História: regras do estado', () => {
  it('relação limitada a 0..50 e a 25 depois de uma ruptura', () => {
    let e = vazio();
    expect(valorDaRelacao(e, 'vesemir')).toBe(20);
    for (let i = 0; i < 20; i++) e = aplicarEfeito(e, { tipo: 'relacao', npc: 'vesemir', n: 3 });
    expect(valorDaRelacao(e, 'vesemir')).toBe(50);
    e = aplicarEfeito(e, { tipo: 'ruptura', npc: 'vesemir' });
    expect(valorDaRelacao(e, 'vesemir')).toBe(25);
    e = aplicarEfeito(e, { tipo: 'relacao', npc: 'vesemir', n: 3 });
    expect(valorDaRelacao(e, 'vesemir')).toBe(25);
    for (let i = 0; i < 20; i++) e = aplicarEfeito(e, { tipo: 'relacao', npc: 'wren', n: -3 });
    expect(valorDaRelacao(e, 'wren')).toBe(0);
  });

  it('âncora não morre; capítulo só avança; rota só se define uma vez', () => {
    let e = aplicarEfeito(vazio(), { tipo: 'morte', npc: 'godric' });
    expect(e.mortos).toEqual([]);
    e = aplicarEfeito(e, { tipo: 'morte', npc: 'edran' });
    expect(e.mortos).toEqual(['edran']);
    e = aplicarEfeito(e, { tipo: 'capitulo', n: 4 });
    e = aplicarEfeito(e, { tipo: 'capitulo', n: 2 });
    expect(e.capitulo).toBe(4);
    e = aplicarEfeito(e, { tipo: 'rota', rota: 'A' });
    e = aplicarEfeito(e, { tipo: 'rota', rota: 'B' });
    expect(e.rota).toBe('A');
  });

  it('tendência: Saber só conta na Rota A, Fuga só na B; secundárias param em +3', () => {
    let e = aplicarEfeito(vazio(), { tipo: 'tendencia', eixo: 'saber', n: 2 });
    e = aplicarEfeito(e, { tipo: 'tendencia', eixo: 'fuga', n: 1 });
    for (let i = 0; i < 5; i++) e = aplicarEfeito(e, { tipo: 'tendencia', eixo: 'laco', n: 1 }, 'secundaria');
    expect(e.tendenciaSecundaria.laco).toBe(3);
    expect(tendenciaQueConta({ ...e, rota: 'B' })).toMatchObject({ saber: 0, fuga: 1, laco: 3 });
    expect(tendenciaQueConta({ ...e, rota: 'A' })).toMatchObject({ saber: 2, fuga: 0 });
    expect(e.ultimoEixo).toBe('laco');
  });

  it('flag fora do glossário ou com tipo errado é erro de conteúdo', () => {
    expect(() => aplicarEfeito(vazio(), { tipo: 'flag', id: 'nao_existe', valor: true })).toThrow();
    expect(() => aplicarEfeito(vazio(), { tipo: 'flag', id: 'edran_despedida', valor: 'outra' })).toThrow();
    expect(() => aplicarEfeito(vazio(), { tipo: 'relacao', npc: 'ninguem', n: 1 })).toThrow();
  });

  it('condições: flag, semFlag, relação, rota, vista e ou', () => {
    let e = aplicarEfeito(vazio(), { tipo: 'flag', id: 'wren_notebook', valor: true });
    expect(avaliarCondicao({ flag: { id: 'wren_notebook' } }, e)).toBe(true);
    expect(avaliarCondicao({ semFlag: 'wren_notebook' }, e)).toBe(false);
    expect(avaliarCondicao({ flag: { id: 'godric_letter', igual: false } }, e)).toBe(true);
    expect(avaliarCondicao({ relacao: { npc: 'vesemir', minimo: 20 } }, e)).toBe(true);
    expect(avaliarCondicao({ rota: 'A' }, e)).toBe(false);
    e = aplicarEfeito(e, { tipo: 'somar', id: 'H', n: 3 });
    expect(avaliarCondicao({ flag: { id: 'H', minimo: 3 } }, e)).toBe(true);
    expect(avaliarCondicao({ ou: [{ rota: 'A' }, { flag: { id: 'H', maximo: 3 } }] }, e)).toBe(true);
    expect(avaliarCondicao({ vista: 'c00-prologo' }, e)).toBe(false);
  });

  it('Edran chama o Guardião de "Novato" abaixo de 25 e de "Parceiro" a partir de 25', () => {
    let e = vazio();
    expect(apelidoDoGuardiao(e, 'edran')).toBe('Novato');
    for (let i = 0; i < 5; i++) e = aplicarEfeito(e, { tipo: 'relacao', npc: 'edran', n: 3 });
    expect(apelidoDoGuardiao(e, 'edran')).toBe('Parceiro');
    expect(apelidoDoGuardiao(e, 'lysenne')).toBe('Quieto');
  });

  it('leitura tolerante: lixo vira estado vazio; números fora da faixa são cortados', () => {
    expect(historiaDoDocumento(null)).toEqual(vazio());
    const e = historiaDoDocumento({ capitulo: 99, rota: 'Z', flags: { H: 3, inventada: true }, relacoes: { wren: { valor: 900 }, ninguem: { valor: 1 } }, vistas: ['a', 3] });
    expect(e.capitulo).toBe(15);
    expect(e.rota).toBeNull();
    expect(e.flags).toEqual({ H: 3 });
    expect(e.relacoes).toEqual({ wren: { valor: 50 } });
    expect(e.vistas).toEqual(['a']);
  });
});

describe('Modo História: execução das cenas', () => {
  it('para na escolha sem resposta e não mostra os ramos que ainda não aconteceram', () => {
    const e = jogar(jogar(jogar(vazio(), 'c00-prologo', []), 'c04-e4a', [['carta']]), 'c04-e4b', []);
    const r = executarCena(CENAS_DA_HISTORIA_MAP['c04-e4-wren'], e, [['corpo', 'janela']]);
    expect(r.pendente).toBe(true);
    const ultimo = r.passos[r.passos.length - 1];
    expect(ultimo.tipo).toBe('escolha');
    const texto = JSON.stringify(r.passos);
    expect(texto).not.toContain('Me mostra as datas');
    expect(texto).not.toContain('efeitos');
  });

  it('recusa caminho impossível, respostas a mais e investigação abaixo do mínimo', () => {
    const cena = CENAS_DA_HISTORIA_MAP['c04-e4-wren'];
    expect(() => executarCena(cena, vazio(), [['corpo'], 'a'])).toThrow();
    expect(() => executarCena(cena, vazio(), [['corpo', 'corpo'], 'a'])).toThrow();
    expect(() => executarCena(cena, vazio(), [['corpo', 'janela'], 'z'])).toThrow();
    expect(() => executarCena(cena, vazio(), [['corpo', 'janela'], 'a', 'b'])).toThrow();
    expect(executarCena(cena, vazio(), [['corpo', 'janela'], 'a']).fim).toBe(true);
  });

  it('as escolhas do Cap. IV aplicam os números aprovados (CAP_IV.md e SISTEMAS.md 3.1)', () => {
    let e = jogar(vazio(), 'c00-prologo', []);
    expect(e.capitulo).toBe(4);
    e = jogar(e, 'c04-e4a', [['carta', 'mapa']]);
    expect(e.flags.leu_carta_de_alaric).toBe(true);
    e = jogar(e, 'c04-e4b', []);
    e = jogar(e, 'c04-e4-wren', [['corpo', 'marcas'], 'b']);
    expect(valorDaRelacao(e, 'wren')).toBe(18);
    expect(e.flags.wren_notebook).toBe(true);
    e = jogar(e, 'c04-e4-report', ['c']);
    expect(valorDaRelacao(e, 'edran')).toBe(12);
    expect(e.flags).toMatchObject({ C: 2, report_victims: true });
    expect(e.tendencia.laco).toBe(1);
    const b = jogar(e, 'c04-choice1', ['b']);
    expect(b.rota).toBe('B');
    expect(b.flags.H).toBe(1); // base da Rota B
    const a = jogar(e, 'c04-choice1', ['a']);
    expect(a.rota).toBe('A');
    const despedida = jogar(a, 'c04-a-edran-hurt', ['c']);
    expect(despedida.flags.edran_despedida).toBe('promessa');
  });

  it('a escolha avisa quem vai lembrar, sem número', () => {
    const r = executarCena(CENAS_DA_HISTORIA_MAP['c04-e4-report'], vazio(), ['b']);
    const escolha = r.passos.find((p) => p.tipo === 'escolha');
    expect(escolha).toMatchObject({ escolhida: 'b', lembram: ['Vesemir'] });
  });
});

describe('Modo História: conteúdo', () => {
  const ids = new Set(CENAS_DA_HISTORIA.map((c) => c.id));

  it('ids únicos e todas as cenas válidas (rótulos, flags, elenco, pontos, escolhas com saída)', () => {
    expect(ids.size).toBe(CENAS_DA_HISTORIA.length);
    const erros = CENAS_DA_HISTORIA.flatMap((c) => validarCena(c, ids));
    expect(erros).toEqual([]);
  });

  it('todo caminho de toda cena termina', () => {
    for (const cena of CENAS_DA_HISTORIA) {
      const caminhos = caminhosDaCena(cena, vazio());
      expect(caminhos.length, cena.id).toBeGreaterThan(0);
      for (const c of caminhos) expect(c.fim).toBe(true);
    }
  });

  it('pontos de interesse com ids únicos e dentro da ilustração', () => {
    const pontos = LOCALIDADES_DA_HISTORIA.flatMap((l) => l.pontos);
    expect(new Set(pontos.map((p) => p.id)).size).toBe(pontos.length);
    for (const p of pontos) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThanOrEqual(100);
    }
  });

  it('o elenco tem os valores iniciais da tabela 1.1', () => {
    expect(NPCS_DA_HISTORIA_MAP.vesemir.inicial).toBe(20);
    expect(NPCS_DA_HISTORIA_MAP.godric.inicial).toBe(15);
    expect(NPCS_DA_HISTORIA_MAP.ingvar.inicial).toBe(3);
  });
});

describe('Modo História: o mapa', () => {
  it('começa no portão da estação, com o prólogo como objetivo', () => {
    const v = visaoDaHistoria(vazio());
    expect(v.objetivo.localidade).toBe('estacao-velaria');
    expect(v.continuaEmBreve).toBe(false);
    const estacao = v.localidades.find((l) => l.id === 'estacao-velaria')!;
    expect(estacao.pontos.find((p) => p.id === 'portao-da-estacao')?.cena?.id).toBe('c00-prologo');
    expect(v.localidades.find((l) => l.id === 'acampamento-velaria')?.aberta).toBe(false);
    expect(v.regioes.find((r) => r.id === 'sul')).toMatchObject({ aberta: true, objetivo: true });
  });

  it('nunca leva relação, contador ou condição para a tela', () => {
    let e = jogar(vazio(), 'c00-prologo', []);
    e = aplicarEfeito(e, { tipo: 'somar', id: 'H', n: 7 });
    const texto = JSON.stringify(visaoDaHistoria(e));
    for (const proibido of ['relacoes', 'tendencia', 'flags', 'condicao', 'efeitos', '"H"', 'valor']) expect(texto).not.toContain(proibido);
  });

  it('depois da despedida da Rota B, o objetivo vai para Salgueira', () => {
    let e = jogar(vazio(), 'c00-prologo', []);
    e = jogar(e, 'c04-e4a', [['carta']]);
    e = jogar(e, 'c04-e4b', []);
    e = jogar(e, 'c04-e4-wren', [['corpo', 'janela'], 'a']);
    e = jogar(e, 'c04-e4-report', ['a']);
    expect(visaoDaHistoria(e).objetivo.localidade).toBe('acampamento-velaria');
    e = jogar(e, 'c04-choice1', ['b']);
    const v = visaoDaHistoria(e);
    expect(v.localidades.find((l) => l.id === 'acampamento-velaria')?.pontos.some((p) => p.id === 'edran-na-cerca')).toBe(false);
    e = jogar(e, 'c04-b-godric-vesemir', ['c']);
    expect(visaoDaHistoria(e)).toMatchObject({ continuaEmBreve: false, objetivo: { localidade: 'salgueira' } });
  });
});

/** Joga uma lista de cenas (cada uma precisa estar disponível e terminar). */
function jogarLista(estado: EstadoDaHistoria, lista: [string, (string | string[])[]][]): EstadoDaHistoria {
  return lista.reduce((e, [id, r]) => {
    expect(visaoDaHistoria(e).localidades.some((l) => l.pontos.some((p) => p.cena?.id === id)), `${id} disponível no mapa`).toBe(true);
    return jogar(e, id, r);
  }, estado);
}

/** O comum com o relatório escolhido, já com a rota decidida. */
function ateARota(relatorio: 'a' | 'b' | 'c', rota: 'a' | 'b'): EstadoDaHistoria {
  const comum = ROTEIRO_COMUM.map(([id, r]) => (id === 'c04-e4-report' ? ([id, [relatorio]] as [string, (string | string[])[]]) : [id, r] as [string, (string | string[])[]]));
  return jogarLista(vazio(), [...comum, ['c04-choice1', [rota]]]);
}

/** Rota A até o Conselho com as respostas dadas (preparação, testemunho, rei) e a resolução. */
function conselhoNaRotaA(relatorio: 'a' | 'b' | 'c', preparacao: string, testemunho: string, rei: string): EstadoDaHistoria {
  return jogarLista(ateARota(relatorio, 'a'), [
    ['c04-a-edran-hurt', ['a']],
    ['c04-e4-departure', []],
    ['c04-e4-vesemir-private', ['a']],
    ['c04-a-edran-alone', []],
    ['c04-e4-arrival', [['guardas'], 'a']],
    ['c04-e4-hosts', []],
    ['c04-e4-evelyne-meeting', ['a']],
    ['c04-e4-preparation', [preparacao]],
    ['c04-e4-council-session', [['severan', 'lucan'], testemunho]],
    ['c04-e4-garden', ['a']],
    ['c04-e4-alaric-private', [rei]],
    ['c04-e4-resolution', []],
  ]);
}

/** Rota B até as notícias do Conselho, com o pedido feito a Godric. */
function conselhoNaRotaB(relatorio: 'a' | 'b' | 'c', pedido: string): EstadoDaHistoria {
  return jogarLista(ateARota(relatorio, 'b'), [
    ['c04-b-godric-vesemir', [pedido]],
    ['c04-b-salgueira', [['raposa', 'bota'], 'b']],
    ['c04-b-unexamined', [['leito', 'bosque', 'trilha']]],
    ['c04-b-night-edran', ['b']],
    ['c04-b-namar', []],
    ['c04-b-chamada', ['c']],
    ['c04-b-namar-knows', []],
    ['c04-b-council-news', []],
  ]);
}

describe('Modo História: o Conselho das Coroas (SISTEMAS.md 3.1)', () => {
  it('Rota A: H − C ≥ 2 dá R1, C − H ≥ 2 dá R2 e o resto R3, nas fronteiras exatas', () => {
    // relatório b (H+2), testemunho b (0), preparação b, rei c (0): H − C = 2
    expect(conselhoNaRotaA('b', 'b', 'b', 'c').flags).toMatchObject({ H: 2, conselho: 'R1' });
    // relatório c (C+2), resto neutro: C − H = 2
    expect(conselhoNaRotaA('c', 'b', 'b', 'c').flags).toMatchObject({ C: 2, conselho: 'R2' });
    // relatório a (C+1), resto neutro: diferença 1
    expect(conselhoNaRotaA('a', 'b', 'b', 'c').flags).toMatchObject({ C: 1, conselho: 'R3' });
    // empate: relatório b (H+2) e testemunho a (C+2)
    expect(conselhoNaRotaA('b', 'b', 'a', 'c').flags.conselho).toBe('R3');
    // tudo pela caça e tudo pela cautela
    expect(conselhoNaRotaA('b', 'c', 'c', 'a').flags).toMatchObject({ H: 6, conselho: 'R1' });
    expect(conselhoNaRotaA('c', 'a', 'a', 'b').flags).toMatchObject({ C: 7, conselho: 'R2', godric_support: true });
  });

  it('Rota B: base H+1; só contam o relatório e o pedido a Godric', () => {
    expect(conselhoNaRotaB('b', 'c').flags).toMatchObject({ H: 3, conselho: 'R1' });
    expect(conselhoNaRotaB('c', 'b').flags).toMatchObject({ H: 1, C: 3, conselho: 'R2' });
    expect(conselhoNaRotaB('c', 'c').flags.conselho).toBe('R3');
    expect(conselhoNaRotaB('a', 'b').flags.conselho).toBe('R3');
  });

  it('os pesos de tendência do Cap. IV (SISTEMAS.md 4.3), com Saber dormente na Rota B', () => {
    const a = conselhoNaRotaA('b', 'b', 'd', 'c');
    expect(a.tendencia).toMatchObject({ poder: 1, fuga: 1, saber: 1 });
    const b = jogarLista(ateARota('a', 'b'), [
      ['c04-b-godric-vesemir', ['c']],
      ['c04-b-salgueira', [['raposa', 'bota'], 'c']],
      ['c04-b-unexamined', [['leito', 'bosque', 'trilha']]],
      ['c04-b-night-edran', ['b']],
      ['c04-b-namar', []],
      ['c04-b-chamada', ['b']],
    ]);
    expect(b.flags.edran_hardened).toBe(true);
    expect(b.tendencia.saber).toBe(1);
    expect(tendenciaQueConta(b).saber).toBe(0);
  });
});

describe('Modo História: o Cap. IV inteiro', () => {
  it('Rota A do prólogo à carta de Velária: capítulo V e "continua em breve"', () => {
    const e = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A]);
    expect(e.capitulo).toBe(5);
    expect(e.flags).toMatchObject({ conselho: 'R2', lucan_notice: true, lysenne_bond: true, godric_support: true });
    expect(valorDaRelacao(e, 'alaric')).toBe(18);
    const v = visaoDaHistoria(e);
    expect(v.continuaEmBreve).toBe(true);
    expect(v.capitulo.romano).toBe('V');
  });

  it('Rota B do prólogo ao caminho da Caverna Muda', () => {
    const e = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_B]);
    expect(e.capitulo).toBe(5);
    expect(e.flags).toMatchObject({ conselho: 'R3', godric_letter: true, edran_terreno: true });
    expect(valorDaRelacao(e, 'maren')).toBe(14);
    expect(valorDaRelacao(e, 'nerys')).toBe(13);
    expect(visaoDaHistoria(e).continuaEmBreve).toBe(true);
  });

  it('cada rota só vê o seu lado do mapa', () => {
    const a = visaoDaHistoria(jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A.slice(0, 3)]));
    expect(a.localidades.find((l) => l.id === 'estrada-de-eldervar')?.aberta).toBe(true);
    expect(a.localidades.find((l) => l.id === 'salgueira')?.aberta).toBe(false);
    const b = visaoDaHistoria(jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_B.slice(0, 2)]));
    expect(b.localidades.some((l) => l.id === 'estrada-de-eldervar')).toBe(false);
    expect(b.localidades.find((l) => l.id === 'salgueira')?.aberta).toBe(true);
    expect(b.localidades.find((l) => l.id === 'eldervar')?.aberta).toBe(false);
  });

  it('a opção da carta de Godric em Salgueira só aparece com godric_letter', () => {
    const sem = jogarLista(ateARota('a', 'b'), [['c04-b-godric-vesemir', ['c']]]);
    expect(() => executarCena(CENAS_DA_HISTORIA_MAP['c04-b-salgueira'], sem, [['raposa', 'bota'], 'a'])).toThrow();
    const r = executarCena(CENAS_DA_HISTORIA_MAP['c04-b-salgueira'], sem, [['raposa', 'bota']]);
    const escolha = r.passos[r.passos.length - 1];
    expect(escolha.tipo === 'escolha' && escolha.opcoes.map((o) => o.id)).toEqual(['b', 'c']);
  });

  it('todo fundo de cena e de localidade existe na arte provisória', () => {
    const fundos = new Set(FUNDOS_DA_HISTORIA);
    for (const c of CENAS_DA_HISTORIA) expect(fundos.has(c.fundo), c.id).toBe(true);
    for (const l of LOCALIDADES_DA_HISTORIA) expect(fundos.has(l.fundo), l.id).toBe(true);
  });
});
