import type { CenaDaHistoria } from '../tipos';

/**
 * HC-06 — O Gigante de Lama (`SEC_CONTRATOS.md`, aprovado em 29/11/2026). Cap. XII, só no Caminho das Aldeias ou no
 * Pântano de Nythara, antes da estrada escolhida (e, no Pântano, antes das Morvárias). Um gigante de lama acorda com as
 * rodas das carroças. Duas pistas (`hc06_clues`). Conter os condutores, descarregar ou
 * deixar. Atravessar a pé, à noite (`giant_crossed`, Laço +1, `eco_spared` +1), chamar Bram com as lanternas
 * (`giant_lanterns`, Laço +1, `eco_spared` +1) ou matá-lo (`giant_killed`, **luta na arena**, duas carroças perdidas).
 * Com a morte, as Morvárias dizem "Ele era nosso". Textos: **proposta, a confirmar**.
 */

const GIGANTE: CenaDaHistoria = {
  id: 'sec-hc06-gigante',
  titulo: 'O Gigante de Lama',
  capitulo: 12,
  ponto: 'estrada-alagada',
  missao: 'sec-hc-06',
  fundo: 'pantano',
  telas: [
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'caminho', igual: 'aldeias' }, vivo: 'bram' }, ir: 'bram' }], senao: 'guia' },
    { rotulo: 'bram', tipo: 'fala', quem: 'bram', texto: '(segurando as rédeas da primeira carroça) Para aí, {apelido:bram}. Ele acorda com roda de carroça. É o brejo se defendendo.' },
    { tipo: 'ir', ir: 'estrada' },
    { rotulo: 'guia', tipo: 'narracao', texto: 'O guia do pântano para a fila com o braço: "Ele acorda com roda de carroça. É o brejo se defendendo."' },
    { rotulo: 'estrada', tipo: 'narracao', texto: 'Uma poça do tamanho de uma praça engole a estrada. A primeira carroça afunda até o eixo. E a lama, em volta da roda, se mexe. Devagar, como quem se espreguiça.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'hc06_clues', n: 1 }] },
    { tipo: 'narracao', texto: 'Ela se levanta. Um gigante de lama, três vezes a altura de um homem, com juncos nas costas e dois olhos de água parada. Olha a carroça. Não olha você.' },
    { tipo: 'narracao', texto: 'Uma criança da caravana atravessa a poça descalça, para buscar uma galinha fugida. O gigante nem se vira. Só a roda o incomoda: o peso e o barulho.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'hc06_clues', n: 1 }, { tipo: 'verbete', id: 'gigante-de-lama' }] },
    {
      tipo: 'escolha',
      id: 'condutores',
      pergunta: 'Os condutores querem passar a ferro e fogo.',
      opcoes: [
        { id: 'a', texto: 'Segurá-los com palavras.', ir: 'conter' },
        { id: 'b', texto: 'Ajudar a descarregar as carroças.', ir: 'descarregar' },
        { id: 'c', texto: 'Deixar que tentem.', ir: 'tentar' },
      ],
    },
    { rotulo: 'conter', tipo: 'narracao', texto: '"Ele não quer vocês. Quer silêncio." Os condutores abaixam as tochas, resmungando. Ninguém avança.' },
    { tipo: 'ir', ir: 'decisao' },
    { rotulo: 'descarregar', tipo: 'narracao', texto: 'Você tira sacos e baús até o fim da tarde. As carroças ficam leves. O gigante continua de pé, mas já não se mexe.' },
    { tipo: 'ir', ir: 'decisao' },
    { rotulo: 'tentar', tipo: 'narracao', texto: 'Dois condutores chicoteiam os cavalos. O gigante abaixa um braço e a carroça da frente some na lama, com tudo dentro. Os homens saem nadando.' },
    {
      rotulo: 'decisao',
      tipo: 'escolha',
      id: 'gigante',
      importante: true,
      pergunta: 'Como passar pelo gigante?',
      opcoes: [
        { id: 'a', texto: 'Atravessar a pé, à noite, com as rodas enroladas em trapos, uma carroça vazia de cada vez.', efeitos: [{ tipo: 'flag', id: 'giant_crossed', valor: true }, { tipo: 'somar', id: 'eco_spared', n: 1 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'atravessar' },
        { id: 'b', texto: 'Chamar Bram, com as lanternas.', condicao: { vivo: 'bram', flag: { id: 'caminho', igual: 'aldeias' } }, efeitos: [{ tipo: 'flag', id: 'giant_lanterns', valor: true }, { tipo: 'somar', id: 'eco_spared', n: 1 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'lanternas' },
        { id: 'c', texto: 'Matar o gigante.', ir: 'matar' },
      ],
    },
    { rotulo: 'atravessar', tipo: 'narracao', texto: 'A noite inteira, descalço, puxando carroças de rodas embrulhadas. A lama é fria até a cintura. O gigante fica de pé no meio da poça, olhando a lua. Quando a última passa, ele afunda de novo, devagar.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'lanternas', tipo: 'narracao', texto: 'Bram acende as lanternas de Namar uma a uma e as deixa na beira da poça. O gigante se abaixa para olhar a luz, como uma criança diante de um fogo. A caravana passa por trás dele, em silêncio.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'matar', tipo: 'narracao', texto: 'Você entra na poça com a arma na mão. O gigante se vira para você pela primeira vez.' },
    { tipo: 'luta', id: 'gigante', inimigo: 'gigante-de-lama', texto: 'A lama se fecha em volta dos seus pés.', vitoria: 'Você acerta o meio dele, onde a lama é mais funda.', derrota: 'Ele te engole até a cintura. Os condutores puxam você com uma corda, e o gigante se desfaz sozinho, cansado de segurar.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'giant_killed', valor: true }] },
    { tipo: 'narracao', texto: 'Ele se desmancha de uma vez, como um barranco que cede. A poça fica rasa e marrom, cheia de juncos quebrados. Duas carroças ficaram no fundo, e três condutores mancam até a outra margem.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Do outro lado, o brejo fica quieto. Os sapos voltam a cantar antes de a caravana sumir na curva.' },
  ],
};

export const CENAS_DE_HC06: readonly CenaDaHistoria[] = [GIGANTE];
