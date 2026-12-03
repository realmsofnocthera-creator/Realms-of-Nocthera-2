import { gemasEquipadas, type GemaDoPersonagem } from '@/game/gemasPersonagem';
import { pesosDosValoresDaFaixa, reajustarPesosPorCategoria, valoresDaFaixa } from '@/game/gemas';
import {
  BONUS_DE_GEMA_ATIVOS,
  BONUS_DE_GEMA_MAP,
  CHANCE_DO_SECUNDARIO_POR_RARIDADE,
  intervaloDoBonus,
  type RaridadeDeGema,
} from '@/rules/gemas';
import { valorDoBonusEscrito } from '@/rules/gemasDescricoes';
import type { CharacterDocument } from '@/server/characterService';

/**
 * Bônus secundários das gemas na tela (sem React): a cor de cada valor (do pior ao melhor da faixa da raridade), a soma real
 * das gemas equipadas, a comparação ao engastar e as chances reais da Lapidação. Cores pedidas pelo Yuri em 03/12/2026.
 */

/** A cor do valor máximo da faixa de cada raridade (a do pior valor é sempre o branco). Mítico é vermelho, como as armas Míticas. */
export const COR_DO_MELHOR_BONUS: Readonly<Record<RaridadeDeGema, string>> = {
  comum: '#B8B8B8',
  raro: '#5FCB6A',
  muitoRaro: '#5AA7F0',
  epico: '#C27BF0',
  lendario: '#F3B13C',
  mitico: '#E5484D',
  divino: '#FFF4D6',
};

const BRANCO: readonly [number, number, number] = [255, 255, 255];
const hexParaRgb = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgbParaHex = (c: readonly number[]): string => `#${c.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('')}`;

/** Onde o valor está na faixa da raridade: 0 = o pior valor possível, 1 = o máximo. */
export function posicaoNaFaixa(bonusId: string, raridade: RaridadeDeGema, valor: number): number {
  const def = BONUS_DE_GEMA_MAP[bonusId];
  if (!def || raridade === 'comum') return 0;
  const [min, max] = intervaloDoBonus(def, raridade);
  if (max <= min) return 1;
  return Math.max(0, Math.min(1, (valor - min) / (max - min)));
}

/** Do branco (pior valor) à cor da raridade (valor máximo). */
export function corDoBonus(raridade: RaridadeDeGema, posicao: number): string {
  const p = Math.max(0, Math.min(1, posicao));
  const alvo = hexParaRgb(COR_DO_MELHOR_BONUS[raridade]);
  return rgbParaHex(BRANCO.map((b, i) => b + (alvo[i] - b) * p));
}

/** O nome do bônus nas listas: "Força (pontos)" e "Força (%)" não se confundem. */
export function rotuloDoBonus(bonusId: string): string {
  const def = BONUS_DE_GEMA_MAP[bonusId];
  if (!def) return bonusId;
  if (bonusId.endsWith('-pct')) return `${def.nome} (%)`;
  if (bonusId.endsWith('-pontos')) return `${def.nome} (pontos)`;
  return def.nome;
}

export interface BonusDaGemaTela {
  bonusId: string;
  texto: string;
  /** 0 a 1 dentro da faixa da raridade. */
  posicao: number;
  cor: string;
  /** É o valor máximo da faixa (ganha o selo ✦ e, no Divino, o brilho pulsante). */
  maximo: boolean;
  pulsa: boolean;
}

export function bonusDaGemaParaTela(raridade: RaridadeDeGema, bonusId: string, valor: number, texto: string): BonusDaGemaTela {
  const posicao = posicaoNaFaixa(bonusId, raridade, valor);
  const maximo = raridade !== 'comum' && posicao >= 0.999;
  return { bonusId, texto, posicao, cor: corDoBonus(raridade, posicao), maximo, pulsa: maximo && raridade === 'divino' };
}

// ---------------------------------------------------------------------------------------------------------------------
// Soma real dos bônus (as gemas engastadas no que está equipado)

export interface LinhaDeSoma {
  bonusId: string;
  nome: string;
  total: number;
  texto: string;
  /** Em quantas gemas aparece. */
  gemas: number;
  categoria: number;
}

type CampoDoPersonagem = Pick<CharacterDocument, 'gemas' | 'armas' | 'armaduras' | 'equipamento'>;

/** Os itens (arma e peças) que o personagem está usando, com as gemas engastadas. */
function itensEquipados(c: CampoDoPersonagem): { gemas?: string[] }[] {
  const itens: { gemas?: string[] }[] = [];
  for (const id of Object.values(c.equipamento?.armadura ?? {})) {
    const p = c.armaduras?.find((a) => a.id === id);
    if (p) itens.push(p);
  }
  const arma = c.equipamento?.armaId ? c.armas?.find((a) => a.id === c.equipamento?.armaId) : undefined;
  if (arma) itens.push(arma);
  return itens;
}

