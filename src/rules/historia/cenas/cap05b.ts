import type { CenaDaHistoria } from '../tipos';

/**
 * Capítulo V — O Silêncio Chama, Rota B: a Caverna Muda. A subida para a serra (R1, R2 ou R3 no caminho), Rhys, o
 * casulo aberto, o ancião na boca da caverna (primeiro contato antes da dobradiça 3), a dobradiça 2B, a segunda Chamada
 * e o nome que para um homem. Fonte: `docs/narrativa/CAP_V.md` (parte B, aprovado em 29/11/2026), os nós
 * `v_b_open`…`v_b_end` da árvore e `SISTEMAS.md` (2.2, 2.3, 3.2 e 4.3). Os números são os da árvore e da tabela 4.3; as
 * falas foram escritas na implementação (lote 3) e foram **aprovadas pelo Yuri em 10/12/2026**, assim como os efeitos
 * comentados como proposta. O ancião não tem nome para o grupo ainda (o nome é do Cap. VII, `kaldrun_name`).
 */

const B_SUBIDA: CenaDaHistoria = {
  id: 'c05-b-open',
  titulo: 'A subida para a serra',
  capitulo: 5,
  ponto: 'subida-da-serra',
  principal: true,
  condicao: { rota: 'B', vista: 'c04-b-end' },
  fundo: 'serra',
  telas: [
    { tipo: 'narracao', texto: 'Vocês deixam Namar ao amanhecer, com pão de Nerys na mochila e a névoa ainda no chão.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: { ou: [{ flag: { id: 'pescador', igual: 'seguiu' } }, { flag: { id: 'edran_hardened' } }] }, ir: 'caminho' }],
      senao: 'descricao',
    },
    { rotulo: 'caminho', tipo: 'narracao', texto: 'Você conhece o caminho: é o do pescador que caiu. Edran passa pelo lugar onde o corpo ficou e não olha.' },
    { tipo: 'ir', ir: 'campo' },
    { rotulo: 'descricao', tipo: 'narracao', texto: 'Vocês seguem a descrição de Nerys: a trilha dos juncos, a pedra rachada, e depois sempre para o norte.' },
    { rotulo: 'campo', tipo: 'narracao', texto: 'Na metade da subida, fumaça. O campo já não está vazio: a decisão do Conselho chegou antes de vocês.' },
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'conselho', igual: 'R1' } }, ir: 'r1' },
        { condicao: { flag: { id: 'conselho', igual: 'R2' } }, ir: 'r2' },
      ],
      senao: 'r3',
    },
    { rotulo: 'r1', tipo: 'narracao', texto: 'Uma companhia de caçadores imperiais acampa na trilha. Cães, armadilhas de ferro, e um clérigo que balança um turíbulo de brasas sobre cada barraca.' },
    { tipo: 'narracao', texto: 'O chefe deles divide o fogo com vocês sem perguntar se querem. Uns quarenta anos, uma cicatriz no queixo, botas remendadas três vezes.' },
    { tipo: 'fala', quem: 'corvin', texto: 'Corvin Hask. Caço por contrato. (oferece a caneca) Vocês vêm de Namar. Ninguém vem de Namar por gosto.' },
    { tipo: 'fala', quem: 'corvin', texto: 'Sabe onde fica a toca, {apelido:corvin}?' },
    {
      tipo: 'escolha',
      id: 'corvin',
      pergunta: 'O que você diz a Corvin?',
      opcoes: [
        { id: 'a', texto: 'Mentir: mandá-lo para o lado errado.', efeitos: [{ tipo: 'flag', id: 'corvin_met', valor: 'mentiu' }], ir: 'mentiu' },
        { id: 'b', texto: 'Calar.', efeitos: [{ tipo: 'flag', id: 'corvin_met', valor: 'calou' }], ir: 'calou' },
        { id: 'c', texto: 'Dizer a verdade: a fenda na serra, ao norte.', efeitos: [{ tipo: 'flag', id: 'corvin_met', valor: 'verdade' }], ir: 'verdade' },
      ],
    },
    { rotulo: 'mentiu', tipo: 'fala', quem: 'corvin', expressao: 'feliz', texto: '(olha para você por um tempo longo) Leste, então. (sorri) Obrigado.' },
    { tipo: 'narracao', texto: 'Ele não acreditou. Mas também não discute.' },
    { tipo: 'ir', ir: 'segue' },
    { rotulo: 'calou', tipo: 'fala', quem: 'corvin', texto: 'Quem cala sabe alguma coisa. (dá de ombros) Eu acho sozinho. Sempre acho.' },
    { tipo: 'ir', ir: 'segue' },
    { rotulo: 'verdade', tipo: 'fala', quem: 'corvin', expressao: 'feliz', texto: 'A fenda. (assente devagar) Obrigado pela honestidade. É mais rara que dragão.' },
    { tipo: 'narracao', texto: 'Edran solta o ar pelo nariz. Não diz uma palavra até a fogueira deles sumir atrás de vocês.' },
    { tipo: 'ir', ir: 'segue' },
    { rotulo: 'r2', tipo: 'narracao', texto: 'Um rapaz de túnica azul espera vocês sentado numa pedra, com as botas novas cheias de lama: um mago de Orlan, batedor da comissão.' },
    { tipo: 'narracao', texto: 'Ele entrega um bilhete com o selo de Nocthera: "Observar, anotar, não ferir ninguém. Nem nada." Assinado por Orlan.' },
    { tipo: 'fala', quem: 'edran', texto: 'Não ferir nada. (guarda o bilhete) Pelo menos um deles pensa.' },
    { tipo: 'ir', ir: 'segue' },
    { rotulo: 'r3', tipo: 'narracao', texto: 'Soldados do Sul sobem a trilha em fila, sob um tenente de Brenna. Atrás deles, um observador imperial de luvas limpas anota o nome de cada um.' },
    { tipo: 'narracao', texto: 'O tenente pergunta para onde vocês vão. Edran responde "colher cogumelo" com a cara mais séria do mundo.' },
    { tipo: 'fala', quem: 'edran', expressao: 'raiva', texto: '(depois que eles passam) Brenna ensina os dela a perguntar. Não ensina a ouvir.' },
    { rotulo: 'segue', tipo: 'narracao', texto: 'Vocês continuam a subida. Acima, a serra não tem um único pássaro.' },
  ],
};

