import type { CenaDaHistoria } from '../tipos';

/**
 * IN-05 — A Aldeia que Parou de Falar (`SEC_INVESTIGACOES.md`, aprovado em 29/11/2026). Nas duas rotas, do regresso da
 * serra ao fim do Cap. IX; um carroceiro de Trigalva conta da aldeia ao norte. Quatro pistas (`in05_clues`): a menina
 * com lã no ouvido que ainda fala, a lã, quem dormiu longe da praça e o caderno do professor. Tapar os ouvidos com lã,
 * dizer os nomes a noite toda (com Nerys viva ou na Rota B; Laço +1), mandá-los para o sul ou nada. Edran reconhece o
 * silêncio no terreno vazio do Cap. IX. Textos: **proposta, a confirmar**.
 */

const ALDEIA: CenaDaHistoria = {
  id: 'sec-in05-aldeia',
  titulo: 'Quarenta virados para o norte',
  capitulo: 8,
  ponto: 'estrada-da-aldeia',
  missao: 'sec-in-05',
  fundo: 'vila',
  telas: [
    { tipo: 'fala', quem: 'carroceiro', texto: 'Tad Rook, {apelido:carroceiro}. Levo farinha para a aldeia de cima toda semana. (engole seco) Desta vez ninguém veio buscar. Estavam todos lá. De pé. Calados.' },
    { tipo: 'narracao', texto: 'A aldeia fica a meia manhã ao norte de Trigalva. Na praça, quarenta pessoas de pé, viradas para o norte. Respiram. Piscam. Não respondem.' },
    { tipo: 'narracao', texto: 'Uma mulher segura uma panela de sopa fria. Um velho tem a enxada no ombro. Ninguém caiu, ninguém se machucou. Só pararam.' },
    {
      tipo: 'investigar',
      id: 'aldeia',
      texto: 'A aldeia.',
      minimo: 3,
      pontos: [
        { id: 'menina', rotulo: 'A menina', x: 24, y: 64, texto: 'Uma menina de uns sete anos puxa a sua manga. "Eles estão escutando", ela diz. "Eu não, porque eu tenho lã." É a única que fala.', efeitos: [{ tipo: 'somar', id: 'in05_clues', n: 1 }] },
        { id: 'la', rotulo: 'A lã', x: 40, y: 40, texto: 'Mira tem lã de ovelha enfiada nos dois ouvidos, por causa de uma dor de ouvido. A mãe pôs há uma semana. A mãe está ali, virada para o norte.', efeitos: [{ tipo: 'somar', id: 'in05_clues', n: 1 }] },
        { id: 'casas', rotulo: 'As casas de fora', x: 70, y: 70, texto: 'Na casa do moleiro, longe da praça, um homem ainda murmura umas palavras soltas. Quem dormiu fora, na noite em que começou, ficou com um pouco mais de voz.', efeitos: [{ tipo: 'somar', id: 'in05_clues', n: 1 }] },
        { id: 'caderno', rotulo: 'A escola', x: 82, y: 32, texto: 'Na mesa do professor, um caderno de lições. A última página, em letra tremida: "O som começou quando os pássaros pararam. Ninguém mais ouve. Eu ainda ouço. É baixo. Vem do norte."', efeitos: [{ tipo: 'somar', id: 'in05_clues', n: 1 }] },
      ],
    },
    { tipo: 'fala', quem: 'menina-da-la', texto: '(apontando o homem de óculos na frente de todos) Aquele é o Mestre Aldous. Ele foi o último. Ele ficou escrevendo até de noite.' },
    { tipo: 'narracao', texto: 'O professor está virado para o norte como os outros. Os dedos ainda sujos de tinta.' },
  ],
};

const NOITE: CenaDaHistoria = {
  id: 'sec-in05-noite',
  titulo: 'A noite na aldeia muda',
  capitulo: 8,
  ponto: 'estrada-da-aldeia',
  missao: 'sec-in-05',
  condicao: { vista: 'sec-in05-aldeia' },
  fundo: 'vila',
  telas: [
    { tipo: 'narracao', texto: 'Anoitece. Ninguém na praça se mexe para acender uma vela. Você acende por eles.' },
    { tipo: 'narracao', texto: 'Por um momento, no silêncio, você também ouve. Uma coisa baixa, contínua, longe. Como alguém chamando de muito longe.' },
    {
      tipo: 'escolha',
      id: 'aldeia',
      importante: true,
      pergunta: 'O que fazer pela aldeia?',
      opcoes: [
        { id: 'a', texto: 'Tapar os ouvidos de todos com lã.', efeitos: [{ tipo: 'flag', id: 'in05_wool', valor: true }], ir: 'la' },
        { id: 'b', texto: 'Dizer o nome de cada um, a noite toda, como em Namar.', condicao: { ou: [{ vivo: 'nerys' }, { rota: 'B' }] }, efeitos: [{ tipo: 'flag', id: 'in05_names', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'nomes' },
        { id: 'c', texto: 'Levá-los para o sul, para longe do som.', efeitos: [{ tipo: 'flag', id: 'in05_move', valor: true }], ir: 'sul' },
        { id: 'd', texto: 'Não há o que fazer. Ir embora.', ir: 'nada' },
      ],
    },
    { rotulo: 'la', tipo: 'narracao', texto: 'Você e Mira passam a noite tosquiando as ovelhas do redil e enchendo ouvidos. De manhã, a mulher da panela pisca, olha a sopa fria e começa a chorar.' },
    { tipo: 'fala', quem: 'menina-da-la', texto: '(abraçada na mãe, que ainda não fala direito) Eu disse que funcionava. Eu disse.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'nomes', tipo: 'narracao', texto: 'Mira sabe o nome de todos. Você repete cada um, três vezes, devagar, de rosto em rosto. A noite inteira, até a garganta arder.' },
    { tipo: 'narracao', texto: 'No quadragésimo nome, quando o céu clareia, o professor vira a cabeça. "Aldous", ele diz, rouco. "É o meu."' },
    { tipo: 'fala', quem: 'professor', texto: '(com a voz de quem acorda de uma febre) O som continua lá. (pausa) Mas agora tem uma coisa mais alta. O meu nome.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'sul', tipo: 'narracao', texto: 'Você e Tad Rook levam a aldeia na carroça, de dez em dez, até Trigalva. A cada légua para o sul, alguém fala uma palavra a mais.' },
    { tipo: 'fala', quem: 'carroceiro', texto: '(estalando as rédeas) Farinha eu levo para cima. Gente eu trago para baixo. (pausa) Hoje foi gente.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'nada', tipo: 'narracao', texto: 'Você deixa a vela acesa e vai embora antes de amanhecer. Mira acena da praça, a única que se mexe.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O som não para. Quem sabe ouvir, ouve: baixo, contínuo, vindo do norte.' },
  ],
};

export const CENAS_DE_IN05: readonly CenaDaHistoria[] = [ALDEIA, NOITE];
