import type { CenaDaHistoria, TelaDaCena } from '../tipos';

/**
 * Capítulo VI — A Noite dos Nomes (fecha o Ato II). As rotas se encontram no acampamento aos pés da serra: a viagem e a
 * ferida de Edran (Rota A), Namar e o reencontro (Rota B), e depois o comum: o clérigo e a curandeira, Wren no
 * acampamento, a Noite dos Nomes, o ancião ao amanhecer e "Amanhã, a toca". Fonte: `docs/narrativa/CAP_VI.md` (aprovado
 * em 29/11/2026), os nós `w_*` da árvore e `SISTEMAS.md` (2.2, 2.4, 3.2 e 4.3). Os números são os da árvore e da tabela
 * 4.3; as falas foram escritas na implementação (lote 4) e foram **aprovadas pelo Yuri em 10/12/2026**, assim como os efeitos
 * comentados como proposta. O ancião ainda não tem nome para o grupo (é do Cap. VII).
 */

/** "Edran" na Rota A, "Rhys" na Rota B: o doente do Guardião. */
function ramoDoAmigo(a: string, b: string): TelaDaCena {
  return { tipo: 'ramo', casos: [{ condicao: { rota: 'A' }, ir: a }], senao: b };
}

// ---------------------------------------------------------------- Rota A

const A_VIAGEM: CenaDaHistoria = {
  id: 'c06-a-viagem',
  titulo: 'A viagem à serra',
  capitulo: 6,
  ponto: 'subida-da-serra',
  principal: true,
  condicao: { rota: 'A', ou: [{ vista: 'c05-a-end' }, { vista: 'c05-a-end-mandato' }] },
  fundo: 'serra',
  telas: [
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'dobradica_2a', igual: 'namar' } }, ir: 'namar' },
        { condicao: { flag: { id: 'dobradica_2a', igual: 'mandato' } }, ir: 'mandato' },
      ],
      senao: 'todos',
    },
    { rotulo: 'namar', tipo: 'narracao', texto: 'Vocês sobem a serra em três: você, Edran, de pé e devagar, com uma corda no cinto por garantia, e Nerys, com as lanternas nas costas. Ela precisa da resina da caverna.' },
    { tipo: 'fala', quem: 'nerys', texto: 'Se uma das três coisas mora lá em cima, a gente vai buscar.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'mandato', tipo: 'narracao', texto: 'Você sobe com Godric e Vesemir, no passo do mandato. Edran ficou para trás, com Dunstan, Rhys e Nerys.' },
    { tipo: 'narracao', texto: 'Dois dias depois, a carroça de Dunstan chega ao acampamento. Edran vem deitado atrás, pálido, mas vivo. Não olha para você logo.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'promise_broken_edran' } }, ir: 'quebrada' }],
      senao: 'entendeu',
    },
    { rotulo: 'quebrada', tipo: 'fala', quem: 'edran', texto: 'Chegou primeiro, {apelido:edran}. Como mandava o papel.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'entendeu', tipo: 'fala', quem: 'edran', texto: 'Você foi pelo mandato. (dá de ombros, e dói) Eu teria ido também.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'todos', tipo: 'narracao', texto: 'Vocês sobem todos juntos, com seis dias de atraso. Quando chegam, o acampamento já está montado, e as melhores tendas têm dono.' },
    { tipo: 'fala', quem: 'vesemir', texto: 'Contaram a história do jeito deles. Agora a gente conta a nossa.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Aos pés da serra, barracas e fogueiras. E, acima, a serra sem um único pássaro.' },
    // E1 (proposta, a confirmar): uma escolha pequena com Edran no Cap. VI
    {
      tipo: 'escolha',
      id: 'tenda',
      pergunta: 'Antes de escurecer...',
      opcoes: [
        { id: 'a', texto: 'Ajudar Edran a armar a tenda dele, sem perguntar se ele precisa.', efeitos: [{ tipo: 'relacao', npc: 'edran', n: 2 }], ir: 'tenda-edran' },
        { id: 'b', texto: 'Ir ver com Godric o mapa da serra.', efeitos: [{ tipo: 'relacao', npc: 'godric', n: 1 }], ir: 'tenda-godric' },
      ],
    },
    { rotulo: 'tenda-edran', tipo: 'fala', quem: 'edran', texto: '(segurando a estaca torta) Eu dava conta. (pausa) Mas assim é mais rápido.' },
    { tipo: 'fim' },
    { rotulo: 'tenda-godric', tipo: 'fala', quem: 'godric', texto: '(sem tirar os olhos do mapa) Nenhum pássaro num raio de dois dias. Anote isso.' },
  ],
};

