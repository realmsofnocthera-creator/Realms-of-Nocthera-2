import { describe, expect, it } from 'vitest';
import { CENAS_DA_HISTORIA, CENAS_DA_HISTORIA_MAP, LOCALIDADES_DA_HISTORIA, MISSOES_SECUNDARIAS, NPCS_DA_HISTORIA_MAP } from '@/rules/historia';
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
import { caminhosDaCena, cenaDisponivel, executarCena, validarCena } from '@/game/historia/cena';
import { visaoDaHistoria } from '@/game/historia/visao';
import { ROTEIRO_A, ROTEIRO_A5, ROTEIRO_A6, ROTEIRO_A7, ROTEIRO_A8, ROTEIRO_A9, ROTEIRO_A10, ROTEIRO_A11, ROTEIRO_A12, ROTEIRO_A13, ROTEIRO_A14, ROTEIRO_A15, ROTEIRO_B, ROTEIRO_B5, ROTEIRO_B6, ROTEIRO_B7, ROTEIRO_B8, ROTEIRO_B9, ROTEIRO_B10, ROTEIRO_B11, ROTEIRO_B12, ROTEIRO_B13, ROTEIRO_B14, ROTEIRO_B15, ROTEIRO_COMUM, ROTEIRO_SECUNDARIAS, comSecundarias } from '@/game/historia/roteiroDeTeste';
import { existsSync } from 'node:fs';
import { AVATARES_DO_GUARDIAO, FUNDOS_DA_HISTORIA, IMAGEM_DO_FUNDO, IMAGEM_DO_ICONE, IMAGEM_DO_RETRATO, imagemDoRetrato } from '@/components/historia/ArteDaHistoria';
import { AVATARES_DISPONIVEIS, AVATARES_DE_SUBCLASSE } from '@/rules/avatars';
import { EXPRESSOES } from '@/rules/historia/tipos';
import { LIMIAR_DO_PARCEIRO_NO_CAP_V } from '@/rules/historia/cenas/cap05a';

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
    expect(v.localidades.find((l) => l.id === 'acampamento-velaria')?.aberta ?? false).toBe(false);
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
  it('Rota A do prólogo à carta de Velária: capítulo V, e o objetivo vai para Rhys na estrada', () => {
    const e = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A]);
    expect(e.capitulo).toBe(5);
    expect(e.flags).toMatchObject({ conselho: 'R2', lucan_notice: true, lysenne_bond: true, godric_support: true });
    expect(valorDaRelacao(e, 'alaric')).toBe(18);
    const v = visaoDaHistoria(e);
    expect(v).toMatchObject({ continuaEmBreve: false, objetivo: { localidade: 'estrada-de-eldervar' } });
    expect(v.capitulo.romano).toBe('V');
  });

  it('Rota B do prólogo ao caminho da Caverna Muda', () => {
    const e = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_B]);
    expect(e.capitulo).toBe(5);
    expect(e.flags).toMatchObject({ conselho: 'R3', godric_letter: true, edran_terreno: true });
    expect(valorDaRelacao(e, 'maren')).toBe(14);
    expect(valorDaRelacao(e, 'nerys')).toBe(13);
    expect(visaoDaHistoria(e)).toMatchObject({ continuaEmBreve: false, objetivo: { localidade: 'serra-muda' } });
  });

  it('cada rota só vê o seu lado do mapa', () => {
    const a = visaoDaHistoria(jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A.slice(0, 3)]));
    expect(a.localidades.find((l) => l.id === 'estrada-de-eldervar')?.aberta).toBe(true);
    expect(a.localidades.find((l) => l.id === 'salgueira')?.aberta ?? false).toBe(false);
    const b = visaoDaHistoria(jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_B.slice(0, 2)]));
    expect(b.localidades.some((l) => l.id === 'estrada-de-eldervar')).toBe(false);
    expect(b.localidades.find((l) => l.id === 'salgueira')?.aberta).toBe(true);
    expect(b.localidades.find((l) => l.id === 'eldervar')?.aberta ?? false).toBe(false);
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

  it('a arte em papel aponta para arquivos que existem, de fundos e personagens conhecidos', () => {
    const fundos = new Set(FUNDOS_DA_HISTORIA);
    for (const [fundo, url] of Object.entries(IMAGEM_DO_FUNDO)) {
      expect(fundos.has(fundo), fundo).toBe(true);
      expect(existsSync(`public${url}`), url).toBe(true);
    }
    for (const [quem, porExpressao] of Object.entries(IMAGEM_DO_RETRATO)) {
      expect(NPCS_DA_HISTORIA_MAP[quem], quem).toBeDefined();
      for (const url of Object.values(porExpressao)) expect(existsSync(`public${url}`), url).toBe(true);
    }
    for (const url of Object.values(IMAGEM_DO_ICONE)) expect(existsSync(`public${url}`), url).toBe(true);
  });

  it('todo avatar do jogo tem o retrato de papel do guardião com as 6 expressões', () => {
    const avatares = [...AVATARES_DISPONIVEIS, ...AVATARES_DE_SUBCLASSE].map((a) => a.id);
    expect([...AVATARES_DO_GUARDIAO].sort()).toEqual([...new Set(avatares)].sort());
    for (const a of AVATARES_DO_GUARDIAO) {
      for (const e of EXPRESSOES) {
        const url = imagemDoRetrato('guardiao', e, a);
        expect(url, `${a} ${e}`).toBeDefined();
        expect(existsSync(`public${url}`), url).toBe(true);
      }
    }
    // sem avatar, o guardião continua na silhueta
    expect(imagemDoRetrato('guardiao')).toBeUndefined();
  });
});

/** Rota A até o fim do Cap. IV (o roteiro de teste) e as primeiras cenas do Cap. V, com a promessa a Wren dada. */
function capVNaRotaA(promessa: string, curador: string): EstadoDaHistoria {
  return jogarLista(jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A]), [
    ['c05-a-open', []],
    ['c05-a-estacao', [promessa]],
    ['c05-a-rastro', [['po', 'corda']]],
    ['c05-a-aurelian', [curador]],
  ]);
}

/** Rota B até o fim do Cap. IV, com o pedido a Godric e a escolha do pescador. */
function capVNaRotaB(relatorio: 'a' | 'b' | 'c', pedido: string, pescador: string): EstadoDaHistoria {
  return jogarLista(ateARota(relatorio, 'b'), [
    ['c04-b-godric-vesemir', [pedido]],
    ['c04-b-salgueira', [['raposa', 'bota'], 'b']],
    ['c04-b-unexamined', [['leito', 'bosque', 'trilha']]],
    ['c04-b-night-edran', ['b']],
    ['c04-b-namar', []],
    ['c04-b-chamada', [pescador]],
    ['c04-b-namar-knows', []],
    ['c04-b-council-news', []],
    ['c04-b-end', []],
  ]);
}

describe('Modo História: o Cap. V inteiro (CAP_V.md e SISTEMAS.md 2.2, 2.3 e 4.3)', () => {
  it('Rota A até "Qual é o seu nome?": capítulo VI e a serra como próximo objetivo', () => {
    const e = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5]);
    expect(e.capitulo).toBe(6);
    expect(e.flags).toMatchObject({ promise_wren_edran: true, aurelian_secret: true, dobradica_2a: 'namar' });
    expect(e.flags.promise_broken_edran).toBeUndefined();
    // Edran: 13 no fim do Cap. IV, +3 por ir a Namar; Wren +3 pela promessa; Aurelian +3 pelo segredo
    expect(valorDaRelacao(e, 'edran')).toBe(16);
    expect(valorDaRelacao(e, 'wren')).toBe(21);
    expect(valorDaRelacao(e, 'aurelian')).toBe(18);
    // Laço: +1 (Aurelian) +2 (dobradiça) sobre os 2 do Cap. IV
    expect(e.tendencia.laco).toBe(5);
    const v = visaoDaHistoria(e);
    expect(v.continuaEmBreve).toBe(false);
    expect(v.capitulo.romano).toBe('VI');
    expect(v.objetivo).toMatchObject({ localidade: 'serra-muda' });
  });

  it('Rota B até o nome que para um homem: capítulo VI, Rhys no estágio 2', () => {
    const e = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_B, ...ROTEIRO_B5]);
    expect(e.capitulo).toBe(6);
    expect(e.flags).toMatchObject({ cocoon_prevented: true, kaldrun_bond: 2, caverna_relatada: 'godric', rhys_infected: true, rhys_estagio: 2, pescador: 'segurou' });
    expect(e.flags.C).toBe(4);
    expect(valorDaRelacao(e, 'rhys')).toBe(11);
    expect(valorDaRelacao(e, 'edran')).toBe(19);
    expect(visaoDaHistoria(e).continuaEmBreve).toBe(false);
    expect(visaoDaHistoria(e).objetivo).toMatchObject({ localidade: 'charcos-de-namar' });
  });

  it('Edran dá o nome conforme a relação: "Novato" abaixo de 16, "Parceiro" a partir de 16 (e grava o apelido)', () => {
    const base = jogarLista(capVNaRotaA('a', 'a'), [['c05-a-decisao', ['a']], ['c05-a-namar', []]]);
    const textos = (e: EstadoDaHistoria) => executarCena(CENAS_DA_HISTORIA_MAP['c05-a-end'], e, []).passos.map((p) => ('texto' in p ? p.texto : '')).join(' ');
    const frio = { ...base, relacoes: { ...base.relacoes, edran: { valor: LIMIAR_DO_PARCEIRO_NO_CAP_V - 1 } } };
    expect(textos(frio)).toContain('Novato. Até você merecer outro.');
    const amigo = { ...base, relacoes: { ...base.relacoes, edran: { valor: LIMIAR_DO_PARCEIRO_NO_CAP_V } } };
    expect(textos(amigo)).toContain('Parceiro. (fecha os olhos) Serve?');
  });

  it('dobradiça 2A: seguir com o mandato quebra a promessa, fecha Namar e o fim fica em Salgueira', () => {
    const e = jogarLista(capVNaRotaA('a', 'c'), [['c05-a-decisao', ['b']]]);
    expect(e.flags).toMatchObject({ dobradica_2a: 'mandato', promise_broken_edran: true, church_knows_host: true });
    // Edran: 13 − 2 (hospital) − 3 (mandato); Godric +2; Poder +1 (hospital) +1 (mandato)
    expect(valorDaRelacao(e, 'edran')).toBe(8);
    expect(e.tendencia.poder).toBe(2);
    const v = visaoDaHistoria(e);
    expect(v.localidades.find((l) => l.id === 'charcos-de-namar')?.aberta ?? false).toBe(false);
    expect(v.objetivo).toMatchObject({ localidade: 'salgueira' });
    const fim = jogarLista(e, [['c05-a-end-mandato', []]]);
    expect(fim.capitulo).toBe(6);
  });

  it('dobradiça 2A: sem promessa nenhuma, seguir com o mandato não quebra nada; todos a Namar dá saber_early', () => {
    const rotaA = jogarLista(conselhoNaRotaA('a', 'b', 'b', 'c'), [['c04-e4-closing', []]]);
    const semPromessa = jogarLista(rotaA, [['c05-a-open', []], ['c05-a-estacao', ['c']], ['c05-a-rastro', [['po', 'corda']]], ['c05-a-aurelian', ['b']]]);
    expect(semPromessa.flags.edran_despedida).toBe('reconheceu');
    expect(jogarLista(semPromessa, [['c05-a-decisao', ['b']]]).flags.promise_broken_edran).toBeUndefined();
    const todos = jogarLista(semPromessa, [['c05-a-decisao', ['c']]]);
    expect(todos.flags).toMatchObject({ saber_early: true, dobradica_2a: 'todos' });
    // Saber: +1 (pergunta ao Curador) +2 (todos a Namar), contando na Rota A
    expect(tendenciaQueConta(todos).saber - tendenciaQueConta(rotaA).saber).toBe(3);
    expect(valorDaRelacao(todos, 'vesemir') - valorDaRelacao(semPromessa, 'vesemir')).toBe(3);
    expect(visaoDaHistoria(todos).localidades.find((l) => l.id === 'charcos-de-namar')?.aberta).toBe(true);
  });

  it('o estágio de Rhys segue o que o Guardião fez com o pescador (segurou 2, seguiu 3, Bram 1)', () => {
    const ate = (pescador: string) =>
      jogarLista(capVNaRotaB('c', 'c', pescador), [
        ['c05-b-open', []],
        ['c05-b-rhys', []],
        ['c05-b-cave', [['carcacas', 'botas', 'garras'], 'c']],
        ['c05-b-kaldrun', ['b']],
        ['c05-b-decisao', ['a']],
        ['c05-b-chamada2', []],
      ]);
    expect(ate('a').flags.rhys_estagio).toBe(2);
    expect(ate('b').flags.rhys_estagio).toBe(3);
    const bram = ate('c');
    expect(bram.flags).toMatchObject({ rhys_estagio: 1, rhys_infected: true, cocoon_samples: true, kaldrun_bond: 1, caverna_relatada: 'reportou' });
    // o "segue" sem a flag do pescador (save anterior a ela): Edran endurecido conta como "seguiu"
    const antigo = { ...ate('b'), flags: { ...ate('b').flags, pescador: undefined as never } };
    delete (antigo.flags as Record<string, unknown>).pescador;
    expect(avaliarCondicao({ ou: [{ flag: { id: 'pescador', igual: 'seguiu' } }, { semFlag: 'pescador', flag: { id: 'edran_hardened' } }] }, antigo)).toBe(true);
  });

  it('o ancião: kaldrun_bond 2, 1 ou 3, e só quem segurou Rhys ouve o obrigado', () => {
    const naBoca = jogarLista(capVNaRotaB('c', 'c', 'a'), [
      ['c05-b-open', []],
      ['c05-b-rhys', []],
      ['c05-b-cave', [['carcacas', 'botas', 'garras'], 'a']],
    ]);
    expect(naBoca.flags).toMatchObject({ cocoon_lair: true });
    const r = (o: string) => executarCena(CENAS_DA_HISTORIA_MAP['c05-b-kaldrun'], naBoca, [o]);
    expect([r('a'), r('b'), r('c')].map((x) => x.estado.flags.kaldrun_bond)).toEqual([2, 1, 3]);
    const obrigado = (o: string) => r(o).passos.some((p) => 'texto' in p && p.texto.includes('Obrigado por segurar meu braço'));
    expect([obrigado('a'), obrigado('b'), obrigado('c')]).toEqual([true, false, false]);
    // Laço +1 em "imóvel" e em "mãos abertas" (4.3); recuar não pesa
    expect([r('a'), r('b'), r('c')].map((x) => x.estado.tendencia.laco - naBoca.tendencia.laco)).toEqual([1, 0, 1]);
  });

  it('R1 na Rota B: Corvin pergunta da toca e a resposta fica em corvin_met', () => {
    const r1 = capVNaRotaB('b', 'c', 'a');
    expect(r1.flags.conselho).toBe('R1');
    expect(() => executarCena(CENAS_DA_HISTORIA_MAP['c05-b-open'], r1, [])).not.toThrow();
    expect(executarCena(CENAS_DA_HISTORIA_MAP['c05-b-open'], r1, []).fim).toBe(false);
    expect(jogar(r1, 'c05-b-open', ['c']).flags.corvin_met).toBe('verdade');
    // em R3 não há Corvin: a cena termina sem escolha
    expect(jogar(capVNaRotaB('a', 'b', 'a'), 'c05-b-open', []).flags.corvin_met).toBeUndefined();
  });

  it('cada rota do Cap. V só vê o seu lado: a serra é da Rota B; Salgueira abre para a Rota A depois do carvalho', () => {
    const a = visaoDaHistoria(jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5.slice(0, 3)]));
    expect(a.localidades.some((l) => l.id === 'serra-muda')).toBe(false);
    expect(a.localidades.find((l) => l.id === 'salgueira')?.aberta).toBe(true);
    expect(a.localidades.find((l) => l.id === 'charcos-de-namar')?.aberta ?? false).toBe(false);
    const b = visaoDaHistoria(jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_B]));
    expect(b.localidades.find((l) => l.id === 'serra-muda')?.aberta).toBe(true);
    expect(b.localidades.find((l) => l.id === 'salgueira')?.pontos.some((p) => p.id === 'caravana-do-curador')).toBe(false);
  });
});

/** Desfaz a tipografia da tela (aspas curvas e o hífen sem quebra) para comparar com o texto do conteúdo. */
function semTipografia(t: string): string {
  return t.replace(/\u2060/g, '').replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
}

/** Os textos que a cena mostra com as respostas dadas. */
function textosDaCena(e: EstadoDaHistoria, id: string, respostas: (string | string[])[]): string {
  return semTipografia(executarCena(CENAS_DA_HISTORIA_MAP[id], e, respostas).passos.map((p) => ('texto' in p ? p.texto : '')).join(' '));
}

const ateOAcampamentoA = () => jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5, ...ROTEIRO_A6.slice(0, 2)]);
const ateOAcampamentoB = () => jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_B, ...ROTEIRO_B5, ...ROTEIRO_B6.slice(0, 3)]);

describe('Modo História: o Cap. VI inteiro (CAP_VI.md e SISTEMAS.md 2.2, 2.4 e 4.3)', () => {
  it('Rota A até "Amanhã, a toca": capítulo VII, ninguém perdido com o acampamento organizado', () => {
    const e = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5, ...ROTEIRO_A6]);
    expect(e.capitulo).toBe(7);
    expect(e.flags).toMatchObject({ camp_trust: 1, church_knows_nerys: true, promise_wren_teach: true, kaldrun_bond: 3 });
    expect(e.flags.tomm_perdido).toBeUndefined();
    expect(e.flags.amigo_piorou).toBeUndefined();
    // Laço: 5 no fim do Cap. V, +1 (interceder) +1 (ensinar Wren) +2 (organizar)
    expect(e.tendencia.laco).toBe(9);
    expect(valorDaRelacao(e, 'wren')).toBe(24);
    const v = visaoDaHistoria(e);
    expect(v.continuaEmBreve).toBe(false);
    expect(v.capitulo.romano).toBe('VII');
    expect(v.objetivo).toMatchObject({ localidade: 'serra-muda' });
  });

  it('Rota B até "Amanhã, a toca": Tomm e Pell perdidos, o sopro do ancião e Corvin jura subir', () => {
    const antes = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_B, ...ROTEIRO_B5, ...ROTEIRO_B6.slice(0, 6)]);
    expect(antes.flags).toMatchObject({ tomm_perdido: true, pell_perdido: true, promise_wren_north: true });
    expect(textosDaCena(antes, 'c06-kaldrun', ['a'])).toContain('Um sopro quente');
    const e = jogarLista(antes, ROTEIRO_B6.slice(6));
    expect(e.capitulo).toBe(7);
    expect(e.flags.kaldrun_bond).toBe(2);
    expect(textosDaCena(antes, 'c06-fim', [])).toContain('Ninguém aqui sabia o nome dele');
    expect(visaoDaHistoria(e).continuaEmBreve).toBe(false);
  });

  it('Godric e a ferida: com relação 20 ou mais conta de Loric (+2); abaixo disso, fecha o caderno', () => {
    const antes = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5, ...ROTEIRO_A6.slice(0, 1)]);
    const comAmizade = { ...antes, relacoes: { ...antes.relacoes, godric: { valor: 20 } } };
    const semAmizade = { ...antes, relacoes: { ...antes.relacoes, godric: { valor: 19 } } };
    expect(textosDaCena(comAmizade, 'c06-a-ferida', [])).toContain('Loric');
    expect(valorDaRelacao(jogar(comAmizade, 'c06-a-ferida', []), 'godric')).toBe(22);
    expect(textosDaCena(semAmizade, 'c06-a-ferida', [])).toContain('Não é um assunto para esta tenda.');
    expect(valorDaRelacao(jogar(semAmizade, 'c06-a-ferida', []), 'godric')).toBe(19);
  });

  it('o clérigo: mentir só funciona com a carta do Curador; sem ela, camp_trust −1 e Nerys −2', () => {
    const comCarta = ateOAcampamentoA();
    expect(comCarta.flags.aurelian_secret).toBe(true);
    const a = jogar(comCarta, 'c06-acampamento', ['c']);
    expect(a.flags.camp_trust).toBe(1);
    expect(a.flags.church_knows_nerys).toBeUndefined();
    const semCarta = ateOAcampamentoB();
    expect(semCarta.flags.aurelian_secret).toBeUndefined();
    const b = jogar(semCarta, 'c06-acampamento', ['c']);
    expect(b.flags).toMatchObject({ camp_trust: -1, church_knows_nerys: true });
    expect(valorDaRelacao(b, 'nerys') - valorDaRelacao(semCarta, 'nerys')).toBe(-2);
    // Poder +1 em qualquer caso (4.3)
    expect(b.tendencia.poder - semCarta.tendencia.poder).toBe(1);
  });

  it('a Noite dos Nomes: organizar sem a confiança do acampamento perde Tomm e piora o amigo', () => {
    const b = jogarLista(ateOAcampamentoB(), [['c06-acampamento', ['b']], ['c06-wren', ['c']]]);
    expect(b.flags.camp_trust).toBeUndefined();
    expect(b.flags.rhys_estagio).toBe(2);
    const org = jogar(b, 'c06-noite', ['c']);
    expect(org.flags).toMatchObject({ tomm_perdido: true, amigo_piorou: true, rhys_estagio: 3 });
    expect(org.flags.pell_perdido).toBeUndefined();
    expect(org.tendencia.laco - b.tendencia.laco).toBe(2);
    // os batedores: Pell volta, Tomm (sem nome) se perde, e o amigo piora
    const bat = jogar(b, 'c06-noite', ['b']);
    expect(bat.flags).toMatchObject({ tomm_perdido: true, amigo_piorou: true, rhys_estagio: 3 });
    expect(bat.flags.pell_perdido).toBeUndefined();
    // na Rota A, organizar com camp_trust 1 segura todos
    const a = jogarLista(ateOAcampamentoA(), [['c06-acampamento', ['a']], ['c06-wren', ['c']]]);
    const todos = jogar(a, 'c06-noite', ['c']);
    expect(todos.flags.tomm_perdido).toBeUndefined();
    expect(textosDaCena(a, 'c06-noite', ['c'])).toContain('Ninguém se perde nesta noite.');
  });

  it('o reencontro na Rota B: esconder a caverna custa Godric −2; as amostras dão Vesemir +1', () => {
    const base = capVNaRotaB('c', 'c', 'a');
    const ate = (relatorio: string) =>
      jogarLista(base, [
        ['c05-b-open', []],
        ['c05-b-rhys', []],
        ['c05-b-cave', [['carcacas', 'botas', 'garras'], 'c']],
        ['c05-b-kaldrun', ['b']],
        ['c05-b-decisao', [relatorio]],
        ['c05-b-chamada2', []],
        ['c05-b-end', []],
        ['c06-b-namar', []],
        ['c06-b-volta', ['b']],
      ]);
    const segredo = ate('b');
    expect(textosDaCena(segredo, 'c06-b-namar', [])).toContain('Uma das três já veio sozinha.');
    const depois = jogar(segredo, 'c06-b-reencontro', []);
    expect(valorDaRelacao(depois, 'godric') - valorDaRelacao(segredo, 'godric')).toBe(-2);
    expect(valorDaRelacao(depois, 'vesemir') - valorDaRelacao(segredo, 'vesemir')).toBe(1);
    const reportou = ate('a');
    expect(textosDaCena(reportou, 'c06-b-reencontro', [])).toContain('Você fez o que eu faria.');
  });

  it('o mapa do Cap. VI: a Rota A chega à serra, mas não vê a pedra do vigia nem o acampamento da Rota B', () => {
    const a = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5]);
    const serra = visaoDaHistoria(a).localidades.find((l) => l.id === 'serra-muda');
    expect(serra?.aberta).toBe(true);
    const ids = serra?.pontos.map((p) => p.id) ?? [];
    expect(ids).toContain('subida-da-serra');
    expect(ids).toContain('tendas-do-mandato');
    expect(ids).not.toContain('pedra-do-vigia');
    expect(ids).not.toContain('acampamento-da-serra');
  });
});

const ateOConfrontoA = () => jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5, ...ROTEIRO_A6, ...ROTEIRO_A7.slice(0, 5)]);

