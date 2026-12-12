import type { CenaDaHistoria } from '../tipos';

/**
 * PE-13 — O Livro no Poço de Brejo-Alto (`SEC_PESSOAIS.md`, aprovado em 29/11/2026). Nas duas rotas, Caps. VI–VIII,
 * antes de Cassian chegar a Salgueira. Tobias, o mago escondido, pede ajuda para tirar um livro de um poço vigiado pela
 * Igreja, sem magia. Distrair o sacristão faz a Igreja ver o rosto coberto (`seen_by_church`, determinístico:
 * **proposta**); o livro vira proteção (`tobias_ward`) ou fica guardado. Eco no Cap. VIII (Cassian). Textos:
 * **proposta, a confirmar**.
 */

const PEDIDO: CenaDaHistoria = {
  id: 'sec-pe13-pedido',
  titulo: 'O bilhete na porta',
  capitulo: 6,
  ponto: 'sotao-atras-do-poco',
  missao: 'sec-pe-13',
  fundo: 'escritorio',
  telas: [
    { tipo: 'narracao', texto: 'O sótão atrás do poço tem uma escada sem dois degraus e uma porta que só abre por dentro. Você bate três vezes, como dizia o bilhete.' },
    { tipo: 'narracao', texto: 'Quem abre é um homem magro, de barba mal feita e mãos manchadas de tinta. Atrás dele, pilhas de livros embrulhados em oleado, como quem espera enchente.' },
    { tipo: 'fala', quem: 'tobias', texto: 'Tobias Quillon. Fui mago. Ainda sou, mas não digo em voz alta em Salgueira. (fecha a porta) A uma manhã daqui, em Brejo-Alto, tem um poço seco com um livro no fundo. A Igreja pôs um sacristão para vigiar. Preciso dele, e não posso usar magia para pegar.' },
    {
      tipo: 'escolha',
      id: 'pedido',
      pergunta: 'Tobias espera, apertando as mãos manchadas.',
      opcoes: [
        { id: 'a', texto: '"Eu ajudo."', efeitos: [{ tipo: 'relacao', npc: 'tobias', n: 2 }], ir: 'aceitar' },
        { id: 'b', texto: '"O que há nesse livro?"', efeitos: [{ tipo: 'relacao', npc: 'tobias', n: 1 }], ir: 'livro' },
        { id: 'c', texto: '"Ajudo, mas eu decido o que fazer com ele."', ir: 'condicao' },
      ],
    },
    { rotulo: 'aceitar', tipo: 'fala', quem: 'tobias', texto: '(solta o ar) Assim, sem perguntar? Faz tempo que ninguém confia em mim sem perguntar, {apelido:tobias}.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'livro', tipo: 'fala', quem: 'tobias', texto: 'Uma proteção. Velha, das que se desenham no chão em volta de uma casa. Meu mestre a escondeu lá quando a Igreja veio buscar os livros dele. (pausa) Ele não voltou para buscar.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'condicao', tipo: 'fala', quem: 'tobias', texto: '(demora) Justo. Você é quem desce no poço. (estende a mão) Mas, se for queimar, me deixe ler uma página antes.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Ele desenha num papel o caminho até Brejo-Alto e, num canto, a hora em que o sacristão costuma dormir.' },
  ],
};

