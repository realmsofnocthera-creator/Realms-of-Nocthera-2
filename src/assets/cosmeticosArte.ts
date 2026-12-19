import manifesto from './cosmeticosManifesto.json';
import vipManifesto from './vipArteManifesto.json';
import betaManifesto from './betaArteManifesto.json';
import { ANIMACAO_DO_HEROI, type AnimacaoDoHeroi } from '@/lib/cacadaArte';

/**
 * As artes dos cosméticos pagos (pixel art do Yuri): skins, auras, efeitos de entrada em combate e molduras animadas. Cada uma é uma tira horizontal de quadros em
 * `public/images/loja/cosmeticos/`, gerada por `scripts/loja/cosmeticos.py`. A chave de cada arte é o id do cosmético sem o tipo (`aura-epico-sombrio` → `epico-sombrio`).
 */
const PASTA = '/images/loja/cosmeticos';

/** A altura (em px da arte) que o herói tem nas folhas de aura e de efeito: a arte de 192 px foi desenhada para um herói de cerca de 100 px de altura, com os pés em `pes`. */
export const ALTURA_DE_REFERENCIA = 100;

export interface FolhaDeCosmetico {
  src: string;
  quadros: number;
  fps: number;
  /** O lado de cada quadro, em px da arte. */
  lado: number;
  /** Só se o quadro não for quadrado (a aura do VIP, 128 x 160): a altura de cada quadro, em px da arte. */
  altura?: number;
}

/** A arte de uma camada dupla (aura, efeito de entrada): uma tira para desenhar ATRÁS do herói e outra NA FRENTE dele. */
export interface ArteEmCamadas {
  /** Sem esta camada (a aura do VIP), só há a da frente. */
  atras?: FolhaDeCosmetico;
  frente: FolhaDeCosmetico;
  quadros: number;
  fps: number;
  lado: number;
  /** Onde ficam os pés do personagem dentro do quadro, em px da arte. */
  pes: readonly [number, number];
  /** Só o efeito de entrada: o quadro em que o herói aparece. */
  revelacao?: number;
}

type EntradaDeCamadas = { quadros: number; fps: number; lado: number; pes: number[]; loop: boolean; revelacao?: number };
type Tipos = typeof manifesto;
const tem = (o: object, k: unknown): k is string => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const chave = (id: unknown): string | undefined => (typeof id === 'string' ? id.replace(/^[a-z]+-/, '') : undefined);

function emCamadas(prefixo: 'aura' | 'efeito', e: EntradaDeCamadas, k: string): ArteEmCamadas {
  const folha = (c: 'atras' | 'frente'): FolhaDeCosmetico => ({ src: `${PASTA}/${prefixo}-${k}-${c}.webp`, quadros: e.quadros, fps: e.fps, lado: e.lado });
  return { atras: folha('atras'), frente: folha('frente'), quadros: e.quadros, fps: e.fps, lado: e.lado, pes: [e.pes[0], e.pes[1]], ...(e.revelacao !== undefined ? { revelacao: e.revelacao } : {}) };
}

function montar(prefixo: 'aura' | 'efeito', tabela: Record<string, EntradaDeCamadas>): Readonly<Record<string, ArteEmCamadas>> {
  return Object.fromEntries(Object.entries(tabela).map(([k, e]) => [`${prefixo}-${k}`, emCamadas(prefixo, e, k)]));
}

export const ARTE_DOS_EFEITOS: Readonly<Record<string, ArteEmCamadas>> = montar('efeito', (manifesto as Tipos).efeitos as Record<string, EntradaDeCamadas>);

/** A aura do VIP 9 (`aura-vip-9`, pacote do Yuri em `public/images/vip`): uma camada só, em volta do herói (o centro é oco), com quadros de 128 x 160. */
const AURAS_DO_VIP = Object.entries((vipManifesto as unknown as { aura: Record<string, { quadros: number; largura: number; altura: number; ms: number[]; centro: number[] }> }).aura).map(([n, a]): [string, ArteEmCamadas] => {
  const fps = Math.round(1000 / (a.ms.reduce((x, y) => x + y, 0) / a.ms.length));
  // o herói (~103 px) tem o centro em `centro`: os pés ficam meia altura dele abaixo
  return [`aura-vip-${n}`, { frente: { src: `/images/vip/aura-${n}.webp`, quadros: a.quadros, fps, lado: a.largura, altura: a.altura }, quadros: a.quadros, fps, lado: a.largura, pes: [a.centro[0], a.centro[1] + 51] }];
});

export const ARTE_DAS_AURAS: Readonly<Record<string, ArteEmCamadas>> = { ...montar('aura', (manifesto as Tipos).auras as Record<string, EntradaDeCamadas>), ...Object.fromEntries(AURAS_DO_VIP) };

export const arteDaAura = (id: unknown): ArteEmCamadas | undefined => (tem(ARTE_DAS_AURAS, id) ? ARTE_DAS_AURAS[id] : undefined);
export const arteDoEfeito = (id: unknown): ArteEmCamadas | undefined => (tem(ARTE_DOS_EFEITOS, id) ? ARTE_DOS_EFEITOS[id] : undefined);

export interface ArteDaMoldura extends FolhaDeCosmetico {
  /** O diâmetro do buraco do rosto, em px da arte (o buraco fica no centro do quadro). */
  buraco: number;
}

