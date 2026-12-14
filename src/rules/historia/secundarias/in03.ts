import type { CenaDaHistoria } from '../tipos';

/**
 * IN-03 — O Escriturário de Eldraven (`SEC_INVESTIGACOES.md`, aprovado em 29/11/2026). Nas duas rotas, Caps. V–VIII,
 * com Piers ≥ 10 (se o Guardião não o conhece, é o primeiro encontro). Quatro pistas (`in03_clues`); sem três delas, não
 * há prova para expor Piers (a opção fica trancada). Eco no Cap. IX (o mercador). Textos: **proposta, a confirmar**.
 */

const ESCRITORIO: CenaDaHistoria = {
  id: 'sec-in03-escritorio',
  titulo: 'O escritório do escriturário',
  capitulo: 5,
  ponto: 'escritorio-do-escrivao',
  missao: 'sec-in-03',
  fundo: 'escritorio',
  telas: [
    { tipo: 'narracao', texto: 'Um escritório estreito em cima de um armazém de grão. Cheira a poeira de trigo e a tinta. No chão, entre dois livros de contas, o corpo de um homem de mangas de lã.' },
    { tipo: 'narracao', texto: 'Na porta, um homem gordo, de anéis em todos os dedos, enxuga a testa com um lenço bordado.' },
    { tipo: 'fala', quem: 'piers', texto: 'Piers Tallowmere, mercador. Todo mundo em Eldraven me deve alguma coisa, ou eu devo a eles. (olha o corpo) Alguém matou um homem que contava grão, {apelido:piers}. Isso é ruim para os dois lados.' },
    {
      tipo: 'investigar',
      id: 'escritorio',
      texto: 'O escritório.',
      minimo: 1,
      pontos: [
        { id: 'livro', rotulo: 'O livro rasgado', x: 30, y: 66, texto: 'Um dos livros teve páginas arrancadas. Nas que sobraram, as colunas de saída de grão não batem com as de entrada: sai mais do que entra, mês após mês.', efeitos: [{ tipo: 'somar', id: 'in03_clues', n: 1 }] },
        { id: 'corpo', rotulo: 'O escriturário', x: 56, y: 72, texto: 'Aldo Penwick, escriturário dos depósitos imperiais. Um golpe só, na nuca. Quem matou não quis olhar o rosto dele.' },
        { id: 'janela', rotulo: 'A janela', x: 80, y: 36, texto: 'Dá para o pátio do armazém. Quem sobe pela escada de fora entra sem passar pela rua.' },
      ],
    },
    { tipo: 'narracao', texto: 'Três pessoas tinham motivo ou ocasião: um rival da guilda, uma agente imperial que passou pela cidade e o ajudante do escriturário.' },
    {
      tipo: 'investigar',
      id: 'suspeitos',
      texto: 'Os suspeitos.',
      minimo: 1,
      pontos: [
        { id: 'rival', rotulo: 'O rival da guilda', x: 22, y: 56, texto: 'Ele odiava Aldo e diz isso alto, na frente de todo mundo. Quem mata não costuma gritar.' },
        { id: 'agente', rotulo: 'A agente imperial', x: 50, y: 50, texto: 'Passou a noite do crime no posto imperial, com a assinatura do sargento no livro da guarda. Tem álibi.', efeitos: [{ tipo: 'somar', id: 'in03_clues', n: 1 }] },
        { id: 'ajudante', rotulo: 'O ajudante', x: 78, y: 56, texto: 'Wat Ferrow copia os livros de Aldo há dois anos. Você pede que ele conte as moedas de uma pilha. Ele erra no sete. As colunas falsas foram escritas por alguém que sabe contar.', efeitos: [{ tipo: 'somar', id: 'in03_clues', n: 1 }] },
      ],
    },
    { tipo: 'narracao', texto: 'Ao sair, você sente que alguém do armazém olha você descer a escada.' },
  ],
};

