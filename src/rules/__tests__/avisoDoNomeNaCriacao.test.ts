import { describe, it, expect } from 'vitest';
import { avisoDoNomeNaCriacao, MENSAGEM_DE_NOME_PROIBIDO } from '@/rules/nomesProibidos';

/** BUG-CRIA-01 (ciclo de testes, 09/12/2026): o passo 1 aceitava um nome que o servidor recusa no passo 5. */
describe('aviso do nome no passo 1 da criação', () => {
  it('nome com ofensa (mesmo disfarçado com números) não é válido e mostra a mensagem do servidor', () => {
    expect(avisoDoNomeNaCriacao('H1tl3r')).toEqual({ valido: false, mensagem: MENSAGEM_DE_NOME_PROIBIDO });
    expect(avisoDoNomeNaCriacao('  caaaralho ')).toEqual({ valido: false, mensagem: MENSAGEM_DE_NOME_PROIBIDO });
  });

  it('tamanho: vazio, 1 caractere e mais de 32', () => {
    expect(avisoDoNomeNaCriacao('').valido).toBe(false);
    expect(avisoDoNomeNaCriacao(' K ').mensagem).toBe('Mínimo de 2 caracteres');
    expect(avisoDoNomeNaCriacao('x'.repeat(33)).valido).toBe(false);
  });

  it('nomes comuns continuam válidos', () => {
    for (const nome of ['Kaelith', 'Lucas', 'Disputa', 'Ana Clara']) expect(avisoDoNomeNaCriacao(nome)).toEqual({ valido: true, mensagem: 'Nome válido para consagração' });
  });
});
