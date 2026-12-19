import { describe, expect, it } from 'vitest';
import { carimbarMarcosDaEscada, condicaoDaEscadaCumprida } from '@/game/escada';
import { CAMINHOS_DA_ESCADA, MARCO_DA_ESCADA_MAP, MARCOS_DA_ESCADA, POSICOES_COM_PREMIO, premioDaPosicao } from '@/rules/escada';
import { MONSTROS_CACADA_DADOS } from '@/rules/cacada';

const AGORA = new Date('2026-12-20T15:00:00Z');

describe('Escada do Crescimento (regras)', () => {
  it('ids únicos e seguros, e todo marco pertence a um caminho', () => {
    const ids = MARCOS_DA_ESCADA.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((i) => /^[a-z0-9_]+$/.test(i))).toBe(true);
    for (const m of MARCOS_DA_ESCADA) expect(CAMINHOS_DA_ESCADA.some((c) => c.id === m.caminho)).toBe(true);
    for (const c of CAMINHOS_DA_ESCADA) expect(MARCOS_DA_ESCADA.some((m) => m.caminho === c.id)).toBe(true);
  });

  it('todo marco de Caçada tem monstro-chave na estrela', () => {
    for (const m of MARCOS_DA_ESCADA.filter((x) => x.condicao.tipo === 'chave')) {
      const estrela = (m.condicao as { estrela: number }).estrela;
      expect(MONSTROS_CACADA_DADOS.some((d) => d.chave && d.estrela === estrela)).toBe(true);
    }
  });

  it('prêmio por posição: pódio, resto até o 100º e nada depois', () => {
    expect(premioDaPosicao(3, 1)).toBe(300);
    expect(premioDaPosicao(3, 3)).toBe(90);
    expect(premioDaPosicao(2, 4)).toBe(20);
    expect(premioDaPosicao(1, POSICOES_COM_PREMIO)).toBe(10);
    expect(premioDaPosicao(1, POSICOES_COM_PREMIO + 1)).toBe(0);
    expect(premioDaPosicao(1, 0)).toBe(0);
  });

  it('as condições leem o progresso certo', () => {
    const chave8 = MONSTROS_CACADA_DADOS.find((d) => d.chave && d.estrela === 8)!.id;
    expect(condicaoDaEscadaCumprida({ nivel: 9 }, { tipo: 'nivel', min: 10 })).toBe(false);
    expect(condicaoDaEscadaCumprida({ nivel: 10 }, { tipo: 'nivel', min: 10 })).toBe(true);
    expect(condicaoDaEscadaCumprida({ nivel: 1, torreAndar: 25 }, { tipo: 'torre', min: 25 })).toBe(true);
    expect(condicaoDaEscadaCumprida({ nivel: 1, torreInvertidaAndar: 9 }, { tipo: 'invertida', min: 10 })).toBe(false);
    expect(condicaoDaEscadaCumprida({ nivel: 1, labirinto: { melhor: { infernal: 20 } } }, { tipo: 'labirinto', dificuldade: 'infernal', min: 20 })).toBe(true);
    expect(condicaoDaEscadaCumprida({ nivel: 1, labirinto: { melhor: { normal: 20 } } }, { tipo: 'labirinto', dificuldade: 'infernal', min: 20 })).toBe(false);
    expect(condicaoDaEscadaCumprida({ nivel: 1, monstrosDerrotados: [chave8] }, { tipo: 'chave', estrela: 8 })).toBe(true);
    expect(condicaoDaEscadaCumprida({ nivel: 1, dragoes: { vencidas: { kaldrun: [6, 8] } } }, { tipo: 'dragao', estrela: 8 })).toBe(true);
    expect(condicaoDaEscadaCumprida({ nivel: 1, dragoes: { vencidas: {} } }, { tipo: 'dragao', estrela: 6 })).toBe(false);
  });

  it('o carimbo guarda a hora do marco novo e nunca refaz o antigo', () => {
    const antes = carimbarMarcosDaEscada({ nivel: 10 }, AGORA);
    expect(antes?.escada).toEqual({ nivel_10: AGORA.toISOString() });
    const depois = carimbarMarcosDaEscada({ nivel: 20, eventos: antes! }, new Date('2026-12-21T10:00:00Z'));
    expect(depois?.escada).toEqual({ nivel_10: AGORA.toISOString(), nivel_20: '2026-12-21T10:00:00.000Z' });
    expect(carimbarMarcosDaEscada({ nivel: 20, eventos: depois! }, AGORA)).toBeNull();
    expect(MARCO_DA_ESCADA_MAP.nivel_10.peso).toBe(1);
  });
});
