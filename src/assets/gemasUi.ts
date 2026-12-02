import type { EstadoDaGemaBruta, TipoDeGema } from '@/rules/gemas';

/** Arte PROVISÓRIA das gemas (02/12/2026, fonte em scripts/arte/gemas.px.js), para o Yuri trocar pela final. */
export const ICONE_DA_GEMA: Readonly<Record<TipoDeGema, string>> = {
  ofensiva: '/images/gemas/gema-ofensiva.webp',
  defensiva: '/images/gemas/gema-defensiva.webp',
  magica: '/images/gemas/gema-magica.webp',
  suporte: '/images/gemas/gema-suporte.webp',
};
export const ICONE_DA_GEMA_BRUTA: Readonly<Record<EstadoDaGemaBruta, string>> = {
  danificada: '/images/gemas/gema-danificada.webp',
  bruta: '/images/gemas/gema-bruta.webp',
  perfeita: '/images/gemas/gema-perfeita.webp',
};
export const ICONE_DO_PO_PRISMATICO = '/images/gemas/po-prismatico.webp';
export const ICONE_DO_SELO_DE_FIXACAO = '/images/gemas/selo-de-fixacao.webp';
export const ICONE_DO_ENCAIXE_VAZIO = '/images/gemas/encaixe-vazio.webp';
