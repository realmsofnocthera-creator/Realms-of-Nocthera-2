import type { CenaDaHistoria, Condicao, TelaDaCena } from '../tipos';

/**
 * Capítulo VII — A Última Vigília (abre o Ato III e contém a dobradiça 3: o destino do protetor). Fonte:
 * `docs/narrativa/CAP_VII.md` (aprovado em 29/11/2026), os nós `x_*` da árvore e `SISTEMAS.md` (3.2, 3.4 e 4.3). As
 * falas foram escritas na implementação (lote 5) e são **proposta, a confirmar** pelo Yuri, assim como os efeitos
 * comentados como proposta. A luta do P1 acontece na arena, com replay (tela `luta`).
 */

/** Telas que somam `n` à hostilidade quando a condição atende (o motor não tem "efeito condicional"). */
function somaSe(rotulo: string, condicao: Condicao, n: number): TelaDaCena[] {
  return [
    { tipo: 'ramo', casos: [{ condicao, ir: rotulo }], senao: `${rotulo}-nao` },
    { rotulo, tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'hostilidade', n }] },
    { rotulo: `${rotulo}-nao`, tipo: 'efeito', efeitos: [] },
  ];
}

/**
 * A hostilidade da caverna (SISTEMAS.md 3.2), com 5 de base. Primeiro as somas, depois as subtrações (a soma do motor
 * não desce de 0; com a base, o menor valor possível é 2).
 */
const HOSTILIDADE: TelaDaCena[] = [
  { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'hostilidade', valor: 5 }] },
  ...somaSe('h-r1', { flag: { id: 'conselho', igual: 'R1' } }, 3),
  ...somaSe('h-r3', { flag: { id: 'conselho', igual: 'R3' } }, 2),
  ...somaSe('h-r2', { flag: { id: 'conselho', igual: 'R2' } }, 1),
  ...somaSe('h-toca', { flag: { id: 'cocoon_lair' } }, 1),
  ...somaSe('h-tomm', { flag: { id: 'tomm_perdido' } }, 1),
  ...somaSe('h-relato', { flag: { id: 'caverna_relatada', igual: 'reportou' } }, 1),
  ...somaSe('h-relato-corvin', { flag: { id: 'corvin_met', igual: 'verdade' } }, 1),
  ...somaSe('h-forca', { flag: { id: 'expedicao', igual: 'forca' } }, 1),
  ...somaSe('h-impedido', { flag: { id: 'cocoon_prevented' } }, -1),
  ...somaSe('h-confianca', { flag: { id: 'camp_trust', minimo: 1 } }, -1),
  ...somaSe('h-poucos', { flag: { id: 'expedicao', igual: 'poucos' } }, -1),
  // corvin_met = verdade: conta como relato (+1) e como respeito (−1)
  ...somaSe('h-respeito', { flag: { id: 'corvin_met', igual: 'verdade' } }, -1),
];

/** A autoridade da caverna, conforme a resolução do Conselho. */
function ramoDaResolucao(r1: string, r2: string, r3: string): TelaDaCena {
  return {
    tipo: 'ramo',
    casos: [
      { condicao: { flag: { id: 'conselho', igual: 'R1' } }, ir: r1 },
      { condicao: { flag: { id: 'conselho', igual: 'R2' } }, ir: r2 },
    ],
    senao: r3,
  };
}

/** "O ancião" antes de o grupo saber o nome; "Kaldrun" depois. */
function ramoDoNome(com: string, sem: string): TelaDaCena {
  return { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'kaldrun_name' } }, ir: com }], senao: sem };
}

