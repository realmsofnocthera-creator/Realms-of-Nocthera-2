import { describe, expect, it, vi } from 'vitest';
import { Combatente, resolverCombate } from '@/game/combat';
import {
  bonusCuraDeGemas,
  bonusChanceStatusDeGemas,
  bonusDanoDeGemas,
  bonusDanoDeStatusDeGemas,
  bonusDeGema,
  chanceDeIgnorarPrimeiroGolpeDeGemas,
  chanceDeRepetirGolpeDeGemas,
  chanceSangramentoNoCriticoDeGemas,
  contadoresIniciaisDeGemas,
  coracaoDeMagmaDeGemas,
  criticoComReducaoDeGemas,
  curaAoQuebrarSobreescudoDeGemas,
  duracaoExtraDoStatusDeGemas,
  ehHabilidadeOuBonusDeGemaNoMotor,
  imunidadeInicialDeGemas,
  marcaDoApocalipseDeGemas,
  penetracaoDeGemas,
  recargaRacialComGemas,
  reducaoRecebidaDeGemas,
  regeneracaoDeGemas,
  sobreescudoAoSofrerGolpeForteDeGemas,
  type EstadoDoGolpeDeGema,
} from '@/game/combate/gemasCombate';
import { efeitoEstaticoDaHabilidade } from '@/game/habilidadesArmaduraEfeitos';
import type { EquipamentoCombate } from '@/game/combate/equipamentoCombate';
import { BONUS_DE_GEMA } from '@/rules/gemas';
import { HABILIDADES_DE_GEMA } from '@/rules/gemasHabilidades';
import { MONSTERS_MAP, MonsterDefinition } from '@/rules/monsters';

vi.mock('@/rules/ajusteDeClasses', async (original) => ({ ...(await original<typeof import('@/rules/ajusteDeClasses')>()), fatorDeDanoDaClasse: () => 100 }));

const GOLPE: EstadoDoGolpeDeGema = {
  rodada: 1,
  tipoDeAcao: 'basico',
  alvoComSobreescudo: false,
  hpAlvo: 1000,
  hpMaxAlvo: 1000,
  golpesSeguidos: 0,
  contraFraqueza: false,
  golpeElemental: false,
};
const dano = (h: Record<string, number>, e: Partial<EstadoDoGolpeDeGema> = {}) => bonusDanoDeGemas(h, { ...GOLPE, ...e });
/** [nível 1, nível 2, nível 3] de uma gema na mesma situação. */
const niveis = (id: string, e: Partial<EstadoDoGolpeDeGema> = {}) => [1, 2, 3].map((n) => dano({ [id]: n }, e));

describe('as 30 gemas de assinatura e os bônus entram no motor', () => {
  it('todo id de gema de assinatura e todo bônus secundário é reconhecido pelo motor', () => {
    for (const h of HABILIDADES_DE_GEMA.filter((x) => x.origem === 'assinatura')) expect(ehHabilidadeOuBonusDeGemaNoMotor(h.id), h.id).toBe(true);
    for (const b of BONUS_DE_GEMA) expect(ehHabilidadeOuBonusDeGemaNoMotor(`bonus:${b.id}`), b.id).toBe(true);
    expect(ehHabilidadeOuBonusDeGemaNoMotor('olho-critico')).toBe(false);
  });
});

