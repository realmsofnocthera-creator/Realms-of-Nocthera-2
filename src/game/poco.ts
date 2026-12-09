import type { Combatente } from '@/game/combat';
import type { EquipamentoCombate } from '@/game/combate/equipamentoCombate';
import { criarSorteioDaSemente, type Sorteio } from '@/game/gemas';
import { escalarMonstro, monstrosPorEstrela } from '@/game/labirinto';
import { VIDA_DA_SEGUNDA_CHANCE_PERCENTUAL, CARTAS_MAXIMAS } from '@/rules/poco';
import { PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR } from '@/rules/gemas';
import { ELEMENTOS, type Elemento } from '@/rules/elements';
import type { MonsterDefinition } from '@/rules/monsters';
import { CARTAS_DO_POCO_MAP, ESCUDO_VIVO_PERCENTUAL, FURIA_PERCENTUAL, OLHO_DE_AGUIA_PONTOS, PRESSA_PERCENTUAL, VITALIDADE_PERCENTUAL, BONUS_ELEMENTAL_DO_DIA, ONUS_ELEMENTAL_DO_DIA, CARTAS_DO_POCO, CARTAS_NA_OFERTA, CRESCIMENTO_POR_INIMIGO, ESCALA_DO_PRIMEIRO, RODADAS_DO_FOLEGO, RODADAS_DO_POCO, type IdDaCartaDoPoco } from '@/rules/poco';

/** Funções puras do Poço sem Fundo (lote D1). A corrida no servidor e o ranking vêm nos lotes seguintes. */

/** Multiplicador de vida e ataque do inimigo número `n` (0 é o primeiro). */
export function escalaDoInimigo(n: number, crescimento: number = CRESCIMENTO_POR_INIMIGO, primeiro: number = ESCALA_DO_PRIMEIRO): number {
  return primeiro * Math.pow(1 + crescimento, Math.max(0, n));
}

/** A oferta: 3 cartas diferentes sorteadas entre as 12. */
export function sortearOfertaDeCartas(sorteio: Sorteio): IdDaCartaDoPoco[] {
  const ids = CARTAS_DO_POCO.map((c) => c.id);
  const oferta: IdDaCartaDoPoco[] = [];
  while (oferta.length < CARTAS_NA_OFERTA) {
    const i = Math.floor(sorteio() * ids.length);
    oferta.push(ids.splice(i, 1)[0]);
  }
  return oferta;
}

export function rodadasDoOrcamento(cartas: readonly IdDaCartaDoPoco[], base: number = RODADAS_DO_POCO): number {
  return base + RODADAS_DO_FOLEGO * cartas.filter((c) => c === 'folego').length;
}

const FISICAS = new Set(['barbaro', 'cavaleiro', 'bandido', 'samurai']);

const SEM_BONUS: EquipamentoCombate = {
  bonusDanoFisicoPercentual: 0,
  bonusDanoMagicoPercentual: 0,
  bonusChanceCriticoPontos: 0,
  bonusChanceEfeitosPontos: 0,
  statusArma: [],
  elementosArma: [],
};

const conta = (cartas: readonly IdDaCartaDoPoco[], id: IdDaCartaDoPoco) => cartas.filter((c) => c === id).length;

/** O HP máximo com as cartas de Vitalidade (+25% do HP base cada). */
export function hpMaxComCartas(hpMaxBase: number, cartas: readonly IdDaCartaDoPoco[]): number {
  return Math.round(hpMaxBase * (1 + (VITALIDADE_PERCENTUAL / 100) * conta(cartas, 'vitalidade')));
}

/**
 * O combatente com as cartas da corrida. `hpMax` e o Sobreescudo já saem com as cartas; o HP atual é do chamador (a corrida).
 * `folego` e `segunda-chance` são da corrida e não mexem na ficha. Usa só os ganchos que o motor já aplica.
 */
