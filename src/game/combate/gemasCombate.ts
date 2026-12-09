import { PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR } from '@/rules/gemas';
import { IDS_DAS_GEMAS_DE_ASSINATURA } from '@/rules/gemasHabilidades';
import type { HabilidadesArmaduraAtivas } from './habilidadesArmaduraCombate';
import { PREFIXO_DO_GANCHO_DA_ARVORE_NO_MOTOR, bonusDanoDaArvore, duracaoExtraDoStatusDaArvore, reducaoRecebidaDaArvore } from './arvoreCombate';

/**
 * Efeitos das gemas no combate (Grau II). O motor lê o mesmo mapa das habilidades de armadura (`HabilidadesArmaduraAtivas`):
 * as 30 gemas de assinatura entram com o id `gema-...` (nível 1 a 3 = quantas gemas iguais estão engastadas) e os bônus
 * secundários com `bonus:<id>` (a soma, na unidade do bônus, sem teto de gema). Valem em todos os
 * modos de jogo (decisão do Yuri, 02/12/2026). Os números por nível vêm de `docs/GEMAS_E_HABILIDADES_EXCLUSIVAS.md` (propostas).
 * Os bônus de dano das gemas formam um grupo à parte do da regra 1.2.2.
 */

const por = (valores: readonly number[], nivel: number): number => valores[Math.min(nivel, valores.length) - 1] ?? 0;
const abaixo = (hp: number, hpMax: number, limitePercentual: number) => hpMax > 0 && hp * 100 < hpMax * limitePercentual;

/** Soma do bônus secundário de gema, ou 0. Sem teto de gema (decidido pelo Yuri em 03/12/2026): os limites são os do jogo. */
export function bonusDeGema(h: HabilidadesArmaduraAtivas | undefined, bonusId: string): number {
  return h?.[PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR + bonusId] ?? 0;
}

/** Nível da gema de assinatura (0 se não tem). */
export const nivelDaGema = (h: HabilidadesArmaduraAtivas | undefined, id: string): number => h?.[id] ?? 0;

/** O motor aplica estes ids (as 30 gemas de assinatura e os bônus secundários). */
export const ehHabilidadeOuBonusDeGemaNoMotor = (id: string): boolean =>
  id.startsWith(PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR) || id.startsWith(PREFIXO_DO_GANCHO_DA_ARVORE_NO_MOTOR) || IDS_DAS_GEMAS_DE_ASSINATURA.has(id);

// ---------------------------------------------------------------------------------------------------------------------
// Dano de quem ataca

export interface EstadoDoGolpeDeGema {
  /** Rodada da luta (a primeira é 1). */
  rodada: number;
  /** Qual habilidade da classe foi usada neste golpe. */
  tipoDeAcao: 'basico' | 'especial' | 'ultimate';
  /** O alvo está com Sobreescudo (antes do golpe). */
  alvoComSobreescudo: boolean;
  hpAlvo: number;
  hpMaxAlvo: number;
  /** Quantos golpes seguidos de quem ataca causaram dano (Ritmo Furioso). */
  golpesSeguidos: number;
  /** O golpe acertou fraqueza de elemento ou de tipo (Ruptura Elemental). */
  contraFraqueza: boolean;
  /** O golpe é elemental (Prisma Elemental). */
  golpeElemental: boolean;
  /** Estrela do monstro-alvo, se for da Caçada (Olhar do Abismo). */
  estrelaDoAlvo?: number;
  /** Estado de quem ataca e do alvo, para os nós condicionais da Árvore dos Caminhos. */
  hpAtacante?: number;
  hpMaxAtacante?: number;
  atacanteComSobreescudo?: boolean;
  alvoSobStatus?: boolean;
  alvoMarcado?: boolean;
  /** Nome da habilidade usada no golpe (Modificadores da Árvore). */
  habilidade?: string;
}