describe('Modo História: o Cap. VII inteiro (CAP_VII.md e SISTEMAS.md 3.2 e 4.3)', () => {
  it('Rota A até "A falsa calma": nome e guarda vistos, hostilidade baixa, o ancião vive (P4)', () => {
    const e = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5, ...ROTEIRO_A6, ...ROTEIRO_A7]);
    expect(e.capitulo).toBe(8);
    expect(e.flags).toMatchObject({ expedicao: 'poucos', kaldrun_name: true, runas_lidas: true, guarda_vista: true, resina_colhida: true, protetor: 'P4' });
    // R2 (+1), camp_trust 1 (−1), poucos (−1), sobre a base 5
    expect(e.flags.hostilidade).toBe(4);
    // Thalvar: 6 + 4 (como igual) + 3 (o ancião vive)
    expect(valorDaRelacao(e, 'thalvar')).toBe(13);
    const v = visaoDaHistoria(e);
    expect(v.continuaEmBreve).toBe(false);
    expect(v.capitulo.romano).toBe('VIII');
    expect(v.objetivo).toMatchObject({ localidade: 'serra-muda' });
  });

  it('Rota B até "A falsa calma": sem o nome, a força toda ataca e a luta passa pela arena (P1)', () => {
    const antes = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_B, ...ROTEIRO_B5, ...ROTEIRO_B6, ...ROTEIRO_B7.slice(0, 4)]);
    // sem o nome, não há "o que ele guarda": o confronto vem logo depois das runas
    expect(visaoDaHistoria(antes).objetivo).toMatchObject({ localidade: 'serra-muda' });
    const pausa = executarCena(CENAS_DA_HISTORIA_MAP['c07-confronto'], antes, ['a']);
    expect(pausa.pendente).toBe(true);
    const luta = pausa.passos[pausa.passos.length - 1];
    expect(luta).toMatchObject({ tipo: 'luta', id: 'anciao', inimigo: 'anciao-da-caverna' });
    expect(() => executarCena(CENAS_DA_HISTORIA_MAP['c07-confronto'], antes, ['a', 'venci'])).toThrow();
    const opcoes = pausa.passos.find((p) => p.tipo === 'escolha');
    expect(opcoes?.tipo === 'escolha' && opcoes.opcoes.map((o) => o.id)).toEqual(['a', 'b']);
    const e = jogarLista(antes, ROTEIRO_B7.slice(4));
    expect(e.flags).toMatchObject({ expedicao: 'forca', protetor: 'P1', hostilidade: 8 });
    // Poder +2 (P1; a força toda, +1, já veio na manhã)
    expect(e.tendencia.poder - antes.tendencia.poder).toBe(2);
    expect(textosDaCena(e, 'c07-fim', [])).toContain('A Chamada parou.');
    expect(e.capitulo).toBe(8);
  });

  it('a hostilidade: R1, toca, Tomm perdido e a força toda passam de 4, e chamar o nome vira P3', () => {
    const base = ateOConfrontoA();
    const hostil = { ...base, flags: { ...base.flags, conselho: 'R1', tomm_perdido: true, expedicao: 'forca', camp_trust: 0, cocoon_lair: true } };
    const e = jogar(hostil, 'c07-confronto', ['c']);
    // 5 + 3 (R1) + 1 (toca) + 1 (Tomm) + 1 (força)
    expect(e.flags).toMatchObject({ hostilidade: 11, protetor: 'P3', demon_weaker: 1 });
    expect(e.tendencia.laco - base.tendencia.laco).toBe(1);
    expect(tendenciaQueConta(e).saber - tendenciaQueConta(base).saber).toBe(1);
    // corvin_met = verdade soma e subtrai: não muda a conta
    const comCorvin = jogar({ ...hostil, flags: { ...hostil.flags, corvin_met: 'verdade' } }, 'c07-confronto', ['c']);
    expect(comCorvin.flags.hostilidade).toBe(11);
  });

  it('as opções da dobradiça: o nome exige ter visto o que ele guarda; os fatos, R2 ou R3 com as runas', () => {
    const base = ateOConfrontoA();
    const opcoesDe = (e: EstadoDaHistoria) => {
      const p = executarCena(CENAS_DA_HISTORIA_MAP['c07-confronto'], e, []).passos.find((x) => x.tipo === 'escolha');
      return p?.tipo === 'escolha' ? p.opcoes.map((o) => o.id) : [];
    };
    expect(opcoesDe(base)).toEqual(['a', 'b', 'c', 'd']);
    expect(opcoesDe({ ...base, flags: { ...base.flags, guarda_vista: undefined as never } })).toEqual(['a', 'b', 'd']);
    expect(opcoesDe({ ...base, flags: { ...base.flags, conselho: 'R1' } })).toEqual(['a', 'b', 'c']);
    // os fatos com hostilidade alta não convencem: o ancião morre visto (P2)
    const r3 = jogar({ ...base, flags: { ...base.flags, conselho: 'R3', tomm_perdido: true, expedicao: 'forca', camp_trust: 0 } }, 'c07-confronto', ['d']);
    expect(r3.flags).toMatchObject({ hostilidade: 9, protetor: 'P4' });
    const r3pior = jogar({ ...base, flags: { ...base.flags, conselho: 'R3', tomm_perdido: true, expedicao: 'forca', camp_trust: 0, cocoon_lair: true } }, 'c07-confronto', ['d']);
    expect(r3pior.flags).toMatchObject({ hostilidade: 10, protetor: 'P2' });
  });

  it('Thalvar: defendê-lo custa a confiança do acampamento (1 vira 0; 0 vira −1) e as runas ainda são lidas', () => {
    const a = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5, ...ROTEIRO_A6, ['c07-manha', ['c']]]);
    expect(a.flags.camp_trust).toBe(1);
    const defendeu = jogar(a, 'c07-thalvar', ['b']);
    expect(defendeu.flags.camp_trust).toBe(0);
    expect(defendeu.flags.kaldrun_name).toBeUndefined();
    expect(jogar({ ...a, flags: { ...a.flags, camp_trust: 0 } }, 'c07-thalvar', ['b']).flags.camp_trust).toBe(-1);
    const runas = jogarLista(defendeu, [['c07-descida', ['b']], ['c07-runas', [['olho', 'raizes']]]]);
    expect(runas.flags.runas_lidas).toBe(true);
    // sem o nome não há "o que ele guarda", e o confronto já está no mapa
    expect(cenaDisponivelNoMapa(runas, 'c07-guarda')).toBe(false);
    expect(cenaDisponivelNoMapa(runas, 'c07-confronto')).toBe(true);
    // ignorá-lo: ninguém lê as paredes
    const ignorou = jogarLista(jogar(a, 'c07-thalvar', ['c']), [['c07-descida', ['b']], ['c07-runas', [['olho', 'raizes']]]]);
    expect(ignorou.flags.runas_lidas).toBeUndefined();
  });

  it('a falsa calma em P4: a Chamada continua, mais fraca', () => {
    const base = ateOConfrontoA();
    const p4 = jogar(base, 'c07-confronto', ['c']);
    expect(p4.flags.protetor).toBe('P4');
    expect(textosDaCena(p4, 'c07-fim', [])).toContain('A Chamada continua, mais fraca');
  });
});

const ateOCap8 = (rota: 'A' | 'B') =>
  jogarLista(vazio(), rota === 'A' ? [...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5, ...ROTEIRO_A6, ...ROTEIRO_A7] : [...ROTEIRO_COMUM, ...ROTEIRO_B, ...ROTEIRO_B5, ...ROTEIRO_B6, ...ROTEIRO_B7]);

describe('Modo História: o Cap. VIII inteiro (CAP_VIII.md e SISTEMAS.md 2.4, 3.4 e 4.3)', () => {
  it('Rota A até "O último dia de paz": a flor extra, o parasita com Godric, Tobias na Estação, as três lições e o convite', () => {
    const antes = ateOCap8('A');
    const e = jogarLista(antes, ROTEIRO_A8);
    expect(e.capitulo).toBe(9);
    expect(e.flags).toMatchObject({
      cure_for_all: true,
      parasite_kept: true,
      amigo_curado: true,
      tobias_hidden: true,
      wren_lessons: 3,
      wren_tracks: true,
      godric_stayed: true,
      edran_land_invite: true,
    });
    expect(e.flags.lake_harmed).toBeUndefined();
    // Godric: +2 (parasita) +1 (fica); Nerys +2; Tobias +3
    expect(valorDaRelacao(e, 'godric') - valorDaRelacao(antes, 'godric')).toBe(3);
    expect(valorDaRelacao(e, 'nerys') - valorDaRelacao(antes, 'nerys')).toBe(2);
    expect(valorDaRelacao(e, 'tobias') - valorDaRelacao(antes, 'tobias')).toBe(3);
    // SISTEMAS.md 4.3: flor extra Saber +1, Godric Saber +2, esconder Laço +2
    expect(tendenciaQueConta(e).saber - tendenciaQueConta(antes).saber).toBe(3);
    expect(e.tendencia.laco - antes.tendencia.laco).toBe(2);
    expect(textosDaCena(e, 'c08-fim', [])).toContain('Aquelas não estavam lá ontem');
    const v = visaoDaHistoria(e);
    expect(v.continuaEmBreve).toBe(false);
    expect(v.capitulo.romano).toBe('IX');
    expect(v.objetivo).toMatchObject({ localidade: 'ponte-de-avelorn' });
  });

  it('Rota B: o lago ferido, o parasita queimado (demon_weaker), Tobias queimado e o mapa do norte sem as lições', () => {
    const antes = ateOCap8('B');
    // a flor fica em Namar nas duas rotas
    expect(visaoDaHistoria(jogar(antes, 'c08-regresso', [])).objetivo).toMatchObject({ localidade: 'charcos-de-namar' });
    const e = jogarLista(antes, ROTEIRO_B8);
    expect(e.flags).toMatchObject({ lake_harmed: true, cure_for_all: true, amigo_curado: true, wren_mapa_norte: true });
    expect(e.flags.demon_weaker).toBe(((antes.flags.demon_weaker as number) ?? 0) + 1);
    expect(e.flags.wren_lessons).toBeUndefined();
    expect(e.flags.wren_tracks).toBeUndefined();
    expect(e.flags.edran_land_invite).toBeUndefined();
    expect(e.mortos).toContain('tobias');
    expect(valorDaRelacao(e, 'bram') - valorDaRelacao(antes, 'bram')).toBe(-2);
    expect(valorDaRelacao(e, 'edran') - valorDaRelacao(antes, 'edran')).toBe(-1);
    // máximo Laço +2, queimar Laço +1; não se envolver Fuga +1
    expect(e.tendencia.laco - antes.tendencia.laco).toBe(3);
    expect(tendenciaQueConta(e).fuga - tendenciaQueConta(antes).fuga).toBe(1);
    expect(textosDaCena(e, 'c08-fim', [])).not.toContain('Aquelas não estavam lá ontem');
  });

  it('a voz: Edran responde "Parceiro" a partir de 25 e "Novato" abaixo; na Rota B, Rhys diz "Edran"', () => {
    const a = jogarLista(ateOCap8('A'), ROTEIRO_A8.slice(0, 2));
    const comRelacao = (n: number) => ({ ...a, apelidos: {}, relacoes: { ...a.relacoes, edran: { valor: n } } });
    expect(textosDaCena(comRelacao(25), 'c08-voz', ['a'])).toContain('... Parceiro.');
    expect(textosDaCena(comRelacao(24), 'c08-voz', ['a'])).toContain('... Novato.');
    const b = jogarLista(ateOCap8('B'), ROTEIRO_B8.slice(0, 2));
    expect(textosDaCena(b, 'c08-voz', ['a'])).toContain('... Edran.');
  });

  it('a carta de Godric só aparece com godric_letter, e Tobias em Namar liga o respeito de Nythara', () => {
    const base = jogarLista(ateOCap8('A'), ROTEIRO_A8.slice(0, 5));
    const opcoesDe = (e: EstadoDaHistoria) => {
      const p = executarCena(CENAS_DA_HISTORIA_MAP['c08-festa'], e, []).passos.find((x) => x.tipo === 'escolha');
      return p?.tipo === 'escolha' ? p.opcoes.map((o) => o.id) : [];
    };
    expect(opcoesDe({ ...base, flags: { ...base.flags, godric_letter: false } })).toEqual(['a', 'b']);
    const comCarta = { ...base, flags: { ...base.flags, godric_letter: true } };
    expect(opcoesDe(comCarta)).toEqual(['a', 'b', 'c']);
    const carta = jogar(comCarta, 'c08-festa', ['c', 'b']);
    expect(valorDaRelacao(carta, 'maren') - valorDaRelacao(base, 'maren')).toBe(2);
    expect(carta.flags.godric_stayed).toBeUndefined();
    const ateCassian = jogarLista(ateOCap8('A'), ROTEIRO_A8.slice(0, 3));
    const namar = jogar(ateCassian, 'c08-cassian', ['b']);
    expect(namar.flags).toMatchObject({ nythara_respect: true, tobias_namar: true });
    expect(namar.mortos).not.toContain('tobias');
  });

  it('Vesemir mostra o pássaro de madeira só com relação de 25 ou mais', () => {
    const base = jogarLista(ateOCap8('A'), ROTEIRO_A8.slice(0, 5));
    const com = (n: number) => ({ ...base, relacoes: { ...base.relacoes, vesemir: { valor: n } } });
    expect(textosDaCena(com(25), 'c08-festa', ['b', 'b'])).toContain('Era da minha irmã');
    expect(textosDaCena(com(24), 'c08-festa', ['b', 'b'])).not.toContain('Era da minha irmã');
  });
});

const ateOCap9 = (rota: 'A' | 'B') =>
  jogarLista(ateOCap8(rota), rota === 'A' ? ROTEIRO_A8 : ROTEIRO_B8);

describe('Modo História: o Cap. IX inteiro (CAP_IX.md e SISTEMAS.md 2.4 e 4.3)', () => {
  it('Rota A até Reth: os arqueiros impedidos, o terreno vazio, Piers pago, a leitura de Ilse, Thalvar direto e os Picos', () => {
    const antes = ateOCap9('A');
    const e = jogarLista(antes, ROTEIRO_A9);
    expect(e.capitulo).toBe(10);
    expect(e.flags).toMatchObject({
      dragons_spared: 1,
      ponte: 'impediu',
      intel_depots: true,
      leitura_de_ilse: true,
      dragoes_vigiam: true,
      draconian_ally: true,
      aliado: 'orruveth',
    });
    expect(e.flags.dragon_shot).toBeUndefined();
    // Thalvar: +2 pela ponte, contado só quando ele chega (P4: fala direto, sem escolha)
    expect(valorDaRelacao(e, 'thalvar') - valorDaRelacao(antes, 'thalvar')).toBe(2);
    expect(valorDaRelacao(e, 'piers') - valorDaRelacao(antes, 'piers')).toBe(2);
    // SISTEMAS.md 4.3: os Picos, Saber +2 e Fuga +1 (Saber conta só na Rota A; Fuga só na B)
    expect(e.tendencia.saber - antes.tendencia.saber).toBe(2);
    expect(e.tendencia.fuga - antes.tendencia.fuga).toBe(1);
    expect(textosDaCena(e, 'c09-reth', [])).toContain('Eram eles');
    const v = visaoDaHistoria(e);
    expect(v.continuaEmBreve).toBe(false);
    expect(v.capitulo.romano).toBe('X');
    expect(cenaDisponivelNoMapa(e, 'c10-vespera')).toBe(true);
  });

  it('Rota B até Reth: a autoridade atira, Piers ameaçado, Thalvar hostil perdoa e Salgueira preparada', () => {
    const antes = ateOCap9('B');
    expect(antes.flags.protetor).toBe('P1');
    // sem o convite, o terreno não aparece
    expect(cenaDisponivelNoMapa(jogar(antes, 'c09-ponte', ['c']), 'c09-terreno')).toBe(false);
    const e = jogarLista(antes, ROTEIRO_B9);
    expect(e.flags).toMatchObject({ dragon_shot: true, ponte: 'autoridade', intel_parcial: true, dragoes_vigiam: true, salgueira_prepared: true, aliado: 'salgueira' });
    expect(e.flags.intel_depots).toBeUndefined();
    // Thalvar: −1 (a omissão na ponte) +3 (o perdão)
    expect(valorDaRelacao(e, 'thalvar') - valorDaRelacao(antes, 'thalvar')).toBe(2);
    expect(valorDaRelacao(e, 'piers') - valorDaRelacao(antes, 'piers')).toBe(-2);
    expect(e.tendencia.laco - antes.tendencia.laco).toBe(1);
    expect(textosDaCena(e, 'c09-reth', [])).not.toContain('Eram eles');
    expect(e.capitulo).toBe(10);
  });

  it('Thalvar hostil (P1 ou P2): pedir direto custa 1 e ninguém fica sabendo dos dragões', () => {
    const base = jogarLista(ateOCap9('B'), ROTEIRO_B9.slice(0, 2));
    const direto = jogar(base, 'c09-thalvar', ['b']);
    expect(direto.flags.dragoes_vigiam).toBeUndefined();
    expect(valorDaRelacao(direto, 'thalvar') - valorDaRelacao(base, 'thalvar')).toBe(-2);
    const deixou = jogar(base, 'c09-thalvar', ['c']);
    expect(deixou.flags.dragoes_vigiam).toBeUndefined();
    // P3 ou P4: fala direto e convida aos Picos
    const p4 = { ...base, flags: { ...base.flags, protetor: 'P4' } };
    expect(textosDaCena(p4, 'c09-thalvar', [])).toContain('vive Orruveth');
  });

  it('os cinco aliados e os pesos de SISTEMAS.md 4.3', () => {
    const base = jogarLista(ateOCap9('A'), ROTEIRO_A9.slice(0, 5));
    const tend = (r: string) => {
      const e = jogar(base, 'c09-equipe', [r]);
      const d = (x: keyof EstadoDaHistoria['tendencia']) => e.tendencia[x] - base.tendencia[x];
      return { laco: d('laco'), saber: d('saber'), fuga: d('fuga'), poder: d('poder'), flags: e.flags };
    };
    expect(tend('a')).toMatchObject({ laco: 2, poder: 0, flags: { south_ready: 1, aliado: 'alaric' } });
    expect(tend('b')).toMatchObject({ poder: 2, flags: { nocthera_ally: true, evelyne_favor: 1, aliado: 'evelyne' } });
    expect(tend('c')).toMatchObject({ saber: 2, fuga: 1, flags: { draconian_ally: true } });
    expect(tend('d')).toMatchObject({ laco: 1, saber: 1, flags: { aurelian_ally: true } });
    expect(tend('e')).toMatchObject({ laco: 1, flags: { salgueira_prepared: true } });
  });
});

const ateOCap10 = (rota: 'A' | 'B') => jogarLista(ateOCap9(rota), rota === 'A' ? ROTEIRO_A9 : ROTEIRO_B9);

describe('Modo História: o Cap. X inteiro (CAP_X.md e SISTEMAS.md 2.4 e 4.3)', () => {
  it('Rota A (longe, nos Picos): Wren morre, três crianças salvas, Teodor testemunha e Godric amparado', () => {
    const antes = ateOCap10('A');
    const e = jogarLista(antes, ROTEIRO_A10);
    expect(e.capitulo).toBe(11);
    expect(e.mortos).toContain('wren');
    expect(e.flags).toMatchObject({ presenca: 'longe', ordem_de_zofia: true, criancas_salvas: 3, caderno_de_wren: true, teodor_witness: true, ficou_com_godric: true });
    expect(e.flags.first_blood).toBeUndefined();
    expect(e.flags.doze_horas).toBeUndefined();
    expect(e.tendencia.laco - antes.tendencia.laco).toBe(1);
    expect(e.tendencia.saber - antes.tendencia.saber).toBe(1);
    // longe: ninguém pergunta o que fazer nas doze horas; Dunstan recebe a ordem
    expect(textosDaCena(antes, 'c10-vespera', [])).toContain('Quem a encontra é Dunstan Stroud.');
    expect(textosDaCena(jogarLista(antes, ROTEIRO_A10.slice(0, 2)), 'c10-cinzas', [['capa']])).toContain('Aprendi.');
    const v = visaoDaHistoria(e);
    expect(v.continuaEmBreve).toBe(false);
    expect(v.capitulo.romano).toBe('XI');
    expect(cenaDisponivelNoMapa(e, 'c11-nomes')).toBe(true);
  });

  it('Rota B (em Salgueira): duas lutas na arena, a escola, Teodor morto e a vanguarda', () => {
    const antes = ateOCap10('B');
    // a emboscada pausa a cena na luta
    const r = executarCena(CENAS_DA_HISTORIA_MAP['c10-vespera'], antes, ['c']);
    expect(r.pendente).toBe(true);
    expect(r.passos.at(-1)).toMatchObject({ tipo: 'luta', inimigo: 'soldado-da-vanguarda' });
    const e = jogarLista(antes, ROTEIRO_B10);
    expect(e.capitulo).toBe(11);
    expect(e.mortos).toEqual(expect.arrayContaining(['wren', 'teodor']));
    expect(e.flags).toMatchObject({ presenca: 'salgueira', doze_horas: 'emboscar', first_blood: true, escola: 'entrou', teodor_killed: true, seguiu_vanguarda: true });
    // as lições de Wren (ou a falta delas) e mais duas pela porta da escola
    expect(e.flags.criancas_salvas).toBe(((antes.flags.wren_lessons as number | undefined) ?? 0) >= 3 ? 5 : 3);
    expect(e.tendencia.poder - antes.tendencia.poder).toBe(3);
    expect(e.tendencia.fuga - antes.tendencia.fuga).toBe(1);
  });

  it('Wren morre em todos os caminhos da escola, e segurar Maren deixa a culpa', () => {
    const vespera = jogar(ateOCap10('B'), 'c10-vespera', ['a']);
    expect(vespera.flags).toMatchObject({ salgueira_evacuated: true, doze_horas: 'evacuar' });
    for (const r of ['b', 'c']) {
      const e = jogar(vespera, 'c10-brasa', [r]);
      expect(e.mortos).toContain('wren');
      expect(e.flags.first_blood).toBeUndefined();
    }
    expect(jogar(vespera, 'c10-brasa', ['c']).flags.maren_culpa).toBe(true);
    // perto (Alaric): chega no dia seguinte, sem escolha na escola
    const perto = { ...ateOCap10('A'), flags: { ...ateOCap10('A').flags, aliado: 'alaric' } };
    const p = jogar(perto, 'c10-vespera', ['b']);
    expect(p.flags).toMatchObject({ presenca: 'perto', teodor_hesitou: true });
    const b = jogar(p, 'c10-brasa', []);
    expect(b.mortos).toContain('wren');
    expect(b.flags.escola).toBeUndefined();
  });

  it('Teodor e Godric: poupar, ir com Maren e amparado só com 35 ou mais', () => {
    const base = jogarLista(ateOCap10('A'), ROTEIRO_A10.slice(0, 3));
    expect(jogar(base, 'c10-teodor', ['b']).flags.teodor_spared).toBe(true);
    const t = jogar(base, 'c10-teodor', ['b']);
    const m = jogar(t, 'c10-godric', ['a']);
    expect(m.flags.godric_obcecado).toBe(true);
    expect(valorDaRelacao(m, 'maren') - valorDaRelacao(t, 'maren')).toBe(3);
    const baixo = { ...t, relacoes: { ...t.relacoes, godric: { valor: 20 } } };
    expect(jogar(baixo, 'c10-godric', ['b']).flags.godric_amparado).toBeUndefined();
    const alto = { ...t, relacoes: { ...t.relacoes, godric: { valor: 33 } } };
    expect(jogar(alto, 'c10-godric', ['b']).flags.godric_amparado).toBe(true);
  });
});

const ateOCap11 = (rota: 'A' | 'B') => jogarLista(ateOCap10(rota), rota === 'A' ? ROTEIRO_A10 : ROTEIRO_B10);

