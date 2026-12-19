import { CODIGO_MAXIMO, CODIGO_MINIMO, CODIGOS_LISTADOS, codigoFixo, normalizarCodigo, situacaoDoCodigo, USOS_MAXIMOS_DO_CODIGO, type CodigoDePresente } from '@/rules/codigosDePresente';
import { TEXTO_MAXIMO, TITULO_MAXIMO } from '@/rules/correio';
import { carregarPersonagem, salvarPersonagem } from '@/server/characterService';
import { comMensagem, novaMensagem, presenteDoPedido } from '@/server/correio';
import { registrarLog } from '@/server/log';
import { comRegistro, ErroMestre, exigir, type SessaoMestre } from '@/server/mestre';
import { repositorio } from '@/server/persistencia';

/**
 * Códigos de presente: o jogador digita, o servidor confere e o presente chega pelo Correio (onde o jogador resgata
 * com os limites de sempre). Tudo numa transação: o contador de usos, o "este jogador já usou" e a mensagem.
 */

export class ErroDeCodigo extends Error {
  constructor(
    readonly status: 400 | 429,
    mensagem: string
  ) {
    super(mensagem);
    this.name = 'ErroDeCodigo';
  }
}

/** Uma só resposta para código inexistente, desativado ou vencido: quem tenta adivinhar não descobre o que existe. */
const MENSAGEM_INVALIDO = 'Código inválido ou vencido.';

/** Contra adivinhação: 5 erros em 10 minutos travam a conta por 10 minutos (em memória, por instância). */
const ERROS_PARA_TRAVAR = 5;
const JANELA_DE_ERROS_MS = 10 * 60_000;
const errosPorConta = new Map<string, number[]>();

export function limparTravaDeCodigos() {
  errosPorConta.clear();
}

function errosRecentes(uid: string, agora: Date): number[] {
  const desde = agora.getTime() - JANELA_DE_ERROS_MS;
  const lista = (errosPorConta.get(uid) ?? []).filter((t) => t > desde);
  if (lista.length) errosPorConta.set(uid, lista);
  else errosPorConta.delete(uid);
  return lista;
}

export interface CodigoResgatado {
  titulo: string;
  /** Sempre pelo Correio. */
  mensagem: string;
}

/** O jogador resgata um código: a mensagem com o presente cai no Correio dele. */
export async function resgatarCodigo(uid: string, bruto: unknown, agora = new Date()): Promise<CodigoResgatado> {
  if (errosRecentes(uid, agora).length >= ERROS_PARA_TRAVAR) {
    registrarLog('WARNING', 'codigos.travado', { uid });
    throw new ErroDeCodigo(429, 'Muitas tentativas erradas. Espere alguns minutos e tente de novo.');
  }
  const codigo = normalizarCodigo(bruto);
  const errar = (mensagem: string): never => {
    errosPorConta.set(uid, [...errosRecentes(uid, agora), agora.getTime()]);
    throw new ErroDeCodigo(400, mensagem);
  };
  if (!codigo) return errar(MENSAGEM_INVALIDO);
  const resultado = await repositorio.executarTransacao('codigos:resgatar', async (ctx) => {
    // um código fixo (BetaTesters) nasce no primeiro resgate; depois disso o documento manda (o Mestre pode desligar)
    const c = (await ctx.lerCodigoDePresente(codigo)) ?? codigoFixo(codigo, agora);
    const situacao = situacaoDoCodigo(c, uid, agora);
    if (situacao === 'ja-usado') return { erro: 'Você já usou este código.' };
    if (situacao === 'esgotado') return { erro: 'Este código já atingiu o limite de usos.' };
    if (situacao !== 'ok' || !c) return { erro: MENSAGEM_INVALIDO };
    const personagem = await carregarPersonagem(ctx, uid);
    const mensagem = novaMensagem({ titulo: c.titulo, texto: c.texto, de: 'Código de presente', presente: c.presente }, agora, 'cp');
    salvarPersonagem(ctx, personagem, { correio: comMensagem(personagem.correio, mensagem, agora) });
    ctx.gravarCodigoDePresente({ ...c, usos: c.usos + 1, usadoPor: [...c.usadoPor, uid] });
    return { erro: undefined, titulo: c.titulo };
  });
  if (resultado.erro !== undefined) return errar(resultado.erro);
  registrarLog('INFO', 'codigos.resgatado', { codigo });
  return { titulo: resultado.titulo ?? '', mensagem: 'Presente enviado ao seu Correio.' };
}

// ---------------------------------------------------------------- Painel do Mestre

export interface PedidoDeCodigo {
  codigo?: unknown;
  titulo?: unknown;
  texto?: unknown;
  campos?: unknown;
  materiais?: unknown;
  titulos?: unknown;
  usosMaximos?: unknown;
  /** Dias de validade (a partir de agora); vazio = não vence. */
  validadeEmDias?: unknown;
}

