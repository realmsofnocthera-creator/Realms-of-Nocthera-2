import React from 'react';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ResultadoDoGuerreiro } from '../GuerreiroScreen';

const base = { dificuldade: 3, chefeId: 'c', nome: 'Kragoth', mecanicaNome: 'Fúria', primeiraVitoria: false, emblemas: [] };

describe('resultado da Provação do Guerreiro (BUG-A11Y-01)', () => {
  it('é anunciado ao leitor de tela como a janela da Caçada: role="dialog" com nome e o título focável', () => {
    const h = renderToStaticMarkup(<ResultadoDoGuerreiro g={{ ...base, venceu: false }} aoVoltar={() => {}} />);
    expect(h).toMatch(/role="dialog"/);
    expect(h).toMatch(/aria-labelledby="resultado-do-guerreiro"/);
    expect(h).toMatch(/<h2[^>]*id="resultado-do-guerreiro"[^>]*tabindex="-1"[^>]*>Você foi derrotado<\/h2>/);
    expect(h).toContain('Voltar aos chefes');
  });
  it('na vitória, o título diz que o chefe caiu', () => {
    const h = renderToStaticMarkup(<ResultadoDoGuerreiro g={{ ...base, venceu: true }} aoVoltar={() => {}} />);
    expect(h).toContain('>Chefe derrotado!</h2>');
  });
});