describe('Modo História: o Cap. XI inteiro (CAP_XI.md e SISTEMAS.md 3.3 e 4.3)', () => {
  it('Rota A: o nome de Wren, Godric com o baú, Konrad se volta e Eldervar resiste', () => {
    const antes = ateOCap11('A');
    const e = jogarLista(antes, ROTEIRO_A11);
    expect(e.capitulo).toBe(12);
    expect(e.flags).toMatchObject({
      named_wren: true,
      edran_destino: 'ficou',
      godric_destino: 'corrompido',
      read_chest: true,
      konrad: 'voltado',
      lysenne: 'ficou',
      cerco: 'resiste',
    });
    // base 1 + Konrad voltado 2 + depósitos 1 + Brenna 1 + Lysenne 1
    expect(e.flags.cerco_pontos).toBe(6);
    expect(e.mortos).not.toContain('brenna');
    expect(e.mortos).not.toContain('edran');
    expect(valorDaRelacao(e, 'maren') - valorDaRelacao(antes, 'maren')).toBe(2);
    // Laço: Wren +1, Lysenne +1; Saber: o baú
    expect(e.tendencia.laco - antes.tendencia.laco).toBe(2);
    expect(e.tendencia.saber - antes.tendencia.saber).toBe(1);
    expect(textosDaCena(jogarLista(antes, ROTEIRO_A11.slice(0, 6)), 'c11-caca', [])).toContain('Se for pelas aldeias, me espere. Eu vou junto.');
    const v = visaoDaHistoria(e);
    expect(v.continuaEmBreve).toBe(false);
    expect(v.capitulo.romano).toBe('XII');
    expect(cenaDisponivelNoMapa(e, 'c12-partida')).toBe(true);
  });

  it('Rota B: Eldervar abre, o Procurado, Lysenne foge e a rendição negociada', () => {
    const antes = ateOCap11('B');
    expect(visaoDaHistoria(antes).localidades.find((l) => l.id === 'eldervar')?.aberta).toBe(true);
    // a luta na muralha pausa a cena
    const meio = jogarLista(antes, ROTEIRO_B11.slice(0, 5));
    const r = executarCena(CENAS_DA_HISTORIA_MAP['c11-cerco'], meio, []);
    expect(r.pendente).toBe(true);
    expect(r.passos.at(-1)).toMatchObject({ tipo: 'luta', inimigo: 'oficial-imperial' });
    const e = jogarLista(antes, ROTEIRO_B11);
    expect(e.flags).toMatchObject({ godric_destino: 'corrompido', bau_queimado: true, konrad: 'endurecido', outlawed: true, lysenne: 'fugiu', cerco: 'rendicao' });
    expect(e.flags.named_wren).toBeUndefined();
    expect(valorDaRelacao(e, 'maren') - valorDaRelacao(antes, 'maren')).toBe(-1);
    expect(valorDaRelacao(e, 'lysenne') - valorDaRelacao(antes, 'lysenne')).toBe(3);
    expect(e.tendencia.fuga - antes.tendencia.fuga).toBe(1);
    expect(e.capitulo).toBe(12);
  });

  it('o cerco cai com R1 e sem ajuda: Brenna morre e Alaric é levado', () => {
    const meio = jogarLista(ateOCap11('B'), ROTEIRO_B11.slice(0, 5));
    const r1 = { ...meio, flags: { ...meio.flags, conselho: 'R1' } };
    const e = jogar(r1, 'c11-cerco', ['lutou']);
    expect(e.flags).toMatchObject({ cerco: 'cai', alaric_capturado: true });
    expect(e.mortos).toContain('brenna');
    // Konrad levado ao Conselho: Nocthera rompe (+1) e a ordem (+1) seguram a cidade
    const conselho = jogar(jogarLista(ateOCap11('B'), ROTEIRO_B11.slice(0, 3)), 'c11-konrad', ['c']);
    expect(conselho.flags).toMatchObject({ konrad: 'conselho', nocthera_ally: true });
    const c = jogar(jogar(conselho, 'c11-lysenne', ['b']), 'c11-cerco', ['lutou']);
    expect(c.flags.cerco_pontos).toBe(5);
    expect(c.flags.cerco).toBe('resiste');
  });

  it('Godric: amparado, obcecado ou corrompido; e Edran segue ao norte com 25 ou mais', () => {
    const base = jogarLista(ateOCap11('A'), ROTEIRO_A11.slice(0, 2));
    const amparado = jogar({ ...base, flags: { ...base.flags, godric_amparado: true } }, 'c11-godric', []);
    expect(amparado.flags.godric_destino).toBe('amparado');
    const { parasite_kept: _p, ...semP } = base.flags;
    const semParasita = { ...base, flags: semP };
    expect(jogar(semParasita, 'c11-godric', []).flags.godric_destino).toBe('obcecado');
    const nomes = jogar(ateOCap11('A'), 'c11-nomes', ['b']);
    const amigo = { ...nomes, relacoes: { ...nomes.relacoes, edran: { valor: 30 } } };
    expect(jogar(amigo, 'c11-edran', []).flags.edran_destino).toBe('norte');
    // Rota A sem a cura (o ritual adiado): Edran morre e pede para ser queimado
    const { amigo_curado: _c, ...semC } = nomes.flags;
    const semCura = { ...nomes, flags: semC };
    const morto = jogar(semCura, 'c11-edran', ['a']);
    expect(morto.mortos).toContain('edran');
    expect(morto.flags).toMatchObject({ edran_destino: 'morreu', edran_queimado: true, heranca_do_terreno: true });
  });
});

const ateOCap12 = (rota: 'A' | 'B') => jogarLista(ateOCap11(rota), rota === 'A' ? ROTEIRO_A11 : ROTEIRO_B11);

describe('Modo História: o Cap. XII inteiro (CAP_XII.md e SISTEMAS.md 3.5 e 4)', () => {
  it('Rota A (P4): o demônio escapa, a Rota dos Dragões, Orruveth e o Portão com Kaldrun', () => {
    const antes = ateOCap12('A');
    expect(antes.flags.protetor).toBe('P4');
    const e = jogarLista(antes, ROTEIRO_A12);
    expect(e.capitulo).toBe(13);
    expect(e.flags).toMatchObject({ desenho_de_wren: true, demonio_escapou: true, caminho: 'dragoes', demon_nameable: true, voices: 'poucas', public_name: 'chamou_wren' });
    // a matriz: Dragões na A = Saber +2; Orruveth: Saber +1
    expect(e.tendencia.saber - antes.tendencia.saber).toBe(3);
    // só a estrada escolhida aparece no caminho ao norte
    const norte = visaoDaHistoria(jogar(antes, 'c12-partida', ['b'])).localidades.find((l) => l.id === 'caminho-ao-norte');
    const pontos = norte?.pontos.map((p) => p.id) ?? [];
    expect(pontos).toContain('ninho-de-orruveth');
    expect(pontos).not.toContain('mesa-de-cassian');
    expect(textosDaCena(jogarLista(antes, ROTEIRO_A12.slice(0, 3)), 'c12-portao', [])).toContain('Eu ouvi ela. (a voz quebrada) Eu ouvi ela.');
    const v = visaoDaHistoria(e);
    expect(v.continuaEmBreve).toBe(false);
    expect(v.capitulo.romano).toBe('XIII');
    // a estrada dá lugar às Montanhas de Althor
    expect(v.localidades.some((l) => l.id === 'caminho-ao-norte')).toBe(false);
    expect(cenaDisponivelNoMapa(e, 'c13-lamento')).toBe(true);
  });

  it('Rota B: o Pântano, as Morvárias chamam de "o Ausente", a lanterna e a dívida; o Carrasco de Brasa', () => {
    const antes = ateOCap12('B');
    const e = jogarLista(antes, ROTEIRO_B12);
    expect(e.flags).toMatchObject({ caminho: 'pantano', morvaria_debt: true, lanterna_das_morvarias: true, voices: 'algumas', public_name: 'carrasco' });
    expect(e.apelidos.morvarias).toBe('o Ausente');
    expect(e.flags.demonio_escapou).toBeUndefined();
    // Pântano na B = Fuga +2
    expect(e.tendencia.fuga - antes.tendencia.fuga).toBe(2);
    expect(textosDaCena(antes, 'c12-morvarias', [])).toContain('Muitos nomes. Nenhum seu. (pausa) O Ausente.');
    expect(e.capitulo).toBe(13);
  });

  it('a matriz das quatro estradas nas duas rotas', () => {
    const soma = (rota: 'A' | 'B', r: string) => {
      const base = ateOCap12(rota);
      const e = jogar(base, 'c12-partida', [r]);
      const d = (x: keyof EstadoDaHistoria['tendencia']) => e.tendencia[x] - base.tendencia[x];
      return { laco: d('laco'), saber: d('saber'), fuga: d('fuga'), poder: d('poder') };
    };
    expect(soma('A', 'a')).toMatchObject({ poder: 2 });
    expect(soma('B', 'a')).toMatchObject({ poder: 2 });
    expect(soma('A', 'b')).toMatchObject({ saber: 2, laco: 0 });
    expect(soma('B', 'b')).toMatchObject({ laco: 1, fuga: 1 });
    expect(soma('A', 'c')).toMatchObject({ saber: 1, laco: 1 });
    expect(soma('B', 'c')).toMatchObject({ fuga: 2 });
    expect(soma('A', 'd')).toMatchObject({ laco: 2 });
    expect(soma('B', 'd')).toMatchObject({ laco: 2 });
  });

  it('a Estrada Imperial (Cassian e o desenho) e as aldeias (a caravana e Maren)', () => {
    const imp = jogar(ateOCap12('A'), 'c12-partida', ['a']);
    const desenho = jogar(imp, 'c12-cassian', ['c']);
    expect(desenho.flags.cassian).toBe('desenho');
    expect(textosDaCena(imp, 'c12-cassian', ['c'])).toContain('(baixo) Ela era boa.');
    const marcha = jogar(imp, 'c12-cassian', ['a']);
    expect(marcha.tendencia.poder - imp.tendencia.poder).toBe(2);
    const ald = jogar(ateOCap12('A'), 'c12-partida', ['d']);
    const car = jogar(ald, 'c12-aldeias', []);
    expect(car.flags).toMatchObject({ voices: 'muitas', maren_acompanha: true });
    expect(jogar(car, 'c12-fogueira', []).flags.voices).toBe('muitas');
    // sem named_wren, Maren não vem
    const aldB = jogar(ateOCap12('B'), 'c12-partida', ['d']);
    expect(jogar(aldB, 'c12-aldeias', []).flags.maren_acompanha).toBeUndefined();
  });
});

const ateOCap13 = (rota: 'A' | 'B') => jogarLista(ateOCap12(rota), rota === 'A' ? ROTEIRO_A12 : ROTEIRO_B12);

describe('Modo História: o Cap. XIII inteiro (CAP_XIII.md e CANONE.md)', () => {
  it('Rota A (P4): Kaldrun responde, a voz no lamento, a noite toda na bacia, Ansel morre e "empresto rostos"', () => {
    const antes = ateOCap13('A');
    expect(textosDaCena(antes, 'c13-lamento', ['a'])).toContain('Kaldrun, ferido, cantando o próprio nome de volta.');
    const e = jogarLista(antes, ROTEIRO_A13);
    expect(e.flags).toMatchObject({ dragons_trust: true, congregacao: 'todos', ansel: 'morto', diario_de_ansel: true, danka: 'perguntou', danka_truth: true, primeira_chama: true });
    expect(e.flags.demon_weaker).toBe(((antes.flags.demon_weaker as number | undefined) ?? 0) + 1);
    expect(valorDaRelacao(e, 'thalvar') - valorDaRelacao(antes, 'thalvar')).toBe(2);
    expect(e.tendencia.laco - antes.tendencia.laco).toBe(2);
    expect(e.mortos).toContain('ansel');
    expect(e.flags.quem_chamou_ansel).toBeUndefined();
    const meio = jogarLista(antes, ROTEIRO_A13.slice(0, 2));
    // ninguém que conheça Ansel está ali: não há escolha, ele agradece e morre
    expect(textosDaCena(meio, 'c13-ansel', [])).toContain('Obrigado.');
    expect(textosDaCena(jogarLista(antes, ROTEIRO_A13.slice(0, 3)), 'c13-danka', ['c'])).toContain('Sou muitos que morreram. Empresto rostos.');
    expect(textosDaCena(jogarLista(antes, ROTEIRO_A13.slice(0, 4)), 'c13-coluna', [])).toContain('Queimem-nos antes que o que está dentro deles chegue lá em cima.');
    expect(e.capitulo).toBe(14);
    const v = visaoDaHistoria(e);
    expect(v.continuaEmBreve).toBe(false);
    expect(v.capitulo.romano).toBe('XIV');
    expect(cenaDisponivelNoMapa(e, 'c14-pira')).toBe(true);
  });

  it('Rota B (P1): Thalvar só fala com os draconianos, Rhys chama Ansel e Vesemir esquece o moinho', () => {
    const antes = ateOCap13('B');
    expect(antes.flags.protetor).toBe('P1');
    const lamento = textosDaCena(antes, 'c13-lamento', ['b']);
    expect(lamento).toContain('Ele não estava chamando ninguém. Estava segurando a porta.');
    expect(lamento).not.toContain('Vocês o mataram.');
    expect(textosDaCena({ ...antes, flags: { ...antes.flags, caminho: 'dragoes' } }, 'c13-lamento', ['b'])).toContain('Vocês o mataram.');
    const e = jogarLista(antes, ROTEIRO_B13);
    expect(e.flags).toMatchObject({ congregacao: 'conhecidos', ansel: 'livre', quem_chamou_ansel: 'rhys', danka: 'ouviu', vesemir_esvaziado: 1 });
    expect(e.flags.dragons_trust).toBeUndefined();
    expect(e.mortos).not.toContain('ansel');
    expect(valorDaRelacao(e, 'rhys') - valorDaRelacao(antes, 'rhys')).toBe(2);
    // P1: o diário prova que o ancião era inocente
    const meio = jogarLista(antes, ROTEIRO_B13.slice(0, 2));
    expect(textosDaCena(meio, 'c13-ansel', ['rhys'])).toContain('"Ele não chama. Ele segura."');
    expect(e.capitulo).toBe(14);
  });

  it('quem pode chamar Ansel: Godric amparado, Dunstan nas aldeias, Vesemir com 30 ou mais; senão, só o Guardião', () => {
    const base = jogarLista(ateOCap13('A'), ROTEIRO_A13.slice(0, 2));
    const opcoes = (e: EstadoDaHistoria) => {
      const ultimo = executarCena(CENAS_DA_HISTORIA_MAP['c13-ansel'], e, []).passos.at(-1);
      return ultimo?.tipo === 'escolha' ? ultimo.opcoes.map((o) => o.id) : [];
    };
    expect(opcoes(base)).toEqual([]);
    expect(opcoes({ ...base, flags: { ...base.flags, godric_destino: 'amparado' } })).toEqual(['godric', 'guardiao']);
    expect(opcoes({ ...base, flags: { ...base.flags, caminho: 'aldeias' } })).toEqual(['dunstan', 'guardiao']);
    const vesemir = { ...base, relacoes: { ...base.relacoes, vesemir: { valor: 30 } } };
    expect(opcoes(vesemir)).toEqual(['vesemir', 'guardiao']);
    // mesmo com alguém presente, se o Guardião chama, Ansel morre
    expect(jogar(vesemir, 'c13-ansel', ['guardiao']).flags.ansel).toBe('morto');
    expect(jogar(vesemir, 'c13-ansel', ['vesemir']).flags).toMatchObject({ ansel: 'livre', quem_chamou_ansel: 'vesemir' });
  });

  it('a congregação: subir sem parar engorda o demônio; segurar Vesemir custa a relação', () => {
    const base = jogarLista(ateOCap13('A'), ROTEIRO_A13.slice(0, 1));
    const subiu = jogar(base, 'c13-congregacao', ['lutou', 'c']);
    expect(subiu.flags.congregacao).toBe('subiu');
    expect(subiu.flags.demon_stronger).toBe(((base.flags.demon_stronger as number | undefined) ?? 0) + 1);
    const ate = jogarLista(ateOCap13('A'), ROTEIRO_A13.slice(0, 3));
    const segurou = jogar(ate, 'c13-danka', ['a']);
    expect(valorDaRelacao(segurou, 'vesemir') - valorDaRelacao(ate, 'vesemir')).toBe(-2);
    expect(textosDaCena(ate, 'c13-danka', ['a'])).toContain('Eu espero, Vesi.');
  });
});

const ateOCap14 = (rota: 'A' | 'B') => jogarLista(ateOCap13(rota), rota === 'A' ? ROTEIRO_A13 : ROTEIRO_B13);

type PassoDeEscolha = { tipo: 'escolha'; opcoes: { id: string; trancada?: string; destaque?: boolean }[] };
const escolhaPendente = (e: EstadoDaHistoria, id: string, respostas: (string | string[])[] = []) =>
  executarCena(CENAS_DA_HISTORIA_MAP[id], e, respostas).passos.at(-1) as PassoDeEscolha;

describe('Modo História: o Cap. XIV inteiro (CAP_XIV.md e SISTEMAS.md 4.1)', () => {
  it('Rota A: a pira com fogo, a voz perdida, Vesemir tomado e o Poder; o Laço e o Saber trancados, com a razão', () => {
    const antes = ateOCap14('A');
    const e = jogarLista(antes, ROTEIRO_A14);
    expect(e.flags).toMatchObject({ pira: 'queimou', mercy_fire: true, nomes: 'respondeu', voice_lost: true, vesemir: 'tomado', final: 'poder' });
    expect(e.flags.demon_weaker).toBe(((antes.flags.demon_weaker as number | undefined) ?? 0) + 2);
    expect(e.mortos).not.toContain('vesemir');
    const ate = jogarLista(antes, ROTEIRO_A14.slice(0, 4));
    const final = escolhaPendente(ate, 'c14-decisao');
    expect(final.opcoes.map((o) => o.id)).toEqual(['laco', 'saber', 'poder']);
    expect(final.opcoes.find((o) => o.id === 'laco')?.trancada).toContain('três ou mais vozes vivas');
    expect(final.opcoes.find((o) => o.id === 'saber')?.trancada).toContain('Godric');
    expect(final.opcoes.find((o) => o.id === 'poder')?.trancada).toBeUndefined();
    // um final trancado não pode ser escolhido
    expect(() => jogar(ate, 'c14-decisao', ['laco', 'lutou'])).toThrow();
    // a luta na arena fecha o capítulo
    const r = executarCena(CENAS_DA_HISTORIA_MAP['c14-decisao'], ate, ['poder']);
    expect(r.passos.at(-1)).toMatchObject({ tipo: 'luta', inimigo: 'devorador-de-essencia' });
    expect(e.capitulo).toBe(15);
    const v = visaoDaHistoria(e);
    expect(v.continuaEmBreve).toBe(false);
    expect(v.capitulo.romano).toBe('XV');
    expect(cenaDisponivelNoMapa(e, 'c15-golpe')).toBe(true);
  });

  it('Rota B: chamar na pira, esperar os vivos, Vesemir fica e a Fuga com Lysenne; o Laço vem destacado', () => {
    const antes = ateOCap14('B');
    const e = jogarLista(antes, ROTEIRO_B14);
    expect(e.flags).toMatchObject({ pira: 'chamou', nomes: 'esperou', vesemir: 'ficou', final: 'fuga' });
    expect(e.flags.voice_lost).toBeUndefined();
    expect(e.mortos).toContain('vesemir');
    expect(textosDaCena(antes, 'c14-pira', ['a'])).toContain('Piedade que não queima é crueldade lenta.');
    const ate = jogarLista(antes, ROTEIRO_B14.slice(0, 4));
    const final = escolhaPendente(ate, 'c14-decisao');
    expect(final.opcoes.map((o) => o.id)).toEqual(['laco', 'fuga', 'poder']);
    expect(final.opcoes.find((o) => o.id === 'laco')?.destaque).toBe(true);
    // O Poder ficou sempre aberto (revisão de 19/12/2026, proposta a confirmar)
    expect(final.opcoes.find((o) => o.id === 'poder')?.trancada).toBeUndefined();
    expect(textosDaCena(ate, 'c14-decisao', ['fuga', 'lutou'])).toContain('Lysenne já segura as rédeas.');
    expect(e.capitulo).toBe(15);
  });

  it('a rede de segurança: sem nenhum final aberto, o Poder abre por omissão', () => {
    const ate = jogarLista(ateOCap14('A'), ROTEIRO_A14.slice(0, 4));
    const { cerco: _cerco, ...semCerco } = ate.flags;
    const sem = { ...ate, flags: semCerco };
    const final = escolhaPendente(sem, 'c14-decisao');
    expect(final.opcoes.every((o) => o.id === 'poder' || o.trancada)).toBe(true);
    expect(final.opcoes.find((o) => o.id === 'poder')?.trancada).toBeUndefined();
    expect(jogar(sem, 'c14-decisao', ['poder', 'lutou']).flags).toMatchObject({ final: 'poder', final_por_omissao: true });
  });

  it('Vesemir salvo e esvaziado com 30 ou mais e a flor de Nerys; poucas vozes ao responder custam a voz', () => {
    const ate = jogarLista(ateOCap14('A'), ROTEIRO_A14.slice(0, 3));
    const forte = { ...ate, relacoes: { ...ate.relacoes, vesemir: { valor: 30 } }, flags: { ...ate.flags, cure_for_all: true } };
    expect(jogar(forte, 'c14-vesemir', ['a']).flags).toMatchObject({ vesemir: 'salvo', vesemir_esvaziado: 3 });
    expect(textosDaCena(forte, 'c14-vesemir', ['a'])).toContain('Desculpe. Não sei o que me deu.');
    const base = jogarLista(ateOCap14('B'), ROTEIRO_B14.slice(0, 2));
    // com a lanterna (algumas vozes), ele volta com a cicatriz
    expect(jogar(base, 'c14-anel', ['a']).flags.voice_lost).toBeUndefined();
    expect(jogar(base, 'c14-anel', ['c']).flags.demon_weaker).toBe(((base.flags.demon_weaker as number | undefined) ?? 0) + 1);
  });
});

const ateOCap15 = (rota: 'A' | 'B') => jogarLista(ateOCap14(rota), rota === 'A' ? ROTEIRO_A14 : ROTEIRO_B14);

