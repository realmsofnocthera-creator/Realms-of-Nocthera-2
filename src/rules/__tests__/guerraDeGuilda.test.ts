import { describe, expect, it } from 'vitest';
import {
  ataquesRestantes,
  bonusDoTerritorio,
  faseDaGuerra,
  guildaPodeDisputar,
  maiorBonusPorRamo,
  minimoDePontosContraAGuarnicao,
  notaDaGuilda,
  ordenarPlacares,
  poderDaGuarnicao,
  pontosDoAtaque,
  premioDaPosicao,
  registrarAtaque,
  resultadoDoTerritorio,
  semanaDaGuerra,
  somaDePontos,
  TERRITORIOS,
  TERRITORIOS_MAP,
  type PlacarDaGuilda,
} from '@/rules/guerraDeGuilda';

// Segunda 14/12/2026, 12h em Brasília, é o início da semana usada abaixo.
const dia = (n: number, hora = 12) => new Date(`2026-12-${String(14 + n).padStart(2, '0')}T${String(hora + 3).padStart(2, '0')}:00:00Z`);

describe('Guerras de guilda: calendário', () => {
  it('segue o horário de Brasília: inscrição na quarta, batalha no sábado, resultado no domingo 0h', () => {
    expect(faseDaGuerra(dia(0))).toBe('espera');
    expect(faseDaGuerra(dia(1))).toBe('espera');
    expect(faseDaGuerra(dia(2))).toBe('inscricao');
    expect(faseDaGuerra(dia(3))).toBe('preparacao');
    expect(faseDaGuerra(dia(4))).toBe('preparacao');
    expect(faseDaGuerra(dia(5))).toBe('batalha');
    expect(faseDaGuerra(dia(6))).toBe('resultado');
  });

  it('a virada é à meia-noite de Brasília, não de UTC', () => {
    expect(faseDaGuerra(new Date('2026-12-19T02:59:00Z'))).toBe('preparacao'); // sexta 23:59 em Brasília
    expect(faseDaGuerra(new Date('2026-12-19T03:00:00Z'))).toBe('batalha'); // sábado 0h
    expect(faseDaGuerra(new Date('2026-12-20T03:00:00Z'))).toBe('resultado'); // domingo 0h
    expect(faseDaGuerra(new Date('2026-12-21T03:00:00Z'))).toBe('espera'); // segunda 0h
  });

  it('a semana da guerra é a segunda-feira, a mesma do Chefe de guildas', () => {
    expect(semanaDaGuerra(dia(2))).toBe('2026-12-14');
    expect(semanaDaGuerra(dia(6))).toBe('2026-12-14');
  });
});

