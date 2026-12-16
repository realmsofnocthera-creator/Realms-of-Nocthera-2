import type { CenaDaHistoria, Condicao, TelaDaCena } from '../tipos';

/**
 * Capítulo XII — O Caminho ao Norte (fecha o Ato IV). Fonte: `docs/narrativa/CAP_XII.md` (aprovado em 29/11/2026) e
 * `SISTEMAS.md` (2.4, 3.5 e 4). A escolha da estrada soma à tendência pela matriz de rotas (o Saber só conta na Rota A
 * e a Fuga só na B) e define a companhia de Althor; só uma das quatro estradas é jogada por partida. As falas foram
 * escritas na implementação (lote 10) e são **proposta, a confirmar** pelo Yuri, assim como os efeitos comentados
 * como proposta.
 */

/** Uma fala ou narração que só aparece quando a condição vale. */
function se(rotulo: string, condicao: Condicao, telas: TelaDaCena[], depois: string): TelaDaCena[] {
  return [
    { rotulo, tipo: 'ramo', casos: [{ condicao, ir: `${rotulo}-sim` }], senao: depois },
    { ...telas[0], rotulo: `${rotulo}-sim` } as TelaDaCena,
    ...telas.slice(1),
    { tipo: 'ir', ir: depois },
  ];
}

const PARTIDA: CenaDaHistoria = {
  id: 'c12-partida',
  titulo: 'A partida',
  capitulo: 12,
  ponto: 'casa-dos-hawkins',
  principal: true,
  condicao: { vista: 'c11-caca', capitulo: { minimo: 12 } },
  fundo: 'vila',
  telas: [
    { tipo: 'narracao', texto: 'O Sul fica para trás em pedaços. Na porta do que foi a casa dos Hawkins, Maren espera com uma folha dobrada na mão.' },
    { tipo: 'fala', quem: 'maren', expressao: 'choro', texto: 'Estava no caderno dela. Ela desenhou no dia em que o Inquisidor chegou.' },
    { tipo: 'narracao', texto: 'Um homem de capa, com um sol de brasa no peito, desenhado a carvão. Embaixo, na letra redonda de Wren: "Esse não ri."' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'desenho_de_wren', valor: true }] },
    // P4: o ancião viveu; na noite da partida a rachadura cede e o demônio escapa
    ...se('p4', { flag: { id: 'protetor', igual: 'P4' } }, [
      { tipo: 'narracao', texto: 'Naquela noite, a Chamada volta. Não como sussurro: inteira, de uma vez, do norte. Todas as lanternas do povoado se apagam juntas.' },
      { tipo: 'narracao', texto: 'Muito alto, contra as nuvens, uma sombra enorme passa voando, ferida, batendo as asas devagar. O ancião. Kaldrun. Indo atrás do que escapou.' },
      { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'demonio_escapou', valor: true }] },
      { tipo: 'fala', quem: 'vesemir', expressao: 'medo', texto: '(olhando o céu) O tempo acabou.' },
    ], 'caminho'),
    { rotulo: 'caminho', tipo: 'narracao', texto: 'São quatro estradas para o norte. Cada uma leva gente diferente, e cada uma diz quem você quer ser quando chegar. Vesemir vai em qualquer uma.' },
    {
      tipo: 'escolha',
      id: 'caminho',
      importante: true,
      pergunta: 'Por qual estrada ir ao norte?',
      opcoes: [
        { id: 'a', texto: 'A Estrada Imperial: rápida, protegida, com Cassian à frente.', efeitos: [{ tipo: 'flag', id: 'caminho', valor: 'imperial' }, { tipo: 'tendencia', eixo: 'poder', n: 2 }], ir: 'imperial' },
        { id: 'b', texto: 'A Rota dos Dragões: lenta e fria, até Orruveth.', efeitos: [{ tipo: 'flag', id: 'caminho', valor: 'dragoes' }], ir: 'dragoes' },
        { id: 'c', texto: 'O Pântano de Nythara: atrás do véu, as Morvárias.', efeitos: [{ tipo: 'flag', id: 'caminho', valor: 'pantano' }], ir: 'pantano' },
        { id: 'd', texto: 'O Caminho das Aldeias: o mais lento, de povoado em povoado.', efeitos: [{ tipo: 'flag', id: 'caminho', valor: 'aldeias' }, { tipo: 'tendencia', eixo: 'laco', n: 2 }], ir: 'aldeias' },
      ],
    },
    // a matriz de rotas (CAP_XII.md 4.2): Dragões e Pântano somam diferente em cada rota
    { rotulo: 'dragoes', tipo: 'ramo', casos: [{ condicao: { rota: 'A' }, ir: 'dragoes-a' }], senao: 'dragoes-b' },
    { rotulo: 'dragoes-a', tipo: 'efeito', efeitos: [{ tipo: 'tendencia', eixo: 'saber', n: 2 }] },
    { tipo: 'ir', ir: 'parte-dragoes' },
    { rotulo: 'dragoes-b', tipo: 'efeito', efeitos: [{ tipo: 'tendencia', eixo: 'laco', n: 1 }, { tipo: 'tendencia', eixo: 'fuga', n: 1 }] },
    { rotulo: 'parte-dragoes', tipo: 'narracao', texto: 'Você escolhe as trilhas altas. Nerys arruma as ervas para o frio sem perguntar nada.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'pantano', tipo: 'ramo', casos: [{ condicao: { rota: 'B' }, ir: 'pantano-b' }], senao: 'pantano-a' },
    { rotulo: 'pantano-b', tipo: 'efeito', efeitos: [{ tipo: 'tendencia', eixo: 'fuga', n: 2 }] },
    { tipo: 'ir', ir: 'parte-pantano' },
    { rotulo: 'pantano-a', tipo: 'efeito', efeitos: [{ tipo: 'tendencia', eixo: 'saber', n: 1 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }] },
    { rotulo: 'parte-pantano', tipo: 'narracao', texto: 'Você escolhe o pântano. Rhys aponta a trilha das lanternas, a que ninguém usa desde que as brumas engrossaram.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'imperial', tipo: 'narracao', texto: 'Você escolhe a estrada larga. Zofia aperta a cilha do cavalo com força demais e não diz nada.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'aldeias', tipo: 'narracao', texto: 'Você escolhe as aldeias. Dunstan carrega a carroça com o que sobrou, e Bram manda dizer de Namar que as lanternas estarão acesas.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Ao amanhecer, você parte. Maren fica na porta até não dar mais para ver.' },
  ],
};

