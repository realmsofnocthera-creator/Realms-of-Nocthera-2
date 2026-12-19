import { CENAS_DA_HISTORIA_MAP, HISTORIA_LIBERADA, capituloDaHistoria, romano } from '@/rules/historia';
import { ErroDaHistoria, MAXIMO_DE_USOS_GUARDADOS, MENSAGEM_DA_HISTORIA, type EstadoDaHistoria } from '@/game/historia/estado';
import { cenaDisponivel, executarCena, type CombateDaHistoria, type PassoDaCena, type RespostaDaCena } from '@/game/historia/cena';
import type { CharacterDocument } from '@/server/characterService';
import { visaoDaHistoria, type VisaoDaHistoria } from '@/game/historia/visao';
import { repositorio } from '@/server/persistencia';
import { resolverCombate } from '@/game/combat';
import { inimigoDaHistoria, sementeDaLuta } from '@/game/historia/luta';
import { combatenteDoPersonagem, getCharacterByUid } from '@/server/characterService';
import { exigirSistemaLigado } from '@/server/sistemasLeitura';

/**
 * Modo História no servidor (PLANO_DA_LORE 5.7, com o motor próprio). O navegador nunca recebe o estado: recebe o
 * mapa já resolvido e, durante a cena, só os passos que o jogador já alcançou. Ao fim, o servidor roda a cena de
 * novo a partir do estado salvo, confere o caminho e grava tudo numa transação (uma gravação por cena).
 */

export { ErroDaHistoria };
export const ERROS_DE_REGRA_DA_HISTORIA: ReadonlySet<string> = new Set(Object.values(MENSAGEM_DA_HISTORIA));
export const MENSAGEM_SEM_PERSONAGEM_NA_HISTORIA = 'Personagem não encontrado. Crie um personagem antes de começar a história.';
/** Sem personagem: as rotas respondem 404 (não 500). */
export class ErroSemPersonagemNaHistoria extends Error {}

export interface CenaNaTela {
  /** `ponto`: o ponto de interesse que abre a cena (a tela encadeia a cena seguinte no mesmo ponto). */
  cena: { id: string; titulo: string; fundo: string; capitulo: string; ponto: string };
  passos: PassoDaCena[];
  pendente: boolean;
  fim: boolean;
}

export interface RespostaDaConclusao {
  visao: VisaoDaHistoria;
  repetido: boolean;
  resumo: { titulo: string; lembram: string[]; capituloNovo?: { romano: string; titulo: string } };
}

/** Confere o formato das respostas vindas do navegador (o conteúdo é conferido pelo motor). */
export function respostasValidas(v: unknown): v is RespostaDaCena[] {
  const id = (x: unknown) => typeof x === 'string' && x.length > 0 && x.length <= 40;
  return Array.isArray(v) && v.length <= 60 && v.every((r) => id(r) || (Array.isArray(r) && r.length <= 12 && r.every(id)));
}

export function codigoDeConclusaoValido(v: unknown): v is string {
  return typeof v === 'string' && /^[A-Za-z0-9_-]{8,80}$/.test(v);
}

function cenaParaJogar(cenaId: string, estado: EstadoDaHistoria) {
  const cena = CENAS_DA_HISTORIA_MAP[cenaId];
  if (!cena) throw new ErroDaHistoria(MENSAGEM_DA_HISTORIA.cenaInexistente);
  if (cena.capitulo > HISTORIA_LIBERADA.capitulo || !cenaDisponivel(cena, estado)) throw new ErroDaHistoria(MENSAGEM_DA_HISTORIA.cenaIndisponivel);
  return cena;
}

export async function lerVisaoDaHistoria(uid: string): Promise<VisaoDaHistoria> {
  await exigirSistemaLigado(uid, 'historia');
  return visaoDaHistoria(await repositorio.lerHistoria(uid));
}

