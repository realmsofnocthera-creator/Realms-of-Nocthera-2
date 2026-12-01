import { describe, expect, it } from 'vitest';
import { glifoDoMaterial, iconeDeStatus } from '@/assets/forjaItens';
import { MATERIAIS } from '@/rules/materiais';
import { MATERIAIS_MUNDO } from '@/rules/materiaisArmas';
import { EFEITOS_STATUS } from '@/rules/statusEffects';

describe('ícones da Forja', () => {
  it('todo material de monstro e de mundo tem glifo', () => {
    const sem = [...MATERIAIS, ...MATERIAIS_MUNDO].filter((m) => !glifoDoMaterial(m.id, m.nome)).map((m) => m.nome);
    expect(sem).toEqual([]);
  });
  it('todo status tem ícone', () => {
    const sem = Object.values(EFEITOS_STATUS).filter((e) => !iconeDeStatus(e.nome)).map((e) => e.nome);
    expect(sem).toEqual([]);
  });
});

describe('arte das armas de criatura (1★ a 9★)', () => {
  // As 40 armas Míticas e Divinas da 10★ à 12★ já têm arte (provisória, 01/12/2026). Se uma arma nova ainda esperar a arte, ponha o id aqui (o teste avisa quando a arte entrar).
  const SEM_ARTE_AINDA: string[] = [];

  it('toda arma de criatura tem arte nas 6 categorias (inclusive as 40 da 10★ à 12★)', async () => {
    const { arteDaArma } = await import('@/assets/armasCriatura');
    const { ARMAS_BASE } = await import('@/rules/armasCatalogo');
    const cats = ['espadaGrande', 'katana', 'lanca', 'espadaEscudo', 'grimorio', 'cajado'] as const;
    for (const id of SEM_ARTE_AINDA) expect(cats.some((c) => arteDaArma(id, c)), `${id} já tem arte: tire da lista`).toBe(false);
    const sem = ARMAS_BASE.filter((a) => !SEM_ARTE_AINDA.includes(a.id)).flatMap((a) => cats.filter((c) => !arteDaArma(a.id, c)).map((c) => `${a.id}:${c}`));
    expect(sem).toEqual([]);
    expect(arteDaArma(undefined, 'katana')).toBeNull();
  });
  it('a arma mítica do Dravakhar usa a arte própria e a lendária usa a da parte', async () => {
    const { arteDaArma } = await import('@/assets/armasCriatura');
    expect(arteDaArma('trono-de-espinhos', 'katana')).not.toBe(arteDaArma('espadao-do-espinho-soberano', 'katana'));
  });
});
