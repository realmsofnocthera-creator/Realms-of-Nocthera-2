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

describe('o monstro cabe na arena em qualquer tela (BUG-UI-06)', () => {
  it('nenhum monstro sai da arena, nem no celular nem na tela deitada do computador', async () => {
    const { alturaDoMonstroNaCena } = await import('../CombateCacada');
    const { ANIMACAO_DO_MONSTRO, SPRITE_MONSTRO } = await import('@/lib/cacadaArte');
    const ids = [...new Set([...Object.keys(SPRITE_MONSTRO), ...Object.keys(ANIMACAO_DO_MONSTRO)])];
    expect(ids.length).toBeGreaterThan(100);
    for (const [w, h] of [[360, 640], [390, 844], [768, 1024], [1024, 768], [1280, 720], [1920, 1080], [2560, 1440]]) {
      const g = geometriaDaCena(w, h);
      // a arena visível: a tela inteira ou, numa tela deitada, a faixa do meio onde o mapa fica
      const esqDaArena = Math.max(0, -g.esq), dirDaArena = Math.min(w, g.imgW - g.esq);
      for (const id of ids) {
        const altura = alturaDoMonstroNaCena(id, { w, h }, g);
        const largura = altura * (ANIMACAO_DO_MONSTRO[id]?.proporcao ?? SPRITE_MONSTRO[id]?.proporcao ?? 1);
        expect(g.monstro.pes - altura, `${id} em ${w}x${h}: topo`).toBeGreaterThanOrEqual(0);
        expect(g.monstro.x - largura / 2, `${id} em ${w}x${h}: esquerda`).toBeGreaterThanOrEqual(esqDaArena);
        expect(g.monstro.x + largura / 2, `${id} em ${w}x${h}: direita`).toBeLessThanOrEqual(dirDaArena);
      }
      // o herói também fica dentro da tela
      expect(g.jogador.pes, `herói em ${w}x${h}`).toBeLessThanOrEqual(h);
    }
  });
  it('no celular em pé o mapa continua cobrindo a tela inteira (nada muda ali)', () => {
    for (const [w, h] of [[360, 640], [390, 844], [430, 932]]) {
      const g = geometriaDaCena(w, h);
      expect(g.imgW).toBeGreaterThanOrEqual(w);
      expect(g.imgH).toBeGreaterThanOrEqual(h);
    }
  });
});
