import type { CenaDaHistoria, TelaDaCena } from '../tipos';

/**
 * Capítulo V — O Silêncio Chama, Rota A: o retorno ao Sul. Rhys na estrada, a Estação sem Edran, a promessa a Wren,
 * Edran amarrado ao carvalho, o Curador em Salgueira, a dobradiça 2A (o tempo ou o amigo), Namar e "Qual é o seu nome?".
 * Fonte: `docs/narrativa/CAP_V.md` (parte A, aprovado em 29/11/2026), os nós `v_a_open`…`v_a_end` da árvore e
 * `SISTEMAS.md` (2.2, 2.3 e 4.3). Os números são os da árvore e da tabela 4.3; as falas foram escritas na implementação
 * (lote 3) e foram **aprovadas pelo Yuri em 10/12/2026**, assim como os efeitos comentados como proposta.
 */

/** O ramo da resolução do Conselho (a flag `conselho`, gravada no fim do Cap. IV). */
function ramoDoConselho(r1: string, r2: string, r3: string): TelaDaCena {
  return {
    tipo: 'ramo',
    casos: [
      { condicao: { flag: { id: 'conselho', igual: 'R1' } }, ir: r1 },
      { condicao: { flag: { id: 'conselho', igual: 'R2' } }, ir: r2 },
    ],
    senao: r3,
  };
}

