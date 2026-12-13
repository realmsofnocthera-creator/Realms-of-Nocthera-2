import type { CenaDaHistoria } from '../tipos';

/**
 * NA-07 — A Última Colheita (`SEC_NARRATIVAS_1.md`, aprovado em 29/11/2026). Nas duas rotas, do regresso da serra ao fim
 * do Cap. IX, nas Planícies de Arvend, perto de Reth. O lavrador (SEC-13), sessenta anos, viúvo, colhe sozinho. Colher
 * tudo (Laço +1), convencê-lo a sair (só enquanto Reth não caiu) ou deixá-lo. Ao poente ele pede que, se alguém
 * perguntar, digam que o trigo foi cortado. Ecos: o nome dele na chamada do Cap. XI, se ficou; o trigo ou ele mesmo na
 * caravana do Cap. XII. Textos: **proposta, a confirmar**.
 */

const COLHEITA: CenaDaHistoria = {
  id: 'sec-na07-colheita',
  titulo: 'Oito foices',
  capitulo: 8,
  ponto: 'campo-do-lavrador',
  missao: 'sec-na-07',
  fundo: 'trigal',
  telas: [
    { tipo: 'narracao', texto: 'Dois campos de trigo maduro, dourado até doer a vista. No meio, um homem de cabelo branco corta sozinho, devagar, com uma foice.' },
    { tipo: 'narracao', texto: 'No galpão, oito foices penduradas na parede. Sete estão secas, sem uso este ano.' },
    { tipo: 'fala', quem: 'lavrador', texto: 'Oswin Barrow. (sem parar de cortar) Se veio dizer que o Império está chegando, {apelido:lavrador}, eu já sei. O trigo não sabe. O trigo está pronto.' },
    { tipo: 'narracao', texto: 'Você pega uma das foices secas e começa a cortar ao lado dele. Ele não diz nada. Depois de uma hora, ele começa a falar.' },
    { tipo: 'fala', quem: 'lavrador', texto: 'Tenho um filho no exército do Império. Lá do outro lado. E uma filha que casou longe, para os lados do mar. (pausa) Oito foices. Era gente que cortava isso tudo.' },
    {
      tipo: 'escolha',
      id: 'conversa',
      pergunta: 'O lavrador corta em silêncio.',
      opcoes: [
        { id: 'a', texto: 'Perguntar do filho.', efeitos: [{ tipo: 'relacao', npc: 'lavrador', n: 2 }], ir: 'filho' },
        { id: 'b', texto: 'Falar da guerra que vem.', efeitos: [{ tipo: 'relacao', npc: 'lavrador', n: -1 }], ir: 'guerra' },
        { id: 'c', texto: 'Trabalhar calado ao lado dele.', efeitos: [{ tipo: 'relacao', npc: 'lavrador', n: 1 }], ir: 'calado' },
      ],
    },
    { rotulo: 'filho', tipo: 'fala', quem: 'lavrador', texto: '(para a foice no ar) Tobin. Canhoto. Cortava mais rápido que eu aos doze anos. (volta a cortar) Se ele vier com os outros, quero que encontre o trigo cortado. Para saber que o pai não esperou sentado.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'guerra', tipo: 'fala', quem: 'lavrador', texto: '(sem levantar os olhos) Guerra eu já vi duas. O trigo nasceu depois das duas. (corta mais forte) Me passe a corda.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'calado', tipo: 'narracao', texto: 'Vocês cortam lado a lado até a sombra mudar de lado. Quando você para para beber água, ele estende a cabaça dele primeiro.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Ainda falta um campo inteiro. No horizonte, a fumaça de Reth sobe fina.' },
  ],
};

const POENTE: CenaDaHistoria = {
  id: 'sec-na07-poente',
  titulo: 'O trigo cortado',
  capitulo: 8,
  ponto: 'campo-do-lavrador',
  missao: 'sec-na-07',
  condicao: { vista: 'sec-na07-colheita' },
  fundo: 'trigal',
  telas: [
    { tipo: 'narracao', texto: 'Outro dia de trigo. As costas doem, as mãos têm bolhas novas por cima das velhas.' },
    {
      tipo: 'escolha',
      id: 'colheita',
      importante: true,
      pergunta: 'O que fazer pelo lavrador?',
      opcoes: [
        { id: 'a', texto: 'Ficar até colher tudo.', efeitos: [{ tipo: 'flag', id: 'farmer_grain', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }, { tipo: 'relacao', npc: 'lavrador', n: 1 }], ir: 'colher' },
        { id: 'b', texto: 'Convencê-lo a partir antes que seja tarde.', condicao: { naoVista: 'c09-reth' }, efeitos: [{ tipo: 'flag', id: 'farmer_left', valor: true }, { tipo: 'relacao', npc: 'lavrador', n: 1 }], ir: 'partir' },
        { id: 'c', texto: 'Deixá-lo com o trigo dele.', ir: 'deixar' },
      ],
    },
    { rotulo: 'colher', tipo: 'narracao', texto: 'Três dias. No terceiro, o último feixe cai e o campo fica raso, cheio de restolho. Oswin amarra os sacos no galpão, um por um, contando em voz alta.' },
    { tipo: 'ir', ir: 'poente' },
    { rotulo: 'partir', tipo: 'fala', quem: 'lavrador', texto: '(olhando o campo pela metade por muito tempo) Uma carroça. Só uma. (pausa) E eu levo a foice do Tobin.' },
    { tipo: 'narracao', texto: 'Ele carrega a carroça com o que cabe: os sacos já cheios, a foice, o retrato da mulher. Vira para o sul sem olhar para trás.' },
    { tipo: 'ir', ir: 'poente' },
    { rotulo: 'deixar', tipo: 'narracao', texto: 'Você devolve a foice ao galpão. Ele acena com a cabeça, sem parar de cortar.' },
    { rotulo: 'poente', tipo: 'narracao', texto: 'No fim da tarde, o sol deita sobre o trigo, e Oswin se apoia na foice.' },
    { tipo: 'fala', quem: 'lavrador', texto: '{apelido:lavrador}. (sem olhar para você) Se alguém perguntar por mim, diga que o trigo foi cortado. (pausa) Só isso. Que o trigo foi cortado.' },
    { tipo: 'narracao', texto: 'No horizonte, a fumaça de Reth ainda sobe. Fina, reta.' },
  ],
};

export const CENAS_DE_NA07: readonly CenaDaHistoria[] = [COLHEITA, POENTE];
