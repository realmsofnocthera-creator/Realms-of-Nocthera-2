import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createHmac } from 'node:crypto';
import { NextRequest } from 'next/server';
import { POST as aviso } from '@/app/api/compras/mercadopago/route';
import { POST as comprasPost } from '@/app/api/compras/route';
import { createCharacter, getCharacterByUid, updateCharacter } from '@/server/characterService';
import { comprarNoTeste, criarPedido } from '@/server/compras';
import { assinaturaValida, iniciarCheckout, lerReferencia, processarAvisoDeContestacao, processarAvisoDePagamento, referenciaDoPedido } from '@/server/mercadoPago';
import { limparCacheDoCorreio } from '@/server/correio';
import { repositorio } from '@/server/persistencia';
import { limparCacheDeSistemas } from '@/server/sistemasLeitura';
import { configuracaoPadrao } from '@/rules/sistemas';
import { resetCharacterStore } from '@/test/repositorioMemoria';
import { tokenDeTeste } from '@/test/firebaseAdminMock';
import { limparCacheRevogacao } from '@/server/auth';

const PONTOS = { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 };
const SEGREDO = 'segredo-de-teste';
const AGORA = new Date('2026-12-15T15:00:00.000Z');
const cfg = { token: 'tok', segredo: SEGREDO, urlDoSite: 'https://jogo.exemplo' };
const erro = (p: Promise<unknown>) => p.then(() => null, (e: unknown) => e as { message: string });

const assinar = (dataId: string, requestId: string, ts: number) => `ts=${ts},v1=${createHmac('sha256', SEGREDO).update(`id:${dataId};request-id:${requestId};ts:${ts};`).digest('hex')}`;
const resposta = (corpo: unknown, status = 200) => ({ ok: status < 400, status, json: async () => corpo }) as Response;
const pagamento = (uid: string, pedidoId: string, extra: Record<string, unknown> = {}) => ({ id: 777, status: 'approved', currency_id: 'BRL', transaction_amount: 9.99, external_reference: referenciaDoPedido(uid, pedidoId), ...extra });

async function ligarLojaVip() {
  const c = configuracaoPadrao();
  c.sistemas.lojaVip = { ativo: true, mensagem: '' };
  await repositorio.gravarConfiguracaoDeSistemas(c);
  limparCacheDeSistemas();
}

describe('Mercado Pago: assinatura do aviso', () => {
  const ts = AGORA.getTime();
  it('aceita a assinatura certa e recusa adulterada, sem segredo, velha ou mal formada', () => {
    const base = { requestId: 'req-1', dataId: '123', segredo: SEGREDO, agora: AGORA };
    expect(assinaturaValida({ ...base, assinatura: assinar('123', 'req-1', ts) })).toBe(true);
    expect(assinaturaValida({ ...base, dataId: '124', assinatura: assinar('123', 'req-1', ts) })).toBe(false);
    expect(assinaturaValida({ ...base, requestId: 'req-2', assinatura: assinar('123', 'req-1', ts) })).toBe(false);
    expect(assinaturaValida({ ...base, segredo: 'outro', assinatura: assinar('123', 'req-1', ts) })).toBe(false);
    expect(assinaturaValida({ ...base, assinatura: assinar('123', 'req-1', ts - 11 * 60_000) })).toBe(false);
    expect(assinaturaValida({ ...base, assinatura: null })).toBe(false);
    expect(assinaturaValida({ ...base, assinatura: 'ts=abc,v1=zz' })).toBe(false);
    expect(assinaturaValida({ ...base, assinatura: `ts=${ts},v1=${'0'.repeat(64)}` })).toBe(false);
  });
  it('a referência do pedido vai e volta, e lixo é recusado', () => {
    expect(lerReferencia(referenciaDoPedido('uid1', 'ped_123e4567-e89b-12d3-a456-426614174000'))).toEqual({ uid: 'uid1', pedidoId: 'ped_123e4567-e89b-12d3-a456-426614174000' });
    expect(lerReferencia('sem-separador')).toBeNull();
    expect(lerReferencia('uid1:qualquer')).toBeNull();
    expect(lerReferencia(42)).toBeNull();
  });
});

