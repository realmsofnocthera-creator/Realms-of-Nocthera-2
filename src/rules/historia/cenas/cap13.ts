import type { CenaDaHistoria, Condicao, TelaDaCena } from '../tipos';

/**
 * Capítulo XIII — Os Que Chegaram Antes (abre o Ato V). Fonte: `docs/narrativa/CAP_XIII.md` (aprovado em 29/11/2026)
 * e `CANONE.md` (Ansel e o diário). A verdade vem pelo som (o lamento dos vigias) e pela imagem (a congregação na
 * neve), não por explicação. As falas foram escritas na implementação (lote 11) e são **proposta, a confirmar** pelo
 * Yuri, assim como as regras comentadas como proposta: quem está presente para chamar Ansel e a luta na bacia.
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

/**
 * Proposta: quem conhece Ansel e está em Althor. Godric, se foi amparado (ele disse que iria ao norte como
 * pesquisador); Dunstan, com a caravana das aldeias; Rhys, pela trilha do pântano; Vesemir, só se confia muito no
 * Guardião (relação 30 ou mais), porque desde o Portão ele mesmo ouve uma voz chamando.
 */
const GODRIC_PRESENTE: Condicao = { flag: { id: 'godric_destino', igual: 'amparado' } };
const DUNSTAN_PRESENTE: Condicao = { flag: { id: 'caminho', igual: 'aldeias' }, vivo: 'dunstan' };
const RHYS_PRESENTE: Condicao = { flag: { id: 'caminho', igual: 'pantano' }, vivo: 'rhys' };
const VESEMIR_CHAMA: Condicao = { relacao: { npc: 'vesemir', minimo: 30 } };

