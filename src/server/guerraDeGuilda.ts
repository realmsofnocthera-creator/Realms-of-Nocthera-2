import { randomUUID } from 'node:crypto';
import { resolverCombatePvp, type Combatente, type ResultadoCombatePvp } from '@/game/combat';
import { escolherTipoDaRaridade, type EmblemaItem } from '@/game/emblemas';
import { administraEntrada, nivelDaGuilda, type GuildaDocumento } from '@/rules/guilda';
import {
  ATAQUES_POR_MEMBRO,
  ataquesRestantes,
  bonusDosMembrosDaGuilda,
  DEFENSORES_DA_GUARNICAO,
  DIAMANTES_DO_MELHOR_ATACANTE,
  faseDaGuerra,
  guildaPodeDisputar,
  notaDoPlacar,
  pontosDoAtaque,
  premioDaPosicao,
  registrarAtaque,
  resultadoDoTerritorio,
  semanaDaGuerra,
  somaDePontos,
  TERRITORIOS,
  TERRITORIOS_MAP,
  type DocDeGuerra,
  type FaseDaGuerra,
  type MelhorPorDefensor,
  type PlacarDaGuilda,
  type PremioDaGuerra,
  type Territorio,
} from '@/rules/guerraDeGuilda';
import type { Attributes } from '@/rules/attributes';
import { ladoNaTela, type LadoNaTela, type ReplayGuardado } from '@/server/arena';
import { alterarSaldoEm, carregarPersonagem, combatenteDoPersonagem, salvarPersonagem } from '@/server/characterService';
import { gerarSementeCombate } from '@/server/combateSemente';
import { regras } from '@/server/guildas';
import { marcaDaRede } from '@/server/integridade';
import { repositorio } from '@/server/persistencia';
import type { ContextoTransacao } from '@/server/persistencia/tipos';
import { exigirSistemaLigado } from '@/server/sistemasLeitura';

/**
 * Guerras de guilda e domínio de territórios (F2, o servidor; `docs/GUILDA_GUERRAS.md`, números a confirmar).
 *
 * Tudo vive na coleção `guerras` (documentos genéricos, ver `DocDeGuerra`):
 *  - `${semana}_${territorio}_${guildaId}` a inscrição, com os pontos da guilda no território;
 *  - `${semana}_c_${uid}` a ficha congelada do jogador (criada no primeiro ataque ou na primeira vez em que é atacado);
 *  - `${semana}_r_${uid}_${n}` o replay do ataque `n` do jogador;
 *  - `${semana}_t_${territorio}` o resultado fechado do território;
 *  - `dono_${territorio}` a guilda que domina o território.
 * Não há agendador: o resultado fecha por demanda, na primeira leitura depois de domingo 0h (idempotente, dentro de uma transação).
 */

export class ErroDeGuerra extends Error {
  constructor(
    mensagem: string,
    readonly status: 400 | 404 | 409 = 400
  ) {
    super(mensagem);
    this.name = 'ErroDeGuerra';
  }
}

const DIA_MS = 24 * 60 * 60 * 1000;

// ---------------------------------------------------------------------------
// Documentos
// ---------------------------------------------------------------------------

export interface Inscricao extends DocDeGuerra {
  tipo: 'inscricao';
  semana: string;
  territorio: string;
  guildaId: string;
  nome: string;
  inscritaEm: string;
  ativa: boolean;
  /** Quem estava na guilda quando a batalha começou (só esses lutam; criado por demanda). */
  membrosUids?: string[];
  melhorJogadores: MelhorPorDefensor;
  melhorGuarnicao: MelhorPorDefensor;
  ataques: number;
  ataquesPorMembro: Record<string, number>;
  pontosPorMembro: Record<string, number>;
  resgatados: string[];
  xpEntregue: boolean;
}

interface FichaCongelada extends DocDeGuerra {
  tipo: 'ficha';
  semana: string;
  uid: string;
  guildaId: string;
  nome: string;
  nivel: number;
  classeId: string;
  avatarId: string;
  ficha: Combatente;
  em: string;
}

interface ReplayDaGuerra extends DocDeGuerra {
  tipo: 'replay';
  semana: string;
  uid: string;
  atacante: string;
  defensor: string;
  em: string;
  resultado: ReplayGuardado;
}

export interface LinhaDoResultado {
  guildaId: string;
  nome: string;
  posicao: number;
  pontosContraJogadores: number;
  pontosContraGuarnicao: number;
  membros: number;
  ataques: number;
  nota: number;
}

interface ResultadoFechado extends DocDeGuerra {
  tipo: 'resultado';
  semana: string;
  territorio: string;
  fechadoEm: string;
  ordem: LinhaDoResultado[];
  donaDepois: string | null;
  mudou: boolean;
}

interface Dono extends DocDeGuerra {
  tipo: 'dono';
  territorio: string;
  guildaId: string | null;
  desde: string;
}

