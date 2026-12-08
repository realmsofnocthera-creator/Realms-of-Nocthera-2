import { describe, expect, it, vi } from 'vitest';
import { Combatente, resolverCombate } from '@/game/combat';
import type { EquipamentoCombate } from '@/game/combate/equipamentoCombate';
import {
  acaoDaRunaNoGolpe,
  ajustesComRunas,
  bonusDanoDasRunas,
  ecoDaRuna,
  PREFIXO_DA_RUNA_NO_MOTOR as R,
  penetracaoDasRunas,
  rouboDeVidaDasRunas,
  sobreescudoDasRunas,
  statusDasRunas,
  type EstadoDoGolpeDaRuna,
} from '@/game/combate/runasCombate';
import { bonusDasRunas } from '@/game/runasPersonagem';
import { poderDasRunas } from '@/game/poderDosBonus';
import { EFEITOS_DE_RUNA, RUNAS, type RunasDoPersonagem } from '@/rules/runas';
import { MONSTERS_MAP, MonsterDefinition } from '@/rules/monsters';

vi.mock('@/rules/ajusteDeClasses', async (original) => ({ ...(await original<typeof import('@/rules/ajusteDeClasses')>()), fatorDeDanoDaClasse: () => 100 }));

const golpe = (e: Partial<EstadoDoGolpeDaRuna>): EstadoDoGolpeDaRuna => ({ tipoDeAcao: 'basico', golpesSemSerAtingido: 0, hpAlvo: 50, hpMaxAlvo: 100, hpAtacante: 100, hpMaxAtacante: 100, alvoComSobreescudo: false, ...e });

