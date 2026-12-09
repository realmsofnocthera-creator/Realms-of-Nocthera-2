// @vitest-environment node
import { describe, expect, it } from 'vitest';
import type { Combatente } from '@/game/combat';
import { comCartasDoPoco, hpMaxComCartas, inimigoDoPoco, MENSAGEM_DO_POCO, novaCorridaDoPoco, ofertaDoInimigo, passoDoPoco, registrarMelhorDoDia, type LutadorDoPoco } from '@/game/poco';
import { RODADAS_DO_POCO } from '@/rules/poco';

const DIA = '2026-12-07';
const base = { nome: 'T', hp: 1000, hpMax: 1000, sobreescudo: 100, atributos: { vigor: 1, sorte: 0, forca: 10, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 100 }, classeId: 'barbaro', nivel: 60, ouro: 0, mitigacao: 0 } as unknown as Combatente;
const vence = (rodadas: number, hpFinal = 500): LutadorDoPoco => () => ({ venceu: true, hpFinal, rodadas });
const perde: LutadorDoPoco = () => ({ venceu: false, hpFinal: 0, rodadas: 5 });

describe('cartas no combatente', () => {
  it('sem cartas devolve o mesmo combatente', () => {
    expect(comCartasDoPoco(base, [])).toBe(base);
  });
  it('Fúria soma dano da família da classe; Olho de Águia soma crítico', () => {
    const c = comCartasDoPoco(base, ['furia', 'furia', 'olho-de-aguia']);
    expect(c.equipamento?.bonusDanoFisicoPercentual).toBe(60);
    expect(c.equipamento?.bonusDanoMagicoPercentual).toBe(0);
    expect(c.equipamento?.bonusChanceCriticoPontos).toBe(30);
    const m = comCartasDoPoco({ ...base, classeId: 'feiticeiro' }, ['furia']);
    expect(m.equipamento?.bonusDanoMagicoPercentual).toBe(30);
  });
  it('Vitalidade, Pressa e Escudo Vivo mexem em HP, Agilidade e Sobreescudo; o original não muda', () => {
    const c = comCartasDoPoco(base, ['vitalidade', 'pressa', 'escudo-vivo']);
    expect(c.hpMax).toBe(1250);
    expect(c.atributos.agilidade).toBe(110);
    expect(c.sobreescudo).toBe(100 + 125);
    expect(base.hpMax).toBe(1000);
    expect(hpMaxComCartas(1000, ['vitalidade', 'vitalidade'])).toBe(1500);
  });
  it('as cartas de motor entram em habilidadesArmadura com o prefixo do bônus', () => {
    const h = comCartasDoPoco(base, ['golpe-letal', 'couraca', 'sede', 'eco-elemental', 'perfuracao']).equipamento?.habilidadesArmadura ?? {};
    expect(h['bonus:dano-critico']).toBe(40);
    expect(h['bonus:reducao-de-dano-fisico']).toBe(15);
    expect(h['bonus:reducao-de-dano-magico']).toBe(15);
    expect(h['bonus:roubo-de-vida']).toBe(5);
    expect(h['bonus:dano-elemental']).toBe(30);
    expect(h['bonus:penetracao-de-defesa']).toBe(15);
  });
});

describe('o dia fixa inimigos e ofertas', () => {
  it('o inimigo e a oferta são os mesmos para todos no mesmo dia, e ficam mais fortes', () => {
    expect(inimigoDoPoco(DIA, 3)).toEqual(inimigoDoPoco(DIA, 3));
    expect(ofertaDoInimigo(DIA, 2)).toEqual(ofertaDoInimigo(DIA, 2));
    expect(inimigoDoPoco(DIA, 20).hp).toBeGreaterThan(inimigoDoPoco(DIA, 0).hp * 0.5);
  });
});