/** % de dano somado ao golpe pelas gemas (grupo "Gemas"): Pressa Fatal, Ritmo Furioso, Misericórdia, Concentração, etc. */
export function bonusDanoDeGemas(h: HabilidadesArmaduraAtivas | undefined, e: EstadoDoGolpeDeGema): number {
  if (!h) return 0;
  const nv = (id: string) => nivelDaGema(h, id);
  let total = 0;
  if (nv('gema-pressa-fatal') > 0 && e.rodada <= 4) total += por([4, 8, 12], nv('gema-pressa-fatal'));
  if (nv('gema-ritmo-furioso') > 0) total += Math.min(e.golpesSeguidos, por([5, 8, 12], nv('gema-ritmo-furioso')));
  if (nv('gema-golpe-de-misericordia') > 0 && abaixo(e.hpAlvo, e.hpMaxAlvo, 25)) total += por([10, 20, 30], nv('gema-golpe-de-misericordia'));
  if (nv('gema-concentracao-total') > 0 && e.tipoDeAcao === 'especial') total += por([8, 15, 25], nv('gema-concentracao-total'));
  if (nv('gema-derradeiro') > 0 && e.tipoDeAcao === 'ultimate') total += por([8, 15, 25], nv('gema-derradeiro'));
  if (nv('gema-quebra-barreira') > 0 && e.alvoComSobreescudo) total += por([10, 20, 35], nv('gema-quebra-barreira'));
  if (nv('gema-janela-de-ouro') > 0 && !e.alvoComSobreescudo) total += por([8, 15, 25], nv('gema-janela-de-ouro'));
  if (nv('gema-ruptura-elemental') > 0 && e.contraFraqueza) total += por([6, 12, 20], nv('gema-ruptura-elemental'));
  if (nv('gema-prisma-elemental') > 0 && e.golpeElemental) total += por([2, 4, 6], nv('gema-prisma-elemental'));
  if (nv('gema-olhar-do-abismo') > 0 && (e.estrelaDoAlvo ?? 0) >= 10) total += por([3, 6, 10], nv('gema-olhar-do-abismo'));
  total += bonusDeGema(h, 'dano-final');
  if (e.golpeElemental) total += bonusDeGema(h, 'dano-elemental');
  if (e.tipoDeAcao === 'especial') total += bonusDeGema(h, 'dano-da-habilidade-especial');
  if (e.tipoDeAcao === 'ultimate') total += bonusDeGema(h, 'dano-da-ultimate');
  if (abaixo(e.hpAlvo, e.hpMaxAlvo, 30)) total += bonusDeGema(h, 'dano-em-alvo-com-pouca-vida-abaixo-de-30');
  total += bonusDanoDaArvore(h, e);
  return total;
}

/** % da defesa (mitigação) do alvo que o golpe ignora (Penetração de defesa no físico, de resistência mágica no mágico). */
export function penetracaoDeGemas(h: HabilidadesArmaduraAtivas | undefined, ehDanoFisico: boolean): number {
  return Math.min(100, bonusDeGema(h, ehDanoFisico ? 'penetracao-de-defesa' : 'penetracao-de-resistencia-magica'));
}

/** Chance (%) de o golpe repetir com 50% do dano: o bônus secundário e, nos golpes elementais, o Eco Elemental. */
export function chanceDeRepetirGolpeDeGemas(h: HabilidadesArmaduraAtivas | undefined, golpeElemental: boolean): number {
  const eco = golpeElemental && nivelDaGema(h, 'gema-eco-elemental') > 0 ? por([5, 10, 15], nivelDaGema(h, 'gema-eco-elemental')) : 0;
  return eco + bonusDeGema(h, 'chance-de-repetir-o-golpe-com-50-do-dano');
}

/** Garra Rasgante: chance (%) de um golpe crítico aplicar Sangramento. */
export function chanceSangramentoNoCriticoDeGemas(h: HabilidadesArmaduraAtivas | undefined): number {
  return por([20, 35, 50], nivelDaGema(h, 'gema-garra-rasgante'));
}

