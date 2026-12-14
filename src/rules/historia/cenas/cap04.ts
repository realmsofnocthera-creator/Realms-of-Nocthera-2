import type { CenaDaHistoria } from '../tipos';

/**
 * Prólogo e Capítulo IV — Conselho das Coroas (parte comum e o começo das duas rotas).
 * Fonte: `docs/narrativa/CAP_IV.md` (aprovado em 29/11/2026), os nós `e4a`…`b_family_choice` da árvore e
 * `SISTEMAS.md` (3.1 e 4.3). Os números (relações, H e C, tendência) são os aprovados; as falas foram escritas na
 * implementação a partir dos nós; as do lote 1 (prólogo até a despedida das rotas) e as do lote 2 (a viagem, Eldervar e o
 * Conselho; Salgueira e Namar) foram aprovadas pelo Yuri em 09/12/2026.
 */

const PROLOGO: CenaDaHistoria = {
  id: 'c00-prologo',
  titulo: 'O que aconteceu em Velária',
  capitulo: 1,
  ponto: 'portao-da-estacao',
  principal: true,
  fundo: 'prologo',
  telas: [
    { tipo: 'narracao', texto: 'Você chegou a Velária a pé, pela floresta, depois de uma emboscada na estrada que ninguém soube explicar. A Estação Ecológica estava cheia de gente e de perguntas.' },
    { tipo: 'narracao', texto: 'Godric Hawkins, o comandante, mal levantou os olhos dos mapas. Vesemir Novak, o pesquisador-chefe, falou da migração: os animais do sul estavam fugindo para o norte, e ninguém sabia por quê.' },
    { tipo: 'narracao', texto: 'Na floresta, vocês acharam árvores marcadas alto demais, animais mortos sem um único ferimento e um silêncio que não era de floresta nenhuma. Um pesquisador, Ansel Pryce, sumiu sem sinal de luta.' },
    { tipo: 'narracao', texto: 'Então veio a silhueta entre as copas. E, depois, a criatura adulta, debilitada, protegendo uma cria. A adulta morreu ali mesmo.' },
    { tipo: 'narracao', texto: 'Você carregou a cria até a estação. Ela melhorou por dois dias. Na terceira noite piorou, e morreu antes do amanhecer.' },
    { tipo: 'narracao', texto: 'O corpo murchou diante de vocês, como se alguma coisa tivesse bebido a vida de dentro dele. Vesemir mandou preservar os restos. Ninguém disse a palavra "dragão" em voz alta.' },
    { tipo: 'narracao', texto: 'Semanas depois, o silêncio da floresta continua. E chega um cavaleiro com o selo do rei do Sul.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'capitulo', n: 4 }] },
  ],
};

const CONVOCACAO: CenaDaHistoria = {
  id: 'c04-e4a',
  titulo: 'Convocação e relatório',
  capitulo: 4,
  ponto: 'sala-de-godric',
  principal: true,
  condicao: { vista: 'c00-prologo' },
  fundo: 'sala-godric',
  telas: [
    { tipo: 'narracao', texto: 'O mensageiro de Eldervar ainda está com a poeira da estrada no manto. Godric quebra o lacre e lê duas vezes antes de falar.' },
    { tipo: 'fala', quem: 'godric', texto: 'O rei Alaric convoca o Conselho das Coroas. Em Eldervar. Quer o que sabemos da migração, dos animais mortos e da criatura.' },
    { tipo: 'fala', quem: 'vesemir', texto: 'O Conselho inteiro? Valdren, Nocthera, as Ilhas... Ele está pedindo ajuda.' },
    { tipo: 'fala', quem: 'godric', texto: 'Está admitindo que o Sul não dá conta. Isso tem preço.' },
    {
      tipo: 'investigar',
      id: 'mesa-de-godric',
      texto: 'Godric começa a separar os papéis do relatório. Você pode olhar o que está sobre a mesa.',
      minimo: 1,
      pontos: [
        { id: 'carta', rotulo: 'A carta do rei', x: 30, y: 46, texto: '"...para que o Sul não carregue sozinho o que vem do Sul." A letra é firme; a assinatura, menos.', efeitos: [{ tipo: 'flag', id: 'leu_carta_de_alaric', valor: true }] },
        { id: 'mapa', rotulo: 'Mapa da migração', x: 62, y: 38, texto: 'Setas a carvão, todas apontando para o norte. Algumas foram apagadas e redesenhadas mais ao norte ainda.' },
        { id: 'xicara', rotulo: 'Xícara de chá', x: 78, y: 64, texto: 'Fria há horas. Godric esqueceu dela, como esquece de quase tudo que não é trabalho.' },
      ],
    },
    { tipo: 'fala', quem: 'godric', texto: 'Partimos em três dias. Até lá, o relatório precisa estar fechado.' },
  ],
};

const DECISAO: CenaDaHistoria = {
  id: 'c04-e4b',
  titulo: 'Decisão de ampliar a investigação',
  capitulo: 4,
  ponto: 'mesa-da-equipe',
  principal: true,
  condicao: { vista: 'c04-e4a' },
  fundo: 'estacao',
  telas: [
    { tipo: 'narracao', texto: 'À noite, a equipe se reúne em volta da mesa grande. O mapa da floresta está aberto entre as canecas.' },
    { tipo: 'fala', quem: 'vesemir', texto: 'Se vamos diante de reis, precisamos de mais do que um corpo seco e anotações. Precisamos aprofundar.' },
    { tipo: 'fala', quem: 'edran', expressao: 'raiva', texto: 'Aprofundar onde? Tem três lugares que a gente marcou e nunca voltou pra examinar. O leito seco, o bosque vazio, a trilha dos herbívoros.' },
    { tipo: 'fala', quem: 'edran', expressao: 'raiva', texto: 'Enquanto vocês falam bonito em Eldervar, as pistas esfriam aqui. Não é, {apelido:edran}?' },
    { tipo: 'fala', quem: 'godric', texto: 'Ninguém vai ficar para trás por capricho. Vamos decidir isso no acampamento, antes de partir.' },
    { tipo: 'narracao', texto: 'Edran não responde. Dobra o mapa e guarda no bolso do casaco.' },
  ],
};

const WREN: CenaDaHistoria = {
  id: 'c04-e4-wren',
  titulo: 'A menina e a cria preservada',
  capitulo: 4,
  ponto: 'sala-da-cria',
  principal: true,
  condicao: { vista: 'c04-e4b' },
  fundo: 'sala-da-cria',
  telas: [
    { tipo: 'narracao', texto: 'Na véspera da partida, a porta da sala da cria está entreaberta. Lá dentro, à luz de uma vela, uma menina desenha.' },
    { tipo: 'narracao', texto: 'É Wren Hawkins, a filha de Godric. Treze anos, carvão nos dedos, o caderno apoiado no joelho. Ela não se assusta quando você entra.' },
    { tipo: 'fala', quem: 'wren', expressao: 'medo', texto: 'Não conta pro meu pai. Eu só queria ver de perto.' },
    {
      tipo: 'investigar',
      id: 'sala-da-cria',
      texto: 'O corpo ressecado está sobre a mesa de pedra. Você pode examinar a sala antes de dizer alguma coisa.',
      minimo: 2,
      pontos: [
        { id: 'corpo', rotulo: 'O corpo da cria', x: 40, y: 40, texto: 'A pele colou nos ossos como papel molhado que secou. Não há ferida, mordida ou corte. Só a falta de tudo.' },
        { id: 'marcas', rotulo: 'Marcas sob as costelas', x: 64, y: 58, texto: 'Sob as costelas, linhas finas e escuras, como raízes por dentro da pele. Vesemir não escreveu nada sobre isso.', efeitos: [{ tipo: 'flag', id: 'viu_marcas_da_cria', valor: true }] },
        { id: 'caderno', rotulo: 'O caderno de Wren', x: 22, y: 66, texto: 'Desenhos da cria, de pássaros e, nas margens, datas. Muitas datas, com setas apontando para o mesmo lado.' },
        { id: 'janela', rotulo: 'A janela', x: 82, y: 28, texto: 'Lá fora, a floresta. Nenhum pássaro. Você percebe que não lembra de quando ouviu o último.' },
      ],
    },
    { tipo: 'narracao', texto: 'Passos no corredor. Vesemir para na porta. Fica rígido. Não consegue olhar para a menina.' },
    { tipo: 'fala', quem: 'vesemir', expressao: 'medo', texto: 'Wren. Aqui não é lugar pra você. Saia, por favor.' },
    { tipo: 'fala', quem: 'wren', texto: '(sussurrando, para você) Os pássaros pararam de cantar semanas antes de qualquer adulto notar. Eu anotei as datas. Ninguém pergunta.' },
    {
      tipo: 'escolha',
      id: 'wren',
      pergunta: 'O que você faz com Wren?',
      opcoes: [
        { id: 'a', texto: 'Deixá-la terminar o desenho.', efeitos: [{ tipo: 'relacao', npc: 'wren', n: 2 }], ir: 'terminar' },
        { id: 'b', texto: 'Perguntar sobre o caderno e as datas.', efeitos: [{ tipo: 'relacao', npc: 'wren', n: 3 }, { tipo: 'flag', id: 'wren_notebook', valor: true }], ir: 'caderno' },
        // a flag wren_ressentida foi aprovada em 09/12/2026 (a ficha diz que ela fica ressentida)
        { id: 'c', texto: 'Levá-la de volta para a mãe.', efeitos: [{ tipo: 'relacao', npc: 'maren', n: 1 }, { tipo: 'relacao', npc: 'vesemir', n: 1 }, { tipo: 'flag', id: 'wren_ressentida', valor: true }], ir: 'mae' },
      ],
    },
    { rotulo: 'terminar', tipo: 'fala', quem: 'guardiao', texto: 'Ela termina o desenho. Depois sai.' },
    { tipo: 'narracao', texto: 'Vesemir abre a boca, fecha, e sai antes dela. Wren fecha o caderno devagar, sem pressa nenhuma, e passa por você com um aceno de cabeça.' },
    { tipo: 'fala', quem: 'wren', expressao: 'feliz', texto: 'Obrigada, {apelido:wren}.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'caderno', tipo: 'fala', quem: 'guardiao', texto: 'Me mostra as datas.' },
    { tipo: 'narracao', texto: 'Wren vira as páginas. As datas descem a floresta como uma maré: primeiro o sul, depois o oeste, depois perto da estação. O silêncio anda numa direção.' },
    { tipo: 'fala', quem: 'wren', texto: 'Vem de lá. De onde as setas começam. Se alguém quiser achar o lugar, é só seguir ao contrário.' },
    { tipo: 'fala', quem: 'vesemir', expressao: 'medo', texto: '(baixo) Wren. Por favor.' },
    { tipo: 'narracao', texto: 'Ela arranca a página com as datas e põe na sua mão antes de sair.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'mae', tipo: 'fala', quem: 'guardiao', texto: 'Vem. Sua mãe deve estar procurando você.' },
    { tipo: 'narracao', texto: 'Wren fecha o caderno com força. No caminho até a porta, não diz uma palavra. Vesemir solta o ar quando ela passa, como quem tirou um peso das costas.' },
    { tipo: 'narracao', texto: 'Na cozinha, Maren agradece com um olhar cansado. Wren sobe a escada sem olhar para trás.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'A vela da sala da cria se apaga sozinha antes de você fechar a porta.' },
  ],
};

const RELATORIO: CenaDaHistoria = {
  id: 'c04-e4-report',
  titulo: 'Fechando o relatório',
  capitulo: 4,
  ponto: 'sala-de-godric',
  principal: true,
  condicao: { vista: 'c04-e4-wren' },
  fundo: 'sala-godric',
  telas: [
    { tipo: 'narracao', texto: 'Madrugada. O relatório está quase pronto, menos a primeira página: a que diz o que a criatura é.' },
    { tipo: 'fala', quem: 'godric', texto: 'A primeira palavra que o Conselho ler vai decidir o resto da conversa. Não posso escrever o que não sei.' },
    { tipo: 'fala', quem: 'vesemir', texto: 'Mas sabemos o bastante. O tamanho, as marcas nas árvores, a silhueta. É um dragão, Godric. Provavelmente.' },
    { tipo: 'fala', quem: 'edran', expressao: 'raiva', texto: 'Escrevam "dragão" e vão mandar caçadores. Escrevam sobre a cria que secou e os bichos mortos sem um arranhão, e talvez alguém pense antes de puxar a espada.' },
    { tipo: 'fala', quem: 'godric', texto: 'Você esteve lá. Você carregou a cria. Como o relatório deve descrever a criatura?' },
    {
      tipo: 'escolha',
      id: 'relatorio',
      importante: true,
      pergunta: 'Como o relatório descreve a criatura?',
      opcoes: [
        { id: 'a', texto: 'Criatura desconhecida. Pedir tempo.', efeitos: [{ tipo: 'relacao', npc: 'godric', n: 2 }, { tipo: 'somar', id: 'C', n: 1 }], ir: 'desconhecida' },
        { id: 'b', texto: 'Provavelmente um dragão.', efeitos: [{ tipo: 'relacao', npc: 'vesemir', n: 2 }, { tipo: 'somar', id: 'H', n: 2 }, { tipo: 'flag', id: 'report_dragon', valor: true }, { tipo: 'tendencia', eixo: 'poder', n: 1 }], ir: 'dragao' },
        { id: 'c', texto: 'Dar peso às vítimas: a cria que murchou e os animais mortos sem ferimentos.', efeitos: [{ tipo: 'relacao', npc: 'edran', n: 2 }, { tipo: 'somar', id: 'C', n: 2 }, { tipo: 'flag', id: 'report_victims', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'vitimas' },
      ],
    },
    { rotulo: 'desconhecida', tipo: 'fala', quem: 'godric', texto: '"Criatura de natureza desconhecida. Solicitamos tempo para investigação." É fraco. Mas é verdade.' },
    { tipo: 'narracao', texto: 'Godric assina sem hesitar. Pela primeira vez em dias, parece ter dormido um pouco.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'dragao', tipo: 'fala', quem: 'vesemir', expressao: 'feliz', texto: 'Obrigado. Eles precisam entender o tamanho do que está lá fora.' },
    { tipo: 'narracao', texto: 'Godric escreve "provavelmente um dragão" e sublinha o "provavelmente" duas vezes. Edran sai da sala sem dizer nada.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'vitimas', tipo: 'fala', quem: 'edran', expressao: 'feliz', texto: 'Então alguém aqui viu a mesma coisa que eu.' },
    { tipo: 'narracao', texto: 'O relatório abre com a cria. Com o corpo que murchou e os animais intactos e mortos. A palavra "dragão" fica para a terceira página.' },
    { rotulo: 'fim', tipo: 'fala', quem: 'godric', texto: 'Está fechado. Amanhã, no acampamento, decidimos quem vai e quem fica.' },
  ],
};

const ESCOLHA_DAS_ROTAS: CenaDaHistoria = {
  id: 'c04-choice1',
  titulo: 'No acampamento, antes da viagem',
  capitulo: 4,
  ponto: 'fogueira',
  principal: true,
  condicao: { vista: 'c04-e4-report' },
  fundo: 'acampamento',
  telas: [
    { tipo: 'narracao', texto: 'O acampamento acorda antes do sol. A carroça está carregada, os cavalos inquietos. Em volta da fogueira, três pessoas esperam a mesma resposta.' },
    { tipo: 'fala', quem: 'godric', texto: 'Vesemir e eu vamos a Eldervar. Quero alguém que esteve lá quando a cria morreu. Alguém que o Conselho não possa chamar de exagerado.' },
    { tipo: 'fala', quem: 'edran', expressao: 'raiva', texto: 'E os lugares que a gente nunca examinou? Alguém precisa voltar lá antes que a chuva apague tudo. Eu vou. Com ou sem companhia.' },
    { tipo: 'fala', quem: 'vesemir', texto: 'A decisão é sua. Nenhum de nós vai pensar menos de você.' },
    { tipo: 'narracao', texto: 'Edran não olha para você. Olha para o fogo, como quem já sabe a resposta e está se preparando para ela.' },
    {
      tipo: 'escolha',
      id: 'rota',
      importante: true,
      pergunta: 'Com quem você segue?',
      opcoes: [
        { id: 'a', texto: 'Acompanhar Godric e Vesemir ao Conselho das Coroas, em Eldervar.', efeitos: [{ tipo: 'rota', rota: 'A' }], ir: 'rota-a' },
        // SISTEMAS.md 3.1: na Rota B, a base do Conselho é H+1 (há menos quem defenda a cautela)
        { id: 'b', texto: 'Ficar com Edran e continuar a investigação em campo.', efeitos: [{ tipo: 'rota', rota: 'B' }, { tipo: 'somar', id: 'H', n: 1 }], ir: 'rota-b' },
      ],
    },
    { rotulo: 'rota-a', tipo: 'fala', quem: 'godric', texto: 'Ótimo. Partimos assim que o sol passar das árvores.' },
    { tipo: 'narracao', texto: 'Edran se levanta, chuta terra sobre as brasas e vai para a cerca do acampamento. Ele não diz nada. Não precisa.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'rota-b', tipo: 'fala', quem: 'edran', expressao: 'feliz', texto: '(depois de um silêncio longo) Hm. Pega sua faca. A gente sai antes deles.' },
    { tipo: 'narracao', texto: 'Godric assente devagar, sem conseguir esconder a decepção. Vesemir vai até a carroça buscar alguma coisa.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'A escolha está feita. O acampamento se divide em dois.' },
  ],
};

const DESPEDIDA_DE_EDRAN: CenaDaHistoria = {
  id: 'c04-a-edran-hurt',
  titulo: 'A despedida de Edran',
  capitulo: 4,
  ponto: 'edran-na-cerca',
  principal: true,
  condicao: { vista: 'c04-choice1', rota: 'A' },
  fundo: 'acampamento',
  telas: [
    { tipo: 'narracao', texto: 'Edran está apoiado na cerca, afiando uma faca que já está afiada.' },
    { tipo: 'fala', quem: 'edran', expressao: 'raiva', texto: 'Então é Eldervar. Reis, salões, vinho bom.' },
    { tipo: 'fala', quem: 'edran', expressao: 'raiva', texto: 'A gente achou aquilo junto, {apelido:edran}. Os rastros, a clareira, a cria. E agora vai virar papel na mão de gente que nunca pisou na floresta.' },
    { tipo: 'fala', quem: 'edran', texto: 'Não é que você vai com eles. É que o trabalho fica pra trás. Isso que me pega.' },
    {
      tipo: 'escolha',
      id: 'despedida',
      pergunta: 'O que você diz a Edran?',
      opcoes: [
        // efeitos de relação aprovados pelo Yuri em 09/12/2026 (a árvore diz só "cada opção terá efeito próprio no relacionamento")
        { id: 'a', texto: '"O que a gente achou é nosso. Leia os sinais por mim enquanto eu estiver fora."', efeitos: [{ tipo: 'relacao', npc: 'edran', n: 2 }, { tipo: 'flag', id: 'edran_despedida', valor: 'reconheceu' }], ir: 'reconheceu' },
        { id: 'b', texto: '"É só uma viagem. Você dá conta sozinho."', efeitos: [{ tipo: 'relacao', npc: 'edran', n: -2 }, { tipo: 'flag', id: 'edran_despedida', valor: 'fria' }], ir: 'fria' },
        { id: 'c', texto: '"Eu volto. Prometo."', efeitos: [{ tipo: 'relacao', npc: 'edran', n: 1 }, { tipo: 'flag', id: 'edran_despedida', valor: 'promessa' }], ir: 'promessa' },
      ],
    },
    { rotulo: 'reconheceu', tipo: 'fala', quem: 'edran', texto: '(guarda a faca) Vou deixar marcas na casca. A cada cem passos. Se precisar me achar, é só ler.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'fria', tipo: 'fala', quem: 'edran', texto: 'É. Eu dou conta. Sempre dei.' },
    { tipo: 'narracao', texto: 'Ele vira as costas antes de você terminar de falar.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'promessa', tipo: 'fala', quem: 'edran', texto: 'Promessa é coisa séria, {apelido:edran}. Não faz se não for cumprir.' },
    { tipo: 'narracao', texto: 'Ele não acredita. Mas também não esquece.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Quando a carroça sai, Edran já está a caminho da floresta, sozinho, com a mochila nas costas e o mapa dobrado no bolso.' },
    { tipo: 'narracao', texto: 'Você ainda não sabe, mas o que ele vai respirar naquela floresta já está esperando por ele.' },
  ],
};

const GODRIC_E_VESEMIR_PARTEM: CenaDaHistoria = {
  id: 'c04-b-godric-vesemir',
  titulo: 'Godric e Vesemir partem sem você',
  capitulo: 4,
  ponto: 'godric-e-vesemir',
  principal: true,
  condicao: { vista: 'c04-choice1', rota: 'B' },
  fundo: 'acampamento',
  telas: [
    { tipo: 'narracao', texto: 'A carroça está pronta. Godric confere as correias pela terceira vez.' },
    { tipo: 'fala', quem: 'godric', texto: 'Volte com fatos. Não com histórias. Fatos.' },
    { tipo: 'narracao', texto: 'Vesemir põe nas suas mãos o caderno de campo dele, gasto nas bordas, cheio de esboços e medidas.' },
    { tipo: 'fala', quem: 'vesemir', texto: 'Anote tudo. Até o que parecer bobagem. Principalmente o que parecer bobagem.' },
    {
      tipo: 'escolha',
      id: 'pedido',
      pergunta: 'O que você pede a Godric antes de ele partir?',
      opcoes: [
        { id: 'a', texto: 'Que escreva para a esposa.', efeitos: [{ tipo: 'flag', id: 'godric_letter', valor: true }], ir: 'carta' },
        { id: 'b', texto: 'Que diga a verdade ao Conselho, mesmo que doa.', efeitos: [{ tipo: 'relacao', npc: 'godric', n: 2 }, { tipo: 'somar', id: 'C', n: 1 }], ir: 'verdade' },
        { id: 'c', texto: 'Não pedir nada.', ir: 'nada' },
      ],
    },
    { rotulo: 'carta', tipo: 'fala', quem: 'godric', expressao: 'medo', texto: '(desconfortável) Maren sabe onde eu estou.' },
    { tipo: 'narracao', texto: 'Mesmo assim, ele tira um lápis do bolso e anota alguma coisa na borda do relatório.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'verdade', tipo: 'fala', quem: 'godric', expressao: 'feliz', texto: 'É o que eu sempre faço. (pausa) Mas obrigado por dizer.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'nada', tipo: 'narracao', texto: 'Você só acena. Godric acena de volta.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'A carroça desaparece na curva da estrada. Atrás de você, Edran já está com a mochila nas costas.' },
    { tipo: 'fala', quem: 'edran', texto: 'Primeiro Salgueira. Depois os lugares que ninguém examinou. Vem, {apelido:edran}.' },
  ],
};

export const CENAS_DO_CAPITULO_4: readonly CenaDaHistoria[] = [
  PROLOGO,
  CONVOCACAO,
  DECISAO,
  WREN,
  RELATORIO,
  ESCOLHA_DAS_ROTAS,
  DESPEDIDA_DE_EDRAN,
  GODRIC_E_VESEMIR_PARTEM,
];