const CASSIAN: CenaDaHistoria = {
  id: 'c12-cassian',
  titulo: 'A mesa de Cassian',
  capitulo: 12,
  ponto: 'mesa-de-cassian',
  principal: true,
  condicao: { vista: 'c12-partida', flag: { id: 'caminho', igual: 'imperial' } },
  fundo: 'acampamento',
  telas: [
    { tipo: 'narracao', texto: 'O acampamento da Grande Caça é limpo e ordenado. Há sopa para os refugiados, e clérigos bendizendo os feridos um por um.' },
    ...se('konrad', { flag: { id: 'konrad', igual: 'voltado' } }, [
      { tipo: 'narracao', texto: 'Konrad cavalga com vocês sem insígnias. Os soldados da Caça o reconhecem e abaixam os olhos.' },
    ], 'teodor'),
    ...se('teodor', { flag: { id: 'teodor_witness' } }, [
      { tipo: 'narracao', texto: 'Teodor fica do lado de fora da tenda. Não quer comer na mesa de Cassian.' },
    ], 'convite'),
    { rotulo: 'convite', tipo: 'narracao', texto: 'O Inquisidor Cassian Torvell convida você para jantar. Serve o seu prato antes do dele.' },
    { tipo: 'narracao', texto: 'Você põe a ordem escrita na mesa, entre o pão e o vinho. Ele lê a própria bênção. Não desvia os olhos.' },
    { tipo: 'fala', quem: 'cassian', texto: 'Foi necessário. Quando o Caos entra numa casa, não se negocia com a casa.' },
    { tipo: 'fala', quem: 'cassian', texto: '(com sinceridade) Venha conosco. O dragão será morto, e você poderá enterrar a menina em paz.' },
    {
      tipo: 'escolha',
      id: 'cassian',
      pergunta: 'O que responder a Cassian?',
      opcoes: [
        { id: 'a', texto: 'Aceitar marchar com a Grande Caça.', efeitos: [{ tipo: 'flag', id: 'cassian', valor: 'marcha' }, { tipo: 'tendencia', eixo: 'poder', n: 2 }], ir: 'marcha' },
        { id: 'b', texto: 'Recusar e seguir à parte.', efeitos: [{ tipo: 'flag', id: 'cassian', valor: 'a_parte' }], ir: 'a-parte' },
        { id: 'c', texto: 'Mostrar a ele o desenho de Wren.', efeitos: [{ tipo: 'flag', id: 'cassian', valor: 'desenho' }], ir: 'desenho' },
      ],
    },
    { rotulo: 'marcha', tipo: 'narracao', texto: 'Cassian sorri como quem recebe um irmão. Na manhã seguinte, você marcha sob o estandarte da Igreja, protegido por ele.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'a-parte', tipo: 'fala', quem: 'cassian', texto: '(sem raiva, limpando a boca) Então o encontrarei lá.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'desenho', tipo: 'narracao', texto: 'Você desdobra o desenho na mesa. Cassian o estuda por muito tempo. O homem com o sol de brasa. "Esse não ri."' },
    { tipo: 'fala', quem: 'cassian', expressao: 'choro', texto: '(baixo) Ela era boa.' },
    { tipo: 'narracao', texto: 'Ele devolve o desenho com as duas mãos. Não muda nada no que diz. Mas alguma coisa nele se rompe, e você vê.' },
    ...se('aurelian', { flag: { id: 'aurelian_ally' } }, [
      { tipo: 'narracao', texto: 'A cortina da tenda se abre. Aurelian Vael, coberto de poeira da estrada, olha para o velho amigo.' },
      { tipo: 'fala', quem: 'aurelian', expressao: 'raiva', texto: 'Quarenta anos, Cassian. Eu rezei ao seu lado quarenta anos. (pausa) Benzer o fogo.' },
      { tipo: 'narracao', texto: 'Cassian não responde. Os dois ficam se olhando até a vela se apagar.' },
    ], 'aurelian-onze'),
    // eco do PE-14 (O Hospital Sem Nomes): a dissidência de Aurelian cita os onze nomes
    ...se('aurelian-onze', { flag: { id: 'aurelian_ally' }, vista: 'sec-pe14-chamada' }, [
      { tipo: 'fala', quem: 'aurelian', expressao: 'choro', texto: '(antes de sair, sem se virar) Em Elaris eu disse onze nomes em voz alta, Cassian. Brennan. Fenn. A moça das cocheiras. Você sabe quantos nomes você já disse antes do fogo?' },
    ], 'fim'),
    { rotulo: 'fim', tipo: 'narracao', texto: 'Ao norte, as colunas da Grande Caça brilham na estrada, como uma procissão.' },
  ],
};

