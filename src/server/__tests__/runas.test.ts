import { beforeEach, describe, expect, it } from 'vitest';
import { createCharacter, getCharacterByUid, updateCharacter } from '@/server/characterService';
import { concederRuna, desequiparRuna, equiparRuna } from '@/server/runas';
import { MENSAGEM_DAS_RUNAS } from '@/rules/runas';
import { resetCharacterStore, setTestPersistenceFailHook } from '@/test/repositorioMemoria';

describe('Runas (servidor)', () => {
  beforeEach(() => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
    setTestPersistenceFailHook(null);
  });
  async function setup(uid: string, extra: Record<string, unknown> = {}) {
    await createCharacter(uid, { nome: 'Runa_' + uid, racaId: 'elfo', classeId: 'cavaleiro', pontos: { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 } });
    await updateCharacter(uid, { nivel: 40, grau: 2, ...extra });
  }

  it('equipa a runa da classe, uma por habilidade, e a nova troca a antiga', async () => {
    await setup('r1');
    await concederRuna('r1', 'cavaleiro:basico:escudo', 'epico');
    await concederRuna('r1', 'cavaleiro:basico:perfurante', 'raro');
    await equiparRuna('r1', 'cavaleiro:basico:escudo');
    const c = (await equiparRuna('r1', 'cavaleiro:basico:perfurante')).character;
    expect(c.runas?.equipadas).toEqual({ basico: { id: 'cavaleiro:basico:perfurante', raridade: 'raro' } });
    expect(c.runas?.possuidas['cavaleiro:basico:escudo']).toEqual({ epico: 1 });
  });

  it('recusa runa que não tem, inventada e de outra classe; a da subclasse só com a subclasse', async () => {
    await setup('r2');
    await expect(equiparRuna('r2', 'cavaleiro:basico:escudo')).rejects.toThrow(MENSAGEM_DAS_RUNAS.naoTem);
    await expect(equiparRuna('r2', 'nada')).rejects.toThrow(MENSAGEM_DAS_RUNAS.invalida);
    await concederRuna('r2', 'barbaro:basico:sede', 'comum');
    await expect(equiparRuna('r2', 'barbaro:basico:sede')).rejects.toThrow(MENSAGEM_DAS_RUNAS.doutroDono);
    await concederRuna('r2', 'bastiao:basico:sede', 'comum');
    await expect(equiparRuna('r2', 'bastiao:basico:sede')).rejects.toThrow(MENSAGEM_DAS_RUNAS.doutroDono);
    await updateCharacter('r2', { subclasseAtualId: 'bastiao' });
    expect((await equiparRuna('r2', 'bastiao:basico:sede')).character.runas?.equipadas.basico?.id).toBe('bastiao:basico:sede');
  });

  it('a repetida fica no inventário e dá para equipar a raridade escolhida', async () => {
    await setup('r3');
    await concederRuna('r3', 'cavaleiro:ultimate:renasc', 'raro');
    expect((await concederRuna('r3', 'cavaleiro:ultimate:renasc', 'raro')).repetida).toBe(true);
    const c = (await concederRuna('r3', 'cavaleiro:ultimate:renasc', 'lendario')).character;
    expect(c.runas?.possuidas['cavaleiro:ultimate:renasc']).toEqual({ raro: 2, lendario: 1 });
    // sem raridade: a melhor; com raridade: a escolhida; raridade que não tem: recusa
    expect((await equiparRuna('r3', 'cavaleiro:ultimate:renasc')).character.runas?.equipadas.ultimate?.raridade).toBe('lendario');
    expect((await equiparRuna('r3', 'cavaleiro:ultimate:renasc', 'raro')).character.runas?.equipadas.ultimate?.raridade).toBe('raro');
    await expect(equiparRuna('r3', 'cavaleiro:ultimate:renasc', 'epico')).rejects.toThrow(MENSAGEM_DAS_RUNAS.naoTem);
    await expect(equiparRuna('r3', 'cavaleiro:ultimate:renasc', 'lixo')).rejects.toThrow(MENSAGEM_DAS_RUNAS.raridade);
    await desequiparRuna('r3', 'ultimate');
    const depois = await getCharacterByUid('r3');
    expect(depois?.runas?.equipadas).toEqual({});
    expect(depois?.runas?.possuidas['cavaleiro:ultimate:renasc']).toEqual({ raro: 2, lendario: 1 });
    await expect(desequiparRuna('r3', 'x')).rejects.toThrow(MENSAGEM_DAS_RUNAS.espaco);
  });

  it('exige o Grau II', async () => {
    await setup('r4', { grau: 1 });
    await expect(equiparRuna('r4', 'cavaleiro:basico:escudo')).rejects.toThrow(MENSAGEM_DAS_RUNAS.nivel);
  });
});
