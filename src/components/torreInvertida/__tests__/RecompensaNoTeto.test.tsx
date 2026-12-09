import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('next/link', () => ({ default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a> }));

describe('Torre Invertida no nível máximo (BAL-09)', () => {
  it('não promete XP que não entra: no teto mostra "XP: nível máximo"', async () => {
    const { Recompensa } = await import('../TorreInvertidaScreen');
    const r = { xp: 120, ouro: 300, pontoDaArvore: false };
    expect(renderToStaticMarkup(<Recompensa r={r} />)).toContain('XP +120');
    const teto = renderToStaticMarkup(<Recompensa r={r} noTeto />);
    expect(teto).toContain('XP: nível máximo');
    expect(teto).not.toContain('XP +120');
  });
  it('a tela usa o teto do personagem para decidir', async () => {
    const fs = await import('node:fs');
    const codigo = fs.readFileSync('src/components/torreInvertida/TorreInvertidaScreen.tsx', 'utf8');
    expect(codigo).toMatch(/noTeto = character\.nivel >= nivelMaximoDoPersonagem\(character\)/);
    expect(codigo).toMatch(/<Recompensa r=\{torre\.recompensa\} noTeto=\{noTeto\} \/>/);
  });
});
