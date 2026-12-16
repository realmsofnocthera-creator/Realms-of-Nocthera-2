import { NextRequest, NextResponse } from 'next/server';
import { modoDePagamento } from '@/server/compras';
import { assinaturaValida, configuracaoDoMercadoPago, processarAvisoDeContestacao, processarAvisoDePagamento } from '@/server/mercadoPago';
import { descreverErro, registrarLog } from '@/server/log';

export const dynamic = 'force-dynamic';

/**
 * O aviso (webhook) do Mercado Pago. Sem a assinatura certa nada acontece (401). Com ela, o servidor consulta o pagamento na API do Mercado Pago
 * e só então entrega ou estorna. Responde 200 quando o aviso foi tratado (ou não é para nós) e 500 se algo falhou de passagem, para o
 * Mercado Pago tentar de novo.
 */
export async function POST(req: NextRequest) {
  try {
    const cfg = configuracaoDoMercadoPago();
    if (modoDePagamento() !== 'mercadopago' || !cfg) return NextResponse.json({ error: 'Indisponível.' }, { status: 503 });
    const corpo = (await req.json().catch(() => ({}))) as { type?: unknown; action?: unknown; data?: { id?: unknown } };
    const dataId = req.nextUrl.searchParams.get('data.id') ?? (corpo.data?.id !== undefined ? String(corpo.data.id) : null);
    const valido = assinaturaValida({ assinatura: req.headers.get('x-signature'), requestId: req.headers.get('x-request-id'), dataId: req.nextUrl.searchParams.get('data.id'), segredo: cfg.segredo });
    if (!valido) return NextResponse.json({ error: 'Assinatura inválida.' }, { status: 401 });
    const tipo = req.nextUrl.searchParams.get('type') ?? (typeof corpo.type === 'string' ? corpo.type : '');
    const contestacao = tipo === 'topic_chargebacks_wh' || tipo === 'chargebacks';
    if ((tipo !== 'payment' && !contestacao) || !dataId) return NextResponse.json({ ok: true, ignorado: true });
    const resultado = contestacao ? await processarAvisoDeContestacao(dataId) : await processarAvisoDePagamento(dataId);
    return NextResponse.json({ ok: true, resultado });
  } catch (error) {
    registrarLog('ERROR', 'mercadopago.aviso_falhou', descreverErro(error));
    return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 });
  }
}
