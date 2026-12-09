import { resolverCombate, type ResultadoCombate } from '@/game/combat';
import { diaDeBrasilia } from '@/game/batalhaSangrenta';
import { criarSorteioDaSemente, type Sorteio } from '@/game/gemas';
import {
  comBencaos,
  MENSAGEM_DO_LABIRINTO,
  novaCorrida,
  passoDoLabirinto,
  type AcaoDoLabirinto,
  type EstadoDaCorrida,
  type RegistroDoLabirinto,
} from '@/game/labirinto';
import {
  CUSTO_DA_TENTATIVA_EXTRA,
  DEFINICOES_DO_LABIRINTO_MAP,
  ehDificuldadeDoLabirinto,
  MAXIMO_DE_EXTRAS_POR_DIA,
  NIVEL_DO_LABIRINTO,
  TENTATIVAS_GRATIS_POR_DIA,
  type DificuldadeDoLabirinto,
} from '@/rules/labirinto';
import type { MonsterDefinition } from '@/rules/monsters';
import { alterarSaldoEm, carregarPersonagem, combatenteDoPersonagem, salvarPersonagem, type CharacterDocument } from '@/server/characterService';
import { gerarSementeCombate } from '@/server/combateSemente';
import { repositorio } from '@/server/persistencia';
import { exigirSistemaLigado } from '@/server/sistemasLeitura';

/**
 * Labirinto das Raízes (Grau II). Cada ação do jogador é uma transação: o servidor sorteia o mapa pela semente do dia,
 * resolve as lutas com o combatente real e grava o HP, as bênçãos, os itens e a tentativa gasta. O cliente só escolhe a porta.
 */

export const ERROS_DE_REGRA_DO_LABIRINTO: ReadonlySet<string> = new Set(Object.values(MENSAGEM_DO_LABIRINTO));

export interface TentativasDoLabirinto {
  gratis: number;
  usadas: number;
  extrasCompradas: number;
  extrasPossiveis: number;
  custoDaExtra: number;
}

export interface RespostaDoLabirinto {
  character: CharacterDocument;
  corrida?: EstadoDaCorrida;
  tentativas: Record<DificuldadeDoLabirinto, TentativasDoLabirinto>;
  vencidas: DificuldadeDoLabirinto[];
  /** Se o personagem já pode entrar (Grau II e nível 31). A tela tranca as portas quando é false (ciclo de testes, 09/12/2026). */
  aberto: boolean;
  /** A luta do passo (para a tela mostrar o combate) e o que ela deu. */
  resultado?: ResultadoCombate;
  /** O monstro da luta do passo (escalado) e o HP com que o personagem entrou nela, para a tela animar o combate. */
  luta?: { monstro: MonsterDefinition; hpInicial: number; tipo: 'luta' | 'elite' | 'chefe'; andar: number };
  ganhosDoPasso?: Record<string, number>;
  mensagens: string[];
}

export interface OpcoesDoLabirinto {
  agora?: Date;
  sorteio?: Sorteio;
}

const DIFICULDADES: readonly DificuldadeDoLabirinto[] = ['normal', 'infernal'];

/** O registro do dia: se o dia mudou, as tentativas voltam (a corrida em andamento continua até o jogador terminar). */
function registroDoDia(c: CharacterDocument, agora: Date): RegistroDoLabirinto {
  const dia = diaDeBrasilia(agora);
  const r = c.labirinto;
  if (!r) return { dia, usadas: {}, extras: {}, vencidas: [] };
  if (r.dia === dia) return r;
  return { dia, usadas: {}, extras: {}, vencidas: r.vencidas ?? [], ...(r.melhor ? { melhor: r.melhor } : {}), ...(r.corrida && r.corrida.fase !== 'fim' ? { corrida: r.corrida } : {}) };
}

