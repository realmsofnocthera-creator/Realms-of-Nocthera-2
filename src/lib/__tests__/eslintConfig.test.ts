import { describe, expect, it } from 'vitest';
import { ESLint } from 'eslint';

describe('o lint lê TypeScript (INFRA-01)', () => {
  it('os .ts e .tsx têm configuração, com o parser do TypeScript e as regras mínimas', async () => {
    const eslint = new ESLint({ cwd: process.cwd() });
    for (const arquivo of ['src/game/combat.ts', 'src/components/cacada/CombateCacada.tsx']) {
      // antes, todo .ts/.tsx saía como "File ignored because no matching configuration was supplied"
      expect(await eslint.isPathIgnored(arquivo), arquivo).toBe(false);
      const config = await eslint.calculateConfigForFile(arquivo);
      expect(config, arquivo).toBeTruthy();
      expect(config.rules['@typescript-eslint/no-unused-vars']?.[0], arquivo).toBe(2);
      expect(config.rules['react-hooks/rules-of-hooks']?.[0], arquivo).toBe(2);
      expect(config.rules['@next/next/no-img-element'], arquivo).toBeDefined();
    }
  });
  it('acusa variável sem uso num .tsx', async () => {
    const eslint = new ESLint({ cwd: process.cwd() });
    const [r] = await eslint.lintText('const sobrando: number = 1;\nexport const X = () => <div />;\n', { filePath: 'src/components/Exemplo.tsx' });
    expect(r.messages.map((m) => m.ruleId)).toContain('@typescript-eslint/no-unused-vars');
  });
});
