import {
  ehAcaoDeAmigos,
  LIMITE_DE_AMIGOS,
  PEDIDOS_ENVIADOS_MAXIMOS,
  PEDIDOS_RECEBIDOS_MAXIMOS,
  semPedidosVelhos,
  semPessoas,
  tornarAmigos,
  type AcaoDeAmigos,
  type EstadoDosAmigos,
  type PessoaNaTela,
  type ResumoDosAmigos,
} from '@/rules/amigos';
import { NIVEL_DO_TESTE_DE_EQUIPE } from '@/rules/testeEquipe';
import { TITULO_MAP } from '@/rules/titulos';
import { carregarPersonagem, type CharacterDocument } from '@/server/characterService';
import { repositorio } from '@/server/persistencia';
import { chaveDoNome } from '@/server/persistencia/tipos';

/**
 * Amigos (19/12/2026). A lista fica em `amigos/{uid}` (só o servidor lê); a tela recebe nomes, nunca identificadores de outros jogadores.
 * Cada ação é uma transação que mexe nos dois documentos. Quem excluiu a conta some das listas na próxima leitura.
 */

export class ErroDeAmigos extends Error {
  constructor(
    mensagem: string,
    readonly status: 400 | 404 | 409 = 400
  ) {
    super(mensagem);
    this.name = 'ErroDeAmigos';
  }
}

function pessoaNaTela(c: CharacterDocument): PessoaNaTela {
  return {
    nome: c.nome,
    avatarId: c.avatarId,
    classeId: c.classeId,
    racaId: c.racaId,
    nivel: c.nivel,
    poderTotal: c.poderTotal,
    titulo: c.tituloId ? TITULO_MAP[c.tituloId]?.nome : undefined,
    guilda: c.guildaNome,
  };
}

/** A tela dos Amigos: a lista, os pedidos e o que dá para fazer com cada amigo. Limpa o que ficou para trás (pedido velho, conta excluída). */
export async function estadoDosAmigos(uid: string, agora = new Date()): Promise<EstadoDosAmigos> {
  const [eu, bruto] = await Promise.all([repositorio.lerPersonagem(uid), repositorio.lerAmigos(uid)]);
  if (!eu) throw new ErroDeAmigos('Personagem não encontrado.', 404);
  const doc = semPedidosVelhos(bruto, agora);
  const uids = [...new Set([...doc.amigos, ...doc.recebidos, ...doc.enviados].map((x) => x.uid))];
  const lidos = new Map<string, CharacterDocument | null>(await Promise.all(uids.map(async (u) => [u, await repositorio.lerPersonagem(u)] as const)));
  const sumidas = new Set(uids.filter((u) => !lidos.get(u)));
  const limpo = semPessoas(doc, sumidas);
  if (limpo !== bruto && (limpo.amigos.length !== bruto.amigos.length || limpo.recebidos.length !== bruto.recebidos.length || limpo.enviados.length !== bruto.enviados.length)) {
    await repositorio.executarTransacao('amigos:limpar', async (ctx) => {
      const atual = await ctx.lerAmigos(uid);
      ctx.gravarAmigos(uid, semPessoas(semPedidosVelhos(atual, agora), sumidas));
    });
  }
  const temGuilda = !!eu.guildaId;
  const temParty = !!eu.partyId;
  const pessoa = (u: string) => pessoaNaTela(lidos.get(u)!);
  return {
    limite: LIMITE_DE_AMIGOS,
    receboPedidos: !limpo.semPedidos,
    amigos: limpo.amigos.map((a) => {
      const c = lidos.get(a.uid)!;
      const naMinhaGuilda = temGuilda && c.guildaId === eu.guildaId;
      const naMinhaParty = temParty && c.partyId === eu.partyId;
      return {
        ...pessoa(a.uid),
        desde: a.desde,
        naMinhaGuilda,
        naMinhaParty,
        podeChamarParaGuilda: temGuilda && !c.guildaId,
        podeChamarParaParty: temParty && !naMinhaParty && c.nivel >= NIVEL_DO_TESTE_DE_EQUIPE,
      };
    }),
    recebidos: limpo.recebidos.map((p) => ({ ...pessoa(p.uid), em: p.em })),
    enviados: limpo.enviados.map((p) => ({ ...pessoa(p.uid), em: p.em })),
    eu: { temGuilda, temParty },
  };
}

/** O resumo do Hub: uma leitura só. */
export async function resumoDosAmigos(uid: string, agora = new Date()): Promise<ResumoDosAmigos> {
  const a = semPedidosVelhos(await repositorio.lerAmigos(uid), agora);
  return { amigos: a.amigos.length, pedidosRecebidos: a.recebidos.length };
}

export interface PedidoDeAmigos {
  nome?: unknown;
  ativo?: unknown;
}

