import type { CenaDaHistoria } from '../tipos';

/**
 * Capítulo IV — Rota B: o campo com Edran. Salgueira, os lugares não examinados, Namar, a Chamada e as notícias do
 * Conselho (decidido sem o Guardião). Fonte: `docs/narrativa/CAP_IV.md` (parte 3, aprovado em 29/11/2026), os nós
 * `b_journey`…`b_end` da árvore e `SISTEMAS.md` (3.1 e 4.3). Os números são os da árvore; as falas foram escritas na
 * implementação (lote 2) e foram **aprovadas pelo Yuri em 09/12/2026**.
 */

const SALGUEIRA: CenaDaHistoria = {
  id: 'c04-b-salgueira',
  titulo: 'Salgueira',
  capitulo: 4,
  ponto: 'casa-dos-hawkins',
  principal: true,
  condicao: { vista: 'c04-b-godric-vesemir' },
  fundo: 'vila',
  telas: [
    { tipo: 'narracao', texto: 'O caminho para os lugares não examinados passa por Salgueira. Fumaça de lenha, galinhas soltas, uma escola de uma sala só.' },
    { tipo: 'narracao', texto: 'Maren Hawkins abre a porta antes de vocês baterem. Tem farinha nas mãos e uma pergunta nos olhos.' },
    { tipo: 'fala', quem: 'maren', expressao: 'medo', texto: 'Entrem. Tem pão. (pausa) Godric já foi, não foi?' },
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'wren_ressentida' } }, ir: 'wren-fria' },
        { condicao: { flag: { id: 'wren_notebook' } }, ir: 'wren-caderno' },
      ],
      senao: 'wren',
    },
    { rotulo: 'wren-fria', tipo: 'narracao', texto: 'Wren está no quintal. Quando vê você, vira o rosto. Ainda não esqueceu a sala da cria.' },
    { tipo: 'ir', ir: 'quintal' },
    { rotulo: 'wren-caderno', tipo: 'fala', quem: 'wren', expressao: 'feliz', texto: '(correndo até você) A página das datas ajudou? Eu fiz outra, com mais setas!' },
    { tipo: 'ir', ir: 'quintal' },
    { rotulo: 'wren', tipo: 'fala', quem: 'wren', expressao: 'feliz', texto: '{apelido:wren}! E o Edran! Vocês vieram mesmo!' },
    { rotulo: 'quintal', tipo: 'narracao', texto: 'Edran se agacha no barro do quintal e chama Wren com um gesto. Ela vem, mesmo emburrada, mesmo sem querer.' },
    { tipo: 'fala', quem: 'edran', texto: 'Quer aprender a ler o chão? Então olha. Não com pressa. O chão fala devagar.' },
    {
      tipo: 'investigar',
      id: 'rastros',
      texto: 'Edran aponta as marcas no barro. Você e Wren tentam ler cada uma.',
      minimo: 2,
      pontos: [
        { id: 'raposa', rotulo: 'Pegada pequena', x: 26, y: 62, texto: 'Quatro dedos, unhas marcadas. Uma raposa, de madrugada, atrás das galinhas. Wren adivinha antes de você.' },
        { id: 'bota', rotulo: 'Marca de bota', x: 52, y: 74, texto: 'A bota de Edran, funda no calcanhar. "Quem pisa assim está cansado", ele diz. Wren olha para ele de outro jeito.' },
        { id: 'cascos', rotulo: 'Cascos na estrada', x: 76, y: 58, texto: 'Cascos de cervo, na estrada, no meio da vila. Cervos não entram em vila. Todos indo para o norte.' },
      ],
    },
    { tipo: 'fala', quem: 'wren', expressao: 'feliz', texto: 'Amanhã eu vou ler o chão inteiro da vila. E anotar.' },
    { tipo: 'narracao', texto: 'Na hora de sair, Maren entrega um pão embrulhado e segura sua mão um instante a mais.' },
    { tipo: 'fala', quem: 'maren', expressao: 'medo', texto: 'Ele mandou alguma coisa? Qualquer coisa?' },
    {
      tipo: 'escolha',
      id: 'maren',
      pergunta: 'O que você diz a Maren?',
      opcoes: [
        { id: 'a', texto: 'Contar o que Godric disse e que ele prometeu escrever.', condicao: { flag: { id: 'godric_letter' } }, efeitos: [{ tipo: 'relacao', npc: 'maren', n: 2 }], ir: 'carta' },
        { id: 'b', texto: 'Contar só o que ele disse.', efeitos: [{ tipo: 'relacao', npc: 'maren', n: 1 }], ir: 'disse' },
        { id: 'c', texto: 'Calar.', ir: 'calar' },
      ],
    },
    { rotulo: 'carta', tipo: 'fala', quem: 'maren', expressao: 'feliz', texto: 'Ele vai escrever? (ri, sem acreditar, e acredita mesmo assim) Então eu espero. Já sei esperar.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'disse', tipo: 'fala', quem: 'maren', expressao: 'feliz', texto: '"Volte com fatos." É bem ele. (sorri, cansada) Obrigada por me dizer, pelo menos.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'calar', tipo: 'narracao', texto: 'Você não diz nada. Maren entende o silêncio e não pergunta mais.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Quando vocês deixam Salgueira, Wren está no meio da estrada, agachada, olhando o chão. Não levanta a cabeça para acenar.' },
  ],
};

