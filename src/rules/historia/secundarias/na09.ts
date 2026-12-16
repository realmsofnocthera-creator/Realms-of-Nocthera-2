import type { CenaDaHistoria } from '../tipos';

/**
 * NA-09 — O Jogo de Dados com a Morte (`SEC_NARRATIVAS_2.md`, aprovado em 29/11/2026). Nas duas rotas, do regresso da
 * serra ao fim do Cap. IX; Odo vivo e ≥ 14 (o valor inicial dele: pode ser o primeiro encontro). Folclore sem
 * sobrenatural confirmado: os dados são pesados, e só a última frase do mascarado fica em aberto. Sem tendência e sem
 * ecos. Textos: **proposta, a confirmar**.
 */

const PRIMO: CenaDaHistoria = {
  id: 'sec-na09-primo',
  titulo: 'Três anos',
  capitulo: 8,
  ponto: 'balsa-de-elaris',
  missao: 'sec-na-09',
  fundo: 'rio',
  telas: [
    { tipo: 'narracao', texto: 'Odo espera você na ponta da balsa, de chapéu na mão, com a vergonha de quem vai pedir.' },
    { tipo: 'fala', quem: 'odo', texto: 'É meu primo, {apelido:odo}. Não sei se é lenda ou febre. Mas ele acredita, e está se deixando morrer de acreditar.' },
    { tipo: 'narracao', texto: 'Na cabana de palafita, um rapaz de uns vinte e cinco anos, magro, suado, olhando o teto.' },
    { tipo: 'fala', quem: 'primo-de-odo', expressao: 'feliz', texto: 'Eu perdi. (ri, sem graça) A Morte joga limpo. Na noite sem lua, no cais de tábua. Quem ganha leva um ano. Eu apostei três.' },
    { tipo: 'fala', quem: 'odo', texto: '(baixo) A lenda dos cais. Na noite sem lua a Morte joga dados com quem está desesperado. Ele devia dinheiro para meio mundo.' },
    { tipo: 'narracao', texto: 'A próxima noite sem lua é amanhã.' },
  ],
};

const CAIS: CenaDaHistoria = {
  id: 'sec-na09-cais',
  titulo: 'A noite sem lua',
  capitulo: 8,
  ponto: 'cais-dos-dados',
  missao: 'sec-na-09',
  condicao: { vista: 'sec-na09-primo' },
  fundo: 'lanternas',
  telas: [
    { tipo: 'narracao', texto: 'No cais de tábua, quatro lanternas e uma mesa de caixote. Atrás dela, uma figura de capa com uma máscara de caveira feita de cera. Três apostadores esperam a vez, sem se olhar.' },
    { tipo: 'fala', quem: 'mascarado', texto: '(voz rouca, educada) Um freguês novo. Sente-se. Aqui todo mundo paga pouco, no começo.' },
    {
      tipo: 'escolha',
      id: 'abordagem',
      pergunta: 'Como chegar ao jogo?',
      opcoes: [
        { id: 'a', texto: 'Observar o jogo sem se meter.', ir: 'observar' },
        { id: 'b', texto: 'Jogar uma partida.', ir: 'jogar' },
        { id: 'c', texto: 'Falar com os outros apostadores.', ir: 'falar' },
      ],
    },
    { rotulo: 'observar', tipo: 'narracao', texto: 'Uma hora no escuro. Os dados do mascarado caem no seis quatro vezes em cinco. Quando ele os recolhe, o dedo mindinho fica sempre por baixo de um deles. São pesados.' },
    { tipo: 'ir', ir: 'partida' },
    { rotulo: 'jogar', tipo: 'narracao', texto: 'Você joga com os seus dados, de osso, comprados no mercado. Ele perde duas e, sem pressa, muda de jogo: "Agora jogamos com os meus."' },
    { tipo: 'ir', ir: 'partida' },
    { rotulo: 'falar', tipo: 'narracao', texto: 'Três apostadores, três dívidas. Uma mulher deve um ano; um velho, dois. Todos pagam em moeda e em medo. Ninguém viu a Morte perder.' },
    {
      rotulo: 'partida',
      tipo: 'escolha',
      id: 'partida',
      importante: true,
      pergunta: 'O mascarado sacode os dados na mão.',
      opcoes: [
        { id: 'a', texto: 'Expor os dados pesados diante dos apostadores.', efeitos: [{ tipo: 'flag', id: 'dice_exposed', valor: true }, { tipo: 'relacao', npc: 'odo', n: 2 }], ir: 'expor' },
        { id: 'b', texto: 'Ganhar a partida com dados limpos.', efeitos: [{ tipo: 'flag', id: 'dice_won', valor: true }, { tipo: 'relacao', npc: 'odo', n: 1 }], ir: 'ganhar' },
        { id: 'c', texto: 'Pagar as dívidas e deixar o mascarado ir.', efeitos: [{ tipo: 'flag', id: 'dice_paid', valor: true }, { tipo: 'relacao', npc: 'odo', n: 1 }], ir: 'pagar' },
      ],
    },
    { rotulo: 'expor', tipo: 'narracao', texto: 'Você quebra um dado no canto do caixote. Dentro, uma bolinha de chumbo. Os apostadores se levantam ao mesmo tempo. Na confusão, o mascarado some no escuro e deixa a máscara de cera na mesa.' },
    { tipo: 'narracao', texto: 'As dívidas somem com ele. Ninguém sabe mais quem devia quanto.' },
    { tipo: 'ir', ir: 'manha' },
    { rotulo: 'ganhar', tipo: 'narracao', texto: 'Você exige jogar com dados de osso, os seus, e ganha três de cinco. O mascarado empurra para você umas moedas e um caderno de dívidas amarrado com barbante. O nome do primo está na quarta página.' },
    { tipo: 'ir', ir: 'manha' },
    { rotulo: 'pagar', tipo: 'narracao', texto: 'Você paga, em coroas, o que o primo e os outros três devem. Leva quase tudo o que o grupo guardava. O mascarado conta as moedas devagar e risca os nomes um a um.' },
    { rotulo: 'manha', tipo: 'narracao', texto: 'Na manhã seguinte, o primo de Odo pede sopa. Depois pede mais.' },
    { tipo: 'fala', quem: 'primo-de-odo', expressao: 'medo', texto: '(sentado na cama, ainda pálido) Ganhei de volta? (ninguém responde) Tá. Não preciso saber.' },
    { tipo: 'narracao', texto: 'Na beira do cais, antes de sumir rio abaixo, a figura de capa para e fala sem se virar.' },
    { tipo: 'fala', quem: 'mascarado', texto: 'Eu só vendia o que já estava contado.' },
    { tipo: 'narracao', texto: 'O que isso quer dizer, ninguém sabe.' },
  ],
};

export const CENAS_DE_NA09: readonly CenaDaHistoria[] = [PRIMO, CAIS];