export async function agirNosAmigos(uid: string, acao: unknown, pedido: PedidoDeAmigos, agora = new Date()): Promise<{ mensagem: string }> {
  if (!ehAcaoDeAmigos(acao)) throw new ErroDeAmigos('Ação inválida.');
  const a: AcaoDeAmigos = acao;
  if (a === 'receberPedidos') {
    if (typeof pedido.ativo !== 'boolean') throw new ErroDeAmigos('Diga se quer receber pedidos.');
    const ativo = pedido.ativo;
    return repositorio.executarTransacao('amigos:receberPedidos', async (ctx) => {
      await carregarPersonagem(ctx, uid);
      const meus = await ctx.lerAmigos(uid);
      ctx.gravarAmigos(uid, { ...meus, semPedidos: !ativo });
      return { mensagem: ativo ? 'Você voltou a receber pedidos de amizade.' : 'Você não recebe mais pedidos de amizade.' };
    });
  }
  const nomeAlvo = typeof pedido.nome === 'string' ? pedido.nome.trim() : '';
  if (nomeAlvo.length < 2) throw new ErroDeAmigos('Diga o nome do jogador.');

  return repositorio.executarTransacao(`amigos:${a}`, async (ctx) => {
    await carregarPersonagem(ctx, uid);
    const alvoUid = await ctx.lerDonoDoNome(chaveDoNome(nomeAlvo));
    const alvo = alvoUid ? await ctx.lerPersonagem(alvoUid) : null;
    if (!alvoUid || !alvo) throw new ErroDeAmigos(`Nenhum personagem com o nome "${nomeAlvo}".`, 404);
    if (alvoUid === uid) throw new ErroDeAmigos('Você não pode ser amigo de si mesmo.');
    const meus = semPedidosVelhos(await ctx.lerAmigos(uid), agora);
    const dele = semPedidosVelhos(await ctx.lerAmigos(alvoUid), agora);
    const jaAmigos = meus.amigos.some((x) => x.uid === alvoUid);

    const virarAmigos = (): { mensagem: string } => {
      if (meus.amigos.length >= LIMITE_DE_AMIGOS) throw new ErroDeAmigos(`Sua lista está cheia (${LIMITE_DE_AMIGOS} amigos).`, 409);
      if (dele.amigos.length >= LIMITE_DE_AMIGOS) throw new ErroDeAmigos(`A lista de ${alvo.nome} está cheia.`, 409);
      const r = tornarAmigos(meus, uid, dele, alvoUid, agora);
      ctx.gravarAmigos(uid, r.eu);
      ctx.gravarAmigos(alvoUid, r.outro);
      return { mensagem: `Você e ${alvo.nome} agora são amigos.` };
    };

    switch (a) {
      case 'pedir': {
        if (jaAmigos) throw new ErroDeAmigos(`${alvo.nome} já é seu amigo.`, 409);
        // O outro já tinha pedido a mim: pedir de volta vale como aceitar.
        if (meus.recebidos.some((p) => p.uid === alvoUid)) return virarAmigos();
        if (meus.enviados.some((p) => p.uid === alvoUid)) throw new ErroDeAmigos(`Você já mandou um pedido para ${alvo.nome}.`, 409);
        if (meus.amigos.length >= LIMITE_DE_AMIGOS) throw new ErroDeAmigos(`Sua lista está cheia (${LIMITE_DE_AMIGOS} amigos).`, 409);
        if (meus.enviados.length >= PEDIDOS_ENVIADOS_MAXIMOS) throw new ErroDeAmigos('Você já tem pedidos demais esperando resposta.', 409);
        if (dele.semPedidos) throw new ErroDeAmigos(`${alvo.nome} não está recebendo pedidos de amizade.`, 409);
        if (dele.amigos.length >= LIMITE_DE_AMIGOS) throw new ErroDeAmigos(`A lista de ${alvo.nome} está cheia.`, 409);
        if (dele.recebidos.length >= PEDIDOS_RECEBIDOS_MAXIMOS) throw new ErroDeAmigos(`${alvo.nome} tem pedidos demais esperando resposta.`, 409);
        const em = agora.toISOString();
        ctx.gravarAmigos(uid, { ...meus, enviados: [...meus.enviados, { uid: alvoUid, em }] });
        ctx.gravarAmigos(alvoUid, { ...dele, recebidos: [...dele.recebidos, { uid, em }] });
        return { mensagem: `Pedido enviado para ${alvo.nome}.` };
      }
      case 'aceitar': {
        if (jaAmigos) throw new ErroDeAmigos(`${alvo.nome} já é seu amigo.`, 409);
        if (!meus.recebidos.some((p) => p.uid === alvoUid)) throw new ErroDeAmigos('Esse pedido não vale mais.', 404);
        return virarAmigos();
      }
      case 'recusar': {
        ctx.gravarAmigos(uid, { ...meus, recebidos: meus.recebidos.filter((p) => p.uid !== alvoUid) });
        ctx.gravarAmigos(alvoUid, { ...dele, enviados: dele.enviados.filter((p) => p.uid !== uid) });
        return { mensagem: 'Pedido recusado.' };
      }
      case 'cancelar': {
        ctx.gravarAmigos(uid, { ...meus, enviados: meus.enviados.filter((p) => p.uid !== alvoUid) });
        ctx.gravarAmigos(alvoUid, { ...dele, recebidos: dele.recebidos.filter((p) => p.uid !== uid) });
        return { mensagem: 'Pedido cancelado.' };
      }
      case 'remover': {
        if (!jaAmigos) throw new ErroDeAmigos(`${alvo.nome} não está na sua lista.`, 404);
        ctx.gravarAmigos(uid, { ...meus, amigos: meus.amigos.filter((x) => x.uid !== alvoUid) });
        ctx.gravarAmigos(alvoUid, { ...dele, amigos: dele.amigos.filter((x) => x.uid !== uid) });
        return { mensagem: `${alvo.nome} saiu da sua lista de amigos.` };
      }
    }
    throw new ErroDeAmigos('Ação inválida.');
  });
}
