import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createCharacter, getCharacterByUid, updateCharacter } from '@/server/characterService';
import { comprarNoTeste, criarPedido, estadoDaLojaVip, estornarPedido, confirmarPagamento } from '@/server/compras';
import { agirNaExpedicao, estadoDaExpedicao } from '@/server/expedicao';
import { limparCacheDoCorreio } from '@/server/correio';
import { repositorio } from '@/server/persistencia';
import { limparCacheDeSistemas } from '@/server/sistemasLeitura';
import { configuracaoPadrao } from '@/rules/sistemas';
import { espacosExtrasDaConta } from '@/rules/vip';
import { janelaDaVagaExtra, proximaExpansaoDaMochila, semAJanelaDaVagaExtra, vagaExtraAtiva, vagasDeExpedicao } from '@/rules/utilidadesPagas';
import { resetCharacterStore } from '@/test/repositorioMemoria';

const PONTOS = { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 };
const erro = (p: Promise<unknown>) => p.then(() => null, (e: unknown) => e as { message: string });
const AGORA = new Date('2026-12-15T15:00:00.000Z'); // 15/12 em Brasília

async function ligarLojaVip() {
  const c = configuracaoPadrao();
  c.sistemas.lojaVip = { ativo: true, mensagem: '' };
  await repositorio.gravarConfiguracaoDeSistemas(c);
  limparCacheDeSistemas();
}

describe('regras das utilidades pagas (puras)', () => {
  it('a mochila soma o VIP 3 e 20 espaços por pacote, até 10 pacotes', () => {
    expect(espacosExtrasDaConta(0, 0)).toBe(0);
    expect(espacosExtrasDaConta(0, 3)).toBe(60);
    expect(espacosExtrasDaConta(0, 99)).toBe(200);
    expect(espacosExtrasDaConta(undefined, undefined)).toBe(0);
    expect(proximaExpansaoDaMochila(undefined)?.id).toBe('mochila-1');
    expect(proximaExpansaoDaMochila(9)?.id).toBe('mochila-10');
    expect(proximaExpansaoDaMochila(10)).toBeNull();
  });

  it('a Vaga Extra dura 30 dias contando o de hoje, soma depois do fim e nunca passa de 5 vagas', () => {
    expect(janelaDaVagaExtra(undefined, '2026-12-15')).toEqual({ desde: '2026-12-15', ate: '2027-01-13' });
    expect(janelaDaVagaExtra('2026-12-20', '2026-12-15')).toEqual({ desde: '2026-12-21', ate: '2027-01-19' });
    expect(janelaDaVagaExtra('2026-12-10', '2026-12-15').desde).toBe('2026-12-15');
    expect(vagaExtraAtiva('2026-12-15', '2026-12-15')).toBe(true);
    expect(vagaExtraAtiva('2026-12-14', '2026-12-15')).toBe(false);
    expect([0, 1, 2].map((m) => vagasDeExpedicao(m, true))).toEqual([4, 5, 5]);
    expect(vagasDeExpedicao(0, false)).toBe(3);
  });

  it('o estorno tira os 30 dias; sem nada antes, a Vaga Extra some', () => {
    expect(semAJanelaDaVagaExtra('2027-01-13', '2026-12-15')).toBeUndefined();
    expect(semAJanelaDaVagaExtra('2027-01-19', '2026-12-15')).toBe('2026-12-20');
  });
});

