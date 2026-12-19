import type { CapituloDaHistoria } from './tipos';

/** Os 15 capítulos (`docs/narrativa/CANONE.md` seção 6 e o Anexo A). */
export const CAPITULOS_DA_HISTORIA: readonly CapituloDaHistoria[] = [
  { n: 1, ato: 'Ato I — Chegada e Descoberta', titulo: 'Chegada e Descoberta', resumo: 'O Guardião chega à Estação Ecológica de Velária.' },
  { n: 2, ato: 'Ato I — Chegada e Descoberta', titulo: 'Os Rastros do Desconhecido', resumo: 'Vestígios de uma criatura desconhecida.' },
  { n: 3, ato: 'Ato I — Chegada e Descoberta', titulo: 'O Último dos Seus', resumo: 'A cria que murchou.' },
  { n: 4, ato: 'Ato II — Primeira Escolha', titulo: 'Conselho das Coroas', resumo: 'O Sul convoca o Conselho; a primeira grande escolha divide a campanha.' },
  { n: 5, ato: 'Ato II — Primeira Escolha', titulo: 'O Silêncio Chama', resumo: '' },
  { n: 6, ato: 'Ato II — Primeira Escolha', titulo: 'A Noite dos Nomes', resumo: '' },
  { n: 7, ato: 'Ato III — Consequências', titulo: 'A Última Vigília', resumo: '' },
  { n: 8, ato: 'Ato III — Consequências', titulo: 'Dias de Falsa Paz', resumo: '' },
  { n: 9, ato: 'Ato III — Consequências', titulo: 'O Norte Não Responde', resumo: '' },
  { n: 10, ato: 'Ato IV — Ruptura', titulo: 'O Dia da Brasa', resumo: '' },
  { n: 11, ato: 'Ato IV — Ruptura', titulo: 'O Peso da Ordem', resumo: '' },
  { n: 12, ato: 'Ato IV — Ruptura', titulo: 'O Caminho ao Norte', resumo: '' },
  { n: 13, ato: 'Ato V — Destinos', titulo: 'Os que Chegaram Antes', resumo: '' },
  { n: 14, ato: 'Ato V — Destinos', titulo: 'O Devorador de Essência', resumo: '' },
  { n: 15, ato: 'Ato V — Destinos', titulo: 'A Primeira Fissura', resumo: '' },
];

export function capituloDaHistoria(n: number): CapituloDaHistoria {
  return CAPITULOS_DA_HISTORIA[Math.min(CAPITULOS_DA_HISTORIA.length, Math.max(1, Math.floor(n))) - 1];
}

/**
 * O nome das rotas na tela (D17 da revisão de 19/12/2026, proposta a confirmar): o jogador lê um nome da história,
 * nunca "Rota A / Rota B". A Rota A vai ao Conselho em Eldervar; a B fica com Godric e Edran no campo.
 */
export const NOME_DA_ROTA: Readonly<Record<'A' | 'B', string>> = { A: 'O caminho do Conselho', B: 'O caminho do campo' };

/** O rótulo do capítulo no topo: o Cap. I é o prólogo (o resumo do Ato I), e a rota aparece pelo nome. */
export function rotuloDoCapitulo(n: number, rota: 'A' | 'B' | null): string {
  const base = n <= 1 ? 'Prólogo' : `Capítulo ${romano(n)}`;
  return rota ? `${base} · ${NOME_DA_ROTA[rota]}` : base;
}

/** Algarismo romano do capítulo (I a XV). */
export function romano(n: number): string {
  const tabela: [number, string][] = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let r = '';
  let x = Math.max(0, Math.floor(n));
  for (const [v, s] of tabela) while (x >= v) { r += s; x -= v; }
  return r;
}