const LOCAIS_NAO_EXAMINADOS: CenaDaHistoria = {
  id: 'c04-b-unexamined',
  titulo: 'Os locais não examinados',
  capitulo: 4,
  ponto: 'trilha-dos-herbivoros',
  principal: true,
  condicao: { vista: 'c04-b-salgueira' },
  fundo: 'floresta',
  telas: [
    { tipo: 'narracao', texto: 'De volta à floresta de Velária. Edran abre o mapa com os três lugares marcados e nunca examinados.' },
    { tipo: 'fala', quem: 'edran', texto: 'Um por dia, se precisar. Mas a gente vai ver os três.' },
    {
      tipo: 'investigar',
      id: 'lugares',
      texto: 'Examine os lugares marcados no mapa de Edran.',
      minimo: 3,
      pontos: [
        { id: 'leito', rotulo: 'O leito seco', x: 20, y: 70, texto: 'Um riacho que secou de uma vez, com os peixes ainda no barro. A terra se desfaz em pó escuro quando vocês pisam.' },
        { id: 'bosque', rotulo: 'O bosque vazio', x: 44, y: 40, texto: 'Ninhos inteiros, sem um pássaro. Tocas sem dono. Nenhum osso, nenhum resto: os bichos não morreram aqui. Foram embora.' },
        { id: 'trilha', rotulo: 'A trilha dos herbívoros', x: 68, y: 62, texto: 'Cervos, javalis, lebres, lado a lado, sem fugir uns dos outros. Edran: "Isso não é fuga. É procissão."' },
        { id: 'botas', rotulo: 'Pegadas de botas', x: 84, y: 30, texto: 'No meio dos cascos, botas de cidade, em linha reta. Sem pressa, sem desvio, sem parar para comer.' },
      ],
    },
    { tipo: 'fala', quem: 'edran', expressao: 'surpresa', texto: '(agachado sobre as botas) É o pesquisador. O Pryce. Eu conheço essa sola.' },
    { tipo: 'fala', quem: 'edran', expressao: 'medo', texto: 'Olha como ele pisa. Ninguém arrastou ele. Ele andou como quem foi chamado.' },
    { tipo: 'narracao', texto: 'As pegadas seguem para o leste, na direção dos pântanos. Vocês as seguem até a luz acabar.' },
  ],
};

const NOITE_COM_EDRAN: CenaDaHistoria = {
  id: 'c04-b-night-edran',
  titulo: 'A noite: Edran e o terreno',
  capitulo: 4,
  ponto: 'fogueira-de-edran',
  principal: true,
  condicao: { vista: 'c04-b-unexamined' },
  fundo: 'acampamento',
  telas: [
    { tipo: 'narracao', texto: 'Fogueira pequena, para não chamar atenção. Edran tira do bolso um papel dobrado tantas vezes que já está macio, e fica olhando para ele.' },
    { tipo: 'narracao', texto: 'É um mapa. Não da floresta: de um terreno, com uma casa desenhada a lápis, perto de Trigalva.' },
    { tipo: 'narracao', texto: 'Ele não diz nada. Não pede nada. Só olha.' },
    {
      tipo: 'escolha',
      id: 'terreno',
      pergunta: 'Você pergunta sobre o mapa?',
      opcoes: [
        { id: 'a', texto: 'Perguntar o que é aquele lugar.', efeitos: [{ tipo: 'relacao', npc: 'edran', n: 2 }, { tipo: 'flag', id: 'edran_terreno', valor: true }], ir: 'perguntar' },
        { id: 'b', texto: 'Não perguntar. Deixar ele com o papel.', ir: 'calar' },
      ],
    },
    { rotulo: 'perguntar', tipo: 'fala', quem: 'edran', texto: '(depois de um tempo) Um terreno. Perto de Trigalva. Tem água boa e ninguém por perto. Faltam umas moedas. Muitas moedas.' },
    { tipo: 'fala', quem: 'edran', expressao: 'feliz', texto: 'Quando isso acabar, eu compro. Planto alguma coisa que não morra. (ri baixo) Não conta pra ninguém, {apelido:edran}.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'calar', tipo: 'narracao', texto: 'Você não pergunta. Depois de um tempo, Edran dobra o papel e guarda no bolso de dentro, junto do peito.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'É a primeira vez que você o vê pensar em alguma coisa depois. Depois da floresta, depois da criatura, depois de tudo.' },
  ],
};

