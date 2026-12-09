import { describe, expect, it } from 'vitest';
import { runasDaTela } from '@/lib/runasTela';

const base = { classeId: 'cavaleiro', subclasseAtualId: null, grau: 2, nivel: 40 } as never;

describe('runasDaTela', () => {
  it('sem runas: 3 slots vazios com o nome da habilidade da classe', () => {
    const t = runasDaTela(base);
    expect(t.aberto).toBe(true);
    expect(t.slots.map((s) => s.habilidade)).toEqual(['Golpe do Guardião', 'Postura do Guardião', 'Juramento do Guardião']);
    expect(t.slots.every((s) => !s.equipada)).toBe(true);
    expect(t.runas).toEqual([]);
  });
  it('fecha antes do Grau II e do nível 31', () => {
    expect(runasDaTela({ ...(base as object), grau: 1 } as never).aberto).toBe(false);
    expect(runasDaTela({ ...(base as object), nivel: 30 } as never).aberto).toBe(false);
  });
  it('lista da maior raridade para a menor, marca a equipada e a que não é do personagem', () => {
    const t = runasDaTela({ ...(base as object), runas: { possuidas: { 'cavaleiro:basico:escudo': { raro: 2 }, 'barbaro:basico:sede': { divino: 1 }, 'cavaleiro:ultimate:renasc': { epico: 1 } }, equipadas: { basico: { id: 'cavaleiro:basico:escudo', raridade: 'raro' } } } } as never);
    expect(t.runas.map((r) => r.runa.id)).toEqual(['barbaro:basico:sede', 'cavaleiro:ultimate:renasc', 'cavaleiro:basico:escudo']);
    expect(t.runas[0].equipavel).toBe(false);
    expect(t.runas[0].donoNome).toBe('Bárbaro');
    expect(t.runas[2].equipada).toBe(true);
    expect(t.runas[2].copias).toBe(2);
    expect(t.runas[2].chave).toBe('cavaleiro:basico:escudo|raro');
    expect(t.slots[0].equipada?.runa.id).toBe('cavaleiro:basico:escudo');
    expect(t.runas[2].tabela).toHaveLength(7);
    expect(t.runas[2].tabela.filter((x) => x.atual)).toHaveLength(1);
  });
});
