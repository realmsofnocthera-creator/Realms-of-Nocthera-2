import { nivelDoVip } from './vip';
import { CONJUNTOS, ITENS_COSMETICOS, TIPOS_DE_COSMETICO, type Conjunto, type ItemCosmetico, type TipoDeCosmetico } from './lojaPaga';

/**
 * Os cosméticos que o jogador comprou na Loja Premium (14/12/2026): a posse fica na conta (`cosmeticos`) e cada tipo tem um espaço de
 * equipar (`cosmeticosEquipados`). Um item pode ser comprado uma vez só. O Conjunto entrega os itens dele; se o jogador já tem algum, a
 * compra do Conjunto é recusada (para ele não pagar de novo por algo que já tem). Regras puras; o servidor aplica.
 */

/**
 * Os cosméticos do VIP (pacote do Yuri, 24/11/2026): as skins dos VIP 4, 7 e 10, a aura do VIP 9 e os efeitos de entrada dos VIP 6 e 10. Não se compram: a posse
 * vem do baú da tela VIP (a recompensa `vip-<nível>-<tipo>` resgatada) e dura enquanto o jogador tem o nível (um estorno que o faça cair tira o item e desequipa).
 * Servem a qualquer classe. Nomes provisórios.
 */
export const COSMETICOS_DO_VIP: readonly ItemCosmetico[] = (
  [
    { nivel: 4, tipo: 'skin', nome: 'Skin VIP', raridade: 'epico' },
    { nivel: 6, tipo: 'efeito', nome: 'Efeito de entrada VIP', raridade: 'epico' },
    { nivel: 7, tipo: 'skin', nome: 'Skin VIP exclusiva', raridade: 'lendario' },
    { nivel: 8, tipo: 'decoracao', nome: 'Decoração VIP do chat', raridade: 'lendario' },
    { nivel: 9, tipo: 'aura', nome: 'Aura VIP', raridade: 'lendario' },
    { nivel: 10, tipo: 'skin', nome: 'Skin mítica VIP', raridade: 'lendario' },
    { nivel: 10, tipo: 'efeito', nome: 'Efeito VIP especial', raridade: 'lendario' },
  ] as const
).map((v): ItemCosmetico => ({ id: `${v.tipo}-vip-${v.nivel}`, tipo: v.tipo, raridade: v.raridade, tema: 'VIP', nome: v.nome, precoCentavos: 0, aVenda: false, vipNivel: v.nivel }));

/**
 * Os cosméticos de presente (19/12/2026): não se compram nem vêm do VIP; entram pelo Correio (código de presente, Mestre). A posse fica em `cosmeticos` da conta,
 * como a dos comprados. Servem a qualquer classe. Nomes provisórios.
 */
export const COSMETICOS_DE_PRESENTE: readonly ItemCosmetico[] = [
  { id: 'skin-beta-carrasco', tipo: 'skin', raridade: 'lendario', tema: 'Beta', nome: 'Carrasco Costurado', precoCentavos: 0, aVenda: false },
];

export const COSMETICO_MAP: Readonly<Record<string, ItemCosmetico>> = Object.fromEntries([...ITENS_COSMETICOS, ...COSMETICOS_DO_VIP, ...COSMETICOS_DE_PRESENTE].map((i) => [i.id, i]));

interface FichaDeCosmeticos {
  cosmeticos?: readonly string[];
  gastoReal?: number;
  vipResgatados?: readonly string[];
}

/** O que o jogador tem: o comprado mais os cosméticos do VIP que ele já resgatou e cujo nível ainda tem. */
export function possuidosDaConta(c: FichaDeCosmeticos): string[] {
  const nivel = nivelDoVip(c.gastoReal);
  const doVip = COSMETICOS_DO_VIP.filter((s) => nivel >= s.vipNivel! && !!c.vipResgatados?.includes(`vip-${s.vipNivel}-${s.tipo}`)).map((s) => s.id);
  return [...(c.cosmeticos ?? []), ...doVip];
}
export const CONJUNTO_MAP: Readonly<Record<string, Conjunto>> = Object.fromEntries(CONJUNTOS.map((c) => [c.id, c]));
const tem = (o: object, k: unknown): k is string => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

export const cosmeticoDoCatalogo = (id: unknown): ItemCosmetico | undefined => (tem(COSMETICO_MAP, id) ? COSMETICO_MAP[id] : undefined);
export const conjuntoDoCatalogo = (id: unknown): Conjunto | undefined => (tem(CONJUNTO_MAP, id) ? CONJUNTO_MAP[id] : undefined);

export type CosmeticosEquipados = Partial<Record<TipoDeCosmetico, string>>;

/** Lê os ids gravados: só os que existem no catálogo, sem repetir. */
export function cosmeticosDoDocumento(bruto: unknown): string[] | undefined {
  if (!Array.isArray(bruto)) return undefined;
  const ids = [...new Set(bruto.filter((v): v is string => typeof v === 'string' && !!cosmeticoDoCatalogo(v)))];
  return ids.length ? ids : undefined;
}

/** Lê o que está equipado: só um item que o jogador tem, do tipo certo. */
export function equipadosDoDocumento(bruto: unknown, possuidos: readonly string[] | undefined): CosmeticosEquipados | undefined {
  const o = bruto as Record<string, unknown> | null;
  if (!o || typeof o !== 'object') return undefined;
  const saida: CosmeticosEquipados = {};
  for (const tipo of TIPOS_DE_COSMETICO) {
    const id = o[tipo];
    if (typeof id === 'string' && possuidos?.includes(id) && cosmeticoDoCatalogo(id)?.tipo === tipo) saida[tipo] = id;
  }
  return Object.keys(saida).length ? saida : undefined;
}

/** Os ids de um produto da Loja (item ou Conjunto) que o jogador ainda não tem; null se o produto não é de cosmético. */
export function cosmeticosDoProduto(produto: unknown): { nome: string; precoCentavos: number; itens: string[]; conjunto: boolean; aVenda: boolean } | null {
  const item = cosmeticoDoCatalogo(produto);
  if (item) return { nome: item.nome, precoCentavos: item.precoCentavos, itens: [item.id], conjunto: false, aVenda: item.aVenda };
  const conj = conjuntoDoCatalogo(produto);
  if (conj) return { nome: conj.nome, precoCentavos: conj.precoCentavos, itens: conj.itens.map((i) => i.id), conjunto: true, aVenda: conj.aVenda };
  return null;
}

/** O que impede a compra (null = pode comprar). */
export function problemaDaCompraDeCosmetico(produto: NonNullable<ReturnType<typeof cosmeticosDoProduto>>, possuidos: readonly string[] | undefined): string | null {
  if (!produto.aVenda) return 'Esse item ainda não está à venda.';
  const jaTem = produto.itens.filter((id) => possuidos?.includes(id));
  if (!jaTem.length) return null;
  if (!produto.conjunto) return 'Você já tem esse item.';
  return `Você já tem ${jaTem.length === 1 ? 'um item' : `${jaTem.length} itens`} deste Conjunto. Compre os que faltam avulsos.`;
}

/** Tira dos equipados o que o jogador não tem mais (depois de um estorno). */
export function equipadosSem(equipados: CosmeticosEquipados | undefined, removidos: readonly string[]): CosmeticosEquipados | undefined {
  if (!equipados) return undefined;
  const saida: CosmeticosEquipados = {};
  for (const tipo of TIPOS_DE_COSMETICO) if (equipados[tipo] && !removidos.includes(equipados[tipo]!)) saida[tipo] = equipados[tipo];
  return Object.keys(saida).length ? saida : undefined;
}
