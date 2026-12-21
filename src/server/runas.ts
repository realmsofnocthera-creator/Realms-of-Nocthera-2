import { copiasDaRuna, donosDoPersonagem, ehRaridadeDaRuna, ESPACOS_DA_RUNA, MENSAGEM_DAS_RUNAS, melhorRaridadeDaRuna, receberRuna, RUNAS_MAP, type EspacoDaRuna, type RaridadeDaRuna, type RunasDoPersonagem } from '@/rules/runas';
import { NIVEL_DAS_RUNAS } from '@/rules/poco';
import { carregarPersonagem, salvarPersonagem, type CharacterDocument } from '@/server/characterService';
import { repositorio } from '@/server/persistencia';

/**
 * Runas de Habilidade (Grau II): equipar e tirar. Cada ação é uma transação. As runas chegam pelas caixas do ranking do Poço
 * (a caixa do Correio); o jogador só equipa 1 por habilidade, da sua classe ou da subclasse atual.
 */

export const ERROS_DE_REGRA_DAS_RUNAS: ReadonlySet<string> = new Set(Object.values(MENSAGEM_DAS_RUNAS));

function exigirGrauII(c: CharacterDocument): void {
  if (c.grau !== 2 || c.nivel < NIVEL_DAS_RUNAS) throw new Error(MENSAGEM_DAS_RUNAS.nivel);
}

/** Equipa a runa. Sem `raridade`, vai a melhor cópia que o personagem tem. */
export async function equiparRuna(uid: string, runaId: unknown, raridade?: unknown): Promise<{ character: CharacterDocument }> {
  return repositorio.executarTransacao('runas:equipar', async (ctx) => {
    const c = await carregarPersonagem(ctx, uid);
    exigirGrauII(c);
    if (typeof runaId !== 'string' || !RUNAS_MAP[runaId]) throw new Error(MENSAGEM_DAS_RUNAS.invalida);
    const runa = RUNAS_MAP[runaId];
    const runas: RunasDoPersonagem = c.runas ?? { possuidas: {}, equipadas: {} };
    if (raridade !== undefined && !ehRaridadeDaRuna(raridade)) throw new Error(MENSAGEM_DAS_RUNAS.raridade);
    const escolhida = raridade ?? melhorRaridadeDaRuna(runas.possuidas[runaId]);
    if (!escolhida || copiasDaRuna(runas, runaId, escolhida) < 1) throw new Error(MENSAGEM_DAS_RUNAS.naoTem);
    if (!donosDoPersonagem(c.classeId, c.subclasseAtualId).includes(runa.donoId)) throw new Error(MENSAGEM_DAS_RUNAS.doutroDono);
    const character = salvarPersonagem(ctx, c, { runas: { ...runas, equipadas: { ...runas.equipadas, [runa.espaco]: { id: runaId, raridade: escolhida } } } });
    return { character };
  });
}

export async function desequiparRuna(uid: string, espaco: unknown): Promise<{ character: CharacterDocument }> {
  return repositorio.executarTransacao('runas:desequipar', async (ctx) => {
    const c = await carregarPersonagem(ctx, uid);
    if (typeof espaco !== 'string' || !(ESPACOS_DA_RUNA as readonly string[]).includes(espaco)) throw new Error(MENSAGEM_DAS_RUNAS.espaco);
    const runas: RunasDoPersonagem = c.runas ?? { possuidas: {}, equipadas: {} };
    const { [espaco as EspacoDaRuna]: _tirada, ...resto } = runas.equipadas;
    void _tirada;
    return { character: salvarPersonagem(ctx, c, { runas: { ...runas, equipadas: resto } }) };
  });
}

/** Dá uma runa ao personagem (a cópia vai para o inventário; repetida também). Usada pelas caixas do ranking e pelos testes; não é uma rota. */
export async function concederRuna(uid: string, runaId: string, raridade: RaridadeDaRuna): Promise<{ character: CharacterDocument; repetida: boolean }> {
  if (!RUNAS_MAP[runaId]) throw new Error(MENSAGEM_DAS_RUNAS.invalida);
  return repositorio.executarTransacao('runas:conceder', async (ctx) => {
    const c = await carregarPersonagem(ctx, uid);
    const r = receberRuna(c.runas, runaId, raridade);
    return { character: salvarPersonagem(ctx, c, { runas: r.runas }), repetida: r.repetida };
  });
}
