import type { CenaDaHistoria } from '../tipos';

/**
 * EX-04 — Os Marcos de Arvend (`SEC_EXPLORACAO.md`, aprovado em 29/11/2026). Nas duas rotas, do regresso da serra ao fim
 * do Cap. IX, nas Planícies de Arvend. Três descobertas (`ex04_found`): as datas da Era de Prata, a marca da garra de
 * Kaldrun e o olho aberto sobre a raiz. A cópia vai para Godric (Saber +1, só na Rota A), para Thalvar (+2) ou fica com
 * você. Godric comenta os corredores antigos no conselho do Cap. IX. Textos: **proposta, a confirmar**.
 */

const MARCOS: CenaDaHistoria = {
  id: 'sec-ex04-marcos',
  titulo: 'As pedras no trigo',
  capitulo: 8,
  ponto: 'marcos-de-arvend',
  missao: 'sec-ex-04',
  fundo: 'trigal',
  telas: [
    { tipo: 'narracao', texto: 'No meio do trigo de Arvend, pedras cinzentas da altura de um homem. O arado faz uma curva em volta de cada uma, há gerações.' },
    {
      tipo: 'escolha',
      id: 'caminho',
      pergunta: 'Como ver as pedras?',
      opcoes: [
        { id: 'a', texto: 'A pé, uma por uma.', ir: 'pe' },
        { id: 'b', texto: 'Subir no outeiro e olhar de cima.', ir: 'outeiro' },
        { id: 'c', texto: 'Chamar Thalvar.', condicao: { vivo: 'thalvar', relacao: { npc: 'thalvar', minimo: 6 } }, efeitos: [{ tipo: 'relacao', npc: 'thalvar', n: 1 }], ir: 'thalvar' },
      ],
    },
    { rotulo: 'pe', tipo: 'narracao', texto: 'Meio dia andando no trigo. As pedras estão mais longe umas das outras do que parecia da estrada.' },
    { tipo: 'ir', ir: 'pedras' },
    { rotulo: 'outeiro', tipo: 'narracao', texto: 'Do alto do outeiro, você vê o que o lavrador não vê: as pedras estão em fila. Uma linha reta, de sul para norte.' },
    { tipo: 'ir', ir: 'pedras' },
    { rotulo: 'thalvar', tipo: 'fala', quem: 'thalvar', texto: '(passando a mão na pedra, devagar) Os meus avós chamavam isso de corredor. (pausa) Eu achava que era história de velho.' },
    {
      rotulo: 'pedras',
      tipo: 'investigar',
      id: 'marcos',
      texto: 'Os marcos.',
      minimo: 2,
      pontos: [
        { id: 'datas', rotulo: 'As datas', x: 24, y: 40, texto: 'Números gastos, contados de um jeito que ninguém usa mais: anos da Era de Prata. Cada pedra tem uma data, e as datas sobem para o norte.', efeitos: [{ tipo: 'somar', id: 'ex04_found', n: 1 }] },
        { id: 'garra', rotulo: 'A pedra riscada', x: 52, y: 54, texto: 'Uma pedra tem quatro riscos fundos, largos como dedos de gigante. Você já viu essa marca numa parede da serra. É de Kaldrun.', efeitos: [{ tipo: 'somar', id: 'ex04_found', n: 1 }] },
        { id: 'simbolo', rotulo: 'O símbolo', x: 78, y: 36, texto: 'Em todas, o mesmo desenho: um olho aberto sobre uma raiz. Não é um aviso. Parece um dever, como quem diz "alguém tem que olhar".', efeitos: [{ tipo: 'somar', id: 'ex04_found', n: 1 }, { tipo: 'verbete', id: 'marcos-de-arvend' }] },
      ],
    },
    { tipo: 'narracao', texto: 'Você copia os símbolos e as datas num papel, apoiado na pedra. O vento deita o trigo todo para o norte.' },
    {
      tipo: 'escolha',
      id: 'copia',
      importante: true,
      pergunta: 'Para quem vai a cópia?',
      opcoes: [
        { id: 'a', texto: 'Para Godric, na Estação.', condicao: { rota: 'A', vivo: 'godric' }, efeitos: [{ tipo: 'flag', id: 'marks_godric', valor: true }, { tipo: 'tendencia', eixo: 'saber', n: 1 }], ir: 'godric' },
        { id: 'b', texto: 'Para Thalvar.', condicao: { vivo: 'thalvar' }, efeitos: [{ tipo: 'flag', id: 'marks_thalvar', valor: true }, { tipo: 'relacao', npc: 'thalvar', n: 2 }], ir: 'para-thalvar' },
        { id: 'c', texto: 'Guardar com você.', ir: 'guardar' },
      ],
    },
    { rotulo: 'godric', tipo: 'narracao', texto: 'Godric recebe o papel e não diz nada por um bom tempo. Depois, tira um mapa velho da gaveta e começa a medir.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'para-thalvar', tipo: 'fala', quem: 'thalvar', texto: '(dobrando o papel com cuidado, como coisa sagrada) Ninguém do meu povo escreveu isso. Mas alguém se lembrou de nós. (pausa) Obrigado.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'guardar', tipo: 'narracao', texto: 'Você dobra o papel e guarda no bolso de dentro. Pesa pouco.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'No horizonte, a fumaça de aviso do Posto de Reth sobe fina e reta. Está tudo bem, por enquanto.' },
  ],
};

export const CENAS_DE_EX04: readonly CenaDaHistoria[] = [MARCOS];
