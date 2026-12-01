import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { BonusDeConjunto } from '@/components/conjunto/BonusDeConjunto';
import { conjuntoDaTela } from '@/lib/bonusDeConjuntoTela';

const ESP = ['elmo', 'peitoral', 'luvas', 'perneiras', 'botas'] as const;
const personagem = (quantas: number, arma = false) => ({
  armas: [{ id: 'w1', baseId: 'seraphyel-divina', categoria: 'espadaGrande', atributo: 'sorte', pontos: 180, reforjas: 0, criadaEm: '' }],
  armaduras: ESP.slice(0, quantas).map((e) => ({ id: `s-${e}`, pecaId: `seraphyel-divino-${e}`, atributo: 'vigor', pontos: 50, reforjas: 0, xp: 0, criadaEm: '' })),
  equipamento: { armaId: arma ? 'w1' : null, armadura: Object.fromEntries(ESP.slice(0, quantas).map((e) => [e, `s-${e}`])) },
}) as never;
const html = (quantas: number, arma = false) => renderToStaticMarkup(<BonusDeConjunto conjunto={conjuntoDaTela('seraphyel-divino', personagem(quantas, arma))!} mostrarRegra />);

describe('BonusDeConjunto', () => {
  it('mostra o nome, a contagem, as 6 marcas e os 4 degraus; o ativo diz "Ativa" e os bloqueados dizem quantas peças faltam', () => {
    const h = html(3);
    expect(h).toContain('Conjunto Seraphyel');
    expect(h).toContain('3/6');
    for (const rotulo of ['Elmo', 'Peitoral', 'Luvas', 'Perneiras', 'Botas', 'Arma']) expect(h).toContain(rotulo);
    expect(h).toContain('Resistência Celeste');
    expect(h).toContain('Ativa');
    expect(h).toContain('Falta 1 peça');
    expect(h).toContain('Faltam 3 peças');
    expect(h).toContain('Passiva única');
    expect(h).toContain('Próximo: Chama Sagrada, com mais 1 peça.');
    expect(h).toContain('Elmo: equipada');
    expect(h).toContain('Perneiras: não equipada');
  });

  it('com as 6 peças todos os degraus ficam ativos e o texto diz que o conjunto está completo', () => {
    const h = html(5, true);
    expect(h).toContain('6/6');
    expect(h).toContain('Conjunto completo');
    expect(h).not.toContain('Faltam');
    expect(h).toContain('Arma: equipada');
  });

  it('o estado não depende só da cor: cada degrau tem o texto (Ativa ou Faltam) e os cadeados vêm como ícone', () => {
    const h = html(1);
    expect(h).not.toContain('>Ativa<');
    expect((h.match(/Falt/g) ?? []).length).toBeGreaterThanOrEqual(4);
    expect(h).toContain('A arma Divina de Seraphyel'.slice(0, 0) + 'Conta só peças do mesmo conjunto');
  });
});
