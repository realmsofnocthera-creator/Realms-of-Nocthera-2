import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { CharacterDocument } from '@/server/characterService';

vi.mock('@/lib/firebase', () => ({ auth: { currentUser: null } }));
vi.mock('firebase/auth', () => ({ onAuthStateChanged: () => () => {}, sendEmailVerification: async () => {} }));
vi.mock('next/link', () => ({ default: ({ href, children, ...p }: { href: string; children: React.ReactNode }) => <a href={href} {...p}>{children}</a> }));

const { HudHeader } = await import('../HudHeader');

const heroi = (extra: Partial<CharacterDocument>) => ({ uid: 'u', nome: 'Aria', classeId: 'barbaro', nivel: 20, xpAtual: 300, ouro: 10, diamantes: 0, ...extra }) as unknown as CharacterDocument;

describe('barra de XP do Hub (BUG-HUD-01)', () => {
  it('no teto do Grau II (nível 60) mostra "Máx." com a barra cheia, não "0/27,7K"', () => {
    const h = renderToStaticMarkup(<HudHeader personagem={heroi({ nivel: 60, grau: 2, xpAtual: 0 })} />);
    expect(h).not.toContain('0/27,7K');
    expect(h).toContain('Máx.');
    expect(h).toContain('width:100%');
    expect(h).toContain('aria-label="XP: Nível máximo"');
  });
  it('no 30 sem a Travessia (Grau I) também é o teto', () => {
    expect(renderToStaticMarkup(<HudHeader personagem={heroi({ nivel: 30, xpAtual: 0 })} />)).toContain('Máx.');
  });
  it('abaixo do teto continua mostrando o XP do nível', () => {
    const h = renderToStaticMarkup(<HudHeader personagem={heroi({ nivel: 20 })} />);
    expect(h).not.toContain('Máx.');
    expect(h).toMatch(/300\/1,2K|300\/1\.2K|300\/1200/);
  });
});
