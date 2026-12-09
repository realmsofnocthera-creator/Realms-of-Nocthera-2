import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Grau2Panel } from '@/components/desenvolvimento/Grau2Panel';
import { DesenvolvimentoMenu } from '@/components/desenvolvimento/DesenvolvimentoMenu';
import { itensDaMochila } from '@/lib/mochilaTela';
import { GRAU_2 } from '@/rules/grau';
import type { CharacterDocument } from '@/server/characterService';

const heroi = (extra: Record<string, unknown> = {}) =>
  ({ uid: 'u1', nome: 'Aria', nivel: 30, xpAtual: 0, ouro: 40_000, inventario: { [GRAU_2.SELO_ID]: 10 }, ...extra }) as unknown as CharacterDocument;

const painel = (c: CharacterDocument) => renderToStaticMarkup(<Grau2Panel character={c} idToken="t" onCharacterChange={() => {}} />);

describe('Painel do Grau II', () => {
  it('pronto: mostra os 3 requisitos cumpridos e o botão liberado', () => {
    const html = painel(heroi());
    expect(html).toContain('Grau II · A Travessia');
    expect(html).toContain('10 / 10');
    expect(html).toContain('40.000 / 40.000');
    expect(html).toContain('Liberar o Grau II');
    expect(html).not.toContain('disabled=""'); // a única ação da tela está ligada
  });

  it('a animação de quando o Grau II é liberado: não aparece sozinha e aparece na prévia, com texto e botão para fechar', () => {
    expect(painel(heroi({ grau: 2, nivel: 31, inventario: {} }))).not.toContain('Você atravessou!');
    const html = renderToStaticMarkup(<Grau2Panel character={heroi({ grau: 2, nivel: 31, inventario: {} })} idToken="t" onCharacterChange={() => {}} celebracaoInicial />);
    expect(html).toContain('Você atravessou!');
    expect(html).toContain('Continuar');
    expect(html).toContain('prefers-reduced-motion');
  });

  it('faltando selos: o botão fica desligado e diz o que falta', () => {
    const html = painel(heroi({ inventario: { [GRAU_2.SELO_ID]: 4 } }));
    expect(html).toContain('4 / 10');
    expect(html).toContain('Você precisa de 10 Selos da Travessia');
    expect(html).toContain('disabled=""');
  });

  it('faltando nível: avisa do nível 30', () => {
    expect(painel(heroi({ nivel: 22 }))).toContain('Chegue ao nível 30');
  });

  it('já liberado: mostra o Grau II liberado e o nível, sem botão de liberar', () => {
    const html = painel(heroi({ grau: 2, nivel: 41, xpAtual: 1000, inventario: {} }));
    expect(html).toContain('Grau II liberado');
    expect(html).toContain('Nível 41 de 60');
    expect(html).not.toContain('Liberar o Grau II');
  });

  it('no nível 60 não mostra barra do próximo nível', () => {
    expect(painel(heroi({ grau: 2, nivel: 60 }))).not.toContain('XP para o próximo nível');
  });
});

describe('Menu do Desenvolvimento e Mochila com o Grau II', () => {
  const menu = (nivel: number, grau2Pronto = false) =>
    renderToStaticMarkup(<DesenvolvimentoMenu secaoAtiva="atributos" onSelectSecao={() => {}} pontosDisponiveis={0} nivel={nivel} grau2Pronto={grau2Pronto} />);

  it('a seção Grau II só aparece a partir do nível 20', () => {
    expect(menu(19)).not.toContain('Grau II');
    expect(menu(20)).toContain('Grau II');
  });

  it('o Selo da Travessia aparece na aba Especiais da Mochila, com o nome certo', () => {
    const abas = itensDaMochila({ [GRAU_2.SELO_ID]: 3 });
    expect(abas.especiais).toHaveLength(1);
    expect(abas.especiais[0]).toMatchObject({ nome: 'Selo da Travessia', quantidade: 3 });
  });
});