export function tentativasDoDia(r: RegistroDoLabirinto): Record<DificuldadeDoLabirinto, TentativasDoLabirinto> {
  const um = (d: DificuldadeDoLabirinto): TentativasDoLabirinto => ({
    gratis: TENTATIVAS_GRATIS_POR_DIA,
    usadas: r.usadas[d] ?? 0,
    extrasCompradas: r.extras[d] ?? 0,
    extrasPossiveis: MAXIMO_DE_EXTRAS_POR_DIA,
    custoDaExtra: CUSTO_DA_TENTATIVA_EXTRA,
  });
  return { normal: um('normal'), infernal: um('infernal') };
}

/** Grau II e nível 31: a mesma regra que iniciarLabirinto confere. */
export function labirintoAberto(c: Pick<CharacterDocument, 'grau' | 'nivel'>): boolean {
  return c.grau === 2 && c.nivel >= NIVEL_DO_LABIRINTO;
}

function resposta(character: CharacterDocument, r: RegistroDoLabirinto, extra: Partial<RespostaDoLabirinto> = {}): RespostaDoLabirinto {
  return { character, corrida: r.corrida, tentativas: tentativasDoDia(r), vencidas: r.vencidas, aberto: labirintoAberto(character), mensagens: [], ...extra };
}

/** O estado do Labirinto do jogador (leitura). */
export async function estadoDoLabirinto(uid: string, opcoes: OpcoesDoLabirinto = {}): Promise<RespostaDoLabirinto> {
  const agora = opcoes.agora ?? new Date();
  return repositorio.executarTransacao('labirinto:estado', async (ctx) => {
    const c = await carregarPersonagem(ctx, uid);
    return resposta(c, registroDoDia(c, agora));
  });
}

/** Começa uma corrida. Sem tentativa grátis, `comDiamantes` paga a extra (até o limite do dia). */
export async function iniciarLabirinto(uid: string, pedido: { dificuldade: unknown; comDiamantes?: unknown }, opcoes: OpcoesDoLabirinto = {}): Promise<RespostaDoLabirinto> {
  await exigirSistemaLigado(uid, 'labirinto');
  const agora = opcoes.agora ?? new Date();
  return repositorio.executarTransacao('labirinto:iniciar', async (ctx) => {
    let c = await carregarPersonagem(ctx, uid);
    if (!ehDificuldadeDoLabirinto(pedido.dificuldade)) throw new Error(MENSAGEM_DO_LABIRINTO.dificuldade);
    const dif = pedido.dificuldade;
    if (!labirintoAberto(c)) throw new Error(MENSAGEM_DO_LABIRINTO.nivel);
    const r = registroDoDia(c, agora);
    if (r.corrida && r.corrida.fase !== 'fim') throw new Error(MENSAGEM_DO_LABIRINTO.emAndamento);
    if (dif === 'infernal' && !r.vencidas.includes('normal')) throw new Error(MENSAGEM_DO_LABIRINTO.infernalBloqueado);

    const usadas = r.usadas[dif] ?? 0;
    const extras = r.extras[dif] ?? 0;
    let extrasAgora = extras;
    if (usadas >= TENTATIVAS_GRATIS_POR_DIA + extras) {
      if (pedido.comDiamantes !== true) throw new Error(MENSAGEM_DO_LABIRINTO.semTentativas);
      if (extras >= MAXIMO_DE_EXTRAS_POR_DIA) throw new Error(MENSAGEM_DO_LABIRINTO.limiteDeExtras);
      c = alterarSaldoEm(ctx, c, 'diamantes', -CUSTO_DA_TENTATIVA_EXTRA, `Labirinto: tentativa extra (${DEFINICOES_DO_LABIRINTO_MAP[dif].nome})`).character;
      extrasAgora = extras + 1;
    }
    const corrida = novaCorrida(dif, r.dia, c.hpMax);
    const registro: RegistroDoLabirinto = { ...r, usadas: { ...r.usadas, [dif]: usadas + 1 }, extras: { ...r.extras, [dif]: extrasAgora }, corrida };
    const character = salvarPersonagem(ctx, c, { labirinto: registro });
    return resposta(character, registro, { mensagens: [`${DEFINICOES_DO_LABIRINTO_MAP[dif].nome}: ${DEFINICOES_DO_LABIRINTO_MAP[dif].andares} andares. Boa sorte.`] });
  });
}

