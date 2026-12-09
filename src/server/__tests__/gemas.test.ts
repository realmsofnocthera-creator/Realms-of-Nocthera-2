import { beforeEach, describe, expect, it } from 'vitest';
import { combatenteDoPersonagem, createCharacter, equiparArmaDoPersonagem, getCharacterByUid, reciclarArma, updateCharacter } from '@/server/characterService';
import {
  comprarGemaBruta,
  derreterGemasDoPersonagem,
  desengastarGemaDoEquipamento,
  engastarGemaNoEquipamento,
  lapidarGemaDoPersonagem,
  purificarGemasDoPersonagem,
} from '@/server/gemas';
import { resetCharacterStore, setTestPersistenceFailHook } from '@/test/repositorioMemoria';
import { criarSorteioDaSemente } from '@/game/gemas';
import type { ArmaPersonagem } from '@/game/forja';
import { ID_DA_GEMA_BRUTA, ID_DO_PO_PRISMATICO } from '@/rules/gemas';

/** Gemas (G2): comprar, purificar, derreter, lapidar, engastar e tirar, cada uma numa transação. */
describe('Gemas (servidor)', () => {
  beforeEach(() => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
    setTestPersistenceFailHook(null);
  });

  const ARMA: ArmaPersonagem = { id: 'a1', baseId: 'ceu-despedacado', categoria: 'espadaGrande', atributo: 'sorte', pontos: 0, reforjas: 0, criadaEm: '' };

  async function setup(uid: string, extra: Record<string, unknown> = {}) {
    await createCharacter(uid, {
      nome: 'Gema_' + uid,
      racaId: 'elfo',
      classeId: 'cavaleiro',
      pontos: { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 },
    });
    await updateCharacter(uid, { nivel: 31, ouro: 1_000_000, diamantes: 5000, armas: [ARMA], ...extra });
  }
  const s = (n = 1) => ({ sorteio: criarSorteioDaSemente(n) });

  it('comprar → purificar → engastar → ficha com a gema → tirar', async () => {
    await setup('g1');
    const compra = await comprarGemaBruta('g1', { estado: 'perfeita', quantidade: 2 });
    expect(compra.character.diamantes).toBe(5000 - 500);
    expect(compra.character.inventario?.[ID_DA_GEMA_BRUTA.perfeita]).toBe(2);

    const antes = (await getCharacterByUid('g1'))!;
    const pur = await purificarGemasDoPersonagem('g1', { estado: 'perfeita', quantidade: 1 }, s(5));
    expect(pur.gemas).toHaveLength(1);
    expect(pur.character.ouro).toBe(antes.ouro - 5000);
    expect(pur.character.inventario?.[ID_DA_GEMA_BRUTA.perfeita]).toBe(1);
    expect(pur.character.gemas).toHaveLength(1);
    expect(pur.character.pityDeGemas).toBeDefined();
    const gemaId = pur.gemas![0].id;

    await equiparArmaDoPersonagem('g1', 'a1');
    const eng = await engastarGemaNoEquipamento('g1', { item: { tipo: 'arma', id: 'a1' }, gemaId });
    expect(eng.character.armas![0].gemas).toEqual([gemaId]);
    const gravado = (await getCharacterByUid('g1'))!;
    expect(gravado.armas![0].gemas).toEqual([gemaId]);

    const tirar = await desengastarGemaDoEquipamento('g1', { item: { tipo: 'arma', id: 'a1' }, gemaId });
    expect(tirar.character.armas![0].gemas).toEqual([]);
  });

  it('a gema engastada não pode ser derretida, e a arma com gema não pode ser reciclada', async () => {
    await setup('g2', { inventario: { [ID_DA_GEMA_BRUTA.bruta]: 1 } });
    const pur = await purificarGemasDoPersonagem('g2', { estado: 'bruta', quantidade: 1 }, s(2));
    const gemaId = pur.gemas![0].id;
    await engastarGemaNoEquipamento('g2', { item: { tipo: 'arma', id: 'a1' }, gemaId });
    await expect(derreterGemasDoPersonagem('g2', [gemaId])).rejects.toThrow('Tire a gema');
    await expect(reciclarArma('g2', 'a1')).rejects.toThrow('Tire as gemas');
    await desengastarGemaDoEquipamento('g2', { item: { tipo: 'arma', id: 'a1' }, gemaId });
    const d = await derreterGemasDoPersonagem('g2', [gemaId]);
    expect(d.po).toBeGreaterThan(0);
    expect(d.character.gemas).toHaveLength(0);
    expect(d.character.inventario?.[ID_DO_PO_PRISMATICO]).toBe(d.po);
  });

  it('lapidar gasta Pó e ouro e mantém a habilidade principal', async () => {
    await setup('g3', { inventario: { [ID_DA_GEMA_BRUTA.perfeita]: 50, [ID_DO_PO_PRISMATICO]: 500_000 }, ouro: 50_000_000 });
    const pur = await purificarGemasDoPersonagem('g3', { estado: 'perfeita', quantidade: 50 }, s(11));
    const gema = pur.gemas!.find((g) => g.raridade !== 'comum')!;
    const antes = (await getCharacterByUid('g3'))!;
    const lap = await lapidarGemaDoPersonagem('g3', { gemaId: gema.id, travados: [] }, s(99));
    expect(lap.gemas![0].habilidadeId).toBe(gema.habilidadeId);
    expect(lap.gemas![0].raridade).toBe(gema.raridade);
    expect(lap.character.ouro).toBeLessThan(antes.ouro);
    expect(lap.character.inventario![ID_DO_PO_PRISMATICO]).toBeLessThan(antes.inventario![ID_DO_PO_PRISMATICO]);
  });

  it('erros de regra não gravam nada', async () => {
    await setup('g4', { diamantes: 5 });
    await expect(comprarGemaBruta('g4', { estado: 'perfeita', quantidade: 1 })).rejects.toThrow('Diamantes insuficientes');
    await expect(purificarGemasDoPersonagem('g4', { estado: 'bruta', quantidade: 1 })).rejects.toThrow('Gemas brutas insuficientes');
    await expect(engastarGemaNoEquipamento('g4', { item: { tipo: 'arma', id: 'a1' }, gemaId: 'x' })).rejects.toThrow('Gema não encontrada');
    const c = (await getCharacterByUid('g4'))!;
    expect(c.diamantes).toBe(5);
    expect(c.gemas ?? []).toHaveLength(0);
  });

  it('a gema engastada chega ao combate (habilidade principal e bônus secundários) e some quando sai', async () => {
    const gema = {
      id: 'gx',
      criadaEm: '',
      tipo: 'ofensiva',
      raridade: 'divino',
      habilidadeId: 'gema-pressa-fatal',
      secundarios: [
        { bonusId: 'dano-final', valor: 2 },
        { bonusId: 'forca-pontos', valor: 40 },
        { bonusId: 'dano-contra-chefes', valor: 5 },
      ],
    };
    await setup('g5', { gemas: [gema], armas: [{ ...ARMA, gemas: ['gx'] }] });
    const antes = (await getCharacterByUid('g5'))!;
    const equipado = await equiparArmaDoPersonagem('g5', 'a1');
    const c = combatenteDoPersonagem(equipado.character);
    expect(c.equipamento?.habilidadesArmadura).toMatchObject({ 'gema-pressa-fatal': 1, 'bonus:dano-final': 2 });
    expect(c.equipamento?.contraChefes?.danoPercentual).toBe(5);
    expect(equipado.character.bonusEquipamento!.forca).toBeGreaterThan(antes.bonusEquipamento!.forca + 39);
    const sem = await desengastarGemaDoEquipamento('g5', { item: { tipo: 'arma', id: 'a1' }, gemaId: 'gx' });
    expect(combatenteDoPersonagem(sem.character).equipamento?.habilidadesArmadura?.['gema-pressa-fatal']).toBeUndefined();
  });
});
