import { describe, expect, it } from 'vitest';
import { condicaoCumprida, diaDaConta, podeResgatarSeguir, situacaoDoCrescimento } from '@/game/eventos';
import { CRESCIMENTO_14, CRESCIMENTO_7 } from '@/rules/eventos';

const CRIADA = '2026-12-20T15:00:00-03:00';
const em = (iso: string) => new Date(iso);
const dados = { nivel: 1, torreAndar: 0, estatisticas: {} };

describe('Eventos: dia da conta e Crescimento', () => {
  it('conta o dia da conta no horário de Brasília', () => {
    expect(diaDaConta(CRIADA, em('2026-12-20T23:59:00-03:00'))).toBe(1);
    expect(diaDaConta(CRIADA, em('2026-12-21T00:00:00-03:00'))).toBe(2);
    expect(diaDaConta(CRIADA, em('2026-12-26T12:00:00-03:00'))).toBe(7);
    expect(diaDaConta(CRIADA, em('2026-12-27T12:00:00-03:00'))).toBe(8);
  });

  it('o de 7 dias vale nos dias 1 a 7 e o de 14, nos dias 8 a 14', () => {
    expect(situacaoDoCrescimento(CRESCIMENTO_7, undefined, CRIADA, dados, em('2026-12-26T12:00:00-03:00')).ativo).toBe(true);
    expect(situacaoDoCrescimento(CRESCIMENTO_7, undefined, CRIADA, dados, em('2026-12-27T00:00:00-03:00')).ativo).toBe(false);
    expect(situacaoDoCrescimento(CRESCIMENTO_14, undefined, CRIADA, dados, em('2026-12-26T12:00:00-03:00')).ativo).toBe(false);
    expect(situacaoDoCrescimento(CRESCIMENTO_14, undefined, CRIADA, dados, em('2026-12-27T00:00:00-03:00')).ativo).toBe(true);
    expect(situacaoDoCrescimento(CRESCIMENTO_14, undefined, CRIADA, dados, em('2027-01-03T12:00:00-03:00')).ativo).toBe(false);
  });

  it('as missões abrem uma por dia e ficam pendentes até a condição', () => {
    const s = situacaoDoCrescimento(CRESCIMENTO_7, undefined, CRIADA, dados, em('2026-12-22T10:00:00-03:00'));
    expect(s.diaDoEvento).toBe(3);
    expect(s.missoes.map((m) => m.estado)).toEqual(['pronta', 'pendente', 'pendente', 'futura', 'futura', 'futura', 'futura']);
    const forte = { nivel: 6, torreAndar: 0, estatisticas: { vitorias: 9 } };
    expect(situacaoDoCrescimento(CRESCIMENTO_7, undefined, CRIADA, forte, em('2026-12-22T10:00:00-03:00')).missoes.map((m) => m.estado).slice(0, 4)).toEqual(['pronta', 'pronta', 'pronta', 'futura']);
  });

  it('a recompensa final só fica pronta com as 7 missões resgatadas', () => {
    const reg = { crescimento: { crescimento7: { dias: [1, 2, 3, 4, 5, 6] } } };
    const dia7 = em('2026-12-26T10:00:00-03:00');
    expect(situacaoDoCrescimento(CRESCIMENTO_7, reg, CRIADA, dados, dia7).final).toBe('bloqueada');
    expect(situacaoDoCrescimento(CRESCIMENTO_7, { crescimento: { crescimento7: { dias: [1, 2, 3, 4, 5, 6, 7] } } }, CRIADA, dados, dia7).final).toBe('pronta');
    expect(situacaoDoCrescimento(CRESCIMENTO_7, { crescimento: { crescimento7: { dias: [1, 2, 3, 4, 5, 6, 7], final: true } } }, CRIADA, dados, dia7).final).toBe('resgatada');
  });

  it('as condições leem o personagem', () => {
    expect(condicaoCumprida(dados, { tipo: 'login' })).toBe(true);
    expect(condicaoCumprida({ ...dados, nivel: 5 }, { tipo: 'nivel', min: 5 })).toBe(true);
    expect(condicaoCumprida(dados, { tipo: 'torre', min: 1 })).toBe(false);
    expect(condicaoCumprida({ ...dados, estatisticas: { armasForjadas: 1 } }, { tipo: 'armasForjadas', min: 1 })).toBe(true);
  });

  it('o Seguir exige abrir a página e esperar', () => {
    const t0 = em('2026-12-20T10:00:00-03:00');
    expect(podeResgatarSeguir(undefined, 'whatsapp', t0)).toBe('nao-abriu');
    const reg = { seguir: { abriu: { whatsapp: t0.toISOString() } } };
    expect(podeResgatarSeguir(reg, 'whatsapp', new Date(t0.getTime() + 3000))).toBe('cedo');
    expect(podeResgatarSeguir(reg, 'whatsapp', new Date(t0.getTime() + 9000))).toBe('ok');
    expect(podeResgatarSeguir({ seguir: { ...reg.seguir, resgatadas: ['whatsapp'] } }, 'whatsapp', new Date(t0.getTime() + 9000))).toBe('ja-resgatada');
  });
});
