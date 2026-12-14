import type { CenaDaHistoria } from '../tipos';

/**
 * PE-01 — Os Três Mirantes (`SEC_PERSONAGEM_1.md`, aprovado em 29/11/2026). Nas duas rotas, do regresso da serra ao fim
 * do Cap. IX; Wren viva e uma das promessas do Cap. VI (`promise_wren_teach` ou `promise_wren_north`). Três mirantes
 * (`wren_mirantes`): o telhado da escola, o morro do lampião e a Pedra da Coruja; o código de luzes (`light_code`) e a
 * esperança de Wren (`wren_hope`). Recusar no telhado encerra a missão (`pe01_refused`). Wren reconhece a luz coberta no
 * Cap. IX, e a página aparece no caderno do Cap. X. Textos: **proposta, a confirmar**.
 */

const TELHADO: CenaDaHistoria = {
  id: 'sec-pe01-telhado',
  titulo: 'Uma testemunha',
  capitulo: 8,
  ponto: 'escola-de-maren',
  missao: 'sec-pe-01',
  fundo: 'vila',
  telas: [
    { tipo: 'narracao', texto: 'Wren espera você no telhado da escola, com o caderno aberto e uma lamparina coberta com a mão.' },
    { tipo: 'fala', quem: 'wren', texto: 'Seu Guarda. Preciso de uma testemunha. (mostra uma página em três colunas: luz, hora, lugar) Meu caderno diz que os vaga-lumes sumiram antes dos pássaros. O pai só acredita no que outra pessoa também viu.' },
    { tipo: 'narracao', texto: 'Lá embaixo, Maren aparece na porta com um xale nos ombros e olha para cima.' },
    {
      tipo: 'escolha',
      id: 'maren',
      pergunta: 'Wren quer sair à noite.',
      opcoes: [
        { id: 'a', texto: 'Pedir a Maren, com honestidade, que deixe Wren ir.', efeitos: [{ tipo: 'relacao', npc: 'maren', n: 1 }, { tipo: 'relacao', npc: 'wren', n: 1 }], ir: 'pedir' },
        { id: 'b', texto: 'Sair às escondidas com Wren.', efeitos: [{ tipo: 'relacao', npc: 'wren', n: 2 }, { tipo: 'relacao', npc: 'maren', n: -1 }], ir: 'escondido' },
        { id: 'c', texto: 'Recusar. Não é noite para isso.', efeitos: [{ tipo: 'relacao', npc: 'wren', n: -2 }, { tipo: 'flag', id: 'pe01_refused', valor: true }], ir: 'recusar' },
      ],
    },
    { rotulo: 'recusar', tipo: 'narracao', texto: 'Wren fecha o caderno sem dizer nada e desce pela escada antes de você. A lamparina fica no telhado.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'pedir', tipo: 'fala', quem: 'maren', texto: '(depois de um suspiro comprido) Antes da meia-noite de volta. E ela vai de casaco. (para Wren) E você obedece a ele.' },
    { tipo: 'ir', ir: 'morro' },
    { rotulo: 'escondido', tipo: 'narracao', texto: 'Vocês esperam Maren apagar a luz e descem pela calha. Wren ri baixinho o caminho inteiro. Maren vai saber. Maren sempre sabe.' },
    { rotulo: 'morro', tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'wren_mirantes', n: 1 }] },
    { tipo: 'narracao', texto: 'O morro do lampião, na saída da vila. Uma velha acende um lampião num poste, como faz todas as noites.' },
    { tipo: 'fala', quem: 'viuva-do-moleiro', texto: 'Ada Fenwick, viúva do moleiro. (ajeita o pavio) Lampião que balança é aldeão voltando. Luz fixa e alta é caçador. (olha a floresta) Luz coberta, sem balanço, é quem não quer ser visto.' },
    { tipo: 'narracao', texto: 'Wren anota tudo, com a língua para fora.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'wren_mirantes', n: 1 }, { tipo: 'flag', id: 'light_code', valor: true }] },
    {
      tipo: 'escolha',
      id: 'viuva',
      pergunta: 'A viúva espera a pergunta.',
      opcoes: [
        { id: 'a', texto: 'Perguntar por quem ela acende o lampião.', ir: 'marido' },
        { id: 'b', texto: 'Perguntar o que fazer diante de uma luz coberta.', ir: 'coberta' },
      ],
    },
    { rotulo: 'marido', tipo: 'fala', quem: 'viuva-do-moleiro', expressao: 'feliz', texto: '(sorrindo para o fogo) Pelo meu Abel. Saiu para o moinho de Trigalva uma noite e não voltou. Faz vinte anos. (pausa) Se ele voltar, que ache o caminho aceso.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'coberta', tipo: 'fala', quem: 'viuva-do-moleiro', texto: '(sem hesitar) Não olhe de novo. Chame alguém.' },
    { tipo: 'narracao', texto: 'Wren repete baixinho, duas vezes, e sublinha no caderno: "Não olhe de novo. Chame alguém."' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O lampião balança no poste, mesmo sem vento.' },
  ],
};

const PEDRA: CenaDaHistoria = {
  id: 'sec-pe01-pedra',
  titulo: 'A Pedra da Coruja',
  capitulo: 8,
  ponto: 'pedra-da-coruja',
  missao: 'sec-pe-01',
  condicao: { vista: 'sec-pe01-telhado', semFlag: 'pe01_refused' },
  fundo: 'jardim',
  telas: [
    { tipo: 'narracao', texto: 'De madrugada, no alto da Pedra da Coruja. Silêncio total. Nem grilos.' },
    { tipo: 'narracao', texto: 'Na orla da floresta, uma luz fixa e alta se afasta devagar. Um caçador. Outra luz, mais baixa, se apaga de repente.' },
    { tipo: 'fala', quem: 'wren', expressao: 'feliz', texto: '(desenhando rápido) Caçador. E essa... essa foi diferente. (ri, orgulhosa) O código funciona!' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'wren_mirantes', n: 1 }] },
    { tipo: 'narracao', texto: 'Ela fecha o caderno no colo e fica olhando o escuro. Depois pergunta, sem olhar para você.' },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'promise_wren_teach' } }, ir: 'ensina' }], senao: 'norte' },
    { rotulo: 'ensina', tipo: 'fala', quem: 'wren', texto: 'Você me ensina a rastrear de verdade? Não só de brincadeira?' },
    { tipo: 'ir', ir: 'escolha' },
    { rotulo: 'norte', tipo: 'fala', quem: 'wren', texto: 'Quando a gente for ao norte, eu mapeio. Você não me deixa em casa, né?' },
    {
      rotulo: 'escolha',
      tipo: 'escolha',
      id: 'promessa',
      importante: true,
      pergunta: 'Wren espera a resposta.',
      opcoes: [
        { id: 'a', texto: '"Não deixo."', efeitos: [{ tipo: 'relacao', npc: 'wren', n: 3 }, { tipo: 'flag', id: 'wren_hope', valor: true }], ir: 'nao-deixo' },
        { id: 'b', texto: '"Vamos ver quando chegar a hora."', efeitos: [{ tipo: 'relacao', npc: 'wren', n: 1 }], ir: 'vamos-ver' },
        { id: 'c', texto: '"Fique com a sua mãe."', efeitos: [{ tipo: 'relacao', npc: 'wren', n: -2 }], ir: 'fique' },
      ],
    },
    { rotulo: 'nao-deixo', tipo: 'narracao', texto: 'Wren não diz nada. Abre o caderno de novo e escreve uma linha pequena, no pé da página, escondendo com a mão.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'vamos-ver', tipo: 'fala', quem: 'wren', texto: '(balançando as pernas na pedra) Isso é resposta de adulto. (pausa) Mas pelo menos não é mentira.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'fique', tipo: 'narracao', texto: 'Wren fica quieta. Quieta de verdade, do jeito que ela nunca fica. O caminho de volta é longo.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'No caderno, uma página nova: "Os três mirantes". Luz, hora, lugar. E o código, com a letra redonda dela.' },
  ],
};

export const CENAS_DE_PE01: readonly CenaDaHistoria[] = [TELHADO, PEDRA];
