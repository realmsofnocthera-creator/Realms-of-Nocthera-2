import { cosmeticoDoCatalogo, possuidosDaConta, type CosmeticosEquipados } from './cosmeticos';
import { nivelDoVip } from './vip';

/** O id da Decoração do chat do VIP 8 (balão e cor do nome). */
export const DECORACAO_VIP_8 = 'decoracao-vip-8';
/** As cores do nome com a Decoração VIP 8 (do manifesto da arte do Yuri). */
export const COR_DO_NOME_DECORADO = { cor: '#FFD65A', sombra: '#3A1B6B' } as const;

interface FichaDoChat {
  gastoReal?: number;
  vipResgatados?: readonly string[];
  cosmeticos?: readonly string[];
  cosmeticosEquipados?: CosmeticosEquipados;
}

/**
 * O que a mensagem leva do VIP: o emblema (VIP 7, depois de resgatado) e a decoração (VIP 8, resgatada e equipada).
 * Vale na hora do envio: a mensagem fica como foi escrita, mesmo que o nível mude depois.
 */
export function distintivosDoChat(c: FichaDoChat): { emblema?: true; decoracao?: true } {
  const nivel = nivelDoVip(c.gastoReal);
  const equipado = c.cosmeticosEquipados?.decoracao;
  const decorada = equipado === DECORACAO_VIP_8 && cosmeticoDoCatalogo(equipado)?.tipo === 'decoracao' && possuidosDaConta(c).includes(DECORACAO_VIP_8);
  return {
    ...(nivel >= 7 && c.vipResgatados?.includes('vip-7-emblema') ? { emblema: true as const } : {}),
    ...(decorada ? { decoracao: true as const } : {}),
  };
}
