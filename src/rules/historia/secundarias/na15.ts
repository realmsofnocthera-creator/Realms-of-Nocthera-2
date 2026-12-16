import type { CenaDaHistoria } from '../tipos';

/**
 * NA-15 — A Estalagem dos Nomes Trocados (`SEC_NARRATIVAS_2.md`, aprovado em 29/11/2026). Nas duas rotas, no Cap. XII,
 * em qualquer das quatro estradas do norte, até o Portão de Neve. Hilde Brask, a estalajadeira, dá apelido a todos na
 * porta e guarda os nomes de verdade a lápis no livro. Ouvir uma história a fundo (Laço +1), um pouco de cada ou ler o
 * livro (ela se ofende). Assinar com um nome que lhe deram (`inn_name`), deixar a linha em branco (`inn_blank`) ou
 * deixar que ela escolha (`inn_chosen`). Eco no epílogo. Textos: **proposta, a confirmar**.
 */

const ESTALAGEM: CenaDaHistoria = {
  id: 'sec-na15-estalagem',
  titulo: 'A Estalagem dos Nomes Trocados',
  capitulo: 12,
  ponto: 'estalagem-do-norte',
  missao: 'sec-na-15',
  fundo: 'estalagem',
  telas: [
    { tipo: 'narracao', texto: 'Uma estalagem de pedra no meio da estrada, com fumaça na chaminé e uma placa sem nome. Na porta, uma mulher de uns cinquenta anos olha você de cima a baixo antes de deixar entrar.' },
    { tipo: 'fala', quem: 'estalajadeira', texto: 'Aqui ninguém diz o nome na porta. Você vai ser... (pensa) Neve. Serve? (aponta um livro grosso no balcão, trancado) Quem foge troca de nome. Aqui, quem quiser, deixa o de verdade.' },
    { tipo: 'narracao', texto: 'O livro tem fechadura de latão. Na capa de dentro, ela explica, estão os nomes verdadeiros, a lápis. "Para o caso de alguém precisar ser chamado de volta."' },
    { tipo: 'narracao', texto: 'Na sala, perto do fogo: uma mulher que trocou de nome com a irmã morta, um desertor imperial que ainda dobra o cobertor como no quartel e um ferreiro que finge ser viúvo.' },
    {
      tipo: 'escolha',
      id: 'historias',
      pergunta: 'Os hóspedes.',
      opcoes: [
        { id: 'a', texto: 'Sentar com a mulher e ouvir a história dela até o fim.', efeitos: [{ tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'irma' },
        { id: 'b', texto: 'Ouvir um pouco de cada um.', ir: 'cada' },
        { id: 'c', texto: 'Abrir o livro quando ninguém estiver olhando.', efeitos: [{ tipo: 'relacao', npc: 'estalajadeira', n: -2 }], ir: 'livro' },
      ],
    },
    { rotulo: 'irma', tipo: 'narracao', texto: 'A irmã se chamava Greta e era a corajosa das duas. Quando morreu, ela pegou o nome, "para alguém continuar sendo corajosa". Ainda não sabe se está conseguindo. Você diz que sim.' },
    { tipo: 'ir', ir: 'assinatura' },
    { rotulo: 'cada', tipo: 'narracao', texto: 'O desertor fala da última marcha. O ferreiro, da mulher que, na verdade, o deixou e está viva em Valdren. A mulher só sorri e diz que a história dela é comprida demais para uma noite.' },
    { tipo: 'ir', ir: 'assinatura' },
    { rotulo: 'livro', tipo: 'narracao', texto: 'Você força a fechadura com a ponta da faca. Cinco nomes verdadeiros, a lápis. Quando levanta os olhos, a estalajadeira está na porta da cozinha.' },
    { tipo: 'fala', quem: 'estalajadeira', texto: '(sem levantar a voz) Isso não era seu. (pega o livro da sua mão) Mesmo assim você tem que assinar. Todo mundo assina.' },
    {
      rotulo: 'assinatura',
      tipo: 'escolha',
      id: 'assinar',
      importante: true,
      pergunta: 'A sua linha no livro.',
      opcoes: [
        { id: 'a', texto: 'Assinar com um dos nomes que lhe deram.', efeitos: [{ tipo: 'flag', id: 'inn_name', valor: true }], ir: 'nome' },
        { id: 'b', texto: 'Deixar a linha em branco.', efeitos: [{ tipo: 'flag', id: 'inn_blank', valor: true }], ir: 'branco' },
        { id: 'c', texto: 'Pedir que ela escolha.', efeitos: [{ tipo: 'flag', id: 'inn_chosen', valor: true }], ir: 'ela' },
      ],
    },
    { rotulo: 'nome', tipo: 'narracao', texto: 'Quieto. Parceiro. Pé-Leve. Guardião. Você escolhe um e escreve devagar, com a letra que tiver. Ela lê, assente e não comenta.' },
    { tipo: 'ir', ir: 'manha' },
    { rotulo: 'branco', tipo: 'fala', quem: 'estalajadeira', texto: '(olhando a linha vazia) Também vale. (fecha o livro) Tem gente que chega aqui sem nenhum e vai embora com um. Tem gente que é o contrário.' },
    { tipo: 'ir', ir: 'manha' },
    { rotulo: 'ela', tipo: 'narracao', texto: 'Ela pensa um pouco, escreve alguma coisa a lápis e fecha o livro antes que você veja. "Quando precisar, eu chamo."' },
    { rotulo: 'manha', tipo: 'narracao', texto: 'De manhã, no balcão, alguém deixou um papel dobrado com um nome e uma data. A estalajadeira o guarda dentro do livro sem ler, e tranca.' },
  ],
};

export const CENAS_DE_NA15: readonly CenaDaHistoria[] = [ESTALAGEM];
