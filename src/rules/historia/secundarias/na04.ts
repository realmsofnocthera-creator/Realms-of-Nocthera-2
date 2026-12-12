import type { CenaDaHistoria } from '../tipos';

/**
 * NA-04 — A Herdeira do Moinho (`SEC_NARRATIVAS_1.md`, aprovado em 29/11/2026). Trigalva, nas duas rotas, Caps. IV–VI.
 * Dois irmãos e um moinho, sem vilão. Eco no Cap. XI: o moinho de pé ou queimado, conforme quem ficou. A ligação com
 * PE-09 (sugestão do documento) fica de fora até o Yuri aprovar. Textos: **proposta, a confirmar**.
 */

const MOINHO: CenaDaHistoria = {
  id: 'sec-na04-moinho',
  titulo: 'O moinho parado',
  capitulo: 4,
  ponto: 'moinho-de-trigalva',
  missao: 'sec-na-04',
  fundo: 'moinho',
  telas: [
    { tipo: 'narracao', texto: 'Você chega a Trigalva com um saco de grão para moer e acha o moinho parado, as pás presas com uma corda. Lá dentro, dois irmãos gritam um com o outro por cima das mós.' },
    { tipo: 'fala', quem: 'moleiro', texto: '(o mais velho, coberto de farinha) O pai disse: o moinho é de quem ficar. Eu fiquei. Vinte anos eu fiquei.' },
    { tipo: 'fala', quem: 'irma-do-moleiro', texto: '(com um livro de contas apertado no peito) E eu fiquei também, Bertil. Do lado de cá do balcão, fazendo as contas que você não sabe fazer.' },
    { tipo: 'narracao', texto: 'Os dois param ao ver você. Um forasteiro: alguém que não é de nenhum lado. Os dois pedem, quase ao mesmo tempo, que você escute.' },
    {
      tipo: 'escolha',
      id: 'ouvir',
      pergunta: 'Quem você ouve primeiro?',
      opcoes: [
        { id: 'a', texto: 'A irmã.', efeitos: [{ tipo: 'relacao', npc: 'irma-do-moleiro', n: 1 }], ir: 'irma' },
        { id: 'b', texto: 'O irmão.', efeitos: [{ tipo: 'relacao', npc: 'moleiro', n: 1 }], ir: 'irmao' },
        { id: 'c', texto: 'Os dois juntos.', efeitos: [{ tipo: 'relacao', npc: 'moleiro', n: 1 }, { tipo: 'relacao', npc: 'irma-do-moleiro', n: 1 }], ir: 'juntos' },
      ],
    },
    { rotulo: 'irma', tipo: 'fala', quem: 'irma-do-moleiro', texto: 'Quero vender a minha parte e ir para o litoral. Um navio sai na primavera. Eu juntei quase tudo.' },
    { tipo: 'fala', quem: 'irma-do-moleiro', texto: '(mais baixo) Ele acha que eu estou abandonando o pai. O pai morreu, Bertil.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'irmao', tipo: 'fala', quem: 'moleiro', texto: 'Ela quer vender para um estranho de Eldervar. Um homem que nunca pôs a mão numa mó.' },
    { tipo: 'fala', quem: 'moleiro', texto: '(passando o dedo na pedra) O pai trocou esta mó com as próprias mãos. Eu tinha doze anos e segurava a corda.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'juntos', tipo: 'narracao', texto: 'Você manda os dois sentarem. Dura pouco: na terceira frase, ela fala do navio, ele fala do pai, e a briga recomeça mais alta que antes.' },
    { tipo: 'narracao', texto: 'Mas agora você ouviu os dois ao mesmo tempo, e eles sabem disso.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Nenhum dos dois é cruel. O pai morreu sem deixar nada escrito além de uma frase, e cada um entendeu a frase de um jeito.' },
  ],
};

const MESA: CenaDaHistoria = {
  id: 'sec-na04-mesa',
  titulo: 'A mesa do pai',
  capitulo: 4,
  ponto: 'moinho-de-trigalva',
  missao: 'sec-na-04',
  condicao: { vista: 'sec-na04-moinho' },
  fundo: 'moinho',
  telas: [
    { tipo: 'narracao', texto: 'No dia seguinte, você volta para buscar a farinha. O moinho está quieto, e os dois irmãos trabalham sem se olhar.' },
    {
      tipo: 'investigar',
      id: 'segredos',
      texto: 'O que cada um não diz.',
      minimo: 2,
      pontos: [
        { id: 'livro', rotulo: 'O livro de contas', x: 30, y: 54, texto: 'As contas estão em dia, na letra dela. Na última página, uma coluna à parte: moedas guardadas, mês a mês, e uma palavra no alto: "navio".' },
        { id: 'mos', rotulo: 'As mós', x: 70, y: 60, texto: 'Bertil passa o dedo nos números do livro como quem lê. O livro está de cabeça para baixo. Ele não sabe ler números, e sem ela o moinho não paga o imposto de um ano.' },
      ],
    },
    { tipo: 'narracao', texto: 'Ele precisa dela. Ela precisa ir.' },
    {
      tipo: 'escolha',
      id: 'moinho',
      importante: true,
      pergunta: 'O que você propõe aos dois?',
      opcoes: [
        { id: 'a', texto: 'Ele compra a parte dela em prestações; ela parte com o primeiro pagamento.', efeitos: [{ tipo: 'flag', id: 'mill_buyout', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'compra' },
        { id: 'b', texto: 'Ela fica um ano e então decide, sem culpa; ele aprende a ler o livro.', efeitos: [{ tipo: 'flag', id: 'mill_year', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'ano' },
        { id: 'c', texto: 'Ficar do lado dela: que venda e parta.', efeitos: [{ tipo: 'flag', id: 'mill_sold', valor: true }], ir: 'venda' },
        { id: 'd', texto: 'Ficar do lado dele: o moinho é de quem fica.', efeitos: [{ tipo: 'flag', id: 'mill_stay', valor: true }], ir: 'dever' },
      ],
    },
    { rotulo: 'compra', tipo: 'narracao', texto: 'Os dois reclamam do preço, e é assim que você sabe que está justo. Ele vai pagar por anos; ela vai partir com menos do que queria.' },
    { tipo: 'ir', ir: 'mesa' },
    { rotulo: 'ano', tipo: 'narracao', texto: 'Um ano. Ela tira o lápis de trás da orelha e escreve um número na margem do livro, devagar, para ele ver. "Este é o quatro. Parece uma cadeira virada."' },
    { tipo: 'ir', ir: 'mesa' },
    { rotulo: 'dever', tipo: 'narracao', texto: 'Ela fecha o livro devagar. "Então eu fico." E fica. Mas não olha mais para o irmão quando fala.' },
    { tipo: 'ir', ir: 'mesa' },
    { rotulo: 'venda', tipo: 'narracao', texto: 'Ela assina a venda com um homem de Eldervar na semana seguinte e parte para o litoral. Bertil fica em Trigalva, moendo no moinho dos outros.' },
    { tipo: 'narracao', texto: 'Na última noite, a mesa do pai fica com uma cadeira só. Bertil peneira farinha sozinho até tarde.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'mesa', tipo: 'narracao', texto: 'Na última noite, os dois sentam à mesa do pai: ela com o livro aberto, ele com uma peneira de farinha no colo. Não conversam muito. Mas sentam.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Lá fora, as pás voltam a girar.' },
  ],
};

export const CENAS_DE_NA04: readonly CenaDaHistoria[] = [MOINHO, MESA];