export function comCartasDoPoco(combatente: Combatente, cartas: readonly IdDaCartaDoPoco[]): Combatente {
  if (cartas.length === 0) return combatente;
  const fisica = FISICAS.has(combatente.classeId ?? '');
  const habilidades: Record<string, number> = { ...(combatente.equipamento?.habilidadesArmadura ?? {}) };
  const mais = (id: string, v: number) => (habilidades[PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR + id] = (habilidades[PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR + id] ?? 0) + v);
  const base = combatente.equipamento ?? SEM_BONUS;
  const n = (id: IdDaCartaDoPoco) => conta(cartas, id);

  mais('dano-critico', 40 * n('golpe-letal'));
  mais(fisica ? 'penetracao-de-defesa' : 'penetracao-de-resistencia-magica', 15 * n('perfuracao'));
  mais('reducao-de-dano-fisico', 15 * n('couraca'));
  mais('reducao-de-dano-magico', 15 * n('couraca'));
  mais('roubo-de-vida', 5 * n('sede'));
  mais('dano-elemental', 30 * n('eco-elemental'));
  for (const k of Object.keys(habilidades)) if (habilidades[k] === 0) delete habilidades[k];

  const hpMax = hpMaxComCartas(combatente.hpMax, cartas);
  const escudoExtra = Math.ceil((hpMax * ESCUDO_VIVO_PERCENTUAL * n('escudo-vivo')) / 100);
  return {
    ...combatente,
    hpMax,
    hp: Math.min(combatente.hp, hpMax),
    sobreescudo: combatente.sobreescudo + escudoExtra,
    atributos: { ...combatente.atributos, agilidade: Math.round(combatente.atributos.agilidade * (1 + (PRESSA_PERCENTUAL / 100) * n('pressa'))) },
    equipamento: {
      ...base,
      bonusDanoFisicoPercentual: base.bonusDanoFisicoPercentual + (fisica ? FURIA_PERCENTUAL * n('furia') : 0),
      bonusDanoMagicoPercentual: base.bonusDanoMagicoPercentual + (fisica ? 0 : FURIA_PERCENTUAL * n('furia')),
      bonusChanceCriticoPontos: base.bonusChanceCriticoPontos + OLHO_DE_AGUIA_PONTOS * n('olho-de-aguia'),
      habilidadesArmadura: habilidades,
      ...(base.sobreescudoMaximo !== undefined ? { sobreescudoMaximo: base.sobreescudoMaximo + escudoExtra } : {}),
    },
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// Bônus e ônus do dia (iguais para todos, mudam à 0h de Brasília)

export interface ModificadoresDoDia {
  dia: string;
  /** O elemento que causa mais dano hoje (ex.: +30% de dano elétrico). */
  bonus: { elemento: Elemento; percentual: number };
  /** O elemento que causa menos dano hoje (ex.: −40% de dano sombrio). Sempre outro elemento. */
  onus: { elemento: Elemento; percentual: number };
}

function sementeDoDia(dia: string): number {
  let h = 2166136261;
  for (let i = 0; i < dia.length; i++) h = Math.imul(h ^ dia.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** O sorteio do dia (`dia` = "AAAA-MM-DD" de Brasília, de `diaDeBrasilia`): o mesmo dia dá sempre o mesmo resultado. */
export function modificadoresDoDia(dia: string): ModificadoresDoDia {
  const sorteio = criarSorteioDaSemente(sementeDoDia(dia));
  const elementos = [...ELEMENTOS];
  const bonus = elementos.splice(Math.floor(sorteio() * elementos.length), 1)[0];
  const onus = elementos[Math.floor(sorteio() * elementos.length)];
  return {
    dia,
    bonus: { elemento: bonus, percentual: BONUS_ELEMENTAL_DO_DIA[Math.floor(sorteio() * BONUS_ELEMENTAL_DO_DIA.length)] },
    onus: { elemento: onus, percentual: ONUS_ELEMENTAL_DO_DIA[Math.floor(sorteio() * ONUS_ELEMENTAL_DO_DIA.length)] },
  };
}

/**
 * O monstro com o bônus e o ônus do dia: o dano do jogador no elemento do bônus sobe (fraqueza a mais) e no elemento do ônus
 * cai (resistência a mais). Usa os modificadores elementais que o motor já aplica; o motor não muda.
 */
export function comModificadoresDoDia(monstro: MonsterDefinition, mod: ModificadoresDoDia): MonsterDefinition {
  const m = { ...(monstro.modificadoresElementais ?? {}) };
  m[mod.bonus.elemento] = (m[mod.bonus.elemento] ?? 0) + mod.bonus.percentual;
  m[mod.onus.elemento] = (m[mod.onus.elemento] ?? 0) - mod.onus.percentual;
  return { ...monstro, modificadoresElementais: m };
}

// ---------------------------------------------------------------------------------------------------------------------
// A corrida (máquina de estados pura: o servidor passa quem luta)

export const MENSAGEM_DO_POCO = {
  nivel: 'O Poço sem Fundo abre no nível 31 (Grau II).',
  emAndamento: 'Você já está numa corrida do Poço. Termine ou desista dela.',
  semCorrida: 'Você não está numa corrida do Poço.',
  acaoInvalida: 'Ação inválida neste momento do Poço.',
  desatualizado: 'A corrida mudou. Atualize a tela.',
} as const;

export type AcaoDoPoco = { tipo: 'lutar' } | { tipo: 'carta'; indice: number } | { tipo: 'desistir' };

export interface EstadoDoPoco {
  dia: string;
  /** `luta`: o próximo inimigo espera; `carta`: o jogador escolhe 1 das 3; `fim`: acabou. */
  fase: 'luta' | 'carta' | 'fim';
  /** Inimigos derrotados (é a pontuação). */
  inimigos: number;
  rodadasUsadas: number;
  hp: number;
  hpMaxBase: number;
  cartas: IdDaCartaDoPoco[];
  /** As 3 cartas ofertadas (só na fase `carta`). */
  oferta: IdDaCartaDoPoco[];
  reviveu: boolean;
  motivo?: 'derrota' | 'rodadas' | 'desistiu';
  /**
   * Quantas rodadas durou a luta que encerrou a corrida (derrota ou orçamento estourado), só para o resumo do fim: `rodadasUsadas` é o
   * desempate do ranking e só conta as lutas vencidas (BUG-POCO-01).
   */
  rodadasDaUltimaLuta?: number;
}

/** O melhor resultado do dia e as corridas feitas. O ranking (lote seguinte) lê o `melhor`. */
export interface RegistroDoPoco {
  dia: string;
  corridas: number;
  melhor?: { inimigos: number; rodadas: number; em: string };
  corrida?: EstadoDoPoco;
}

export interface ResultadoDaLutaDoPoco {
  venceu: boolean;
  hpFinal: number;
  rodadas: number;
}

export type LutadorDoPoco = (monstro: MonsterDefinition, hpAtual: number, cartas: readonly IdDaCartaDoPoco[], seed: number) => ResultadoDaLutaDoPoco;

export function novaCorridaDoPoco(dia: string, hpMaxBase: number): EstadoDoPoco {
  return { dia, fase: 'luta', inimigos: 0, rodadasUsadas: 0, hp: hpMaxBase, hpMaxBase, cartas: [], oferta: [], reviveu: false };
}

/** O inimigo número `n` do dia: o mesmo para todos (semente do dia), com a escala crescente e o bônus e ônus do dia. */
export function inimigoDoPoco(dia: string, n: number): MonsterDefinition {
  const sorteio = criarSorteioDaSemente(sementeDoDia(dia) + n * 7919);
  const pool = monstrosPorEstrela(10, 12);
  const base = pool[Math.floor(sorteio() * pool.length)];
  return comModificadoresDoDia(escalarMonstro(base, escalaDoInimigo(n), false), modificadoresDoDia(dia));
}

/** A oferta depois do inimigo `n`: fixa pela semente do dia, então sair e voltar (ou recomeçar) não troca as 3 cartas. */
export function ofertaDoInimigo(dia: string, n: number): IdDaCartaDoPoco[] {
  return sortearOfertaDeCartas(criarSorteioDaSemente(sementeDoDia(dia) * 31 + n * 104729 + 17));
}

export interface PassoDoPoco {
  estado: EstadoDoPoco;
  /** A luta do passo (a tela anima o combate). */
  luta?: { monstro: MonsterDefinition; hpInicial: number; inimigo: number };
  mensagens: string[];
}

export function passoDoPoco(estado: EstadoDoPoco, acao: AcaoDoPoco, lutar: LutadorDoPoco, seed: number): PassoDoPoco {
  if (estado.fase === 'fim') throw new Error(MENSAGEM_DO_POCO.semCorrida);
  if (acao.tipo === 'desistir') return { estado: { ...estado, fase: 'fim', oferta: [], motivo: 'desistiu' }, mensagens: ['Você desistiu da corrida.'] };

  if (estado.fase === 'carta') {
    if (acao.tipo !== 'carta' || !Number.isInteger(acao.indice) || acao.indice < 0 || acao.indice >= estado.oferta.length) throw new Error(MENSAGEM_DO_POCO.acaoInvalida);
    const carta = estado.oferta[acao.indice];
    const cartas = [...estado.cartas, carta];
    const ganhoDeVida = hpMaxComCartas(estado.hpMaxBase, cartas) - hpMaxComCartas(estado.hpMaxBase, estado.cartas);
    return { estado: { ...estado, fase: 'luta', oferta: [], cartas, hp: estado.hp + ganhoDeVida }, mensagens: [`Carta escolhida: ${CARTAS_DO_POCO_MAP[carta].nome}.`] };
  }

  if (acao.tipo !== 'lutar') throw new Error(MENSAGEM_DO_POCO.acaoInvalida);
  const n = estado.inimigos;
  const monstro = inimigoDoPoco(estado.dia, n);
  let hpInicial = estado.hp;
  let r = lutar(monstro, hpInicial, estado.cartas, seed);
  let rodadasDaLuta = r.rodadas;
  let reviveu = estado.reviveu;
  const mensagens: string[] = [];
  if (!r.venceu && estado.cartas.includes('segunda-chance') && !reviveu) {
    reviveu = true;
    hpInicial = Math.max(1, Math.round((hpMaxComCartas(estado.hpMaxBase, estado.cartas) * VIDA_DA_SEGUNDA_CHANCE_PERCENTUAL) / 100));
    r = lutar(monstro, hpInicial, estado.cartas, seed + 7);
    rodadasDaLuta += r.rodadas;
    mensagens.push('Segunda Chance: você voltou com 30% do HP.');
  }
  const luta = { monstro, hpInicial, inimigo: n };
  if (!r.venceu) return { estado: { ...estado, reviveu, hp: 0, fase: 'fim', motivo: 'derrota', rodadasDaUltimaLuta: rodadasDaLuta }, luta, mensagens: [...mensagens, `Você caiu depois de ${n} inimigos.`] };
  if (estado.rodadasUsadas + r.rodadas > rodadasDoOrcamento(estado.cartas)) {
    return { estado: { ...estado, reviveu, fase: 'fim', motivo: 'rodadas', rodadasDaUltimaLuta: rodadasDaLuta }, luta, mensagens: [...mensagens, `As rodadas acabaram depois de ${n} inimigos.`] };
  }
  const proximo: EstadoDoPoco = { ...estado, reviveu, hp: r.hpFinal, inimigos: n + 1, rodadasUsadas: estado.rodadasUsadas + r.rodadas };
  if (estado.cartas.length >= CARTAS_MAXIMAS) return { estado: proximo, luta, mensagens: [...mensagens, `Inimigo ${n + 1} derrotado.`] };
  return { estado: { ...proximo, fase: 'carta', oferta: ofertaDoInimigo(estado.dia, n) }, luta, mensagens: [...mensagens, `Inimigo ${n + 1} derrotado. Escolha uma carta.`] };
}

/** O registro do dia depois de uma corrida: guarda a melhor (mais inimigos; empate, menos rodadas; empate, quem chegou primeiro). */
export function registrarMelhorDoDia(registro: RegistroDoPoco, estado: EstadoDoPoco, agora: Date): RegistroDoPoco['melhor'] {
  const atual = registro.melhor;
  const melhorou = !atual || estado.inimigos > atual.inimigos || (estado.inimigos === atual.inimigos && estado.rodadasUsadas < atual.rodadas);
  return melhorou ? { inimigos: estado.inimigos, rodadas: estado.rodadasUsadas, em: agora.toISOString() } : atual;
}