const ORRUVETH: CenaDaHistoria = {
  id: 'c12-orruveth',
  titulo: 'Orruveth',
  capitulo: 12,
  ponto: 'ninho-de-orruveth',
  principal: true,
  condicao: { vista: 'c12-partida', flag: { id: 'caminho', igual: 'dragoes' } },
  fundo: 'desfiladeiro',
  telas: [
    { tipo: 'narracao', texto: 'Dias de trilha fria. Nos Picos, o vento corta as palavras ao meio antes que cheguem ao outro.' },
    ...se('thalvar', { relacao: { npc: 'thalvar', minimo: 25 } }, [
      { tipo: 'fala', quem: 'thalvar', texto: '(na frente, sem se virar) Pise onde eu piso, {apelido:thalvar}.' },
    ], 'kharven'),
    // ecos da EX-06 (A Escada de Kharven): o abrigo nas costelas e a lasca de osso
    ...se('kharven', { flag: { id: 'kharven_shelter' } }, [
      { tipo: 'narracao', texto: 'No caminho, vocês dormem no alto de Kharven, dentro das costelas. A criança do Sul tinha razão: você já sabe onde o vento não entra.' },
    ], 'lasca'),
    ...se('lasca', { vivo: 'thalvar', flag: { id: 'kharven_bone' } }, [
      { tipo: 'narracao', texto: 'Na entrada do ninho, Thalvar desembrulha a lasca de osso e a estende a Orruveth com as duas mãos. A anciã a segura muito tempo antes de falar.' },
      { tipo: 'fala', quem: 'orruveth', texto: 'Um dos que vigiaram. (pausa) Você o trouxe para casa.' },
    ], 'chegada'),
    { rotulo: 'chegada', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'draconian_ally' } }, ir: 'conhece' }], senao: 'recebe' },
    { rotulo: 'conhece', tipo: 'narracao', texto: 'Orruveth já espera na entrada do ninho, com uma banda de draconianos armados. Ela o conhece. Vai com você até o fim.' },
    { tipo: 'ir', ir: 'fala' },
    { rotulo: 'recebe', tipo: 'narracao', texto: 'A anciã dos draconianos recebe você na entrada do ninho, sentada numa pedra polida por séculos de vento.' },
    { rotulo: 'fala', tipo: 'fala', quem: 'orruveth', texto: 'O que sobe das raízes não tem nome. Quem lhe dá um nome o torna alguém, e alguém pode morrer.' },
    { tipo: 'fala', quem: 'orruveth', texto: '(olhando você de cima a baixo) E quem não tem nome só pode ser chamado pelos nomes que lhe deram.' },
    {
      tipo: 'escolha',
      id: 'saber',
      importante: true,
      pergunta: 'Orruveth oferece o que sabe sobre o que sobe das raízes.',
      opcoes: [
        {
          id: 'a',
          texto: 'Aceitar o saber, e o fardo de ouvi-lo.',
          efeitos: [{ tipo: 'flag', id: 'demon_nameable', valor: true }, { tipo: 'tendencia', eixo: 'saber', n: 1 }],
          ir: 'aceitar',
        },
        { id: 'b', texto: 'Recusar.', efeitos: [{ tipo: 'tendencia', eixo: 'fuga', n: 1 }], ir: 'recusar' },
      ],
    },
    { rotulo: 'aceitar', tipo: 'narracao', texto: 'Ela fala a noite inteira. O que aquilo foi antes de ser nada. Quando ela termina, você sabe que poderá nomeá-lo. E sabe o que isso custa.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'recusar', tipo: 'fala', quem: 'orruveth', expressao: 'feliz', texto: '(quase sorrindo) Inocência também é uma arma. Pequena.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Nas cristas acima do ninho, os dragões ancestrais estão imóveis, virados para o norte.' },
  ],
};

