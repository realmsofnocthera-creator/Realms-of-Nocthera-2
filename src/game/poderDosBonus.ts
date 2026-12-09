import type { FichaEquipamento } from '@/game/equipamento';
import { IDS_DAS_GEMAS_DE_ASSINATURA } from '@/rules/gemasHabilidades';
import { ELEMENTOS } from '@/rules/elements';
import { GAME_CONFIG } from '@/rules/config';
import { BONUS_DE_GEMA_MAP, PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR } from '@/rules/gemas';
import { PREFIXO_DO_GANCHO_DA_ARVORE_NO_MOTOR } from '@/game/combate/arvoreCombate';
import { PREFIXO_DA_RUNA_NO_MOTOR } from '@/game/combate/runasCombate';
import { EFEITOS_DE_RUNA_MAP } from '@/rules/runas';
import { ehGanchoCondicional, tipoDoNoDoGancho } from '@/rules/arvoreDosCaminhos';
import { HABILIDADES_ARMADURA_MAP } from '@/rules/habilidadesArmadura';
import {
  BONUS_DE_ECONOMIA,
  DEFESA_POR_PONTO_DE_PODER,
  FATOR_DO_EFEITO_CONDICIONAL,
  HP_POR_PONTO_DE_PODER,
  PODER_DA_PASSIVA_DE_CONJUNTO,
  PODER_DA_PEDRA_ANGULAR,
  PODER_DA_RUNA_POR_RARIDADE,
  PODER_DO_GANCHO_CONDICIONAL,
  PODER_DO_GANCHO_MODIFICADOR,
  PODER_DA_PASSIVA_UNICA_DE_CONJUNTO,
  PODER_DO_GATILHO_DE_EMBLEMA,
  PODER_NO_PICO_DO_BONUS,
  PODER_NO_PICO_DO_BONUS_DE_ECONOMIA,
  PODER_POR_NIVEL_DE_GEMA_DE_ASSINATURA,
} from '@/rules/poderTotal';

/**
 * O Poder dos bônus que NÃO são ponto de atributo (esses já valem 1 por ponto): HP e Defesa das peças, os percentuais da
 * arma, das cartas, dos emblemas e das gemas, as habilidades principais das gemas e as passivas de conjunto. Função pura da
 * ficha de equipamento. Pesos em `rules/poderTotal.ts` (proposta, a confirmar).
 */

/** Poder por 1 unidade de cada bônus, a partir do pico do bônus de gema (20 de Poder no pico). */
const porUnidade = (bonusId: string): number => PODER_NO_PICO_DO_BONUS / BONUS_DE_GEMA_MAP[bonusId].pico;

/** Os bônus de gema que a ficha já soma em outro lugar (atributos, HP, dano %, chance de status, resistência, Sobreescudo): não contam duas vezes. */
export const BONUS_DE_GEMA_JA_CONTADOS_NA_FICHA: ReadonlySet<string> = new Set([
  'forca-pontos', 'agilidade-pontos', 'sorte', 'inteligencia-pontos', 'arcano', 'vitalidade-pontos', 'vigor-pontos',
  'forca-pct', 'inteligencia-pct', 'vitalidade-pct', 'vigor-pct', 'agilidade-pct',
  'hp-maximo-pontos', 'hp-maximo-pct', 'dano-fisico', 'dano-magico', 'chance-de-aplicar-status',
  'resistencia-elemental-todos', 'sobreescudo-no-comeco-da-luta', 'sobreescudo-maximo',
]);

export interface ParteDoPoder {
  rotulo: string;
  valor: number;
}

/** O Poder dos ganchos da Árvore (`arvore:<gancho>` na ficha): Pedra 20, condicional 7 e os demais (Modificador, Notável de gancho) 12. */
export function poderDosGanchosDaArvore(habilidades: Readonly<Record<string, number>>): number {
  let total = 0;
  for (const [chave, valor] of Object.entries(habilidades)) {
    if (!chave.startsWith(PREFIXO_DO_GANCHO_DA_ARVORE_NO_MOTOR) || !(valor > 0)) continue;
    const id = chave.slice(PREFIXO_DO_GANCHO_DA_ARVORE_NO_MOTOR.length);
    const tipo = tipoDoNoDoGancho(id);
    if (!tipo) continue;
    total += tipo === 'pedra' ? PODER_DA_PEDRA_ANGULAR : ehGanchoCondicional(id) ? PODER_DO_GANCHO_CONDICIONAL : PODER_DO_GANCHO_MODIFICADOR;
  }
  return total;
}

