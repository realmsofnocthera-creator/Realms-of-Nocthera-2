import type { CenaDaHistoria } from './tipos';
import { CENAS_DO_CAPITULO_4 } from './cenas/cap04';
import { CENAS_DO_CAPITULO_4_ROTA_A } from './cenas/cap04a';
import { CENAS_DO_CAPITULO_4_ROTA_B } from './cenas/cap04b';
import { CENAS_DO_CAPITULO_5_ROTA_A } from './cenas/cap05a';
import { CENAS_DO_CAPITULO_5_ROTA_B } from './cenas/cap05b';
import { CENAS_DO_CAPITULO_6 } from './cenas/cap06';
import { CENAS_DO_CAPITULO_7 } from './cenas/cap07';
import { CENAS_DO_CAPITULO_8 } from './cenas/cap08';
import { CENAS_DO_CAPITULO_9 } from './cenas/cap09';
import { CENAS_DO_CAPITULO_10 } from './cenas/cap10';
import { CENAS_DO_CAPITULO_11 } from './cenas/cap11';
import { CENAS_DO_CAPITULO_12 } from './cenas/cap12';
import { CENAS_DO_CAPITULO_13 } from './cenas/cap13';
import { CENAS_DO_CAPITULO_14 } from './cenas/cap14';
import { CENAS_DO_CAPITULO_15 } from './cenas/cap15';
import { CENAS_DAS_SECUNDARIAS } from './secundarias';

export * from './tipos';
export * from './npcs';
export * from './flags';
export * from './mundo';
export * from './inimigos';
export * from './capitulos';
export * from './secundarias';

/** Todas as cenas do modo História, na ordem em que aparecem. */
export const CENAS_DA_HISTORIA: readonly CenaDaHistoria[] = [
  ...CENAS_DO_CAPITULO_4,
  ...CENAS_DO_CAPITULO_4_ROTA_A,
  ...CENAS_DO_CAPITULO_4_ROTA_B,
  ...CENAS_DO_CAPITULO_5_ROTA_A,
  ...CENAS_DO_CAPITULO_5_ROTA_B,
  ...CENAS_DO_CAPITULO_6,
  ...CENAS_DO_CAPITULO_7,
  ...CENAS_DO_CAPITULO_8,
  ...CENAS_DO_CAPITULO_9,
  ...CENAS_DO_CAPITULO_10,
  ...CENAS_DO_CAPITULO_11,
  ...CENAS_DO_CAPITULO_12,
  ...CENAS_DO_CAPITULO_13,
  ...CENAS_DO_CAPITULO_14,
  ...CENAS_DO_CAPITULO_15,
  // as missões secundárias vêm depois: num ponto com cena principal, a principal aparece primeiro
  ...CENAS_DAS_SECUNDARIAS,
];

export const CENAS_DA_HISTORIA_MAP: Readonly<Record<string, CenaDaHistoria>> = Object.fromEntries(CENAS_DA_HISTORIA.map((c) => [c.id, c]));

/**
 * Liberação progressiva (D5): até onde a história está publicada. Quem chega ao fim do que existe vê "continua em
 * breve", e o progresso fica guardado. Sobe a cada lote de conteúdo.
 */
export const HISTORIA_LIBERADA = { capitulo: 15, texto: 'A primeira campanha terminou. O que você fez, quem vive e quem você é ficam guardados para as próximas atualizações.' } as const;