const MORVARIAS: CenaDaHistoria = {
  id: 'c12-morvarias',
  titulo: 'As Morvárias',
  capitulo: 12,
  ponto: 'veu-das-morvarias',
  principal: true,
  condicao: { vista: 'c12-partida', flag: { id: 'caminho', igual: 'pantano' } },
  fundo: 'lanternas',
  telas: [
    ...se('lysenne', { flag: { id: 'lysenne', igual: 'fugiu' } }, [
      { tipo: 'narracao', texto: 'Na entrada do pântano, Lysenne e Caelith esperam, como combinado. Ela não diz nada. Só começa a andar ao seu lado.' },
    ], 'veu'),
    { rotulo: 'veu', tipo: 'narracao', texto: 'Atrás do véu de brumas, três vultos que não são exatamente vistos. As Morvárias falam ao mesmo tempo, numa voz só.' },
    // eco do HC-06 (O Gigante de Lama): uma linha só, e só se ele morreu
    ...se('gigante', { flag: { id: 'giant_killed' } }, [{ tipo: 'fala', quem: 'morvarias', expressao: 'raiva', texto: 'Ele era nosso.' }], 'quem'),
    { rotulo: 'quem', tipo: 'fala', quem: 'morvarias', texto: 'Quem te chama?' },
    { tipo: 'narracao', texto: 'Você diz os nomes que lhe deram. Todos. Guarda, Parceiro, Pé-Leve, o Sem-Nome. A lista é longa.' },
    { tipo: 'fala', quem: 'morvarias', texto: 'Muitos nomes. Nenhum seu. (pausa) O Ausente.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'apelido', quem: 'morvarias', nome: 'o Ausente' }] },
    { tipo: 'narracao', texto: 'Uma mão que não se vê estende uma lanterna. A luz dela não ilumina nada. Chama, sem fazer som.' },
    { tipo: 'fala', quem: 'morvarias', texto: 'Quando o selo ceder, responda quando chamarmos.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'morvaria_debt', valor: true }, { tipo: 'flag', id: 'lanterna_das_morvarias', valor: true }] },
    { tipo: 'narracao', texto: 'Você aceita a lanterna. O que há atrás do véu continua lá, sem resposta. As brumas se fecham.' },
  ],
};

const ALDEIAS: CenaDaHistoria = {
  id: 'c12-aldeias',
  titulo: 'A caravana de vozes',
  capitulo: 12,
  ponto: 'caravana-de-vozes',
  principal: true,
  condicao: { vista: 'c12-partida', flag: { id: 'caminho', igual: 'aldeias' } },
  fundo: 'caravana',
  telas: [
    { tipo: 'narracao', texto: 'Salgueira. Trigalva. Namar. Em cada povoado, a caravana para, e cada sobrevivente conta o nome de um morto.' },
    { tipo: 'narracao', texto: 'Você aprende todos. Repete cada um em voz baixa até saber de cor. Quando sai de um povoado, alguém sempre vem junto.' },
    { tipo: 'fala', quem: 'bram', texto: '(acendendo as lanternas na beira do lago) Para que eles saibam por onde vocês foram.' },
    { tipo: 'fala', quem: 'odo', expressao: 'feliz', texto: 'A balsa é de vocês. (pausa) Não cobro de quem vai buscar os nossos.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'voices', valor: 'muitas' }] },
    // eco do PE-15 (O Barco Sem Bandeira): a família das Ilhas em Namar
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'mage_families_namar' } }, ir: 'lia' }], senao: 'oswin?' },
    { rotulo: 'lia', tipo: 'narracao', texto: 'Em Namar, entre as vozes da caravana, uma menina com uma luva numa mão só diz o nome da avó que ficou nas Ilhas. Lia. Ela acena para você com a mão boa.' },
    // eco da NA-07 (A Última Colheita): o trigo de Oswin, ou ele mesmo, na caravana
    { rotulo: 'oswin?', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'farmer_left' } }, ir: 'oswin' }, { condicao: { flag: { id: 'farmer_grain' } }, ir: 'trigo' }], senao: 'sal?' },
    { rotulo: 'oswin', tipo: 'narracao', texto: 'Em Trigalva, um velho de cabelo branco sobe na caravana com uma foice embrulhada num pano. Oswin Barrow. Ele acena para você com a cabeça, como no campo.' },
    { tipo: 'fala', quem: 'lavrador', expressao: 'choro', texto: '{apelido:lavrador}. (ajeitando a foice no colo) Se o Tobin estiver lá em cima, quero que ele veja o pai chegando.' },
    { tipo: 'ir', ir: 'sal?' },
    { rotulo: 'trigo', tipo: 'narracao', texto: 'Na saída de Arvend, uma carroça de sacos espera a caravana na estrada, sem dono. Na lona, a carvão: "Trigo cortado. Para quem for ao norte."' },
    // ecos da EX-08 (A Rota do Sal): o sal dos depósitos e a família de Ivo
    {
      rotulo: 'sal?',
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'salt_caravan' } }, ir: 'ivo' }, { condicao: { flag: { id: 'salt_caches', minimo: 3 } }, ir: 'sal' }],
      senao: 'brejo',
    },
    { rotulo: 'ivo', tipo: 'narracao', texto: 'Ivo e a família andam junto da carroça do sal. O menino conta os sacos toda manhã, como quem cuida de um rebanho.' },
    { rotulo: 'sal', tipo: 'narracao', texto: 'O sal da trilha velha conserva a carne e o peixe. A caravana cresce a cada aldeia, e ninguém nela passa fome.' },
    // eco da NA-12 (O Funeral Sem Corpo): os de Brejo-Alto se juntam à caravana
    ...se('brejo', { flag: { id: 'funeral_voice' } }, [
      { tipo: 'narracao', texto: 'Em Brejo-Alto, o carpinteiro e a mulher de Namar esperam na beira da estrada, com mais seis. Sobem na caravana sem perguntar nada. Sabem trinta e um nomes de cor, e o último foi você quem disse.' },
    ], 'maren'),
    ...se('maren', { flag: { id: 'named_wren' } }, [
      { tipo: 'narracao', texto: 'Na última aldeia, alguém alcança a caravana a pé, com uma sacola no ombro. Maren.' },
      { tipo: 'fala', quem: 'maren', expressao: 'raiva', texto: 'Quero ver o que levou minha filha.' },
      { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'maren_acompanha', valor: true }] },
    ], 'fim'),
    { rotulo: 'fim', tipo: 'narracao', texto: 'A caravana já é maior que uma aldeia. Ninguém nela tem medo de dizer um nome em voz alta.' },
  ],
};

