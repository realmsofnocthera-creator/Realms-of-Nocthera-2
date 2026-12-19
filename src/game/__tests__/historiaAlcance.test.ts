import { describe, expect, it } from 'vitest';
import { jogarPartida, sorteador, type ResultadoDaPartida } from '@/game/historia/simulacao';
import { valorDaRelacao } from '@/game/historia/estado';

/**
 * Alcance da campanha (C1 da revisão de 19/12/2026): partidas inteiras com o próprio motor, com sementes fixas.
 * Garante que nada trava, que cada final pode ser alcançado nas duas rotas e que os limiares das relações
 * (Edran Parceiro, Godric amparado, Piers) cabem no que o jogo dá de verdade.
 */

const partidas: ResultadoDaPartida[] = [];
for (let s = 1; s <= 40; s++) partidas.push(jogarPartida({ semente: 3000 + s, secundarias: s % 2 ? 0.7 : 0 }));
const gulosas = (npc: string, secundarias: number) => [1, 2, 3, 4, 5, 6, 7, 8].map((s) => jogarPartida({ semente: 7000 + s, secundarias, guloso: npc }));

describe('Modo História: alcance (simulação)', () => {
  it('o sorteador é determinístico', () => {
    const a = sorteador(7);
    const b = sorteador(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('nenhuma partida trava e todas chegam aos epílogos', () => {
    for (const p of partidas) {
      expect(p.travou, p.cenas.slice(-3).join(' → ')).toBe(false);
      expect(p.estado.vistas).toContain('c15-epilogos');
    }
  }, 120000);

  it('cada final da rota pode ser aberto: Laço, Saber e Poder na A; Laço, Fuga e Poder na B', () => {
    const abertos: Record<string, Set<string>> = { A: new Set(), B: new Set() };
    for (const p of [...partidas, ...gulosas('godric', 0), ...gulosas('godric', 1), ...gulosas('edran', 1)]) {
      const d = p.importantes.find((x) => x.cena === 'c14-decisao' && x.escolha === 'final');
      for (const o of d?.abertas ?? []) abertos[p.estado.rota ?? '?']?.add(o);
    }
    expect([...abertos.A].sort()).toEqual(['laco', 'poder', 'saber']);
    expect([...abertos.B].sort()).toEqual(['fuga', 'laco', 'poder']);
  }, 120000);

  it('o Poder nunca tranca na decisão final (D9) e a maioria das partidas tem mais de uma opção', () => {
    let comEscolha = 0;
    for (const p of partidas) {
      const d = p.importantes.find((x) => x.cena === 'c14-decisao' && x.escolha === 'final');
      expect(d?.abertas).toContain('poder');
      if (d!.abertas.length >= 2) comEscolha++;
    }
    expect(comEscolha / partidas.length).toBeGreaterThan(0.5);
  });

  it('só na linha principal, quem cuida do Edran chega a Parceiro (25) e ao fim no norte (E1)', () => {
    for (const p of gulosas('edran', 0)) {
      expect(valorDaRelacao(p.estado, 'edran')).toBeGreaterThanOrEqual(25);
      if (p.estado.rota === 'A') expect(p.estado.apelidos.edran).toBe('Parceiro');
      expect(p.estado.flags.edran_destino).toBe('norte');
    }
  }, 120000);

  it('quem cuida do Godric o tem amparado no Cap. X (E2)', () => {
    const ps = gulosas('godric', 0);
    expect(ps.some((p) => p.estado.flags.godric_destino === 'amparado')).toBe(true);
  }, 120000);

  it('a missão do Piers fica ao alcance de quem cuida dele (E3)', () => {
    const ps = gulosas('piers', 1);
    expect(ps.some((p) => valorDaRelacao(p.estado, 'piers') >= 12)).toBe(true);
  }, 120000);
});
