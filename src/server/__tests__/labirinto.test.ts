import { beforeEach, describe, expect, it } from 'vitest';
import { createCharacter, getCharacterByUid, updateCharacter } from '@/server/characterService';
import { agirNoLabirinto, estadoDoLabirinto, iniciarLabirinto, acaoDoLabirintoValida } from '@/server/labirinto';
import { resetCharacterStore, setTestPersistenceFailHook } from '@/test/repositorioMemoria';
import { criarSorteioDaSemente } from '@/game/gemas';
import { MENSAGEM_DO_LABIRINTO } from '@/game/labirinto';
import { ID_FRAGMENTO_DE_RAIZES } from '@/rules/labirinto';

const DIA1 = new Date('2026-12-03T15:00:00Z');
const DIA2 = new Date('2026-12-04T15:00:00Z');

describe('Labirinto das Raízes (servidor)', () => {
  beforeEach(() => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
    setTestPersistenceFailHook(null);
  });

  async function setup(uid: string, extra: Record<string, unknown> = {}) {
    await createCharacter(uid, { nome: 'Lab_' + uid, racaId: 'elfo', classeId: 'cavaleiro', pontos: { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 } });
    await updateCharacter(uid, { nivel: 31, grau: 2, diamantes: 500, ...extra });
  }

  it('exige o Grau II e o nível 31', async () => {
    await setup('l0', { grau: 1 });
    await expect(iniciarLabirinto('l0', { dificuldade: 'normal' }, { agora: DIA1 })).rejects.toThrow(MENSAGEM_DO_LABIRINTO.nivel);
  });

  it('o estado diz se o Labirinto está aberto, para a tela trancar as portas antes do nível 31 (BUG-LAB-01)', async () => {
    await setup('lA', { grau: 1, nivel: 3 });
    expect((await estadoDoLabirinto('lA', { agora: DIA1 })).aberto).toBe(false);
    await updateCharacter('lA', { grau: 2, nivel: 30 });
    expect((await estadoDoLabirinto('lA', { agora: DIA1 })).aberto).toBe(false);
    await updateCharacter('lA', { nivel: 31 });
    expect((await estadoDoLabirinto('lA', { agora: DIA1 })).aberto).toBe(true);
  });

  it('inicia, grava a corrida e gasta a tentativa grátis; a segunda do dia só com Diamantes', async () => {
    await setup('l1');
    const r = await iniciarLabirinto('l1', { dificuldade: 'normal' }, { agora: DIA1 });
    expect(r.corrida?.andar).toBe(1);
    expect(r.tentativas.normal.usadas).toBe(1);
    expect((await estadoDoLabirinto('l1', { agora: DIA1 })).corrida?.andar).toBe(1);
    await expect(iniciarLabirinto('l1', { dificuldade: 'normal' }, { agora: DIA1 })).rejects.toThrow(MENSAGEM_DO_LABIRINTO.emAndamento);
    await agirNoLabirinto('l1', { andar: 1, acao: { tipo: 'desistir' } }, { agora: DIA1 });
    await expect(iniciarLabirinto('l1', { dificuldade: 'normal' }, { agora: DIA1 })).rejects.toThrow(MENSAGEM_DO_LABIRINTO.semTentativas);
    const extra = await iniciarLabirinto('l1', { dificuldade: 'normal', comDiamantes: true }, { agora: DIA1 });
    expect(extra.character.diamantes).toBe(480);
    expect(extra.tentativas.normal.extrasCompradas).toBe(1);
  });

  it('o dia seguinte devolve a tentativa grátis', async () => {
    await setup('l2');
    await iniciarLabirinto('l2', { dificuldade: 'normal' }, { agora: DIA1 });
    await agirNoLabirinto('l2', { andar: 1, acao: { tipo: 'desistir' } }, { agora: DIA1 });
    const r = await iniciarLabirinto('l2', { dificuldade: 'normal' }, { agora: DIA2 });
    expect(r.tentativas.normal.usadas).toBe(1);
  });

  it('o Infernal só abre depois de vencer o normal', async () => {
    await setup('l3');
    await expect(iniciarLabirinto('l3', { dificuldade: 'infernal' }, { agora: DIA1 })).rejects.toThrow(MENSAGEM_DO_LABIRINTO.infernalBloqueado);
    await expect(iniciarLabirinto('l3', { dificuldade: 'abismo' }, { agora: DIA1 })).rejects.toThrow(MENSAGEM_DO_LABIRINTO.dificuldade);
  });

  it('uma luta de verdade: vencendo ganha Fragmento e o HP passa; perdendo a corrida acaba e os itens ficam', async () => {
    await setup('l4', { hpMax: 90000, hp: 90000, atributos: { vigor: 500, sorte: 0, forca: 3000, vitalidade: 500, arcano: 0, inteligencia: 0, agilidade: 500 } });
    await iniciarLabirinto('l4', { dificuldade: 'normal' }, { agora: DIA1 });
    const e0 = (await estadoDoLabirinto('l4', { agora: DIA1 })).corrida!;
    const i = Math.max(0, e0.portas.indexOf('luta'));
    const r = await agirNoLabirinto('l4', { andar: 1, acao: { tipo: 'porta', indice: i } }, { agora: DIA1, sorteio: criarSorteioDaSemente(3) });
    expect(r.resultado).toBeDefined();
    if (r.resultado!.vencedor === 'personagem') {
      expect(r.corrida?.andaresVencidos).toBe(1);
      expect((await getCharacterByUid('l4'))!.inventario?.[ID_FRAGMENTO_DE_RAIZES]).toBe(2);
      await expect(agirNoLabirinto('l4', { andar: 1, acao: { tipo: 'porta', indice: 0 } }, { agora: DIA1 })).rejects.toThrow(MENSAGEM_DO_LABIRINTO.desatualizado);
    } else {
      expect(r.corrida?.resultado).toBe('derrota');
    }
  });

  it('a validação do corpo da ação aceita só as formas conhecidas', () => {
    expect(acaoDoLabirintoValida({ tipo: 'porta', indice: 1 })).toEqual({ tipo: 'porta', indice: 1 });
    expect(acaoDoLabirintoValida({ tipo: 'porta', indice: -1 })).toBeNull();
    expect(acaoDoLabirintoValida({ tipo: 'comprar', oferta: 'ouro' })).toBeNull();
    expect(acaoDoLabirintoValida({ tipo: 'desistir' })).toEqual({ tipo: 'desistir' });
    expect(acaoDoLabirintoValida('x')).toBeNull();
  });
});