const A_ESTRADA_DE_VOLTA: CenaDaHistoria = {
  id: 'c05-a-open',
  titulo: 'O mandato e a estrada de volta',
  capitulo: 5,
  ponto: 'rhys-na-estrada',
  principal: true,
  condicao: { rota: 'A', vista: 'c04-e4-closing' },
  fundo: 'estrada',
  telas: [
    { tipo: 'narracao', texto: 'A carroça deixa Eldervar ao meio-dia. O cavaleiro que trouxe a carta cavalga ao lado, ainda com a poeira da estrada no rosto. É um rapaz, quase um menino.' },
    { tipo: 'fala', quem: 'rhys', expressao: 'medo', texto: 'Rhys Ashcombe, da Estação. (engole em seco) Eu sei quem você é, {apelido:rhys}. Todo mundo lá sabe.' },
    { tipo: 'narracao', texto: 'Ele fala sem parar, como quem tem medo do silêncio. Que foi Edran quem o ensinou a rastrear. Que Edran nunca elogia ninguém, mas uma vez disse "não está ruim" sobre um rastro dele, e ele guardou aquilo por um mês.' },
    { tipo: 'fala', quem: 'rhys', expressao: 'medo', texto: 'Nos últimos dias ele falava de um zumbido. Perguntava se a gente ouvia. Ninguém ouvia. Ele ria e dizia que era a idade.' },
    { tipo: 'fala', quem: 'rhys', expressao: 'medo', texto: '(pausa) Só que o Edran não ri.' },
    ramoDoConselho('r1', 'r2', 'r3'),
    { rotulo: 'r1', tipo: 'narracao', texto: 'O mandato vai à frente. A companhia de caça imperial de Corvin Hask ocupa a estrada: lanças, cães e um clérigo que balança um turíbulo de brasas e bendiz cada légua.' },
    { tipo: 'narracao', texto: 'Na saída da cidade, Brenna Rathmore vê vocês passarem do alto do muro. O olhar dela é duro, e não é para os caçadores.' },
    { tipo: 'fala', quem: 'vesemir', expressao: 'raiva', texto: '(baixo) Noventa dias. Em noventa dias eles queimam a floresta inteira e chamam isso de bênção.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'r2', tipo: 'narracao', texto: 'A comissão viaja com vocês: um jovem mago de Orlan que anota tudo, um oficial e um clérigo imperiais que anotam o que o mago anota, e o selo de Tamsyn numa caixa de couro.' },
    { tipo: 'narracao', texto: 'Param para carimbar papéis em cada ponte. A viagem anda no passo dos documentos.' },
    { tipo: 'fala', quem: 'godric', texto: 'Sessenta dias. Contando a partir de ontem.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'r3', tipo: 'narracao', texto: 'Uma coluna do Sul marcha à frente, sob um tenente de Brenna. Nas bordas, batedores imperiais cavalgam sem nunca chegar perto.' },
    { tipo: 'narracao', texto: 'Você sente olhos nas costas o caminho inteiro.' },
    { tipo: 'fala', quem: 'godric', texto: 'Trinta dias. E o Império contando cada um deles.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Rhys olha para a estrada à frente como se pudesse encurtá-la com os olhos.' },
    { tipo: 'fala', quem: 'rhys', expressao: 'medo', texto: 'Ele vai estar bem, né? O Edran sempre fica bem.' },
  ],
};

const A_VOLTA_A_ESTACAO: CenaDaHistoria = {
  id: 'c05-a-estacao',
  titulo: 'A volta à Estação',
  capitulo: 5,
  ponto: 'patio-da-estacao',
  principal: true,
  condicao: { rota: 'A', vista: 'c05-a-open' },
  fundo: 'estacao',
  telas: [
    { tipo: 'narracao', texto: 'A Estação de Velária parece menor do que você lembrava. Dunstan Stroud espera no portão com um papel dobrado na mão.' },
    { tipo: 'fala', quem: 'dunstan', expressao: 'medo', texto: 'Quatro dias. Saiu de madrugada, com a corda e a água. Não avisou ninguém. Deixou isto na mesa.' },
    { tipo: 'narracao', texto: 'A letra de Edran, apertada e torta: "Se eu não voltar, não vão atrás sozinhos."' },
    { tipo: 'fala', quem: 'dunstan', expressao: 'choro', texto: 'Sozinho foi ele. (amassa o chapéu nas mãos) Eu devia ter trancado o portão.' },
    ramoDoConselho('r1', 'r2', 'r3'),
    { rotulo: 'r1', tipo: 'narracao', texto: 'No pátio, os caçadores de Corvin Hask armam barracas onde a equipe secava amostras. O clérigo bendiz o poço. Ninguém pediu.' },
    { tipo: 'ir', ir: 'wren' },
    { rotulo: 'r2', tipo: 'narracao', texto: 'No pátio, a comissão pede uma sala, uma mesa e uma cópia de cada relatório. Dunstan entrega as três coisas sem levantar os olhos.' },
    { tipo: 'ir', ir: 'wren' },
    { rotulo: 'r3', tipo: 'narracao', texto: 'No pátio, a coluna do Sul se instala em fileiras retas. O tenente pergunta quantos vigias a Estação tem e anota a resposta duas vezes.' },
    { rotulo: 'wren', tipo: 'narracao', texto: 'Atrás do galpão, alguém espera por você: Wren, de botas grandes demais, com o caderno apertado contra o peito.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'wren_ressentida' } }, ir: 'wren-fria' }],
      senao: 'wren-oi',
    },
    { rotulo: 'wren-fria', tipo: 'fala', quem: 'wren', expressao: 'raiva', texto: '(sem olhar para você) Eu não vim falar com você. Vim porque ninguém mais me escuta.' },
    { tipo: 'ir', ir: 'viu' },
    { rotulo: 'wren-oi', tipo: 'fala', quem: 'wren', expressao: 'feliz', texto: '{apelido:wren}! Você voltou!' },
    { rotulo: 'viu', tipo: 'fala', quem: 'wren', texto: 'Eu vi o Edran sair. Era bem cedinho, ainda escuro. Ele disse que ia ouvir mais de perto.' },
    { tipo: 'fala', quem: 'wren', expressao: 'medo', texto: 'Ouvir o quê? Ele não quis dizer.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'wren_notebook' } }, ir: 'pagina' }],
      senao: 'checar-desenho',
    },
    { rotulo: 'pagina', tipo: 'narracao', texto: 'Ela arranca uma página do caderno e estende para você. Setas, datas, e uma linha grossa riscada por cima de tudo.' },
    { tipo: 'fala', quem: 'wren', texto: 'É para onde o silêncio vai. Os pássaros param primeiro aqui, depois mais pra lá. (aponta) O Edran foi por esse lado. Eu vi.' },
    { tipo: 'narracao', texto: 'A linha de Wren segue o caminho que Edran tomou. Com ela, vocês não vão perder um dia procurando.' },
    {
      rotulo: 'checar-desenho',
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'conselho', igual: 'R1' } }, ir: 'desenho' }],
      senao: 'pergunta',
    },
    { rotulo: 'desenho', tipo: 'narracao', texto: 'Numa página do caderno, um homem de capa com um sol pendurado numa corrente, cheio de riscos de fogo em volta.' },
    { tipo: 'fala', quem: 'wren', expressao: 'raiva', texto: 'É o homem do sol de brasa. Do pátio. Ele balança aquilo e fica dizendo palavras. Eu não gosto do cheiro.' },
    { rotulo: 'pergunta', tipo: 'fala', quem: 'wren', expressao: 'medo', texto: 'Você vai trazer ele de volta?' },
    {
      tipo: 'escolha',
      id: 'promessa',
      pergunta: 'O que você responde a Wren?',
      opcoes: [
        { id: 'a', texto: '"Eu trago ele de volta. Prometo."', efeitos: [{ tipo: 'relacao', npc: 'wren', n: 3 }, { tipo: 'flag', id: 'promise_wren_edran', valor: true }], ir: 'prometeu' },
        { id: 'b', texto: '"Eu vou tentar."', efeitos: [{ tipo: 'relacao', npc: 'wren', n: 2 }], ir: 'tentar' },
        { id: 'c', texto: 'Não prometer nada.', ir: 'nao' },
      ],
    },
    { rotulo: 'prometeu', tipo: 'fala', quem: 'wren', texto: '(assente, muito séria) Promessa é promessa. Eu vou anotar.' },
    { tipo: 'narracao', texto: 'Ela escreve alguma coisa no caderno e sublinha duas vezes.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'tentar', tipo: 'fala', quem: 'wren', texto: 'Tentar é quase prometer. (pausa) Quase.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'nao', tipo: 'narracao', texto: 'Wren espera. Quando entende que não vem promessa nenhuma, não insiste. Só aperta o caderno um pouco mais forte.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'No portão, Godric olha a floresta como quem lê um relatório ruim.' },
    { tipo: 'fala', quem: 'godric', texto: 'Vá. Você lê os sinais dele melhor do que nós. Se ele estiver mal, levem-no a Salgueira: tem uma caravana da Igreja lá, tratando febres.' },
  ],
};