/** Roda a cena até a próxima decisão (sem gravar nada): o navegador mostra os passos e manda a resposta seguinte. */
export async function mostrarCenaDaHistoria(uid: string, cenaId: string, respostas: RespostaDaCena[]): Promise<CenaNaTela> {
  await exigirSistemaLigado(uid, 'historia');
  const estado = await repositorio.lerHistoria(uid);
  const cena = cenaParaJogar(cenaId, estado);
  const r = executarCena(cena, estado, respostas);
  const ultimo = r.passos[r.passos.length - 1];
  if (r.pendente && ultimo?.tipo === 'luta') {
    const personagem = await getCharacterByUid(uid);
    if (!personagem) throw new ErroSemPersonagemNaHistoria(MENSAGEM_SEM_PERSONAGEM_NA_HISTORIA);
    ultimo.combate = lutaDaHistoria(uid, cena.id, ultimo.id, ultimo.inimigo, personagem);
  }
  return {
    cena: { id: cena.id, titulo: cena.titulo, fundo: cena.fundo, capitulo: `Capítulo ${romano(cena.capitulo)}`, ponto: cena.ponto },
    passos: r.passos,
    pendente: r.pendente,
    fim: r.fim,
  };
}

/**
 * Resolve uma luta da história com o personagem real (vida cheia) contra o inimigo montado para o nível dele. Não dá
 * XP, ouro nem itens e não grava nada: o resultado só é tocado na arena (a cena segue igual na vitória e na derrota).
 */
export function lutaDaHistoria(uid: string, cenaId: string, lutaId: string, inimigo: string, personagem: CharacterDocument): CombateDaHistoria {
  const combatente = structuredClone(combatenteDoPersonagem(personagem));
  combatente.hp = combatente.hpMax;
  const monstro = inimigoDaHistoria(inimigo, personagem.nivel ?? 1);
  return { resultado: resolverCombate(combatente, monstro, sementeDaLuta(uid, cenaId, lutaId)), monstro, hpInicial: combatente.hpMax, personagem };
}

/** Conclui a cena: reexecuta, aplica os efeitos, marca como vista e grava. Repetir o mesmo código não aplica de novo. */
export async function concluirCenaDaHistoria(uid: string, cenaId: string, respostas: RespostaDaCena[], codigo: string): Promise<RespostaDaConclusao> {
  await exigirSistemaLigado(uid, 'historia');
  // a conclusão não lê o personagem: o estado da história é do uid, e a luta (que precisa dele) é resolvida ao mostrar
  return repositorio.executarTransacao('historiaConcluirCena', async (ctx) => {
    const estado = await ctx.lerHistoria(uid);
    const titulo = CENAS_DA_HISTORIA_MAP[cenaId]?.titulo ?? '';

    if (estado.usos.some((u) => u.codigo === codigo && u.cena === cenaId)) {
      return { visao: visaoDaHistoria(estado), repetido: true, resumo: { titulo, lembram: [] } };
    }

    const cena = cenaParaJogar(cenaId, estado);
    const r = executarCena(cena, estado, respostas);
    if (!r.fim) throw new ErroDaHistoria(MENSAGEM_DA_HISTORIA.cenaIncompleta);

    const novo: EstadoDaHistoria = {
      ...r.estado,
      vistas: [...r.estado.vistas, cena.id],
      usos: [...r.estado.usos, { codigo, cena: cena.id }].slice(-MAXIMO_DE_USOS_GUARDADOS),
    };
    ctx.gravarHistoria(uid, novo);

    const lembram = [...new Set(r.passos.flatMap((p) => (p.tipo === 'escolha' ? p.lembram ?? [] : [])))];
    const cap = novo.capitulo > estado.capitulo ? capituloDaHistoria(novo.capitulo) : undefined;
    return {
      visao: visaoDaHistoria(novo),
      repetido: false,
      resumo: { titulo: cena.titulo, lembram, ...(cap ? { capituloNovo: { romano: romano(cap.n), titulo: cap.titulo } } : {}) },
    };
  });
}
