import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createCharacter } from '@/server/characterService';
import { resetCharacterStore, setTestPersistenceFailHook } from '@/test/repositorioMemoria';
import { repositorio } from '@/server/persistencia';
import { concluirCenaDaHistoria, lerVisaoDaHistoria, mostrarCenaDaHistoria, recomecarHistoria, respostasValidas } from '@/server/historia';
import { estadoInicialDaHistoria, valorDaRelacao } from '@/game/historia/estado';
import { estadoDoRoteiro, ROTEIRO_B, ROTEIRO_B5, ROTEIRO_B6, ROTEIRO_COMUM } from '@/game/historia/roteiroDeTeste';

/** Modo História no servidor: conclusão conferida e idempotente, nada oculto na resposta, cenas fora de ordem recusadas. */
describe('Modo História (servidor)', () => {
  beforeEach(() => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
    setTestPersistenceFailHook(null);
    vi.restoreAllMocks();
  });

  async function setup(uid: string) {
    await createCharacter(uid, {
      nome: 'Hist_' + uid,
      racaId: 'humano',
      classeId: 'cavaleiro',
      pontos: { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 },
    });
  }

  it('começa pelo prólogo e avança o capítulo ao concluí-lo', async () => {
    await setup('h1');
    const v = await lerVisaoDaHistoria('h1');
    expect(v.capitulo.n).toBe(1);
    const r = await concluirCenaDaHistoria('h1', 'c00-prologo', [], 'codigo-0001');
    expect(r.resumo.capituloNovo).toEqual({ romano: 'IV', titulo: 'Conselho das Coroas' });
    expect(r.visao.capitulo.n).toBe(4);
    expect((await repositorio.lerHistoria('h1')).vistas).toEqual(['c00-prologo']);
  });

  it('recusa cena fora de ordem, cena repetida e cena incompleta', async () => {
    await setup('h2');
    await expect(concluirCenaDaHistoria('h2', 'c04-e4-wren', [['corpo', 'janela'], 'a'], 'codigo-0002')).rejects.toThrow('não está disponível');
    await concluirCenaDaHistoria('h2', 'c00-prologo', [], 'codigo-0003');
    await expect(concluirCenaDaHistoria('h2', 'c00-prologo', [], 'codigo-0004')).rejects.toThrow('não está disponível');
    await concluirCenaDaHistoria('h2', 'c04-e4a', [['carta']], 'codigo-0005');
    await expect(concluirCenaDaHistoria('h2', 'c04-e4b', ['x'], 'codigo-0006')).rejects.toThrow();
  });

  it('o mesmo código não aplica os efeitos duas vezes', async () => {
    await setup('h3');
    for (const [cena, resp, cod] of [['c00-prologo', [], 'cod-000001'], ['c04-e4a', [['carta']], 'cod-000002'], ['c04-e4b', [], 'cod-000003']] as const) {
      await concluirCenaDaHistoria('h3', cena, resp as never, cod);
    }
    const a = await concluirCenaDaHistoria('h3', 'c04-e4-wren', [['corpo', 'marcas'], 'b'], 'cod-000004');
    expect(a.repetido).toBe(false);
    expect(a.resumo.lembram).toEqual(['Wren']);
    const b = await concluirCenaDaHistoria('h3', 'c04-e4-wren', [['corpo', 'marcas'], 'b'], 'cod-000004');
    expect(b.repetido).toBe(true);
    expect(valorDaRelacao(await repositorio.lerHistoria('h3'), 'wren')).toBe(18);
  });

  it('mostrar a cena não grava nada e não manda números nem efeitos', async () => {
    await setup('h4');
    await concluirCenaDaHistoria('h4', 'c00-prologo', [], 'codigo-0010');
    const c = await mostrarCenaDaHistoria('h4', 'c04-e4a', []);
    expect(c.pendente).toBe(true);
    expect(c.passos.at(-1)?.tipo).toBe('investigar');
    const texto = JSON.stringify(c) + JSON.stringify(await lerVisaoDaHistoria('h4'));
    for (const proibido of ['efeitos', 'relacoes', 'flags', 'condicao', 'leu_carta_de_alaric']) expect(texto).not.toContain(proibido);
    expect((await repositorio.lerHistoria('h4')).vistas).toEqual(['c00-prologo']);
  });

  it('a luta da história: a cena pausa com o combate resolvido no servidor (sempre o mesmo), e concluir não dá XP', async () => {
    await setup('h5');
    // Rota B até as runas do Cap. VII (sem o nome do ancião)
    const ate = ROTEIRO_COMUM.length + ROTEIRO_B.length + ROTEIRO_B5.length + ROTEIRO_B6.length + 4;
    await repositorio.executarTransacao('teste', async (ctx) => ctx.gravarHistoria('h5', estadoDoRoteiro(ate, 'B')));
    const antes = await repositorio.lerPersonagem('h5');
    const tela = await mostrarCenaDaHistoria('h5', 'c07-confronto', ['a']);
    expect(tela.pendente).toBe(true);
    const luta = tela.passos[tela.passos.length - 1];
    expect(luta.tipo).toBe('luta');
    if (luta.tipo !== 'luta') return;
    expect(luta.combate?.monstro).toMatchObject({ id: 'anciao-da-caverna', xpConcedido: 0 });
    expect(['personagem', 'monstro']).toContain(luta.combate?.resultado.vencedor);
    expect(luta.combate?.hpInicial).toBeGreaterThan(0);
    const deNovo = await mostrarCenaDaHistoria('h5', 'c07-confronto', ['a']);
    const lutaDeNovo = deNovo.passos[deNovo.passos.length - 1];
    expect(lutaDeNovo.tipo === 'luta' && lutaDeNovo.combate?.resultado.vencedor).toBe(luta.combate?.resultado.vencedor);
    // sem a resposta da luta, a cena não conclui
    await expect(concluirCenaDaHistoria('h5', 'c07-confronto', ['a'], 'codigo-luta-1')).rejects.toThrow();
    const r = await concluirCenaDaHistoria('h5', 'c07-confronto', ['a', 'lutou'], 'codigo-luta-2');
    expect(r.repetido).toBe(false);
    expect((await repositorio.lerHistoria('h5')).flags.protetor).toBe('P1');
    const depois = await repositorio.lerPersonagem('h5');
    expect(depois?.xpAtual).toBe(antes?.xpAtual);
    expect(depois?.nivel).toBe(antes?.nivel);
  });

  it('a conclusão não lê o personagem (C5): o estado é do uid', async () => {
    const r = await concluirCenaDaHistoria('ninguem', 'c00-prologo', [], 'codigo-0020');
    expect(r.repetido).toBe(false);
  });

  it('formato das respostas', () => {
    expect(respostasValidas(['a', ['b', 'c']])).toBe(true);
    expect(respostasValidas('a')).toBe(false);
    expect(respostasValidas([{ x: 1 }])).toBe(false);
    expect(respostasValidas(Array(61).fill('a'))).toBe(false);
  });

  it('Novo Jogo+ só depois do fim; guarda os verbetes, as campanhas e o final (D11)', async () => {
    await setup('h-ng');
    await expect(recomecarHistoria('h-ng')).rejects.toThrow('Termine a primeira campanha');
    await repositorio.executarTransacao('teste', async (ctx) => {
      ctx.gravarHistoria('h-ng', { ...estadoInicialDaHistoria(), capitulo: 15, rota: 'A', vistas: ['c00-prologo', 'c15-epilogos'], verbetes: ['v1'], flags: { campanha_concluida: true, final: 'laco' } });
    });
    const antes = await lerVisaoDaHistoria('h-ng');
    expect(antes.fechamento).toMatchObject({ final: 'laco', nomeDoFinal: 'O Laço dos Nomes', caminho: 'O caminho do Conselho' });
    const v = await recomecarHistoria('h-ng');
    expect(v.capitulo.n).toBe(1);
    expect(v.fechamento).toBeUndefined();
    const e = await repositorio.lerHistoria('h-ng');
    expect(e).toMatchObject({ capitulo: 1, vistas: [], verbetes: ['v1'], campanhas: 1, finais: ['laco'], flags: {} });
  });
});
