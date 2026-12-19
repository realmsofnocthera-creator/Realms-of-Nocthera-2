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
  MARCOS_DO_RECRUTAMENTO,
  PREMIOS_DO_PODIO,
  RECOMPENSA_DE_QUEM_ENTRA,
  RECOMPENSA_POR_RECRUTADO,
  TAMANHO_DO_PODIO_EXIBIDO,
  gerarCodigoDeRecrutamento,
  normalizarCodigoDeRecrutamento,
  type RecompensaDeEvento,
} from '@/rules/eventos';
import { alterarSaldoEm, carregarPersonagem, salvarPersonagem, type CharacterDocument } from '@/server/characterService';
import { MENSAGENS_DE_EVENTOS } from '@/server/eventos';
import { repositorio } from '@/server/persistencia';
import { exigirSistemaLigado } from '@/server/sistemasLeitura';

/**
 * Evento de Recrutamento (infinito). Cada jogador tem um código (NOCT-XXXX-XXXX); quem é novo digita o código de outro e os dois ganham.
 * O servidor guarda `recrutamento/codigo-<código>` (quem é o dono) e `recrutamento/mes-AAAA-MM` (o pódio do mês, que "reseta" porque o mês muda).
 */
type Ctx = Parameters<typeof alterarSaldoEm>[0];
type EntradasDoMes = Record<string, { nome: string; recrutados: number; em: string }>;

export interface VisaoDoRecrutamento {
  codigo: string;
  recrutados: number;
  /** Já usou o código de alguém, ou pode usar agora (conta nova), ou não pode mais. */
  uso: 'ok' | 'ja-usou' | 'conta-antiga';
  diasParaUsar: number;
  recompensaDeQuemEntra: RecompensaDeEvento;
  recompensaPorRecrutado: RecompensaDeEvento;
  marcos: Array<{ recrutados: number; recompensa: RecompensaDeEvento; estado: 'bloqueado' | 'pronto' | 'resgatado' }>;
  mes: string;
  podio: Array<{ posicao: number; nome: string; recrutados: number; voce: boolean }>;
  minhaPosicao: number | null;
  meusNoMes: number;
  premiosDoPodio: readonly RecompensaDeEvento[];
  /** O prêmio do pódio do mês passado (se ficou entre os 3 primeiros). */
  premioDoMesPassado: { mes: string; posicao: number; recompensa: RecompensaDeEvento; estado: 'pronto' | 'resgatado' } | null;
}

export interface RespostaDoRecrutamento {
  character: CharacterDocument;
  recrutamento: VisaoDoRecrutamento;
  mensagens: string[];
}

const idDoCodigo = (codigo: string) => `codigo-${codigo}`;
const idDoMes = (mes: string) => `mes-${mes}`;

async function lerMes(ctx: Ctx, mes: string): Promise<EntradasDoMes> {
  const d = await ctx.lerRecrutamento(idDoMes(mes));
  return (d?.entradas as EntradasDoMes | undefined) ?? {};
}

const comoLista = (entradas: EntradasDoMes): EntradaDoPodio[] => Object.entries(entradas).map(([uid, e]) => ({ uid, ...e }));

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
    diasParaUsar: DIAS_PARA_USAR_CODIGO,
    recompensaDeQuemEntra: RECOMPENSA_DE_QUEM_ENTRA,
    recompensaPorRecrutado: RECOMPENSA_POR_RECRUTADO,
    marcos: MARCOS_DO_RECRUTAMENTO.map((m) => ({ ...m, estado: reg.marcos?.includes(m.recrutados) ? 'resgatado' : total >= m.recrutados ? 'pronto' : 'bloqueado' })),
    mes,
    podio: ordem.slice(0, TAMANHO_DO_PODIO_EXIBIDO).map((e, i) => ({ posicao: i + 1, nome: e.nome, recrutados: e.recrutados, voce: e.uid === c.uid })),
    minhaPosicao: idx >= 0 ? idx + 1 : null,
    meusNoMes: idx >= 0 ? ordem[idx].recrutados : 0,
    premiosDoPodio: PREMIOS_DO_PODIO,
    premioDoMesPassado: posPassado >= 0 && posPassado < PREMIOS_DO_PODIO.length ? { mes: passado, posicao: posPassado + 1, recompensa: PREMIOS_DO_PODIO[posPassado], estado: reg.podios?.includes(passado) ? 'resgatado' : 'pronto' } : null,
  };
}

async function responder(ctx: Ctx, c: CharacterDocument, agora: Date, mensagens: string[] = []): Promise<RespostaDoRecrutamento> {
  return { character: c, recrutamento: await montarVisao(ctx, c, agora), mensagens };
}

function pagar(ctx: Ctx, c: CharacterDocument, r: RecompensaDeEvento, motivo: string): CharacterDocument {
  let novo = c;
  if (r.diamantes) novo = alterarSaldoEm(ctx, novo, 'diamantes', r.diamantes, motivo).character;
  if (r.ouro) novo = alterarSaldoEm(ctx, novo, 'ouro', r.ouro, motivo).character;
  return novo;
}

const texto = (r: RecompensaDeEvento) => [r.diamantes ? `${r.diamantes} Diamantes` : '', r.ouro ? `${r.ouro.toLocaleString('pt-BR')} de ouro` : ''].filter(Boolean).join(' e ');

/** Abre o evento: cria o código do jogador na primeira vez e devolve o estado (com o pódio do mês). */
export async function estadoDoRecrutamento(uid: string, agora = new Date(), sorteio?: () => number): Promise<RespostaDoRecrutamento> {
  return repositorio.executarTransacao('recrutamento:estado', async (ctx) => {
    const c = await garantirCodigo(ctx, await carregarPersonagem(ctx, uid), sorteio);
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
    let recrutador = await carregarPersonagem(ctx, donoUid);
    const mes = mesDeBrasilia(agora);
    const entradas = await lerMes(ctx, mes);
    // quem entra
    eu = pagar(ctx, eu, RECOMPENSA_DE_QUEM_ENTRA, 'Evento de Recrutamento: código usado');
    eu = salvarPersonagem(ctx, eu, { eventos: { ...eu.eventos, recrutamento: { ...eu.eventos?.recrutamento, usou: codigo } } });
    // quem recruta
    recrutador = pagar(ctx, recrutador, RECOMPENSA_POR_RECRUTADO, 'Evento de Recrutamento: novo recrutado');
    const total = (recrutador.eventos?.recrutamento?.recrutados ?? 0) + 1;
    salvarPersonagem(ctx, recrutador, { eventos: { ...recrutador.eventos, recrutamento: { ...recrutador.eventos?.recrutamento, recrutados: total } } });
    ctx.gravarRecrutamento(idDoMes(mes), { entradas: { ...entradas, [donoUid]: { nome: recrutador.nome, recrutados: (entradas[donoUid]?.recrutados ?? 0) + 1, em: agora.toISOString() } } });
    return responder(ctx, eu, agora, [`Código aceito! Você recebeu ${texto(RECOMPENSA_DE_QUEM_ENTRA)}.`]);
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
export async function resgatarPodioDoRecrutamento(uid: string, agora = new Date()): Promise<RespostaDoRecrutamento> {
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
    c = salvarPersonagem(ctx, c, { eventos });
    return responder(ctx, c, agora, [`Parabéns pelo ${pos + 1}º lugar! Você recebeu ${texto(premio)}.`]);
  });
}
