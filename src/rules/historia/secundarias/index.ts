import type { CenaDaHistoria } from '../tipos';
import { CENAS_DE_EX01 } from './ex01';
import { CENAS_DE_HC01 } from './hc01';
import { CENAS_DE_IN04 } from './in04';
import { CENAS_DE_NA01 } from './na01';
import { CENAS_DE_NA02 } from './na02';
import { CENAS_DE_NA03 } from './na03';
import { CENAS_DE_NA04 } from './na04';
import { CENAS_DE_PE07 } from './pe07';

export * from './missoes';

/** As cenas das missões secundárias já no jogo (lote S1: as do Cap. IV nas duas rotas; S2: IN-04, NA-01, NA-04, PE-07). */
export const CENAS_DAS_SECUNDARIAS: readonly CenaDaHistoria[] = [
  ...CENAS_DE_EX01,
  ...CENAS_DE_HC01,
  ...CENAS_DE_NA02,
  ...CENAS_DE_NA03,
  ...CENAS_DE_IN04,
  ...CENAS_DE_NA01,
  ...CENAS_DE_NA04,
  ...CENAS_DE_PE07,
];
