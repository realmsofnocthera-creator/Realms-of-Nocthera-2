import { describe, expect, it } from 'vitest';
import { diasParaOFimDaTemporada, situacaoDoPonto, TEMPORADA_ATUAL as T, temporadaAberta } from '../temporada';

const ponto = (id: string) => T.pontos.find((p) => p.id === id)!;
const em = (iso: string) => new Date(iso);

describe('Temporada 0: Convergência Dracônica', () => {
  it('as datas são as do Yuri, em horário de Brasília', () => {
    expect(T.numero).toBe(0);
    expect(new Date(T.inicio!).toISOString()).toBe('2026-12-19T23:00:00.000Z');
    expect(new Date(T.fim!).toISOString()).toBe('2027-01-20T03:00:00.000Z');
  });

  it('tem os 5 modos e as 2 caçadas', () => {
    expect(T.pontos.map((p) => p.id)).toEqual(['oraculo', 'desejo', 'presentes', 'divergencia', 'abismo', 'cacada-ancestral', 'cacada-demoniaco']);
  });

  it('abre às 20:00 de 19/12 e fecha à 0:00 de 20/01', () => {
    expect(temporadaAberta(T, em('2026-12-19T19:59:59-03:00'))).toBe(false);
    expect(temporadaAberta(T, em('2026-12-19T20:00:00-03:00'))).toBe(true);
    expect(temporadaAberta(T, em('2027-01-19T23:59:59-03:00'))).toBe(true);
    expect(temporadaAberta(T, em('2027-01-20T00:00:00-03:00'))).toBe(false);
    expect(diasParaOFimDaTemporada(T, em('2027-01-19T12:00:00-03:00'))).toBe(1);
  });

  it('antes da temporada, tudo espera; depois, cada ponto abre na sua data', () => {
    expect(situacaoDoPonto(T, ponto('desejo'), em('2026-12-17T12:00:00-03:00'))).toBe('antes-da-temporada');
    expect(situacaoDoPonto(T, ponto('desejo'), em('2026-12-19T20:00:00-03:00'))).toBe('em-construcao');
    expect(situacaoDoPonto(T, ponto('oraculo'), em('2026-12-20T12:00:00-03:00'))).toBe('bloqueado');
    expect(situacaoDoPonto(T, ponto('oraculo'), em('2026-12-27T00:00:00-03:00'))).toBe('em-construcao');
    expect(situacaoDoPonto(T, { ...ponto('cacada-ancestral'), liberaEm: null }, em('2026-12-25T12:00:00-03:00'))).toBe('sem-data');
    expect(situacaoDoPonto(T, ponto('abismo'), em('2027-01-20T00:00:00-03:00'))).toBe('encerrada');
  });

  it('as Caçadas dos Dragões abrem com a temporada', () => {
    expect(situacaoDoPonto(T, ponto('cacada-ancestral'), em('2026-12-19T20:00:00-03:00'))).toBe('aberto');
    expect(situacaoDoPonto(T, ponto('cacada-demoniaco'), em('2026-12-19T19:59:00-03:00'))).toBe('antes-da-temporada');
  });

  it('um modo construído aparece como aberto', () => {
    expect(situacaoDoPonto(T, { ...ponto('abismo'), construido: true }, em('2026-12-20T12:00:00-03:00'))).toBe('aberto');
  });
});