const A_RASTRO_DE_EDRAN: CenaDaHistoria = {
  id: 'c05-a-rastro',
  titulo: 'O rastro de Edran',
  capitulo: 5,
  ponto: 'carvalho-de-edran',
  principal: true,
  condicao: { rota: 'A', vista: 'c05-a-estacao' },
  fundo: 'floresta',
  telas: [
    { tipo: 'narracao', texto: 'Você entra na floresta do jeito que Edran ensinou: devagar, olhando o chão antes das árvores. Rhys vem atrás, pisando onde você pisa.' },
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'edran_despedida', igual: 'reconheceu' } }, ir: 'cortes' },
        { condicao: { flag: { id: 'edran_despedida', igual: 'promessa' } }, ir: 'cortes-tarde' },
      ],
      senao: 'sem-cortes',
    },
    { rotulo: 'cortes', tipo: 'narracao', texto: 'A cada cem passos, um corte de faca na casca, na altura do peito. Para quem souber ler. Ele deixou para você.' },
    { tipo: 'narracao', texto: 'Depois de meio dia, os cortes ficam tortos. Mais baixos. Às vezes, dois na mesma árvore, como se ele tivesse esquecido que já tinha marcado.' },
    { tipo: 'ir', ir: 'pagina' },
    { rotulo: 'cortes-tarde', tipo: 'narracao', texto: 'Nos primeiros quilômetros, nada. Depois, cortes de faca na casca, a cada cem passos: ele começou a marcar o caminho no meio, como quem muda de ideia.' },
    { tipo: 'narracao', texto: 'Os cortes vão ficando tortos. Cada vez mais baixos.' },
    { tipo: 'ir', ir: 'pagina' },
    { rotulo: 'sem-cortes', tipo: 'narracao', texto: 'Nenhuma marca nas árvores. Edran não deixou sinal para ninguém. Você lê o chão como ele ensinou: o peso do calcanhar, os galhos quebrados, a pressa.' },
    {
      rotulo: 'pagina',
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'wren_notebook' } }, ir: 'wren' }],
      senao: 'busca',
    },
    { rotulo: 'wren', tipo: 'narracao', texto: 'A página de Wren, no seu bolso, aponta o mesmo rumo. Vocês cortam caminho e chegam antes do anoitecer.' },
    { tipo: 'ir', ir: 'rastros' },
    { rotulo: 'busca', tipo: 'narracao', texto: 'Vocês perdem o rastro duas vezes e dormem no mato. Só na tarde do dia seguinte o encontram de novo.' },
    {
      rotulo: 'rastros',
      tipo: 'investigar',
      id: 'rastro',
      texto: 'O rastro fica mais fresco. Examine o que Edran deixou para trás.',
      minimo: 2,
      pontos: [
        { id: 'po', rotulo: 'Pó escuro', x: 26, y: 70, texto: 'Nas folhas, um pó fino e escuro, como o do leito seco. As pegadas de bota no meio dele arrastam os pés.' },
        { id: 'cantil', rotulo: 'Cantil', x: 52, y: 46, texto: 'O cantil de Edran, vazio, pendurado num galho de propósito. Ele economizou a água até a última gota.' },
        { id: 'corda', rotulo: 'Fibras de corda', x: 78, y: 64, texto: 'Fiapos da corda dele num tronco, mais adiante. Como se ele tivesse testado o nó antes de usar.' },
      ],
    },
    { tipo: 'narracao', texto: 'No fim do rastro, um carvalho velho. Edran está sentado contra o tronco, amarrado a ele com a própria corda. Os nós são de rastreador: firmes, e só se desfazem por quem sabe.' },
    { tipo: 'fala', quem: 'edran', expressao: 'medo', texto: '(abre os olhos devagar) Eu me amarrei. Foi o que deu pra fazer.' },
    { tipo: 'fala', quem: 'edran', expressao: 'medo', texto: 'Tem alguém chamando meu nome. Do outro lado de uma parede. (sorri torto) Mas não é o meu nome.' },
    { tipo: 'narracao', texto: 'Rhys corre para soltá-lo, e Edran o para com um olhar. Você põe a mão no peito dele. Sob as costelas, um calor que se mexe.' },
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'edran_despedida', igual: 'promessa' } }, ir: 'r-promessa' },
        { condicao: { flag: { id: 'edran_despedida', igual: 'fria' } }, ir: 'r-fria' },
      ],
      senao: 'r-reconheceu',
    },
    { rotulo: 'r-promessa', tipo: 'fala', quem: 'edran', expressao: 'feliz', texto: 'Você disse que voltaria. Eu não acreditei. (fecha os olhos) Estou feliz de estar errado.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'r-fria', tipo: 'fala', quem: 'edran', texto: 'Não precisava ter vindo.' },
    { tipo: 'narracao', texto: 'Ele vira o rosto. Muito depois, quando você já está desfazendo o primeiro nó, ele diz, baixo:' },
    { tipo: 'fala', quem: 'edran', expressao: 'feliz', texto: 'Obrigado.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'r-reconheceu', tipo: 'fala', quem: 'edran', expressao: 'feliz', texto: 'Eu sabia que você ia ler os sinais.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Vocês desamarram Edran nó por nó e o levam para Salgueira. No caminho, ele para duas vezes e vira a cabeça para o norte, escutando.' },
  ],
};

