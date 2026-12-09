import React from 'react';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { BarraDoInimigo, BarraVidaEscudo, geometriaDaCena } from '../CombateCacada';

const painel = { nome: 'Lobo', nivel: 3, hp: 30, hpMax: 60, escudo: 5, escudoMax: 10, status: [], enfurecido: false } as never;

describe('HUD da luta', () => {
  it('a barra do inimigo pode vir sem os números por dentro', () => {
    expect(renderToStaticMarkup(<BarraVidaEscudo painel={painel} />)).toContain('30 / 60');
    expect(renderToStaticMarkup(<BarraVidaEscudo painel={painel} semTexto />)).not.toContain('30 / 60');
  });
  it('na tela cheia de um celular em pé, o monstro fica à esquerda e mais ao fundo, o jogador à direita e mais perto', () => {
    const g = geometriaDaCena(390, 844);
    expect(g.monstro.x).toBeLessThan(g.jogador.x);
    expect(g.monstro.pes).toBeLessThan(g.jogador.pes - g.jogador.altura * 0.4);
    // os pés do jogador ficam acima da faixa de baixo (retrato e habilidades)
    expect(g.jogador.pes).toBeLessThan(844 - 90);
    // o monstro fica abaixo da barra de vida do inimigo
    expect(g.monstro.pes - g.monstro.altura).toBeGreaterThan(110);
  });
  it('o escudo do inimigo vem num selo separado depois da vida, não colado no número (BUG-UI-02)', () => {
    const h = renderToStaticMarkup(<BarraDoInimigo painel={{ nome: 'Morthalak', nivel: 40, hp: 494, hpMax: 3494, escudo: 1353, escudoMax: 2000, status: [], enfurecido: false }} />);
    const texto = h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    expect(texto).toContain('494/3494 +1353');
    expect(texto).not.toContain('+1353494');
    expect(h).toContain('aria-label="Escudo 1353"');
  });
});


describe('controles da luta durante a abertura (BUG-UI-04)', () => {
  it('ficam acima da camada da abertura, para o "pular para o fim" receber o toque', async () => {
    const { ControlesDaLuta } = await import('../CombateCacada');
    const { AberturaDeBatalha } = await import('@/components/cena/AberturaDeBatalha');
    const camada = (h: string) => Number(/z-\[(\d+)\]/.exec(h)?.[1] ?? /\bz-(\d+)\b/.exec(h)?.[1] ?? 0);
    const abertura = camada(renderToStaticMarkup(<AberturaDeBatalha aoTerminar={() => {}} />));
    const props = { turno: 1, rapido: false, alternarRapido: () => {}, pular: () => {} };
    expect(camada(renderToStaticMarkup(<ControlesDaLuta {...props} naAbertura />))).toBeGreaterThan(abertura);
    // depois da abertura, voltam para a camada normal da HUD (abaixo dos painéis do fim)
    expect(camada(renderToStaticMarkup(<ControlesDaLuta {...props} naAbertura={false} />))).toBe(20);
  });
  it('as três lutas com abertura usam os mesmos controles, e o "pular" fecha a abertura', async () => {
    const fs = await import('node:fs');
    for (const f of ['src/components/cacada/CombateCacada.tsx', 'src/components/arena/ReplayArena.tsx', 'src/components/testeEquipe/CombateEmGrupo.tsx']) {
      const codigo = fs.readFileSync(f, 'utf8');
      expect(codigo, f).toMatch(/<ControlesDaLuta[^/]*naAbertura=\{abertura\}/);
      expect(codigo, f).toMatch(/pular=\{\(\) => \{ setAbertura\(false\); setIndice\(quadros\.length - 1\); \}\}/);
    }
  });
});