const MANHA: CenaDaHistoria = {
  id: 'c07-manha',
  titulo: 'A manhã depois',
  capitulo: 7,
  ponto: 'tendas-do-mandato',
  principal: true,
  condicao: { vista: 'c06-fim', capitulo: { minimo: 7 } },
  fundo: 'acampamento',
  telas: [
    { tipo: 'narracao', texto: 'Conselho de guerra numa tenda abafada. Mapas da serra presos com facas, e ninguém dormiu.' },
    ramoDaResolucao('r1', 'r2', 'r3'),
    { rotulo: 'r1', tipo: 'narracao', texto: 'O capitão imperial bate na mesa. Ao lado dele, Corvin Hask afia uma lança e não levanta os olhos.' },
    { tipo: 'fala', quem: 'corvin', expressao: 'raiva', texto: 'Entra todo mundo, com fogo e ferro. Bicho velho não aguenta uma manhã inteira.' },
    { tipo: 'ir', ir: 'olham' },
    { rotulo: 'r2', tipo: 'narracao', texto: 'O oficial da comissão de Orlan alisa um pergaminho com o selo de Tamsyn.' },
    { tipo: 'narracao', texto: '"Ninguém mata o que ainda não foi estudado. A comissão quer saber o que é aquilo antes de decidir."' },
    { tipo: 'ir', ir: 'olham' },
    { rotulo: 'r3', tipo: 'narracao', texto: 'O tenente de Brenna marca um círculo no mapa com carvão.' },
    { tipo: 'narracao', texto: '"Hoje. Em ordem. Quem entra, quem espera, quem volta para contar. Eu não perco gente para pressa."' },
    { rotulo: 'olham', tipo: 'narracao', texto: 'E então todos olham para você.' },
    { tipo: 'fala', quem: 'godric', texto: '(baixo) Você é o único que viu o animal de perto. A decisão de quem entra é sua, queira ou não.' },
    {
      tipo: 'escolha',
      id: 'expedicao',
      importante: true,
      pergunta: 'Quem entra na caverna?',
      opcoes: [
        {
          id: 'a',
          texto: 'Poucos, sem armas pesadas: Godric, Vesemir e um ou dois guias.',
          efeitos: [{ tipo: 'flag', id: 'expedicao', valor: 'poucos' }, { tipo: 'tendencia', eixo: 'saber', n: 1 }],
          ir: 'poucos',
        },
        { id: 'b', texto: 'A força toda.', efeitos: [{ tipo: 'flag', id: 'expedicao', valor: 'forca' }, { tipo: 'tendencia', eixo: 'poder', n: 1 }], ir: 'forca' },
        { id: 'c', texto: 'Dois grupos: um estuda lá dentro, o outro espera na boca.', efeitos: [{ tipo: 'flag', id: 'expedicao', valor: 'dois' }], ir: 'dois' },
      ],
    },
    { rotulo: 'poucos', tipo: 'fala', quem: 'vesemir', texto: 'Pouca gente, pouco barulho. Se ele se assustar, que seja com a gente, não com lanças.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'forca', tipo: 'narracao', texto: 'Os soldados comemoram. Godric fecha o caderno sem dizer nada, e você ouve o barulho das lâminas sendo afiadas até o fim da manhã.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'dois', tipo: 'fala', quem: 'godric', expressao: 'medo', texto: 'Metade olha, metade espera. (pausa) E a metade que espera vai ficar nervosa.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Partem ao meio-dia.' },
  ],
};

