import { aplicarEquipamentoAosAtributos, calcularFichaEquipamento, mitigacaoDoEquipamento } from '@/game/equipamento';
import { calcularPoderTotal } from '@/game';
import { bonusDaArvore, type ArvoreDoPersonagem } from '@/game/arvorePersonagem';
import { partesDoPoderDosBonus, poderDosBonus, type ParteDoPoder } from '@/game/poderDosBonus';
import { buildDaClasse, equipamentoDaSimulacao, pontosBaseDaClasse, somasDeBonusNoPico } from '@/game/gemasCombateSimulacao';
import { aplicarBonusDeGemasNaFicha } from '@/game/equipamento';
import { PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR } from '@/rules/gemas';
import { poderDasHabilidadesDeArmadura } from '@/rules/poderTotal';

/** O Poder máximo alcançável hoje (nível 60, conjunto Divino 12★ no pico, 11 gemas Divinas no pico). Só para o relatório `docs/PODER_TOTAL.md`. */
export interface PoderMaximo {
  classeId: string;
  atributos: number;
  habilidadesDeArmadura: number;
  bonus: number;
  total: number;
  partes: ParteDoPoder[];
}

/** `arvore`: os nós abertos da Árvore dos Caminhos (sem ela, o Poder é o de antes da Árvore). */
export function poderMaximoDaClasse(classeId: string, arvore?: ArvoreDoPersonagem): PoderMaximo {
  const base = pontosBaseDaClasse(classeId);
  const eq = equipamentoDaSimulacao(classeId, 'divino12');
  const ficha = calcularFichaEquipamento(eq.equipamento, eq.armas, eq.armaduras);
  for (const [id, v] of Object.entries(somasDeBonusNoPico(classeId))) ficha.habilidades[PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR + id] = v;
  if (arvore) for (const [chave, v] of Object.entries(bonusDaArvore(arvore, classeId))) ficha.habilidades[chave] = (ficha.habilidades[chave] ?? 0) + v;
  aplicarBonusDeGemasNaFicha(ficha);
  const efetivos = aplicarEquipamentoAosAtributos(base, ficha);
  const mit = mitigacaoDoEquipamento(ficha);
  const atributos = calcularPoderTotal(efetivos);
  const habilidadesDeArmadura = poderDasHabilidadesDeArmadura(ficha.habilidades);
  const partes = partesDoPoderDosBonus(ficha, mit);
  const bonus = poderDosBonus(ficha, mit);
  return { classeId, atributos, habilidadesDeArmadura, bonus, total: atributos + habilidadesDeArmadura + bonus, partes };
}
void buildDaClasse;