describe('Mercado Pago: checkout e entrega', () => {
  beforeEach(async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    process.env.PAGAMENTOS_MODO = 'mercadopago';
    resetCharacterStore();
    limparCacheDeSistemas();
    limparCacheDoCorreio();
    limparCacheRevogacao();
    await createCharacter('u1', { nome: 'Aldric', racaId: 'elfo', classeId: 'cavaleiro', pontos: PONTOS });
    await updateCharacter('u1', { nivel: 20, ouro: 1_000, diamantes: 0 });
    await ligarLojaVip();
  });
  afterEach(() => {
    delete process.env.PAGAMENTOS_MODO;
    delete process.env.MERCADOPAGO_ACCESS_TOKEN;
    delete process.env.MERCADOPAGO_WEBHOOK_SECRET;
    delete process.env.URL_DO_SITE;
  });

  it('o provedor de teste não entrega nada quando o dinheiro real está ligado', async () => {
    expect(await erro(comprarNoTeste('u1', 'diamantes-2', AGORA))).toMatchObject({ message: 'As compras ainda não estão disponíveis.' });
    expect((await getCharacterByUid('u1'))!.diamantes).toBe(0);
  });

  it('o checkout cria o pedido aberto, manda só nome, valor e referência, e devolve o endereço do Mercado Pago', async () => {
    const fetcher = vi.fn(async () => resposta({ init_point: 'https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=1' }));
    const r = await iniciarCheckout('u1', 'diamantes-2', AGORA, fetcher as unknown as typeof fetch, cfg);
    expect(r.checkoutUrl).toMatch(/^https:\/\/www\.mercadopago\.com\.br\//);
    const c = (await getCharacterByUid('u1'))!;
    expect(c.pedidosDeCompra![0]).toMatchObject({ id: r.pedidoId, estado: 'criado', provedor: 'mercadopago', valorCentavos: 999 });
    expect(c.diamantes).toBe(0);
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, { body: string; headers: Record<string, string> }];
    expect(url).toBe('https://api.mercadopago.com/checkout/preferences');
    const corpo = JSON.parse(init.body);
    expect(corpo.items[0]).toMatchObject({ unit_price: 9.99, currency_id: 'BRL', quantity: 1 });
    expect(corpo.external_reference).toBe(referenciaDoPedido('u1', r.pedidoId));
    expect(corpo.notification_url).toBe('https://jogo.exemplo/api/compras/mercadopago');
    expect(JSON.stringify(corpo)).not.toMatch(/Aldric|@/);
  });

  it('um endereço que não é do Mercado Pago ou um erro da API não vira pagamento', async () => {
    const falso = vi.fn(async () => resposta({ init_point: 'https://golpe.exemplo/pagar' }));
    expect(await erro(iniciarCheckout('u1', 'diamantes-2', AGORA, falso as unknown as typeof fetch, cfg))).toMatchObject({ message: expect.stringMatching(/pagamento agora/) });
    const quebrado = vi.fn(async () => resposta({}, 500));
    expect(await erro(iniciarCheckout('u1', 'diamantes-2', AGORA, quebrado as unknown as typeof fetch, cfg))).toBeTruthy();
    expect(await erro(iniciarCheckout('u1', 'diamantes-2', AGORA, quebrado as unknown as typeof fetch, null))).toBeTruthy();
  });

  it('pagamento aprovado entrega uma vez só, mesmo com o aviso repetido', async () => {
    const pedido = await criarPedido('u1', 'diamantes-2', AGORA);
    const fetcher = vi.fn(async () => resposta(pagamento('u1', pedido.id)));
    expect(await processarAvisoDePagamento('777', AGORA, fetcher as unknown as typeof fetch, cfg)).toBe('entregue');
    expect(await processarAvisoDePagamento('777', AGORA, fetcher as unknown as typeof fetch, cfg)).toBe('ja_entregue');
    const c = (await getCharacterByUid('u1'))!;
    expect(c.diamantes).toBe(440);
    expect(c.gastoReal).toBe(999);
    expect(c.pedidosDeCompra![0]).toMatchObject({ estado: 'pago', referencia: 'mp_777' });
  });

  it('a conferência do jogador (ao voltar do pagamento) só vale para o pagamento dele e não duplica o aviso', async () => {
    const pedido = await criarPedido('u1', 'diamantes-2', AGORA);
    const fetcher = vi.fn(async () => resposta(pagamento('u1', pedido.id))) as unknown as typeof fetch;
    // outro jogador não consegue disparar a entrega do pagamento alheio
    expect(await processarAvisoDePagamento('777', AGORA, fetcher, cfg, 'outro-jogador')).toBe('ignorado');
    expect((await getCharacterByUid('u1'))!.diamantes).toBe(0);
    expect(await processarAvisoDePagamento('777', AGORA, fetcher, cfg, 'u1')).toBe('entregue');
    // o aviso que chega depois não entrega de novo
    expect(await processarAvisoDePagamento('777', AGORA, fetcher, cfg)).toBe('ja_entregue');
    expect((await getCharacterByUid('u1'))!.diamantes).toBe(440);
  });

  it('valor diferente, moeda diferente, pedido desconhecido, pagamento pendente: nada é entregue', async () => {
    const pedido = await criarPedido('u1', 'diamantes-2', AGORA);
    const com = (extra: Record<string, unknown>, uid = 'u1', id = pedido.id) => vi.fn(async () => resposta(pagamento(uid, id, extra))) as unknown as typeof fetch;
    expect(await processarAvisoDePagamento('777', AGORA, com({ transaction_amount: 0.01 }), cfg)).toBe('recusado');
    expect(await processarAvisoDePagamento('777', AGORA, com({ currency_id: 'USD' }), cfg)).toBe('recusado');
    expect(await processarAvisoDePagamento('777', AGORA, com({}, 'u1', 'ped_123e4567-e89b-12d3-a456-426614174000'), cfg)).toBe('recusado');
    expect(await processarAvisoDePagamento('777', AGORA, com({ status: 'pending' }), cfg)).toBe('ignorado');
    expect(await processarAvisoDePagamento('777', AGORA, com({ external_reference: 'lixo' }), cfg)).toBe('ignorado');
    expect(await processarAvisoDePagamento('abc', AGORA, com({}), cfg)).toBe('ignorado');
    expect(await processarAvisoDePagamento('777', AGORA, vi.fn(async () => resposta({}, 404)) as unknown as typeof fetch, cfg)).toBe('ignorado');
    await expect(processarAvisoDePagamento('777', AGORA, vi.fn(async () => resposta({}, 500)) as unknown as typeof fetch, cfg)).rejects.toThrow();
    expect((await getCharacterByUid('u1'))!.diamantes).toBe(0);
  });

  it('um pedido de teste nunca é pago pelo aviso do Mercado Pago', async () => {
    process.env.PAGAMENTOS_MODO = 'teste';
    const pedido = await criarPedido('u1', 'diamantes-2', AGORA);
    process.env.PAGAMENTOS_MODO = 'mercadopago';
    const fetcher = vi.fn(async () => resposta(pagamento('u1', pedido.id)));
    expect(await processarAvisoDePagamento('777', AGORA, fetcher as unknown as typeof fetch, cfg)).toBe('recusado');
    expect((await getCharacterByUid('u1'))!.diamantes).toBe(0);
  });

  it('o pedido cancelado por excesso de pedidos abertos ainda entrega se o dinheiro entrou', async () => {
    const primeiro = await criarPedido('u1', 'diamantes-2', AGORA);
    for (let i = 0; i < 5; i++) await criarPedido('u1', 'diamantes-1', AGORA);
    expect((await getCharacterByUid('u1'))!.pedidosDeCompra!.find((p) => p.id === primeiro.id)!.estado).toBe('cancelado');
    const fetcher = vi.fn(async () => resposta(pagamento('u1', primeiro.id)));
    expect(await processarAvisoDePagamento('777', AGORA, fetcher as unknown as typeof fetch, cfg)).toBe('entregue');
    expect((await getCharacterByUid('u1'))!.diamantes).toBe(440);
  });

  it('reembolso ou contestação no Mercado Pago estorna o pedido (uma vez)', async () => {
    const pedido = await criarPedido('u1', 'diamantes-2', AGORA);
    const ok = vi.fn(async () => resposta(pagamento('u1', pedido.id)));
    await processarAvisoDePagamento('777', AGORA, ok as unknown as typeof fetch, cfg);
    const reembolsado = vi.fn(async () => resposta(pagamento('u1', pedido.id, { status: 'refunded' })));
    expect(await processarAvisoDePagamento('777', AGORA, reembolsado as unknown as typeof fetch, cfg)).toBe('estornado');
    expect(await processarAvisoDePagamento('777', AGORA, reembolsado as unknown as typeof fetch, cfg)).toBe('ignorado');
    const c = (await getCharacterByUid('u1'))!;
    expect(c.pedidosDeCompra![0].estado).toBe('estornado');
    expect(c.diamantes ?? 0).toBe(0);
    expect(c.gastoReal ?? 0).toBe(0);
  });

  it('a contestação (chargeback) estorna a compra na hora, mesmo com o pagamento ainda aprovado, e só uma vez', async () => {
    const pedido = await criarPedido('u1', 'diamantes-2', AGORA);
    await processarAvisoDePagamento('777', AGORA, vi.fn(async () => resposta(pagamento('u1', pedido.id))) as unknown as typeof fetch, cfg);
    const urls: string[] = [];
    const api = vi.fn(async (url: string) => {
      urls.push(url);
      return url.includes('/v1/chargebacks/') ? resposta({ id: 55, payments: [777] }) : resposta(pagamento('u1', pedido.id, { status: 'in_mediation' }));
    }) as unknown as typeof fetch;
    expect(await processarAvisoDeContestacao('55', AGORA, api, cfg)).toBe('estornado');
    expect(urls[0]).toContain('/v1/chargebacks/55');
    expect(await processarAvisoDeContestacao('55', AGORA, api, cfg)).toBe('ignorado');
    const c = (await getCharacterByUid('u1'))!;
    expect(c.pedidosDeCompra![0].estado).toBe('estornado');
    expect(c.diamantes ?? 0).toBe(0);
    expect(c.gastoReal ?? 0).toBe(0);
    expect(await processarAvisoDeContestacao('abc', AGORA, api, cfg)).toBe('ignorado');
  });

  it('o pagamento duplicado de um pacote que já foi entregue vai para o log e não entrega de novo', async () => {
    const a = await criarPedido('u1', 'mochila-1', AGORA);
    const b = await criarPedido('u1', 'mochila-1', AGORA);
    const dePedido = (id: string) => vi.fn(async () => resposta(pagamento('u1', id, { transaction_amount: 2.99 }))) as unknown as typeof fetch;
    expect(await processarAvisoDePagamento('1', AGORA, dePedido(a.id), cfg)).toBe('entregue');
    expect(await processarAvisoDePagamento('2', AGORA, dePedido(b.id), cfg)).toBe('nao_entregue');
    expect((await getCharacterByUid('u1'))!.mochilaExpandida).toBe(1);
  });

  it('a rota do aviso: 401 sem assinatura, 503 sem configuração, 200 ignorando o que não é pagamento', async () => {
    const pedido = (assinatura: string | null, id = '777', requestId = 'req-1', tipo = 'payment') =>
      new NextRequest(`http://localhost/api/compras/mercadopago?data.id=${id}&type=${tipo}`, { method: 'POST', body: JSON.stringify({ type: tipo, data: { id } }), headers: { 'x-request-id': requestId, ...(assinatura ? { 'x-signature': assinatura } : {}) } });
    expect((await aviso(pedido(null))).status).toBe(503);
    process.env.MERCADOPAGO_ACCESS_TOKEN = 'tok';
    process.env.MERCADOPAGO_WEBHOOK_SECRET = SEGREDO;
    process.env.URL_DO_SITE = 'https://jogo.exemplo';
    expect((await aviso(pedido(null))).status).toBe(401);
    expect((await aviso(pedido(assinar('999', 'req-1', Date.now())))).status).toBe(401);
    const ok = await aviso(pedido(assinar('777', 'req-1', Date.now()), '777', 'req-1', 'merchant_order'));
    expect(ok.status).toBe(200);
    expect(await ok.json()).toMatchObject({ ignorado: true });
  });

  it('a rota de compra devolve o endereço do pagamento e não entrega nada na hora', async () => {
    process.env.MERCADOPAGO_ACCESS_TOKEN = 'tok';
    process.env.MERCADOPAGO_WEBHOOK_SECRET = SEGREDO;
    process.env.URL_DO_SITE = 'https://jogo.exemplo';
    const original = global.fetch;
    global.fetch = vi.fn(async () => resposta({ init_point: 'https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=2' })) as unknown as typeof fetch;
    try {
      const token = await tokenDeTeste('u1');
      const res = await comprasPost(new NextRequest('http://localhost/api/compras', { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ produto: 'diamantes-2' }) }));
      expect(res.status).toBe(200);
      expect(await res.json()).toMatchObject({ checkoutUrl: expect.stringContaining('mercadopago.com.br') });
      expect((await getCharacterByUid('u1'))!.diamantes).toBe(0);
    } finally {
      global.fetch = original;
    }
  });
});
