import { EVENTOS_UI } from '@/assets/eventosUi';
import { HUD_ICONS } from '@/assets/hud';
import { srcDaImagem } from '@/assets/srcDaImagem';
import menuEventos from '@/assets/icons/hud/menu-eventos-en.png';
import bannerCrescimento14 from '@/assets/images/eventos/en/banner-crescimento14.webp';
import bannerCrescimento7 from '@/assets/images/eventos/en/banner-crescimento7.webp';
import bannerEscada from '@/assets/images/eventos/en/banner-escada.webp';
import bannerGastos from '@/assets/images/eventos/en/banner-gastos.webp';
import bannerRecrutamento from '@/assets/images/eventos/en/banner-recrutamento.webp';
import bannerSeguir from '@/assets/images/eventos/en/banner-seguir.webp';
import btnAcessar from '@/assets/images/eventos/en/btn-acessar.webp';
import btnReivindicar from '@/assets/images/eventos/en/btn-reivindicar.webp';
import btnResgatar from '@/assets/images/eventos/en/btn-resgatar.webp';
import btnSeguir from '@/assets/images/eventos/en/btn-seguir.webp';
import btnVoltar from '@/assets/images/eventos/en/btn-voltar.webp';
import novo from '@/assets/images/eventos/en/novo.webp';
import subtitulo from '@/assets/images/eventos/en/subtitulo.webp';
import titulo from '@/assets/images/eventos/en/titulo.webp';

/**
 * As imagens com texto desenhado e a versão em inglês de cada uma (feitas por `scripts/idiomas/eventos_em_ingles.py`, provisórias até o Yuri
 * mandar as dele). Imagem nova com texto entra aqui.
 */
export const IMAGENS_EM_INGLES: Readonly<Record<string, string>> = {
  [HUD_ICONS.menuEventos]: srcDaImagem(menuEventos),
  [EVENTOS_UI.bannerCrescimento14]: srcDaImagem(bannerCrescimento14),
  [EVENTOS_UI.bannerCrescimento7]: srcDaImagem(bannerCrescimento7),
  [EVENTOS_UI.bannerEscada]: srcDaImagem(bannerEscada),
  [EVENTOS_UI.bannerGastos]: srcDaImagem(bannerGastos),
  [EVENTOS_UI.bannerRecrutamento]: srcDaImagem(bannerRecrutamento),
  [EVENTOS_UI.bannerSeguir]: srcDaImagem(bannerSeguir),
  [EVENTOS_UI.btnAcessar]: srcDaImagem(btnAcessar),
  [EVENTOS_UI.btnReivindicar]: srcDaImagem(btnReivindicar),
  [EVENTOS_UI.btnResgatar]: srcDaImagem(btnResgatar),
  [EVENTOS_UI.btnSeguir]: srcDaImagem(btnSeguir),
  [EVENTOS_UI.btnVoltar]: srcDaImagem(btnVoltar),
  [EVENTOS_UI.novo]: srcDaImagem(novo),
  [EVENTOS_UI.subtitulo]: srcDaImagem(subtitulo),
  [EVENTOS_UI.titulo]: srcDaImagem(titulo),
};
