import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Combatente, resolverCombate } from '@/game/combat';
import { ContextoHabilidade, obterHabilidade, registrarHabilidadesDeSubclasse } from '@/game/combate/habilidades';
import { duracaoExtraDoStatusDeGemas } from '@/game/combate/gemasCombate';
import { aplicarCargasFeInabalavel, aplicarDefesaCavaleiro, aplicarCargasFocoAbsoluto, aplicarCargasSedeDeSangueBandido, processarAcumuloArcano, processarCataclismoArcano, processarCorteDoVazio, processarDancaDasLaminas, processarFeInabalavel, processarFocoAbsoluto, processarJuramentoDoGuardiao, processarMilagreDivino, processarSedeDeSangueBandido } from '@/game/combat';
import { bonusDaArvore } from '@/game/arvorePersonagem';
import { adicionarMarcas, bonusDanoPorMarcas } from '@/game/combate/bonusStatusAlvo';
import { dispararPedrasDaArvore, EstadoDaPedra, PEDRAS_DA_ARVORE, pedraAtivaEm, reducaoDaPassivaDaArvore, ajustesDaArvore, fatorDoJuramentoDaArvore, ataqueDuploDaArvore, comModificadoresDaArvore, golpeExtraDaArvore, statusExtraDaArvore, duracaoExtraDoStatusDaArvore, bonusDanoDaArvore, curaPorRodadaDaArvore, penetracaoDaArvore, reducaoRecebidaDaArvore, valorDosGanchos } from '@/game/combate/arvoreCombate';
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

describe('Árvore dos Caminhos no motor: lote 3 (durações)', () => {
  beforeEach(() => registrarHabilidadesDeSubclasse());
  const ctx = (): ContextoHabilidade => ({ atacante: { hp: 100, hpMax: 100, nivel: 30 }, alvo: { hp: 1000, hpMax: 1000, sobreescudo: 0, mitigacaoFisica: 0, mitigacaoMagica: 0 }, danoBase: 100 });
  const res = (id: string) => obterHabilidade(id)!.executar(ctx());

  it('o Estandarte de Guerra dá a Força por +1 rodada', () => {
    const r = res('vanguarda_estandarte_de_guerra');
    const com = comModificadoresDaArvore(r, { [P + 'estandarte-dura-mais']: 1 });
    expect(com.buffs![0]).toMatchObject({ rodadas: (r.buffs![0] as { rodadas: number }).rodadas + 1 });
    expect(comModificadoresDaArvore(r, {})).toBe(r);
    expect(comModificadoresDaArvore(r, { [P + 'muralha-dura-mais']: 1 })).toBe(r);
  });

  it('a Muralha Inabalável e a Fúria do Colosso duram mais (a Fúria, só a resistência)', () => {
    const m = res('bastiao_muralha_inabalavel');
    const mc = comModificadoresDaArvore(m, { [P + 'muralha-dura-mais']: 1 });
    m.efeitosNoUsuario!.forEach((e, i) => expect(mc.efeitosNoUsuario![i].duracaoRodadas).toBe(e.duracaoRodadas + 1));
    const f = res('colosso_furia_do_colosso');
    const fc = comModificadoresDaArvore(f, { [P + 'bar-furia-colosso-dura-mais']: 1 });
    f.efeitosNoUsuario!.forEach((e, i) => expect(fc.efeitosNoUsuario![i].duracaoRodadas).toBe(e.duracaoRodadas + (e.efeito.startsWith('resistencia') ? 1 : 0)));
  });

  it('o Ímpeto do Desvario Final, o Sincronismo, os Quatro Ventos, a Exaustão e a Graça Redentora', () => {
    const d = res('berserker_desvario_final');
    expect(comModificadoresDaArvore(d, { [P + 'bar-desvario-dura-mais']: 1 }).impeto!.ataques).toBe(d.impeto!.ataques + 1);
    const duelo = res('duelista_duelo_final');
    expect(comModificadoresDaArvore(duelo, { [P + 'due-sincronismo-mais']: 1 }).buffs!.find((b) => b.tipo === 'sincronismo')).toMatchObject({ rodadas: (duelo.buffs!.find((b) => b.tipo === 'sincronismo') as { rodadas: number }).rodadas + 1 });
    const ventos = res('ronin_quatro_ventos');
    const vc = comModificadoresDaArvore(ventos, { [P + 'ron-ventos-mais']: 1 });
    expect((vc.buffs!.find((b) => b.tipo === 'atributo') as { rodadas: number }).rodadas).toBe((ventos.buffs!.find((b) => b.tipo === 'atributo') as { rodadas: number }).rodadas + 1);
    const danca = res('ronin_danca_da_lamina_solitaria');
    const dc = comModificadoresDaArvore(danca, { [P + 'ron-exaustao-mais']: 1 });
    expect((dc.efeitosNoAlvo!.find((x) => x.tipo === 'exaustao') as { rodadas: number }).rodadas).toBe((danca.efeitosNoAlvo!.find((x) => x.tipo === 'exaustao') as { rodadas: number }).rodadas + 1);
    const graca = res('sacerdote_graca_redentora');
    const gc = comModificadoresDaArvore(graca, { [P + 'sac-graca-dura-mais']: 1 });
    const cc = (r: typeof graca) => r.efeitosCura!.find((c) => c.efeito === 'curaContinua') as { duracaoRodadas: number };
    expect(cc(gc).duracaoRodadas).toBe(cc(graca).duracaoRodadas + 1);
  });

  it('os status que o personagem aplica duram +1 rodada (Sangramento, Queimadura, Sono)', () => {
    const h = { [P + 'bar-sangramento-dura-mais']: 1, [P + 'arq-queimadura-dura-mais']: 1, [P + 'inq-queimadura-dura-mais']: 1, [P + 'sab-sono-dura-mais']: 1 };
    expect(duracaoExtraDoStatusDaArvore(h, 'sangramento')).toBe(1);
    expect(duracaoExtraDoStatusDaArvore(h, 'queimadura')).toBe(2);
    expect(duracaoExtraDoStatusDaArvore(h, 'sono')).toBe(1);
    expect(duracaoExtraDoStatusDaArvore(h, 'veneno')).toBe(0);
    expect(duracaoExtraDoStatusDeGemas(h, 'sono')).toBe(1);
  });
});