const A_FERIDA: CenaDaHistoria = {
  id: 'c06-a-ferida',
  titulo: 'Godric e a ferida',
  capitulo: 6,
  ponto: 'tenda-de-edran',
  principal: true,
  condicao: { rota: 'A', vista: 'c06-a-viagem' },
  fundo: 'caravana',
  telas: [
    { tipo: 'narracao', texto: 'Na tenda, Godric examina Edran à luz da lamparina. Põe a mão sob as costelas, onde o calor se move, e fica muito tempo calado.' },
    { tipo: 'fala', quem: 'godric', expressao: 'medo', texto: '(devagar, como quem pisa em gelo fino) Fragmento do Caos.' },
    { tipo: 'narracao', texto: 'É a palavra que ele evita há anos. Você vê quanto custa dizê-la.' },
    {
      tipo: 'ramo',
      // CAP_VI.md, A2: relação com Godric de pelo menos 20
      casos: [{ condicao: { relacao: { npc: 'godric', minimo: 20 } }, ir: 'loric' }],
      senao: 'fecha',
    },
    { rotulo: 'loric', tipo: 'fala', quem: 'godric', expressao: 'choro', texto: 'Meu pai, Loric, viu uma coisa assim. Muito antes de você chegar a Velária. (pausa) Ele arrancou os próprios olhos. Para não ver mais.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'relacao', npc: 'godric', n: 2 }] },
    { tipo: 'fala', quem: 'godric', texto: 'Eu não conto isso a ninguém. (olha para você) Agora contei.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'fecha', tipo: 'fala', quem: 'godric', texto: '(fecha o caderno) Não é um assunto para esta tenda.' },
    { rotulo: 'fim', tipo: 'fala', quem: 'edran', texto: '(de olhos fechados) Pode falar o nome da coisa, Godric. Eu já escutei pior.' },
  ],
};

// ---------------------------------------------------------------- Rota B

const B_NAMAR: CenaDaHistoria = {
  id: 'c06-b-namar',
  titulo: 'De volta a Namar',
  capitulo: 6,
  ponto: 'casa-de-nerys',
  principal: true,
  condicao: { rota: 'B', vista: 'c05-b-end' },
  fundo: 'pantano',
  telas: [
    { tipo: 'narracao', texto: 'Vocês descem a Namar em dois dias, com Rhys ardendo em febre, apoiado no ombro de Edran.' },
    { tipo: 'narracao', texto: 'Nerys o examina na mesma cama onde examinou o pescador.' },
    { tipo: 'fala', quem: 'nerys', expressao: 'medo', texto: 'A Chamada. Ele já tem o Visitante dentro.' },
    { tipo: 'fala', quem: 'nerys', texto: 'Para curar, são três coisas. A flor do fundo do lago. A resina do casulo, lá da caverna. E a voz de quem conhece o doente.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'cocoon_samples' } }, ir: 'resina' }],
      senao: 'voz',
    },
    { rotulo: 'resina', tipo: 'narracao', texto: 'Você tira da mochila o pote de resina negra. Nerys o ergue contra a luz e, pela primeira vez desde que vocês se conhecem, sorri.' },
    { tipo: 'fala', quem: 'nerys', expressao: 'surpresa', texto: 'Uma das três já veio sozinha.' },
    { rotulo: 'voz', tipo: 'fala', quem: 'nerys', texto: 'Quem é chamado por um nome responde ao nome. Mas a voz tem de ser de quem conhece ele.' },
    { tipo: 'fala', quem: 'edran', expressao: 'choro', texto: 'Então não sou eu. Eu não sou nada dele.' },
    { tipo: 'fala', quem: 'nerys', texto: '(sem levantar os olhos) Você gritou o nome dele a noite inteira.' },
    { tipo: 'narracao', texto: 'Edran não responde. Mas também não sai do lado da cama.' },
  ],
};

const B_VOLTA: CenaDaHistoria = {
  id: 'c06-b-volta',
  titulo: 'A volta à serra',
  capitulo: 6,
  ponto: 'trilha-da-serra',
  principal: true,
  condicao: { rota: 'B', vista: 'c06-b-namar' },
  fundo: 'serra',
  telas: [
    { tipo: 'narracao', texto: 'A volta à serra é lenta. Nerys vem com as lanternas, Rhys anda amparado, e Edran fala com ele o caminho inteiro. De nada. Só para dizer o nome.' },
    { tipo: 'fala', quem: 'edran', expressao: 'medo', texto: 'Rhys. Olha o chão. Rhys. Não com pressa.' },
    { tipo: 'fala', quem: 'rhys', expressao: 'medo', texto: '(fraco) Eu tô olhando. Para de me chamar, eu já sei meu nome.' },
    { tipo: 'fala', quem: 'edran', expressao: 'raiva', texto: 'Não paro.' },
    // E1 (proposta, a confirmar): uma escolha pequena com Edran no Cap. VI
    {
      tipo: 'escolha',
      id: 'nome-de-rhys',
      opcoes: [
        { id: 'a', texto: 'Chamar o nome de Rhys junto com Edran, a cada dez passos.', efeitos: [{ tipo: 'relacao', npc: 'edran', n: 2 }, { tipo: 'relacao', npc: 'rhys', n: 1 }], ir: 'juntos' },
        { id: 'b', texto: 'Ir na frente, abrindo a trilha.', ir: 'frente' },
      ],
    },
    { rotulo: 'juntos', tipo: 'fala', quem: 'rhys', texto: '(quase rindo) Agora são dois. Que os deuses me ajudem.' },
    { tipo: 'fim' },
    { rotulo: 'frente', tipo: 'narracao', texto: 'Você abre a trilha. Atrás, a voz de Edran não para: Rhys, Rhys, Rhys.' },
  ],
};

const B_REENCONTRO: CenaDaHistoria = {
  id: 'c06-b-reencontro',
  titulo: 'O reencontro',
  capitulo: 6,
  ponto: 'tendas-do-mandato',
  principal: true,
  condicao: { rota: 'B', vista: 'c06-b-volta' },
  fundo: 'acampamento',
  telas: [
    { tipo: 'narracao', texto: 'No acampamento aos pés da serra, Godric e Vesemir esperam por vocês. Chegaram com o mandato.' },
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'caverna_relatada', igual: 'reportou' } }, ir: 'reportou' },
        { condicao: { flag: { id: 'caverna_relatada', igual: 'segredo' } }, ir: 'segredo' },
      ],
      senao: 'contou',
    },
    { rotulo: 'reportou', tipo: 'fala', quem: 'godric', expressao: 'feliz', texto: 'Recebi o relatório. (assente) Você fez o que eu faria.' },
    { tipo: 'narracao', texto: 'Os homens do comando já estão a caminho da caverna.' },
    { tipo: 'ir', ir: 'vesemir' },
    { rotulo: 'segredo', tipo: 'narracao', texto: 'Godric compara as notas de vocês com as dele. Uma página, outra. Depois fecha o caderno devagar.' },
    { tipo: 'fala', quem: 'godric', expressao: 'raiva', texto: 'Vocês acharam a caverna. E não disseram.' },
    // a árvore: "Godric −2 quando descobrir" (adiado do Cap. V)
    { tipo: 'efeito', efeitos: [{ tipo: 'relacao', npc: 'godric', n: -2 }] },
    { tipo: 'fala', quem: 'godric', texto: 'Os fatos não são minha propriedade. Nem sua.' },
    { tipo: 'narracao', texto: 'Naquela noite, ele mesmo escreve o relatório.' },
    { tipo: 'ir', ir: 'vesemir' },
    { rotulo: 'contou', tipo: 'fala', quem: 'godric', expressao: 'feliz', texto: 'Obrigado por confiar em mim. (pausa) Eu vou reportar. Dei a mim mesmo dois dias. Não mais.' },
    {
      rotulo: 'vesemir',
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'cocoon_samples' } }, ir: 'amostras' }],
      senao: 'rhys',
    },
    { rotulo: 'amostras', tipo: 'narracao', texto: 'Vesemir vê o pote de resina e quase o arranca da sua mão.' },
    // a árvore: "Vesemir +1 mais tarde" pelas amostras do casulo (adiado do Cap. V)
    { tipo: 'efeito', efeitos: [{ tipo: 'relacao', npc: 'vesemir', n: 1 }] },
    { tipo: 'fala', quem: 'vesemir', expressao: 'feliz', texto: 'Isto vale mais do que qualquer história que me contarem aqui.' },
    { rotulo: 'rhys', tipo: 'fala', quem: 'vesemir', expressao: 'feliz', texto: '(para Rhys) E você, rapaz. Senta aqui. Vamos ver o que você trouxe de lá.' },
  ],
};