const FERREIRO: CenaDaHistoria = {
  id: 'c07-thalvar',
  titulo: 'O ferreiro exilado',
  capitulo: 7,
  ponto: 'forja-de-thalvar',
  principal: true,
  condicao: { vista: 'c07-manha' },
  fundo: 'acampamento',
  telas: [
    { tipo: 'narracao', texto: 'Na borda do acampamento, uma forja improvisada. Um draconiano de escamas cor de cobre conserta fivelas e pontas de lança, sem pressa.' },
    { tipo: 'narracao', texto: 'Três soldados riem dele. Um joga uma pedra na bigorna. O ferreiro não responde: vira a peça no fogo e continua.' },
    { tipo: 'fala', quem: 'thalvar', texto: '(sem levantar os olhos) Vocês vão subir para matar o velho.' },
    { tipo: 'fala', quem: 'thalvar', texto: 'Os humanos chamam de dragão. Como chamariam um cavalo de "bicho".' },
    {
      tipo: 'escolha',
      id: 'thalvar',
      pergunta: 'O que você faz?',
      opcoes: [
        {
          id: 'a',
          texto: 'Sentar do outro lado da bigorna e perguntar, como a um igual.',
          efeitos: [{ tipo: 'relacao', npc: 'thalvar', n: 4 }, { tipo: 'flag', id: 'kaldrun_name', valor: true }, { tipo: 'tendencia', eixo: 'saber', n: 1 }],
          ir: 'igual',
        },
        { id: 'b', texto: 'Mandar os soldados embora.', efeitos: [{ tipo: 'relacao', npc: 'thalvar', n: 3 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'defender' },
        { id: 'c', texto: 'Seguir caminho.', ir: 'ignorar' },
      ],
    },
    { rotulo: 'igual', tipo: 'narracao', texto: 'Ele para o martelo no ar. Olha para você um tempo longo, como quem mede uma lâmina.' },
    { tipo: 'fala', quem: 'thalvar', texto: 'Thalvar Kess. (pausa) O nome dele é Kaldrun. Vigia aquela serra desde antes de existir Eldervar.' },
    { tipo: 'fala', quem: 'thalvar', texto: 'Na caverna há runas da minha gente. Se quiser lê-las, eu subo com vocês. Ninguém mais vai saber ler.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'defender', tipo: 'narracao', texto: 'Os soldados vão embora resmungando. Um deles cospe no chão perto das suas botas.' },
    {
      tipo: 'ramo',
      // a árvore: camp_trust −1 (os soldados se ressentem); gravado direto, porque a soma do motor não desce de 0
      casos: [{ condicao: { flag: { id: 'camp_trust', minimo: 1 } }, ir: 'confianca-zero' }],
      senao: 'confianca-menos',
    },
    { rotulo: 'confianca-zero', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'camp_trust', valor: 0 }] },
    { tipo: 'ir', ir: 'defendeu' },
    { rotulo: 'confianca-menos', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'camp_trust', valor: -1 }] },
    { rotulo: 'defendeu', tipo: 'fala', quem: 'thalvar', expressao: 'feliz', texto: 'Não precisava. (vira a peça no fogo) Mas obrigado.' },
    { tipo: 'fala', quem: 'thalvar', texto: 'Vocês querem o nome do velho. O nome é de quem o conhece. Eu subo junto, se for para ler as paredes.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'ignorar', tipo: 'narracao', texto: 'Atrás de você, o martelo volta a bater. Os soldados riem mais alto.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'A serra espera.' },
  ],
};

const DESCIDA: CenaDaHistoria = {
  id: 'c07-descida',
  titulo: 'A descida',
  capitulo: 7,
  ponto: 'boca-da-caverna',
  principal: true,
  condicao: { vista: 'c07-thalvar' },
  fundo: 'caverna',
  telas: [
    { tipo: 'ramo', casos: [{ condicao: { rota: 'A' }, ir: 'primeira' }], senao: 'segunda' },
    { rotulo: 'primeira', tipo: 'narracao', texto: 'É a sua primeira vez lá dentro. Um passo, e o mundo para de fazer barulho. Nem as botas fazem som na pedra.' },
    { tipo: 'ir', ir: 'casulo' },
    { rotulo: 'segunda', tipo: 'narracao', texto: 'A segunda vez é pior. Você já sabe o que o silêncio faz com os ouvidos, e espera por ele.' },
    { rotulo: 'casulo', tipo: 'narracao', texto: 'O casulo aberto continua lá, rasgado de dentro para fora. Nas bordas, a resina negra escorreu e endureceu como cera.' },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'cocoon_samples' } }, ir: 'ja-tem' }], senao: 'resina' },
    { rotulo: 'ja-tem', tipo: 'narracao', texto: 'O pote que você encheu da outra vez pesa na mochila. Nerys disse que um basta para uma cura.' },
    {
      rotulo: 'resina',
      tipo: 'escolha',
      id: 'resina',
      pergunta: 'A resina do casulo é um dos ingredientes da cura.',
      opcoes: [
        { id: 'a', texto: 'Colher a resina.', efeitos: [{ tipo: 'flag', id: 'resina_colhida', valor: true }], ir: 'colheu' },
        { id: 'b', texto: 'Seguir em frente.', ir: 'fim' },
      ],
    },
    { rotulo: 'colheu', tipo: 'narracao', texto: 'Você raspa a resina com a faca. Ela é morna, e gruda nos dedos como se não quisesse sair dali.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Mais adiante, a luz das tochas encontra as paredes. E as paredes estão escritas.' },
  ],
};

