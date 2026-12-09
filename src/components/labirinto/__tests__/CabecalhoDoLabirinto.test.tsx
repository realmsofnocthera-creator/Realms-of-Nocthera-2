import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { FICHA_UI } from '@/assets/personagemUi';
import { LIVRO_DAS_PROVACOES } from '@/assets/provacoesLivroUi';

vi.mock('next/link', () => ({ default: ({ href, children, ...resto }: { href: string; children: React.ReactNode }) => <a href={href} {...resto}>{children}</a> }));

describe('cabeçalho do Labirinto (BUG-UI-05)', () => {
  it('usa o kit das Provações: o botão de voltar em pixel art, o título no pergaminho e o jogador na etiqueta', async () => {
    const { LabirintoScreen } = await import('../LabirintoScreen');
    const character = { nome: 'Aria', nivel: 45 } as never;
    const h = renderToStaticMarkup(<LabirintoScreen character={character} onCharacterChange={() => {}} tokenFresco={async () => null} />);
    const cabecalho = /<header[\s\S]*?<\/header>/.exec(h)?.[0] ?? '';
    expect(cabecalho).toContain(`src="${FICHA_UI.voltar}"`);
    expect(cabecalho).toContain(`src="${LIVRO_DAS_PROVACOES.pergaminho}"`);
    expect(cabecalho).toContain('href="/provacoes"');
    expect(cabecalho).toContain('aria-label="Voltar"');
    expect(cabecalho).toContain('Aria · Nv. 45');
    // nada do visual antigo: o "Voltar" como link de texto sublinhado
    expect(cabecalho).not.toMatch(/class="[^"]*underline[^"]*"[^>]*>Voltar</);
  });
});