// ---------------------------------------------------------------- Comum

const ACAMPAMENTO: CenaDaHistoria = {
  id: 'c06-acampamento',
  titulo: 'O clérigo e a curandeira',
  capitulo: 6,
  ponto: 'tendas-do-mandato',
  principal: true,
  condicao: { ou: [{ vista: 'c06-a-ferida' }, { vista: 'c06-b-reencontro' }] },
  fundo: 'acampamento',
  telas: [
    { tipo: 'narracao', texto: 'O acampamento aos pés da serra é uma cidade de lona: barracas, fogueiras, cavalos, cães. E, ao fundo, a serra sem um pássaro.' },
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'conselho', igual: 'R1' } }, ir: 'r1' },
        { condicao: { flag: { id: 'conselho', igual: 'R2' } }, ir: 'r2' },
      ],
      senao: 'r3',
    },
    { rotulo: 'r1', tipo: 'narracao', texto: 'A companhia de Corvin Hask ocupa o centro. Turíbulos de brasa queimam em cada esquina, e os clérigos bendizem até as panelas.' },
    { tipo: 'ir', ir: 'nerys' },
    { rotulo: 'r2', tipo: 'narracao', texto: 'A comissão montou mesa e toldo: o mago de Orlan, os observadores imperiais, o selo de Tamsyn numa caixa. Corvin Hask está nas bordas, contratado em particular, proibido de entrar na caverna.' },
    { tipo: 'ir', ir: 'nerys' },
    { rotulo: 'r3', tipo: 'narracao', texto: 'A coluna do Sul se alinha sob o tenente de Brenna. Corvin Hask e os batedores imperiais recebem ordens dele, e não gostam.' },
    { rotulo: 'nerys', tipo: 'narracao', texto: 'Nerys desce da carroça com as lanternas. Um clérigo jovem para no meio do caminho e a encara.' },
    { tipo: 'fala', quem: 'teodor', expressao: 'raiva', texto: 'Irmão Teodor Ames. (alto, para todo mundo ouvir) Essa é a bruxa do brejo. A que a Igreja não aprova.' },
    { tipo: 'narracao', texto: 'As conversas param. Alguém cospe no chão. Teodor está pálido: não de raiva. De medo.' },
    {
      tipo: 'escolha',
      id: 'clerigo',
      importante: true,
      pergunta: 'O que você faz?',
      opcoes: [
        {
          id: 'a',
          texto: 'Interceder: "Ela cura, e eu respondo por ela."',
          efeitos: [
            { tipo: 'relacao', npc: 'nerys', n: 2 },
            { tipo: 'flag', id: 'camp_trust', valor: 1 },
            { tipo: 'flag', id: 'church_knows_nerys', valor: true },
            { tipo: 'tendencia', eixo: 'laco', n: 1 },
          ],
          ir: 'interceder',
        },
        { id: 'b', texto: 'Deixar Godric argumentar com fatos.', efeitos: [{ tipo: 'relacao', npc: 'nerys', n: 1 }, { tipo: 'tendencia', eixo: 'saber', n: 1 }], ir: 'godric' },
        { id: 'c', texto: 'Dizer que ela é da Igreja.', efeitos: [{ tipo: 'tendencia', eixo: 'poder', n: 1 }], ir: 'mentir' },
      ],
    },
    { rotulo: 'interceder', tipo: 'fala', quem: 'teodor', expressao: 'raiva', texto: '(baixo) Então o senhor responde por ela. Eu vou escrever isso.' },
    { tipo: 'narracao', texto: 'Ele escreve. Mas, à noite, os soldados abrem caminho quando Nerys passa com as lanternas.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'godric', tipo: 'fala', quem: 'godric', expressao: 'raiva', texto: 'Irmão, tenho aqui casos anotados, com datas, que ela tratou e a Igreja não. Quer ler?' },
    { tipo: 'narracao', texto: 'Teodor lê. Não muda de ideia, mas não grita mais.' },
    { tipo: 'ir', ir: 'fim' },
    {
      rotulo: 'mentir',
      tipo: 'ramo',
      // só funciona com a carta de Aurelian (aurelian_secret, Cap. V)
      casos: [{ condicao: { flag: { id: 'aurelian_secret' } }, ir: 'carta' }],
      senao: 'exposto',
    },
    { rotulo: 'carta', tipo: 'narracao', texto: 'Você mostra a carta do Curador. Teodor reconhece o selo de Aurelian Vael e empalidece de outro jeito.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'camp_trust', valor: 1 }] },
    { tipo: 'fala', quem: 'teodor', expressao: 'medo', texto: 'Perdão, irmã. Eu não sabia.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'exposto', tipo: 'fala', quem: 'teodor', expressao: 'surpresa', texto: 'Da Igreja? (ri, nervoso) Eu conheço os curandeiros da Igreja desta província. Ela não é um deles.' },
    {
      tipo: 'efeito',
      efeitos: [
        { tipo: 'relacao', npc: 'nerys', n: -2 },
        { tipo: 'flag', id: 'camp_trust', valor: -1 },
        { tipo: 'flag', id: 'church_knows_nerys', valor: true },
      ],
    },
    { tipo: 'narracao', texto: 'Nerys olha para você como quem foi vendida na feira.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O sol se põe atrás da serra. Ninguém no acampamento fala da caverna em voz alta.' },
  ],
};

const WREN_NO_ACAMPAMENTO: CenaDaHistoria = {
  id: 'c06-wren',
  titulo: 'A menina no acampamento',
  capitulo: 6,
  ponto: 'carroca-de-dunstan',
  principal: true,
  condicao: { vista: 'c06-acampamento' },
  fundo: 'acampamento',
  telas: [
    { tipo: 'narracao', texto: 'Ao entardecer, um carroção de Dunstan chega com mantimentos. Debaixo da lona, entre os sacos de farinha: Wren.' },
    { tipo: 'fala', quem: 'dunstan', expressao: 'medo', texto: 'Eu juro que não sabia. (estende um bilhete) A mãe dela mandou isto, por via das dúvidas.' },
    { tipo: 'narracao', texto: 'A letra de Maren, firme: "Traga-a de volta."' },
    ramoDoAmigo('edran', 'rhys'),
    { rotulo: 'edran', tipo: 'fala', quem: 'wren', texto: 'Eu vim ver o Edran.' },
    {
      tipo: 'ramo',
      // a promessa do Cap. V cumprida: Edran está aqui porque o Guardião foi buscá-lo
      casos: [{ condicao: { flag: { id: 'promise_wren_edran' }, semFlag: 'promise_broken_edran' }, ir: 'cumpriu' }],
      senao: 'caderno',
    },
    { rotulo: 'cumpriu', tipo: 'fala', quem: 'wren', expressao: 'feliz', texto: '(baixo, olhando a tenda dele) Você trouxe ele. Igual prometeu.' },
    { tipo: 'ir', ir: 'caderno' },
    { rotulo: 'rhys', tipo: 'fala', quem: 'wren', expressao: 'medo', texto: 'Eu vim ver o Rhys. Disseram em Salgueira que ele tá doente.' },
    { rotulo: 'caderno', tipo: 'narracao', texto: 'Ela tem um caderno novo. Nas páginas, os pássaros pararam. E todos os desenhos apontam para o mesmo lugar: a serra.' },
    { tipo: 'fala', quem: 'wren', expressao: 'feliz', texto: 'Tudo vai pra lá. Até o vento. (olha para você) Me ensina a ler o chão de verdade? Igual ao Edran?' },
    {
      tipo: 'escolha',
      id: 'promessa',
      importante: true,
      pergunta: 'O que você promete a Wren?',
      opcoes: [
        {
          id: 'a',
          texto: 'Prometer ensiná-la a rastrear.',
          efeitos: [{ tipo: 'relacao', npc: 'wren', n: 3 }, { tipo: 'flag', id: 'promise_wren_teach', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }],
          ir: 'ensinar',
        },
        {
          id: 'b',
          texto: 'Prometer levá-la ao norte um dia.',
          efeitos: [{ tipo: 'relacao', npc: 'wren', n: 3 }, { tipo: 'flag', id: 'promise_wren_north', valor: true }, { tipo: 'tendencia', eixo: 'fuga', n: 1 }],
          ir: 'norte',
        },
        { id: 'c', texto: 'Mandá-la de volta, sem prometer nada.', ir: 'voltar' },
      ],
    },
    { rotulo: 'ensinar', tipo: 'fala', quem: 'wren', expressao: 'surpresa', texto: '(arregala os olhos) Jura? Então amanhã cedo. Não, hoje. Agora!' },
    { tipo: 'narracao', texto: 'Você mostra a ela uma única pegada no barro, e ela passa uma hora inteira olhando para aquilo.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'norte', tipo: 'fala', quem: 'wren', expressao: 'feliz', texto: 'Pro norte? Onde os pássaros vão? (aperta o caderno) Eu vou desenhar tudo. Vou guardar uma página só pra isso.' },
    { tipo: 'narracao', texto: 'Ela escreve "NORTE" no alto de uma folha em branco e a dobra com cuidado.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'voltar', tipo: 'narracao', texto: 'Wren não discute. Senta no carroção e espera. Ao amanhecer, Dunstan a leva de volta para Salgueira.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'A noite chega devagar. Os cães do acampamento estão inquietos.' },
  ],
};

const NOITE_DOS_NOMES: CenaDaHistoria = {
  id: 'c06-noite',
  titulo: 'A Noite dos Nomes',
  capitulo: 6,
  ponto: 'tendas-do-mandato',
  principal: true,
  condicao: { vista: 'c06-wren' },
  fundo: 'acampamento',
  telas: [
    { tipo: 'narracao', texto: 'Madrugada. Um cão começa a uivar. Depois, todos.' },
    ramoDoAmigo('levanta-edran', 'levanta-rhys'),
    { rotulo: 'levanta-edran', tipo: 'narracao', texto: 'Edran está de pé na porta da tenda, descalço, de olhos abertos e vazios. A corda do cinto arrasta no chão atrás dele.' },
    { tipo: 'ir', ir: 'batedores' },
    { rotulo: 'levanta-rhys', tipo: 'narracao', texto: 'Rhys está de pé ao lado da fogueira, descalço, de olhos abertos e vazios. De novo.' },
    { rotulo: 'batedores', tipo: 'narracao', texto: 'Do outro lado do acampamento, mais dois: os batedores locais. Tomm Brack, que quase não fala, e Pell, um rapaz de Arvend com o nome bordado no alforje. Os dois chegaram perto da caverna dias atrás.' },
    { tipo: 'narracao', texto: 'Todos andam para a serra. Soldados acordam, clérigos rezam, alguém grita "segura!" e ninguém segura. Ninguém sabe o que fazer.' },
    { tipo: 'narracao', texto: 'Você sabe.' },
    {
      tipo: 'escolha',
      id: 'noite',
      importante: true,
      pergunta: 'Quem você chama primeiro?',
      opcoes: [
        // E1 (proposta): chamar o amigo primeiro aproxima Edran (na Rota A é ele; na B, ele chama Rhys junto)
        { id: 'a', texto: 'O seu amigo, pelo nome.', efeitos: [{ tipo: 'tendencia', eixo: 'laco', n: 1 }, { tipo: 'relacao', npc: 'edran', n: 2 }], ir: 'amigo' },
        { id: 'b', texto: 'Os batedores, antes que sumam no escuro.', efeitos: [{ tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'batedores-escolha' },
        { id: 'c', texto: 'Organizar o acampamento: cada um chamado pelo nome, pelo registro.', efeitos: [{ tipo: 'tendencia', eixo: 'laco', n: 2 }], ir: 'organizar' },
      ],
    },
    // --- o amigo
    { rotulo: 'amigo', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'tomm_perdido', valor: true }, { tipo: 'flag', id: 'pell_perdido', valor: true }] },
    ramoDoAmigo('amigo-edran', 'amigo-rhys'),
    { rotulo: 'amigo-edran', tipo: 'fala', quem: 'guardiao', expressao: 'surpresa', texto: 'Edran!' },
    { tipo: 'narracao', texto: 'Ele para no meio do passo. Pisca. Olha para você como quem acorda num lugar errado.' },
    { tipo: 'fala', quem: 'edran', expressao: 'surpresa', texto: '(rouco) {apelido:edran}?' },
    { tipo: 'efeito', efeitos: [{ tipo: 'relacao', npc: 'edran', n: 1 }] },
    { tipo: 'ir', ir: 'amigo-perdem' },
    { rotulo: 'amigo-rhys', tipo: 'fala', quem: 'edran', expressao: 'medo', texto: 'Rhys!' },
    { tipo: 'narracao', texto: 'Você grita junto com Edran. Rhys para, pisca, e senta no chão como se as pernas tivessem esquecido o que fazer.' },
    { rotulo: 'amigo-perdem', tipo: 'narracao', texto: 'Quando você olha para trás, os dois batedores já passaram da última fogueira. Ninguém grita o nome deles. Ninguém sabe.' },
    { tipo: 'narracao', texto: 'Tomm e Pell caminham para o escuro.' },
    { tipo: 'ir', ir: 'fim' },
    // --- os batedores
    { rotulo: 'batedores-escolha', tipo: 'narracao', texto: 'Você corre até eles. Pell vai na frente, e o nome está ali, bordado no alforje.' },
    { tipo: 'fala', quem: 'guardiao', expressao: 'surpresa', texto: 'Pell!' },
    { tipo: 'narracao', texto: 'O rapaz para. Começa a chorar sem saber por quê.' },
    { tipo: 'narracao', texto: 'O outro, você não sabe como se chama. Ninguém ao redor sabe. Você grita "ei!", "batedor!", "você!". Ele não para.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'tomm_perdido', valor: true }] },
    { tipo: 'narracao', texto: 'Tomm Brack, que ninguém chamava pelo nome, some na serra.' },
    { rotulo: 'piora', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'amigo_piorou', valor: true }] },
    { tipo: 'ramo', casos: [{ condicao: { rota: 'B' }, ir: 'piora-rhys' }], senao: 'piora-edran' },
    { rotulo: 'piora-rhys', tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'rhys_estagio', n: 1 }] },
    { tipo: 'narracao', texto: 'Quando você volta, Godric, Vesemir e Nerys seguram Rhys no chão, com a lanterna no rosto dele. Ele parou. Mas está pior do que antes.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'piora-edran', tipo: 'narracao', texto: 'Quando você volta, Godric, Vesemir e Nerys seguram Edran no chão, com a lanterna no rosto dele. Ele parou. Mas está pior do que antes.' },
    { tipo: 'ir', ir: 'fim' },
    // --- organizar
    { rotulo: 'organizar', tipo: 'narracao', texto: 'Você sobe numa carroça e grita mais alto que os cães: "O registro! Cada um chama o seu! Pelo nome!"' },
    {
      tipo: 'ramo',
      // CAP_VI.md, C4: com camp_trust de pelo menos 1, todos são detidos
      casos: [{ condicao: { flag: { id: 'camp_trust', minimo: 1 } }, ir: 'confiam' }],
      senao: 'nao-confiam',
    },
    { rotulo: 'confiam', tipo: 'narracao', texto: 'E o acampamento obedece. Um sargento lê os nomes no registro à luz de uma tocha, e cada nome tem uma voz que o grita.' },
    { tipo: 'narracao', texto: '"Tomm Brack!" Um homem magro para na beira do escuro e se vira, assombrado, como se nunca tivesse ouvido o próprio nome daquele jeito.' },
    { tipo: 'narracao', texto: '"Pell!" O rapaz cai sentado. E o seu amigo para ao ouvir a sua voz.' },
    { tipo: 'narracao', texto: 'Ninguém se perde nesta noite.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'nao-confiam', tipo: 'narracao', texto: 'Mas ninguém se mexe. Os soldados olham para os oficiais, os oficiais olham para você, e ninguém sabe onde está o registro.' },
    { tipo: 'narracao', texto: 'Quando alguém finalmente o encontra, Pell já foi detido por um soldado que o conhecia. E Tomm Brack, que ninguém conhecia, já sumiu na serra.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'tomm_perdido', valor: true }] },
    { tipo: 'ir', ir: 'piora' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O resto da noite, ninguém dorme. O que ninguém chama, ninguém segura.' },
  ],
};

const ANCIAO_AO_AMANHECER: CenaDaHistoria = {
  id: 'c06-kaldrun',
  titulo: 'O ancião ao amanhecer',
  capitulo: 6,
  ponto: 'boca-da-caverna',
  principal: true,
  condicao: { vista: 'c06-noite' },
  fundo: 'caverna',
  telas: [
    { tipo: 'fala', quem: 'vesemir', texto: 'Eu vou junto. Quero ver a criatura com os meus olhos, não com os de mais ninguém.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'tomm_perdido' } }, ir: 'corpo' }],
      senao: 'nada',
    },
    { rotulo: 'corpo', tipo: 'narracao', texto: 'A poucos passos da boca da caverna, Tomm Brack. Seco como a cria, os olhos ainda abertos para a fenda.' },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'pell_perdido' } }, ir: 'pell' }], senao: 'anciao' },
    { rotulo: 'pell', tipo: 'narracao', texto: 'Pell está um pouco mais adiante, com o alforje ainda no ombro. O nome bordado não serviu de nada a ninguém.' },
    { tipo: 'ir', ir: 'anciao' },
    { rotulo: 'nada', tipo: 'narracao', texto: 'Ninguém se perdeu esta noite. Vocês sobem para ver o que a noite deixou: marcas de pés descalços, todas voltando antes da boca.' },
    { rotulo: 'anciao', tipo: 'narracao', texto: 'Um vento quente sai da fenda.' },
    { tipo: 'ramo', casos: [{ condicao: { rota: 'A' }, ir: 'primeiro' }], senao: 'segundo' },
    // --- Rota A: o primeiro contato
    { rotulo: 'primeiro', tipo: 'narracao', texto: 'Na boca da caverna, um dragão. Velho. As escamas do peito são cicatrizes de fogo, lisas como cera derretida. Ele respira devagar, com esforço.' },
    { tipo: 'narracao', texto: 'Vesemir para de respirar. O dragão não ataca: coloca-se entre vocês e o fundo, e fica.' },
    {
      tipo: 'escolha',
      id: 'anciao',
      importante: true,
      pergunta: 'O que você faz?',
      opcoes: [
        { id: 'a', texto: 'Ficar imóvel.', efeitos: [{ tipo: 'somar', id: 'kaldrun_bond', n: 2 }, { tipo: 'relacao', npc: 'vesemir', n: 1 }], ir: 'imovel' },
        { id: 'b', texto: 'Recuar devagar.', efeitos: [{ tipo: 'somar', id: 'kaldrun_bond', n: 1 }], ir: 'recuar' },
        { id: 'c', texto: 'Aproximar-se de mãos abertas.', efeitos: [{ tipo: 'somar', id: 'kaldrun_bond', n: 3 }, { tipo: 'relacao', npc: 'vesemir', n: 2 }], ir: 'maos' },
      ],
    },
    { rotulo: 'imovel', tipo: 'narracao', texto: 'Você não se mexe. Nem Vesemir, que segura o caderno contra o peito como um escudo. O dragão olha para vocês dois, um de cada vez.' },
    { tipo: 'ir', ir: 'recua' },
    { rotulo: 'recuar', tipo: 'narracao', texto: 'Um passo para trás, outro. O dragão acompanha com a cabeça baixa, mas não segue.' },
    { tipo: 'ir', ir: 'recua' },
    { rotulo: 'maos', tipo: 'narracao', texto: 'Você dá um passo à frente, de mãos abertas. O dragão abaixa a cabeça até a sua altura e respira fundo, longamente, como quem guarda um cheiro.' },
    { tipo: 'fala', quem: 'vesemir', expressao: 'surpresa', texto: '(num sussurro) Eu esperava medo. É outra coisa.' },
    { tipo: 'ir', ir: 'recua' },
    // --- Rota B: o segundo contato, decidido pelo kaldrun_bond do Cap. V
    { rotulo: 'segundo', tipo: 'narracao', texto: 'O dragão velho está lá outra vez, na boca da caverna. Ele reconhece vocês: dá para ver pelo jeito como as narinas se abrem.' },
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'kaldrun_bond', minimo: 3 } }, ir: 'cabeca' },
        { condicao: { flag: { id: 'kaldrun_bond', minimo: 2 } }, ir: 'deixa' },
      ],
      senao: 'longe',
    },
    { rotulo: 'cabeca', tipo: 'narracao', texto: 'Quando você se aproxima, ele baixa a cabeça diante de você. Vesemir agarra seu braço com tanta força que deixa marca.' },
    { tipo: 'ir', ir: 'deixa' },
    { rotulo: 'deixa', tipo: 'narracao', texto: 'Ele não se mexe enquanto vocês se aproximam. Deixa.' },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'tomm_perdido' } }, ir: 'nome' }], senao: 'recua' },
    {
      rotulo: 'nome',
      tipo: 'escolha',
      id: 'nome-do-morto',
      pergunta: 'Diante do corpo, você…',
      opcoes: [
        { id: 'a', texto: 'Diz o nome dele em voz alta: "Tomm Brack."', ir: 'sopro' },
        { id: 'b', texto: 'Fica calado.', ir: 'recua' },
      ],
    },
    { rotulo: 'sopro', tipo: 'narracao', texto: 'O dragão exala. Um sopro quente, longo, que passa por cima do corpo e levanta a poeira da pedra. Depois, silêncio.' },
    { tipo: 'ir', ir: 'recua' },
    { rotulo: 'longe', tipo: 'narracao', texto: 'Ele não deixa vocês chegarem perto. Fica, enorme, entre vocês e a boca da caverna.' },
    {
      rotulo: 'recua',
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'tomm_perdido' } }, ir: 'olha-corpo' }],
      senao: 'olha-voces',
    },
    { rotulo: 'olha-corpo', tipo: 'narracao', texto: 'O dragão olha o corpo ressecado por muito tempo. Depois recua para dentro da caverna, devagar, como quem carrega um peso.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'olha-voces', tipo: 'narracao', texto: 'O dragão olha vocês por muito tempo. Depois recua para dentro da caverna, devagar.' },
    { rotulo: 'fim', tipo: 'fala', quem: 'vesemir', texto: '(fechando o caderno sem ter escrito nada) Não sei o que eu vi. Sei o que não vi: fome.' },
  ],
};