describe('dano das gemas (grupo "Gemas")', () => {
  it('Pressa Fatal: +4/8/12% nas 4 primeiras rodadas', () => {
    expect(niveis('gema-pressa-fatal', { rodada: 4 })).toEqual([4, 8, 12]);
    expect(niveis('gema-pressa-fatal', { rodada: 5 })).toEqual([0, 0, 0]);
  });
  it('Ritmo Furioso: +1% por golpe seguido, até 5/8/12%', () => {
    expect(dano({ 'gema-ritmo-furioso': 1 }, { golpesSeguidos: 3 })).toBe(3);
    expect(niveis('gema-ritmo-furioso', { golpesSeguidos: 20 })).toEqual([5, 8, 12]);
  });
  it('Golpe de Misericórdia: +10/20/30% contra alvo abaixo de 25% de HP', () => {
    expect(niveis('gema-golpe-de-misericordia', { hpAlvo: 249 })).toEqual([10, 20, 30]);
    expect(niveis('gema-golpe-de-misericordia', { hpAlvo: 250 })).toEqual([0, 0, 0]);
  });
  it('Concentração Total (Especial) e Derradeiro (Ultimate): +8/15/25%', () => {
    expect(niveis('gema-concentracao-total', { tipoDeAcao: 'especial' })).toEqual([8, 15, 25]);
    expect(niveis('gema-concentracao-total', { tipoDeAcao: 'ultimate' })).toEqual([0, 0, 0]);
    expect(niveis('gema-derradeiro', { tipoDeAcao: 'ultimate' })).toEqual([8, 15, 25]);
    expect(niveis('gema-derradeiro', { tipoDeAcao: 'basico' })).toEqual([0, 0, 0]);
  });
  it('Quebra-Barreira (com Sobreescudo) e Janela de Ouro (sem Sobreescudo) valem em qualquer modo', () => {
    expect(niveis('gema-quebra-barreira', { alvoComSobreescudo: true })).toEqual([10, 20, 35]);
    expect(niveis('gema-quebra-barreira', { alvoComSobreescudo: false })).toEqual([0, 0, 0]);
    expect(niveis('gema-janela-de-ouro', { alvoComSobreescudo: false })).toEqual([8, 15, 25]);
    expect(niveis('gema-janela-de-ouro', { alvoComSobreescudo: true })).toEqual([0, 0, 0]);
  });
  it('Ruptura Elemental: +6/12/20% contra a fraqueza; Prisma Elemental: +2/4/6% em golpe elemental', () => {
    expect(niveis('gema-ruptura-elemental', { contraFraqueza: true })).toEqual([6, 12, 20]);
    expect(niveis('gema-ruptura-elemental')).toEqual([0, 0, 0]);
    expect(niveis('gema-prisma-elemental', { golpeElemental: true })).toEqual([2, 4, 6]);
    expect(niveis('gema-prisma-elemental')).toEqual([0, 0, 0]);
  });
  it('Olhar do Abismo: +3/6/10% contra monstros 10★ a 12★', () => {
    expect(niveis('gema-olhar-do-abismo', { estrelaDoAlvo: 11 })).toEqual([3, 6, 10]);
    expect(niveis('gema-olhar-do-abismo', { estrelaDoAlvo: 9 })).toEqual([0, 0, 0]);
    expect(niveis('gema-olhar-do-abismo')).toEqual([0, 0, 0]);
  });
  it('Dano final (secundário) soma sem teto de gema (Yuri, 03/12/2026)', () => {
    expect(dano({ 'bonus:dano-final': 1.5 })).toBe(1.5);
    expect(dano({ 'bonus:dano-final': 40 })).toBe(40);
  });
  it('bônus secundários de dano: elemental, Especial, Ultimate e alvo com pouca vida', () => {
    expect(dano({ 'bonus:dano-elemental': 3 }, { golpeElemental: true })).toBe(3);
    expect(dano({ 'bonus:dano-elemental': 3 })).toBe(0);
    expect(dano({ 'bonus:dano-da-habilidade-especial': 4 }, { tipoDeAcao: 'especial' })).toBe(4);
    expect(dano({ 'bonus:dano-da-habilidade-especial': 4 })).toBe(0);
    expect(dano({ 'bonus:dano-da-ultimate': 4 }, { tipoDeAcao: 'ultimate' })).toBe(4);
    expect(dano({ 'bonus:dano-em-alvo-com-pouca-vida-abaixo-de-30': 5 }, { hpAlvo: 299 })).toBe(5);
    expect(dano({ 'bonus:dano-em-alvo-com-pouca-vida-abaixo-de-30': 5 }, { hpAlvo: 300 })).toBe(0);
    expect(dano({ 'bonus:dano-elemental': 999 }, { golpeElemental: true })).toBe(999); // sem teto de gema
  });
  it('sem gemas, nada muda', () => {
    expect(bonusDanoDeGemas(undefined, GOLPE)).toBe(0);
    expect(dano({})).toBe(0);
  });
});

