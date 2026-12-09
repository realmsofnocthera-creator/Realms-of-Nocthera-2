import { randomUUID } from 'crypto';
import { criarSorteioDaSemente, type Sorteio } from '@/game/gemas';
import {
  MENSAGEM_DE_GEMAS,
  planejarCompraDeGemaBruta,
  planejarDerretimento,
  planejarDesengaste,
  planejarEngaste,
  planejarLapidacao,
  planejarPurificacao,
  type EstadoDeGemas,
  type GemaDoPersonagem,
  type PlanoDeGemas,
} from '@/game/gemasPersonagem';
import { diaDeBrasilia } from '@/game/batalhaSangrenta';
import { PITY_ZERADO } from '@/rules/gemas';
import { gerarSementeCombate } from '@/server/combateSemente';
import { alterarSaldoEm, carregarPersonagem, salvarPersonagem, type CharacterDocument, type TransactionDocument } from '@/server/characterService';
import { repositorio } from '@/server/persistencia';
import { exigirSistemaLigado } from '@/server/sistemasLeitura';

/**
 * Gemas do personagem (Grau II, G2): cada operação é uma transação. As regras estão em `src/game/gemasPersonagem.ts`;
 * aqui só carregamos o personagem, conferimos o plano, cobramos as moedas e gravamos tudo junto.
 */

export interface OpcoesDeGemas {
  /** Gerador em [0, 1); só os testes passam o seu. O padrão sai de uma semente criptográfica do servidor. */
  sorteio?: Sorteio;
  agora?: Date;
}

export interface RespostaDeGemas {
  character: CharacterDocument;
  transactions: TransactionDocument[];
  /** Gemas novas (purificação) ou a gema alterada (lapidação). */
  gemas?: GemaDoPersonagem[];
  /** Pó Prismático ganho ao derreter. */
  po?: number;
}

/** As mensagens de regra que as rotas devolvem como 400. */
export const ERROS_DE_REGRA_DE_GEMAS: ReadonlySet<string> = new Set(Object.values(MENSAGEM_DE_GEMAS));

function estadoDeGemas(c: CharacterDocument): EstadoDeGemas {
  return {
    gemas: c.gemas ?? [],
    inventario: c.inventario ?? {},
    ouro: c.ouro,
    diamantes: c.diamantes ?? 0,
    pity: c.pityDeGemas ?? PITY_ZERADO,
    armas: c.armas ?? [],
    armaduras: c.armaduras ?? [],
    loja: c.lojaDeGemas,
  };
}

function exigir<T>(plano: PlanoDeGemas<T>): asserts plano is { ok: true } & T {
  if (!plano.ok) throw new Error(MENSAGEM_DE_GEMAS[plano.motivo]);
}

const sorteioDoServidor = (o: OpcoesDeGemas): Sorteio => o.sorteio ?? criarSorteioDaSemente(gerarSementeCombate());

/** Comprar gemas brutas com Diamantes (limite diário por estado). */
export async function comprarGemaBruta(uid: string, pedido: { estado: unknown; quantidade: unknown }, opcoes: OpcoesDeGemas = {}): Promise<RespostaDeGemas> {
  await exigirSistemaLigado(uid, 'forja');
  return repositorio.executarTransacao('gemasComprar', async (ctx) => {
    const current = await carregarPersonagem(ctx, uid);
    const plano = planejarCompraDeGemaBruta(estadoDeGemas(current), pedido, diaDeBrasilia(opcoes.agora ?? new Date()));
    exigir(plano);
    const pago = alterarSaldoEm(ctx, current, 'diamantes', -plano.diamantesGastos, 'Gemas: comprar gema bruta');
    const character = salvarPersonagem(ctx, pago.character, { inventario: plano.inventario, lojaDeGemas: plano.loja });
    return { character, transactions: [pago.transaction] };
  });
}