describe('Árvore dos Caminhos no motor: lote 4 (chances e golpes extras)', () => {
  beforeEach(() => registrarHabilidadesDeSubclasse());
  const ctx = (): ContextoHabilidade => ({ atacante: { hp: 100, hpMax: 100, nivel: 30 }, alvo: { hp: 1000, hpMax: 1000, sobreescudo: 0, mitigacaoFisica: 0, mitigacaoMagica: 0 }, danoBase: 100 });
  const res = (id: string) => obterHabilidade(id)!.executar(ctx());
  const sempre = () => 0;
  const nunca = () => 99.9;

  it('pontos a mais na chance de Congelamento, Loucura e Sangramento', () => {
    const chance = (r: ReturnType<typeof res>, s: string) => r.statusComChanceNoAlvo!.find((x) => x.status === s)!.chanceExtraPercentual ?? 0;
    const lanca = res('sabio_arcano_lanca_de_gelo');
    expect(chance(comModificadoresDaArvore(lanca, { [P + 'sab-congela-mais']: 10 }), 'congelamento')).toBe(chance(lanca, 'congelamento') + 10);
    const eclipse = res('sabio_arcano_eclipse_da_mente');
    expect(chance(comModificadoresDaArvore(eclipse, { [P + 'sab-loucura-mais']: 15 }), 'loucura')).toBe(chance(eclipse, 'loucura') + 15);
    const sombras = res('assassino_golpe_nas_sombras');
    expect(chance(comModificadoresDaArvore(sombras, { [P + 'ban-sangramento-mais']: 15 }), 'sangramento')).toBe(chance(sombras, 'sangramento') + 15);
    expect(comModificadoresDaArvore(lanca, { [P + 'ban-sangramento-mais']: 15 })).toBe(lanca);
  });

  it('o Sincronismo dos Quatro Ventos ganha chance (teto de 100%)', () => {
    const v = res('ronin_quatro_ventos');
    const base = v.buffsComChance![0].chancePercentual;
    expect(comModificadoresDaArvore(v, { [P + 'ron-sincronismo-mais']: 15 }).buffsComChance![0].chancePercentual).toBe(Math.min(100, base + 15));
    expect(comModificadoresDaArvore(v, { [P + 'ron-sincronismo-mais']: 500 }).buffsComChance![0].chancePercentual).toBe(100);
  });

  it('o Golpe de Escudo enfraquece o alvo quando o sorteio acerta, e só então', () => {
    const g = res('bastiao_golpe_de_escudo');
    const h = { [P + 'golpe-escudo-enfraquece']: 15 };
    expect(comModificadoresDaArvore(g, h, sempre).efeitosNoAlvo).toEqual([{ tipo: 'enfraquecimento', percentual: 10, rodadas: 2 }]);
    expect(comModificadoresDaArvore(g, h, nunca)).toBe(g);
    expect(comModificadoresDaArvore(g, h)).toBe(g);
  });

  it('a Distração da Finta dura uma ação a mais com o sorteio', () => {
    const f = res('duelista_finta');
    const antes = (f.efeitosNoAlvo![0] as { acoes: number }).acoes;
    const h = { [P + 'due-distracao-mais']: 15 };
    expect((comModificadoresDaArvore(f, h, sempre).efeitosNoAlvo![0] as { acoes: number }).acoes).toBe(antes + 1);
    expect(comModificadoresDaArvore(f, h, nunca)).toBe(f);
  });

  it('golpe a mais: Finta (chance), Dança Solitária (55%) e Rajada (50%)', () => {
    expect(golpeExtraDaArvore({ [P + 'due-golpe-extra']: 20 }, 'Finta', sempre)).toBe(1);
    expect(golpeExtraDaArvore({ [P + 'due-golpe-extra']: 20 }, 'Finta', nunca)).toBe(0);
    expect(golpeExtraDaArvore({ [P + 'ron-danca-quarto-golpe']: 55 }, 'Dança da Lâmina Solitária')).toBe(0.55);
    expect(golpeExtraDaArvore({ [P + 'ban-rajada-terceiro-golpe']: 50 }, 'Rajada de Golpes')).toBe(0.5);
    expect(golpeExtraDaArvore({ [P + 'ban-rajada-terceiro-golpe']: 50 }, 'Golpe Rápido')).toBe(0);
  });

  it('ataque duplo da Faísca Arcana e da Luz Sagrada; congelamento do Cataclismo', () => {
    expect(ataqueDuploDaArvore({ [P + 'feit-faisca-dupla']: 15 }, 'Faísca Arcana', sempre)).toBe(true);
    expect(ataqueDuploDaArvore({ [P + 'feit-faisca-dupla']: 15 }, 'Faísca Arcana', nunca)).toBe(false);
    expect(ataqueDuploDaArvore({ [P + 'feit-faisca-dupla']: 15 }, 'Luz Sagrada', sempre)).toBe(false);
    expect(ataqueDuploDaArvore({ [P + 'prof-luz-dupla']: 15 }, 'Luz Sagrada', sempre)).toBe(true);
    expect(statusExtraDaArvore({ [P + 'sab-cataclismo-congela']: 25 }, 'Cataclismo Arcano')).toEqual([{ status: 'congelamento', chanceExtraPercentual: 25 }]);
    expect(statusExtraDaArvore({ [P + 'sab-cataclismo-congela']: 25 }, 'Explosão Arcana')).toEqual([]);
  });

  const luta2 = (classeId: string, h: Record<string, number>, sorteio?: (golpe: number) => number) =>
    resolverCombate({ ...heroi(h), classeId, nivel: 30 }, ALVO, 11, { rngStatus: () => 99.9, ...(sorteio ? { rngCritico: (_r: number, _a: number, golpe: number) => sorteio(golpe) } : {}) });
  const ataques = (r: ReturnType<typeof luta2>, nome: string) => r.logTurnos.flatMap((t) => t.ataques).filter((a) => a.atacante === 'Herói' && a.habilidadeAcionada === nome);

  it('no motor: a Rajada de Golpes do Bandido ganha o 3º golpe de 50%', () => {
    const sem = ataques(luta2('bandido', {}), 'Rajada de Golpes')[0];
    const com = ataques(luta2('bandido', { [P + 'ban-rajada-terceiro-golpe']: 50 }), 'Rajada de Golpes')[0];
    expect(sem.numeroGolpes).toBe(2);
    expect(com.numeroGolpes).toBe(3);
    expect(com.danoBruto).toBeGreaterThan(sem.danoBruto);
  });

  it('no motor: a Faísca Arcana ataca duas vezes quando o sorteio acerta', () => {
    const ataquesDoTurno = (r: ReturnType<typeof luta2>) => r.logTurnos[0].ataques.filter((a) => a.atacante === 'Herói').length;
    expect(ataquesDoTurno(luta2('feiticeiro', {}, (g) => (g === 98 ? 0 : 99)))).toBe(1);
    expect(ataquesDoTurno(luta2('feiticeiro', { [P + 'feit-faisca-dupla']: 15 }, (g) => (g === 98 ? 0 : 99)))).toBe(2);
    expect(ataquesDoTurno(luta2('feiticeiro', { [P + 'feit-faisca-dupla']: 15 }, () => 99))).toBe(1);
  });
});

