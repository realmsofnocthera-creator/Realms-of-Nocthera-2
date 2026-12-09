import { describe, expect, it } from 'vitest';
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { ALTURA_DO_MAPA, LARGURA_DO_MAPA, MAPAS_DA_CACADA } from '../mapasDaCacada';
import { CENARIO_ESTRELA } from '@/lib/cacadaArte';
import { ESTRELAS_CACADA } from '@/rules/cacada';

const publico = (c: string) => join(process.cwd(), 'public', c);

describe('mapas da Caçada', () => {
  // Todas as estrelas (1★ a 12★) têm mapa (os de 10★ a 12★ são provisórios, de 02/12/2026). Se uma estrela nova entrar sem mapa, ponha-a aqui (o teste de baixo avisa quando ele chegar).
  const ESTRELAS_SEM_MAPA: number[] = [];

  it('há um mapa para cada estrela, de 1★ a 12★', () => {
    const comMapa = ESTRELAS_CACADA.map((e) => e.estrela).filter((e) => !ESTRELAS_SEM_MAPA.includes(e));
    expect(Object.keys(MAPAS_DA_CACADA).map(Number).sort((a, b) => a - b)).toEqual(comMapa);
    for (const e of comMapa) expect(CENARIO_ESTRELA[e]).toBe(MAPAS_DA_CACADA[e].imagem);
  });

  it('a lista de estrelas sem mapa só tem estrelas que realmente ainda não têm', () => {
    for (const e of ESTRELAS_SEM_MAPA) expect(MAPAS_DA_CACADA[e], `a ${e}★ já tem mapa: tire da lista`).toBeUndefined();
  });
  it('os vídeos (AV1 e H.264) existem e cada capa é uma imagem de 1024 x 1536 de até 350 KB', async () => {
    for (const [estrela, m] of Object.entries(MAPAS_DA_CACADA)) {
      for (const c of [m.videoAv1, m.videoH264]) {
        expect(existsSync(publico(c)), c).toBe(true);
        expect(statSync(publico(c)).size, c).toBeLessThanOrEqual(2 * 1024 * 1024);
      }
      expect(existsSync(publico(m.imagem)), m.imagem).toBe(true);
      expect(statSync(publico(m.imagem)).size, m.imagem).toBeLessThanOrEqual(350 * 1024);
      const meta = await sharp(publico(m.imagem)).metadata();
      expect([meta.width, meta.height], `capa ${estrela}`).toEqual([LARGURA_DO_MAPA, ALTURA_DO_MAPA]);
    }
  });
  it('os nomes dos arquivos de vídeo levam versão (ficam um ano em cache)', () => {
    for (const m of Object.values(MAPAS_DA_CACADA)) {
      expect(m.videoAv1).toMatch(/-v\d+\./);
      expect(m.videoH264).toMatch(/-v\d+\./);
    }
  });
});