const A_CURADOR: CenaDaHistoria = {
  id: 'c05-a-aurelian',
  titulo: 'O Curador',
  capitulo: 5,
  ponto: 'caravana-do-curador',
  principal: true,
  condicao: { rota: 'A', vista: 'c05-a-rastro' },
  fundo: 'caravana',
  telas: [
    { tipo: 'narracao', texto: 'Em Salgueira, tendas brancas tomaram a praça. A caravana do Curador da Igreja trata febres sem causa em duas dúzias de aldeões.' },
    { tipo: 'narracao', texto: 'Aurelian Vael, o próprio Curador, vem até a maca de Edran. Mãos grandes, voz calma, os olhos de quem não descansa.' },
    { tipo: 'fala', quem: 'aurelian', expressao: 'feliz', texto: 'Deitem-no aqui. Devagar. (para Edran) Vamos ver o que você trouxe da floresta, meu filho.' },
    { tipo: 'narracao', texto: 'Ele examina Edran com as mãos, depois com ervas, depois com orações. Nada muda. O calor sob as costelas continua se movendo.' },
    { tipo: 'fala', quem: 'edran', expressao: 'raiva', texto: '(de olhos fechados) Reza mais baixo. Estou tentando ouvir a outra voz.' },
    { tipo: 'narracao', texto: 'Aurelian não se ofende. Puxa um banco para a cabeceira e fica.' },
    { tipo: 'narracao', texto: 'Fica a noite toda. Cada vez que você acorda, ele está ali, sentado, de olhos abertos. Não cochila uma única vez.' },
    { tipo: 'narracao', texto: 'Ao amanhecer, ele chama você para fora da tenda, longe dos outros clérigos.' },
    { tipo: 'fala', quem: 'aurelian', expressao: 'medo', texto: 'Já vi isto em três aldeias. Os que rezam não melhoram. (baixo) Há uma mulher em Namar. Uma curandeira. A Igreja não a aprova.' },
    { tipo: 'fala', quem: 'aurelian', texto: 'Eu nunca lhe disse isso.' },
    {
      tipo: 'escolha',
      id: 'curador',
      pergunta: 'O que você responde ao Curador?',
      opcoes: [
        {
          id: 'a',
          texto: 'Agradecer e guardar o segredo.',
          efeitos: [{ tipo: 'relacao', npc: 'aurelian', n: 3 }, { tipo: 'flag', id: 'aurelian_secret', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }],
          ir: 'segredo',
        },
        { id: 'b', texto: 'Perguntar por que a Igreja não cura isto.', efeitos: [{ tipo: 'relacao', npc: 'aurelian', n: 2 }, { tipo: 'tendencia', eixo: 'saber', n: 1 }], ir: 'porque' },
        {
          id: 'c',
          texto: 'Insistir em levar Edran ao hospital da Igreja.',
          efeitos: [
            { tipo: 'relacao', npc: 'aurelian', n: 1 },
            { tipo: 'relacao', npc: 'edran', n: -2 },
            { tipo: 'flag', id: 'church_knows_host', valor: true },
            { tipo: 'tendencia', eixo: 'poder', n: 1 },
          ],
          ir: 'hospital',
        },
      ],
    },
    { rotulo: 'segredo', tipo: 'fala', quem: 'aurelian', expressao: 'feliz', texto: '(aperta sua mão) Então não conversamos. (pausa) Vou escrever uma carta. Se alguém da Igreja perguntar por ela, mostre.' },
    { tipo: 'narracao', texto: 'Ele não diz quem é "ela". Não precisa.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'porque', tipo: 'fala', quem: 'aurelian', expressao: 'choro', texto: 'Porque eu não sei. (olha para as tendas) E não sei dizer isso aos meus.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'hospital', tipo: 'fala', quem: 'aurelian', expressao: 'medo', texto: 'Posso levá-lo. E registrar o caso, como manda a regra. (hesita) Mas eu já disse o que vi nas três aldeias.' },
    { tipo: 'narracao', texto: 'Dentro da tenda, Edran ouviu tudo. Quando você volta, ele não olha para você.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Aurelian volta para a fila dos doentes. Tem o passo firme de quem dormiu a noite inteira.' },
  ],
};