describe('compra da Expansão da Mochila e da Vaga Extra', () => {
  beforeEach(async () => {
    process.env.PAGAMENTOS_MODO = 'teste';
    resetCharacterStore();
    limparCacheDeSistemas();
    limparCacheDoCorreio();
    await createCharacter('u1', { nome: 'Aldric', racaId: 'elfo', classeId: 'cavaleiro', pontos: PONTOS });
    await updateCharacter('u1', { nivel: 20, ouro: 100_000, diamantes: 0 });
    await ligarLojaVip();
  });
  afterEach(() => {
    delete process.env.PAGAMENTOS_MODO;
  });

  it('a mochila só se compra em ordem, soma ao gasto do VIP e vale nas três mochilas', async () => {
    expect(await erro(criarPedido('u1', 'mochila-2', AGORA))).toMatchObject({ message: expect.stringMatching(/Expansão da Mochila 1/) });
    const r = await comprarNoTeste('u1', 'mochila-1', AGORA);
    expect(r.recebido[0]).toMatch(/\+20 espaços/);
    let c = (await getCharacterByUid('u1'))!;
    expect(c.mochilaExpandida).toBe(1);
    expect(c.gastoReal).toBe(299);
    await comprarNoTeste('u1', 'mochila-2', AGORA);
    c = (await getCharacterByUid('u1'))!;
    expect(c.mochilaExpandida).toBe(2);
    expect(c.gastoReal).toBe(299 + 499);
    expect(espacosExtrasDaConta(c.gastoReal, c.mochilaExpandida)).toBe(40);
    const estado = await estadoDaLojaVip('u1', AGORA);
    expect(estado.utilidades.mochila).toMatchObject({ comprados: 2, proximo: { id: 'mochila-3', precoCentavos: 599 } });
    expect(await erro(criarPedido('u1', 'mochila-1', AGORA))).toBeTruthy();
  });

  it('dois pedidos do mesmo pacote não entregam duas vezes', async () => {
    const a = await criarPedido('u1', 'mochila-1', AGORA);
    const b = await criarPedido('u1', 'mochila-1', AGORA);
    await confirmarPagamento('u1', a.id, 'ref_a', AGORA);
    expect(await erro(confirmarPagamento('u1', b.id, 'ref_b', AGORA))).toBeTruthy();
    expect((await getCharacterByUid('u1'))!.mochilaExpandida).toBe(1);
  });

  it('o estorno da mochila tira um pacote e o valor do gasto; estornar de novo não faz nada', async () => {
    const a = await criarPedido('u1', 'mochila-1', AGORA);
    await confirmarPagamento('u1', a.id, 'ref_a', AGORA);
    const e = await estornarPedido('u1', a.id, AGORA);
    expect(e.jaEstavaEstornado).toBe(false);
    let c = (await getCharacterByUid('u1'))!;
    expect(c.mochilaExpandida).toBeUndefined();
    expect(c.gastoReal ?? 0).toBe(0);
    await estornarPedido('u1', a.id, AGORA);
    c = (await getCharacterByUid('u1'))!;
    expect(c.mochilaExpandida).toBeUndefined();
  });

  it('a Vaga Extra dá a 4ª vaga por 30 dias, soma se comprar de novo e o estorno tira os dias', async () => {
    expect((await estadoDaExpedicao('u1', AGORA)).vagas).toBe(3);
    await comprarNoTeste('u1', 'vaga-expedicao-30d', AGORA);
    let c = (await getCharacterByUid('u1'))!;
    expect(c.vagaExtraDeExpedicaoAte).toBe('2027-01-13');
    expect((await estadoDaExpedicao('u1', AGORA)).vagas).toBe(4);
    const depois = new Date('2027-01-13T20:00:00.000Z');
    expect((await estadoDaExpedicao('u1', depois)).vagas).toBe(4);
    expect((await estadoDaExpedicao('u1', new Date('2027-01-14T12:00:00.000Z'))).vagas).toBe(3);
    const segunda = await criarPedido('u1', 'vaga-expedicao-30d', AGORA);
    await confirmarPagamento('u1', segunda.id, 'ref', AGORA);
    c = (await getCharacterByUid('u1'))!;
    expect(c.vagaExtraDeExpedicaoAte).toBe('2027-02-12');
    await estornarPedido('u1', segunda.id, AGORA);
    expect((await getCharacterByUid('u1'))!.vagaExtraDeExpedicaoAte).toBe('2027-01-13');
    const primeira = (await getCharacterByUid('u1'))!.pedidosDeCompra!.find((p) => p.utilidade === 'vaga' && p.estado === 'pago')!;
    await estornarPedido('u1', primeira.id, AGORA);
    expect((await getCharacterByUid('u1'))!.vagaExtraDeExpedicaoAte).toBeUndefined();
    expect((await estadoDaExpedicao('u1', AGORA)).vagas).toBe(3);
  });

  it('com a Vaga Extra dá para mandar a 4ª expedição; ao acabar, a que está nela ainda pode ser coletada', async () => {
    await comprarNoTeste('u1', 'vaga-expedicao-30d', AGORA);
    for (let i = 0; i < 4; i++) await agirNaExpedicao('u1', 'enviar', { horas: 2 }, AGORA);
    expect((await estadoDaExpedicao('u1', AGORA)).expedicoes).toHaveLength(4);
    expect(await erro(agirNaExpedicao('u1', 'enviar', { horas: 2 }, AGORA))).toBeTruthy();
    const tarde = new Date('2027-02-01T12:00:00.000Z');
    const estado = await estadoDaExpedicao('u1', tarde);
    expect(estado.vagas).toBe(4); // a vaga continua visível enquanto há uma expedição nela
    const r = await agirNaExpedicao('u1', 'coletar', { vaga: 3 }, tarde);
    expect(r.estado.expedicoes).toHaveLength(3);
    expect(r.estado.vagas).toBe(3);
  });
});
