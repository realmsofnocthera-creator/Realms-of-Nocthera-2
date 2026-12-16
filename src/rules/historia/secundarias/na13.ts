import type { CenaDaHistoria } from '../tipos';

/**
 * NA-13 — O Menino do Sino (`SEC_NARRATIVAS_2.md`, aprovado em 29/11/2026). Nas duas rotas, depois da chamada dos nomes
 * do Cap. XI e até a partida para o norte, na estrada de Reth, por onde descem os refugiados. Tam, uns nove anos, ouve
 * um sino que ninguém ouve: a Chamada. Levá-lo na caravana (`bellboy_anchored`, Laço +1), deixá-lo com os refugiados
 * (some numa noite), levá-lo a Nerys (`bellboy_nerys`) ou, com o toque do NA-02, bater o *três e uma* numa panela
 * (`bellboy_calmed`, Laço +1). Ecos: a fogueira do Cap. XII e o Anel do Cap. XIV. Textos: **proposta, a confirmar**.
 */

const MENINO: CenaDaHistoria = {
  id: 'sec-na13-menino',
  titulo: 'O Menino do Sino',
  capitulo: 11,
  ponto: 'posto-silencioso',
  missao: 'sec-na-13',
  fundo: 'estrada',
  telas: [
    { tipo: 'narracao', texto: 'Na estrada de Reth, um grupo de refugiados descansa na beira de uma vala. Atrás deles, a uns dez passos, um menino de uns nove anos. Parado. Olhando o norte.' },
    { tipo: 'narracao', texto: 'Uma mulher do grupo dá de ombros: "Tam. Os pais ficaram em Salgueira. Ele anda atrás da gente, mas não fala. Diz umas coisas de sino."' },
    { tipo: 'narracao', texto: 'Você se agacha ao lado dele. Ele não tira os olhos do horizonte.' },
    { tipo: 'narracao', texto: '"Tem um sino. Toca baixinho. Só eu ouço."' },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'demonio_escapou' } }, ir: 'forte' }], senao: 'sinal' },
    { rotulo: 'forte', tipo: 'narracao', texto: 'Ele aperta as orelhas com as mãos. "Hoje está mais alto."' },
    { rotulo: 'sinal', tipo: 'narracao', texto: 'Você conhece esse olhar. É a Chamada. Mas ele ainda tem alguém por quem voltar: a voz de quem o chamava pelo nome.' },
    {
      tipo: 'escolha',
      id: 'pergunta',
      pergunta: 'O que perguntar a ele?',
      opcoes: [
        { id: 'a', texto: '"De onde vem o sino?"', ir: 'onde' },
        { id: 'b', texto: '"Você quer ir até ele?"', ir: 'ir' },
        { id: 'c', texto: '"Você tem medo?"', ir: 'medo' },
      ],
    },
    { rotulo: 'onde', tipo: 'narracao', texto: 'Ele aponta o norte, sem hesitar, como quem aponta a própria casa.' },
    { tipo: 'ir', ir: 'decisao' },
    { rotulo: 'ir', tipo: 'narracao', texto: '"Quero." Ele diz sem pressa nenhuma. "Mas ninguém vai comigo."' },
    { tipo: 'ir', ir: 'decisao' },
    { rotulo: 'medo', tipo: 'narracao', texto: 'Ele pensa. "Não." E depois, mais baixo: "Tenho saudade."' },
    {
      rotulo: 'decisao',
      tipo: 'escolha',
      id: 'menino',
      importante: true,
      pergunta: 'O que fazer com Tam?',
      opcoes: [
        { id: 'a', texto: 'Levá-lo com você. Alguém vai dizer o nome dele toda noite.', efeitos: [{ tipo: 'flag', id: 'bellboy_anchored', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'caravana' },
        { id: 'b', texto: 'Deixá-lo com os refugiados, que cuidam dele.', ir: 'deixar' },
        { id: 'c', texto: 'Levá-lo a Nerys, para ela examinar.', condicao: { vivo: 'nerys' }, efeitos: [{ tipo: 'flag', id: 'bellboy_nerys', valor: true }], ir: 'nerys' },
        { id: 'd', texto: 'Bater numa panela o toque de Salgueira: três e uma.', condicao: { flag: { id: 'bell_pattern' } }, efeitos: [{ tipo: 'flag', id: 'bellboy_calmed', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'toque' },
      ],
    },
    { rotulo: 'caravana', tipo: 'narracao', texto: 'Ele vem. À noite, perto do fogo, você diz "Tam" antes de dormir. Ele responde "Aqui". Na terceira noite, ele diz primeiro.' },
    { tipo: 'ir', ir: 'manha' },
    { rotulo: 'deixar', tipo: 'narracao', texto: 'A mulher promete ficar de olho. Uma noite, Tam levanta sem fazer barulho e anda para o norte. De manhã, ninguém sabe dizer para onde.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'nerys', tipo: 'fala', quem: 'nerys', texto: '(olhando os olhos do menino contra a luz) Não tem nada dentro dele ainda. Só o chamado. (pausa) Isso a gente consegue segurar, {apelido:nerys}. Com nome e com sopa.' },
    { tipo: 'ir', ir: 'manha' },
    { rotulo: 'toque', tipo: 'narracao', texto: 'Tum, tum, tum. Tum. O menino se vira de uma vez. Sorri pela primeira vez. Bate com a mão no joelho: três e uma. "É o de casa."' },
    { rotulo: 'manha', tipo: 'narracao', texto: 'Você fica acordado a noite inteira. De manhã, o menino ainda está lá.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Na estrada, os refugiados retomam a marcha para o sul. Ninguém olha para o norte.' },
  ],
};

export const CENAS_DE_NA13: readonly CenaDaHistoria[] = [MENINO];
