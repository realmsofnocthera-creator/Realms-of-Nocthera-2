import {
  condicaoCumprida,
  podeResgatarSeguir,
  situacoesDoCrescimento,
  type RegistroDosEventos,
  type SituacaoDoCrescimento,
} from '@/game/eventos';
import {
  CRESCIMENTOS,
  DIAMANTES_POR_REDE,
  EVENTOS,
  REDES_DO_SEGUIR,
  REDES_DO_SEGUIR_INFO,
  ehRedeDoSeguir,
  type IdDoEvento,
  type RecompensaDeEvento,
  type RedeDoSeguir,
} from '@/rules/eventos';
import { ESCADA_FIM, ESCADA_INICIO } from '@/rules/escada';
import { alterarSaldoEm, carregarPersonagem, salvarPersonagem, type CharacterDocument } from '@/server/characterService';
import { repositorio } from '@/server/persistencia';
import { visaoDosGastos } from '@/game/eventos';
import { confirmarRecrutado } from '@/server/recrutamentoBase';
import { exigirSistemaLigado } from '@/server/sistemasLeitura';

/**
 * Hub de Eventos. O servidor decide tudo: quais eventos aparecem, se a missão está cumprida, a espera do Seguir e as recompensas
 * (Diamantes e ouro, direto no saldo, numa transação).
 */
export const MENSAGENS_DE_EVENTOS = {
  evento: 'Evento inválido.',
  inativo: 'Este evento não está ativo para a sua conta.',
  dia: 'Missão inválida.',
  naoLiberada: 'Esta missão ainda não foi liberada.',
  naoCumprida: 'Você ainda não cumpriu esta missão.',
  jaResgatada: 'Você já resgatou esta recompensa.',
  finalBloqueada: 'Resgate as 7 missões antes da recompensa final.',
  rede: 'Rede inválida.',
  semAbrir: 'Abra a página da rede e siga antes de resgatar.',
  acao: 'Ação inválida.',
  faixa: 'Faixa inválida.',
  faixaBloqueada: 'Você ainda não gastou o bastante para esta faixa neste mês.',
  itemDeGastos: 'Item inválido.',
  quantidade: 'Quantidade inválida.',
  limiteDoItem: 'Você já atingiu o limite deste item neste mês.',
  pontosInsuficientes: 'Pontos insuficientes.',
  codigoInvalido: 'Código inválido.',
  codigoJaUsou: 'Você já usou o código de um amigo.',
  codigoProprio: 'Você não pode usar o seu próprio código.',
  codigoContaAntiga: 'O código só vale para contas novas, nos primeiros dias.',
  marco: 'Marco inválido.',
  marcoBloqueado: 'Você ainda não recrutou o bastante para este marco.',
  semPodio: 'Você não ficou entre os 3 primeiros do mês passado.',
  marcoDaEscada: 'Esse marco não existe.',
  marcoNaoAtingido: 'Você ainda não atingiu este marco.',
  foraDoTopDaEscada: 'Você chegou depois do 100º lugar neste marco: sem prêmio.',
  cedo: 'Aguarde alguns segundos depois de abrir a página e tente de novo.',
} as const;

export const ERROS_DE_REGRA_DE_EVENTOS: ReadonlySet<string> = new Set(Object.values(MENSAGENS_DE_EVENTOS));

export interface VisaoDoEvento {
  id: IdDoEvento;
  nome: string;
  situacao: 'aberto' | 'em-breve';
  /** Sem data = permanente. */
  terminaEm: string | null;
  /** Há algo para resgatar agora. */
  novo: boolean;
}

export interface VisaoDosEventos {
  eventos: VisaoDoEvento[];
  crescimento: SituacaoDoCrescimento[];
  seguir: Array<{ rede: RedeDoSeguir; nome: string; url: string; estado: 'livre' | 'aberta' | 'resgatada'; diamantes: number }>;
}

export interface RespostaDosEventos {
  character: CharacterDocument;
  visao: VisaoDosEventos;
  mensagens: string[];
}

function dadosDe(c: CharacterDocument) {
  return { nivel: c.nivel, torreAndar: c.torreAndar, estatisticas: c.estatisticas };
}

