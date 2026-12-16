import type { CenaDaHistoria } from '../tipos';

/**
 * EX-06 — A Escada de Kharven (`SEC_EXPLORACAO.md`, aprovado em 29/11/2026). Nas duas rotas, do Dia da Brasa ao fim do
 * Cap. XII, nos Altos de Kharven (que abrem aqui). O arco de costelas de um dragão muito antigo, onde vinte refugiados
 * dormem em volta do fogo. Duas descobertas (`ex06_found`): "é um dos que vigiaram antes" e o osso morno (com a marca do
 * olho sobre a raiz, se o EX-04 foi feito). Ficar uma noite (Laço +1; abrigo na Rota dos Dragões), levar os refugiados
 * para baixo ou pegar uma lasca para Thalvar (+2 se ele aceitar, −2 se não). Thalvar nega que seja o primeiro dragão.
 * Textos: **proposta, a confirmar**.
 */

const ESCADA: CenaDaHistoria = {
  id: 'sec-ex06-escada',
  titulo: 'A Escada de Kharven',
  capitulo: 10,
  ponto: 'arco-de-costelas',
  missao: 'sec-ex-06',
  fundo: 'costelas',
  telas: [
    { tipo: 'ramo', casos: [{ condicao: { vivo: 'thalvar', relacao: { npc: 'thalvar', minimo: 10 } }, ir: 'thalvar' }], senao: 'pastor' },
    { rotulo: 'thalvar', tipo: 'fala', quem: 'thalvar', texto: 'Tem ossos lá em cima, {apelido:thalvar}. Grandes. (pausa) Os refugiados do Sul dormem dentro deles.' },
    { tipo: 'ir', ir: 'subida' },
    { rotulo: 'pastor', tipo: 'narracao', texto: 'Um pastor de cabras, no pé dos Altos, aponta o pico com o cajado: "Tem ossos lá em cima. Os refugiados dormem dentro."' },
    {
      rotulo: 'subida',
      tipo: 'escolha',
      id: 'subida',
      pergunta: 'Como subir os Altos de Kharven?',
      opcoes: [
        { id: 'a', texto: 'Pela trilha direta: um dia, e as pernas pagam.', ir: 'direta' },
        { id: 'b', texto: 'Pela escada dos pastores: dois dias, e seguro.', ir: 'escada' },
        { id: 'c', texto: 'Pedir a Thalvar que mostre o caminho.', condicao: { vivo: 'thalvar' }, efeitos: [{ tipo: 'relacao', npc: 'thalvar', n: 1 }], ir: 'atalho' },
      ],
    },
    { rotulo: 'direta', tipo: 'narracao', texto: 'Degraus de pedra lascados, vento de frente e um frio que entra pelas costuras. No fim da tarde, você chega ao topo sem sentir os dedos.' },
    { tipo: 'ir', ir: 'topo' },
    { rotulo: 'escada', tipo: 'narracao', texto: 'A escada dos pastores dá voltas pela encosta, com abrigos de pedra a cada meio dia. Você dorme num deles, ouvindo as cabras. No segundo dia, chega ao topo descansado.' },
    { tipo: 'ir', ir: 'topo' },
    { rotulo: 'atalho', tipo: 'narracao', texto: 'Thalvar sobe por uma fenda que não parece caminho nenhum, apoiando as mãos em marcas gastas na rocha. Garras, de muito tempo atrás. Ao meio-dia, vocês estão no topo.' },
    { rotulo: 'topo', tipo: 'narracao', texto: 'No alto, um esqueleto deitado no capim curto. As costelas sobem do chão como os arcos de uma igreja sem teto. Dentro delas, uma fogueira e vinte pessoas do Sul.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex06_found', n: 1 }, { tipo: 'verbete', id: 'ossos-de-kharven' }] },
    { tipo: 'ramo', casos: [{ condicao: { vivo: 'thalvar' }, ir: 'nega' }], senao: 'garra' },
    { rotulo: 'nega', tipo: 'fala', quem: 'thalvar', texto: '(tocando um osso com a mão aberta) Não é o primeiro. (pausa) É um dos que vigiaram antes. Antes dos de hoje. Antes dos meus avós.' },
    { rotulo: 'garra', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'ex04_found', minimo: 1 } }, ir: 'olho' }], senao: 'morno' },
    { rotulo: 'olho', tipo: 'narracao', texto: 'Num osso da pata, gravado fundo, um sinal que você já viu nas pedras de Arvend: um olho aberto sobre uma raiz.' },
    { rotulo: 'morno', tipo: 'narracao', texto: 'Uma mulher do Sul estende as mãos para a fogueira: "A gente não ia ficar aqui. Mas encosta a mão no osso." Você encosta. Está morno. "De noite também", ela diz.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex06_found', n: 1 }] },
    {
      tipo: 'escolha',
      id: 'kharven',
      importante: true,
      pergunta: 'O que fazer nos Altos?',
      opcoes: [
        { id: 'a', texto: 'Ficar uma noite com eles, com o que você trouxe de comida.', efeitos: [{ tipo: 'flag', id: 'kharven_shelter', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'ficar' },
        { id: 'b', texto: 'Levar os refugiados para baixo, ao Sul.', efeitos: [{ tipo: 'flag', id: 'kharven_led', valor: true }], ir: 'descer' },
        { id: 'c', texto: 'Tirar uma lasca de osso para Thalvar.', condicao: { vivo: 'thalvar' }, efeitos: [{ tipo: 'flag', id: 'kharven_bone', valor: true }], ir: 'lasca' },
      ],
    },
    { rotulo: 'ficar', tipo: 'narracao', texto: 'Você divide o pão e a noite. Alguém canta baixinho. Antes de dormir, uma criança mostra onde o vento não entra e onde a lenha está guardada. "Se você voltar, já sabe."' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'descer', tipo: 'narracao', texto: 'Metade aceita descer com você. A outra metade fica: "Aqui ninguém queima nada." Na escada, uma velha olha para trás uma vez, para o arco de costelas, e não olha mais.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'lasca', tipo: 'ramo', casos: [{ condicao: { relacao: { npc: 'thalvar', minimo: 15 } }, ir: 'aceita' }], senao: 'ofende' },
    { rotulo: 'aceita', tipo: 'narracao', texto: 'Thalvar segura a lasca com as duas mãos, como quem segura um pássaro. Embrulha num pano limpo e guarda junto do peito.' },
    { tipo: 'fala', quem: 'thalvar', texto: 'Orruveth vai querer ver isto. (pausa) Obrigado por perguntar antes de quebrar.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'relacao', npc: 'thalvar', n: 2 }] },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'ofende', tipo: 'fala', quem: 'thalvar', texto: '(sem pegar a lasca) Você quebrou um vigia. Para me dar de presente. (vira as costas) Guarde. Eu não quero.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'relacao', npc: 'thalvar', n: -2 }, { tipo: 'flag', id: 'kharven_bone', valor: false }] },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Lá embaixo, o rio nasce entre as pedras. Daqui de cima, o Sul inteiro parece pequeno, e a fumaça das aldeias também.' },
  ],
};

export const CENAS_DE_EX06: readonly CenaDaHistoria[] = [ESCADA];
