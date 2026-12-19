import escadaCacada from '@/assets/images/eventos/escada-cacada.webp';
import escadaNivel from '@/assets/images/eventos/escada-nivel.webp';
import escadaTorre from '@/assets/images/eventos/escada-torre.webp';
import escadaInvertida from '@/assets/images/eventos/escada-invertida.webp';
import escadaLabirinto from '@/assets/images/eventos/escada-labirinto.webp';
import escadaDragoes from '@/assets/images/eventos/escada-dragoes.webp';
import escadaSangrenta from '@/assets/images/eventos/escada-sangrenta.webp';
import escadaGuerreiro from '@/assets/images/eventos/escada-guerreiro.webp';
import escadaEquipe from '@/assets/images/eventos/escada-equipe.webp';
import escadaAtingido from '@/assets/images/eventos/escada-atingido.webp';
import escadaBloqueado from '@/assets/images/eventos/escada-bloqueado.webp';
import escadaResgatado from '@/assets/images/eventos/escada-resgatado.webp';
import ampulheta from '@/assets/images/eventos/ampulheta.webp';
import bannerCrescimento14 from '@/assets/images/eventos/banner-crescimento14.webp';
import bannerCrescimento7 from '@/assets/images/eventos/banner-crescimento7.webp';
import bannerEscada from '@/assets/images/eventos/banner-escada.webp';
import bannerGastos from '@/assets/images/eventos/banner-gastos.webp';
import bannerRecrutamento from '@/assets/images/eventos/banner-recrutamento.webp';
import bannerSeguir from '@/assets/images/eventos/banner-seguir.webp';
import btnAcessar from '@/assets/images/eventos/btn-acessar.webp';
import btnFechar from '@/assets/images/eventos/btn-fechar.webp';
import btnReivindicar from '@/assets/images/eventos/btn-reivindicar.webp';
import btnResgatar from '@/assets/images/eventos/btn-resgatar.webp';
import btnSeguir from '@/assets/images/eventos/btn-seguir.webp';
import btnVoltar from '@/assets/images/eventos/btn-voltar.webp';
import cristal from '@/assets/images/eventos/cristal.webp';
import diamante from '@/assets/images/eventos/diamante.webp';
import estandarte from '@/assets/images/eventos/estandarte.webp';
import fundo from '@/assets/images/eventos/fundo.webp';
import iconeDiscord from '@/assets/images/eventos/icone-discord.webp';
import iconeInstagram from '@/assets/images/eventos/icone-instagram.webp';
import iconeYoutube from '@/assets/images/eventos/icone-youtube.webp';
import novo from '@/assets/images/eventos/novo.webp';
import pergaminho from '@/assets/images/eventos/pergaminho.webp';
import pilulaTempo from '@/assets/images/eventos/pilula-tempo.webp';
import presente from '@/assets/images/eventos/presente.webp';
import subtitulo from '@/assets/images/eventos/subtitulo.webp';
import titulo from '@/assets/images/eventos/titulo.webp';
import trofeu from '@/assets/images/eventos/trofeu.webp';

const url = (m: { src: string } | string): string => (typeof m === 'string' ? m : m.src);

/** A arte do Hub de Eventos e das telas dos eventos (recortada das folhas do Yuri, 19/12/2026). */
export const EVENTOS_UI = {
  ampulheta: url(ampulheta),
  bannerCrescimento14: url(bannerCrescimento14),
  bannerCrescimento7: url(bannerCrescimento7),
  bannerEscada: url(bannerEscada),
  bannerGastos: url(bannerGastos),
  bannerRecrutamento: url(bannerRecrutamento),
  bannerSeguir: url(bannerSeguir),
  btnAcessar: url(btnAcessar),
  btnFechar: url(btnFechar),
  btnReivindicar: url(btnReivindicar),
  btnResgatar: url(btnResgatar),
  btnSeguir: url(btnSeguir),
  btnVoltar: url(btnVoltar),
  cristal: url(cristal),
  diamante: url(diamante),
  estandarte: url(estandarte),
  fundo: url(fundo),
  iconeDiscord: url(iconeDiscord),
  iconeInstagram: url(iconeInstagram),
  iconeYoutube: url(iconeYoutube),
  novo: url(novo),
  pergaminho: url(pergaminho),
  pilulaTempo: url(pilulaTempo),
  presente: url(presente),
  subtitulo: url(subtitulo),
  titulo: url(titulo),
  trofeu: url(trofeu),
} as const;

/** Os ícones da Escada do Crescimento (provisórios, feitos por código em `scripts/arte/escada.px.js`): um por caminho e um por estado do marco. */
export const ICONES_DA_ESCADA: Readonly<Record<string, string>> = {
  cacada: url(escadaCacada),
  nivel: url(escadaNivel),
  torre: url(escadaTorre),
  invertida: url(escadaInvertida),
  labirinto: url(escadaLabirinto),
  dragoes: url(escadaDragoes),
  sangrenta: url(escadaSangrenta),
  guerreiro: url(escadaGuerreiro),
  equipe: url(escadaEquipe),
  atingido: url(escadaAtingido),
  bloqueado: url(escadaBloqueado),
  resgatado: url(escadaResgatado),
};