export function construirVisaoDosEventos(c: CharacterDocument, agora: Date): VisaoDosEventos {
  const crescimento = situacoesDoCrescimento(c.eventos, c.criadoEm, dadosDe(c), agora);
  const seguir = REDES_DO_SEGUIR.map((rede) => ({
    rede,
    ...REDES_DO_SEGUIR_INFO[rede],
    estado: (c.eventos?.seguir?.resgatadas?.includes(rede) ? 'resgatada' : c.eventos?.seguir?.abriu?.[rede] ? 'aberta' : 'livre') as 'livre' | 'aberta' | 'resgatada',
    diamantes: DIAMANTES_POR_REDE,
  }));
  const eventos: VisaoDoEvento[] = [];
  for (const e of EVENTOS) {
    const cresc = crescimento.find((x) => x.id === e.id);
    if (cresc) {
      if (!cresc.ativo) continue; // fora da janela da conta, o evento some
      eventos.push({ id: e.id, nome: e.nome, situacao: 'aberto', terminaEm: cresc.terminaEm, novo: cresc.missoes.some((m) => m.estado === 'pronta') || cresc.final === 'pronta' });
    } else if (e.id === 'seguir') {
      eventos.push({ id: e.id, nome: e.nome, situacao: 'aberto', terminaEm: null, novo: seguir.some((r) => r.estado !== 'resgatada') });
    } else if (e.id === 'gastos') {
      const g = visaoDosGastos(c, agora);
      eventos.push({ id: e.id, nome: e.nome, situacao: 'aberto', terminaEm: g.terminaEm, novo: g.faixas.some((f) => f.estado === 'pronta') });
    } else if (e.id === 'escada') {
      const feitos = Object.keys(c.eventos?.escada ?? {});
      eventos.push({ id: e.id, nome: e.nome, situacao: agora.toISOString() < ESCADA_INICIO ? 'em-breve' : 'aberto', terminaEm: agora.toISOString() < ESCADA_FIM ? ESCADA_FIM : null, novo: feitos.some((id) => !c.eventos?.escadaResgatados?.includes(id)) });
    } else if (e.id === 'recrutamento') {
      eventos.push({ id: e.id, nome: e.nome, situacao: 'aberto', terminaEm: null, novo: false });
    } else {
      eventos.push({ id: e.id, nome: e.nome, situacao: 'em-breve', terminaEm: null, novo: false });
    }
  }
  return { eventos, crescimento, seguir };
}

const resposta = (c: CharacterDocument, agora: Date, mensagens: string[] = []): RespostaDosEventos => ({ character: c, visao: construirVisaoDosEventos(c, agora), mensagens });

export async function estadoDosEventos(uid: string, agora = new Date()): Promise<RespostaDosEventos> {
  return repositorio.executarTransacao('eventos:estado', async (ctx) => resposta(await confirmarRecrutado(ctx, await carregarPersonagem(ctx, uid), agora), agora));
}

function pagar(ctx: Parameters<typeof alterarSaldoEm>[0], c: CharacterDocument, r: RecompensaDeEvento, motivo: string): CharacterDocument {
  let novo = c;
  if (r.diamantes) novo = alterarSaldoEm(ctx, novo, 'diamantes', r.diamantes, motivo).character;
  if (r.ouro) novo = alterarSaldoEm(ctx, novo, 'ouro', r.ouro, motivo).character;
  return novo;
}

const textoDaRecompensa = (r: RecompensaDeEvento) => [r.diamantes ? `${r.diamantes} Diamantes` : '', r.ouro ? `${r.ouro.toLocaleString('pt-BR')} de ouro` : ''].filter(Boolean).join(' e ');