const idInscricao = (semana: string, territorio: string, guildaId: string) => `${semana}_${territorio}_${guildaId}`;
const idFicha = (semana: string, uid: string) => `${semana}_c_${uid}`;
const idReplay = (semana: string, uid: string, n: number) => `${semana}_r_${uid}_${n}`;
const idResultado = (semana: string, territorio: string) => `${semana}_t_${territorio}`;
const idDono = (territorio: string) => `dono_${territorio}`;

/** A semana do último resultado: a atual no domingo, a anterior nos outros dias. */
export function semanaDoResultado(agora: Date): string {
  return faseDaGuerra(agora) === 'resultado' ? semanaDaGuerra(agora) : semanaDaGuerra(new Date(agora.getTime() - 7 * DIA_MS));
}

const territorioOuErro = (id: unknown): Territorio => {
  const t = typeof id === 'string' ? TERRITORIOS_MAP[id] : undefined;
  if (!t) throw new ErroDeGuerra('Esse Território não existe.', 404);
  return t;
};

async function minhaGuilda(ctx: ContextoTransacao, uid: string): Promise<{ guilda: GuildaDocumento; cargo: string }> {
  const eu = await carregarPersonagem(ctx, uid);
  const guilda = eu.guildaId ? await ctx.lerGuilda(eu.guildaId) : null;
  const membro = guilda?.membros.find((m) => m.uid === uid);
  if (!guilda || !membro) throw new ErroDeGuerra('Você não está numa guilda.', 404);
  return { guilda, cargo: membro.cargo };
}

async function inscricaoDaGuilda(ctx: ContextoTransacao, semana: string, guildaId: string): Promise<Inscricao | null> {
  const lista = (await ctx.listarDocsDeGuerra({ tipo: 'inscricao', semana, guildaId, ativa: true })) as Inscricao[];
  return lista[0] ?? null;
}

// ---------------------------------------------------------------------------
// Inscrição (quarta-feira)
// ---------------------------------------------------------------------------

export async function inscreverGuilda(uid: string, territorioBruto: unknown, agora = new Date()): Promise<{ mensagem: string }> {
  await exigirSistemaLigado(uid, 'guildas');
  const t = territorioOuErro(territorioBruto);
  if (faseDaGuerra(agora) !== 'inscricao') throw new ErroDeGuerra('A inscrição só abre na quarta-feira.', 409);
  const semana = semanaDaGuerra(agora);
  const r = await regras();
  return repositorio.executarTransacao('guerra:inscrever', async (ctx) => {
    const { guilda, cargo } = await minhaGuilda(ctx, uid);
    if (!administraEntrada(cargo as 'lider' | 'oficial' | 'membro')) throw new ErroDeGuerra('Só o Líder e os Oficiais inscrevem a guilda.', 409);
    const nivel = nivelDaGuilda(guilda.xp, r).nivel;
    if (!guildaPodeDisputar(t, nivel)) throw new ErroDeGuerra(`${t.nome} pede uma guilda de nível ${Math.max(5, t.nivelDeGuilda)}.`, 409);
    const atual = await inscricaoDaGuilda(ctx, semana, guilda.id);
    if (atual && atual.territorio === t.id) throw new ErroDeGuerra('Sua guilda já está inscrita nesse Território.', 409);
    if (atual) ctx.gravarDocDeGuerra(idInscricao(semana, atual.territorio, guilda.id), { ...atual, ativa: false });
    const nova: Inscricao = {
      tipo: 'inscricao',
      semana,
      territorio: t.id,
      guildaId: guilda.id,
      nome: guilda.nome,
      inscritaEm: agora.toISOString(),
      ativa: true,
      melhorJogadores: {},
      melhorGuarnicao: {},
      ataques: 0,
      ataquesPorMembro: {},
      pontosPorMembro: {},
      resgatados: [],
      xpEntregue: false,
    };
    ctx.gravarDocDeGuerra(idInscricao(semana, t.id, guilda.id), nova);
    return { mensagem: `${guilda.nome} está inscrita em ${t.nome}. A batalha é no sábado.` };
  });
}

export async function retirarInscricao(uid: string, agora = new Date()): Promise<{ mensagem: string }> {
  await exigirSistemaLigado(uid, 'guildas');
  if (faseDaGuerra(agora) !== 'inscricao') throw new ErroDeGuerra('A inscrição só muda na quarta-feira.', 409);
  const semana = semanaDaGuerra(agora);
  return repositorio.executarTransacao('guerra:retirar', async (ctx) => {
    const { guilda, cargo } = await minhaGuilda(ctx, uid);
    if (!administraEntrada(cargo as 'lider' | 'oficial' | 'membro')) throw new ErroDeGuerra('Só o Líder e os Oficiais mexem na inscrição.', 409);
    const atual = await inscricaoDaGuilda(ctx, semana, guilda.id);
    if (!atual) throw new ErroDeGuerra('Sua guilda não está inscrita.', 409);
    ctx.gravarDocDeGuerra(idInscricao(semana, atual.territorio, guilda.id), { ...atual, ativa: false });
    return { mensagem: 'A inscrição foi retirada.' };
  });
}

