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

  it('depois da despedida da rota, a história "continua em breve"', () => {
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
    expect(visaoDaHistoria(e).continuaEmBreve).toBe(true);
  });
});
