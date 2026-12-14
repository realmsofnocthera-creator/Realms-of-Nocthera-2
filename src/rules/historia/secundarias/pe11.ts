import type { CenaDaHistoria } from '../tipos';

/**
 * PE-11 — O Arquimago que Ninguém Ouve (`SEC_PESSOAIS.md`, aprovado em 29/11/2026). Rota A, depois da conversa com
 * Orlan na galeria do Conselho (no jogo, Cap. IV; vai até o IX, enquanto Orlan vive: **proposta**). Orlan quer
 * mostrar a alguém o campo das Três Estacas, onde uma vila inteira sumiu sem deixar corpo. A missão só mostra o que se
 * vê (vidro negro em anel); a quem as notas vão (`orlan_notes`) ecoa no Cap. XIV. Textos: **proposta, a confirmar**.
 */

const PEDIDO: CenaDaHistoria = {
  id: 'sec-pe11-pedido',
  titulo: 'Ninguém quer ouvir um velho',
  capitulo: 4,
  ponto: 'galeria-do-paco',
  missao: 'sec-pe-11',
  fundo: 'salao',
  telas: [
    { tipo: 'narracao', texto: 'Orlan Mereth está na galeria, sozinho, de frente para um mapa antigo do ducado. Tem um dedo pousado num ponto sem nome a um dia de Eldervar.' },
    { tipo: 'fala', quem: 'orlan', texto: '{apelido:orlan}. Eu levei este mapa a três conselhos. Nos três, me agradeceram e me mandaram descansar. (bate no ponto) As Três Estacas. Uma vila de oitenta almas. Há doze anos, numa noite, todas sumiram.' },
    { tipo: 'fala', quem: 'orlan', texto: 'Eles não morreram. Entraram na terra, como quem tem endereço. (vira-se) Venha comigo ver o campo. Mas antes me diga: o que você viu, lá fora?' },
    {
      tipo: 'escolha',
      id: 'pergunta',
      pergunta: 'Orlan espera, com os olhos claros fixos em você.',
      opcoes: [
        { id: 'a', texto: 'Contar o que viu, sem enfeitar.', efeitos: [{ tipo: 'relacao', npc: 'orlan', n: 2 }], ir: 'viu' },
        { id: 'b', texto: 'Contar o que acha que está acontecendo.', efeitos: [{ tipo: 'relacao', npc: 'orlan', n: 1 }], ir: 'acha' },
        { id: 'c', texto: 'Ficar calado e só ouvir.', efeitos: [{ tipo: 'relacao', npc: 'orlan', n: 1 }], ir: 'calado' },
      ],
    },
    { rotulo: 'viu', tipo: 'fala', quem: 'orlan', texto: '(anota tudo num caderno de capa gasta, devagar) Obrigado. Faz anos que ninguém me conta o que viu. Só o que acha.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'acha', tipo: 'fala', quem: 'orlan', expressao: 'feliz', texto: '(sorri) Todo mundo acha alguma coisa. Venha ver o campo, e depois a gente acha junto.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'calado', tipo: 'fala', quem: 'orlan', expressao: 'feliz', texto: '(ri baixo) Um ouvinte. Raro como ouro. Então ouça isto: amanhã, ao nascer do sol, na estrada do Leste.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Ele enrola o mapa com mãos que tremem um pouco, e não é de frio.' },
  ],
};

const COLINA: CenaDaHistoria = {
  id: 'sec-pe11-colina',
  titulo: 'O campo das Três Estacas',
  capitulo: 4,
  ponto: 'colina-das-tres-estacas',
  missao: 'sec-pe-11',
  condicao: { vista: 'sec-pe11-pedido' },
  fundo: 'estrada',
  telas: [
    { tipo: 'narracao', texto: 'Uma colina baixa com três estacas de madeira podre, o que sobrou da cerca da vila. Não há casas, não há ruínas, não há ossos. Só capim mais verde que o resto, em círculo.' },
    { tipo: 'fala', quem: 'orlan', texto: '(apoiado no cajado, sem fôlego) Aqui ficava o poço. Ali, a praça. Cave onde o capim é mais verde.' },
    {
      tipo: 'investigar',
      id: 'cavar',
      texto: 'O campo.',
      minimo: 1,
      pontos: [
        { id: 'anel', rotulo: 'O capim verde', x: 46, y: 66, texto: 'A um palmo de fundura, a pá bate em algo duro. Vidro negro, liso, num anel do tamanho de uma praça. Como se a terra tivesse derretido e esfriado de uma vez.', efeitos: [{ tipo: 'flag', id: 'orlan_field', valor: true }, { tipo: 'flag', id: 'orlan_glass', valor: true }] },
        { id: 'estacas', rotulo: 'As estacas', x: 78, y: 52, texto: 'Na estaca do meio, alguém riscou com faca uma data e um nome de criança. Os riscos são mais novos que a madeira.' },
      ],
    },
    { tipo: 'fala', quem: 'orlan', texto: '(ajoelha e passa a mão no vidro) Doze anos e ninguém cavou. (tira o caderno do manto) Minhas notas. Eu não vou viver para terminá-las. Leve a quem vai ler.' },
    {
      tipo: 'escolha',
      id: 'notas',
      importante: true,
      pergunta: 'A quem levar as notas de Orlan?',
      opcoes: [
        { id: 'a', texto: 'À duquesa Evelyne.', efeitos: [{ tipo: 'flag', id: 'orlan_notes', valor: 'evelyne' }, { tipo: 'relacao', npc: 'orlan', n: 1 }, { tipo: 'tendencia', eixo: 'poder', n: 1 }], ir: 'evelyne' },
        { id: 'b', texto: 'A Godric.', condicao: { vivo: 'godric' }, efeitos: [{ tipo: 'flag', id: 'orlan_notes', valor: 'godric' }, { tipo: 'relacao', npc: 'orlan', n: 2 }, { tipo: 'tendencia', eixo: 'saber', n: 1 }], ir: 'godric' },
        { id: 'c', texto: 'A ninguém. Ficam com você.', efeitos: [{ tipo: 'flag', id: 'orlan_notes', valor: 'none' }, { tipo: 'relacao', npc: 'orlan', n: 1 }], ir: 'ninguem' },
      ],
    },
    { rotulo: 'evelyne', tipo: 'fala', quem: 'orlan', texto: 'A duquesa tem soldados e tem pressa. É uma combinação perigosa. (entrega o caderno) Mas ela, pelo menos, lê até o fim.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'godric', tipo: 'fala', quem: 'orlan', texto: '(o rosto se abre) O velho Godric. Ele vai rir das minhas contas e depois refazer todas. (entrega o caderno) Diga a ele que eu errei de propósito na página nove, para ver se ele ainda presta atenção.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'ninguem', tipo: 'fala', quem: 'orlan', texto: '(segura o caderno mais um instante antes de soltar) Então que fique com quem viu o vidro. Talvez seja o melhor lugar.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Na volta, Orlan dorme sentado no cavalo, o queixo no peito. Você segura as rédeas dos dois até as muralhas de Eldervar.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'verbete', id: 'tres-estacas' }] },
  ],
};

export const CENAS_DE_PE11: readonly CenaDaHistoria[] = [PEDIDO, COLINA];