const RUNAS: CenaDaHistoria = {
  id: 'c07-runas',
  titulo: 'As runas dos vigias',
  capitulo: 7,
  ponto: 'boca-da-caverna',
  principal: true,
  condicao: { vista: 'c07-descida' },
  fundo: 'caverna',
  telas: [
    { tipo: 'narracao', texto: 'Sulcos fundos na rocha, gastos pelo tempo, em linhas que sobem e descem como raízes.' },
    { tipo: 'fala', quem: 'vesemir', expressao: 'surpresa', texto: '(passa os dedos) Draconiano arcaico. Eu reconheço a escrita. Não sei ler uma palavra.' },
    {
      tipo: 'investigar',
      id: 'paredes',
      texto: 'Examine as paredes.',
      minimo: 2,
      pontos: [
        { id: 'olho', rotulo: 'O olho aberto', x: 22, y: 38, texto: 'Um olho riscado na pedra, sempre aberto, repetido de dez em dez passos.' },
        { id: 'raizes', rotulo: 'As raízes', x: 50, y: 66, texto: 'Linhas que descem do teto ao chão e somem numa fenda estreita, de onde sai um ar quente.' },
        { id: 'garras', rotulo: 'As marcas de garra', x: 76, y: 30, texto: 'Garras grandes, antigas, arranhando sempre o mesmo lugar da parede. Como quem conta os dias.' },
      ],
    },
    {
      tipo: 'ramo',
      // CAP_VII.md, 4: só com Thalvar (ou o nome) as runas são lidas
      casos: [{ condicao: { ou: [{ flag: { id: 'kaldrun_name' } }, { relacao: { npc: 'thalvar', minimo: 9 } }] }, ir: 'le' }],
      senao: 'nao-le',
    },
    { rotulo: 'le', tipo: 'narracao', texto: 'Thalvar ergue a tocha e lê devagar, apontando cada sulco.' },
    { tipo: 'fala', quem: 'thalvar', expressao: 'medo', texto: 'Isto não é uma toca. É um posto de vigia da minha gente. Debaixo dele há uma rachadura nas raízes do mundo.' },
    { tipo: 'fala', quem: 'thalvar', texto: '"Aqui vigia quem vigia o que sobe das raízes."' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'runas_lidas', valor: true }] },
    { tipo: 'fala', quem: 'godric', expressao: 'medo', texto: '(anota tudo, a mão tremendo) Então o animal não chama ninguém. Ele está de guarda.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'nao-le', tipo: 'narracao', texto: 'Ninguém sabe o que as paredes dizem. Godric copia os sulcos no caderno, um por um, sem entender nenhum.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Um sopro quente sobe do fundo da caverna.' },
  ],
};

