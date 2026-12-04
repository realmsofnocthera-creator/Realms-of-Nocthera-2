import type { MapaDaCacada } from '@/assets/mapasDaCacada';
import type { DificuldadeDoLabirinto } from '@/rules/labirinto';

/**
 * Os 2 mapas do Labirinto das Raízes (arte animada do Yuri, 04/12/2026): o Normal (raízes e musgo) e o Infernal (raízes em
 * brasa). Vídeo de 4 s em repetição, 720 x 1080 (a grade de pixel do Yuri, 360 x 540, em dobro), AV1 e H.264, e a capa (o
 * primeiro quadro) enquanto carrega e para quem pede "reduzir movimento". Fundo da tela do modo e das lutas dele.
 * Os arquivos têm versão no nome porque ficam em cache por um ano: ao trocar um vídeo, troque a versão.
 */
const mapa = (id: DificuldadeDoLabirinto, nome: string, versao = 1): MapaDaCacada => ({
  nome,
  imagem: `/images/labirinto/mapa-${id}-v${versao}.webp`,
  videoAv1: `/videos/labirinto/mapa-${id}-v${versao}.av1.mp4`,
  videoH264: `/videos/labirinto/mapa-${id}-v${versao}.h264.mp4`,
});

export const MAPAS_DO_LABIRINTO: Readonly<Record<DificuldadeDoLabirinto, MapaDaCacada>> = {
  normal: mapa('normal', 'Labirinto das Raízes'),
  infernal: mapa('infernal', 'Labirinto das Raízes Infernal'),
};