const LAMENTO: CenaDaHistoria = {
  id: 'c13-lamento',
  titulo: 'O lamento dos vigias',
  capitulo: 13,
  ponto: 'crista-dos-vigias',
  principal: true,
  condicao: { vista: 'c12-portao', capitulo: { minimo: 13 } },
  fundo: 'desfiladeiro',
  telas: [
    { tipo: 'narracao', texto: 'A subida. Frio, vento, e a trilha dos chamados, que não se desvia de nada: atravessa riachos congelados, sobe pedra solta, passa por cima.' },
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'caminho', igual: 'imperial' } }, ir: 'imperial' },
        { condicao: { flag: { id: 'caminho', igual: 'dragoes' } }, ir: 'dragoes' },
        { condicao: { flag: { id: 'caminho', igual: 'pantano' } }, ir: 'pantano' },
      ],
      senao: 'aldeias',
    },
    { rotulo: 'imperial', tipo: 'narracao', texto: 'A coluna imperial sobe em fila, os turíbulos fumegando. Cassian vai a pé, na frente, sem olhar para trás.' },
    { tipo: 'ir', ir: 'silencio' },
    { rotulo: 'dragoes', tipo: 'narracao', texto: 'Thalvar e os draconianos sobem calados, as mãos na rocha, como quem pede licença à montanha.' },
    { tipo: 'ir', ir: 'silencio' },
    { rotulo: 'pantano', tipo: 'narracao', texto: 'Lysenne e Caelith sobem atrás de você. Rhys leva a lanterna das Morvárias fechada no peito, para não gastar a luz.' },
    { tipo: 'ir', ir: 'silencio' },
    { rotulo: 'aldeias', tipo: 'narracao', texto: 'A caravana sobe em fila, cada um segurando o casaco de quem vai na frente. Alguém começa a dizer os nomes em voz baixa, e os outros repetem.' },
    { rotulo: 'silencio', tipo: 'narracao', texto: 'O silêncio é o mesmo para todos. Nem pássaros, nem insetos. Só o vento e a respiração de vocês.' },
    { tipo: 'narracao', texto: 'À noite, nas cristas, os dragões ancestrais começam a cantar. Um som grave e longo, que se sente no peito antes de se ouvir.' },
    { tipo: 'narracao', texto: 'É um nome. Repetido, devagar, de crista em crista. Kaldrun.' },
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'protetor', igual: 'P1' } }, ir: 'p1' },
        { condicao: { flag: { id: 'protetor', igual: 'P2' } }, ir: 'p2' },
        { condicao: { flag: { id: 'protetor', igual: 'P3' } }, ir: 'p3' },
      ],
      senao: 'p4',
    },
    // P1: o lamento de quem foi morto por engano
    { rotulo: 'p1', tipo: 'narracao', texto: 'É o canto que se faz para quem morreu sem dever. Você reconhece o nome. Era o ancião da Caverna Muda.' },
    ...se('p1-thalvar', { flag: { id: 'caminho', igual: 'dragoes' } }, [
      { tipo: 'fala', quem: 'thalvar', expressao: 'raiva', texto: '(sem se virar para você) Vocês o mataram.' },
    ], 'p1-fim'),
    { rotulo: 'p1-fim', tipo: 'narracao', texto: 'Ele não estava chamando ninguém. Estava segurando a porta.' },
    { tipo: 'ir', ir: 'escolha' },
    // P2: o lamento de quem foi visto morrer
    { rotulo: 'p2', tipo: 'narracao', texto: 'É o canto que se faz para quem morreu diante de testemunhas que não fizeram nada. Você estava lá. Você não fez nada.' },
    { tipo: 'ir', ir: 'escolha' },
    // P3: o lamento com orgulho
    { rotulo: 'p3', tipo: 'narracao', texto: 'Não é um canto triste. É o canto de quem caiu de pé, defendendo a porta.' },
    ...se('p3-nome', { flag: { id: 'kaldrun_name' } }, [
      { tipo: 'narracao', texto: 'Numa pausa do canto, uma das cabeças enormes se vira para você. Os vigias sabem que foi você quem chamou o nome dele no fim.' },
    ], 'escolha'),
    // P4: Kaldrun responde
    { rotulo: 'p4', tipo: 'narracao', texto: 'E, de uma crista mais alta que as outras, uma voz responde. Rouca, quebrada, viva. Kaldrun, ferido, cantando o próprio nome de volta.' },
    { tipo: 'narracao', texto: 'O canto para. Depois recomeça, diferente: não é mais um lamento.' },
    {
      rotulo: 'escolha',
      tipo: 'escolha',
      id: 'lamento',
      pergunta: 'O canto atravessa a noite inteira.',
      opcoes: [
        { id: 'a', texto: 'Unir a sua voz ao lamento.', efeitos: [{ tipo: 'flag', id: 'dragons_trust', valor: true }, { tipo: 'relacao', npc: 'thalvar', n: 2 }], ir: 'unir' },
        { id: 'b', texto: 'Escutar em silêncio.', ir: 'escutar' },
      ],
    },
    { rotulo: 'unir', tipo: 'narracao', texto: 'Sua voz é pequena perto da deles e desafina no frio. Os vigias não param. Mas, na crista mais próxima, um deles abaixa a cabeça para você.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'escutar', tipo: 'narracao', texto: 'Você escuta até o fim. Ninguém na companhia dorme.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Ao amanhecer, a trilha desce para uma bacia de neve. E a bacia não está vazia.' },
  ],
};

