import type { CenaDaHistoria } from '../tipos';

/**
 * IN-06 — O Livro dos Depósitos (`SEC_INVESTIGACOES.md`, aprovado em 29/11/2026). Nas duas rotas, do regresso da serra ao
 * fim do Cap. IX; Piers vivo, com relação 10 ou mais, e já conhecido (IN-03 ou o mercador do Cap. IX). Três pistas
 * (`in06_clues`): grão, óleo e tochas para uma marcha; as tochas de um contrato eclesiástico; os depósitos na estrada de
 * Salgueira. A quem contar: Brenna (Poder +1), Alaric, o povo ou ninguém. Com Brenna, o alerta de Reth chega uma hora
 * antes no Cap. IX; Reth cai do mesmo jeito. Textos: **proposta, a confirmar**.
 */

const CONTRABANDISTA: CenaDaHistoria = {
  id: 'sec-in06-livro',
  titulo: 'O livro de contas',
  capitulo: 8,
  ponto: 'barraca-do-contrabandista',
  missao: 'sec-in-06',
  fundo: 'trigal',
  telas: [
    { tipo: 'narracao', texto: 'Na beira da fronteira, uma barraca de lona remendada, longe da estrada. Lá dentro, caixas sem marca e um homem que não se levanta.' },
    { tipo: 'fala', quem: 'contrabandista', texto: 'Corr Vasko. (empurra um livro grosso pela mesa) O gordo de Eldraven disse que você ia gostar. Olhe. Olhar é de graça, {apelido:contrabandista}.' },
    { tipo: 'narracao', texto: 'Colunas de números, siglas de intendência, datas. Você reconhece as medidas: sacas, barris, feixes. Grão, óleo e tochas. Para muita gente, andando muitos dias.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'in06_clues', n: 1 }] },
    { tipo: 'fala', quem: 'contrabandista', texto: '(fechando o livro com a mão em cima) Agora, levar custa. Mais do que você tem. (pausa) Ou um favor. Uma carta entregue, um nome esquecido.' },
    {
      tipo: 'escolha',
      id: 'preco',
      pergunta: 'Como conseguir o livro?',
      opcoes: [
        // E3 da revisão de 19/12/2026: o limite era 15, acima do máximo possível (13); 12 é de quem ajudou Piers (proposta)
        { id: 'a', texto: 'Pagar, com a ajuda de Piers.', condicao: { relacao: { npc: 'piers', minimo: 12 } }, efeitos: [{ tipo: 'relacao', npc: 'piers', n: 1 }], ir: 'pagar' },
        { id: 'b', texto: 'Aceitar o favor.', efeitos: [{ tipo: 'relacao', npc: 'contrabandista', n: 1 }], ir: 'favor' },
        { id: 'c', texto: 'Pegar o livro e sair.', efeitos: [{ tipo: 'relacao', npc: 'contrabandista', n: -2 }], ir: 'roubar' },
      ],
    },
    { rotulo: 'pagar', tipo: 'narracao', texto: 'Uma bolsa com o selo de Piers cai na mesa. Vasko conta as moedas duas vezes e empurra o livro de volta.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'favor', tipo: 'fala', quem: 'contrabandista', expressao: 'feliz', texto: '(estendendo uma carta lacrada) Para a viúva do ferreiro, em Trigalva. Sem ler. (sorri pela primeira vez) E você nunca esteve aqui.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'roubar', tipo: 'narracao', texto: 'Você põe o livro debaixo do braço. Vasko não se mexe. Só olha para você do jeito de quem guarda um rosto.' },
    { tipo: 'fala', quem: 'contrabandista', texto: '(baixo) Na fronteira, todo mundo volta um dia, {apelido:contrabandista}.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O livro pesa. Você não sabe ler as siglas. Piers sabe.' },
  ],
};

const LEITURA: CenaDaHistoria = {
  id: 'sec-in06-leitura',
  titulo: 'A leitura de Piers',
  capitulo: 8,
  ponto: 'banca-de-piers',
  missao: 'sec-in-06',
  condicao: { vista: 'sec-in06-livro' },
  fundo: 'cidade',
  telas: [
    { tipo: 'narracao', texto: 'Piers Tallowmere fecha a banca no meio da tarde, coisa que nunca faz, e abre o livro em cima das caixas de especiarias.' },
    { tipo: 'fala', quem: 'piers', texto: '(correndo o dedo pelas colunas) Tochas. Milhares. (para) Este selo aqui é de contrato eclesiástico. Quem fornece as tochas é gente de batina, {apelido:piers}. Não me pergunte mais que isso.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'in06_clues', n: 1 }] },
    { tipo: 'fala', quem: 'piers', texto: 'E os depósitos... (desenha pontos num papel, um atrás do outro) Ficam numa estrada só. (vira o papel para você) Todas as estradas levam a algum lugar. Esta leva a Salgueira.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'in06_clues', n: 1 }] },
    { tipo: 'narracao', texto: 'Você faz a conta com ele. A marcha, as datas, o grão. Duas semanas, mais ou menos. E ninguém do lado de cá sabe.' },
    {
      tipo: 'escolha',
      id: 'contar',
      importante: true,
      pergunta: 'A quem contar?',
      opcoes: [
        { id: 'a', texto: 'A Brenna, em Eldervar.', efeitos: [{ tipo: 'flag', id: 'depots_brenna', valor: true }, { tipo: 'tendencia', eixo: 'poder', n: 1 }], ir: 'brenna' },
        { id: 'b', texto: 'A Alaric, pelos canais da corte.', efeitos: [{ tipo: 'flag', id: 'depots_alaric', valor: true }], ir: 'alaric' },
        { id: 'c', texto: 'Ao povo, nas feiras.', efeitos: [{ tipo: 'flag', id: 'depots_rumor', valor: true }], ir: 'povo' },
        { id: 'd', texto: 'A ninguém. Guardar o livro.', efeitos: [{ tipo: 'flag', id: 'depots_kept', valor: true }], ir: 'ninguem' },
      ],
    },
    { rotulo: 'brenna', tipo: 'ramo', casos: [{ condicao: { rota: 'A' }, ir: 'brenna-a' }], senao: 'brenna-b' },
    { rotulo: 'brenna-a', tipo: 'narracao', texto: 'Brenna lê o livro em pé, sem se sentar. Depois chama dois capitães e manda dobrar os vigias da estrada norte.' },
    { tipo: 'ir', ir: 'brenna-fim' },
    { rotulo: 'brenna-b', tipo: 'narracao', texto: 'Você manda a cópia das contas por um cavaleiro de confiança. A resposta de Brenna vem em quatro dias, em duas linhas: "Recebido. Os vigias foram dobrados."' },
    { rotulo: 'brenna-fim', tipo: 'fala', quem: 'piers', texto: '(guardando o papel dos depósitos no bolso de dentro) Não vai impedir nada. (pausa) Mas talvez alguém acorde a tempo.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'alaric', tipo: 'narracao', texto: 'A carta vai para o paço com o selo de Godric. Passa por três secretários. Você nunca sabe se chegou à mesa do rei.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'povo', tipo: 'narracao', texto: 'Na feira de Eldraven, você conta a quem quiser ouvir. Em uma tarde, a história cresce: são dez mil soldados, são cem mil, são demônios. Duas famílias fecham a casa e vão para o sul. Uma briga começa por causa de um vizinho "do norte".' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'ninguem', tipo: 'narracao', texto: 'Você enrola o livro num pano e guarda no fundo da mochila. Piers olha para você muito tempo, e não pergunta por quê.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Lá fora, as caravanas do norte continuam sem chegar.' },
  ],
};

export const CENAS_DE_IN06: readonly CenaDaHistoria[] = [CONTRABANDISTA, LEITURA];
