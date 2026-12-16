import type { CenaDaHistoria } from '../tipos';

/**
 * PE-12 — Os Papéis de Zofia (`SEC_PERSONAGEM_2.md`, aprovado em 29/11/2026). Nas duas rotas, do Dia da Brasa até a
 * cena do Marechal (Cap. XI); Zofia viva e com a ordem do Cap. X. Ela guarda as cópias das ordens imperiais num celeiro
 * de Arvend: quatorze povoados, o selo de Severan e a nota das tochas. Entregar a Konrad (Poder +1), levar ao Sul (Laço
 * +1), queimar ou guardar (`zofia_papers`). Par com IN-09: só os papéis guardados servem de prova escrita lá. Konrad
 * os lê antes da cena do Marechal. Proposta: Konrad não prende Zofia (ela precisa ir à cena do Marechal). Textos:
 * **proposta, a confirmar**.
 */

const CELEIRO: CenaDaHistoria = {
  id: 'sec-pe12-celeiro',
  titulo: 'Os papéis de Zofia',
  capitulo: 10,
  ponto: 'celeiro-abandonado',
  missao: 'sec-pe-12',
  fundo: 'celeiro',
  telas: [
    { tipo: 'narracao', texto: 'Num celeiro abandonado de Arvend, Zofia dorme sentada, encostada num fardo de feno, em cima de uma pilha de papéis amarrados com cordão de bota.' },
    { tipo: 'fala', quem: 'zofia', texto: '(acorda de uma vez, a mão no punhal; reconhece você e solta) Civil. (empurra a pilha com o pé) Eu não posso ficar com isto.' },
    { tipo: 'narracao', texto: 'A mão direita dela está enrolada num pano sujo. Queimada até o pulso.' },
    { tipo: 'fala', quem: 'zofia', texto: 'Arranquei uma ordem do fogo, na noite em que saí. (pausa) As outras eu copiei antes. Uma por uma, de madrugada, na tenda do intendente.' },
    { tipo: 'narracao', texto: 'Você desamarra o cordão. Quatorze povoados, em colunas. Datas, homens, carroças, barris de óleo. No pé de cada folha, o selo de Severan.' },
    { tipo: 'narracao', texto: 'Uma nota de rodapé, em letra miúda, repetida em todas: "Clérigos acompanham; tochas fornecidas pela Igreja."' },
    { tipo: 'narracao', texto: 'Na oitava linha da primeira folha: Salgueira. Quarenta casas. Uma escola.' },
    { tipo: 'fala', quem: 'zofia', texto: '(olhando a própria letra) Eu escrevi os números. (a voz falha só uma vez) Eu escrevi.' },
    {
      tipo: 'escolha',
      id: 'papeis',
      importante: true,
      pergunta: 'O que fazer com os papéis?',
      opcoes: [
        {
          id: 'a',
          texto: 'Mandá-los a Konrad, sob bandeira branca, pelas mãos dela.',
          efeitos: [{ tipo: 'flag', id: 'zofia_papers', valor: 'konrad' }, { tipo: 'tendencia', eixo: 'poder', n: 1 }, { tipo: 'relacao', npc: 'konrad', n: 1 }],
          ir: 'konrad',
        },
        {
          id: 'b',
          texto: 'Levá-los a Alaric e Brenna, como prova de guerra.',
          efeitos: [{ tipo: 'flag', id: 'zofia_papers', valor: 'south' }, { tipo: 'tendencia', eixo: 'laco', n: 1 }, { tipo: 'relacao', npc: 'brenna', n: 1 }, { tipo: 'somar', id: 'south_ready', n: 1 }],
          ir: 'sul',
        },
        { id: 'c', texto: 'Queimá-los.', efeitos: [{ tipo: 'flag', id: 'zofia_papers', valor: 'burned' }, { tipo: 'relacao', npc: 'zofia', n: 2 }], ir: 'queimar' },
        { id: 'd', texto: 'Guardá-los e decidir depois.', efeitos: [{ tipo: 'flag', id: 'zofia_papers', valor: 'kept' }], ir: 'guardar' },
      ],
    },
    { rotulo: 'konrad', tipo: 'narracao', texto: 'Zofia parte de madrugada, sozinha, com um lenço branco amarrado na lança e os papéis dentro da túnica.' },
    { tipo: 'narracao', texto: 'Volta no fim do dia seguinte. Desce do cavalo devagar, como quem não acredita que desceu.' },
    { tipo: 'fala', quem: 'zofia', texto: 'Ele leu. Tudo. Na minha frente. (pausa) Não me prendeu. (pausa) Ainda.' },
    { tipo: 'ir', ir: 'despedida' },
    { rotulo: 'sul', tipo: 'narracao', texto: 'Brenna lê as folhas em pé, na tenda de guerra, e vai passando uma por uma para Alaric sem dizer nada. Na oitava linha, ela para.' },
    { tipo: 'fala', quem: 'brenna', texto: '(baixinho) Quarenta casas. (mais alto, para os oficiais) Copiem. Uma cópia para cada guarnição do Sul. Hoje.' },
    { tipo: 'ir', ir: 'despedida' },
    { rotulo: 'queimar', tipo: 'narracao', texto: 'O cordão pega primeiro. Depois as folhas, de baixo para cima, com o selo de Severan derretendo em gotas vermelhas.' },
    { tipo: 'narracao', texto: 'Zofia olha o fogo até o fim. Pela primeira vez desde que chegou, ela respira fundo.' },
    { tipo: 'fala', quem: 'zofia', texto: 'Agora ninguém tem prova de nada. (quase ri) Nem eu.' },
    { tipo: 'ir', ir: 'despedida' },
    { rotulo: 'guardar', tipo: 'narracao', texto: 'Você amarra os papéis de novo e os põe no fundo da sua bolsa. Pesam mais do que deviam.' },
    { tipo: 'fala', quem: 'zofia', expressao: 'feliz', texto: '(aliviada e envergonhada de estar aliviada) Então agora são seus. (pausa) Cuidado com quem você mostra.' },
    {
      rotulo: 'despedida',
      tipo: 'fala',
      quem: 'zofia',
      texto: '(tirando um toco de lápis do bolso) Uma pergunta, civil. Se eu fosse você, o que eu seria?',
    },
    {
      tipo: 'escolha',
      id: 'resposta',
      pergunta: 'Zofia espera, com o lápis no papel.',
      opcoes: [
        { id: 'a', texto: '"Alguém que copiou os números para que alguém os lesse."', efeitos: [{ tipo: 'relacao', npc: 'zofia', n: 1 }], ir: 'anota' },
        { id: 'b', texto: '"Viva."', ir: 'anota' },
        { id: 'c', texto: '"Não sei."', ir: 'anota' },
      ],
    },
    { rotulo: 'anota', tipo: 'narracao', texto: 'Ela escreve a sua resposta num canto da folha, sem ler o que escreveu, dobra o papel e o guarda junto do peito.' },
  ],
};

export const CENAS_DE_PE12: readonly CenaDaHistoria[] = [CELEIRO];