const A_RELOGIO_DO_MANDATO: CenaDaHistoria = {
  id: 'c05-a-decisao',
  titulo: 'O relógio do mandato',
  capitulo: 5,
  ponto: 'leito-de-edran',
  principal: true,
  condicao: { rota: 'A', vista: 'c05-a-aurelian' },
  fundo: 'caravana',
  telas: [
    { tipo: 'narracao', texto: 'Godric e Vesemir chegam a Salgueira no terceiro dia. Edran está pior: lúcido de manhã, longe à tarde, e de noite tentando desatar as cordas com que vocês o prendem à cama.' },
    ramoDoConselho('r1', 'r2', 'r3'),
    { rotulo: 'r1', tipo: 'fala', quem: 'godric', texto: 'Os caçadores de Corvin partem para a serra em três dias. Com a gente ou sem a gente.' },
    { tipo: 'ir', ir: 'lanternas' },
    { rotulo: 'r2', tipo: 'fala', quem: 'godric', texto: 'Dia nove dos sessenta. A comissão quer o relatório da serra antes do dia vinte.' },
    { tipo: 'ir', ir: 'lanternas' },
    { rotulo: 'r3', tipo: 'fala', quem: 'godric', expressao: 'raiva', texto: 'O tenente de Brenna já marcha para a serra. Trinta dias de mandato, e gastamos onze.' },
    { rotulo: 'lanternas', tipo: 'fala', quem: 'vesemir', expressao: 'medo', texto: 'Se for o que eu penso, as lanternas de Namar seguram isto. Não curam. Seguram.' },
    { tipo: 'fala', quem: 'godric', texto: 'E o mandato não espera. (olha para você) A decisão é sua. Ele confia em você mais do que em mim.' },
    {
      tipo: 'escolha',
      id: 'dobradica',
      importante: true,
      pergunta: 'O tempo ou o amigo?',
      opcoes: [
        {
          id: 'a',
          texto: 'Levar Edran a Namar. Godric e Vesemir seguem com o mandato.',
          efeitos: [{ tipo: 'relacao', npc: 'edran', n: 3 }, { tipo: 'flag', id: 'dobradica_2a', valor: 'namar' }, { tipo: 'tendencia', eixo: 'laco', n: 2 }],
          ir: 'namar',
        },
        {
          id: 'b',
          texto: 'Seguir com o mandato. Dunstan e Rhys levam Edran a Namar.',
          efeitos: [
            { tipo: 'relacao', npc: 'godric', n: 2 },
            { tipo: 'relacao', npc: 'edran', n: -3 },
            { tipo: 'flag', id: 'dobradica_2a', valor: 'mandato' },
            { tipo: 'tendencia', eixo: 'poder', n: 1 },
          ],
          ir: 'mandato',
        },
        {
          id: 'c',
          texto: 'Todos vão a Namar.',
          efeitos: [
            { tipo: 'relacao', npc: 'vesemir', n: 3 },
            { tipo: 'relacao', npc: 'godric', n: 2 },
            { tipo: 'flag', id: 'saber_early', valor: true },
            { tipo: 'flag', id: 'dobradica_2a', valor: 'todos' },
            { tipo: 'tendencia', eixo: 'saber', n: 2 },
          ],
          ir: 'todos',
        },
      ],
    },
    { rotulo: 'namar', tipo: 'fala', quem: 'godric', expressao: 'medo', texto: 'Quatro dias. É o que eu consigo segurar o mandato. (estende a mão) Volte.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: { ou: [{ flag: { id: 'edran_despedida', igual: 'promessa' } }, { flag: { id: 'promise_wren_edran' } }] }, ir: 'cumprida' }],
      senao: 'fim',
    },
    { rotulo: 'cumprida', tipo: 'narracao', texto: 'Você prometeu. Desta vez, a promessa vai com você.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'mandato', tipo: 'fala', quem: 'godric', expressao: 'medo', texto: 'É a decisão certa. (não parece acreditar) Dunstan sabe o caminho, e Rhys não sai do lado dele.' },
    { tipo: 'narracao', texto: 'Edran ouve tudo da cama. Não diz nada. Quando você se aproxima, ele já virou o rosto para a lona da tenda.' },
    {
      tipo: 'ramo',
      // a promessa que se quebra: a de voltar (Cap. IV) ou a de trazê-lo de volta, feita a Wren
      casos: [{ condicao: { ou: [{ flag: { id: 'edran_despedida', igual: 'promessa' } }, { flag: { id: 'promise_wren_edran' } }] }, ir: 'quebrada' }],
      senao: 'fim',
    },
    { rotulo: 'quebrada', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'promise_broken_edran', valor: true }] },
    { tipo: 'narracao', texto: 'Uma promessa fica para trás, em Salgueira, junto com ele.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'todos', tipo: 'fala', quem: 'vesemir', texto: 'Seis dias. Os outros chegam à serra antes e contam a história do jeito deles. (dá de ombros) Que contem. A resposta está em Namar, não na serra.' },
    { tipo: 'fala', quem: 'godric', expressao: 'raiva', texto: 'Eu escrevo ao Conselho. Alguém tem que explicar por que o mandato foi parar no brejo.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Lá fora, as tendas do Curador apagam as velas uma por uma.' },
  ],
};

