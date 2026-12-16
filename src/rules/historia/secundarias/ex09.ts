import type { CenaDaHistoria } from '../tipos';

/**
 * EX-09 — As Raízes Expostas (`SEC_EXPLORACAO.md`, aprovado). Nas duas rotas, no Cap. XIII, só na Rota dos Dragões
 * (Orruveth aponta) ou no Caminho das Aldeias (Bram aponta), até a pira. Raízes de Yggdrasil mornas sob a neve; ali a
 * Chamada não alcança, por uma noite. Descobertas `ex09_found` (0 a 3). Descansar (`roots_rest`), cortar uma amostra
 * para Godric (`roots_sample`: Saber +1 só na Rota A; Orruveth −2 se presente) ou passar. Eco na última subida.
 * Textos: **proposta, a confirmar**.
 */

const RAIZES: CenaDaHistoria = {
  id: 'sec-ex09-raizes',
  titulo: 'As Raízes Expostas',
  capitulo: 13,
  ponto: 'raizes-expostas',
  missao: 'sec-ex-09',
  fundo: 'raizes',
  telas: [
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'caminho', igual: 'dragoes' } }, ir: 'orruveth' }],
      senao: 'bram',
    },
    { rotulo: 'orruveth', tipo: 'fala', quem: 'orruveth', texto: '(parando no meio da trilha) Aquelas não são pedras.' },
    { tipo: 'ir', ir: 'neve' },
    { rotulo: 'bram', tipo: 'fala', quem: 'bram', texto: '(tirando o capuz) Aquelas não são pedras. Olha como a neve não para em cima.' },
    { rotulo: 'neve', tipo: 'narracao', texto: 'Para chegar lá, uma crista de neve fofa que cede sob o pé de quem a testa.' },
    {
      tipo: 'escolha',
      id: 'caminho',
      pergunta: 'Por onde?',
      opcoes: [
        { id: 'a', texto: 'Contornar pelo vale. Mais longe, mais frio, seguro.', ir: 'vale' },
        { id: 'b', texto: 'Atravessar pela crista.', ir: 'crista' },
        { id: 'c', texto: 'Pedir a Thalvar que guie.', condicao: { flag: { id: 'caminho', igual: 'dragoes' } }, efeitos: [{ tipo: 'relacao', npc: 'thalvar', n: 1 }], ir: 'thalvar' },
        { id: 'd', texto: 'Pedir a Bram que guie.', condicao: { flag: { id: 'caminho', igual: 'aldeias' } }, efeitos: [{ tipo: 'relacao', npc: 'bram', n: 1 }], ir: 'bram-guia' },
      ],
    },
    { rotulo: 'vale', tipo: 'narracao', texto: 'Você desce pelo vale. Duas horas a mais, os dedos dormentes. Mas ninguém afunda.' },
    { tipo: 'ir', ir: 'raizes' },
    { rotulo: 'crista', tipo: 'narracao', texto: 'Na metade da crista, a neve some debaixo do seu pé esquerdo. Você se joga para a frente e cai de cara, inteiro, do outro lado. Atrás, um buraco azul sem fundo.' },
    { tipo: 'ir', ir: 'raizes' },
    { rotulo: 'thalvar', tipo: 'narracao', texto: 'Thalvar anda na frente batendo o cabo da lança na neve, de três em três passos. Não diz nada. Nunca erra.' },
    { tipo: 'ir', ir: 'raizes' },
    { rotulo: 'bram-guia', tipo: 'narracao', texto: 'Bram vai na frente, testando com uma vara de pescar, e conta histórias do brejo para ninguém olhar para baixo.' },
    { rotulo: 'raizes', tipo: 'narracao', texto: 'As raízes saem da neve como costas de cavalos deitados, grossas, escuras. Você põe a mão: estão mornas. Quase quentes.' },
    { tipo: 'narracao', texto: 'Em volta delas crescem flores de gelo, finas como papel. Lebres brancas e passarinhos dormem encostados na casca.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex09_found', n: 1 }, { tipo: 'verbete', id: 'raizes-expostas' }] },
    { tipo: 'narracao', texto: 'Então você repara no silêncio. O zumbido que acompanha a caravana desde o Portão de Neve não está aqui. Os que o ouviam se sentam devagar, como quem tira um peso das costas.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex09_found', n: 1 }] },
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'caminho', igual: 'dragoes' } }, ir: 'selo' }],
      senao: 'corte',
    },
    { rotulo: 'selo', tipo: 'fala', quem: 'orruveth', texto: 'Foi daqui que o primeiro vigia segurou o selo. Dizem. As raízes lembram o peso dele.' },
    { rotulo: 'corte', tipo: 'narracao', texto: 'Numa das raízes, um corte velho, reto, de lâmina de ferro. A casca cresceu por cima e fechou a ferida, devagar, ao longo de muitos anos.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex09_found', n: 1 }] },
    {
      tipo: 'escolha',
      id: 'raizes',
      importante: true,
      pergunta: 'O silêncio vale só por uma noite.',
      opcoes: [
        { id: 'a', texto: 'Descansar uma noite em cima das raízes.', efeitos: [{ tipo: 'flag', id: 'roots_rest', valor: true }], ir: 'descanso' },
        { id: 'b', texto: 'Cortar uma amostra para Godric.', efeitos: [{ tipo: 'flag', id: 'roots_sample', valor: true }], ir: 'amostra' },
        { id: 'c', texto: 'Passar sem parar.', ir: 'passar' },
      ],
    },
    { rotulo: 'descanso', tipo: 'narracao', texto: 'A caravana dorme encostada na casca morna. Ninguém sonha. De manhã, os que ouviam a Chamada acordam com os olhos limpos, pela primeira vez em semanas.' },
    { tipo: 'narracao', texto: 'Quando vocês se afastam, o zumbido volta, baixinho, como se só tivesse ido buscar alguma coisa.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'amostra', tipo: 'narracao', texto: 'Você corta uma lasca do tamanho da mão. A seiva sai clara e morna, e congela na lâmina.' },
    {
      tipo: 'ramo',
      casos: [
        { condicao: { rota: 'A' }, ir: 'saber' },
      ],
      senao: 'ofensa',
    },
    { rotulo: 'saber', tipo: 'efeito', efeitos: [{ tipo: 'tendencia', eixo: 'saber', n: 1 }] },
    { tipo: 'narracao', texto: 'Godric vai querer ver isso no microscópio. Você embrulha a lasca num pano e a guarda junto do peito, onde ela não congela.' },
    { rotulo: 'ofensa', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'caminho', igual: 'dragoes' } }, ir: 'orruveth-ofendida' }], senao: 'fim' },
    { rotulo: 'orruveth-ofendida', tipo: 'efeito', efeitos: [{ tipo: 'relacao', npc: 'orruveth', n: -2 }] },
    { tipo: 'fala', quem: 'orruveth', texto: '(olhando a lâmina) Vocês cortam tudo para ver o que tem dentro.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'passar', tipo: 'narracao', texto: 'Você não para. Atrás de você, alguém olha as raízes por muito tempo, por cima do ombro.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Mais acima, as raízes somem de novo debaixo da neve, rumo ao Anel.' },
  ],
};

export const CENAS_DE_EX09: readonly CenaDaHistoria[] = [RAIZES];