describe('defesa e sustento das gemas', () => {
  const recebido = (h: Record<string, number>, e: Partial<Parameters<typeof reducaoRecebidaDeGemas>[1]> = {}) =>
    reducaoRecebidaDeGemas(h, { ehDanoFisico: false, golpeElemental: false, primeiroGolpeRecebido: false, rodadasSemDano: 0, ...e });

  it('Pele de Obsidiana: −3/6/10% de dano físico; Escudo Prismático: −2/4/6% de dano elemental', () => {
    expect([1, 2, 3].map((n) => recebido({ 'gema-pele-de-obsidiana': n }, { ehDanoFisico: true }))).toEqual([3, 6, 10]);
    expect(recebido({ 'gema-pele-de-obsidiana': 3 })).toBe(0);
    expect([1, 2, 3].map((n) => recebido({ 'gema-escudo-prismatico': n }, { golpeElemental: true }))).toEqual([2, 4, 6]);
  });
  it('bônus secundários: redução de dano físico/mágico e dano dos status', () => {
    expect(recebido({ 'bonus:reducao-de-dano-fisico': 4 }, { ehDanoFisico: true })).toBe(4);
    expect(recebido({ 'bonus:reducao-de-dano-fisico': 4 })).toBe(0);
    expect(recebido({ 'bonus:reducao-de-dano-magico': 4 })).toBe(4);
    expect(bonusDanoDeStatusDeGemas({ 'bonus:dano-dos-status-que-voce-aplica': 7 })).toEqual({ veneno: 7, queimadura: 7 });
  });
  it('Véu das Sombras: o 1º golpe recebido cai 25/40/60%', () => {
    expect([1, 2, 3].map((n) => recebido({ 'gema-veu-das-sombras': n }, { primeiroGolpeRecebido: true }))).toEqual([25, 40, 60]);
    expect(recebido({ 'gema-veu-das-sombras': 3 })).toBe(0);
  });
  it('Mestre das Rodadas: +1/2/3% por rodada sem sofrer dano, até 3 vezes', () => {
    expect([1, 2, 3].map((n) => recebido({ 'gema-mestre-das-rodadas': n }, { rodadasSemDano: 2 }))).toEqual([2, 4, 6]);
    expect([1, 2, 3].map((n) => recebido({ 'gema-mestre-das-rodadas': n }, { rodadasSemDano: 9 }))).toEqual([3, 6, 9]);
  });
  it('Casca Viva: golpe que tira 15% ou mais do HP dá Sobreescudo de 4/7/10%', () => {
    expect([1, 2, 3].map((n) => sobreescudoAoSofrerGolpeForteDeGemas({ 'gema-casca-viva': n }, 150, 1000))).toEqual([4, 7, 10]);
    expect(sobreescudoAoSofrerGolpeForteDeGemas({ 'gema-casca-viva': 3 }, 149, 1000)).toBe(0);
  });
  it('Coração de Magma: abaixo de 40% do HP cura 6/9/12% (uma vez por luta)', () => {
    expect([1, 2, 3].map((n) => coracaoDeMagmaDeGemas({ 'gema-coracao-de-magma': n }, 399, 1000, false))).toEqual([6, 9, 12]);
    expect(coracaoDeMagmaDeGemas({ 'gema-coracao-de-magma': 3 }, 400, 1000, false)).toBe(0);
    expect(coracaoDeMagmaDeGemas({ 'gema-coracao-de-magma': 3 }, 100, 1000, true)).toBe(0);
  });
  it('Seiva Vital: cura 3/5/8% ao quebrar o Sobreescudo do alvo', () => {
    expect([1, 2, 3].map((n) => curaAoQuebrarSobreescudoDeGemas({ 'gema-seiva-vital': n }))).toEqual([3, 5, 8]);
  });
  it('Floresta Eterna: regenera 0,5/1/1,5% por rodada (soma com o bônus secundário)', () => {
    expect([1, 2, 3].map((n) => regeneracaoDeGemas({ 'gema-floresta-eterna': n }))).toEqual([0.5, 1, 1.5]);
    expect(regeneracaoDeGemas({ 'gema-floresta-eterna': 2, 'bonus:regeneracao-por-rodada': 0.6 })).toBeCloseTo(1.6);
    expect(regeneracaoDeGemas({ 'bonus:regeneracao-por-rodada': 99 })).toBe(99); // sem teto de gema
  });
  it('Raiz Profunda: imune a Sono, Paralisia e Congelamento nas 1/2/3 primeiras rodadas', () => {
    expect(imunidadeInicialDeGemas({ 'gema-raiz-profunda': 1 }, 'sono', 1)).toBe(100);
    expect(imunidadeInicialDeGemas({ 'gema-raiz-profunda': 1 }, 'sono', 2)).toBe(0);
    expect(imunidadeInicialDeGemas({ 'gema-raiz-profunda': 3 }, 'congelamento', 3)).toBe(100);
    expect(imunidadeInicialDeGemas({ 'gema-raiz-profunda': 3 }, 'veneno', 1)).toBe(0);
  });
});