const B_RHYS: CenaDaHistoria = {
  id: 'c05-b-rhys',
  titulo: 'Rhys alcança os dois',
  capitulo: 5,
  ponto: 'pedra-do-vigia',
  principal: true,
  condicao: { rota: 'B', vista: 'c05-b-open' },
  fundo: 'serra',
  telas: [
    { tipo: 'narracao', texto: 'No fim da tarde, passos apressados na trilha. Um rapaz de mochila enorme, ofegante, com uma carta na mão.' },
    { tipo: 'fala', quem: 'rhys', expressao: 'feliz', texto: 'Rhys Ashcombe! Da Estação! O Dunstan mandou mantimentos e isto aqui. (estende a carta) Eu vim correndo. Quer dizer, andando rápido. Desde Salgueira.' },
    { tipo: 'narracao', texto: 'A carta de Dunstan é curta: "Levem o moleque. Ele não para quieto aqui."' },
    { tipo: 'fala', quem: 'rhys', expressao: 'feliz', texto: 'Eu ouvi falar de vocês. Da criatura na floresta, da cria. É verdade que você ficou de vigia três noites seguidas, {apelido:rhys}? E que o Edran rastreia um urso só pelo cheiro?' },
    { tipo: 'fala', quem: 'edran', expressao: 'raiva', texto: 'Moleque. Fala menos. Olha o chão.' },
    { tipo: 'narracao', texto: 'E Rhys olha. Edran se agacha ao lado dele e mostra: o casco que voltou, o galho quebrado de cima para baixo, a terra revirada por um focinho.' },
    { tipo: 'fala', quem: 'edran', texto: 'Não com pressa. O chão fala devagar.' },
    { tipo: 'narracao', texto: 'Naquela noite, Edran deixa Rhys dormir duas horas além do turno dele. Você não comenta. Divide a vigília com Edran em silêncio.' },
    { tipo: 'fala', quem: 'edran', expressao: 'feliz', texto: '(baixo, olhando o rapaz dormir) Eu era assim. Pior.' },
  ],
};

