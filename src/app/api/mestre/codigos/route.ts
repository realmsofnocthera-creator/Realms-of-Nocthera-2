import { NextRequest, NextResponse } from 'next/server';
import { criarCodigo, definirCodigoAtivo, listarCodigos } from '@/server/codigosDePresente';
import { corpoDoPedido, rotaDoMestre } from '@/server/mestreRota';
import { ipDaRequisicao } from '@/server/rateLimit';

/** Os códigos de presente (só o Dono). */
export function GET(req: NextRequest) {
  return rotaDoMestre(req, 'jogadores.ajustar', 'leitura', async (sessao) => NextResponse.json({ codigos: await listarCodigos(sessao) }));
}

/** Cria um código: { codigo, titulo, texto, campos?, materiais?, titulos?, usosMaximos, validadeEmDias? }. */
export function POST(req: NextRequest) {
  return rotaDoMestre(req, 'jogadores.ajustar', 'escrita', async (sessao) => {
    const b = await corpoDoPedido(req);
    return NextResponse.json({ codigo: await criarCodigo(sessao, b, ipDaRequisicao(req)) });
  });
}

/** Liga ou desliga um código: { codigo, ativo }. */
export function PATCH(req: NextRequest) {
  return rotaDoMestre(req, 'jogadores.ajustar', 'escrita', async (sessao) => {
    const b = await corpoDoPedido(req);
    return NextResponse.json({ codigo: await definirCodigoAtivo(sessao, b.codigo, b.ativo === true, ipDaRequisicao(req)) });
  });
}