/** Marca do Apocalipse: o 1º golpe da luta aplica Enfraquecimento de X% por 3 rodadas (0 = sem a gema). */
export function marcaDoApocalipseDeGemas(h: HabilidadesArmaduraAtivas | undefined): number {
  return por([5, 8, 12], nivelDaGema(h, 'gema-marca-do-apocalipse'));
}

/** Seiva Vital: % do HP máximo curado ao quebrar o Sobreescudo do alvo. */
export function curaAoQuebrarSobreescudoDeGemas(h: HabilidadesArmaduraAtivas | undefined): number {
  return por([3, 5, 8], nivelDaGema(h, 'gema-seiva-vital'));
}

/** Redução (em %) do bônus de dano do crítico que o alvo sofre. */
export function reducaoDeDanoCriticoDeGemas(h: HabilidadesArmaduraAtivas | undefined): number {
  return Math.min(100, bonusDeGema(h, 'reducao-de-dano-de-critico'));
}

/** Multiplicador do crítico depois da redução do defensor: só a parte acima de ×1 diminui. */
export function criticoComReducaoDeGemas(multiplicador: number, reducaoPercentual: number): number {
  return multiplicador <= 1 || reducaoPercentual <= 0 ? multiplicador : 1 + ((multiplicador - 1) * (100 - reducaoPercentual)) / 100;
}

// ---------------------------------------------------------------------------------------------------------------------
// Dano recebido

export interface EstadoDoGolpeRecebidoDeGema {
  ehDanoFisico: boolean;
  golpeElemental: boolean;
  /** É o primeiro golpe que o personagem sofre na luta. */
  primeiroGolpeRecebido: boolean;
  /** Rodadas seguidas, até agora, sem sofrer dano (Mestre das Rodadas). */
  rodadasSemDano: number;
  /** HP de quem recebe o golpe e se ele tem Sobreescudo (nós condicionais da Árvore dos Caminhos). */
  hp?: number;
  hpMax?: number;
  comSobreescudo?: boolean;
}

/** % a menos de dano recebido (soma com as outras reduções, teto de 80% da regra 1.2.2). */
export function reducaoRecebidaDeGemas(h: HabilidadesArmaduraAtivas | undefined, e: EstadoDoGolpeRecebidoDeGema): number {
  if (!h) return 0;
  const nv = (id: string) => nivelDaGema(h, id);
  let total = 0;
  if (e.ehDanoFisico && nv('gema-pele-de-obsidiana') > 0) total += por([3, 6, 10], nv('gema-pele-de-obsidiana'));
  if (e.golpeElemental && nv('gema-escudo-prismatico') > 0) total += por([2, 4, 6], nv('gema-escudo-prismatico'));
  if (e.primeiroGolpeRecebido && nv('gema-veu-das-sombras') > 0) total += por([25, 40, 60], nv('gema-veu-das-sombras'));
  if (nv('gema-mestre-das-rodadas') > 0) total += Math.min(3, Math.max(0, e.rodadasSemDano)) * por([1, 2, 3], nv('gema-mestre-das-rodadas'));
  if (e.ehDanoFisico) total += bonusDeGema(h, 'reducao-de-dano-fisico');
  else total += bonusDeGema(h, 'reducao-de-dano-magico');
  total += reducaoRecebidaDaArvore(h, { hp: e.hp ?? 0, hpMax: e.hpMax ?? 0, comSobreescudo: e.comSobreescudo === true });
  return total;
}

/** Chance (%) de ignorar por completo o primeiro golpe recebido na luta. */
export const chanceDeIgnorarPrimeiroGolpeDeGemas = (h: HabilidadesArmaduraAtivas | undefined): number => Math.min(100, bonusDeGema(h, 'chance-de-ignorar-o-primeiro-golpe-recebido'));

