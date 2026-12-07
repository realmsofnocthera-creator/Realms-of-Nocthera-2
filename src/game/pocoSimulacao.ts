import { resolverCombate } from '@/game/combat';
import { combatenteComGemas, type Cenario, type Equipamento } from '@/game/gemasCombateSimulacao';
import { comCartasDoPoco, novaCorridaDoPoco, passoDoPoco } from '@/game/poco';
import type { IdDaCartaDoPoco } from '@/rules/poco';

/**
 * Simulação de balanço do Poço sem Fundo (07/12/2026, proposta a confirmar). Só para `docs/POCO_SEM_FUNDO.md`: não entra no jogo.
 * Usa a mesma máquina de estados do servidor (`passoDoPoco`): inimigos do dia (com o bônus e o ônus do dia), uma carta de 3 a cada
 * morte, HP que passa de uma luta para a outra e o orçamento de rodadas da corrida inteira.
 */
export type Estrategia = 'ofensiva' | 'defensiva' | 'aleatoria';

const PRIORIDADE: Record<Exclude<Estrategia, 'aleatoria'>, IdDaCartaDoPoco[]> = {
  ofensiva: ['furia', 'golpe-letal', 'olho-de-aguia', 'perfuracao', 'eco-elemental', 'sede', 'folego', 'pressa', 'vitalidade', 'couraca', 'escudo-vivo', 'segunda-chance'],
  defensiva: ['couraca', 'vitalidade', 'sede', 'escudo-vivo', 'segunda-chance', 'furia', 'folego', 'golpe-letal', 'olho-de-aguia', 'perfuracao', 'pressa', 'eco-elemental'],
};

function escolherCarta(oferta: IdDaCartaDoPoco[], estrategia: Estrategia, sorteio: () => number): number {
  if (estrategia === 'aleatoria') return Math.floor(sorteio() * oferta.length);
  const ordem = PRIORIDADE[estrategia];
  const melhor = [...oferta].sort((a, b) => ordem.indexOf(a) - ordem.indexOf(b))[0];
  return oferta.indexOf(melhor);
}

/** Sem um dia fixo, cada corrida simulada cai num dia diferente (28 dias): a oferta de cartas e o bônus do dia são fixos por dia. */
export const diaDaSemente = (semente: number): string => `2026-12-${String(((semente - 1) % 28) + 1).padStart(2, '0')}`;

export interface ResultadoDoPoco {
  inimigos: number;
  rodadasUsadas: number;
  cartas: IdDaCartaDoPoco[];
  motivo: 'rodadas' | 'derrota' | 'desistiu' | 'cartasFim';
}

export function simularPoco(classeId: string, equipamento: Equipamento, cenario: Cenario, estrategia: Estrategia, semente: number, dia = diaDaSemente(semente)): ResultadoDoPoco {
  const sorteio = (() => { let s = semente * 2654435761; return () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648); })();
  const base = combatenteComGemas(classeId, cenario, semente, equipamento);
  let e = novaCorridaDoPoco(dia, base.hpMax);
  const lutar = (monstro: Parameters<Parameters<typeof passoDoPoco>[2]>[0], hpAtual: number, cartas: readonly IdDaCartaDoPoco[], seed: number) => {
    const c = comCartasDoPoco(structuredClone(base), cartas);
    c.hp = Math.min(hpAtual, c.hpMax);
    const r = resolverCombate(c, monstro, seed);
    const venceu = r.vencedor === 'personagem';
    return { venceu, hpFinal: venceu ? r.personagemFinal.hp : 0, rodadas: r.logTurnos.length };
  };
  for (let guarda = 0; e.fase !== 'fim' && guarda < 600; guarda++) {
    e = e.fase === 'carta'
      ? passoDoPoco(e, { tipo: 'carta', indice: escolherCarta(e.oferta, estrategia, sorteio) }, lutar, 0).estado
      : passoDoPoco(e, { tipo: 'lutar' }, lutar, semente * 31 + guarda).estado;
  }
  return { inimigos: e.inimigos, rodadasUsadas: e.rodadasUsadas, cartas: e.cartas, motivo: e.motivo ?? 'cartasFim' };
}

export interface LinhaDoPoco {
  classeId: string;
  equipamento: Equipamento;
  cenario: Cenario;
  estrategia: Estrategia;
  corridas: number;
  mediana: number;
  p90: number;
  maximo: number;
  rodadasPorInimigo: number;
  /** Fração das corridas que acabaram por falta de rodadas (o resto acabou por derrota). */
  fimPorRodadas: number;
}

export function simularPocoEmLote(classes: readonly string[], combos: readonly { equipamento: Equipamento; cenario: Cenario }[], estrategias: readonly Estrategia[], corridas: number, dia?: string): LinhaDoPoco[] {
  const linhas: LinhaDoPoco[] = [];
  for (const { equipamento, cenario } of combos) for (const estrategia of estrategias) for (const classeId of classes) {
    const r = Array.from({ length: corridas }, (_, i) => simularPoco(classeId, equipamento, cenario, estrategia, i + 1, dia));
    const v = r.map((x) => x.inimigos).sort((a, b) => a - b);
    const kills = r.reduce((a, x) => a + x.inimigos, 0);
    const rod = r.reduce((a, x) => a + x.rodadasUsadas, 0);
    linhas.push({ classeId, equipamento, cenario, estrategia, corridas, mediana: v[Math.floor(v.length / 2)], p90: v[Math.floor(v.length * 0.9)], maximo: v[v.length - 1], rodadasPorInimigo: kills ? rod / kills : 0, fimPorRodadas: r.filter((x) => x.motivo === 'rodadas').length / r.length });
  }
  return linhas;
}