// ---------------------------------------------------------------------------
// Batalha (sábado)
// ---------------------------------------------------------------------------

/** O poder de um defensor da Guarnição: a ficha do atacante, espelhada e reduzida (ou aumentada) pelo fator do Território. */
export function fichaDaGuarnicao(base: Combatente, t: Territorio, indice: number): Combatente {
  const passo = DEFENSORES_DA_GUARNICAO > 1 ? indice / (DEFENSORES_DA_GUARNICAO - 1) : 1;
  const fator = t.guarnicaoPoder * (0.5 + 0.5 * passo);
  const escala = (n: number) => Math.max(1, Math.round(n * fator));
  const atributos = Object.fromEntries(Object.entries(base.atributos).map(([k, v]) => [k, escala(v as number)])) as Attributes;
  return { ...structuredClone(base), nome: `Guarda ${indice + 1} de ${t.nome}`, hp: escala(base.hp), hpMax: escala(base.hpMax), sobreescudo: Math.round(base.sobreescudo * fator), atributos };
}

/** Quem estava na guilda quando a batalha começou: guarda a lista na primeira vez que alguém mexe. */
function comMembros(i: Inscricao, guilda: GuildaDocumento | null): { inscricao: Inscricao; criou: boolean } {
  if (i.membrosUids) return { inscricao: i, criou: false };
  return { inscricao: { ...i, membrosUids: (guilda?.membros ?? []).map((m) => m.uid) }, criou: true };
}

export type AlvoDaGuerra = { tipo: 'jogador'; uid: string } | { tipo: 'guarnicao'; indice: number };

export function alvoDaGuerra(bruto: unknown): AlvoDaGuerra {
  const b = (typeof bruto === 'object' && bruto !== null ? bruto : {}) as Record<string, unknown>;
  if (b.tipo === 'guarnicao' && Number.isInteger(b.indice) && (b.indice as number) >= 0 && (b.indice as number) < DEFENSORES_DA_GUARNICAO) return { tipo: 'guarnicao', indice: b.indice as number };
  if (b.tipo === 'jogador' && typeof b.uid === 'string' && b.uid && b.uid.length <= 128) return { tipo: 'jogador', uid: b.uid };
  throw new ErroDeGuerra('Escolha um adversário.');
}

export interface ResultadoDoAtaque {
  mensagem: string;
  venceu: boolean;
  pontos: number;
  ataquesRestantes: number;
  /** Para assistir de novo (`verReplayDaGuerra`). */
  replay: number;
}

