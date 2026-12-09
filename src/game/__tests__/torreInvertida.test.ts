import { describe, expect, it } from 'vitest';
import { andarAtualInvertido, conferirEntradaInvertida, ehAndarDeChefeInvertido, escalaDoAndarInvertido, montarMonstroDaTorreInvertida, monstroBaseDoAndarInvertido, pontosDaArvoreAteOAndar, recompensaDoAndarInvertido } from '@/game/torreInvertida';
import { DADOS_CACADA_MAP } from '@/rules/cacada';
import { CHEFES_DA_TORRE_INVERTIDA_DADOS } from '@/rules/chefesDaTorreInvertida';
import { ESTRELA_DO_CHEFE_DA_TORRE_INVERTIDA } from '@/rules/torreInvertida';
import { nomeDoAndarInvertido, TORRE_INVERTIDA } from '@/rules/torreInvertida';

describe('Torre Invertida', () => {
  it('o andar seguinte ao mais fundo vencido; nível 31 e fim aos −100', () => {
    expect(andarAtualInvertido(undefined)).toBe(1);
    expect(andarAtualInvertido(7)).toBe(8);
    expect(conferirEntradaInvertida(30, 0)).toEqual({ ok: false, motivo: 'nivelInsuficiente' });
    expect(conferirEntradaInvertida(31, 0)).toEqual({ ok: true, andar: 1 });
    expect(conferirEntradaInvertida(60, 99)).toEqual({ ok: true, andar: 100 });
    expect(conferirEntradaInvertida(60, 100)).toEqual({ ok: false, motivo: 'torreCompleta' });
    expect(nomeDoAndarInvertido(12)).toBe('−12');
  });

  it('um chefe a cada 10 andares, 10 no total', () => {
    const chefes = Array.from({ length: 100 }, (_, i) => i + 1).filter(ehAndarDeChefeInvertido);
    expect(chefes).toEqual([10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
  });

  it('a escala sobe do −1 ao −99 e o −100 é o chefe final', () => {
    expect(escalaDoAndarInvertido(1)).toBeCloseTo(1.4);
    expect(escalaDoAndarInvertido(99)).toBeCloseTo(3.4);
    expect(escalaDoAndarInvertido(100)).toBe(4.2);
    for (let a = 2; a <= 99; a++) expect(escalaDoAndarInvertido(a)).toBeGreaterThan(escalaDoAndarInvertido(a - 1));
  });

  it('cada andar tem um monstro do Grau II, sempre o mesmo, e o chefe é Enfurecido', () => {
    for (let a = 1; a <= 100; a++) {
      const m = montarMonstroDaTorreInvertida(a);
      const base = monstroBaseDoAndarInvertido(a);
      if (!ehAndarDeChefeInvertido(a)) expect(DADOS_CACADA_MAP[base.id].estrela, `andar ${a}`).toBeGreaterThanOrEqual(10);
      expect(m.id).toBe(base.id);
      expect(m.xpConcedido).toBe(0);
      expect(!!m.chefe).toBe(ehAndarDeChefeInvertido(a));
      if (ehAndarDeChefeInvertido(a)) expect(m.enfurecido).toBe(true);
      expect(montarMonstroDaTorreInvertida(a).hp).toBe(m.hp);
    }
  });

  it('os andares ficam mais difíceis em vida ao longo da Torre', () => {
    const media = (de: number, ate: number) => {
      const hps = Array.from({ length: ate - de + 1 }, (_, i) => de + i).filter((a) => !ehAndarDeChefeInvertido(a)).map((a) => montarMonstroDaTorreInvertida(a).hp);
      return hps.reduce((a, b) => a + b, 0) / hps.length;
    };
    expect(media(61, 69)).toBeGreaterThan(media(1, 9));
    expect(media(91, 99)).toBeGreaterThan(media(61, 69));
  });

  it('os 10 chefes são únicos da Torre (fora da Caçada), com os nomes aprovados e 3/3/4 de 10★/11★/12★', () => {
    const chefes = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((a) => monstroBaseDoAndarInvertido(a));
    expect(new Set(chefes.map((c) => c.id)).size).toBe(10);
    for (const c of chefes) {
      expect(DADOS_CACADA_MAP[c.id], c.id).toBeUndefined();
      expect(c.nome).toMatch(/^[A-Z][a-z]+, /);
      expect(c.chefe).toBe(true);
      expect(c.habilidades?.length ?? 0).toBeGreaterThanOrEqual(2);
    }
    expect(chefes.map((c) => c.id)).toEqual(['orvakhul', 'myrrhakai', 'gorthenak', 'ilvharanza', 'zeruthal', 'khazdorun', 'vaeloth', 'sorrathyn', 'ulmarkhaan', 'nocthyrel']);
    expect(CHEFES_DA_TORRE_INVERTIDA_DADOS.map((d) => d.estrela)).toEqual(ESTRELA_DO_CHEFE_DA_TORRE_INVERTIDA);
    const hps = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((a) => montarMonstroDaTorreInvertida(a).hp);
    expect(hps[9]).toBe(Math.max(...hps));
    expect(hps[9]).toBeGreaterThan(hps[0] * 2);
  });

  it('recompensas: XP e ouro por andar (chefe ×5) e 6 pontos da Árvore, sem material', () => {
    expect(recompensaDoAndarInvertido(7)).toEqual({ pontosDaArvore: 0, xp: 120, ouro: 340 });
    expect(recompensaDoAndarInvertido(10).xp).toBe(600);
    expect(recompensaDoAndarInvertido(15).pontosDaArvore).toBe(1);
    expect(recompensaDoAndarInvertido(0).xp).toBe(0);
    const total = Array.from({ length: TORRE_INVERTIDA.andares }, (_, i) => recompensaDoAndarInvertido(i + 1).pontosDaArvore).reduce((a, b) => a + b, 0);
    expect(total).toBe(6);
    expect(pontosDaArvoreAteOAndar(14)).toBe(0);
    expect(pontosDaArvoreAteOAndar(60)).toBe(4);
    expect(pontosDaArvoreAteOAndar(500)).toBe(6);
  });
});

describe('Árvore: pontos extras da Torre Invertida', () => {
  it('somam aos pontos do nível e não somem ao refazer a Árvore', async () => {
    const { pontosDisponiveis, ARVORE_VAZIA, planejarRedistribuir } = await import('@/game/arvorePersonagem');
    expect(pontosDisponiveis(31, ARVORE_VAZIA)).toBe(2);
    expect(pontosDisponiveis(31, ARVORE_VAZIA, 6)).toBe(8);
    expect(pontosDisponiveis(31, { nos: ['x'], escolhas: {} }, 6)).toBe(7);
    const plano = planejarRedistribuir({ classeId: 'cavaleiro', nivel: 31, arvore: { nos: ['x'], escolhas: {} }, pontosExtras: 6, inventario: {}, diamantes: 1_000_000 });
    if (plano.ok) expect(pontosDisponiveis(31, plano.arvore, 6)).toBe(8);
  });
});
