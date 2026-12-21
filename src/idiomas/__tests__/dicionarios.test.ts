import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import catalogos from '../en/catalogos.json';
import historia from '../en/historia.json';
import ignorados from '../en/ignorados.json';
import interfaceEn from '../en/interface.json';
import { criarTradutor } from '../tradutor';

const { extrair } = createRequire(import.meta.url)('../../../scripts/idiomas/textos.cjs') as { extrair: () => Record<string, Record<string, string[]>> };
const dicionarios: Record<string, Record<string, string>> = { interface: interfaceEn, catalogos, historia };
const tudo = { ...historia, ...catalogos, ...interfaceEn } as Record<string, string>;
const lacunas = (s: string) => [...new Set(s.match(/\{[\w:-]+\}/g) ?? [])].sort().join();

describe('dicionários do inglês', () => {
  it('cada tradução tem as mesmas lacunas do português e nenhuma está vazia', () => {
    const erradas = Object.values(dicionarios).flatMap((d) => Object.entries(d)).filter(([pt, en]) => !en.trim() || lacunas(pt) !== lacunas(en));
    expect(erradas).toEqual([]);
  });

  // se falhar: node scripts/idiomas/lote.cjs separar <area> <pasta>, traduza e use "juntar" (docs/IDIOMAS.md)
  it('todo texto do jogo tem tradução', () => {
    const conhecidos = new Set([...Object.keys(tudo), ...ignorados]);
    const faltam = Object.values(extrair()).flatMap((arquivos) => Object.entries(arquivos)).flatMap(([arquivo, textos]) => textos.filter((t) => !conhecidos.has(t)).map((t) => `${arquivo}: ${t}`));
    expect(faltam).toEqual([]);
  }, 60_000);

  it('não sobra palavra portuguesa no meio do inglês', () => {
    const portugues = /\b(não|você|são|está|para|com|uma|dos|das|pelo|pela|seu|sua|quando|ainda|isso|esse|essa)\b/i;
    const sobras = Object.values(tudo).filter((en) => portugues.test(en.replace(/\{[\w:-]+\}|\S+@\S+/g, '')));
    expect(sobras).toEqual([]);
  });

  it('monta as frases mais comuns do jogo sem misturar os idiomas', () => {
    const t = criarTradutor(tudo);
    const casos: Record<string, string> = {
      'Nos andares: Fragmento de Raízes': 'On the floors: Root Fragment',
      'Dano final +2,4%': 'Final damage +2.4%',
      'Mordida Voraz III': 'Voracious Bite III',
      'PÓDIO DE DEZEMBRO DE 2026': 'DECEMBER 2026 PODIUM',
      'Edran e Wren vão se lembrar disso.': 'Edran and Wren will remember this.',
      'Termina em 23 dias': 'Ends in 23 days',
      '10,7K': '10.7K',
    };
    for (const [pt, en] of Object.entries(casos)) expect(t.traduzir(pt)).toBe(en);
    // o que não tem tradução fica inteiro em português, nunca "Fragmento of ..."
    expect(t.traduzir('Xarope de Banana')).toBe('Xarope de Banana');
  });
});