export async function atacarNaGuerra(uid: string, alvoBruto: unknown, ip: string, agora = new Date()): Promise<ResultadoDoAtaque> {
  await exigirSistemaLigado(uid, 'guildas');
  const alvo = alvoDaGuerra(alvoBruto);
  if (alvo.tipo === 'jogador' && alvo.uid === uid) throw new ErroDeGuerra('Escolha um adversário.');
  if (faseDaGuerra(agora) !== 'batalha') throw new ErroDeGuerra('A batalha é só no sábado.', 409);
  const semana = semanaDaGuerra(agora);
  const marca = marcaDaRede(ip);
  const semente = gerarSementeCombate();
  return repositorio.executarTransacao('guerra:atacar', async (ctx) => {
    const eu = await carregarPersonagem(ctx, uid);
    const guilda = eu.guildaId ? await ctx.lerGuilda(eu.guildaId) : null;
    if (!guilda || !guilda.membros.some((m) => m.uid === uid)) throw new ErroDeGuerra('Você não está numa guilda.', 404);
    const minhaBruta = await inscricaoDaGuilda(ctx, semana, guilda.id);
    if (!minhaBruta) throw new ErroDeGuerra('Sua guilda não se inscreveu nesta semana.', 409);
    const t = territorioOuErro(minhaBruta.territorio);
    const gravar: { id: string; doc: DocDeGuerra }[] = [];
    const meuComMembros = comMembros(minhaBruta, guilda);
    let minha = meuComMembros.inscricao;
    if (!minha.membrosUids!.includes(uid)) throw new ErroDeGuerra('Você entrou na guilda depois do começo da batalha: lute na próxima semana.', 409);
    const usados = minha.ataquesPorMembro[uid] ?? 0;
    if (ataquesRestantes(usados) <= 0) throw new ErroDeGuerra(`Você já usou os ${ATAQUES_POR_MEMBRO} ataques da guerra.`, 409);

    // a minha ficha congelada (criada no primeiro ataque)
    const minhaFichaDoc = (await ctx.lerDocDeGuerra(idFicha(semana, uid))) as FichaCongelada | null;
    const minhaFicha: FichaCongelada = minhaFichaDoc ?? { tipo: 'ficha', semana, uid, guildaId: guilda.id, nome: eu.nome, nivel: eu.nivel, classeId: eu.classeId, avatarId: eu.avatarId, ficha: combatenteDoPersonagem(eu), em: agora.toISOString() };
    if (!minhaFichaDoc) gravar.push({ id: idFicha(semana, uid), doc: minhaFicha });

    let fichaB: Combatente;
    let avatarB: string;
    let nomeB: string;
    let chaveDoDefensor: string;
    let mesmaRede = false;
    let outra: Inscricao | null = null;
    let outraCriou = false;
    if (alvo.tipo === 'guarnicao') {
      fichaB = fichaDaGuarnicao(minhaFicha.ficha, t, alvo.indice);
      avatarB = minhaFicha.avatarId;
      nomeB = fichaB.nome;
      chaveDoDefensor = `g${alvo.indice}`;
    } else {
      // o alvo precisa estar numa guilda inscrita no MESMO Território (e não na minha)
      const doTerritorio = ((await ctx.listarDocsDeGuerra({ tipo: 'inscricao', semana, territorio: t.id, ativa: true })) as Inscricao[]).filter((i) => i.guildaId !== guilda.id);
      for (const i of doTerritorio) {
        const g = i.membrosUids ? null : await ctx.lerGuilda(i.guildaId);
        const c = comMembros(i, g);
        if (c.inscricao.membrosUids!.includes(alvo.uid)) {
          outra = c.inscricao;
          outraCriou = c.criou;
          break;
        }
      }
      if (!outra) throw new ErroDeGuerra('Esse jogador não está numa guilda inscrita no seu Território.', 409);
      const fichaDele = (await ctx.lerDocDeGuerra(idFicha(semana, alvo.uid))) as FichaCongelada | null;
      let dele = fichaDele;
      if (!dele) {
        const ele = await carregarPersonagem(ctx, alvo.uid, 'Esse adversário não existe mais.');
        if (ele.guildaId !== outra.guildaId) throw new ErroDeGuerra('Esse jogador saiu da guilda antes de a ficha dele ser guardada.', 409);
        dele = { tipo: 'ficha', semana, uid: alvo.uid, guildaId: outra.guildaId, nome: ele.nome, nivel: ele.nivel, classeId: ele.classeId, avatarId: ele.avatarId, ficha: combatenteDoPersonagem(ele), em: agora.toISOString() };
        gravar.push({ id: idFicha(semana, alvo.uid), doc: dele });
      }
      fichaB = dele.ficha;
      avatarB = dele.avatarId;
      nomeB = dele.nome;
      chaveDoDefensor = alvo.uid;
      // contra trapaça: vitória contra conta criada na mesma rede (nas últimas 24 horas) não conta ponto
      mesmaRede = !!marca && !!(await ctx.lerCadastrosDaRede(marca))?.contas.some((c) => c.uid === alvo.uid);
    }

    const combate: ResultadoCombatePvp = resolverCombatePvp(minhaFicha.ficha, fichaB, semente);
    const venceu = combate.vencedor === 'a';
    const pontos = mesmaRede ? 0 : pontosDoAtaque(venceu, combate.finalA.hp, combate.finalA.hpMax);
    const campo = alvo.tipo === 'guarnicao' ? 'melhorGuarnicao' : 'melhorJogadores';
    const antes = minha[campo][chaveDoDefensor] ?? 0;
    const depois = registrarAtaque(minha[campo], chaveDoDefensor, pontos);
    const ganho = (depois[chaveDoDefensor] ?? 0) - antes;
    minha = {
      ...minha,
      [campo]: depois,
      ataques: minha.ataques + 1,
      ataquesPorMembro: { ...minha.ataquesPorMembro, [uid]: usados + 1 },
      pontosPorMembro: { ...minha.pontosPorMembro, [uid]: (minha.pontosPorMembro[uid] ?? 0) + ganho },
    };
    ctx.gravarDocDeGuerra(idInscricao(semana, t.id, guilda.id), minha);
    if (outra && outraCriou) ctx.gravarDocDeGuerra(idInscricao(semana, t.id, outra.guildaId), outra);
    for (const g of gravar) ctx.gravarDocDeGuerra(g.id, g.doc);
    const guardado: ReplayGuardado = { semente, fichaA: minhaFicha.ficha, fichaB, avatarA: minhaFicha.avatarId, avatarB, vencedor: combate.vencedor, hpFinalA: combate.finalA.hp, hpFinalB: combate.finalB.hp };
    const replay: ReplayDaGuerra = { tipo: 'replay', semana, uid, atacante: minhaFicha.nome, defensor: nomeB, em: agora.toISOString(), resultado: guardado };
    ctx.gravarDocDeGuerra(idReplay(semana, uid, usados), replay);

    const restantes = ataquesRestantes(usados + 1);
    const quanto = pontos === 0 ? '0 ponto' : pontos === 1 ? '1 ponto' : '2 pontos';
    const nota = ganho < pontos && pontos > 0 ? ' (esse adversário já tinha dado tantos pontos: o melhor resultado vale)' : '';
    const texto = mesmaRede
      ? `Vitória contra ${nomeB}, mas de uma conta da mesma rede: não conta ponto.`
      : combate.vencedor === 'ninguem'
        ? `Empate com ${nomeB}: no PvP, os dois perdem (0 ponto).`
        : venceu
          ? `Você venceu ${nomeB}: ${quanto}${nota}.`
          : `${nomeB} venceu: 0 ponto.`;
    return { mensagem: `${texto} Ataques que sobram: ${restantes}.`, venceu, pontos, ataquesRestantes: restantes, replay: usados };
  });
}

