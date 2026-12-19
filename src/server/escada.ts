import { carimbarMarcosDaEscada } from '@/game/escada';
import { premioDaPosicaoCompleto, premioDoMarcoNaTela, type PremioDoMarcoNaTela } from '@/game/escadaPremios';
import { entregar } from '@/server/gastos';
import { CAMINHOS_DA_ESCADA, ESCADA_FIM, ESCADA_INICIO, MARCO_DA_ESCADA_MAP, MARCOS_DA_ESCADA, POSICOES_COM_PREMIO, premioDaPosicao, type IdDoCaminho, type PesoDoMarco } from '@/rules/escada';
import { carregarPersonagem, salvarPersonagem, type CharacterDocument } from '@/server/characterService';
import { MENSAGENS_DE_EVENTOS } from '@/server/eventos';
import { repositorio } from '@/server/persistencia';
import { exigirSistemaLigado } from '@/server/sistemasLeitura';

/**
 * Escada do Crescimento: uma corrida por marco. A hora em que cada marco foi atingido é carimbada em `eventos.escada` a cada gravação
 * do personagem (`salvarPersonagem`); o pódio e a posição saem de uma consulta ordenada por essa hora. O prêmio é resgatado uma vez por marco.
 */
export interface VisaoDoMarco {
  id: string;
  nome: string;
  peso: PesoDoMarco;
  premio: PremioDoMarcoNaTela;
  atingido: boolean;
  resgatado: boolean;
}
export interface VisaoDoCaminho {
  id: IdDoCaminho;
  nome: string;
  icone: string;
  descricao: string;
  marcos: VisaoDoMarco[];
}
export interface EntradaDoPodioDaEscada {
  posicao: number;
  nome: string;
  avatarId: string;
  classeId: string;
  skinId?: string;
  /** Hora em que atingiu o marco (ISO). */
  em: string;
  eu: boolean;
}
export interface PodioDoMarco {
  marco: string;
  entradas: EntradaDoPodioDaEscada[];
  /** Só se o jogador atingiu o marco. */
  meu: { posicao: number; premio: number; /** Os extras além dos Diamantes, em texto. */ extras: string; resgatado: boolean; em: string } | null;
}
export interface RespostaDaEscada {
  character: CharacterDocument;
  escada: { caminhos: VisaoDoCaminho[]; posicoesComPremio: number; inicio: string; fim: string };
  podio: PodioDoMarco | null;
  mensagens: string[];
}

/** Quantos aparecem na lista do marco (os 3 primeiros no pódio e o resto abaixo). */
const TAMANHO_DA_LISTA = 10;

function visaoDosCaminhos(c: CharacterDocument): VisaoDoCaminho[] {
  return CAMINHOS_DA_ESCADA.map((cam) => ({
    ...cam,
    marcos: MARCOS_DA_ESCADA.filter((m) => m.caminho === cam.id).map((m) => ({
      id: m.id,
      nome: m.nome,
      peso: m.peso,
      premio: premioDoMarcoNaTela(m),
      atingido: !!c.eventos?.escada?.[m.id],
      resgatado: !!c.eventos?.escadaResgatados?.includes(m.id),
    })),
  }));
}

async function podioDo(uid: string, c: CharacterDocument, marcoId: string): Promise<PodioDoMarco> {
  const marco = MARCO_DA_ESCADA_MAP[marcoId];
  const lista = await repositorio.consultarEscada(marcoId, TAMANHO_DA_LISTA);
  const entradas = lista.map((e, i): EntradaDoPodioDaEscada => ({
    posicao: i + 1,
    nome: e.escondido && e.uid !== uid ? 'Jogador oculto' : e.nome,
    avatarId: e.escondido && e.uid !== uid ? '' : e.avatarId,
    classeId: e.escondido && e.uid !== uid ? '' : e.classeId,
    ...(e.skinId && !(e.escondido && e.uid !== uid) ? { skinId: e.skinId } : {}),
    em: e.em,
    eu: e.uid === uid,
  }));
  const em = c.eventos?.escada?.[marcoId];
  const posicao = em ? (await repositorio.contarNaEscadaAntes(marcoId, em)) + 1 : 0;
  return { marco: marcoId, entradas, meu: em ? { posicao, premio: premioDaPosicao(marco.peso, posicao), extras: premioDaPosicaoCompleto(marco, posicao).textoDosExtras, resgatado: !!c.eventos?.escadaResgatados?.includes(marcoId), em } : null };
}

