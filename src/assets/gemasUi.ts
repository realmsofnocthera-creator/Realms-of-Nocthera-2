import type { EstadoDaGemaBruta, RaridadeDeGema, TipoDeGema } from '@/rules/gemas';

/** Arte PROVISÓRIA das gemas (02/12/2026, fonte em scripts/arte/gemas.px.js), para o Yuri trocar pela final. */
/** Um formato por tipo (ofensiva = cristal, defensiva = hexágono, mágica = gota, suporte = losango com cruz) e uma cor por raridade. */
export const iconeDaGema = (tipo: TipoDeGema, raridade: RaridadeDeGema): string => `/images/gemas/gema-${tipo}-${raridade}.webp`;
export const ICONE_DA_GEMA_BRUTA: Readonly<Record<EstadoDaGemaBruta, string>> = {
  danificada: '/images/gemas/gema-danificada.webp',
  bruta: '/images/gemas/gema-bruta.webp',
  perfeita: '/images/gemas/gema-perfeita.webp',
};
export const ICONE_DO_PO_PRISMATICO = '/images/gemas/po-prismatico.webp';
export const ICONE_DO_SELO_DE_FIXACAO = '/images/gemas/selo-de-fixacao.webp';
export const ICONE_DO_ENCAIXE_VAZIO = '/images/gemas/encaixe-vazio.webp';
