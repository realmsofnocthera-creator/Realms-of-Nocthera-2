import type { Elemento } from '@/rules/elements';
import { ELEMENTO_DO_DIA_DA_SEMANA, ELEMENTOS_DO_VENTO, PERCENTUAIS_DOS_PORTAIS, REGRAS_DOS_PORTAIS, type RegraDoPortal } from '@/rules/portais';
import type { ModificadoresDeLuta } from './modificadoresDeLuta';

/** Funções puras dos Portais Dimensionais. A regra vira um `ModificadoresDeLuta` (transformação antes da luta, sem tocar o motor). */

const SEMANA_EM_BRASILIA: Readonly<Record<string, number>> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

/** Dia da semana em Brasília: domingo = 0 ... sábado = 6. */
export function diaDaSemanaEmBrasilia(agora: Date): number {
  const nome = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short' }).format(agora);
  return SEMANA_EM_BRASILIA[nome] ?? 0;
}

/** O elemento do portal aberto hoje (segunda fogo, terça gelo... domingo sombrio). */
export const elementoDoPortalDeHoje = (agora: Date): Elemento => ELEMENTO_DO_DIA_DA_SEMANA[diaDaSemanaEmBrasilia(agora)];

export const regraDoPortal = (elemento: Elemento): RegraDoPortal => REGRAS_DOS_PORTAIS[elemento];

/** Os modificadores de luta da regra do portal. O Portal das Cinzas (sem cura) ainda pede o gancho no motor e não muda nada aqui. */
export function modificadoresDoPortal(elemento: Elemento): ModificadoresDeLuta {
  switch (elemento) {
    case 'gelo':
      return { agilidadePercentual: PERCENTUAIS_DOS_PORTAIS.gelo };
    case 'relampago':
      return { danoFisicoPercentual: { personagem: PERCENTUAIS_DOS_PORTAIS.relampago, monstro: PERCENTUAIS_DOS_PORTAIS.relampago }, danoMagicoPercentual: { personagem: PERCENTUAIS_DOS_PORTAIS.relampago, monstro: PERCENTUAIS_DOS_PORTAIS.relampago } };
    case 'terra':
      return { danoMagicoPercentual: { personagem: PERCENTUAIS_DOS_PORTAIS.terra, monstro: PERCENTUAIS_DOS_PORTAIS.terra } };
    case 'sombrio':
      return { danoFisicoPercentual: { personagem: PERCENTUAIS_DOS_PORTAIS.sombrio, monstro: PERCENTUAIS_DOS_PORTAIS.sombrio } };
    case 'vento':
      return { elementosDoMonstro: ELEMENTOS_DO_VENTO };
    case 'sagrado':
      return { semCriticos: true };
    default:
      return {};
  }
}