const B_CAVERNA_MUDA: CenaDaHistoria = {
  id: 'c05-b-cave',
  titulo: 'A Caverna Muda',
  capitulo: 5,
  ponto: 'boca-da-caverna',
  principal: true,
  condicao: { rota: 'B', vista: 'c05-b-rhys' },
  fundo: 'caverna',
  telas: [
    { tipo: 'narracao', texto: 'Ao anoitecer, vocês chegam à fenda. E o mundo para de fazer barulho.' },
    { tipo: 'narracao', texto: 'Nenhum inseto. Nenhum pássaro. Nem o vento entra. Você ouve a própria respiração como se fosse de outra pessoa.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'wren_notebook' } }, ir: 'wren' }],
      senao: 'dentro',
    },
    { rotulo: 'wren', tipo: 'narracao', texto: 'Você conhece esse silêncio. Está desenhado no caderno de Wren: a linha grossa onde os pássaros param termina aqui.' },
    {
      rotulo: 'dentro',
      tipo: 'investigar',
      id: 'caverna',
      texto: 'Vocês entram com uma tocha. Examine a caverna.',
      minimo: 3,
      pontos: [
        { id: 'carcacas', rotulo: 'Carcaças', x: 16, y: 66, texto: 'Cervos, javalis, um lobo. Ressecados, como a cria. Todos deitados com a cabeça virada para o fundo da caverna.' },
        { id: 'botas', rotulo: 'Pegadas de bota', x: 34, y: 82, texto: 'As botas de Ansel Pryce. Chegam até a boca da caverna, dão uma volta e vão embora. Não entram.' },
        { id: 'casulo', rotulo: 'O casulo', x: 54, y: 36, texto: 'Uma membrana do tamanho de uma casa, rasgada. As bordas estão viradas para dentro e chamuscadas: alguém abriu isto de fora.' },
        { id: 'resina', rotulo: 'Resina negra', x: 72, y: 60, texto: 'Escorre da membrana e endurece no chão como vidro escuro. Tem um cheiro doce que gruda na garganta.' },
        { id: 'garras', rotulo: 'Marcas de garra', x: 86, y: 76, texto: 'Riscos no chão de pedra, cada um do tamanho de um homem. Não são da cria. São de algo muito maior.' },
      ],
    },
    { tipo: 'fala', quem: 'edran', expressao: 'medo', texto: '(muito baixo) Alguém abriu isto de fora. Quem nasceu aqui não terminou.' },
    { tipo: 'fala', quem: 'rhys', expressao: 'surpresa', texto: '(com os olhos brilhando) A toca do dragão! A gente achou a toca do dragão!' },
    { tipo: 'narracao', texto: 'Rhys passa a mão na casca do casulo, maravilhado. Edran manda tirar. Ele tira, e esfrega a palma na calça.' },
    {
      tipo: 'escolha',
      id: 'casulo',
      importante: true,
      pergunta: 'O que o casulo significa?',
      opcoes: [
        {
          id: 'a',
          texto: '"É a toca de um dragão."',
          efeitos: [{ tipo: 'somar', id: 'H', n: 2 }, { tipo: 'flag', id: 'cocoon_lair', valor: true }, { tipo: 'tendencia', eixo: 'poder', n: 1 }],
          ir: 'toca',
        },
        {
          id: 'b',
          texto: '"Alguma coisa foi impedida de nascer."',
          efeitos: [{ tipo: 'somar', id: 'C', n: 2 }, { tipo: 'flag', id: 'cocoon_prevented', valor: true }, { tipo: 'relacao', npc: 'edran', n: 2 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }],
          ir: 'impedido',
        },
        {
          id: 'c',
          texto: '"Não sabemos. Colher amostras e voltar."',
          // o "Vesemir +1 mais tarde" da árvore entra quando ele vir a resina (Cap. VI)
          efeitos: [{ tipo: 'flag', id: 'cocoon_samples', valor: true }, { tipo: 'tendencia', eixo: 'saber', n: 1 }],
          ir: 'amostras',
        },
      ],
    },
    { rotulo: 'toca', tipo: 'narracao', texto: 'Rhys estufa o peito como se a ideia tivesse sido dele. Edran franze a testa e não diz nada.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'impedido', tipo: 'fala', quem: 'edran', expressao: 'surpresa', texto: '(olha para você de outro jeito) É. Foi isso. Alguém não deixou.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'amostras', tipo: 'narracao', texto: 'Você raspa a resina negra para dentro de um pote de amostras e fecha bem a tampa. Pesa mais do que parece.' },
    { tipo: 'fala', quem: 'edran', expressao: 'feliz', texto: 'Bom. O Vesemir vai gostar mais disso do que de qualquer história.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Atrás de vocês, na boca da caverna, alguma coisa tapa a última luz do dia.' },
  ],
};

