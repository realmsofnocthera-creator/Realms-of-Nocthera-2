import {
  mesAnterior,
  mesDeBrasilia,
  ordenarPodio,
  podeUsarCodigo,
  type EntradaDoPodio,
  type RegistroDosEventos,
} from '@/game/eventos';
import {
  DIAS_PARA_USAR_CODIGO,
  NIVEL_PARA_CONTAR_RECRUTADO,
  MARCOS_DO_RECRUTAMENTO,
  PREMIOS_DO_PODIO,
  RECOMPENSA_DE_QUEM_ENTRA,
  RECOMPENSA_POR_RECRUTADO,
  TAMANHO_DO_PODIO_EXIBIDO,
  EMBLEMAS_MITICOS_DO_PRIMEIRO,
  MATERIAL_EXTRA_DO_PRIMEIRO,
  gerarCodigoDeRecrutamento,
  normalizarCodigoDeRecrutamento,
  type RecompensaDeEvento,
} from '@/rules/eventos';
import { alterarSaldoEm, carregarPersonagem, salvarPersonagem, type CharacterDocument } from '@/server/characterService';
import { MENSAGENS_DE_EVENTOS } from '@/server/eventos';
import { repositorio } from '@/server/persistencia';
import { comoLista, confirmarRecrutado, idDoCodigo, idDoMes, lerMes, pagar, texto, type Ctx } from '@/server/recrutamentoBase';
import { randomUUID } from 'crypto';
import type { EmblemaItem } from '@/game/emblemas';
import { tiposDaRaridade, TIPO_EMBLEMA_MAP } from '@/rules/emblemasCatalogo';
import { comMensagem, novaMensagem } from '@/server/correio';
import { exigirSistemaLigado } from '@/server/sistemasLeitura';

/**
 * Evento de Recrutamento (infinito). Cada jogador tem um código (NOCT-XXXX-XXXX); quem é novo digita o código de outro e os dois ganham.
 * O servidor guarda `recrutamento/codigo-<código>` (quem é o dono) e `recrutamento/mes-AAAA-MM` (o pódio do mês, que "reseta" porque o mês muda).
 */
export interface VisaoDoRecrutamento {
  codigo: string;
  recrutados: number;
  /** Já usou o código de alguém, ou pode usar agora (conta nova), ou não pode mais. */
  uso: 'ok' | 'ja-usou' | 'conta-antiga';
  /** Usou o código, mas ainda não chegou ao nível necessário para contar para o amigo. */
  aguardandoNivel: boolean;
  nivelParaContar: number;
  diasParaUsar: number;
  recompensaDeQuemEntra: RecompensaDeEvento;
  recompensaPorRecrutado: RecompensaDeEvento;
  marcos: Array<{ recrutados: number; recompensa: RecompensaDeEvento; estado: 'bloqueado' | 'pronto' | 'resgatado' }>;
  mes: string;
  podio: Array<{ posicao: number; nome: string; recrutados: number; voce: boolean }>;
  minhaPosicao: number | null;
  meusNoMes: number;
  premiosDoPodio: ReadonlyArray<RecompensaDeEvento & { extras?: string[] }>;
  /** O prêmio do pódio do mês passado (se ficou entre os 3 primeiros). */
  premioDoMesPassado: { mes: string; posicao: number; recompensa: RecompensaDeEvento; estado: 'pronto' | 'resgatado' } | null;
}

export interface RespostaDoRecrutamento {
  character: CharacterDocument;
  recrutamento: VisaoDoRecrutamento;
  mensagens: string[];
}

async function garantirCodigo(ctx: Ctx, c: CharacterDocument, sorteio?: () => number): Promise<CharacterDocument> {
  if (c.eventos?.recrutamento?.codigo) return c;
  for (let i = 0; i < 20; i++) {
    const codigo = gerarCodigoDeRecrutamento(sorteio);
    if (await ctx.lerRecrutamento(idDoCodigo(codigo))) continue;
    ctx.gravarRecrutamento(idDoCodigo(codigo), { uid: c.uid });
    return salvarPersonagem(ctx, c, { eventos: { ...c.eventos, recrutamento: { ...c.eventos?.recrutamento, codigo } } });
  }
  throw new Error('Não foi possível criar o seu código agora. Tente de novo.');
}

