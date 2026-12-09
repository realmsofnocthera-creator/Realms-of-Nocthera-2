import type { HabilidadesArmaduraAtivas } from './habilidadesArmaduraCombate';
import { ajustesDaArvore, type AjustesDaArvore } from './arvoreCombate';
import { obterSlotAcionado } from './habilidades/slot';
import { EFEITOS_DE_RUNA_MAP } from '@/rules/runas';

/**
 * Runas de Habilidade no combate (Grau II, lote D6). O motor lê o mesmo mapa das habilidades de armadura: cada runa equipada
 * (da classe ou da subclasse atual) entra como `runa:<efeito>` com o valor da raridade (ver `bonusDasRunas` em
 * `src/game/runasPersonagem.ts`). A Ritmo (+% de Agilidade) não passa por aqui: entra na ficha como o bônus de gema de Agilidade.
 *
 * As funções abaixo são puras. Os números são os de `src/rules/runas.ts` (proposta, a confirmar).
 */

export const PREFIXO_DA_RUNA_NO_MOTOR = 'runa:';

export type AcaoDaRuna = 'basico' | 'especial' | 'ultimate';

/** O valor da runa equipada com esse efeito (0 se não está equipada). */
export const valorDaRuna = (h: HabilidadesArmaduraAtivas | undefined, efeitoId: string): number => h?.[PREFIXO_DA_RUNA_NO_MOTOR + efeitoId] ?? 0;

const tem = (h: HabilidadesArmaduraAtivas | undefined, efeitoId: string): boolean => valorDaRuna(h, efeitoId) > 0;
const abaixo = (hp: number, hpMax: number, limite: number) => hpMax > 0 && hp * 100 < hpMax * limite;
const acima = (hp: number, hpMax: number, limite: number) => hpMax > 0 && hp * 100 > hpMax * limite;

/** Custos fixos das runas (não mudam com a raridade). */
export const CUSTO_DAS_RUNAS = {
  sede: 8,
  perfurante: 5,
  elemental: 10,
  executor: 5,
  fenda: 10,
  /** Aniquilar: −8% de mitigação por 2 rodadas. */
  aniquilarMitigacao: 8,
  aniquilarRodadas: 2,
} as const;

/** Até quantos golpes seguidos o Ímpeto soma. */
export const LIMITE_DO_IMPETO = 5;
/** A Escudo dá Sobreescudo a cada N ataques básicos. */
export const BASICOS_DA_RUNA_ESCUDO = 4;
/** A Grito enfraquece o alvo por N rodadas. */
export const RODADAS_DO_GRITO = 3;

/** Índices do sorteio do ataque usados pelas runas (fora dos golpes reais e dos da Árvore, 96 a 99). */
export const SORTEIO_DA_RUNA = { contagio: 90, qualStatus: 91, corte: 92, purga: 93, reverb: 94 } as const;

export interface EstadoDoGolpeDaRuna {
  tipoDeAcao: AcaoDaRuna;
  /** Golpes seguidos de quem ataca sem ser atingido (Ímpeto). */
  golpesSemSerAtingido: number;
  hpAlvo: number;
  hpMaxAlvo: number;
  hpAtacante: number;
  hpMaxAtacante: number;
  alvoComSobreescudo: boolean;
}

/** % de dano que as runas somam ao golpe (grupo das gemas), já com os custos de dano. */
export function bonusDanoDasRunas(h: HabilidadesArmaduraAtivas | undefined, e: EstadoDoGolpeDaRuna): number {
  if (!h) return 0;
  const v = (id: string) => valorDaRuna(h, id);
  let total = 0;
  if (e.tipoDeAcao === 'basico') {
    if (tem(h, 'sede')) total -= CUSTO_DAS_RUNAS.sede;
    if (tem(h, 'impeto')) total += v('impeto') * Math.min(LIMITE_DO_IMPETO, Math.max(0, e.golpesSemSerAtingido));
    if (tem(h, 'perfurante')) total -= CUSTO_DAS_RUNAS.perfurante;
    if (tem(h, 'elemental')) total += v('elemental') - CUSTO_DAS_RUNAS.elemental;
    if (tem(h, 'executor')) {
      if (abaixo(e.hpAlvo, e.hpMaxAlvo, 30)) total += v('executor');
      else if (acima(e.hpAlvo, e.hpMaxAlvo, 70)) total -= CUSTO_DAS_RUNAS.executor;
    }
  } else if (e.tipoDeAcao === 'especial') {
    total -= v('curto-e');
    total += v('longo-e');
    if (tem(h, 'fenda')) total -= CUSTO_DAS_RUNAS.fenda;
  } else {
    total -= v('curto-u');
    total += v('longo-u');
    if (e.alvoComSobreescudo) total += v('quebra');
    if (abaixo(e.hpAtacante, e.hpMaxAtacante, 30)) total += v('vontade');
    total += v('aniquilar');
    total += v('tempestade');
  }
  return total;
}

