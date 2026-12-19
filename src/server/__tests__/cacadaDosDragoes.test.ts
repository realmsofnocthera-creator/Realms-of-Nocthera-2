import { beforeEach, describe, expect, it } from 'vitest';
import { createCharacter, fabricarArma, fabricarArmadura, getCharacterByUid, updateCharacter } from '@/server/characterService';
import { comprarEntradasDosDragoes, estadoDosDragoes, lutarContraODragao, trocarFragmentos, varrerODragao, MENSAGENS_DOS_DRAGOES } from '@/server/cacadaDosDragoes';
import { resetCharacterStore, setTestPersistenceFailHook } from '@/test/repositorioMemoria';
import { FRAGMENTOS_DOS_DRAGOES, idDoMaterialDoDragao } from '@/rules/cacadaDosDragoes';

const ABERTA = new Date('2026-12-28T15:00:00-03:00'); // 6★ aberta, 7★ fechada
const ANTES = new Date('2026-12-27T10:00:00-03:00');
const DEPOIS = new Date('2027-01-29T10:00:00-03:00');
const DIA_8 = new Date('2027-01-15T10:00:00-03:00'); // todas abertas

const FORTE = { hpMax: 900000, hp: 900000, atributos: { vigor: 5000, sorte: 0, forca: 30000, vitalidade: 5000, arcano: 0, inteligencia: 0, agilidade: 5000 } };

