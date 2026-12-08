import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createCharacter, executarTorreInvertida, getCharacterByUid, updateCharacter } from '@/server/characterService';
import { resetCharacterStore, setTestPersistenceFailHook } from '@/test/repositorioMemoria';
import { arvoreDaTela } from '@/lib/arvoreTela';
import { pontosDaArvore } from '@/rules/arvoreDosCaminhos';

/** Torre Invertida no servidor: andar a andar, XP e ouro, pontos da Árvore (6), sem penalidade na derrota e idempotência. */
describe('Torre Invertida (servidor)', () => {
  beforeEach(() => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
    setTestPersistenceFailHook(null);
    vi.restoreAllMocks();
  });

  const MUITO_FORTE = { vigor: 90000, sorte: 0, forca: 90000, vitalidade: 60000, arcano: 0, inteligencia: 0, agilidade: 500 };
  const FRACO = { vigor: 1, sorte: 0, forca: 0, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 };

  async function setup(uid: string, extra: Record<string, unknown> = {}) {
    await createCharacter(uid, {
      nome: 'Inv_' + uid,
      racaId: 'elfo',
      classeId: 'cavaleiro',
      pontos: { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 },
    });
    await updateCharacter(uid, { grau: 2, nivel: 31, atributos: MUITO_FORTE, ...extra });
    return (await getCharacterByUid(uid))!;
  }

  it('bloqueia o nível 30 sem gravar nada', async () => {
    await setup('i1', { nivel: 30 });
    await expect(executarTorreInvertida('i1', { seed: 1 })).rejects.toThrow('Torre Invertida abre no nível 31');
    expect((await getCharacterByUid('i1'))!.torreInvertidaAndar).toBeUndefined();
  });

  it('vitória no −1: avança e dá XP e ouro, sem material nem ponto da Árvore', async () => {
    const antes = await setup('i2');
    const r = await executarTorreInvertida('i2', { seed: 7, combateId: 'inv-0001' });
    expect(r.resultado.vencedor).toBe('personagem');
    expect(r.torre).toMatchObject({ andar: 1, chefe: false, venceu: true, pontosDaArvore: 0, proximoAndar: 2 });
    expect(r.torre.xpGanho).toBeGreaterThanOrEqual(120);
    expect(r.torre.ouroGanho).toBeGreaterThanOrEqual(220);
    const c = (await getCharacterByUid('i2'))!;
    expect(c.torreInvertidaAndar).toBe(1);
    expect(c.arvorePontosExtras ?? 0).toBe(0);
    expect(c.ouro).toBeGreaterThanOrEqual(antes.ouro + 220);
    expect(c.torreAndar).toBeUndefined(); // não mexe na Torre Celestial
  });

  it('o andar −15 dá 1 ponto da Árvore, que aparece na tela da Árvore e não some', async () => {
    await setup('i3', { torreInvertidaAndar: 14 });
    const antes = arvoreDaTela((await getCharacterByUid('i3'))!);
    const r = await executarTorreInvertida('i3', { seed: 3, combateId: 'inv-0010' });
    expect(r.torre).toMatchObject({ andar: 15, venceu: true, pontosDaArvore: 1 });
    const c = (await getCharacterByUid('i3'))!;
    expect(c.arvorePontosExtras).toBe(1);
    const depois = arvoreDaTela(c);
    expect(depois.pontosTotais).toBe(pontosDaArvore(31) + 1);
    expect(depois.pontosLivres).toBe(antes.pontosLivres + 1);
  });

  it('o andar −10 é o chefe único Orvakhul e o −100 dá o 6º ponto e fecha a Torre', async () => {
    await setup('i4', { torreInvertidaAndar: 9 });
    const r = await executarTorreInvertida('i4', { seed: 5, combateId: 'inv-0020' });
    expect(r.torre).toMatchObject({ andar: 10, chefe: true, nome: 'Orvakhul, Sentinela do Avesso' });
    await setup('i5', { torreInvertidaAndar: 99, arvorePontosExtras: 5 });
    const f = await executarTorreInvertida('i5', { seed: 1, combateId: 'inv-0021' });
    if (f.torre.venceu) {
      expect(f.torre).toMatchObject({ andar: 100, pontosDaArvore: 1, proximoAndar: null });
      expect((await getCharacterByUid('i5'))!.arvorePontosExtras).toBe(6);
      await expect(executarTorreInvertida('i5', { seed: 1 })).rejects.toThrow('Você já desceu a Torre Invertida inteira');
    }
  });

  it('derrota: só perde a luta, sem avançar e sem ponto', async () => {
    await setup('i6', { atributos: FRACO, torreInvertidaAndar: 14, ouro: 1000 });
    const r = await executarTorreInvertida('i6', { seed: 1, combateId: 'inv-0030' });
    expect(r.resultado.vencedor).toBe('monstro');
    expect(r.torre).toMatchObject({ andar: 15, venceu: false, xpGanho: 0, ouroGanho: 0, pontosDaArvore: 0, proximoAndar: 15 });
    const c = (await getCharacterByUid('i6'))!;
    expect(c.torreInvertidaAndar).toBe(14);
    expect(c.arvorePontosExtras ?? 0).toBe(0);
    expect(c.ouro).toBe(1000);
  });

  it('idempotente: reenviar o mesmo combateId não paga o ponto duas vezes', async () => {
    await setup('i7', { torreInvertidaAndar: 14 });
    const a = await executarTorreInvertida('i7', { seed: 4, combateId: 'inv-0040' });
    const b = await executarTorreInvertida('i7', { seed: 99, combateId: 'inv-0040' });
    expect(b.repetido).toBe(true);
    expect(b.torre).toEqual(a.torre);
    expect((await getCharacterByUid('i7'))!.arvorePontosExtras).toBe(1);
  });
});
