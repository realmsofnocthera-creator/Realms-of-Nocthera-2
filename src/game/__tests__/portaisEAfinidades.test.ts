import { describe, expect, it } from 'vitest';
import { ELEMENTOS } from '@/rules/elements';
import { ASSINATURA_DA_AFINIDADE } from '@/rules/afinidades';
import { CRISTAIS_POR_VITORIA, ELEMENTO_DO_DIA_DA_SEMANA, REGRAS_DOS_PORTAIS } from '@/rules/portais';
import { chanceRelativaDeStatus, custoDoNivelDaAfinidade, custoTotalAteONivel, nivelDaAfinidade, percentualDaAfinidade, subirAfinidade, temAssinaturaDaAfinidade } from '@/game/afinidades';
import { diaDaSemanaEmBrasilia, elementoDoPortalDeHoje, modificadoresDoPortal } from '@/game/portais';
import { prepararLuta } from '@/game/modificadoresDeLuta';
import type { Combatente } from '@/game/combat';
import { MONSTERS_MAP } from '@/rules/monsters';

describe('Afinidades Elementais', () => {
  it('subir o nível n custa 5 × n cristais, 275 até o 10', () => {
    expect(custoDoNivelDaAfinidade(1)).toBe(5);
    expect(custoDoNivelDaAfinidade(10)).toBe(50);
    expect(custoDoNivelDaAfinidade(0)).toBe(0);
    expect(custoDoNivelDaAfinidade(11)).toBe(0);
    expect(custoTotalAteONivel(10)).toBe(275);
    expect(custoTotalAteONivel(99)).toBe(275);
  });

  it('+1% de dano e de resistência por nível, marco no 5 e assinatura no 10', () => {
    expect(percentualDaAfinidade(0)).toBe(0);
    expect(percentualDaAfinidade(10)).toBe(10);
    expect(percentualDaAfinidade(15)).toBe(10);
    expect(chanceRelativaDeStatus(4)).toBe(0);
    expect(chanceRelativaDeStatus(5)).toBe(10);
    expect(temAssinaturaDaAfinidade(9)).toBe(false);
    expect(temAssinaturaDaAfinidade(10)).toBe(true);
    for (const el of ELEMENTOS) expect(ASSINATURA_DA_AFINIDADE[el].texto.length, el).toBeGreaterThan(0);
  });

  it('o nível vem do banco com segurança', () => {
    expect(nivelDaAfinidade(undefined, 'fogo')).toBe(0);
    expect(nivelDaAfinidade({ fogo: 3 }, 'fogo')).toBe(3);
    expect(nivelDaAfinidade({ fogo: 3.5 }, 'fogo')).toBe(0);
    expect(nivelDaAfinidade({ fogo: -2 }, 'fogo')).toBe(0);
    expect(nivelDaAfinidade({ fogo: 40 }, 'fogo')).toBe(10);
  });

  it('subir gasta os cristais; sem cristais ou no máximo, não sobe', () => {
    expect(subirAfinidade(0, 5)).toEqual({ ok: true, nivel: 1, cristais: 0 });
    expect(subirAfinidade(4, 30)).toEqual({ ok: true, nivel: 5, cristais: 5 });
    expect(subirAfinidade(4, 24)).toEqual({ ok: false, motivo: 'cristais' });
    expect(subirAfinidade(10, 999)).toEqual({ ok: false, motivo: 'maximo' });
  });
});

describe('Portais Dimensionais', () => {
  it('cada dia da semana abre o portal de um elemento, e os 7 elementos aparecem', () => {
    expect(new Set(ELEMENTO_DO_DIA_DA_SEMANA).size).toBe(7);
    // 2026-12-07 é segunda-feira (fogo); 2026-12-13, domingo (sombrio)
    expect(elementoDoPortalDeHoje(new Date('2026-12-07T15:00:00Z'))).toBe('fogo');
    expect(elementoDoPortalDeHoje(new Date('2026-12-08T15:00:00Z'))).toBe('gelo');
    expect(elementoDoPortalDeHoje(new Date('2026-12-13T15:00:00Z'))).toBe('sombrio');
  });

  it('o dia segue o horário de Brasília (a virada é às 3h UTC)', () => {
    expect(diaDaSemanaEmBrasilia(new Date('2026-12-07T02:59:00Z'))).toBe(0); // ainda domingo em Brasília
    expect(diaDaSemanaEmBrasilia(new Date('2026-12-07T03:00:00Z'))).toBe(1);
  });

  it('cristais por vitória: 3, 5 e 8', () => {
    expect(CRISTAIS_POR_VITORIA).toEqual({ normal: 3, dificil: 5, pesadelo: 8 });
  });

  it('só o Portal das Cinzas pede gancho no motor', () => {
    expect(ELEMENTOS.filter((e) => REGRAS_DOS_PORTAIS[e].pedeGanchoNoMotor)).toEqual(['fogo']);
    expect(modificadoresDoPortal('fogo')).toEqual({});
  });
});

describe('a regra do portal muda a luta preparada', () => {
  const heroi: Combatente = { nome: 'H', racaId: 'humano', classeId: 'barbaro', nivel: 30, hp: 5000, hpMax: 5000, sobreescudo: 0, mitigacao: 0, atributos: { vigor: 20, sorte: 0, forca: 100, vitalidade: 20, arcano: 0, inteligencia: 50, agilidade: 100 } };
  const monstro = { ...MONSTERS_MAP['rato-da-peste'], atributos: { vigor: 1, sorte: 0, forca: 100, vitalidade: 0, arcano: 20, inteligencia: 40, agilidade: 100 } };
  const preparar = (el: Parameters<typeof modificadoresDoPortal>[0]) => prepararLuta(heroi, monstro, modificadoresDoPortal(el));

  it('Gelo: a Agilidade dos dois cai 30%', () => {
    const l = preparar('gelo');
    expect(l.personagem.atributos.agilidade).toBe(70);
    expect(l.monstro.atributos.agilidade).toBe(70);
  });

  it('Relâmpago: o dano dos dois sobe 30%', () => {
    const l = preparar('relampago');
    expect(l.personagem.equipamento?.bonusDanoFisicoPercentual).toBe(30);
    expect(l.personagem.equipamento?.bonusDanoMagicoPercentual).toBe(30);
    expect(l.monstro.atributos.forca).toBe(130);
  });

  it('Terra corta o mágico e Sombrio corta o físico, nos dois lados', () => {
    const terra = preparar('terra');
    expect(terra.personagem.equipamento?.bonusDanoMagicoPercentual).toBe(-50);
    expect(terra.monstro.atributos.inteligencia).toBe(20);
    expect(terra.monstro.atributos.forca).toBe(100);
    const sombrio = preparar('sombrio');
    expect(sombrio.personagem.equipamento?.bonusDanoFisicoPercentual).toBe(-50);
    expect(sombrio.monstro.atributos.forca).toBe(50);
    expect(sombrio.monstro.atributos.inteligencia).toBe(40);
  });

  it('Vento alterna os elementos do monstro e Sagrado tira os críticos', () => {
    const vento = preparar('vento');
    expect(vento.monstro.elementoAtaque).toBe('vento');
    expect(vento.monstro.elementoAlternado).toBe('relampago');
    expect(preparar('sagrado').opcoes?.rngCritico).toBeDefined();
  });

  it('Fogo devolve os mesmos objetos até o gancho de "sem cura" existir', () => {
    const l = preparar('fogo');
    expect(l.personagem).toBe(heroi);
    expect(l.monstro).toBe(monstro);
  });
});