describe('Modo História: o Cap. XV inteiro (CAP_XV.md) e o fim da primeira campanha', () => {
  it('Rota A: o Poder com Alaric, Kaldrun queimado (P4), "o Braço de Alaric", os epílogos e o pós-créditos', () => {
    const antes = ateOCap15('A');
    expect(antes.flags.final).toBe('poder');
    const r = executarCena(CENAS_DA_HISTORIA_MAP['c15-golpe'], antes, []);
    expect(r.passos.at(-1)).toMatchObject({ tipo: 'luta', inimigo: 'devorador-ferido' });
    const e = jogarLista(antes, ROTEIRO_A15);
    expect(e.flags).toMatchObject({ final_variante: 'c', patrocinador: 'alaric', kaldrun_destino: 'queimado', selo: 'aberta', nome_final: 'braco_de_alaric', campanha_concluida: true });
    const fissura = textosDaCena(jogarLista(antes, ROTEIRO_A15.slice(0, 1)), 'c15-fissura', []);
    expect(fissura).toContain('"Obrigado." Para o Sol.');
    expect(fissura).toContain('o Que Chamou Wren');
    const epilogo = textosDaCena(jogarLista(antes, ROTEIRO_A15.slice(0, 2)), 'c15-epilogos', []);
    expect(epilogo).toContain('Kaldrun. Queimado pelo fogo branco.');
    expect(epilogo).toContain('Godric. Trabalha para os Arquivos da Igreja.');
    expect(epilogo).toContain('Vesemir. Anda pelas aldeias do norte');
    expect(epilogo).toContain('Eldervar resistiu');
    expect(epilogo).toContain('Fim da primeira campanha.');
    const v = visaoDaHistoria(e);
    expect(v.continuaEmBreve).toBe(true);
    expect(v.objetivo.texto).toContain('A primeira campanha terminou.');
  });

  it('Rota B: a Fuga com Lysenne e Caelith, os vigias ressentidos (P1) e "Sem Rastro"', () => {
    const antes = ateOCap15('B');
    expect(antes.flags.final).toBe('fuga');
    const e = jogarLista(antes, ROTEIRO_B15);
    expect(e.flags).toMatchObject({ final_variante: 'a', partiu_com: 'lysenne', selo: 'sem_vigilia', nome_final: 'sem_rastro', campanha_concluida: true });
    expect(e.flags.kaldrun_destino).toBeUndefined();
    expect(textosDaCena(antes, 'c15-golpe', ['lutou'])).toContain('Dizem que Thalvar chorou.');
    const epilogo = textosDaCena(jogarLista(antes, ROTEIRO_B15.slice(0, 2)), 'c15-epilogos', []);
    expect(epilogo).toContain('Lysenne e Caelith. Livres, na costa.');
    expect(epilogo).toContain('Vesemir. Ficou no Anel.');
    expect(epilogo).toContain('As Morvárias ainda não cobraram a dívida.');
  });

  it('o Laço nas três variantes: a perda (menos com o demônio fraco), o vigia que morre e Kaldrun que dorme', () => {
    const base = { ...ateOCap15('B'), flags: { ...ateOCap15('B').flags, final: 'laco', demon_weaker: 0, demon_stronger: 0 } };
    // P1 (variante A), pelo pântano: Rhys sustenta o último nome
    const a = jogar(base, 'c15-golpe', ['lutou']);
    expect(a.flags.final_variante).toBe('a');
    expect(a.mortos).toContain('rhys');
    const poupado = jogar({ ...base, flags: { ...base.flags, demon_weaker: 3 } }, 'c15-golpe', ['lutou']);
    expect(poupado.mortos).not.toContain('rhys');
    const b = jogar({ ...base, flags: { ...base.flags, protetor: 'P3' } }, 'c15-golpe', ['lutou']);
    expect(b.flags.final_variante).toBe('b');
    const c = jogar({ ...base, flags: { ...base.flags, protetor: 'P4' } }, 'c15-golpe', ['lutou']);
    expect(c.flags).toMatchObject({ final_variante: 'c', kaldrun_destino: 'dorme', selo: 'aberta' });
    expect(jogar(c, 'c15-fissura', []).flags.nome_final).toBe('quem_chamou');
  });

  it('o Saber (relicário e a fenda entreaberta) e o Poder por omissão ("Quem Assistiu")', () => {
    const a = ateOCap15('A');
    const saber = jogar({ ...a, flags: { ...a.flags, final: 'saber' } }, 'c15-golpe', ['lutou']);
    expect(saber.flags).toMatchObject({ final_variante: 'c', relicario: 'kaldrun', kaldrun_destino: 'morreu', selo: 'entreaberta' });
    expect(jogar(saber, 'c15-fissura', []).flags.nome_final).toBe('quem_abriu_a_porta');
    const omissao = jogar({ ...a, flags: { ...a.flags, final_por_omissao: true } }, 'c15-golpe', ['lutou']);
    expect(omissao.flags.patrocinador).toBe('omissao');
    expect(jogar(omissao, 'c15-fissura', []).flags.nome_final).toBe('quem_assistiu');
  });
});

function cenaDisponivelNoMapa(e: EstadoDaHistoria, id: string): boolean {
  return visaoDaHistoria(e).localidades.some((l) => l.pontos.some((p) => p.cena?.id === id));
}

describe('Modo História: missões secundárias (SECUNDARIAS_PLANO.md, lote S1)', () => {
  const comRota = (rota: 'A' | 'B') => jogarLista(vazio(), [...ROTEIRO_COMUM, rota === 'A' ? ROTEIRO_A[0] : ROTEIRO_B[0]]);
  const diario = (e: EstadoDaHistoria) => visaoDaHistoria(e).diario;

  it('cada missão tem cenas, termina na cena de conclusão e dá no máximo +1 a cada contador', () => {
    for (const m of MISSOES_SECUNDARIAS) {
      const cenas = CENAS_DA_HISTORIA.filter((c) => c.missao === m.id);
      expect(cenas.length, m.id).toBeGreaterThan(0);
      expect(cenas.map((c) => c.id), m.id).toContain(m.conclusao);
      expect(m.id).toBe(`sec-${m.codigo.toLowerCase()}`);
      // a soma do maior ganho de cada cena, por eixo, não passa de 1 (3.4)
      let e = { ...comRota('A'), capitulo: m.abre };
      const maximo = { laco: 0, saber: 0, fuga: 0, poder: 0 };
      for (const c of cenas) {
        for (const r of caminhosDaCena(c, e)) for (const eixo of Object.keys(maximo) as (keyof typeof maximo)[]) maximo[eixo] = Math.max(maximo[eixo], r.estado.tendenciaSecundaria[eixo] - e.tendenciaSecundaria[eixo]);
        e = comSecundarias(e, [c.id]);
      }
      for (const v of Object.values(maximo)) expect(v, m.id).toBeLessThanOrEqual(1);
      for (const c of cenas) expect(ROTEIRO_SECUNDARIAS[c.id], c.id).toBeDefined();
    }
  });

  it('as do Cap. IV abrem com a rota escolhida, nas duas rotas, e aparecem no mapa com a pena', () => {
    expect(diario(jogarLista(vazio(), ROTEIRO_COMUM))).toEqual([]);
    for (const rota of ['A', 'B'] as const) {
      const e = comRota(rota);
      // IN-04 espera a sessão do Conselho (Rota A); PE-07 espera conhecer Rhys (Cap. V)
      expect(diario(e).map((d) => [d.codigo, d.situacao])).toEqual([['EX-01', 'disponivel'], ['HC-01', 'disponivel'], ['NA-02', 'disponivel'], ['NA-03', 'disponivel'], ['NA-01', 'disponivel'], ['NA-04', 'disponivel']]);
      const estrada = visaoDaHistoria(e).localidades.find((l) => l.id === 'estrada-do-sul')!;
      expect(estrada.pontos.find((p) => p.id === 'quadro-de-contratos')?.cena).toEqual({ id: 'sec-hc01-quadro', titulo: 'O quadro de contratos', principal: false, missao: true });
      expect(diario(e).find((d) => d.codigo === 'HC-01')?.onde).toBe('Estrada do Sul');
    }
  });

  it('a tendência das missões conta à parte (secundária), e a cena só abre com a missão aberta', () => {
    const e = comRota('A');
    const poupou = jogarLista(e, [['sec-hc01-quadro', ROTEIRO_SECUNDARIAS['sec-hc01-quadro']], ['sec-hc01-noite', ['c']]]);
    expect(poupou.tendencia.laco).toBe(e.tendencia.laco);
    expect(poupou.tendenciaSecundaria.laco).toBe(1);
    expect(poupou.flags).toMatchObject({ boar_led: true, eco_spared: 1, hc01_clues: 2 });
    expect(visaoDaHistoria(poupou).verbetes.map((v) => v.titulo)).toEqual(['O Javali de Três Sombras']);
    expect(diario(poupou).find((d) => d.codigo === 'HC-01')?.situacao).toBe('concluida');
    // a segunda cena espera a primeira
    expect(cenaDisponivelNoMapa(e, 'sec-hc01-noite')).toBe(false);
    // matar paga o contrato e leva à arena
    const r = executarCena(CENAS_DA_HISTORIA_MAP['sec-hc01-noite'], jogar(e, 'sec-hc01-quadro', ROTEIRO_SECUNDARIAS['sec-hc01-quadro']), ['a']);
    expect(r.passos.at(-1)).toMatchObject({ tipo: 'luta', inimigo: 'javalina' });
  });

  it('a janela: no último capítulo, "o tempo está acabando"; depois, some do mapa e fica "a situação mudou"', () => {
    const capVI = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5]);
    expect(capVI.capitulo).toBe(6);
    expect(diario(capVI).find((d) => d.codigo === 'HC-01')).toMatchObject({ situacao: 'disponivel', aviso: 'Última chance: depois deste capítulo, a situação muda.' });
    const capVII = jogarLista(capVI, ROTEIRO_A6);
    expect(capVII.capitulo).toBe(7);
    const d = diario(capVII);
    expect(d.find((x) => x.codigo === 'HC-01')).toMatchObject({ situacao: 'perdida', aviso: 'A situação mudou.' });
    expect(d.find((x) => x.codigo === 'EX-01')).toMatchObject({ situacao: 'disponivel' });
    expect(d.find((x) => x.codigo === 'EX-01')?.aviso).toBeUndefined();
    expect(visaoDaHistoria(capVII).localidades.some((l) => l.id === 'estrada-do-sul')).toBe(false);
    // o servidor recusa a cena de uma missão fechada
    expect(cenaDisponivel(CENAS_DA_HISTORIA_MAP['sec-hc01-quadro'], capVII)).toBe(false);
    expect(cenaDisponivel(CENAS_DA_HISTORIA_MAP['sec-hc01-quadro'], capVI)).toBe(true);
    expect(cenaDisponivelNoMapa(capVII, 'sec-ex01-subida')).toBe(true);
  });

  it('EX-01: as três descobertas, o diário levado (Saber +1 secundário) e o verbete', () => {
    const e = comSecundarias(comRota('A'), ['sec-ex01-subida', 'sec-ex01-diario']);
    expect(e.flags).toMatchObject({ ex01_found: 3, observatory_diary: true });
    expect(e.tendenciaSecundaria.saber).toBe(1);
    expect(e.verbetes).toEqual(['observatorio']);
  });

  it('NA-02 e o eco do Cap. X: com os dois toques, a sineira toca "três e uma" e morre no campanário, salvo com a vila preparada', () => {
    const antes = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5, ...ROTEIRO_A6, ...ROTEIRO_A7, ...ROTEIRO_A8, ...ROTEIRO_A9, ROTEIRO_A10[0]]);
    const comSino = { ...antes, flags: { ...antes.flags, bell_restored: true, salgueira_prepared: false } };
    const morreu = jogar(comSino, 'c10-brasa', []);
    expect(morreu.mortos).toContain('sineira');
    expect(textosDaCena(comSino, 'c10-brasa', [])).toContain('três batidas e uma');
    expect(jogar({ ...comSino, flags: { ...comSino.flags, salgueira_prepared: true } }, 'c10-brasa', []).mortos).not.toContain('sineira');
    expect(textosDaCena(antes, 'c10-brasa', [])).not.toContain('três batidas e uma');
    // Cap. XI: o nome dela na chamada
    const ate11 = jogarLista(morreu, ROTEIRO_A10.slice(2));
    expect(textosDaCena(ate11, 'c11-nomes', ['a'])).toContain('Chamam Agnes Tolley');
  });

  it('NA-03: sem achar a viga, a cena leva até ela; pedir que o fantasma conte faz ele partir', () => {
    const e = jogar(comRota('B'), 'sec-na03-meia-noite', ['c']);
    const fim = jogar(e, 'sec-na03-recibo', [['livro'], 'c']);
    expect(fim.flags).toMatchObject({ na03_recibo: true, ghost_gone: true });
    expect(valorDaRelacao(fim, 'estalajadeiro')).toBe(12);
  });

  it('o epílogo lembra as criaturas poupadas (eco_spared)', () => {
    const a = ateOCap15('A');
    const golpe = jogar(a, 'c15-golpe', ['lutou']);
    const fissura = jogar(golpe, 'c15-fissura', []);
    expect(textosDaCena({ ...fissura, flags: { ...fissura.flags, eco_spared: 1 } }, 'c15-epilogos', [])).toContain('Ver antes se não é mãe');
    expect(textosDaCena(fissura, 'c15-epilogos', [])).not.toContain('Ver antes se não é mãe');
  });
});

describe('Modo História: missões secundárias (lote S2: IN-04, NA-01, NA-04, PE-07)', () => {
  const comRota = (rota: 'A' | 'B') => jogarLista(vazio(), [...ROTEIRO_COMUM, rota === 'A' ? ROTEIRO_A[0] : ROTEIRO_B[0]]);
  const diario = (e: EstadoDaHistoria) => visaoDaHistoria(e).diario;
  const naSessao = () => jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A.slice(0, 10)]);

  it('IN-04: só na Rota A, depois da sessão do Conselho, no chafariz do paço', () => {
    expect(diario(comRota('A')).some((d) => d.codigo === 'IN-04')).toBe(false);
    const e = naSessao();
    expect(diario(e).find((d) => d.codigo === 'IN-04')).toMatchObject({ situacao: 'disponivel', onde: 'Eldervar' });
    expect(cenaDisponivelNoMapa(e, 'sec-in04-chafariz')).toBe(true);
    const b = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_B]);
    expect(diario(b).some((d) => d.codigo === 'IN-04')).toBe(false);
    expect(cenaDisponivel(CENAS_DA_HISTORIA_MAP['sec-in04-chafariz'], b)).toBe(false);
  });

  it('IN-04: com as quatro pistas, a copeira confessa; Alaric decide (Laço +1 secundário) e o tom do Conselho não muda', () => {
    const e = naSessao();
    const fim = comSecundarias(e, ['sec-in04-chafariz', 'sec-in04-copeira']);
    expect(fim.flags).toMatchObject({ in04_clues: 4, poison_alaric: true });
    expect(fim.tendenciaSecundaria.laco).toBe(1);
    expect(fim.tendencia.laco).toBe(e.tendencia.laco);
    expect(valorDaRelacao(fim, 'alaric')).toBe(valorDaRelacao(e, 'alaric') + 1);
    expect(diario(fim).find((d) => d.codigo === 'IN-04')?.situacao).toBe('concluida');
  });

  it('IN-04: com poucas pistas, um palpite errado vira briga (Brenna −1) e Ingvar chega ofendido à resolução', () => {
    const e = jogarLista(naSessao(), [['sec-in04-chafariz', [['boca'], 'b', ['copeira']]]]);
    expect(e.flags.in04_clues).toBeUndefined();
    const errou = jogar(e, 'sec-in04-copeira', [['fita'], 'b']);
    expect(errou.flags).toMatchObject({ poison_blame: true });
    expect(valorDaRelacao(errou, 'brenna')).toBe(valorDaRelacao(e, 'brenna') - 1);
    const antes = jogarLista(errou, ROTEIRO_A.slice(10, 13));
    expect(textosDaCena(antes, 'c04-e4-resolution', [])).toContain('O Sul envenena os hóspedes');
    expect(textosDaCena({ ...antes, flags: { ...antes.flags, poison_blame: false, poison_accident: true } }, 'c04-e4-resolution', [])).toContain('Vinho estragado');
    expect(textosDaCena(jogarLista(naSessao(), ROTEIRO_A.slice(10, 13)), 'c04-e4-resolution', [])).not.toContain('Ingvar entra por último');
  });

  it('NA-01: a Bacia de Elaris nas duas rotas; a passarela volta no Cap. IX, e "deixar" não tem eco', () => {
    for (const rota of ['A', 'B'] as const) {
      const e = comRota(rota);
      expect(visaoDaHistoria(e).localidades.some((l) => l.id === 'bacia-de-elaris')).toBe(true);
      expect(cenaDisponivelNoMapa(e, 'sec-na01-barca')).toBe(true);
    }
    const fim = comSecundarias(comRota('B'), ['sec-na01-barca', 'sec-na01-familia']);
    expect(fim.flags).toMatchObject({ river_bridge: true });
    expect(fim.verbetes).toContain('noivas-do-rio');
    expect(valorDaRelacao(fim, 'noiva')).toBe(12);
    const cap9 = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5, ...ROTEIRO_A6, ...ROTEIRO_A7, ...ROTEIRO_A8]);
    expect(textosDaCena({ ...cap9, flags: { ...cap9.flags, river_bridge: true } }, 'c09-ponte', ['a'])).toContain('passarela de Elaris');
    expect(textosDaCena({ ...cap9, flags: { ...cap9.flags, bride_landed: true } }, 'c09-ponte', ['a'])).toContain('criança no colo');
    expect(textosDaCena(cap9, 'c09-ponte', ['a'])).not.toContain('Elaris');
  });

  it('NA-04: Trigalva abre nos Caps. IV–VI (sem o terreno de Edran) e o moinho queima no Cap. XI se foi vendido', () => {
    const trigalva = (e: EstadoDaHistoria) => visaoDaHistoria(e).localidades.find((l) => l.id === 'trigalva');
    const e = comRota('A');
    expect(trigalva(e)?.pontos.map((p) => p.id)).not.toContain('terreno-de-edran');
    expect(cenaDisponivelNoMapa(e, 'sec-na04-moinho')).toBe(true);
    expect(trigalva(jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5, ...ROTEIRO_A6]))).toBeUndefined();
    const fim = comSecundarias(e, ['sec-na04-moinho', 'sec-na04-mesa']);
    expect(fim.flags).toMatchObject({ mill_year: true });
    expect(fim.tendenciaSecundaria.laco).toBe(1);
    const n = jogar(ateOCap11('A'), 'c11-nomes', ['b']);
    const nomes = { ...n, flags: { ...n.flags, amigo_curado: true } };
    expect(textosDaCena({ ...nomes, flags: { ...nomes.flags, mill_sold: true } }, 'c11-edran', [])).toContain('moinho dos Haske queimou');
    expect(textosDaCena({ ...nomes, flags: { ...nomes.flags, mill_stay: true } }, 'c11-edran', [])).toContain('ainda está de pé');
    expect(textosDaCena(nomes, 'c11-edran', [])).not.toContain('Haske');
  });

  it('PE-07: abre depois de conhecer Rhys (≥ 8); na Rota B, só até o Cap. VI', () => {
    const a5 = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A, ROTEIRO_A5[0]]);
    expect(diario(jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A])).some((d) => d.codigo === 'PE-07')).toBe(false);
    expect(diario(a5).find((d) => d.codigo === 'PE-07')?.situacao).toBe('disponivel');
    expect(cenaDisponivel(CENAS_DA_HISTORIA_MAP['sec-pe07-taverna'], { ...a5, relacoes: { ...a5.relacoes, rhys: { valor: 7 } } })).toBe(false);
    const b5 = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_B, ...ROTEIRO_B5.slice(0, 2)]);
    expect(diario(b5).find((d) => d.codigo === 'PE-07')?.situacao).toBe('disponivel');
    const b7 = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_B, ...ROTEIRO_B5, ...ROTEIRO_B6]);
    expect(b7.capitulo).toBe(7);
    expect(cenaDisponivel(CENAS_DA_HISTORIA_MAP['sec-pe07-taverna'], b7)).toBe(false);
    // começada na Rota B e não terminada: "a situação mudou"
    expect(diario({ ...b7, vistas: [...b7.vistas, 'sec-pe07-taverna'] }).find((d) => d.codigo === 'PE-07')?.situacao).toBe('perdida');
  });

  it('PE-07: matar ou emprestar o nome leva à arena com o Velho Cobre; soltar não', () => {
    const a5 = jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A, ROTEIRO_A5[0]]);
    const e = jogar(a5, 'sec-pe07-taverna', ['a']);
    expect(e.verbetes).toContain('velho-cobre');
    for (const r of ['a', 'c']) expect(executarCena(CENAS_DA_HISTORIA_MAP['sec-pe07-toca'], e, [r]).passos.some((p) => p.tipo === 'luta' && p.inimigo === 'velho-cobre'), r).toBe(true);
    expect(executarCena(CENAS_DA_HISTORIA_MAP['sec-pe07-toca'], e, ['b']).passos.some((p) => p.tipo === 'luta')).toBe(false);
    const emprestou = jogar(e, 'sec-pe07-toca', ['c', 'lutou']);
    expect(emprestou.flags).toMatchObject({ rhys_name: 'borrowed', rhys_known: true });
    expect(valorDaRelacao(emprestou, 'rhys')).toBe(valorDaRelacao(e, 'rhys') + 3);
  });

  it('PE-07, ecos da Rota B: a fogueira do Cap. XII e a balada no epílogo', () => {
    const b = ateOCap15('B');
    const vivo = { ...b, mortos: b.mortos.filter((m) => m !== 'rhys') };
    const comNome = (n: string) => ({ ...vivo, flags: { ...vivo.flags, rhys_name: n, final: 'saber' } });
    expect(textosDaCena(comNome('spared'), 'c12-fogueira', [])).toContain('O que soltou o urso');
    expect(textosDaCena(comNome('killed'), 'c15-epilogos', [])).toContain('verso a mais: "Rhys do Vau"');
    expect(textosDaCena({ ...comNome('killed'), rota: 'A' }, 'c12-fogueira', [])).not.toContain('Eu sou o do Vau');
  });
});