describe('runas: funções puras', () => {
  it('cada efeito só vale na sua habilidade', () => {
    expect(bonusDanoDasRunas({ [R + 'aniquilar']: 10 }, golpe({ tipoDeAcao: 'basico' }))).toBe(0);
    expect(bonusDanoDasRunas({ [R + 'aniquilar']: 10 }, golpe({ tipoDeAcao: 'ultimate' }))).toBe(10);
    expect(bonusDanoDasRunas({ [R + 'longo-e']: 25 }, golpe({ tipoDeAcao: 'especial' }))).toBe(25);
    expect(bonusDanoDasRunas({ [R + 'longo-e']: 25 }, golpe({ tipoDeAcao: 'ultimate' }))).toBe(0);
  });

  it('os custos de dano entram junto', () => {
    expect(bonusDanoDasRunas({ [R + 'sede']: 3 }, golpe({}))).toBe(-8);
    expect(bonusDanoDasRunas({ [R + 'perfurante']: 6 }, golpe({}))).toBe(-5);
    expect(bonusDanoDasRunas({ [R + 'elemental']: 12 }, golpe({}))).toBe(2);
    expect(bonusDanoDasRunas({ [R + 'fenda']: 10 }, golpe({ tipoDeAcao: 'especial' }))).toBe(-10);
    expect(bonusDanoDasRunas({ [R + 'curto-e']: 30 }, golpe({ tipoDeAcao: 'especial' }))).toBe(-30);
    expect(bonusDanoDasRunas({ [R + 'curto-u']: 20 }, golpe({ tipoDeAcao: 'ultimate' }))).toBe(-20);
  });

  it('Executor: +v abaixo de 30% do alvo, −5% acima de 70%, nada no meio', () => {
    const h = { [R + 'executor']: 10 };
    expect(bonusDanoDasRunas(h, golpe({ hpAlvo: 20 }))).toBe(10);
    expect(bonusDanoDasRunas(h, golpe({ hpAlvo: 80 }))).toBe(-5);
    expect(bonusDanoDasRunas(h, golpe({ hpAlvo: 50 }))).toBe(0);
  });

  it('Ímpeto soma por golpe seguido, até 5', () => {
    const h = { [R + 'impeto']: 2 };
    expect(bonusDanoDasRunas(h, golpe({ golpesSemSerAtingido: 3 }))).toBe(6);
    expect(bonusDanoDasRunas(h, golpe({ golpesSemSerAtingido: 9 }))).toBe(10);
  });

  it('condições da Ultimate: Quebra-escudo contra Sobreescudo e Última Vontade com HP baixo', () => {
    expect(bonusDanoDasRunas({ [R + 'quebra']: 20 }, golpe({ tipoDeAcao: 'ultimate' }))).toBe(0);
    expect(bonusDanoDasRunas({ [R + 'quebra']: 20 }, golpe({ tipoDeAcao: 'ultimate', alvoComSobreescudo: true }))).toBe(20);
    expect(bonusDanoDasRunas({ [R + 'vontade']: 25 }, golpe({ tipoDeAcao: 'ultimate', hpAtacante: 20 }))).toBe(25);
    expect(bonusDanoDasRunas({ [R + 'vontade']: 25 }, golpe({ tipoDeAcao: 'ultimate', hpAtacante: 50 }))).toBe(0);
  });

  it('penetração, roubo de vida, escudo e eco', () => {
    expect(penetracaoDasRunas({ [R + 'perfurante']: 6 }, 'basico')).toBe(6);
    expect(penetracaoDasRunas({ [R + 'fenda']: 10 }, 'especial')).toBe(10);
    expect(penetracaoDasRunas({ [R + 'fenda']: 10 }, 'basico')).toBe(0);
    expect(rouboDeVidaDasRunas({ [R + 'sede']: 3 }, 'basico')).toBe(3);
    expect(sobreescudoDasRunas({ [R + 'escudo']: 2 }, 'basico', 3)).toBe(0);
    expect(sobreescudoDasRunas({ [R + 'escudo']: 2 }, 'basico', 4)).toBe(2);
    expect(sobreescudoDasRunas({ [R + 'barreira']: 5 }, 'especial', 1)).toBe(5);
    expect(ecoDaRuna({ [R + 'eco']: 30 }, 'especial')).toBeCloseTo(0.3);
  });

  it('status com chance: sem sorteio não dispara; 100% sempre dispara', () => {
    expect(statusDasRunas({ [R + 'contagio']: 10 }, 'basico')).toEqual([]);
    expect(statusDasRunas({ [R + 'contagio']: 10 }, 'basico', (i) => (i === 90 ? 5 : 50))).toEqual(['veneno']);
    expect(statusDasRunas({ [R + 'contagio']: 10 }, 'basico', () => 50)).toEqual([]);
    expect(statusDasRunas({ [R + 'corte']: 100 }, 'especial')).toEqual(['sangramento']);
  });

  it('gatilhos: Especial no 2º/4º ataque, Ultimate no 6º/8º', () => {
    expect(ajustesComRunas(undefined).limiarDaEspecial).toBe(3);
    expect(ajustesComRunas({ [R + 'curto-e']: 30 }).limiarDaEspecial).toBe(2);
    expect(ajustesComRunas({ [R + 'longo-e']: 30 }).limiarDaEspecial).toBe(4);
    expect(ajustesComRunas({ [R + 'curto-u']: 20 }).limiarDaUltimate).toBe(6);
    expect(ajustesComRunas({ [R + 'longo-u']: 20 }).limiarDaUltimate).toBe(8);
  });

  it('a ação da runa vem da habilidade da classe usada', () => {
    expect(acaoDaRunaNoGolpe('barbaro', 'Golpe Bárbaro')).toBe('basico');
    expect(acaoDaRunaNoGolpe('barbaro', 'Fúria Selvagem')).toBe('especial');
    expect(acaoDaRunaNoGolpe('barbaro', 'Ira do Bárbaro')).toBe('ultimate');
    expect(acaoDaRunaNoGolpe('barbaro', 'Outra Habilidade')).toBeNull();
    expect(acaoDaRunaNoGolpe(undefined, 'Golpe Bárbaro')).toBeNull();
  });
});