describe('Guerras de guilda: Territórios', () => {
  it('são 8, em ordem de dificuldade, e a dificuldade sobe o nível de guilda, o bônus e o baú', () => {
    expect(TERRITORIOS).toHaveLength(8);
    TERRITORIOS.forEach((t, i) => {
      expect(t.dificuldade).toBe(i + 1);
      if (i > 0) {
        const a = TERRITORIOS[i - 1];
        expect(t.nivelDeGuilda).toBeGreaterThanOrEqual(a.nivelDeGuilda);
        expect(t.fracao).toBeGreaterThan(a.fracao);
        expect(t.guarnicaoPoder).toBeGreaterThan(a.guarnicaoPoder);
        expect(t.minimoContraGuarnicao).toBeGreaterThan(a.minimoContraGuarnicao);
      }
    });
    expect(Object.keys(TERRITORIOS_MAP)).toHaveLength(8);
  });

  it('os bônus são os do documento', () => {
    expect(bonusDoTerritorio('floresta-velaria')).toEqual({ xp: 2 });
    expect(bonusDoTerritorio('salgueira')).toEqual({ ouro: 3 });
    expect(bonusDoTerritorio('trigalva')).toEqual({ xpGuilda: 8 });
    expect(bonusDoTerritorio('charcos-de-namar')).toEqual({ materiais: 2.5 });
    expect(bonusDoTerritorio('planicies-de-arvend')).toEqual({ contratos: 18 });
    expect(bonusDoTerritorio('serra-muda')).toEqual({ incursao: 21 });
    expect(bonusDoTerritorio('montanhas-de-althor')).toEqual({ xp: 8.5, ouro: 8.5 });
    expect(bonusDoTerritorio('eldervar')).toEqual({ xp: 10, ouro: 10, xpGuilda: 20 });
    expect(bonusDoTerritorio('nao-existe')).toEqual({});
    expect(bonusDoTerritorio(undefined)).toEqual({});
  });

  it('o território nunca passa do teto da Pesquisa, e não soma com ela: vale o maior por ramo', () => {
    expect(maiorBonusPorRamo({ xp: 4, ouro: 1 }, bonusDoTerritorio('eldervar'))).toEqual({ xp: 10, ouro: 10, xpGuilda: 20 });
    expect(maiorBonusPorRamo({ xp: 10 }, bonusDoTerritorio('floresta-velaria'))).toEqual({ xp: 10 });
    expect(maiorBonusPorRamo({}, {})).toEqual({});
  });

  it('o nível de guilda mínimo vale (5 a 8)', () => {
    expect(guildaPodeDisputar(TERRITORIOS_MAP.salgueira, 5)).toBe(true);
    expect(guildaPodeDisputar(TERRITORIOS_MAP.salgueira, 4)).toBe(false);
    expect(guildaPodeDisputar(TERRITORIOS_MAP['serra-muda'], 6)).toBe(false);
    expect(guildaPodeDisputar(TERRITORIOS_MAP.eldervar, 8)).toBe(true);
  });

  it('a Guarnição tem a força do território sobre a guilda mais forte', () => {
    expect(poderDaGuarnicao(TERRITORIOS_MAP['floresta-velaria'], 10_000)).toBe(5_000);
    expect(poderDaGuarnicao(TERRITORIOS_MAP.eldervar, 10_000)).toBe(12_000);
    expect(minimoDePontosContraAGuarnicao(TERRITORIOS_MAP['floresta-velaria'])).toBe(8);
    expect(minimoDePontosContraAGuarnicao(TERRITORIOS_MAP.eldervar)).toBe(24);
  });
});

describe('Guerras de guilda: pontuação', () => {
  it('vitória vale 1; com mais de 50% da vida sobrando vale 2; derrota e empate valem 0', () => {
    expect(pontosDoAtaque(false, 900, 1000)).toBe(0);
    expect(pontosDoAtaque(true, 400, 1000)).toBe(1);
    expect(pontosDoAtaque(true, 500, 1000)).toBe(1);
    expect(pontosDoAtaque(true, 501, 1000)).toBe(2);
    expect(pontosDoAtaque(true, 10, 0)).toBe(1);
  });

  it('de cada defensor só conta o melhor resultado, no máximo 2', () => {
    let m = registrarAtaque({}, 'u1', 1);
    m = registrarAtaque(m, 'u1', 0);
    expect(m).toEqual({ u1: 1 });
    m = registrarAtaque(m, 'u1', 2);
    m = registrarAtaque(m, 'u1', 5);
    m = registrarAtaque(m, 'u2', 1);
    expect(m).toEqual({ u1: 2, u2: 1 });
    expect(somaDePontos(m)).toBe(3);
  });

  it('a nota é pontos por membro; os ataques acabam em 3', () => {
    expect(notaDaGuilda(12, 12)).toBe(1);
    expect(notaDaGuilda(50, 50)).toBe(1);
    expect(notaDaGuilda(7, 3)).toBe(2.33);
    expect(notaDaGuilda(5, 0)).toBe(0);
    expect(ataquesRestantes(0)).toBe(3);
    expect(ataquesRestantes(3)).toBe(0);
    expect(ataquesRestantes(9)).toBe(0);
  });
});

const placar = (guildaId: string, extra: Partial<PlacarDaGuilda> = {}): PlacarDaGuilda => ({
  guildaId,
  pontosContraJogadores: 10,
  pontosContraGuarnicao: 10,
  membros: 10,
  ataques: 20,
  inscritaEm: '2026-12-16T15:00:00.000Z',
  ...extra,
});