const CONGREGACAO: CenaDaHistoria = {
  id: 'c13-congregacao',
  titulo: 'A congregação de neve',
  capitulo: 13,
  ponto: 'bacia-de-neve',
  principal: true,
  condicao: { vista: 'c13-lamento' },
  fundo: 'althor',
  telas: [
    { tipo: 'narracao', texto: 'Centenas. De pé, na neve, de frente para a montanha. Aldeões, soldados, caçadores, clérigos de capa queimada.' },
    { tipo: 'narracao', texto: 'Respiram. Não falam. A neve se acumula nos ombros deles e ninguém a sacode.' },
    { tipo: 'narracao', texto: 'Entre eles, rostos que você reconhece: de estradas, de tavernas, das aldeias por onde passou. Um deles ainda usa o avental de ferreiro.' },
    // eco do IN-10 (A Caravana Sem Condutor): quem seguiu a trilha os alcança antes da subida
    ...se('caravana', { flag: { id: 'caravan_followed' } }, [
      { tipo: 'narracao', texto: 'Na beira da bacia, os últimos a chegar: a gente da caravana parada, ainda com a neve da estrada nos ombros. Você seguiu a trilha deles. Desta vez, chega antes que subam.' },
    ], 'chamado'),
    { rotulo: 'chamado', tipo: 'narracao', texto: 'Quando você dá o primeiro passo para dentro da bacia, um deles se vira. Só um. O rosto ressecado como o da cria da Estação, os olhos vazios. Ele vem.' },
    // proposta: o que se alimenta deles defende o que é seu (a luta na arena)
    { tipo: 'luta', id: 'bacia', inimigo: 'chamado-esvaziado', texto: 'Um chamado, vazio demais para ser salvo, se põe entre você e os outros.', vitoria: 'Um golpe só. Ele não se defende.', derrota: 'Ele te derruba na neve e passa por cima de você, devagar, sem pressa nenhuma. Alguém o detém antes que chegue aos outros.' },
    { tipo: 'narracao', texto: 'Ele cai na neve sem um som. Os outros não se viram. Continuam olhando a montanha.' },
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'voices', igual: 'muitas' } }, ir: 'muitas' },
        { condicao: { flag: { id: 'voices', igual: 'algumas' } }, ir: 'algumas' },
      ],
      senao: 'poucas',
    },
    { rotulo: 'muitas', tipo: 'narracao', texto: 'A caravana se espalha pela bacia. Cada um procura um rosto, chega perto e diz um nome. Dezenas podem voltar, se houver tempo.' },
    { tipo: 'ir', ir: 'escolha' },
    { rotulo: 'algumas', tipo: 'narracao', texto: 'A lanterna das Morvárias se abre. A luz verde não vai longe, mas os que estão dentro dela piscam, como quem acorda.' },
    { tipo: 'ir', ir: 'escolha' },
    { rotulo: 'poucas', tipo: 'narracao', texto: 'São poucas vozes para tanta gente. Você e quem veio com você. Só alguns vão poder ouvir.' },
    {
      rotulo: 'escolha',
      tipo: 'escolha',
      id: 'congregacao',
      importante: true,
      pergunta: 'O que fazer com os que chegaram antes?',
      opcoes: [
        { id: 'a', texto: 'Libertar todos os que for possível, a noite toda.', efeitos: [{ tipo: 'flag', id: 'congregacao', valor: 'todos' }, { tipo: 'tendencia', eixo: 'laco', n: 2 }, { tipo: 'somar', id: 'demon_weaker', n: 1 }], ir: 'todos' },
        { id: 'b', texto: 'Libertar só os que alguém conhece.', efeitos: [{ tipo: 'flag', id: 'congregacao', valor: 'conhecidos' }, { tipo: 'tendencia', eixo: 'saber', n: 1 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'conhecidos' },
        // eco do IN-10: os trinta e um nomes do livro de contas (proposta: vale como "os que alguém conhece")
        { id: 'd', texto: 'Chamar os trinta e um nomes do livro da caravana, e depois os que alguém conhece.', condicao: { flag: { id: 'caravan_names' } }, efeitos: [{ tipo: 'flag', id: 'congregacao', valor: 'conhecidos' }, { tipo: 'tendencia', eixo: 'saber', n: 1 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'livro' },
        { id: 'c', texto: 'Subir sem parar.', efeitos: [{ tipo: 'flag', id: 'congregacao', valor: 'subiu' }, { tipo: 'tendencia', eixo: 'fuga', n: 1 }, { tipo: 'somar', id: 'demon_stronger', n: 1 }], ir: 'subir' },
      ],
    },
    { rotulo: 'todos', tipo: 'narracao', texto: 'A noite inteira, nome por nome. Quem acorda cai de joelhos e chora de frio. De manhã, a multidão na neve está menor. Visivelmente menor.' },
    { tipo: 'narracao', texto: 'O sol já vai alto. Vocês perderam meio dia.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'conhecidos', tipo: 'narracao', texto: 'Vocês chamam só os rostos que alguém reconhece. Um pescador acorda e pergunta pela mulher. Os outros continuam de pé, olhando a montanha.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'livro', tipo: 'narracao', texto: 'Você abre o papel e lê em voz alta: Ulla. Bertram. Os gêmeos Haas. Marta. Uma mulher de xale se vira na neve, pisca e procura as duas filhas pelo nome. Elas respondem.' },
    { tipo: 'ir', ir: 'conhecidos' },
    { rotulo: 'subir', tipo: 'narracao', texto: 'Você atravessa a bacia sem parar. Às suas costas, de vez em quando, um deles cai na neve e não levanta mais.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Na primeira fila, a mais perto da montanha, um homem magro de casaco de pesquisador. Descalço.' },
  ],
};

const ANSEL: CenaDaHistoria = {
  id: 'c13-ansel',
  titulo: 'Ansel Pryce',
  capitulo: 13,
  ponto: 'primeira-fila',
  principal: true,
  condicao: { vista: 'c13-congregacao' },
  fundo: 'althor',
  telas: [
    { tipo: 'narracao', texto: 'Ansel Pryce. O pesquisador que sumiu no começo de tudo, cujas botas você seguiu. O primeiro a chegar.' },
    { tipo: 'narracao', texto: 'Seco como um galho, a pele colada nos ossos. Mas respira. Num bolso do casaco, um caderno de capa de couro.' },
    { tipo: 'narracao', texto: 'O nome dele, dito por você, não chega até ele. Precisa ser alguém que ele conhece.' },
    // proposta (ver as condições no topo): sem ninguém que o conheça, só resta o Guardião tentar
    {
      tipo: 'ramo',
      casos: [{ condicao: { ou: [GODRIC_PRESENTE, DUNSTAN_PRESENTE, RHYS_PRESENTE, VESEMIR_CHAMA] }, ir: 'escolha' }],
      senao: 'ninguem',
    },
    {
      rotulo: 'escolha',
      tipo: 'escolha',
      id: 'quem_chama',
      pergunta: 'Quem chama Ansel?',
      opcoes: [
        { id: 'godric', texto: 'Godric.', condicao: GODRIC_PRESENTE, efeitos: [{ tipo: 'relacao', npc: 'godric', n: 2 }, { tipo: 'flag', id: 'quem_chamou_ansel', valor: 'godric' }], ir: 'godric' },
        { id: 'dunstan', texto: 'Dunstan.', condicao: DUNSTAN_PRESENTE, efeitos: [{ tipo: 'relacao', npc: 'dunstan', n: 2 }, { tipo: 'flag', id: 'quem_chamou_ansel', valor: 'dunstan' }], ir: 'dunstan' },
        { id: 'rhys', texto: 'Rhys.', condicao: RHYS_PRESENTE, efeitos: [{ tipo: 'relacao', npc: 'rhys', n: 2 }, { tipo: 'flag', id: 'quem_chamou_ansel', valor: 'rhys' }], ir: 'rhys' },
        { id: 'vesemir', texto: 'Vesemir.', condicao: VESEMIR_CHAMA, efeitos: [{ tipo: 'relacao', npc: 'vesemir', n: 2 }, { tipo: 'flag', id: 'quem_chamou_ansel', valor: 'vesemir' }], ir: 'vesemir' },
        { id: 'guardiao', texto: 'Você mesmo.', ir: 'ninguem' },
      ],
    },
    { rotulo: 'godric', tipo: 'fala', quem: 'godric', expressao: 'choro', texto: '(segurando o rosto dele com as duas mãos) Ansel. Ansel, sou eu. O velho da Estação. Volta.' },
    { tipo: 'ir', ir: 'livre' },
    { rotulo: 'dunstan', tipo: 'fala', quem: 'dunstan', expressao: 'feliz', texto: '(alto, como quem chama alguém do outro lado do pátio) Pryce! Você me deve três jantares, seu ladrão. Volta aqui.' },
    { tipo: 'ir', ir: 'livre' },
    { rotulo: 'rhys', tipo: 'fala', quem: 'rhys', expressao: 'choro', texto: '(baixo, perto do ouvido dele) Ansel. A trilha acabou. Pode parar de andar.' },
    { tipo: 'ir', ir: 'livre' },
    { rotulo: 'vesemir', tipo: 'fala', quem: 'vesemir', expressao: 'medo', texto: '(com esforço, como quem fala por cima de outra voz) Ansel. Ansel Pryce. Ouve a minha voz, não a dela.' },
    { rotulo: 'livre', tipo: 'narracao', texto: 'Ansel pisca. Uma vez, duas. Depois cai para a frente, e alguém o segura antes da neve.' },
    { tipo: 'fala', quem: 'ansel', expressao: 'choro', texto: '(a voz rachada, de quem não fala há meses) Eu... ouvi a minha mãe. O tempo todo. Era a voz dela.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'ansel', valor: 'livre' }] },
    { tipo: 'ir', ir: 'diario' },
    { rotulo: 'ninguem', tipo: 'fala', quem: 'guardiao', texto: 'Ansel.' },
    { tipo: 'narracao', texto: 'Ele abre os olhos. Por um instante, só um, olha para você e sabe quem você é.' },
    { tipo: 'fala', quem: 'ansel', expressao: 'feliz', texto: 'Obrigado.' },
    { tipo: 'narracao', texto: 'Depois os olhos se fecham, e ele não respira mais. Fica de pé ainda um momento, antes de cair.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'ansel', valor: 'morto' }, { tipo: 'morte', npc: 'ansel' }] },
    // o diário (CANONE.md): a Chamada passa a usar o nome, na voz de quem o hospedeiro ama
    { rotulo: 'diario', tipo: 'narracao', texto: 'O diário. As primeiras páginas são de pesquisador: medições, desenhos de pegadas. Depois a letra muda.' },
    { tipo: 'narracao', texto: '"No começo, ela chama sem nome. É só uma vontade de ir para o norte. Quando você chega perto, ela aprende o seu nome. E chama na voz de quem você ama."' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'diario_de_ansel', valor: true }] },
    ...se('inocente', { ou: [{ flag: { id: 'protetor', igual: 'P1' } }, { flag: { id: 'protetor', igual: 'P2' } }] }, [
      { tipo: 'narracao', texto: 'Na última página, um desenho: um dragão enorme, deitado na boca de uma caverna, com as asas abertas, tapando a passagem. Embaixo: "Ele não chama. Ele segura."' },
      { tipo: 'narracao', texto: 'O ancião nunca chamou ninguém. Você guarda o diário e não consegue dizer nada por muito tempo.' },
    ], 'fim'),
    { rotulo: 'fim', tipo: 'narracao', texto: 'Vesemir não leu o diário. Está olhando para a borda da bacia, onde a neve é mais funda.' },
  ],
};

const DANKA: CenaDaHistoria = {
  id: 'c13-danka',
  titulo: 'A irmã',
  capitulo: 13,
  ponto: 'borda-da-bacia',
  principal: true,
  condicao: { vista: 'c13-ansel' },
  fundo: 'althor',
  telas: [
    { tipo: 'narracao', texto: 'Na borda da congregação, uma menina de uns oito anos. Descalça, na neve, de vestido de verão. Não treme.' },
    { tipo: 'fala', quem: 'danka', texto: 'Vesi.' },
    { tipo: 'narracao', texto: 'Vesemir para de respirar. Ninguém mais no mundo o chamava assim.' },
    { tipo: 'fala', quem: 'danka', expressao: 'choro', texto: 'Eu caí. Você disse que ia me segurar.' },
    { tipo: 'narracao', texto: 'Ele anda na direção dela. Devagar, como no Portão. Os pés dele já sabem o caminho.' },
    {
      tipo: 'escolha',
      id: 'danka',
      importante: true,
      pergunta: 'Vesemir vai até ela.',
      opcoes: [
        { id: 'a', texto: 'Chamá-lo pelo nome e segurá-lo.', efeitos: [{ tipo: 'flag', id: 'danka', valor: 'segurou' }, { tipo: 'relacao', npc: 'vesemir', n: -2 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'segurar' },
        { id: 'b', texto: 'Deixá-lo ouvir.', efeitos: [{ tipo: 'flag', id: 'danka', valor: 'ouviu' }, { tipo: 'somar', id: 'vesemir_esvaziado', n: 1 }, { tipo: 'tendencia', eixo: 'saber', n: 1 }], ir: 'ouvir' },
        { id: 'd', texto: 'Lembrá-lo da pedra em Eldraven.', condicao: { flag: { id: 'danka_named' } }, efeitos: [{ tipo: 'flag', id: 'danka', valor: 'nomeou' }, { tipo: 'relacao', npc: 'vesemir', n: 1 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'nomeou' },
        { id: 'c', texto: 'Perguntar à criatura quem ela é.', efeitos: [{ tipo: 'flag', id: 'danka', valor: 'perguntou' }, { tipo: 'flag', id: 'danka_truth', valor: true }, { tipo: 'tendencia', eixo: 'saber', n: 1 }], ir: 'perguntar' },
      ],
    },
    { rotulo: 'segurar', tipo: 'fala', quem: 'guardiao', expressao: 'medo', texto: 'Vesemir.' },
    { tipo: 'narracao', texto: 'Você o segura pelo braço. Ele tenta se soltar uma vez, com força, e depois para.' },
    { tipo: 'fala', quem: 'danka', texto: '(recuando para a neve funda, sem pressa) Eu espero, Vesi.' },
    { tipo: 'fala', quem: 'vesemir', expressao: 'raiva', texto: '(sem olhar para você) Era ela. Você não sabe. Era ela.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'ouvir', tipo: 'narracao', texto: 'Você o deixa ir. Ele se ajoelha na frente dela e os dois conversam baixo, como dois irmãos que se encontram depois de muito tempo.' },
    { tipo: 'narracao', texto: 'Quando ele volta, está leve. Sorri. Diz que ela o perdoou pelo dia do moinho.' },
    { tipo: 'fala', quem: 'vesemir', expressao: 'feliz', texto: '(tranquilo, quase alegre) Que moinho? Eu não lembro de moinho nenhum. Mas ela disse que estava tudo bem.' },
    { tipo: 'narracao', texto: 'Ele não lembra de ter sentido culpa. Não lembra do acidente. Ela levou.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'nomeou', tipo: 'fala', quem: 'guardiao', expressao: 'medo', texto: 'Vesemir. A pedra. O campo de Eldraven. Você mesmo escreveu o nome dela.' },
    { tipo: 'narracao', texto: 'Ele para no meio do passo. Olha a menina na neve por muito tempo.' },
    { tipo: 'fala', quem: 'vesemir', texto: '(baixo, firme) Você não é ela. Ela está em Eldraven, com nome e pedra.' },
    { tipo: 'fala', quem: 'danka', expressao: 'surpresa', texto: '(o rosto vacila, como água) ...Vesi?' },
    { tipo: 'narracao', texto: 'Ele dá as costas a ela e volta para o seu lado. Os ombros tremem. Os passos, não.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'perguntar', tipo: 'fala', quem: 'guardiao', texto: 'Quem é você?' },
    { tipo: 'narracao', texto: 'A menina olha para você. Quando responde, não é a voz de uma criança. São muitas vozes ao mesmo tempo, nenhuma delas dela.' },
    { tipo: 'fala', quem: 'danka', texto: 'Sou muitos que morreram. Empresto rostos.' },
    { tipo: 'narracao', texto: 'Vesemir para. Fecha os olhos. Quando abre, sabe que não é ela.' },
    { tipo: 'fala', quem: 'vesemir', expressao: 'raiva', texto: '(a voz firme, as mãos não) Devolve o rosto dela.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'A menina já não está lá. Só as pegadas, pequenas, subindo para a montanha.' },
  ],
};

const COLUNA: CenaDaHistoria = {
  id: 'c13-coluna',
  titulo: 'A coluna chega',
  capitulo: 13,
  ponto: 'turibulos',
  principal: true,
  condicao: { vista: 'c13-danka' },
  fundo: 'althor',
  telas: [
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'caminho', igual: 'imperial' } }, ir: 'ja-aqui' }],
      senao: 'chegam',
    },
    { rotulo: 'ja-aqui', tipo: 'narracao', texto: 'A coluna imperial, que subiu com você, se espalha em leque pela borda da bacia. Ninguém deu a ordem em voz alta.' },
    { tipo: 'ir', ir: 'turibulos' },
    { rotulo: 'chegam', tipo: 'narracao', texto: 'Ao meio-dia, cornetas. A Grande Caça desce a encosta oposta em leque: soldados de Valdren, inquisidores, os estandartes do sol de brasa.' },
    { rotulo: 'turibulos', tipo: 'narracao', texto: 'Os clérigos acendem os turíbulos. A fumaça cheira a resina e a cabelo queimado.' },
    { tipo: 'narracao', texto: 'Cassian para na beira da bacia e olha os que chegaram antes. Muito tempo. Não há nada no rosto dele.' },
    { tipo: 'fala', quem: 'cassian', expressao: 'raiva', texto: 'Queimem-nos antes que o que está dentro deles chegue lá em cima.' },
    ...se('desenho', { flag: { id: 'cassian', igual: 'desenho' } }, [
      { tipo: 'narracao', texto: 'É o homem do desenho de Wren. "Esse não ri." Não ri.' },
    ], 'chama'),
    { rotulo: 'chama', tipo: 'narracao', texto: 'Um clérigo baixa a tocha. A primeira chama é acesa, na ponta da multidão.' },
    { tipo: 'narracao', texto: 'Os chamados não gritam. Não se viram. Continuam olhando a montanha.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'primeira_chama', valor: true }] },
    { tipo: 'narracao', texto: 'E, lá em cima, alguma coisa grande se mexe na neve.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'capitulo', n: 14 }] },
  ],
};

export const CENAS_DO_CAPITULO_13: readonly CenaDaHistoria[] = [LAMENTO, CONGREGACAO, ANSEL, DANKA, COLUNA];