const LIVRO: CenaDaHistoria = {
  id: 'sec-in03-livro',
  titulo: 'O segundo livro',
  capitulo: 5,
  ponto: 'escritorio-do-escrivao',
  missao: 'sec-in-03',
  condicao: { vista: 'sec-in03-escritorio' },
  fundo: 'escritorio',
  telas: [
    { tipo: 'narracao', texto: 'De noite, o ajudante bate na sua porta, sem fôlego.' },
    { tipo: 'fala', quem: 'ajudante', expressao: 'medo', texto: 'Eu só copiava, {apelido:ajudante}. Copiava o que me davam. Quem me dava era o Gil Marrock. (engole em seco) O Gil é homem do seu Piers.' },
    { tipo: 'narracao', texto: 'A casa de Piers fica atrás do mercado. Ele não está. A criada deixa você esperar no escritório dele.' },
    {
      tipo: 'investigar',
      id: 'casa',
      texto: 'O escritório de Piers.',
      minimo: 1,
      pontos: [
        { id: 'segundo', rotulo: 'O segundo livro', x: 34, y: 54, texto: 'Na gaveta trancada, o segundo volume do livro de contas de Piers. Ele vende grão para os depósitos imperiais e, no mesmo mês, para as aldeias do Sul que juram não comprar nada do Império. Para os dois lados.', efeitos: [{ tipo: 'somar', id: 'in03_clues', n: 1 }] },
        { id: 'cofre', rotulo: 'O cofre', x: 72, y: 62, texto: 'Trancado. Em cima dele, um anel de selo com as iniciais G. M., esquecido.' },
      ],
    },
    { tipo: 'narracao', texto: 'Piers entra, vê o livro na sua mão e se senta devagar.' },
    { tipo: 'fala', quem: 'piers', texto: '(fecha os olhos) Eu vendo para quem paga. Sempre vendi. Aldo descobriu, e o Gil foi longe demais. Eu não mandei matar ninguém. (pausa) Mas eu sabia que o Gil resolvia as coisas.' },
    {
      tipo: 'escolha',
      id: 'piers',
      importante: true,
      pergunta: 'O que fazer com Piers?',
      opcoes: [
        {
          id: 'a',
          texto: 'Expô-lo à guilda e às autoridades de Eldervar.',
          trancada: { condicao: { flag: { id: 'in03_clues', minimo: 3 } }, razao: 'Sem provas, ninguém em Eldervar vai ouvir.' },
          efeitos: [{ tipo: 'flag', id: 'piers_exposed', valor: true }, { tipo: 'relacao', npc: 'piers', n: -3 }],
          ir: 'expor',
        },
        { id: 'b', texto: 'Acobertá-lo.', efeitos: [{ tipo: 'flag', id: 'piers_covered', valor: true }, { tipo: 'flag', id: 'intel_depots', valor: true }, { tipo: 'relacao', npc: 'piers', n: 2 }, { tipo: 'tendencia', eixo: 'poder', n: 1 }], ir: 'acobertar' },
        { id: 'c', texto: 'Exigir que ele entregue o Gil, sem expô-lo.', efeitos: [{ tipo: 'flag', id: 'piers_handed', valor: true }], ir: 'entregar' },
      ],
    },
    { rotulo: 'expor', tipo: 'narracao', texto: 'Você leva os dois livros à guilda. Em uma semana, a banca de Piers está fechada com tábuas, e ele, na cadeia da guilda, esperando os juízes de Eldervar. Gil Marrock some antes de ser preso.' },
    { tipo: 'fala', quem: 'piers', expressao: 'raiva', texto: '(atrás das grades, sem raiva) Justo. Mas quem vai vender grão para as aldeias agora, {apelido:piers}?' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'acobertar', tipo: 'narracao', texto: 'Você devolve o livro à gaveta. Piers solta o ar e, sem que você peça, abre um mapa de carroceiro.' },
    { tipo: 'fala', quem: 'piers', texto: 'Depósitos. Imperiais. Três, na fronteira. (marca com o polegar) Isso é de graça. A gente tem um morto em comum agora.' },
    { tipo: 'narracao', texto: 'A morte de Aldo Penwick fica sem culpado.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'entregar', tipo: 'narracao', texto: 'Piers demora a responder. Dois dias depois, Gil Marrock é entregue à guarda da guilda, de mãos amarradas, por homens de Piers. Ninguém pergunta quem o amarrou.' },
    { tipo: 'fala', quem: 'piers', texto: '(sem olhar para você) Está feito. Não me peça mais nada este ano.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Wat Ferrow volta a copiar livros, agora para outro escriturário. Ainda erra no sete.' },
  ],
};

export const CENAS_DE_IN03: readonly CenaDaHistoria[] = [ESCRITORIO, LIVRO];
