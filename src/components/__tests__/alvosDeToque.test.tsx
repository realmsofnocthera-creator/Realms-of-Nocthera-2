import React from 'react';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BotaoRedondo } from '@/components/forja/KitDaForja';
import { BotaoDePagina } from '@/components/provacoes/LivroAnimado';
import { ALVO_DE_TOQUE, ALVO_DE_TOQUE_DA_SETA } from '@/lib/alvoDeToque';

const nada = () => {};
const html = (el: React.ReactElement) => renderToStaticMarkup(el).replace(/&#x27;/g, "'");

describe('alvos de toque no celular (BUG-UI-03)', () => {
  it('o × dos pop-ups tem área de toque de 44 px, mesmo desenhado com 36 px', () => {
    const h = html(<BotaoRedondo tipo="x" rotulo="Fechar" onClick={nada} className="w-9 h-9" />);
    expect(h).toContain(ALVO_DE_TOQUE);
    expect(h).toMatch(/class="[^"]*\brelative\b/);
    // quem já posiciona o botão (absolute) não ganha um relative que brigaria com ele
    const abs = html(<BotaoRedondo tipo="x" rotulo="Fechar" onClick={nada} className="absolute -top-3 -right-3 w-9 h-9" />);
    expect(abs).not.toMatch(/class="[^"]*\brelative\b/);
    expect(abs).toContain(ALVO_DE_TOQUE);
  });
  it('as setas do livro da Caçada também chegam a 44 px', () => {
    expect(html(<BotaoDePagina lado="esq" ativo rotulo="Página anterior" aoClicar={nada} />)).toContain(ALVO_DE_TOQUE_DA_SETA);
  });
  it('nas Gemas, nenhum texto em fonte pixel fica abaixo de 2,2cqw (em 1,9cqw os acentos somem)', () => {
    for (const arquivo of ['GemasScreen.tsx', 'LojaDeGemas.tsx', 'EncaixesDoItem.tsx', 'pecasDeGema.tsx']) {
      const fonte = readFileSync(join(process.cwd(), 'src/components/gemas', arquivo), 'utf8');
      const pequenos = [...fonte.matchAll(/TEXTO_PIXEL\}[^`]*?text-\[(\d+(?:\.\d+)?)cqw\]/g)].map((m) => Number(m[1])).filter((n) => n < 2.2);
      expect(pequenos, arquivo).toEqual([]);
    }
  });
});

describe('o + e o − da distribuição de atributos (BUG-A11Y-02)', () => {
  it('têm área de toque de 44 px na largura (na altura, a folga não invade a linha vizinha), com o rótulo para o leitor de tela', async () => {
    const { AtributosPanel, ALVO_DE_TOQUE_DO_AJUSTE } = await import('@/components/desenvolvimento/AtributosPanel');
    expect(ALVO_DE_TOQUE_DO_AJUSTE).toMatch(/inset-x-\[min\(-1cqw,calc\(\(100%_-_44px\)\/2\)\)\]/);
    expect(ALVO_DE_TOQUE_DO_AJUSTE).toContain("inset-y-[-1cqw]");
    const character = { nivel: 40, pontosDisponiveis: 5, hpMax: 900, sobreescudoMax: 100, atributos: { vigor: 1, sorte: 1, forca: 1, vitalidade: 1, arcano: 1, inteligencia: 1, agilidade: 1 } } as never;
    const zero = { vigor: 0, sorte: 0, forca: 1, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 };
    const h = html(<AtributosPanel character={character} pendente={zero} onAdjust={nada} onLimpar={nada} onConfirmar={nada} isSubmitting={false} isResetting={false} feedback={null} />);
    const botoes = [...h.matchAll(/<button[^>]*aria-label="(Aumentar|Diminuir)[^"]*"[^>]*>/g)].map((m) => m[0]);
    expect(botoes).toHaveLength(14);
    for (const b of botoes) expect(b).toContain(ALVO_DE_TOQUE_DO_AJUSTE);
  });
});
