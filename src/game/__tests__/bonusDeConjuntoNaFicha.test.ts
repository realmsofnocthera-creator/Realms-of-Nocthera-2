import { describe, it, expect } from 'vitest';
import { calcularFichaEquipamento } from '@/game/equipamento';
import type { ArmaPersonagem } from '@/game/forja';
import type { ArmaduraPersonagem } from '@/game/armaduraForja';
import { ARMAS_BASE_MAP } from '@/rules/armasCatalogo';
import { bonusChanceStatusRelativa, bonusDanoDeArmadura, bonusDanoElementalDeArmadura, chanceExtraRelativaEmPontos, rouboDeVidaDeArmadura, HABILIDADES_ARMADURA_NO_MOTOR } from '@/game/combate/habilidadesArmaduraCombate';
import { idDaPassiva, PASSIVAS_COM_EFEITO_FIXO, PASSIVAS_PERIODICAS } from '@/rules/bonusDeConjunto';

/** Bônus de conjunto Divino na ficha: as passivas fixas entram conforme as peças do MESMO conjunto (proposta de 01/12/2026, a confirmar). */
const peca = (id: string, pecaId: string): ArmaduraPersonagem => ({ id, pecaId, atributo: 'vigor', pontos: 50, reforjas: 0, xp: 0, criadaEm: '2026-12-01T00:00:00.000Z' });
const arma = (baseId: string): ArmaDivina => ({ id: 'w1', baseId, categoria: 'espadaGrande', atributo: 'sorte', pontos: 180, reforjas: 0, criadaEm: '2026-12-01T00:00:00.000Z' });
type ArmaDivina = ArmaPersonagem;

const ESPACOS = ['elmo', 'peitoral', 'luvas', 'perneiras', 'botas'] as const;
const pecasDe = (monstro: string, quantas: number) => ESPACOS.slice(0, quantas).map((e) => peca(`${monstro}-${e}`, `${monstro}-divino-${e}`));
const equip = (monstro: string, quantas: number, comArma = false) => ({
  armaId: comArma ? 'w1' : null,
  armadura: Object.fromEntries(ESPACOS.slice(0, quantas).map((e) => [e, `${monstro}-${e}`])),
});

