import { describe, expect, it } from 'vitest';
import { carimbarMarcosDaEscada, condicaoDaEscadaCumprida } from '@/game/escada';
import { premioDaPosicaoCompleto } from '@/game/escadaPremios';
import { CAMINHOS_DA_ESCADA, EXTRAS_DA_ESCADA, extrasDaPosicao, MARCO_DA_ESCADA_MAP, MARCOS_DA_ESCADA, POSICOES_COM_PREMIO, premioDaPosicao } from '@/rules/escada';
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

  it('o carimbo guarda a hora do marco novo, ignora o que já tinha antes e nunca refaz o antigo', () => {
    const agora = new Date('2026-12-20T15:00:00Z');
    // primeira vez: nível 5 antes, nível 10 depois → só o 10 conta
    const primeiro = carimbarMarcosDaEscada({ nivel: 5 }, { nivel: 10 }, agora);
    expect(primeiro?.escada).toEqual({ nivel_10: agora.toISOString() });
    expect(primeiro?.escadaAntes).toEqual([]);
    expect(primeiro?.escadaDesde).toBe(agora.toISOString());
    // veterano: já tinha o nível 20 antes da primeira gravação dentro do período → não conta, nunca
    const vet = carimbarMarcosDaEscada({ nivel: 20 }, { nivel: 20 }, agora);
    expect(vet?.escada).toBeUndefined();
    expect(vet?.escadaAntes).toEqual(expect.arrayContaining(['nivel_10', 'nivel_20']));
    expect(carimbarMarcosDaEscada({ nivel: 20, eventos: vet! }, { nivel: 20, eventos: vet! }, agora)).toBeNull();
    // depois: sobe a 30 → carimba o 30 e mantém o 10
    const depois = carimbarMarcosDaEscada({ nivel: 10, eventos: primeiro! }, { nivel: 30, eventos: primeiro! }, new Date('2026-12-21T10:00:00Z'));
    expect(depois?.escada).toMatchObject({ nivel_10: agora.toISOString(), nivel_20: '2026-12-21T10:00:00.000Z', nivel_30: '2026-12-21T10:00:00.000Z' });
    expect(MARCO_DA_ESCADA_MAP.nivel_10.peso).toBe(1);
  });

  it('fora do período (antes das 20h do dia 19/12 ou depois de 19/01 às 20h) nada é carimbado', () => {
    expect(carimbarMarcosDaEscada({ nivel: 1 }, { nivel: 10 }, new Date('2026-12-19T22:59:00Z'))).toBeNull();
    expect(carimbarMarcosDaEscada({ nivel: 1 }, { nivel: 10 }, new Date('2026-12-19T23:00:00Z'))).not.toBeNull();
    expect(carimbarMarcosDaEscada({ nivel: 1 }, { nivel: 10 }, new Date('2027-01-19T23:00:00Z'))).toBeNull();
  });

  it('Batalha Sangrenta, Guerreiro e Teste de Equipe', () => {
    expect(condicaoDaEscadaCumprida({ nivel: 1, batalhaSangrentaVencidas: ['facil', 'medio'] }, { tipo: 'sangrenta', dificuldade: 'medio' })).toBe(true);
    expect(condicaoDaEscadaCumprida({ nivel: 1, batalhaSangrentaVencidas: ['facil'] }, { tipo: 'sangrenta', dificuldade: 'inferno' })).toBe(false);
    expect(condicaoDaEscadaCumprida({ nivel: 1, guerreiroVencidas: [1, 3] }, { tipo: 'guerreiro', dificuldade: 3 })).toBe(true);
    expect(condicaoDaEscadaCumprida({ nivel: 1, testeEquipeConcluidas: ['a', 'b'] }, { tipo: 'equipe', min: 3 })).toBe(false);
  });

  it('extras por grau e peso do marco: pódio e resto; nada fora do top 100', () => {
    expect(MARCO_DA_ESCADA_MAP.nivel_10.grau).toBe(1);
    expect(MARCO_DA_ESCADA_MAP.nivel_45.grau).toBe(2);
    expect(MARCO_DA_ESCADA_MAP.dragao_12.grau).toBe(2);
    expect(MARCO_DA_ESCADA_MAP.cacada_8.grau).toBe(1);
    expect(MARCO_DA_ESCADA_MAP.cacada_10.grau).toBe(2);
    expect(extrasDaPosicao(MARCO_DA_ESCADA_MAP.dragao_12, 1)).toEqual(EXTRAS_DA_ESCADA[2][3].podio);
    expect(extrasDaPosicao(MARCO_DA_ESCADA_MAP.dragao_12, 50)).toEqual(EXTRAS_DA_ESCADA[2][3].resto);
    expect(extrasDaPosicao(MARCO_DA_ESCADA_MAP.dragao_12, 101)).toEqual({});
    const p = premioDaPosicaoCompleto(MARCO_DA_ESCADA_MAP.dragao_12, 2);
    expect(p.diamantes).toBe(180);
    expect(p.textoDosExtras).toContain('Selo da Origem');
    expect(p.textoDosExtras).toContain('escolha de emblema mítico');
  });
});