const FRONTEIRA_DE_NAMAR: CenaDaHistoria = {
  id: 'c04-b-namar',
  titulo: 'A fronteira de Namar',
  capitulo: 4,
  ponto: 'posto-dos-vigias',
  principal: true,
  condicao: { vista: 'c04-b-night-edran' },
  fundo: 'pantano',
  telas: [
    { tipo: 'narracao', texto: 'As botas de Ansel Pryce não estão mais sozinhas. Outras se juntam a elas: pés descalços, sandálias de camponês, todas na mesma linha. Até a água dos Charcos de Namar.' },
    { tipo: 'narracao', texto: 'Uma voz manda vocês pararem. Vigias com lanças e lanternas saem da névoa. Isto aqui já é Nythara.' },
    { tipo: 'narracao', texto: 'Um velho de mãos grossas de cera e uma mulher de bolsa de ervas no ombro vêm atrás deles.' },
    { tipo: 'fala', quem: 'bram', texto: 'Bram Ostrel. Cuido das lanternas. Vocês estão seguindo alguém, {apelido:bram}. Quem?' },
    { tipo: 'narracao', texto: 'Edran mostra o desenho da sola, copiado no caderno de Vesemir. A mulher das ervas olha uma vez e desvia os olhos.' },
    { tipo: 'fala', quem: 'nerys', expressao: 'medo', texto: 'Nerys Aldermere. Curandeira. (baixo) Essa bota a gente conhece. Esse também andou.' },
    { tipo: 'fala', quem: 'edran', texto: 'Andou pra onde?' },
    { tipo: 'fala', quem: 'bram', expressao: 'medo', texto: 'Fiquem esta noite. Se quiserem entender, vão ver com os próprios olhos.' },
  ],
};

