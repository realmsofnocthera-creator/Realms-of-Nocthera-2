import { describe, expect, it } from 'vitest';
import { camposPendentes, PENDENTE, RESPONSAVEL } from '../identificacao';
import { POLITICA_DE_PRIVACIDADE } from '../privacidade';
import { POLITICA_DE_REEMBOLSO } from '../reembolso';
import { EMAIL_DO_SUPORTE } from '../suporte';
import { TERMOS_DE_USO } from '../termos';

const TEXTOS = { termos: TERMOS_DE_USO, privacidade: POLITICA_DE_PRIVACIDADE, reembolso: POLITICA_DE_REEMBOLSO };

describe('textos legais', () => {
  for (const [nome, secoes] of Object.entries(TEXTOS)) {
    it(`${nome}: tem seções, sem título repetido nem parágrafo vazio`, () => {
      expect(secoes.length).toBeGreaterThan(4);
      expect(new Set(secoes.map((s) => s.titulo)).size).toBe(secoes.length);
      for (const s of secoes) {
        expect(s.paragrafos.length).toBeGreaterThan(0);
        for (const p of s.paragrafos) expect(p.trim().length).toBeGreaterThan(20);
      }
    });
  }

  it('a política de privacidade cobre o que a LGPD pede', () => {
    const texto = POLITICA_DE_PRIVACIDADE.map((s) => s.titulo).join('|').toLowerCase();
    for (const tema of ['responsável', 'dados', 'compartilhamos', 'guardamos', 'direitos', 'adolescentes']) expect(texto).toContain(tema);
  });

  it('a idade mínima dos textos é a do jogo', async () => {
    const { IDADE_MINIMA } = await import('@/rules/idadeMinima');
    expect(JSON.stringify(TERMOS_DE_USO)).toContain(`${IDADE_MINIMA} anos`);
    expect(JSON.stringify(POLITICA_DE_PRIVACIDADE)).toContain(`${IDADE_MINIMA} anos`);
  });

  it('o prazo do arrependimento é o do CDC e o contato é o do suporte', () => {
    expect(JSON.stringify(POLITICA_DE_REEMBOLSO)).toContain('7 dias');
    expect(JSON.stringify(POLITICA_DE_REEMBOLSO)).toContain(EMAIL_DO_SUPORTE);
    expect(JSON.stringify(TERMOS_DE_USO)).toContain('Lei nº 13.709/2018');
  });

  it('a identificação do responsável está preenchida', () => {
    expect(camposPendentes()).toEqual([]);
    expect(JSON.stringify(TERMOS_DE_USO)).toContain(RESPONSAVEL.nome);
  });

  it('o marcador dos campos pendentes é o mesmo que aparece no texto', () => {
    // Antes de abrir ao público, `camposPendentes()` precisa voltar vazio (o Yuri informa nome, documento e cidade).
    for (const campo of camposPendentes()) expect(RESPONSAVEL[campo as keyof typeof RESPONSAVEL]).toBe(PENDENTE);
  });
});
