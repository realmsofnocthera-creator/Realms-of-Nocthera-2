import type { CenaDaHistoria } from '../tipos';

/**
 * HC-07 — A Cabra-de-Pedra (`SEC_CONTRATOS.md`, aprovado). Nas duas rotas, no Cap. XIII, só na Estrada Imperial ou na
 * Rota dos Dragões, até a pira (começo do Cap. XIV). Soldados da Grande Caça cercam uma cabra de pele de xisto que
 * tomam por criatura do Caos. Cassian crê que é ameaça; Orruveth diz que é um animal sagrado dos Picos. Pistas
 * `hc07_clues` (0 a 2). Entregá-la à Caça (`goat_hunted`, com a luta na arena: é você quem a derruba), afugentá-la
 * (`goat_driven`) ou escondê-la numa fenda (`goat_hidden`); as duas últimas somam `eco_spared`. Eco na última subida
 * (Orruveth agradece ou vira as costas) e no epílogo. Textos: **proposta, a confirmar**.
 */

const CABRA: CenaDaHistoria = {
  id: 'sec-hc07-cabra',
  titulo: 'A Cabra-de-Pedra',
  capitulo: 13,
  ponto: 'cascos-na-neve',
  missao: 'sec-hc-07',
  fundo: 'serra',
  telas: [
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'caminho', igual: 'imperial' } }, ir: 'cassian' }],
      senao: 'orruveth',
    },
    { rotulo: 'cassian', tipo: 'fala', quem: 'cassian', texto: 'Há uma criatura do Caos na encosta. Os batedores a viram ao amanhecer. Vá com eles, Sem-Nome. Quero saber se sangra.' },
    { tipo: 'ir', ir: 'neve' },
    { rotulo: 'orruveth', tipo: 'fala', quem: 'orruveth', texto: '(olhando a encosta) Os homens do sol estão caçando uma das nossas. Uma cabra dos Picos. Desceu atrás de comida.' },
    { rotulo: 'neve', tipo: 'narracao', texto: 'Na neve, pegadas fundas de cascos duplos, e tufos de pelo cinzento colados à rocha, como líquen.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: { vista: 'sec-ex09-raizes' }, ir: 'raizes' }],
      senao: 'rastro',
    },
    { rotulo: 'raizes', tipo: 'narracao', texto: 'O rastro desce até as raízes mornas que você já viu. A neve ali está toda roída. Ela pasta no calor.' },
    { tipo: 'ir', ir: 'pista1' },
    { rotulo: 'rastro', tipo: 'narracao', texto: 'O rastro desce para uma dobra da encosta onde a neve derrete sozinha. Está tudo roído, até o chão.' },
    { rotulo: 'pista1', tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'hc07_clues', n: 1 }, { tipo: 'verbete', id: 'cabra-de-pedra' }] },
    { tipo: 'narracao', texto: 'Mais acima, o cerco: oito soldados da Grande Caça em meia-lua, bestas armadas. No meio, encostada à rocha, uma cabra maior que um cavalo, com a pele dura como xisto.' },
    { tipo: 'narracao', texto: 'Um sargento grita que é um Caído. Que a pedra da pele é a marca. Os outros esperam a ordem.' },
    {
      tipo: 'escolha',
      id: 'conflito',
      pergunta: 'O que é aquilo?',
      opcoes: [
        { id: 'a', texto: 'Ouvir Cassian.', condicao: { flag: { id: 'caminho', igual: 'imperial' } }, efeitos: [{ tipo: 'relacao', npc: 'cassian', n: 1 }], ir: 'ouvir-cassian' },
        { id: 'b', texto: 'Ouvir Orruveth.', condicao: { flag: { id: 'caminho', igual: 'dragoes' } }, efeitos: [{ tipo: 'relacao', npc: 'orruveth', n: 1 }], ir: 'ouvir-orruveth' },
        { id: 'c', texto: 'Chegar perto e examinar a cabra.', efeitos: [{ tipo: 'somar', id: 'hc07_clues', n: 1 }], ir: 'examinar' },
      ],
    },
    { rotulo: 'ouvir-cassian', tipo: 'fala', quem: 'cassian', texto: 'Tudo o que desce dos Picos neste inverno desce chamado. Eu vi o que os chamados fazem numa aldeia. Não vou arriscar uma cabra.' },
    { tipo: 'narracao', texto: 'Ele acredita. Não há maldade no rosto dele, só cansaço.' },
    { tipo: 'ir', ir: 'decisao' },
    { rotulo: 'ouvir-orruveth', tipo: 'fala', quem: 'orruveth', texto: 'Os vigias deixam que elas pastem no Anel. Comem o musgo das pedras. Nunca fizeram mal a ninguém que não subisse armado.' },
    { tipo: 'ir', ir: 'decisao' },
    { rotulo: 'examinar', tipo: 'narracao', texto: 'Você baixa a arma e anda devagar. Ela não ataca. Mastiga. Os dentes são chatos, de quem come capim. A pedra da pele descasca sob a sua mão: é só uma crosta, para a neve e para os bichos grandes.' },
    { tipo: 'narracao', texto: 'Não tem Chamada nenhuma nos olhos dela. Só medo.' },
    {
      rotulo: 'decisao',
      tipo: 'escolha',
      id: 'cabra',
      importante: true,
      pergunta: 'Os soldados esperam a sua palavra.',
      opcoes: [
        { id: 'a', texto: 'Entregá-la à Grande Caça. Você mesmo a derruba.', efeitos: [{ tipo: 'flag', id: 'goat_hunted', valor: true }, { tipo: 'relacao', npc: 'cassian', n: 2 }, { tipo: 'tendencia', eixo: 'poder', n: 1 }], ir: 'cacada' },
        { id: 'b', texto: 'Afugentá-la para a montanha antes que atirem.', efeitos: [{ tipo: 'flag', id: 'goat_driven', valor: true }, { tipo: 'somar', id: 'eco_spared', n: 1 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'afugentar' },
        { id: 'c', texto: 'Escondê-la das duas partes, numa fenda da rocha.', efeitos: [{ tipo: 'flag', id: 'goat_hidden', valor: true }, { tipo: 'somar', id: 'eco_spared', n: 1 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'esconder' },
      ],
    },
    { rotulo: 'cacada', tipo: 'narracao', texto: 'Você avisa os soldados para não atirarem e entra no cerco. A cabra baixa os chifres.' },
    { tipo: 'luta', id: 'cabra-de-pedra', inimigo: 'cabra-de-pedra', texto: 'Ela investe contra você com o peso de uma carroça.', vitoria: 'Você a desvia contra a pedra. O chifre fica preso.', derrota: 'Ela te joga ladeira abaixo. Os soldados terminam com ela enquanto você ainda rola.' },
    { tipo: 'narracao', texto: 'Quando ela cai, os soldados batem nas couraças. O sargento pede um pedaço de chifre para levar a Valdren.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'afugentar', tipo: 'narracao', texto: 'Você grita e bate a lâmina na rocha. A cabra salta por cima da meia-lua, mais alto do que parecia possível, e some na neve. Duas setas acertam a pedra onde ela estava.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'caminho', igual: 'imperial' } }, ir: 'cassian-desgosto' }],
      senao: 'fim',
    },
    { rotulo: 'cassian-desgosto', tipo: 'efeito', efeitos: [{ tipo: 'relacao', npc: 'cassian', n: -1 }] },
    { tipo: 'narracao', texto: 'À noite, Cassian não pergunta nada. Só anota alguma coisa num caderno e o fecha quando você passa.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'esconder', tipo: 'narracao', texto: 'Você diz aos soldados que ela fugiu pelo outro lado, e eles correm para lá. Depois volta, sozinho, e a empurra para dentro de uma fenda. Ela cabe. Fica quieta, cinza na pedra cinza.' },
    { tipo: 'narracao', texto: 'Quem passar por ali vai ver só rocha.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Quem decide o que é uma ameaça? Hoje, foi você.' },
  ],
};

export const CENAS_DE_HC07: readonly CenaDaHistoria[] = [CABRA];
