import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createCharacter, getCharacterByUid, updateCharacter } from '@/server/characterService';
import { comprarNoTeste, confirmarPagamento, criarPedido, equiparCosmetico, estadoDaLojaVip, estornarPedido } from '@/server/compras';
import { limparCacheDoCorreio } from '@/server/correio';
import { repositorio } from '@/server/persistencia';
import { limparCacheDeSistemas } from '@/server/sistemasLeitura';
import { configuracaoPadrao } from '@/rules/sistemas';
import { CONJUNTOS } from '@/rules/lojaPaga';
import { cosmeticoDoCatalogo, cosmeticosDoDocumento, equipadosDoDocumento, problemaDaCompraDeCosmetico, cosmeticosDoProduto } from '@/rules/cosmeticos';
import { resetCharacterStore } from '@/test/repositorioMemoria';

const PONTOS = { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 };
const erro = (p: Promise<unknown>) => p.then(() => null, (e: unknown) => e as { message: string });
const AGORA = new Date('2026-12-15T15:00:00.000Z');
const MOLDURA = 'moldura-raro-gelo';
const AVATAR = 'avatar-raro-gelo';
const CONJ = CONJUNTOS[0]; // raro: moldura, avatar e efeito do Gelo

async function ligarLojaVip() {
  const c = configuracaoPadrao();
  c.sistemas.lojaVip = { ativo: true, mensagem: '' };
  await repositorio.gravarConfiguracaoDeSistemas(c);
  limparCacheDeSistemas();
}

describe('cosméticos: regras puras', () => {
  it('lê só o que existe, sem repetir, e só equipa o que o jogador tem do tipo certo', () => {
    expect(cosmeticosDoDocumento(['x', MOLDURA, MOLDURA, 42])).toEqual([MOLDURA]);
    expect(cosmeticosDoDocumento([])).toBeUndefined();
    expect(equipadosDoDocumento({ moldura: MOLDURA, avatar: MOLDURA, aura: 'aura-epico-sombrio' }, [MOLDURA])).toEqual({ moldura: MOLDURA });
  });

  it('um item avulso e um Conjunto: o produto, o preço e o que bloqueia a compra', () => {
    expect(cosmeticosDoProduto(MOLDURA)).toMatchObject({ precoCentavos: 1_199, conjunto: false, itens: [MOLDURA] });
    expect(cosmeticosDoProduto(CONJ.id)).toMatchObject({ precoCentavos: 2_899, conjunto: true });
    expect(cosmeticosDoProduto('diamantes-1')).toBeNull();
    expect(problemaDaCompraDeCosmetico(cosmeticosDoProduto(MOLDURA)!, [MOLDURA])).toBe('Você já tem esse item.');
    expect(problemaDaCompraDeCosmetico(cosmeticosDoProduto(CONJ.id)!, [MOLDURA])).toMatch(/Compre os que faltam/);
    expect(problemaDaCompraDeCosmetico(cosmeticosDoProduto(CONJ.id)!, undefined)).toBeNull();
    expect(cosmeticoDoCatalogo('__proto__')).toBeUndefined();
  });
});

