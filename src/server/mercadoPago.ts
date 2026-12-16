import { createHmac, timingSafeEqual } from 'node:crypto';
import { repositorio } from '@/server/persistencia';
import { confirmarPagamento, criarPedido, ErroDeCompra, estornarPedido } from '@/server/compras';
import { registrarLog } from '@/server/log';

/**
 * Mercado Pago (Checkout Pro), o provedor de dinheiro real (decidido pelo Yuri em 15/12/2026; Pix e cartão).
 *
 * O fluxo: o jogador pede a compra, o servidor cria o pedido ("criado") e uma preferência no Mercado Pago e devolve o endereço do
 * pagamento; o jogador paga lá. O Mercado Pago avisa o servidor (webhook): o aviso só vale com a assinatura certa (HMAC com o segredo do
 * webhook) e, mesmo assim, o servidor NÃO confia no corpo do aviso: ele consulta o pagamento na API do Mercado Pago, confere o valor, a
 * moeda e o pedido, e só então entrega. Reentrega do mesmo aviso não faz nada (confirmar e estornar são idempotentes).
 *
 * Segredos (só no ambiente, nunca no código): MERCADOPAGO_ACCESS_TOKEN, MERCADOPAGO_WEBHOOK_SECRET. O endereço público do site vem de
 * URL_DO_SITE. Ao Mercado Pago só vão o nome do produto, o valor e uma referência interna: nenhum dado pessoal do jogador.
 */

const API = 'https://api.mercadopago.com';
/** O aviso mais velho que isso é recusado (proteção contra repetir um aviso antigo). */
export const TOLERANCIA_DA_ASSINATURA_MS = 10 * 60_000;

export interface ConfiguracaoDoMercadoPago {
  token: string;
  segredo: string;
  urlDoSite: string;
}

