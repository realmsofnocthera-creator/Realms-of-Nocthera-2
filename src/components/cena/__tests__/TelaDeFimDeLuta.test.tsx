import React from 'react';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { BURACOS, TelaDeFimDeLuta, VIDEOS_DO_FIM } from '../TelaDeFimDeLuta';
import { espoliosDaLuta } from '@/components/cacada/espolios';

const nada = () => {};

describe('telas de vitória e de derrota', () => {
  it('os vídeos existem e são leves', () => {
    for (const v of [VIDEOS_DO_FIM.vitoria, VIDEOS_DO_FIM.derrota]) {
      const arquivo = join(process.cwd(), 'public', v);
      expect(existsSync(arquivo), v).toBe(true);
      expect(statSync(arquivo).size, v).toBeLessThanOrEqual(500 * 1024);
    }
  });
  it('os buracos ficam dentro do quadro de 1024 x 1536', () => {
    const todos = [B(BURACOS.vitoria.retrato), B(BURACOS.vitoria.xp), B(BURACOS.vitoria.ouro), ...BURACOS.vitoria.espolios.map(B), B(BURACOS.vitoria.botoes), B(BURACOS.derrota.retrato), B(BURACOS.derrota.repetir), B(BURACOS.derrota.voltar)];
    for (const b of todos) {
      expect(b.x + b.l).toBeLessThanOrEqual(1024);
      expect(b.y + b.a).toBeLessThanOrEqual(1536);
    }
  });
  it('cada caixa aparece quando o vídeo começa a abrir o buraco dela, não depois (BUG-UI-02; medido quadro a quadro, 40 por segundo)', () => {
    expect(BURACOS.vitoria.retrato.t).toBeLessThanOrEqual(1.3);
    expect(BURACOS.vitoria.xp.t).toBeLessThanOrEqual(1.55);
    expect(BURACOS.vitoria.ouro.t).toBeLessThanOrEqual(1.8);
    const abre = [2.125, 2.3, 2.45, 2.625, 2.8];
    BURACOS.vitoria.espolios.forEach((b, i) => expect(b.t).toBeLessThanOrEqual(abre[i]));
    expect(BURACOS.derrota.retrato.t).toBeLessThanOrEqual(1.55);
  });
  it('a vitória mostra XP, ouro, espólios e os dois botões', () => {
    const h = renderToStaticMarkup(
      <TelaDeFimDeLuta tipo="vitoria" retrato="/x.webp" xp={{ ganho: 48, progresso: 0.5 }} ouro={35} espolios={espoliosDaLuta([{ materialId: 'orbe-de-armadura', quantidade: 2 }])}
        voltar={{ rotulo: 'Voltar ao livro', acao: nada }} repetir={{ rotulo: 'Caçar de novo', acao: nada }} />
    );
    expect(h).toContain('+48 XP');
    expect(h).toContain('+35');
    expect(h).toContain('Orbe de Armadura ×2');
    expect(h).toContain('Voltar ao livro');
    expect(h).toContain('Caçar de novo');
  });
  it('a derrota mostra os botões com os textos do jogo (não os do vídeo)', () => {
    const h = renderToStaticMarkup(<TelaDeFimDeLuta tipo="derrota" retrato="/x.webp" voltar={{ rotulo: 'Voltar ao livro', acao: nada }} repetir={{ rotulo: 'Tentar novamente', acao: nada }} />);
    expect(h).toContain('Tentar novamente');
    expect(h).toContain('Voltar ao livro');
    expect(h).toContain('Derrota');
  });
  it('a derrota sem botões do modo (Guerreiro, Torre...) tem um "Continuar" de verdade e cobre o botão pintado que não faz nada (BUG-FIM-01)', () => {
    const h = renderToStaticMarkup(<TelaDeFimDeLuta tipo="derrota" retrato="/x.webp" aoAcabar={nada} />);
    expect(h.match(/<button/g)?.length).toBe(1);
    expect(h).toMatch(/<button[^>]*>Continuar<\/button>/);
    expect(h).toContain('data-cobre-botao-pintado');
  });
  it('a derrota com só um botão cobre o outro buraco pintado', () => {
    const h = renderToStaticMarkup(<TelaDeFimDeLuta tipo="derrota" retrato="/x.webp" voltar={{ rotulo: 'Voltar', acao: nada }} />);
    expect(h).toContain('data-cobre-botao-pintado');
    expect(h).not.toContain('>Continuar<');
  });
});

function B(b: { x: number; y: number; l: number; a: number }) {
  return b;
}