const POCO: CenaDaHistoria = {
  id: 'sec-pe13-poco',
  titulo: 'O poço de Brejo-Alto',
  capitulo: 6,
  ponto: 'caminho-de-brejo-alto',
  missao: 'sec-pe-13',
  condicao: { vista: 'sec-pe13-pedido' },
  fundo: 'vila',
  telas: [
    { tipo: 'narracao', texto: 'Brejo-Alto é meia dúzia de casas e uma capela. O poço seco fica atrás dela. Um sacristão jovem está sentado na beira, de terço na mão, acordado.' },
    { tipo: 'narracao', texto: 'Tobias ficou na estrada, de capuz e lenço no rosto. Ele não pode chegar perto.' },
    {
      tipo: 'escolha',
      id: 'sacristao',
      pergunta: 'Como passar pelo sacristão?',
      opcoes: [
        { id: 'a', texto: 'Tobias distrai o sacristão enquanto você desce.', efeitos: [{ tipo: 'flag', id: 'seen_by_church', valor: true }, { tipo: 'relacao', npc: 'tobias', n: 1 }], ir: 'distrair' },
        { id: 'b', texto: 'Pagar ao sacristão para olhar para o outro lado.', efeitos: [{ tipo: 'relacao', npc: 'tobias', n: 1 }], ir: 'pagar' },
        { id: 'c', texto: 'Esperar a noite e descer quando ele dormir.', efeitos: [{ tipo: 'relacao', npc: 'tobias', n: 2 }], ir: 'noite' },
      ],
    },
    { rotulo: 'distrair', tipo: 'narracao', texto: 'Tobias aparece no adro pedindo uma bênção com voz de velho. O sacristão se levanta. Você desce pela corda. Quando sobe, o sacristão está olhando fixo para o homem de rosto coberto que já some na estrada.' },
    { tipo: 'ir', ir: 'livro' },
    { rotulo: 'pagar', tipo: 'narracao', texto: 'O sacristão conta as moedas duas vezes, guarda no bolso da batina e vira de costas para rezar. Reza alto, para não ouvir nada.' },
    { tipo: 'ir', ir: 'livro' },
    { rotulo: 'noite', tipo: 'narracao', texto: 'Vocês esperam no frio até o terço cair da mão do sacristão. A corda range, mas ele não acorda. Tobias passa a noite inteira sem dizer uma palavra, só olhando a capela.' },
    { rotulo: 'livro', tipo: 'narracao', texto: 'No fundo do poço, embrulhado em couro encerado, um livro fino. Na estrada, Tobias o abre com cuidado. As páginas mostram círculos, sinais e o desenho de uma casa cercada por uma linha.' },
    { tipo: 'fala', quem: 'tobias', texto: '(passa o dedo na linha) Uma proteção de soleira. Quem está dentro fica escondido de quem procura de fora. (olha você) O que a gente faz com ele?' },
    {
      tipo: 'escolha',
      id: 'destino',
      importante: true,
      pergunta: 'O livro está nas suas mãos.',
      opcoes: [
        { id: 'a', texto: 'Desenhar a proteção em volta do sótão de Tobias.', efeitos: [{ tipo: 'flag', id: 'tobias_ward', valor: true }, { tipo: 'flag', id: 'tobias_book', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'proteger' },
        { id: 'b', texto: 'Guardar o livro, sem usar.', efeitos: [{ tipo: 'flag', id: 'tobias_book', valor: true }], ir: 'guardar' },
        { id: 'c', texto: 'Queimar o livro.', efeitos: [{ tipo: 'relacao', npc: 'tobias', n: -2 }], ir: 'queimar' },
      ],
    },
    { rotulo: 'proteger', tipo: 'narracao', texto: 'Naquela noite, vocês dois desenham com giz e sal a linha em volta do sótão. Tobias dorme pela primeira vez em semanas sem uma faca debaixo do travesseiro.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'guardar', tipo: 'fala', quem: 'tobias', texto: '(embrulha o livro de novo no couro) Talvez seja o mais sensato. Um livro guardado não chama ninguém.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'queimar', tipo: 'narracao', texto: 'O couro demora a pegar. As páginas, não. Tobias olha o fogo sem piscar e não diz nada até a última folha virar cinza.' },
    { tipo: 'fala', quem: 'tobias', texto: '(levanta e vai embora) Era o último livro do meu mestre.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Em Salgueira, o poço continua no lugar de sempre. Atrás dele, a porta do sótão fica fechada por dentro.' },
  ],
};

export const CENAS_DE_PE13: readonly CenaDaHistoria[] = [PEDIDO, POCO];
