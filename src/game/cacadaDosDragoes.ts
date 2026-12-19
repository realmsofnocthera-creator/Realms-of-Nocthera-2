import { MONSTROS_CACADA } from '@/rules/cacada';
import type { RaridadeArma } from '@/rules/armas';
import type { HabilidadeMonstro, MonsterDefinition } from '@/rules/monsters';
import type { Elemento } from '@/rules/elements';
import {
  BASE_DA_6_ESTRELAS,
  BONUS_DA_FURIA_POR_RODADA,
  CHANCE_DE_MATERIAL,
  CUSTO_DA_ENTRADA,
  DIFICULDADE_DO_DRAGAO_MAP,
  DRAGOES_MAP,
  ENTRADAS_COMPRAVEIS_POR_DIA,
  ENTRADAS_GRATIS_POR_DIA,
  GARANTIA_DO_DIVINO,
  GARANTIA_DO_MITICO,
  LIMITE_DA_TROCA_POR_DIA,
  MULTIPLICADOR_DA_PRIMEIRA_DO_DIA,
  PERCENTUAL_DE_XP,
  PRECO_DA_TROCA,
  QUANTIDADE_POR_SORTEIO,
  RARIDADES_DO_DRAGAO,
  TIPOS_DE_MATERIAL,
  idDoMaterialDoDragao,
  type EstrelaDoDragao,
  type IdDoDragao,
} from '@/rules/cacadaDosDragoes';
import { diaDeBrasilia } from '@/game/batalhaSangrenta';

/**
 * Caçadas dos Dragões: as regras puras (o dragão como monstro, as recompensas de uma vitória, as Entradas e a Troca).
 * O servidor (`src/server/cacadaDosDragoes.ts`) guarda o estado e roda a luta; nada daqui depende do relógio (recebe `agora`).
 */

// ───────────────────────── O dragão como monstro ─────────────────────────

/** Fraquezas e resistências de cada dragão (elementos). */
const FRAQUEZAS: Readonly<Record<IdDoDragao, readonly Elemento[]>> = { kaldrun: ['sombrio', 'relampago'], 'devorador-de-essencia': ['sagrado', 'gelo'] };
const RESISTENCIAS: Readonly<Record<IdDoDragao, readonly Elemento[]>> = { kaldrun: ['sagrado', 'terra'], 'devorador-de-essencia': ['sombrio', 'fogo'] };

/** As habilidades de cada dragão que o motor atual já entende, por estrela de abertura. As ⚙ (Escamas, Devorar, Despertar, Coro, Juramento, Banquete) entram com o motor novo. */
function habilidadesDoDragao(id: IdDoDragao, estrela: EstrelaDoDragao): HabilidadeMonstro[] {
  const lista: HabilidadeMonstro[] = [];
  if (id === 'kaldrun') {
    if (estrela >= 7) lista.push({ aCada: 5, acoes: [{ nome: 'Sopro Sagrado', efeito: { percentualDano: 220, elemento: 'sagrado' } }] });
    if (estrela >= 9) lista.push({ aCada: 6, acoes: [{ nome: 'Tremor do Ancião', efeito: { percentualDano: 160, elemento: 'terra', statusForcadosNoAlvo: ['sangramento'] } }] });
  } else {
    lista.push({ aCada: 1, acoes: [{ nome: 'Mordida Rubra', efeito: { percentualDano: 100, elemento: 'sombrio', curaPercentualDanoCausado: 15 } }] });
    if (estrela >= 9) lista.push({ aCada: 5, acoes: [{ nome: 'Chama Sombria', efeito: { numeroGolpes: 3, percentualDano: 80, elemento: 'fogo', statusForcadosNoAlvo: ['maldicao'] } }] });
  }
  return lista;
}

