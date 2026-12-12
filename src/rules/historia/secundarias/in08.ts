import type { CenaDaHistoria } from '../tipos';

/**
 * IN-08 — O Mapa Adulterado (`SEC_INVESTIGACOES.md`, aprovado em 29/11/2026). Nas duas rotas, só no Cap. VIII (fecha ao
 * começar o IX), em Eldraven. Três pistas (`in08_clues`): a rota que some, a data de impressão (que o cartógrafo
 * descarta como erro de cópia) e o selo da guilda. Entregar a cópia verdadeira só a Godric dá Saber +1 na Rota A
 * (o plano: "só conta na Rota A"). Eco no conselho da equipe do Cap. IX. Textos: **proposta, a confirmar**.
 */

const LOJA: CenaDaHistoria = {
  id: 'sec-in08-loja',
  titulo: 'Duas cópias',
  capitulo: 8,
  ponto: 'loja-do-cartografo',
  missao: 'sec-in-08',
  fundo: 'escritorio',
  telas: [
    { tipo: 'narracao', texto: 'A loja do cartógrafo cheira a cola de peixe e papel novo. Bastian Orme estende dois mapas iguais lado a lado no balcão.' },
    { tipo: 'fala', quem: 'cartografo', texto: 'Meu mapa mudou, {apelido:cartografo}. Eu não o mudei. (bate o dedo num e no outro) A mesma prancha, a mesma tinta. Olhe.' },
    {
      tipo: 'investigar',
      id: 'mapas',
      texto: 'Os dois mapas.',
      minimo: 1,
      pontos: [
        { id: 'rotas', rotulo: 'As rotas do leste', x: 70, y: 42, texto: 'No primeiro mapa, linhas tracejadas cruzam o leste: as rotas dos bichos que migram. No segundo, o leste está limpo, como se ninguém nunca tivesse passado ali.', efeitos: [{ tipo: 'somar', id: 'in08_clues', n: 1 }] },
        { id: 'data', rotulo: 'A data de impressão', x: 30, y: 72, texto: 'No canto de baixo, a data de impressão: as duas cópias têm um ano de diferença. Bastian dá de ombros: "Erro de cópia. Acontece."', efeitos: [{ tipo: 'somar', id: 'in08_clues', n: 1 }] },
        { id: 'tinta', rotulo: 'A tinta', x: 46, y: 30, texto: 'A mesma tinta sépia nos dois. Quem redesenhou sabia o que fazia.' },
      ],
    },
    { tipo: 'fala', quem: 'cartografo', texto: 'Quem imprime as cópias públicas é a prensa da Ida Fell, na praça. Eu só desenho a prancha.' },
  ],
};

const PRENSA: CenaDaHistoria = {
  id: 'sec-in08-prensa',
  titulo: 'A ordem de trabalho',
  capitulo: 8,
  ponto: 'prensa-de-eldraven',
  missao: 'sec-in-08',
  condicao: { vista: 'sec-in08-loja' },
  fundo: 'escritorio',
  telas: [
    { tipo: 'narracao', texto: 'A prensa ocupa metade da oficina. Ida Fell, de avental manchado, procura numa caixa de ordens de trabalho sem tirar o cachimbo da boca.' },
    { tipo: 'fala', quem: 'impressora', texto: 'Aqui. Um homem de terno cinza. Pagou em prata, pediu discrição e trouxe a prancha pronta. (vira o papel) Deixou o lacre na ordem. Eu nem olhei.' },
    { tipo: 'narracao', texto: 'No lacre de cera vermelha, o selo da guilda dos mercadores de Eldraven.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'in08_clues', n: 1 }] },
    {
      tipo: 'escolha',
      id: 'guilda',
      pergunta: 'O selo é da guilda.',
      opcoes: [
        { id: 'a', texto: 'Falar com a guilda e dizer o que viu.', ir: 'guilda' },
        { id: 'b', texto: 'Perguntar a Piers.', condicao: { vista: 'sec-in03-livro', ou: [{ flag: { id: 'piers_covered' } }, { flag: { id: 'piers_handed' } }] }, ir: 'piers' },
        { id: 'c', texto: 'Seguir sozinho.', ir: 'sozinho' },
      ],
    },
    { rotulo: 'guilda', tipo: 'narracao', texto: 'O mestre da guilda recebe você numa sala de cortinas pesadas e não nega nada. "Se as caravanas souberem que os bichos passam por ali, cancelam as rotas do leste. Metade da cidade vive dessas rotas. Um mapa limpo é uma cidade que come."' },
    { tipo: 'ir', ir: 'decidir' },
    { rotulo: 'piers', tipo: 'fala', quem: 'piers', texto: '(baixo, olhando para os lados) A guilda pagou. Eu estava na reunião. (encolhe os ombros) Medo de pânico, medo de prejuízo. Dá no mesmo, {apelido:piers}.' },
    { tipo: 'ir', ir: 'decidir' },
    { rotulo: 'sozinho', tipo: 'narracao', texto: 'Você segue o terno cinza por dois dias. Ele entra na sede da guilda pela porta dos fundos, sempre na mesma hora.' },
    {
      rotulo: 'decidir',
      tipo: 'escolha',
      id: 'mapa',
      importante: true,
      pergunta: 'O que fazer com o mapa?',
      opcoes: [
        { id: 'a', texto: 'Restaurar as rotas em todas as cópias públicas.', efeitos: [{ tipo: 'flag', id: 'map_restored', valor: true }, { tipo: 'relacao', npc: 'piers', n: -1 }], ir: 'restaurar' },
        { id: 'b', texto: 'Deixar a guilda esconder, para evitar o pânico.', efeitos: [{ tipo: 'flag', id: 'map_hidden', valor: true }], ir: 'esconder' },
        { id: 'c', texto: 'Entregar uma cópia verdadeira só a Godric, em segredo.', condicao: { rota: 'A', vivo: 'godric' }, efeitos: [{ tipo: 'flag', id: 'map_private', valor: true }, { tipo: 'tendencia', eixo: 'saber', n: 1 }], ir: 'godric' },
        { id: 'c-b', texto: 'Entregar uma cópia verdadeira só a Godric, em segredo.', condicao: { rota: 'B', vivo: 'godric' }, efeitos: [{ tipo: 'flag', id: 'map_private', valor: true }], ir: 'godric' },
      ],
    },
    { rotulo: 'restaurar', tipo: 'narracao', texto: 'Bastian redesenha a prancha com as rotas do leste e Ida imprime cem cópias de graça, por raiva. Em uma semana, a guilda cancela dois contratos com a prensa.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'esconder', tipo: 'narracao', texto: 'Você deixa o lacre onde estava. As cópias limpas continuam saindo da prensa. As caravanas continuam passando pelo leste.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'godric', tipo: 'narracao', texto: 'Bastian copia o mapa antigo à mão, de noite, com as rotas do leste inteiras. Você o leva enrolado dentro do casaco até a Estação.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Na prensa, Ida Fell guarda a ordem de trabalho do terno cinza numa gaveta separada. "Vai que alguém pergunta de novo."' },
  ],
};

export const CENAS_DE_IN08: readonly CenaDaHistoria[] = [LOJA, PRENSA];
