import type { CenaDaHistoria } from './tipos';
import { CENAS_DO_CAPITULO_4 } from './cenas/cap04';

export * from './tipos';
export * from './npcs';
export * from './flags';
export * from './mundo';
export * from './capitulos';

/** Todas as cenas do modo História, na ordem em que aparecem. */
export const CENAS_DA_HISTORIA: readonly CenaDaHistoria[] = [...CENAS_DO_CAPITULO_4];

export const CENAS_DA_HISTORIA_MAP: Readonly<Record<string, CenaDaHistoria>> = Object.fromEntries(CENAS_DA_HISTORIA.map((c) => [c.id, c]));

/**
 * Liberação progressiva (D5): até onde a história está publicada. Quem chega ao fim do que existe vê "continua em
 * breve", e o progresso fica guardado. Sobe a cada lote de conteúdo.
 */
export const HISTORIA_LIBERADA = { capitulo: 4, texto: 'A estrada continua no próximo capítulo. A história segue em breve.' } as const;
