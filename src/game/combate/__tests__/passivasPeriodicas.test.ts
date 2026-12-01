import { describe, it, expect } from 'vitest';
import { estadoInicialDasPassivas, resolverPassivasPeriodicas, temPassivasPeriodicas, type ContextoDaRodada } from '@/game/combate/passivasPeriodicas';
import { idDaPassiva } from '@/rules/bonusDeConjunto';
import { Combatente, resolverCombate, resolverCombateEmGrupo, resolverCombatePvp } from '@/game/combat';
import { MONSTROS_CACADA_MAP } from '@/rules/cacada';

/** Passivas periódicas do conjunto Divino (propostas de 01/12/2026, a confirmar). */
const rodada = (n: number, extra: Partial<ContextoDaRodada> = {}): ContextoDaRodada => ({
  rodada: n, golpesDados: 2, danoDado: 1000, golpesRecebidos: [], sorteio: () => 0, ...extra,
});
const seis = (c: string) => idDaPassiva(c, 6);

describe('Passivas periódicas do conjunto Divino', () => {
  it('a cada N rodadas: só dispara na rodada certa, com dano extra sobre o golpe médio (Seis Asas: 4 rodadas, 60%)', () => {
    const h = { [seis('seraphyel-divino')]: 1 };
    const estado = estadoInicialDasPassivas();
    expect([1, 2, 3, 5].map((n) => resolverPassivasPeriodicas(h, estado, rodada(n)).danoExtra)).toEqual([0, 0, 0, 0]);
    expect(resolverPassivasPeriodicas(h, estado, rodada(4)).danoExtra).toBe(300); // golpe médio 500 × 60%
    expect(resolverPassivasPeriodicas(h, estado, rodada(8)).danoExtra).toBe(300);
  });

  it('a cada N golpes dados: conta os golpes entre as rodadas (Hino Penetrante: 3 golpes, 25%)', () => {
    const h = { [idDaPassiva('seraphyel-divino', 5)]: 1 };
    const estado = estadoInicialDasPassivas();
    // 2 golpes na 1ª rodada: ainda não; mais 2 na 2ª: 4 golpes, um disparo (sobra 1); mais 2: 3 golpes, outro disparo
    expect(resolverPassivasPeriodicas(h, estado, rodada(1)).danoExtra).toBe(0);
    expect(resolverPassivasPeriodicas(h, estado, rodada(2)).danoExtra).toBe(125);
    expect(resolverPassivasPeriodicas(h, estado, rodada(3)).danoExtra).toBe(125);
  });

  it('cura, Sobreescudo e status: Cobrança Eterna cura, Forja dos Deuses dá Sobreescudo e Maré Sem Fundo aplica Paralisia garantida', () => {
    const cobranca = resolverPassivasPeriodicas({ [seis('morgaroth-divino')]: 1 }, estadoInicialDasPassivas(), rodada(4));
    expect(cobranca.danoExtra).toBe(900); // 3 golpes de 60% sobre 500
    expect(cobranca.hpRecuperado).toBe(135); // 15%
    expect(resolverPassivasPeriodicas({ [seis('kragmoor-divino')]: 1 }, estadoInicialDasPassivas(), rodada(4)).sobreescudoPercentualHp).toBe(12);
    expect(resolverPassivasPeriodicas({ [seis('thyrmakar-divino')]: 1 }, estadoInicialDasPassivas(), rodada(4)).statusNoAlvo).toEqual(['paralisia']);
    // Hora Final: Sono com 25% de chance, pelo sorteio
    const hora = { [seis('zhallurex-divino')]: 1 };
    expect(resolverPassivasPeriodicas(hora, estadoInicialDasPassivas(), rodada(6, { sorteio: () => 10 })).statusNoAlvo).toEqual(['sono']);
    expect(resolverPassivasPeriodicas(hora, estadoInicialDasPassivas(), rodada(6, { sorteio: () => 90 })).statusNoAlvo).toEqual([]);
  });

  it('ao receber um golpe: Ilusão devolve o dano com 10% de chance, e Parede de Cristal dá Sobreescudo', () => {
    const ilusao = { [idDaPassiva('nyxarael-divino', 5)]: 1 };
    expect(resolverPassivasPeriodicas(ilusao, estadoInicialDasPassivas(), rodada(1, { golpesRecebidos: [400, 300], sorteio: (i) => (i === 0 ? 5 : 50) })).hpRecuperado).toBe(400);
    expect(resolverPassivasPeriodicas(ilusao, estadoInicialDasPassivas(), rodada(1, { golpesRecebidos: [400], sorteio: () => 50 })).hpRecuperado).toBe(0);
    const parede = { [idDaPassiva('elythrael-divino', 5)]: 1 };
    expect(resolverPassivasPeriodicas(parede, estadoInicialDasPassivas(), rodada(1, { golpesRecebidos: [100], sorteio: () => 0 })).sobreescudoPercentualHp).toBe(4);
  });

  it('sem golpe dado não há dano extra, e sem as passivas nada acontece', () => {
    const h = { [seis('seraphyel-divino')]: 1 };
    expect(resolverPassivasPeriodicas(h, estadoInicialDasPassivas(), rodada(4, { golpesDados: 0, danoDado: 0 })).danoExtra).toBe(0);
    expect(temPassivasPeriodicas(h)).toBe(true);
    expect(temPassivasPeriodicas({ 'reforco-de-ataque': 3 })).toBe(false);
    expect(temPassivasPeriodicas(undefined)).toBe(false);
  });

  it('na luta: com as passivas a Seraphyel cai mais rápido (e a luta sem elas não muda)', () => {
    const base = (hab?: Record<string, number>): Combatente => ({
      nome: 'Teste', hp: 40000, hpMax: 40000, sobreescudo: 0, nivel: 50, ouro: 0, classeId: 'cavaleiro', racaId: 'humano',
      atributos: { vigor: 150, sorte: 0, forca: 120, vitalidade: 100, arcano: 0, inteligencia: 0, agilidade: 40 },
      ...(hab ? { equipamento: { bonusDanoFisicoPercentual: 0, bonusDanoMagicoPercentual: 0, bonusChanceCriticoPontos: 0, bonusChanceEfeitosPontos: 0, statusArma: [], elementosArma: [], sobreescudoMaximo: 4000, habilidadesArmadura: hab } } : {}),
    });
    const monstro = MONSTROS_CACADA_MAP['seraphyel'];
    const sem = resolverCombate(base(), monstro, 21);
    const com = resolverCombate(base({ [idDaPassiva('seraphyel-divino', 5)]: 1, [seis('seraphyel-divino')]: 1 }), monstro, 21);
    expect(com.logTurnos.length).toBeLessThanOrEqual(sem.logTurnos.length);
    expect(com.mensagens.some((m) => m.includes('Passiva do conjunto'))).toBe(true);
    expect(sem.mensagens.some((m) => m.includes('Passiva do conjunto'))).toBe(false);
  });

  describe('em qualquer modo: PvE, grupo e PvP', () => {
    const heroi = (nome: string, hab?: Record<string, number>): Combatente => ({
      nome, hp: 20000, hpMax: 20000, sobreescudo: 0, nivel: 50, ouro: 0, classeId: 'cavaleiro', racaId: 'humano',
      atributos: { vigor: 100, sorte: 0, forca: 120, vitalidade: 60, arcano: 0, inteligencia: 0, agilidade: 40 },
      ...(hab ? { equipamento: { bonusDanoFisicoPercentual: 0, bonusDanoMagicoPercentual: 0, bonusChanceCriticoPontos: 0, bonusChanceEfeitosPontos: 0, statusArma: [], elementosArma: [], sobreescudoMaximo: 3000, habilidadesArmadura: hab } } : {}),
    });
    const passivas = { [idDaPassiva('seraphyel-divino', 5)]: 1, [seis('seraphyel-divino')]: 1, [seis('morgaroth-divino')]: 1 };
    const tem = (mensagens: string[]) => mensagens.some((m) => m.includes('Passiva do conjunto'));

    it('PvP: quem tem as passivas ganha mais e a luta sem elas não muda', () => {
      const sem = resolverCombatePvp(heroi('A'), heroi('B'), 5);
      expect(tem(sem.mensagens)).toBe(false);
      const com = resolverCombatePvp(heroi('A', passivas), heroi('B'), 5);
      expect(tem(com.mensagens)).toBe(true);
      expect(com.vencedor).toBe('a');
      // dos dois lados com as passivas: as duas disparam e a luta termina
      const ambos = resolverCombatePvp(heroi('A', passivas), heroi('B', passivas), 5);
      expect(tem(ambos.mensagens)).toBe(true);
      expect(['a', 'b', 'ninguem']).toContain(ambos.vencedor);
      expect(resolverCombatePvp(heroi('A', passivas), heroi('B', passivas), 5)).toEqual(ambos); // determinístico
    });

    it('grupo: cada aliado com as passivas as usa contra o mesmo chefe', () => {
      const monstro = MONSTROS_CACADA_MAP['seraphyel'];
      const sem = resolverCombateEmGrupo([heroi('A'), heroi('B')], monstro, 9);
      const com = resolverCombateEmGrupo([heroi('A', passivas), heroi('B', passivas)], monstro, 9);
      expect(com.replay.flat().length).toBeLessThanOrEqual(sem.replay.flat().length);
      expect(com.aliados[0].dano + com.aliados[1].dano).toBeGreaterThanOrEqual(sem.aliados[0].dano + sem.aliados[1].dano);
    });

    it('PvE: continua valendo', () => {
      const r = resolverCombate(heroi('A', passivas), MONSTROS_CACADA_MAP['seraphyel'], 5);
      expect(tem(r.mensagens)).toBe(true);
    });
  });
});