const O_QUE_ELE_GUARDA: CenaDaHistoria = {
  id: 'c07-guarda',
  titulo: 'O que ele guarda',
  capitulo: 7,
  ponto: 'boca-da-caverna',
  principal: true,
  // CAP_VII.md, 5: exige o nome e kaldrun_bond de pelo menos 2
  condicao: { vista: 'c07-runas', flag: { id: 'kaldrun_name' }, ou: [{ flag: { id: 'kaldrun_bond', minimo: 2 } }] },
  fundo: 'caverna',
  telas: [
    { tipo: 'narracao', texto: 'No fundo, onde a caverna se estreita, ele está deitado diante de uma parede de fogo velho, baixo e azulado.' },
    { tipo: 'narracao', texto: 'Kaldrun ergue a cabeça. Olha os outros, um por um. Depois olha só para você, e afasta a asa da passagem.' },
    { tipo: 'fala', quem: 'vesemir', expressao: 'surpresa', texto: '(num sussurro) Ele quer que você vá. Só você.' },
    { tipo: 'narracao', texto: 'O fogo não queima quando você atravessa. Do outro lado, presa em resina e chama, há uma coisa pequena, errada, ainda mal formada.' },
    { tipo: 'narracao', texto: 'Ela pulsa. E, a cada pulso, você sente o puxão: o mesmo da Noite dos Nomes. Ela está chamando.' },
    { tipo: 'narracao', texto: 'As cicatrizes no peito de Kaldrun são de mantê-la assim. Ano após ano. Fogo após fogo.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'guarda_vista', valor: true }] },
    { tipo: 'narracao', texto: 'Ele não é a causa. É a barreira.' },
  ],
};

const CONFRONTO: CenaDaHistoria = {
  id: 'c07-confronto',
  titulo: 'O confronto',
  capitulo: 7,
  ponto: 'boca-da-caverna',
  principal: true,
  // segue as runas; quem pode ver o que ele guarda (nome e bond ≥ 2) passa por lá antes
  condicao: { ou: [{ vista: 'c07-guarda' }, { vista: 'c07-runas', semFlag: 'kaldrun_name' }, { vista: 'c07-runas', flag: { id: 'kaldrun_bond', maximo: 1 } }, { vista: 'c07-runas', semFlag: 'kaldrun_bond' }] },
  fundo: 'caverna',
  telas: [
    ...HOSTILIDADE,
    { tipo: 'narracao', texto: 'Gritos na boca da caverna. Tochas, lanças, cães.' },
    ramoDaResolucao('r1', 'r2', 'r3'),
    { rotulo: 'r1', tipo: 'narracao', texto: 'Corvin Hask entra à frente dos caçadores. "Chega de olhar. Ele chama gente, e a gente veio responder."' },
    { tipo: 'ir', ir: 'anciao' },
    { rotulo: 'r2', tipo: 'narracao', texto: 'O oficial da comissão perdeu a paciência. "Os observadores imperiais já escreveram o relatório. Ou vocês terminam aqui, ou terminam eles."' },
    { tipo: 'ir', ir: 'anciao' },
    { rotulo: 'r3', tipo: 'narracao', texto: 'O tenente de Brenna chega com a coluna. "O prazo acabou. Saiam da frente."' },
    { rotulo: 'anciao', tipo: 'narracao', texto: 'Kaldrun se levanta entre eles e o fundo da caverna. Não ruge. Só fica.' },
    ramoDoNome('com-nome', 'sem-nome'),
    { rotulo: 'com-nome', tipo: 'fala', quem: 'thalvar', expressao: 'choro', texto: '(atrás de você, quase sem voz) Por favor.' },
    { tipo: 'ir', ir: 'escolha' },
    { rotulo: 'sem-nome', tipo: 'narracao', texto: 'O ancião olha para você. Só para você.' },
    {
      rotulo: 'escolha',
      tipo: 'escolha',
      id: 'protetor',
      importante: true,
      pergunta: 'O destino do protetor.',
      opcoes: [
        { id: 'a', texto: 'Atacar com os caçadores.', efeitos: [{ tipo: 'flag', id: 'protetor', valor: 'P1' }, { tipo: 'tendencia', eixo: 'poder', n: 2 }], ir: 'p1' },
        { id: 'b', texto: 'Deixar os caçadores agirem e ficar.', efeitos: [{ tipo: 'flag', id: 'protetor', valor: 'P2' }, { tipo: 'tendencia', eixo: 'fuga', n: 2 }], ir: 'p2' },
        {
          id: 'c',
          texto: 'Pôr-se na frente dele e chamá-lo pelo nome.',
          // CAP_VII.md, 4.6: exige o nome e ter visto o que ele guarda
          condicao: { flag: { id: 'guarda_vista' } },
          ir: 'nome',
        },
        {
          id: 'd',
          texto: 'Mostrar as runas e deixar Godric explicar os fatos.',
          // R2 e R3, com as runas lidas e Godric junto
          condicao: { flag: { id: 'runas_lidas' }, ou: [{ flag: { id: 'conselho', igual: 'R2' } }, { flag: { id: 'conselho', igual: 'R3' } }] },
          ir: 'fatos',
        },
      ],
    },

    // ---- P1: a morte por engano (a luta na arena)
    { rotulo: 'p1', tipo: 'narracao', texto: 'Você avança com os caçadores. O ancião abre as asas, e a caverna inteira treme.' },
    { tipo: 'luta', id: 'anciao', inimigo: 'anciao-da-caverna', texto: 'Ele luta para se defender. Nunca para matar.', vitoria: 'O seu golpe o derruba. Ele não tenta se levantar.', derrota: 'Ele te joga longe com uma pata e não vem atrás. Os caçadores avançam por cima de você.' },
    { tipo: 'narracao', texto: 'Quando a poeira baixa, ele está no chão. As lanças dos caçadores terminam o que você começou.' },
    { tipo: 'narracao', texto: 'O último olhar dele é para você.' },
    { tipo: 'narracao', texto: 'Então o fundo da caverna explode. Uma coisa escura rompe o teto, abre asas que não são de carne, e sobe para o norte.' },
    { tipo: 'narracao', texto: 'Os caçadores comemoram. Eles acham que mataram um monstro.' },
    { tipo: 'ir', ir: 'thalvar-fim' },

    // ---- P2: a morte vista
    { rotulo: 'p2', tipo: 'narracao', texto: 'Você dá um passo para o lado. Só um.' },
    { tipo: 'narracao', texto: 'As lanças entram. O ancião luta pouco, e cai devagar, como uma árvore velha. Você está lá o tempo todo. Você vê tudo.' },
    { tipo: 'narracao', texto: 'Do fundo da caverna, uma coisa escura rompe o teto e sobe para o norte. Ninguém olha para cima a tempo.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'relacao', npc: 'thalvar', n: -4 }] },
    { tipo: 'narracao', texto: 'Thalvar vira as costas e sai da caverna sem uma palavra.' },
    { tipo: 'ramo', casos: [{ condicao: { rota: 'B' }, ir: 'edran-confronta' }], senao: 'fim-das-mortes' },
    // a árvore: na Rota B, Edran o confronta
    { rotulo: 'edran-confronta', tipo: 'efeito', efeitos: [{ tipo: 'relacao', npc: 'edran', n: -2 }] },
    { tipo: 'fala', quem: 'edran', expressao: 'raiva', texto: 'Você ficou olhando. (a voz quebra) Você, de todo mundo. Ficou olhando.' },
    { tipo: 'ir', ir: 'fim-das-mortes' },

    // ---- P3 ou P4: o nome
    { rotulo: 'nome', tipo: 'fala', quem: 'guardiao', texto: 'Kaldrun.' },
    { tipo: 'narracao', texto: 'O ancião vira a cabeça. Reconhece o nome na sua boca, e alguma coisa nele descansa.' },
    {
      tipo: 'ramo',
      // SISTEMAS.md 3.2: hostilidade ≥ 4 (com a base, ≥ 9) e a autoridade não recua
      casos: [{ condicao: { flag: { id: 'hostilidade', minimo: 9 } }, ir: 'p3' }],
      senao: 'p4',
    },
    { rotulo: 'p3', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'protetor', valor: 'P3' }, { tipo: 'tendencia', eixo: 'laco', n: 1 }, { tipo: 'tendencia', eixo: 'saber', n: 1 }, { tipo: 'somar', id: 'demon_weaker', n: 1 }] },
    { tipo: 'narracao', texto: 'Mas a autoridade não recua. As lanças avançam.' },
    { tipo: 'narracao', texto: 'Kaldrun abre as asas sobre vocês e solta a última chama que tem: um muro de fogo entre o grupo e os caçadores. "Saiam", dizem os olhos dele.' },
    { tipo: 'narracao', texto: 'Vocês saem. Ele cai de pé, entre o fogo e o fundo.' },
    { tipo: 'narracao', texto: 'A coisa escura rompe o teto, mas sobe torta, devagar, ferida pela chama dele.' },
    { tipo: 'fala', quem: 'godric', expressao: 'choro', texto: '(do lado de fora, sujo de fuligem) Nós sabemos o que ele era. Ninguém mais vai saber.' },
    { tipo: 'ir', ir: 'thalvar-fim' },
    { rotulo: 'p4', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'protetor', valor: 'P4' }, { tipo: 'tendencia', eixo: 'laco', n: 2 }] },
    { tipo: 'narracao', texto: 'E a autoridade recua. Um passo, depois outro. Ninguém quer ser o primeiro a atacar um dragão que alguém chamou pelo nome.' },
    { tipo: 'ir', ir: 'vive' },

    // ---- convencer com os fatos
    { rotulo: 'fatos', tipo: 'fala', quem: 'godric', expressao: 'raiva', texto: 'Antes de alguém morrer aqui, leiam isto. (abre o caderno) Thalvar leu as paredes. Isto é um posto de vigia. Ele está de guarda.' },
    {
      tipo: 'ramo',
      // proposta: os fatos convencem com hostilidade até 4 (com a base, até 9), um ponto mais brandos que o nome
      casos: [{ condicao: { flag: { id: 'hostilidade', maximo: 9 } }, ir: 'convenceu' }],
      senao: 'nao-convenceu',
    },
    { rotulo: 'convenceu', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'protetor', valor: 'P4' }, { tipo: 'tendencia', eixo: 'laco', n: 2 }] },
    { tipo: 'narracao', texto: 'A autoridade lê. Discute. E, contra todas as apostas, recua.' },
    { tipo: 'ir', ir: 'vive' },
    { rotulo: 'nao-convenceu', tipo: 'narracao', texto: 'Ninguém lê. Alguém arranca o caderno da mão de Godric e o joga no chão.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'protetor', valor: 'P2' }, { tipo: 'tendencia', eixo: 'fuga', n: 2 }] },
    { tipo: 'narracao', texto: 'As lanças entram, e você não tem mais nada nas mãos para impedir. O ancião cai devagar, como uma árvore velha.' },
    { tipo: 'narracao', texto: 'Do fundo da caverna, uma coisa escura rompe o teto e sobe para o norte.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'relacao', npc: 'thalvar', n: -2 }] },
    { tipo: 'narracao', texto: 'Thalvar recolhe o caderno de Godric do chão, o devolve, e vai embora.' },
    { tipo: 'ir', ir: 'fim-das-mortes' },

    // ---- P4: o ancião vive
    { rotulo: 'vive', tipo: 'narracao', texto: 'Kaldrun se deita outra vez diante do fogo velho, cansado. O fogo está mais baixo do que antes. Não vai durar para sempre.' },
    { tipo: 'narracao', texto: 'Na saída, Irmão Teodor anota alguma coisa num papel com o selo da Igreja. Ele não olha para você.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'relacao', npc: 'thalvar', n: 3 }] },
    { tipo: 'fala', quem: 'thalvar', expressao: 'feliz', texto: '(com a mão no peito) Ele está vivo. Você não sabe o que isso quer dizer para a minha gente.' },
    { tipo: 'ir', ir: 'fim' },

    // ---- os fins com morte
    { rotulo: 'thalvar-fim', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'kaldrun_name' } }, ir: 'thalvar-chora' }], senao: 'fim-das-mortes' },
    { rotulo: 'thalvar-chora', tipo: 'narracao', texto: 'Thalvar se ajoelha ao lado do corpo e diz o nome dele baixinho, uma vez, na língua da gente dele.' },
    { rotulo: 'fim-das-mortes', tipo: 'narracao', texto: 'Lá fora, o céu ao norte está mais escuro do que deveria.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'A Caverna Muda, pela primeira vez, ecoa.' },
  ],
};

