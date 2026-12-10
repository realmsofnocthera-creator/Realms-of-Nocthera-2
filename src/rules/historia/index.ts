import type { CenaDaHistoria } from './tipos';
import { CENAS_DO_CAPITULO_4 } from './cenas/cap04';
import { CENAS_DO_CAPITULO_4_ROTA_A } from './cenas/cap04a';
import { CENAS_DO_CAPITULO_4_ROTA_B } from './cenas/cap04b';
import { CENAS_DO_CAPITULO_5_ROTA_A } from './cenas/cap05a';
import { CENAS_DO_CAPITULO_5_ROTA_B } from './cenas/cap05b';
import { CENAS_DO_CAPITULO_6 } from './cenas/cap06';

export * from './tipos';
export * from './npcs';
export * from './flags';
export * from './mundo';
export * from './capitulos';

/** Todas as cenas do modo História, na ordem em que aparecem. */
export const CENAS_DA_HISTORIA: readonly CenaDaHistoria[] = [
  ...CENAS_DO_CAPITULO_4,
  ...CENAS_DO_CAPITULO_4_ROTA_A,
  ...CENAS_DO_CAPITULO_4_ROTA_B,
  ...CENAS_DO_CAPITULO_5_ROTA_A,
  ...CENAS_DO_CAPITULO_5_ROTA_B,
  ...CENAS_DO_CAPITULO_6,
];

export const CENAS_DA_HISTORIA_MAP: Readonly<Record<string, CenaDaHistoria>> = Object.fromEntries(CENAS_DA_HISTORIA.map((c) => [c.id, c]));

/**
 * Liberação progressiva (D5): até onde a história está publicada. Quem chega ao fim do que existe vê "continua em
 * breve", e o progresso fica guardado. Sobe a cada lote de conteúdo.
 */
export const HISTORIA_LIBERADA = { capitulo: 6, texto: 'O Ato III começa no próximo capítulo. A história segue em breve.' } as const;
