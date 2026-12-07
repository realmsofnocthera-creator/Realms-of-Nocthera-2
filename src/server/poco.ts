import { resolverCombate } from '@/game/combat';
import { diaDeBrasilia } from '@/game/batalhaSangrenta';
import {
  comCartasDoPoco,
  inimigoDoPoco,
  MENSAGEM_DO_POCO,
  modificadoresDoDia,
  novaCorridaDoPoco,
  passoDoPoco,
  registrarMelhorDoDia,
  type AcaoDoPoco,
  type EstadoDoPoco,
  type ModificadoresDoDia,
  type RegistroDoPoco,
} from '@/game/poco';
import type { ResultadoCombate } from '@/game/combat';
import type { MonsterDefinition } from '@/rules/monsters';
import { NIVEL_DO_POCO } from '@/rules/poco';
import { carregarPersonagem, combatenteDoPersonagem, salvarPersonagem, type CharacterDocument } from '@/server/characterService';
import { gerarSementeCombate } from '@/server/combateSemente';
import { repositorio } from '@/server/persistencia';
import { exigirSistemaLigado } from '@/server/sistemasLeitura';

/**
 * Poço sem Fundo (Grau II). Cada ação é uma transação: o servidor escolhe o inimigo pela semente do dia, resolve a luta com o
 * combatente real e as cartas da corrida, e grava o estado. O cliente só manda "lutar", a carta escolhida ou "desistir".
 * Tentativas ilimitadas; vale a melhor corrida do dia (o ranking e as caixas de runa vêm no lote seguinte).
 */

export const ERROS_DE_REGRA_DO_POCO: ReadonlySet<string> = new Set(Object.values(MENSAGEM_DO_POCO));

export interface RespostaDoPoco {
  character: CharacterDocument;
  dia: string;
  modificadores: ModificadoresDoDia;
  corrida?: EstadoDoPoco;
  /** O inimigo que vem a seguir (para a tela mostrar antes de lutar). */
  proximoInimigo?: MonsterDefinition;
  corridasHoje: number;
  melhorDoDia?: NonNullable<RegistroDoPoco['melhor']>;
  resultado?: ResultadoCombate;
  luta?: { monstro: MonsterDefinition; hpInicial: number; inimigo: number };
  mensagens: string[];
}

export interface OpcoesDoPoco {
  agora?: Date;
  /** Semente do combate (testes). */
  semente?: number;
}

/** O registro do dia: se o dia mudou, o melhor e as corridas zeram (a corrida em andamento continua até o jogador terminar). */
function registroDoDia(c: CharacterDocument, agora: Date): RegistroDoPoco {
  const dia = diaDeBrasilia(agora);
  const r = c.poco;
  if (!r) return { dia, corridas: 0 };
  if (r.dia === dia) return r;
  return { dia, corridas: 0, ...(r.corrida && r.corrida.fase !== 'fim' ? { corrida: r.corrida } : {}) };
}

function resposta(character: CharacterDocument, r: RegistroDoPoco, extra: Partial<RespostaDoPoco> = {}): RespostaDoPoco {
  const corrida = r.corrida;
  return {
    character,
    dia: r.dia,
    modificadores: modificadoresDoDia(r.dia),
    corrida,
    ...(corrida && corrida.fase === 'luta' ? { proximoInimigo: inimigoDoPoco(corrida.dia, corrida.inimigos) } : {}),
    corridasHoje: r.corridas,
    ...(r.melhor ? { melhorDoDia: r.melhor } : {}),
    mensagens: [],
    ...extra,
  };
}

function exigirGrauII(c: CharacterDocument): void {
  if (c.grau !== 2 || c.nivel < NIVEL_DO_POCO) throw new Error(MENSAGEM_DO_POCO.nivel);
}

/** O estado do Poço do jogador (leitura). */
export async function estadoDoPoco(uid: string, opcoes: OpcoesDoPoco = {}): Promise<RespostaDoPoco> {
  const agora = opcoes.agora ?? new Date();
  return repositorio.executarTransacao('poco:estado', async (ctx) => {
    const c = await carregarPersonagem(ctx, uid);
    return resposta(c, registroDoDia(c, agora));
  });
}