describe('Árvore dos Caminhos no motor: lote 5 (gatilhos, cargas e passivas)', () => {
  it('os ajustes: gatilho a cada 6, cargas a mais e dano por carga', () => {
    expect(ajustesDaArvore(undefined)).toMatchObject({ limiarDaUltimate: 7, cargasExtras: 0, danoExtraPorCarga: 0 });
    expect(ajustesDaArvore({ [P + 'feit-cataclismo-cada-6']: 6 }).limiarDaUltimate).toBe(6);
    expect(ajustesDaArvore({ [P + 'sac-fe-mais-carga']: 1 }).cargasExtras).toBe(1);
    expect(ajustesDaArvore({ [P + 'sam-foco-mais-dano']: 2 }).danoExtraPorCarga).toBe(2);
    expect(fatorDoJuramentoDaArvore({ [P + 'juramento-gatilho-curto']: 6 })).toBe(0.85);
    expect(fatorDoJuramentoDaArvore({})).toBe(1);
  });

  it('as Ultimates disparam no 6º ataque, e só no 7º sem o nó', () => {
    const dispara = (fn: (c: number, n: number, l?: number) => { acionada: boolean }, limiar?: number) => {
      let c = 0;
      for (let i = 1; i <= 7; i++) {
        const r = fn(c, 30, limiar) as { acionada: boolean; novoContador: number };
        if (r.acionada) return i;
        c = r.novoContador;
      }
      return 0;
    };
    for (const fn of [processarCataclismoArcano, processarDancaDasLaminas, processarMilagreDivino, processarCorteDoVazio, processarJuramentoDoGuardiao]) {
      expect(dispara(fn as never)).toBe(7);
      expect(dispara(fn as never, 6)).toBe(6);
    }
  });

  it('os limites de cargas sobem em 1', () => {
    expect(processarAcumuloArcano(2, 3, 30).novasCargas).toBe(3);
    expect(processarAcumuloArcano(2, 3, 30, 4).novasCargas).toBe(4);
    expect(processarSedeDeSangueBandido(2, 3, 30, 4).novasCargas).toBe(4);
    expect(processarFeInabalavel(2, 2, 30).novasCargas).toBe(2);
    expect(processarFeInabalavel(2, 2, 30, 3).novasCargas).toBe(3);
    expect(processarFocoAbsoluto(2, 3, 30, 4).novasCargas).toBe(4);
    expect(aplicarCargasSedeDeSangueBandido(100, 4, 30, true, 0, 4).percentualBonusAplicado).toBe(20);
    // o Foco Absoluto do Samurai: +2 pontos por carga
    expect(aplicarCargasFocoAbsoluto(100, 3, 30, true, 0, 3, 2).percentualBonusAplicado).toBe(21);
  });

  it('no motor: o Cataclismo Arcano do Feiticeiro vem no 6º ataque com o nó', () => {
    const ordem = (h: Record<string, number>) =>
      resolverCombate({ ...heroi(h), classeId: 'feiticeiro', nivel: 30 }, ALVO, 11, { rngStatus: () => 99.9 })
        .logTurnos.flatMap((t) => t.ataques)
        .filter((a) => a.atacante === 'Herói')
        .findIndex((a) => a.habilidadeAcionada === 'Cataclismo Arcano') + 1;
    expect(ordem({})).toBeGreaterThan(0);
    expect(ordem({ [P + 'feit-cataclismo-cada-6']: 6 })).toBeLessThan(ordem({}));
  });

  it('as passivas de atributo viram bônus de gema (HP máximo, Agilidade)', () => {
    const noCom = (gancho: string) => CAMINHOS_DA_ARVORE.find((c) => c.nos.some((n) => n.efeitos.some((e) => e.tipo === 'gancho' && e.gancho === gancho)))!;
    const arvoreCom = (gancho: string) => {
      const c = noCom(gancho);
      return { classeId: c.classeId, arvore: { nos: [c.nos.find((n) => n.efeitos.some((e) => e.tipo === 'gancho' && e.gancho === gancho))!.id], escolhas: {} } };
    };
    for (const [gancho, bonus, valor] of [['bar-resistencia-maior', 'hp-maximo-pct', 5], ['prof-graca-mais', 'hp-maximo-pct', 5], ['ban-passos-mais', 'agilidade-pontos', 1], ['sam-disciplina-mais', 'agilidade-pontos', 1]] as const) {
      const { classeId, arvore } = arvoreCom(gancho);
      const r = bonusDaArvore(arvore, classeId);
      expect(r['bonus:' + bonus]).toBe(valor);
      expect(r[P + gancho]).toBeUndefined();
    }
  });

  it('Voz Alta: o Juramento que dispara a cada 6 protege 15% menos', () => {
    const def = (fatorDoJuramento: number) => aplicarDefesaCavaleiro({ danoBruto: 1000, vitalidadeBase: 50, sobreescudoAtual: 0, hpAtual: 5000, hpMax: 5000, nivel: 30, juramentoAtivo: true, fatorDoJuramento });
    expect(def(0.85).danoEfetivo).toBeGreaterThan(def(1).danoEfetivo);
    expect(def(1).juramentoAplicado).toBe(true);
  });
});

