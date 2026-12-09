// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { resolverCombate, type Combatente, type ResultadoCombate } from '@/game/combat';
import { prepararLuta, resolverCombateComModificadores, type ModificadoresDeLuta } from '@/game/modificadoresDeLuta';
import { AFIXOS, AFIXOS_IDS, aplicarAfixos, ehAfixo } from '@/rules/afixos';
import { MONSTERS_MAP } from '@/rules/monsters';

const monstro = MONSTERS_MAP['rato-da-peste'];

const ficha = (classeId: string, extras: Partial<Combatente> = {}): Combatente => ({
  nome: `Heroi-${classeId}`,
  hp: 600,
  hpMax: 600,
  sobreescudo: 0,
  atributos: { vigor: 30, sorte: 0, forca: 40, vitalidade: 10, arcano: 20, inteligencia: 40, agilidade: 20 },
  racaId: 'humano',
  classeId,
  nivel: 30,
  ouro: 0,
  ...extras,
});

const danoDoLado = (r: ResultadoCombate, atacante: string, rodadas = 1) =>
  r.logTurnos.slice(0, rodadas).flatMap((t) => t.ataques).filter((a) => a.atacante === atacante).reduce((s, a) => s + a.danoBruto, 0);

describe('Modificadores de luta (Fundação do Grau 2)', () => {
  it('sem modificadores: devolve os mesmos objetos e a luta é idêntica à de sempre', () => {
    const p = ficha('barbaro');
    const opcoes = {};
    for (const mods of [undefined, {}, { afixos: [] }] as (ModificadoresDeLuta | undefined)[]) {
      const l = prepararLuta(p, monstro, mods, opcoes);
      expect(l.personagem).toBe(p);
      expect(l.monstro).toBe(monstro);
      expect(l.opcoes).toBe(opcoes);
    }
    expect(resolverCombateComModificadores(p, monstro, 7)).toEqual(resolverCombate(p, monstro, 7));
  });

  it('nunca altera a ficha nem o monstro recebidos', () => {
    const p = ficha('feiticeiro');
    const antes = JSON.stringify([p, monstro]);
    prepararLuta(p, monstro, {
      afixos: ['glacial', 'implacavel'],
      agilidadePercentual: -30,
      danoFisicoPercentual: { personagem: 10, monstro: 30 },
      danoMagicoPercentual: { personagem: -50, monstro: -50 },
      semCriticos: true,
      elementosDoMonstro: ['fogo', 'vento'],
    });
    expect(JSON.stringify([p, monstro])).toBe(antes);
  });

  it('sem críticos: ninguém acerta crítico, mesmo com 100 pontos de chance', () => {
    const equipamento = { bonusDanoFisicoPercentual: 0, bonusDanoMagicoPercentual: 0, bonusChanceCriticoPontos: 100, bonusChanceEfeitosPontos: 0, statusArma: [], elementosArma: [] };
    const p = ficha('barbaro', { equipamento });
    const criticos = (r: ResultadoCombate) => r.logTurnos.flatMap((t) => t.ataques).reduce((s, a) => s + (a.golpesCriticos ?? 0), 0);
    expect(criticos(resolverCombate(p, monstro, 11))).toBeGreaterThan(0);
    expect(criticos(resolverCombateComModificadores(p, monstro, 11, { semCriticos: true }))).toBe(0);
  });

  it('dano mágico −50% do personagem: o Feiticeiro causa bem menos dano; o físico não muda', () => {
    const p = ficha('feiticeiro');
    const normal = danoDoLado(resolverCombate(p, monstro, 3), p.nome);
    const cortado = danoDoLado(resolverCombateComModificadores(p, monstro, 3, { danoMagicoPercentual: { personagem: -50 } }), p.nome);
    expect(normal).toBeGreaterThan(0);
    expect(cortado).toBeLessThan(normal * 0.75);
    const b = ficha('barbaro');
    expect(danoDoLado(resolverCombateComModificadores(b, monstro, 3, { danoMagicoPercentual: { personagem: -50 } }), b.nome)).toBe(
      danoDoLado(resolverCombate(b, monstro, 3), b.nome)
    );
  });

  it('dano físico +50% do monstro: o monstro bate mais forte; o do personagem não muda', () => {
    const p = ficha('cavaleiro');
    const duro = { ...monstro, hp: 5000 }; // aguenta várias rodadas, para o monstro agir
    const normal = resolverCombate(p, duro, 5);
    const forte = resolverCombateComModificadores(p, duro, 5, { danoFisicoPercentual: { monstro: 50 } });
    expect(danoDoLado(normal, duro.nome, 3)).toBeGreaterThan(0);
    expect(danoDoLado(forte, duro.nome, 3)).toBeGreaterThan(danoDoLado(normal, duro.nome, 3));
    expect(danoDoLado(forte, p.nome, 1)).toBe(danoDoLado(normal, p.nome, 1));
  });

  it('agilidade dos dois lados em %, sem passar de zero', () => {
    const p = ficha('bandido');
    const l = prepararLuta(p, monstro, { agilidadePercentual: -30 });
    expect(l.personagem.atributos.agilidade).toBe(14);
    expect(l.monstro.atributos.agilidade).toBe(Math.round(monstro.atributos.agilidade * 0.7));
    expect(prepararLuta(p, monstro, { agilidadePercentual: -100 }).personagem.atributos.agilidade).toBe(0);
    expect(prepararLuta(p, monstro, { agilidadePercentual: -300 }).personagem.atributos.agilidade).toBe(0);
  });

  it('elementos do monstro: 1 fixo ou 2 alternados', () => {
    const um = prepararLuta(ficha('barbaro'), { ...monstro, elementoAlternado: 'terra' }, { elementosDoMonstro: ['gelo'] });
    expect(um.monstro.elementoAtaque).toBe('gelo');
    expect(um.monstro.elementoAlternado).toBeUndefined();
    const dois = prepararLuta(ficha('barbaro'), monstro, { elementosDoMonstro: ['fogo', 'vento'] });
    expect([dois.monstro.elementoAtaque, dois.monstro.elementoAlternado]).toEqual(['fogo', 'vento']);
  });

  it('cada afixo muda o monstro do jeito que o card promete', () => {
    expect(AFIXOS_IDS).toHaveLength(6);
    expect(aplicarAfixos(monstro, ['enfurecido']).enfurecido).toBe(true);
    expect(aplicarAfixos(monstro, ['blindado']).blindado).toBe(true);
    expect(aplicarAfixos(monstro, ['venenoso']).efeitosAplicados).toContain('veneno');
    const glacial = aplicarAfixos(monstro, ['glacial']);
    expect(glacial.elementoAtaque).toBe('gelo');
    expect(glacial.efeitosAplicados).toContain('congelamento');
    expect(glacial.danoElementalPercentual).toBe((monstro.danoElementalPercentual ?? 0) + 25);
    expect(aplicarAfixos(monstro, ['implacavel']).passivas?.furia).toEqual({ percentualPorAcumulo: 4, maximoAcumulos: 8 });
    expect(aplicarAfixos(monstro, ['rochoso']).passivas?.reducaoDanoFisicoPercentual).toBe(20);
    expect(aplicarAfixos(monstro, undefined)).toBe(monstro);
    expect(aplicarAfixos(monstro, [])).toBe(monstro);
    for (const id of AFIXOS_IDS) {
      expect(AFIXOS[id].id).toBe(id);
      expect(AFIXOS[id].descricao.length).toBeGreaterThan(10);
      expect(ehAfixo(id)).toBe(true);
    }
    expect(ehAfixo('espelhado')).toBe(false);
  });

  it('o afixo não duplica um status que o monstro já aplica, e os afixos se somam', () => {
    const veneno = { ...monstro, efeitosAplicados: ['veneno' as const] };
    expect(aplicarAfixos(veneno, ['venenoso']).efeitosAplicados).toEqual(['veneno']);
    const duplo = aplicarAfixos(monstro, ['implacavel', 'rochoso']);
    expect(duplo.passivas?.furia).toBeDefined();
    expect(duplo.passivas?.reducaoDanoFisicoPercentual).toBe(20);
  });

  it('afixos mudam a luta e continuam determinísticos', () => {
    const p = ficha('cavaleiro');
    for (const id of AFIXOS_IDS) {
      const a = resolverCombateComModificadores(p, monstro, 21, { afixos: [id] });
      const b = resolverCombateComModificadores(p, monstro, 21, { afixos: [id] });
      expect(a).toEqual(b);
    }
    const base = resolverCombate(p, monstro, 21);
    const implacavel = resolverCombateComModificadores(p, monstro, 21, { afixos: ['implacavel'] });
    expect(danoDoLado(implacavel, monstro.nome, 99)).toBeGreaterThanOrEqual(danoDoLado(base, monstro.nome, 99));
  });
});
