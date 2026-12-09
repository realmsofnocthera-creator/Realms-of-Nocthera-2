import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Todos os arquivos .ts e .tsx de uma pasta (sem os testes). */
function arquivos(pasta: string): string[] {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    if (statSync(caminho).isDirectory()) return nome === '__tests__' ? [] : arquivos(caminho);
    return /\.tsx?$/.test(nome) ? [caminho] : [];
  });
}

describe('links internos', () => {
  it('todo href, push e replace para uma rota do jogo aponta para uma página que existe em src/app (BUG-NAV-01)', () => {
    // a Guilda e a Campanha voltavam para "/hud", que não existe: o jogador caía na página de erro
    const quebrados: string[] = [];
    for (const arquivo of arquivos('src')) {
      const texto = readFileSync(arquivo, 'utf8');
      for (const m of texto.matchAll(/(?:href=|push\(|replace\()["'`]\/([a-z0-9-]+)/g)) {
        if (!existsSync(join('src/app', m[1]))) quebrados.push(`${arquivo}: /${m[1]}`);
      }
    }
    expect(quebrados).toEqual([]);
  });
});