/** O Poder das runas equipadas (`runa:<efeito>` na ficha): pela raridade, que sai do valor do efeito. */
export function poderDasRunas(habilidades: Readonly<Record<string, number>>): number {
  let total = 0;
  for (const [chave, valor] of Object.entries(habilidades)) {
    if (!chave.startsWith(PREFIXO_DA_RUNA_NO_MOTOR) || !(valor > 0)) continue;
    const efeito = EFEITOS_DE_RUNA_MAP[chave.slice(PREFIXO_DA_RUNA_NO_MOTOR.length)];
    const indice = efeito ? efeito.valores.indexOf(valor as (typeof efeito.valores)[number]) : -1;
    if (indice >= 0) total += PODER_DA_RUNA_POR_RARIDADE[indice];
  }
  return total;
}

export function partesDoPoderDosBonus(ficha: FichaEquipamento, mitigacaoDoEquipamento: number): ParteDoPoder[] {
  const partes: ParteDoPoder[] = [];
  const somar = (rotulo: string, valor: number) => {
    if (valor > 0) partes.push({ rotulo, valor });
  };
  const fx = ficha.emblemas;

  somar('HP das peças', ficha.hpExtra / HP_POR_PONTO_DE_PODER);
  somar('HP máximo em %', Math.max(0, ficha.hpPercentual) * porUnidade('hp-maximo-pct'));
  somar('Defesa das peças', mitigacaoDoEquipamento / DEFESA_POR_PONTO_DE_PODER);
  somar('Dano físico em %', Math.max(0, ficha.percentuais.danoFisico) * porUnidade('dano-fisico'));
  somar('Dano mágico em %', Math.max(0, ficha.percentuais.danoMagico) * porUnidade('dano-magico'));
  somar('Chance de crítico', Math.max(0, ficha.percentuais.chanceCritico) * porUnidade('chance-de-critico'));
  somar('Chance de aplicar status', Math.max(0, ficha.percentuais.chanceEfeitos) * porUnidade('chance-de-aplicar-status'));
  somar('Resistência elemental', (ELEMENTOS.reduce((s, el) => s + (ficha.resistenciaElemental[el] ?? 0), 0) / ELEMENTOS.length) * porUnidade('resistencia-elemental-todos'));
  somar('Sobreescudo inicial', (ficha.sobreescudoInicialPercentual ?? 0) * porUnidade('sobreescudo-no-comeco-da-luta'));
  somar('Sobreescudo máximo', (ficha.sobreescudoMaximoPercentual ?? 0) * porUnidade('sobreescudo-maximo'));

  // Emblemas: o que não entrou nos percentuais acima (ATQ, HP, iniciativa, crítico e resistência já entraram)
  const condicional = (l: readonly { percentual: number }[], bonusId: string) => l.reduce((s, e) => s + e.percentual, 0) * porUnidade(bonusId) * FATOR_DO_EFEITO_CONDICIONAL;
  somar('Emblemas: Defesa em %', fx.defPercentual * porUnidade('mitigacao'));
  somar('Emblemas: dano elemental', Object.values(fx.danoElemental).reduce((s, v) => s + (v ?? 0), 0) * porUnidade('dano-elemental'));
  somar('Emblemas: redução de dano', (fx.reducaoDano.fisico + fx.reducaoDano.magico + fx.reducaoDano.todos * 2 + fx.reducaoDano.chefes) * porUnidade('reducao-de-dano-fisico'));
  somar('Emblemas: efeitos de luta', condicional(fx.danoSe, 'dano-final') + condicional(fx.danoElementalSe, 'dano-elemental') + condicional(fx.danoCritico, 'dano-critico') + condicional(fx.criticoSe, 'chance-de-critico') + condicional(fx.ignorarDefesa, 'penetracao-de-defesa'));
  somar('Emblemas: golpes seguidos e ataque extra', fx.danoGolpesSeguidosPercentual * porUnidade('dano-final') + fx.chanceAtaqueAdicional * porUnidade('chance-de-repetir-o-golpe-com-50-do-dano'));
  somar('Emblemas: habilidades de gatilho', fx.gatilhos.length * PODER_DO_GATILHO_DE_EMBLEMA);
  somar('Emblemas: status', (fx.danoStatus.veneno + fx.danoStatus.sangramento + fx.danoStatus.queimadura) * porUnidade('dano-dos-status-que-voce-aplica') + (fx.duracaoStatus.veneno + fx.duracaoStatus.controle) * porUnidade('chance-de-1-rodada-nos-status-que-voce-aplica') + (fx.chanceStatus.congelamento + fx.chanceStatus.sono) * porUnidade('chance-de-aplicar-status') + fx.resistenciaStatusPercentual * porUnidade('resistencia-a-status') + (fx.reducaoDanoDeAfetados.veneno + fx.reducaoDanoDeAfetados.negativo) * porUnidade('reducao-de-dano-fisico'));

  // Gemas: os bônus secundários que não estão na ficha (Dano final, Dano crítico, Penetração, Mitigação, Reduções, Roubo de vida...)
  let secundariosDeGema = 0;
  const reducoes: Record<string, number> = {};
  for (const [chave, valor] of Object.entries(ficha.habilidades)) {
    if (!chave.startsWith(PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR) || !(valor > 0)) continue;
    const id = chave.slice(PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR.length);
    const def = BONUS_DE_GEMA_MAP[id];
    if (!def || BONUS_DE_GEMA_JA_CONTADOS_NA_FICHA.has(id)) continue;
    // Redução de dano: no combate passa de 80% e não vale mais, então no Poder também só conta até o teto (decidido pelo Yuri em 05/12/2026)
    if (id === 'reducao-de-dano-fisico' || id === 'reducao-de-dano-magico') {
      reducoes[id] = valor;
      continue;
    }
    secundariosDeGema += (valor / def.pico) * (BONUS_DE_ECONOMIA.has(id) ? PODER_NO_PICO_DO_BONUS_DE_ECONOMIA : PODER_NO_PICO_DO_BONUS);
  }
  for (const [id, valor] of Object.entries(reducoes)) {
    secundariosDeGema += (Math.min(valor, GAME_CONFIG.TETO_REDUCAO_DANO_PERCENTUAL) / BONUS_DE_GEMA_MAP[id].pico) * PODER_NO_PICO_DO_BONUS;
  }
  // Economia que a ficha já guardou à parte (XP, ouro e material raro das gemas) também vale, com o peso menor
  somar('Gemas: bônus secundários', secundariosDeGema);

  // Árvore dos Caminhos: os nós de gancho (os de bônus já entraram acima, pelo pico do bônus de gema)
  somar('Árvore: ganchos', poderDosGanchosDaArvore(ficha.habilidades));
  somar('Runas de Habilidade', poderDasRunas(ficha.habilidades));

  // Habilidade principal das gemas de assinatura (as que são de armadura já contam na tabela das habilidades de armadura)
  let assinaturas = 0;
  for (const [id, nivel] of Object.entries(ficha.habilidades)) {
    if (IDS_DAS_GEMAS_DE_ASSINATURA.has(id) && !HABILIDADES_ARMADURA_MAP[id] && nivel > 0) assinaturas += Math.min(3, nivel) * PODER_POR_NIVEL_DE_GEMA_DE_ASSINATURA;
  }
  somar('Gemas: habilidades de assinatura', assinaturas);

  // Bônus de conjunto Divino: cada passiva ativa; a das 6 peças é a única do conjunto
  const ativas = ficha.passivasDeConjuntoAtivas ?? [];
  somar('Conjunto Divino', ativas.reduce((s, id) => s + (id.endsWith(':6') || id.endsWith('-6') ? PODER_DA_PASSIVA_UNICA_DE_CONJUNTO : PODER_DA_PASSIVA_DE_CONJUNTO), 0));
  return partes;
}

export function poderDosBonus(ficha: FichaEquipamento, mitigacaoDoEquipamento: number): number {
  return Math.round(partesDoPoderDosBonus(ficha, mitigacaoDoEquipamento).reduce((s, p) => s + p.valor, 0));
}