/** Resgata a missão de um dia do Crescimento (`dia` 1 a 7) ou a recompensa final (`dia: 'final'`). */
export async function resgatarCrescimento(uid: string, pedido: { evento: unknown; dia: unknown }, agora = new Date()): Promise<RespostaDosEventos> {
  await exigirSistemaLigado(uid, 'eventos');
  const evento = pedido.evento;
  if (evento !== 'crescimento7' && evento !== 'crescimento14') throw new Error(MENSAGENS_DE_EVENTOS.evento);
  const def = CRESCIMENTOS[evento];
  return repositorio.executarTransacao('eventos:crescimento', async (ctx) => {
    let c = await carregarPersonagem(ctx, uid);
    const sit = situacoesDoCrescimento(c.eventos, c.criadoEm, dadosDe(c), agora).find((s) => s.id === evento)!;
    if (!sit.ativo) throw new Error(MENSAGENS_DE_EVENTOS.inativo);
    const atual = c.eventos?.crescimento?.[evento] ?? { dias: [] };
    let recompensa: RecompensaDeEvento;
    let novoRegistro: { dias: number[]; final?: boolean };
    if (pedido.dia === 'final') {
      if (sit.final === 'resgatada') throw new Error(MENSAGENS_DE_EVENTOS.jaResgatada);
      if (sit.final !== 'pronta') throw new Error(MENSAGENS_DE_EVENTOS.finalBloqueada);
      recompensa = def.final;
      novoRegistro = { ...atual, final: true };
    } else {
      const dia = pedido.dia;
      const missao = typeof dia === 'number' ? def.missoes.find((m) => m.dia === dia) : undefined;
      if (!missao) throw new Error(MENSAGENS_DE_EVENTOS.dia);
      if (atual.dias.includes(missao.dia)) throw new Error(MENSAGENS_DE_EVENTOS.jaResgatada);
      if (missao.dia > sit.diaDoEvento) throw new Error(MENSAGENS_DE_EVENTOS.naoLiberada);
      if (!condicaoCumprida(dadosDe(c), missao.condicao)) throw new Error(MENSAGENS_DE_EVENTOS.naoCumprida);
      recompensa = missao.recompensa;
      novoRegistro = { ...atual, dias: [...atual.dias, missao.dia] };
    }
    c = pagar(ctx, c, recompensa, `${def.nome}: ${pedido.dia === 'final' ? 'recompensa final' : `dia ${pedido.dia}`}`);
    const eventos: RegistroDosEventos = { ...c.eventos, crescimento: { ...c.eventos?.crescimento, [evento]: novoRegistro } };
    c = salvarPersonagem(ctx, c, { eventos });
    return resposta(c, agora, [`Você recebeu ${textoDaRecompensa(recompensa)}.`]);
  });
}

/** O jogador abriu a página da rede (o servidor marca a hora; o resgate libera depois da espera). */
export async function abrirRedeDoSeguir(uid: string, pedido: { rede: unknown }, agora = new Date()): Promise<RespostaDosEventos> {
  await exigirSistemaLigado(uid, 'eventos');
  if (!ehRedeDoSeguir(pedido.rede)) throw new Error(MENSAGENS_DE_EVENTOS.rede);
  const rede = pedido.rede;
  return repositorio.executarTransacao('eventos:seguir-abrir', async (ctx) => {
    let c = await carregarPersonagem(ctx, uid);
    if (c.eventos?.seguir?.resgatadas?.includes(rede)) return resposta(c, agora);
    const seguir = { ...c.eventos?.seguir, abriu: { ...c.eventos?.seguir?.abriu, [rede]: agora.toISOString() } };
    c = salvarPersonagem(ctx, c, { eventos: { ...c.eventos, seguir } });
    return resposta(c, agora);
  });
}

/** Resgata os 50 Diamantes de uma rede (uma vez por conta). */
export async function resgatarSeguir(uid: string, pedido: { rede: unknown }, agora = new Date()): Promise<RespostaDosEventos> {
  await exigirSistemaLigado(uid, 'eventos');
  if (!ehRedeDoSeguir(pedido.rede)) throw new Error(MENSAGENS_DE_EVENTOS.rede);
  const rede = pedido.rede;
  return repositorio.executarTransacao('eventos:seguir-resgatar', async (ctx) => {
    let c = await carregarPersonagem(ctx, uid);
    const pode = podeResgatarSeguir(c.eventos, rede, agora);
    if (pode === 'ja-resgatada') throw new Error(MENSAGENS_DE_EVENTOS.jaResgatada);
    if (pode === 'nao-abriu') throw new Error(MENSAGENS_DE_EVENTOS.semAbrir);
    if (pode === 'cedo') throw new Error(MENSAGENS_DE_EVENTOS.cedo);
    c = alterarSaldoEm(ctx, c, 'diamantes', DIAMANTES_POR_REDE, `Evento de Seguir: ${REDES_DO_SEGUIR_INFO[rede].nome}`).character;
    const seguir = { ...c.eventos?.seguir, resgatadas: [...(c.eventos?.seguir?.resgatadas ?? []), rede] };
    c = salvarPersonagem(ctx, c, { eventos: { ...c.eventos, seguir } });
    return resposta(c, agora, [`Você recebeu ${DIAMANTES_POR_REDE} Diamantes. Obrigado por seguir!`]);
  });
}
