/**
 * Termos de Uso e Política de Privacidade. Os textos (rascunho de 17/12/2026, a revisar com advogado) estão em
 * `src/content/termos.ts`, `privacidade.ts` e `reembolso.ts`; quem responde pelo jogo está em `identificacao.ts`.
 *
 * `VERSAO_DOS_TERMOS` é gravada no personagem junto com a data do aceite. Quando os textos reais forem publicados,
 * troque a versão (por exemplo, para "2026-11-01"): o servidor passa a exigir o aceite da versão nova.
 */
export const VERSAO_DOS_TERMOS = '2026-12-17b';

export interface AceiteLegal {
  termosVersao: string;
  /** Data e hora (ISO) em que o jogador aceitou os termos e confirmou a idade mínima. */
  aceitoEm: string;
}

/** O que o cliente manda ao criar o personagem. A data de nascimento só é conferida, nunca gravada. */
export interface AceiteDoCliente {
  dataNascimento: string;
  termosVersao: string;
}
