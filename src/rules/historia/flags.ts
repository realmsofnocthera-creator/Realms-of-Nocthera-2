import type { DefinicaoDeFlag } from './tipos';

/**
 * Glossário das flags do modo História (`docs/narrativa/SISTEMAS.md` seções 2, 3 e 7). Uma flag fora daqui é erro:
 * o teste do conteúdo recusa a cena. Vai crescendo a cada capítulo implementado.
 * As marcadas "proposta" nasceram na implementação e esperam o Yuri.
 */
export const FLAGS_DA_HISTORIA: readonly DefinicaoDeFlag[] = [
  // 3.1: contadores do Conselho (H = a favor da caça; C = a favor da cautela)
  { id: 'H', tipo: 'N', capitulo: 4, maximo: 20 },
  { id: 'C', tipo: 'N', capitulo: 4, maximo: 20 },
  // 2.1: Conselho e primeiras escolhas
  { id: 'wren_notebook', tipo: 'B', capitulo: 4 },
  { id: 'lucan_notice', tipo: 'B', capitulo: 4 },
  { id: 'godric_support', tipo: 'B', capitulo: 4 },
  { id: 'godric_letter', tipo: 'B', capitulo: 4 },
  { id: 'edran_hardened', tipo: 'B', capitulo: 4 },
  { id: 'report_dragon', tipo: 'B', capitulo: 4 },
  { id: 'report_victims', tipo: 'B', capitulo: 4 },
  { id: 'lysenne_bond', tipo: 'B', capitulo: 4 },
  // proposta: como foi a despedida de Edran na Rota A (CAP_V.md, "O rastro de Edran", lê as três)
  { id: 'edran_despedida', tipo: 'E', capitulo: 4, valores: ['promessa', 'fria', 'reconheceu'] },
  // proposta: Wren foi mandada embora da sala da cria (ela fica ressentida)
  { id: 'wren_ressentida', tipo: 'B', capitulo: 4 },
  // proposta: o que o Guardião examinou na sala da cria e no acampamento (só memória, sem peso no Conselho)
  { id: 'viu_marcas_da_cria', tipo: 'B', capitulo: 4 },
  { id: 'leu_carta_de_alaric', tipo: 'B', capitulo: 4 },
];

export const FLAGS_DA_HISTORIA_MAP: Readonly<Record<string, DefinicaoDeFlag>> = Object.fromEntries(FLAGS_DA_HISTORIA.map((f) => [f.id, f]));