describe('a corrida', () => {
  it('vencer dá uma oferta de 3 cartas; escolher volta para a luta e soma a carta', () => {
    let e = novaCorridaDoPoco(DIA, 1000);
    const p = passoDoPoco(e, { tipo: 'lutar' }, vence(3), 1);
    e = p.estado;
    expect(e.fase).toBe('carta');
    expect(e.inimigos).toBe(1);
    expect(e.rodadasUsadas).toBe(3);
    expect(e.oferta).toHaveLength(3);
    expect(e.hp).toBe(500);
    expect(() => passoDoPoco(e, { tipo: 'lutar' }, vence(1), 1)).toThrow(MENSAGEM_DO_POCO.acaoInvalida);
    expect(() => passoDoPoco(e, { tipo: 'carta', indice: 3 }, vence(1), 1)).toThrow(MENSAGEM_DO_POCO.acaoInvalida);
    const carta = e.oferta[1];
    e = passoDoPoco(e, { tipo: 'carta', indice: 1 }, vence(1), 1).estado;
    expect(e.fase).toBe('luta');
    expect(e.cartas).toEqual([carta]);
    expect(e.oferta).toEqual([]);
  });

  it('Vitalidade escolhida cura o aumento do HP máximo', () => {
    const e = { ...novaCorridaDoPoco(DIA, 1000), fase: 'carta' as const, hp: 400, oferta: ['vitalidade', 'furia', 'sede'] as never };
    expect(passoDoPoco(e, { tipo: 'carta', indice: 0 }, vence(1), 1).estado.hp).toBe(650);
  });

  it('perder acaba a corrida e a pontuação fica', () => {
    const p = passoDoPoco({ ...novaCorridaDoPoco(DIA, 1000), inimigos: 4 }, { tipo: 'lutar' }, perde, 1);
    expect(p.estado.fase).toBe('fim');
    expect(p.estado.motivo).toBe('derrota');
    expect(p.estado.inimigos).toBe(4);
    expect(() => passoDoPoco(p.estado, { tipo: 'lutar' }, perde, 1)).toThrow(MENSAGEM_DO_POCO.semCorrida);
  });

  it('quem cai no 1º inimigo vê quantas rodadas a luta durou; o ranking continua só com as lutas vencidas (BUG-POCO-01)', () => {
    const p = passoDoPoco(novaCorridaDoPoco(DIA, 1000), { tipo: 'lutar' }, perde, 1);
    expect(p.estado.inimigos).toBe(0);
    expect(p.estado.rodadasUsadas).toBe(0);
    expect(p.estado.rodadasDaUltimaLuta).toBe(5);
    const estourou = passoDoPoco({ ...novaCorridaDoPoco(DIA, 1000), rodadasUsadas: RODADAS_DO_POCO - 2, inimigos: 7 }, { tipo: 'lutar' }, vence(3), 1);
    expect(estourou.estado.rodadasDaUltimaLuta).toBe(3);
    expect(estourou.estado.rodadasUsadas).toBe(RODADAS_DO_POCO - 2);
  });

  it('a luta que estoura o orçamento de rodadas não conta', () => {
    const e = { ...novaCorridaDoPoco(DIA, 1000), rodadasUsadas: RODADAS_DO_POCO - 2, inimigos: 7 };
    const p = passoDoPoco(e, { tipo: 'lutar' }, vence(3), 1);
    expect(p.estado.motivo).toBe('rodadas');
    expect(p.estado.inimigos).toBe(7);
  });

  it('Fôlego aumenta o orçamento e Segunda Chance revive uma vez', () => {
    const comFolego = { ...novaCorridaDoPoco(DIA, 1000), rodadasUsadas: RODADAS_DO_POCO - 2, cartas: ['folego' as const] };
    expect(passoDoPoco(comFolego, { tipo: 'lutar' }, vence(3), 1).estado.inimigos).toBe(1);
    let chamadas = 0;
    const lutador: LutadorDoPoco = (_m, hp) => (++chamadas === 1 ? { venceu: false, hpFinal: 0, rodadas: 2 } : { venceu: true, hpFinal: hp, rodadas: 2 });
    const e = { ...novaCorridaDoPoco(DIA, 1000), cartas: ['segunda-chance' as const] };
    const p = passoDoPoco(e, { tipo: 'lutar' }, lutador, 1);
    expect(p.estado.reviveu).toBe(true);
    expect(p.estado.inimigos).toBe(1);
    expect(p.estado.hp).toBe(300);
    // não revive duas vezes
    expect(passoDoPoco({ ...e, reviveu: true }, { tipo: 'lutar' }, perde, 1).estado.motivo).toBe('derrota');
  });

  it('com 15 cartas não há mais oferta; desistir acaba a corrida', () => {
    const e = { ...novaCorridaDoPoco(DIA, 1000), cartas: Array(15).fill('furia') };
    const p = passoDoPoco(e, { tipo: 'lutar' }, vence(1), 1);
    expect(p.estado.fase).toBe('luta');
    expect(passoDoPoco(e, { tipo: 'desistir' }, vence(1), 1).estado.motivo).toBe('desistiu');
  });
});

describe('o melhor do dia', () => {
  const agora = new Date('2026-12-07T15:00:00Z');
  const reg = { dia: DIA, corridas: 1 };
  it('mais inimigos vence; empate, menos rodadas; pior não substitui', () => {
    const a = registrarMelhorDoDia(reg, { ...novaCorridaDoPoco(DIA, 1), inimigos: 10, rodadasUsadas: 30 }, agora)!;
    expect(a.inimigos).toBe(10);
    expect(registrarMelhorDoDia({ ...reg, melhor: a }, { ...novaCorridaDoPoco(DIA, 1), inimigos: 10, rodadasUsadas: 25 }, agora)!.rodadas).toBe(25);
    expect(registrarMelhorDoDia({ ...reg, melhor: a }, { ...novaCorridaDoPoco(DIA, 1), inimigos: 9, rodadasUsadas: 5 }, agora)).toBe(a);
    expect(registrarMelhorDoDia({ ...reg, melhor: a }, { ...novaCorridaDoPoco(DIA, 1), inimigos: 10, rodadasUsadas: 30 }, agora)).toBe(a);
  });
});
