import type { CenaDaHistoria } from '../tipos';

/**
 * PE-02 — A Cadeira Vazia (`SEC_PERSONAGEM_1.md`, aprovado em 29/11/2026). Nas duas rotas, no regresso da serra (Cap.
 * VIII) até o fim do IX. Maren pede que Godric venha jantar, ou que ela possa parar de esperar.
 *
 * Regra do jantar (proposta, a confirmar; o plano só dá o limiar 15 de Godric): com a verdade e Godric ≥ 15, ele vem;
 * com o recado seco e Godric ≥ 15, ou com a verdade e Godric abaixo de 15, ele vem tarde; senão, não vem. Quem mentiu a
 * Maren nunca deu o recado: Godric não vem, e ela descobre (`maren_lied_to`, Maren −3). A cadeira é decisão dela, pelo
 * que aconteceu na mesa. Ecos no Cap. XI (o luto de Godric e a cadeira). Textos: **proposta, a confirmar**.
 */

const MESA: CenaDaHistoria = {
  id: 'sec-pe02-mesa',
  titulo: 'Três pratos',
  capitulo: 8,
  ponto: 'cozinha-dos-hawkins',
  missao: 'sec-pe-02',
  fundo: 'cozinha',
  telas: [
    { tipo: 'narracao', texto: 'A mesa da cozinha está posta para três. Dois pratos com migalhas. Um limpo, com a colher virada para baixo, do jeito que ninguém usa.' },
    { tipo: 'fala', quem: 'maren', texto: '(enxugando as mãos) Toda noite. Já faz uns anos. (abre uma gaveta e tira um maço de cartas amarradas) Ele escrevia, no começo. Da Estação, que fica a meia hora daqui.' },
    { tipo: 'narracao', texto: 'Ela não lê as cartas para você. Só mostra que existem, e guarda de novo.' },
    { tipo: 'fala', quem: 'maren', texto: 'Diga a ele que a ceia está na mesa. (pausa) Não diga mais nada.' },
    { tipo: 'narracao', texto: 'Wren, debaixo da mesa, desenha a cadeira vazia no caderno. Desenha com cuidado, até as rachaduras do assento.' },
  ],
};

