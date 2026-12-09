import { describe, it, expect, beforeEach } from 'vitest';
import { createCharacter, getCharacterByUid, combatenteDoPersonagem, updateCharacter } from '@/server/characterService';
import { resetCharacterStore } from '@/test/repositorioMemoria';
import { resolverCombate } from '@/game/combat';
import { montarChefeMundial, VIDA_DO_CHEFE_MUNDIAL } from '@/rules/chefeMundial';
import { danoCausadoAoChefe, montarQuadros } from '@/lib/cacadaReplay';

/**
 * BUG-CM-01 (ciclo de testes, 09/12/2026): o replay dava ao chefe mundial o Sobreescudo padrão (10% de 1 bilhão de vida)
 * em vez do sobreescudoInicial que o motor usa, e a barra mostrava "Dano causado 100.007.123" para uma luta de 7 mil.
 */
describe('replay do Chefe Mundial', () => {
  beforeEach(() => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
  });

  it('o dano causado do último quadro é o mesmo que o servidor grava', async () => {
    await createCharacter('cm1', { nome: 'Replay CM', racaId: 'orc', classeId: 'barbaro', pontos: { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 } });
    await updateCharacter('cm1', { nivel: 20 });
    const c = (await getCharacterByUid('cm1'))!;
    const chefe = montarChefeMundial('2026-12-09');
    const resultado = resolverCombate(combatenteDoPersonagem(c), chefe, 20261209);
    const final = resultado.monstroFinal!;
    const danoDoServidor = Math.max(0, VIDA_DO_CHEFE_MUNDIAL + (chefe.sobreescudoInicial ?? 0) - final.hp - final.sobreescudo);
    const quadros = montarQuadros(resultado, c, chefe);
    expect(quadros[0].monstro.escudoMax).toBe(chefe.sobreescudoInicial);
    expect(danoCausadoAoChefe(quadros[quadros.length - 1].monstro)).toBe(danoDoServidor);
    expect(danoDoServidor).toBeLessThan(10_000_000);
  });
});
