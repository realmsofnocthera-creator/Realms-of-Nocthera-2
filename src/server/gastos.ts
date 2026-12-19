import { randomUUID } from 'node:crypto';
import type { BauDeEscolha } from '@/rules/arenaRanqueada';
import { mesDeBrasilia, saldoDePontos, textoDaRecompensaDeGastos, visaoDosGastos, type RegistroDosEventos, type RegistroDosGastosNoMes, type VisaoDosGastos } from '@/game/eventos';
import { FAIXAS_DE_GASTOS, LOJA_DE_GASTOS, type RecompensaDeGastos } from '@/rules/eventos';
import { alterarSaldoEm, carregarPersonagem, salvarPersonagem, type CharacterDocument } from '@/server/characterService';
import { MENSAGENS_DE_EVENTOS } from '@/server/eventos';
import { repositorio } from '@/server/persistencia';
import { exigirSistemaLigado } from '@/server/sistemasLeitura';

/**
 * Evento de Gastos (mensal). Os pontos nascem nas compras pagas da Loja Premium (gancho em `confirmarPagamento` e `estornarPedido`);
 * aqui o jogador resgata as faixas (pelo total do mês) e troca pontos na loja do evento. Tudo no servidor, numa transação.
 */
type Ctx = Parameters<typeof alterarSaldoEm>[0];

export type { VisaoDosGastos };
export interface RespostaDosGastos {
  character: CharacterDocument;
  gastos: VisaoDosGastos;
  mensagens: string[];
}

const resposta = (c: CharacterDocument, agora: Date, mensagens: string[] = []): RespostaDosGastos => ({ character: c, gastos: visaoDosGastos(c, agora), mensagens });

export function entregar(ctx: Ctx, c: CharacterDocument, r: RecompensaDeGastos, motivo: string, agora: Date): CharacterDocument {
  let novo = c;
  if (r.baus) {
    const novos: BauDeEscolha[] = Object.entries(r.baus).flatMap(([tipo, q]) => Array.from({ length: q ?? 0 }, () => ({ id: `bau-${randomUUID()}`, tipo: tipo as BauDeEscolha['tipo'], origem: 'Evento de Gastos', em: agora.toISOString() })));
    novo = salvarPersonagem(ctx, novo, { bausDeEscolha: [...(novo.bausDeEscolha ?? []), ...novos] });
  }
  if (r.diamantes) novo = alterarSaldoEm(ctx, novo, 'diamantes', r.diamantes, motivo).character;
  if (r.ouro) novo = alterarSaldoEm(ctx, novo, 'ouro', r.ouro, motivo).character;
  if (r.selos) {
    const selos = { ...(novo.selosDeBusca ?? {}) } as Record<string, number>;
    for (const [id, q] of Object.entries(r.selos)) selos[id] = (selos[id] ?? 0) + (q ?? 0);
    novo = salvarPersonagem(ctx, novo, { selosDeBusca: selos });
  }
  if (r.materiais) {
    const inventario = { ...(novo.inventario ?? {}) };
    for (const [id, q] of Object.entries(r.materiais)) inventario[id] = (inventario[id] ?? 0) + q;
    novo = salvarPersonagem(ctx, novo, { inventario });
  }
  return novo;
}

const comMes = (c: CharacterDocument, mes: string, m: RegistroDosGastosNoMes): RegistroDosEventos => ({ ...c.eventos, gastos: { ...c.eventos?.gastos, [mes]: m } });

export async function estadoDosGastos(uid: string, agora = new Date()): Promise<RespostaDosGastos> {
  return repositorio.executarTransacao('gastos:estado', async (ctx) => resposta(await carregarPersonagem(ctx, uid), agora));
}

/** Resgata uma faixa de gasto do mês (pelo valor em reais da faixa). */
export async function resgatarFaixaDeGastos(uid: string, pedido: { reais: unknown }, agora = new Date()): Promise<RespostaDosGastos> {
  await exigirSistemaLigado(uid, 'eventos');
  const faixa = FAIXAS_DE_GASTOS.find((f) => f.reais === pedido.reais);
  if (!faixa) throw new Error(MENSAGENS_DE_EVENTOS.faixa);
  return repositorio.executarTransacao('gastos:faixa', async (ctx) => {
    let c = await carregarPersonagem(ctx, uid);
    const mes = mesDeBrasilia(agora);
    const m = c.eventos?.gastos?.[mes] ?? { ganhos: 0 };
    if (m.faixas?.includes(faixa.reais)) throw new Error(MENSAGENS_DE_EVENTOS.jaResgatada);
    if (m.ganhos < faixa.reais) throw new Error(MENSAGENS_DE_EVENTOS.faixaBloqueada);
    c = entregar(ctx, c, faixa.recompensa, `Evento de Gastos: faixa de R$ ${faixa.reais}`, agora);
    c = salvarPersonagem(ctx, c, { eventos: comMes(c, mes, { ...m, faixas: [...(m.faixas ?? []), faixa.reais] }) });
    return resposta(c, agora, [`Você recebeu ${textoDaRecompensaDeGastos(faixa.recompensa)}.`]);
  });
}

/** Troca pontos por um item da loja do evento (`quantidade` de 1 a 10). */
export async function comprarNaLojaDeGastos(uid: string, pedido: { item: unknown; quantidade?: unknown }, agora = new Date()): Promise<RespostaDosGastos> {
  await exigirSistemaLigado(uid, 'eventos');
  const item = LOJA_DE_GASTOS.find((i) => i.id === pedido.item);
  if (!item) throw new Error(MENSAGENS_DE_EVENTOS.itemDeGastos);
  const q = pedido.quantidade === undefined ? 1 : pedido.quantidade;
  if (typeof q !== 'number' || !Number.isInteger(q) || q < 1 || q > 10) throw new Error(MENSAGENS_DE_EVENTOS.quantidade);
  return repositorio.executarTransacao('gastos:loja', async (ctx) => {
    let c = await carregarPersonagem(ctx, uid);
    const mes = mesDeBrasilia(agora);
    const m = c.eventos?.gastos?.[mes] ?? { ganhos: 0 };
    const jaComprados = m.itens?.[item.id] ?? 0;
    if (jaComprados + q > item.limiteNoMes) throw new Error(MENSAGENS_DE_EVENTOS.limiteDoItem);
    const custo = item.custo * q;
    if (saldoDePontos(m) < custo) throw new Error(MENSAGENS_DE_EVENTOS.pontosInsuficientes);
    const total: RecompensaDeGastos = {
      ...(item.recompensa.diamantes ? { diamantes: item.recompensa.diamantes * q } : {}),
      ...(item.recompensa.ouro ? { ouro: item.recompensa.ouro * q } : {}),
      ...(item.recompensa.baus ? { baus: Object.fromEntries(Object.entries(item.recompensa.baus).map(([t, n]) => [t, (n ?? 0) * q])) } : {}),
      ...(item.recompensa.materiais ? { materiais: Object.fromEntries(Object.entries(item.recompensa.materiais).map(([id, n]) => [id, n * q])) } : {}),
    };
    c = entregar(ctx, c, total, `Evento de Gastos: ${item.nome}`, agora);
    c = salvarPersonagem(ctx, c, { eventos: comMes(c, mes, { ...m, gastos: (m.gastos ?? 0) + custo, itens: { ...m.itens, [item.id]: jaComprados + q } }) });
    return resposta(c, agora, [`Você trocou ${custo} pontos por ${textoDaRecompensaDeGastos(total)}.${total.baus ? ' Abra o baú na Loja Premium (aba VIP).' : ''}`]);
  });
}