const B_ANCIAO: CenaDaHistoria = {
  id: 'c05-b-kaldrun',
  titulo: 'O ancião na boca da caverna',
  capitulo: 5,
  ponto: 'boca-da-caverna',
  principal: true,
  condicao: { rota: 'B', vista: 'c05-b-cave' },
  fundo: 'caverna',
  telas: [
    { tipo: 'narracao', texto: 'Um vento quente entra na caverna. O primeiro som em horas.' },
    { tipo: 'narracao', texto: 'Na boca da fenda, contra o céu escuro, um dragão. Velho. As escamas do peito são cicatrizes de fogo, lisas como cera derretida. Ele respira com dificuldade, devagar.' },
    { tipo: 'narracao', texto: 'Ele não ataca. Coloca-se entre vocês e o fundo da caverna, e fica.' },
    { tipo: 'narracao', texto: 'Rhys saca a lâmina. A mão treme tanto que a ponta desenha círculos no ar. Edran não se mexe: congelou, os olhos presos no animal.' },
    {
      tipo: 'escolha',
      id: 'anciao',
      importante: true,
      pergunta: 'O que você faz?',
      opcoes: [
        {
          id: 'a',
          texto: 'Ficar imóvel e segurar o braço de Rhys.',
          efeitos: [
            { tipo: 'somar', id: 'kaldrun_bond', n: 2 },
            { tipo: 'relacao', npc: 'rhys', n: -1 },
            { tipo: 'relacao', npc: 'edran', n: 1 },
            { tipo: 'tendencia', eixo: 'laco', n: 1 },
          ],
          ir: 'imovel',
        },
        { id: 'b', texto: 'Recuar devagar, todos juntos.', efeitos: [{ tipo: 'somar', id: 'kaldrun_bond', n: 1 }, { tipo: 'relacao', npc: 'edran', n: 1 }], ir: 'recuar' },
        {
          id: 'c',
          texto: 'Aproximar-se de mãos abertas.',
          efeitos: [{ tipo: 'somar', id: 'kaldrun_bond', n: 3 }, { tipo: 'relacao', npc: 'edran', n: -1 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }],
          ir: 'maos',
        },
      ],
    },
    { rotulo: 'imovel', tipo: 'narracao', texto: 'Você fecha a mão sobre o pulso de Rhys e aperta até ele abaixar a lâmina. Ninguém respira.' },
    { tipo: 'narracao', texto: 'O dragão olha para a lâmina abaixada. Depois, para você. Um tempo longo.' },
    { tipo: 'fala', quem: 'rhys', expressao: 'raiva', texto: '(sussurrando, furioso) Ele ia matar a gente!' },
    { tipo: 'ir', ir: 'passa' },
    { rotulo: 'recuar', tipo: 'narracao', texto: 'Um passo para trás. Outro. Vocês três juntos, sem dar as costas, sem pressa. O dragão acompanha cada passo com a cabeça baixa, mas não segue.' },
    { tipo: 'ir', ir: 'passa' },
    { rotulo: 'maos', tipo: 'narracao', texto: 'Você dá um passo à frente com as mãos abertas, longe das armas. Rhys solta um som que não é palavra. Edran sibila: "Volta aqui."' },
    { tipo: 'narracao', texto: 'O dragão abaixa a cabeça até ficar à altura da sua. O hálito é quente como a boca de um forno. Ele respira fundo uma vez, longamente, como quem guarda um cheiro.' },
    { tipo: 'narracao', texto: 'E deixa passar um instante.' },
    { rotulo: 'passa', tipo: 'narracao', texto: 'Então ele se vira e sai para a noite, sem pressa, abrindo caminho. Não olha para trás.' },
    { tipo: 'fala', quem: 'edran', expressao: 'medo', texto: '(sentando no chão, de repente) O mais perto que já estive de morrer. E não morri.' },
    {
      tipo: 'ramo',
      // só quem segurou o braço dele (kaldrun_bond = 2 neste ponto): "Rhys −1, depois agradece"
      casos: [{ condicao: { flag: { id: 'kaldrun_bond', igual: 2 } }, ir: 'agradece' }],
      senao: 'fim',
    },
    { rotulo: 'agradece', tipo: 'fala', quem: 'rhys', expressao: 'feliz', texto: '(muito depois, quase dormindo) Ei. Obrigado por segurar meu braço.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Lá fora, a lua aparece sobre a serra. Do dragão, só o vento quente que ainda não foi embora.' },
  ],
};

