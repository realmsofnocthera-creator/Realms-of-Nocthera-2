import { describe, it, expect } from 'vitest';
import { gemasDaTela, habilidadesDasGemas } from '@/lib/gemasTela';

const g = (id: string, tipo: string, raridade: string, habilidadeId: string) => ({ id, criadaEm: '', tipo, raridade, habilidadeId, secundarios: [] });
const c = {
  gemas: [g('a', 'ofensiva', 'epico', 'gema-pressa-fatal'), g('b', 'ofensiva', 'comum', 'gema-pressa-fatal'), g('c', 'defensiva', 'epico', 'gema-pressa-fatal'), g('d', 'suporte', 'divino', 'x-desconhecida')],
  armas: [{ id: 'w', baseId: 'nenhuma', categoria: 'lanca', gemas: ['b'] }],
  armaduras: [],
} as never;

describe('filtros da lista de gemas (G5)', () => {
  it('filtra por tipo, raridade e habilidade, e combina com Livres/Engastadas', () => {
    const ids = (f: Parameters<typeof gemasDaTela>[2], filtro: Parameters<typeof gemasDaTela>[1] = 'todas') => gemasDaTela(c, filtro, f).map((x) => x.id);
    expect(ids({})).toEqual(['d', 'a', 'c', 'b']); // da mais rara para a mais comum
    expect(ids({ tipo: 'ofensiva' })).toEqual(['a', 'b']);
    expect(ids({ raridade: 'epico' })).toEqual(['a', 'c']);
    expect(ids({ habilidadeId: 'gema-pressa-fatal' })).toEqual(['a', 'c', 'b']);
    expect(ids({ tipo: 'ofensiva', raridade: 'epico' })).toEqual(['a']);
    expect(ids({ tipo: 'ofensiva' }, 'livres')).toEqual(['a']);
    expect(ids({ tipo: 'ofensiva' }, 'engastadas')).toEqual(['b']);
    expect(ids({ tipo: 'magica' })).toEqual([]);
  });

  it('lista as habilidades que o personagem tem, com a quantidade', () => {
    const h = habilidadesDasGemas(c);
    expect(h.map((x) => [x.id, x.quantidade])).toEqual(expect.arrayContaining([['gema-pressa-fatal', 3], ['x-desconhecida', 1]]));
    expect(h).toHaveLength(2);
  });
});
