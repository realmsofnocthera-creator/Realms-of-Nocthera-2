/**
 * Amigos (19/12/2026, pedido do Yuri; números: proposta, a confirmar): cada jogador tem até 50 amigos. A amizade é dos dois lados: um manda o
 * pedido, o outro aceita. Da lista de amigos o jogador chama o amigo para a guilda e para o Teste de Equipe (os convites de sempre, que o
 * servidor confere). A lista fica num documento só do servidor (`amigos/{uid}`), nunca no personagem: o personagem vai inteiro para o
 * navegador e não pode carregar identificadores de outros jogadores. Regras puras; o servidor aplica.
 */

export const LIMITE_DE_AMIGOS = 50;
/** Pedidos que o jogador pode ter esperando resposta, enviados e recebidos (contra spam). */
export const PEDIDOS_ENVIADOS_MAXIMOS = 20;
export const PEDIDOS_RECEBIDOS_MAXIMOS = 30;
/** Um pedido sem resposta some depois disto (senão os limites acima travariam para sempre). */
export const VALIDADE_DO_PEDIDO_MS = 30 * 24 * 60 * 60_000;

export interface Amizade {
  uid: string;
  /** ISO: quando virou amigo. */
  desde: string;
}

export interface PedidoDeAmizade {
  uid: string;
  /** ISO: quando o pedido foi feito. */
  em: string;
}

/** O que o servidor guarda de cada jogador (`amigos/{uid}`). */
export interface AmigosDoJogador {
  amigos: Amizade[];
  recebidos: PedidoDeAmizade[];
  enviados: PedidoDeAmizade[];
  /** O jogador não quer receber pedidos novos (os amigos que ele já tem continuam). */
  semPedidos: boolean;
}

export const amigosVazio = (): AmigosDoJogador => ({ amigos: [], recebidos: [], enviados: [], semPedidos: false });

const texto = (v: unknown): string => (typeof v === 'string' ? v : '');
const dataValida = (v: unknown): string => (typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? v : new Date(0).toISOString());

function lista<T extends { uid: string }>(bruto: unknown, ler: (o: Record<string, unknown>) => T, maximo: number): T[] {
  if (!Array.isArray(bruto)) return [];
  const vistos = new Set<string>();
  const saida: T[] = [];
  for (const item of bruto) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const x = ler(item as Record<string, unknown>);
    if (!x.uid || vistos.has(x.uid)) continue;
    vistos.add(x.uid);
    saida.push(x);
    if (saida.length >= maximo) break;
  }
  return saida;
}

/** Lê o documento do Firestore (sem documento ou quebrado = lista vazia). Uma pessoa não aparece em duas listas (amigo vence). */
export function amigosDoDocumento(bruto: unknown): AmigosDoJogador {
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return amigosVazio();
  const o = bruto as Record<string, unknown>;
  const amigos = lista(o.amigos, (x): Amizade => ({ uid: texto(x.uid), desde: dataValida(x.desde) }), LIMITE_DE_AMIGOS);
  const donos = new Set(amigos.map((a) => a.uid));
  const pedido = (x: Record<string, unknown>): PedidoDeAmizade => ({ uid: texto(x.uid), em: dataValida(x.em) });
  const recebidos = lista(o.recebidos, pedido, PEDIDOS_RECEBIDOS_MAXIMOS).filter((p) => !donos.has(p.uid));
  const enviados = lista(o.enviados, pedido, PEDIDOS_ENVIADOS_MAXIMOS).filter((p) => !donos.has(p.uid));
  return { amigos, recebidos, enviados, semPedidos: o.semPedidos === true };
}

/** Tira os pedidos que passaram da validade. */
export function semPedidosVelhos(a: AmigosDoJogador, agora: Date): AmigosDoJogador {
  const vale = (p: PedidoDeAmizade) => agora.getTime() - Date.parse(p.em) < VALIDADE_DO_PEDIDO_MS;
  const recebidos = a.recebidos.filter(vale);
  const enviados = a.enviados.filter(vale);
  return recebidos.length === a.recebidos.length && enviados.length === a.enviados.length ? a : { ...a, recebidos, enviados };
}

/** Tira de todas as listas as pessoas que não existem mais (conta excluída). */
export function semPessoas(a: AmigosDoJogador, sumidas: ReadonlySet<string>): AmigosDoJogador {
  if (!sumidas.size) return a;
  return {
    ...a,
    amigos: a.amigos.filter((x) => !sumidas.has(x.uid)),
    recebidos: a.recebidos.filter((x) => !sumidas.has(x.uid)),
    enviados: a.enviados.filter((x) => !sumidas.has(x.uid)),
  };
}

/** Os dois viram amigos: sai o pedido (em qualquer sentido) e entra a amizade nos dois documentos. */
export function tornarAmigos(eu: AmigosDoJogador, euUid: string, outro: AmigosDoJogador, outroUid: string, agora: Date): { eu: AmigosDoJogador; outro: AmigosDoJogador } {
  const desde = agora.toISOString();
  const limpo = (a: AmigosDoJogador, novoAmigo: string): AmigosDoJogador => ({
    ...a,
    amigos: a.amigos.some((x) => x.uid === novoAmigo) ? a.amigos : [...a.amigos, { uid: novoAmigo, desde }],
    recebidos: a.recebidos.filter((p) => p.uid !== novoAmigo),
    enviados: a.enviados.filter((p) => p.uid !== novoAmigo),
  });
  return { eu: limpo(eu, outroUid), outro: limpo(outro, euUid) };
}

export const ACOES_DE_AMIGOS = ['pedir', 'aceitar', 'recusar', 'cancelar', 'remover', 'receberPedidos'] as const;
export type AcaoDeAmigos = (typeof ACOES_DE_AMIGOS)[number];
export const ehAcaoDeAmigos = (v: unknown): v is AcaoDeAmigos => typeof v === 'string' && (ACOES_DE_AMIGOS as readonly string[]).includes(v);

/** Uma pessoa na tela (amigo ou pedido). Sem identificador (uid): o navegador só conhece o nome, que é único. */
export interface PessoaNaTela {
  nome: string;
  avatarId: string;
  classeId: string;
  racaId: string;
  nivel: number;
  poderTotal?: number;
  titulo?: string;
  /** O nome da guilda dela, se estiver numa. */
  guilda?: string;
}

export interface AmigoNaTela extends PessoaNaTela {
  desde: string;
  naMinhaGuilda: boolean;
  naMinhaParty: boolean;
  /** Eu estou numa guilda e ele não está em nenhuma: dá para chamar (quem pode convidar é conferido pelo servidor). */
  podeChamarParaGuilda: boolean;
  /** Eu estou numa party do Teste de Equipe, ele tem o nível mínimo e não está nela. */
  podeChamarParaParty: boolean;
}

export interface EstadoDosAmigos {
  limite: number;
  /** Recebo pedidos novos? */
  receboPedidos: boolean;
  amigos: AmigoNaTela[];
  recebidos: (PessoaNaTela & { em: string })[];
  enviados: (PessoaNaTela & { em: string })[];
  /** O que eu tenho para chamar os amigos. */
  eu: { temGuilda: boolean; temParty: boolean };
}

/** O resumo do Hub (o pontinho do botão): quantos pedidos esperam resposta. */
export interface ResumoDosAmigos {
  amigos: number;
  pedidosRecebidos: number;
}