const B_ACAMPAMENTO: CenaDaHistoria = {
  id: 'c05-b-decisao',
  titulo: 'O acampamento',
  capitulo: 5,
  ponto: 'acampamento-da-serra',
  principal: true,
  condicao: { rota: 'B', vista: 'c05-b-kaldrun' },
  fundo: 'acampamento',
  telas: [
    { tipo: 'narracao', texto: 'Vocês acampam longe da fenda, com a caverna às costas. Ninguém consegue comer.' },
    { tipo: 'fala', quem: 'edran', texto: 'Agora a gente sabe onde fica. (joga um galho no fogo) A pergunta é quem mais vai saber.' },
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'conselho', igual: 'R1' } }, ir: 'r1' },
        { condicao: { flag: { id: 'conselho', igual: 'R2' } }, ir: 'r2' },
      ],
      senao: 'r3',
    },
    { rotulo: 'r1', tipo: 'fala', quem: 'edran', expressao: 'medo', texto: 'Se o Corvin souber, ele sobe com os cães e o turíbulo. E o velho lá dentro…' },
    { tipo: 'narracao', texto: 'Ele não termina a frase.' },
    { tipo: 'ir', ir: 'rhys' },
    { rotulo: 'r2', tipo: 'fala', quem: 'edran', texto: 'Se a comissão souber, sobe com papel e pena. Pelo menos isso não sangra.' },
    { tipo: 'ir', ir: 'rhys' },
    { rotulo: 'r3', tipo: 'fala', quem: 'edran', expressao: 'raiva', texto: 'Se o tenente souber, sobe com a coluna. E escreve para Brenna antes de escrever para qualquer outro.' },
    { rotulo: 'rhys', tipo: 'fala', quem: 'rhys', expressao: 'raiva', texto: 'A gente tem que contar! É o nosso trabalho, não é?' },
    {
      tipo: 'escolha',
      id: 'dobradica',
      importante: true,
      pergunta: 'A quem vocês contam o que acharam?',
      opcoes: [
        {
          id: 'a',
          texto: 'Reportar o local e a leitura ao comando.',
          efeitos: [{ tipo: 'relacao', npc: 'godric', n: 2 }, { tipo: 'flag', id: 'caverna_relatada', valor: 'reportou' }, { tipo: 'tendencia', eixo: 'poder', n: 1 }],
          ir: 'reportar',
        },
        {
          id: 'b',
          texto: 'Guardar o segredo.',
          // o "Godric −2 quando descobrir" da árvore entra no reencontro do Cap. VI
          efeitos: [{ tipo: 'flag', id: 'caverna_relatada', valor: 'segredo' }, { tipo: 'tendencia', eixo: 'fuga', n: 1 }],
          ir: 'segredo',
        },
        {
          id: 'c',
          texto: 'Contar só a Godric e Vesemir. Eles decidem.',
          efeitos: [{ tipo: 'relacao', npc: 'godric', n: 1 }, { tipo: 'flag', id: 'caverna_relatada', valor: 'godric' }, { tipo: 'tendencia', eixo: 'saber', n: 1 }],
          ir: 'godric',
        },
      ],
    },
    { rotulo: 'reportar', tipo: 'narracao', texto: 'Você escreve o relatório à luz do fogo: o lugar, o casulo, as marcas. De manhã, Rhys leva a carta ao primeiro acampamento do comando que encontrar.' },
    { tipo: 'fala', quem: 'edran', expressao: 'medo', texto: 'Godric faria o mesmo. (pausa) Espero que ele esteja certo.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'segredo', tipo: 'narracao', texto: 'Você dobra o mapa com a fenda marcada e guarda no bolso de dentro. Edran assente uma vez. Rhys abre a boca e fecha de novo.' },
    { tipo: 'fala', quem: 'edran', texto: 'Godric vai descobrir. Ele sempre descobre.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'godric', tipo: 'narracao', texto: 'Você escreve só para Godric e Vesemir, lacra a carta e a entrega a Rhys.' },
    { tipo: 'fala', quem: 'edran', expressao: 'feliz', texto: 'Godric não falsifica dado. Ele vai reportar. Só vai demorar um pouco mais. (quase sorri) Talvez seja disso que a gente precisa.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'A fogueira baixa. Rhys adormece primeiro, ainda esfregando a palma da mão na calça, como se tivesse alguma coisa grudada ali.' },
  ],
};

const B_SEGUNDA_CHAMADA: CenaDaHistoria = {
  id: 'c05-b-chamada2',
  titulo: 'A segunda Chamada',
  capitulo: 5,
  ponto: 'acampamento-da-serra',
  principal: true,
  condicao: { rota: 'B', vista: 'c05-b-decisao' },
  fundo: 'acampamento',
  telas: [
    { tipo: 'narracao', texto: 'Você acorda com um silêncio diferente. A manta de Rhys está vazia.' },
    { tipo: 'narracao', texto: 'Ele está de pé, descalço, de costas para o fogo. Anda para a caverna com os olhos abertos e vazios. Como o pescador. Como as botas de Ansel.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'rhys_infected', valor: true }] },
    { tipo: 'narracao', texto: 'Edran acorda no mesmo instante. Olha para Rhys, depois para você. Os dois sabem: vocês já viram isso em Namar.' },
    {
      tipo: 'ramo',
      // o estágio depende do que o Guardião aprendeu com o pescador (CAP_V.md, B6); sem a flag (saves antigos), vale "seguiu" se Edran endureceu
      casos: [
        { condicao: { ou: [{ flag: { id: 'pescador', igual: 'seguiu' } }, { semFlag: 'pescador', flag: { id: 'edran_hardened' } }] }, ir: 'seguiu' },
        { condicao: { flag: { id: 'pescador', igual: 'bram' } }, ir: 'bram' },
      ],
      senao: 'segurou',
    },
    { rotulo: 'segurou', tipo: 'narracao', texto: 'Vocês dois se jogam sobre ele, como fizeram com o pescador. Rhys se debate sem raiva, sem som, só querendo continuar andando.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'rhys_estagio', valor: 2 }] },
    { tipo: 'ir', ir: 'nome' },
    { rotulo: 'seguiu', tipo: 'narracao', texto: 'Desta vez vocês sabem para onde ele vai, mas não como pará-lo. Vocês o seguem, e ele chega à boca da caverna antes que consigam agarrá-lo.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'rhys_estagio', valor: 3 }] },
    { tipo: 'ir', ir: 'nome' },
    { rotulo: 'bram', tipo: 'narracao', texto: 'Você lembra de Bram e das lanternas. Acende a lamparina e a põe diante do rosto dele. Rhys hesita. Desacelera.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'rhys_estagio', valor: 1 }] },
    { rotulo: 'nome', tipo: 'narracao', texto: 'Edran se levanta. Respira. E grita, com a voz inteira:' },
    { tipo: 'fala', quem: 'edran', expressao: 'medo', texto: 'Rhys!' },
    { tipo: 'narracao', texto: 'O rapaz para. No meio do passo, com o pé ainda no ar. Pisca. Vira a cabeça devagar, como quem procura de onde veio o som.' },
    { tipo: 'fala', quem: 'edran', expressao: 'medo', texto: '(mais baixo) Rhys. Aqui. Rhys.' },
    { tipo: 'narracao', texto: 'Vocês o levam de volta para perto do fogo. Edran senta ao lado dele e repete o nome. Rhys. Rhys. A noite inteira.' },
    { tipo: 'narracao', texto: 'Edran, que tem medo de criar laços porque já enterrou gente demais, não para de chamar o rapaz pelo nome até o céu clarear. Você ouve. E entende.' },
  ],
};

const B_O_NOME_QUE_PARA: CenaDaHistoria = {
  id: 'c05-b-end',
  titulo: 'O nome que para um homem',
  capitulo: 5,
  ponto: 'acampamento-da-serra',
  principal: true,
  condicao: { rota: 'B', vista: 'c05-b-chamada2' },
  fundo: 'serra',
  telas: [
    { tipo: 'narracao', texto: 'Ao amanhecer, Rhys está lúcido. Febril, pálido, com a mão que tocou o casulo quente demais.' },
    { tipo: 'fala', quem: 'rhys', expressao: 'medo', texto: '(rouco) Eu ouvi alguém me chamando. Mas não era o meu nome. (pausa) Aí você gritou. E era.' },
    { tipo: 'fala', quem: 'edran', expressao: 'raiva', texto: 'Vamos a Namar. Agora.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'caverna_relatada', igual: 'reportou' } }, ir: 'fumaca' }],
      senao: 'fim',
    },
    { rotulo: 'fumaca', tipo: 'narracao', texto: 'Quando vocês começam a descer, Rhys aponta para o vale. Fumaça de fogueiras de caça no horizonte. Subindo.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Edran passa o braço de Rhys sobre o ombro e começa a descer. Não olha para trás. Você olha: a fenda na serra, escura e sem um som, esperando.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'capitulo', n: 6 }] },
  ],
};

export const CENAS_DO_CAPITULO_5_ROTA_B: readonly CenaDaHistoria[] = [
  B_SUBIDA,
  B_RHYS,
  B_CAVERNA_MUDA,
  B_ANCIAO,
  B_ACAMPAMENTO,
  B_SEGUNDA_CHAMADA,
  B_O_NOME_QUE_PARA,
];