/** Purificar gemas brutas (1, 10 ou 50): gasta ouro e sorteia as gemas com pity. */
export async function purificarGemasDoPersonagem(uid: string, pedido: { estado: unknown; quantidade: unknown }, opcoes: OpcoesDeGemas = {}): Promise<RespostaDeGemas> {
  await exigirSistemaLigado(uid, 'forja');
  return repositorio.executarTransacao('gemasPurificar', async (ctx) => {
    const current = await carregarPersonagem(ctx, uid);
    const plano = planejarPurificacao(estadoDeGemas(current), pedido, {
      sorteio: sorteioDoServidor(opcoes),
      novoId: randomUUID,
      agora: (opcoes.agora ?? new Date()).toISOString(),
    });
    exigir(plano);
    const pago = alterarSaldoEm(ctx, current, 'ouro', -plano.ouroGasto, `Gemas: purificar ${plano.novas.length}`);
    const character = salvarPersonagem(ctx, pago.character, { inventario: plano.inventario, gemas: plano.gemas, pityDeGemas: plano.pity });
    return { character, transactions: [pago.transaction], gemas: plano.novas };
  });
}

/** Derreter gemas livres em Pó Prismático. */
export async function derreterGemasDoPersonagem(uid: string, ids: unknown): Promise<RespostaDeGemas> {
  await exigirSistemaLigado(uid, 'forja');
  return repositorio.executarTransacao('gemasDerreter', async (ctx) => {
    const current = await carregarPersonagem(ctx, uid);
    const plano = planejarDerretimento(estadoDeGemas(current), ids);
    exigir(plano);
    const character = salvarPersonagem(ctx, current, { inventario: plano.inventario, gemas: plano.gemas });
    return { character, transactions: [], po: plano.po };
  });
}

/** Lapidar: relança os bônus secundários que não estão travados. */
export async function lapidarGemaDoPersonagem(uid: string, pedido: { gemaId: unknown; travados: unknown }, opcoes: OpcoesDeGemas = {}): Promise<RespostaDeGemas> {
  await exigirSistemaLigado(uid, 'forja');
  return repositorio.executarTransacao('gemasLapidar', async (ctx) => {
    const current = await carregarPersonagem(ctx, uid);
    const plano = planejarLapidacao(estadoDeGemas(current), pedido, { sorteio: sorteioDoServidor(opcoes) });
    exigir(plano);
    const pago = alterarSaldoEm(ctx, current, 'ouro', -plano.ouroGasto, 'Gemas: lapidar');
    const character = salvarPersonagem(ctx, pago.character, { inventario: plano.inventario, gemas: plano.gemas });
    return { character, transactions: [pago.transaction], gemas: [plano.gema] };
  });
}

/** Engastar uma gema livre num encaixe livre. */
export async function engastarGemaNoEquipamento(uid: string, pedido: { item: unknown; gemaId: unknown }): Promise<RespostaDeGemas> {
  await exigirSistemaLigado(uid, 'forja');
  return repositorio.executarTransacao('gemasEngastar', async (ctx) => {
    const current = await carregarPersonagem(ctx, uid);
    const plano = planejarEngaste(estadoDeGemas(current), pedido);
    exigir(plano);
    const character = salvarPersonagem(ctx, current, { armas: plano.armas, armaduras: plano.armaduras });
    return { character, transactions: [] };
  });
}

/** Tirar a gema do equipamento (de graça). */
export async function desengastarGemaDoEquipamento(uid: string, pedido: { item: unknown; gemaId: unknown }): Promise<RespostaDeGemas> {
  await exigirSistemaLigado(uid, 'forja');
  return repositorio.executarTransacao('gemasDesengastar', async (ctx) => {
    const current = await carregarPersonagem(ctx, uid);
    const plano = planejarDesengaste(estadoDeGemas(current), pedido);
    exigir(plano);
    const character = salvarPersonagem(ctx, current, { armas: plano.armas, armaduras: plano.armaduras });
    return { character, transactions: [] };
  });
}
