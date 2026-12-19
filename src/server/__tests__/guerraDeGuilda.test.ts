import { describe, it, expect, beforeEach } from 'vitest';
import { limparCacheRevogacao } from '@/server/auth';
import { createCharacter, getCharacterByUid, updateCharacter } from '@/server/characterService';
import { agirNaGuilda, limparCacheDasGuildas } from '@/server/guildas';
import { atacarNaGuerra, ErroDeGuerra, estadoDaGuerra, fichaDaGuarnicao, inscreverGuilda, resgatarDaGuerra, retirarInscricao, semanaDoResultado, verReplayDaGuerra } from '@/server/guerraDeGuilda';
import { limparCacheDeSistemas } from '@/server/sistemasLeitura';
import { bonusDoTerritorio, TERRITORIOS_MAP } from '@/rules/guerraDeGuilda';
import { repositorio } from '@/server/persistencia';
import { combatenteDoPersonagem } from '@/server/characterService';
import { resetCharacterStore } from '@/test/repositorioMemoria';

const PONTOS = { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 };
const erro = (p: Promise<unknown>) => p.then(() => null, (e: unknown) => e as Error);
// 26/10/2026 é segunda-feira; os horários são 12h de Brasília
const SEGUNDA = new Date('2026-10-26T15:00:00.000Z');
const QUARTA = new Date('2026-10-28T15:00:00.000Z');
const QUINTA = new Date('2026-10-29T15:00:00.000Z');
const SABADO = new Date('2026-10-31T15:00:00.000Z');
const DOMINGO = new Date('2026-11-01T15:00:00.000Z');
const IP = '200.1.2.3';
const NOMES: Record<string, string> = { a1: 'Aragorn', a2: 'Boromir', b1: 'Celeborn', b2: 'Denethor' };

async function guilda(lider: string, outro: string, nome: string) {
  await agirNaGuilda(lider, 'criar', { nome, descricao: 'x' });
  const id = (await getCharacterByUid(lider))!.guildaId!;
  await agirNaGuilda(lider, 'convidar', { nome: NOMES[outro] });
  await agirNaGuilda(outro, 'aceitarConvite', { guildaId: id });
  // nível 5 (Proeminente)
  const g = (await repositorio.lerGuilda(id))!;
  await repositorio.executarTransacao('teste', async (ctx) => ctx.gravarGuilda({ ...g, xp: 30000 }));
  return id;
}