/** Um código que o Mestre vê (inclui quantos usaram; os uids ficam de fora). */
export interface CodigoNoPainel extends Omit<CodigoDePresente, 'usadoPor'> {
  vencido: boolean;
}

function noPainel(c: CodigoDePresente, agora: Date): CodigoNoPainel {
  const { usadoPor: _usadoPor, ...resto } = c;
  void _usadoPor;
  return { ...resto, vencido: !!c.expiraEm && new Date(c.expiraEm).getTime() <= agora.getTime() };
}

export async function listarCodigos(sessao: SessaoMestre, agora = new Date()): Promise<CodigoNoPainel[]> {
  exigir(sessao, 'jogadores.ajustar');
  return (await repositorio.listarCodigosDePresente(CODIGOS_LISTADOS)).map((c) => noPainel(c, agora));
}

export async function criarCodigo(sessao: SessaoMestre, pedido: PedidoDeCodigo, ip?: string, agora = new Date()): Promise<CodigoNoPainel> {
  exigir(sessao, 'jogadores.ajustar');
  const codigo = normalizarCodigo(pedido.codigo);
  if (!codigo) throw new ErroMestre(400, `O código precisa ter de ${CODIGO_MINIMO} a ${CODIGO_MAXIMO} caracteres, só letras, números e hífen.`);
  const titulo = typeof pedido.titulo === 'string' ? pedido.titulo.trim() : '';
  const texto = typeof pedido.texto === 'string' ? pedido.texto.trim() : '';
  if (titulo.length < 3 || titulo.length > TITULO_MAXIMO) throw new ErroMestre(400, `O título precisa ter de 3 a ${TITULO_MAXIMO} caracteres.`);
  if (texto.length < 3 || texto.length > TEXTO_MAXIMO) throw new ErroMestre(400, `O texto precisa ter de 3 a ${TEXTO_MAXIMO} caracteres.`);
  const presente = presenteDoPedido(pedido.campos, pedido.materiais, pedido.titulos);
  if (!presente) throw new ErroMestre(400, 'Informe ao menos um item no presente.');
  const usosMaximos = Number(pedido.usosMaximos);
  if (!Number.isInteger(usosMaximos) || usosMaximos < 1 || usosMaximos > USOS_MAXIMOS_DO_CODIGO) throw new ErroMestre(400, `Os usos precisam ser de 1 a ${USOS_MAXIMOS_DO_CODIGO}.`);
  let expiraEm: string | undefined;
  if (pedido.validadeEmDias !== undefined && pedido.validadeEmDias !== null && pedido.validadeEmDias !== '') {
    const dias = Number(pedido.validadeEmDias);
    if (!Number.isInteger(dias) || dias < 1 || dias > 365) throw new ErroMestre(400, 'A validade precisa ser de 1 a 365 dias.');
    expiraEm = new Date(agora.getTime() + dias * 86_400_000).toISOString();
  }
  const novo: CodigoDePresente = { codigo, titulo, texto, presente, usosMaximos, usos: 0, usadoPor: [], ...(expiraEm ? { expiraEm } : {}), ativo: true, criadoEm: agora.toISOString(), criadoPor: sessao.uid };
  await comRegistro(sessao, { acao: 'codigo.criar', alvo: codigo, depois: { titulo, presente, usosMaximos, expiraEm: expiraEm ?? null }, motivo: titulo, ip }, () =>
    repositorio.executarTransacao('codigos:criar', async (ctx) => {
      if (await ctx.lerCodigoDePresente(codigo)) throw new ErroMestre(409, 'Já existe um código com esse nome.');
      ctx.gravarCodigoDePresente(novo);
    })
  );
  return noPainel(novo, agora);
}

/** Liga ou desliga um código (desligado, ninguém resgata; quem já resgatou fica com o presente). */
export async function definirCodigoAtivo(sessao: SessaoMestre, bruto: unknown, ativo: boolean, ip?: string, agora = new Date()): Promise<CodigoNoPainel> {
  exigir(sessao, 'jogadores.ajustar');
  const codigo = normalizarCodigo(bruto);
  if (!codigo) throw new ErroMestre(400, 'Código inválido.');
  return comRegistro(sessao, { acao: ativo ? 'codigo.ativar' : 'codigo.desativar', alvo: codigo, motivo: codigo, ip }, () =>
    repositorio.executarTransacao('codigos:ativar', async (ctx) => {
      const c = await ctx.lerCodigoDePresente(codigo);
      if (!c) throw new ErroMestre(404, 'Código não encontrado.');
      const novo = { ...c, ativo };
      ctx.gravarCodigoDePresente(novo);
      return noPainel(novo, agora);
    })
  );
}