async function montarVisao(ctx: Ctx, c: CharacterDocument, agora: Date): Promise<VisaoDoRecrutamento> {
  const reg = c.eventos?.recrutamento ?? {};
  const mes = mesDeBrasilia(agora);
  const ordem = ordenarPodio(comoLista(await lerMes(ctx, mes)));
  const idx = ordem.findIndex((e) => e.uid === c.uid);
  const total = reg.recrutados ?? 0;
  const passado = mesAnterior(mes);
  const posPassado = ordenarPodio(comoLista(await lerMes(ctx, passado))).findIndex((e) => e.uid === c.uid);
  const uso = podeUsarCodigo(c, false, agora);
  return {
    codigo: reg.codigo ?? '',
    recrutados: total,
    uso: uso === 'ja-usou' ? 'ja-usou' : uso === 'conta-antiga' ? 'conta-antiga' : 'ok',
    aguardandoNivel: !!reg.usou && !reg.confirmado,
    nivelParaContar: NIVEL_PARA_CONTAR_RECRUTADO,
    diasParaUsar: DIAS_PARA_USAR_CODIGO,
    recompensaDeQuemEntra: RECOMPENSA_DE_QUEM_ENTRA,
    recompensaPorRecrutado: RECOMPENSA_POR_RECRUTADO,
    marcos: MARCOS_DO_RECRUTAMENTO.map((m) => ({ ...m, estado: reg.marcos?.includes(m.recrutados) ? 'resgatado' : total >= m.recrutados ? 'pronto' : 'bloqueado' })),
    mes,
    podio: ordem.slice(0, TAMANHO_DO_PODIO_EXIBIDO).map((e, i) => ({ posicao: i + 1, nome: e.nome, recrutados: e.recrutados, voce: e.uid === c.uid })),
    minhaPosicao: idx >= 0 ? idx + 1 : null,
    meusNoMes: idx >= 0 ? ordem[idx].recrutados : 0,
    premiosDoPodio: PREMIOS_DO_PODIO.map((p, i) => (i === 0 ? { ...p, extras: [`Caixa de ${EMBLEMAS_MITICOS_DO_PRIMEIRO} Emblemas Míticos`, `${MATERIAL_EXTRA_DO_PRIMEIRO.quantidade} Pós Prismáticos`] } : p)),
    premioDoMesPassado: posPassado >= 0 && posPassado < PREMIOS_DO_PODIO.length ? { mes: passado, posicao: posPassado + 1, recompensa: PREMIOS_DO_PODIO[posPassado], estado: reg.podios?.includes(passado) ? 'resgatado' : 'pronto' } : null,
  };
}

async function responder(ctx: Ctx, c: CharacterDocument, agora: Date, mensagens: string[] = []): Promise<RespostaDoRecrutamento> {
  return { character: c, recrutamento: await montarVisao(ctx, c, agora), mensagens };
}

/** Abre o evento: cria o código do jogador na primeira vez e devolve o estado (com o pódio do mês). */
export async function estadoDoRecrutamento(uid: string, agora = new Date(), sorteio?: () => number): Promise<RespostaDoRecrutamento> {
  return repositorio.executarTransacao('recrutamento:estado', async (ctx) => {
    const c = await confirmarRecrutado(ctx, await garantirCodigo(ctx, await carregarPersonagem(ctx, uid), sorteio), agora);
    return responder(ctx, c, agora);
  });
}

/** O jogador novo digita o código de outro: os dois ganham, e o recrutador sobe no pódio do mês. */
export async function usarCodigoDeRecrutamento(uid: string, pedido: { codigo: unknown }, agora = new Date()): Promise<RespostaDoRecrutamento> {
  await exigirSistemaLigado(uid, 'eventos');
  const codigo = normalizarCodigoDeRecrutamento(pedido.codigo);
  if (!codigo) throw new Error(MENSAGENS_DE_EVENTOS.codigoInvalido);
  return repositorio.executarTransacao('recrutamento:usar', async (ctx) => {
    const dono = await ctx.lerRecrutamento(idDoCodigo(codigo));
    const donoUid = typeof dono?.uid === 'string' ? dono.uid : null;
    if (!donoUid) throw new Error(MENSAGENS_DE_EVENTOS.codigoInvalido);
    let eu = await garantirCodigo(ctx, await carregarPersonagem(ctx, uid));
    const pode = podeUsarCodigo(eu, donoUid === uid, agora);
    if (pode === 'ja-usou') throw new Error(MENSAGENS_DE_EVENTOS.codigoJaUsou);
    if (pode === 'proprio') throw new Error(MENSAGENS_DE_EVENTOS.codigoProprio);
    if (pode === 'conta-antiga') throw new Error(MENSAGENS_DE_EVENTOS.codigoContaAntiga);
    // quem entra ganha na hora; quem recruta só ganha quando o amigo chegar ao nível 5 (confirmarRecrutado)
    eu = pagar(ctx, eu, RECOMPENSA_DE_QUEM_ENTRA, 'Evento de Recrutamento: código usado');
    eu = salvarPersonagem(ctx, eu, { eventos: { ...eu.eventos, recrutamento: { ...eu.eventos?.recrutamento, usou: codigo, recrutadoPor: donoUid } } });
    eu = await confirmarRecrutado(ctx, eu, agora);
    return responder(ctx, eu, agora, [`Código aceito! Você recebeu ${texto(RECOMPENSA_DE_QUEM_ENTRA)}. O seu amigo ganha quando você chegar ao nível ${NIVEL_PARA_CONTAR_RECRUTADO}.`]);
  });
}

