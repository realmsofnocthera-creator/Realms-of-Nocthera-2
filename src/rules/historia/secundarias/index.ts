import type { CenaDaHistoria } from '../tipos';
import { CENAS_DE_EX01 } from './ex01';
import { CENAS_DE_HC01 } from './hc01';
import { CENAS_DE_NA02 } from './na02';
import { CENAS_DE_NA03 } from './na03';

export * from './missoes';

/** As cenas das missões secundárias já no jogo (lote S1: as do Cap. IV que existem nas duas rotas). */
export const CENAS_DAS_SECUNDARIAS: readonly CenaDaHistoria[] = [...CENAS_DE_EX01, ...CENAS_DE_HC01, ...CENAS_DE_NA02, ...CENAS_DE_NA03];
