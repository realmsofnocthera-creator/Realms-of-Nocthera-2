import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Relato de 20/12/2026: o "Voltar" da Guilda apontava para /hud (a página é /hub) e dava 404. Todo href="/rota" fixo tem de existir. */
const RAIZ = join(process.cwd(), 'src');
const APP = join(RAIZ, 'app');

const arquivos = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (n === '__tests__' || n === 'node_modules') return [];
    return statSync(p).isDirectory() ? arquivos(p) : /\.tsx$/.test(n) ? [p] : [];
  });

const paginas = new Set<string>();
const colher = (dir: string, rota: string) => {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) {
      // (grupos) não entram na URL
      colher(p, /^\(.*\)$/.test(n) ? rota : `${rota}/${n}`);
    } else if (/^page\.tsx?$/.test(n)) paginas.add(rota || '/');
  }
};
colher(APP, '');

const existe = (rota: string) => {
  if (paginas.has(rota)) return true;
  const partes = rota.split('/');
  return [...paginas].some((p) => {
    const q = p.split('/');
    return q.length === partes.length && q.every((s, i) => /^\[.*\]$/.test(s) || s === partes[i]);
  });
};

describe('links internos', () => {
  it('todo href="/rota" fixo e router.push/replace("/rota") levam a uma página que existe', () => {
    const quebrados: string[] = [];
    for (const f of arquivos(RAIZ)) {
      const txt = readFileSync(f, 'utf8');
      for (const m of txt.matchAll(/(?:href=|router\.(?:push|replace)\()\s*\{?\s*["'`](\/[a-z0-9\-/]*)["'`]/gi)) {
        const rota = m[1].replace(/\/$/, '') || '/';
        if (/^\/(api|images|videos|previa)/.test(rota)) continue;
        if (!existe(rota)) quebrados.push(`${f.replace(RAIZ, 'src')}: ${rota}`);
      }
    }
    expect(quebrados).toEqual([]);
  });

  it('a página do Hub é /hub (e /hud não existe)', () => {
    expect(existsSync(join(APP, 'hub', 'page.tsx'))).toBe(true);
    expect(existsSync(join(APP, 'hud'))).toBe(false);
  });
});