const AMANHA_A_TOCA: CenaDaHistoria = {
  id: 'c06-fim',
  titulo: 'Amanhã, a toca',
  capitulo: 6,
  ponto: 'tendas-do-mandato',
  principal: true,
  condicao: { vista: 'c06-kaldrun' },
  fundo: 'acampamento',
  telas: [
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'tomm_perdido' } }, ir: 'corpo' }], senao: 'ninguem' },
    { rotulo: 'corpo', tipo: 'narracao', texto: 'No acampamento, todos já sabem. O corpo caiu a poucos passos da boca da caverna. Onde o dragão estava.' },
    { tipo: 'ir', ir: 'comando' },
    { rotulo: 'ninguem', tipo: 'narracao', texto: 'Ninguém morreu. Mas todos viram para onde os pés descalços andavam: para a caverna. Onde o dragão estava.' },
    {
      rotulo: 'comando',
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'conselho', igual: 'R1' } }, ir: 'r1' },
        { condicao: { flag: { id: 'conselho', igual: 'R2' } }, ir: 'r2' },
      ],
      senao: 'r3',
    },
    { rotulo: 'r1', tipo: 'narracao', texto: 'O clérigo dos caçadores ergue o turíbulo de brasas diante de todos: "Ele chama gente. Mate-o." Os caçadores batem as lanças no chão.' },
    { tipo: 'ir', ir: 'godric' },
    { rotulo: 'r2', tipo: 'narracao', texto: 'O mago da comissão pede mais um dia. O observador imperial já escreve, sem esperar ninguém: "a criatura atrai os doentes".' },
    { tipo: 'ir', ir: 'godric' },
    { rotulo: 'r3', tipo: 'narracao', texto: 'O tenente de Brenna aperta o prazo: "Amanhã. Com ou sem prova."' },
    { rotulo: 'godric', tipo: 'fala', quem: 'godric', texto: 'A caverna é onde eles caem. Não sabemos se é de onde vem o chamado.' },
    { tipo: 'fala', quem: 'vesemir', texto: 'Estar no mesmo lugar não é ser a causa. (ninguém escuta)' },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'tomm_perdido' } }, ir: 'corvin' }], senao: 'olham' },
    { rotulo: 'corvin', tipo: 'fala', quem: 'corvin', expressao: 'raiva', texto: 'O Tomm trabalhava pra mim. Ninguém aqui sabia o nome dele. (pausa) Eu sabia. E eu vou subir lá.' },
    { rotulo: 'olham', tipo: 'narracao', texto: 'E então todos olham para você. O único que viu o animal de perto.' },
    { tipo: 'fala', quem: 'godric', texto: 'Amanhã, a toca. A pergunta é o que a gente leva para lá.' },
    { tipo: 'narracao', texto: 'Fim do Ato II.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'capitulo', n: 7 }] },
  ],
};

export const CENAS_DO_CAPITULO_6: readonly CenaDaHistoria[] = [
  A_VIAGEM,
  A_FERIDA,
  B_NAMAR,
  B_VOLTA,
  B_REENCONTRO,
  ACAMPAMENTO,
  WREN_NO_ACAMPAMENTO,
  NOITE_DOS_NOMES,
  ANCIAO_AO_AMANHECER,
  AMANHA_A_TOCA,
];
