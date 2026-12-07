import { describe, expect, it } from 'vitest';
import { CLASSES } from '@/rules/classes';
import { SUBCLASSES } from '@/rules/subclasses';
import { DONOS_DE_RUNA, EFEITOS_DE_RUNA, EFEITOS_DE_RUNA_MAP, ESPACOS_DA_RUNA, RARIDADES_DA_RUNA, RUNAS, receberRuna, runasDoDocumento, textoDaRuna } from '@/rules/runas';

describe('Runas de Habilidade (regras)', () => {
  it('são 108: 2 por habilidade, para as 6 classes e as 12 subclasses', () => {
    expect(DONOS_DE_RUNA).toHaveLength(CLASSES.length + SUBCLASSES.length);
    expect(RUNAS).toHaveLength(108);
    expect(new Set(RUNAS.map((r) => r.id)).size).toBe(108);
    for (const d of DONOS_DE_RUNA) for (const espaco of ESPACOS_DA_RUNA) {
      const doEspaco = RUNAS.filter((r) => r.donoId === d.id && r.espaco === espaco);
      expect(doEspaco, `${d.id} ${espaco}`).toHaveLength(2);
      expect(new Set(doEspaco.map((r) => r.efeitoId)).size).toBe(2);
    }
  });
  it('cada runa usa um efeito do mesmo espaço', () => {
    for (const r of RUNAS) expect(EFEITOS_DE_RUNA_MAP[r.efeitoId].espaco).toBe(r.espaco);
    expect(EFEITOS_DE_RUNA).toHaveLength(24);
  });
  it('o valor sobe (ou, nos gatilhos curtos, o custo desce) de Comum a Divino', () => {
    for (const ef of EFEITOS_DE_RUNA) {
      const v = [...ef.valores];
      const desce = ef.id.startsWith('curto');
      for (let i = 1; i < v.length; i++) expect(desce ? v[i] <= v[i - 1] : v[i] >= v[i - 1], ef.id).toBe(true);
      expect(v[6]).not.toBe(v[0]);
    }
  });
  it('o texto troca o valor pela raridade', () => {
    const sede = RUNAS.find((r) => r.efeitoId === 'sede')!;
    expect(textoDaRuna(sede, 'comum').efeito).toContain('1%');
    expect(textoDaRuna(sede, 'divino').efeito).toContain('8%');
    expect(textoDaRuna(RUNAS.find((r) => r.efeitoId === 'curto-e')!, 'comum').custo).toBe('−40% de dano da Especial');
    expect(RARIDADES_DA_RUNA).toHaveLength(7);
  });
  it('a runa repetida só vale se for de raridade maior', () => {
    const id = RUNAS[0].id;
    const a = receberRuna(undefined, id, 'raro');
    expect(a.repetida).toBe(false);
    expect(receberRuna(a.runas, id, 'comum')).toEqual({ runas: a.runas, repetida: true });
    const b = receberRuna(a.runas, id, 'epico');
    expect(b.runas.possuidas[id]).toBe('epico');
    expect(b.repetida).toBe(true);
  });
  it('lê do banco só o que é válido', () => {
    const id = RUNAS[0].id;
    expect(runasDoDocumento(null)).toBeUndefined();
    expect(runasDoDocumento({ possuidas: { x: 'raro' } })).toBeUndefined();
    const ok = runasDoDocumento({ possuidas: { [id]: 'raro', inventada: 'raro', [RUNAS[1].id]: 'lixo' }, equipadas: { basico: id, especial: 'outra' } });
    expect(ok).toEqual({ possuidas: { [id]: 'raro' }, equipadas: { basico: id } });
  });
});
