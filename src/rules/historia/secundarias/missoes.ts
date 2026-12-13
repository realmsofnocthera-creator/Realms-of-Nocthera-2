import type { Condicao, MissaoSecundaria, Verbete } from '../tipos';

/**
 * As missões secundárias (`docs/narrativa/SEC_*.md`, aprovadas em 29 e 30/11/2026, e o Anexo B de 09/12/2026). Entram
 * no jogo em lotes, pela ordem da campanha. A janela segue o quadro de desbloqueio (SECUNDARIAS_PLANO.md 4b).
 * Os ganchos do Diário e os textos das cenas foram escritos na implementação e são **proposta, a confirmar** pelo Yuri.
 */

/**
 * A missão do Cap. IV abre "depois da cena fixa" do capítulo (3.8). Proposta: a cena fixa do Cap. IV é a primeira
 * escolha (a dobradiça 1); com a rota escolhida, as missões do capítulo abrem.
 */
export const ROTA_ESCOLHIDA: Condicao = { ou: [{ rota: 'A' }, { rota: 'B' }] };

export const MISSOES_SECUNDARIAS: readonly MissaoSecundaria[] = [
  {
    id: 'sec-ex-01',
    codigo: 'EX-01',
    titulo: 'O Observatório da Era de Ouro',
    categoria: 'exploracao',
    abre: 4,
    ate: 9,
    condicao: ROTA_ESCOLHIDA,
    gancho: 'Na Floresta de Velária, a um dia da Estação, há uma torre que ninguém sobe. Dizem que o telhado tem uma árvore dentro.',
    conclusao: 'sec-ex01-diario',
  },
  {
    id: 'sec-hc-01',
    codigo: 'HC-01',
    titulo: 'O Javali de Três Sombras',
    categoria: 'contrato',
    abre: 4,
    ate: 6,
    condicao: ROTA_ESCOLHIDA,
    gancho: 'No quadro de contratos da Estrada do Sul: "Javali, três sombras. Destrói hortas. 40 coroas."',
    conclusao: 'sec-hc01-noite',
  },
  {
    id: 'sec-na-02',
    codigo: 'NA-02',
    titulo: 'O Sino de Salgueira',
    categoria: 'narrativa',
    abre: 4,
    ate: 8,
    condicao: ROTA_ESCOLHIDA,
    gancho: 'O sino de Salgueira não toca desde terça, e a aldeia precisa dele para anunciar a primeira gavela da colheita.',
    conclusao: 'sec-na02-sineira',
  },
  {
    id: 'sec-na-03',
    codigo: 'NA-03',
    titulo: 'A Dívida do Estalajadeiro',
    categoria: 'narrativa',
    abre: 4,
    ate: 6,
    condicao: ROTA_ESCOLHIDA,
    gancho: 'Na Estalagem do Ganso Cego, na Estrada do Sul, a lareira fica acesa de dia e ninguém dorme lá. O estalajadeiro hospeda de graça quem não pergunta nada.',
    conclusao: 'sec-na03-recibo',
  },
  // Lote S2
  {
    id: 'sec-in-04',
    codigo: 'IN-04',
    titulo: 'O Veneno do Jardim',
    categoria: 'investigacao',
    abre: 4,
    ate: 6,
    // só Rota A, depois da primeira sessão do Conselho (é Alaric quem pede)
    condicao: { rota: 'A', vista: 'c04-e4-council-session' },
    gancho: 'Um delegado menor caiu no chafariz do paço com a taça na mão. Alaric quer uma testemunha neutra antes que a próxima sessão vire acusação.',
    conclusao: 'sec-in04-copeira',
  },
  {
    id: 'sec-na-01',
    codigo: 'NA-01',
    titulo: 'A Noiva do Barqueiro',
    categoria: 'narrativa',
    abre: 4,
    ate: 6,
    condicao: ROTA_ESCOLHIDA,
    gancho: 'Na Bacia de Elaris há um casamento no rio, e a noiva não desce da barca. O sino já tocou três vezes.',
    conclusao: 'sec-na01-familia',
  },
  {
    id: 'sec-na-04',
    codigo: 'NA-04',
    titulo: 'A Herdeira do Moinho',
    categoria: 'narrativa',
    abre: 4,
    ate: 6,
    condicao: ROTA_ESCOLHIDA,
    gancho: 'Em Trigalva, o moinho do velho Haske está parado. Os dois filhos dele não se entendem sobre quem fica com as mós.',
    conclusao: 'sec-na04-mesa',
  },
  {
    id: 'sec-pe-07',
    codigo: 'PE-07',
    titulo: 'O Nome que Quero Ter',
    categoria: 'personagem',
    abre: 4,
    ate: 11,
    // Rhys ≥ 8 e vivo, depois de conhecê-lo (Cap. V nas duas rotas); na Rota B ele é o doente da cura: só até o Cap. VI
    condicao: { vivo: 'rhys', relacao: { npc: 'rhys', minimo: 8 }, ou: [{ rota: 'A', vista: 'c05-a-open' }, { rota: 'B', vista: 'c05-b-rhys', capitulo: { maximo: 6 } }] },
    gancho: 'Na taverna do Vau, em Salgueira, um menestrel canta a balada do Velho Cobre, o urso do Vau, e pergunta quem fará o próximo verso. Rhys ficou de pé.',
    conclusao: 'sec-pe07-toca',
  },
  // Lote S3. PE-09 e PE-11 acontecem "durante o Conselho" (os documentos o põem nos Caps. IV–VI); no jogo, o Conselho é
  // no Cap. IV, então as duas abrem ali, depois do encontro com Lysenne (PE-09) e com Orlan (PE-11). Proposta.
  {
    id: 'sec-pe-09',
    codigo: 'PE-09',
    titulo: 'As Cartas Devolvidas',
    categoria: 'personagem',
    abre: 4,
    ate: 6,
    condicao: { rota: 'A', vista: 'c04-e4-garden', ou: [{ flag: { id: 'lysenne_bond' } }, { relacao: { npc: 'lysenne', minimo: 10 } }] },
    gancho: 'Evelyne quer que alguém leve uma carta à irmã. "Não é uma ordem", ela disse. "E não leia."',
    conclusao: 'sec-pe09-evelyne',
  },
  {
    id: 'sec-pe-11',
    codigo: 'PE-11',
    titulo: 'O Dia que Sangrou, de Perto',
    categoria: 'personagem',
    abre: 4,
    ate: 9,
    condicao: { rota: 'A', vista: 'c04-e4-orlan', vivo: 'orlan', relacao: { npc: 'orlan', minimo: 8 } },
    gancho: 'Orlan Mereth, o velho arquimago, quer mostrar a alguém um campo a um dia de Eldervar. "Ninguém quer ouvir um velho."',
    conclusao: 'sec-pe11-colina',
  },
  {
    id: 'sec-in-03',
    codigo: 'IN-03',
    titulo: 'O Escriturário de Eldraven',
    categoria: 'investigacao',
    abre: 5,
    ate: 8,
    condicao: { relacao: { npc: 'piers', minimo: 10 } },
    gancho: 'Em Eldraven, mataram um escriturário que contava grão para os depósitos imperiais. Piers Tallowmere quer saber por quê.',
    conclusao: 'sec-in03-livro',
  },
  {
    id: 'sec-in-01',
    codigo: 'IN-01',
    titulo: 'O Desaparecido de Namar',
    categoria: 'investigacao',
    abre: 6,
    ate: 7,
    // onde o Guardião entra em Namar: Rota B, ou Rota A com Edran levado a Namar (dobradiça 2A)
    condicao: { ou: [{ rota: 'B' }, { rota: 'A', ou: [{ flag: { id: 'dobradica_2a', igual: 'namar' } }, { flag: { id: 'dobradica_2a', igual: 'todos' } }] }] },
    gancho: 'Um pescador de lanternas de Namar sumiu há três noites. Deixou a lanterna acesa, a rede molhada e a mulher à espera.',
    conclusao: 'sec-in01-limite',
  },
  {
    id: 'sec-pe-13',
    codigo: 'PE-13',
    titulo: 'O Mago do Poço',
    categoria: 'personagem',
    abre: 6,
    ate: 8,
    // antes de Cassian chegar a Salgueira (Cap. VIII, dia 4); Tobias se apresenta aqui, se o Guardião ainda não o conhece
    condicao: { vivo: 'tobias', relacao: { npc: 'tobias', minimo: 10 }, naoVista: 'c08-cassian' },
    gancho: 'Alguém se esconde num sótão atrás do poço de Salgueira e deixou um bilhete na sua porta: "Preciso de ajuda para entrar e sair de um lugar. Sem magia."',
    conclusao: 'sec-pe13-poco',
  },
  // ---------------------------------------------------------------- lote S4
  // O plano abre estas no Cap. VII, mas no jogo o Cap. VII inteiro é na serra: abrem com o regresso a Salgueira
  // (Cap. VIII, dia 1), e a janela fica a do plano (proposta, a confirmar).
  {
    id: 'sec-pe-02',
    codigo: 'PE-02',
    titulo: 'A Cadeira Vazia',
    categoria: 'personagem',
    abre: 8,
    ate: 9,
    // "perdida se o Guardião a magoou antes": Maren abaixo de 10 (proposta, no lugar de "≥ 8 e < 10 ao fim do VII")
    condicao: { vista: 'c08-regresso', vivo: 'godric', relacao: { npc: 'maren', minimo: 10 } },
    gancho: 'Maren põe a mesa para Godric toda noite. Pediu uma coisa: que o marido venha jantar, ou que ela possa parar de esperar.',
    conclusao: 'sec-pe02-jantar',
  },
  {
    id: 'sec-pe-03',
    codigo: 'PE-03',
    titulo: 'As Cartas de Loric',
    categoria: 'personagem',
    abre: 8,
    ate: 9,
    // Godric ≥ 20 é o limiar em que ele conta de Loric (Cap. VI)
    condicao: { rota: 'A', vista: 'c08-regresso', vivo: 'godric', relacao: { npc: 'godric', minimo: 20 } },
    gancho: 'Godric guarda uma caixa fechada do pai, Loric, há décadas. Pediu que você esteja presente quando ele a abrir.',
    conclusao: 'sec-pe03-cartas',
  },
  {
    id: 'sec-pe-05',
    codigo: 'PE-05',
    titulo: 'A Irmã Sem Túmulo',
    categoria: 'personagem',
    abre: 8,
    ate: 9,
    condicao: { vista: 'c08-regresso', vivo: 'vesemir', relacao: { npc: 'vesemir', minimo: 20 } },
    gancho: 'Vesemir quer saber onde a irmã foi enterrada. "Não preciso que você fale. Preciso de alguém que veja."',
    conclusao: 'sec-pe05-campo',
  },
  {
    id: 'sec-pe-06',
    codigo: 'PE-06',
    titulo: 'Quem Conhece o Doente',
    categoria: 'personagem',
    abre: 8,
    ate: 8,
    // só antes do ritual da cura (Cap. VIII, dia 3)
    condicao: { rota: 'A', vista: 'c08-regresso', naoVista: 'c08-voz', relacao: { npc: 'nerys', minimo: 10 } },
    gancho: 'Nerys avisa que a voz da cura só segura quem conhece o doente. "O que Edran faz quando acha que ninguém está olhando?"',
    conclusao: 'sec-pe06-nerys',
  },
  {
    id: 'sec-pe-08',
    codigo: 'PE-08',
    titulo: 'O Santuário de Dunstan',
    categoria: 'personagem',
    abre: 8,
    ate: 9,
    condicao: { vista: 'c08-regresso', vivo: 'dunstan', relacao: { npc: 'dunstan', minimo: 10 } },
    gancho: 'Dunstan quer reerguer o telhado do santuário do Sol, na Estação, e pediu uma mão.',
    conclusao: 'sec-pe08-visitante',
  },
  {
    id: 'sec-in-08',
    codigo: 'IN-08',
    titulo: 'O Mapa Adulterado',
    categoria: 'investigacao',
    abre: 8,
    ate: 8,
    condicao: { vista: 'c08-regresso' },
    gancho: 'Um cartógrafo de Eldraven estranha o próprio trabalho: "Meu mapa mudou. Eu não o mudei."',
    conclusao: 'sec-in08-prensa',
  },
  // lote S5: as da Bacia de Elaris (SECUNDARIAS_PLANO.md: abrem no Cap. VII; aqui, no regresso da serra, como as do S4)
  {
    id: 'sec-ex-03',
    codigo: 'EX-03',
    titulo: 'O Cemitério de Navios',
    categoria: 'exploracao',
    abre: 8,
    ate: 9,
    condicao: { vista: 'c08-regresso' },
    gancho: 'Na margem leste da Bacia de Elaris, cascos de navio que ninguém tira: "O rio foi embora e os navios ficaram."',
    conclusao: 'sec-ex03-proa',
  },
  {
    id: 'sec-hc-03',
    codigo: 'HC-03',
    titulo: 'O Siluro de Elaris',
    categoria: 'contrato',
    abre: 8,
    ate: 9,
    condicao: { vista: 'c08-regresso', vivo: 'odo' },
    gancho: 'Contrato do barqueiro Odo: um peixe do tamanho de uma balsa prende o cabo da travessia. Vinte coroas e uma travessia grátis.',
    conclusao: 'sec-hc03-noite',
  },
  {
    id: 'sec-na-09',
    codigo: 'NA-09',
    titulo: 'O Jogo de Dados com a Morte',
    categoria: 'narrativa',
    abre: 8,
    ate: 9,
    condicao: { vista: 'c08-regresso', vivo: 'odo', relacao: { npc: 'odo', minimo: 14 } },
    gancho: 'O primo de Odo apostou três anos de vida num jogo de dados, no cais, na noite sem lua. Agora definha.',
    conclusao: 'sec-na09-cais',
  },
  {
    id: 'sec-pe-14',
    codigo: 'PE-14',
    titulo: 'O Hospital Sem Nomes',
    categoria: 'personagem',
    abre: 8,
    ate: 9,
    condicao: { vista: 'c08-regresso', vivo: 'aurelian', relacao: { npc: 'aurelian', minimo: 15 } },
    gancho: 'Aurelian Vael tem onze mortos sem nome no hospital de Elaris: "Nunca enterrei um que não tivesse."',
    conclusao: 'sec-pe14-chamada',
  },
  {
    id: 'sec-in-02',
    codigo: 'IN-02',
    titulo: 'Os Condenados que Sumiram',
    categoria: 'investigacao',
    abre: 8,
    ate: 9,
    condicao: { vista: 'c08-regresso' },
    gancho: 'Três condenados sumiram de uma cela trancada em Elaris, na véspera da pira. O prefeito quer saber "se foi fuga, suborno ou milagre".',
    conclusao: 'sec-in02-livro',
  },
  // lote S6: as outras missões que o plano abre no Cap. VII, também no regresso da serra (Caps. VIII e IX)
  {
    id: 'sec-ex-02',
    codigo: 'EX-02',
    titulo: 'A Gruta das Lanternas',
    categoria: 'exploracao',
    abre: 8,
    ate: 9,
    condicao: { vista: 'c08-regresso', vivo: 'bram', relacao: { npc: 'bram', minimo: 12 } },
    gancho: 'Bram conta de uma gruta na margem do lago que só aparece na maré mais baixa do ano: "Tem lanternas lá dentro que ninguém acendeu."',
    conclusao: 'sec-ex02-gruta',
  },
  {
    id: 'sec-ex-04',
    codigo: 'EX-04',
    titulo: 'Os Marcos de Arvend',
    categoria: 'exploracao',
    abre: 8,
    ate: 9,
    condicao: { vista: 'c08-regresso' },
    gancho: 'Nas Planícies de Arvend, pedras velhas que os lavradores contornam com o arado há gerações. Ninguém sabe quem as pôs ali.',
    conclusao: 'sec-ex04-marcos',
  },
  {
    id: 'sec-ex-05',
    codigo: 'EX-05',
    titulo: 'A Capela Selada',
    categoria: 'exploracao',
    abre: 8,
    ate: 9,
    condicao: { vista: 'c08-regresso', ou: [{ vivo: 'nerys' }, { vivo: 'godric' }] },
    gancho: 'Num vale perto de Trigalva, uma capela com a porta selada a chumbo. Os pastores não deixam as ovelhas pastarem perto.',
    conclusao: 'sec-ex05-capela',
  },
  {
    id: 'sec-hc-02',
    codigo: 'HC-02',
    titulo: 'A Matilha Muda',
    categoria: 'contrato',
    abre: 8,
    ate: 9,
    condicao: { vista: 'c08-regresso' },
    gancho: 'Um pastor de Trigalva oferece trinta coroas: lobos levam as ovelhas, uma por noite, e não uivam.',
    conclusao: 'sec-hc02-noite',
  },
  {
    id: 'sec-in-05',
    codigo: 'IN-05',
    titulo: 'A Aldeia que Parou de Falar',
    categoria: 'investigacao',
    abre: 8,
    ate: 9,
    condicao: { vista: 'c08-regresso' },
    gancho: 'Um carroceiro em Trigalva jura que a aldeia ao norte "parou de falar": quarenta pessoas, de pé, viradas para o norte.',
    conclusao: 'sec-in05-noite',
  },
  {
    id: 'sec-na-06',
    codigo: 'NA-06',
    titulo: 'O Julgamento do Cão',
    categoria: 'narrativa',
    abre: 8,
    ate: 9,
    condicao: { vista: 'c08-regresso' },
    gancho: 'A praça de Trigalva vai julgar um cão acusado de matar ovelhas. Querem um juiz de fora, e o único forasteiro é você.',
    conclusao: 'sec-na06-julgamento',
  },
  {
    id: 'sec-na-07',
    codigo: 'NA-07',
    titulo: 'A Última Colheita',
    categoria: 'narrativa',
    abre: 8,
    ate: 9,
    condicao: { vista: 'c08-regresso' },
    gancho: 'Nas Planícies de Arvend, perto de Reth, um lavrador de sessenta anos colhe sozinho dois campos de trigo, com oito foices penduradas no galpão.',
    conclusao: 'sec-na07-poente',
  },
];

