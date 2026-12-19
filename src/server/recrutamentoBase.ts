import { mesDeBrasilia, type EntradaDoPodio } from '@/game/eventos';
import { NIVEL_PARA_CONTAR_RECRUTADO, RECOMPENSA_POR_RECRUTADO, type RecompensaDeEvento } from '@/rules/eventos';
import { alterarSaldoEm, carregarPersonagem, salvarPersonagem, type CharacterDocument } from '@/server/characterService';

export type Ctx = Parameters<typeof alterarSaldoEm>[0];
export type EntradasDoMes = Record<string, { nome: string; recrutados: number; em: string }>;

export const idDoCodigo = (codigo: string) => `codigo-${codigo}`;
export const idDoMes = (mes: string) => `mes-${mes}`;

export async function lerMes(ctx: Ctx, mes: string): Promise<EntradasDoMes> {
  const d = await ctx.lerRecrutamento(idDoMes(mes));
  return (d?.entradas as EntradasDoMes | undefined) ?? {};
}

export const comoLista = (entradas: EntradasDoMes): EntradaDoPodio[] => Object.entries(entradas).map(([uid, e]) => ({ uid, ...e }));

export function pagar(ctx: Ctx, c: CharacterDocument, r: RecompensaDeEvento, motivo: string): CharacterDocument {
  let novo = c;
  if (r.diamantes) novo = alterarSaldoEm(ctx, novo, 'diamantes', r.diamantes, motivo).character;
  if (r.ouro) novo = alterarSaldoEm(ctx, novo, 'ouro', r.ouro, motivo).character;
  return novo;
}

export const texto = (r: RecompensaDeEvento) => [r.diamantes ? `${r.diamantes} Diamantes` : '', r.ouro ? `${r.ouro.toLocaleString('pt-BR')} de ouro` : ''].filter(Boolean).join(' e ');

/**
 * O recrutado que chegou ao nível 5 passa a contar para quem o recrutou: o prêmio por recrutado, o marco e o pódio do mês.
 * Roda quando o próprio recrutado abre os Eventos (ou usa o código já no nível 5); só conta uma vez.
 */
export async function confirmarRecrutado(ctx: Ctx, c: CharacterDocument, agora: Date): Promise<CharacterDocument> {
  const reg = c.eventos?.recrutamento;
  if (!reg?.usou || !reg.recrutadoPor || reg.confirmado || c.nivel < NIVEL_PARA_CONTAR_RECRUTADO) return c;
  const donoUid = reg.recrutadoPor;
  const mes = mesDeBrasilia(agora);
  const entradas = await lerMes(ctx, mes);
  if (!(await ctx.lerPersonagem(donoUid))) return salvarPersonagem(ctx, c, { eventos: { ...c.eventos, recrutamento: { ...reg, confirmado: true } } });
  let recrutador = await carregarPersonagem(ctx, donoUid);
  recrutador = pagar(ctx, recrutador, RECOMPENSA_POR_RECRUTADO, 'Evento de Recrutamento: novo recrutado');
  const total = (recrutador.eventos?.recrutamento?.recrutados ?? 0) + 1;
  salvarPersonagem(ctx, recrutador, { eventos: { ...recrutador.eventos, recrutamento: { ...recrutador.eventos?.recrutamento, recrutados: total } } });
  ctx.gravarRecrutamento(idDoMes(mes), { entradas: { ...entradas, [donoUid]: { nome: recrutador.nome, recrutados: (entradas[donoUid]?.recrutados ?? 0) + 1, em: agora.toISOString() } } });
  return salvarPersonagem(ctx, c, { eventos: { ...c.eventos, recrutamento: { ...reg, confirmado: true } } });
}