const A_CHAMADA: CenaDaHistoria = {
  id: 'c04-b-chamada',
  titulo: 'A Chamada',
  capitulo: 4,
  ponto: 'lanternas-do-lago',
  principal: true,
  condicao: { vista: 'c04-b-namar' },
  fundo: 'lanternas',
  telas: [
    { tipo: 'narracao', texto: 'Meia-noite. Um barulho de porta. Um pescador sai de casa descalço, de olhos abertos e vazios, e começa a andar para o norte.' },
    { tipo: 'narracao', texto: 'Não tropeça. Não olha para os lados. Anda como as botas de Ansel andavam.' },
    { tipo: 'narracao', texto: 'Bram corre pela beira do lago acendendo as lanternas, uma atrás da outra. Quando a luz bate no rosto do homem, ele hesita. Às vezes, para.' },
    { tipo: 'fala', quem: 'nerys', expressao: 'medo', texto: 'É a Chamada. Ele está ouvindo alguma coisa que a gente não ouve.' },
    { tipo: 'fala', quem: 'edran', expressao: 'medo', texto: '{apelido:edran}. Decide. Rápido.' },
    {
      tipo: 'escolha',
      id: 'chamada',
      importante: true,
      pergunta: 'O que você faz com o homem que anda para o norte?',
      opcoes: [
        { id: 'a', texto: 'Segurá-lo à força.', efeitos: [{ tipo: 'relacao', npc: 'nerys', n: 3 }, { tipo: 'relacao', npc: 'edran', n: 2 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }, { tipo: 'flag', id: 'pescador', valor: 'segurou' }], ir: 'segurar' },
        { id: 'b', texto: 'Segui-lo sem interferir.', efeitos: [{ tipo: 'relacao', npc: 'nerys', n: -2 }, { tipo: 'flag', id: 'edran_hardened', valor: true }, { tipo: 'tendencia', eixo: 'saber', n: 1 }, { tipo: 'flag', id: 'pescador', valor: 'seguiu' }], ir: 'seguir' },
        { id: 'c', texto: 'Entregá-lo a Bram e às lanternas.', efeitos: [{ tipo: 'relacao', npc: 'bram', n: 2 }, { tipo: 'flag', id: 'pescador', valor: 'bram' }], ir: 'bram' },
      ],
    },
    { rotulo: 'segurar', tipo: 'narracao', texto: 'Você e Edran o derrubam na lama. Ele não grita, não luta com raiva: só tenta continuar andando, mesmo no chão.' },
    { tipo: 'narracao', texto: 'Nerys ajoelha e põe a mão no peito dele. Fica pálida.' },
    { tipo: 'fala', quem: 'nerys', expressao: 'surpresa', texto: 'Tem alguma coisa se mexendo. Aqui dentro. (respira) Ele vive esta noite. Por sua causa.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'seguir', tipo: 'narracao', texto: 'Vocês o seguem a distância. No caminho, outros se juntam: uma mulher, um menino, um velho. Uma fila silenciosa sob a lua.' },
    { tipo: 'narracao', texto: 'Ao pé de uma serra, o pescador para. Cai. Quando vocês chegam, o corpo já está seco, como o da cria.' },
    { tipo: 'fala', quem: 'edran', expressao: 'medo', texto: '(muito baixo) A gente só olhou.' },
    { tipo: 'narracao', texto: 'Mas agora vocês sabem o caminho: uma fenda na serra que os de Namar chamam de Caverna Muda. Nerys não fala com você a noite inteira.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'bram', tipo: 'narracao', texto: 'Bram ergue a lanterna mais forte diante do rosto do homem e não sai da frente dele. O pescador para junto da luz, tremendo.' },
    { tipo: 'fala', quem: 'bram', expressao: 'feliz', texto: 'Pronto. Pronto. Você ficou.' },
    { tipo: 'narracao', texto: 'Ele vive. Mas de manhã está com febre, e os olhos ainda procuram o norte.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'As lanternas do lago queimam até o amanhecer.' },
  ],
};

const O_QUE_NAMAR_SABE: CenaDaHistoria = {
  id: 'c04-b-namar-knows',
  titulo: 'O que Namar sabe',
  capitulo: 4,
  ponto: 'casa-de-nerys',
  principal: true,
  condicao: { vista: 'c04-b-chamada' },
  fundo: 'pantano',
  telas: [
    { tipo: 'narracao', texto: 'Na casa de Nerys, entre ervas penduradas e potes de barro, ela e Bram finalmente falam.' },
    { tipo: 'fala', quem: 'bram', expressao: 'medo', texto: 'Faz meses. Primeiro um, depois outro. Sempre de noite, sempre para o norte. Nenhum volta.' },
    { tipo: 'fala', quem: 'edran', expressao: 'raiva', texto: 'Meses. E ninguém avisou o Sul?' },
    { tipo: 'fala', quem: 'bram', expressao: 'medo', texto: '(olha para as mãos) Nythara pediu silêncio. "O véu vê o que a lanterna não vê." A gente obedeceu.' },
    { tipo: 'narracao', texto: 'O véu. As Morvárias de Nythara sabiam, e escolheram não dizer. Você guarda a frase para contar a Godric.' },
    { tipo: 'fala', quem: 'nerys', texto: 'Eu chamo de "o bicho que mora dentro". Entra, cresce, e um dia a pessoa levanta e vai.' },
    { tipo: 'fala', quem: 'edran', expressao: 'surpresa', texto: 'A cria. A cria da estação secou assim. Por dentro.' },
    { tipo: 'narracao', texto: 'Nerys fica muito quieta. Você vê o momento exato em que ela entende.' },
    { tipo: 'fala', quem: 'nerys', texto: 'Então não é só gente. (pausa) O pesquisador de vocês, o Vesemir. Ele guardou amostras? Eu preciso ver, {apelido:nerys}.' },
  ],
};

const NOTICIAS_DO_CONSELHO: CenaDaHistoria = {
  id: 'c04-b-council-news',
  titulo: 'Notícias do Conselho',
  capitulo: 4,
  ponto: 'posto-dos-vigias',
  principal: true,
  condicao: { vista: 'c04-b-namar-knows' },
  fundo: 'pantano',
  telas: [
    { tipo: 'narracao', texto: 'Um mensageiro do Sul chega ao posto dos vigias com duas cartas lacradas. Uma letra firme e econômica; outra, apressada e cheia de borrões.' },
    { tipo: 'fala', quem: 'godric', texto: '(a carta de Godric) O Conselho decidiu. Seguem os termos. Mantenham o relatório atualizado.' },
    {
      tipo: 'ramo',
      // SISTEMAS.md 3.1: na Rota B a resolução sai sem o Guardião (base H+1, relatório e despedida já somados)
      casos: [
        { condicao: { diferenca: { de: 'H', menos: 'C', minimo: 2 } }, ir: 'r1' },
        { condicao: { diferenca: { de: 'C', menos: 'H', minimo: 2 } }, ir: 'r2' },
      ],
      senao: 'r3',
    },
    { rotulo: 'r1', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'conselho', valor: 'R1' }] },
    { tipo: 'narracao', texto: 'O Auxílio de Caça foi aceito. Caçadores e tropas do Império, com clérigos, poderão andar pelo Sul por noventa dias.' },
    { tipo: 'fala', quem: 'vesemir', expressao: 'raiva', texto: '(a carta de Vesemir) Eles não ouviram. Ou ouviram e não quiseram saber. Tome cuidado com quem aparecer na floresta de armadura.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'r2', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'conselho', valor: 'R2' }] },
    { tipo: 'narracao', texto: 'Nada de exército. Uma Comissão de Investigação, de sessenta dias, com cartas de mandato para vocês e acesso a Namar.' },
    { tipo: 'fala', quem: 'vesemir', texto: '(a carta de Vesemir) Um velho mago de Nocthera, Orlan, se ofereceu para ajudar. Eu acho que ele sabe de coisas que não disse.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'r3', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'conselho', valor: 'R3' }] },
    { tipo: 'narracao', texto: 'Os caçadores podem entrar, mas sob o comando de Brenna Rathmore, a capitã-general do Sul, e por trinta dias.' },
    { tipo: 'fala', quem: 'vesemir', expressao: 'medo', texto: '(a carta de Vesemir) Ninguém saiu satisfeito. Isso me preocupa mais do que qualquer outra coisa.' },
    {
      rotulo: 'fim',
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'godric_letter' } }, ir: 'maren' }],
      senao: 'fecha',
    },
    { rotulo: 'maren', tipo: 'narracao', texto: 'No pé da carta de Godric, numa letra menor e mais torta: "Escrevi para Maren."' },
    { rotulo: 'fecha', tipo: 'narracao', texto: 'Edran lê as duas cartas duas vezes. Depois as joga no fogo.' },
    { tipo: 'fala', quem: 'edran', expressao: 'raiva', texto: 'Eles decidiram lá. A gente decide aqui.' },
  ],
};

