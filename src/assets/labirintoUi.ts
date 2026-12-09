import type { DificuldadeDoLabirinto, TipoDeSala } from '@/rules/labirinto';
import { GUARDIAO } from '@/rules/labirinto';
import { ANIMACAO_DO_MONSTRO } from '@/lib/cacadaArte';

/**
 * Os ícones do Labirinto das Raízes (pixel art PROVISÓRIA feita pelo Claude em 04/12/2026, `scripts/arte/labirinto.px.js`,
 * instalada por `scripts/arte/instalar-labirinto.py`; 34 x 34): as salas (portas), os 4 itens do modo e as 8 bênçãos.
 */
const PASTA = '/images/labirinto/icones';

export const ICONE_DA_SALA: Readonly<Record<TipoDeSala, string>> = {
  luta: `${PASTA}/sala-luta.webp`,
  elite: `${PASTA}/sala-elite.webp`,
  fonte: `${PASTA}/sala-fonte.webp`,
  altar: `${PASTA}/sala-altar.webp`,
  mercador: `${PASTA}/sala-mercador.webp`,
  chefe: `${PASTA}/sala-chefe.webp`,
};

/** Os 4 itens do modo (os ids do inventário são os nomes dos arquivos). */
export const ICONE_DO_ITEM_DO_LABIRINTO: Readonly<Record<string, string>> = Object.fromEntries(
  ['fragmento-de-raizes', 'nucleo-de-raizes', 'seiva-abissal', 'amago-da-arvore-morta'].map((id) => [id, `${PASTA}/item-${id}.webp`])
);

export const iconeDaBencao = (id: string): string => `${PASTA}/bencao-${id}.webp`;

/** O Guardião de cada dificuldade, animado (a Besta das Raízes e a Viúva Alada, arte do Yuri). */
export const ANIMACAO_DO_GUARDIAO = (dificuldade: DificuldadeDoLabirinto) => ANIMACAO_DO_MONSTRO[GUARDIAO[dificuldade].id];

/**
 * Onde ficam as entradas desenhadas em cada mapa (em % da largura e da altura do mapa, 2:3), para pôr as portas em cima delas e
 * para o zoom "entrar na porta" ter para onde ir. Com 1 porta: a de cima; com 2: a de baixo-esquerda e a de cima; com 3: as três.
 */
type PontoNoMapa = { x: number; y: number };
const ENTRADAS: Readonly<Record<DificuldadeDoLabirinto, { cima: PontoNoMapa; esquerda: PontoNoMapa; direita: PontoNoMapa }>> = {
  normal: { cima: { x: 60, y: 11 }, esquerda: { x: 12, y: 80 }, direita: { x: 89, y: 11 } },
  infernal: { cima: { x: 61, y: 16 }, esquerda: { x: 14, y: 85 }, direita: { x: 94, y: 29 } },
};

export function posicoesDasPortas(dificuldade: DificuldadeDoLabirinto, quantas: number): PontoNoMapa[] {
  const e = ENTRADAS[dificuldade];
  return quantas <= 1 ? [e.cima] : quantas === 2 ? [e.esquerda, e.cima] : [e.esquerda, e.cima, e.direita];
}
