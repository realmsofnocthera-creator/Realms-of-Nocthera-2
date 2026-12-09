import { describe, it, expect } from 'vitest';
import {
  bonusChanceStatusRelativa,
  bonusDanoDeArmadura,
  bonusDanoElementalDeArmadura,
  danoRefletidoDeArmadura,
  rouboDeVidaDeArmadura,
  type EstadoGolpeArmadura,
} from '@/game/combate/habilidadesArmaduraCombate';
import { HABILIDADES_ARMADURA_APLICADAS } from '@/game/habilidadesArmaduraEfeitos';
import { efeitoEstaticoDaHabilidade, somarEfeitosEstaticos } from '@/game/habilidadesArmaduraEfeitos';
import { HABILIDADES_ARMADURA } from '@/rules/habilidadesArmadura';
import { Combatente, resolverCombate } from '@/game/combat';
import { MONSTROS_CACADA_MAP } from '@/rules/cacada';

/** As 20 exclusivas dos conjuntos 10★ a 12★ (propostas de 01/12/2026, a confirmar): os números por nível. */
const sempre: EstadoGolpeArmadura = { hpAtacante: 100, hpMaxAtacante: 100, sobreescudoAtacante: 0, sobreescudoMaxAtacante: 0, hpAlvo: 100, hpMaxAlvo: 100, alvoEnfurecido: false };
const poucaVida: EstadoGolpeArmadura = { ...sempre, hpAtacante: 40 };
const exclusivas = HABILIDADES_ARMADURA.filter((h) => h.exclusivaDe && /(10|11|12)★/.test(h.parte));