/** XP de referência: o do monstro mais forte de nível parecido com o mínimo da estrela (a vitória dá 2,5% disso, proposta). */
function xpDaEstrela(estrela: number): number {
  const nivel = DIFICULDADE_DO_DRAGAO_MAP[estrela]?.nivelMinimo;
  const candidatos = MONSTROS_CACADA.filter((m) => m.nivel === nivel || m.nivel === (nivel ?? 0) + 1);
  return candidatos.reduce((maior, m) => Math.max(maior, m.xpConcedido), 0) || 1;
}

/** O dragão de uma dificuldade como `MonsterDefinition`: vida, ataque, DEF e resistência da curva (índice 100 = a 6★). */
export function monstroDoDragao(id: IdDoDragao, estrela: EstrelaDoDragao): MonsterDefinition {
  const dif = DIFICULDADE_DO_DRAGAO_MAP[estrela];
  const def = DRAGOES_MAP[id];
  const hp = Math.round((BASE_DA_6_ESTRELAS.hp * dif.indiceVida) / 100);
  const forca = Math.round((BASE_DA_6_ESTRELAS.forca * dif.indiceAtaque) / 100);
  const mitigacao = Math.round((BASE_DA_6_ESTRELAS.mitigacao * dif.indiceDefesa) / 100);
  const mods: Partial<Record<Elemento, number>> = {};
  for (const e of FRAQUEZAS[id]) mods[e] = 40;
  for (const e of RESISTENCIAS[id]) mods[e] = -dif.resistenciaPercentual;
  const nivel = dif.nivelMinimo;
  const [e1, e2] = def.elementos as Elemento[];
  return {
    id: `dragao-${id}-${estrela}`,
    nome: id === 'kaldrun' ? 'Kaldrun, o Protetor' : 'O Devorador de Essência',
    nivel,
    hp,
    mitigacao,
    blindado: id === 'kaldrun',
    chefe: true,
    categoriaCorporal: 'escamoso',
    atributos: { vigor: 20 + estrela * 2, sorte: 0, forca, vitalidade: 10, arcano: 0, inteligencia: 0, agilidade: 10 + estrela },
    xpConcedido: Math.round((xpDaEstrela(estrela) * PERCENTUAL_DE_XP) / 100),
    ouroConcedido: { min: dif.ouro, max: dif.ouro },
    modificadoresElementais: mods,
    elementoAtaque: e1,
    elementoAlternado: e2,
    efeitosAplicados: [def.efeitoQueCausa],
    habilidades: habilidadesDoDragao(id, estrela),
    enfurecido: true,
    ...(id === 'kaldrun' ? { sobreescudoInicial: Math.round(hp * 0.2) } : {}),
    passivas: {
      furiaPorDemora: { limite: dif.limiteDaFuria, percentualPorRodada: BONUS_DA_FURIA_POR_RODADA },
      ...(id === 'devorador-de-essencia' && estrela >= 7 ? { bonusDanoACada: { rodadas: 1, percentual: 3, limitePercentual: 45 } } : {}),
    },
  };
}

// ───────────────────────── Recompensas de uma vitória ─────────────────────────

export interface ContadoresDeGarantia {
  semMitico: number;
  semDivino: number;
}

export interface MaterialSorteado {
  materialId: string;
  quantidade: number;
  raridade: RaridadeArma;
}

export interface RecompensaDaVitoria {
  materiais: MaterialSorteado[];
  fragmentos: number;
  ouro: number;
  contadores: ContadoresDeGarantia;
  /** Quais raridades saíram pela garantia (para mostrar no resultado). */
  garantidos: RaridadeArma[];
}

const inteiro = (min: number, max: number, a: number) => min + Math.min(max - min, Math.floor(a * (max - min + 1)));

/**
 * Sorteia os materiais de uma vitória: cada raridade à parte (o Comum é garantido), com a Sorte do caçador somada (em pontos percentuais),
 * a quantidade da faixa e um dos 3 materiais da raridade. A garantia (pity) vale na 11★/12★ para o Mítico e na 12★ para o Divino.
 */
