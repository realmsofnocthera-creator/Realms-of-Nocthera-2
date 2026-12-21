import { describe, expect, it } from 'vitest';
import { criarTradutor, numerosEmIngles } from '../tradutor';
import { idiomaDoNavegador } from '../idioma';

const t = criarTradutor({
  Voltar: 'Back',
  'Dano final': 'Final damage',
  'Lobo Cinzento': 'Grey Wolf',
  'Nível {0}': 'Level {0}',
  'Faltam {n} dias': '{n} days left',
  '{0} causou {1} de dano em {2}.': '{0} dealt {1} damage to {2}.',
  'Tente de novo.': 'Try again.',
  'Sem conexão.': 'No connection.',
  '{0}º lugar': '{0} place',
  '"Você tentou salvá-la, {apelido:edran}."': '"You tried to save her, {apelido:edran}. Don\'t forget."',
  Novato: 'Rookie',
});

describe('tradutor', () => {
  it('traduz o texto exato, guarda os espaços da ponta e devolve o que não conhece', () => {
    expect(t.traduzir('Voltar')).toBe('Back');
    expect(t.traduzir(' Voltar ')).toBe(' Back ');
    expect(t.traduzir('Aldric')).toBe('Aldric');
    expect(t.conhece('Aldric')).toBe(false);
  });
  it('troca os valores e traduz o que está no lugar deles', () => {
    expect(t.traduzir('Nível 12')).toBe('Level 12');
    expect(t.traduzir('Faltam 3 dias')).toBe('3 days left');
    expect(t.traduzir('Aria causou 1.250 de dano em Lobo Cinzento.')).toBe('Aria dealt 1,250 damage to Grey Wolf.');
  });
  it('entende maiúsculas, números em volta e partes juntadas pelo jogo', () => {
    expect(t.traduzir('VOLTAR')).toBe('BACK');
    expect(t.traduzir('NÍVEL 12')).toBe('LEVEL 12');
    expect(t.traduzir('+2,4% Dano final')).toBe('+2.4% Final damage');
    expect(t.traduzir('Sem conexão. Tente de novo.')).toBe('No connection. Try again.');
    expect(t.traduzir('Lobo Cinzento · Nível 3')).toBe('Grey Wolf · Level 3');
  });
  it('lê os textos da História com aspas curvas, hífen colado e o apelido do Guardião', () => {
    expect(t.traduzir('“Você tentou salvá\u2060-\u2060la, Novato.”')).toBe('“You tried to save her, Rookie. Don’t forget.”');
  });
  it('faz o ordinal inglês', () => {
    expect(t.traduzir('1º lugar')).toBe('1st place');
    expect(t.traduzir('12º lugar')).toBe('12th place');
  });
  it('põe os números no formato inglês sem estragar os outros', () => {
    expect(numerosEmIngles('1.234.567')).toBe('1,234,567');
    expect(numerosEmIngles('1.234,5')).toBe('1,234.5');
    expect(numerosEmIngles('2,5%')).toBe('2.5%');
    expect(numerosEmIngles('12:30')).toBe('12:30');
    expect(numerosEmIngles('2.5')).toBe('2.5');
  });
});

describe('idioma do navegador', () => {
  it('português para quem usa português, inglês para os demais, na ordem de preferência', () => {
    expect(idiomaDoNavegador(['pt-BR', 'en-US'])).toBe('pt');
    expect(idiomaDoNavegador(['pt-PT'])).toBe('pt');
    expect(idiomaDoNavegador(['en-US', 'pt-BR'])).toBe('en');
    expect(idiomaDoNavegador(['es-AR', 'pt-BR'])).toBe('pt');
    expect(idiomaDoNavegador(['de-DE'])).toBe('en');
    expect(idiomaDoNavegador([])).toBe('pt');
  });
});
