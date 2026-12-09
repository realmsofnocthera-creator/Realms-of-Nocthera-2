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
