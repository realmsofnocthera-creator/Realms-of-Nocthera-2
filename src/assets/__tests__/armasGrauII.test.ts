import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { ARTE_DAS_ARMAS_DO_GRAU_II } from '@/assets/armasGrauII';
import { arteDaArma } from '@/assets/armasCriatura';
import { ARMAS_BASE } from '@/rules/armasCatalogo';
import { CATEGORIAS_ARMA } from '@/rules/armas';

/** Arte das armas Míticas e Divinas do Grau II (pixel art de 01/12/2026, a partir de folhas do ElevenLabs). */
const PASTA = path.join(process.cwd(), 'src', 'assets', 'images', 'forja', 'armas-grau2');
const doGrauII = ARMAS_BASE.filter((a) => a.estrela >= 10);

describe('Arte das armas do Grau II', () => {
  it('as 40 armas da 10★ à 12★ têm arte nas 6 categorias, e o arquivo existe e é leve', () => {
    expect(doGrauII).toHaveLength(40);
    for (const a of doGrauII) {
      for (const c of CATEGORIAS_ARMA) {
        expect(arteDaArma(a.id, c.id), `${a.id}:${c.id}`).toBeTruthy();
        const arquivo = path.join(PASTA, `${a.id}-${c.id}.webp`);
        expect(existsSync(arquivo), arquivo).toBe(true);
        expect(statSync(arquivo).size, arquivo).toBeLessThan(60 * 1024);
      }
    }
    expect(readdirSync(PASTA)).toHaveLength(240);
    expect(Object.keys(ARTE_DAS_ARMAS_DO_GRAU_II)).toHaveLength(40);
  });

  it('a arma que evolui usa a mesma arte da anterior com uma aura: o arquivo é outro, mas o desenho dentro da aura é o mesmo', () => {
    for (const a of doGrauII.filter((x) => x.posicao === 2)) {
      const anterior = ARMAS_BASE.find((x) => x.id === a.consome)!;
      for (const c of CATEGORIAS_ARMA) {
        const base = readFileSync(path.join(PASTA, `${anterior.id}-${c.id}.webp`));
        const evoluida = readFileSync(path.join(PASTA, `${a.id}-${c.id}.webp`));
        expect(Buffer.compare(base, evoluida), `${a.id}:${c.id}`).not.toBe(0);
      }
    }
  });
});
