import type { CenaDaHistoria } from '../tipos';

/**
 * IN-02 — Os Condenados que Sumiram (`SEC_INVESTIGACOES.md`, aprovado em 29/11/2026). Nas duas rotas, do regresso da
 * serra ao fim do Cap. IX, na Bacia de Elaris (o hospital de Aurelian é a presença da Igreja ali). Três pistas
 * (`in02_clues`), todas com explicação comum (fuga, suborno, transferência): o caso termina com uma suspeita, nunca com
 * uma resposta, e nenhuma pista aponta para uma pessoa. Eco no Cap. VIII, se o relatório chegar antes de Cassian.
 * Textos: **proposta, a confirmar**.
 */

const CELA: CenaDaHistoria = {
  id: 'sec-in02-cela',
  titulo: 'A cela trancada',
  capitulo: 8,
  ponto: 'cadeia-de-elaris',
  missao: 'sec-in-02',
  fundo: 'cela',
  telas: [
    { tipo: 'fala', quem: 'prefeito', texto: 'Osric Venn, prefeito. (enxuga a testa) Três condenados por magia, {apelido:prefeito}. A pira era hoje de manhã. A cela amanheceu vazia. Quero saber se foi fuga, suborno ou milagre, antes que a vila escolha sozinha.' },
    { tipo: 'narracao', texto: 'A cela fica no porão da cadeia: pedra, palha, uma janela do tamanho de um livro. Trancada por fora. As três chaves estão no prego, no lugar.' },
    {
      tipo: 'investigar',
      id: 'cela',
      texto: 'A cela.',
      minimo: 2,
      pontos: [
        { id: 'joelhos', rotulo: 'A palha', x: 30, y: 70, texto: 'Três marcas de joelho na palha, lado a lado. Estiveram rezando. Ou esperando.' },
        { id: 'cera', rotulo: 'A cera', x: 56, y: 64, texto: 'Cera de vela derretida no chão, ainda mole. A pedra em volta está morna, e o ar tem cheiro de incenso, não de palha velha.', efeitos: [{ tipo: 'somar', id: 'in02_clues', n: 1 }] },
        { id: 'janela', rotulo: 'A janela', x: 74, y: 30, texto: 'Pequena demais até para uma criança. As grades estão inteiras, com a ferrugem intacta.' },
      ],
    },
    { tipo: 'fala', quem: 'carcereiro', expressao: 'medo', texto: 'Hamm Coll, carcereiro há doze anos. (as mãos tremem) Ninguém entrou, senhor. Eu juro pelo Sol. Ninguém.' },
    { tipo: 'narracao', texto: 'Você pergunta de novo, mais devagar, hora por hora. Na terceira vez, ele lembra.' },
    { tipo: 'fala', quem: 'carcereiro', texto: '(baixo) Três irmãos de branco. À tarde. Vieram dar a última bênção, com uma padiola coberta. Eu abri, claro. É a Igreja. (pausa) Eu não vi eles saírem. Achei que tinham saído pelos fundos.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'in02_clues', n: 1 }] },
    {
      tipo: 'escolha',
      id: 'carcereiro',
      pergunta: 'Hamm Coll espera o que você vai fazer com ele.',
      opcoes: [
        { id: 'a', texto: 'Acreditar nele.', efeitos: [{ tipo: 'relacao', npc: 'carcereiro', n: 1 }], ir: 'acreditar' },
        { id: 'b', texto: 'Desconfiar dele.', efeitos: [{ tipo: 'relacao', npc: 'carcereiro', n: -1 }], ir: 'desconfiar' },
        { id: 'c', texto: 'Oferecer ajuda para ele sair daqui.', efeitos: [{ tipo: 'relacao', npc: 'carcereiro', n: 2 }], ir: 'ajudar' },
      ],
    },
    { rotulo: 'acreditar', tipo: 'narracao', texto: 'Ele solta o ar de uma vez, como quem segurou a respiração a manhã inteira.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'desconfiar', tipo: 'narracao', texto: 'Ele cruza os braços e para de falar. Daqui em diante, só responde "sim, senhor" e "não, senhor".' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'ajudar', tipo: 'fala', quem: 'carcereiro', texto: '(olha para a escada, depois para você) Eles não deixaram o nome no livro de visitas. Só o carimbo. Eu nem sei ler direito o carimbo, senhor.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Nenhum corpo. Nenhuma porta arrombada. Só uma cela morna e cheiro de incenso.' },
  ],
};

const LIVRO: CenaDaHistoria = {
  id: 'sec-in02-livro',
  titulo: 'O carimbo',
  capitulo: 8,
  ponto: 'cadeia-de-elaris',
  missao: 'sec-in-02',
  condicao: { vista: 'sec-in02-cela' },
  fundo: 'cela',
  telas: [
    {
      tipo: 'ramo',
      casos: [{ condicao: { vivo: 'tobias', ou: [{ vista: 'sec-pe13-pedido' }, { vista: 'c08-cassian' }] }, ir: 'tobias' }],
      senao: 'carcereiro',
    },
    { rotulo: 'tobias', tipo: 'narracao', texto: 'Tobias empresta, sem perguntar para quê, o caderno onde anota tudo o que vê de piras: datas, nomes, quem levou os corpos.' },
    { tipo: 'fala', quem: 'tobias', texto: '(apontando uma coluna) Custódia dos corpos. Sempre o mesmo carimbo, {apelido:tobias}. Do escritório dos arquivos. O mesmo dos papéis de casamento e de imposto.' },
    { tipo: 'ir', ir: 'selo' },
    { rotulo: 'carcereiro', tipo: 'narracao', texto: 'No livro de visitas do carcereiro, na linha da tarde, nenhum nome. Só um carimbo de tinta roxa.' },
    { rotulo: 'selo', tipo: 'narracao', texto: 'O selo do escritório dos arquivos da Igreja. Igual ao de qualquer papel comum. Parece burocracia. Pode ser só isso.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'in02_clues', n: 1 }] },
    { tipo: 'narracao', texto: 'Uma fuga com ajuda de fora. Um carcereiro comprado. Uma transferência que ninguém anotou. Tudo cabe nas pistas. Nenhuma diz quem.' },
    {
      tipo: 'escolha',
      id: 'relatorio',
      importante: true,
      pergunta: 'O que dizer, e a quem?',
      opcoes: [
        { id: 'a', texto: 'A Cassian, como fuga: que mande caçar os três.', efeitos: [{ tipo: 'flag', id: 'condemned_report', valor: 'cassian' }], ir: 'cassian' },
        { id: 'b', texto: 'A Aurelian, como uma possível transferência da Igreja.', condicao: { vivo: 'aurelian' }, efeitos: [{ tipo: 'flag', id: 'condemned_report', valor: 'aurelian' }], ir: 'aurelian' },
        { id: 'c', texto: 'À vila, como suborno do carcereiro.', efeitos: [{ tipo: 'flag', id: 'condemned_report', valor: 'town' }, { tipo: 'relacao', npc: 'carcereiro', n: -3 }], ir: 'vila' },
        { id: 'd', texto: 'A ninguém.', efeitos: [{ tipo: 'flag', id: 'condemned_report', valor: 'none' }], ir: 'ninguem' },
      ],
    },
    { rotulo: 'cassian', tipo: 'narracao', texto: 'O relatório sobe pela estrada até o inquisidor. Em dois dias, homens de branco e vermelho batem nas palafitas de Elaris procurando três fugitivos. Levam dois pescadores que não sabiam responder onde estavam.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'aurelian', tipo: 'fala', quem: 'aurelian', texto: '(depois de ler, devolvendo o papel dobrado) Eu não sei, {apelido:aurelian}. Juro que não sei. (pausa) Peço discrição. Não por eles. Por mim, que não sei.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'vila', tipo: 'narracao', texto: 'A vila quer um culpado e recebe um. Hamm Coll vai para a mesma cela, de chaves no prego. Nada se esclarece. A pira fica montada na praça, vazia.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'ninguem', tipo: 'narracao', texto: 'Você diz ao prefeito que não sabe. É verdade. Ele não gosta da resposta, e o caso fica sem resposta.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Três nomes riscados no livro da cadeia. Ninguém escreveu ao lado para onde foram.' },
  ],
};

export const CENAS_DE_IN02: readonly CenaDaHistoria[] = [CELA, LIVRO];
