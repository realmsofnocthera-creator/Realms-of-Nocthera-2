import type { CenaDaHistoria } from '../tipos';

/**
 * EX-01 — O Observatório da Era de Ouro (`SEC_EXPLORACAO.md`, aprovado em 29/11/2026). Exploração: um caminho com três
 * formas de passar e três descobertas (`ex01_found`). Textos da implementação: **proposta, a confirmar**.
 */

const SUBIDA: CenaDaHistoria = {
  id: 'sec-ex01-subida',
  titulo: 'A torre na hera',
  capitulo: 4,
  ponto: 'torre-esquecida',
  missao: 'sec-ex-01',
  fundo: 'torre',
  telas: [
    { tipo: 'ramo', casos: [{ condicao: { vivo: 'wren' }, ir: 'wren' }], senao: 'dunstan' },
    { rotulo: 'wren', tipo: 'fala', quem: 'wren', texto: 'Tem uma torre que ninguém sobe, {apelido:wren}. O telhado tem uma árvore dentro. Eu sei o caminho. A mamãe só deixa se o Dunstan for junto.' },
    { tipo: 'ir', ir: 'trilha' },
    { rotulo: 'dunstan', tipo: 'fala', quem: 'dunstan', texto: 'Tem uma torre que ninguém sobe, {apelido:dunstan}. O telhado tem uma árvore dentro. Eu levo você até a trilha.' },
    { rotulo: 'trilha', tipo: 'narracao', texto: 'Um dia de caminhada, com Dunstan resmungando atrás. A torre aparece de repente entre os troncos, inteira coberta de hera, mais velha do que qualquer pedra da Estação.' },
    { tipo: 'narracao', texto: 'A porta não tem tranca. Lá dentro, a escada em caracol sobe na penumbra, e metade dos degraus de madeira apodreceu.' },
    {
      tipo: 'escolha',
      id: 'caminho',
      pergunta: 'Como subir?',
      opcoes: [
        { id: 'a', texto: 'Pela escada podre, depressa.', ir: 'escada' },
        { id: 'b', texto: 'Por fora, agarrado à hera.', ir: 'hera' },
        { id: 'c', texto: 'Pedir a Dunstan que segure uma corda.', efeitos: [{ tipo: 'relacao', npc: 'dunstan', n: 1 }], ir: 'corda' },
      ],
    },
    { rotulo: 'escada', tipo: 'narracao', texto: 'Três degraus cedem debaixo de você. Na queda, o cantil se abre e a água se perde no escuro. Você sobe o resto apoiado na parede, com o braço ralado, mas chega antes do meio-dia.' },
    { tipo: 'ir', ir: 'sala' },
    { rotulo: 'hera', tipo: 'narracao', texto: 'A hera aguenta o seu peso, folha por folha. Leva a tarde inteira. Quando você entra pela janela do alto, o sol já está baixo.' },
    { tipo: 'ir', ir: 'sala' },
    { rotulo: 'corda', tipo: 'narracao', texto: 'Dunstan amarra a corda numa viga e a segura com as duas mãos, resmungando que já não tem idade para isso. Você sobe sem pressa e sem susto.' },
    { tipo: 'fala', quem: 'dunstan', texto: '(lá de baixo) Se cair, cai em cima de mim. Já é alguma coisa.' },
    { rotulo: 'sala', tipo: 'narracao', texto: 'No alto, uma sala redonda. Uma árvore atravessou o telhado e cresce no meio dela. Ao lado do tronco, uma luneta de latão e uma mesa de pedra.' },
    {
      tipo: 'investigar',
      id: 'lentes',
      texto: 'A sala das lentes.',
      minimo: 1,
      pontos: [
        { id: 'luneta', rotulo: 'Luneta', x: 34, y: 44, texto: 'A lente está rachada, mas a luneta ainda aponta para o céu do norte. A poeira em volta foi limpa há pouco: alguém olhou por ela, e não faz muito tempo.', efeitos: [{ tipo: 'somar', id: 'ex01_found', n: 1 }] },
        { id: 'mesa', rotulo: 'Mesa de pedra', x: 66, y: 62, texto: 'Doze marcas talhadas em círculo no tampo. Algumas foram tão tocadas que a pedra ficou lisa.' },
      ],
    },
    { tipo: 'narracao', texto: 'Atrás da árvore, uma porta baixa leva a uma segunda sala. Escurece. Você decide voltar com a luz da manhã.' },
  ],
};

