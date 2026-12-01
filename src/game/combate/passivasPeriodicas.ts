import { PASSIVAS_PERIODICAS } from '@/rules/bonusDeConjunto';
import type { EfeitoStatus } from '@/rules/statusEffects';

/**
 * Passivas de conjunto Divino que agem no ritmo da luta (a cada N rodadas, a cada N golpes dados ou ao receber um golpe), propostas de 01/12/2026, a confirmar.
 * É uma camada à parte do dano do golpe: no fim de cada rodada, o motor pergunta aqui o que as passivas ativas fazem, e aplica. O dano extra é
 * um % do GOLPE MÉDIO que o personagem deu na rodada (ou nos golpes contados), sem defesa; o resultado só depende dos números de entrada (puro e determinístico).
 */

export interface ContextoDaRodada {
  rodada: number;
  /** Quantos golpes o personagem deu na rodada e o dano efetivo total deles. */
  golpesDados: number;
  danoDado: number;
  /** O dano efetivo de cada golpe que o personagem recebeu na rodada. */
  golpesRecebidos: readonly number[];
  /** Um sorteio de 0 a 100 para o índice dado (determinístico pela semente da luta). */
  sorteio: (indice: number) => number;
}

export interface EstadoDasPassivas {
  /** Golpes já contados desde a última vez que cada passiva por golpes disparou. */
  golpesContados: Record<string, number>;
}

export interface ResultadoDasPassivas {
  danoExtra: number;
  sobreescudoPercentualHp: number;
  /** HP a recuperar (cura pelo dano extra e golpes evitados). */
  hpRecuperado: number;
  statusNoAlvo: EfeitoStatus[];
  mensagens: string[];
}

const NOME_DAS_PASSIVAS_NO_ID = (id: string) => id.replace('conjunto:', '');

export const estadoInicialDasPassivas = (): EstadoDasPassivas => ({ golpesContados: {} });

/** Há alguma passiva periódica nestas habilidades? (sem elas o motor nem chama o resto) */
export function temPassivasPeriodicas(h: Readonly<Record<string, number>> | undefined): boolean {
  return !!h && Object.keys(h).some((id) => (h[id] ?? 0) > 0 && PASSIVAS_PERIODICAS[id]);
}

export function resolverPassivasPeriodicas(
  h: Readonly<Record<string, number>> | undefined,
  estado: EstadoDasPassivas,
  ctx: ContextoDaRodada
): ResultadoDasPassivas {
  const resultado: ResultadoDasPassivas = { danoExtra: 0, sobreescudoPercentualHp: 0, hpRecuperado: 0, statusNoAlvo: [], mensagens: [] };
  if (!h) return resultado;
  const golpeMedio = ctx.golpesDados > 0 ? ctx.danoDado / ctx.golpesDados : 0;
  // ordem estável: pelo id (a luta é determinística)
  const ids = Object.keys(h).filter((id) => (h[id] ?? 0) > 0 && PASSIVAS_PERIODICAS[id]).sort();
  let indiceSorteio = 0;
  for (const id of ids) {
    const p = PASSIVAS_PERIODICAS[id];
    let disparos = 0;
    const g = p.gatilho;
    if ('chancePercentual' in g) {
      for (const dano of ctx.golpesRecebidos) {
        if (ctx.sorteio(indiceSorteio++) < g.chancePercentual) {
          if (p.evitarGolpe) resultado.hpRecuperado += dano;
          if (p.sobreescudoPercentualHp) resultado.sobreescudoPercentualHp += p.sobreescudoPercentualHp;
          resultado.mensagens.push(`Passiva do conjunto (${NOME_DAS_PASSIVAS_NO_ID(id)}): efeito ao receber o golpe.`);
        }
      }
      continue;
    }
    if (g.tipo === 'rodadas') {
      disparos = ctx.rodada % g.cada === 0 ? 1 : 0;
    } else {
      const total = (estado.golpesContados[id] ?? 0) + ctx.golpesDados;
      disparos = Math.floor(total / g.cada);
      estado.golpesContados[id] = total % g.cada;
    }
    for (let i = 0; i < disparos; i++) {
      let danoDestaVez = 0;
      if (p.golpesExtras && golpeMedio > 0) {
        danoDestaVez = Math.floor((golpeMedio * p.golpesExtras.quantidade * p.golpesExtras.percentual) / 100);
        resultado.danoExtra += danoDestaVez;
      }
      if (p.sobreescudoPercentualHp) resultado.sobreescudoPercentualHp += p.sobreescudoPercentualHp;
      if (p.curaPercentualDoDano && danoDestaVez > 0) resultado.hpRecuperado += Math.floor((danoDestaVez * p.curaPercentualDoDano) / 100);
      if (p.statusNoAlvo && (p.statusNoAlvo.chancePercentual >= 100 || ctx.sorteio(indiceSorteio++) < p.statusNoAlvo.chancePercentual)) {
        resultado.statusNoAlvo.push(p.statusNoAlvo.status);
      }
      resultado.mensagens.push(`Passiva do conjunto (${NOME_DAS_PASSIVAS_NO_ID(id)}) dispara${danoDestaVez > 0 ? `: ${danoDestaVez} de dano extra` : ''}.`);
    }
  }
  return resultado;
}
