import type { CenaDaHistoria } from '../tipos';

/**
 * IN-10 — A Caravana Sem Condutor (`SEC_INVESTIGACOES.md`, aprovado em 29/11/2026). Nas duas rotas, no Cap. XII, em
 * qualquer das quatro estradas do norte, até o Portão de Neve. Doze carroças, vinte animais e ninguém. Três pistas
 * (`in10_clues`: as xícaras quentes, as pegadas para o norte sem bagagem, a lanterna acesa). O livro de contas com trinta
 * e um nomes: copiar (`caravan_names`, Laço +1), levar ou deixar. A caravana: provisões (`caravan_supplies`), seguir a
 * trilha (`caravan_followed`), queimar (`caravan_burned`) ou deixar (`caravan_left`). Ecos na congregação do Cap. XIII.
 * Textos: **proposta, a confirmar**.
 */

const CARAVANA: CenaDaHistoria = {
  id: 'sec-in10-caravana',
  titulo: 'A Caravana Sem Condutor',
  capitulo: 12,
  ponto: 'caravana-abandonada',
  missao: 'sec-in-10',
  fundo: 'caravana',
  telas: [
    { tipo: 'narracao', texto: 'Na beira da estrada, doze carroças em fila, os animais ainda amarrados, comendo o capim. Nenhum condutor. Nenhum passageiro. Nenhum grito, nenhum sangue.' },
    {
      tipo: 'investigar',
      id: 'carrocas',
      texto: 'As carroças.',
      minimo: 2,
      pontos: [
        { id: 'xicaras', rotulo: 'As xícaras', x: 30, y: 66, texto: 'Numa tábua, seis xícaras de lata com chá pela metade. Você encosta o dedo: ainda estão mornas.', efeitos: [{ tipo: 'somar', id: 'in10_clues', n: 1 }] },
        { id: 'pegadas', rotulo: 'As pegadas', x: 74, y: 78, texto: 'Pegadas de muita gente, adultos e crianças, saindo das carroças em linha reta para o norte. Nenhuma marca de mala arrastada. Foram de mãos vazias.', efeitos: [{ tipo: 'somar', id: 'in10_clues', n: 1 }] },
        { id: 'arreios', rotulo: 'Os arreios', x: 54, y: 40, texto: 'Os nós dos arreios estão bem feitos, de quem pretendia voltar logo. Os cavalos têm água no balde.' },
      ],
    },
    { tipo: 'narracao', texto: 'Na boleia da primeira carroça, o livro de contas do caravaneiro. Passagens pagas, pesos, paradas. E uma lista: trinta e um nomes de passageiros.' },
    {
      tipo: 'escolha',
      id: 'livro',
      pergunta: 'O livro de contas.',
      opcoes: [
        { id: 'a', texto: 'Copiar os trinta e um nomes.', efeitos: [{ tipo: 'flag', id: 'caravan_names', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'copiar' },
        { id: 'b', texto: 'Levar o livro.', ir: 'levar' },
        { id: 'c', texto: 'Deixá-lo onde está.', ir: 'lanterna' },
      ],
    },
    { rotulo: 'copiar', tipo: 'narracao', texto: 'Você copia nome por nome, sentado na boleia. Ulla, Bertram, os gêmeos Haas. Uma Marta com duas filhas.' },
    { tipo: 'ir', ir: 'lanterna' },
    { rotulo: 'levar', tipo: 'narracao', texto: 'Você enfia o livro na bolsa. Pesa pouco. Os nomes vão junto, sem você ter lido nenhum.' },
    { rotulo: 'lanterna', tipo: 'narracao', texto: 'Pendurada na primeira carroça, uma lanterna acesa em pleno dia. Embaixo dela, riscados na tábua com a ponta de uma faca, nomes. Os primeiros fundos, os últimos tortos, como de quem já não conseguia segurar a faca.' },
    { tipo: 'narracao', texto: 'Alguém ficou para trás chamando os outros, um por um. E foi o último a ir.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'in10_clues', n: 1 }] },
    {
      tipo: 'escolha',
      id: 'caravana',
      importante: true,
      pergunta: 'O que fazer com a caravana?',
      opcoes: [
        { id: 'a', texto: 'Tomar os animais e os mantimentos para a sua gente.', efeitos: [{ tipo: 'flag', id: 'caravan_supplies', valor: true }], ir: 'provisoes' },
        { id: 'b', texto: 'Seguir a trilha e tentar alcançá-los.', efeitos: [{ tipo: 'flag', id: 'caravan_followed', valor: true }], ir: 'seguir' },
        { id: 'c', texto: 'Queimar tudo, para ninguém usar.', efeitos: [{ tipo: 'flag', id: 'caravan_burned', valor: true }], ir: 'queimar' },
        { id: 'd', texto: 'Deixar como está, com a lanterna acesa.', efeitos: [{ tipo: 'flag', id: 'caravan_left', valor: true }], ir: 'deixar' },
      ],
    },
    { rotulo: 'provisoes', tipo: 'narracao', texto: 'Você solta os animais das carroças e leva os sacos. Os cavalos vêm atrás sem resistir, contentes de ter para onde ir.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'seguir', tipo: 'narracao', texto: 'Um dia inteiro atrás das pegadas, na neve que começa. Ao entardecer, você os vê ao longe: uma fila de gente andando para o norte, sem pressa, sem olhar para trás. Longe demais para alcançar hoje. Mas agora você sabe o caminho.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'queimar', tipo: 'narracao', texto: 'As carroças queimam devagar, a lona primeiro. Os animais, soltos, fogem para o sul. A lanterna cai no fogo e some nele.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'deixar', tipo: 'narracao', texto: 'Você não toca em nada. A lanterna continua acesa na primeira carroça, para o caso de alguém voltar.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O vento vem do norte, e traz um som que você conhece. Não é sino. Não é voz. É as duas coisas.' },
  ],
};

export const CENAS_DE_IN10: readonly CenaDaHistoria[] = [CARAVANA];
