import { describe, it, expect } from 'vitest';
import { detalheDaMinhaArma } from '../forjaTela';
import { conjuntoDaArmaDaTela, conjuntoDaPecaDaTela, conjuntoDaTela, conjuntosEquipadosDaTela, nomeCurtoDoMonstro } from '../bonusDeConjuntoTela';

const peca = (id: string, pecaId: string) => ({ id, pecaId, atributo: 'vigor', pontos: 50, reforjas: 0, xp: 0, criadaEm: '2026-12-01T00:00:00.000Z' });
const arma = (baseId: string) => ({ id: 'w1', baseId, categoria: 'espadaGrande', atributo: 'sorte', pontos: 180, reforjas: 0, criadaEm: '2026-12-01T00:00:00.000Z' });
const ESP = ['elmo', 'peitoral', 'luvas', 'perneiras', 'botas'] as const;
const personagem = (monstro: string, quantas: number, comArmaDivina = false, armaBase = `${monstro}-divina`) => ({
  armas: [arma(armaBase)],
  armaduras: ESP.slice(0, quantas).map((e) => peca(`${monstro}-${e}`, `${monstro}-divino-${e}`)),
  equipamento: { armaId: comArmaDivina ? 'w1' : null, armadura: Object.fromEntries(ESP.slice(0, quantas).map((e) => [e, `${monstro}-${e}`])) },
}) as never;

describe('Bônus de conjunto nas telas', () => {
  it('o nome curto é o do monstro antes da vírgula', () => {
    expect(nomeCurtoDoMonstro('seraphyel')).toBe('Seraphyel');
    expect(nomeCurtoDoMonstro('ozrakhael')).toBe('Ozrakhael');
  });

  it('conta as peças equipadas: 3 de armadura são 3/6, com 6 marcas (5 peças e a arma) e os degraus ativos e bloqueados', () => {
    const c = conjuntoDaTela('seraphyel-divino', personagem('seraphyel', 3))!;
    expect(c).toMatchObject({ nome: 'Seraphyel', equipadas: 3, total: 6, completo: false });
    expect(c.marcas.map((m) => m.rotulo)).toEqual(['Elmo', 'Peitoral', 'Luvas', 'Perneiras', 'Botas', 'Arma']);
    expect(c.marcas.map((m) => m.cheia)).toEqual([true, true, true, false, false, false]);
    // Seraphyel começa em 2 peças: o degrau de 2 está ativo, e faltam 1, 2 e 3 peças para os outros
    expect(c.degraus.map((d) => [d.pecas, d.ativo, d.faltam])).toEqual([[2, true, 0], [4, false, 1], [5, false, 2], [6, false, 3]]);
    expect(c.degraus.map((d) => d.unico)).toEqual([false, false, false, true]);
    expect(c.proximo).toEqual({ nome: c.degraus[1].nome, faltam: 1 });
  });

  it('a arma Divina é a 6ª marca; a Mítica do mesmo monstro e peças de outro conjunto não contam', () => {
    const completo = conjuntoDaTela('seraphyel-divino', personagem('seraphyel', 5, true))!;
    expect(completo).toMatchObject({ equipadas: 6, completo: true, proximo: null });
    expect(completo.degraus.every((d) => d.ativo)).toBe(true);
    expect(conjuntoDaTela('seraphyel-divino', personagem('seraphyel', 5, true, 'seraphyel-mitica'))!.equipadas).toBe(5);
    expect(conjuntoDaTela('kragmoor-divino', personagem('seraphyel', 5, true))!.equipadas).toBe(0);
    expect(conjuntoDaTela('gravoskar-mitico', personagem('seraphyel', 5))).toBeNull(); // o Mítico não tem bônus de conjunto
  });

  it('a Ficha lista só os conjuntos com peça equipada, do mais completo ao menos', () => {
    expect(conjuntosEquipadosDaTela(personagem('seraphyel', 0))).toEqual([]);
    const lista = conjuntosEquipadosDaTela(personagem('kragmoor', 2));
    expect(lista.map((c) => [c.nome, c.equipadas])).toEqual([['Kragmoor', 2]]);
    // Kragmoor começa em 3 peças: com 2 nenhum degrau está ativo
    expect(lista[0].degraus.some((d) => d.ativo)).toBe(false);
    expect(lista[0].proximo).toMatchObject({ faltam: 1 });
  });

  it('os painéis acham o conjunto da peça Divina e da arma Divina, e nada para as outras', () => {
    const p = personagem('seraphyel', 2);
    expect(conjuntoDaPecaDaTela('seraphyel-divino-elmo', p)?.nome).toBe('Seraphyel');
    expect(conjuntoDaPecaDaTela('gravoskar-mitico-elmo', p)).toBeNull();
    expect(conjuntoDaArmaDaTela('seraphyel-divina', p)?.equipadas).toBe(2);
    expect(conjuntoDaArmaDaTela('seraphyel-mitica', p)).toBeNull();
    expect(conjuntoDaArmaDaTela('ferro-de-cacada', p)).toBeNull();
  });

  it('as abas Minhas: a arma Divina que o personagem tem mostra o conjunto e o máximo de 40 pontos; a Mítica, 20 e nenhum conjunto', () => {
    const c = personagem('seraphyel', 2, true) as never as Parameters<typeof detalheDaMinhaArma>[1];
    const divina = detalheDaMinhaArma('w1', c)!;
    expect(divina.maximoDeCustomizacao).toBe(40);
    expect(divina.conjuntoBonus).toMatchObject({ nome: 'Seraphyel', equipadas: 3 }); // 2 peças de armadura e a arma Divina equipada
    const mitica = detalheDaMinhaArma('w1', personagem('seraphyel', 2, true, 'seraphyel-mitica') as never)!;
    expect(mitica.maximoDeCustomizacao).toBe(20);
    expect(mitica.conjuntoBonus).toBeNull();
  });
});
