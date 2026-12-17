import { describe, expect, it } from 'vitest';
import { diasParaOFimDaTemporada, TEMPORADA_ATUAL, temporadaAberta, type TemporadaDefinida } from '../temporada';

const AGORA = new Date('2026-12-17T15:00:00Z');
const marcada: TemporadaDefinida = { ...TEMPORADA_ATUAL, inicio: '2026-12-01T00:00:00Z', fim: '2027-01-01T00:00:00Z' };

describe('Temporada', () => {
  it('a primeira é a Convergência Dracônica, com as 4 partes ainda em breve', () => {
    expect(TEMPORADA_ATUAL.nome).toBe('Convergência Dracônica');
    expect(TEMPORADA_ATUAL.secoes.map((s) => s.id)).toEqual(['minigames', 'modos', 'loja', 'passe']);
    expect(TEMPORADA_ATUAL.secoes.every((s) => s.emBreve)).toBe(true);
  });
  it('sem datas marcadas, não está no ar', () => {
    expect(temporadaAberta(TEMPORADA_ATUAL, AGORA)).toBe(false);
    expect(diasParaOFimDaTemporada(TEMPORADA_ATUAL, AGORA)).toBeNull();
  });
  it('com datas, abre no início, fecha no fim e conta os dias que faltam', () => {
    expect(temporadaAberta(marcada, AGORA)).toBe(true);
    expect(temporadaAberta(marcada, new Date('2026-11-30T23:59:59Z'))).toBe(false);
    expect(temporadaAberta(marcada, new Date('2027-01-01T00:00:00Z'))).toBe(false);
    expect(diasParaOFimDaTemporada(marcada, AGORA)).toBe(15);
  });
});
