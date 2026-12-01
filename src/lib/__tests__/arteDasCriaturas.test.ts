import { describe, expect, it } from 'vitest';
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { MONSTROS_CACADA_DADOS } from '@/rules/cacada';
import { ICONE_MONSTRO, SPRITE_MONSTRO } from '../cacadaArte';

describe('arte das criaturas', () => {
  // Os 4 da 10★, os 4 da 11★ e os 4 da 12★ (Grau II, 30/11 e 01/12/2026) esperam a arte (ElevenLabs e pixelagem). Quando entrar, esvazie esta lista (o teste de baixo avisa).
  const SEM_ARTE_AINDA = ['gravoskar', 'nythralis', 'umbrakhaan', 'morthalak', 'aurelhion', 'nhyssara', 'veyranthor', 'valdrakhor', 'seraphyel', 'kragmoor', 'ishvaleth', 'ozrakhael', 'thyrmakar', 'vhorgrim', 'nyxarael', 'cryshanth', 'zhallurex', 'morgaroth', 'elythrael', 'drazhkorath'];
  const COM_ARTE = MONSTROS_CACADA_DADOS.filter((m) => !SEM_ARTE_AINDA.includes(m.id));

  it('a lista de criaturas sem arte só tem criaturas que realmente ainda não têm', () => {
    for (const id of SEM_ARTE_AINDA) {
      expect(MONSTROS_CACADA_DADOS.some((m) => m.id === id), `${id} não existe`).toBe(true);
      expect(SPRITE_MONSTRO[id], `${id} já tem arte: tire da lista`).toBeUndefined();
    }
  });

  it('toda criatura da Caçada tem a sua arte, e o arquivo existe e é leve', () => {
    for (const m of COM_ARTE) {
      const arte = SPRITE_MONSTRO[m.id];
      expect(arte, m.id).toBeDefined();
      const arquivo = join(process.cwd(), 'public', arte.src);
      expect(existsSync(arquivo), arquivo).toBe(true);
      expect(statSync(arquivo).size, m.id).toBeLessThanOrEqual(350 * 1024);
    }
  });
  it('todo monstro tem também o ícone (a arte da esquerda), diferente do retrato', () => {
    for (const m of COM_ARTE) {
      const icone = ICONE_MONSTRO[m.id];
      expect(icone, m.id).toBeDefined();
      expect(icone).not.toBe(SPRITE_MONSTRO[m.id].src);
      const arquivo = join(process.cwd(), 'public', icone);
      expect(existsSync(arquivo), arquivo).toBe(true);
      expect(statSync(arquivo).size, m.id).toBeLessThanOrEqual(350 * 1024);
    }
  });
  it('não sobra arte de criatura que não existe no jogo', () => {
    const ids = new Set(MONSTROS_CACADA_DADOS.map((m) => m.id));
    for (const id of Object.keys(SPRITE_MONSTRO)) expect(ids.has(id), id).toBe(true);
  });
});
