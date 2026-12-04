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