describe('runas: do personagem para o motor e o Poder', () => {
  const runasCom = (...equip: [string, string][]): RunasDoPersonagem => ({
    possuidas: Object.fromEntries(equip.map(([id, r]) => [id, { [r]: 1 }])),
    equipadas: Object.fromEntries(equip.map(([id, r]) => [RUNAS.find((x) => x.id === id)!.espaco, { id, raridade: r }])),
  } as RunasDoPersonagem);

  it('entra com o valor da raridade; Ritmo vira % de Agilidade', () => {
    const r = runasCom(['barbaro:basico:sede', 'epico'], ['barbaro:ultimate:aniquilar', 'divino']);
    expect(bonusDasRunas(r, 'barbaro', null)).toEqual({ 'runa:sede': 4, 'runa:aniquilar': 25 });
    expect(bonusDasRunas(runasCom(['feiticeiro:basico:ritmo', 'raro']), 'feiticeiro', null)).toEqual({ 'bonus:agilidade-pct': 3 });
  });

  it('runa de outra classe ou de outra subclasse fica parada', () => {
    expect(bonusDasRunas(runasCom(['berserker:basico:impeto', 'comum']), 'barbaro', 'colosso')).toEqual({});
    expect(bonusDasRunas(runasCom(['berserker:basico:impeto', 'comum']), 'barbaro', 'berserker')).toEqual({ 'runa:impeto': 1 });
    expect(bonusDasRunas(runasCom(['cavaleiro:basico:escudo', 'comum']), 'barbaro', null)).toEqual({});
  });

  it('o Poder sobe com a raridade', () => {
    expect(poderDasRunas({ 'runa:sede': 1 })).toBe(4);
    expect(poderDasRunas({ 'runa:sede': 8 })).toBe(20);
    expect(poderDasRunas({ 'runa:curto-e': 10, 'runa:aniquilar': 5 })).toBe(24);
    expect(poderDasRunas({ 'bonus:agilidade-pct': 3 })).toBe(0);
  });

  it('todo efeito de runa tem valores crescentes em força (os Gatilhos Curtos custam menos)', () => {
    for (const e of EFEITOS_DE_RUNA) {
      const v = [...e.valores];
      const ordenado = e.id.startsWith('curto-') ? [...v].sort((a, b) => b - a) : [...v].sort((a, b) => a - b);
      expect(v, e.id).toEqual(ordenado);
      expect(new Set(v).size, e.id).toBe(7);
    }
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// Integração: o motor de verdade

const SEM_BONUS: EquipamentoCombate = { bonusDanoFisicoPercentual: 0, bonusDanoMagicoPercentual: 0, bonusChanceCriticoPontos: 0, bonusChanceEfeitosPontos: 0, statusArma: [], elementosArma: [] };
const ALVO: MonsterDefinition = {
  ...MONSTERS_MAP['rato-da-peste'],
  id: 'alvo-de-teste',
  nome: 'Alvo de Teste',
  hp: 50000,
  efeitosAplicados: undefined,
  modificadoresElementais: undefined,
  atributos: { vigor: 1, sorte: 0, forca: 40, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 1 },
};
const heroi = (h: Record<string, number>): Combatente => ({
  nome: 'Herói',
  racaId: 'humano',
  classeId: 'barbaro',
  nivel: 30,
  hp: 5000,
  hpMax: 5000,
  sobreescudo: 0,
  mitigacao: 0,
  atributos: { vigor: 20, sorte: 0, forca: 60, vitalidade: 20, arcano: 0, inteligencia: 0, agilidade: 10 },
  equipamento: { ...SEM_BONUS, habilidadesArmadura: h, sobreescudoMaximo: 1000 },
});
const luta = (h: Record<string, number>) => resolverCombate(heroi(h), ALVO, 11, { rngStatus: () => 99.9 });
const ataques = (h: Record<string, number>) => luta(h).logTurnos.flatMap((t) => t.ataques);
const golpesDoHeroi = (h: Record<string, number>) => ataques(h).filter((a) => a.atacante === 'Herói');

describe('runas no motor de combate', () => {
  it('sem runa o combate é o de sempre', () => {
    expect(luta({}).logTurnos).toEqual(resolverCombate(heroi({}), ALVO, 11, { rngStatus: () => 99.9 }).logTurnos);
  });

  it('Gatilho Curto: a Fúria Selvagem dispara no 2º ataque; Gatilho Longo, no 4º', () => {
    const indiceDa = (h: Record<string, number>) => golpesDoHeroi(h).findIndex((a) => a.habilidadeAcionada === 'Fúria Selvagem');
    expect(indiceDa({})).toBe(2);
    expect(indiceDa({ [R + 'curto-e']: 30 })).toBe(1);
    expect(indiceDa({ [R + 'longo-e']: 30 })).toBe(3);
  });

  it('Gatilho da Ultimate: a Ira do Bárbaro dispara no 6º ou no 8º ataque', () => {
    const indiceDa = (h: Record<string, number>) => golpesDoHeroi(h).findIndex((a) => a.habilidadeAcionada === 'Ira do Bárbaro');
    expect(indiceDa({})).toBe(6);
    expect(indiceDa({ [R + 'curto-u']: 20 })).toBe(5);
    expect(indiceDa({ [R + 'longo-u']: 20 })).toBe(7);
  });

  it('Aniquilar aumenta o dano da Ultimate e não o do básico', () => {
    const base = golpesDoHeroi({});
    const com = golpesDoHeroi({ [R + 'aniquilar']: 25 });
    expect(com[0].danoBruto).toBe(base[0].danoBruto);
    expect(com[6].danoBruto).toBeGreaterThan(base[6].danoBruto);
  });

  it('Sede: o básico causa menos dano e cura o herói', () => {
    const base = ataques({});
    const com = ataques({ [R + 'sede']: 8 });
    const golpe = (l: typeof base) => l.find((a) => a.atacante === 'Herói')!;
    const hpDoHeroiDepoisDoMonstro = (l: typeof base) => l.filter((a) => a.atacante === 'Alvo de Teste')[5].hpRestante;
    expect(golpe(com).danoBruto).toBeLessThan(golpe(base).danoBruto);
    expect(hpDoHeroiDepoisDoMonstro(com)).toBeGreaterThan(hpDoHeroiDepoisDoMonstro(base));
  });

  it('Barreira: a Especial dá Sobreescudo, que o monstro bate primeiro', () => {
    const escudoDepoisDaEspecial = (h: Record<string, number>) => {
      const l = ataques(h);
      const i = l.findIndex((a) => a.habilidadeAcionada === 'Fúria Selvagem');
      return l.slice(i + 1).find((a) => a.atacante === 'Alvo de Teste')!.sobreescudoRestante;
    };
    expect(escudoDepoisDaEspecial({})).toBe(0);
    expect(escudoDepoisDaEspecial({ [R + 'barreira']: 10 })).toBeGreaterThan(0);
  });

  it('o registro do ataque diz quais runas agiram (para o efeito na tela)', () => {
    const l = ataques({ [R + 'aniquilar']: 25, [R + 'sede']: 8, [R + 'barreira']: 10 });
    const doHeroi = l.filter((a) => a.atacante === 'Herói');
    expect(doHeroi[0].runasAcionadas).toEqual(['sede']);
    expect(doHeroi.find((a) => a.habilidadeAcionada === 'Fúria Selvagem')!.runasAcionadas).toEqual(['barreira']);
    expect(doHeroi.find((a) => a.habilidadeAcionada === 'Ira do Bárbaro')!.runasAcionadas).toEqual(['aniquilar']);
    expect(ataques({}).every((a) => a.runasAcionadas === undefined)).toBe(true);
  });
});
