import { describe, expect, it } from 'vitest';
import { resolverCombate, type Combatente } from '@/game/combat';
import { montarChefeMundial, VIDA_DO_CHEFE_MUNDIAL } from '@/rules/chefeMundial';
import { danoCausadoAoChefe, montarQuadros } from '@/lib/cacadaReplay';
import type { CharacterDocument } from '@/server/characterService';

/** Relato de 20/12/2026: a barra do Chefe Mundial mostrava "100 milhões" de dano logo no primeiro golpe. */
describe('replay do Chefe Mundial', () => {
  it('o dano causado mostrado no fim é o mesmo que o servidor mede, e nunca salta para milhões', () => {
    const heroi: Combatente = { nome: 'Aria', hp: 900, hpMax: 900, sobreescudo: 0, classeId: 'cavaleiro', racaId: 'humano', nivel: 50, atributos: { vigor: 20, sorte: 5, forca: 60, vitalidade: 20, arcano: 0, inteligencia: 0, agilidade: 10 } };
    const personagem = { nome: 'Aria', nivel: 50, classeId: 'cavaleiro', hpMax: 900, sobreescudoMax: 0, habilidadesEquipadas: {} } as unknown as CharacterDocument;
    for (const dia of ['2026-12-20', '2026-12-21', '2026-12-24']) {
      const chefe = montarChefeMundial(dia);
      const r = resolverCombate(heroi, chefe, 7);
      const doServidor = VIDA_DO_CHEFE_MUNDIAL + (chefe.sobreescudoInicial ?? 0) - r.monstroFinal!.hp - r.monstroFinal!.sobreescudo;
      const quadros = montarQuadros(r, personagem, chefe, 5);
      expect(quadros[0].monstro.escudoMax, dia).toBe(chefe.sobreescudoInicial);
      for (const q of quadros) expect(danoCausadoAoChefe(q.monstro), dia).toBeLessThanOrEqual(doServidor);
      expect(danoCausadoAoChefe(quadros[quadros.length - 1].monstro), dia).toBe(doServidor);
    }
  });
});