/** Pele de Obsidiana (nível 3): devolve 5% do dano físico recebido, na mesma conta dos Espinhos. */
export const reflexoFisicoDeGemas = (h: HabilidadesArmaduraAtivas | undefined): number => (nivelDaGema(h, 'gema-pele-de-obsidiana') >= 3 ? 5 : 0);

/** Reflexo de dano secundário: % do dano recebido devolvido (qualquer tipo). */
export const reflexoDeDanoDeGemas = (h: HabilidadesArmaduraAtivas | undefined): number => bonusDeGema(h, 'reflexo-de-dano');

/** Casca Viva: % do HP máximo em Sobreescudo ao sofrer um golpe que tira 15% ou mais do HP máximo. */
export function sobreescudoAoSofrerGolpeForteDeGemas(h: HabilidadesArmaduraAtivas | undefined, danoSofrido: number, hpMax: number): number {
  const nivel = nivelDaGema(h, 'gema-casca-viva');
  return nivel > 0 && hpMax > 0 && danoSofrido * 100 >= hpMax * 15 ? por([4, 7, 10], nivel) : 0;
}

/** Coração de Magma: abaixo de 40% do HP, cura X% do HP máximo (uma vez por luta). 0 = não dispara. */
export function coracaoDeMagmaDeGemas(h: HabilidadesArmaduraAtivas | undefined, hp: number, hpMax: number, jaUsou: boolean): number {
  const nivel = nivelDaGema(h, 'gema-coracao-de-magma');
  return nivel > 0 && !jaUsou && hp > 0 && abaixo(hp, hpMax, 40) ? por([6, 9, 12], nivel) : 0;
}

// ---------------------------------------------------------------------------------------------------------------------
// Status

/** Raiz Profunda: imune a Sono, Paralisia e Congelamento nas N primeiras rodadas (100 = imune; 0 = sem efeito). */
export function imunidadeInicialDeGemas(h: HabilidadesArmaduraAtivas | undefined, status: string, rodada: number): number {
  const nivel = nivelDaGema(h, 'gema-raiz-profunda');
  return nivel > 0 && rodada <= nivel && (status === 'sono' || status === 'paralisia' || status === 'congelamento') ? 100 : 0;
}

/** Resistência a status secundária: % a menos na chance de sofrer qualquer status. */
export const resistenciaAStatusDeGemas = (h: HabilidadesArmaduraAtivas | undefined): number => bonusDeGema(h, 'resistencia-a-status');

/** Bônus RELATIVO (%) na chance de aplicar o status: Mordida Congelante (Congelamento) e Fenda Estável (todos). */
export function bonusChanceStatusDeGemas(h: HabilidadesArmaduraAtivas | undefined, status: string): number {
  let total = 0;
  if (status === 'congelamento') total += por([10, 20, 30], nivelDaGema(h, 'gema-mordida-congelante'));
  total += nivelDaGema(h, 'gema-fenda-estavel') > 0 ? 10 : 0;
  return total;
}

/** % a mais no dano do Veneno e da Queimadura que o personagem aplica (Veneno Abissal e Brasa Voraz). */
export function bonusDanoDeStatusDeGemas(h: HabilidadesArmaduraAtivas | undefined): { veneno: number; queimadura: number } {
  return {
    veneno: por([15, 30, 45], nivelDaGema(h, 'gema-veneno-abissal')) + bonusDeGema(h, 'dano-dos-status-que-voce-aplica'),
    queimadura: por([10, 20, 30], nivelDaGema(h, 'gema-brasa-voraz')) + bonusDeGema(h, 'dano-dos-status-que-voce-aplica'),
  };
}

/** Rodadas a mais nos status que o personagem aplica: Brasa Voraz (Queimadura, do nível 2) e Fenda Estável (+1 e +2, do nível 2). */
export function duracaoExtraDoStatusDeGemas(h: HabilidadesArmaduraAtivas | undefined, status: string): number {
  let total = 0;
  if (status === 'queimadura' && nivelDaGema(h, 'gema-brasa-voraz') >= 2) total += 1;
  total += por([0, 1, 2], nivelDaGema(h, 'gema-fenda-estavel'));
  total += duracaoExtraDoStatusDaArvore(h, status);
  return total;
}

