import type { EspacoDaRuna } from '@/rules/runas';

/** Arte PROVISÓRIA das Runas (06/12/2026, fonte em scripts/arte/runas.px.js), para o Yuri trocar pela final. A cor da raridade vem de uma moldura em CSS. */
const PASTA = '/images/runas';
export const ICONE_DA_RUNA: Readonly<Record<EspacoDaRuna, string>> = {
  basico: `${PASTA}/runa-basico.webp`,
  especial: `${PASTA}/runa-especial.webp`,
  ultimate: `${PASTA}/runa-ultimate.webp`,
};
/** O ícone das Runas no menu do Desenvolvimento. */
export const ICONE_DAS_RUNAS_NO_MENU = `${PASTA}/runa-menu.webp`;
