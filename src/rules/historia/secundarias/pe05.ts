import type { CenaDaHistoria } from '../tipos';

/**
 * PE-05 — A Irmã Sem Túmulo (`SEC_PERSONAGEM_1.md`, aprovado em 29/11/2026: Danka tinha oito anos, caiu de um muro de
 * moinho, está no Campo dos Sem-Pedra de Eldraven e o chamava de "Vesi"). Nas duas rotas, no regresso da serra até o
 * fim do Cap. IX, com Vesemir vivo e ≥ 20. É uma missão de luto: nada nela aponta para o que acontece no Cap. XIII.
 * Ecos no Cap. XI (o pássaro de madeira) e no Cap. XIII (com `danka_named`, Vesemir resiste sozinho). Textos:
 * **proposta, a confirmar**.
 */

const PEDIDO: CenaDaHistoria = {
  id: 'sec-pe05-pedido',
  titulo: 'O pássaro de madeira',
  capitulo: 8,
  ponto: 'sala-da-cria',
  missao: 'sec-pe-05',
  fundo: 'sala-da-cria',
  telas: [
    { tipo: 'narracao', texto: 'Vesemir está na sala da cria, sentado no chão, de costas para o corpo ressecado. Tem nas mãos um pássaro de madeira, pequeno, gasto nas asas.' },
    { tipo: 'fala', quem: 'vesemir', texto: 'Minha irmã. Danka. Tinha oito anos. (vira o pássaro) Isso é o que sobrou dela. Eu nunca soube onde a enterraram.' },
    { tipo: 'fala', quem: 'vesemir', texto: '(pela primeira vez, olha direto para você) Quero saber onde ela está. Não preciso que você fale. Preciso de alguém que veja.' },
    { tipo: 'narracao', texto: 'No caminho para Eldraven, ele anda calado meio dia inteiro.' },
    {
      tipo: 'escolha',
      id: 'viagem',
      pergunta: 'A estrada é longa.',
      opcoes: [
        { id: 'a', texto: 'Perguntar como ela era.', efeitos: [{ tipo: 'relacao', npc: 'vesemir', n: 2 }], ir: 'como' },
        { id: 'b', texto: 'Ficar calado.', efeitos: [{ tipo: 'relacao', npc: 'vesemir', n: 1 }], ir: 'calado' },
        { id: 'c', texto: 'Perguntar o que aconteceu.', ir: 'aconteceu' },
      ],
    },
    { rotulo: 'como', tipo: 'fala', quem: 'vesemir', expressao: 'feliz', texto: '(demora, e então quase sorri) Barulhenta. Subia em tudo. Dava nome a todos os pássaros do moinho, e os nomes eram horríveis. (pausa) Esse aqui se chama Batata.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'calado', tipo: 'narracao', texto: 'Vocês andam lado a lado sem dizer nada. Na hora do almoço, ele divide o pão em dois sem perguntar se você quer.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'aconteceu', tipo: 'narracao', texto: 'Ele para de andar. O silêncio dura tanto que você acha que ele não vai responder. Ele não responde. Volta a andar.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Ao entardecer, as torres de Eldraven aparecem na encruzilhada.' },
  ],
};

