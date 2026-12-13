import type { CenaDaHistoria } from '../tipos';

/**
 * EX-03 — O Cemitério de Navios (`SEC_EXPLORACAO.md`, aprovado em 29/11/2026). Nas duas rotas, do regresso da serra
 * ao fim do Cap. IX, na Bacia de Elaris. Três descobertas (`ex03_found`): o diário do capitão (o Dia que Sangrou visto
 * do rio), as doze cartas e o nome do barco. A carta entregue vira uma cena curta com a única viva, a neta. Laço +1
 * uma vez só (as cartas). Sem ecos. Textos: **proposta, a confirmar**.
 */

const LEITO: CenaDaHistoria = {
  id: 'sec-ex03-leito',
  titulo: 'O leito seco',
  capitulo: 8,
  ponto: 'leito-seco',
  missao: 'sec-ex-03',
  fundo: 'cascos',
  telas: [
    { tipo: 'narracao', texto: 'Na margem leste, onde o rio já foi fundo, dez cascos meio enterrados na lama. Mastros quebrados, costelas de madeira, uma âncora do tamanho de uma porta.' },
    { tipo: 'ramo', casos: [{ condicao: { vivo: 'odo', relacao: { npc: 'odo', minimo: 14 } } , ir: 'odo' }], senao: 'escolha' },
    { rotulo: 'odo', tipo: 'fala', quem: 'odo', texto: '(apoiado na vara) O rio foi embora e os navios ficaram, {apelido:odo}. Ninguém tira madeira deles. Dá azar.' },
    {
      rotulo: 'escolha',
      tipo: 'escolha',
      id: 'caminho',
      pergunta: 'Como atravessar a lama?',
      opcoes: [
        { id: 'a', texto: 'Entrar pelo meio, de bota, arriscando afundar.', ir: 'meio' },
        { id: 'b', texto: 'Contornar pela margem. Seguro, mas longo.', ir: 'margem' },
        { id: 'c', texto: 'Pedir a Odo que conduza.', condicao: { vivo: 'odo' }, efeitos: [{ tipo: 'relacao', npc: 'odo', n: 1 }], ir: 'conduz' },
      ],
    },
    { rotulo: 'meio', tipo: 'narracao', texto: 'A lama puxa até o joelho. Você cai uma vez, de mãos no barro, e acha ali, meio enterrado, um sextante de latão verde. Ninguém andou por aqui em anos.' },
    { tipo: 'ir', ir: 'cabine' },
    { rotulo: 'margem', tipo: 'narracao', texto: 'Uma hora pela margem, por cima das raízes. Quando chega, o sol já está baixo e os cascos fazem sombras compridas na lama.' },
    { tipo: 'ir', ir: 'cabine' },
    { rotulo: 'conduz', tipo: 'narracao', texto: 'Odo pisa só onde há junco: "Onde tem junco, tem chão." Você chega sem molhar a barra da calça.' },
    { rotulo: 'cabine', tipo: 'narracao', texto: 'No maior casco, uma cabine inclinada, com a porta presa pela lama. Lá dentro, uma mesa pregada no chão e um diário de capa encerada.' },
    { tipo: 'fala', quem: 'guardiao', texto: '(lendo a última página) "O céu ficou vermelho. O rio recuou como quem tem medo. Ficamos no seco à meia-noite. Amanhã tentamos o canal."' },
    { tipo: 'narracao', texto: 'Não há amanhã no diário. É a página do Dia que Sangrou, escrita por quem estava no rio.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex03_found', n: 1 }, { tipo: 'verbete', id: 'rio-que-foi-embora' }] },
    { tipo: 'narracao', texto: 'Debaixo da cama, um baú pequeno de ferro. Dentro, doze cartas seladas, amarradas com fita. Nunca entregues.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex03_found', n: 1 }] },
    {
      tipo: 'escolha',
      id: 'cartas',
      pergunta: 'Doze cartas, doze nomes.',
      opcoes: [
        { id: 'a', texto: 'Levar todas, para entregar as que puder.', ir: 'levar' },
        { id: 'b', texto: 'Abrir uma, para saber a quem pertencem.', ir: 'abrir' },
        { id: 'c', texto: 'Deixar o baú onde está, por enquanto.', ir: 'deixar' },
      ],
    },
    { rotulo: 'levar', tipo: 'narracao', texto: 'Você guarda as doze no casaco. São leves. Pesam mesmo assim.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'abrir', tipo: 'narracao', texto: 'A primeira começa "Minha Ada" e fala de uma rede nova e de um menino que ainda não sabe nadar. Endereço: Rua dos Cordoeiros, Elaris.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'deixar', tipo: 'narracao', texto: 'Você fecha o baú. Esperaram tanto tempo, esperam mais um pouco.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Mais adiante, um casco de proa quebrada, com um nome pintado que o rio apagou.' },
  ],
};

const PROA: CenaDaHistoria = {
  id: 'sec-ex03-proa',
  titulo: 'O nome do barco',
  capitulo: 8,
  ponto: 'leito-seco',
  missao: 'sec-ex-03',
  condicao: { vista: 'sec-ex03-leito' },
  fundo: 'cascos',
  telas: [
    { tipo: 'narracao', texto: 'Na proa quebrada, só restam as últimas letras: "…QUIETA". O resto do nome descascou com a tinta.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex03_found', n: 1 }] },
    {
      tipo: 'escolha',
      id: 'destino',
      importante: true,
      pergunta: 'O que fazer com o que o barco guardou?',
      opcoes: [
        { id: 'a', texto: 'Entregar as cartas às famílias que acharem.', efeitos: [{ tipo: 'flag', id: 'ships_letters', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'cartas' },
        { id: 'b', texto: 'Levar o diário a Godric, como testemunho.', condicao: { vivo: 'godric' }, efeitos: [{ tipo: 'flag', id: 'ships_diary', valor: true }], ir: 'diario' },
        { id: 'c', texto: 'Deixar tudo no casco.', ir: 'deixar' },
      ],
    },
    { rotulo: 'cartas', tipo: 'narracao', texto: 'Três dias de porta em porta. Onze cartas voltam com você: casas que não existem, famílias que foram para o norte, nomes que ninguém lembra.' },
    { tipo: 'narracao', texto: 'A décima segunda é para Ada Marsh, na Rua dos Cordoeiros. Quem abre a porta é uma mulher de cinquenta anos, de avental.' },
    { tipo: 'fala', quem: 'neta', texto: 'Ada era minha avó. Morreu faz vinte invernos. (pega a carta como quem pega um passarinho) O meu avô... a gente achava que ele tinha ido embora.' },
    { tipo: 'narracao', texto: 'Ela lê na soleira, em pé. No meio, ri. No fim, dobra a carta em quatro e guarda no bolso do avental.' },
    { tipo: 'fala', quem: 'neta', texto: '(com os olhos molhados) Ele queria me ensinar a nadar. Eu era o menino da carta. Eu aprendi sozinha, {apelido:neta}.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'diario', tipo: 'narracao', texto: 'Godric lê o diário duas vezes, de pé, e copia a última página no caderno dele, letra por letra.' },
    { tipo: 'fala', quem: 'godric', texto: '"O rio recuou como quem tem medo." (tira os óculos) Um rio não tem medo. Mas recua. Eu quero saber do quê.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'deixar', tipo: 'narracao', texto: 'Você põe o diário de volta na mesa e fecha a cabine. O barco continua esperando a maré.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'De longe, da margem, os cascos parecem um cardume de bichos grandes dormindo na lama.' },
  ],
};

export const CENAS_DE_EX03: readonly CenaDaHistoria[] = [LEITO, PROA];