export async function verReplayDaGuerra(uid: string, nBruto: unknown, agora = new Date()): Promise<{ combate: ResultadoCombatePvp; lados: { a: LadoNaTela; b: LadoNaTela }; em: string }> {
  const n = typeof nBruto === 'number' && Number.isInteger(nBruto) && nBruto >= 0 && nBruto < ATAQUES_POR_MEMBRO ? nBruto : -1;
  if (n < 0) throw new ErroDeGuerra('Esse ataque não existe.', 404);
  const semana = faseDaGuerra(agora) === 'resultado' || faseDaGuerra(agora) === 'batalha' ? semanaDaGuerra(agora) : semanaDoResultado(agora);
  const doc = (await repositorio.lerDocDeGuerra(idReplay(semana, uid, n))) as ReplayDaGuerra | null;
  const g = doc?.resultado;
  if (!doc || doc.uid !== uid || !g) throw new ErroDeGuerra('Esse ataque não está guardado.', 404);
  const combate = resolverCombatePvp(g.fichaA, g.fichaB, g.semente);
  if (combate.vencedor !== g.vencedor || combate.finalA.hp !== g.hpFinalA || combate.finalB.hp !== g.hpFinalB)
    throw new ErroDeGuerra('O combate mudou desde essa luta (ajuste de equilíbrio): o replay dela não está mais disponível.', 409);
  return { combate, lados: { a: ladoNaTela(g.fichaA, g.avatarA, combate.finalA.nome), b: ladoNaTela(g.fichaB, g.avatarB, combate.finalB.nome) }, em: doc.em };
}

// ---------------------------------------------------------------------------
// Resultado (domingo 0h): fecha por demanda
// ---------------------------------------------------------------------------

const placarDe = (i: Inscricao, membros: number): PlacarDaGuilda => ({
  guildaId: i.guildaId,
  pontosContraJogadores: somaDePontos(i.melhorJogadores),
  pontosContraGuarnicao: somaDePontos(i.melhorGuarnicao),
  membros,
  ataques: i.ataques,
  inscritaEm: i.inscritaEm,
});

/** Fecha o Território da semana (se ainda não fechou): grava o resultado, troca a guilda dona e o bônus dos membros. Idempotente. */
async function fecharNoContexto(ctx: ContextoTransacao, t: Territorio, semana: string, agora: Date): Promise<ResultadoFechado> {
  const jaFechado = (await ctx.lerDocDeGuerra(idResultado(semana, t.id))) as ResultadoFechado | null;
  if (jaFechado) return jaFechado;
  const inscricoes = (await ctx.listarDocsDeGuerra({ tipo: 'inscricao', semana, territorio: t.id, ativa: true })) as Inscricao[];
  const dono = (await ctx.lerDocDeGuerra(idDono(t.id))) as Dono | null;
  const donoAntigaGuilda = dono?.guildaId ? await ctx.lerGuilda(dono.guildaId) : null;
  const donoAnterior = donoAntigaGuilda && donoAntigaGuilda.territorio === t.id ? donoAntigaGuilda.id : null;
  // só valem as guildas que ainda existem
  const guildas = new Map<string, GuildaDocumento>();
  for (const i of inscricoes) {
    const g = await ctx.lerGuilda(i.guildaId);
    if (g) guildas.set(i.guildaId, g);
  }
  const validas = inscricoes.filter((i) => guildas.has(i.guildaId));
  const placares = validas.map((i) => placarDe(i, i.membrosUids?.length ?? guildas.get(i.guildaId)!.membros.length));
  const res = resultadoDoTerritorio(t, placares, donoAnterior);
  const nomeDe = (id: string) => validas.find((i) => i.guildaId === id)?.nome ?? '';
  const ordem: LinhaDoResultado[] = res.ordem.map((p, k) => ({ guildaId: p.guildaId, nome: nomeDe(p.guildaId), posicao: k + 1, pontosContraJogadores: p.pontosContraJogadores, pontosContraGuarnicao: p.pontosContraGuarnicao, membros: p.membros, ataques: p.ataques, nota: notaDoPlacar(p) }));
  const resultado: ResultadoFechado = { tipo: 'resultado', semana, territorio: t.id, fechadoEm: agora.toISOString(), ordem, donaDepois: res.donaDepois, mudou: res.mudou };

  if (res.mudou) {
    const nova = res.donaDepois ? guildas.get(res.donaDepois)! : null;
    // a guilda nova largava o outro Território que dominava (só se domina um)
    const outroId = nova?.territorio && nova.territorio !== t.id ? nova.territorio : null;
    const outroDono = outroId ? ((await ctx.lerDocDeGuerra(idDono(outroId))) as Dono | null) : null;
    const membrosAntigos = donoAntigaGuilda && donoAnterior ? donoAntigaGuilda.membros : [];
    const membrosNovos = nova ? nova.membros : [];
    const personagens = await Promise.all([...membrosAntigos, ...membrosNovos].map((m) => ctx.lerPersonagem(m.uid)));
    if (donoAntigaGuilda && donoAnterior) {
      const { territorio: _saiu, ...resto } = donoAntigaGuilda;
      ctx.gravarGuilda(resto);
    }
    if (nova) ctx.gravarGuilda({ ...nova, territorio: t.id });
    if (outroId && outroDono?.guildaId === nova?.id) ctx.gravarDocDeGuerra(idDono(outroId), { tipo: 'dono', territorio: outroId, guildaId: null, desde: semana } satisfies Dono);
    ctx.gravarDocDeGuerra(idDono(t.id), { tipo: 'dono', territorio: t.id, guildaId: nova?.id ?? null, desde: semana } satisfies Dono);
    // o bônus das lutas vive no personagem de cada membro: reescreve o dos dois lados
    const { territorio: _t, ...antigaSem } = donoAntigaGuilda ?? ({} as GuildaDocumento);
    const bonusAntigo = donoAntigaGuilda ? bonusDosMembrosDaGuilda(antigaSem) : undefined;
    const bonusNovo = nova ? bonusDosMembrosDaGuilda({ ...nova, territorio: t.id }) : undefined;
    for (const p of personagens) {
      if (!p) continue;
      if (nova && p.guildaId === nova.id) ctx.gravarPersonagem({ ...p, bonusDeGuilda: bonusNovo });
      else if (donoAntigaGuilda && donoAnterior && p.guildaId === donoAntigaGuilda.id) ctx.gravarPersonagem({ ...p, bonusDeGuilda: bonusAntigo });
    }
  }
  ctx.gravarDocDeGuerra(idResultado(semana, t.id), resultado);
  return resultado;
}

