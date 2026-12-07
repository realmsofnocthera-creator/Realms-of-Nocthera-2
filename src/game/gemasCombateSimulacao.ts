import { resolverCombate, type Combatente } from '@/game/combat';
import { HABILIDADES_ARMADURA_NO_MOTOR } from '@/game/combate/habilidadesArmaduraCombate';
import { ehHabilidadeOuBonusDeGemaNoMotor } from '@/game/combate/gemasCombate';
import { aplicarBonusDeGemasNaFicha, calcularFichaEquipamento, aplicarEquipamentoAosAtributos, mitigacaoDoEquipamento, type EquipamentoPersonagem } from '@/game/equipamento';
import { calcularHpMax } from '@/game';
import type { ArmaPersonagem } from '@/game/forja';
import type { ArmaduraPersonagem } from '@/game/armaduraForja';
import { ARMAS_BASE } from '@/rules/armasCatalogo';
import { PECAS_ARMADURA, PECAS_ARMADURA_MAP } from '@/rules/armadurasCatalogo';
import { FAIXA_SORTEIO_ARMADURA } from '@/rules/armaduras';
import { criarSorteioDaSemente, sortearSecundarios, pesosDosValoresDaFaixa, valoresDaFaixa } from '@/game/gemas';
import { totalDeEncaixes } from '@/game/gemasSimulacao';
import { PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR, BONUS_DE_GEMA_MAP } from '@/rules/gemas';
import { ATTRIBUTES, type Attributes } from '@/rules/attributes';
import { GAME_CONFIG } from '@/rules/config';
import type { MonsterDefinition } from '@/rules/monsters';

/**
 * Simulação de combate das Gemas (03/12/2026, proposta a confirmar): o personagem de nível 60 com o equipamento do
 * golden master luta contra os monstros do Grau II sem gema, com 11 gemas Divinas na média e no pico dos bônus.
 * Só para o relatório `docs/GEMAS_BALANCEAMENTO.md`: não entra no jogo.
 */

export type Cenario = 'semGemas' | 'sorteioMedio' | 'buildNaMedia' | 'buildNoPico';

const ZERO: Attributes = { vigor: 0, sorte: 0, forca: 0, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 };
/** Distribuição de pontos por classe (a do golden master), escalada para os 190 pontos do nível 60. */
const PESOS: Record<string, Partial<Attributes>> = {
  barbaro: { vigor: 30, forca: 45, vitalidade: 20, agilidade: 10, sorte: 5 },
  cavaleiro: { vigor: 30, forca: 30, vitalidade: 35, agilidade: 10, sorte: 5 },
  feiticeiro: { vigor: 25, inteligencia: 45, arcano: 25, agilidade: 10, sorte: 5 },
  bandido: { vigor: 20, forca: 35, agilidade: 35, sorte: 15 },
  profeta: { vigor: 30, inteligencia: 35, arcano: 15, vitalidade: 20, sorte: 5 },
  samurai: { vigor: 25, forca: 40, agilidade: 25, sorte: 10, vitalidade: 10 },
};
const FISICAS = new Set(['barbaro', 'cavaleiro', 'bandido', 'samurai']);

/** Os 5 melhores bônus da classe (um por encaixe de gema): ofensivo para quem causa dano, defensivo para o tanque. */
export function buildDaClasse(classeId: string): string[] {
  if (classeId === 'cavaleiro')
    return ['mitigacao', 'reducao-de-dano-fisico', 'reducao-de-dano-magico', 'dano-final', 'regeneracao-por-rodada'];
  return FISICAS.has(classeId)
    ? ['dano-final', 'dano-critico', 'dano-fisico', 'penetracao-de-defesa', 'forca-pontos']
    : ['dano-final', 'dano-critico', 'dano-magico', 'penetracao-de-resistencia-magica', 'inteligencia-pontos'];
}