const A_NAMAR: CenaDaHistoria = {
  id: 'c05-a-namar',
  titulo: 'Namar',
  capitulo: 5,
  ponto: 'casa-de-nerys',
  principal: true,
  condicao: { rota: 'A', vista: 'c05-a-decisao', ou: [{ flag: { id: 'dobradica_2a', igual: 'namar' } }, { flag: { id: 'dobradica_2a', igual: 'todos' } }] },
  fundo: 'pantano',
  telas: [
    { tipo: 'narracao', texto: 'Os Charcos de Namar recebem vocês com névoa e lanternas acesas em pleno dia. Vigias com lanças e, atrás deles, um velho de mãos sujas de cera.' },
    { tipo: 'fala', quem: 'bram', expressao: 'surpresa', texto: 'Bram Ostrel. (olha Edran na maca) Tragam para dentro. Rápido.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'saber_early' } }, ir: 'caixas' }],
      senao: 'nerys',
    },
    { rotulo: 'caixas', tipo: 'narracao', texto: 'Vesemir já está abrindo a caixa de amostras antes que alguém peça.' },
    { rotulo: 'nerys', tipo: 'narracao', texto: 'Na casa de Nerys, entre ervas penduradas, a curandeira examina Edran. Põe a mão no peito dele e fica muito quieta.' },
    { tipo: 'fala', quem: 'nerys', expressao: 'medo', texto: 'A Chamada. (baixo) Os que ficam com ela dentro, a gente chama de Visitante.' },
    { tipo: 'fala', quem: 'nerys', texto: 'As lanternas seguram. Retardam. Não curam.' },
    { tipo: 'fala', quem: 'edran', expressao: 'medo', texto: '(rouco) E o que cura?' },
    { tipo: 'fala', quem: 'nerys', texto: 'Três coisas. A flor do fundo do lago, que é nossa. A resina do casulo, lá na Caverna Muda, na serra. E a voz de quem conhece o doente.' },
    { tipo: 'fala', quem: 'nerys', texto: 'Quem é chamado por um nome responde ao nome.' },
    { tipo: 'fala', quem: 'bram', expressao: 'raiva', texto: '(da porta) E não espalhem. Nythara pediu silêncio. "O véu vê o que a lanterna não vê." A gente obedece.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'saber_early' } }, ir: 'vesemir' }],
      senao: 'pe-leve',
    },
    { rotulo: 'vesemir', tipo: 'fala', quem: 'vesemir', expressao: 'surpresa', texto: '(anotando depressa) Um parasita que responde à voz. Godric, isto muda tudo o que escrevemos.' },
    { tipo: 'fala', quem: 'godric', texto: 'Então escrevemos de novo.' },
    { rotulo: 'pe-leve', tipo: 'narracao', texto: 'Nerys olha para você, para as suas botas, para o jeito como você atravessou o assoalho de madeira sem um rangido.' },
    { tipo: 'fala', quem: 'nerys', expressao: 'feliz', texto: 'Você anda sem pisar, {apelido:nerys}. Fique perto dele esta noite.' },
  ],
};