/** Atualiza os carimbos de quem já tinha o marco antes de a Escada existir (ou antes da primeira gravação que o contaria). */
async function comCarimbos(uid: string, agora: Date): Promise<CharacterDocument> {
  return repositorio.executarTransacao('escada:carimbos', async (ctx) => {
    const c = await carregarPersonagem(ctx, uid);
    const eventos = carimbarMarcosDaEscada(c, c, agora);
    return eventos ? salvarPersonagem(ctx, c, { eventos }) : c;
  });
}

function marcoValido(bruto: unknown): string {
  if (typeof bruto !== 'string' || !MARCO_DA_ESCADA_MAP[bruto]) throw new Error(MENSAGENS_DE_EVENTOS.marcoDaEscada);
  return bruto;
}

/** O estado da Escada; com `marco`, também o pódio e a posição do jogador nesse marco. */
export async function estadoDaEscada(uid: string, pedido: { marco?: unknown } = {}, agora = new Date()): Promise<RespostaDaEscada> {
  const marco = pedido.marco === undefined || pedido.marco === null || pedido.marco === '' ? null : marcoValido(pedido.marco);
  const c = await comCarimbos(uid, agora);
  return { character: c, escada: { caminhos: visaoDosCaminhos(c), posicoesComPremio: POSICOES_COM_PREMIO, inicio: ESCADA_INICIO, fim: ESCADA_FIM }, podio: marco ? await podioDo(uid, c, marco) : null, mensagens: [] };
}

/** Resgata o prêmio de um marco (uma vez): o valor vem da posição em que o jogador chegou (1º ao 100º). */
export async function resgatarMarcoDaEscada(uid: string, pedido: { marco: unknown }, agora = new Date()): Promise<RespostaDaEscada> {
  await exigirSistemaLigado(uid, 'eventos');
  const marcoId = marcoValido(pedido.marco);
  const marco = MARCO_DA_ESCADA_MAP[marcoId];
  const previo = await comCarimbos(uid, agora);
  const em = previo.eventos?.escada?.[marcoId];
  if (!em) throw new Error(MENSAGENS_DE_EVENTOS.marcoNaoAtingido);
  if (previo.eventos?.escadaResgatados?.includes(marcoId)) throw new Error(MENSAGENS_DE_EVENTOS.jaResgatada);
  const posicao = (await repositorio.contarNaEscadaAntes(marcoId, em)) + 1;
  const { diamantes, extras, textoDosExtras } = premioDaPosicaoCompleto(marco, posicao);
  if (!diamantes) throw new Error(MENSAGENS_DE_EVENTOS.foraDoTopDaEscada);
  const c = await repositorio.executarTransacao('escada:resgatar', async (ctx) => {
    let eu = await carregarPersonagem(ctx, uid);
    if (eu.eventos?.escadaResgatados?.includes(marcoId)) throw new Error(MENSAGENS_DE_EVENTOS.jaResgatada);
    eu = entregar(ctx, eu, { diamantes, ...extras }, `Escada do Crescimento: ${marco.nome} (${posicao}º lugar)`, agora);
    return salvarPersonagem(ctx, eu, { eventos: { ...eu.eventos, escadaResgatados: [...(eu.eventos?.escadaResgatados ?? []), marcoId] } });
  });
  return { character: c, escada: { caminhos: visaoDosCaminhos(c), posicoesComPremio: POSICOES_COM_PREMIO, inicio: ESCADA_INICIO, fim: ESCADA_FIM }, podio: await podioDo(uid, c, marcoId), mensagens: [`Você chegou em ${posicao}º lugar em "${marco.nome}" e recebeu ${diamantes} Diamantes${textoDosExtras ? `, ${textoDosExtras}` : ''}.${extras.baus ? ' Abra o baú na Loja Premium (aba VIP).' : ''}`] };
}