const FOGUEIRA: CenaDaHistoria = {
  id: 'c12-fogueira',
  titulo: 'A fogueira dos nomes',
  capitulo: 12,
  ponto: 'fogueira-dos-nomes',
  principal: true,
  condicao: {
    ou: [{ vista: 'c12-cassian' }, { vista: 'c12-orruveth' }, { vista: 'c12-morvarias' }, { vista: 'c12-aldeias' }],
  },
  fundo: 'caminho',
  telas: [
    // proposta: sem a lanterna e sem a caravana, as vozes são poucas (SISTEMAS.md 3.5)
    // lote S10 (proposta): as vozes das secundárias (o último nome do funeral, o menino do sino) tiram das "poucas"
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'lanterna_das_morvarias' } }, ir: 'algumas' },
        { condicao: { flag: { id: 'voices' } }, ir: 'acampamento' },
        { condicao: { ou: [{ flag: { id: 'funeral_voice' } }, { flag: { id: 'bellboy_anchored' } }] }, ir: 'algumas' },
      ],
      senao: 'poucas',
    },
    { rotulo: 'algumas', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'voices', valor: 'algumas' }] },
    { tipo: 'ir', ir: 'acampamento' },
    { rotulo: 'poucas', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'voices', valor: 'poucas' }] },
    { rotulo: 'acampamento', tipo: 'narracao', texto: 'O último acampamento antes da neve. Uma fogueira só, e todo mundo em volta dela, perto demais, por causa do frio.' },
    { tipo: 'narracao', texto: 'Alguém começa uma brincadeira: cada um diz como chama você. Ninguém diz o mesmo nome.' },
    ...se('edran', { vivo: 'edran', ou: [{ flag: { id: 'edran_destino', igual: 'norte' } }, { flag: { id: 'caminho', igual: 'aldeias' } }] }, [
      { tipo: 'fala', quem: 'edran', expressao: 'feliz', texto: '(esticando as pernas para o fogo) {apelido:edran}. Sempre foi.' },
    ], 'lysenne'),
    ...se('lysenne', { flag: { id: 'lysenne', igual: 'fugiu' }, ou: [{ flag: { id: 'caminho', igual: 'pantano' } }], vivo: 'lysenne' }, [
      { tipo: 'fala', quem: 'lysenne', expressao: 'feliz', texto: '(sem levantar os olhos) {apelido:lysenne}. Porque você é.' },
      // eco do PE-09 (A Carta para Lysenne)
      {
        tipo: 'ramo',
        casos: [
          { condicao: { flag: { id: 'lysenne_letter', igual: 'read' } }, ir: 'lysenne-lida' },
          { condicao: { flag: { id: 'lysenne_letter', igual: 'lied' } }, ir: 'lysenne-mentira' },
        ],
        senao: 'nerys',
      },
      { rotulo: 'lysenne-lida', tipo: 'narracao', texto: 'Ela tira do bolso um papel dobrado em quatro, gasto nas dobras, e o devolve ao bolso sem abrir. Você sabe a linha de cor. Ela também.' },
      { tipo: 'ir', ir: 'nerys' },
      { rotulo: 'lysenne-mentira', tipo: 'narracao', texto: 'Ela tem um envelope fechado na mão, o selo intacto, e o vira entre os dedos como se fosse um amuleto. Nunca abriu.' },
    ], 'nerys'),
    ...se('nerys', { ou: [{ flag: { id: 'caminho', igual: 'dragoes' } }, { flag: { id: 'caminho', igual: 'aldeias' } }] }, [
      { tipo: 'fala', quem: 'nerys', expressao: 'feliz', texto: '{apelido:nerys}. Pisa no brejo sem afundar. Coisa rara.' },
    ], 'thalvar'),
    ...se('thalvar', { flag: { id: 'caminho', igual: 'dragoes' }, relacao: { npc: 'thalvar', minimo: 25 } }, [
      { tipo: 'fala', quem: 'thalvar', expressao: 'feliz', texto: '(depois de um tempo longo) {apelido:thalvar}.' },
    ], 'zofia'),
    ...se('zofia', { flag: { id: 'caminho', igual: 'imperial' } }, [
      { tipo: 'fala', quem: 'zofia', expressao: 'medo', texto: 'No acampamento eles têm outro nome para você. (pausa) Eu prefiro não dizer.' },
    ], 'rhys'),
    // PE-07 (O Nome que Quero Ter), Rota B: a voz de Rhys ecoa o desfecho da balada
    {
      rotulo: 'rhys',
      tipo: 'ramo',
      casos: [
        { condicao: { rota: 'B', vivo: 'rhys', flag: { id: 'rhys_name', igual: 'killed' } }, ir: 'rhys-killed' },
        { condicao: { rota: 'B', vivo: 'rhys', flag: { id: 'rhys_name', igual: 'spared' } }, ir: 'rhys-spared' },
        { condicao: { rota: 'B', vivo: 'rhys', flag: { id: 'rhys_name', igual: 'borrowed' } }, ir: 'rhys-borrowed' },
      ],
      senao: 'vesemir',
    },
    { rotulo: 'rhys-killed', tipo: 'fala', quem: 'rhys', expressao: 'feliz', texto: '(alto, para todos ouvirem) {apelido:rhys}. Eu sou o do Vau, lembram? (mais baixo) Você é o veterano.' },
    { tipo: 'ir', ir: 'vesemir' },
    { rotulo: 'rhys-spared', tipo: 'fala', quem: 'rhys', expressao: 'feliz', texto: 'O que soltou o urso. (sorri) Era para ser o meu verso. Ficou sendo o seu.' },
    { tipo: 'ir', ir: 'vesemir' },
    { rotulo: 'rhys-borrowed', tipo: 'fala', quem: 'rhys', texto: '(só para você) Eles cantam o meu nome nas tavernas. Você sabe de quem ele é.' },
    { tipo: 'ir', ir: 'vesemir' },
    { rotulo: 'vesemir', tipo: 'fala', quem: 'vesemir', texto: '(olhando o fogo, não você) {apelido:vesemir}.' },
    // eco da EX-07 (O Mirante dos Mil Nomes): o nome que Wren deixou embaixo da coruja
    {
      tipo: 'ramo',
      casos: [
        { condicao: { vivo: 'maren', flag: { id: 'ex07_wren_name', igual: 'signed' }, ou: [{ flag: { id: 'maren_acompanha' } }] }, ir: 'guarda-maren' },
        { condicao: { flag: { id: 'ex07_wren_name' } }, ir: 'guarda-vesemir' },
      ],
      senao: 'tam?',
    },
    { rotulo: 'guarda-maren', tipo: 'fala', quem: 'maren', expressao: 'choro', texto: '(do outro lado do fogo, baixinho) Seu Guarda. (pausa) Passei pelo penhasco de Trigalva. O nome dela está lá, do lado do seu. Obrigada.' },
    { tipo: 'ir', ir: 'tam?' },
    { rotulo: 'guarda-vesemir', tipo: 'fala', quem: 'vesemir', expressao: 'choro', texto: '(depois de um tempo) Em Trigalva me falaram de um penhasco. (pausa) Seu Guarda. Também é um nome.' },
    // eco da NA-13 (O Menino do Sino): Tam, ancorado pelo nome, fala na fogueira
    ...se('tam?', { flag: { id: 'bellboy_anchored' } }, [
      { tipo: 'narracao', texto: 'Tam, enrolado num cobertor grande demais, levanta a mão como na escola. "Eu chamo de Aqui. Porque toda noite você diz Tam, e eu digo Aqui."' },
    ], 'mundo'),
    { rotulo: 'mundo', tipo: 'narracao', texto: 'E lá fora, nas estradas, nas tavernas e nos cartazes, o mundo grita outro nome.' },
    // o nome público (CAP_XII.md 4.4), na ordem do capítulo
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'named_wren' } }, ir: 'chamou' },
        { condicao: { flag: { id: 'teodor_spared' } }, ir: 'poupou' },
        { condicao: { flag: { id: 'teodor_killed' } }, ir: 'carrasco' },
        { condicao: { flag: { id: 'outlawed' } }, ir: 'procurado' },
      ],
      senao: 'sem-nome',
    },
    { rotulo: 'chamou', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'public_name', valor: 'chamou_wren' }] },
    { tipo: 'narracao', texto: 'O Que Chamou Wren.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'poupou', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'public_name', valor: 'poupou' }] },
    { tipo: 'narracao', texto: 'O Que Poupou.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'carrasco', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'public_name', valor: 'carrasco' }] },
    { tipo: 'narracao', texto: 'O Carrasco de Brasa.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'procurado', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'public_name', valor: 'procurado' }] },
    { tipo: 'narracao', texto: 'O Procurado.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'sem-nome', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'public_name', valor: 'sem_nome' }] },
    { tipo: 'narracao', texto: 'O Sem-Nome.' },
    // ecos do NA-05 (o retrato) e do NA-08 (a peça): o rosto e a lenda que acompanham o nome
    { rotulo: 'fim', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'portrait_face' } }, ir: 'rosto' }, { condicao: { flag: { id: 'portrait_faceless' } }, ir: 'vulto' }], senao: 'lenda?' },
    { rotulo: 'rosto', tipo: 'narracao', texto: 'Nos cartazes, junto do nome, um rosto: copiado do quadro de uma pintora de Salgueira. O seu.' },
    { tipo: 'ir', ir: 'lenda?' },
    { rotulo: 'vulto', tipo: 'narracao', texto: 'Nos cartazes, junto do nome, um vulto de costas e uma luz no lugar da cabeça. Ninguém sabe o rosto.' },
    { rotulo: 'lenda?', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'legend_heroic' } }, ir: 'lenda' }], senao: 'seus' },
    { rotulo: 'lenda', tipo: 'narracao', texto: 'Nas tavernas, cantam a peça da festa: o herói de capa vermelha e o monstro. Ninguém canta o resto.' },
    { rotulo: 'seus', tipo: 'narracao', texto: 'Você não escolheu nenhum deles. Todos são seus.' },
  ],
};