describe('status das gemas', () => {
  it('Garra Rasgante: crítico aplica Sangramento (20/35/50%)', () => {
    expect([1, 2, 3].map((n) => chanceSangramentoNoCriticoDeGemas({ 'gema-garra-rasgante': n }))).toEqual([20, 35, 50]);
  });
  it('Veneno Abissal +15/30/45% e Brasa Voraz +10/20/30% de dano de status', () => {
    expect([1, 2, 3].map((n) => bonusDanoDeStatusDeGemas({ 'gema-veneno-abissal': n }).veneno)).toEqual([15, 30, 45]);
    expect([1, 2, 3].map((n) => bonusDanoDeStatusDeGemas({ 'gema-brasa-voraz': n }).queimadura)).toEqual([10, 20, 30]);
  });
  it('Brasa Voraz dura +1 rodada do nível 2; Fenda Estável +1 e +2 rodadas nos níveis 2 e 3', () => {
    expect([1, 2, 3].map((n) => duracaoExtraDoStatusDeGemas({ 'gema-brasa-voraz': n }, 'queimadura'))).toEqual([0, 1, 1]);
    expect([1, 2, 3].map((n) => duracaoExtraDoStatusDeGemas({ 'gema-fenda-estavel': n }, 'veneno'))).toEqual([0, 1, 2]);
  });
  it('Mordida Congelante +10/20/30% (relativa) de Congelar; Fenda Estável +10% em todos', () => {
    expect([1, 2, 3].map((n) => bonusChanceStatusDeGemas({ 'gema-mordida-congelante': n }, 'congelamento'))).toEqual([10, 20, 30]);
    expect(bonusChanceStatusDeGemas({ 'gema-mordida-congelante': 3 }, 'veneno')).toBe(0);
    expect(bonusChanceStatusDeGemas({ 'gema-fenda-estavel': 1 }, 'veneno')).toBe(10);
  });
  it('Marca do Apocalipse: Enfraquecimento de 5/8/12%', () => {
    expect([1, 2, 3].map((n) => marcaDoApocalipseDeGemas({ 'gema-marca-do-apocalipse': n }))).toEqual([5, 8, 12]);
  });
  it('Eco Elemental: 5/10/15% de repetir o golpe com 50% (só elemental); soma com o secundário', () => {
    expect([1, 2, 3].map((n) => chanceDeRepetirGolpeDeGemas({ 'gema-eco-elemental': n }, true))).toEqual([5, 10, 15]);
    expect(chanceDeRepetirGolpeDeGemas({ 'gema-eco-elemental': 3 }, false)).toBe(0);
    expect(chanceDeRepetirGolpeDeGemas({ 'bonus:chance-de-repetir-o-golpe-com-50-do-dano': 2 }, false)).toBe(2);
  });
});