export function sortearRecompensaDaVitoria(
  dragao: IdDoDragao,
  estrela: EstrelaDoDragao,
  aleatorio: () => number,
  contadores: ContadoresDeGarantia,
  opcoes: { primeiraDoDia?: boolean; bonusDeSortePontos?: number } = {}
): RecompensaDaVitoria {
  const chances = CHANCE_DE_MATERIAL[estrela];
  const garantiaMitico = estrela >= GARANTIA_DO_MITICO.estrelaMinima;
  const garantiaDivino = estrela >= GARANTIA_DO_DIVINO.estrelaMinima;
  const forcaMitico = garantiaMitico && contadores.semMitico + 1 >= GARANTIA_DO_MITICO.vitorias;
  const forcaDivino = garantiaDivino && contadores.semDivino + 1 >= GARANTIA_DO_DIVINO.vitorias;
  const garantidos: RaridadeArma[] = [];
  const materiais: MaterialSorteado[] = [];
  let saiuMitico = false;
  let saiuDivino = false;

  for (const raridade of RARIDADES_DO_DRAGAO) {
    const chance = raridade === 'comum' ? 100 : chances[raridade] + (opcoes.bonusDeSortePontos ?? 0);
    const sorteou = aleatorio() * 100 < chance;
    const garantido = (raridade === 'mitico' && forcaMitico) || (raridade === 'divino' && forcaDivino);
    // o tipo e a quantidade são sorteados sempre, para a sequência do sorteio não depender do resultado
    const tipo = TIPOS_DE_MATERIAL[Math.min(2, Math.floor(aleatorio() * 3))];
    const [min, max] = QUANTIDADE_POR_SORTEIO[raridade];
    const quantidade = inteiro(min, max, aleatorio());
    if (!sorteou && !garantido) continue;
    if (garantido && !sorteou) garantidos.push(raridade);
    if (raridade === 'mitico') saiuMitico = true;
    if (raridade === 'divino') saiuDivino = true;
    materiais.push({ materialId: idDoMaterialDoDragao(dragao, raridade, tipo), quantidade, raridade });
  }

  const dif = DIFICULDADE_DO_DRAGAO_MAP[estrela];
  return {
    materiais,
    fragmentos: dif.fragmentos * (opcoes.primeiraDoDia ? MULTIPLICADOR_DA_PRIMEIRA_DO_DIA : 1),
    ouro: dif.ouro,
    contadores: {
      semMitico: garantiaMitico ? (saiuMitico ? 0 : contadores.semMitico + 1) : contadores.semMitico,
      semDivino: garantiaDivino ? (saiuDivino ? 0 : contadores.semDivino + 1) : contadores.semDivino,
    },
    garantidos,
  };
}

// ───────────────────────── Entradas ─────────────────────────

/** O que o personagem guarda dos Dragões (um documento só, como o Labirinto). */
export interface RegistroDosDragoes {
  /** Dia (Brasília) das Entradas gratuitas e quantas já foram usadas nele. */
  dia: string;
  gratisUsadas: number;
  /** Entradas compradas que ainda não foram usadas (não vencem) e quantas foram compradas no dia. */
  compradas: number;
  compradasNoDia: number;
  /** Dificuldades já vencidas (primeira vitória paga), por dragão. */
  vencidas: Partial<Record<IdDoDragao, number[]>>;
  /** Dificuldades em que a Varredura já está liberada (venceu com mais de 50% de vida), por dragão. */
  varredura: Partial<Record<IdDoDragao, number[]>>;
  /** Garantia: vitórias sem Mítico e sem Divino, por dragão. */
  garantia: Partial<Record<IdDoDragao, ContadoresDeGarantia>>;
  /** Dia (Brasília) da última vitória: a primeira do dia dá Fragmentos em dobro. */
  diaDaUltimaVitoria?: string;
  /** Troca de materiais: o dia e quantas unidades já foram trocadas nele. */
  trocaDia?: string;
  trocadasNoDia?: number;
  /** Vitórias totais (para o painel). */
  vitorias: number;
}

