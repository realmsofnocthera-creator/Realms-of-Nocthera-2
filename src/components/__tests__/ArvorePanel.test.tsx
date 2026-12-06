import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ArvorePanel } from '@/components/arvore/ArvorePanel';
import { caminhosDaClasse } from '@/rules/arvoreDosCaminhos';
import type { CharacterDocument } from '@/server/characterService';

const heroi = (extra: Record<string, unknown> = {}) =>
  ({ uid: 'u1', nome: 'Aria', classeId: 'cavaleiro', nivel: 40, inventario: { 'fragmento-de-raizes': 50 }, arvore: { nos: [], escolhas: {} }, ...extra }) as unknown as CharacterDocument;
const tela = (c: CharacterDocument, noInicial?: string) => renderToStaticMarkup(<ArvorePanel character={c} idToken="t" onCharacterChange={() => {}} noInicial={noInicial} />);

describe('Painel da Árvore dos Caminhos', () => {
  it('mostra os 3 Caminhos, os pontos, os 27 nós e o botão de refazer', () => {
    const html = tela(heroi());
    expect(html).toContain('Estandarte');
    expect(html).toContain('Escudo');
    expect(html).toContain('Juramento');
    expect(html).toContain('Pontos da Árvore: 20 de 20 livres');
    expect(html.match(/aria-label="[^"]*, linha \d+:/g)).toHaveLength(27);
    expect(html).toContain('Refazer a Árvore');
    expect(html).toContain('disabled=""'); // nada aberto: não há o que refazer
  });

  it('antes do nível 31 e em classe sem Árvore, só o aviso', () => {
    expect(tela(heroi({ nivel: 30 }))).toContain('abre no nível 31');
    expect(tela(heroi({ classeId: 'inexistente' }))).toContain('ainda não está disponível');
  });

  it('a tela do nó mostra o texto, o custo em materiais e o botão de desbloquear', () => {
    const no = caminhosDaClasse('cavaleiro')[0].nos.find((n) => n.linha === 1)!;
    const html = tela(heroi(), no.id);
    expect(html).toContain('role="dialog"');
    expect(html).toContain('Para desbloquear');
    expect(html).toContain('Fragmento de Raízes');
    expect(html).toContain('você tem 50');
    expect(html).toContain('Desbloquear');
    expect(html).not.toMatch(/<button[^>]*disabled=""[^>]*>[^<]*Desbloquear/);
  });

  it('sem materiais o botão de desbloquear fica desligado e a falta aparece', () => {
    const no = caminhosDaClasse('cavaleiro')[0].nos.find((n) => n.linha === 1)!;
    const html = tela(heroi({ inventario: {} }), no.id);
    expect(html).toContain('você tem 0');
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>[^<]*Desbloquear/);
  });

  it('a Escolha mostra as duas opções para o jogador decidir', () => {
    const esc = caminhosDaClasse('cavaleiro').flatMap((c) => c.nos).find((n) => n.tipo === 'escolha')!;
    const html = tela(heroi({ nivel: 60 }), esc.id);
    expect(html).toContain('role="radiogroup"');
    expect(html).toContain('Opção 1');
    expect(html).toContain('Opção 2');
    expect(html).toContain('Escolha uma das opções acima');
  });

  it('o texto explicativo muda com o tipo do efeito: bônus, condicional, modificador e Pedra angular', () => {
    const nos = caminhosDaClasse('cavaleiro').flatMap((c) => c.nos);
    const bonus = nos.find((n) => n.tipo === 'menor')!;
    const cond = nos.find((n) => n.efeitos.some((e) => e.tipo === 'gancho' && /(^|-)cond-/.test(e.gancho)))!;
    const modificador = nos.find((n) => n.tipo === 'modificador' && !n.efeitos.some((e) => e.tipo === 'gancho' && /(^|-)cond-/.test(e.gancho)))!;
    const pedra = nos.find((n) => n.tipo === 'pedra')!;
    expect(tela(heroi({ nivel: 60 }), bonus.id)).toContain('Bônus permanente');
    expect(tela(heroi({ nivel: 60 }), cond.id)).toContain('Efeito condicional');
    expect(tela(heroi({ nivel: 60 }), modificador.id)).toContain('Modificador de habilidade');
    expect(tela(heroi({ nivel: 60 }), pedra.id)).toContain('Pedra angular: dispara sozinha');
  });
});
