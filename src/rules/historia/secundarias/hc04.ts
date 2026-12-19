import type { CenaDaHistoria } from '../tipos';

/**
 * HC-04 — A Fera Queimada de Reth (`SEC_CONTRATOS.md`, aprovado em 29/11/2026). Nas duas rotas, do Dia da Brasa ao fim
 * do Cap. XII, nas Planícies de Arvend. Refugiados oferecem vinte e cinco coroas por uma coisa queimada que ronda as
 * carroças. Duas pistas (`hc04_clues`): a queimadura é de tocha, não de dragão; é um grande cervo cauterizado.
 * Acalmá-lo com a voz faz o cervo investir (**luta na arena**, até ele cair exausto). Misericórdia, levá-lo à floresta
 * (Laço +1, `eco_spared` +1) ou usá-lo de isca contra uma patrulha. Textos: **proposta, a confirmar**.
 */

const CARROCAS: CenaDaHistoria = {
  id: 'sec-hc04-carrocas',
  titulo: 'As carroças viradas',
  capitulo: 10,
  ponto: 'carrocas-viradas',
  missao: 'sec-hc-04',
  fundo: 'trigal',
  telas: [
    { tipo: 'narracao', texto: 'Uma fila de refugiados parada na estrada. Na frente, duas carroças tombadas no trigo, com as rodas ainda girando devagar ao vento.' },
    { tipo: 'fala', quem: 'refugiada', texto: 'Nan Shaw. (mostra uma bolsa de couro) Vinte e cinco coroas, {apelido:refugiada}. É tudo o que a fila juntou. (aponta o trigo) Uma coisa queimada ronda de noite. Já virou essas duas.' },
    {
      tipo: 'investigar',
      id: 'carrocas',
      texto: 'As carroças.',
      minimo: 2,
      pontos: [
        { id: 'arreios', rotulo: 'Os arreios', x: 30, y: 64, texto: 'O couro dos arreios está queimado em listras retas, de quem passou uma tocha de perto. Dragão não queima assim. Dragão queima tudo de uma vez.', efeitos: [{ tipo: 'somar', id: 'hc04_clues', n: 1 }] },
        { id: 'rastros', rotulo: 'Os rastros', x: 66, y: 76, texto: 'Cascos fendidos, fundos, de um bicho pesado. Presos na lateral da carroça, tufos de pelo chamuscado e uma lasca de chifre retorcido. Um cervo. Um cervo enorme.', efeitos: [{ tipo: 'somar', id: 'hc04_clues', n: 1 }, { tipo: 'verbete', id: 'fera-queimada' }] },
        { id: 'roda', rotulo: 'A roda', x: 84, y: 40, texto: 'A roda ainda gira. Na lama do eixo, a marca de uma bota imperial, de dias atrás.' },
      ],
    },
    { tipo: 'narracao', texto: 'Os rastros levam para o norte, na direção do posto silencioso de Reth. O cheiro de pelo queimado vai junto.' },
  ],
};

const CERCADO: CenaDaHistoria = {
  id: 'sec-hc04-cercado',
  titulo: 'O cervo queimado',
  capitulo: 10,
  ponto: 'carrocas-viradas',
  missao: 'sec-hc-04',
  condicao: { vista: 'sec-hc04-carrocas' },
  fundo: 'trigal',
  telas: [
    { tipo: 'narracao', texto: 'Num cercado quebrado, perto do posto, um cervo do tamanho de um cavalo de tração. Metade do corpo é pelo; a outra metade é casca preta e rachada.' },
    { tipo: 'narracao', texto: 'Os olhos estão brancos de medo. Cada vez que o vento traz fumaça de alguma aldeia, ele baixa os chifres e investe contra a cerca.' },
    {
      tipo: 'escolha',
      id: 'encontro',
      pergunta: 'Como chegar perto dele?',
      opcoes: [
        { id: 'a', texto: 'Acalmá-lo com a voz, devagar.', ir: 'acalmar' },
        { id: 'b', texto: 'Atirar de longe.', ir: 'atirar' },
        { id: 'c', texto: 'Deixar um balde de água e esperar.', ir: 'agua' },
      ],
    },
    { rotulo: 'acalmar', tipo: 'narracao', texto: 'Você fala baixo, como se fala com cavalo. Dá três passos. No quarto, o vento muda e traz fumaça. O cervo vem.' },
    { tipo: 'luta', id: 'cervo-queimado', inimigo: 'cervo-queimado', texto: 'Ele não quer matar você. Quer que a fumaça pare.', vitoria: 'Você para de lutar antes dele.', derrota: 'Ele te derruba e fica de pé sobre você, ofegante. Depois, devagar, as pernas dele dobram.' },
    { tipo: 'narracao', texto: 'Ele cai de joelhos, exausto, o peito subindo e descendo. Deixa você chegar. Deixa você pôr a mão no pescoço, no lado que ainda tem pelo.' },
    { tipo: 'ir', ir: 'decisao' },
    { rotulo: 'atirar', tipo: 'narracao', texto: 'A flecha pega o ombro já queimado. O cervo tropeça, gira duas vezes e para, ofegando, sem forças para investir de novo.' },
    { tipo: 'ir', ir: 'decisao' },
    { rotulo: 'agua', tipo: 'narracao', texto: 'Você deixa o balde e se afasta. Passa a tarde inteira sentado no trigo. Ao anoitecer, o cervo bebe. Depois olha para você, longamente, e não investe.' },
    {
      rotulo: 'decisao',
      tipo: 'escolha',
      id: 'cervo',
      importante: true,
      pergunta: 'O que fazer com o cervo?',
      opcoes: [
        { id: 'a', texto: 'Dar a ele um fim rápido e limpo.', efeitos: [{ tipo: 'flag', id: 'stag_mercy', valor: true }], ir: 'misericordia' },
        { id: 'b', texto: 'Levá-lo até a floresta, longe da fumaça.', efeitos: [{ tipo: 'flag', id: 'stag_led', valor: true }, { tipo: 'somar', id: 'eco_spared', n: 1 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'floresta' },
        { id: 'c', texto: 'Usá-lo como isca contra a patrulha imperial que ronda o posto.', efeitos: [{ tipo: 'flag', id: 'stag_bait', valor: true }], ir: 'isca' },
      ],
    },
    { rotulo: 'misericordia', tipo: 'narracao', texto: 'Rápido. Limpo. O cervo não vê de onde veio. Você fecha os olhos brancos com a mão e fica um tempo ali.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'floresta', tipo: 'narracao', texto: 'Dois dias andando de noite, contra o vento, por trilhas sem fumaça. Na beira da Floresta de Velária, o cervo para, cheira o ar e entra no escuro sem olhar para trás.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'isca', tipo: 'narracao', texto: 'Você abre o cercado do lado do vento. A fumaça faz o resto. O cervo atravessa o acampamento da patrulha como uma tempestade, e a patrulha foge para o norte.' },
    { tipo: 'narracao', texto: 'Ele morre na manhã seguinte, no trigo, com três lanças nas costas.' },
    { rotulo: 'fim', tipo: 'fala', quem: 'refugiada', texto: '(entregando a bolsa) Tome. (olha a estrada vazia) Os bichos também estão fugindo, não estão? Igual à gente.' },
  ],
};

export const CENAS_DE_HC04: readonly CenaDaHistoria[] = [CARROCAS, CERCADO];
