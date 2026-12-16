import { describe, expect, it } from 'vitest';
import { inimigoDaHistoria, sementeDaLuta } from '@/game/historia/luta';
import { INIMIGOS_DA_HISTORIA } from '@/rules/historia';

describe('Modo História: lutas na arena', () => {
  it('o inimigo acompanha o nível do personagem e não dá XP nem ouro', () => {
    const baixo = inimigoDaHistoria('anciao-da-caverna', 5);
    const alto = inimigoDaHistoria('anciao-da-caverna', 45);
    expect(alto.hp).toBeGreaterThan(baixo.hp);
    expect(alto).toMatchObject({ id: 'anciao-da-caverna', nome: 'O ancião da Caverna Muda', categoriaCorporal: 'escamoso', elementoAtaque: 'fogo', chefe: true, xpConcedido: 0 });
    expect(alto.ouroConcedido).toEqual({ min: 0, max: 0 });
    expect(() => inimigoDaHistoria('nao-existe', 10)).toThrow();
  });

  it('todo inimigo da história tem multiplicadores positivos', () => {
    for (const i of INIMIGOS_DA_HISTORIA) expect(i.vida > 0 && i.ataque > 0, i.id).toBe(true);
  });

  it('a semente é a mesma para o mesmo jogador, cena e luta (reabrir mostra o mesmo replay)', () => {
    expect(sementeDaLuta('u1', 'c07-confronto', 'anciao')).toBe(sementeDaLuta('u1', 'c07-confronto', 'anciao'));
    expect(sementeDaLuta('u1', 'c07-confronto', 'anciao')).not.toBe(sementeDaLuta('u2', 'c07-confronto', 'anciao'));
  });
});