function somasDeBonus(classeId: string, cenario: Cenario, semente: number): Record<string, number> {
  const soma: Record<string, number> = {};
  const encaixes = totalDeEncaixes('divino');
  if (cenario === 'semGemas') return soma;
  const sorteio = criarSorteioDaSemente(semente);
  for (let g = 0; g < encaixes; g++) {
    if (cenario === 'sorteioMedio') {
      for (const s of sortearSecundarios('divino', 5, sorteio)) soma[s.bonusId] = (soma[s.bonusId] ?? 0) + s.valor;
    } else {
      for (const id of buildDaClasse(classeId)) {
        const b = BONUS_DE_GEMA_MAP[id];
        let valor = b.pico;
        if (cenario === 'buildNaMedia') {
          const v = valoresDaFaixa(b, 'divino');
          const p = pesosDosValoresDaFaixa(v.length);
          valor = v.reduce((a, x, i) => a + x * p[i], 0) / p.reduce((a, x) => a + x, 0);
        }
        soma[id] = (soma[id] ?? 0) + valor;
      }
    }
  }
  return soma;
}

export type Equipamento = 'mitico10' | 'divino12';
const CONJUNTO: Record<Equipamento, { monstroId: string; raridade: 'mitico' | 'divino' }> = {
  mitico10: { monstroId: 'gravoskar', raridade: 'mitico' },
  divino12: { monstroId: 'seraphyel', raridade: 'divino' },
};
/** Pontos do atributo sorteado: meio da faixa da peça; arma Mítica 125 (faixa 101–150) e Divina 175 (proposta). */
const PONTOS_DA_ARMA: Record<'mitico' | 'divino', number> = { mitico: 125, divino: 175 };

export function equipamentoDaSimulacao(classeId: string, tipo: Equipamento) {
  const { monstroId, raridade } = CONJUNTO[tipo];
  const faixa = FAIXA_SORTEIO_ARMADURA[raridade];
  const armaduras: ArmaduraPersonagem[] = PECAS_ARMADURA.filter((p) => p.monstroId === monstroId && p.raridade === raridade).map((p) => ({
    id: `a-${p.id}`,
    pecaId: p.id,
    atributo: 'vigor',
    pontos: Math.round((faixa.min + faixa.max) / 2),
    reforjas: 0,
    xp: 10000,
    criadaEm: '2026-12-03',
  }));
  const bases = ARMAS_BASE.filter((a) => a.monstroId === monstroId && a.raridade === raridade).sort((a, b) => b.posicao - a.posicao);
  const fisica = FISICAS.has(classeId);
  const categoria = fisica ? (classeId === 'cavaleiro' ? 'espadaEscudo' : classeId === 'bandido' ? 'lanca' : classeId === 'samurai' ? 'katana' : 'espadaGrande') : classeId === 'feiticeiro' ? 'cajado' : 'grimorio';
  const arma: ArmaPersonagem = {
    id: 'arma-sim',
    baseId: bases[0].id,
    categoria,
    atributo: fisica ? 'forca' : 'inteligencia',
    pontos: PONTOS_DA_ARMA[raridade],
    reforjas: 0,
    criadaEm: '2026-12-03',
  };
  const equipamento: EquipamentoPersonagem = {
    armaId: arma.id,
    armadura: Object.fromEntries(armaduras.map((a) => [PECAS_ARMADURA_MAP[a.pecaId].espaco, a.id])),
  };
  return { equipamento, armas: [arma], armaduras };
}

/** Os 190 pontos do nível 60 distribuídos pelos pesos da classe. */
export function pontosBaseDaClasse(classeId: string): Attributes {
  const pesos = PESOS[classeId];
  const totalPesos = Object.values(pesos).reduce((a, v) => a + (v ?? 0), 0);
  const base: Attributes = { ...ZERO };
  for (const a of ATTRIBUTES) base[a] = Math.round(((pesos[a] ?? 0) / totalPesos) * (10 + 3 * 60));
  return base;
}

/** Os bônus das 11 gemas Divinas do build da classe, todos no pico. */
export function somasDeBonusNoPico(classeId: string): Record<string, number> {
  return somasDeBonus(classeId, 'buildNoPico', 1);
}