/** % da defesa do alvo que a runa ignora (Perfurante no básico, Fenda na Especial). */
export function penetracaoDasRunas(h: HabilidadesArmaduraAtivas | undefined, acao: AcaoDaRuna): number {
  if (acao === 'basico') return valorDaRuna(h, 'perfurante');
  if (acao === 'especial') return valorDaRuna(h, 'fenda');
  return 0;
}

/** % do dano causado que volta como HP (Sede, só no básico). */
export const rouboDeVidaDasRunas = (h: HabilidadesArmaduraAtivas | undefined, acao: AcaoDaRuna): number => (acao === 'basico' ? valorDaRuna(h, 'sede') : 0);

/** Sorteio de 0 a 100 do ataque (sem ele, as chances não disparam, como na Árvore). */
export type SorteioDaRuna = (indice: number) => number | undefined;

const sorteou = (sorteio: SorteioDaRuna | undefined, indice: number, chance: number): boolean => {
  if (chance >= 100) return true;
  if (chance <= 0 || !sorteio) return false;
  const v = sorteio(indice);
  return v !== undefined && v < chance;
};

const STATUS_DO_CONTAGIO = ['sangramento', 'veneno', 'queimadura'] as const;
export type StatusDaRuna = (typeof STATUS_DO_CONTAGIO)[number];

/** Status que a runa aplica no alvo neste golpe (Contágio no básico, Corte Profundo na Especial). */
export function statusDasRunas(h: HabilidadesArmaduraAtivas | undefined, acao: AcaoDaRuna, sorteio?: SorteioDaRuna): StatusDaRuna[] {
  if (!h) return [];
  if (acao === 'basico' && sorteou(sorteio, SORTEIO_DA_RUNA.contagio, valorDaRuna(h, 'contagio'))) {
    const qual = Math.min(2, Math.floor(((sorteio?.(SORTEIO_DA_RUNA.qualStatus) ?? 0) * 3) / 100));
    return [STATUS_DO_CONTAGIO[Math.max(0, qual)]];
  }
  if (acao === 'especial' && sorteou(sorteio, SORTEIO_DA_RUNA.corte, valorDaRuna(h, 'corte'))) return ['sangramento'];
  return [];
}

/** % do HP máximo em Sobreescudo: Escudo a cada 4º básico (`basicosNaLuta` já conta este), Barreira na Especial. */
export function sobreescudoDasRunas(h: HabilidadesArmaduraAtivas | undefined, acao: AcaoDaRuna, basicosNaLuta: number): number {
  if (acao === 'basico') return basicosNaLuta > 0 && basicosNaLuta % BASICOS_DA_RUNA_ESCUDO === 0 ? valorDaRuna(h, 'escudo') : 0;
  if (acao === 'especial') return valorDaRuna(h, 'barreira');
  return 0;
}

/** Eco: a Especial se repete com essa fração do dano (0 = não repete). */
export const ecoDaRuna = (h: HabilidadesArmaduraAtivas | undefined, acao: AcaoDaRuna): number => (acao === 'especial' ? valorDaRuna(h, 'eco') / 100 : 0);

/** Purga: a Especial remove 1 efeito negativo de quem a usou. */
export const purgaDaRuna = (h: HabilidadesArmaduraAtivas | undefined, acao: AcaoDaRuna, sorteio?: SorteioDaRuna): boolean =>
  acao === 'especial' && sorteou(sorteio, SORTEIO_DA_RUNA.purga, valorDaRuna(h, 'purga'));

/** Reverberação: a Especial adianta em 1 o contador da Ultimate. */
export const reverberacaoDaRuna = (h: HabilidadesArmaduraAtivas | undefined, acao: AcaoDaRuna, sorteio?: SorteioDaRuna): boolean =>
  acao === 'especial' && sorteou(sorteio, SORTEIO_DA_RUNA.reverb, valorDaRuna(h, 'reverb'));

/** Renascimento: % do HP máximo curado ao usar a Ultimate. */
export const curaDaUltimateDaRuna = (h: HabilidadesArmaduraAtivas | undefined, acao: AcaoDaRuna): number => (acao === 'ultimate' ? valorDaRuna(h, 'renasc') : 0);