describe('Guerras de guilda: resultado do território', () => {
  const t = TERRITORIOS_MAP['floresta-velaria']; // mínimo de 8 pontos contra a Guarnição

  it('a guilda pequena disputa de igual para igual com a grande (nota por membro)', () => {
    const grande = placar('grande', { pontosContraJogadores: 30, pontosContraGuarnicao: 10, membros: 50 });
    const pequena = placar('pequena', { pontosContraJogadores: 9, pontosContraGuarnicao: 9, membros: 12 });
    expect(resultadoDoTerritorio(t, [grande, pequena], null).ordem.map((p) => p.guildaId)).toEqual(['pequena', 'grande']);
  });

  it('desempates: mais pontos, menos ataques, dono anterior, quem se inscreveu primeiro', () => {
    const a = placar('a');
    expect(ordenarPlacares([a, placar('b', { pontosContraJogadores: 12, membros: 11 })]).map((p) => p.guildaId)).toEqual(['b', 'a']);
    expect(ordenarPlacares([a, placar('b', { ataques: 19 })]).map((p) => p.guildaId)).toEqual(['b', 'a']);
    expect(ordenarPlacares([a, placar('b')], 'b').map((p) => p.guildaId)).toEqual(['b', 'a']);
    expect(ordenarPlacares([placar('b', { inscritaEm: '2026-12-16T16:00:00.000Z' }), a]).map((p) => p.guildaId)).toEqual(['a', 'b']);
  });

  it('a vencedora conquista, e o dono de antes perde', () => {
    const r = resultadoDoTerritorio(t, [placar('a', { pontosContraJogadores: 20 }), placar('b')], 'b');
    expect(r.donaDepois).toBe('a');
    expect(r.mudou).toBe(true);
  });

  it('sem os pontos mínimos contra a Guarnição, o território fica com o dono de antes (ou vazio)', () => {
    const fraca = placar('a', { pontosContraJogadores: 30, pontosContraGuarnicao: 7 });
    expect(resultadoDoTerritorio(t, [fraca], 'velha')).toMatchObject({ donaDepois: 'velha', mudou: false });
    expect(resultadoDoTerritorio(t, [fraca], null)).toMatchObject({ donaDepois: null, mudou: false });
    expect(resultadoDoTerritorio(t, [placar('a', { pontosContraGuarnicao: 8 })], null).donaDepois).toBe('a');
  });

  it('guilda sozinha precisa vencer a Guarnição; sem inscritas, nada muda', () => {
    expect(resultadoDoTerritorio(TERRITORIOS_MAP.eldervar, [placar('a', { pontosContraGuarnicao: 23 })], null).donaDepois).toBeNull();
    expect(resultadoDoTerritorio(TERRITORIOS_MAP.eldervar, [placar('a', { pontosContraGuarnicao: 24 })], null).donaDepois).toBe('a');
    expect(resultadoDoTerritorio(t, [], 'velha')).toMatchObject({ ordem: [], donaDepois: 'velha', mudou: false });
  });
});

describe('Guerras de guilda: prêmios', () => {
  it('o território 1 paga a tabela do documento, com o baú do 1º e do 2º lugar', () => {
    const t = TERRITORIOS_MAP['floresta-velaria'];
    expect(premioDaPosicao(t, 1)).toEqual({ ouro: 6000, xpGuilda: 2500, bau: 'raro' });
    expect(premioDaPosicao(t, 2)).toEqual({ ouro: 4000, xpGuilda: 1500, bau: 'comum' });
    expect(premioDaPosicao(t, 3)).toEqual({ ouro: 3000, xpGuilda: 1000 });
    expect(premioDaPosicao(t, 9)).toEqual({ ouro: 2500, xpGuilda: 800 });
  });

  it('o ouro e o XP de guilda crescem até ×1,7, e o baú do 1º sobe de Raro a Mítico', () => {
    const e = TERRITORIOS_MAP.eldervar;
    expect(premioDaPosicao(e, 1)).toEqual({ ouro: 10200, xpGuilda: 4250, bau: 'mitico' });
    expect(premioDaPosicao(e, 2).bau).toBe('lendario');
    expect(TERRITORIOS.map((x) => x.bau)).toEqual(['raro', 'raro', 'muitoRaro', 'muitoRaro', 'epico', 'epico', 'lendario', 'mitico']);
  });
});