export function novoRegistroDosDragoes(agora: Date): RegistroDosDragoes {
  return { dia: diaDeBrasilia(agora), gratisUsadas: 0, compradas: 0, compradasNoDia: 0, vencidas: {}, varredura: {}, garantia: {}, vitorias: 0 };
}

/** O registro "do dia": ao virar o dia as Entradas gratuitas e o limite de compra voltam. */
export function registroDoDia(r: RegistroDosDragoes | undefined, agora: Date): RegistroDosDragoes {
  const hoje = diaDeBrasilia(agora);
  const base = r ?? novoRegistroDosDragoes(agora);
  if (base.dia === hoje) return base;
  return { ...base, dia: hoje, gratisUsadas: 0, compradasNoDia: 0 };
}

export const entradasGratisRestantes = (r: RegistroDosDragoes) => Math.max(0, ENTRADAS_GRATIS_POR_DIA - r.gratisUsadas);
export const totalDeEntradas = (r: RegistroDosDragoes) => entradasGratisRestantes(r) + r.compradas;
export const entradasQuePodeComprarHoje = (r: RegistroDosDragoes) => Math.max(0, ENTRADAS_COMPRAVEIS_POR_DIA - r.compradasNoDia);

export type ResultadoDeEntradas = { ok: true; registro: RegistroDosDragoes } | { ok: false; mensagem: string };

/** Gasta `n` Entradas: primeiro as gratuitas do dia, depois as compradas. */
export function gastarEntradas(r: RegistroDosDragoes, n: number): ResultadoDeEntradas {
  if (!Number.isInteger(n) || n < 1) return { ok: false, mensagem: 'Quantidade de Entradas inválida.' };
  if (totalDeEntradas(r) < n) return { ok: false, mensagem: 'Você não tem Entradas suficientes. As gratuitas voltam à meia-noite (Brasília).' };
  const gratis = Math.min(n, entradasGratisRestantes(r));
  return { ok: true, registro: { ...r, gratisUsadas: r.gratisUsadas + gratis, compradas: r.compradas - (n - gratis) } };
}

/** Compra `n` Entradas (o custo em Diamantes o servidor cobra): até 30 por dia. */
export function comprarEntradas(r: RegistroDosDragoes, n: number): ResultadoDeEntradas & { custo?: number } {
  if (!Number.isInteger(n) || n < 1) return { ok: false, mensagem: 'Quantidade de Entradas inválida.' };
  if (n > entradasQuePodeComprarHoje(r)) return { ok: false, mensagem: `Você só pode comprar mais ${entradasQuePodeComprarHoje(r)} Entradas hoje.` };
  return { ok: true, registro: { ...r, compradas: r.compradas + n, compradasNoDia: r.compradasNoDia + n }, custo: n * CUSTO_DA_ENTRADA };
}

// ───────────────────────── Troca de materiais ─────────────────────────

export function trocadasHoje(r: RegistroDosDragoes, agora: Date): number {
  return r.trocaDia === diaDeBrasilia(agora) ? r.trocadasNoDia ?? 0 : 0;
}

/** Troca Fragmentos por materiais de Comum a Épico (Lendário, Mítico e Divino não se compram). Devolve o custo em Fragmentos. */
export function planejarTroca(r: RegistroDosDragoes, raridade: RaridadeArma, quantidade: number, agora: Date): { ok: true; custo: number } | { ok: false; mensagem: string } {
  const preco = PRECO_DA_TROCA[raridade];
  if (preco === undefined) return { ok: false, mensagem: 'Este material não pode ser comprado com Fragmentos.' };
  if (!Number.isInteger(quantidade) || quantidade < 1) return { ok: false, mensagem: 'Quantidade inválida.' };
  if (trocadasHoje(r, agora) + quantidade > LIMITE_DA_TROCA_POR_DIA) return { ok: false, mensagem: `Limite da Troca: ${LIMITE_DA_TROCA_POR_DIA} unidades por dia.` };
  return { ok: true, custo: preco * quantidade };
}