describe('Modo História: missões secundárias (lote S3: PE-09, PE-11, IN-03, IN-01, PE-13)', () => {
  const diario = (e: EstadoDaHistoria) => visaoDaHistoria(e).diario;
  const depoisDoJardim = () => jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A.slice(0, 11)]);
  const depoisDeOrlan = () => jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A.slice(0, 12)]);
  const capV = (rota: 'A' | 'B') => jogarLista(vazio(), [...ROTEIRO_COMUM, ...(rota === 'A' ? ROTEIRO_A : ROTEIRO_B)]);
  const capVI = (rota: 'A' | 'B') => jogarLista(capV(rota), rota === 'A' ? ROTEIRO_A5 : ROTEIRO_B5);
  const texto = (e: EstadoDaHistoria, id: string, r: (string | string[])[]) => textosDaCena(e, id, r);

  it('PE-09: só na Rota A, depois do jardim; ler, recusar ou mentir marcam a carta, e o Laço vem uma vez só', () => {
    expect(diario(jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A.slice(0, 10)])).some((d) => d.codigo === 'PE-09')).toBe(false);
    const e = depoisDoJardim();
    expect(diario(e).find((d) => d.codigo === 'PE-09')).toMatchObject({ situacao: 'disponivel', onde: 'Eldervar' });
    expect(cenaDisponivelNoMapa(e, 'sec-pe09-jardim')).toBe(true);
    expect(diario(capV('B')).some((d) => d.codigo === 'PE-09')).toBe(false);
    const leu = jogar(e, 'sec-pe09-jardim', ['a']);
    expect(leu.flags.lysenne_letter).toBe('read');
    expect(texto(e, 'sec-pe09-jardim', ['a'])).toContain('Desculpa por—');
    expect(valorDaRelacao(jogar(e, 'sec-pe09-jardim', ['c']), 'lysenne')).toBe(valorDaRelacao(e, 'lysenne') + 2);
    // a verdade, a promessa e a carta lida dão +1 de Laço no total (o teto da missão)
    const fim = jogar(leu, 'sec-pe09-evelyne', ['a', 'a']);
    expect(fim.flags).toMatchObject({ evelyne_told_truth: true, caelith_promise: true });
    expect(fim.tendenciaSecundaria.laco).toBe(1);
    expect(jogar(jogar(e, 'sec-pe09-jardim', ['b']), 'sec-pe09-evelyne', ['c', 'c']).tendenciaSecundaria.laco).toBe(0);
    expect(diario(fim).find((d) => d.codigo === 'PE-09')?.situacao).toBe('concluida');
  });

  it('PE-09: a opção do moinho só aparece com o NA-04 concluído', () => {
    const e = jogar(depoisDoJardim(), 'sec-pe09-jardim', ['b']);
    expect(() => jogar(e, 'sec-pe09-evelyne', ['d', 'c'])).toThrow();
    const comMoinho = comSecundarias(e, ['sec-na04-moinho', 'sec-na04-mesa']);
    expect(jogar(comMoinho, 'sec-pe09-evelyne', ['d', 'c']).flags.evelyne_mill).toBe(true);
  });

  it('PE-09, ecos: a fuga do Cap. XI, a fogueira do Cap. XII e a carta do epílogo', () => {
    const a = ateOCap11('A');
    const pre = jogarLista(a, ROTEIRO_A11.slice(0, ROTEIRO_A11.findIndex(([id]) => id === 'c11-lysenne')));
    const comCarta = (v: string, extra: Record<string, unknown> = {}) => ({ ...pre, vistas: [...pre.vistas, 'sec-pe09-jardim'], flags: { ...pre.flags, lysenne_letter: v, ...extra } });
    expect(texto(comCarta('lied'), 'c11-lysenne', ['a'])).toContain('foi bom acreditar');
    expect(texto(comCarta('refused', { caelith_promise: true }), 'c11-lysenne', ['a'])).toContain('protegia as duas');
    expect(valorDaRelacao(jogar(comCarta('read'), 'c11-lysenne', ['c-carta']), 'lysenne')).toBe(valorDaRelacao(pre, 'lysenne') - 4);
    expect(valorDaRelacao(jogar(pre, 'c11-lysenne', ['c']), 'lysenne')).toBe(valorDaRelacao(pre, 'lysenne') - 3);
    expect(() => jogar(comCarta('read'), 'c11-lysenne', ['c'])).toThrow();
    const b = ateOCap15('A');
    const fugiu = { ...b, mortos: b.mortos.filter((m) => m !== 'lysenne'), flags: { ...b.flags, lysenne: 'fugiu', caminho: 'pantano', lysenne_letter: 'read' } };
    expect(texto(fugiu, 'c12-fogueira', [])).toContain('papel dobrado em quatro');
    const laco = { ...b, mortos: b.mortos.filter((m) => m !== 'lysenne'), flags: { ...b.flags, final: 'laco', partiu_com: 'edran', evelyne_mill: true } };
    expect(texto(laco, 'c15-epilogos', [])).toContain('"O que você quer?"');
    expect(texto({ ...laco, flags: { ...laco.flags, evelyne_mill: false, lysenne_letter: 'lied' } }, 'c15-epilogos', [])).toContain('Ela nunca cobrou');
  });

  it('PE-11: Rota A, depois de Orlan; o vidro negro em anel e as notas a Godric ecoam no Saber do Cap. XIV', () => {
    const e = depoisDeOrlan();
    expect(diario(e).find((d) => d.codigo === 'PE-11')?.situacao).toBe('disponivel');
    expect(cenaDisponivelNoMapa(e, 'sec-pe11-pedido')).toBe(true);
    const fim = comSecundarias(e, ['sec-pe11-pedido', 'sec-pe11-colina']);
    expect(fim.flags).toMatchObject({ orlan_field: true, orlan_glass: true, orlan_notes: 'godric' });
    expect(fim.verbetes).toContain('tres-estacas');
    expect(fim.tendenciaSecundaria.saber).toBe(1);
    expect(valorDaRelacao(fim, 'orlan')).toBe(valorDaRelacao(e, 'orlan') + 4);
    expect(cenaDisponivel(CENAS_DA_HISTORIA_MAP['sec-pe11-pedido'], { ...e, mortos: [...e.mortos, 'orlan'] })).toBe(false);
    const c14 = jogarLista(ateOCap14('A'), ROTEIRO_A14.slice(0, 4));
    const aberto = { ...c14, mortos: c14.mortos.filter((m) => m !== 'godric'), flags: { ...c14.flags, godric_destino: 'amparado', resina_colhida: true, demon_nameable: true } };
    const ondeSaber = (flags: Record<string, unknown>) => texto({ ...aberto, flags: { ...aberto.flags, ...flags } }, 'c14-decisao', ['saber']);
    expect(ondeSaber({ orlan_notes: 'godric' })).toContain('página nove');
    expect(ondeSaber({ orlan_notes: 'evelyne' })).not.toContain('página nove');
  });

  it('IN-03: Eldraven abre nos Caps. V–VIII com Piers ≥ 10; sem três pistas, expor fica trancado; o eco no mercador do Cap. IX', () => {
    const eldraven = (e: EstadoDaHistoria) => visaoDaHistoria(e).localidades.find((l) => l.id === 'eldraven');
    expect(eldraven(jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A.slice(0, 12)]))).toBeUndefined();
    for (const rota of ['A', 'B'] as const) {
      const e = capV(rota);
      expect(eldraven(e)?.pontos.map((p) => p.id), rota).toEqual(['escritorio-do-escrivao']);
      expect(diario(e).find((d) => d.codigo === 'IN-03')?.situacao, rota).toBe('disponivel');
    }
    const e = capV('A');
    expect(cenaDisponivel(CENAS_DA_HISTORIA_MAP['sec-in03-escritorio'], { ...e, relacoes: { ...e.relacoes, piers: { valor: 9 } } })).toBe(false);
    const poucas = jogar(e, 'sec-in03-escritorio', [['corpo'], ['rival']]);
    expect(poucas.flags.in03_clues).toBeUndefined();
    expect(() => jogar(poucas, 'sec-in03-livro', [['segundo'], 'a'])).toThrow();
    const muitas = jogar(e, 'sec-in03-escritorio', [['livro'], ['agente', 'ajudante']]);
    const exposto = jogar(muitas, 'sec-in03-livro', [['segundo'], 'a']);
    expect(exposto.flags).toMatchObject({ in03_clues: 4, piers_exposed: true });
    expect(valorDaRelacao(exposto, 'piers')).toBe(valorDaRelacao(e, 'piers') - 3);
    const acobertado = jogar(muitas, 'sec-in03-livro', [['segundo'], 'b']);
    expect(acobertado.flags).toMatchObject({ piers_covered: true, intel_depots: true });
    expect(acobertado.tendenciaSecundaria.poder).toBe(1);
    // depois da missão, Eldraven fecha de novo até o Cap. IX
    expect(eldraven(acobertado)).toBeUndefined();
    const cap9 = jogarLista(ateOCap9('A'), ROTEIRO_A9.slice(0, ROTEIRO_A9.findIndex(([id]) => id === 'c09-mercador')));
    expect(texto({ ...cap9, flags: { ...cap9.flags, piers_exposed: true } }, 'c09-mercador', ['a'])).toContain('fechada com tábuas');
    expect(jogar({ ...cap9, flags: { ...cap9.flags, piers_covered: true } }, 'c09-mercador', []).flags.intel_depots).toBe(true);
    expect(texto({ ...cap9, flags: { ...cap9.flags, piers_handed: true } }, 'c09-mercador', ['c'])).toContain('Gil Marrock');
    expect(texto(cap9, 'c09-mercador', ['c'])).not.toContain('tábuas');
  });

  it('IN-01: Caps. VI–VII; o apelido traz o pescador de volta (Laço +1), segurar à força é luta na arena, e o eco no ritual', () => {
    for (const rota of ['A', 'B'] as const) expect(diario(capVI(rota)).find((d) => d.codigo === 'IN-01')?.situacao, rota).toBe('disponivel');
    const a = capVI('A');
    expect(diario({ ...a, flags: { ...a.flags, dobradica_2a: 'mandato' } }).some((d) => d.codigo === 'IN-01')).toBe(false);
    const e = capVI('B');
    expect(cenaDisponivelNoMapa(e, 'sec-in01-casa')).toBe(true);
    const ouviu = jogar(e, 'sec-in01-casa', [['pes'], 'a']);
    expect(ouviu.flags).toMatchObject({ in01_nickname: true, in01_clues: 2 });
    const chamou = jogar(ouviu, 'sec-in01-limite', [['agua'], 'a']);
    expect(chamou.flags.namar_called).toBe(true);
    expect(chamou.tendenciaSecundaria.laco).toBe(1);
    // sem o apelido, a opção fica trancada
    const pressa = jogar(e, 'sec-in01-casa', [['cadela'], 'c']);
    expect(() => jogar(pressa, 'sec-in01-limite', [['junco'], 'a'])).toThrow();
    const luta = executarCena(CENAS_DA_HISTORIA_MAP['sec-in01-limite'], pressa, [['junco'], 'c']);
    expect(luta.passos.some((p) => p.tipo === 'luta' && p.inimigo === 'pescador-chamado')).toBe(true);
    expect(jogar(pressa, 'sec-in01-limite', [['junco'], 'c', 'lutou']).flags.namar_dragged).toBe(true);
    // o nome de batismo com poucas pistas não basta
    expect(jogar(pressa, 'sec-in01-limite', [['junco'], 'b', 'b']).flags.namar_lost).toBe(true);
    const c8 = jogarLista(ateOCap8('B'), ROTEIRO_B8.slice(0, ROTEIRO_B8.findIndex(([id]) => id === 'c08-voz')));
    const resp = ROTEIRO_B8.find(([id]) => id === 'c08-voz')![1];
    expect(texto({ ...c8, flags: { ...c8.flags, namar_called: true } }, 'c08-voz', resp)).toContain('Chame como quem sabe que ele vem');
    expect(valorDaRelacao(jogar({ ...c8, flags: { ...c8.flags, namar_called: true } }, 'c08-voz', resp), 'nerys')).toBe(valorDaRelacao(jogar(c8, 'c08-voz', resp), 'nerys') + 1);
  });

  it('PE-13: Caps. VI–VIII, antes de Cassian; a proteção de soleira abre uma saída nova para Tobias no Cap. VIII', () => {
    const e = capVI('B');
    expect(diario(e).find((d) => d.codigo === 'PE-13')?.situacao).toBe('disponivel');
    expect(cenaDisponivelNoMapa(e, 'sec-pe13-pedido')).toBe(true);
    const fim = comSecundarias(e, ['sec-pe13-pedido', 'sec-pe13-poco']);
    expect(fim.flags).toMatchObject({ tobias_ward: true, tobias_book: true });
    expect(fim.tendenciaSecundaria.laco).toBe(1);
    expect(jogar(jogar(e, 'sec-pe13-pedido', ['a']), 'sec-pe13-poco', ['a', 'b']).flags.seen_by_church).toBe(true);
    const c8 = jogarLista(ateOCap8('B'), ROTEIRO_B8.slice(0, ROTEIRO_B8.findIndex(([id]) => id === 'c08-cassian')));
    const comLivro = { ...c8, vistas: [...c8.vistas, 'sec-pe13-pedido'], flags: { ...c8.flags, tobias_ward: true, seen_by_church: true } };
    const fica = jogar(comLivro, 'c08-cassian', ['d']);
    expect(fica.flags.tobias_ward_stay).toBe(true);
    expect(fica.mortos).not.toContain('tobias');
    expect(texto(comLivro, 'c08-cassian', ['d'])).toContain('rosto coberto');
    expect(texto(comLivro, 'c08-cassian', ['d'])).toContain('Só não sabe a porta');
    expect(() => jogar(c8, 'c08-cassian', ['d'])).toThrow();
    expect(cenaDisponivel(CENAS_DA_HISTORIA_MAP['sec-pe13-pedido'], jogar(c8, 'c08-cassian', ['a']))).toBe(false);
  });
});

describe('Modo História: missões secundárias (lote S4: PE-02, PE-03, PE-05, PE-06, PE-08, IN-08)', () => {
  const diario = (e: EstadoDaHistoria) => visaoDaHistoria(e).diario;
  const texto = (e: EstadoDaHistoria, id: string, r: (string | string[])[]) => textosDaCena(e, id, r);
  const rel = (e: EstadoDaHistoria, r: Record<string, number>): EstadoDaHistoria => ({
    ...e,
    relacoes: { ...e.relacoes, ...Object.fromEntries(Object.entries(r).map(([npc, valor]) => [npc, { valor }])) },
  });
  const ate = (rota: 'A' | 'B', id: string) => {
    const r = rota === 'A' ? ROTEIRO_A8 : ROTEIRO_B8;
    return jogarLista(ateOCap8(rota), r.slice(0, r.findIndex(([c]) => c === id)));
  };
  const regresso = (rota: 'A' | 'B') => rel(ate(rota, 'c08-lago'), { godric: 25, maren: 15, vesemir: 25, dunstan: 15, nerys: 15 });
  const situacao = (e: EstadoDaHistoria, codigo: string) => diario(e).find((d) => d.codigo === codigo)?.situacao;

  it('as seis abrem no regresso da serra (Cap. VIII), com as condições de cada uma', () => {
    const antes = rel(ateOCap8('A'), { godric: 25, maren: 15, vesemir: 25, dunstan: 15, nerys: 15 });
    for (const c of ['PE-02', 'PE-03', 'PE-05', 'PE-06', 'PE-08', 'IN-08']) expect(situacao(antes, c), c).toBeUndefined();
    const a = regresso('A');
    for (const c of ['PE-02', 'PE-03', 'PE-05', 'PE-06', 'PE-08', 'IN-08']) expect(situacao(a, c), c).toBe('disponivel');
    const b = regresso('B');
    expect(situacao(b, 'PE-03')).toBeUndefined();
    expect(situacao(b, 'PE-06')).toBeUndefined();
    for (const c of ['PE-02', 'PE-05', 'PE-08', 'IN-08']) expect(situacao(b, c), c).toBe('disponivel');
    expect(situacao(rel(a, { maren: 9 }), 'PE-02')).toBeUndefined();
    expect(situacao(rel(a, { godric: 19 }), 'PE-03')).toBeUndefined();
    expect(situacao(rel(a, { dunstan: 9 }), 'PE-08')).toBeUndefined();
    // os pontos novos aparecem só com cena
    expect(cenaDisponivelNoMapa(a, 'sec-pe02-mesa')).toBe(true);
    expect(cenaDisponivelNoMapa(a, 'sec-pe06-pedido')).toBe(true);
    expect(cenaDisponivelNoMapa(a, 'sec-in08-loja')).toBe(true);
  });

  it('PE-02: o jantar depende do recado e de Godric; a mentira descoberta pesa com Maren', () => {
    const e = comSecundarias(regresso('A'), ['sec-pe02-mesa']);
    const verdade = jogar(e, 'sec-pe02-recado', ['b']);
    const veio = jogar(verdade, 'sec-pe02-jantar', ['a']);
    expect(veio.flags).toMatchObject({ godric_came: true, maren_chair: 'kept' });
    const fraco = jogar(rel(e, { godric: 10 }), 'sec-pe02-recado', ['b']);
    expect(jogar(fraco, 'sec-pe02-jantar', ['a']).flags).toMatchObject({ godric_came_late: true, maren_chair: 'kept' });
    const mentira = jogar(e, 'sec-pe02-recado', ['c']);
    const fim = jogar(mentira, 'sec-pe02-jantar', ['a']);
    expect(fim.flags).toMatchObject({ maren_lied_to: true, maren_chair: 'ended' });
    expect(fim.flags.godric_came).toBeUndefined();
    expect(valorDaRelacao(fim, 'maren')).toBe(valorDaRelacao(e, 'maren') + 2 + 1 - 3);
    expect(situacao(veio, 'PE-02')).toBe('concluida');
  });

  it('PE-03: ler as cartas juntos dá Saber +1 e ecoa no Cap. XI e no Saber do Cap. XIV; queimar dá Laço', () => {
    const e = jogar(regresso('A'), 'sec-pe03-caixa', ['a']);
    const leu = jogar(e, 'sec-pe03-cartas', ['a']);
    expect(leu.flags.loric_letters_shared).toBe(true);
    expect(leu.tendenciaSecundaria.saber).toBe(1);
    const queimou = jogar(e, 'sec-pe03-cartas', ['c']);
    expect(queimou.flags.loric_letters_burned).toBe(true);
    expect(queimou.tendenciaSecundaria.laco).toBe(1);
    const c11 = jogarLista(ateOCap11('A'), ROTEIRO_A11.slice(0, ROTEIRO_A11.findIndex(([id]) => id === 'c11-godric')));
    const resp = ROTEIRO_A11.find(([id]) => id === 'c11-godric')![1];
    expect(texto({ ...c11, flags: { ...c11.flags, loric_letters_shared: true, godric_came: true } }, 'c11-godric', resp)).toContain('Eu jantei. Uma vez.');
    expect(texto({ ...c11, flags: { ...c11.flags, loric_letters_shared: true } }, 'c11-godric', resp)).toContain('não se faz isso sozinho');
    expect(texto(c11, 'c11-godric', resp)).not.toContain('Eu jantei');
    const c14 = jogarLista(ateOCap14('A'), ROTEIRO_A14.slice(0, 4));
    const aberto = { ...c14, mortos: c14.mortos.filter((m) => m !== 'godric'), flags: { ...c14.flags, godric_destino: 'amparado', resina_colhida: true, demon_nameable: true } };
    expect(texto({ ...aberto, flags: { ...aberto.flags, loric_letters_shared: true } }, 'c14-decisao', ['saber'])).toContain('procure acompanhado');
    expect(texto(aberto, 'c14-decisao', ['saber'])).not.toContain('procure acompanhado');
  });

  it('PE-05: Danka ganha pedra e nome; o nome abre uma saída nova na Bacia (Cap. XIII) e o pássaro do Cap. XI lembra o campo', () => {
    const a = regresso('A');
    expect(cenaDisponivelNoMapa(a, 'sec-pe05-pedido')).toBe(true);
    const fim = comSecundarias(a, ['sec-pe05-pedido', 'sec-pe05-registro', 'sec-pe05-campo']);
    expect(fim.flags).toMatchObject({ danka_grave: true, danka_stone: 'pago', danka_named: true });
    const c13 = jogarLista(ateOCap13('A'), ROTEIRO_A13.slice(0, ROTEIRO_A13.findIndex(([id]) => id === 'c13-danka')));
    expect(() => jogar(c13, 'c13-danka', ['d'])).toThrow();
    const nomeou = jogar({ ...c13, flags: { ...c13.flags, danka_named: true } }, 'c13-danka', ['d']);
    expect(nomeou.flags.danka).toBe('nomeou');
    expect(texto({ ...c13, flags: { ...c13.flags, danka_named: true } }, 'c13-danka', ['d'])).toContain('com nome e pedra');
    const c11 = jogarLista(ateOCap11('A'), []);
    const resp = ROTEIRO_A11.find(([id]) => id === 'c11-nomes')![1];
    expect(texto({ ...c11, vistas: [...c11.vistas, 'sec-pe05-campo'] }, 'c11-nomes', resp)).toContain('num campo de Eldraven');
    expect(texto(c11, 'c11-nomes', resp)).not.toContain('num campo de Eldraven');
  });

  it('PE-06: só na Rota A, antes do ritual; as três lembranças mudam o chamado do Cap. VIII; a jarra volta no epílogo', () => {
    const a = regresso('A');
    const fim = comSecundarias(a, ['sec-pe06-pedido', 'sec-pe06-viuva', 'sec-pe06-wren', 'sec-pe06-dunstan', 'sec-pe06-nerys']);
    expect(fim.flags).toMatchObject({ edran_known: 3, widow_jar: true, edran_told_jar: true });
    expect(situacao(fim, 'PE-06')).toBe('concluida');
    const voz = jogarLista(fim, [['c08-lago', ['c']]]);
    expect(texto(voz, 'c08-voz', ['b'])).toContain('Siga de volta ao começo');
    expect(valorDaRelacao(jogar(voz, 'c08-voz', ['b']), 'edran')).toBe(valorDaRelacao(jogar(ate('A', 'c08-voz'), 'c08-voz', ['b']), 'edran') + valorDaRelacao(voz, 'edran') - valorDaRelacao(ate('A', 'c08-voz'), 'edran') + 2);
    expect(texto(ate('A', 'c08-voz'), 'c08-voz', ['b'])).not.toContain('Siga de volta');
    // depois do ritual, a missão fecha
    expect(cenaDisponivel(CENAS_DA_HISTORIA_MAP['sec-pe06-pedido'], jogar(ate('A', 'c08-voz'), 'c08-voz', ['b']))).toBe(false);
    const b = ateOCap15('A');
    const partiu = { ...b, flags: { ...b.flags, final: 'laco', partiu_com: 'edran' } };
    expect(texto({ ...partiu, flags: { ...partiu.flags, widow_jar: true } }, 'c15-epilogos', [])).toContain('jarra de mel');
    expect(texto(partiu, 'c15-epilogos', [])).not.toContain('jarra de mel');
  });

  it('PE-08: a mentira, a meia-verdade ou a obediência; o eco no fogo do Cap. X', () => {
    const e = jogar(regresso('B'), 'sec-pe08-telhado', []);
    expect(texto(regresso('B'), 'sec-pe08-telhado', [])).toContain('Ainda reza para o que não responde');
    expect(texto(regresso('A'), 'sec-pe08-telhado', [])).not.toContain('Ainda reza');
    const mentiu = jogar(e, 'sec-pe08-visitante', ['a', 'a']);
    expect(mentiu.flags.dunstan_lied).toBe(true);
    expect(mentiu.tendenciaSecundaria.laco).toBe(1);
    expect(valorDaRelacao(mentiu, 'dunstan')).toBe(valorDaRelacao(e, 'dunstan') + 4);
    const obedeceu = jogar(e, 'sec-pe08-visitante', ['c', 'b']);
    expect(obedeceu.flags.dunstan_obeyed).toBe(true);
    const c10 = jogarLista(ateOCap10('A'), ROTEIRO_A10.slice(0, ROTEIRO_A10.findIndex(([id]) => id === 'c10-brasa')));
    const resp = ROTEIRO_A10.find(([id]) => id === 'c10-brasa')![1];
    expect(texto({ ...c10, flags: { ...c10.flags, dunstan_obeyed: true } }, 'c10-brasa', resp)).toContain('Eu dei os nomes');
    expect(texto({ ...c10, flags: { ...c10.flags, dunstan_lied: true } }, 'c10-brasa', resp)).toContain('A rachadura já estava ali');
    expect(texto(c10, 'c10-brasa', resp)).toContain('Luta assim mesmo');
    const cinzas = jogarLista(c10, ROTEIRO_A10.slice(1, 2));
    const r2 = ROTEIRO_A10.find(([id]) => id === 'c10-cinzas')![1];
    expect(texto({ ...cinzas, flags: { ...cinzas.flags, dunstan_obeyed: true } }, 'c10-cinzas', r2)).toContain('Eu os abençoei');
  });

  it('IN-08: três pistas, a guilda e o destino do mapa; só a cópia a Godric na Rota A dá Saber; o eco no conselho do Cap. IX', () => {
    const a = regresso('A');
    const loja = jogar(a, 'sec-in08-loja', [['rotas', 'data']]);
    expect(loja.flags.in08_clues).toBe(2);
    expect(() => jogar(loja, 'sec-in08-prensa', ['b', 'a'])).toThrow();
    expect(jogar(loja, 'sec-in08-prensa', ['a', 'a']).flags).toMatchObject({ in08_clues: 3, map_restored: true });
    const godricA = jogar(loja, 'sec-in08-prensa', ['c', 'c']);
    expect(godricA.flags.map_private).toBe(true);
    expect(godricA.tendenciaSecundaria.saber).toBe(1);
    expect(() => jogar(loja, 'sec-in08-prensa', ['c', 'c-b'])).toThrow();
    const lojaB = jogar(regresso('B'), 'sec-in08-loja', [['rotas', 'tinta']]);
    const godricB = jogar(lojaB, 'sec-in08-prensa', ['c', 'c-b']);
    expect(godricB.flags.map_private).toBe(true);
    expect(godricB.tendenciaSecundaria.saber ?? 0).toBe(0);
    const c9 = jogarLista(ateOCap9('A'), ROTEIRO_A9.slice(0, ROTEIRO_A9.findIndex(([id]) => id === 'c09-equipe')));
    expect(texto({ ...c9, flags: { ...c9.flags, map_restored: true } }, 'c09-equipe', ['c'])).toContain('o corredor do leste fecha o desenho');
    expect(texto(c9, 'c09-equipe', ['c'])).toContain('este mapa mente');
  });
});

