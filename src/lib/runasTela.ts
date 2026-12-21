import { COR_DO_MELHOR_BONUS } from '@/lib/gemasBonus';
import { NOMES_DAS_RARIDADES_DE_GEMA } from '@/rules/gemas';
import { CLASSES } from '@/rules/classes';
import { DONOS_DE_RUNA, donosDoPersonagem, ESPACOS_DA_RUNA, NOME_DO_ESPACO, RARIDADES_DA_RUNA, RUNAS, RUNAS_MAP, textoDaRuna, type EspacoDaRuna, type RaridadeDaRuna, type Runa } from '@/rules/runas';
import { NIVEL_DAS_RUNAS } from '@/rules/poco';
import type { CharacterDocument } from '@/server/characterService';

export interface RunaNaTela {
  /** Identifica a cópia na tela: a runa e a raridade (a mesma runa em duas raridades são duas linhas). */
  chave: string;
  runa: Runa;
  raridade: RaridadeDaRuna;
  /** Quantas cópias dessa raridade o personagem tem no inventário (a equipada conta). */
  copias: number;
  nomeDaRaridade: string;
  cor: string;
  texto: { efeito: string; custo?: string; valor: number };
  equipada: boolean;
  /** Só a runa da classe ou da subclasse atual se equipa. */
  equipavel: boolean;
  donoNome: string;
  /** O efeito em cada uma das 7 raridades (a atual marcada). */
  tabela: { raridade: RaridadeDaRuna; nome: string; cor: string; efeito: string; atual: boolean }[];
}

export interface SlotNaTela {
  espaco: EspacoDaRuna;
  nomeDoEspaco: string;
  habilidade: string;
  equipada?: RunaNaTela;
}

export interface RunasNaTela {
  aberto: boolean;
  slots: SlotNaTela[];
  runas: RunaNaTela[];
}

export const chaveDaRuna = (runaId: string, raridade: RaridadeDaRuna) => `${runaId}|${raridade}`;

export function runaNaTela(runaId: string, raridade: RaridadeDaRuna, c: Pick<CharacterDocument, 'classeId' | 'subclasseAtualId' | 'runas'>): RunaNaTela {
  const runa = RUNAS_MAP[runaId];
  const donos = donosDoPersonagem(c.classeId, c.subclasseAtualId);
  return {
    chave: chaveDaRuna(runaId, raridade),
    runa,
    raridade,
    copias: c.runas?.possuidas[runaId]?.[raridade] ?? 0,
    nomeDaRaridade: NOMES_DAS_RARIDADES_DE_GEMA[raridade],
    cor: COR_DO_MELHOR_BONUS[raridade],
    texto: textoDaRuna(runa, raridade),
    equipada: c.runas?.equipadas[runa.espaco]?.id === runaId && c.runas?.equipadas[runa.espaco]?.raridade === raridade,
    equipavel: donos.includes(runa.donoId),
    donoNome: DONOS_DE_RUNA.find((d) => d.id === runa.donoId)?.nome ?? runa.donoId,
    tabela: RARIDADES_DA_RUNA.map((r) => ({ raridade: r, nome: NOMES_DAS_RARIDADES_DE_GEMA[r], cor: COR_DO_MELHOR_BONUS[r], efeito: textoDaRuna(runa, r).efeito, atual: r === raridade })),
  };
}

/** O que a tela de Runas mostra: as 3 habilidades com a runa equipada e as runas que o personagem tem (da maior raridade para a menor). */
export function runasDaTela(c: Pick<CharacterDocument, 'classeId' | 'subclasseAtualId' | 'runas' | 'grau' | 'nivel'>): RunasNaTela {
  const classe = CLASSES.find((x) => x.id === c.classeId);
  const habilidades: Record<EspacoDaRuna, string> = {
    basico: classe?.progressao.ataqueBasico.nome ?? '',
    especial: classe?.progressao.habilidadeEspecial.nome ?? '',
    ultimate: classe?.progressao.ultimate.nome ?? '',
  };
  const possuidas = c.runas?.possuidas ?? {};
  const todas = RUNAS.flatMap((r) => RARIDADES_DA_RUNA.filter((rar) => (possuidas[r.id]?.[rar] ?? 0) > 0).map((rar) => runaNaTela(r.id, rar, c)));
  return {
    aberto: c.grau === 2 && c.nivel >= NIVEL_DAS_RUNAS,
    slots: ESPACOS_DA_RUNA.map((espaco) => {
      const e = c.runas?.equipadas[espaco];
      return { espaco, nomeDoEspaco: NOME_DO_ESPACO[espaco], habilidade: habilidades[espaco], ...(e && (possuidas[e.id]?.[e.raridade] ?? 0) > 0 ? { equipada: runaNaTela(e.id, e.raridade, c) } : {}) };
    }),
    runas: todas.sort((a, b) => RARIDADES_DA_RUNA.indexOf(b.raridade) - RARIDADES_DA_RUNA.indexOf(a.raridade) || a.runa.id.localeCompare(b.runa.id)),
  };
}
