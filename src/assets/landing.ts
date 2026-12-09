/**
 * Artes da página inicial. Cada arte nova entra trocando o `src` (ou preenchendo um que está `null`).
 * Enquanto a arte não existe, a página usa a arte atual como substituta.
 * Ver o briefing "GUIA_DE_ESTILO_E_BRIEFING_INICIAL" para tamanho e descrição de cada uma.
 */
export interface CamadaDoTopo {
  id: string;
  /** Caminho em /public; null = ainda não existe. */
  src: string | null;
  /** Mesma arte em AVIF (bem mais leve; navegadores antigos usam o `src`). */
  srcAvif?: string;
  /** 0 = parada; 1 = anda junto com a rolagem. Camadas da frente andam mais. */
  velocidade: number;
  /** Posição da arte quando a tela corta (formato do object-position do CSS). */
  posicao?: string;
  /** true = arte em grade de pixels (ampliação sem suavizar); false = arte grande, suavizada. */
  pixel?: boolean;
}

export const CAMADAS_DO_TOPO: readonly CamadaDoTopo[] = [
  { id: 'ceu', src: '/images/landing-topo.webp', srcAvif: '/images/landing-topo.avif', velocidade: 0.08, posicao: '22% 70%', pixel: false },
  { id: 'fundo', src: null, velocidade: 0.12 },
  { id: 'meio', src: null, velocidade: 0.2 },
  { id: 'frente', src: null, velocidade: 0.32 },
];

/** Logo (dragão e título, em dourado). Sem a arte, o título aparece escrito na fonte pixel. */
export const LOGO_DA_PAGINA_INICIAL: string | null = '/images/landing-logo.webp';
/** Herói de costas (128×192) no topo. */
export const HEROI_DO_TOPO: string | null = null;

const PASTA = '/images/landing/';

/** Retratos de corpo inteiro (240×360, fundo transparente). */
export const RETRATOS_DE_POVOS: Readonly<Record<string, string>> = {
  anao: `${PASTA}povo-anao.webp`,
  humano: `${PASTA}povo-humano.webp`,
  elfo: `${PASTA}povo-elfo.webp`,
  orc: `${PASTA}povo-orc.webp`,
  vampiro: `${PASTA}povo-vampiro.webp`,
  draconiano: `${PASTA}povo-draconiano.webp`,
};

export const RETRATOS_DE_VOCACOES: Readonly<Record<string, string>> = {
  barbaro: `${PASTA}vocacao-barbaro.webp`,
  cavaleiro: `${PASTA}vocacao-cavaleiro.webp`,
  feiticeiro: `${PASTA}vocacao-feiticeiro.webp`,
  bandido: `${PASTA}vocacao-bandido.webp`,
  profeta: `${PASTA}vocacao-profeta.webp`,
  samurai: `${PASTA}vocacao-samurai.webp`,
};

/** Ícones quadrados (128×128): rosto do povo e símbolo da vocação. */
export const ICONES_DE_POVOS: Readonly<Record<string, string>> = {
  anao: `${PASTA}icone-povo-anao.webp`,
  humano: `${PASTA}icone-povo-humano.webp`,
  elfo: `${PASTA}icone-povo-elfo.webp`,
  orc: `${PASTA}icone-povo-orc.webp`,
  vampiro: `${PASTA}icone-povo-vampiro.webp`,
  draconiano: `${PASTA}icone-povo-draconiano.webp`,
};

export const ICONES_DE_VOCACOES: Readonly<Record<string, string>> = {
  barbaro: `${PASTA}icone-vocacao-barbaro.webp`,
  cavaleiro: `${PASTA}icone-vocacao-cavaleiro.webp`,
  feiticeiro: `${PASTA}icone-vocacao-feiticeiro.webp`,
  bandido: `${PASTA}icone-vocacao-bandido.webp`,
  profeta: `${PASTA}icone-vocacao-profeta.webp`,
  samurai: `${PASTA}icone-vocacao-samurai.webp`,
};

/** O botão em 3 estados (384×194, moldura de 9 partes) fica em `.botao-pixel`, no globals.css: botao-normal, botao-hover e botao-apertado em /images/landing/. */

/** Os seis deuses (300×450). Sem arte, o cartão mostra só o nome. */
export interface DeusDaPagina {
  id: string;
  nome: string;
  /** Lautrec veio como cartão retangular com fundo próprio; os outros são recortes. */
  src?: string;
  cartao?: boolean;
}

export const DEUSES_DA_PAGINA: readonly DeusDaPagina[] = [
  { id: 'lautrec', nome: 'Lautrec', src: `${PASTA}deus-lautrec.webp`, cartao: true },
  { id: 'lana', nome: 'Lana', src: `${PASTA}deus-lana.webp` },
  { id: 'azgher', nome: 'Heliodar', src: `${PASTA}deus-azgher.webp` },
  { id: 'nimb', nome: 'Vulkhar', src: `${PASTA}deus-nimb.webp` },
  { id: 'yggdrasil', nome: 'Yggdrasil', src: `${PASTA}deus-yggdrasil.webp` },
  { id: 'gwyndolin', nome: 'Gorthuun', src: `${PASTA}deus-gwyndolin.webp` },
];

/** Cenas das Provações na página inicial (a moldura dourada já faz parte da arte). Chave = id em `PROVACOES`. */
export const CENAS_DAS_PROVACOES: Readonly<Record<string, string>> = {
  expedicao: `${PASTA}prov-expedicao.webp`,
  cacada: `${PASTA}prov-cacada.webp`,
  'chefe-mundial': `${PASTA}prov-chefe-mundial.webp`,
  'batalha-sangrenta': `${PASTA}prov-batalha-sangrenta.webp`,
  'torre-celestial': `${PASTA}prov-torre-celestial.webp`,
  'teste-equipe': `${PASTA}prov-teste-equipe.webp`,
  guerreiro: `${PASTA}prov-guerreiro.webp`,
  labirinto: `${PASTA}prov-labirinto.webp`,
};