/** Começa uma corrida (sem limite de tentativas). */
export async function iniciarPoco(uid: string, opcoes: OpcoesDoPoco = {}): Promise<RespostaDoPoco> {
  await exigirSistemaLigado(uid, 'poco');
  const agora = opcoes.agora ?? new Date();
  return repositorio.executarTransacao('poco:iniciar', async (ctx) => {
    const c = await carregarPersonagem(ctx, uid);
    exigirGrauII(c);
    const r = registroDoDia(c, agora);
    if (r.corrida && r.corrida.fase !== 'fim') throw new Error(MENSAGEM_DO_POCO.emAndamento);
    const corrida = novaCorridaDoPoco(r.dia, combatenteDoPersonagem(c).hpMax);
    const registro: RegistroDoPoco = { ...r, corridas: r.corridas + 1, corrida };
    const character = salvarPersonagem(ctx, c, { poco: registro });
    return resposta(character, registro, { mensagens: ['Poço sem Fundo: derrote o máximo de inimigos nas rodadas que tem.'] });
  });
}

/** Uma ação na corrida em andamento. `inimigos` evita o clique duplo agir no passo errado. */
export async function agirNoPoco(uid: string, pedido: { inimigos: unknown; acao: AcaoDoPoco }, opcoes: OpcoesDoPoco = {}): Promise<RespostaDoPoco> {
  await exigirSistemaLigado(uid, 'poco');
  const agora = opcoes.agora ?? new Date();
  return repositorio.executarTransacao('poco:agir', async (ctx) => {
    const c = await carregarPersonagem(ctx, uid);
    const r = registroDoDia(c, agora);
    const corrida = r.corrida;
    if (!corrida || corrida.fase === 'fim') throw new Error(MENSAGEM_DO_POCO.semCorrida);
    if (pedido.inimigos !== corrida.inimigos) throw new Error(MENSAGEM_DO_POCO.desatualizado);

    let resultado: ResultadoCombate | undefined;
    const base = combatenteDoPersonagem(c);
    const passo = passoDoPoco(
      corrida,
      pedido.acao,
      (monstro, hpAtual, cartas, seed) => {
        const combatente = comCartasDoPoco(structuredClone(base), cartas);
        combatente.hp = Math.min(hpAtual, combatente.hpMax);
        resultado = resolverCombate(combatente, monstro, seed);
        const venceu = resultado.vencedor === 'personagem';
        return { venceu, hpFinal: venceu ? resultado.personagemFinal.hp : 0, rodadas: resultado.logTurnos.length };
      },
      opcoes.semente ?? gerarSementeCombate()
    );

    // A pontuação só conta no dia em que a corrida começou (o ranking daquele dia já pode ter fechado).
    const terminou = passo.estado.fase === 'fim';
    const melhor = terminou && passo.estado.dia === r.dia ? registrarMelhorDoDia(r, passo.estado, agora) : r.melhor;
    const registro: RegistroDoPoco = { ...r, ...(melhor ? { melhor } : {}), corrida: passo.estado };
    const character = salvarPersonagem(ctx, c, { poco: registro });
    return resposta(character, registro, { resultado, luta: passo.luta, mensagens: passo.mensagens });
  });
}

/** Confere o corpo vindo do cliente: só as formas conhecidas passam. */
export function acaoDoPocoValida(v: unknown): AcaoDoPoco | null {
  if (!v || typeof v !== 'object') return null;
  const a = v as Record<string, unknown>;
  switch (a.tipo) {
    case 'lutar': return { tipo: 'lutar' };
    case 'carta': return typeof a.indice === 'number' && Number.isInteger(a.indice) && a.indice >= 0 && a.indice < 3 ? { tipo: 'carta', indice: a.indice } : null;
    case 'desistir': return { tipo: 'desistir' };
    default: return null;
  }
}