/** O limiar do "Parceiro" no momento do nome (Cap. V, Rota A). */
export const LIMIAR_DO_PARCEIRO_NO_CAP_V = 16;

/** "Qual é o seu nome?": o mesmo momento em Namar ou, se o Guardião seguiu com o mandato, na última noite em Salgueira. */
function qualEOSeuNome(abertura: string, despedida: string | null, fecho: string): TelaDaCena[] {
  return [
    { tipo: 'narracao', texto: abertura },
    { tipo: 'fala', quem: 'edran', texto: 'Ei. (pausa) Qual é o seu nome?' },
    { tipo: 'fala', quem: 'edran', texto: 'Eu nunca perguntei. Nunca me pareceu da minha conta.' },
    { tipo: 'narracao', texto: 'Você não responde.' },
    { tipo: 'fala', quem: 'edran', expressao: 'feliz', texto: '(ri baixo, e dói) Claro que não. Então eu vou te dar um. Não gosto de ficar chamando de rapaz.' },
    {
      tipo: 'ramo',
      // E1 da revisão de 19/12/2026 (proposta, a confirmar): aqui o limiar é 16, o que quem cuidou de Edran nos
      // Caps. IV e V alcança; o apelido fica gravado. Quem ouviu "Novato" ainda pode virar "Parceiro" com 25 (CANONE.md).
      casos: [{ condicao: { relacao: { npc: 'edran', minimo: LIMIAR_DO_PARCEIRO_NO_CAP_V } }, ir: 'parceiro' }],
      senao: 'novato',
    },
    { rotulo: 'parceiro', tipo: 'fala', quem: 'edran', expressao: 'feliz', texto: 'Parceiro. (fecha os olhos) Serve?' },
    { tipo: 'efeito', efeitos: [{ tipo: 'apelido', quem: 'edran', nome: 'Parceiro' }] },
    { tipo: 'ir', ir: 'zumbido' },
    { rotulo: 'novato', tipo: 'fala', quem: 'edran', expressao: 'feliz', texto: 'Novato. Até você merecer outro.' },
    { rotulo: 'zumbido', tipo: 'narracao', texto: 'Ele repete a palavra baixinho, uma vez, duas. E você vê: quando ele diz o nome, a testa dele se desfaz. Os olhos param de procurar o norte.' },
    { tipo: 'fala', quem: 'edran', expressao: 'surpresa', texto: 'Engraçado. Quando eu falo, o zumbido recua. (pausa) Fala comigo mais um pouco, {apelido:edran}.' },
    ...(despedida ? [{ tipo: 'fala' as const, quem: 'edran', texto: despedida }] : []),
    { tipo: 'narracao', texto: fecho },
    { tipo: 'efeito', efeitos: [{ tipo: 'capitulo', n: 6 }] },
  ];
}