/** Grito: % de Enfraquecimento que a Ultimate põe no alvo (por 3 rodadas). */
export const gritoDaRuna = (h: HabilidadesArmaduraAtivas | undefined, acao: AcaoDaRuna): number => (acao === 'ultimate' ? valorDaRuna(h, 'grito') : 0);

/** Quebra-escudo: a Ultimate tira essa fração do Sobreescudo do alvo antes do golpe. */
export const quebraDoEscudoDaRuna = (h: HabilidadesArmaduraAtivas | undefined, acao: AcaoDaRuna): number => (acao === 'ultimate' && tem(h, 'quebra') ? 0.5 : 0);

/** Aniquilar: o custo (−8% de mitigação por 2 rodadas em quem usou a Ultimate). */
export const custoDoAniquilar = (h: HabilidadesArmaduraAtivas | undefined, acao: AcaoDaRuna): boolean => acao === 'ultimate' && tem(h, 'aniquilar');

/** Limiar padrão da Especial (dispara no 3º ataque básico). */
export const LIMIAR_PADRAO_DA_ESPECIAL = 3;

/**
 * Os ajustes dos contadores com a Árvore e as runas de gatilho: Gatilho Curto/Longo da Especial (2º/4º ataque) e da Ultimate
 * (6º, ou um a mais que o da Árvore no Longo).
 */
export function ajustesComRunas(h: HabilidadesArmaduraAtivas | undefined): AjustesDaArvore {
  const base = ajustesDaArvore(h);
  if (!h) return base;
  let limiarDaEspecial = base.limiarDaEspecial;
  if (tem(h, 'curto-e')) limiarDaEspecial = 2;
  else if (tem(h, 'longo-e')) limiarDaEspecial = 4;
  let limiarDaUltimate = base.limiarDaUltimate;
  if (tem(h, 'curto-u')) limiarDaUltimate = Math.min(limiarDaUltimate, 6);
  else if (tem(h, 'longo-u')) limiarDaUltimate += 1;
  return limiarDaEspecial === base.limiarDaEspecial && limiarDaUltimate === base.limiarDaUltimate ? base : { ...base, limiarDaEspecial, limiarDaUltimate };
}

/** Qual habilidade da classe o golpe usou, para as runas (nenhuma quando outra habilidade tomou o lugar do ataque). */
export function acaoDaRunaNoGolpe(classeId: string | undefined, habilidade: string | undefined): AcaoDaRuna | null {
  if (!classeId) return null;
  const slot = obterSlotAcionado(classeId, habilidade);
  return slot === 'ataqueBasico' ? 'basico' : slot === 'habilidadeEspecial' ? 'especial' : slot === 'ultimate' ? 'ultimate' : null;
}

/** O personagem tem alguma runa no motor. */
export const temRunaNoMotor = (h: HabilidadesArmaduraAtivas | undefined): boolean => !!h && Object.keys(h).some((k) => k.startsWith(PREFIXO_DA_RUNA_NO_MOTOR) && (h[k] ?? 0) > 0);

/** Os efeitos das runas equipadas que pertencem a essa habilidade (ids de efeito). */
export function runasEquipadasNaAcao(h: HabilidadesArmaduraAtivas | undefined, acao: AcaoDaRuna): string[] {
  if (!h) return [];
  return Object.keys(h)
    .filter((k) => k.startsWith(PREFIXO_DA_RUNA_NO_MOTOR) && (h[k] ?? 0) > 0)
    .map((k) => k.slice(PREFIXO_DA_RUNA_NO_MOTOR.length))
    .filter((id) => EFEITOS_DE_RUNA_MAP[id]?.espaco === (acao === 'basico' ? 'basico' : acao));
}

/**
 * As runas que mexeram no dano ou na defesa do alvo neste golpe (o efeito mostrado na tela): as que somaram ou tiraram dano
 * (só as que cumpriram a condição), as que ignoram defesa e a Sede.
 */
export function runasQueMexeramNoDano(h: HabilidadesArmaduraAtivas | undefined, e: EstadoDoGolpeDaRuna): string[] {
  return runasEquipadasNaAcao(h, e.tipoDeAcao).filter((id) => {
    const so = { [PREFIXO_DA_RUNA_NO_MOTOR + id]: valorDaRuna(h, id) };
    return bonusDanoDasRunas(so, e) !== 0 || penetracaoDasRunas(so, e.tipoDeAcao) > 0 || rouboDeVidaDasRunas(so, e.tipoDeAcao) > 0;
  });
}
