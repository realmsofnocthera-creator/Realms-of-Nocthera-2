import type { CenaDaHistoria } from '../tipos';

/**
 * HC-03 — O Siluro de Elaris (`SEC_CONTRATOS.md`, aprovado em 29/11/2026). Nas duas rotas, do regresso da serra ao fim
 * do Cap. IX; Odo vivo. Duas pistas (`hc03_clues`): as ovas e a última fêmea. Matar, mudar o cabo (Laço +1) ou esperar a
 * desova; as duas últimas somam em `eco_spared` (o epílogo do mundo). Odo comenta o peixe na ponte do Cap. IX. Odo não é
 * vilão: ele quer trabalhar, e a missão deixa a escolha com ele. Textos: **proposta, a confirmar**.
 */

const CABO: CenaDaHistoria = {
  id: 'sec-hc03-cabo',
  titulo: 'O cabo',
  capitulo: 8,
  ponto: 'balsa-de-elaris',
  missao: 'sec-hc-03',
  fundo: 'rio',
  telas: [
    { tipo: 'narracao', texto: 'A balsa de Odo está parada no meio da Bacia. O cabo que a puxa de margem a margem se agita sozinho, preso a alguma coisa lá embaixo.' },
    { tipo: 'fala', quem: 'odo', texto: 'Odo Wickham, barqueiro. Trinta anos neste rio, {apelido:odo}. Ele prende o cabo. Perdi três travessias esta semana. (estende um papel) Vinte coroas e uma travessia grátis pelo bicho.' },
    { tipo: 'narracao', texto: 'Perto do cabo, a água está turva e granulada, como sopa de cevada. São ovas. Milhares.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'hc03_clues', n: 1 }] },
    { tipo: 'narracao', texto: 'Você desce pela corda até onde a luz alcança. Entre as raízes do cais velho, um peixe do tamanho da balsa: bigodes grossos como cordas, a pele cinzenta de lama, um olho branco.' },
    { tipo: 'narracao', texto: 'Ele não ataca. Mal se mexe. Está preso entre as raízes, em cima das ovas, e o cabo passou por cima dele.' },
    { tipo: 'fala', quem: 'odo', texto: '(quando você sobe, pingando) É a velha. A cega. (pausa) Achei que tinha morrido. Antes tinha mais delas. O rio encolheu, os cascos velhos cobriram o fundo... Ali é o último lugar fundo do trecho.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'hc03_clues', n: 1 }, { tipo: 'verbete', id: 'siluro' }] },
    { tipo: 'narracao', texto: 'Odo olha o contrato na mão. Olha a água turva. Não diz nada por muito tempo.' },
    {
      tipo: 'escolha',
      id: 'odo',
      pergunta: 'Odo hesita.',
      opcoes: [
        { id: 'a', texto: '"Contrato é contrato."', ir: 'contrato' },
        { id: 'b', texto: 'Contar tudo o que viu lá embaixo.', efeitos: [{ tipo: 'relacao', npc: 'odo', n: 1 }], ir: 'contar' },
        { id: 'c', texto: '"O rio é seu. A escolha é sua."', efeitos: [{ tipo: 'relacao', npc: 'odo', n: 2 }], ir: 'dele' },
      ],
    },
    { rotulo: 'contrato', tipo: 'fala', quem: 'odo', texto: '(dobrando o papel) Tá. Contrato é contrato. (não olha para a água) Amanhã cedo, então.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'contar', tipo: 'fala', quem: 'odo', texto: '(escuta tudo, coçando a barba) Em cima das ovas. Cega. (suspira) Eu não sabia que ela ainda botava.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'dele', tipo: 'fala', quem: 'odo', expressao: 'surpresa', texto: '(surpreso, quase ofendido) Minha? (olha o rio inteiro, devagar) Ninguém nunca me perguntou isso. Deixa eu pensar até de noite.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O cabo continua se agitando. Na margem, três famílias esperam a travessia, sentadas nas trouxas.' },
  ],
};

const NOITE: CenaDaHistoria = {
  id: 'sec-hc03-noite',
  titulo: 'A velha cega',
  capitulo: 8,
  ponto: 'balsa-de-elaris',
  missao: 'sec-hc-03',
  condicao: { vista: 'sec-hc03-cabo' },
  fundo: 'rio',
  telas: [
    { tipo: 'narracao', texto: 'De noite, na balsa, com um lampião. O cabo está quieto. Lá embaixo, a velha respira devagar sobre as ovas.' },
    {
      tipo: 'escolha',
      id: 'siluro',
      importante: true,
      pergunta: 'O que fazer com o siluro?',
      opcoes: [
        { id: 'a', texto: 'Matar o siluro. A balsa volta a andar.', efeitos: [{ tipo: 'flag', id: 'siluro_killed', valor: true }], ir: 'matar' },
        { id: 'b', texto: 'Mudar o cabo para um ponto rio acima, numa noite de trabalho.', efeitos: [{ tipo: 'flag', id: 'siluro_moved', valor: true }, { tipo: 'somar', id: 'eco_spared', n: 1 }, { tipo: 'relacao', npc: 'odo', n: 2 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'mudar' },
        { id: 'c', texto: 'Pedir a Odo que espere a desova acabar, três dias.', efeitos: [{ tipo: 'flag', id: 'siluro_waited', valor: true }, { tipo: 'somar', id: 'eco_spared', n: 1 }, { tipo: 'relacao', npc: 'odo', n: 1 }], ir: 'esperar' },
      ],
    },
    { rotulo: 'matar', tipo: 'narracao', texto: 'Você desce com a lança de Odo. A velha sente a água mexer e vira o olho branco na sua direção.' },
    { tipo: 'luta', id: 'siluro', inimigo: 'siluro', texto: 'Ela mal se defende. Só não quer sair de cima das ovas.', vitoria: 'Você a tira de cima das ovas. Ela não volta.', derrota: 'Ela te arrasta para o fundo até o fôlego acabar. Odo te puxa pela gola. Quando você sobe, ela já boia.' },
    { tipo: 'narracao', texto: 'De manhã, o cabo corre livre e a balsa atravessa as três famílias antes do sol.' },
    { tipo: 'fala', quem: 'odo', texto: '(contando as vinte coroas na sua mão, uma por uma) Trabalho feito. (pausa longa) Era a última grande, sabe. Agora o rio é só nosso.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'mudar', tipo: 'narracao', texto: 'A noite inteira cavando um poste novo rio acima, com Odo, à luz do lampião. As mãos sangram. Ao amanhecer, o cabo passa longe das raízes.' },
    { tipo: 'fala', quem: 'odo', texto: '(sentado na lama, rindo de cansaço) Fica mais longo a travessia. Dez remadas a mais. (olha a água turva) Dez remadas eu dou.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'esperar', tipo: 'narracao', texto: 'Odo aceita. Passa três dias sentado na balsa parada, sem ganhar uma moeda, mandando as famílias para o vau de baixo.' },
    { tipo: 'fala', quem: 'odo', texto: '(no terceiro dia, vendo as ovas virarem um formigueiro de filhotes) Olha só. Tudo isso era dela.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'A Bacia de Elaris amanhece igual a sempre: barrenta, larga, cheia de juncos. Só quem desceu sabe o que tem embaixo.' },
  ],
};

export const CENAS_DE_HC03: readonly CenaDaHistoria[] = [CABO, NOITE];
