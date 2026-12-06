import { beforeEach, describe, expect, it } from 'vitest';
import { createCharacter, getCharacterByUid, updateCharacter } from '@/server/characterService';
import { abrirNoDaArvore, redistribuirArvore } from '@/server/arvore';
import { resetCharacterStore, setTestPersistenceFailHook } from '@/test/repositorioMemoria';
import { ID_FRAGMENTO_DE_RAIZES, ID_NUCLEO_DE_RAIZES } from '@/rules/labirinto';
import { CAMINHOS_DA_ARVORE_MAP, pontosParaAbrirALinha } from '@/rules/arvoreDosCaminhos';
import { itensGastosNaArvore } from '@/game/arvorePersonagem';

const E = CAMINHOS_DA_ARVORE_MAP['cavaleiro-estandarte'];
const id = (nome: string) => E.nos.find((n) => n.nome === nome)!.id;

describe('Árvore dos Caminhos (servidor)', () => {
  beforeEach(() => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
    setTestPersistenceFailHook(null);
  });

  async function setup(uid: string, extra: Record<string, unknown> = {}) {
    await createCharacter(uid, { nome: 'Arv_' + uid, racaId: 'elfo', classeId: 'cavaleiro', pontos: { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 } });
    await updateCharacter(uid, { nivel: 31, diamantes: 500, inventario: { [ID_FRAGMENTO_DE_RAIZES]: 200, [ID_NUCLEO_DE_RAIZES]: 20 }, ...extra });
  }

  it('abre nós, cobra o custo que cresce e grava a ordem', async () => {
    await setup('a1');
    const r1 = await abrirNoDaArvore('a1', { noId: id('Punho Firme') });
    expect(r1.character.inventario?.[ID_FRAGMENTO_DE_RAIZES]).toBe(200 - 12);
    const r2 = await abrirNoDaArvore('a1', { noId: id('Golpe Pesado') });
    expect(r2.character.inventario?.[ID_FRAGMENTO_DE_RAIZES]).toBe(200 - 12 - 15);
    expect((await getCharacterByUid('a1'))!.arvore?.nos).toEqual([id('Punho Firme'), id('Golpe Pesado')]);
  });

  it('nível 31 dá 2 pontos; o terceiro nó pede mais nível', async () => {
    await setup('a2');
    await abrirNoDaArvore('a2', { noId: id('Punho Firme') });
    await abrirNoDaArvore('a2', { noId: id('Golpe Pesado') });
    await expect(abrirNoDaArvore('a2', { noId: id('Fôlego de Batalha') })).rejects.toThrow('pontos da Árvore');
  });

  it('recusa nível baixo, nó repetido, linha fechada, itens faltando e Escolha sem opção', async () => {
    await setup('a3', { nivel: 30 });
    await expect(abrirNoDaArvore('a3', { noId: id('Punho Firme') })).rejects.toThrow('nível 31');
    await updateCharacter('a3', { nivel: 60 });
    await abrirNoDaArvore('a3', { noId: id('Punho Firme') });
    await expect(abrirNoDaArvore('a3', { noId: id('Punho Firme') })).rejects.toThrow('já está aberto');
    await expect(abrirNoDaArvore('a3', { noId: id('Olho de Marcha') })).rejects.toThrow('linha');
    await expect(abrirNoDaArvore('a3', { noId: 'nao-existe' })).rejects.toThrow('não encontrado');
    await updateCharacter('a3', { inventario: {} });
    await expect(abrirNoDaArvore('a3', { noId: id('Golpe Pesado') })).rejects.toThrow('Itens do Labirinto');
  });

  it('a linha abre depois de gastar 3 pontos por linha anterior; a Escolha pede a opção', async () => {
    await setup('a4', { nivel: 60, inventario: { [ID_FRAGMENTO_DE_RAIZES]: 9999, [ID_NUCLEO_DE_RAIZES]: 999, 'seiva-abissal': 9999, 'amago-da-arvore-morta': 999 } });
    const ate = (linha: number) => E.nos.filter((n) => n.linha < linha);
    for (const n of ate(8)) await abrirNoDaArvore('a4', { noId: n.id });
    expect(ate(8).length).toBeGreaterThanOrEqual(pontosParaAbrirALinha(8));
    await expect(abrirNoDaArvore('a4', { noId: id('Voto de Ataque') })).rejects.toThrow('Escolha');
    const r = await abrirNoDaArvore('a4', { noId: id('Voto de Ataque'), opcao: 1 });
    expect(r.character.arvore?.escolhas[id('Voto de Ataque')]).toBe(1);
  });

  it('redistribuir: 100 Diamantes, zera a Árvore e devolve metade dos itens', async () => {
    await setup('a5');
    await abrirNoDaArvore('a5', { noId: id('Punho Firme') });
    await abrirNoDaArvore('a5', { noId: id('Golpe Pesado') });
    const gasto = itensGastosNaArvore((await getCharacterByUid('a5'))!.arvore!)[ID_FRAGMENTO_DE_RAIZES];
    expect(gasto).toBe(27);
    const antes = (await getCharacterByUid('a5'))!;
    const r = await redistribuirArvore('a5');
    expect(r.character.diamantes).toBe(antes.diamantes! - 100);
    expect(r.character.arvore?.nos).toEqual([]);
    expect(r.character.inventario?.[ID_FRAGMENTO_DE_RAIZES]).toBe(antes.inventario![ID_FRAGMENTO_DE_RAIZES] + 13);
    await expect(redistribuirArvore('a5')).rejects.toThrow('não tem nós');
  });

  it('redistribuir sem Diamantes falha e não muda nada', async () => {
    await setup('a6', { diamantes: 10 });
    await abrirNoDaArvore('a6', { noId: id('Punho Firme') });
    await expect(redistribuirArvore('a6')).rejects.toThrow('Diamantes insuficientes');
    expect((await getCharacterByUid('a6'))!.arvore?.nos).toHaveLength(1);
  });

  it('o Poder (o número que a ficha, o perfil e o Ranking mostram) sobe ao abrir nós e volta ao refazer a Árvore', async () => {
    await setup('a9', { nivel: 40, atributos: { forca: 800, vitalidade: 800, vigor: 800, sorte: 800, arcano: 800, inteligencia: 800, agilidade: 800 } });
    const antes = (await getCharacterByUid('a9'))!.poderTotal ?? 0;
    const r1 = await abrirNoDaArvore('a9', { noId: id('Punho Firme') });
    expect(r1.character.poderTotal).toBeGreaterThan(antes);
    const r2 = await abrirNoDaArvore('a9', { noId: id('Golpe Pesado') });
    expect(r2.character.poderTotal).toBeGreaterThan(r1.character.poderTotal ?? 0);
    expect((await getCharacterByUid('a9'))!.poderTotal).toBe(r2.character.poderTotal);
    const r3 = await redistribuirArvore('a9');
    expect(r3.character.poderTotal).toBe(antes);
  });
});