describe('Exclusivas do Grau II no motor', () => {
  it('são 20 (4 por estrela da 10★ e da 11★ e 12 da 12★), todas já valem no combate', () => {
    expect(exclusivas.map((h) => h.id)).toHaveLength(20);
    for (const h of exclusivas) {
      expect(h.situacao, h.id).toBe('motorAtual');
      expect(HABILIDADES_ARMADURA_APLICADAS.has(h.id), h.id).toBe(true);
    }
  });

  it('dano elemental: +5%, +10% e +15% nos elementos de cada uma, e nada nos outros', () => {
    const casos: [string, string[]][] = [
      ['brasa-de-nythralis', ['fogo', 'sombrio']], ['veu-de-umbrakhaan', ['sombrio']], ['sentenca-de-aurelhion', ['sagrado']], ['teia-de-nhyssara', ['gelo']],
      ['tempestade-de-veyranthor', ['relampago']], ['coroa-de-valdrakhor', ['vento']], ['asas-de-seraphyel', ['fogo', 'sagrado']], ['forja-de-kragmoor', ['fogo']],
      ['olhar-de-ishvaleth', ['sombrio']], ['mare-de-thyrmakar', ['relampago']], ['monte-de-vhorgrim', ['terra']], ['veus-de-nyxarael', ['sombrio']],
      ['geada-de-cryshanth', ['gelo']], ['cobranca-de-morgaroth', ['fogo', 'sombrio']], ['coro-de-elythrael', ['sagrado']], ['ruina-de-drazhkorath', ['fogo', 'vento']],
      ['julgamento-de-ozrakhael', ['sagrado', 'sombrio']],
    ];
    for (const [id, elementos] of casos) {
      for (const el of ['fogo', 'gelo', 'relampago', 'terra', 'vento', 'sagrado', 'sombrio'] as const) {
        const esperado = elementos.includes(el) ? [5, 10, 15] : [0, 0, 0];
        expect([1, 2, 3].map((n) => bonusDanoElementalDeArmadura({ [id]: n }, undefined, el, sempre)), `${id} ${el}`).toEqual(esperado);
      }
    }
    // Instante de Zhallurex nível 3: +10% de dano de Vento
    expect(bonusDanoElementalDeArmadura({ 'instante-de-zhallurex': 3 }, undefined, 'vento', sempre)).toBe(10);
    expect(bonusDanoElementalDeArmadura({ 'instante-de-zhallurex': 2 }, undefined, 'vento', sempre)).toBe(0);
  });

  it('chance de status (bônus relativo) de cada uma', () => {
    const casos: [string, Parameters<typeof bonusChanceStatusRelativa>[1], number[]][] = [
      ['sentenca-de-aurelhion', 'loucura', [10, 15, 20]], ['tempestade-de-veyranthor', 'paralisia', [10, 15, 20]], ['mare-de-thyrmakar', 'paralisia', [10, 15, 20]],
      ['geada-de-cryshanth', 'congelamento', [10, 15, 20]], ['instante-de-zhallurex', 'sono', [10, 15, 20]], ['cobranca-de-morgaroth', 'sangramento', [10, 15, 20]],
      ['ruina-de-drazhkorath', 'queimadura', [10, 15, 20]], ['brasa-de-nythralis', 'queimadura', [0, 0, 10]], ['veu-de-umbrakhaan', 'maldicao', [0, 0, 10]],
      ['fome-de-morthalak', 'podridaoEscarlate', [0, 0, 10]], ['teia-de-nhyssara', 'congelamento', [0, 0, 10]], ['coroa-de-valdrakhor', 'sono', [0, 0, 10]],
      ['asas-de-seraphyel', 'queimadura', [0, 0, 10]], ['olhar-de-ishvaleth', 'maldicao', [0, 0, 10]], ['monte-de-vhorgrim', 'paralisia', [0, 0, 10]],
      ['veus-de-nyxarael', 'veneno', [0, 0, 10]], ['coro-de-elythrael', 'loucura', [0, 0, 10]], ['julgamento-de-ozrakhael', 'podridaoEscarlate', [0, 0, 10]],
    ];
    for (const [id, status, esperado] of casos) {
      expect([1, 2, 3].map((n) => bonusChanceStatusRelativa({ [id]: n }, status, sempre)), id).toEqual(esperado);
      expect(bonusChanceStatusRelativa({ [id]: 3 }, 'veneno' === status ? 'sono' : 'veneno', sempre), `${id} em outro status`).toBe(0);
    }
  });

  it('dano: Fome de Morthalak +4/8/12% e +5% com o HP abaixo de 50% no nível 3 (Veyranthor, Thyrmakar, Cryshanth e Drazhkorath)', () => {
    expect([1, 2, 3].map((n) => bonusDanoDeArmadura({ 'fome-de-morthalak': n }, sempre))).toEqual([4, 8, 12]);
    for (const id of ['tempestade-de-veyranthor', 'mare-de-thyrmakar', 'geada-de-cryshanth', 'ruina-de-drazhkorath']) {
      expect(bonusDanoDeArmadura({ [id]: 3 }, sempre), id).toBe(0);
      expect(bonusDanoDeArmadura({ [id]: 3 }, poucaVida), id).toBe(5);
      expect(bonusDanoDeArmadura({ [id]: 2 }, poucaVida), id).toBe(0);
    }
  });

  it('cura pelo dano causado e dano devolvido', () => {
    expect([1, 2, 3].map((n) => rouboDeVidaDeArmadura({ 'veu-de-umbrakhaan': n }))).toEqual([1, 2, 3]);
    expect([1, 2, 3].map((n) => rouboDeVidaDeArmadura({ 'fome-de-morthalak': n }))).toEqual([2, 3, 5]);
    expect([1, 2, 3].map((n) => rouboDeVidaDeArmadura({ 'cobranca-de-morgaroth': n }))).toEqual([0, 0, 3]);
    expect(rouboDeVidaDeArmadura({ 'olhar-de-ishvaleth': 3, 'manto-de-urdumor': 3 })).toBe(6); // soma com as de outros conjuntos
    expect(danoRefletidoDeArmadura({ 'forja-de-kragmoor': 3 }, 100, true)).toBe(5);
    expect(danoRefletidoDeArmadura({ 'forja-de-kragmoor': 3 }, 100, false)).toBe(0);
    expect(danoRefletidoDeArmadura({ 'forja-de-kragmoor': 2 }, 100, true)).toBe(0);
  });

  it('parte fixa: Agilidade, mitigação, resistência e Sobreescudo inicial', () => {
    for (const id of ['brasa-de-nythralis', 'teia-de-nhyssara', 'asas-de-seraphyel', 'veus-de-nyxarael', 'instante-de-zhallurex']) {
      expect([1, 2, 3].map((n) => efeitoEstaticoDaHabilidade(id, n)?.agilidadePercentual), id).toEqual([4, 8, 12]);
    }
    for (const id of ['coroa-de-valdrakhor', 'forja-de-kragmoor']) expect([1, 2, 3].map((n) => efeitoEstaticoDaHabilidade(id, n)?.mitigacaoPercentual), id).toEqual([4, 8, 12]);
    expect([1, 2, 3].map((n) => efeitoEstaticoDaHabilidade('monte-de-vhorgrim', n)?.mitigacaoPercentual)).toEqual([5, 10, 15]);
    expect([1, 2, 3].map((n) => efeitoEstaticoDaHabilidade('coro-de-elythrael', n)?.resistenciaElemental?.sombrio)).toEqual([3, 6, 9]);
    expect(efeitoEstaticoDaHabilidade('sentenca-de-aurelhion', 3)?.resistenciaElemental?.sombrio).toBe(5);
    expect([1, 2, 3].map((n) => efeitoEstaticoDaHabilidade('casca-de-gravoskar', n)?.sobreescudoInicialPercentual)).toEqual([5, 8, 12]);
    expect(somarEfeitosEstaticos({ 'casca-de-gravoskar': 3 })).toMatchObject({ sobreescudoInicialPercentual: 12, mitigacaoPercentual: 5 });
  });

  it('uma luta com um conjunto cheio de exclusivas roda inteira e termina', () => {
    const heroi: Combatente = {
      nome: 'Teste', hp: 30000, hpMax: 30000, sobreescudo: 3000, nivel: 50, ouro: 0, classeId: 'cavaleiro', racaId: 'humano',
      atributos: { vigor: 150, sorte: 0, forca: 200, vitalidade: 100, arcano: 0, inteligencia: 0, agilidade: 40 },
      equipamento: {
        bonusDanoFisicoPercentual: 0, bonusDanoMagicoPercentual: 0, bonusChanceCriticoPontos: 0, bonusChanceEfeitosPontos: 0, statusArma: [],
        elementosArma: ['fogo', 'sombrio'],
        sobreescudoMaximo: 3000,
        habilidadesArmadura: { 'fome-de-morthalak': 3, 'cobranca-de-morgaroth': 3, 'forja-de-kragmoor': 3, 'ruina-de-drazhkorath': 3, 'brasa-de-nythralis': 3 },
      },
    };
    for (const id of ['seraphyel', 'drazhkorath', 'ozrakhael']) {
      const r = resolverCombate(heroi, MONSTROS_CACADA_MAP[id], 12);
      expect(['personagem', 'monstro']).toContain(r.vencedor);
    }
  });
});