/** Fecha, se a semana já acabou (domingo 0h em diante) e ainda não foi fechada. */
async function garantirFechamento(t: Territorio, semana: string, agora: Date): Promise<ResultadoFechado | null> {
  const pronto = (await repositorio.lerDocDeGuerra(idResultado(semana, t.id))) as ResultadoFechado | null;
  if (pronto) return pronto;
  const inscritas = await repositorio.listarDocsDeGuerra({ tipo: 'inscricao', semana, territorio: t.id, ativa: true });
  if (!inscritas.length) return null;
  return repositorio.executarTransacao('guerra:fechar', (ctx) => fecharNoContexto(ctx, t, semana, agora));
}

// ---------------------------------------------------------------------------
// Resgate dos prêmios
// ---------------------------------------------------------------------------

export async function resgatarDaGuerra(uid: string, agora = new Date()): Promise<{ mensagem: string }> {
  await exigirSistemaLigado(uid, 'guildas');
  const semana = semanaDoResultado(agora);
  const char = await repositorio.lerPersonagem(uid);
  if (!char?.guildaId) throw new ErroDeGuerra('Você não está numa guilda.', 404);
  const minhaInsc = ((await repositorio.listarDocsDeGuerra({ tipo: 'inscricao', semana, guildaId: char.guildaId, ativa: true })) as Inscricao[])[0];
  if (!minhaInsc) throw new ErroDeGuerra('Sua guilda não disputou a última guerra.', 404);
  const t = territorioOuErro(minhaInsc.territorio);
  await garantirFechamento(t, semana, agora);
  const semente = gerarSementeCombate();
  return repositorio.executarTransacao('guerra:resgatar', async (ctx) => {
    let eu = await carregarPersonagem(ctx, uid);
    const guilda = eu.guildaId ? await ctx.lerGuilda(eu.guildaId) : null;
    if (!guilda || !guilda.membros.some((m) => m.uid === uid)) throw new ErroDeGuerra('Você não está numa guilda.', 404);
    const insc = await inscricaoDaGuilda(ctx, semana, guilda.id);
    if (!insc) throw new ErroDeGuerra('Sua guilda não disputou a última guerra.', 404);
    if ((insc.ataquesPorMembro[uid] ?? 0) < 1) throw new ErroDeGuerra('Só quem atacou pelo menos uma vez resgata o prêmio.', 409);
    if (insc.resgatados.includes(uid)) throw new ErroDeGuerra('Você já resgatou o prêmio dessa guerra.', 409);
    const resultado = await fecharNoContexto(ctx, t, semana, agora);
    const linha = resultado.ordem.find((l) => l.guildaId === guilda.id);
    if (!linha) throw new ErroDeGuerra('O resultado da sua guilda não foi encontrado.', 404);
    const premio: PremioDaGuerra = premioDaPosicao(t, linha.posicao);
    const motivo = `Guerra de guilda (${t.nome}, ${linha.posicao}º lugar)`;
    if (premio.ouro > 0) eu = alterarSaldoEm(ctx, eu, 'ouro', premio.ouro, motivo).character;
    // o melhor atacante da guilda: mais pontos feitos (empate: menos ataques; depois o uid)
    const melhor = Object.keys(insc.pontosPorMembro).sort((a, b) => (insc.pontosPorMembro[b] ?? 0) - (insc.pontosPorMembro[a] ?? 0) || (insc.ataquesPorMembro[a] ?? 0) - (insc.ataquesPorMembro[b] ?? 0) || a.localeCompare(b))[0];
    const souOMelhor = melhor === uid && (insc.pontosPorMembro[uid] ?? 0) > 0;
    if (souOMelhor) eu = alterarSaldoEm(ctx, eu, 'diamantes', DIAMANTES_DO_MELHOR_ATACANTE, `${motivo}: melhor atacante`).character;
    const novos: EmblemaItem[] = premio.bau ? [{ id: randomUUID(), tipo: escolherTipoDaRaridade(premio.bau, Math.abs(semente % 100)).id, estrelas: 1 }] : [];
    if (novos.length) salvarPersonagem(ctx, eu, { ouro: eu.ouro, diamantes: eu.diamantes, emblemasItens: [...(eu.emblemasItens ?? []), ...novos] });
    else salvarPersonagem(ctx, eu, { ouro: eu.ouro, diamantes: eu.diamantes });
    let xp = '';
    const entregue = insc.xpEntregue;
    if (!entregue) {
      ctx.gravarGuilda({ ...guilda, xp: guilda.xp + premio.xpGuilda });
      xp = ` A guilda ganhou ${premio.xpGuilda} de XP.`;
    }
    ctx.gravarDocDeGuerra(idInscricao(semana, t.id, guilda.id), { ...insc, resgatados: [...insc.resgatados, uid], xpEntregue: true });
    const dominio = resultado.donaDepois === guilda.id && resultado.mudou ? ` Sua guilda agora domina ${t.nome}!` : '';
    return { mensagem: `Sua guilda ficou em ${linha.posicao}º em ${t.nome}. Você recebeu ${premio.ouro} de ouro${premio.bau ? ' e um baú de emblema' : ''}${souOMelhor ? ` e ${DIAMANTES_DO_MELHOR_ATACANTE} Diamantes de melhor atacante` : ''}.${xp}${dominio}` };
  });
}