/** O combatente de nível 60 com o equipamento real do conjunto e as gemas somadas do cenário. */
export function combatenteComGemas(classeId: string, cenario: Cenario, semente: number, tipo: Equipamento = 'divino12', extras?: Record<string, number>): Combatente {
  const pesos = PESOS[classeId];
  const totalPesos = Object.values(pesos).reduce((a, v) => a + (v ?? 0), 0);
  const pontos = 10 + 3 * 60;
  const base: Attributes = { ...ZERO };
  for (const a of ATTRIBUTES) base[a] = Math.round(((pesos[a] ?? 0) / totalPesos) * pontos);
  const eq = equipamentoDaSimulacao(classeId, tipo);
  const ficha = calcularFichaEquipamento(eq.equipamento, eq.armas, eq.armaduras);
  for (const [id, v] of Object.entries(somasDeBonus(classeId, cenario, semente))) ficha.habilidades[PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR + id] = v;
  for (const [id, v] of Object.entries(extras ?? {})) ficha.habilidades[PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR + id] = (ficha.habilidades[PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR + id] ?? 0) + v;
  aplicarBonusDeGemasNaFicha(ficha);
  const atributos = aplicarEquipamentoAosAtributos(base, ficha);
  const hpMax = Math.floor(((calcularHpMax(base.vigor, { classeId, nivel: 60 }) + ficha.hpExtra) * (100 + ficha.hpPercentual)) / 100);
  const escudo = base.vitalidade * 2;
  const extra = Math.ceil((hpMax * (ficha.sobreescudoInicialPercentual ?? 0)) / 100) + Math.ceil((escudo * (ficha.sobreescudoMaximoPercentual ?? 0)) / 100);
  const arma = ficha.arma;
  const noMotor = Object.fromEntries(Object.entries(ficha.habilidades).filter(([id]) => HABILIDADES_ARMADURA_NO_MOTOR.has(id) || ehHabilidadeOuBonusDeGemaNoMotor(id)));
  return {
    nome: `${classeId}-${cenario}`,
    hp: hpMax,
    hpMax,
    sobreescudo: escudo + extra,
    atributos,
    racaId: 'humano',
    classeId,
    nivel: 60,
    ouro: 0,
    mitigacao: mitigacaoDoEquipamento(ficha),
    ...(arma?.subtipoFisico ? { tipoDanoFisico: arma.subtipoFisico } : {}),
    equipamento: {
      bonusDanoFisicoPercentual: ficha.percentuais.danoFisico,
      bonusDanoMagicoPercentual: ficha.percentuais.danoMagico,
      bonusChanceCriticoPontos: ficha.percentuais.chanceCritico,
      bonusChanceEfeitosPontos: ficha.percentuais.chanceEfeitos,
      statusArma: arma?.status ?? [],
      elementosArma: arma?.elementos ?? [],
      habilidadesArmadura: noMotor,
      sobreescudoMaximo: escudo + extra,
    },
  };
}

export interface LinhaDeLuta {
  classeId: string;
  monstroId: string;
  cenario: Cenario;
  vitorias: number;
  lutas: number;
  rodadasMedias: number;
  hpRestantePct: number;
}

export function simularLutas(classes: readonly string[], monstros: readonly MonsterDefinition[], cenarios: readonly Cenario[], sementes: number, tipo: Equipamento = 'divino12'): LinhaDeLuta[] {
  const linhas: LinhaDeLuta[] = [];
  for (const classeId of classes)
    for (const m of monstros)
      for (const cenario of cenarios) {
        let v = 0, rod = 0, hp = 0;
        for (let s = 0; s < sementes; s++) {
          const c = combatenteComGemas(classeId, cenario, 1000 + (cenario === 'sorteioMedio' ? s : 0), tipo);
          const r = resolverCombate(c, m, 77 + s * 13);
          if (r.vencedor === 'personagem') v++;
          rod += r.logTurnos.length;
          hp += r.personagemFinal.hp / r.personagemFinal.hpMax;
        }
        linhas.push({ classeId, monstroId: m.id, cenario, vitorias: v, lutas: sementes, rodadasMedias: rod / sementes, hpRestantePct: (hp / sementes) * 100 });
      }
  return linhas;
}
