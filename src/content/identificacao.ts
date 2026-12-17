/**
 * Quem responde pelo jogo, usado nos Termos, na Política de Privacidade e na de Reembolso.
 * PREENCHER ANTES DE ABRIR AO PÚBLICO (o Yuri informa; não invente): enquanto um campo estiver com "[a preencher]",
 * o texto publicado mostra o marcador e o teste `textosLegais.test.ts` lembra disso.
 */
/** Data da versão em vigor dos três textos (troque junto com `VERSAO_DOS_TERMOS`). */
export const ATUALIZADO_EM = '17/12/2026';

export const PENDENTE = '[a preencher]';

export const RESPONSAVEL = {
  /** Nome completo (pessoa física) ou razão social (pessoa jurídica). */
  nome: PENDENTE,
  /** CPF ou CNPJ. */
  documento: PENDENTE,
  /** Cidade e estado, para o foro. */
  cidadeUf: PENDENTE,
  /** Contato do encarregado pelos dados pessoais (LGPD, art. 41); pode ser o mesmo do suporte. */
  emailDoEncarregado: 'realmsofnocthera@gmail.com',
} as const;

/** Quais campos de `RESPONSAVEL` ainda estão por preencher. */
export function camposPendentes(): string[] {
  return Object.entries(RESPONSAVEL).filter(([, v]) => v === PENDENTE).map(([k]) => k);
}
