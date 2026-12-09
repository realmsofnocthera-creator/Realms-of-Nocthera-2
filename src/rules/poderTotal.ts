import { HABILIDADES_ARMADURA_MAP } from '@/rules/habilidadesArmadura';

/**
 * Poder Total do personagem (Ranking principal), decidido a partir do pedido do Yuri de 10/11/2026: a soma dos atributos
 * efetivos (os gravados, o Reforço de Habilidade, o equipamento, as peças de armadura, os emblemas e a Alma) mais os pontos
 * das habilidades de armadura. Os pontos por nível das habilidades são PROPOSTA do Claude, a confirmar: o ponto de
 * atributo vale 1 e uma habilidade de armadura vale o dobro por nível (uma peça Mítica sorteia 30 a 45 pontos de atributo,
 * então 2 habilidades no nível 3 somam 12, algo como um terço); as exclusivas dos monstros 9★ valem o dobro disso.
 */
export const PODER_POR_NIVEL_DE_HABILIDADE = 2;
export const PODER_POR_NIVEL_DE_HABILIDADE_EXCLUSIVA = 4;

/** Os pontos de Poder Total das habilidades de armadura em vigor (o nível já vem somado entre as peças e limitado ao máximo). */
export function poderDasHabilidadesDeArmadura(habilidades: Readonly<Record<string, number>> | undefined): number {
  let total = 0;
  for (const [id, nivel] of Object.entries(habilidades ?? {})) {
    const def = HABILIDADES_ARMADURA_MAP[id];
    if (!def || !(nivel > 0)) continue;
    const porNivel = def.exclusivaDe ? PODER_POR_NIVEL_DE_HABILIDADE_EXCLUSIVA : PODER_POR_NIVEL_DE_HABILIDADE;
    total += Math.min(nivel, def.nivelMaximo) * porNivel;
  }
  return total;
}

// ---------------------------------------------------------------------------------------------------------------------
// Poder de tudo o que dá bônus (pedido do Yuri em 03/12/2026): PROPOSTA do Claude, a confirmar.
//
// A régua é a do próprio desenho das gemas: o valor MÁXIMO de cada bônus secundário (o pico da gema Divina) vale o mesmo
// que o pico de uma gema em pontos de atributo (20 pontos de Força = 20 de Poder). Assim todo bônus tem um preço por
// unidade que sai do pico dele, e o mesmo preço vale para a carta, o emblema, a arma e a peça que dão o mesmo bônus.

/** O Poder de um bônus secundário de gema no valor do pico (Divina). Os de economia (XP, ouro, material) valem menos: não ajudam a lutar. */
export const PODER_NO_PICO_DO_BONUS = 20;
export const PODER_NO_PICO_DO_BONUS_DE_ECONOMIA = 8;
export const BONUS_DE_ECONOMIA: ReadonlySet<string> = new Set(['xp-ganho', 'ouro-ganho', 'chance-de-material-raro-sorte-do-cacador']);

/** Pontos de HP (Vida das peças, elmo e luvas) por ponto de Poder: 5 de HP é 1 de Vigor. */
export const HP_POR_PONTO_DE_PODER = 5;
/** Defesa fixa (peitoral e perneiras) por ponto de Poder: 1 para 1, como o atributo sorteado da mesma peça. */
export const DEFESA_POR_PONTO_DE_PODER = 1;
/** Habilidade principal das gemas de assinatura: por nível (como a exclusiva de monstro). */
export const PODER_POR_NIVEL_DE_GEMA_DE_ASSINATURA = PODER_POR_NIVEL_DE_HABILIDADE_EXCLUSIVA;
/** Passiva de bônus de conjunto Divino ativa (2, 4 e 5 peças) e a passiva única das 6 peças. */
export const PODER_DA_PASSIVA_DE_CONJUNTO = 25;
export const PODER_DA_PASSIVA_UNICA_DE_CONJUNTO = 60;
/** Habilidade de emblema com gatilho de luta (cada uma). */
export const PODER_DO_GATILHO_DE_EMBLEMA = 10;
/** Efeito de emblema que só vale com uma condição de luta: metade do preço do efeito sempre ligado. */
export const FATOR_DO_EFEITO_CONDICIONAL = 0.5;

// Árvore dos Caminhos (proposta, a confirmar): os nós de bônus (Menor, Notável, Escolha) já valem pelo pico do bônus de gema que dão.
// Os nós de gancho (efeito de habilidade, condição de luta, Pedra angular) não têm número para o preço por pico, então valem por tipo.
/** Modificador de habilidade (e Notável de gancho): um pouco menos que um Notável de bônus (13,3 de Poder). */
export const PODER_DO_GANCHO_MODIFICADOR = 12;
/** Nó condicional (HP alto, HP baixo, alvo sob status...): metade do Notável de bônus, como o efeito condicional de emblema. */
export const PODER_DO_GANCHO_CONDICIONAL = 7;
/** Pedra angular (1× por luta, abaixo de 30% de HP): o mesmo que uma passiva de conjunto menor. */
export const PODER_DA_PEDRA_ANGULAR = 20;
/**
 * Runa de Habilidade equipada, por raridade (Comum a Divino). Proposta do Claude (08/12/2026), a confirmar: a Divina vale como a
 * Pedra angular da Árvore. A Ritmo não entra aqui: a Agilidade dela já conta como ponto de atributo.
 */
export const PODER_DA_RUNA_POR_RARIDADE: readonly number[] = [4, 6, 8, 10, 13, 16, 20];
