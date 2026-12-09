import { resolverCombate } from '@/game/combat';
import { criarSorteioDaSemente } from '@/game/gemas';
import { combatenteComGemas, type Cenario, type Equipamento } from '@/game/gemasCombateSimulacao';
import { comBencaos, novaCorrida, passoDoLabirinto, type EstadoDaCorrida } from '@/game/labirinto';
import type { DificuldadeDoLabirinto } from '@/rules/labirinto';

/**
 * Simulação de balanço do Labirinto (03/12/2026, proposta a confirmar): um jogador de nível 60 com o conjunto Mítico 10★ ou
 * Divino 12★ faz a corrida de vários dias com uma estratégia simples (cura quando o HP cai, pega altar, luta o resto).
 * Só para o relatório `docs/LABIRINTO_DAS_RAIZES.md`: não entra no jogo.
 */
export interface LinhaDoLabirinto {
  classeId: string;
  equipamento: Equipamento;
  cenario: Cenario;
  dificuldade: DificuldadeDoLabirinto;
  corridas: number;
  vitorias: number;
  /** Mediana do andar mais fundo vencido. */
  medianaDeAndares: number;
  /** Fração das corridas que passaram do meio. */
  passouDoMeio: number;
}

export function simularCorrida(classeId: string, equipamento: Equipamento, cenario: Cenario, dificuldade: DificuldadeDoLabirinto, dia: string, semente: number): EstadoDaCorrida {
  const base = combatenteComGemas(classeId, cenario, semente, equipamento);
  let e = novaCorrida(dificuldade, dia, base.hpMax);
  const sorteio = criarSorteioDaSemente(semente * 31 + 7);
  let guarda = 0;
  while (e.fase !== 'fim' && guarda++ < 500) {
    const acao = escolher(e);
    e = passoDoLabirinto(
      e,
      acao,
      (monstro, hpAtual, bencaos, seed) => {
        const c = comBencaos(structuredClone(base), bencaos);
        c.hp = Math.min(hpAtual, c.hpMax);
        const r = resolverCombate(c, monstro, seed);
        return { venceu: r.vencedor === 'personagem', hpFinal: r.vencedor === 'personagem' ? r.personagemFinal.hp : 0 };
      },
      sorteio
    ).estado;
  }
  return e;
}

function escolher(e: EstadoDaCorrida) {
  if (e.fase === 'altar') return { tipo: 'bencao', indice: 0 } as const;
  if (e.fase === 'mercador') return e.resina >= 2 && e.hp < e.hpMax * 0.7 ? ({ tipo: 'comprar', oferta: 'cura' } as const) : ({ tipo: 'sair' } as const);
  const pref = e.hp < e.hpMax * 0.6 ? ['fonte', 'mercador', 'altar', 'luta', 'elite'] : ['altar', 'luta', 'elite', 'fonte', 'mercador'];
  for (const t of pref) {
    const i = e.portas.indexOf(t as never);
    if (i >= 0) return { tipo: 'porta', indice: i } as const;
  }
  return { tipo: 'porta', indice: 0 } as const;
}

export function simularLabirinto(classes: readonly string[], combos: readonly { equipamento: Equipamento; cenario: Cenario }[], dificuldades: readonly DificuldadeDoLabirinto[], dias: number): LinhaDoLabirinto[] {
  const linhas: LinhaDoLabirinto[] = [];
  for (const dificuldade of dificuldades) for (const { equipamento, cenario } of combos) for (const classeId of classes) {
    const fundos: number[] = [];
    let vitorias = 0;
    for (let d = 1; d <= dias; d++) {
      const r = simularCorrida(classeId, equipamento, cenario, dificuldade, `2026-12-${String(d).padStart(2, '0')}`, d);
      fundos.push(r.andaresVencidos);
      if (r.resultado === 'vitoria') vitorias++;
    }
    fundos.sort((a, b) => a - b);
    const meio = dificuldade === 'normal' ? 8 : 15;
    linhas.push({ classeId, equipamento, cenario, dificuldade, corridas: dias, vitorias, medianaDeAndares: fundos[Math.floor(fundos.length / 2)], passouDoMeio: fundos.filter((f) => f >= meio).length / dias });
  }
  return linhas;
}