describe('Árvore dos Caminhos no motor: lote 6 (defesa, cura e Sobreescudo)', () => {
  beforeEach(() => registrarHabilidadesDeSubclasse());
  const ctx = (): ContextoHabilidade => ({ atacante: { hp: 100, hpMax: 100, nivel: 30 }, alvo: { hp: 1000, hpMax: 1000, sobreescudo: 0, mitigacaoFisica: 0, mitigacaoMagica: 0 }, danoBase: 100 });
  const res = (id: string) => obterHabilidade(id)!.executar(ctx());

  it('as passivas das subclasses reduzem mais o dano recebido', () => {
    const h = { [P + 'bar-casca-reduz-mais']: 4, [P + 'due-postura-mais']: 4, [P + 'sab-sabedoria-reduz-mais']: 4 };
    expect(reducaoDaPassivaDaArvore(h, true)).toBe(8);
    expect(reducaoDaPassivaDaArvore(h, false)).toBe(4);
    expect(reducaoDaPassivaDaArvore(undefined, true)).toBe(0);
  });

  it('o alvo Marcado recebe mais dano', () => {
    const h = { [P + 'marcado-recebe-mais']: 8 };
    expect(bonusDanoDaArvore(h, { rodada: 1, alvoMarcado: true })).toBe(8);
    expect(bonusDanoDaArvore(h, { rodada: 1, alvoMarcado: false })).toBe(0);
  });

  it('o limite de Marcas sobe de 5 para 6 e a 6ª vale +3%', () => {
    expect(bonusDanoPorMarcas(6)).toBe(15);
    expect(bonusDanoPorMarcas(6, 1)).toBe(18);
    const alvo: { marcas?: number } = {};
    adicionarMarcas(alvo, 10, 1);
    expect(alvo.marcas).toBe(6);
  });

  it('curas e escudo das habilidades de subclasse', () => {
    const imp = res('colosso_impacto_sismico');
    const ic = comModificadoresDaArvore(imp, { [P + 'bar-impacto-cura-mais']: 5, [P + 'bar-impacto-escudo-maior']: 25 });
    expect(ic.curaPercentualHpMax).toBe(imp.curaPercentualHpMax + 5);
    const esc = (r: typeof imp) => r.efeitosNoUsuario!.find((e) => e.efeito === 'escudoTemporario')!.valorPercentual;
    expect(esc(ic)).toBeCloseTo(esc(imp) * 1.25);
    const gol = res('colosso_golpe_esmagador');
    expect(comModificadoresDaArvore(gol, { [P + 'bar-golpe-esmagador-cura-mais']: 5 }).curaPercentualDanoCausado).toBe(gol.curaPercentualDanoCausado + 5);
    const jul = res('inquisidor_julgamento_final');
    expect(comModificadoresDaArvore(jul, { [P + 'inq-julgamento-cura-mais']: 10 }).curaPercentualDanoCausado).toBe(jul.curaPercentualDanoCausado + 10);
    const prece = res('sacerdote_prece_de_cura');
    const pc = comModificadoresDaArvore(prece, { [P + 'sac-prece-cura-mais']: 5 });
    const cura = (r: typeof prece) => (r.efeitosCura!.find((c) => c.efeito === 'limpeza') as { percentualHpMax: number }).percentualHpMax;
    expect(cura(pc)).toBe(cura(prece) + 5);
    const sen = res('inquisidor_sentenca');
    expect(comModificadoresDaArvore(sen, { [P + 'inq-sentenca-sombrio-mais']: 15 }).bonusContraElementoAlvo!.percentual).toBe(sen.bonusContraElementoAlvo!.percentual + 15);
  });

  it('os textos novos: Ponto Fraco, Foco do Kensei, Fogo Sagrado', () => {
    const e = res('assassino_estocada_furtiva');
    expect((comModificadoresDaArvore(e, { [P + 'ban-ponto-fraco-mais']: 5 }).efeitosNoAlvo![0] as { percentual: number }).percentual).toBe((e.efeitosNoAlvo![0] as { percentual: number }).percentual + 5);
    const l = res('kensei_lamina_desembainhada');
    expect(comModificadoresDaArvore(l, { [P + 'ken-desembainhada-foco-mais']: 10 }).foco!.ignorarDefesaPercentual).toBe(l.foco!.ignorarDefesaPercentual + 10);
    const f = res('inquisidor_fogo_sagrado');
    expect((comModificadoresDaArvore(f, { [P + 'inq-fogo-enfraquece-mais']: 5 }).efeitosNoAlvo![0] as { percentual: number }).percentual).toBe((f.efeitosNoAlvo![0] as { percentual: number }).percentual + 5);
  });

  it('a Fé Inabalável dá mais eficácia por carga', () => {
    expect(aplicarCargasFeInabalavel(100, 2, 30, true, 0, 2, 5).percentualBonusEficacia).toBe(2 * (15 + 5));
  });

  const FORTE: MonsterDefinition = { ...ALVO, atributos: { ...ALVO.atributos, forca: 1500 } };
  const hAtq = (classeId: string, h: Record<string, number>, extra: Partial<Combatente> = {}) =>
    resolverCombate({ ...heroi(h), classeId, nivel: 30, ...extra }, classeId === 'cavaleiro' ? FORTE : ALVO, 11, { rngStatus: () => 99.9 });

  it('no motor: a Fúria Selvagem dá Sobreescudo e a Força a mais aumenta o dano', () => {
    const furia = (h: Record<string, number>) => hAtq('barbaro', h).logTurnos.flatMap((t) => t.ataques).filter((a) => a.atacante === 'Herói' && a.habilidadeAcionada === 'Fúria Selvagem')[0];
    expect(furia({ [P + 'bar-furia-forca-mais']: 1 }).danoBruto).toBeGreaterThan(furia({}).danoBruto);
  });

  it('no motor: o Juramento devolve mais dano com o nó', () => {
    const ret = (h: Record<string, number>) => hAtq('cavaleiro', h, { contadorJuramentoGuardiao: 6 }).logTurnos[0].ataques.find((a) => a.atacante === 'Alvo de Teste')!.danoRetaliado ?? 0;
    expect(ret({})).toBeGreaterThan(0);
    expect(ret({ [P + 'juramento-devolve-mais']: 10 })).toBeGreaterThan(ret({}));
  });

  it('no motor: a Postura Reflexiva devolve parte do dano', () => {
    const ret = (h: Record<string, number>) => hAtq('cavaleiro', h, { contadorPosturaGuardiao: 2 }).logTurnos[0].ataques.find((a) => a.atacante === 'Alvo de Teste')!.danoRetaliado ?? 0;
    expect(ret({ [P + 'postura-reflete']: 10 })).toBeGreaterThan(ret({}));
  });

  it('no motor: a Bênção Divina do Profeta passa a causar dano e cura mais', () => {
    const bencao = (h: Record<string, number>) => hAtq('profeta', h, { hp: 2000 }).logTurnos.flatMap((t) => t.ataques).filter((a) => a.atacante === 'Herói' && a.habilidadeAcionada === 'Bênção Divina')[0];
    expect(bencao({}).danoBruto).toBe(0);
    expect(bencao({ [P + 'prof-bencao-dano']: 80 }).danoBruto).toBeGreaterThan(0);
  });
});

