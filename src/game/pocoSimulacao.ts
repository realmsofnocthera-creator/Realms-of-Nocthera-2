import { resolverCombate } from '@/game/combat';
import { criarSorteioDaSemente } from '@/game/gemas';
import { combatenteComGemas, type Cenario, type Equipamento } from '@/game/gemasCombateSimulacao';
import { escalarMonstro, monstrosPorEstrela } from '@/game/labirinto';
import { bonusDasCartas, comModificadoresDoDia, escalaDoInimigo, modificadoresDoDia, rodadasDoOrcamento, sortearOfertaDeCartas } from '@/game/poco';
import { CARTAS_MAXIMAS, VIDA_DA_SEGUNDA_CHANCE_PERCENTUAL, type IdDaCartaDoPoco } from '@/rules/poco';

/**
 * Simulação de balanço do Poço sem Fundo (07/12/2026, proposta a confirmar). Só para `docs/POCO_SEM_FUNDO.md`: não entra no jogo.
 * Uma corrida: inimigos em sequência (monstros 10★ a 12★ do bestiário), uma carta de 3 a cada morte, HP que passa de uma luta
 * para a outra, e o orçamento de rodadas da corrida inteira. Se a luta passa do que sobra do orçamento, a corrida acaba ali.
 */
export type Estrategia = 'ofensiva' | 'defensiva' | 'aleatoria';

const PRIORIDADE: Record<Exclude<Estrategia, 'aleatoria'>, IdDaCartaDoPoco[]> = {
  ofensiva: ['furia', 'golpe-letal', 'olho-de-aguia', 'perfuracao', 'eco-elemental', 'sede', 'folego', 'pressa', 'vitalidade', 'couraca', 'escudo-vivo', 'segunda-chance'],
  defensiva: ['couraca', 'vitalidade', 'sede', 'escudo-vivo', 'segunda-chance', 'furia', 'folego', 'golpe-letal', 'olho-de-aguia', 'perfuracao', 'pressa', 'eco-elemental'],
};

function escolherCarta(oferta: IdDaCartaDoPoco[], estrategia: Estrategia, sorteio: () => number): IdDaCartaDoPoco {
  if (estrategia === 'aleatoria') return oferta[Math.floor(sorteio() * oferta.length)];
  const ordem = PRIORIDADE[estrategia];
  return [...oferta].sort((a, b) => ordem.indexOf(a) - ordem.indexOf(b))[0];
}

export interface ResultadoDoPoco {
  inimigos: number;
  rodadasUsadas: number;
  cartas: IdDaCartaDoPoco[];
  motivo: 'rodadas' | 'derrota' | 'cartasFim';
}

/** `dia`: com ele a simulação aplica o bônus e o ônus daquele dia. */
export interface ParametrosDoPoco { crescimento?: number; primeiro?: number; orcamento?: number; dia?: string }

export function simularPoco(classeId: string, equipamento: Equipamento, cenario: Cenario, estrategia: Estrategia, semente: number, parametros: ParametrosDoPoco = {}): ResultadoDoPoco {
  const sorteio = criarSorteioDaSemente(semente * 97 + 13);
  const pool = monstrosPorEstrela(10, 12);
  const cartas: IdDaCartaDoPoco[] = [];
  let hp: number | undefined;
  let hpMaxAntes = 0;
  let rodadas = 0;
  let inimigos = 0;
  let reviveu = false;
  for (let guarda = 0; guarda < 400; guarda++) {
    const c = combatenteComGemas(classeId, cenario, semente, equipamento, bonusDasCartas(cartas, classeId));
    if (hp === undefined) hp = c.hpMax;
    else hp = Math.min(c.hpMax, hp + (c.hpMax - hpMaxAntes));
    hpMaxAntes = c.hpMax;
    c.hp = hp;
    const base = pool[Math.floor(sorteio() * pool.length)];
    const escalado = escalarMonstro(base, escalaDoInimigo(inimigos, parametros.crescimento, parametros.primeiro), false);
    const monstro = parametros.dia ? comModificadoresDoDia(escalado, modificadoresDoDia(parametros.dia)) : escalado;
    let r = resolverCombate(c, monstro, semente * 31 + guarda);
    if (r.vencedor !== 'personagem' && cartas.includes('segunda-chance') && !reviveu) {
      reviveu = true;
      c.hp = Math.max(1, Math.round((c.hpMax * VIDA_DA_SEGUNDA_CHANCE_PERCENTUAL) / 100));
      r = resolverCombate(c, monstro, semente * 31 + guarda + 7);
    }
    const gasto = r.logTurnos.length;
    if (r.vencedor !== 'personagem') return { inimigos, rodadasUsadas: rodadas, cartas, motivo: 'derrota' };
    if (rodadas + gasto > rodadasDoOrcamento(cartas, parametros.orcamento)) return { inimigos, rodadasUsadas: rodadas, cartas, motivo: 'rodadas' };
    rodadas += gasto;
    inimigos++;
    hp = r.personagemFinal.hp;
    if (cartas.length < CARTAS_MAXIMAS) cartas.push(escolherCarta(sortearOfertaDeCartas(sorteio), estrategia, sorteio));
  }
  return { inimigos, rodadasUsadas: rodadas, cartas, motivo: 'cartasFim' };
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

export function simularPocoEmLote(classes: readonly string[], combos: readonly { equipamento: Equipamento; cenario: Cenario }[], estrategias: readonly Estrategia[], corridas: number, parametros: ParametrosDoPoco = {}): LinhaDoPoco[] {
  const linhas: LinhaDoPoco[] = [];
  for (const { equipamento, cenario } of combos) for (const estrategia of estrategias) for (const classeId of classes) {
    const r = Array.from({ length: corridas }, (_, i) => simularPoco(classeId, equipamento, cenario, estrategia, i + 1, parametros));
    const v = r.map((x) => x.inimigos).sort((a, b) => a - b);
    const kills = r.reduce((a, x) => a + x.inimigos, 0);
    const rod = r.reduce((a, x) => a + x.rodadasUsadas, 0);
    linhas.push({ classeId, equipamento, cenario, estrategia, corridas, mediana: v[Math.floor(v.length / 2)], p90: v[Math.floor(v.length * 0.9)], maximo: v[v.length - 1], rodadasPorInimigo: kills ? rod / kills : 0, fimPorRodadas: r.filter((x) => x.motivo === 'rodadas').length / r.length });
  }
  return linhas;
}