describe('Caçadas dos Dragões (servidor)', () => {
  beforeEach(() => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
    setTestPersistenceFailHook(null);
  });

  async function setup(uid: string, extra: Record<string, unknown> = {}) {
    await createCharacter(uid, { nome: 'Dra_' + uid, racaId: 'elfo', classeId: 'cavaleiro', pontos: { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 } });
    await updateCharacter(uid, { nivel: 60, grau: 2, diamantes: 1000, ouro: 10_000_000, ...extra });
  }

  it('só abre durante a Temporada 0', async () => {
    await setup('d0');
    await expect(lutarContraODragao('d0', { dragao: 'kaldrun', estrela: 6 }, { agora: ANTES })).rejects.toThrow(MENSAGENS_DOS_DRAGOES.sistema);
    await expect(lutarContraODragao('d0', { dragao: 'kaldrun', estrela: 6 }, { agora: DEPOIS })).rejects.toThrow(MENSAGENS_DOS_DRAGOES.sistema);
  });

  it('mostra 30 Entradas e a 6★ aberta; a 7★ aguarda a data', async () => {
    await setup('d1');
    const r = await estadoDosDragoes('d1', { agora: ABERTA });
    expect(r.visao.entradas.total).toBe(30);
    const k = r.visao.dragoes.find((d) => d.id === 'kaldrun')!;
    expect(k.dificuldades[0].situacao).toBe('aberta');
    expect(k.dificuldades[1].situacao).toBe('aguardando');
    expect(k.dificuldades[4].situacao).toBe('aguardando');
  });

  it('valida o dragão, a dificuldade, a data, o nível e o Grau II', async () => {
    await setup('d2', { nivel: 25, grau: 1 });
    await expect(lutarContraODragao('d2', { dragao: 'outro', estrela: 6 }, { agora: ABERTA })).rejects.toThrow(MENSAGENS_DOS_DRAGOES.dragao);
    await expect(lutarContraODragao('d2', { dragao: 'kaldrun', estrela: 5 }, { agora: ABERTA })).rejects.toThrow(MENSAGENS_DOS_DRAGOES.dificuldade);
    await expect(lutarContraODragao('d2', { dragao: 'kaldrun', estrela: 7 }, { agora: ABERTA })).rejects.toThrow(MENSAGENS_DOS_DRAGOES.fechada);
    await expect(lutarContraODragao('d2', { dragao: 'kaldrun', estrela: 11 }, { agora: DIA_8 })).rejects.toThrow(MENSAGENS_DOS_DRAGOES.grau);
    await updateCharacter('d2', { nivel: 10 });
    await expect(lutarContraODragao('d2', { dragao: 'kaldrun', estrela: 6 }, { agora: ABERTA })).rejects.toThrow(MENSAGENS_DOS_DRAGOES.nivel);
  });

  it('compra Entradas com Diamantes (5 cada, até 30 por dia)', async () => {
    await setup('d3');
    const r = await comprarEntradasDosDragoes('d3', { quantidade: 10 }, { agora: ABERTA });
    expect(r.character.diamantes).toBe(950);
    expect(r.visao.entradas.total).toBe(40);
    await expect(comprarEntradasDosDragoes('d3', { quantidade: 21 }, { agora: ABERTA })).rejects.toThrow();
    await expect(comprarEntradasDosDragoes('d3', { quantidade: 0 }, { agora: ABERTA })).rejects.toThrow();
  });

  it('uma vitória gasta 1 Entrada, dá Comum e Fragmentos e paga a primeira vitória uma vez só', async () => {
    await setup('d4', FORTE);
    const r = await lutarContraODragao('d4', { dragao: 'kaldrun', estrela: 6 }, { agora: ABERTA, seed: 11 });
    expect(r.resultado.vencedor).toBe('personagem');
    expect(r.visao.entradas.total).toBe(29);
    expect(r.recompensa?.primeiraVitoria).toEqual({ diamantes: 30, tickets: 0 });
    expect(r.character.diamantes).toBe(1030);
    const inv = r.character.inventario ?? {};
    expect(inv[FRAGMENTOS_DOS_DRAGOES.kaldrun.id]).toBe(6); // 3 em dobro (primeira do dia)
    expect(Object.keys(inv).some((id) => id.startsWith('dragao-kaldrun-comum-'))).toBe(true);
    expect(r.visao.dragoes[0].dificuldades[0].vencida).toBe(true);
    expect(r.visao.dragoes[0].dificuldades[0].varredura).toBe(true); // venceu com folga
    const de = await lutarContraODragao('d4', { dragao: 'kaldrun', estrela: 6 }, { agora: ABERTA, seed: 12 });
    expect(de.recompensa?.primeiraVitoria).toBeUndefined();
    expect(de.character.diamantes).toBe(1030);
    expect((de.character.inventario ?? {})[FRAGMENTOS_DOS_DRAGOES.kaldrun.id]).toBe(9); // 6 + 3 (sem dobro)
  });

  it('perder gasta a Entrada e não dá materiais', async () => {
    await setup('d5', { nivel: 20, hpMax: 50, hp: 50 });
    const r = await lutarContraODragao('d5', { dragao: 'devorador-de-essencia', estrela: 6 }, { agora: ABERTA, seed: 3 });
    expect(r.resultado.vencedor).toBe('monstro');
    expect(r.visao.entradas.total).toBe(29);
    expect(r.recompensa).toBeUndefined();
    expect(Object.keys((await getCharacterByUid('d5'))!.inventario ?? {}).filter((id) => id.startsWith('dragao-'))).toHaveLength(0);
  });

  it('sem Entradas não luta; as gratuitas voltam no dia seguinte (Brasília)', async () => {
    await setup('d6', { ...FORTE, dragoes: { dia: '2026-12-28', gratisUsadas: 30, compradas: 0, compradasNoDia: 0, vencidas: {}, varredura: {}, garantia: {}, vitorias: 0 } });
    await expect(lutarContraODragao('d6', { dragao: 'kaldrun', estrela: 6 }, { agora: ABERTA })).rejects.toThrow(/Entradas/);
    const amanha = await estadoDosDragoes('d6', { agora: new Date('2026-12-29T00:30:00-03:00') });
    expect(amanha.visao.entradas.total).toBe(30);
  });

  it('a Varredura só abre depois da vitória com folga e gasta 1 Entrada por vez', async () => {
    await setup('d7', FORTE);
    await expect(varrerODragao('d7', { dragao: 'kaldrun', estrela: 6, vezes: 5 }, { agora: ABERTA })).rejects.toThrow(MENSAGENS_DOS_DRAGOES.semVarredura);
    await lutarContraODragao('d7', { dragao: 'kaldrun', estrela: 6 }, { agora: ABERTA, seed: 21 });
    const v = await varrerODragao('d7', { dragao: 'kaldrun', estrela: 6, vezes: 10 }, { agora: ABERTA, seed: 22 });
    expect(v.vitorias).toBe(10);
    expect(v.visao.entradas.total).toBe(19);
    expect(v.fragmentos).toBe(30); // 10 × 3 (a primeira do dia já foi gasta na luta)
    await expect(varrerODragao('d7', { dragao: 'kaldrun', estrela: 6, vezes: 31 }, { agora: ABERTA })).rejects.toThrow(MENSAGENS_DOS_DRAGOES.quantidade);
  });

  it('a Troca dá material de Comum a Épico por Fragmentos e não vende Lendário', async () => {
    const comum = idDoMaterialDoDragao('kaldrun', 'comum', 'a');
    await setup('d8', { inventario: { [FRAGMENTOS_DOS_DRAGOES.kaldrun.id]: 100 } });
    const r = await trocarFragmentos('d8', { materialId: comum, quantidade: 4 }, { agora: ABERTA });
    expect(r.character.inventario?.[comum]).toBe(4);
    expect(r.character.inventario?.[FRAGMENTOS_DOS_DRAGOES.kaldrun.id]).toBe(60);
    await expect(trocarFragmentos('d8', { materialId: idDoMaterialDoDragao('kaldrun', 'lendario', 'a'), quantidade: 1 }, { agora: ABERTA })).rejects.toThrow();
    await expect(trocarFragmentos('d8', { materialId: comum, quantidade: 7 }, { agora: ABERTA })).rejects.toThrow(MENSAGENS_DOS_DRAGOES.fragmentos);
    await expect(trocarFragmentos('d8', { materialId: 'qualquer', quantidade: 1 }, { agora: ABERTA })).rejects.toThrow(MENSAGENS_DOS_DRAGOES.material);
  });

  it('Forja do Dragão: fabrica a arma Comum e evolui a anterior para a Rara; o mesmo com a peça', async () => {
    const m = (r: 'comum' | 'raro', t: 'a' | 'b' | 'c') => idDoMaterialDoDragao('kaldrun', r, t);
    const frag = FRAGMENTOS_DOS_DRAGOES.kaldrun.id;
    await setup('d9', { inventario: { [m('comum', 'a')]: 6, [m('comum', 'b')]: 4, [m('comum', 'c')]: 2, [m('raro', 'a')]: 4, [m('raro', 'b')]: 3, [m('raro', 'c')]: 2, [frag]: 35 } });
    const comum = await fabricarArma('d9', { baseId: 'kaldrun-arma-comum', categoria: 'katana' });
    expect(comum.arma.baseId).toBe('kaldrun-arma-comum');
    expect(comum.character.inventario?.[frag]).toBe(25);
    await expect(fabricarArma('d9', { baseId: 'kaldrun-arma-raro', categoria: 'katana' })).rejects.toThrow();
    const rara = await fabricarArma('d9', { baseId: 'kaldrun-arma-raro', categoria: 'katana', armaAnteriorId: comum.arma.id });
    expect(rara.character.armas?.map((a) => a.baseId)).toEqual(['kaldrun-arma-raro']);
    expect(rara.character.inventario?.[frag]).toBeUndefined();
  });

  it('Forja do Dragão: a peça de armadura evolui a anterior do mesmo espaço', async () => {
    const m = (r: 'comum' | 'raro', t: 'a' | 'b' | 'c') => idDoMaterialDoDragao('devorador-de-essencia', r, t);
    const frag = FRAGMENTOS_DOS_DRAGOES['devorador-de-essencia'].id;
    await setup('d10', { inventario: { [m('comum', 'a')]: 3, [m('comum', 'c')]: 1, [m('raro', 'a')]: 2, [m('raro', 'c')]: 1, [frag]: 20 } });
    const comum = await fabricarArmadura('d10', 'devorador-comum-elmo');
    await expect(fabricarArmadura('d10', 'devorador-raro-elmo')).rejects.toThrow();
    const rara = await fabricarArmadura('d10', 'devorador-raro-elmo', {}, comum.armadura.id);
    expect(rara.character.armaduras?.map((a) => a.pecaId)).toEqual(['devorador-raro-elmo']);
  });
});
