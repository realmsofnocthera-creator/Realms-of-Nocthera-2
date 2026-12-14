import type { CenaDaHistoria } from '../tipos';
import { CENAS_DE_EX01 } from './ex01';
import { CENAS_DE_EX03 } from './ex03';
import { CENAS_DE_EX02 } from './ex02';
import { CENAS_DE_EX04 } from './ex04';
import { CENAS_DE_EX05 } from './ex05';
import { CENAS_DE_HC02 } from './hc02';
import { CENAS_DE_IN05 } from './in05';
import { CENAS_DE_NA06 } from './na06';
import { CENAS_DE_NA07 } from './na07';
import { CENAS_DE_IN06 } from './in06';
import { CENAS_DE_NA05 } from './na05';
import { CENAS_DE_NA08 } from './na08';
import { CENAS_DE_PE01 } from './pe01';
import { CENAS_DE_PE04 } from './pe04';
import { CENAS_DE_PE10 } from './pe10';
import { CENAS_DE_IN11 } from './in11';
import { CENAS_DE_PE15 } from './pe15';
import { CENAS_DE_PE12 } from './pe12';
import { CENAS_DE_NA10 } from './na10';
import { CENAS_DE_IN09 } from './in09';
import { CENAS_DE_IN07 } from './in07';
import { CENAS_DE_HC04 } from './hc04';
import { CENAS_DE_HC05 } from './hc05';
import { CENAS_DE_EX06 } from './ex06';
import { CENAS_DE_EX07 } from './ex07';
import { CENAS_DE_EX08 } from './ex08';
import { CENAS_DE_NA11 } from './na11';
import { CENAS_DE_NA14 } from './na14';
import { CENAS_DE_NA12 } from './na12';
import { CENAS_DE_NA13 } from './na13';
import { CENAS_DE_HC06 } from './hc06';
import { CENAS_DE_IN10 } from './in10';
import { CENAS_DE_NA15 } from './na15';
import { CENAS_DE_HC07 } from './hc07';
import { CENAS_DE_EX09 } from './ex09';
import { CENAS_DE_EX10 } from './ex10';
import { CENAS_DE_EX11 } from './ex11';
import { CENAS_DE_NA16 } from './na16';
import { CENAS_DE_HC01 } from './hc01';
import { CENAS_DE_HC03 } from './hc03';
import { CENAS_DE_IN02 } from './in02';
import { CENAS_DE_IN01 } from './in01';
import { CENAS_DE_IN03 } from './in03';
import { CENAS_DE_IN04 } from './in04';
import { CENAS_DE_IN08 } from './in08';
import { CENAS_DE_NA01 } from './na01';
import { CENAS_DE_NA02 } from './na02';
import { CENAS_DE_NA03 } from './na03';
import { CENAS_DE_NA04 } from './na04';
import { CENAS_DE_NA09 } from './na09';
import { CENAS_DE_PE02 } from './pe02';
import { CENAS_DE_PE03 } from './pe03';
import { CENAS_DE_PE05 } from './pe05';
import { CENAS_DE_PE06 } from './pe06';
import { CENAS_DE_PE07 } from './pe07';
import { CENAS_DE_PE08 } from './pe08';
import { CENAS_DE_PE09 } from './pe09';
import { CENAS_DE_PE11 } from './pe11';
import { CENAS_DE_PE13 } from './pe13';
import { CENAS_DE_PE14 } from './pe14';

export * from './missoes';

/** As cenas das missões secundárias já no jogo (lote S1: as do Cap. IV nas duas rotas; S2: IN-04, NA-01, NA-04, PE-07; S3: IN-03, PE-09, PE-11, IN-01, PE-13; S4: PE-06, PE-02, PE-03, PE-05, PE-08, IN-08; S5: IN-02, PE-14, HC-03, NA-09, EX-03; S6: NA-06, IN-05, HC-02, EX-05, EX-02, EX-04, NA-07; S7: NA-08, NA-05, PE-01, PE-04, PE-10, IN-06, IN-11, PE-15; S8: PE-12, NA-10, IN-09, IN-07, HC-04, HC-05; S9: EX-06, EX-07, EX-08, NA-11, NA-14; S10: NA-12, NA-13, HC-06, IN-10, NA-15; S11: HC-07, EX-09, EX-10, EX-11, NA-16).
 * A ordem decide qual cena aparece primeiro quando duas dividem o ponto: a PE-06 vem cedo porque fecha no fim do Cap. VIII. */
export const CENAS_DAS_SECUNDARIAS: readonly CenaDaHistoria[] = [
  ...CENAS_DE_EX01,
  ...CENAS_DE_HC01,
  ...CENAS_DE_NA02,
  ...CENAS_DE_NA03,
  ...CENAS_DE_IN04,
  ...CENAS_DE_NA01,
  ...CENAS_DE_NA04,
  ...CENAS_DE_PE07,
  ...CENAS_DE_PE09,
  ...CENAS_DE_PE11,
  ...CENAS_DE_IN03,
  ...CENAS_DE_IN01,
  ...CENAS_DE_PE13,
  ...CENAS_DE_PE06,
  ...CENAS_DE_IN08,
  ...CENAS_DE_PE02,
  ...CENAS_DE_PE03,
  ...CENAS_DE_PE05,
  ...CENAS_DE_PE08,
  ...CENAS_DE_IN02,
  ...CENAS_DE_PE14,
  ...CENAS_DE_HC03,
  ...CENAS_DE_NA09,
  ...CENAS_DE_EX03,
  ...CENAS_DE_NA06,
  ...CENAS_DE_IN05,
  ...CENAS_DE_HC02,
  ...CENAS_DE_EX05,
  ...CENAS_DE_EX02,
  ...CENAS_DE_EX04,
  ...CENAS_DE_NA07,
  ...CENAS_DE_NA08,
  ...CENAS_DE_NA05,
  ...CENAS_DE_PE01,
  ...CENAS_DE_PE04,
  ...CENAS_DE_PE10,
  ...CENAS_DE_IN06,
  ...CENAS_DE_IN11,
  ...CENAS_DE_PE15,
  ...CENAS_DE_PE12,
  ...CENAS_DE_NA10,
  ...CENAS_DE_IN09,
  ...CENAS_DE_IN07,
  ...CENAS_DE_HC04,
  ...CENAS_DE_HC05,
  ...CENAS_DE_EX06,
  ...CENAS_DE_EX07,
  ...CENAS_DE_EX08,
  ...CENAS_DE_NA11,
  ...CENAS_DE_NA14,
  ...CENAS_DE_NA12,
  ...CENAS_DE_NA13,
  ...CENAS_DE_HC06,
  ...CENAS_DE_IN10,
  ...CENAS_DE_NA15,
  ...CENAS_DE_HC07,
  ...CENAS_DE_EX09,
  ...CENAS_DE_EX10,
  ...CENAS_DE_EX11,
  ...CENAS_DE_NA16,
];