const DIARIO: CenaDaHistoria = {
  id: 'sec-ex01-diario',
  titulo: 'O diário do vigia',
  capitulo: 4,
  ponto: 'torre-esquecida',
  missao: 'sec-ex-01',
  condicao: { vista: 'sec-ex01-subida' },
  fundo: 'torre',
  telas: [
    { tipo: 'narracao', texto: 'A segunda sala é menor, sem janela. Na parede, um disco de pedra do tamanho de uma roda de carroça. Embaixo dele, uma estante com um único caderno de couro.' },
    {
      tipo: 'investigar',
      id: 'disco',
      texto: 'O mapa do céu.',
      minimo: 1,
      pontos: [
        { id: 'disco', rotulo: 'Disco entalhado', x: 50, y: 34, texto: 'Doze folhas em volta de uma árvore, e ao pé de cada folha uma marca. Não é um mapa de estrelas. Quem fez isto contava outra coisa, uma por uma, e vigiava.', efeitos: [{ tipo: 'somar', id: 'ex01_found', n: 1 }] },
        { id: 'riscada', rotulo: 'A folha riscada', x: 70, y: 22, texto: 'Uma das doze folhas foi riscada com a ponta de um prego, com força, muitas vezes. O risco é mais novo que o entalhe.' },
      ],
    },
    { tipo: 'narracao', texto: 'O caderno está escrito numa língua antiga. Você reconhece poucas palavras. As últimas linhas, numa letra mais nova e trêmula, estão na língua comum de antigamente.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex01_found', n: 1 }] },
    { tipo: 'narracao', texto: '"O céu parou de responder. Continuo a olhar."' },
    {
      tipo: 'escolha',
      id: 'diario',
      importante: true,
      pergunta: 'O que fazer com o diário?',
      opcoes: [
        { id: 'a', texto: 'Levá-lo a Godric e a Vesemir, para que o traduzam.', efeitos: [{ tipo: 'flag', id: 'observatory_diary', valor: true }, { tipo: 'tendencia', eixo: 'saber', n: 1 }], ir: 'levar' },
        { id: 'b', texto: 'Copiar as páginas e deixar o original no lugar.', efeitos: [{ tipo: 'tendencia', eixo: 'saber', n: 1 }], ir: 'copiar' },
        { id: 'c', texto: 'Deixá-lo como está.', ir: 'deixar' },
      ],
    },
    { rotulo: 'levar', tipo: 'narracao', texto: 'Você embrulha o caderno no casaco. Na descida, ele pesa mais do que devia para um livro tão fino.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'copiar', tipo: 'narracao', texto: 'Você passa a manhã copiando letra por letra, sem entender quase nada. Quando termina, devolve o caderno à estante, do jeito que estava.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'deixar', tipo: 'narracao', texto: 'Você fecha o caderno e o devolve à estante. Alguém continua olhando o céu daqui. Não é você quem vai tirar isso dele.' },
    { rotulo: 'fim', tipo: 'efeito', efeitos: [{ tipo: 'verbete', id: 'observatorio' }] },
    { tipo: 'narracao', texto: 'Antes de descer, você olha pela luneta rachada. Só o céu do norte, limpo e parado.' },
  ],
};

export const CENAS_DE_EX01: readonly CenaDaHistoria[] = [SUBIDA, DIARIO];
