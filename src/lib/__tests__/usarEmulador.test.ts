import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Ciclo de testes, Fase 0: o emulador do Firebase só liga com NEXT_PUBLIC_USAR_EMULADOR=1 no desenvolvimento.
 * Este teste falha se a variável (ou os hosts do emulador) aparecer na configuração de publicação.
 */
const RAIZ = join(__dirname, '..', '..', '..');
const ARQUIVOS_DE_PRODUCAO = ['cloudbuild.yaml', 'Dockerfile', '.env.production', 'apphosting.yaml'];
const PROIBIDOS = ['NEXT_PUBLIC_USAR_EMULADOR', 'FIRESTORE_EMULATOR_HOST', 'FIREBASE_AUTH_EMULATOR_HOST'];

describe('emulador do Firebase fora da produção', () => {
  for (const arquivo of ARQUIVOS_DE_PRODUCAO) {
    it(`${arquivo} não liga o emulador`, () => {
      const caminho = join(RAIZ, arquivo);
      if (!existsSync(caminho)) return;
      const texto = readFileSync(caminho, 'utf8');
      for (const p of PROIBIDOS) expect(texto, `${arquivo} cita ${p}`).not.toContain(p);
    });
  }

  it('o cliente só conecta ao emulador com a variável ligada', () => {
    const texto = readFileSync(join(RAIZ, 'src', 'lib', 'firebase.ts'), 'utf8');
    expect(texto).toMatch(/process\.env\.NEXT_PUBLIC_USAR_EMULADOR === '1'/);
    expect(texto.match(/connect(Auth|Firestore)Emulator\(/g)?.length).toBe(2);
  });

  it('a CSP só libera o emulador no servidor de desenvolvimento', () => {
    const texto = readFileSync(join(RAIZ, 'next.config.ts'), 'utf8');
    expect(texto).toMatch(/dev && process\.env\.NEXT_PUBLIC_USAR_EMULADOR === '1'/);
  });

  it('o build desta execução de testes não está com o emulador ligado por engano', () => {
    if (process.env.NODE_ENV === 'production') expect(process.env.NEXT_PUBLIC_USAR_EMULADOR).not.toBe('1');
  });
});