export const ARTE_DAS_MOLDURAS: Readonly<Record<string, ArteDaMoldura>> = Object.fromEntries(
  Object.entries((manifesto as Tipos).molduras).map(([k, m]) => [`moldura-${k}`, { src: `${PASTA}/moldura-${k}.webp`, quadros: m.quadros, fps: m.fps, lado: m.lado, buraco: m.buraco }])
);
export const arteDaMoldura = (id: unknown): ArteDaMoldura | undefined => (tem(ARTE_DAS_MOLDURAS, id) ? ARTE_DAS_MOLDURAS[id] : undefined);

export interface ArteDaSkin {
  /** A classe do herói a que esta skin pertence (a arte foi desenhada em cima dela); `null` = serve a qualquer classe (as skins do VIP). */
  classe: string | null;
  frente: AnimacaoDoHeroi;
  costas: AnimacaoDoHeroi;
  /** O retrato de corpo inteiro da skin (a tela inicial e o perfil). */
  retrato: string;
  /** Só nas skins do VIP: o corpo inteiro, de frente, em alta (a tela inicial); o `retrato` delas é o busto. */
  corpo?: string;
}

type LadoDaSkin = { idle: { quadros: number; largura: number; altura: number; ms: number[] }; ataque: { quadros: number; largura: number; altura: number; ms: number[] } };

/** Os tempos das skins são os do Samurai (mesmas folhas de 61 x 103): o golpe acerta no mesmo instante em qualquer classe. */
const CLASSE_DOS_TEMPOS_DO_VIP = 'samurai';

function montarSkin(k: string, classe: string | null, lados: { frente: LadoDaSkin; costas: LadoDaSkin }, pasta = PASTA, prefixo = `skin-${k}`): ArteDaSkin {
  const lado = (l: 'frente' | 'costas'): AnimacaoDoHeroi => {
    const m = lados[l];
    return {
      parado: { src: `${pasta}/${prefixo}-${l}-idle.webp`, quadros: m.idle.quadros, ms: m.idle.ms },
      ataque: { src: `${pasta}/${prefixo}-${l}-ataque.webp`, quadros: m.ataque.quadros, ms: m.ataque.ms },
      largura: m.idle.largura,
      altura: m.idle.altura,
      proporcao: m.idle.largura / m.idle.altura,
      // os tempos do ataque são os mesmos do herói da classe: o golpe acerta no mesmo instante
      impacto: ANIMACAO_DO_HEROI[classe ?? CLASSE_DOS_TEMPOS_DO_VIP][l].impacto,
    };
  };
  return { classe, frente: lado('frente'), costas: lado('costas'), retrato: `${pasta}/${prefixo}-retrato.webp`, ...(pasta !== PASTA ? { corpo: `${pasta}/${prefixo}-corpo.webp` } : {}) };
}

/** As skins (da loja e do VIP, `skin-vip-<nível>`, pacote do Yuri em `public/images/vip`) são personagens próprios: servem a qualquer classe (decidido pelo Yuri em 15/12/2026). */
export const ARTE_DAS_SKINS: Readonly<Record<string, ArteDaSkin>> = Object.fromEntries([
  ...Object.entries((manifesto as Tipos).skins).map(([k, v]) => [`skin-${k}`, montarSkin(k, null, v as unknown as { frente: LadoDaSkin; costas: LadoDaSkin })]),
  ...Object.entries((vipManifesto as unknown as { skins: Record<string, { frente: LadoDaSkin; costas: LadoDaSkin }> }).skins).map(([n, v]) => [`skin-vip-${n}`, montarSkin(n, null, v, '/images/vip', `skin-${n}`)]),
  // as skins de presente (Beta Tester, 19/12/2026, do Yuri em `public/images/beta`): quadros de 182 x 182 com a figura de ~116 px
  ...Object.entries((betaManifesto as unknown as { skins: Record<string, { frente: LadoDaSkin; costas: LadoDaSkin }> }).skins).map(([n, v]) => [`skin-beta-${n}`, montarSkin(n, null, v, '/images/beta', `skin-${n}`)]),
]);
export const arteDaSkin = (id: unknown): ArteDaSkin | undefined => (tem(ARTE_DAS_SKINS, id) ? ARTE_DAS_SKINS[id] : undefined);

/** Os efeitos de entrada do VIP (6 e 10) são cenas em vídeo de tela cheia (576 x 864), não camadas em volta do herói: tocam antes da luta. */
export interface VideoDeEntrada {
  mp4: string;
  webm: string;
  duracaoMs: number;
}
export const VIDEOS_DE_ENTRADA_DO_VIP: Readonly<Record<string, VideoDeEntrada>> = Object.fromEntries(
  Object.entries((vipManifesto as unknown as { efeitos: Record<string, { duracaoS: number }> }).efeitos).map(([n, e]) => [`efeito-vip-${n}`, { mp4: `/videos/vip/efeito-${n}.mp4`, webm: `/videos/vip/efeito-${n}.webm`, duracaoMs: Math.round(e.duracaoS * 1000) }])
);
export const videoDeEntradaDoVip = (id: unknown): VideoDeEntrada | undefined => (tem(VIDEOS_DE_ENTRADA_DO_VIP, id) ? VIDEOS_DE_ENTRADA_DO_VIP[id] : undefined);

export { chave as chaveDoCosmetico };
