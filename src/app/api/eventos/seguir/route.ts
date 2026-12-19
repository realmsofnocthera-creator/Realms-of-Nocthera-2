import { NextRequest } from 'next/server';
import { abrirRedeDoSeguir, resgatarSeguir } from '@/server/eventos';
import { acaoDosEventos } from '@/server/rotaDosEventos';

/** Evento de Seguir: `acao: "abrir"` marca que o jogador abriu a página da rede; `acao: "resgatar"` entrega os Diamantes. */
export async function POST(req: NextRequest) {
  return acaoDosEventos(req, 'resgatar o Evento de Seguir', (uid, corpo) => (corpo.acao === 'abrir' ? abrirRedeDoSeguir(uid, { rede: corpo.rede }) : resgatarSeguir(uid, { rede: corpo.rede })));
}