const REGISTRO: CenaDaHistoria = {
  id: 'sec-pe05-registro',
  titulo: 'O livro da paróquia',
  capitulo: 8,
  ponto: 'registro-da-paroquia',
  missao: 'sec-pe-05',
  condicao: { vista: 'sec-pe05-pedido' },
  fundo: 'escritorio',
  telas: [
    { tipo: 'narracao', texto: 'O registro da paróquia é uma sala baixa, de livros grossos em fileiras. O escrivão tem os dedos manchados de tinta até a segunda falange.' },
    { tipo: 'fala', quem: 'escrivao', texto: 'Danka. Oito anos. (corre o dedo pela coluna) Aqui. "Sepultada no Campo dos Sem-Pedra." (fecha o livro devagar) Quem paga pedra, tem nome, {apelido:escrivao}. A família não pagou.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'danka_grave', valor: true }] },
    { tipo: 'narracao', texto: 'Vesemir não se mexe. O escrivão pigarreia e olha para você.' },
    {
      tipo: 'escolha',
      id: 'pedra',
      pergunta: 'Uma pedra custa o que você ganha num mês.',
      opcoes: [
        { id: 'a', texto: 'Pagar a pedra.', efeitos: [{ tipo: 'flag', id: 'danka_stone', valor: 'pago' }, { tipo: 'relacao', npc: 'vesemir', n: 2 }], ir: 'pagar' },
        { id: 'b', texto: '"Ele mesmo pode esculpir."', efeitos: [{ tipo: 'flag', id: 'danka_stone', valor: 'esculpido' }, { tipo: 'relacao', npc: 'vesemir', n: 1 }], ir: 'esculpir' },
        { id: 'c', texto: 'Não fazer nada.', efeitos: [{ tipo: 'flag', id: 'danka_stone', valor: 'nada' }, { tipo: 'relacao', npc: 'vesemir', n: -1 }], ir: 'nada' },
      ],
    },
    { rotulo: 'pagar', tipo: 'narracao', texto: 'Você conta as moedas na mesa. O escrivão anota o nome num livro novo, com cuidado, e sopra a tinta. Vesemir olha o nome secar.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'esculpir', tipo: 'narracao', texto: 'O escrivão aponta um pedreiro na rua de trás que vende pedra bruta. Vesemir compra uma do tamanho de um pão e passa a noite com uma faca e um prego.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'nada', tipo: 'fala', quem: 'vesemir', texto: '(seco) Sem pedra, então. Como sempre foi.' },
    { rotulo: 'fim', tipo: 'fala', quem: 'escrivao', texto: 'As fileiras não têm marca. Eu conto pelos passos. Amanhã de manhã, se quiserem.' },
  ],
};

const CAMPO: CenaDaHistoria = {
  id: 'sec-pe05-campo',
  titulo: 'O Campo dos Sem-Pedra',
  capitulo: 8,
  ponto: 'campo-dos-sem-pedra',
  missao: 'sec-pe-05',
  condicao: { vista: 'sec-pe05-registro' },
  fundo: 'campo',
  telas: [
    { tipo: 'narracao', texto: 'Um pasto sem marcos. Montes baixos de terra, cobertos de capim, todos iguais. O escrivão anda contando passos em voz baixa e para no meio da sétima fileira.' },
    { tipo: 'narracao', texto: 'Vesemir se ajoelha. Fica muito tempo assim. Depois fala, para a terra.' },
    { tipo: 'fala', quem: 'vesemir', expressao: 'choro', texto: 'Ela subiu no muro do moinho. Eu estava segurando a mão dela. Eu disse que ia te segurar. (a voz quebra) Ela me chamava de Vesi.' },
    { tipo: 'fala', quem: 'vesemir', texto: '(sem se virar) Não diga nada. Por favor.' },
    {
      tipo: 'escolha',
      id: 'nome',
      pergunta: 'Vesemir está ajoelhado na sétima fileira.',
      opcoes: [
        { id: 'a', texto: 'Ficar calado ao lado dele.', efeitos: [{ tipo: 'relacao', npc: 'vesemir', n: 2 }], ir: 'calado' },
        { id: 'b', texto: 'Pedir que ele diga o nome dela.', efeitos: [{ tipo: 'relacao', npc: 'vesemir', n: 1 }], ir: 'pedir' },
        { id: 'c', texto: '"Ela entenderia."', efeitos: [{ tipo: 'relacao', npc: 'vesemir', n: 1 }], ir: 'entenderia' },
      ],
    },
    { rotulo: 'calado', tipo: 'narracao', texto: 'Você se senta no capim ao lado dele. O sol anda. Um longo tempo depois, ele diz em voz alta, uma vez, firme: "Danka."' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'danka_named', valor: true }] },
    { tipo: 'ir', ir: 'pedra' },
    { rotulo: 'pedir', tipo: 'narracao', texto: 'Ele treme. Abre a boca duas vezes. Na terceira, sai: "Danka." E depois, mais baixo: "Danka."' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'danka_named', valor: true }] },
    { tipo: 'ir', ir: 'pedra' },
    { rotulo: 'entenderia', tipo: 'narracao', texto: 'Ele faz que sim. Tenta dizer o nome e não consegue. Só aperta o pássaro de madeira até os nós dos dedos ficarem brancos.' },
    { rotulo: 'pedra', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'danka_stone', igual: 'pago' } }, ir: 'pago' }, { condicao: { flag: { id: 'danka_stone', igual: 'esculpido' } }, ir: 'esculpido' }], senao: 'volta' },
    { rotulo: 'pago', tipo: 'narracao', texto: 'O pedreiro chega com a pedra numa carroça de mão. Lisa, cinza, com o nome em letras fundas. Agora há uma marca na sétima fileira.' },
    { tipo: 'ir', ir: 'volta' },
    { rotulo: 'esculpido', tipo: 'narracao', texto: 'Ele planta a pedra pequena na terra. As letras são tortas e fundas demais. Em cima delas, ele riscou um pássaro.' },
    { rotulo: 'volta', tipo: 'narracao', texto: 'O pássaro de madeira volta com ele no bolso do casaco. Em Salgueira, Wren o olha da cerca sem pedir nada. Pela primeira vez, Vesemir não se esquiva: acena de volta.' },
  ],
};

export const CENAS_DE_PE05: readonly CenaDaHistoria[] = [PEDIDO, REGISTRO, CAMPO];
