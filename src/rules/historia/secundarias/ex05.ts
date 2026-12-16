import type { CenaDaHistoria } from '../tipos';

/**
 * EX-05 — A Capela Selada (`SEC_EXPLORACAO.md`, aprovado em 29/11/2026). Nas duas rotas, do regresso da serra ao fim do
 * Cap. IX, num vale perto de Trigalva; Nerys ou Godric vivos (um deles abre o selo). Três descobertas (`ex05_found`): o
 * sol de três raios da ordem que perdeu o cisma, o mural com um sol raspado por dentro e o esqueleto com a inscrição.
 * Copiar o mural para Godric (Saber +1, só na Rota A), enterrar o morto ou deixar. Sem ecos. O mural não aponta para a
 * Igreja de hoje: fica como mistério. Textos: **proposta, a confirmar**.
 */

const CAPELA: CenaDaHistoria = {
  id: 'sec-ex05-capela',
  titulo: 'O selo de chumbo',
  capitulo: 8,
  ponto: 'capela-selada',
  missao: 'sec-ex-05',
  fundo: 'capela',
  telas: [
    { tipo: 'narracao', texto: 'No fundo do vale, uma capela de pedra sem torre. A porta está selada por fora com chumbo derretido, e o chumbo tem um sol de três raios.' },
    {
      tipo: 'escolha',
      id: 'entrada',
      pergunta: 'Como entrar?',
      opcoes: [
        { id: 'a', texto: 'Pelo portão, rompendo o selo.', ir: 'portao' },
        { id: 'b', texto: 'Pela janela alta.', ir: 'janela' },
        { id: 'c', texto: 'Chamar Dunstan, que conhece portas velhas.', condicao: { vivo: 'dunstan' }, efeitos: [{ tipo: 'relacao', npc: 'dunstan', n: 1 }], ir: 'dunstan' },
      ],
    },
    { rotulo: 'portao', tipo: 'ramo', casos: [{ condicao: { vivo: 'nerys' }, ir: 'nerys' }], senao: 'godric' },
    { rotulo: 'nerys', tipo: 'fala', quem: 'nerys', texto: '(descascando o chumbo com a faca de ervas) Selaram por fora. (para) Não era para ninguém entrar. Era para ninguém sair.' },
    { tipo: 'ir', ir: 'dentro' },
    { rotulo: 'godric', tipo: 'fala', quem: 'godric', texto: '(aquecendo o chumbo com a lamparina, com uma paciência de relojoeiro) Selaram por fora. Interessante. (pausa) Muito interessante.' },
    { tipo: 'ir', ir: 'dentro' },
    { rotulo: 'janela', tipo: 'narracao', texto: 'Você sobe pela hera até a janela. O vidro caiu há muito tempo. Lá embaixo, o chão está coberto de folhas secas de muitos outonos.' },
    { tipo: 'ir', ir: 'dentro' },
    { rotulo: 'dunstan', tipo: 'fala', quem: 'dunstan', texto: '(achando a dobradiça podre com o polegar) Toda porta tem um lado fraco. (empurra) Pronto. Não conte para ninguém que eu sei fazer isso.' },
    { rotulo: 'dentro', tipo: 'narracao', texto: 'Lá dentro, silêncio de lugar fechado. Bancos virados. Um altar sem nada em cima.' },
    {
      tipo: 'investigar',
      id: 'capela',
      texto: 'A capela.',
      minimo: 2,
      pontos: [
        { id: 'selo', rotulo: 'O sol de três raios', x: 22, y: 40, texto: 'O mesmo sol do selo está gravado no altar. Você nunca viu esse sol em templo nenhum. É de uma ordem que perdeu uma disputa antiga, e que ninguém mais lembra.', efeitos: [{ tipo: 'somar', id: 'ex05_found', n: 1 }, { tipo: 'verbete', id: 'capela-selada' }] },
        { id: 'mural', rotulo: 'O mural', x: 50, y: 24, texto: 'Três sóis pintados na parede do fundo. O do meio foi raspado até a pedra, com marcas de unha e de faca. Raspado daqui de dentro.', efeitos: [{ tipo: 'somar', id: 'ex05_found', n: 1 }] },
        { id: 'esqueleto', rotulo: 'O canto', x: 74, y: 70, texto: 'Um esqueleto sentado contra a parede, com a faca ainda na mão. No chão, riscado com ela: "O que raspei, raspei por medo."', efeitos: [{ tipo: 'somar', id: 'ex05_found', n: 1 }] },
      ],
    },
    { tipo: 'narracao', texto: 'Você fica olhando o sol raspado. Não sobrou nada do que ele mostrava. Só a forma de um círculo.' },
    {
      tipo: 'escolha',
      id: 'capela-fim',
      importante: true,
      pergunta: 'O que fazer na capela?',
      opcoes: [
        { id: 'a', texto: 'Copiar o mural para Godric.', condicao: { rota: 'A', vivo: 'godric' }, efeitos: [{ tipo: 'flag', id: 'chapel_copied', valor: true }, { tipo: 'tendencia', eixo: 'saber', n: 1 }], ir: 'copiar' },
        { id: 'b', texto: 'Enterrar o morto lá fora.', efeitos: [{ tipo: 'flag', id: 'chapel_buried', valor: true }], ir: 'enterrar' },
        { id: 'c', texto: 'Sair e deixar tudo como estava.', ir: 'deixar' },
      ],
    },
    { rotulo: 'copiar', tipo: 'narracao', texto: 'Você desenha os três sóis, o raspado também, com a medida de cada um. Godric vai querer as medidas.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'enterrar', tipo: 'narracao', texto: 'Você cava ao lado da porta e enterra os ossos com a faca. Não sabe o nome dele. Diz, mesmo assim: "você pode descansar".' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'deixar', tipo: 'narracao', texto: 'Você fecha a porta como pode. Alguém quis que isso ficasse aqui. Talvez tivesse razão.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Na saída do vale, um pastor faz o sinal do sol quando vê você descendo de lá, e apressa as ovelhas para o outro lado.' },
  ],
};

export const CENAS_DE_EX05: readonly CenaDaHistoria[] = [CAPELA];