describe('cosméticos: compra, equipar e estorno', () => {
  beforeEach(async () => {
    process.env.PAGAMENTOS_MODO = 'teste';
    resetCharacterStore();
    limparCacheDeSistemas();
    limparCacheDoCorreio();
    await createCharacter('u1', { nome: 'Aldric', racaId: 'elfo', classeId: 'cavaleiro', pontos: PONTOS });
    await updateCharacter('u1', { nivel: 20, ouro: 1_000, diamantes: 0 });
    await ligarLojaVip();
  });
  afterEach(() => {
    delete process.env.PAGAMENTOS_MODO;
  });

  it('comprar um item entrega uma vez só e soma ao gasto do VIP', async () => {
    await comprarNoTeste('u1', MOLDURA, AGORA);
    const c = (await getCharacterByUid('u1'))!;
    expect(c.cosmeticos).toEqual([MOLDURA]);
    expect(c.gastoReal).toBe(1_199);
    expect(await erro(criarPedido('u1', MOLDURA, AGORA))).toMatchObject({ message: 'Você já tem esse item.' });
    expect((await estadoDaLojaVip('u1', AGORA)).cosmeticos.possuidos).toEqual([MOLDURA]);
  });

  it('dois pedidos abertos do mesmo item: só o primeiro entrega', async () => {
    const a = await criarPedido('u1', MOLDURA, AGORA);
    const b = await criarPedido('u1', MOLDURA, AGORA);
    await confirmarPagamento('u1', a.id, 'ref_a', AGORA);
    expect(await erro(confirmarPagamento('u1', b.id, 'ref_b', AGORA))).toBeTruthy();
    expect((await getCharacterByUid('u1'))!.cosmeticos).toEqual([MOLDURA]);
  });

  it('o Conjunto entrega os itens dele; com um item já comprado, é recusado', async () => {
    await comprarNoTeste('u1', AVATAR, AGORA);
    expect(await erro(criarPedido('u1', CONJ.id, AGORA))).toMatchObject({ message: expect.stringMatching(/já tem um item/) });
    resetCharacterStore();
    await createCharacter('u1', { nome: 'Aldric', racaId: 'elfo', classeId: 'cavaleiro', pontos: PONTOS });
    await updateCharacter('u1', { nivel: 20 });
    await comprarNoTeste('u1', CONJ.id, AGORA);
    const c = (await getCharacterByUid('u1'))!;
    expect([...c.cosmeticos!].sort()).toEqual(CONJ.itens.map((i) => i.id).sort());
    expect(c.gastoReal).toBe(2_899);
  });

  it('equipa só o que tem e do tipo certo; um por tipo; dá para tirar', async () => {
    expect(await erro(equiparCosmetico('u1', 'moldura', MOLDURA))).toMatchObject({ message: 'Você não tem esse cosmético.' });
    await comprarNoTeste('u1', MOLDURA, AGORA);
    await comprarNoTeste('u1', AVATAR, AGORA);
    expect(await erro(equiparCosmetico('u1', 'avatar', MOLDURA))).toMatchObject({ message: 'Esse cosmético não existe.' });
    expect(await erro(equiparCosmetico('u1', 'chapeu', MOLDURA))).toBeTruthy();
    await equiparCosmetico('u1', 'moldura', MOLDURA);
    const r = await equiparCosmetico('u1', 'avatar', AVATAR);
    expect(r.equipados).toEqual({ moldura: MOLDURA, avatar: AVATAR });
    expect((await getCharacterByUid('u1'))!.cosmeticosEquipados).toEqual({ moldura: MOLDURA, avatar: AVATAR });
    await equiparCosmetico('u1', 'moldura', null);
    expect((await getCharacterByUid('u1'))!.cosmeticosEquipados).toEqual({ avatar: AVATAR });
  });

  it('o estorno tira os itens daquela compra e desequipa; o que veio de outra compra fica', async () => {
    await comprarNoTeste('u1', MOLDURA, AGORA);
    await comprarNoTeste('u1', AVATAR, AGORA);
    await equiparCosmetico('u1', 'moldura', MOLDURA);
    await equiparCosmetico('u1', 'avatar', AVATAR);
    const pedido = (await getCharacterByUid('u1'))!.pedidosDeCompra!.find((p) => p.produto === MOLDURA)!;
    await estornarPedido('u1', pedido.id, AGORA);
    const c = (await getCharacterByUid('u1'))!;
    expect(c.cosmeticos).toEqual([AVATAR]);
    expect(c.cosmeticosEquipados).toEqual({ avatar: AVATAR });
    expect(c.gastoReal).toBe(999);
    await estornarPedido('u1', pedido.id, AGORA);
    expect((await getCharacterByUid('u1'))!.cosmeticos).toEqual([AVATAR]);
  });
});