describe('Modo História: missões secundárias (lote S5: EX-03, HC-03, NA-09, PE-14, IN-02)', () => {
  const diario = (e: EstadoDaHistoria) => visaoDaHistoria(e).diario;
  const texto = (e: EstadoDaHistoria, id: string, r: (string | string[])[]) => textosDaCena(e, id, r);
  const situacao = (e: EstadoDaHistoria, codigo: string) => diario(e).find((d) => d.codigo === codigo)?.situacao;
  const ate = (rota: 'A' | 'B', id: string) => {
    const r = rota === 'A' ? ROTEIRO_A8 : ROTEIRO_B8;
    return jogarLista(ateOCap8(rota), r.slice(0, r.findIndex(([c]) => c === id)));
  };
  const regresso = (rota: 'A' | 'B') => ate(rota, 'c08-lago');
  const bacia = (e: EstadoDaHistoria) => visaoDaHistoria(e).localidades.find((l) => l.id === 'bacia-de-elaris');

  it('as cinco abrem no regresso da serra, nas duas rotas; a Bacia de Elaris volta nos Caps. VIII e IX', () => {
    expect(bacia(jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5, ...ROTEIRO_A6]))).toBeUndefined();
    for (const rota of ['A', 'B'] as const) {
      const e = regresso(rota);
      expect(bacia(e), rota).toBeDefined();
      for (const c of ['EX-03', 'HC-03', 'NA-09', 'PE-14', 'IN-02']) expect(situacao(e, c), `${rota} ${c}`).toBe('disponivel');
    }
    const e = regresso('A');
    expect(situacao({ ...e, relacoes: { ...e.relacoes, odo: { valor: 13 } } }, 'NA-09')).toBeUndefined();
    expect(situacao({ ...e, relacoes: { ...e.relacoes, aurelian: { valor: 14 } } }, 'PE-14')).toBeUndefined();
    expect(situacao({ ...e, mortos: [...e.mortos, 'odo'] }, 'HC-03')).toBeUndefined();
    for (const id of ['sec-ex03-leito', 'sec-hc03-cabo', 'sec-pe14-ala', 'sec-in02-cela']) expect(cenaDisponivelNoMapa(e, id), id).toBe(true);
    expect(bacia(ateOCap10('A'))).toBeUndefined();
  });

  it('EX-03: três descobertas e o verbete; entregar as cartas dá Laço +1 uma vez só', () => {
    const e = jogar(regresso('A'), 'sec-ex03-leito', ['c', 'a']);
    expect(e.flags.ex03_found).toBe(2);
    expect(e.verbetes).toContain('rio-que-foi-embora');
    const cartas = jogar(e, 'sec-ex03-proa', ['a']);
    expect(cartas.flags).toMatchObject({ ex03_found: 3, ships_letters: true });
    expect(cartas.tendenciaSecundaria.laco).toBe(1);
    expect(texto(e, 'sec-ex03-proa', ['a'])).toContain('Eu era o menino da carta');
    expect(jogar(e, 'sec-ex03-proa', ['b']).flags.ships_diary).toBe(true);
    expect(situacao(cartas, 'EX-03')).toBe('concluida');
  });

  it('HC-03: matar o siluro é luta na arena; poupar soma no epílogo; Odo comenta na ponte do Cap. IX', () => {
    const e = jogar(regresso('B'), 'sec-hc03-cabo', ['c']);
    expect(e.flags.hc03_clues).toBe(2);
    expect(e.verbetes).toContain('siluro');
    const luta = executarCena(CENAS_DA_HISTORIA_MAP['sec-hc03-noite'], e, ['a']);
    expect(luta.passos.some((p) => p.tipo === 'luta' && p.inimigo === 'siluro')).toBe(true);
    expect(jogar(e, 'sec-hc03-noite', ['a', 'lutou']).flags.siluro_killed).toBe(true);
    const mudou = jogar(e, 'sec-hc03-noite', ['b']);
    expect(mudou.flags).toMatchObject({ siluro_moved: true });
    expect(mudou.flags.eco_spared).toBe((e.flags.eco_spared as number | undefined ?? 0) + 1);
    expect(mudou.tendenciaSecundaria.laco).toBe(1);
    const c9 = ateOCap9('A');
    const resp = ROTEIRO_A9.find(([id]) => id === 'c09-ponte')![1];
    expect(texto({ ...c9, flags: { ...c9.flags, siluro_moved: true } }, 'c09-ponte', resp)).toContain('Os filhotes da velha');
    expect(texto({ ...c9, flags: { ...c9.flags, siluro_killed: true } }, 'c09-ponte', resp)).toContain('nunca mais vi peixe grande');
    expect(texto(c9, 'c09-ponte', resp)).not.toContain('filhotes');
  });

  it('NA-09: os dados pesados; expor, ganhar ou pagar; a frase do mascarado fica', () => {
    const e = jogar(regresso('A'), 'sec-na09-primo', []);
    expect(jogar(e, 'sec-na09-cais', ['a', 'a']).flags.dice_exposed).toBe(true);
    expect(jogar(e, 'sec-na09-cais', ['b', 'b']).flags.dice_won).toBe(true);
    const pago = jogar(e, 'sec-na09-cais', ['c', 'c']);
    expect(pago.flags.dice_paid).toBe(true);
    expect(texto(e, 'sec-na09-cais', ['c', 'c'])).toContain('Eu só vendia o que já estava contado');
    expect(situacao(pago, 'NA-09')).toBe('concluida');
  });

  it('PE-14: os onze nomes; a verdade ou perguntar dá Laço; o método facilita Aurelian no Cap. IX e ele cita os nomes nos Caps. XII e XIV', () => {
    const e = jogar(regresso('A'), 'sec-pe14-ala', ['a']);
    const pergunta = jogar(e, 'sec-pe14-nomes', [['ferradura', 'dente'], 'c', 'a']);
    expect(pergunta.flags).toMatchObject({ hospital_names: 11, hospital_truth: 'ask', aurelian_told_cure: true });
    expect(pergunta.tendenciaSecundaria.laco).toBe(1);
    const febre = jogar(e, 'sec-pe14-nomes', [['fecho', 'dente'], 'b', 'b']);
    expect(febre.flags.hospital_truth).toBe('lie');
    expect(febre.tendenciaSecundaria.laco ?? 0).toBe(0);
    expect(valorDaRelacao(febre, 'aurelian')).toBe(valorDaRelacao(e, 'aurelian') + 2);
    const c9 = jogarLista(ateOCap9('A'), ROTEIRO_A9.slice(0, ROTEIRO_A9.findIndex(([id]) => id === 'c09-equipe')));
    expect(texto({ ...c9, flags: { ...c9.flags, aurelian_told_cure: true } }, 'c09-equipe', ['d'])).toContain('Só me diga onde');
    expect(texto({ ...c9, flags: { ...c9.flags, hospital_truth: 'lie' } }, 'c09-equipe', ['d'])).toContain('duvidar é o começo');
    const c12 = jogarLista(ateOCap12('A'), ROTEIRO_A12.slice(0, 1));
    const imperial = { ...c12, flags: { ...c12.flags, caminho: 'imperial', aurelian_ally: true } };
    expect(texto({ ...imperial, vistas: [...imperial.vistas, 'sec-pe14-chamada'] }, 'c12-cassian', ['c'])).toContain('onze nomes em voz alta');
    expect(texto(imperial, 'c12-cassian', ['c'])).not.toContain('onze nomes');
  });

  it('IN-02: três pistas sem culpado; o caderno de Tobias se você o conhece; o relatório a Cassian ecoa na chegada dele', () => {
    const e = jogar(regresso('A'), 'sec-in02-cela', [['cera', 'joelhos'], 'c']);
    expect(e.flags.in02_clues).toBe(2);
    expect(texto(e, 'sec-in02-livro', ['d'])).not.toContain('Tobias empresta');
    const comTobias = { ...e, vistas: [...e.vistas, 'sec-pe13-pedido'] };
    expect(texto(comTobias, 'sec-in02-livro', ['d'])).toContain('Tobias empresta');
    const cassian = jogar(e, 'sec-in02-livro', ['a']);
    expect(cassian.flags).toMatchObject({ in02_clues: 3, condemned_report: 'cassian' });
    expect(jogar(e, 'sec-in02-livro', ['c']).flags.condemned_report).toBe('town');
    expect(() => jogar({ ...e, mortos: [...e.mortos, 'aurelian'] }, 'sec-in02-livro', ['b'])).toThrow();
    const c8 = ate('A', 'c08-cassian');
    const resp = ROTEIRO_A8.find(([id]) => id === 'c08-cassian')![1];
    expect(texto({ ...c8, flags: { ...c8.flags, condemned_report: 'cassian' } }, 'c08-cassian', resp)).toContain('três condenados fugiram de Elaris');
    expect(texto({ ...c8, flags: { ...c8.flags, condemned_report: 'aurelian' } }, 'c08-cassian', resp)).toContain('Ele vê tudo o que eu não vejo');
    expect(texto(c8, 'c08-cassian', resp)).not.toContain('Elaris');
  });
});

describe('Modo História: missões secundárias (lote S6: EX-02, EX-04, EX-05, HC-02, IN-05, NA-06, NA-07)', () => {
  const diario = (e: EstadoDaHistoria) => visaoDaHistoria(e).diario;
  const texto = (e: EstadoDaHistoria, id: string, r: (string | string[])[]) => textosDaCena(e, id, r);
  const situacao = (e: EstadoDaHistoria, codigo: string) => diario(e).find((d) => d.codigo === codigo)?.situacao;
  const ate = (rota: 'A' | 'B', id: string) => {
    const r = rota === 'A' ? ROTEIRO_A8 : ROTEIRO_B8;
    return jogarLista(ateOCap8(rota), r.slice(0, r.findIndex(([c]) => c === id)));
  };
  const regresso = (rota: 'A' | 'B') => ate(rota, 'c08-lago');
  // existe no mundo (visível pela condição), mesmo que o mapa ainda não a mostre por não ter cena (D1)
  const local = (e: EstadoDaHistoria, id: string) => LOCALIDADES_DA_HISTORIA.find((l) => l.id === id && avaliarCondicao(l.visivel, e));
  const antesDoConselho = () => jogarLista(ateOCap9('A'), ROTEIRO_A9.slice(0, ROTEIRO_A9.findIndex(([id]) => id === 'c09-equipe')));

  it('as sete abrem no regresso da serra, nas duas rotas; Trigalva volta no Cap. VIII e Arvend existe do Cap. VIII ao XII', () => {
    for (const rota of ['A', 'B'] as const) {
      const e = regresso(rota);
      expect(local(e, 'planicies-de-arvend'), rota).toBeDefined();
      expect(local(e, 'trigalva'), rota).toBeDefined();
      for (const c of ['EX-02', 'EX-04', 'EX-05', 'HC-02', 'IN-05', 'NA-06', 'NA-07']) expect(situacao(e, c), `${rota} ${c}`).toBe('disponivel');
    }
    const e = regresso('A');
    for (const id of ['sec-ex02-gruta', 'sec-ex04-marcos', 'sec-ex05-capela', 'sec-hc02-pastor', 'sec-in05-aldeia', 'sec-na06-julgamento', 'sec-na07-colheita']) {
      expect(cenaDisponivelNoMapa(e, id), id).toBe(true);
    }
    expect(situacao({ ...e, relacoes: { ...e.relacoes, bram: { valor: 11 } } }, 'EX-02')).toBeUndefined();
    expect(situacao({ ...e, mortos: [...e.mortos, 'nerys', 'godric'] }, 'EX-05')).toBeUndefined();
    expect(local(ateOCap10('A'), 'planicies-de-arvend')).toBeDefined();
    expect(local(ateOCap13('A'), 'planicies-de-arvend')).toBeUndefined();
    expect(local(jogarLista(vazio(), [...ROTEIRO_COMUM, ...ROTEIRO_A, ...ROTEIRO_A5, ...ROTEIRO_A6]), 'planicies-de-arvend')).toBeUndefined();
  });

  it('EX-02: três descobertas e o verbete; escrever um nome na lanterna em branco dá Laço +1', () => {
    const e = jogar(regresso('B'), 'sec-ex02-gruta', ['c', ['lanternas', 'paredes'], 'c']);
    expect(e.flags).toMatchObject({ ex02_found: 3, gruta_named: true });
    expect(e.tendenciaSecundaria.laco).toBe(1);
    expect(e.verbetes).toContain('gruta-das-lanternas');
    expect(jogar(regresso('B'), 'sec-ex02-gruta', ['a', ['agua', 'lanternas'], 'a']).flags).toMatchObject({ ex02_found: 2, gruta_lantern: true });
    expect(situacao(e, 'EX-02')).toBe('concluida');
  });

  it('EX-04: a cópia para Godric só na Rota A (Saber +1) e ecoa no conselho do Cap. IX; para Thalvar, +2', () => {
    const godric = jogar(regresso('A'), 'sec-ex04-marcos', ['b', ['datas', 'garra', 'simbolo'], 'a']);
    expect(godric.flags).toMatchObject({ ex04_found: 3, marks_godric: true });
    expect(godric.tendenciaSecundaria.saber).toBe(1);
    expect(godric.verbetes).toContain('marcos-de-arvend');
    expect(() => jogar(regresso('B'), 'sec-ex04-marcos', ['a', ['datas', 'garra'], 'a'])).toThrow();
    const b = regresso('B');
    const thalvar = jogar(b, 'sec-ex04-marcos', ['c', ['datas', 'garra'], 'b']);
    expect(thalvar.flags.marks_thalvar).toBe(true);
    expect(valorDaRelacao(thalvar, 'thalvar')).toBe(valorDaRelacao(b, 'thalvar') + 3);
    const c9 = antesDoConselho();
    expect(texto({ ...c9, flags: { ...c9.flags, marks_godric: true } }, 'c09-equipe', ['c'])).toContain('Esses corredores são antigos');
    expect(texto(c9, 'c09-equipe', ['c'])).not.toContain('corredores são antigos');
  });

  it('EX-05: o selo, o mural raspado e o morto; copiar para Godric só na Rota A', () => {
    const e = jogar(regresso('A'), 'sec-ex05-capela', ['a', ['selo', 'mural', 'esqueleto'], 'a']);
    expect(e.flags).toMatchObject({ ex05_found: 3, chapel_copied: true });
    expect(e.tendenciaSecundaria.saber).toBe(1);
    expect(e.verbetes).toContain('capela-selada');
    expect(jogar(regresso('B'), 'sec-ex05-capela', ['b', ['selo', 'mural'], 'b']).flags.chapel_buried).toBe(true);
    expect(() => jogar(regresso('B'), 'sec-ex05-capela', ['b', ['selo', 'mural'], 'a'])).toThrow();
  });

  it('HC-02: matar o líder é luta na arena; guardar ou seguir soma no epílogo; quem seguiu ouve "os animais também ouvem" no Cap. IX', () => {
    const e = jogar(regresso('A'), 'sec-hc02-pastor', [['rastros', 'ovelha'], 'a']);
    expect(e.flags.hc02_clues).toBe(2);
    expect(e.verbetes).toContain('matilha-muda');
    const luta = executarCena(CENAS_DA_HISTORIA_MAP['sec-hc02-noite'], e, ['a']);
    expect(luta.passos.some((p) => p.tipo === 'luta' && p.inimigo === 'lobo-lider')).toBe(true);
    expect(jogar(e, 'sec-hc02-noite', ['a', 'lutou']).flags.wolves_killed).toBe(true);
    const seguiu = jogar(e, 'sec-hc02-noite', ['c']);
    expect(seguiu.flags.wolves_followed).toBe(true);
    expect(seguiu.flags.eco_spared).toBe((e.flags.eco_spared as number | undefined ?? 0) + 1);
    expect(seguiu.tendenciaSecundaria.saber).toBe(1);
    const b = jogar(regresso('B'), 'sec-hc02-pastor', [['rastros', 'cerca'], 'a']);
    expect(jogar(b, 'sec-hc02-noite', ['c']).tendenciaSecundaria.saber ?? 0).toBe(0);
    const c9 = antesDoConselho();
    expect(texto({ ...c9, flags: { ...c9.flags, wolves_followed: true } }, 'c09-equipe', ['c'])).toContain('Os animais também ouvem');
  });

  it('IN-05: quatro pistas; dizer os nomes pede Nerys ou a Rota B e dá Laço; Edran reconhece o silêncio no terreno do Cap. IX', () => {
    const e = jogar(regresso('A'), 'sec-in05-aldeia', [['menina', 'la', 'casas', 'caderno']]);
    expect(e.flags.in05_clues).toBe(4);
    const nomes = jogar(e, 'sec-in05-noite', ['b']);
    expect(nomes.flags.in05_names).toBe(true);
    expect(nomes.tendenciaSecundaria.laco).toBe(1);
    expect(texto(e, 'sec-in05-noite', ['b'])).toContain('É o meu');
    expect(() => jogar({ ...e, mortos: [...e.mortos, 'nerys'] }, 'sec-in05-noite', ['b'])).toThrow();
    expect(jogar(e, 'sec-in05-noite', ['c']).flags.in05_move).toBe(true);
    const c9 = jogarLista(ateOCap9('A'), ROTEIRO_A9.slice(0, 1));
    expect(texto({ ...c9, flags: { ...c9.flags, in05_wool: true } }, 'c09-terreno', [])).toContain('Isso eu já vi');
    expect(texto(c9, 'c09-terreno', [])).not.toContain('Isso eu já vi');
  });

  it('NA-06: o corte de faca; expor ou absolver em silêncio dá Laço +1; condenar custa a viúva', () => {
    const e = regresso('A');
    const expor = jogar(e, 'sec-na06-julgamento', [['ovelha', 'vizinhos'], 'a']);
    expect(expor.flags.dog_cleared).toBe(true);
    expect(expor.tendenciaSecundaria.laco).toBe(1);
    expect(valorDaRelacao(expor, 'chefe-de-trigalva')).toBe(8);
    const condenar = jogar(e, 'sec-na06-julgamento', [['cao', 'ovelha'], 'c']);
    expect(condenar.flags.dog_condemned).toBe(true);
    expect(condenar.tendenciaSecundaria.laco ?? 0).toBe(0);
    expect(valorDaRelacao(condenar, 'viuva-do-cao')).toBe(7);
    expect(situacao(expor, 'NA-06')).toBe('concluida');
  });

  it('NA-07: partir só antes de Reth cair; o nome dele na chamada do Cap. XI se ficou; o trigo ou ele na caravana do Cap. XII', () => {
    const e = jogar(regresso('A'), 'sec-na07-colheita', ['a']);
    expect(valorDaRelacao(e, 'lavrador')).toBe(12);
    const trigo = jogar(e, 'sec-na07-poente', ['a']);
    expect(trigo.flags.farmer_grain).toBe(true);
    expect(trigo.tendenciaSecundaria.laco).toBe(1);
    expect(texto(e, 'sec-na07-poente', ['c'])).toContain('o trigo foi cortado');
    expect(jogar(e, 'sec-na07-poente', ['b']).flags.farmer_left).toBe(true);
    expect(() => jogar({ ...e, vistas: [...e.vistas, 'c09-reth'] }, 'sec-na07-poente', ['b'])).toThrow();
    const c11 = ateOCap11('A');
    const resp = ROTEIRO_A11[0][1];
    const ficou = { ...c11, vistas: [...c11.vistas, 'sec-na07-poente'], flags: { ...c11.flags, farmer_grain: true } };
    expect(texto(ficou, 'c11-nomes', resp)).toContain('Oswin Barrow');
    expect(texto({ ...ficou, flags: { ...ficou.flags, farmer_left: true } }, 'c11-nomes', resp)).not.toContain('Oswin');
    const c12 = jogarLista(ateOCap12('A'), ROTEIRO_A12.slice(0, 1));
    const aldeias = { ...c12, flags: { ...c12.flags, caminho: 'aldeias' } };
    expect(texto({ ...aldeias, flags: { ...aldeias.flags, farmer_grain: true } }, 'c12-aldeias', [])).toContain('Trigo cortado');
    expect(texto({ ...aldeias, flags: { ...aldeias.flags, farmer_left: true } }, 'c12-aldeias', [])).toContain('Oswin Barrow');
    expect(texto(aldeias, 'c12-aldeias', [])).not.toContain('Oswin');
  });
});

