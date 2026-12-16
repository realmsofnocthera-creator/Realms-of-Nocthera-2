import { beforeEach, describe, expect, it } from 'vitest';
import { createCharacter, getCharacterByUid, updateCharacter } from '@/server/characterService';
import { enviarMensagem, estadoDoChat, limparCacheDoChat } from '@/server/chat';
import { equiparCosmetico, equipadosDaConta } from '@/server/compras';
import { possuidosDaConta } from '@/rules/cosmeticos';
import { ErroDoVip, resgatarRecompensasDoVip } from '@/server/vip';
import { molduraDoPersonagem } from '@/rules/molduras';
import { resetCharacterStore } from '@/test/repositorioMemoria';

const PONTOS = { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 };

describe('baú do VIP (servidor)', () => {
  beforeEach(async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
    await createCharacter('v1', { nome: 'Vip_Um', racaId: 'humano', classeId: 'barbaro', pontos: PONTOS });
  });
  it('quem tem o nível resgata os títulos e as molduras dele; as skins, a aura e os efeitos entram no inventário', async () => {
    await updateCharacter('v1', { gastoReal: 300_000 }); // VIP 10
    const r = await resgatarRecompensasDoVip('v1');
    expect(r.resgatados.sort()).toEqual(['vip-10-efeito', 'vip-10-moldura', 'vip-10-skin', 'vip-10-titulo', 'vip-1-moldura', 'vip-2-titulo', 'vip-3-moldura', 'vip-4-skin', 'vip-5-moldura', 'vip-6-efeito', 'vip-7-emblema', 'vip-7-skin', 'vip-8-decoracao', 'vip-8-moldura', 'vip-9-aura', 'vip-9-titulo'].sort());
    const c = (await getCharacterByUid('v1'))!;
    expect(c.titulos).toEqual(expect.arrayContaining(['vip-adepto', 'vip-especial', 'vip-transcendente']));
    // as molduras abrem pelo id da recompensa resgatada
    expect(molduraDoPersonagem(c).filter((m) => m.grupo === 'vip').map((m) => m.id).sort()).toEqual(['vip-1', 'vip-10', 'vip-3', 'vip-5', 'vip-8']);
    // resgatar de novo: nada pronto
    await expect(resgatarRecompensasDoVip('v1')).rejects.toBeInstanceOf(ErroDoVip);
    expect((await getCharacterByUid('v1'))!.titulos!.filter((t) => t === 'vip-adepto')).toHaveLength(1);
  });

  it('no VIP 2 só vêm as do 1 e do 2; sem nível, nada (400) e nada é gravado', async () => {
    await updateCharacter('v1', { gastoReal: 3_000 });
    expect((await resgatarRecompensasDoVip('v1')).resgatados.sort()).toEqual(['vip-1-moldura', 'vip-2-titulo']);
    await updateCharacter('v1', { gastoReal: 0, vipResgatados: undefined, titulos: [] });
    await expect(resgatarRecompensasDoVip('v1')).rejects.toBeInstanceOf(ErroDoVip);
    expect((await getCharacterByUid('v1'))!.vipResgatados).toBeUndefined();
  });

  it('skins do VIP: só depois de resgatar, em qualquer classe, e somem (e desequipam) se o nível cair', async () => {
    await updateCharacter('v1', { gastoReal: 15_000 }); // VIP 4
    expect(await equiparCosmetico('v1', 'skin', 'skin-vip-4').catch((e: Error) => e.message)).toBe('Você não tem esse cosmético.');
    await resgatarRecompensasDoVip('v1');
    const r = await equiparCosmetico('v1', 'skin', 'skin-vip-4'); // bárbaro: as skins do VIP servem a qualquer classe
    expect(r.equipados).toEqual({ skin: 'skin-vip-4' });
    expect(await equiparCosmetico('v1', 'skin', 'skin-vip-7').catch((e: Error) => e.message)).toBe('Você não tem esse cosmético.');
    expect((await getCharacterByUid('v1'))!.cosmeticosEquipados).toEqual({ skin: 'skin-vip-4' });
    // o gasto cai (estorno): o nível some, a skin também
    await updateCharacter('v1', { gastoReal: 3_000 });
    const c = (await getCharacterByUid('v1'))!;
    expect(possuidosDaConta(c)).toEqual([]);
    expect(equipadosDaConta(c)).toEqual({});
  });

  it('chat: o emblema (VIP 7) e a decoração (VIP 8, equipada) vão na mensagem; sem resgatar ou equipar, não', async () => {
    limparCacheDoChat();
    const T = new Date('2026-12-16T15:00:00.000Z');
    const depois = (s: number) => new Date(T.getTime() + s * 1000);
    await updateCharacter('v1', { gastoReal: 150_000, nivel: 20 }); // VIP 8
    expect((await enviarMensagem('v1', 'global', 'sem nada', T)).mensagem).not.toHaveProperty('emblema');
    await resgatarRecompensasDoVip('v1');
    expect(await enviarMensagem('v1', 'global', 'só o emblema', depois(10))).toMatchObject({ mensagem: { emblema: true } });
    expect((await enviarMensagem('v1', 'global', 'sem decoração equipada', depois(20))).mensagem).not.toHaveProperty('decoracao');
    await equiparCosmetico('v1', 'decoracao', 'decoracao-vip-8');
    expect(equipadosDaConta((await getCharacterByUid('v1'))!).decoracao).toBe('decoracao-vip-8');
    const r = await enviarMensagem('v1', 'global', 'com tudo', depois(30));
    expect(r.mensagem).toMatchObject({ emblema: true, decoracao: true });
    limparCacheDoChat();
    const lista = (await estadoDoChat('v1', 'global', undefined, depois(40))).mensagens;
    expect(lista.map((m) => [!!m.emblema, !!m.decoracao])).toEqual([[false, false], [true, false], [true, false], [true, true]]);
  });
});