/** Resgata o prêmio de um marco de recrutados (5, 10, 25, 50, 100). */
export async function resgatarMarcoDoRecrutamento(uid: string, pedido: { recrutados: unknown }, agora = new Date()): Promise<RespostaDoRecrutamento> {
  await exigirSistemaLigado(uid, 'eventos');
  const marco = MARCOS_DO_RECRUTAMENTO.find((m) => m.recrutados === pedido.recrutados);
  if (!marco) throw new Error(MENSAGENS_DE_EVENTOS.marco);
  return repositorio.executarTransacao('recrutamento:marco', async (ctx) => {
    let c = await garantirCodigo(ctx, await carregarPersonagem(ctx, uid));
    const reg = c.eventos?.recrutamento ?? {};
    if (reg.marcos?.includes(marco.recrutados)) throw new Error(MENSAGENS_DE_EVENTOS.jaResgatada);
    if ((reg.recrutados ?? 0) < marco.recrutados) throw new Error(MENSAGENS_DE_EVENTOS.marcoBloqueado);
    c = pagar(ctx, c, marco.recompensa, `Evento de Recrutamento: ${marco.recrutados} recrutados`);
    const eventos: RegistroDosEventos = { ...c.eventos, recrutamento: { ...c.eventos?.recrutamento, marcos: [...(reg.marcos ?? []), marco.recrutados] } };
    c = salvarPersonagem(ctx, c, { eventos });
    return responder(ctx, c, agora, [`Você recebeu ${texto(marco.recompensa)}.`]);
  });
}

/** Resgata o prêmio do pódio do mês passado (1º a 3º). */
export async function resgatarPodioDoRecrutamento(uid: string, agora = new Date(), sorteio: () => number = Math.random): Promise<RespostaDoRecrutamento> {
  await exigirSistemaLigado(uid, 'eventos');
  return repositorio.executarTransacao('recrutamento:podio', async (ctx) => {
    let c = await garantirCodigo(ctx, await carregarPersonagem(ctx, uid));
    const passado = mesAnterior(mesDeBrasilia(agora));
    const pos = ordenarPodio(comoLista(await lerMes(ctx, passado))).findIndex((e) => e.uid === uid);
    if (pos < 0 || pos >= PREMIOS_DO_PODIO.length) throw new Error(MENSAGENS_DE_EVENTOS.semPodio);
    if (c.eventos?.recrutamento?.podios?.includes(passado)) throw new Error(MENSAGENS_DE_EVENTOS.jaResgatada);
    const premio = PREMIOS_DO_PODIO[pos];
    c = pagar(ctx, c, premio, `Evento de Recrutamento: ${pos + 1}º lugar de ${passado}`);
    const eventos: RegistroDosEventos = { ...c.eventos, recrutamento: { ...c.eventos?.recrutamento, podios: [...(c.eventos?.recrutamento?.podios ?? []), passado] } };
    // o 1º lugar também ganha a Caixa de Emblemas Míticos e o título, pelo Correio (a mochila de emblemas tem limite)
    let extra = '';
    if (pos === 0) {
      const tipos = tiposDaRaridade('mitico');
      const sorteados: EmblemaItem[] = [];
      const pool = [...tipos];
      while (sorteados.length < EMBLEMAS_MITICOS_DO_PRIMEIRO && pool.length) {
        const [t] = pool.splice(Math.floor(sorteio() * pool.length), 1);
        sorteados.push({ id: randomUUID(), tipo: t.id, estrelas: 1 });
      }
      const mensagem = novaMensagem({ titulo: 'Pódio do Recrutamento: 1º lugar', texto: `Você foi o jogador que mais recrutou em ${passado}. Aqui está a Caixa de Emblemas Míticos e Pós Prismáticos!`, de: 'Evento de Recrutamento', presente: { emblemas: sorteados, materiais: { [MATERIAL_EXTRA_DO_PRIMEIRO.id]: MATERIAL_EXTRA_DO_PRIMEIRO.quantidade } } }, agora, 'rec');
      c = salvarPersonagem(ctx, c, { correio: comMensagem(c.correio, mensagem, agora) });
      extra = ` A Caixa de Emblemas Míticos (${sorteados.map((e) => TIPO_EMBLEMA_MAP[e.tipo]?.nome ?? e.tipo).join(', ')}) e os ${MATERIAL_EXTRA_DO_PRIMEIRO.quantidade} Pós Prismáticos chegaram ao seu Correio.`;
    }
    c = salvarPersonagem(ctx, c, { eventos });
    return responder(ctx, c, agora, [`Parabéns pelo ${pos + 1}º lugar! Você recebeu ${texto(premio)}.${extra}`]);
  });
}
