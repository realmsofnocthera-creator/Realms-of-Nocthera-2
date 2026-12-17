import imgBotao from './images/temporada/botao.webp';
import imgFolha from './images/temporada/botao-folha.webp';
import imgFundo from './images/temporada/fundo.webp';
import { srcDaImagem } from '@/assets/srcDaImagem';

/**
 * Arte da Temporada (do Yuri, 17/12/2026): o botão do Hub (300×100), a folha com os 12 quadros do botão animado (3600×100)
 * e o cenário da Convergência Dracônica (900×1600, 9:16), onde ficam os pontos de cada modo.
 */
export const TEMPORADA_UI = {
  botao: srcDaImagem(imgBotao),
  botaoFolha: srcDaImagem(imgFolha),
  fundo: srcDaImagem(imgFundo),
} as const;
