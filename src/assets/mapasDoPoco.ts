import type { MapaDaCacada } from '@/assets/mapasDaCacada';

/**
 * A arte do Poço sem Fundo (arte final e animada do Yuri, 07/12/2026): o mapa das lutas (720 x 1080, a grade de 360 x 540 em
 * dobro) e o fundo da tela do modo (480 x 720). Vídeo de 4 s em repetição, AV1 e H.264, com a capa (primeiro quadro) enquanto
 * carrega e para quem pede "reduzir movimento". Versão no nome porque os arquivos ficam em cache por um ano.
 */
const arte = (id: 'mapa' | 'fundo', nome: string, versao = 1): MapaDaCacada => ({
  nome,
  imagem: `/images/poco/${id}-v${versao}.webp`,
  videoAv1: `/videos/poco/${id}-v${versao}.av1.mp4`,
  videoH264: `/videos/poco/${id}-v${versao}.h264.mp4`,
});

export const MAPA_DO_POCO: MapaDaCacada = arte('mapa', 'Poço sem Fundo');
export const FUNDO_DO_POCO: MapaDaCacada = arte('fundo', 'O Poço sem Fundo, visto de baixo');

/** O pódio (200 x 128) e as medalhas do ranking do dia (40 x 56), do Yuri. */
export const PODIO_DO_POCO = '/images/poco/podio.webp';
export const MEDALHAS_DO_POCO: Readonly<Record<1 | 2 | 3, string>> = {
  1: '/images/poco/medalha_ouro.webp',
  2: '/images/poco/medalha_prata.webp',
  3: '/images/poco/medalha_bronze.webp',
};

/** O ícone de cada uma das 12 cartas (24 x 24) e a caixa de runa (32 x 32): arte provisória de 07/12/2026, fonte em scripts/arte/poco.px.js. */
export const iconeDaCartaDoPoco = (id: string): string => `/images/poco/cartas/${id}.webp`;
export const CAIXA_DE_RUNA = { fechada: '/images/poco/caixa-runa.webp', aberta: '/images/poco/caixa-runa-aberta.webp' } as const;