const PORTAO: CenaDaHistoria = {
  id: 'c12-portao',
  titulo: 'O Portão de Neve',
  capitulo: 12,
  ponto: 'portao-de-neve',
  principal: true,
  condicao: { vista: 'c12-fogueira' },
  fundo: 'desfiladeiro',
  telas: [
    { tipo: 'narracao', texto: 'O desfiladeiro que leva às Montanhas Geladas de Althor. A neve cai sem vento, reta, como se alguém a deixasse cair.' },
    { tipo: 'narracao', texto: 'A trilha dos chamados. Pegadas que não voltam. Mochilas largadas. E, ao longo do caminho, dezenas de corpos ressecados, como a cria da Estação.' },
    { tipo: 'narracao', texto: 'Num deles, umas botas que você conhece. As de Ansel. Seguem mais adiante na neve, sem ele.' },
    { tipo: 'narracao', texto: 'Nas cristas, dos dois lados, os dragões ancestrais. Imóveis. Os vigias.' },
    // eco do IN-11 (O Dragão Caído): o dragão da ponte curado, morto em paz, ou ferido e de pé
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'dragon_healed' } }, ir: 'curado' },
        { condicao: { flag: { id: 'dragon_mercy' } }, ir: 'misericordia' },
        { condicao: { flag: { id: 'dragon_shot' } }, ir: 'ferido' },
      ],
      senao: 'kaldrun',
    },
    { rotulo: 'curado', tipo: 'narracao', texto: 'Um deles chega atrasado, voando baixo, com a asa ainda enfaixada em lona de carroça. Pousa na crista vazia que esperava por ele. Um vigia a mais.' },
    { tipo: 'ramo', casos: [{ condicao: { vivo: 'thalvar' }, ir: 'thalvar-curado' }], senao: 'kaldrun' },
    { rotulo: 'thalvar-curado', tipo: 'fala', quem: 'thalvar', expressao: 'feliz', texto: '(olhando para cima, sem disfarçar o sorriso) Velho teimoso. Chegou.' },
    { tipo: 'ir', ir: 'kaldrun' },
    { rotulo: 'misericordia', tipo: 'narracao', texto: 'Numa das cristas, um lugar vazio entre dois vigias. Ninguém veio ocupar.' },
    { tipo: 'ir', ir: 'kaldrun' },
    { rotulo: 'ferido', tipo: 'narracao', texto: 'Um deles tem uma flecha antiga cravada no ombro, a asa caída. Mesmo assim, não sai do lugar.' },
    {
      rotulo: 'kaldrun',
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'protetor', igual: 'P4' }, ou: [{ flag: { id: 'kaldrun_bond', minimo: 2 } }] }, ir: 'kaldrun-perto' },
        { condicao: { flag: { id: 'protetor', igual: 'P4' } }, ir: 'kaldrun-longe' },
      ],
      senao: 'vesemir',
    },
    { rotulo: 'kaldrun-perto', tipo: 'narracao', texto: 'Kaldrun pousa no Portão, pesado, as cicatrizes de fogo abertas no peito. Abaixa a cabeça. Deixa você chegar perto. Depois segue para o norte.' },
    { tipo: 'ir', ir: 'vesemir' },
    { rotulo: 'kaldrun-longe', tipo: 'narracao', texto: 'Kaldrun pousa no Portão, ferido. Olha para você uma vez, sem deixar que se aproxime, e segue para o norte, atrás do que escapou.' },
    { rotulo: 'vesemir', tipo: 'narracao', texto: 'Vesemir para de andar. Inclina a cabeça, como quem escuta alguém chamar da outra margem de um rio.' },
    { tipo: 'narracao', texto: 'Do fundo do desfiladeiro, muito baixo, uma voz de menina diz o nome dele.' },
    { tipo: 'narracao', texto: 'Ele dá um passo. Depois outro, na direção da voz.' },
    { tipo: 'fala', quem: 'guardiao', expressao: 'surpresa', texto: 'Vesemir.' },
    { tipo: 'narracao', texto: 'Ele para. Se vira. Responde ao seu chamado. E chora, ali mesmo, na neve.' },
    { tipo: 'fala', quem: 'vesemir', expressao: 'choro', texto: 'Eu ouvi ela. (a voz quebrada) Eu ouvi ela.' },
    { tipo: 'narracao', texto: 'Fim do Ato IV.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'capitulo', n: 13 }] },
  ],
};

export const CENAS_DO_CAPITULO_12: readonly CenaDaHistoria[] = [PARTIDA, CASSIAN, ORRUVETH, MORVARIAS, ALDEIAS, FOGUEIRA, PORTAO];
