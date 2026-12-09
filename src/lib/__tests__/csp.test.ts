// @vitest-environment node
import { describe, expect, it } from 'vitest';
import configurar from '../../../next.config';

async function cspDe(fase: string): Promise<Record<string, string>> {
  const regras = await configurar(fase).headers!();
  const csp = regras[0].headers.find((h) => h.key === 'Content-Security-Policy')!.value;
  return Object.fromEntries(csp.split('; ').map((d) => [d.split(' ')[0], d]));
}

describe('CSP (BUG-CSP-01)', () => {
  it('libera a imagem de teste de conexão do Firestore (www.google.com/images/cleardot.gif) só em img-src', async () => {
    const csp = await cspDe('phase-production-server');
    expect(csp['img-src']).toContain('https://www.google.com');
    expect(csp['script-src']).not.toContain('https://www.google.com');
    expect(csp['connect-src']).not.toContain('https://www.google.com');
    expect(csp['default-src']).toBe("default-src 'self'");
  });
});
