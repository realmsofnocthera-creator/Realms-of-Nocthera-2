import { GRAU_2, MENSAGEM_BLOQUEIO_GRAU_2, estadoDoGrau2, type EstadoDoGrau2 } from '@/rules/grau';
import { alterarSaldoEm, carregarPersonagem, ganharXp, salvarPersonagem, type CharacterDocument } from '@/server/characterService';
import { repositorio } from '@/server/persistencia';

/** Erro de regra do Grau II (a rota devolve 400 com esta mensagem). */
export class ErroDoGrau extends Error {}

export interface RespostaDoGrau2 {
  character: CharacterDocument;
  /** Níveis ganhos na hora, com o XP que o personagem já tinha guardado no nível 30. */
  levelUps: number;
  mensagem: string;
}

/** O que falta para liberar o Grau II (leitura; quem decide é `liberarGrau2`). */
export async function estadoDoGrau2DoJogador(uid: string): Promise<EstadoDoGrau2> {
  return repositorio.executarTransacao('grau2:estado', async (ctx) => estadoDoGrau2(await carregarPersonagem(ctx, uid)));
}

/**
 * Libera o Grau II (decidido pelo Yuri em 30/11/2026): nível 30, 10 Selos da Travessia e 40.000 de ouro, tudo numa
 * única transação (se algo falhar, nada é gravado). O ouro sai pelo extrato. O XP que o personagem guardou no nível 30
 * vira níveis na hora, porque o teto deixa de existir.
 */
export async function liberarGrau2(uid: string): Promise<RespostaDoGrau2> {
  return repositorio.executarTransacao('grau2:liberar', async (ctx) => {
    const atual = await carregarPersonagem(ctx, uid);
    const estado = estadoDoGrau2(atual);
    if (!estado.podeLiberar) throw new ErroDoGrau(MENSAGEM_BLOQUEIO_GRAU_2[estado.motivo ?? 'jaLiberado']);

    const pago = alterarSaldoEm(ctx, atual, 'ouro', -GRAU_2.OURO, 'Liberação do Grau II').character;
    const inventario = { ...(pago.inventario ?? {}) };
    const restam = (inventario[GRAU_2.SELO_ID] ?? 0) - GRAU_2.SELOS_NECESSARIOS;
    if (restam > 0) inventario[GRAU_2.SELO_ID] = restam;
    else delete inventario[GRAU_2.SELO_ID];

    const xp = ganharXp({ ...pago, grau: 2, inventario }, 0);
    const character = salvarPersonagem(ctx, pago, {
      ouro: pago.ouro,
      inventario,
      grau: 2,
      xpAtual: xp.xpAtual,
      nivel: xp.nivel,
      pontosDisponiveis: xp.pontosDisponiveis,
    });
    const mensagem = xp.levelUps > 0
      ? `Grau II liberado! O XP guardado rendeu ${xp.levelUps} nível(is): você está no nível ${xp.nivel}.`
      : 'Grau II liberado! Os níveis 31 a 60 estão abertos.';
    return { character, levelUps: xp.levelUps, mensagem };
  });
}
