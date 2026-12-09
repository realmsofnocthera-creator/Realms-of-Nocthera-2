import { aplicarAfixos, type AfixoId } from '@/rules/afixos';
import type { Elemento } from '@/rules/elements';
import type { MonsterDefinition } from '@/rules/monsters';
import {
  resolverCombate,
  type Combatente,
  type OpcoesResolverCombate,
  type ResultadoCombate,
} from './combat';
import type { EquipamentoCombate } from './combate/equipamentoCombate';

/**
 * Modificadores de luta (Fundação do Grau 2): regras extras de uma luta que vêm do MODO, não da ficha. Servem aos
 * afixos dos Monstros Abissais, à regra de cada Portal Dimensional e às restrições do Salão das Memórias.
 *
 * Tudo aqui é uma TRANSFORMAÇÃO PURA da ficha, do monstro e das opções ANTES da luta: o motor de combate não é
 * tocado, então sem modificadores a luta é idêntica à de sempre (o golden master garante). Modificadores que
 * precisam de gancho dentro do motor (sem cura, Barreira, Ultimate proibida, Espelhado, Vampírico) entram junto
 * com o modo que os usa, cada um com o golden master verde.
 */
export interface PercentuaisPorLado {
  /** Em % sobre o dano que o personagem causa (negativo reduz). */
  personagem?: number;
  /** Em % sobre o dano que o monstro causa. */
  monstro?: number;
}

export interface ModificadoresDeLuta {
  /** Afixos do monstro, aplicados na ordem. */
  afixos?: readonly AfixoId[];
  /** Agilidade dos DOIS lados, em % (−30 = cai 30%). Muda a iniciativa e o que depende de Agilidade. */
  agilidadePercentual?: number;
  /** Dano físico causado por cada lado, em %. */
  danoFisicoPercentual?: PercentuaisPorLado;
  /** Dano mágico causado por cada lado, em %. */
  danoMagicoPercentual?: PercentuaisPorLado;
  /** Ninguém acerta crítico. */
  semCriticos?: boolean;
  /** Elementos do golpe do monstro: 1 fixo ou 2 que se alternam a cada rodada. */
  elementosDoMonstro?: readonly [Elemento] | readonly [Elemento, Elemento];
}

export interface LutaPreparada {
  personagem: Combatente;
  monstro: MonsterDefinition;
  opcoes: OpcoesResolverCombate | undefined;
}

/** Nunca devolve negativo: o atributo vai a zero, não abaixo. */
function escalar(valor: number, percentual: number): number {
  return Math.max(0, Math.round((valor * (100 + percentual)) / 100));
}

const SEM_BONUS: EquipamentoCombate = {
  bonusDanoFisicoPercentual: 0,
  bonusDanoMagicoPercentual: 0,
  bonusChanceCriticoPontos: 0,
  bonusChanceEfeitosPontos: 0,
  statusArma: [],
  elementosArma: [],
};

const SEM_CRITICO = () => Number.MAX_SAFE_INTEGER;

function vazio(m: ModificadoresDeLuta | undefined): boolean {
  if (!m) return true;
  return (
    !(m.afixos && m.afixos.length > 0) &&
    !m.agilidadePercentual &&
    !m.danoFisicoPercentual &&
    !m.danoMagicoPercentual &&
    !m.semCriticos &&
    !m.elementosDoMonstro
  );
}

/**
 * A ficha, o monstro e as opções com os modificadores aplicados. Sem modificadores devolve os MESMOS objetos
 * (nenhuma cópia), o que prova que o caminho antigo não muda.
 */
export function prepararLuta(
  personagem: Combatente,
  monstro: MonsterDefinition,
  modificadores?: ModificadoresDeLuta,
  opcoes?: OpcoesResolverCombate
): LutaPreparada {
  if (vazio(modificadores)) return { personagem, monstro, opcoes };
  const mod = modificadores as ModificadoresDeLuta;

  let m: MonsterDefinition = aplicarAfixos(monstro, mod.afixos);
  let p: Combatente = personagem;

  if (mod.elementosDoMonstro) {
    const [primeiro, segundo] = mod.elementosDoMonstro;
    const { elementoAlternado: _antigo, ...semAlternado } = m;
    void _antigo;
    m = { ...semAlternado, elementoAtaque: primeiro, ...(segundo ? { elementoAlternado: segundo } : {}) };
  }

  if (mod.agilidadePercentual) {
    const pct = mod.agilidadePercentual;
    p = { ...p, atributos: { ...p.atributos, agilidade: escalar(p.atributos.agilidade, pct) } };
    m = { ...m, atributos: { ...m.atributos, agilidade: escalar(m.atributos.agilidade, pct) } };
  }

  // Dano do personagem: soma na regra 1.2.2 (o bônus do equipamento). Dano do monstro: escala o atributo de dano.
  const fisico = mod.danoFisicoPercentual;
  const magico = mod.danoMagicoPercentual;
  if (fisico?.personagem || magico?.personagem) {
    const base = p.equipamento ?? SEM_BONUS;
    p = {
      ...p,
      equipamento: {
        ...base,
        bonusDanoFisicoPercentual: base.bonusDanoFisicoPercentual + (fisico?.personagem ?? 0),
        bonusDanoMagicoPercentual: base.bonusDanoMagicoPercentual + (magico?.personagem ?? 0),
      },
    };
  }
  if (fisico?.monstro || magico?.monstro) {
    m = {
      ...m,
      atributos: {
        ...m.atributos,
        forca: escalar(m.atributos.forca, fisico?.monstro ?? 0),
        inteligencia: escalar(m.atributos.inteligencia, magico?.monstro ?? 0),
        arcano: escalar(m.atributos.arcano, magico?.monstro ?? 0),
      },
    };
  }

  const opcoesFinais: OpcoesResolverCombate | undefined = mod.semCriticos ? { ...opcoes, rngCritico: SEM_CRITICO } : opcoes;
  return { personagem: p, monstro: m, opcoes: opcoesFinais };
}

/** `resolverCombate` com modificadores. Sem eles, é exatamente `resolverCombate`. */
export function resolverCombateComModificadores(
  personagem: Combatente,
  monstro: MonsterDefinition,
  semente: number,
  modificadores?: ModificadoresDeLuta,
  opcoes?: OpcoesResolverCombate
): ResultadoCombate {
  const l = prepararLuta(personagem, monstro, modificadores, opcoes);
  return resolverCombate(l.personagem, l.monstro, semente, l.opcoes);
}
