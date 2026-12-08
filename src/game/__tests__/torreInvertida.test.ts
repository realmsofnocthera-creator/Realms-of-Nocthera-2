import { describe, expect, it } from 'vitest';
import { andarAtualInvertido, conferirEntradaInvertida, ehAndarDeChefeInvertido, escalaDoAndarInvertido, montarMonstroDaTorreInvertida, monstroBaseDoAndarInvertido, pontosDaArvoreAteOAndar, recompensaDoAndarInvertido } from '@/game/torreInvertida';
import { DADOS_CACADA_MAP } from '@/rules/cacada';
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
      expect(DADOS_CACADA_MAP[base.id].estrela, `andar ${a}`).toBeGreaterThanOrEqual(10);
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

  it('os chefes são 3 de 10★, 3 de 11★ e 4 de 12★', () => {
    const estrelas = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((a) => DADOS_CACADA_MAP[monstroBaseDoAndarInvertido(a).id].estrela);
    expect(estrelas).toEqual([10, 10, 10, 11, 11, 11, 12, 12, 12, 12]);
  });

  it('recompensas: material nos chefes e 1 ponto da Árvore a cada 25 andares (4)', () => {
    expect(recompensaDoAndarInvertido(7)).toEqual({ pontosDaArvore: 0 });
    expect(recompensaDoAndarInvertido(10).materiaisDoMonstro).toBe(monstroBaseDoAndarInvertido(10).id);
    expect(recompensaDoAndarInvertido(25).pontosDaArvore).toBe(1);
    expect(recompensaDoAndarInvertido(100).pontosDaArvore).toBe(1);
    const total = Array.from({ length: TORRE_INVERTIDA.andares }, (_, i) => recompensaDoAndarInvertido(i + 1).pontosDaArvore).reduce((a, b) => a + b, 0);
    expect(total).toBe(4);
    expect(pontosDaArvoreAteOAndar(24)).toBe(0);
    expect(pontosDaArvoreAteOAndar(60)).toBe(2);
    expect(pontosDaArvoreAteOAndar(500)).toBe(4);
  });
});
