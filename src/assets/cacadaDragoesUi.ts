import type { MapaDaCacada } from '@/assets/mapasDaCacada';

import retratoKaldrun from '@/assets/images/cacada-dragoes/retrato-kaldrun.webp';
import retratoDevorador from '@/assets/images/cacada-dragoes/retrato-devorador-de-essencia.webp';
import abaAcesa from '@/assets/images/cacada-dragoes/interface/aba-acesa.webp';
import abaApagada from '@/assets/images/cacada-dragoes/interface/aba-apagada.webp';
import abaCacarAcesa from '@/assets/images/cacada-dragoes/interface/aba-cacar-acesa.webp';
import abaCacarApagada from '@/assets/images/cacada-dragoes/interface/aba-cacar-apagada.webp';
import abaForjaAcesa from '@/assets/images/cacada-dragoes/interface/aba-forja-acesa.webp';
import abaForjaApagada from '@/assets/images/cacada-dragoes/interface/aba-forja-apagada.webp';
import barraGarantia from '@/assets/images/cacada-dragoes/interface/barra-garantia.webp';
import cabecalhoNeutro from '@/assets/images/cacada-dragoes/interface/cabecalho-neutro.webp';
import cabecalhoKaldrun from '@/assets/images/cacada-dragoes/interface/cabecalho-kaldrun.webp';
import cabecalhoDevorador from '@/assets/images/cacada-dragoes/interface/cabecalho-devorador.webp';
import cartaoNeutro from '@/assets/images/cacada-dragoes/interface/cartao-neutro.webp';
import cartaoKaldrun from '@/assets/images/cacada-dragoes/interface/cartao-kaldrun.webp';
import cartaoDevorador from '@/assets/images/cacada-dragoes/interface/cartao-devorador.webp';
import iconeEntrada from '@/assets/images/cacada-dragoes/interface/icone-entrada.webp';
import fragNeutro from '@/assets/images/cacada-dragoes/interface/icone-fragmento-neutro.webp';
import fragKaldrun from '@/assets/images/cacada-dragoes/interface/icone-fragmento-kaldrun.webp';
import fragDevorador from '@/assets/images/cacada-dragoes/interface/icone-fragmento-devorador.webp';
import painelNeutro from '@/assets/images/cacada-dragoes/interface/painel-forja-neutro.webp';
import painelKaldrun from '@/assets/images/cacada-dragoes/interface/painel-forja-kaldrun.webp';
import painelDevorador from '@/assets/images/cacada-dragoes/interface/painel-forja-devorador.webp';
import seletorKaldrun from '@/assets/images/cacada-dragoes/interface/seletor-kaldrun.webp';
import seletorKaldrunApagado from '@/assets/images/cacada-dragoes/interface/seletor-kaldrun-apagado.webp';
import seletorDevorador from '@/assets/images/cacada-dragoes/interface/seletor-devorador.webp';
import seletorDevoradorApagado from '@/assets/images/cacada-dragoes/interface/seletor-devorador-apagado.webp';
import seloVarredura from '@/assets/images/cacada-dragoes/interface/selo-varredura.webp';
import seloVitoria from '@/assets/images/cacada-dragoes/interface/selo-vitoria.webp';

/** Os dois dragões da Temporada 0 (ids estáveis, usados na arte, no servidor e no jogo). */
export type IdDoDragao = 'kaldrun' | 'devorador-de-essencia';

const url = (m: { src: string } | string): string => (typeof m === 'string' ? m : m.src);

/** A interface da tela das Caçadas dos Dragões (arte do Yuri, 19/12/2026). Cada peça tem a versão neutra e a de cada dragão. */
export const DRAGOES_UI = {
  abas: {
    cacar: { acesa: url(abaCacarAcesa), apagada: url(abaCacarApagada) },
    forja: { acesa: url(abaForjaAcesa), apagada: url(abaForjaApagada) },
    geral: { acesa: url(abaAcesa), apagada: url(abaApagada) },
  },
  barraGarantia: url(barraGarantia),
  cabecalho: { neutro: url(cabecalhoNeutro), kaldrun: url(cabecalhoKaldrun), 'devorador-de-essencia': url(cabecalhoDevorador) },
  cartao: { neutro: url(cartaoNeutro), kaldrun: url(cartaoKaldrun), 'devorador-de-essencia': url(cartaoDevorador) },
  iconeEntrada: url(iconeEntrada),
  fragmento: { neutro: url(fragNeutro), kaldrun: url(fragKaldrun), 'devorador-de-essencia': url(fragDevorador) },
  painelForja: { neutro: url(painelNeutro), kaldrun: url(painelKaldrun), 'devorador-de-essencia': url(painelDevorador) },
  seletor: {
    kaldrun: { aceso: url(seletorKaldrun), apagado: url(seletorKaldrunApagado) },
    'devorador-de-essencia': { aceso: url(seletorDevorador), apagado: url(seletorDevoradorApagado) },
  },
  seloVarredura: url(seloVarredura),
  seloVitoria: url(seloVitoria),
} as const;

export const RETRATO_DO_DRAGAO: Readonly<Record<IdDoDragao, string>> = {
  kaldrun: url(retratoKaldrun),
  'devorador-de-essencia': url(retratoDevorador),
};

/**
 * A arena de cada dragão: a fase 1 e a fase 3 (a variação dos 25% de vida). Vídeo de 8 s em repetição, 1024 x 1536, AV1 e H.264, e a
 * capa (o primeiro quadro). Os arquivos têm versão no nome (ficam em cache por um ano).
 */
const arena = (id: IdDoDragao, nome: string, fase: 1 | 3, versao = 1): MapaDaCacada => ({
  nome,
  imagem: `/images/cacada-dragoes/arena-${id}-f${fase}.webp`,
  videoAv1: `/videos/cacada-dragoes/arena-${id}-f${fase}-v${versao}.av1.mp4`,
  videoH264: `/videos/cacada-dragoes/arena-${id}-f${fase}-v${versao}.h264.mp4`,
});

export const ARENAS_DOS_DRAGOES: Readonly<Record<IdDoDragao, { fase1: MapaDaCacada; fase3: MapaDaCacada }>> = {
  kaldrun: { fase1: arena('kaldrun', 'Santuário de Kaldrun', 1), fase3: arena('kaldrun', 'Santuário de Kaldrun em ruínas', 3) },
  'devorador-de-essencia': { fase1: arena('devorador-de-essencia', 'Ninho do Devorador', 1), fase3: arena('devorador-de-essencia', 'Ninho do Devorador em brasa', 3) },
};
