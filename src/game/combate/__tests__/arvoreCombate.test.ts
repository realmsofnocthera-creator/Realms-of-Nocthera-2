import { describe, expect, it, vi } from 'vitest';
import { Combatente, resolverCombate } from '@/game/combat';
import { bonusDanoDaArvore, curaPorRodadaDaArvore, penetracaoDaArvore, reducaoRecebidaDaArvore, valorDosGanchos } from '@/game/combate/arvoreCombate';
import { ehHabilidadeOuBonusDeGemaNoMotor } from '@/game/combate/gemasCombate';
import { regeneracaoPorRodadaDeArmadura } from '@/game/combate/habilidadesArmaduraCombate';
import type { EquipamentoCombate } from '@/game/combate/equipamentoCombate';
import { MONSTERS_MAP, MonsterDefinition } from '@/rules/monsters';
import { CAMINHOS_DA_ARVORE } from '@/rules/arvoreDosCaminhos';

vi.mock('@/rules/ajusteDeClasses', async (original) => ({ ...(await original<typeof import('@/rules/ajusteDeClasses')>()), fatorDeDanoDaClasse: () => 100 }));

const P = 'arvore:';

describe('Árvore dos Caminhos no motor: lote 1 (condicionais)', () => {
  it('o motor reconhece os ganchos da Árvore', () => {
    expect(ehHabilidadeOuBonusDeGemaNoMotor('arvore:cond-hp-alto-dano')).toBe(true);
  });

  it('dano com HP acima de 70%, abaixo de 50% e abaixo de 25%', () => {
    const h = { [P + 'cond-hp-alto-dano']: 6, [P + 'bar-cond-hp-baixo-dano']: 8, [P + 'bar-cond-hp-muito-baixo-dano']: 12 };
    expect(bonusDanoDaArvore(h, { rodada: 9, hpAtacante: 100, hpMaxAtacante: 100 })).toBe(6);
    expect(bonusDanoDaArvore(h, { rodada: 9, hpAtacante: 70, hpMaxAtacante: 100 })).toBe(0);
    expect(bonusDanoDaArvore(h, { rodada: 9, hpAtacante: 40, hpMaxAtacante: 100 })).toBe(8);
    expect(bonusDanoDaArvore(h, { rodada: 9, hpAtacante: 20, hpMaxAtacante: 100 })).toBe(20);
  });

  it('dano nas 3 primeiras rodadas, com Sobreescudo e em alvo sob status', () => {
    const h = { [P + 'cond-rodadas-iniciais-dano']: 10, [P + 'cond-sobreescudo-dano']: 8, [P + 'inq-cond-alvo-sob-status-dano']: 8 };
    expect(bonusDanoDaArvore(h, { rodada: 3, hpAtacante: 50, hpMaxAtacante: 100 })).toBe(10);
    expect(bonusDanoDaArvore(h, { rodada: 4, hpAtacante: 50, hpMaxAtacante: 100 })).toBe(0);
    expect(bonusDanoDaArvore(h, { rodada: 4, hpAtacante: 50, hpMaxAtacante: 100, atacanteComSobreescudo: true, alvoSobStatus: true })).toBe(16);
  });

  it('sem ganchos nada muda', () => {
    expect(bonusDanoDaArvore(undefined, { rodada: 1 })).toBe(0);
    expect(bonusDanoDaArvore({}, { rodada: 1, hpAtacante: 100, hpMaxAtacante: 100 })).toBe(0);
    expect(valorDosGanchos({}, ['x'])).toBe(0);
  });

  it('redução com Sobreescudo e o híbrido do Bárbaro com HP baixo', () => {
    const h = { [P + 'cond-sobreescudo-reducao']: 8, [P + 'bar-cond-hp-baixo-dano-hibrido']: 8 };
    expect(reducaoRecebidaDaArvore(h, { hp: 100, hpMax: 100, comSobreescudo: true })).toBe(8);
    expect(reducaoRecebidaDaArvore(h, { hp: 40, hpMax: 100, comSobreescudo: false })).toBe(5);
    expect(reducaoRecebidaDaArvore(h, { hp: 100, hpMax: 100, comSobreescudo: false })).toBe(0);
  });

  it('cura por rodada só com o HP abaixo de 30%', () => {
    const h = { [P + 'cond-hp-baixo-cura']: 4 };
    expect(curaPorRodadaDaArvore(h, 29, 100)).toBe(4);
    expect(curaPorRodadaDaArvore(h, 30, 100)).toBe(0);
    expect(regeneracaoPorRodadaDeArmadura(h, 20, 100)).toBe(4);
    expect(regeneracaoPorRodadaDeArmadura(h, 90, 100)).toBe(0);
  });

  it('todo gancho condicional dos nós existe numa lista do motor', () => {
    const condicionais = CAMINHOS_DA_ARVORE.flatMap((c) => c.nos).flatMap((n) => n.efeitos).flatMap((e) => (e.tipo === 'gancho' && /cond-/.test(e.gancho) ? [e.gancho] : []));
    expect(condicionais.length).toBe(22);
    const testes = [
      (id: string) => bonusDanoDaArvore({ [P + id]: 1 }, { rodada: 1, hpAtacante: 100, hpMaxAtacante: 100, atacanteComSobreescudo: true, alvoSobStatus: true }) > 0,
      (id: string) => bonusDanoDaArvore({ [P + id]: 1 }, { rodada: 9, hpAtacante: 10, hpMaxAtacante: 100 }) > 0,
      (id: string) => reducaoRecebidaDaArvore({ [P + id]: 1 }, { hp: 10, hpMax: 100, comSobreescudo: true }) > 0,
      (id: string) => curaPorRodadaDaArvore({ [P + id]: 1 }, 10, 100) > 0,
    ];
    for (const id of condicionais) expect(testes.some((t) => t(id)), id).toBe(true);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// Integração: o motor de verdade

const SEM_BONUS: EquipamentoCombate = { bonusDanoFisicoPercentual: 0, bonusDanoMagicoPercentual: 0, bonusChanceCriticoPontos: 0, bonusChanceEfeitosPontos: 0, statusArma: [], elementosArma: [] };
const ALVO: MonsterDefinition = {
  ...MONSTERS_MAP['rato-da-peste'],
  id: 'alvo-de-teste',
  nome: 'Alvo de Teste',
  hp: 5000,
  efeitosAplicados: undefined,
  modificadoresElementais: undefined,
  atributos: { vigor: 1, sorte: 0, forca: 40, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 1 },
};
const heroi = (h: Record<string, number>, sobreescudo = 0): Combatente => ({
  nome: 'Herói',
  racaId: 'humano',
  classeId: 'barbaro',
  nivel: 10,
  hp: 5000,
  hpMax: 5000,
  sobreescudo,
  mitigacao: 0,
  atributos: { vigor: 20, sorte: 0, forca: 60, vitalidade: 20, arcano: 0, inteligencia: 0, agilidade: 10 },
  equipamento: { ...SEM_BONUS, habilidadesArmadura: h, sobreescudoMaximo: 1000 },
});
const luta = (h: Record<string, number>, sobreescudo = 0) => resolverCombate(heroi(h, sobreescudo), ALVO, 11, { rngStatus: () => 99.9 });
const golpeDoHeroi = (h: Record<string, number>, rodada = 0) => luta(h).logTurnos[rodada].ataques.find((a) => a.atacante === 'Herói')!;
const golpeDoMonstro = (h: Record<string, number>, sobreescudo = 0) => luta(h, sobreescudo).logTurnos[0].ataques.find((a) => a.atacante === 'Alvo de Teste')!;

describe('lote 1 no motor de combate', () => {
  it('sem ganchos o combate é o de sempre', () => {
    expect(luta({}).logTurnos).toEqual(resolverCombate(heroi({}), ALVO, 11, { rngStatus: () => 99.9 }).logTurnos);
  });

  it('dano nas 3 primeiras rodadas vale na 1ª e não na 5ª', () => {
    const base = golpeDoHeroi({}).danoBruto;
    expect(golpeDoHeroi({ [P + 'cond-rodadas-iniciais-dano']: 10 }).danoBruto).toBeGreaterThan(base);
    expect(golpeDoHeroi({ [P + 'cond-rodadas-iniciais-dano']: 10 }, 5).danoBruto).toBe(golpeDoHeroi({}, 5).danoBruto);
  });

  it('dano com HP alto vale com o HP cheio', () => {
    expect(golpeDoHeroi({ [P + 'cond-hp-alto-dano']: 6 }).danoBruto).toBeGreaterThan(golpeDoHeroi({}).danoBruto);
  });

  it('a redução com Sobreescudo diminui o dano recebido só enquanto há Sobreescudo', () => {
    const h = { [P + 'cond-sobreescudo-reducao']: 8 };
    const semEscudoBase = golpeDoMonstro({}, 0).danoBruto;
    expect(golpeDoMonstro(h, 0).danoBruto).toBe(semEscudoBase);
    expect(golpeDoMonstro(h, 500).danoBruto).toBeLessThan(golpeDoMonstro({}, 500).danoBruto);
  });
});

describe('Árvore dos Caminhos no motor: lote 2 (dano e defesa ignorada por habilidade)', () => {
  it('o dano vale só na habilidade do Modificador', () => {
    const h = { [P + 'bar-ira-mais-forte']: 20, [P + 'arq-cataclismo-mais']: 50 };
    expect(bonusDanoDaArvore(h, { rodada: 1, habilidade: 'Ira do Bárbaro' })).toBe(20);
    expect(bonusDanoDaArvore(h, { rodada: 1, habilidade: 'Fúria Selvagem' })).toBe(0);
    expect(bonusDanoDaArvore(h, { rodada: 1, habilidade: 'Cataclismo Arcano' })).toBe(12.5);
    expect(bonusDanoDaArvore(h, { rodada: 1 })).toBe(0);
  });

  it('a defesa ignorada vale na habilidade do Modificador e a Dança soma só 5 pontos', () => {
    const h = { [P + 'carga-ignora-defesa']: 15, [P + 'ban-danca-ignora-mais']: 10, [P + 'ban-sede-ignora']: 5 };
    expect(penetracaoDaArvore(h, 'Carga Esmagadora')).toBe(15);
    expect(penetracaoDaArvore(h, 'Dança das Lâminas')).toBe(10);
    expect(penetracaoDaArvore(h, 'Rajada de Golpes')).toBe(5);
    expect(penetracaoDaArvore(h, 'Golpe Bárbaro')).toBe(0);
    expect(penetracaoDaArvore(undefined, 'Carga Esmagadora')).toBe(0);
  });

  it('os nós de passiva e o "especial contra alvo fraco"', () => {
    const h = { [P + 'especial-contra-fraco']: 25, [P + 'bar-instinto-maior']: 5, [P + 'feit-fluxo-mais']: 5, [P + 'inq-olhar-mais']: 4, [P + 'ken-decisivo-mais']: 5 };
    expect(bonusDanoDaArvore(h, { rodada: 1, tipoDeAcao: 'especial', hpAlvo: 20, hpMaxAlvo: 100, hpAtacante: 100, hpMaxAtacante: 100 })).toBe(30);
    expect(bonusDanoDaArvore(h, { rodada: 1, tipoDeAcao: 'especial', hpAlvo: 80, hpMaxAlvo: 100, hpAtacante: 40, hpMaxAtacante: 100, alvoSobStatus: true })).toBe(14);
    expect(bonusDanoDaArvore(h, { rodada: 1, habilidade: 'Corte Decisivo', hpAlvo: 10, hpMaxAlvo: 100, hpAtacante: 100, hpMaxAtacante: 100 })).toBe(10);
  });

  it('a Fúria Selvagem causa mais dano com o Modificador e só ela', () => {
    const base = luta({}).logTurnos.flatMap((t) => t.ataques).filter((a) => a.atacante === 'Herói');
    const com = luta({ [P + 'bar-furia-selvagem-dano']: 10 }).logTurnos.flatMap((t) => t.ataques).filter((a) => a.atacante === 'Herói');
    const idx = base.findIndex((a) => a.habilidadeAcionada === 'Fúria Selvagem');
    expect(idx).toBeGreaterThanOrEqual(0);
    expect(com[idx].danoBruto).toBeGreaterThan(base[idx].danoBruto);
    const outro = base.findIndex((a) => a.habilidadeAcionada === 'Golpe Bárbaro');
    expect(com[outro].danoBruto).toBe(base[outro].danoBruto);
  });
});