describe('Modo História: missões secundárias (lote S7: IN-06, NA-05, NA-08, PE-01, PE-04, PE-10, IN-11, PE-15)', () => {
  const diario = (e: EstadoDaHistoria) => visaoDaHistoria(e).diario;
  const texto = (e: EstadoDaHistoria, id: string, r: (string | string[])[]) => textosDaCena(e, id, r);
  const situacao = (e: EstadoDaHistoria, codigo: string) => diario(e).find((d) => d.codigo === codigo)?.situacao;
  const ate = (rota: 'A' | 'B', id: string) => {
    const r = rota === 'A' ? ROTEIRO_A8 : ROTEIRO_B8;
    return jogarLista(ateOCap8(rota), r.slice(0, r.findIndex(([c]) => c === id)));
  };
  const regresso = (rota: 'A' | 'B') => ate(rota, 'c08-lago');
  const festa = (rota: 'A' | 'B') => ate(rota, 'c08-festa');
  const comFlags = (e: EstadoDaHistoria, flags: Record<string, string | number | boolean>) => ({ ...e, flags: { ...e.flags, ...flags } });
  const ate9 = (id: string) => jogarLista(ateOCap9('A'), ROTEIRO_A9.slice(0, ROTEIRO_A9.findIndex(([c]) => c === id)));
  const depoisDaPonte = (rota: 'A' | 'B') => jogarLista(ateOCap9(rota), (rota === 'A' ? ROTEIRO_A9 : ROTEIRO_B9).slice(0, 1));

  it('as do Cap. VIII abrem cada uma na sua porta; NA-08 só até o fim do Cap. VIII; IN-11 e PE-15 abrem depois da ponte', () => {
    const e = regresso('A');
    expect(situacao(e, 'IN-06')).toBeUndefined();
    expect(situacao({ ...e, vistas: [...e.vistas, 'sec-in03-escritorio'] }, 'IN-06')).toBe('disponivel');
    expect(situacao(e, 'NA-05')).toBeUndefined();
    for (const rota of ['A', 'B'] as const) {
      for (const c of ['NA-05', 'NA-08']) expect(situacao(festa(rota), c), `${rota} ${c}`).toBe('disponivel');
    }
    expect(situacao(ateOCap9('A'), 'NA-08')).not.toBe('disponivel');
    const semPromessa = comFlags(e, { promise_wren_teach: false, promise_wren_north: false });
    expect(situacao(semPromessa, 'PE-01')).toBeUndefined();
    expect(situacao(comFlags(semPromessa, { promise_wren_north: true }), 'PE-01')).toBe('disponivel');
    expect(situacao(comFlags(festa('B'), { edran_land_invite: true }), 'PE-04')).toBe('disponivel');
    expect(cenaDisponivelNoMapa(comFlags(festa('B'), { edran_land_invite: true }), 'sec-pe04-terreno')).toBe(true);
    expect(situacao(e, 'PE-10')).toBe('disponivel');
    expect(situacao(regresso('B'), 'PE-10')).toBeUndefined();
    const ponte = depoisDaPonte('A');
    expect(situacao(ponte, 'IN-11')).toBeUndefined();
    expect(situacao(comFlags(ponte, { dragon_shot: true }), 'IN-11')).toBe('disponivel');
    expect(situacao(depoisDaPonte('B'), 'PE-15')).toBe('disponivel');
    expect(visaoDaHistoria(depoisDaPonte('B')).localidades.find((l) => l.id === 'dornavel')).toBeDefined();
    expect(visaoDaHistoria(regresso('B')).localidades.find((l) => l.id === 'dornavel')).toBeUndefined();
  });

  it('IN-06: três pistas; contar a Brenna dá Poder +1 e o alerta de Reth chega uma hora antes', () => {
    const e = { ...regresso('A'), vistas: [...regresso('A').vistas, 'sec-in03-escritorio'] };
    expect(() => jogar(e, 'sec-in06-livro', ['a'])).toThrow();
    const livro = jogar(e, 'sec-in06-livro', ['c']);
    expect(valorDaRelacao(livro, 'contrabandista')).toBe(8);
    const brenna = jogar(livro, 'sec-in06-leitura', ['a']);
    expect(brenna.flags).toMatchObject({ in06_clues: 3, depots_brenna: true });
    expect(brenna.tendenciaSecundaria.poder).toBe(1);
    expect(jogar(livro, 'sec-in06-leitura', ['c']).flags.depots_rumor).toBe(true);
    expect(situacao(brenna, 'IN-06')).toBe('concluida');
    const c9 = ate9('c09-reth');
    expect(texto(comFlags(c9, { depots_brenna: true }), 'c09-reth', [])).toContain('uma hora antes');
    expect(texto(c9, 'c09-reth', [])).not.toContain('uma hora antes');
  });

  it('NA-05: o rosto vai para os cartazes do Cap. XII; sem rosto, um vulto; ir junto dá Laço +1', () => {
    const e = jogar(festa('A'), 'sec-na05-pedido', ['a']);
    expect(valorDaRelacao(e, 'pintora')).toBe(12);
    const rosto = jogar(e, 'sec-na05-quadro', ['a', 'a']);
    expect(rosto.flags.portrait_face).toBe(true);
    expect(rosto.tendenciaSecundaria.laco).toBe(1);
    expect(texto(e, 'sec-na05-quadro', ['a', 'a'])).toContain('Eu reparo em mãos');
    expect(jogar(e, 'sec-na05-quadro', ['b', 'c']).flags.portrait_none).toBe(true);
    const c12 = jogarLista(ateOCap12('A'), ROTEIRO_A12.slice(0, 2));
    expect(texto(comFlags(c12, { portrait_face: true }), 'c12-fogueira', [])).toContain('O seu.');
    expect(texto(comFlags(c12, { portrait_faceless: true }), 'c12-fogueira', [])).toContain('vulto de costas');
    expect(texto(c12, 'c12-fogueira', [])).not.toContain('cartazes, junto do nome');
  });

  it('NA-08: a peça segue o desfecho do protetor; o herói da peça vira a lenda do Cap. XII', () => {
    const f = festa('A');
    const morreu = texto(comFlags(f, { protetor: 'P1' }), 'sec-na08-peca', ['a']);
    expect(morreu).toContain('o dragão cai no último ato');
    expect(texto(comFlags(f, { protetor: 'P4' }), 'sec-na08-peca', ['a'])).toContain('nuvem de farinha');
    expect(jogar(f, 'sec-na08-peca', ['b']).flags.legend_heroic).toBe(true);
    expect(jogar(f, 'sec-na08-peca', ['c']).flags.legend_soft).toBe(true);
    const c12 = jogarLista(ateOCap12('A'), ROTEIRO_A12.slice(0, 2));
    expect(texto(comFlags(c12, { legend_heroic: true }), 'c12-fogueira', [])).toContain('herói de capa vermelha');
  });

  it('PE-01: recusar perde a missão; o código de luzes ecoa em Reth e no caderno do Cap. X, com a linha da esperança', () => {
    const e = comFlags(regresso('A'), { promise_wren_teach: false, promise_wren_north: true });
    const recusou = jogar(e, 'sec-pe01-telhado', ['c']);
    expect(situacao(recusou, 'PE-01')).not.toBe('disponivel');
    expect(cenaDisponivelNoMapa(recusou, 'sec-pe01-pedra')).toBe(false);
    const telhado = jogar(e, 'sec-pe01-telhado', ['a', 'b']);
    expect(telhado.flags).toMatchObject({ wren_mirantes: 2, light_code: true });
    const pedra = jogar(telhado, 'sec-pe01-pedra', ['a']);
    expect(pedra.flags).toMatchObject({ wren_mirantes: 3, wren_hope: true });
    expect(texto(telhado, 'sec-pe01-pedra', ['a'])).toContain('Você não me deixa em casa');
    expect(situacao(pedra, 'PE-01')).toBe('concluida');
    expect(texto(comFlags(ate9('c09-reth'), { light_code: true }), 'c09-reth', [])).toContain('Eu chamei alguém');
    const c10 = jogarLista(ateOCap10('A'), ROTEIRO_A10.slice(0, ROTEIRO_A10.findIndex(([c]) => c === 'c10-cinzas')));
    const cinzas = texto(comFlags(c10, { light_code: true, wren_hope: true }), 'c10-cinzas', [['capa']]);
    expect(cinzas).toContain('Os três mirantes');
    expect(cinzas).toContain('Ele disse que não me deixava');
    expect(texto(c10, 'c10-cinzas', [['capa']])).not.toContain('mirantes');
  });

  it('PE-04: a escritura em nome dos dois só com Edran 25 ou mais; as quatro casas no terreno do Cap. IX', () => {
    const e = comFlags(festa('A'), { edran_land_invite: true });
    const terreno = jogar(e, 'sec-pe04-terreno', ['c']);
    expect(valorDaRelacao(terreno, 'edran')).toBe(valorDaRelacao(e, 'edran') + 2);
    const so = jogar({ ...terreno, relacoes: { ...terreno.relacoes, edran: { valor: 20 } } }, 'sec-pe04-escritura', ['a']);
    expect(so.flags.edran_deed).toBe(true);
    expect(so.flags.edran_deed_shared).toBeUndefined();
    const juntos = jogar({ ...terreno, relacoes: { ...terreno.relacoes, edran: { valor: 25 } } }, 'sec-pe04-escritura', ['a']);
    expect(juntos.flags.edran_deed_shared).toBe(true);
    const c9 = jogarLista(ateOCap9('A'), ROTEIRO_A9.slice(0, 1));
    expect(texto({ ...c9, vistas: [...c9.vistas, 'sec-pe04-terreno'] }, 'c09-terreno', [])).toContain('Quatro casas. Nenhuma ocupada.');
  });

  it('PE-10: contar a Brenna encerra; anotar dá a lista e soma no Sul; a lista aparece no cerco do Cap. XI', () => {
    const e = regresso('A');
    const traiu = jogar(e, 'sec-pe10-primo', ['b']);
    expect(valorDaRelacao(traiu, 'ilaria')).toBe(valorDaRelacao(e, 'ilaria') - 3);
    expect(situacao(traiu, 'PE-10')).not.toBe('disponivel');
    const primo = jogar(e, 'sec-pe10-primo', ['a']);
    const lista = jogar(primo, 'sec-pe10-aldeia', ['c', 'b']);
    expect(lista.flags).toMatchObject({ ilaria_visit: 'noted', ilaria_list: true, south_ready: (e.flags.south_ready as number | undefined ?? 0) + 1 });
    expect(jogar(primo, 'sec-pe10-aldeia', ['a', 'a']).flags.ilaria_visit).toBe('exposed');
    const c11 = jogarLista(ateOCap11('A'), ROTEIRO_A11.slice(0, 5));
    expect(texto(comFlags(c11, { ilaria_list: true }), 'c11-cerco', ['lutou'])).toContain('Ilaria entregou a Brenna');
    expect(texto(c11, 'c11-cerco', ['lutou'])).not.toContain('Ilaria entregou');
  });

  it('IN-11: duas pistas; culpar a autoridade só se ela atirou; curado, o dragão chega a Althor no Cap. XII', () => {
    const e = comFlags(depoisDaPonte('A'), { dragon_shot: true, ponte: 'povo' });
    const sulco = jogar(e, 'sec-in11-sulco', ['a']);
    expect(sulco.flags.in11_clues).toBe(2);
    expect(() => jogar(sulco, 'sec-in11-dragao', ['c', 'a'])).toThrow();
    const curado = jogar(sulco, 'sec-in11-dragao', ['a', 'a']);
    expect(curado.flags.dragon_healed).toBe(true);
    expect(curado.tendenciaSecundaria.laco).toBe(1);
    expect(jogar(comFlags(sulco, { ponte: 'autoridade' }), 'sec-in11-dragao', ['c', 'b']).flags.dragon_mercy).toBe(true);
    const c12 = jogarLista(ateOCap12('A'), ROTEIRO_A12.slice(0, 3));
    expect(texto(comFlags(c12, { dragon_shot: true, dragon_healed: true }), 'c12-portao', [])).toContain('Um vigia a mais');
    expect(texto(comFlags(c12, { dragon_shot: true, dragon_mercy: true }), 'c12-portao', [])).toContain('Ninguém veio ocupar');
    expect(texto(comFlags(c12, { dragon_shot: true }), 'c12-portao', [])).toContain('flecha antiga');
  });

  it('PE-15: Dornavel; intervir de frente deixa as notas de Ingvar; Namar dá Laço e as famílias voltam na caravana do Cap. XII', () => {
    const e = depoisDaPonte('B');
    expect(situacao(jogar(e, 'sec-pe15-doca', ['c']), 'PE-15')).not.toBe('disponivel');
    const doca = jogar(e, 'sec-pe15-doca', ['b']);
    const frente = jogar(doca, 'sec-pe15-noite', ['c', 'a']);
    expect(frente.flags).toMatchObject({ solva_smuggle: 'seen', ingvar_notes: true, mage_families_namar: true });
    expect(frente.tendenciaSecundaria.laco).toBe(1);
    expect(jogar(doca, 'sec-pe15-noite', ['a', 'b']).flags.solva_smuggle).toBe('done');
    expect(() => jogar({ ...doca, capitulo: 10 }, 'sec-pe15-noite', ['a', 'b'])).toThrow();
    const c12 = jogarLista(ateOCap12('A'), ROTEIRO_A12.slice(0, 1));
    const aldeias = comFlags(c12, { caminho: 'aldeias' });
    expect(texto(comFlags(aldeias, { mage_families_namar: true }), 'c12-aldeias', [])).toContain('Lia');
    expect(texto(aldeias, 'c12-aldeias', [])).not.toContain('Lia');
  });
});

describe('Modo História: missões secundárias (lote S8: PE-12, NA-10, IN-09, IN-07, HC-04, HC-05)', () => {
  const situacao = (e: EstadoDaHistoria, codigo: string) => visaoDaHistoria(e).diario.find((d) => d.codigo === codigo)?.situacao;
  const texto = (e: EstadoDaHistoria, id: string, r: (string | string[])[]) => textosDaCena(e, id, r);
  const comFlags = (e: EstadoDaHistoria, flags: Record<string, string | number | boolean>) => ({ ...e, flags: { ...e.flags, ...flags } });
  const depoisDasCinzas = (rota: 'A' | 'B') => {
    const r = rota === 'A' ? ROTEIRO_A10 : ROTEIRO_B10;
    return jogarLista(ateOCap10(rota), r.slice(0, r.findIndex(([c]) => c === 'c10-teodor')));
  };
  const antesDe = (id: string) => jogarLista(ateOCap11('A'), ROTEIRO_A11.slice(0, ROTEIRO_A11.findIndex(([c]) => c === id)));
  const SEIS = ['PE-12', 'NA-10', 'IN-09', 'IN-07', 'HC-04', 'HC-05'];

  it('as seis abrem depois das cinzas de Salgueira, nas duas rotas; PE-12 fecha na cena do Marechal; Arvend vai até o Cap. XII', () => {
    for (const c of SEIS) expect(situacao(ateOCap10('A'), c), c).toBeUndefined();
    for (const rota of ['A', 'B'] as const) {
      const e = depoisDasCinzas(rota);
      for (const c of SEIS) expect(situacao(e, c), `${rota} ${c}`).toBe('disponivel');
      expect(visaoDaHistoria(e).localidades.find((l) => l.id === 'planicies-de-arvend'), rota).toBeDefined();
    }
    const depoisDoMarechal = antesDe('c11-lysenne');
    expect(situacao(depoisDoMarechal, 'PE-12')).not.toBe('disponivel');
    expect(situacao(depoisDoMarechal, 'NA-10')).toBe('disponivel');
    expect(situacao(ateOCap12('A'), 'IN-09')).not.toBe('disponivel');
    expect(situacao(ateOCap12('A'), 'IN-07')).toBe('disponivel');
    expect(situacao(ateOCap13('A'), 'IN-07')).not.toBe('disponivel');
    expect(situacao({ ...depoisDasCinzas('A'), mortos: ['zofia'] }, 'PE-12')).toBeUndefined();
  });

  it('PE-12: guardar mantém a prova escrita do IN-09; mandar a Konrad dá Poder e ele já leu tudo no Cap. XI', () => {
    const e = depoisDasCinzas('A');
    const guardou = jogar(e, 'sec-pe12-celeiro', ['d', 'a']);
    expect(guardou.flags.zofia_papers).toBe('kept');
    expect(valorDaRelacao(guardou, 'zofia')).toBe(valorDaRelacao(e, 'zofia') + 1);
    const cinzas = jogar(guardou, 'sec-in09-cinzas', [['ferraduras', 'tochas'], 'c']);
    expect(texto(cinzas, 'sec-in09-nome', ['c'])).toContain('unidade executora');
    expect(jogar(cinzas, 'sec-in09-nome', ['c']).flags.named_burners).toBe(true);
    const konrad = jogar(e, 'sec-pe12-celeiro', ['a', 'b']);
    expect(konrad.flags.zofia_papers).toBe('konrad');
    expect(konrad.tendenciaSecundaria.poder).toBe(1);
    const semPapeis = jogar(konrad, 'sec-in09-cinzas', [['ferraduras', 'tochas'], 'c']);
    expect(texto(semPapeis, 'sec-in09-nome', ['d'])).toContain('já não estão com você');
    expect(jogar(semPapeis, 'sec-in09-nome', ['d']).flags.named_burners).toBeUndefined();
    const sul = jogar(e, 'sec-pe12-celeiro', ['b', 'c']);
    expect(sul.flags.south_ready).toBe(((e.flags.south_ready as number | undefined) ?? 0) + 1);
    expect(texto(comFlags(antesDe('c11-konrad'), { zofia_papers: 'konrad' }), 'c11-konrad', ['a'])).toContain('quatorze povoados');
  });

  it('NA-10: o nome dele; a testemunha prova o IN-09; devolvido a Konrad, aparece na enfermaria; enforcado, Konrad cala', () => {
    const e = depoisDasCinzas('B');
    const celeiro = jogar(e, 'sec-na10-celeiro', ['b']);
    expect(celeiro.flags.soldier_name).toBe(true);
    expect(texto(e, 'sec-na10-celeiro', ['b'])).toContain('Emil Brandt');
    const testemunha = jogar(celeiro, 'sec-na10-pedra', ['b']);
    expect(testemunha.flags.soldier_witness).toBe(true);
    expect(testemunha.tendenciaSecundaria.laco).toBe(1);
    expect(situacao(testemunha, 'NA-10')).toBe('concluida');
    const cinzas = jogar(testemunha, 'sec-in09-cinzas', [['ferraduras', 'tochas'], 'c']);
    expect(texto(cinzas, 'sec-in09-nome', ['c'])).toContain('Gostou de ler');
    const devolvido = jogar(celeiro, 'sec-na10-pedra', ['c']);
    expect(valorDaRelacao(devolvido, 'konrad')).toBe(valorDaRelacao(celeiro, 'konrad') + 2);
    expect(devolvido.tendenciaSecundaria.poder).toBe(1);
    const c11 = antesDe('c11-konrad');
    expect(texto(comFlags(c11, { soldier_returned: true }), 'c11-konrad', ['a'])).toContain('enfermaria');
    expect(texto(comFlags(c11, { soldier_hanged: true }), 'c11-konrad', ['a'])).toContain('corda no carvalho');
    expect(texto(c11, 'c11-konrad', ['a'])).not.toContain('enfermaria');
  });

  it('IN-09: três pistas; ouvir Maren dá relação, não Laço; o nome vai a Konrad (Poder) ou aos sobreviventes (Godric)', () => {
    const e = depoisDasCinzas('A');
    const cinzas = jogar(e, 'sec-in09-cinzas', [['ferraduras', 'tochas'], 'a']);
    expect(cinzas.flags.in09_clues).toBe(3);
    expect(valorDaRelacao(cinzas, 'maren')).toBe(valorDaRelacao(e, 'maren') + 2);
    expect(cinzas.tendenciaSecundaria.laco).toBe(0);
    expect(() => jogar({ ...e, mortos: [...e.mortos, 'maren'] }, 'sec-in09-cinzas', [['ferraduras', 'tochas'], 'a'])).toThrow();
    expect(texto(cinzas, 'sec-in09-nome', ['a'])).toContain('Não devolve Wren');
    expect(jogar(cinzas, 'sec-in09-nome', ['a']).tendenciaSecundaria.poder).toBe(1);
    expect(texto(comFlags(antesDe('c11-konrad'), { burners_konrad: true }), 'c11-konrad', ['a'])).toContain('Osmund Kray');
    expect(texto(comFlags(antesDe('c11-godric'), { burners_survivors: true }), 'c11-godric', ['a'])).toContain('Sublinhado duas vezes');
    expect(texto(antesDe('c11-godric'), 'c11-godric', ['a'])).not.toContain('Sublinhado');
  });

  it('IN-07: três pistas e nenhum nome; levar o escriba a Konrad dá Poder e Konrad +2, e ele fala da carta no Cap. XI', () => {
    const e = depoisDasCinzas('A');
    const carta = jogar(e, 'sec-in07-carta', [['selo', 'cera']]);
    const konrad = jogar(carta, 'sec-in07-escriba', ['a']);
    expect(konrad.flags).toMatchObject({ in07_clues: 3, forger_konrad: true });
    expect(valorDaRelacao(konrad, 'konrad')).toBe(valorDaRelacao(e, 'konrad') + 2);
    expect(texto(carta, 'sec-in07-escriba', ['a'])).toContain('continua sem nome');
    expect(jogar(carta, 'sec-in07-escriba', ['b']).tendenciaSecundaria.laco).toBe(1);
    expect(texto(comFlags(antesDe('c11-konrad'), { forger_konrad: true }), 'c11-konrad', ['a'])).toContain('Eu marchei por ela');
  });

  it('HC-04: acalmar o cervo é luta na arena; levá-lo à floresta poupa e dá Laço; a isca custa três lanças', () => {
    const e = jogar(depoisDasCinzas('A'), 'sec-hc04-carrocas', [['arreios', 'rastros']]);
    expect(e.flags.hc04_clues).toBe(2);
    expect(e.verbetes).toContain('fera-queimada');
    const pendente = executarCena(CENAS_DA_HISTORIA_MAP['sec-hc04-cercado'], e, ['a']);
    expect(pendente.passos.some((p) => p.tipo === 'luta')).toBe(true);
    expect(pendente.pendente).toBe(true);
    const floresta = jogar(e, 'sec-hc04-cercado', ['a', 'lutou', 'b']);
    expect(floresta.flags.stag_led).toBe(true);
    expect(floresta.flags.eco_spared).toBe(((e.flags.eco_spared as number | undefined) ?? 0) + 1);
    expect(floresta.tendenciaSecundaria.laco).toBe(1);
    const isca = jogar(e, 'sec-hc04-cercado', ['b', 'c']);
    expect(isca.flags.stag_bait).toBe(true);
    expect(texto(e, 'sec-hc04-cercado', ['b', 'c'])).toContain('três lanças');
  });

  it('HC-05: matar o urso é luta na arena; o couro para o Império aparece no Cap. XI; poupar soma em eco_spared', () => {
    const e = jogar(depoisDasCinzas('A'), 'sec-hc05-contratos', []);
    expect(e.flags.hc05_clues).toBe(1);
    const pendente = executarCena(CENAS_DA_HISTORIA_MAP['sec-hc05-clareira'], e, ['a', 'a']);
    expect(pendente.passos.some((p) => p.tipo === 'luta')).toBe(true);
    const imperio = jogar(e, 'sec-hc05-clareira', ['a', 'a', 'lutou']);
    expect(imperio.flags).toMatchObject({ hc05_clues: 2, bear_empire: true });
    expect(imperio.tendenciaSecundaria.poder).toBe(1);
    expect(valorDaRelacao(imperio, 'konrad')).toBe(valorDaRelacao(e, 'konrad') + 2);
    const poupou = jogar(e, 'sec-hc05-clareira', ['b', 'd']);
    expect(poupou.flags.bear_spared).toBe(true);
    expect(poupou.flags.eco_spared).toBe(((e.flags.eco_spared as number | undefined) ?? 0) + 1);
    expect(texto(comFlags(antesDe('c11-konrad'), { bear_empire: true }), 'c11-konrad', ['a'])).toContain('já é estandarte');
    const semCorvin = { ...depoisDasCinzas('A'), mortos: [...depoisDasCinzas('A').mortos, 'corvin'] };
    expect(texto(semCorvin, 'sec-hc05-contratos', [])).toContain('Harlan Reed');
    expect(() => jogar(jogar(semCorvin, 'sec-hc05-contratos', []), 'sec-hc05-clareira', ['c', 'd'])).toThrow();
  });
});

describe('Modo História: missões secundárias (lote S9: EX-06, EX-07, EX-08, NA-11, NA-14)', () => {
  const situacao = (e: EstadoDaHistoria, codigo: string) => visaoDaHistoria(e).diario.find((d) => d.codigo === codigo)?.situacao;
  const comFlags = (e: EstadoDaHistoria, flags: Record<string, string | number | boolean>) => ({ ...e, flags: { ...e.flags, ...flags } });
  const depoisDasCinzas = (rota: 'A' | 'B') => {
    const r = rota === 'A' ? ROTEIRO_A10 : ROTEIRO_B10;
    return jogarLista(ateOCap10(rota), r.slice(0, r.findIndex(([c]) => c === 'c10-teodor')));
  };
  const antesDe = (id: string) => jogarLista(ateOCap11('A'), ROTEIRO_A11.slice(0, ROTEIRO_A11.findIndex(([c]) => c === id)));
  const comRelacao = (e: EstadoDaHistoria, npc: string, valor: number) => ({ ...e, relacoes: { ...e.relacoes, [npc]: { ...e.relacoes[npc], valor } } });
  const comPiers = (e: EstadoDaHistoria) => comRelacao(e, 'piers', 12);

  it('EX-06, EX-07 e NA-14 abrem depois das cinzas nas duas rotas; EX-08 pede a confiança de Piers; Kharven abre até o Cap. XII', () => {
    for (const c of ['EX-06', 'EX-07', 'EX-08', 'NA-14']) expect(situacao(ateOCap10('A'), c), c).toBeUndefined();
    for (const rota of ['A', 'B'] as const) {
      const e = depoisDasCinzas(rota);
      for (const c of ['EX-06', 'EX-07', 'NA-14']) expect(situacao(e, c), `${rota} ${c}`).toBe('disponivel');
      expect(situacao(comPiers(e), 'EX-08'), rota).toBe('disponivel');
      expect(situacao(comRelacao(e, 'piers', 5), 'EX-08'), rota).toBeUndefined();
      expect(visaoDaHistoria(e).localidades.find((l) => l.id === 'altos-de-kharven')?.aberta, rota).toBe(true);
    }
    expect(visaoDaHistoria(ateOCap10('A')).localidades.find((l) => l.id === 'altos-de-kharven')?.aberta ?? false).toBe(false);
    expect(visaoDaHistoria(ateOCap13('A')).localidades.find((l) => l.id === 'altos-de-kharven')?.aberta ?? false).toBe(false);
    expect(situacao(ateOCap13('A'), 'EX-07')).not.toBe('disponivel');
  });

  it('EX-06: duas descobertas; ficar dá Laço e o abrigo aparece a caminho de Orruveth; a lasca depende da amizade de Thalvar', () => {
    const e = depoisDasCinzas('A');
    const ficou = jogar(e, 'sec-ex06-escada', ['b', 'a']);
    expect(ficou.flags).toMatchObject({ ex06_found: 2, kharven_shelter: true });
    expect(ficou.tendenciaSecundaria.laco).toBe(1);
    expect(ficou.verbetes).toContain('ossos-de-kharven');
    expect(textosDaCena(e, 'sec-ex06-escada', ['b', 'a'])).toContain('É um dos que vigiaram antes');
    expect(textosDaCena(comFlags(e, { ex04_found: 1 }), 'sec-ex06-escada', ['b', 'a'])).toContain('um olho aberto sobre uma raiz');
    const amigo = comRelacao(e, 'thalvar', 20);
    const lasca = jogar(amigo, 'sec-ex06-escada', ['c', 'c']);
    expect(lasca.flags.kharven_bone).toBe(true);
    expect(valorDaRelacao(lasca, 'thalvar')).toBe(20 + 1 + 2);
    const frio = comRelacao(e, 'thalvar', 6);
    const ofendido = jogar(frio, 'sec-ex06-escada', ['a', 'c']);
    expect(ofendido.flags.kharven_bone).toBe(false);
    expect(valorDaRelacao(ofendido, 'thalvar')).toBe(4);
    const orr = jogar(ateOCap12('A'), 'c12-partida', ['b']);
    expect(textosDaCena(comFlags(orr, { kharven_shelter: true, kharven_bone: true }), 'c12-orruveth', ['a'])).toContain('Você o trouxe para casa');
    expect(textosDaCena(comFlags(orr, { kharven_shelter: true }), 'c12-orruveth', ['a'])).toContain('dentro das costelas');
    expect(textosDaCena(orr, 'c12-orruveth', ['a'])).not.toContain('costelas');
  });

  it('EX-07: três descobertas; copiar pede o caderno de Wren; na fogueira, "Seu Guarda" com Maren ou com Vesemir', () => {
    const e = depoisDasCinzas('B');
    const assinou = jogar(e, 'sec-ex07-mirante', ['a', 'b']);
    expect(assinou.flags).toMatchObject({ ex07_found: 3, ex07_wren_name: 'signed' });
    expect(assinou.tendenciaSecundaria.laco).toBe(1);
    expect(() => jogar(comFlags(e, { wren_notebook: false }), 'sec-ex07-mirante', ['a', 'c'])).toThrow();
    expect(jogar(comFlags(e, { wren_notebook: true }), 'sec-ex07-mirante', ['c', 'c']).flags.ex07_wren_name).toBe('copied');
    const ald = jogar(jogar(ateOCap12('A'), 'c12-partida', ['d']), 'c12-aldeias', []);
    expect(textosDaCena(comFlags(ald, { ex07_wren_name: 'signed' }), 'c12-fogueira', [])).toContain('O nome dela está lá, do lado do seu');
    expect(textosDaCena(comFlags(ald, { ex07_wren_name: 'left' }), 'c12-fogueira', [])).toContain('Também é um nome');
    expect(textosDaCena(ald, 'c12-fogueira', [])).not.toContain('Seu Guarda');
  });

  it('EX-08: os seis depósitos ou o mais fundo enchem a caravana; trazer a família põe Ivo nas aldeias', () => {
    const e = comPiers(depoisDasCinzas('A'));
    const seis = jogar(e, 'sec-ex08-rota', ['a', 'b']);
    expect(seis.flags).toMatchObject({ ex08_found: 3, salt_caches: 6, salt_caravan: true });
    expect(seis.tendenciaSecundaria.laco).toBe(1);
    expect(jogar(e, 'sec-ex08-rota', ['c', 'c']).flags).toMatchObject({ salt_caches: 3, salt_taken: true });
    const ald = jogar(ateOCap12('A'), 'c12-partida', ['d']);
    expect(textosDaCena(comFlags(ald, { salt_caches: 3, salt_caravan: true }), 'c12-aldeias', [])).toContain('Ivo e a família');
    expect(textosDaCena(comFlags(ald, { salt_caches: 3 }), 'c12-aldeias', [])).toContain('ninguém nela passa fome');
    expect(textosDaCena(comFlags(ald, { farmer_left: true, salt_caches: 6 }), 'c12-aldeias', [])).toContain('ninguém nela passa fome');
    expect(textosDaCena(ald, 'c12-aldeias', [])).not.toContain('sal');
  });

  it('NA-11: só na Rota A, entre Konrad e o cerco; Brenna lembra do pão na muralha', () => {
    const c11 = antesDe('c11-konrad');
    expect(situacao(c11, 'NA-11')).toBeUndefined();
    const vespera = jogar(c11, 'c11-konrad', ROTEIRO_A11.find(([c]) => c === 'c11-konrad')![1]);
    expect(situacao(vespera, 'NA-11')).toBe('disponivel');
    expect(situacao(ateOCap12('A'), 'NA-11')).not.toBe('disponivel');
    expect(situacao(ateOCap12('B'), 'NA-11')).toBeUndefined();
    const todos = jogar(vespera, 'sec-na11-pao', ['a', 'a']);
    expect(todos.flags.siege_morale).toBe('alto');
    expect(todos.tendenciaSecundaria.laco).toBe(1);
    expect(valorDaRelacao(todos, 'padeira')).toBe(12);
    expect(jogar(vespera, 'sec-na11-pao', ['b', 'c']).flags.siege_requisition).toBe(true);
    const cerco = antesDe('c11-cerco');
    expect(textosDaCena(comFlags(cerco, { siege_morale: 'alto' }), 'c11-cerco', ['lutou'])).toContain('Ninguém aqui está lutando com fome');
    expect(textosDaCena(comFlags(cerco, { siege_requisition: true }), 'c11-cerco', ['lutou'])).toContain('A farinha chegou ao quartel');
    expect(textosDaCena(cerco, 'c11-cerco', ['lutou'])).not.toContain('farinha');
  });

  it('NA-14: o testemunho pede Aurelian aliado e vira um cisma pequeno no epílogo', () => {
    const e = depoisDasCinzas('A');
    const fica = jogar(e, 'sec-na14-sino', ['c', 'a']);
    expect(fica.flags.sacristan_stays).toBe(true);
    expect(fica.tendenciaSecundaria.laco).toBe(1);
    expect(valorDaRelacao(fica, 'sacristao')).toBe(12);
    expect(() => jogar(comFlags(e, { aurelian_ally: false }), 'sec-na14-sino', ['a', 'b'])).toThrow();
    expect(jogar(comFlags(e, { aurelian_ally: true }), 'sec-na14-sino', ['a', 'b']).flags.sacristan_testimony).toBe(true);
    const antes = jogarLista(ateOCap15('A'), ROTEIRO_A15.slice(0, 2));
    const semTeodor = { ...antes, flags: { ...antes.flags, teodor_witness: false, aurelian_ally: true } };
    expect(textosDaCena(comFlags(semTeodor, { sacristan_testimony: true }), 'c15-epilogos', [])).toContain('Uma diocese pequena deixa de obedecer');
    expect(textosDaCena(semTeodor, 'c15-epilogos', [])).not.toContain('diocese');
  });
});

