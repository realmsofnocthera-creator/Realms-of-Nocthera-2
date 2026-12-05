import type { EfeitoDoNo, TipoDeNo } from '@/rules/arvoreDosCaminhos';

/** Arte PROVISÓRIA da Árvore dos Caminhos (05/12/2026, fonte em scripts/arte/arvore.px.js), para o Yuri trocar pela final. */
const PASTA = '/images/arvore';

export const MOLDURA_DO_NO: Readonly<Record<TipoDeNo, string>> = {
  menor: `${PASTA}/no-menor.webp`,
  notavel: `${PASTA}/no-notavel.webp`,
  modificador: `${PASTA}/no-modificador.webp`,
  escolha: `${PASTA}/no-escolha.webp`,
  pedra: `${PASTA}/no-pedra.webp`,
};

export type GlifoDaArvore = 'espada' | 'escudo' | 'coracao' | 'raio' | 'olho' | 'chama' | 'moeda' | 'gota' | 'estrela' | 'cranio' | 'runa' | 'cadeia';
export const iconeDoGlifo = (g: GlifoDaArvore): string => `${PASTA}/g-${g}.webp`;
/** O ícone da Árvore no menu do Desenvolvimento. */
export const ICONE_DA_ARVORE = iconeDoGlifo('runa');

/** O tamanho de cada moldura na tela (em cqw): a Pedra angular é a maior. */
export const TAMANHO_DO_NO: Readonly<Record<TipoDeNo, number>> = { menor: 13, notavel: 15, modificador: 15, escolha: 15, pedra: 19 };

/** As cores dos 3 Caminhos de cada classe (o brilho do nó aberto e a linha), na ordem em que aparecem. */
export const COR_DO_CAMINHO: readonly string[] = ['#6FE3EE', '#E7C46A', '#E0707A'];

const POR_BONUS: readonly [RegExp, GlifoDaArvore][] = [
  [/chefes/, 'cranio'],
  [/reflexo|repetir/, 'cadeia'],
  [/elemental|status|queimadura|veneno/, 'chama'],
  [/cura|regeneracao|roubo/, 'gota'],
  [/reducao|mitigacao|sobreescudo|resistencia|ignorar/, 'escudo'],
  [/^hp|vitalidade|vigor/, 'coracao'],
  [/iniciativa|agilidade|recarga|contador/, 'raio'],
  [/critico|sorte|penetracao|pouca-vida/, 'olho'],
  [/ouro|xp|material/, 'moeda'],
  [/ultimate|especial|inteligencia|arcano/, 'estrela'],
  [/dano|forca/, 'espada'],
];

const POR_TEXTO: readonly [RegExp, GlifoDaArvore][] = [
  [/sobreescudo|postura|muralha|escudo|dano recebido/i, 'escudo'],
  [/cura|recupera|regenera/i, 'gota'],
  [/devolve|reflete|retalia/i, 'cadeia'],
  [/queima|veneno|sangr|fogo|chama/i, 'chama'],
  [/cr[ií]tico|alvo|marc/i, 'olho'],
  [/dano|golpe|ataque/i, 'espada'],
];

/** O glifo do nó: pelo bônus que ele dá, ou (nos ganchos) pelo que o texto fala; sem pista, a runa. */
export function glifoDoEfeito(e: EfeitoDoNo): GlifoDaArvore {
  if (e.tipo === 'bonus') return POR_BONUS.find(([r]) => r.test(e.bonusId))?.[1] ?? 'estrela';
  return POR_TEXTO.find(([r]) => r.test(e.texto))?.[1] ?? 'runa';
}