const FALSA_CALMA: CenaDaHistoria = {
  id: 'c07-fim',
  titulo: 'A falsa calma',
  capitulo: 7,
  ponto: 'tendas-do-mandato',
  principal: true,
  condicao: { vista: 'c07-confronto' },
  fundo: 'acampamento',
  telas: [
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'protetor', igual: 'P4' } }, ir: 'continua' }], senao: 'cessa' },
    { rotulo: 'cessa', tipo: 'narracao', texto: 'Naquela noite, nenhum cão uiva. Ninguém se levanta descalço. A Chamada parou.' },
    { tipo: 'ramo', casos: [{ condicao: { rota: 'A' }, ir: 'edran' }], senao: 'rhys' },
    { rotulo: 'edran', tipo: 'narracao', texto: 'Edran acorda sem a febre alta, pela primeira vez em semanas, e pede comida.' },
    { tipo: 'fala', quem: 'edran', expressao: 'feliz', texto: '(com a boca cheia) Acabou, {apelido:edran}? Diz que acabou.' },
    { tipo: 'ir', ir: 'festa' },
    { rotulo: 'rhys', tipo: 'narracao', texto: 'Rhys acorda sem a febre alta e pergunta por que todo mundo está olhando para ele.' },
    { tipo: 'fala', quem: 'edran', expressao: 'feliz', texto: '(rindo, os olhos molhados) Porque você é feio, moleque. Come.' },
    { rotulo: 'festa', tipo: 'narracao', texto: 'O acampamento comemora. Há vinho, música, e um caçador conta a luta pela décima vez, cada vez maior.' },
    { tipo: 'narracao', texto: 'Nerys não bebe. Ela segura a lanterna perto do rosto do doente e franze a testa.' },
    { tipo: 'fala', quem: 'nerys', expressao: 'medo', texto: 'Ele foi embora. O que chamava. (baixo, só para você) Mas o que mora dentro deles ficou. Sem a cura, vai levá-los do mesmo jeito. Só mais devagar.' },
    { tipo: 'fala', quem: 'nerys', expressao: 'medo', texto: 'A calma é a parte perigosa. É quando todo mundo para de procurar a flor.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'continua', tipo: 'narracao', texto: 'Naquela noite, um cão uiva. Só um, e pouco. A Chamada continua, mais fraca, porque o fogo do ancião ainda segura a coisa lá embaixo.' },
    { tipo: 'fala', quem: 'nerys', texto: 'Ele ganhou tempo para nós. Não muito. (aperta a lanterna) A flor, a resina e a voz. Não dá para esperar.' },
    { tipo: 'fala', quem: 'godric', expressao: 'medo', texto: 'E a Igreja vai querer saber por que um dragão continua vivo. Vai querer saber de você.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Ao norte, uma coisa escura voa para longe. Ninguém no acampamento a vê. Ainda.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'capitulo', n: 8 }] },
  ],
};

export const CENAS_DO_CAPITULO_7: readonly CenaDaHistoria[] = [MANHA, FERREIRO, DESCIDA, RUNAS, O_QUE_ELE_GUARDA, CONFRONTO, FALSA_CALMA];