/** Chance (%) de os status aplicados durarem +1 rodada (bônus secundário). */
export const chanceDeRodadaExtraNoStatusDeGemas = (h: HabilidadesArmaduraAtivas | undefined): number => bonusDeGema(h, 'chance-de-1-rodada-nos-status-que-voce-aplica');

// ---------------------------------------------------------------------------------------------------------------------
// Cura, regeneração e contadores

/** Regeneração por rodada (% do HP máximo): Floresta Eterna e o bônus secundário. */
export function regeneracaoDeGemas(h: HabilidadesArmaduraAtivas | undefined): number {
  return por([0.5, 1, 1.5], nivelDaGema(h, 'gema-floresta-eterna')) + bonusDeGema(h, 'regeneracao-por-rodada');
}

/** % a mais na eficácia das curas recebidas (bônus secundário). */
export const bonusCuraDeGemas = (h: HabilidadesArmaduraAtivas | undefined): number => bonusDeGema(h, 'cura-recebida');

/** Cura (% do HP máximo) ao vencer a luta (bônus secundário). */
export const curaAoVencerDeGemas = (h: HabilidadesArmaduraAtivas | undefined): number => bonusDeGema(h, 'cura-ao-vencer-a-luta');

/** Iniciativa: pontos somados à Agilidade só na hora de decidir quem age primeiro. */
export const iniciativaDeGemas = (h: HabilidadesArmaduraAtivas | undefined): number => bonusDeGema(h, 'iniciativa');

/** Dimensão Própria e o bônus secundário: rodadas a menos na recarga da habilidade racial. */
export function reducaoDaRecargaRacialDeGemas(h: HabilidadesArmaduraAtivas | undefined): number {
  return por([1, 2, 3], nivelDaGema(h, 'gema-dimensao-propria')) + bonusDeGema(h, 'reducao-da-recarga-da-habilidade-racial');
}

/** Recarga racial depois das gemas (arredondada, nunca abaixo de 1 rodada). */
export function recargaRacialComGemas(base: number, h: HabilidadesArmaduraAtivas | undefined): number {
  return Math.max(1, Math.round(base - reducaoDaRecargaRacialDeGemas(h)));
}

/** Memória Perfeita: quantos ataques já contados o contador da Especial e o da Ultimate têm no começo da luta. */
export function contadoresIniciaisDeGemas(h: HabilidadesArmaduraAtivas | undefined): { especial: number; ultimate: number } {
  const nivel = nivelDaGema(h, 'gema-memoria-perfeita');
  return { especial: nivel >= 3 ? 2 : nivel >= 1 ? 1 : 0, ultimate: nivel >= 2 ? 1 : 0 };
}

/** Chance (%) de o contador da Especial começar com +1 (bônus secundário). */
export const chanceDeContadorInicialDeGemas = (h: HabilidadesArmaduraAtivas | undefined): number => bonusDeGema(h, 'contador-da-especial-comeca-com-1');

/** Os campos de contador (Especial, Ultimate) de cada classe no combatente. */
export const CONTADORES_DA_CLASSE: Readonly<Record<string, { especial: string; ultimate: string }>> = {
  barbaro: { especial: 'contadorFuriaSelvagem', ultimate: 'contadorIraBarbaro' },
  cavaleiro: { especial: 'contadorPosturaGuardiao', ultimate: 'contadorJuramentoGuardiao' },
  feiticeiro: { especial: 'contadorExplosaoArcana', ultimate: 'contadorCataclismoArcano' },
  bandido: { especial: 'contadorRajadaGolpes', ultimate: 'contadorDancaLaminas' },
  profeta: { especial: 'contadorBencaoDivina', ultimate: 'contadorMilagreDivino' },
  samurai: { especial: 'contadorIaijutsu', ultimate: 'contadorCorteDoVazio' },
};
