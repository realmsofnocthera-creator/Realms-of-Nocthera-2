/**
 * Tipografia dos textos da História (E9 e E10 da revisão de 19/12/2026):
 * - aspas retas viram aspas curvas (“ ” e ‘ ’ no apóstrofo);
 * - o hífen do pronome ligado ao verbo ("protegendo-a", "disse-lhe") não quebra a linha: o hífen fica entre dois
 *   "word joiners" (U+2060), que mantêm o glifo normal da fonte e impedem a quebra.
 * Função pura; roda no servidor, antes de o texto sair.
 */

const JUNTA = '\u2060';
const PRONOMES = 'me|te|se|nos|vos|lhe|lhes|o|a|os|as|lo|la|los|las|no|na|nas';
const HIFEN_DO_PRONOME = new RegExp(`(\\p{L})-(${PRONOMES})(?=$|[^\\p{L}])`, 'gu');

export function tipografia(texto: string): string {
  if (!texto) return texto;
  let t = texto.replace(HIFEN_DO_PRONOME, `$1${JUNTA}-${JUNTA}$2`);
  // aspas: abre no começo, depois de espaço, travessão ou parêntese; fecha no resto
  t = t.replace(/(^|[\s(\[—–])"/g, '$1“').replace(/"/g, '”');
  // apóstrofo e aspas simples
  t = t.replace(/(^|[\s(\[—–])'/g, '$1‘').replace(/'/g, '’');
  return t;
}