export function configuracaoDoMercadoPago(env: NodeJS.ProcessEnv = process.env): ConfiguracaoDoMercadoPago | null {
  const token = env.MERCADOPAGO_ACCESS_TOKEN?.trim();
  const segredo = env.MERCADOPAGO_WEBHOOK_SECRET?.trim();
  const urlDoSite = env.URL_DO_SITE?.trim().replace(/\/+$/, '');
  if (!token || !segredo || !urlDoSite || !/^https:\/\//.test(urlDoSite)) return null;
  return { token, segredo, urlDoSite };
}

/**
 * Confere o cabeçalho `x-signature` ("ts=...,v1=...") do Mercado Pago. O texto assinado é
 * `id:<data.id>;request-id:<x-request-id>;ts:<ts>;` (as partes que não vieram saem), com HMAC-SHA256 e o segredo do webhook.
 */
export function assinaturaValida(args: { assinatura: string | null; requestId: string | null; dataId: string | null; segredo: string; agora?: Date }): boolean {
  const { assinatura, requestId, dataId, segredo } = args;
  if (!assinatura || !segredo) return false;
  const partes = new Map<string, string>();
  for (const trecho of assinatura.split(',')) {
    const i = trecho.indexOf('=');
    if (i > 0) partes.set(trecho.slice(0, i).trim(), trecho.slice(i + 1).trim());
  }
  const ts = partes.get('ts');
  const v1 = partes.get('v1');
  if (!ts || !v1 || !/^\d{10,13}$/.test(ts) || !/^[0-9a-f]{64}$/i.test(v1)) return false;
  const quando = ts.length <= 10 ? Number(ts) * 1000 : Number(ts);
  if (Math.abs((args.agora ?? new Date()).getTime() - quando) > TOLERANCIA_DA_ASSINATURA_MS) return false;
  const id = dataId && /^[A-Za-z0-9]+$/.test(dataId) ? dataId.toLowerCase() : dataId;
  const manifesto = `${id ? `id:${id};` : ''}${requestId ? `request-id:${requestId};` : ''}ts:${ts};`;
  const esperado = createHmac('sha256', segredo).update(manifesto).digest();
  const recebido = Buffer.from(v1, 'hex');
  return recebido.length === esperado.length && timingSafeEqual(recebido, esperado);
}

type Fetcher = typeof fetch;

/** A referência que vai no pagamento: o dono e o pedido (o aviso volta com ela). */
export const referenciaDoPedido = (uid: string, pedidoId: string) => `${uid}:${pedidoId}`;
export function lerReferencia(ref: unknown): { uid: string; pedidoId: string } | null {
  if (typeof ref !== 'string') return null;
  const i = ref.lastIndexOf(':');
  const uid = ref.slice(0, i);
  const pedidoId = ref.slice(i + 1);
  return i > 0 && uid && /^ped_[0-9a-f-]{36}$/.test(pedidoId) ? { uid, pedidoId } : null;
}

/** Cria o pedido e a preferência de pagamento; devolve o endereço onde o jogador paga. */
export async function iniciarCheckout(uid: string, produto: unknown, agora = new Date(), fetcher: Fetcher = fetch, cfg = configuracaoDoMercadoPago()): Promise<{ checkoutUrl: string; pedidoId: string }> {
  if (!cfg) throw new ErroDeCompra('As compras ainda não estão disponíveis.');
  const pedido = await criarPedido(uid, produto, agora);
  const resposta = await fetcher(`${API}/checkout/preferences`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json', 'X-Idempotency-Key': pedido.id },
    body: JSON.stringify({
      items: [{ id: pedido.produto, title: pedido.nome.slice(0, 120), quantity: 1, unit_price: pedido.valorCentavos / 100, currency_id: 'BRL' }],
      external_reference: referenciaDoPedido(uid, pedido.id),
      notification_url: `${cfg.urlDoSite}/api/compras/mercadopago`,
      back_urls: { success: `${cfg.urlDoSite}/loja-premium?pagamento=ok`, pending: `${cfg.urlDoSite}/loja-premium?pagamento=pendente`, failure: `${cfg.urlDoSite}/loja-premium?pagamento=falhou` },
      auto_return: 'approved',
      statement_descriptor: 'NOCTHERA',
    }),
  });
  const dados = (await resposta.json().catch(() => ({}))) as { init_point?: unknown };
  if (!resposta.ok || typeof dados.init_point !== 'string' || !/^https:\/\/([a-z0-9-]+\.)*mercadopago\.com(\.br)?\//.test(dados.init_point)) {
    registrarLog('ERROR', 'mercadopago.preferencia_falhou', { status: resposta.status, pedido: pedido.id });
    throw new ErroDeCompra('Não foi possível abrir o pagamento agora. Tente de novo em instantes.');
  }
  return { checkoutUrl: dados.init_point, pedidoId: pedido.id };
}

interface PagamentoDoMercadoPago {
  id?: number | string;
  status?: string;
  currency_id?: string;
  transaction_amount?: number;
  external_reference?: string;
}

export type ResultadoDoAviso = 'entregue' | 'ja_entregue' | 'estornado' | 'ignorado' | 'recusado' | 'nao_entregue';

/**
 * Trata um aviso de pagamento já autenticado (assinatura conferida): consulta o pagamento no Mercado Pago e entrega ou estorna.
 * Erro de rede ou do Mercado Pago lança (o aviso volta a chegar). Pagamento que não bate com o pedido é recusado e fica no log.
 */
/**
 * `uidEsperado`: quando o pedido de conferência vem do próprio jogador (ao voltar do pagamento), só vale se o pagamento for dele.
 * O valor, a moeda e o pedido continuam sendo conferidos na API do Mercado Pago; a entrega é idempotente (o aviso que chegar depois não duplica).
 */
