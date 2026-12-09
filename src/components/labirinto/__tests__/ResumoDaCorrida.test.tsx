import React from 'react';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ResumoDaCorrida } from '../LabirintoScreen';
import { novaCorrida } from '@/game/labirinto';
import { BENCAOS_DAS_RAIZES } from '@/rules/labirinto';

const base = novaCorrida('normal', '2026-12-09', 1000);

describe('resumo do fim da corrida do Labirinto (BUG-LAB-03)', () => {
  it('conta os andares passados com o plural certo e mostra as bênçãos', () => {
    const b = BENCAOS_DAS_RAIZES[0];
    const h = renderToStaticMarkup(<ResumoDaCorrida corrida={{ ...base, fase: 'fim', resultado: 'derrota', andar: 5, andaresVencidos: 4, bencaos: [{ id: b.id, raridade: 'comum' }] }} />);
    expect(h).toContain('Você caiu no Labirinto. (4 andares)');
    expect(h).toContain(b.nome);
    const um = renderToStaticMarkup(<ResumoDaCorrida corrida={{ ...base, fase: 'fim', resultado: 'derrota', andar: 2, andaresVencidos: 1 }} />);
    expect(um).toContain('(1 andar)');
  });
  it('sem item, explica de onde eles saem em vez de um traço', () => {
    const h = renderToStaticMarkup(<ResumoDaCorrida corrida={{ ...base, fase: 'fim', resultado: 'derrota', andaresVencidos: 0 }} />);
    expect(h).not.toContain('<li>—</li>');
    expect(h).toContain('Nenhum item: eles saem das lutas vencidas.');
  });
});