const RECADO: CenaDaHistoria = {
  id: 'sec-pe02-recado',
  titulo: 'O recado',
  capitulo: 8,
  ponto: 'sala-de-godric',
  missao: 'sec-pe-02',
  condicao: { vista: 'sec-pe02-mesa' },
  fundo: 'sala-godric',
  telas: [
    { tipo: 'narracao', texto: 'Godric está no meio de uma planilha de migrações, com três penas molhadas e nenhuma escrevendo.' },
    { tipo: 'fala', quem: 'godric', texto: '(sem levantar os olhos) Se for a serra, deixe na mesa. Se for urgente, diga logo.' },
    {
      tipo: 'escolha',
      id: 'recado',
      pergunta: 'O recado de Maren.',
      opcoes: [
        { id: 'a', texto: '"A ceia está na mesa." Só isso.', efeitos: [{ tipo: 'flag', id: 'pe02_recado', valor: 'seco' }], ir: 'seco' },
        { id: 'b', texto: 'Contar o resto: Maren esperando, Wren desenhando a cadeira.', efeitos: [{ tipo: 'flag', id: 'pe02_recado', valor: 'verdade' }, { tipo: 'relacao', npc: 'godric', n: 1 }], ir: 'verdade' },
        { id: 'c', texto: 'Voltar e dizer a Maren que ele vem, sem falar com ele.', efeitos: [{ tipo: 'flag', id: 'pe02_recado', valor: 'mentira' }, { tipo: 'relacao', npc: 'maren', n: 2 }], ir: 'mentira' },
      ],
    },
    { rotulo: 'seco', tipo: 'fala', quem: 'godric', texto: '(a pena para no ar) Diga que eu vou tentar.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'verdade', tipo: 'narracao', texto: 'Godric larga a pena. Fica olhando a planilha, mas não está mais lendo.' },
    { tipo: 'fala', quem: 'godric', texto: '(baixo) Eu sei. (tira os óculos e esfrega os olhos) Eu sei.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'mentira', tipo: 'narracao', texto: 'Você dá meia-volta antes de abrir a porta da sala. Em casa, Maren sorri pela primeira vez no dia e põe um pão a mais no forno.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'A noite cai sobre Salgueira. Na cozinha dos Hawkins, a vela é acesa às seis, como sempre.' },
  ],
};

const JANTAR: CenaDaHistoria = {
  id: 'sec-pe02-jantar',
  titulo: 'A cadeira',
  capitulo: 8,
  ponto: 'cozinha-dos-hawkins',
  missao: 'sec-pe-02',
  condicao: { vista: 'sec-pe02-recado' },
  fundo: 'cozinha',
  telas: [
    { tipo: 'narracao', texto: 'Seis horas. A sopa no fogo, três pratos na mesa, Wren na janela.' },
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'pe02_recado', igual: 'verdade' }, relacao: { npc: 'godric', minimo: 15 } }, ir: 'vem' },
        { condicao: { flag: { id: 'pe02_recado', igual: 'seco' }, relacao: { npc: 'godric', minimo: 15 } }, ir: 'tarde' },
        { condicao: { flag: { id: 'pe02_recado', igual: 'verdade' } }, ir: 'tarde' },
      ],
      senao: 'nao-vem',
    },
    { rotulo: 'vem', tipo: 'narracao', texto: 'Às seis e dez, a porta. Godric entra com o casaco ainda abotoado, como visita.' },
    { tipo: 'narracao', texto: 'Ele fica vinte minutos. Fala do trabalho com a filha, das penas de coruja que ela achou, de um rastro que ela anotou errado e ele corrige com o dedo na toalha. Maren não diz quase nada. Serve a sopa duas vezes.' },
    { tipo: 'narracao', texto: 'Quando ele sai, leva debaixo do braço um caderno novo que Wren fez para ele, costurado com linha de pesca.' },
    { tipo: 'fala', quem: 'wren', texto: '(da janela, olhando a lanterna dele sumir na estrada) Ele ficou.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'godric_came', valor: true }, { tipo: 'relacao', npc: 'godric', n: 2 }, { tipo: 'relacao', npc: 'maren', n: 2 }] },
    { tipo: 'ir', ir: 'cadeira' },
    { rotulo: 'tarde', tipo: 'narracao', texto: 'A vela baixa. Maren recolhe a mesa, lava os pratos, apaga o fogo. Sobe sem dizer boa-noite.' },
    { tipo: 'narracao', texto: 'Quase meia-noite, a porta range. Godric janta sozinho na cozinha, a sopa fria, de casaco. Lá em cima, Maren ouve a colher no prato e não desce.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'godric_came_late', valor: true }, { tipo: 'relacao', npc: 'godric', n: 1 }, { tipo: 'relacao', npc: 'maren', n: 1 }] },
    { tipo: 'ir', ir: 'mentiu' },
    { rotulo: 'nao-vem', tipo: 'narracao', texto: 'A vela baixa até o castiçal. Maren espera sentada, as mãos no colo. Ninguém bate na porta.' },
    { tipo: 'fala', quem: 'wren', texto: '(levando o prato limpo de volta ao armário) Não serve mais, mãe.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'relacao', npc: 'maren', n: 1 }] },
    { rotulo: 'mentiu', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'pe02_recado', igual: 'mentira' } }, ir: 'descobre' }], senao: 'cadeira' },
    { rotulo: 'descobre', tipo: 'fala', quem: 'maren', texto: '(no dia seguinte, sem levantar a voz) Ele disse que nem sabia do recado. (pausa) Você me deu uma noite de esperança. Não faça isso de novo.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'maren_lied_to', valor: true }, { tipo: 'relacao', npc: 'maren', n: -3 }] },
    { rotulo: 'cadeira', tipo: 'narracao', texto: 'Na manhã seguinte, Maren olha a cadeira de Godric por um tempo longo.' },
    {
      tipo: 'escolha',
      id: 'cadeira',
      pergunta: 'Maren pergunta, sem olhar para você: "E a cadeira?"',
      opcoes: [
        { id: 'a', texto: '"Deixe posta."', ir: 'decide' },
        { id: 'b', texto: '"Pode parar de esperar."', ir: 'decide' },
        { id: 'c', texto: '"Isso é com você."', ir: 'decide' },
      ],
    },
    { rotulo: 'decide', tipo: 'fala', quem: 'maren', texto: '(como se você não tivesse dito nada) Eu sei o que eu vou fazer. Só queria ouvir alguém falar em voz alta.' },
    { tipo: 'ramo', casos: [{ condicao: { ou: [{ flag: { id: 'godric_came' } }, { flag: { id: 'godric_came_late' } }] }, ir: 'mantem' }], senao: 'para' },
    { rotulo: 'mantem', tipo: 'narracao', texto: 'Ela deixa o prato limpo na mesa, com a colher virada para baixo. Não por esperança. Porque é dele.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'maren_chair', valor: 'kept' }] },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'para', tipo: 'narracao', texto: 'Ela guarda o terceiro prato no fundo do armário e encosta a cadeira na parede. Depois varre a cozinha inteira, devagar, como quem termina uma coisa.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'maren_chair', valor: 'ended' }] },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Wren arranca a página com o desenho da cadeira e cola na porta do armário.' },
  ],
};

export const CENAS_DE_PE02: readonly CenaDaHistoria[] = [MESA, RECADO, JANTAR];