export function somaDosBonusDeGemas(gemas: readonly Pick<GemaDoPersonagem, 'secundarios'>[]): LinhaDeSoma[] {
  const soma = new Map<string, { total: number; gemas: number }>();
  for (const g of gemas) for (const s of g.secundarios) {
    const atual = soma.get(s.bonusId) ?? { total: 0, gemas: 0 };
    soma.set(s.bonusId, { total: atual.total + s.valor, gemas: atual.gemas + 1 });
  }
  return [...soma.entries()]
    .map(([bonusId, v]) => {
      const def = BONUS_DE_GEMA_MAP[bonusId];
      return { bonusId, nome: rotuloDoBonus(bonusId), total: v.total, texto: def ? valorDoBonusEscrito(def.unidade, v.total) : String(v.total), gemas: v.gemas, categoria: def?.categoria ?? 9 };
    })
    .sort((a, b) => a.categoria - b.categoria || a.nome.localeCompare(b.nome, 'pt-BR'));
}

/** A soma real, bônus a bônus, das gemas engastadas no equipamento em uso. Pontos de atributo e % somam separados (são bônus diferentes). */
export function somaDosBonusEquipados(c: CampoDoPersonagem): LinhaDeSoma[] {
  return somaDosBonusDeGemas(gemasEquipadas(c.gemas ?? [], itensEquipados(c)));
}

export interface LinhaDeComparacao {
  bonusId: string;
  nome: string;
  antes: string;
  depois: string;
  delta: string;
}

/** O que muda na soma dos bônus se a gema for engastada (e o equipamento estiver em uso). */
export function compararEngaste(c: CampoDoPersonagem, gema: Pick<GemaDoPersonagem, 'secundarios'>): LinhaDeComparacao[] {
  const antes = new Map(somaDosBonusEquipados(c).map((l) => [l.bonusId, l.total]));
  return gema.secundarios.map((s) => {
    const def = BONUS_DE_GEMA_MAP[s.bonusId];
    const a = antes.get(s.bonusId) ?? 0;
    const escrever = (v: number) => (def ? valorDoBonusEscrito(def.unidade, v) : String(v));
    return { bonusId: s.bonusId, nome: rotuloDoBonus(s.bonusId), antes: escrever(a), depois: escrever(a + s.valor), delta: escrever(s.valor) };
  });
}

// ---------------------------------------------------------------------------------------------------------------------
// Chances reais da Lapidação (o botão "?")

export interface LinhaDeChance {
  bonusId: string;
  nome: string;
  categoria: number;
  /** Chance de este bônus ser o sorteado num encaixe livre (sem repetir os que já estão na gema). */
  chance: number;
  min: string;
  max: string;
  /** Chance do valor máximo da faixa (1%) e do valor do meio da faixa para cima. */
  chanceDoMaximo: number;
  chanceDeFicarNaMetadeDeCima: number;
  valorMaisComum: string;
}

/** As chances de cada bônus e de cada valor ao lapidar uma gema da raridade, dado o que já está travado nela. */
export function chancesDaLapidacao(raridade: RaridadeDeGema, jaNaGema: readonly string[]): LinhaDeChance[] {
  if (raridade === 'comum') return [];
  const usados = new Set(jaNaGema);
  const livres = BONUS_DE_GEMA_ATIVOS.filter((b) => !usados.has(b.id));
  const categorias = [1, 2, 3, 4] as const;
  const pesos = reajustarPesosPorCategoria(CHANCE_DO_SECUNDARIO_POR_RARIDADE[raridade], categorias.map((cat) => livres.some((b) => b.categoria === cat)));
  const total = pesos.reduce((s, p) => s + p, 0);
  return livres
    .map((b) => {
      const doGrupo = livres.filter((x) => x.categoria === b.categoria).length;
      const chance = total > 0 ? pesos[b.categoria - 1] / total / doGrupo : 0;
      const valores = valoresDaFaixa(b, raridade);
      const p = pesosDosValoresDaFaixa(valores.length);
      const soma = p.reduce((a, x) => a + x, 0);
      const metade = valores.length / 2;
      const [min, max] = intervaloDoBonus(b, raridade);
      const idxComum = 0;
      return {
        bonusId: b.id,
        nome: rotuloDoBonus(b.id),
        categoria: b.categoria,
        chance,
        min: valorDoBonusEscrito(b.unidade, min),
        max: valorDoBonusEscrito(b.unidade, max),
        chanceDoMaximo: p[p.length - 1] / soma,
        chanceDeFicarNaMetadeDeCima: p.reduce((a, x, i) => a + (i >= metade ? x : 0), 0) / soma,
        valorMaisComum: valorDoBonusEscrito(b.unidade, valores[idxComum]),
      };
    })
    .filter((l) => l.chance > 0)
    .sort((a, b) => a.categoria - b.categoria || b.chance - a.chance || a.nome.localeCompare(b.nome, 'pt-BR'));
}