describe('Árvore dos Caminhos no motor: lote 7 (Pedras angulares)', () => {
  it('toda Pedra angular dos Caminhos está na tabela do motor', () => {
    const pedras = CAMINHOS_DA_ARVORE.flatMap((c) => c.nos).filter((n) => n.tipo === 'pedra').flatMap((n) => n.efeitos.flatMap((e) => (e.tipo === 'gancho' ? [e.gancho] : [])));
    expect(pedras.length).toBe(18);
    for (const id of pedras) expect(PEDRAS_DA_ARVORE[id], id).toBeDefined();
  });

  it('dispara uma vez só, abaixo de 30% de HP', () => {
    const h = { [P + 'bar-pedra-rugido']: 20 };
    const estado: EstadoDaPedra = {};
    expect(dispararPedrasDaArvore(h, estado, 30, 100, 4)).toBeNull();
    expect(dispararPedrasDaArvore({}, estado, 10, 100, 4)).toBeNull();
    const d = dispararPedrasDaArvore(h, estado, 29, 100, 4)!;
    expect(d.curaPercentualHp).toBe(8);
    expect(estado.ativa).toMatchObject({ dano: 20, reducao: 10, ate: 7 });
    expect(dispararPedrasDaArvore(h, estado, 10, 100, 5)).toBeNull();
    expect(pedraAtivaEm(estado, 7)).not.toBeNull();
    expect(pedraAtivaEm(estado, 8)).toBeNull();
  });

  it('pendências: Queimadura garantida, limpeza e o inimigo perde a ação', () => {
    const e1: EstadoDaPedra = {};
    dispararPedrasDaArvore({ [P + 'arq-pedra-supernova']: 25 }, e1, 10, 100, 1);
    expect(e1.queimaduraGarantida).toBe(true);
    const e2: EstadoDaPedra = {};
    dispararPedrasDaArvore({ [P + 'sac-pedra-ressurreicao']: 20 }, e2, 10, 100, 1);
    expect(e2.limpezaPendente).toBe(true);
    expect(dispararPedrasDaArvore({ [P + 'due-pedra-duelo']: 20 }, {}, 10, 100, 1)!.inimigoPerdeAcao).toBe(true);
    expect(dispararPedrasDaArvore({ [P + 'feit-pedra-conjuncao']: 10 }, {}, 10, 100, 1)!.cataclismoNaHora).toBe(true);
    expect(dispararPedrasDaArvore({ [P + 'sam-pedra-honra']: 20 }, {}, 10, 100, 1)!.iaijutsuNaHora).toBe(true);
  });

  const FORTE: MonsterDefinition = { ...ALVO, atributos: { ...ALVO.atributos, forca: 400 } };
  const luta7 = (h: Record<string, number>, classeId = 'barbaro') =>
    resolverCombate({ ...heroi(h), classeId, nivel: 30, hp: 1000 }, FORTE, 11, { rngStatus: () => 99.9 });
  const ataqueN = (r: ReturnType<typeof luta7>, quem: string, turno: number) => r.logTurnos[turno]?.ataques.find((a) => a.atacante === quem)!;

  it('no motor: Pedra do Estandarte (+20% de dano, −10% recebido) vale depois do disparo', () => {
    const sem = luta7({});
    const com = luta7({ [P + 'pedra-estandarte']: 20 });
    expect(ataqueN(com, 'Herói', 1).danoBruto).toBeGreaterThan(ataqueN(sem, 'Herói', 1).danoBruto);
    expect(ataqueN(com, 'Alvo de Teste', 1).danoBruto).toBeLessThan(ataqueN(sem, 'Alvo de Teste', 1).danoBruto);
    expect(ataqueN(com, 'Alvo de Teste', 0).danoBruto).toBe(ataqueN(sem, 'Alvo de Teste', 0).danoBruto);
  });

  it('no motor: a Pedra cura quando dispara (Rugido: 8% do HP máximo)', () => {
    const sem = luta7({});
    const com = luta7({ [P + 'bar-pedra-rugido']: 20 });
    expect(ataqueN(com, 'Alvo de Teste', 0).hpRestante).toBeGreaterThan(ataqueN(sem, 'Alvo de Teste', 0).hpRestante);
  });

  it('no motor: a Pedra da Duelo faz o inimigo perder a ação', () => {
    const r = luta7({ [P + 'due-pedra-duelo']: 20 });
    expect(ataqueN(r, 'Alvo de Teste', 1).incapacitado).toBe('distracao');
  });
});