describe('Modo História: missões secundárias (lote S10: NA-12, NA-13, HC-06, IN-10, NA-15)', () => {
  const situacao = (e: EstadoDaHistoria, codigo: string) => visaoDaHistoria(e).diario.find((d) => d.codigo === codigo)?.situacao;
  const comFlags = (e: EstadoDaHistoria, flags: Record<string, string | number | boolean>) => ({ ...e, flags: { ...e.flags, ...flags } });
  const antesDe = (rota: 'A' | 'B', id: string) => {
    const r = rota === 'A' ? ROTEIRO_A11 : ROTEIRO_B11;
    return jogarLista(ateOCap11(rota), r.slice(0, r.findIndex(([c]) => c === id)));
  };
  const naEstrada = (caminho: 'a' | 'b' | 'c' | 'd') => jogar(ateOCap12('A'), 'c12-partida', [caminho]);

  it('NA-12 e NA-13 abrem depois da chamada dos nomes e fecham na partida; IN-10 e NA-15 vão até o Portão de Neve', () => {
    for (const rota of ['A', 'B'] as const) {
      expect(situacao(ateOCap11(rota), 'NA-12'), rota).toBeUndefined();
      const depois = antesDe(rota, rota === 'A' ? 'c11-edran' : ROTEIRO_B11[1][0]);
      for (const c of ['NA-12', 'NA-13']) expect(situacao(depois, c), `${rota} ${c}`).toBe('disponivel');
      expect(situacao(ateOCap12(rota), 'NA-13'), rota).toBe('disponivel');
    }
    const estrada = naEstrada('a');
    expect(situacao(estrada, 'NA-12')).not.toBe('disponivel');
    for (const c of ['IN-10', 'NA-15']) expect(situacao(estrada, c), c).toBe('disponivel');
    expect(situacao(estrada, 'HC-06')).toBeUndefined();
    expect(situacao(ateOCap13('A'), 'IN-10')).not.toBe('disponivel');
  });

  it('NA-12: o rito decide o Laço; o último nome vira voz na fogueira, gente na caravana e um nome no Anel', () => {
    const e = antesDe('A', 'c11-edran');
    const namar = jogar(e, 'sec-na12-funeral', ['a', 'b']);
    expect(namar.flags).toMatchObject({ funeral_namar: true, funeral_voice: true });
    expect(namar.tendenciaSecundaria.laco).toBe(1);
    const bencao = jogar(e, 'sec-na12-funeral', ['c', 'c']);
    expect(bencao.flags.funeral_church).toBe(true);
    expect(bencao.tendenciaSecundaria.laco).toBe(0);
    expect(textosDaCena(e, 'sec-na12-funeral', ['a', 'a'])).toContain('Edda, 6 anos');
    expect(textosDaCena(comFlags(e, {}), 'sec-na12-funeral', ['a', 'a'])).toContain('Um clérigo de passagem');
    const ald = jogar(naEstrada('d'), 'c12-aldeias', []);
    expect(textosDaCena(comFlags(naEstrada('d'), { funeral_voice: true }), 'c12-aldeias', [])).toContain('Brejo-Alto');
    expect(textosDaCena(naEstrada('d'), 'c12-aldeias', [])).not.toContain('Brejo-Alto');
    const imp = jogar(naEstrada('a'), 'c12-cassian', ['a']);
    expect(jogar(imp, 'c12-fogueira', []).flags.voices).toBe('poucas');
    expect(jogar(comFlags(imp, { funeral_voice: true }), 'c12-fogueira', []).flags.voices).toBe('algumas');
    expect(jogar(ald, 'c12-fogueira', []).flags.voices).toBe('muitas');
    const anel = jogarLista(ateOCap14('A'), ROTEIRO_A14.slice(0, ROTEIRO_A14.findIndex(([c]) => c === 'c14-anel')));
    expect(textosDaCena(comFlags(anel, { funeral_voice: true }), 'c14-anel', ['b'])).toContain('Edda');
    expect(textosDaCena(anel, 'c14-anel', ['b'])).not.toContain('Edda');
  });

  it('NA-13: o toque de Salgueira pede o NA-02; Tam na caravana fala na fogueira e é chamado no Anel', () => {
    const e = antesDe('B', ROTEIRO_B11[1][0]);
    const ancorado = jogar(e, 'sec-na13-menino', ['c', 'a']);
    expect(ancorado.flags.bellboy_anchored).toBe(true);
    expect(ancorado.tendenciaSecundaria.laco).toBe(1);
    expect(() => jogar(comFlags(e, { bell_pattern: false }), 'sec-na13-menino', ['a', 'd'])).toThrow();
    const calmo = jogar(comFlags(e, { bell_pattern: true }), 'sec-na13-menino', ['a', 'd']);
    expect(calmo.flags.bellboy_calmed).toBe(true);
    expect(jogar(e, 'sec-na13-menino', ['b', 'c']).flags.bellboy_nerys).toBe(true);
    expect(textosDaCena(e, 'sec-na13-menino', ['b', 'b'])).toContain('ninguém sabe dizer para onde');
    expect(textosDaCena(comFlags(e, { demonio_escapou: true }), 'sec-na13-menino', ['a', 'b'])).toContain('Hoje está mais alto');
    const imp = jogar(naEstrada('a'), 'c12-cassian', ['a']);
    expect(textosDaCena(comFlags(imp, { bellboy_anchored: true }), 'c12-fogueira', [])).toContain('Eu chamo de Aqui');
    const anel = jogarLista(ateOCap14('A'), ROTEIRO_A14.slice(0, ROTEIRO_A14.findIndex(([c]) => c === 'c14-anel')));
    expect(textosDaCena(comFlags(anel, { bellboy_anchored: true }), 'c14-anel', ['b'])).toContain('O nome dele volta');
  });

  it('HC-06: só nas Aldeias ou no Pântano; matar é luta na arena e as Morvárias lembram; atravessar poupa', () => {
    const ald = naEstrada('d');
    const pan = naEstrada('c');
    expect(situacao(ald, 'HC-06')).toBe('disponivel');
    expect(situacao(pan, 'HC-06')).toBe('disponivel');
    expect(situacao(jogar(pan, 'c12-morvarias', []), 'HC-06')).not.toBe('disponivel');
    expect(situacao(naEstrada('b'), 'HC-06')).toBeUndefined();
    const atravessou = jogar(ald, 'sec-hc06-gigante', ['a', 'a']);
    expect(atravessou.flags).toMatchObject({ hc06_clues: 2, giant_crossed: true });
    expect(atravessou.flags.eco_spared).toBe(((ald.flags.eco_spared as number | undefined) ?? 0) + 1);
    expect(atravessou.tendenciaSecundaria.laco).toBe(1);
    expect(atravessou.verbetes).toContain('gigante-de-lama');
    expect(jogar(ald, 'sec-hc06-gigante', ['b', 'b']).flags.giant_lanterns).toBe(true);
    expect(() => jogar(pan, 'sec-hc06-gigante', ['a', 'b'])).toThrow();
    const pendente = executarCena(CENAS_DA_HISTORIA_MAP['sec-hc06-gigante'], pan, ['c', 'c']);
    expect(pendente.passos.at(-1)).toMatchObject({ tipo: 'luta', inimigo: 'gigante-de-lama' });
    const morto = jogar(pan, 'sec-hc06-gigante', ['c', 'c', 'lutou']);
    expect(morto.flags.giant_killed).toBe(true);
    expect(morto.tendenciaSecundaria.laco).toBe(0);
    expect(textosDaCena(morto, 'c12-morvarias', [])).toContain('Ele era nosso.');
    expect(textosDaCena(pan, 'c12-morvarias', [])).not.toContain('Ele era nosso.');
  });

  it('IN-10: três pistas; copiar os nomes abre uma opção na congregação; seguir a trilha os alcança antes da subida', () => {
    const e = naEstrada('a');
    const copiou = jogar(e, 'sec-in10-caravana', [['xicaras', 'pegadas'], 'a', 'b']);
    expect(copiou.flags).toMatchObject({ in10_clues: 3, caravan_names: true, caravan_followed: true });
    expect(copiou.tendenciaSecundaria.laco).toBe(1);
    expect(jogar(e, 'sec-in10-caravana', [['xicaras', 'arreios'], 'c', 'd']).flags).toMatchObject({ in10_clues: 2, caravan_left: true });
    const antes = jogarLista(ateOCap13('A'), ROTEIRO_A13.slice(0, ROTEIRO_A13.findIndex(([c]) => c === 'c13-congregacao')));
    expect(() => jogar(antes, 'c13-congregacao', ['lutou', 'd'])).toThrow();
    const nomes = jogar(comFlags(antes, { caravan_names: true }), 'c13-congregacao', ['lutou', 'd']);
    expect(nomes.flags.congregacao).toBe('conhecidos');
    expect(textosDaCena(comFlags(antes, { caravan_names: true }), 'c13-congregacao', ['lutou', 'd'])).toContain('Os gêmeos Haas');
    expect(textosDaCena(comFlags(antes, { caravan_followed: true }), 'c13-congregacao', ['lutou', 'a'])).toContain('chega antes que subam');
  });

  it('NA-15: a linha do livro vira uma carta no epílogo', () => {
    const e = naEstrada('b');
    expect(jogar(e, 'sec-na15-estalagem', ['a', 'b']).flags.inn_blank).toBe(true);
    expect(jogar(e, 'sec-na15-estalagem', ['a', 'b']).tendenciaSecundaria.laco).toBe(1);
    const leu = jogar(e, 'sec-na15-estalagem', ['c', 'c']);
    expect(leu.flags.inn_chosen).toBe(true);
    expect(valorDaRelacao(leu, 'estalajadeira')).toBe(8);
    const antes = jogarLista(ateOCap15('A'), ROTEIRO_A15.slice(0, 2));
    expect(textosDaCena(comFlags(antes, { inn_blank: true }), 'c15-epilogos', [])).toContain('uma linha em branco');
    expect(textosDaCena(comFlags(antes, { inn_name: true }), 'c15-epilogos', [])).toContain('um dos nomes que lhe deram');
    expect(textosDaCena(antes, 'c15-epilogos', [])).not.toContain('estalagem');
  });
});

describe('Modo História: missões secundárias (lote S11: HC-07, EX-09, EX-10, EX-11, NA-16)', () => {
  const situacao = (e: EstadoDaHistoria, codigo: string) => visaoDaHistoria(e).diario.find((d) => d.codigo === codigo)?.situacao;
  const comFlags = (e: EstadoDaHistoria, flags: Record<string, string | number | boolean>) => ({ ...e, flags: { ...e.flags, ...flags } });
  // Rota A segue pela Rota dos Dragões; Rota B, pelo Pântano
  const depoisDoLamento = (rota: 'A' | 'B') => jogar(ateOCap13(rota), 'c13-lamento', ['a']);
  const naEstrada = (caminho: string) => comFlags(depoisDoLamento('A'), { caminho });
  const palavras = (rota: 'A' | 'B') => jogarLista(ateOCap14(rota), (rota === 'A' ? ROTEIRO_A14 : ROTEIRO_B14).slice(0, 1));
  const anel = () => jogarLista(ateOCap14('A'), ROTEIRO_A14.slice(0, ROTEIRO_A14.findIndex(([c]) => c === 'c14-anel')));

  it('abrem depois do lamento, cada uma na sua estrada, e fecham na pira; a EX-11 vai até o Anel', () => {
    expect(situacao(ateOCap13('A'), 'EX-11')).toBeUndefined();
    const dragoes = depoisDoLamento('A');
    expect(dragoes.flags.caminho).toBe('dragoes');
    for (const c of ['HC-07', 'EX-09', 'EX-11']) expect(situacao(dragoes, c), c).toBe('disponivel');
    for (const c of ['EX-10', 'NA-16']) expect(situacao(dragoes, c), c).toBeUndefined();
    const imperial = naEstrada('imperial');
    for (const c of ['HC-07', 'EX-10']) expect(situacao(imperial, c), c).toBe('disponivel');
    expect(situacao(imperial, 'EX-09')).toBeUndefined();
    expect(situacao(naEstrada('aldeias'), 'EX-09')).toBe('disponivel');
    expect(situacao(depoisDoLamento('B'), 'HC-07')).toBeUndefined();
    const pira = palavras('A');
    expect(situacao(pira, 'HC-07')).not.toBe('disponivel');
    expect(situacao(pira, 'EX-11')).toBe('disponivel');
    expect(situacao(jogar(anel(), 'c14-anel', ['b']), 'EX-11')).not.toBe('disponivel');
    const ponto = visaoDaHistoria(dragoes).localidades.find((l) => l.id === 'montanhas-de-althor')!.pontos;
    expect(ponto.find((p) => p.id === 'cascos-na-neve')?.cena?.id).toBe('sec-hc07-cabra');
    expect(ponto.find((p) => p.id === 'torre-de-sinais')).toBeUndefined();
  });

  it('HC-07: entregar a cabra é luta na arena; afugentar ou esconder poupa; Orruveth lembra na subida', () => {
    const e = depoisDoLamento('A');
    const pendente = executarCena(CENAS_DA_HISTORIA_MAP['sec-hc07-cabra'], e, ['c', 'a']);
    expect(pendente.passos.at(-1)).toMatchObject({ tipo: 'luta', inimigo: 'cabra-de-pedra' });
    const cacada = jogar(e, 'sec-hc07-cabra', ['c', 'a', 'lutou']);
    expect(cacada.flags).toMatchObject({ hc07_clues: 2, goat_hunted: true });
    expect(cacada.tendenciaSecundaria.poder).toBe(1);
    expect(cacada.verbetes).toContain('cabra-de-pedra');
    const poupou = jogar(e, 'sec-hc07-cabra', ['b', 'c']);
    expect(poupou.flags).toMatchObject({ hc07_clues: 1, goat_hidden: true });
    expect(poupou.flags.eco_spared).toBe(((e.flags.eco_spared as number | undefined) ?? 0) + 1);
    expect(valorDaRelacao(poupou, 'orruveth')).toBe(valorDaRelacao(e, 'orruveth') + 1);
    expect(() => jogar(e, 'sec-hc07-cabra', ['a', 'b'])).toThrow();
    const imp = naEstrada('imperial');
    expect(valorDaRelacao(jogar(imp, 'sec-hc07-cabra', ['a', 'b']), 'cassian')).toBe(valorDaRelacao(imp, 'cassian'));
    const p = palavras('A');
    expect(textosDaCena(comFlags(p, { goat_driven: true }), 'c14-palavras', [])).toContain('obrigado');
    expect(textosDaCena(comFlags(p, { goat_hunted: true }), 'c14-palavras', [])).toContain('vira as costas');
    expect(textosDaCena(p, 'c14-palavras', [])).not.toContain('obrigado');
  });

  it('EX-09: três descobertas; a amostra dá Saber só na Rota A e ofende Orruveth; o descanso aparece na subida', () => {
    const e = depoisDoLamento('A');
    const amostra = jogar(e, 'sec-ex09-raizes', ['c', 'b']);
    expect(amostra.flags).toMatchObject({ ex09_found: 3, roots_sample: true });
    expect(amostra.tendenciaSecundaria.saber).toBe(1);
    expect(valorDaRelacao(amostra, 'orruveth')).toBe(valorDaRelacao(e, 'orruveth') - 2);
    expect(amostra.verbetes).toContain('raizes-expostas');
    const b = { ...naEstrada('aldeias'), rota: 'B' as const };
    expect(jogar(b, 'sec-ex09-raizes', ['d', 'b']).tendenciaSecundaria.saber).toBe(b.tendenciaSecundaria.saber);
    expect(jogar(e, 'sec-ex09-raizes', ['a', 'a']).flags.roots_rest).toBe(true);
    expect(textosDaCena(comFlags(palavras('A'), { roots_rest: true }), 'c14-palavras', [])).toContain('olhos limpos');
    expect(textosDaCena(e, 'sec-ex09-raizes', ['a', 'c'])).toContain('primeiro vigia segurou o selo');
  });

  it('EX-10: o sinaleiro e o último sinal de Reth; o livro vai a quem o Guardião escolher', () => {
    const e = naEstrada('imperial');
    const kept = jogar(e, 'sec-ex10-torre', ['c', 'a']);
    expect(kept.flags).toMatchObject({ ex10_found: 3, tower_kept: true });
    expect(kept.tendenciaSecundaria.laco).toBe(1);
    expect(valorDaRelacao(kept, 'sinaleiro')).toBe(12);
    expect(kept.verbetes).toContain('ultimo-sinal-de-reth');
    expect(jogar(e, 'sec-ex10-torre', ['a', 'b']).tendenciaSecundaria.poder).toBe(1);
    expect(jogar(e, 'sec-ex10-torre', ['b', 'c']).flags.tower_south).toBe(true);
    expect(textosDaCena(e, 'sec-ex10-torre', ['a', 'd'])).toContain('Trazem clérigos.');
    const p = palavras('A');
    const comTorre = { ...comFlags(p, { tower_kept: true }), vistas: [...p.vistas, 'sec-ex10-torre'] };
    expect(textosDaCena(comTorre, 'c14-palavras', [])).toContain('Eu mandei o aviso. Ninguém respondeu.');
    expect(textosDaCena(comTorre, 'c14-palavras', [])).toContain('Desta vez alguém vai responder');
    expect(textosDaCena(p, 'c14-palavras', [])).not.toContain('Eu mandei o aviso');
  });

  it('EX-11: o sonho dos nomes; dormir ao lado da fonte firma a resposta no Anel', () => {
    const e = depoisDoLamento('B');
    const dormiu = jogar(e, 'sec-ex11-fonte', ['b', 'a']);
    expect(dormiu.flags).toMatchObject({ ex11_found: 3, fount_rested: true });
    expect(dormiu.tendenciaSecundaria.laco).toBe(1);
    expect(dormiu.verbetes).toContain('fonte-que-nao-congela');
    expect(jogar(e, 'sec-ex11-fonte', ['a', 'b']).flags.fount_drunk).toBe(true);
    expect(textosDaCena(e, 'sec-ex11-fonte', ['a', 'c'])).toMatch(/E, por último, baixinho, "[^{]+\."/);
    const a = anel();
    expect(textosDaCena(comFlags(a, { fount_rested: true }), 'c14-anel', ['b'])).toContain('não acha onde se agarrar');
    expect(textosDaCena(comFlags(a, { fount_drunk: true }), 'c14-anel', ['b'])).toContain('O sono');
    expect(textosDaCena(a, 'c14-anel', ['b'])).not.toContain('água que não gelava');
  });

  it('NA-16: pede Bram, a lanterna das Morvárias ou a da gruta; a lanterna brilha no Anel e em Namar', () => {
    expect(situacao(naEstrada('aldeias'), 'NA-16')).toBe('disponivel');
    expect(situacao(comFlags(depoisDoLamento('B'), { morvaria_debt: true }), 'NA-16')).toBe('disponivel');
    expect(situacao(comFlags(depoisDoLamento('A'), { gruta_lantern: true }), 'NA-16')).toBe('disponivel');
    const e = naEstrada('aldeias');
    const wren = jogar(e, 'sec-na16-lanternas', ['a']);
    expect(wren.flags.lantern_wren).toBe(true);
    expect(wren.tendenciaSecundaria.laco).toBe(1);
    const ninguem = jogar(e, 'sec-na16-lanternas', ['d']);
    expect(ninguem.flags.lantern_none).toBe(true);
    expect(ninguem.tendenciaSecundaria.laco).toBe(0);
    expect(textosDaCena(e, 'sec-na16-lanternas', ['c'])).toContain('a lanterna na água');
    expect(textosDaCena(comFlags(anel(), { lantern_none: true }), 'c14-anel', ['b'])).toContain('as lanternas do pinheiro');
    expect(textosDaCena(anel(), 'c14-anel', ['b'])).not.toContain('lanternas do pinheiro');
    const antes = jogarLista(ateOCap15('A'), ROTEIRO_A15.slice(0, 2));
    expect(textosDaCena(comFlags(antes, { lantern_wren: true }), 'c15-epilogos', [])).toContain('na altura de uma criança');
    expect(textosDaCena(antes, 'c15-epilogos', [])).not.toContain('lanterna desce o rio');
  });
});