export const MISSOES_SECUNDARIAS_MAP: Readonly<Record<string, MissaoSecundaria>> = Object.fromEntries(MISSOES_SECUNDARIAS.map((m) => [m.id, m]));

/** Os verbetes do Diário (lore). Textos de proposta, sem revelar o que o cânone guarda em segredo. */
export const VERBETES_DA_HISTORIA: readonly Verbete[] = [
  {
    id: 'observatorio',
    titulo: 'O Observatório da Era de Ouro',
    texto:
      'Uma torre de pedra mais velha que a Era de Prata, esquecida na Floresta de Velária. No alto, uma luneta de latão voltada para o céu do norte e um disco entalhado com doze folhas ao redor de uma árvore. Uma das folhas foi riscada com um prego. Quem a construiu não estudava as estrelas: vigiava alguma coisa. A última linha do caderno do vigia diz: "O céu parou de responder. Continuo a olhar."',
  },
  {
    id: 'javali',
    titulo: 'O Javali de Três Sombras',
    texto:
      'O contrato falava de um javali gigante que pisava as hortas da Estrada do Sul ao anoitecer. Eram três sombras porque eram três: uma javalina e dois leitões, presos entre uma cerca nova e o caminho que os bichos usavam há anos. A trilha deles seguia para o norte, como a de todos os outros.',
  },
  {
    id: 'noivas-do-rio',
    titulo: 'As noivas do rio',
    texto:
      'Na Bacia de Elaris, algumas famílias casam as filhas a bordo, e a noiva promete nunca mais pisar a margem. Dizem que o rio cobra de quem volta para a terra. Os barqueiros mais velhos contam as cheias pelo nome das mulheres que levaram; os mais novos dizem que a cheia leva quem está perto dela, noiva ou não.',
  },
  {
    id: 'velho-cobre',
    titulo: 'A balada do Velho Cobre',
    texto:
      'O Velho Cobre era o urso do Vau de Salgueira, de pelo avermelhado, que roubava colmeias e assustava os moleiros havia mais de vinte anos. A balada cresce um verso a cada geração: cada caçador que o enfrentou ganhou o seu. O último verso depende de quem conta.',
  },
  {
    id: 'tres-estacas',
    titulo: 'A Colina das Três Estacas',
    texto:
      'Uma colina rala a um dia de Eldervar, onde Orlan Mereth jura ter visto, aos vinte anos, os demônios do Dia que Sangrou recuarem para dentro da terra "como quem tem endereço". Meio metro abaixo do capim há vidro negro em forma de anel. Ninguém sabe o que mais ficou lá embaixo.',
  },
  {
    id: 'rio-que-foi-embora',
    titulo: 'O Rio que Foi Embora',
    texto:
      'Antes do Dia que Sangrou, o rio da Bacia de Elaris era largo o bastante para navios de mastro. Depois, recuou "como quem tem medo", e os cascos ficaram na lama da margem leste, onde ainda estão. Os pescadores não tiram madeira deles. Dizem que dá azar, e que um barco ainda espera a maré voltar.',
  },
  {
    id: 'gruta-das-lanternas',
    titulo: 'A Gruta das Lanternas',
    texto:
      'Uma gruta na margem dos Charcos de Namar que só a maré mais baixa do ano descobre. Lá dentro, lanternas que acendem quando alguém diz um nome que não é o seu, e paredes cobertas de nomes do Dia que Sangrou. Uma lanterna tem a etiqueta em branco: "para quem o lago ainda não trouxe".',
  },
  {
    id: 'marcos-de-arvend',
    titulo: 'Os Marcos de Arvend',
    texto:
      'Pedras de marco espalhadas pelas Planícies de Arvend, com datas da Era de Prata e um símbolo que se repete: um olho aberto sobre uma raiz. Uma delas tem uma marca de garra funda demais para qualquer bicho de hoje. Postas em fila, apontam todas para o norte.',
  },
  {
    id: 'capela-selada',
    titulo: 'A Capela Selada',
    texto:
      'Uma capela num vale perto de Trigalva, selada a chumbo por fora, com o sol de três raios de uma ordem que perdeu uma disputa antiga e desapareceu. No mural, três sóis; um deles foi raspado por quem estava do lado de dentro. Ninguém sabe o que ele mostrava.',
  },
  {
    id: 'matilha-muda',
    titulo: 'A Matilha Muda',
    texto:
      'Uma matilha de lobos que não uiva e não come o que leva. Os rastros vão em linha reta, sem farejar. As ovelhas somem uma por noite e aparecem, vivas, longe do redil, sempre do lado norte.',
  },
  {
    id: 'siluro',
    titulo: 'O Siluro de Elaris',
    texto:
      'O maior peixe da Bacia: uma fêmea velha, cega de um olho, do tamanho de uma balsa. Desova entre as raízes do cais desde antes de Odo nascer. Com o rio mais raso e o fundo coberto pelos cascos antigos, as raízes do cais são o último lugar fundo do trecho.',
  },
];

export const VERBETES_DA_HISTORIA_MAP: Readonly<Record<string, Verbete>> = Object.fromEntries(VERBETES_DA_HISTORIA.map((v) => [v.id, v]));