const CAMINHO_DA_CAVERNA_MUDA: CenaDaHistoria = {
  id: 'c04-b-end',
  titulo: 'O caminho da Caverna Muda',
  capitulo: 4,
  ponto: 'trilha-da-serra',
  principal: true,
  condicao: { vista: 'c04-b-council-news' },
  fundo: 'pantano',
  telas: [
    { tipo: 'narracao', texto: 'Na beira do charco, Nerys aponta para o norte, onde a névoa termina numa serra escura.' },
    { tipo: 'fala', quem: 'nerys', texto: 'Os que andam vão todos para lá. Para a fenda na serra. A gente chama de Caverna Muda: lá dentro, nem o eco responde.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'wren_notebook' } }, ir: 'datas' }],
      senao: 'edran',
    },
    { rotulo: 'datas', tipo: 'narracao', texto: 'Você tira do bolso a página de Wren. As setas das datas, se seguidas ao contrário, apontam para a mesma serra.' },
    { rotulo: 'edran', tipo: 'fala', quem: 'edran', texto: 'Vamos de manhã.' },
    { tipo: 'narracao', texto: 'Ninguém dorme direito naquela noite. Lá longe, para além da névoa, a serra parece esperar.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'capitulo', n: 5 }] },
  ],
};

export const CENAS_DO_CAPITULO_4_ROTA_B: readonly CenaDaHistoria[] = [
  SALGUEIRA,
  LOCAIS_NAO_EXAMINADOS,
  NOITE_COM_EDRAN,
  FRONTEIRA_DE_NAMAR,
  A_CHAMADA,
  O_QUE_NAMAR_SABE,
  NOTICIAS_DO_CONSELHO,
  CAMINHO_DA_CAVERNA_MUDA,
];
