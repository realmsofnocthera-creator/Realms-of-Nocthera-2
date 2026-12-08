import { MENSAGEM_DA_ARVORE, normalizarArvore, planejarAbrirNo, planejarRedistribuir, type EstadoDaArvore, type PlanoDaArvore } from '@/game/arvorePersonagem';
import { alterarSaldoEm, carregarPersonagem, salvarPersonagem, type CharacterDocument, type TransactionDocument } from '@/server/characterService';
import { repositorio } from '@/server/persistencia';
import { exigirSistemaLigado } from '@/server/sistemasLeitura';

/**
 * Árvore dos Caminhos do personagem (Grau II, Fase C2): cada operação é uma transação. As regras estão em
 * `src/game/arvorePersonagem.ts`; aqui só carregamos o personagem, conferimos o plano, cobramos e gravamos tudo junto.
 */

export interface RespostaDaArvore {
  character: CharacterDocument;
  transactions: TransactionDocument[];
  /** Redistribuir: os itens devolvidos. */
  devolvidos?: Record<string, number>;
}

/** As mensagens de regra que as rotas devolvem como 400. */
export const ERROS_DE_REGRA_DA_ARVORE: ReadonlySet<string> = new Set(Object.values(MENSAGEM_DA_ARVORE));

function estadoDaArvore(c: CharacterDocument): EstadoDaArvore {
  return { classeId: c.classeId, nivel: c.nivel, arvore: normalizarArvore(c.arvore, c.classeId), pontosExtras: c.arvorePontosExtras ?? 0, inventario: c.inventario ?? {}, diamantes: c.diamantes ?? 0 };
}

function exigir<T>(plano: PlanoDaArvore<T>): asserts plano is { ok: true } & T {
  if (!plano.ok) throw new Error(MENSAGEM_DA_ARVORE[plano.motivo]);
}

/** Abrir um nó da Árvore (1 ponto + itens do Labirinto). Na Escolha, `opcao` é 0 ou 1. */
export async function abrirNoDaArvore(uid: string, pedido: { noId: unknown; opcao?: unknown }): Promise<RespostaDaArvore> {
  await exigirSistemaLigado(uid, 'labirinto');
  return repositorio.executarTransacao('arvoreAbrir', async (ctx) => {
    const current = await carregarPersonagem(ctx, uid);
    const plano = planejarAbrirNo(estadoDaArvore(current), pedido);
    exigir(plano);
    const character = salvarPersonagem(ctx, current, { arvore: plano.arvore, inventario: plano.inventario });
    return { character, transactions: [] };
  });
}

/** Refazer a Árvore: gasta Diamantes, devolve os pontos e parte dos itens. */
export async function redistribuirArvore(uid: string): Promise<RespostaDaArvore> {
  await exigirSistemaLigado(uid, 'labirinto');
  return repositorio.executarTransacao('arvoreRedistribuir', async (ctx) => {
    const current = await carregarPersonagem(ctx, uid);
    const plano = planejarRedistribuir(estadoDaArvore(current));
    exigir(plano);
    const pago = alterarSaldoEm(ctx, current, 'diamantes', -plano.diamantesGastos, 'Árvore dos Caminhos: redistribuir');
    const character = salvarPersonagem(ctx, pago.character, { arvore: plano.arvore, inventario: plano.inventario });
    return { character, transactions: [pago.transaction], devolvidos: plano.devolvidos };
  });
}