// ---------------------------------------------------------------------------
// A tela (leitura)
// ---------------------------------------------------------------------------

export interface TerritorioNaTela {
  id: string;
  nome: string;
  dificuldade: number;
  nivelDeGuilda: number;
  ramos: readonly string[];
  fracao: number;
  bau: string;
  dono: { guildaId: string; nome: string } | null;
  inscritas: number;
  podeDisputar: boolean;
}

export interface GuildaNoPlacar {
  guildaId: string;
  nome: string;
  pontosContraJogadores: number;
  pontosContraGuarnicao: number;
  membros: number;
  ataques: number;
  nota: number;
  minha: boolean;
}

export interface MembroAdversario {
  uid: string;
  nome: string;
  /** O melhor resultado que a minha guilda já tirou dele (0, 1 ou 2). */
  melhor: number;
}

export interface EstadoDaGuerra {
  fase: FaseDaGuerra;
  semana: string;
  /** Posso inscrever (Líder ou Oficial, na quarta). */
  podeInscrever: boolean;
  nivelDaGuilda: number | null;
  territorios: TerritorioNaTela[];
  minha: null | {
    territorio: string;
    inscritaEm: string;
    ataquesRestantes: number;
    ataquesUsados: number;
    placar: GuildaNoPlacar[];
    /** Só da quinta em diante: as guildas do Território e os membros delas. */
    adversarios: { guildaId: string; nome: string; membros: MembroAdversario[] }[];
    guarnicao: { indice: number; melhor: number }[];
    meusPontos: number;
  };
  /** O resultado da última guerra e o que falta resgatar. */
  ultimo: null | { semana: string; territorio: string; ordem: LinhaDoResultado[]; minhaPosicao: number | null; podeResgatar: boolean; jaResgatou: boolean; premio: PremioDaGuerra | null };
}

