import { criarSorteioDaSemente, type Sorteio } from '@/game/gemas';
import { ELEMENTOS, type Elemento } from '@/rules/elements';
import type { MonsterDefinition } from '@/rules/monsters';
import { BONUS_ELEMENTAL_DO_DIA, ONUS_ELEMENTAL_DO_DIA, CARTAS_DO_POCO, CARTAS_NA_OFERTA, CRESCIMENTO_POR_INIMIGO, ESCALA_DO_PRIMEIRO, RODADAS_DO_FOLEGO, RODADAS_DO_POCO, type IdDaCartaDoPoco } from '@/rules/poco';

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

/** O que as cartas somam na ficha (ids dos bônus de gema, que o motor já aplica). `folego` e `segunda-chance` são da corrida. */
export function bonusDasCartas(cartas: readonly IdDaCartaDoPoco[], classeId: string): Record<string, number> {
  const fisica = FISICAS.has(classeId);
  const soma: Record<string, number> = {};
  const mais = (id: string, v: number) => (soma[id] = (soma[id] ?? 0) + v);
  for (const c of cartas) {
    switch (c) {
      case 'furia': mais(fisica ? 'dano-fisico' : 'dano-magico', 30); break;
      case 'olho-de-aguia': mais('chance-de-critico', 30); break;
      case 'golpe-letal': mais('dano-critico', 40); break;
      case 'perfuracao': mais(fisica ? 'penetracao-de-defesa' : 'penetracao-de-resistencia-magica', 15); break;
      case 'vitalidade': mais('hp-maximo-pct', 25); break;
      case 'couraca': mais('reducao-de-dano-fisico', 15); mais('reducao-de-dano-magico', 15); break;
      case 'sede': mais('roubo-de-vida', 5); break;
      case 'escudo-vivo': mais('sobreescudo-no-comeco-da-luta', 10); break;
      case 'eco-elemental': mais('dano-elemental', 30); break;
      case 'pressa': mais('agilidade-pct', 10); break;
      default: break;
    }
  }
  return soma;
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