function sorteioDoServidor(opcoes: OpcoesDoLabirinto): Sorteio {
  return opcoes.sorteio ?? criarSorteioDaSemente(gerarSementeCombate());
}

/** Uma ação na corrida em andamento (porta, bênção, mercador ou desistir). `andar` evita o clique duplo agir no andar errado. */
export async function agirNoLabirinto(uid: string, pedido: { andar: unknown; acao: AcaoDoLabirinto }, opcoes: OpcoesDoLabirinto = {}): Promise<RespostaDoLabirinto> {
  await exigirSistemaLigado(uid, 'labirinto');
  const agora = opcoes.agora ?? new Date();
  return repositorio.executarTransacao('labirinto:agir', async (ctx) => {
    let c = await carregarPersonagem(ctx, uid);
    const r = registroDoDia(c, agora);
    const corrida = r.corrida;
    if (!corrida || corrida.fase === 'fim') throw new Error(MENSAGEM_DO_LABIRINTO.semCorrida);
    if (pedido.andar !== corrida.andar) throw new Error(MENSAGEM_DO_LABIRINTO.desatualizado);

    let resultado: ResultadoCombate | undefined;
    const passo = passoDoLabirinto(
      corrida,
      pedido.acao,
      (monstro, hpAtual, bencaos, seed) => {
        const combatente = comBencaos(structuredClone(combatenteDoPersonagem(c)), bencaos);
        combatente.hp = Math.min(hpAtual, combatente.hpMax);
        resultado = resolverCombate(combatente, monstro, seed);
        const venceu = resultado.vencedor === 'personagem';
        return { venceu, hpFinal: venceu ? resultado.personagemFinal.hp : 0 };
      },
      sorteioDoServidor(opcoes)
    );

    // itens ganhos no passo
    let inventario = c.inventario ?? {};
    if (Object.keys(passo.ganhosDoPasso).length > 0) {
      inventario = { ...inventario };
      for (const [id, q] of Object.entries(passo.ganhosDoPasso)) inventario[id] = (inventario[id] ?? 0) + q;
    }
    const venceuAgora = passo.estado.fase === 'fim' && passo.estado.resultado === 'vitoria';
    const vencidas = venceuAgora && !r.vencidas.includes(passo.estado.dificuldade) ? [...r.vencidas, passo.estado.dificuldade] : r.vencidas;
    const dif = passo.estado.dificuldade;
    const alcancado = venceuAgora ? DEFINICOES_DO_LABIRINTO_MAP[dif].andares : passo.estado.andar;
    const melhor = alcancado > (r.melhor?.[dif] ?? 0) ? { ...r.melhor, [dif]: alcancado } : r.melhor;
    const registro: RegistroDoLabirinto = { ...r, vencidas, ...(melhor ? { melhor } : {}), corrida: passo.estado };
    c = salvarPersonagem(ctx, c, { inventario, labirinto: registro });
    return resposta(c, registro, { resultado, luta: passo.luta ? { monstro: passo.luta.monstro, hpInicial: corrida.hp, tipo: passo.luta.tipo, andar: passo.luta.andar } : undefined, ganhosDoPasso: passo.ganhosDoPasso, mensagens: passo.mensagens });
  });
}

/** Confere o corpo vindo do cliente: só as formas conhecidas passam. */
export function acaoDoLabirintoValida(v: unknown): AcaoDoLabirinto | null {
  if (!v || typeof v !== 'object') return null;
  const a = v as Record<string, unknown>;
  const inteiro = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < 10;
  switch (a.tipo) {
    case 'porta': return inteiro(a.indice) ? { tipo: 'porta', indice: a.indice } : null;
    case 'bencao': return inteiro(a.indice) ? { tipo: 'bencao', indice: a.indice } : null;
    case 'comprar': return a.oferta === 'cura' || a.oferta === 'bencao' ? { tipo: 'comprar', oferta: a.oferta } : null;
    case 'recusar': case 'sair': case 'desistir': return { tipo: a.tipo };
    default: return null;
  }
}
