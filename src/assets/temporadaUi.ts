import imgBotao from './images/temporada/botao.webp';
import imgFolha from './images/temporada/botao-folha.webp';
import { srcDaImagem } from '@/assets/srcDaImagem';

/** Arte da Temporada (do Yuri, 17/12/2026): o botão do Hub (300×100) e a folha com os 12 quadros do botão animado (3600×100). */
export const TEMPORADA_UI = {
  botao: srcDaImagem(imgBotao),
  botaoFolha: srcDaImagem(imgFolha),
} as const;
