/**
 * Quem responde pelo jogo, usado nos Termos, na Política de Privacidade e na de Reembolso.
 * Dados informados pelo Yuri em 17/12/2026 (pessoa física). Se o jogo passar a ser explorado por uma empresa (CNPJ), troque aqui:
 * os três textos usam estes campos. Campos com "[a preencher]" aparecem assim nas páginas.
 */
/** Data da versão em vigor dos três textos (troque junto com `VERSAO_DOS_TERMOS`). */
export const ATUALIZADO_EM = '17/12/2026';

/** Data de nascimento não entra aqui: só o que a lei de e-commerce pede para identificar o fornecedor. */

export const PENDENTE = '[a preencher]';

export const RESPONSAVEL: Record<'nome' | 'documento' | 'cidadeUf' | 'emailDoEncarregado', string> = {
  /** Nome completo (pessoa física) ou razão social (pessoa jurídica). */
  nome: 'Yuri Ramos Leal',
  /** CPF ou CNPJ. */
  documento: 'CPF 714.495.841-01',
  /** Cidade e estado, para o foro. */
  cidadeUf: 'Goiânia, Goiás',
  /** Contato do encarregado pelos dados pessoais (LGPD, art. 41); pode ser o mesmo do suporte. */
  emailDoEncarregado: 'realmsofnocthera@gmail.com',
};

/** Quais campos de `RESPONSAVEL` ainda estão por preencher. */
export function camposPendentes(): string[] {
  return Object.entries(RESPONSAVEL).filter(([, v]) => v === PENDENTE).map(([k]) => k);
}
