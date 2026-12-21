import { readFileSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';

/**
 * Trava contra o bug das gemas que sumiam: o personagem é regravado inteiro a cada transação, e todo campo que não está no
 * mapeamento do Firestore se perde. Todo campo novo de `CharacterDocument` precisa entrar em `firestore.ts` (ou na lista dos derivados).
 */
const DERIVADOS = new Set(['bonusEquipamento', 'mitigacaoEquipamento', 'bonusReforco', 'chanceCritico', 'bonusChanceDrop', 'defesaFisica', 'agilidadeEfetiva', 'danoFisicoBase']);

describe('campos do personagem gravados no Firestore', () => {
  it('todo campo de CharacterDocument aparece no mapeamento (ou é derivado)', () => {
    const servico = readFileSync(join(process.cwd(), 'src/server/characterService.ts'), 'utf8');
    const inicio = servico.indexOf('export interface CharacterDocument');
    const corpo = servico.slice(inicio, servico.indexOf('\n}\n', inicio));
    const campos = [...corpo.matchAll(/^ {2}(\w+)\??:/gm)].map((m) => m[1]);
    const firestore = readFileSync(join(process.cwd(), 'src/server/persistencia/firestore.ts'), 'utf8');
    const faltando = campos.filter((c) => !DERIVADOS.has(c) && !new RegExp(`\\b${c}\\b`).test(firestore));
    expect(faltando).toEqual([]);
  });
});
