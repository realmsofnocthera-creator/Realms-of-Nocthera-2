import type { CenaDaHistoria } from '../tipos';

/**
 * EX-10 — A Última Torre de Sinais (`SEC_EXPLORACAO.md`, aprovado). Nas duas rotas, no Cap. XIII, só na Estrada
 * Imperial, até a pira. A torre final da cadeia de sinais que começava em Reth; o sinaleiro (FIG-29) ainda está lá:
 * "Eu mandei o aviso. Ninguém respondeu." Descobertas `ex10_found` (0 a 3). Levar o sinaleiro à coluna (`tower_kept`),
 * o livro ao Norte, a Cassian (`tower_north`), ao Sul (`tower_south`) ou deixar tudo. Eco na última subida.
 * A resposta de Valdren termina ilegível: quem leva a prova decide. Textos: **proposta, a confirmar**.
 */

const TORRE: CenaDaHistoria = {
  id: 'sec-ex10-torre',
  titulo: 'A Última Torre de Sinais',
  capitulo: 13,
  ponto: 'torre-de-sinais',
  missao: 'sec-ex-10',
  fundo: 'sinais',
  telas: [
    { tipo: 'fala', quem: 'cassian', texto: '(apontando com o queixo) Posto da Grande Caça. Deveria ter fogo aceso.' },
    { tipo: 'narracao', texto: 'Uma torre de pedra na beira da crista, com o farol apagado no alto. A escada de fora está coberta de gelo liso.' },
    {
      tipo: 'escolha',
      id: 'entrada',
      pergunta: 'Como entrar?',
      opcoes: [
        { id: 'a', texto: 'Subir direto pela escada gelada.', ir: 'escada' },
        { id: 'b', texto: 'Rodear a torre e entrar pelo porão.', ir: 'porao' },
        { id: 'c', texto: 'Pedir a um soldado da coluna que abra a porta.', ir: 'soldado' },
      ],
    },
    { rotulo: 'escada', tipo: 'narracao', texto: 'Você sobe de quatro, cravando a faca entre as pedras. No alto, uma porta encostada e um cheiro de fumaça velha.' },
    { tipo: 'ir', ir: 'sinaleiro' },
    { rotulo: 'porao', tipo: 'narracao', texto: 'O porão guarda lenha, óleo de farol e um barril de carne salgada pela metade. Alguém tem comido aqui, pouco, todo dia.' },
    { tipo: 'ir', ir: 'sinaleiro' },
    { rotulo: 'soldado', tipo: 'narracao', texto: 'O soldado bate na porta com o punho e diz o nome do regimento. De dentro, depois de muito tempo, alguém tira a tranca.' },
    { rotulo: 'sinaleiro', tipo: 'narracao', texto: 'Lá em cima, sentado junto ao farol apagado, um homem de uns trinta anos, enrolado em dois cobertores. As mãos estão azuis.' },
    { tipo: 'fala', quem: 'sinaleiro', texto: 'Eu mandei o aviso. (olha para você como se você fosse a resposta) Ninguém respondeu.' },
    { tipo: 'narracao', texto: 'Ele era o último da cadeia de torres. Tudo o que Reth mandava para o Norte passava por este farol.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex10_found', n: 1 }, { tipo: 'verbete', id: 'ultimo-sinal-de-reth' }] },
    { tipo: 'narracao', texto: 'Ele empurra para você o livro de sinais: colunas de traços, a hora, a torre de origem. A última linha que veio de Reth está sublinhada duas vezes.' },
    { tipo: 'narracao', texto: '"Cruzaram. Não são tropas de fronteira. Trazem clérigos."' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex10_found', n: 1 }] },
    { tipo: 'narracao', texto: 'Embaixo, a resposta de Valdren. Uma linha só. A tinta escorreu com a umidade, e não dá para ler. A data é de nove dias depois.' },
    { tipo: 'fala', quem: 'sinaleiro', texto: 'Nove dias. Quando chegou, Reth já não acendia mais. Eu fiquei acendendo para ninguém até acabar o óleo.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex10_found', n: 1 }] },
    {
      tipo: 'escolha',
      id: 'torre',
      importante: true,
      pergunta: 'O sinaleiro e o livro.',
      opcoes: [
        { id: 'a', texto: 'Dizer que não foi culpa dele e levá-lo com a coluna.', efeitos: [{ tipo: 'flag', id: 'tower_kept', valor: true }, { tipo: 'relacao', npc: 'sinaleiro', n: 2 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'kept' },
        { id: 'b', texto: 'Levar o livro a Cassian, como prova.', efeitos: [{ tipo: 'flag', id: 'tower_north', valor: true }, { tipo: 'tendencia', eixo: 'poder', n: 1 }], ir: 'norte' },
        { id: 'c', texto: 'Guardar o livro para o Sul, para Alaric ou Brenna.', efeitos: [{ tipo: 'flag', id: 'tower_south', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'sul' },
        { id: 'd', texto: 'Deixar tudo como está.', ir: 'deixar' },
      ],
    },
    { rotulo: 'kept', tipo: 'fala', quem: 'guardiao', texto: 'O aviso chegou. Quem não respondeu foi o outro lado. Vem com a gente.' },
    { tipo: 'narracao', texto: 'Ele demora a levantar. Quando levanta, dobra o cobertor como no quartel e desce a escada atrás de você, devagar, sem olhar o farol.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'norte', tipo: 'narracao', texto: 'À noite, você põe o livro aberto na mesa de Cassian. Ele lê a última linha de Reth muito tempo. Depois lê a de Valdren, que não se lê.' },
    { tipo: 'fala', quem: 'cassian', texto: '(fechando o livro) Fica comigo. Alguém em Valdren vai ter que explicar nove dias.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'sul', tipo: 'narracao', texto: 'Você embrulha o livro em couro e o guarda no fundo da mochila. Se houver um Sul depois disto, alguém lá vai precisar saber que o aviso existiu.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'deixar', tipo: 'narracao', texto: 'Você deixa o livro no colo dele e desce. Da trilha, olhando para trás, vê que ele acendeu o farol de novo, com o último óleo.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O Norte não respondeu. Agora você sabe a voz de quem perguntou.' },
  ],
};

export const CENAS_DE_EX10: readonly CenaDaHistoria[] = [TORRE];