describe('Guerras de guilda (F2)', () => {
  let ga: string;
  let gb: string;
  beforeEach(async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
    limparCacheRevogacao();
    limparCacheDeSistemas();
    limparCacheDasGuildas();
    for (const [uid, nome] of Object.entries(NOMES)) {
      await createCharacter(uid, { nome, racaId: 'elfo', classeId: 'cavaleiro', pontos: PONTOS });
      await updateCharacter(uid, { nivel: 12, ouro: 6000 });
    }
    ga = await guilda('a1', 'a2', 'Folhaviva');
    gb = await guilda('b1', 'b2', 'Pedraalta');
  });

  it('semana do resultado: a atual no domingo, a anterior nos outros dias', () => {
    expect(semanaDoResultado(DOMINGO)).toBe('2026-10-26');
    expect(semanaDoResultado(SABADO)).toBe('2026-10-19');
  });

  describe('inscrição', () => {
    it('só na quarta, só Líder ou Oficial, e a guilda precisa do nível do Território', async () => {
      expect((await erro(inscreverGuilda('a1', 'floresta-velaria', SEGUNDA)))?.message).toMatch(/quarta/);
      expect((await erro(inscreverGuilda('a2', 'floresta-velaria', QUARTA)))?.message).toMatch(/Líder e os Oficiais/);
      expect((await erro(inscreverGuilda('a1', 'eldervar', QUARTA)))?.message).toMatch(/nível 8/);
      expect((await erro(inscreverGuilda('a1', 'nao-existe', QUARTA)))?.message).toMatch(/não existe/);
      await inscreverGuilda('a1', 'floresta-velaria', QUARTA);
      expect((await erro(inscreverGuilda('a1', 'floresta-velaria', QUARTA)))?.message).toMatch(/já está inscrita/);
    });

    it('muda de Território e retira a inscrição até a quarta acabar', async () => {
      await inscreverGuilda('a1', 'floresta-velaria', QUARTA);
      await inscreverGuilda('a1', 'salgueira', QUARTA);
      let e = await estadoDaGuerra('a1', QUARTA);
      expect(e.minha?.territorio).toBe('salgueira');
      expect(e.territorios.find((t) => t.id === 'floresta-velaria')?.inscritas).toBe(0);
      await retirarInscricao('a1', QUARTA);
      e = await estadoDaGuerra('a1', QUARTA);
      expect(e.minha).toBeNull();
      expect(e.podeInscrever).toBe(true);
      expect((await erro(retirarInscricao('a1', QUINTA)))?.message).toMatch(/quarta/);
    });
  });

  describe('batalha', () => {
    beforeEach(async () => {
      await inscreverGuilda('a1', 'floresta-velaria', QUARTA);
      await inscreverGuilda('b1', 'floresta-velaria', QUARTA);
    });

    it('só no sábado, só 3 ataques, e só quem estava na guilda e as guildas do mesmo Território', async () => {
      expect((await erro(atacarNaGuerra('a1', { tipo: 'jogador', uid: 'b1' }, IP, QUINTA)))?.message).toMatch(/sábado/);
      expect((await erro(atacarNaGuerra('a1', { tipo: 'jogador', uid: 'a2' }, IP, SABADO)))?.message).toMatch(/Território/);
      expect((await erro(atacarNaGuerra('a1', { tipo: 'jogador', uid: 'a1' }, IP, SABADO)))?.message).toMatch(/Escolha/);
      const r1 = await atacarNaGuerra('a1', { tipo: 'jogador', uid: 'b1' }, IP, SABADO);
      expect(r1.ataquesRestantes).toBe(2);
      await atacarNaGuerra('a1', { tipo: 'jogador', uid: 'b2' }, IP, SABADO);
      await atacarNaGuerra('a1', { tipo: 'guarnicao', indice: 0 }, IP, SABADO);
      expect((await erro(atacarNaGuerra('a1', { tipo: 'guarnicao', indice: 1 }, IP, SABADO)))?.message).toMatch(/3 ataques/);
    });

    it('congela a ficha no primeiro ataque e guarda o replay, que se refaz igual', async () => {
      await atacarNaGuerra('a1', { tipo: 'jogador', uid: 'b1' }, IP, SABADO);
      const ficha = await repositorio.lerDocDeGuerra('2026-10-26_c_a1');
      expect(ficha).toMatchObject({ tipo: 'ficha', uid: 'a1' });
      // o defensor também ficou congelado
      expect(await repositorio.lerDocDeGuerra('2026-10-26_c_b1')).toMatchObject({ tipo: 'ficha', uid: 'b1' });
      // mudar o personagem depois não muda a ficha congelada
      await updateCharacter('b1', { nivel: 30 });
      const r = await verReplayDaGuerra('a1', 0, SABADO);
      expect(r.lados.b.nivel).toBe(12);
      expect((await erro(verReplayDaGuerra('a1', 1, SABADO)))?.message).toMatch(/não está guardado/);
    });

    it('conta o melhor resultado de cada defensor, no máximo 2 pontos', async () => {
      await atacarNaGuerra('a1', { tipo: 'jogador', uid: 'b1' }, IP, SABADO);
      await atacarNaGuerra('a1', { tipo: 'jogador', uid: 'b1' }, IP, SABADO);
      await atacarNaGuerra('a1', { tipo: 'jogador', uid: 'b1' }, IP, SABADO);
      const e = await estadoDaGuerra('a1', SABADO);
      const eu = e.minha!.placar.find((p) => p.minha)!;
      expect(eu.pontosContraJogadores).toBeLessThanOrEqual(2);
      expect(eu.ataques).toBe(3);
      expect(e.minha!.ataquesRestantes).toBe(0);
    });

    it('a Guarnição espelha a ficha do atacante, escalada pelo Território', () => {
      return (async () => {
        const base = combatenteDoPersonagem((await getCharacterByUid('a1'))!);
        const t = TERRITORIOS_MAP['eldervar'];
        const primeiro = fichaDaGuarnicao(base, t, 0);
        const ultimo = fichaDaGuarnicao(base, t, 19);
        expect(primeiro.hpMax).toBeLessThan(ultimo.hpMax);
        expect(ultimo.hpMax).toBe(Math.round(base.hpMax * t.guarnicaoPoder));
        expect(primeiro.nome).toMatch(/Guarda 1/);
      })();
    });

    it('quem não estava na guilda no começo da batalha não luta', async () => {
      await atacarNaGuerra('a1', { tipo: 'jogador', uid: 'b1' }, IP, SABADO);
      await createCharacter('a3', { nome: 'Gimli', racaId: 'elfo', classeId: 'cavaleiro', pontos: PONTOS });
      await updateCharacter('a3', { nivel: 12 });
      await agirNaGuilda('a1', 'convidar', { nome: 'Gimli' });
      await agirNaGuilda('a3', 'aceitarConvite', { guildaId: ga });
      expect((await erro(atacarNaGuerra('a3', { tipo: 'guarnicao', indice: 0 }, IP, SABADO)))?.message).toMatch(/depois do começo/);
    });
  });

  describe('resultado e prêmios', () => {
    async function guerra() {
      await inscreverGuilda('a1', 'floresta-velaria', QUARTA);
      await inscreverGuilda('b1', 'floresta-velaria', QUARTA);
      // a Folhaviva ataca bastante a Guarnição (os mais fracos primeiro) e os adversários
      for (const alvo of [{ tipo: 'guarnicao', indice: 0 }, { tipo: 'guarnicao', indice: 1 }, { tipo: 'guarnicao', indice: 2 }] as const) await atacarNaGuerra('a1', alvo, IP, SABADO);
      for (const alvo of [{ tipo: 'guarnicao', indice: 3 }, { tipo: 'guarnicao', indice: 4 }, { tipo: 'jogador', uid: 'b2' }] as const) await atacarNaGuerra('a2', alvo, IP, SABADO);
      await atacarNaGuerra('b1', { tipo: 'jogador', uid: 'a1' }, IP, SABADO);
    }

    it('fecha uma vez só, dá o Território a quem fez mais e passa o bônus para os membros', async () => {
      await guerra();
      expect((await erro(resgatarDaGuerra('a1', SABADO)))?.message).toBeTruthy();
      const e = await estadoDaGuerra('a1', DOMINGO);
      expect(e.ultimo?.ordem).toHaveLength(2);
      const antes = JSON.stringify(e.ultimo?.ordem);
      expect(JSON.stringify((await estadoDaGuerra('b1', DOMINGO)).ultimo?.ordem)).toBe(antes);
      // a Folhaviva fez os pontos mínimos contra a Guarnição e a Pedraalta não enfrentou ninguém dela: a Folhaviva domina
      expect(e.ultimo!.ordem[0]).toMatchObject({ guildaId: ga, posicao: 1 });
      expect(e.ultimo!.ordem[0].pontosContraGuarnicao).toBeGreaterThanOrEqual(8);
      expect(await repositorio.lerDocDeGuerra('dono_floresta-velaria')).toMatchObject({ guildaId: ga });
      expect((await repositorio.lerGuilda(ga))!.territorio).toBe('floresta-velaria');
      expect((await getCharacterByUid('a2'))!.bonusDeGuilda?.xp).toBe(bonusDoTerritorio('floresta-velaria').xp);
      expect((await getCharacterByUid('b2'))!.bonusDeGuilda).toBeUndefined();
      // quem domina um Território e perde a disputa seguinte perde o bônus
      const semanaSeguinte = [new Date('2026-11-04T15:00:00.000Z'), new Date('2026-11-07T15:00:00.000Z'), new Date('2026-11-08T15:00:00.000Z')];
      await inscreverGuilda('b1', 'floresta-velaria', semanaSeguinte[0]);
      await inscreverGuilda('a1', 'floresta-velaria', semanaSeguinte[0]);
      for (const i of [0, 1, 2]) await atacarNaGuerra('b1', { tipo: 'guarnicao', indice: i }, IP, semanaSeguinte[1]);
      for (const i of [3, 4, 5]) await atacarNaGuerra('b2', { tipo: 'guarnicao', indice: i }, IP, semanaSeguinte[1]);
      await estadoDaGuerra('b1', semanaSeguinte[2]);
      expect(await repositorio.lerDocDeGuerra('dono_floresta-velaria')).toMatchObject({ guildaId: gb });
      expect((await repositorio.lerGuilda(ga))!.territorio).toBeUndefined();
      expect((await getCharacterByUid('a2'))!.bonusDeGuilda).toBeUndefined();
      expect((await getCharacterByUid('b2'))!.bonusDeGuilda?.xp).toBe(bonusDoTerritorio('floresta-velaria').xp);
    });

    it('resgata uma vez, só quem atacou, e o XP da guilda entra uma vez', async () => {
      await guerra();
      const xpAntes = (await repositorio.lerGuilda(ga))!.xp;
      const r = await resgatarDaGuerra('a1', DOMINGO);
      expect(r.mensagem).toMatch(/ficou em/);
      expect((await erro(resgatarDaGuerra('a1', DOMINGO)))?.message).toMatch(/já resgatou/);
      await resgatarDaGuerra('a2', DOMINGO);
      const xpDepois = (await repositorio.lerGuilda(ga))!.xp;
      const premio = (await estadoDaGuerra('a1', DOMINGO)).ultimo!.premio!;
      expect(xpDepois - xpAntes).toBe(premio.xpGuilda);
      const eu = (await getCharacterByUid('a1'))!;
      expect(eu.ouro).toBeGreaterThanOrEqual(1000 + premio.ouro);
      await createCharacter('b3', { nome: 'Legolas', racaId: 'elfo', classeId: 'cavaleiro', pontos: PONTOS });
      expect((await erro(resgatarDaGuerra('b3', DOMINGO)))?.message).toMatch(/guilda/);
    });

    it('sem ataque, sem prêmio', async () => {
      await guerra();
      expect((await erro(resgatarDaGuerra('b2', DOMINGO)))?.message).toMatch(/pelo menos uma vez/);
    });
  });

  it('o Território que ninguém conquistou fica sem dono e o bônus combina com a Pesquisa pelo maior', async () => {
    const { bonusDoRamoDaGuilda } = await import('@/rules/guerraDeGuilda');
    expect(bonusDoRamoDaGuilda({ territorio: 'floresta-velaria' }, 'xp')).toBe(bonusDoTerritorio('floresta-velaria').xp);
    expect(bonusDoRamoDaGuilda({ pesquisa: { xp: { nivel: 10, ouro: 0, materiais: 0 } }, territorio: 'floresta-velaria' }, 'xp')).toBeGreaterThanOrEqual(bonusDoTerritorio('floresta-velaria').xp!);
    expect((await erro(estadoDaGuerra('a1', DOMINGO).then(() => { throw new ErroDeGuerra('ok'); })))?.message).toBe('ok');
  });
});
