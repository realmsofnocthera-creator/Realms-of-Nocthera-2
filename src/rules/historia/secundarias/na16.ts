import type { CenaDaHistoria } from '../tipos';

/**
 * NA-16 — Lanternas para os Mortos (`SEC_NARRATIVAS_2.md`, aprovado em 29/11/2026). Nas duas rotas, no Cap. XIII, no
 * último vilarejo antes da subida, até a pira. Exige Bram na caravana (Caminho das Aldeias), a lanterna das Morvárias
 * (`morvaria_debt`) ou a da gruta (`gruta_lantern`, EX-02). Uma velha do vilarejo (FIG-7, só narração) entrega as
 * lanternas; cada companheiro acende uma, em silêncio. A do Guardião: por Wren (`lantern_wren`), por Kaldrun
 * (`lantern_kaldrun`), por Edran ou por quem partiu (`lantern_edran`), Laço +1 cada, ou por ninguém (`lantern_none`).
 * Ecos no Anel (pontos de luz entre os nomes) e no epílogo de Nythara. A cena é quase muda, para fugir do melodrama.
 * Textos: **proposta, a confirmar**.
 */

const LANTERNAS: CenaDaHistoria = {
  id: 'sec-na16-lanternas',
  titulo: 'Lanternas para os Mortos',
  capitulo: 13,
  ponto: 'ultimo-vilarejo',
  missao: 'sec-na-16',
  fundo: 'pinheiro',
  telas: [
    { tipo: 'narracao', texto: 'O último vilarejo antes da subida: seis casas de pedra, um poço tapado e um pinheiro enorme no fim da trilha, com pregos cravados no tronco até onde o braço alcança.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'caminho', igual: 'aldeias' }, vivo: 'bram' }, ir: 'bram' }],
      senao: 'sozinho',
    },
    { rotulo: 'bram', tipo: 'fala', quem: 'bram', texto: 'Em Namar a gente põe a lanterna na água. Aqui não tem água que não seja gelo. (olha o pinheiro) Então sobe a trilha.' },
    { tipo: 'ir', ir: 'velha' },
    { rotulo: 'sozinho', tipo: 'narracao', texto: 'Na mochila, a lanterna que você trouxe de longe pesa mais do que deveria. Você a tira e a segura, apagada, olhando o pinheiro.' },
    { rotulo: 'velha', tipo: 'narracao', texto: 'Uma velha sai da última casa com uma cesta de lanternas de lata. Não pergunta nada. Entrega uma a cada viajante, e uma vela, e volta para dentro.' },
    { tipo: 'narracao', texto: 'Ninguém combina. Mesmo assim, um a um, eles acendem.' },
    { tipo: 'narracao', texto: 'Vesemir acende a dele de costas para todos. Pela irmã. Não diz o nome.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'godric_destino', igual: 'amparado' }, morto: 'wren' }, ir: 'godric' }],
      senao: 'thalvar?',
    },
    { rotulo: 'godric', tipo: 'narracao', texto: 'Godric acende a dele com as mãos tremendo, e precisa de três fósforos. Por Wren.' },
    {
      rotulo: 'thalvar?',
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'caminho', igual: 'dragoes' } }, ir: 'thalvar' }],
      senao: 'lysenne?',
    },
    { rotulo: 'thalvar', tipo: 'narracao', texto: 'Thalvar pendura a dele no galho mais alto que alcança. Por Kaldrun. Nerys, ao lado, acende uma por Bram, que ficou no brejo.' },
    {
      rotulo: 'lysenne?',
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'caminho', igual: 'pantano' }, vivo: 'lysenne' }, ir: 'lysenne' }],
      senao: 'escolha',
    },
    { rotulo: 'lysenne', tipo: 'narracao', texto: 'Lysenne acende a dela e a pendura sem dizer por quem. Por quem não voltou.' },
    {
      rotulo: 'escolha',
      tipo: 'escolha',
      id: 'lanterna',
      importante: true,
      pergunta: 'A sua lanterna.',
      opcoes: [
        { id: 'a', texto: 'Por Wren.', condicao: { morto: 'wren' }, efeitos: [{ tipo: 'flag', id: 'lantern_wren', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'wren' },
        { id: 'b', texto: 'Por Kaldrun.', efeitos: [{ tipo: 'flag', id: 'lantern_kaldrun', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'kaldrun' },
        { id: 'c', texto: 'Por Edran, ou por quem partiu antes.', efeitos: [{ tipo: 'flag', id: 'lantern_edran', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'edran' },
        { id: 'd', texto: 'Por ninguém. A luz sem nome.', efeitos: [{ tipo: 'flag', id: 'lantern_none', valor: true }], ir: 'ninguem' },
      ],
    },
    { rotulo: 'wren', tipo: 'narracao', texto: 'Você acende a sua por Wren e a pendura baixa, na altura de uma criança.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'maren_acompanha' } }, ir: 'maren' }],
      senao: 'subida',
    },
    { rotulo: 'maren', tipo: 'narracao', texto: 'Maren olha a lanterna por muito tempo. Depois arruma a alça, que tinha ficado torta.' },
    { tipo: 'ir', ir: 'subida' },
    { rotulo: 'kaldrun', tipo: 'narracao', texto: 'Você acende a sua por Kaldrun, o vigia que segurou o que pôde.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'caminho', igual: 'dragoes' } }, ir: 'thalvar-perto' }],
      senao: 'subida',
    },
    { rotulo: 'thalvar-perto', tipo: 'narracao', texto: 'Thalvar se aproxima em silêncio e fica ao seu lado até a vela pegar firme.' },
    { tipo: 'ir', ir: 'subida' },
    { rotulo: 'edran', tipo: 'narracao', texto: 'Você acende a sua por Edran, e por todos os que foram antes dele sem ninguém para acender nada.' },
    { tipo: 'ir', ir: 'subida' },
    { rotulo: 'ninguem', tipo: 'narracao', texto: 'Você acende a sua e não diz por quem. Uma luz sem nome, pendurada entre as outras. É a que brilha mais firme.' },
    { rotulo: 'subida', tipo: 'narracao', texto: 'Vocês sobem. Por muito tempo, olhando para trás, ainda se veem as lanternas no pinheiro, cada vez menores.' },
  ],
};

export const CENAS_DE_NA16: readonly CenaDaHistoria[] = [LANTERNAS];