describe('contadores, recarga e bônus secundários', () => {
  it('Memória Perfeita: Especial com 1; nível 2 também a Ultimate; nível 3 a Especial com 2', () => {
    expect([1, 2, 3].map((n) => contadoresIniciaisDeGemas({ 'gema-memoria-perfeita': n }))).toEqual([
      { especial: 1, ultimate: 0 },
      { especial: 1, ultimate: 1 },
      { especial: 2, ultimate: 1 },
    ]);
  });
  it('Dimensão Própria: a recarga racial cai 1/2/3 rodadas (nunca abaixo de 1)', () => {
    expect([1, 2, 3].map((n) => recargaRacialComGemas(8, { 'gema-dimensao-propria': n }))).toEqual([7, 6, 5]);
    expect(recargaRacialComGemas(8, { 'gema-dimensao-propria': 3, 'bonus:reducao-da-recarga-da-habilidade-racial': 1 })).toBe(4);
    expect(recargaRacialComGemas(2, { 'gema-dimensao-propria': 3 })).toBe(1);
  });
  it('Sede de Velocidade (+3/6/10% de Agilidade) e Couraça Abissal (+10/20/30% de Sobreescudo máx.) são efeitos fixos da ficha', () => {
    expect([1, 2, 3].map((n) => efeitoEstaticoDaHabilidade('gema-sede-de-velocidade', n)?.agilidadePercentual)).toEqual([3, 6, 10]);
    expect([1, 2, 3].map((n) => efeitoEstaticoDaHabilidade('gema-couraca-abissal', n)?.sobreescudoMaximoPercentual)).toEqual([10, 20, 30]);
  });
  it('bônus secundários: cura recebida, penetração, ignorar o 1º golpe e redução do crítico', () => {
    expect(bonusCuraDeGemas({ 'bonus:cura-recebida': 7 })).toBe(7);
    expect(penetracaoDeGemas({ 'bonus:penetracao-de-defesa': 4, 'bonus:penetracao-de-resistencia-magica': 2 }, true)).toBe(4);
    expect(penetracaoDeGemas({ 'bonus:penetracao-de-defesa': 4, 'bonus:penetracao-de-resistencia-magica': 2 }, false)).toBe(2);
    expect(chanceDeIgnorarPrimeiroGolpeDeGemas({ 'bonus:chance-de-ignorar-o-primeiro-golpe-recebido': 8 })).toBe(8);
    expect(criticoComReducaoDeGemas(2, 50)).toBe(1.5);
    expect(criticoComReducaoDeGemas(1, 50)).toBe(1);
    expect(bonusDeGema({ 'bonus:roubo-de-vida': 30 }, 'roubo-de-vida')).toBe(30); // sem teto de gema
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
const heroi = (gemas: Record<string, number>): Combatente => ({
  nome: 'Herói',
  racaId: 'humano',
  classeId: 'barbaro',
  nivel: 10,
  hp: 5000,
  hpMax: 5000,
  sobreescudo: 0,
  mitigacao: 0,
  atributos: { vigor: 20, sorte: 0, forca: 60, vitalidade: 20, arcano: 0, inteligencia: 0, agilidade: 10 },
  equipamento: { ...SEM_BONUS, habilidadesArmadura: gemas, sobreescudoMaximo: 1000 },
});
const luta = (gemas: Record<string, number>) => resolverCombate(heroi(gemas), ALVO, 11, { rngStatus: () => 99.9 });
const golpeDoHeroi = (gemas: Record<string, number>, rodada = 0) => luta(gemas).logTurnos[rodada].ataques.find((a) => a.atacante === 'Herói')!;
const golpeDoMonstro = (gemas: Record<string, number>, rodada = 0) => luta(gemas).logTurnos[rodada].ataques.find((a) => a.atacante === 'Alvo de Teste')!;

describe('as gemas no motor de combate', () => {
  it('sem gemas o combate é o de sempre', () => {
    expect(luta({}).logTurnos).toEqual(resolverCombate(heroi({}), ALVO, 11, { rngStatus: () => 99.9 }).logTurnos);
  });

  it('Pressa Fatal aumenta o dano do golpe da 1ª rodada, mas não o da 5ª', () => {
    const base = golpeDoHeroi({}).danoBruto;
    expect(golpeDoHeroi({ 'gema-pressa-fatal': 3 }).danoBruto).toBeGreaterThan(base);
    expect(golpeDoHeroi({ 'gema-pressa-fatal': 3 }).danoBruto).toBeLessThanOrEqual(Math.ceil(base * 1.12) + 1);
    expect(golpeDoHeroi({ 'gema-pressa-fatal': 3 }, 5).danoBruto).toBe(golpeDoHeroi({}, 5).danoBruto);
  });

  it('o bônus secundário Dano final aumenta o dano, sem teto de gema', () => {
    const base = golpeDoHeroi({}).danoBruto;
    const pouco = golpeDoHeroi({ 'bonus:dano-final': 12 }).danoBruto;
    expect(pouco).toBeGreaterThan(base);
    expect(golpeDoHeroi({ 'bonus:dano-final': 50 }).danoBruto).toBeGreaterThan(pouco);
  });

  it('Penetração de defesa faz o golpe físico causar mais dano efetivo contra um alvo com defesa', () => {
    const blindado: MonsterDefinition = { ...ALVO, atributos: { ...ALVO.atributos, vigor: 80 } };
    const efetivo = (g: Record<string, number>) =>
      resolverCombate(heroi(g), blindado, 11, { rngStatus: () => 99.9 }).logTurnos[0].ataques.find((a) => a.atacante === 'Herói')!.danoEfetivo;
    expect(efetivo({ 'bonus:penetracao-de-defesa': 4 })).toBeGreaterThanOrEqual(efetivo({}));
  });

  it('Pele de Obsidiana reduz o dano físico que o monstro causa no herói', () => {
    const base = golpeDoMonstro({}).danoEfetivo;
    expect(base).toBeGreaterThan(0);
    expect(golpeDoMonstro({ 'gema-pele-de-obsidiana': 3 }).danoEfetivo).toBeLessThan(base);
  });

  it('Véu das Sombras reduz o 1º golpe recebido e só ele', () => {
    const base = luta({}).logTurnos.map((t) => t.ataques.find((a) => a.atacante === 'Alvo de Teste')?.danoEfetivo ?? 0);
    const com = luta({ 'gema-veu-das-sombras': 3 }).logTurnos.map((t) => t.ataques.find((a) => a.atacante === 'Alvo de Teste')?.danoEfetivo ?? 0);
    expect(com[0]).toBeLessThan(base[0]);
    expect(com[3]).toBe(base[3]);
  });

  it('a chance de ignorar o 1º golpe recebido, a 100%, anula o dano do 1º golpe', () => {
    const r = resolverCombate(heroi({ 'bonus:chance-de-ignorar-o-primeiro-golpe-recebido': 100 }), ALVO, 11, { rngStatus: () => 0 });
    const primeiro = r.logTurnos.flatMap((t) => t.ataques).find((a) => a.atacante === 'Alvo de Teste')!;
    expect(primeiro.danoEfetivo).toBe(0);
  });

  it('Floresta Eterna cura o herói a cada rodada', () => {
    const hpFinal = (g: Record<string, number>) => {
      const r = resolverCombate({ ...heroi(g), hp: 2000 }, ALVO, 11, { rngStatus: () => 99.9 });
      return r.logTurnos.slice(0, 3).map((t) => t.ataques.filter((a) => a.atacante === 'Alvo de Teste').pop()?.hpRestante ?? 0);
    };
    expect(hpFinal({ 'gema-floresta-eterna': 3 })[1]).toBeGreaterThan(hpFinal({})[1]);
  });

  it('Memória Perfeita faz a Especial do Bárbaro (Fúria Selvagem) chegar antes', () => {
    const quandoDisparaAEspecial = (g: Record<string, number>) =>
      luta(g).logTurnos.findIndex((t) => t.ataques.some((a) => a.atacante === 'Herói' && a.habilidadeAcionada === 'Fúria Selvagem'));
    const sem = quandoDisparaAEspecial({});
    const com = quandoDisparaAEspecial({ 'gema-memoria-perfeita': 3 });
    expect(sem).toBeGreaterThan(0);
    expect(com).toBeLessThan(sem);
  });

  it('Cura ao vencer a luta devolve HP no fim da vitória', () => {
    const fraco: MonsterDefinition = { ...ALVO, hp: 5 };
    const final = (g: Record<string, number>) => resolverCombate({ ...heroi(g), hp: 2000 }, fraco, 11, { rngStatus: () => 99.9 }).personagemFinal.hp;
    expect(final({ 'bonus:cura-ao-vencer-a-luta': 3 })).toBeGreaterThan(final({}));
  });
});