export async function estadoDaGuerra(uid: string, agora = new Date()): Promise<EstadoDaGuerra> {
  const fase = faseDaGuerra(agora);
  const semana = semanaDaGuerra(agora);
  const semanaResultado = semanaDoResultado(agora);
  const char = await repositorio.lerPersonagem(uid);
  const guildaDoJogador = char?.guildaId ? await repositorio.lerGuilda(char.guildaId) : null;
  const eMembro = !!guildaDoJogador?.membros.some((m) => m.uid === uid);
  const guilda = eMembro ? guildaDoJogador : null;
  const cargo = guilda?.membros.find((m) => m.uid === uid)?.cargo;
  const r = guilda ? await regras() : null;
  const nivel = guilda && r ? nivelDaGuilda(guilda.xp, r).nivel : null;

  // fecha o que já acabou e o de que a minha guilda participou
  const minhasInscricoesDoResultado = guilda ? ((await repositorio.listarDocsDeGuerra({ tipo: 'inscricao', semana: semanaResultado, guildaId: guilda.id, ativa: true })) as Inscricao[]) : [];
  if (minhasInscricoesDoResultado[0]) await garantirFechamento(territorioOuErro(minhasInscricoesDoResultado[0].territorio), semanaResultado, agora);

  const territorios: TerritorioNaTela[] = [];
  for (const t of TERRITORIOS) {
    const [dono, inscritas] = await Promise.all([repositorio.lerDocDeGuerra(idDono(t.id)) as Promise<Dono | null>, repositorio.listarDocsDeGuerra({ tipo: 'inscricao', semana, territorio: t.id, ativa: true })]);
    const g = dono?.guildaId ? await repositorio.lerGuilda(dono.guildaId) : null;
    territorios.push({
      id: t.id,
      nome: t.nome,
      dificuldade: t.dificuldade,
      nivelDeGuilda: Math.max(5, t.nivelDeGuilda),
      ramos: t.ramos,
      fracao: t.fracao,
      bau: t.bau,
      dono: g && g.territorio === t.id ? { guildaId: g.id, nome: g.nome } : null,
      inscritas: inscritas.length,
      podeDisputar: nivel != null && guildaPodeDisputar(t, nivel),
    });
  }

  let minha: EstadoDaGuerra['minha'] = null;
  const insc = guilda ? (((await repositorio.listarDocsDeGuerra({ tipo: 'inscricao', semana, guildaId: guilda.id, ativa: true })) as Inscricao[])[0] ?? null) : null;
  if (insc && guilda) {
    const t = territorioOuErro(insc.territorio);
    const todas = (await repositorio.listarDocsDeGuerra({ tipo: 'inscricao', semana, territorio: t.id, ativa: true })) as Inscricao[];
    const placar: GuildaNoPlacar[] = [];
    for (const i of todas) {
      const g = i.guildaId === guilda.id ? guilda : await repositorio.lerGuilda(i.guildaId);
      const p = placarDe(i, i.membrosUids?.length ?? g?.membros.length ?? 0);
      placar.push({ guildaId: i.guildaId, nome: i.nome, pontosContraJogadores: p.pontosContraJogadores, pontosContraGuarnicao: p.pontosContraGuarnicao, membros: p.membros, ataques: p.ataques, nota: notaDoPlacar(p), minha: i.guildaId === guilda.id });
    }
    placar.sort((a, b) => b.nota - a.nota || b.pontosContraJogadores + b.pontosContraGuarnicao - (a.pontosContraJogadores + a.pontosContraGuarnicao));
    const mostrarAdversarios = fase === 'preparacao' || fase === 'batalha' || fase === 'resultado';
    const adversarios: NonNullable<EstadoDaGuerra['minha']>['adversarios'] = [];
    if (mostrarAdversarios) {
      for (const i of todas.filter((x) => x.guildaId !== guilda.id)) {
        const g = await repositorio.lerGuilda(i.guildaId);
        const uids = i.membrosUids ?? g?.membros.map((m) => m.uid) ?? [];
        const nomes = new Map((g?.membros ?? []).map((m) => [m.uid, m.nome]));
        adversarios.push({ guildaId: i.guildaId, nome: i.nome, membros: uids.map((u) => ({ uid: u, nome: nomes.get(u) ?? 'Jogador', melhor: insc.melhorJogadores[u] ?? 0 })) });
      }
    }
    minha = {
      territorio: t.id,
      inscritaEm: insc.inscritaEm,
      ataquesRestantes: ataquesRestantes(insc.ataquesPorMembro[uid] ?? 0),
      ataquesUsados: insc.ataquesPorMembro[uid] ?? 0,
      placar,
      adversarios,
      guarnicao: Array.from({ length: DEFENSORES_DA_GUARNICAO }, (_, indice) => ({ indice, melhor: insc.melhorGuarnicao[`g${indice}`] ?? 0 })),
      meusPontos: insc.pontosPorMembro[uid] ?? 0,
    };
  }

  let ultimo: EstadoDaGuerra['ultimo'] = null;
  const insU = minhasInscricoesDoResultado[0];
  if (insU) {
    const t = territorioOuErro(insU.territorio);
    const res = (await repositorio.lerDocDeGuerra(idResultado(semanaResultado, t.id))) as ResultadoFechado | null;
    if (res) {
      const linha = res.ordem.find((l) => l.guildaId === insU.guildaId) ?? null;
      const atacou = (insU.ataquesPorMembro[uid] ?? 0) >= 1;
      const jaResgatou = insU.resgatados.includes(uid);
      ultimo = { semana: semanaResultado, territorio: t.id, ordem: res.ordem, minhaPosicao: linha?.posicao ?? null, podeResgatar: !!linha && atacou && !jaResgatou, jaResgatou, premio: linha ? premioDaPosicao(t, linha.posicao) : null };
    }
  }

  return { fase, semana, podeInscrever: fase === 'inscricao' && !!cargo && administraEntrada(cargo), nivelDaGuilda: nivel, territorios, minha, ultimo };
}
