import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ANIMACAO_DO_GUARDIAO, ICONE_DA_SALA, ICONE_DO_ITEM_DO_LABIRINTO, iconeDaBencao } from '@/assets/labirintoUi';
import { MAPAS_DO_LABIRINTO } from '@/assets/mapasDoLabirinto';
import { BENCAOS_DAS_RAIZES, ITENS_DO_LABIRINTO, NOME_DA_SALA } from '@/rules/labirinto';

const publico = (src: string) => join(__dirname, '..', '..', '..', 'public', src);

describe('Arte do Labirinto das Raízes', () => {
  it('toda sala, item e bênção tem ícone, e o arquivo existe', () => {
    const icones = [
      ...Object.keys(NOME_DA_SALA).map((t) => ICONE_DA_SALA[t as keyof typeof ICONE_DA_SALA]),
      ...Object.keys(ITENS_DO_LABIRINTO).map((id) => ICONE_DO_ITEM_DO_LABIRINTO[id]),
      ...BENCAOS_DAS_RAIZES.map((b) => iconeDaBencao(b.id)),
    ];
    expect(icones).toHaveLength(18);
    for (const src of icones) expect(existsSync(publico(src)), src).toBe(true);
  });

  it('os dois Guardiões são animados (parado e ataque) e os mapas têm capa e vídeos', () => {
    for (const d of ['normal', 'infernal'] as const) {
      const a = ANIMACAO_DO_GUARDIAO(d);
      expect(a, d).toBeDefined();
      expect(a!.parado.quadros).toBe(8);
      expect(a!.ataque.quadros).toBe(12);
      expect(a!.impacto).toBeGreaterThan(0);
      for (const src of [a!.parado.src, a!.ataque.src, MAPAS_DO_LABIRINTO[d].imagem, MAPAS_DO_LABIRINTO[d].videoAv1, MAPAS_DO_LABIRINTO[d].videoH264]) expect(existsSync(publico(src)), src).toBe(true);
    }
  });
});