export async function processarAvisoDePagamento(dataId: string, agora = new Date(), fetcher: Fetcher = fetch, cfg = configuracaoDoMercadoPago(), uidEsperado?: string, opcoes: { contestado?: boolean } = {}): Promise<ResultadoDoAviso> {
  if (!cfg) throw new Error('Mercado Pago não configurado.');
  if (!/^\d{1,20}$/.test(dataId)) return 'ignorado';
  const resposta = await fetcher(`${API}/v1/payments/${dataId}`, { headers: { Authorization: `Bearer ${cfg.token}` } });
  if (resposta.status === 404) return 'ignorado';
  if (!resposta.ok) throw new Error(`Mercado Pago respondeu ${resposta.status} ao consultar o pagamento.`);
  const pagamento = (await resposta.json()) as PagamentoDoMercadoPago;
  const ref = lerReferencia(pagamento.external_reference);
  if (!ref || (uidEsperado !== undefined && ref.uid !== uidEsperado)) return 'ignorado';
  const personagem = await repositorio.lerPersonagem(ref.uid);
  const pedido = personagem?.pedidosDeCompra?.find((p) => p.id === ref.pedidoId);
  if (!pedido || pedido.provedor !== 'mercadopago') {
    registrarLog('ERROR', 'mercadopago.pedido_desconhecido', { pagamento: dataId });
    return 'recusado';
  }
  const status = pagamento.status;
  if (status === 'refunded' || status === 'charged_back' || (opcoes.contestado && status !== 'rejected' && status !== 'cancelled')) {
    if (opcoes.contestado && pedido.estado === 'pago') registrarLog('WARNING', 'mercadopago.contestacao', { pagamento: dataId, pedido: pedido.id, statusDoPagamento: status });
    if (pedido.estado !== 'pago') return 'ignorado';
    const r = await estornarPedido(ref.uid, pedido.id, agora);
    return r.jaEstavaEstornado ? 'ignorado' : 'estornado';
  }
  if (status !== 'approved') return 'ignorado';
  if (pagamento.currency_id !== 'BRL' || typeof pagamento.transaction_amount !== 'number' || Math.round(pagamento.transaction_amount * 100) !== pedido.valorCentavos) {
    registrarLog('ERROR', 'mercadopago.valor_diferente', { pagamento: dataId, pedido: pedido.id, esperadoCentavos: pedido.valorCentavos });
    return 'recusado';
  }
  try {
    const r = await confirmarPagamento(ref.uid, pedido.id, `mp_${dataId}`, agora, { pagamentoVerificado: true });
    return r.jaEstavaPago ? 'ja_entregue' : 'entregue';
  } catch (e) {
    if (!(e instanceof ErroDeCompra)) throw e;
    // o dinheiro entrou mas a regra não deixa entregar (ex.: dois pagamentos do mesmo pacote): fica no log para reembolsar pelo painel do Mercado Pago
    registrarLog('ERROR', 'mercadopago.pago_sem_entrega', { pagamento: dataId, pedido: pedido.id, motivo: e.message });
    return 'nao_entregue';
  }
}

/** Um número ou um objeto {id} da lista de pagamentos da contestação. */
const idsDaContestacao = (lista: unknown): string[] =>
  (Array.isArray(lista) ? lista : [])
    .map((x) => (x && typeof x === 'object' ? (x as { id?: unknown }).id : x))
    .filter((x): x is string | number => typeof x === 'string' || typeof x === 'number')
    .map(String)
    .filter((id) => /^\d{1,20}$/.test(id));

/**
 * O aviso de contestação (chargeback) do Mercado Pago: consulta a contestação na API e estorna a compra de cada pagamento contestado
 * na hora (Diamantes, itens e VIP saem; se o Mercado Pago der a causa ao vendedor, o Yuri devolve pelo painel). Idempotente.
 */
export async function processarAvisoDeContestacao(dataId: string, agora = new Date(), fetcher: Fetcher = fetch, cfg = configuracaoDoMercadoPago()): Promise<ResultadoDoAviso> {
  if (!cfg) throw new Error('Mercado Pago não configurado.');
  if (!/^\d{1,20}$/.test(dataId)) return 'ignorado';
  const resposta = await fetcher(`${API}/v1/chargebacks/${dataId}`, { headers: { Authorization: `Bearer ${cfg.token}` } });
  if (resposta.status === 404) return 'ignorado';
  if (!resposta.ok) throw new Error(`Mercado Pago respondeu ${resposta.status} ao consultar a contestação.`);
  const contestacao = (await resposta.json()) as { payments?: unknown };
  let resultado: ResultadoDoAviso = 'ignorado';
  for (const id of idsDaContestacao(contestacao.payments)) {
    const r = await processarAvisoDePagamento(id, agora, fetcher, cfg, undefined, { contestado: true });
    if (r === 'estornado') resultado = r;
  }
  return resultado;
}
