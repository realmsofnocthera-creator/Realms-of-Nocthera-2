import { describe, expect, it } from 'vitest';
import { BONUS_DE_GEMA_MAP } from '@/rules/gemas';
import { TEXTOS_SUBCLASSE } from '@/rules/subclasseTextos';
import {
  CAMINHOS_DA_ARVORE,
  CLASSES_COM_ARVORE_ABERTA,
  DESENHO_DO_CAMINHO,
  NOS_DE_CADA_TIPO,
  NOS_POR_CAMINHO,
  pontosDaArvore,
  pontosParaAbrirALinha,
  textoDoEfeito,
  valorDoBonusNoNo,
  type CaminhoDaArvore,
  type TipoDeNo,
} from '@/rules/arvoreDosCaminhos';

describe('Árvore dos Caminhos (Cavaleiro, piloto)', () => {
  it('tem 18 Caminhos de 27 nós (6 classes × 3)', () => {
    expect(CAMINHOS_DA_ARVORE).toHaveLength(18);
    for (const c of CAMINHOS_DA_ARVORE) expect(c.nos).toHaveLength(NOS_POR_CAMINHO);
  });

  it('cada Caminho tem 12 Menores, 7 Notáveis, 5 Modificadores, 2 Escolhas e 1 Pedra angular', () => {
    for (const c of CAMINHOS_DA_ARVORE) {
      const cont: Record<string, number> = {};
      for (const n of c.nos) cont[n.tipo] = (cont[n.tipo] ?? 0) + 1;
      expect(cont).toEqual(NOS_DE_CADA_TIPO);
    }
  });

  it('o desenho das linhas bate com os nós', () => {
    for (const c of CAMINHOS_DA_ARVORE)
      for (const n of c.nos) expect(n.tipo).toBe(DESENHO_DO_CAMINHO[n.linha - 1][n.coluna] as TipoDeNo);
  });

  it('ids únicos, e todo bônus existe', () => {
    const ids = new Set<string>();
    for (const c of CAMINHOS_DA_ARVORE)
      for (const n of c.nos) {
        expect(ids.has(n.id)).toBe(false);
        ids.add(n.id);
        expect(n.efeitos).toHaveLength(n.tipo === 'escolha' ? 2 : 1);
        for (const e of n.efeitos) if (e.tipo === 'bonus') expect(BONUS_DE_GEMA_MAP[e.bonusId], `${n.id}: ${e.bonusId}`).toBeDefined();
        for (const e of n.efeitos) expect(textoDoEfeito(e, n.tipo)).toMatch(/\S/);
      }
  });

  it('Menor/Notável/Escolha só usam bônus; Modificador e Pedra são ganchos', () => {
    for (const c of CAMINHOS_DA_ARVORE)
      for (const n of c.nos) {
        const quer = n.tipo === 'modificador' || n.tipo === 'pedra' ? 'gancho' : null;
        if (quer) expect(n.efeitos.every((e) => e.tipo === 'gancho')).toBe(true);
        if (n.tipo === 'escolha') expect(n.efeitos.every((e) => e.tipo === 'bonus')).toBe(true);
      }
  });

  it('pontos: 0 até o 30, 2 por nível (60 no 60)', () => {
    expect([30, 31, 45, 60, 80].map(pontosDaArvore)).toEqual([0, 2, 30, 60, 60]);
    expect([1, 2, 3, 9].map(pontosParaAbrirALinha)).toEqual([0, 3, 6, 24]);
  });

  it('o valor do nó respeita o pico do bônus', () => {
    for (const c of CAMINHOS_DA_ARVORE)
      for (const n of c.nos)
        for (const e of n.efeitos)
          if (e.tipo === 'bonus' && (n.tipo === 'menor' || n.tipo === 'notavel' || n.tipo === 'escolha'))
            expect(valorDoBonusNoNo(e.bonusId, n.tipo)).toBeLessThanOrEqual(BONUS_DE_GEMA_MAP[e.bonusId].pico);
  });

  it('cada classe tem 3 Caminhos (um por subclasse e um híbrido) e as subclasses existem', () => {
    const porClasse: Record<string, CaminhoDaArvore[]> = {};
    for (const c of CAMINHOS_DA_ARVORE) (porClasse[c.classeId] ??= []).push(c);
    expect(Object.keys(porClasse).sort()).toEqual(['bandido', 'barbaro', 'cavaleiro', 'feiticeiro', 'profeta', 'samurai']);
    for (const lista of Object.values(porClasse)) {
      expect(lista).toHaveLength(3);
      expect(lista.filter((c) => c.subclasseId === null)).toHaveLength(1);
      for (const c of lista) if (c.subclasseId) expect(TEXTOS_SUBCLASSE[c.subclasseId], c.id).toBeDefined();
    }
  });

  it('as 6 classes estão abertas ao jogo', () => {
    expect([...CLASSES_COM_ARVORE_ABERTA].sort()).toEqual(['bandido', 'barbaro', 'cavaleiro', 'feiticeiro', 'profeta', 'samurai']);
  });
});