describe('Bônus de conjunto Divino na ficha', () => {
  it('as passivas só ligam com peças do mesmo conjunto: 1 peça nada, 2 peças a 1ª (Seraphyel), 4 a 2ª', () => {
    const f1 = calcularFichaEquipamento(equip('seraphyel', 1), [], pecasDe('seraphyel', 1));
    expect(f1.resistenciaElemental.fogo ?? 0).toBe(0);
    const f2 = calcularFichaEquipamento(equip('seraphyel', 2), [], pecasDe('seraphyel', 2));
    expect(f2.resistenciaElemental).toMatchObject({ fogo: 15, sagrado: 15 });
    expect(f2.passivasDeConjunto).toBeUndefined();
    const f4 = calcularFichaEquipamento(equip('seraphyel', 4), [], pecasDe('seraphyel', 4));
    expect(f4.passivasDeConjunto).toEqual([idDaPassiva('seraphyel-divino', 4)]);
  });

  it('o conjunto que começa em 3 peças (Kragmoor) não liga com 2; peças misturadas não contam', () => {
    expect(calcularFichaEquipamento(equip('kragmoor', 2), [], pecasDe('kragmoor', 2)).resistenciaElemental.fogo ?? 0).toBe(0);
    const f3 = calcularFichaEquipamento(equip('kragmoor', 3), [], pecasDe('kragmoor', 3));
    expect(f3.resistenciaElemental).toMatchObject({ fogo: 15, terra: 10 });
    // 2 do Seraphyel + 2 do Kragmoor: nenhum chega ao degrau
    const mistas = [...pecasDe('seraphyel', 2).map((p) => ({ ...p, id: `s-${p.id}` })), ...pecasDe('kragmoor', 2).slice(2)];
    const misto = calcularFichaEquipamento({ armaId: null, armadura: { elmo: mistas[0].id, peitoral: mistas[1].id } }, [], mistas);
    expect(misto.resistenciaElemental.fogo).toBe(15); // as 2 do Seraphyel ligam a 1ª dele
    expect(misto.resistenciaElemental.terra ?? 0).toBe(0); // nada do Kragmoor
  });

  it('o Mítico não tem bônus de conjunto: peças Míticas nunca ligam passiva', () => {
    const f = calcularFichaEquipamento({ armaId: null, armadura: { elmo: 'a', peitoral: 'b', luvas: 'c', perneiras: 'd', botas: 'e' } }, [], ESPACOS.map((e) => peca(e[0], `gravoskar-mitico-${e}`)).map((p, i) => ({ ...p, id: ESPACOS[i][0] })));
    expect(f.passivasDeConjunto).toBeUndefined();
  });

  it('a arma Divina é a 6ª peça: com as 5 de armadura são 6, e a Mítica do mesmo monstro não conta', () => {
    const base = ARMAS_BASE_MAP['seraphyel-divina'];
    expect(base.raridade).toBe('divino');
    const com = calcularFichaEquipamento(equip('seraphyel', 5, true), [arma('seraphyel-divina')], pecasDe('seraphyel', 5));
    expect(com.passivasDeConjunto).toEqual([4, 5, 6].map((n) => idDaPassiva('seraphyel-divino', n))); // 6 peças: as quatro passivas, a única inclusive
    const mitica = calcularFichaEquipamento(equip('seraphyel', 4, true), [arma('seraphyel-mitica')], pecasDe('seraphyel', 4));
    expect(mitica.passivasDeConjunto).toEqual([idDaPassiva('seraphyel-divino', 4)]); // 4 peças de armadura; a arma Mítica não soma a 5ª
    const cinco = calcularFichaEquipamento(equip('seraphyel', 5, true), [arma('seraphyel-mitica')], pecasDe('seraphyel', 5));
    expect(cinco.passivasDeConjunto).toEqual([4, 5].map((n) => idDaPassiva('seraphyel-divino', n))); // 5 peças de armadura, e a única só com as 6
  });

  it('as passivas de combate valem no motor: dano do elemento, pontos de status, cura e dano com pouca vida', () => {
    const e = { hpAtacante: 40, hpMaxAtacante: 100, sobreescudoAtacante: 0, sobreescudoMaxAtacante: 0, hpAlvo: 100, hpMaxAlvo: 100, alvoEnfurecido: false };
    const serafim = { [idDaPassiva('seraphyel-divino', 4)]: 1 };
    expect(bonusDanoElementalDeArmadura(serafim, undefined, 'fogo', e)).toBe(10);
    expect(bonusDanoElementalDeArmadura(serafim, undefined, 'gelo', e)).toBe(0);
    // +10 pontos de Queimadura: o bônus relativo equivale a 10 pontos sobre a chance base
    const rel = bonusChanceStatusRelativa(serafim, 'queimadura', e);
    expect(rel).toBeGreaterThan(0);
    expect(chanceExtraRelativaEmPontos('queimadura', rel)).toBeCloseTo(10, 5);
    expect(rouboDeVidaDeArmadura({ [idDaPassiva('ishvaleth-divino', 5)]: 1 })).toBe(5);
    expect(bonusDanoDeArmadura({ [idDaPassiva('morgaroth-divino', 5)]: 1 }, e)).toBe(10);
    expect(bonusDanoDeArmadura({ [idDaPassiva('morgaroth-divino', 5)]: 1 }, { ...e, hpAtacante: 90 })).toBe(0);
  });

  it('cada passiva (29 fixas e 19 periódicas) está no motor: as 48 do conjunto Divino', () => {
    for (const id of [...Object.keys(PASSIVAS_COM_EFEITO_FIXO), ...Object.keys(PASSIVAS_PERIODICAS)]) expect(HABILIDADES_ARMADURA_NO_MOTOR.has(id), id).toBe(true);
    expect(Object.keys(PASSIVAS_COM_EFEITO_FIXO)).toHaveLength(29);
    expect(Object.keys(PASSIVAS_PERIODICAS)).toHaveLength(19);
    expect(new Set([...Object.keys(PASSIVAS_COM_EFEITO_FIXO), ...Object.keys(PASSIVAS_PERIODICAS)]).size).toBe(48);
  });
});
