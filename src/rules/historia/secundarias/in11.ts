import type { CenaDaHistoria } from '../tipos';

/**
 * IN-11 — O Dragão Caído (`SEC_INVESTIGACOES.md`, aprovado em 29/11/2026). Só com `dragon_shot` (o dragão atingido na
 * ponte do Cap. IX), dos Caps. IX a XI, nas colinas além da Ponte de Avelorn; Thalvar vivo. Duas pistas (`in11_clues`):
 * o dragão ainda respira; o caçador e o mercador de escamas vendem para a Igreja e o Império. Contar a Thalvar o que
 * houve na ponte. Curar (Laço +1), dar o fim de misericórdia ou deixá-lo com Thalvar. Ecoa nos vigias do Cap. XII.
 * Textos: **proposta, a confirmar**.
 */

const SULCO: CenaDaHistoria = {
  id: 'sec-in11-sulco',
  titulo: 'O sulco na colina',
  capitulo: 9,
  ponto: 'colina-do-dragao',
  missao: 'sec-in-11',
  fundo: 'colina',
  telas: [
    { tipo: 'narracao', texto: 'Além da ponte, nas colinas, um sulco de duzentos passos rasga o capim até a terra preta. Escamas do tamanho de escudos espalhadas pelo caminho. Fumaça.' },
    { tipo: 'narracao', texto: 'No fim do sulco, o dragão. Deitado de lado, a asa quebrada por cima do corpo como uma tenda caída. O peito sobe. Devagar. Desce.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'in11_clues', n: 1 }] },
    { tipo: 'narracao', texto: 'Dois homens já estão ali. Um com um arco e uma faca de esfolar; outro com uma carroça e sacos de couro, arrancando escamas soltas.' },
    { tipo: 'fala', quem: 'mercador-de-escamas', expressao: 'feliz', texto: 'Simeon Gilt, comerciante. (sem parar de trabalhar) Escama de dragão ancestral, {apelido:mercador-de-escamas}. A Igreja paga em ouro para os relicários. O Império paga em prata para as couraças. (sorri) Tem para todo mundo.' },
    { tipo: 'fala', quem: 'cacador-de-escamas', texto: 'Rolf Harrow. (passando a faca na pedra) Quando ele parar de respirar, o couro sai inteiro. A gente espera.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'in11_clues', n: 1 }] },
    {
      tipo: 'escolha',
      id: 'visitantes',
      pergunta: 'Os dois homens esperam.',
      opcoes: [
        { id: 'a', texto: 'Expulsá-los.', efeitos: [{ tipo: 'relacao', npc: 'thalvar', n: 1 }], ir: 'expulsar' },
        { id: 'b', texto: 'Negociar uma parte das escamas.', ir: 'negociar' },
        { id: 'c', texto: 'Ignorá-los.', ir: 'ignorar' },
      ],
    },
    { rotulo: 'expulsar', tipo: 'narracao', texto: 'Você não precisa dizer muito. Rolf guarda a faca, Simeon joga os sacos na carroça. Vão embora pela estrada, olhando para trás.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'negociar', tipo: 'narracao', texto: 'Simeon põe três escamas na sua mão, como quem paga pedágio. Pesam como pedra e estão mornas.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'ignorar', tipo: 'narracao', texto: 'Você passa por eles sem dizer nada. As facas continuam trabalhando atrás de você.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'No alto da colina, alguém vem correndo. Thalvar.' },
  ],
};

const DRAGAO: CenaDaHistoria = {
  id: 'sec-in11-dragao',
  titulo: 'O dragão caído',
  capitulo: 9,
  ponto: 'colina-do-dragao',
  missao: 'sec-in-11',
  condicao: { vista: 'sec-in11-sulco' },
  fundo: 'colina',
  telas: [
    { tipo: 'narracao', texto: 'Thalvar se ajoelha junto da cabeça do dragão e põe a mão aberta no focinho. Fica assim muito tempo. Depois olha as escamas arrancadas, os rastros da carroça.' },
    { tipo: 'fala', quem: 'thalvar', texto: '(sem levantar) Ele ia para o norte vigiar. Como os outros. (pausa) O que aconteceu na ponte?' },
    {
      tipo: 'escolha',
      id: 'ponte',
      pergunta: 'Thalvar espera.',
      opcoes: [
        { id: 'a', texto: 'Contar a verdade: foi atingido da ponte.', efeitos: [{ tipo: 'relacao', npc: 'thalvar', n: 2 }], ir: 'verdade' },
        { id: 'b', texto: 'Calar.', ir: 'calar' },
        { id: 'c', texto: 'Dizer que foram os soldados da autoridade.', condicao: { flag: { id: 'ponte', igual: 'autoridade' } }, ir: 'autoridade' },
      ],
    },
    { rotulo: 'verdade', tipo: 'fala', quem: 'thalvar', texto: '(fechando os olhos) Obrigado por não me contar uma história. (pausa) O meu povo conta histórias demais.' },
    { tipo: 'ir', ir: 'decisao' },
    { rotulo: 'calar', tipo: 'narracao', texto: 'Você não diz nada. Thalvar entende o silêncio do jeito que quiser. Não pergunta de novo.' },
    { tipo: 'ir', ir: 'decisao' },
    { rotulo: 'autoridade', tipo: 'fala', quem: 'thalvar', expressao: 'raiva', texto: '(cuspindo no capim) Homens com estandarte. Sempre os homens com estandarte.' },
    { rotulo: 'decisao', tipo: 'narracao', texto: 'O dragão abre um olho dourado, embaçado, e olha para vocês dois. Respira, chiando.' },
    {
      tipo: 'escolha',
      id: 'dragao',
      importante: true,
      pergunta: 'O que fazer pelo dragão?',
      opcoes: [
        { id: 'a', texto: 'Ajudar Thalvar a tratar dele, com o que houver.', efeitos: [{ tipo: 'flag', id: 'dragon_healed', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }, { tipo: 'relacao', npc: 'thalvar', n: 1 }], ir: 'curar' },
        { id: 'b', texto: 'Dar a ele um fim sem dor.', efeitos: [{ tipo: 'flag', id: 'dragon_mercy', valor: true }], ir: 'misericordia' },
        { id: 'c', texto: 'Deixá-lo com Thalvar e partir.', efeitos: [{ tipo: 'flag', id: 'dragon_left', valor: true }], ir: 'deixar' },
      ],
    },
    { rotulo: 'curar', tipo: 'narracao', texto: 'Três dias de lama, água do riacho e unguento de Nerys aos baldes. Vocês arrancam a ponta da flecha com uma corda e uma árvore. O dragão grita uma vez, e depois dorme.' },
    { tipo: 'narracao', texto: 'No quarto dia, ele se levanta. Fraco. Mas de pé, com a asa enfaixada em lona de carroça.' },
    { tipo: 'fala', quem: 'thalvar', texto: '(encostado no flanco dele, rindo de cansaço) Ele vai voar de novo. Devagar. (pausa) Vai chegar ao norte atrasado, como todo velho.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'misericordia', tipo: 'narracao', texto: 'Thalvar segura a cabeça do dragão no colo. Você faz o que precisa ser feito, rápido e certo. O peito sobe uma vez mais, e não desce.' },
    { tipo: 'narracao', texto: 'Thalvar não diz nada. Fica ali, com a mão no focinho, até escurecer.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'deixar', tipo: 'fala', quem: 'thalvar', texto: '(sem olhar para você) Vai. Isso é coisa do meu povo. (pausa) Eu fico com ele.' },
    { tipo: 'narracao', texto: 'Do alto da colina, você olha para trás uma vez. Thalvar está sentado ao lado do dragão, os dois do mesmo tamanho na distância.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O sulco na colina vai ficar ali por anos, até o capim crescer de novo por cima.' },
  ],
};

export const CENAS_DE_IN11: readonly CenaDaHistoria[] = [SULCO, DRAGAO];