const A_QUAL_E_O_SEU_NOME: CenaDaHistoria = {
  id: 'c05-a-end',
  titulo: 'Qual é o seu nome?',
  capitulo: 5,
  ponto: 'lanternas-do-lago',
  principal: true,
  condicao: { rota: 'A', vista: 'c05-a-namar' },
  fundo: 'lanternas',
  telas: qualEOSeuNome(
    'Madrugada. As lanternas de Bram queimam do lado de fora da janela. Edran acorda lúcido, de olhos limpos, como não fica há dias.',
    null,
    'Você fala até o amanhecer. Lá fora, as lanternas do lago queimam até a última gota de óleo.',
  ),
};

const A_QUAL_E_O_SEU_NOME_NO_MANDATO: CenaDaHistoria = {
  id: 'c05-a-end-mandato',
  titulo: 'Qual é o seu nome?',
  capitulo: 5,
  ponto: 'leito-de-edran',
  principal: true,
  condicao: { rota: 'A', vista: 'c05-a-decisao', flag: { id: 'dobradica_2a', igual: 'mandato' } },
  fundo: 'caravana',
  telas: qualEOSeuNome(
    'Na última noite antes da partida, você entra na tenda. Dunstan cochila numa cadeira. Edran está acordado, lúcido, de olhos limpos, como não fica há dias.',
    'Amanhã você vai para um lado e eu para o outro. (pausa) Pelo menos agora eu sei como te chamar.',
    'Ao amanhecer, a carroça de Dunstan parte para Namar, com Rhys na boleia e Edran deitado atrás. Você parte para a serra.',
  ),
};

export const CENAS_DO_CAPITULO_5_ROTA_A: readonly CenaDaHistoria[] = [
  A_ESTRADA_DE_VOLTA,
  A_VOLTA_A_ESTACAO,
  A_RASTRO_DE_EDRAN,
  A_CURADOR,
  A_RELOGIO_DO_MANDATO,
  A_NAMAR,
  A_QUAL_E_O_SEU_NOME,
  A_QUAL_E_O_SEU_NOME_NO_MANDATO,
];
