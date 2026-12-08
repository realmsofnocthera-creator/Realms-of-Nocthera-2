import { PREFIXO_DA_RUNA_NO_MOTOR } from '@/game/combate/runasCombate';
import { PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR } from '@/rules/gemas';
import { donosDoPersonagem, EFEITOS_DE_RUNA_MAP, ESPACOS_DA_RUNA, RARIDADES_DA_RUNA, RUNAS_MAP, type RunasDoPersonagem } from '@/rules/runas';

/** Runas que são só bônus de atributo: entram na ficha como o bônus de gema (Ritmo = +% de Agilidade). */
export const RUNAS_QUE_VIRAM_BONUS: Readonly<Record<string, string>> = { ritmo: 'agilidade-pct' };

/**
 * As runas equipadas no formato do motor: `runa:<efeito>` com o valor da raridade (e a Ritmo como `bonus:agilidade-pct`).
 * Só valem as runas da classe e da subclasse atual: a runa de uma subclasse antiga fica equipada, mas parada.
 */
export function bonusDasRunas(runas: RunasDoPersonagem | undefined, classeId: string | undefined, subclasseId: string | null | undefined): Record<string, number> {
  if (!runas || !classeId) return {};
  const donos = donosDoPersonagem(classeId, subclasseId);
  const total: Record<string, number> = {};
  for (const espaco of ESPACOS_DA_RUNA) {
    const equipada = runas.equipadas[espaco];
    const runa = equipada ? RUNAS_MAP[equipada.id] : undefined;
    if (!equipada || !runa || runa.espaco !== espaco || !donos.includes(runa.donoId)) continue;
    const valor = EFEITOS_DE_RUNA_MAP[runa.efeitoId].valores[RARIDADES_DA_RUNA.indexOf(equipada.raridade)];
    if (!(valor > 0)) continue;
    const bonus = RUNAS_QUE_VIRAM_BONUS[runa.efeitoId];
    const chave = bonus ? PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR + bonus : PREFIXO_DA_RUNA_NO_MOTOR + runa.efeitoId;
    total[chave] = (total[chave] ?? 0) + valor;
  }
  return total;
}

/** Soma dois mapas de bônus do motor (a Árvore e as runas entram juntas na ficha). */
export function somarBonusDoMotor(a: Readonly<Record<string, number>>, b: Readonly<Record<string, number>>): Record<string, number> {
  const total: Record<string, number> = { ...a };
  for (const [k, v] of Object.entries(b)) total[k] = Math.round(((total[k] ?? 0) + v) * 10000) / 10000;
  return total;
}
