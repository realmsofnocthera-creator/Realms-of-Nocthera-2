import type { Localidade, RegiaoDoContinente } from './tipos';

/**
 * O mapa do modo História: o continente (Vhaldoria, `CANONE.md` seção 3) com as regiões, e dentro de cada região
 * as localidades (`CANONE.md` seção 5). Cada localidade tem uma ilustração com pontos de interesse: tocar num ponto
 * abre a cena disponível ali ou, sem cena, mostra uma observação curta.
 * Posições em % da ilustração. A arte é provisória (desenhada por código) até chegar a final.
 */

export const REGIOES_DO_CONTINENTE: readonly RegiaoDoContinente[] = [
  {
    id: 'sul',
    nome: 'O Sul',
    governo: 'Reinos meridionais · capital Eldervar (rei Alaric Veyrond)',
    descricao: 'Costa de falésias, a grande floresta de Velária a oeste, planícies no centro e pântanos ao leste. Os animais estão migrando para o norte, e ninguém sabe por quê.',
  },
  {
    id: 'valdren',
    nome: 'Grande Império de Valdren',
    governo: 'Império do Norte · imperador Severan Dravik',
    descricao: 'O Norte que quer unificar Vhaldoria sob um só centro.',
    aberta: { capitulo: { minimo: 99 } },
    trancada: 'A história ainda não leva você ao Norte.',
  },
  {
    id: 'nocthera',
    nome: 'Ducado de Nocthera',
    governo: 'Ducado · duquesa Evelyne Duskryn',
    descricao: 'Onde a magia faz parte do cotidiano de quase toda a gente.',
    aberta: { capitulo: { minimo: 99 } },
    trancada: 'A história ainda não leva você a Nocthera.',
  },
  {
    id: 'nythara',
    nome: 'Pântano de Nythara',
    governo: 'As Morvárias · três anciãs que ninguém vê há anos',
    descricao: 'Um véu de brumas e lanternas. Os Charcos de Namar, no sul, também são de Nythara.',
    aberta: { capitulo: { minimo: 99 } },
    trancada: 'A história ainda não leva você a Nythara.',
  },
  {
    id: 'ilhas',
    nome: 'Ilhas do Sol Negro',
    governo: 'Ilhas · Ingvar Skarholt',
    descricao: 'Fiéis ao Sol Resplandecente e perigosas para quem usa magia.',
    aberta: { capitulo: { minimo: 99 } },
    trancada: 'A história ainda não leva você às Ilhas.',
  },
];

export const LOCALIDADES_DA_HISTORIA: readonly Localidade[] = [
  {
    id: 'estacao-velaria',
    regiao: 'sul',
    nome: 'Estação Ecológica de Velária',
    tipo: 'estacao',
    descricao: 'O posto de pesquisa no coração da floresta. Desde a morte da cria, ninguém fala alto aqui dentro.',
    x: 32,
    y: 27,
    fundo: 'estacao',
    conhecida: {},
    pontos: [
      { id: 'portao-da-estacao', rotulo: 'Portão da estação', tipo: 'porta', x: 50, y: 78, observacao: 'O portão range como sempre. Lá fora, a floresta está quieta demais.' },
      { id: 'sala-de-godric', rotulo: 'Sala de Godric', tipo: 'porta', x: 22, y: 44, observacao: 'Mapas, relatórios e uma xícara de chá frio. Godric quase não sai daqui.', variantes: [{ condicao: { capitulo: { minimo: 12 } }, observacao: 'A xícara continua na mesa, com o chá seco no fundo. Faz dias que Godric não passa por aqui.' }] },
      { id: 'mesa-da-equipe', rotulo: 'Mesa da equipe', tipo: 'lugar', x: 50, y: 52, observacao: 'Canecas, amostras rotuladas e o cheiro de lamparina. Alguém deixou um mapa da floresta aberto.' },
      // Cap. IX: Thalvar vem a pé desde a serra
      { id: 'thalvar-na-estacao', rotulo: 'Thalvar', tipo: 'pessoa', x: 66, y: 74, condicao: { capitulo: { minimo: 9 } } },
      { id: 'sala-da-cria', rotulo: 'Sala da cria', tipo: 'porta', x: 78, y: 40, observacao: 'A porta fica trancada. Do outro lado, o corpo ressecado da cria, preservado por Vesemir.' },
      { id: 'quadro-de-avisos', rotulo: 'Quadro de avisos', tipo: 'objeto', x: 64, y: 30, observacao: 'Escala de vigias, uma lista de animais avistados fora do território e, embaixo, a letra de Wren: "os pássaros pararam".', variantes: [{ condicao: { capitulo: { minimo: 8 } }, observacao: 'A escala de vigias foi riscada e refeita tantas vezes que o papel rasgou. A letra de Wren continua embaixo: "os pássaros pararam". Ninguém apagou.' }] },
      // Cap. V (Rota A): a volta à Estação
      { id: 'patio-da-estacao', rotulo: 'Pátio', tipo: 'lugar', x: 32, y: 70, condicao: { rota: 'A', capitulo: { minimo: 5 } }, observacao: 'O pátio está cheio de gente de fora. Dunstan conta as barracas como quem conta goteiras.' },
      // PE-03: o quarto dos fundos, com a caixa de Loric; PE-08: o santuário do Sol que Dunstan reforma (só com cena)
      { id: 'quarto-de-godric', rotulo: 'Quarto dos fundos', tipo: 'porta', x: 8, y: 22 },
      { id: 'santuario-do-sol', rotulo: 'Santuário do Sol', tipo: 'lugar', x: 86, y: 64 },
    ],
  },
  {
    id: 'acampamento-velaria',
    regiao: 'sul',
    nome: 'Acampamento da Estação',
    tipo: 'acampamento',
    descricao: 'Barracas, carroças e uma fogueira na borda da clareira. É daqui que se parte.',
    x: 40,
    y: 52,
    fundo: 'acampamento',
    variantes: [{ condicao: { capitulo: { minimo: 8 } }, descricao: 'As barracas foram desmontadas uma a uma. Sobrou a fogueira, que alguém ainda acende à noite.' }],
    aberta: { vista: 'c04-e4-report' },
    trancada: 'O acampamento está sendo montado para a viagem. Termine o relatório com Godric antes.',
    pontos: [
      { id: 'fogueira', rotulo: 'Fogueira', tipo: 'lugar', x: 50, y: 60, observacao: 'A lenha estala. Alguém deixou uma caneca de caldo esfriando na pedra.' },
      { id: 'carroca-de-viagem', rotulo: 'Carroça de viagem', tipo: 'objeto', x: 24, y: 48, observacao: 'Caixas de amostras, o relatório lacrado e cobertores. Tudo pronto para Eldervar.', variantes: [{ condicao: { capitulo: { minimo: 5 } }, observacao: 'A carroça está encostada, com lama seca até o eixo. Ninguém sabe dizer quando ela vai partir de novo.' }] },
      { id: 'edran-na-cerca', rotulo: 'Edran', tipo: 'pessoa', x: 78, y: 52, condicao: { rota: 'A' } },
      { id: 'godric-e-vesemir', rotulo: 'Godric e Vesemir', tipo: 'pessoa', x: 76, y: 50, condicao: { rota: 'B' } },
    ],
  },
  {
    id: 'floresta-velaria',
    regiao: 'sul',
    nome: 'Floresta de Velária',
    tipo: 'floresta',
    descricao: 'A grande floresta do oeste. Os rastros começaram aqui.',
    x: 10,
    y: 52,
    fundo: 'floresta',
    pontos: [
      { id: 'arvore-marcada', rotulo: 'Árvore marcada', tipo: 'objeto', x: 26, y: 40, observacao: 'Riscos fundos na casca, altos demais para qualquer urso. A seiva escorreu e secou escura.', variantes: [{ condicao: { capitulo: { minimo: 8 } }, observacao: 'A casca começou a fechar sobre os riscos. De perto, ainda dá para pôr os dedos dentro deles.' }] },
      { id: 'trilha-dos-herbivoros', rotulo: 'Trilha dos herbívoros', tipo: 'lugar', x: 58, y: 64, observacao: 'Cascos, todos na mesma direção: norte. Nenhuma pegada voltando.' },
      { id: 'clareira-da-cria', rotulo: 'Clareira da cria', tipo: 'lugar', x: 76, y: 36, observacao: 'O lugar onde a adulta morreu protegendo a cria. A grama ainda não voltou a crescer.', variantes: [{ condicao: { capitulo: { minimo: 8 } }, observacao: 'A grama voltou, rala, num círculo. Ninguém pisa no meio.' }] },
      // Rota A: o que Edran faz sozinho (só aparece quando há cena)
      { id: 'rastro-de-edran', rotulo: 'Enquanto isso…', tipo: 'pessoa', x: 40, y: 70, condicao: { rota: 'A' } },
      // Rota B: o acampamento com Edran
      // Cap. V (Rota A): onde Edran se amarrou
      { id: 'carvalho-de-edran', rotulo: 'Carvalho velho', tipo: 'objeto', x: 50, y: 22, condicao: { rota: 'A', vista: 'c05-a-estacao' }, observacao: 'Os pedaços da corda ainda estão ao pé do tronco. Ninguém teve coragem de recolher.' },
      // EX-01: a torre da Era de Ouro (só aparece com cena; a missão abre no Cap. IV e fecha no X)
      { id: 'torre-esquecida', rotulo: 'Torre na hera', tipo: 'lugar', x: 16, y: 26 },
      // PE-07: a toca do Velho Cobre, rio acima do Vau de Salgueira (só aparece com cena)
      { id: 'toca-do-velho-cobre', rotulo: 'Toca no barranco', tipo: 'lugar', x: 90, y: 46 },
      { id: 'fogueira-de-edran', rotulo: 'Fogueira de Edran', tipo: 'lugar', x: 84, y: 70, condicao: { rota: 'B', vista: 'c04-b-unexamined' }, observacao: 'Cinzas frias e um círculo de pedras. Edran apaga sempre o fogo antes de dormir.' },
    ],
  },
  {
    id: 'salgueira',
    regiao: 'sul',
    nome: 'Salgueira',
    tipo: 'vila',
    descricao: 'O povoado mais próximo da estação. A família de Godric mora aqui.',
    x: 58,
    y: 66,
    fundo: 'vila',
    variantes: [{ condicao: { vista: 'c10-brasa' }, descricao: 'O que sobrou do povoado depois do Dia da Brasa. Quem ficou dorme nas casas que ainda têm teto.', fundo: 'cinzas' }],
    aberta: { ou: [{ rota: 'B', vista: 'c04-b-godric-vesemir' }, { rota: 'A', vista: 'c05-a-rastro' }] },
    trancada: 'O caminho por Salgueira ainda não se abriu para você.',
    pontos: [
      { id: 'casa-dos-hawkins', rotulo: 'Casa dos Hawkins', tipo: 'porta', x: 26, y: 50, observacao: 'Cheiro de pão. No parapeito da janela, o caderno de Wren, aberto numa página cheia de setas.', variantes: [{ condicao: { vista: 'c10-brasa', morto: 'wren' }, observacao: 'A porta está aberta e ninguém a fecha. O caderno de Wren não está mais no parapeito.' }, { condicao: { vista: 'c10-brasa' }, observacao: 'Meia casa ficou de pé. Alguém pregou tábuas na janela onde ficava o caderno de Wren.' }] },
      { id: 'escola-de-maren', rotulo: 'Escola', tipo: 'lugar', x: 70, y: 48, observacao: 'Uma sala só, bancos de madeira e um quadro com a lição de ontem: os nomes dos pássaros da região.', variantes: [{ condicao: { vista: 'c10-brasa' }, observacao: 'O telhado caiu sobre os bancos. No quadro, ainda se lê metade do nome de um pássaro.' }] },
      { id: 'poco-da-vila', rotulo: 'Poço', tipo: 'objeto', x: 50, y: 74, observacao: 'A água está mais baixa do que deveria nesta época. Ninguém comenta.', variantes: [{ condicao: { vista: 'c10-brasa' }, observacao: 'Baldes enfileirados na boca do poço, pretos de fuligem. A água acabou antes do fogo.' }] },
      // Cap. V (Rota A): a caravana do Curador e a tenda onde Edran fica
      { id: 'caravana-do-curador', rotulo: 'Caravana do Curador', tipo: 'pessoa', x: 46, y: 26, condicao: { rota: 'A', capitulo: { minimo: 5 } }, observacao: 'Tendas brancas, cheiro de incenso e de febre. Os aldeões esperam em fila, em silêncio.', variantes: [{ condicao: { capitulo: { minimo: 10 } }, rotulo: 'Onde ficava a caravana', observacao: 'As tendas brancas não estão mais aqui. Ficaram as marcas das estacas no chão batido.' }] },
      { id: 'leito-de-edran', rotulo: 'Edran', tipo: 'pessoa', x: 84, y: 72, condicao: { rota: 'A', vista: 'c05-a-aurelian' } },
      // NA-02: o campanário sem badalo (só aparece com cena)
      { id: 'campanario', rotulo: 'Campanário', tipo: 'lugar', x: 88, y: 30 },
      // PE-13: o sótão atrás do poço, onde Tobias se esconde, e o caminho de Brejo-Alto (só aparecem com cena)
      { id: 'sotao-atras-do-poco', rotulo: 'Sótão atrás do poço', tipo: 'porta', x: 36, y: 62 },
      { id: 'caminho-de-brejo-alto', rotulo: 'Brejo-Alto', tipo: 'lugar', x: 62, y: 90 },
      // PE-02: a cozinha dos Hawkins, com a cadeira de Godric; PE-06: a casa da viúva (só aparecem com cena)
      { id: 'cozinha-dos-hawkins', rotulo: 'Cozinha dos Hawkins', tipo: 'porta', x: 74, y: 78 },
      { id: 'casa-da-viuva', rotulo: 'Casa da viúva', tipo: 'porta', x: 88, y: 62 },
      // PE-07: a taverna do Vau, onde o menestrel canta o Velho Cobre (só aparece com cena)
      { id: 'taverna-do-vau', rotulo: 'Taverna do Vau', tipo: 'porta', x: 10, y: 34 },
      // Cap. VIII: a praça, onde Cassian chega e a festa acontece
      // lote S7 (só aparecem com cena): o palco da companhia (NA-08), o cavalete da pintora (NA-05), o morro do lampião e
      // a Pedra da Coruja (PE-01)
      { id: 'palco-da-companhia', rotulo: 'Palco de carroça', tipo: 'lugar', x: 42, y: 90 },
      { id: 'cavalete-da-pintora', rotulo: 'Cavalete', tipo: 'objeto', x: 90, y: 62 },
      { id: 'morro-do-lampiao', rotulo: 'Morro do lampião', tipo: 'lugar', x: 62, y: 12, condicao: { capitulo: { minimo: 8 } }, observacao: 'Um lampião velho num poste torto, no alto do morro. Alguém ainda sobe para acendê-lo toda noite.', variantes: [{ condicao: { vista: 'c10-brasa' }, observacao: 'O poste torto aguentou o fogo. Desde o Dia da Brasa, o lampião fica aceso também de dia.' }] },
      { id: 'pedra-da-coruja', rotulo: 'Pedra da Coruja', tipo: 'lugar', x: 22, y: 14 },
      // IN-09 (lote S8): as ruas queimadas, depois do Dia da Brasa (só aparece com cena)
      { id: 'ruas-queimadas', rotulo: 'Ruas queimadas', tipo: 'lugar', x: 82, y: 82 },
      { id: 'praca-de-salgueira', rotulo: 'Praça', tipo: 'lugar', x: 22, y: 80, condicao: { capitulo: { minimo: 8 } }, observacao: 'O salgueiro velho, o banco de pedra e o chão batido. Daqui se ouve a vila inteira.' },
    ],
  },
  {
    id: 'estrada-de-eldervar',
    regiao: 'sul',
    nome: 'Estrada para Eldervar',
    tipo: 'estrada',
    descricao: 'A estrada que sai da floresta e cruza as planícies até a capital. Alguns dias de carroça.',
    x: 44,
    y: 80,
    fundo: 'estrada',
    visivel: { rota: 'A' },
    aberta: { vista: 'c04-e4-departure' },
    trancada: 'A comitiva ainda não partiu.',
    pontos: [
      { id: 'fogueira-da-estrada', rotulo: 'Fogueira da estrada', tipo: 'lugar', x: 46, y: 68, observacao: 'Um círculo de pedras na beira da estrada. Viajantes param sempre no mesmo lugar.' },
      { id: 'marco-da-estrada', rotulo: 'Marco de pedra', tipo: 'objeto', x: 78, y: 56, observacao: '"Eldervar, 3 dias." Alguém riscou o 3 e escreveu 2 por cima.', variantes: [{ condicao: { capitulo: { minimo: 11 } }, observacao: '"Eldervar, 2 dias." Por baixo, a giz e com letra apressada: "fechada".' }] },
      // Cap. V: o cavaleiro que trouxe a carta
      { id: 'rhys-na-estrada', rotulo: 'Rhys', tipo: 'pessoa', x: 20, y: 60, condicao: { capitulo: { minimo: 5 } } },
      // PE-11 (só Rota A): a Colina das Três Estacas, a um dia de Eldervar (só aparece com cena)
      { id: 'colina-das-tres-estacas', rotulo: 'Colina das Três Estacas', tipo: 'lugar', x: 66, y: 28 },
    ],
  },
  {
    id: 'eldervar',
    regiao: 'sul',
    nome: 'Eldervar',
    tipo: 'cidade',
    descricao: 'A capital do Sul, onde o rei Alaric convocou o Conselho das Coroas.',
    x: 72,
    y: 76,
    fundo: 'cidade',
    // Cap. XI: o cerco abre Eldervar nas duas rotas
    aberta: { ou: [{ rota: 'A', vista: 'c04-a-edran-alone' }, { capitulo: { minimo: 11 } }] },
    trancada: 'O Conselho das Coroas espera em Eldervar. A estrada ainda não se abriu para você.',
    // E6: na Rota B o Conselho já aconteceu no Cap. IV, sem você
    conhecida: {},
    variantes: [
      { condicao: { capitulo: { minimo: 11 } }, descricao: 'A capital do Sul, cercada. Do alto da muralha se contam as tendas do Império.' },
      { condicao: { rota: 'B' }, trancada: 'O Conselho já decidiu sem você. Eldervar fica longe do caminho do campo, por enquanto.' },
    ],
    pontos: [
      { id: 'portoes-de-eldervar', rotulo: 'Portões', tipo: 'porta', x: 50, y: 82, observacao: 'Guardas, carroças e estandartes dourados. A fila para entrar não acaba nunca.', variantes: [{ condicao: { capitulo: { minimo: 11 } }, observacao: 'Portões fechados e trancados com barras. Do lado de dentro, só soldados e quem não teve para onde fugir.' }] },
      { id: 'paco-real', rotulo: 'Paço real', tipo: 'porta', x: 62, y: 2 },
      { id: 'terraco-do-paco', rotulo: 'Terraço', tipo: 'lugar', x: 40, y: 10 },
      { id: 'aposentos-da-comitiva', rotulo: 'Aposentos da comitiva', tipo: 'porta', x: 18, y: 56, observacao: 'Os papéis de Godric ainda estão espalhados pela mesa.' },
      { id: 'salao-das-coroas', rotulo: 'Salão das Coroas', tipo: 'porta', x: 80, y: 26, observacao: 'A mesa redonda de pedra, vazia. Ninguém fica na cabeceira.' },
      { id: 'jardim-do-paco', rotulo: 'Jardim', tipo: 'lugar', x: 82, y: 58, observacao: 'Sebes, um muro baixo e uma árvore alta. Ninguém está sentado no muro agora.' },
      { id: 'galeria-do-paco', rotulo: 'Galeria', tipo: 'lugar', x: 20, y: 28 },
      { id: 'aposentos-do-rei', rotulo: 'Aposentos do rei', tipo: 'porta', x: 80, y: 6 },
      // PE-09 (só Rota A): os aposentos da delegação de Nocthera, onde Evelyne trabalha (só aparece com cena)
      { id: 'aposentos-de-nocthera', rotulo: 'Aposentos de Nocthera', tipo: 'porta', x: 8, y: 42, condicao: { rota: 'A' } },
      { id: 'patio-de-eldervar', rotulo: 'Pátio', tipo: 'lugar', x: 26, y: 78 },
      // IN-04 (só Rota A): o chafariz onde o secretário de Ingvar caiu (só aparece com cena)
      { id: 'chafariz-do-paco', rotulo: 'Chafariz', tipo: 'lugar', x: 90, y: 40, condicao: { rota: 'A' } },
      { id: 'acampamento-de-konrad', rotulo: 'Acampamento imperial', tipo: 'lugar', x: 84, y: 88, condicao: { capitulo: { minimo: 11 } }, observacao: 'Tendas cinzentas em fileiras retas, fora do alcance das flechas.' },
      { id: 'muralha-de-eldervar', rotulo: 'Muralha', tipo: 'lugar', x: 66, y: 68, condicao: { capitulo: { minimo: 11 } }, observacao: 'Pedra velha, remendada às pressas. Do adarve se vê o acampamento inteiro.' },
      // lote S9 (NA-11, só Rota A): a padaria da Rua do Forno, na véspera do cerco (só aparece com cena)
      { id: 'padaria-de-eldervar', rotulo: 'Padaria', tipo: 'porta', x: 12, y: 90, condicao: { rota: 'A', capitulo: { minimo: 11 } } },
    ],
  },
  {
    id: 'charcos-de-namar',
    regiao: 'sul',
    nome: 'Charcos de Namar',
    tipo: 'pantano',
    descricao: 'Os pântanos do sul, que pertencem a Nythara. Lanternas acesas sobre a água.',
    x: 80,
    y: 38,
    fundo: 'pantano',
    aberta: {
      ou: [
        { rota: 'B', vista: 'c04-b-night-edran' },
        // Cap. V, Rota A: só quem levou Edran (ou foi com todos) a Namar
        { rota: 'A', vista: 'c05-a-decisao', ou: [{ flag: { id: 'dobradica_2a', igual: 'namar' } }, { flag: { id: 'dobradica_2a', igual: 'todos' } }] },
        // Cap. VIII: a flor do lago, nas duas rotas
        { capitulo: { minimo: 8 } },
      ],
    },
    trancada: 'Os vigias de Namar não deixam ninguém passar.',
    pontos: [
      { id: 'posto-dos-vigias', rotulo: 'Posto dos vigias', tipo: 'porta', x: 20, y: 62, observacao: 'Lanças encostadas na parede e uma lanterna sempre acesa, mesmo de dia.' },
      { id: 'lanternas-do-lago', rotulo: 'Lanternas do lago', tipo: 'lugar', x: 56, y: 46, observacao: 'Bram troca o pavio de cada lanterna, uma por uma, sem pressa nenhuma.' },
      { id: 'casa-de-nerys', rotulo: 'Casa de Nerys', tipo: 'porta', x: 82, y: 64, observacao: 'Ervas secando na porta. Lá dentro, um cheiro de terra molhada e de remédio.' },
      { id: 'trilha-da-serra', rotulo: 'Trilha para o norte', tipo: 'lugar', x: 50, y: 18 },
      // IN-01: a casa do pescador de lanternas que sumiu (só aparece com cena)
      { id: 'casa-do-pescador', rotulo: 'Casa do pescador', tipo: 'porta', x: 80, y: 30 },
      // PE-06: a horta de Nerys, onde ela pede as três memórias (só aparece com cena)
      { id: 'horta-de-nerys', rotulo: 'Horta de Nerys', tipo: 'lugar', x: 60, y: 82 },
      // EX-02: a gruta que a maré baixa abre (só aparece com cena)
      { id: 'gruta-das-lanternas', rotulo: 'Gruta na margem', tipo: 'lugar', x: 30, y: 30 },
    ],
  },
  {
    id: 'serra-muda',
    regiao: 'sul',
    nome: 'Serra da Caverna Muda',
    tipo: 'caverna',
    descricao: 'A serra ao norte de Namar, sem um único pássaro. Numa fenda, a caverna onde nem o eco responde.',
    x: 62,
    y: 12,
    // os pontos seguem a arte em papel (14/12/2026): a fenda no alto, à direita
    fundo: 'serra',
    // Cap. V é da Rota B; a Rota A chega aqui no Cap. VI (convergência)
    visivel: { ou: [{ rota: 'B', vista: 'c04-b-end' }, { rota: 'A', capitulo: { minimo: 6 } }] },
    aberta: { ou: [{ rota: 'B', vista: 'c04-b-end' }, { rota: 'A', capitulo: { minimo: 6 } }] },
    trancada: 'A serra ainda está longe.',
    pontos: [
      { id: 'subida-da-serra', rotulo: 'Trilha da subida', tipo: 'lugar', x: 24, y: 76, observacao: 'Cinzas de fogueiras alheias e marcas de bota. A trilha não é mais só de vocês.' },
      { id: 'pedra-do-vigia', rotulo: 'Pedra do vigia', tipo: 'lugar', x: 26, y: 34, condicao: { rota: 'B' }, observacao: 'Uma pedra alta, boa para vigiar. Edran deixou ali um galho fincado: "aqui não se acende fogo".' },
      { id: 'boca-da-caverna', rotulo: 'Caverna Muda', tipo: 'porta', x: 83, y: 13, observacao: 'A fenda escura na rocha. Um passo para dentro e o mundo para de fazer barulho.' },
      { id: 'acampamento-da-serra', rotulo: 'Acampamento', tipo: 'lugar', x: 76, y: 48, condicao: { rota: 'B' }, observacao: 'Um círculo de pedras e as mantas dobradas. Daqui se vê a fenda.' },
      // Cap. VI: o acampamento do mandato aos pés da serra
      { id: 'tendas-do-mandato', rotulo: 'Acampamento do mandato', tipo: 'lugar', x: 56, y: 64, condicao: { capitulo: { minimo: 6 } }, observacao: 'Uma cidade de lona: barracas, fogueiras, cavalos, cães. Ninguém fala da caverna em voz alta.', variantes: [{ condicao: { capitulo: { minimo: 8 } }, rotulo: 'Acampamento vazio', observacao: 'Só os círculos de pedra das fogueiras e a terra pisada onde ficavam as barracas. O mandato desceu a serra.' }] },
      { id: 'tenda-de-edran', rotulo: 'Tenda de Edran', tipo: 'pessoa', x: 80, y: 70, condicao: { rota: 'A', vista: 'c06-a-viagem' } },
      // Cap. VII: a forja de Thalvar Kess, na borda do acampamento
      { id: 'forja-de-thalvar', rotulo: 'Forja do draconiano', tipo: 'pessoa', x: 84, y: 86, condicao: { capitulo: { minimo: 7 } }, observacao: 'O martelo bate num ritmo lento. Ninguém dos soldados chega perto da bigorna.', variantes: [{ condicao: { capitulo: { minimo: 9 } }, rotulo: 'Forja apagada', observacao: 'A bigorna ficou, fria. O draconiano levou só o martelo.' }] },
      { id: 'carroca-de-dunstan', rotulo: 'Carroça de Dunstan', tipo: 'objeto', x: 42, y: 86, condicao: { vista: 'c06-acampamento' }, observacao: 'Sacos de farinha, cordas, uma lona remendada. E migalhas de carvão de desenho.' },
    ],
  },
  {
    id: 'altos-de-kharven',
    regiao: 'sul',
    nome: 'Altos de Kharven',
    tipo: 'ruina',
    descricao: 'As terras elevadas do noroeste, onde nasce o rio.',
    x: 13,
    y: 12,
    fundo: 'costelas',
    // os pontos seguem a arte em papel (14/12/2026)
    // lote S9 (EX-06): os Altos abrem do Dia da Brasa ao fim do Cap. XII
    aberta: { capitulo: { minimo: 10, maximo: 12 }, vista: 'c10-cinzas' },
    trancada: 'Nada leva você às terras altas, por enquanto.',
    pontos: [
      { id: 'arco-de-costelas', rotulo: 'Arco de costelas', tipo: 'lugar', x: 54, y: 56, observacao: 'Costelas enormes saindo do capim, como os arcos de uma igreja sem teto. Fumaça de fogueira entre elas.' },
    ],
  },
  // ---- Cap. XII: o caminho ao norte (o ponto da estrada escolhida, o último acampamento e o Portão de Neve) ----
  {
    id: 'caminho-ao-norte',
    regiao: 'sul',
    nome: 'O Caminho ao Norte',
    tipo: 'estrada',
    descricao: 'As estradas que sobem para as Montanhas Geladas de Althor, até o Portão de Neve.',
    x: 86,
    y: 14,
    fundo: 'caminho',
    // os pontos seguem a arte em papel (14/12/2026)
    // no Cap. XIII a estrada dá lugar às Montanhas de Althor, no mesmo lugar do mapa
    visivel: { flag: { id: 'caminho' }, capitulo: { maximo: 12 } },
    pontos: [
      // só a estrada escolhida aparece
      { id: 'mesa-de-cassian', rotulo: 'Tenda de Cassian', tipo: 'pessoa', x: 34, y: 37, condicao: { flag: { id: 'caminho', igual: 'imperial' } } },
      { id: 'ninho-de-orruveth', rotulo: 'Ninho de Orruveth', tipo: 'pessoa', x: 34, y: 37, condicao: { flag: { id: 'caminho', igual: 'dragoes' } } },
      { id: 'veu-das-morvarias', rotulo: 'O véu de Nythara', tipo: 'lugar', x: 34, y: 37, condicao: { flag: { id: 'caminho', igual: 'pantano' } } },
      { id: 'caravana-de-vozes', rotulo: 'A caravana', tipo: 'lugar', x: 34, y: 37, condicao: { flag: { id: 'caminho', igual: 'aldeias' } } },
      { id: 'fogueira-dos-nomes', rotulo: 'Último acampamento', tipo: 'lugar', x: 61, y: 77 },
      // lote S10 (só aparecem com cena): a estrada alagada dos Charcos (HC-06), a caravana parada (IN-10) e a estalagem (NA-15)
      { id: 'estrada-alagada', rotulo: 'Estrada alagada', tipo: 'lugar', x: 16, y: 58 },
      { id: 'caravana-abandonada', rotulo: 'Caravana parada', tipo: 'objeto', x: 82, y: 45 },
      { id: 'estalagem-do-norte', rotulo: 'Estalagem', tipo: 'porta', x: 27, y: 3 },
      { id: 'portao-de-neve', rotulo: 'Portão de Neve', tipo: 'lugar', x: 86, y: 16, observacao: 'O desfiladeiro, branco e calado. Nas cristas, formas imóveis que não são pedras.' },
    ],
  },
  // ---- Cap. XIII: as Montanhas Geladas de Althor (CAP_XIII.md) ----
  {
    id: 'montanhas-de-althor',
    regiao: 'sul',
    nome: 'Montanhas Geladas de Althor',
    tipo: 'estrada',
    descricao: 'Além do Portão de Neve: as cristas dos vigias e a bacia onde esperam os que chegaram antes.',
    x: 86,
    y: 14,
    fundo: 'althor',
    // os pontos seguem a arte em papel (14/12/2026)
    visivel: { capitulo: { minimo: 13 } },
    aberta: { capitulo: { minimo: 13 } },
    pontos: [
      { id: 'crista-dos-vigias', rotulo: 'Crista dos vigias', tipo: 'lugar', x: 18, y: 4, condicao: { capitulo: { maximo: 13 } }, observacao: 'Formas enormes nas cristas, cobertas de neve. Não se mexem. Respiram.' },
      { id: 'bacia-de-neve', rotulo: 'Bacia de neve', tipo: 'lugar', x: 40, y: 52, condicao: { capitulo: { maximo: 13 } } },
      { id: 'primeira-fila', rotulo: 'A primeira fila', tipo: 'pessoa', x: 72, y: 44, condicao: { capitulo: { maximo: 13 } } },
      { id: 'borda-da-bacia', rotulo: 'Borda da bacia', tipo: 'pessoa', x: 16, y: 77, condicao: { capitulo: { maximo: 13 } } },
      { id: 'turibulos', rotulo: 'Fumaça na encosta', tipo: 'lugar', x: 84, y: 80, condicao: { capitulo: { maximo: 13 } } },
      // missões secundárias do lote S11 (só aparecem quando há cena)
      { id: 'cascos-na-neve', rotulo: 'Cascos na neve', tipo: 'lugar', x: 72, y: 24, condicao: { capitulo: { maximo: 13 } } },
      { id: 'raizes-expostas', rotulo: 'Raízes na neve', tipo: 'lugar', x: 38, y: 18, condicao: { capitulo: { maximo: 13 } } },
      { id: 'torre-de-sinais', rotulo: 'Torre de sinais', tipo: 'lugar', x: 82, y: 2, condicao: { capitulo: { maximo: 13 } } },
      { id: 'ultimo-vilarejo', rotulo: 'Último vilarejo', tipo: 'lugar', x: 61, y: 69, condicao: { capitulo: { maximo: 13 } } },
      { id: 'fonte-quente', rotulo: 'Água que fumega', tipo: 'lugar', x: 90, y: 34, condicao: { capitulo: { maximo: 14 } } },
      // Cap. XIV: a pira e a subida ao Anel
      { id: 'pira-dos-chamados', rotulo: 'A pira', tipo: 'lugar', x: 50, y: 70, condicao: { capitulo: { minimo: 14, maximo: 14 } } },
      { id: 'antes-do-anel', rotulo: 'A última subida', tipo: 'pessoa', x: 24, y: 52, condicao: { capitulo: { minimo: 14, maximo: 14 } } },
      { id: 'anel-dos-vigias', rotulo: 'Anel dos Vigias', tipo: 'lugar', x: 60, y: 4, condicao: { capitulo: { minimo: 14, maximo: 14 } } },
      { id: 'centro-do-anel', rotulo: 'Danka', tipo: 'pessoa', x: 78, y: 40, condicao: { capitulo: { minimo: 14, maximo: 14 } } },
      { id: 'devorador', rotulo: 'O Devorador', tipo: 'lugar', x: 74, y: 16, condicao: { capitulo: { minimo: 14, maximo: 14 } } },
      // Cap. XV: o último golpe, a fissura, os epílogos e o pós-créditos
      { id: 'o-anel', rotulo: 'O Anel', tipo: 'lugar', x: 60, y: 6, condicao: { capitulo: { minimo: 15 } } },
      { id: 'a-fissura', rotulo: 'A fissura', tipo: 'lugar', x: 74, y: 16, condicao: { capitulo: { minimo: 15 } } },
      { id: 'depois', rotulo: 'Depois', tipo: 'lugar', x: 26, y: 60, condicao: { capitulo: { minimo: 15 } } },
      { id: 'porao-de-arvend', rotulo: 'Meses depois', tipo: 'lugar', x: 70, y: 76, condicao: { capitulo: { minimo: 15 } } },
    ],
  },
  // ---- Cap. IX: a ponte, Trigalva e Eldraven (CANONE.md 5) ----
  {
    id: 'ponte-de-avelorn',
    regiao: 'sul',
    nome: 'Ponte de Avelorn',
    tipo: 'estrada',
    descricao: 'A ponte de pedra e a balsa de Odo sobre o rio grande, no meio do Sul. Por aqui passa todo mundo que vai ao norte.',
    x: 63,
    y: 44,
    fundo: 'estrada',
    visivel: { capitulo: { minimo: 9 } },
    aberta: { capitulo: { minimo: 9 } },
    trancada: 'A ponte ainda não está no seu caminho.',
    pontos: [
      { id: 'balsa-de-odo', rotulo: 'Balsa de Odo', tipo: 'pessoa', x: 30, y: 70 },
      // IN-11 (lote S7): a colina onde caiu o dragão atingido na ponte (só aparece com cena)
      { id: 'colina-do-dragao', rotulo: 'Colina fumegante', tipo: 'lugar', x: 82, y: 20 },
      { id: 'cabeceira-da-ponte', rotulo: 'Cabeceira da ponte', tipo: 'lugar', x: 72, y: 50, observacao: 'Marcas de bota e penas de flecha no chão. Os arqueiros esperaram aqui muito tempo.', variantes: [{ condicao: { capitulo: { minimo: 10 } }, observacao: 'As penas de flecha sumiram, recolhidas por alguém. As marcas de bota agora vão todas para o sul.' }] },
    ],
  },
  {
    id: 'trigalva',
    regiao: 'sul',
    nome: 'Trigalva',
    tipo: 'vila',
    descricao: 'Um povoado de trigo e moinhos nas planícies. Edran fala daqui como quem fala de um lugar que ainda não existe.',
    x: 24,
    y: 74,
    fundo: 'vila',
    // NA-04 (lote S2): o moinho abre Trigalva nos Caps. IV–VI, com a rota escolhida; volta no Cap. VIII, no regresso da
    // serra (lote S6: HC-02, IN-05, NA-06 e EX-05)
    visivel: { ou: [{ capitulo: { minimo: 8 } }, { capitulo: { minimo: 4, maximo: 6 }, ou: [{ rota: 'A' }, { rota: 'B' }] }] },
    aberta: { ou: [{ capitulo: { minimo: 8 } }, { capitulo: { minimo: 4, maximo: 6 }, ou: [{ rota: 'A' }, { rota: 'B' }] }] },
    trancada: 'Trigalva fica longe do seu caminho agora.',
    pontos: [
      // PE-04 (lote S7): o terreno aparece no Cap. VIII para quem aceitou o convite de Edran
      { id: 'terreno-de-edran', rotulo: 'O terreno', tipo: 'lugar', x: 70, y: 64, condicao: { ou: [{ capitulo: { minimo: 9 } }, { flag: { id: 'edran_land_invite' } }] }, observacao: 'Capim alto, um riacho e duas árvores tortas. Nenhum pássaro.' },
      { id: 'moinho-de-trigalva', rotulo: 'Moinho', tipo: 'objeto', x: 28, y: 46, observacao: 'As pás giram devagar. O moleiro diz que o vento anda soprando sempre para o norte.' },
      // lote S6 (só aparecem com cena): o redil da matilha (HC-02), a aldeia muda (IN-05), a praça do julgamento (NA-06)
      // e a capela no vale (EX-05)
      { id: 'redil-de-trigalva', rotulo: 'Redil', tipo: 'lugar', x: 48, y: 82 },
      { id: 'estrada-da-aldeia', rotulo: 'Aldeia ao norte', tipo: 'lugar', x: 54, y: 18 },
      { id: 'praca-de-trigalva', rotulo: 'Praça', tipo: 'lugar', x: 12, y: 70 },
      { id: 'capela-selada', rotulo: 'Capela no vale', tipo: 'porta', x: 88, y: 30 },
      // lote S9 (só aparecem com cena): o mirante dos nomes (EX-07) e a capela da aldeia, com o sino (NA-14)
      { id: 'mirante-dos-nomes', rotulo: 'Mirante dos Nomes', tipo: 'lugar', x: 30, y: 22 },
      { id: 'capela-de-trigalva', rotulo: 'Capela da aldeia', tipo: 'porta', x: 80, y: 84 },
    ],
  },
  {
    // Missões secundárias do Ato II (HC-01 e NA-03): a vila de beira de estrada, com o quadro de contratos e a Estalagem
    // do Ganso Cego, no caminho de Eldervar (Rota A) e de Namar (Rota B). Nome e posição: proposta, a confirmar.
    id: 'estrada-do-sul',
    regiao: 'sul',
    nome: 'Estrada do Sul',
    tipo: 'vila',
    descricao: 'Uma vila de beira de estrada: hortas, um quadro de contratos e uma estalagem com a lareira acesa em pleno dia.',
    x: 10,
    y: 86,
    fundo: 'estrada',
    visivel: { ou: [{ rota: 'A' }, { rota: 'B' }], capitulo: { maximo: 6 } },
    pontos: [
      { id: 'quadro-de-contratos', rotulo: 'Quadro de contratos', tipo: 'objeto', x: 24, y: 56, observacao: 'Papéis velhos e pregos enferrujados. Nenhum pedido novo.' },
      { id: 'estalagem-ganso-cego', rotulo: 'Ganso Cego', tipo: 'porta', x: 70, y: 50, observacao: 'A estalagem do Ganso Cego. A lareira continua acesa, e o estalajadeiro, calado.' },
      { id: 'hortas-pisadas', rotulo: 'Hortas', tipo: 'lugar', x: 46, y: 76, observacao: 'Couves, nabos e uma cerca de estacas no fundo do terreno.', variantes: [{ condicao: { capitulo: { minimo: 10 } }, observacao: 'Alguém replantou as couves em fileiras tortas. A cerca de estacas continua no chão.' }] },
    ],
  },
  {
    // Missões secundárias do rio (NA-01 no lote S2; depois EX-03, HC-03, NA-09 e PE-14): a bacia rio abaixo, onde as
    // famílias de barqueiros moram na água. Por enquanto só nos Caps. IV–VI (a janela do NA-01), perto do lugar que a
    // Ponte de Avelorn ocupa a partir do IX; a posição volta a ser vista quando as outras missões do rio entrarem. Nome do SEC_*.md; posição e
    // textos: proposta, a confirmar.
    id: 'bacia-de-elaris',
    regiao: 'sul',
    nome: 'Bacia de Elaris',
    tipo: 'vila',
    descricao: 'Juncais, cais de tábua e barcas amarradas umas nas outras. Metade da aldeia mora na água e não pisa a margem.',
    x: 50,
    y: 33,
    fundo: 'rio',
    // os pontos seguem a arte em papel (14/12/2026)
    // NA-01 (lote S2) nos Caps. IV–VI; as missões do lote S5 (EX-03, HC-03, NA-09, PE-14, IN-02) nos Caps. VIII e IX
    visivel: { ou: [{ capitulo: { maximo: 6 }, ou: [{ rota: 'A' }, { rota: 'B' }] }, { capitulo: { minimo: 8, maximo: 9 } }] },
    pontos: [
      { id: 'cais-da-barca', rotulo: 'Cais enfeitado', tipo: 'lugar', x: 37, y: 27 },
      { id: 'hospital-de-elaris', rotulo: 'Hospital', tipo: 'porta', x: 19, y: 10 },
      { id: 'cadeia-de-elaris', rotulo: 'Cadeia', tipo: 'porta', x: 53, y: 3 },
      { id: 'balsa-de-elaris', rotulo: 'Balsa', tipo: 'lugar', x: 69, y: 53 },
      { id: 'leito-seco', rotulo: 'Leito seco', tipo: 'lugar', x: 90, y: 20 },
      { id: 'cais-dos-dados', rotulo: 'Cais de tábua', tipo: 'lugar', x: 17, y: 63 },
      { id: 'margem-de-elaris', rotulo: 'Margem', tipo: 'lugar', x: 87, y: 76, observacao: 'O rio corre largo e barrento. Numa estaca, a marca da última cheia, mais alta que um homem.', variantes: [{ condicao: { capitulo: { minimo: 10 } }, observacao: 'O rio baixou. Na lama da margem, pegadas de gente que atravessou a pé, com pressa.' }] },
    ],
  },
  {
    // Lote S6 (EX-04 e NA-07): as planícies de trigo ao norte, perto do Posto de Vigia de Reth, do regresso da serra
    // ao Cap. XII (os Caps. X a XII desde o lote S8, para as missões depois da queda de Reth). Posição e textos: proposta, a confirmar.
    id: 'planicies-de-arvend',
    regiao: 'sul',
    nome: 'Planícies de Arvend',
    tipo: 'estrada',
    descricao: 'Trigo até onde a vista alcança, pedras antigas no meio do campo e, ao norte, a estrada para o Posto de Reth.',
    x: 46,
    y: 18,
    fundo: 'trigal',
    // os pontos seguem a arte em papel (14/12/2026)
    visivel: { capitulo: { minimo: 8, maximo: 12 } },
    pontos: [
      { id: 'marcos-de-arvend', rotulo: 'Marcos de pedra', tipo: 'objeto', x: 19, y: 19 },
      { id: 'campo-do-lavrador', rotulo: 'Campo de trigo', tipo: 'lugar', x: 88, y: 44 },
      // IN-06 (lote S7): a barraca do contrabandista, na fronteira (só aparece com cena)
      { id: 'barraca-do-contrabandista', rotulo: 'Barraca na fronteira', tipo: 'porta', x: 16, y: 75 },
      { id: 'estrada-de-reth', rotulo: 'Estrada de Reth', tipo: 'lugar', x: 90, y: 4, condicao: { capitulo: { maximo: 9 } }, observacao: 'Uma coluna fina de fumaça sobe do Posto de Reth, no horizonte. Enquanto ela subir, está tudo bem.' },
      { id: 'posto-silencioso', rotulo: 'Estrada de Reth', tipo: 'lugar', x: 90, y: 4, condicao: { capitulo: { minimo: 10 } }, observacao: 'Nenhuma fumaça sobe de Reth. Pela estrada, os refugiados vêm no sentido contrário, sem olhar para trás.' },
      // lote S8 (Cap. X; só aparecem com cena): o celeiro de Zofia (PE-12), o celeiro da família (NA-10), o abrigo de
      // refugiados (IN-07), as carroças viradas (HC-04) e a clareira do urso (HC-05)
      { id: 'celeiro-abandonado', rotulo: 'Celeiro abandonado', tipo: 'porta', x: 61, y: 11 },
      { id: 'celeiro-barrado', rotulo: 'Celeiro de porta barrada', tipo: 'porta', x: 49, y: 61 },
      { id: 'abrigo-de-refugiados', rotulo: 'Abrigo de refugiados', tipo: 'lugar', x: 16, y: 44 },
      { id: 'carrocas-viradas', rotulo: 'Carroças viradas', tipo: 'objeto', x: 88, y: 77 },
      { id: 'clareira-do-urso', rotulo: 'Clareira de Pedra-Funda', tipo: 'lugar', x: 18, y: 3 },
    ],
  },
  {
    // Lote S7 (PE-15): Dornavel, o porto da costa sul onde Sölva desembarca as famílias das Ilhas, nos Caps. IX a XI.
    // Nome do SEC_PERSONAGEM_2.md (proposta); posição e textos: proposta, a confirmar.
    id: 'dornavel',
    regiao: 'sul',
    nome: 'Dornavel',
    tipo: 'cidade',
    descricao: 'Um porto de pedra escura na costa sul. Barcos de pesca, um farol apagado e um mestre-de-porto que inspeciona tudo.',
    x: 88,
    y: 90,
    fundo: 'porto',
    // os pontos seguem a arte em papel (14/12/2026)
    visivel: { capitulo: { minimo: 9, maximo: 11 }, vivo: 'solva', relacao: { npc: 'solva', minimo: 10 }, semFlag: 'pe15_refused' },
    pontos: [
      { id: 'doca-de-dornavel', rotulo: 'Doca', tipo: 'lugar', x: 42, y: 72 },
      { id: 'farol-de-dornavel', rotulo: 'Farol', tipo: 'objeto', x: 90, y: 5, observacao: 'O farol está apagado desde o Dia que Sangrou. Ninguém lembra quem tinha a chave.', variantes: [{ condicao: { capitulo: { minimo: 11 } }, observacao: 'O farol continua apagado. Mas alguém deixou uma lanterna acesa na janela de baixo, toda noite.' }] },
    ],
  },
  {
    id: 'eldraven',
    regiao: 'sul',
    nome: 'Eldraven',
    tipo: 'cidade',
    descricao: 'O mercado da encruzilhada, onde as caravanas do norte costumavam chegar.',
    x: 90,
    y: 58,
    fundo: 'cidade',
    // IN-03 (lote S3): Piers chama o Guardião a Eldraven nos Caps. V–VII, enquanto a missão não acaba; a partir do VIII
    // fica aberta para todos (lote S4: PE-05 e IN-08, no regresso da serra)
    visivel: { ou: [{ capitulo: { minimo: 8 } }, { capitulo: { minimo: 5, maximo: 7 }, relacao: { npc: 'piers', minimo: 10 }, naoVista: 'sec-in03-livro', ou: [{ rota: 'A' }, { rota: 'B' }] }] },
    aberta: { ou: [{ capitulo: { minimo: 8 } }, { capitulo: { minimo: 5, maximo: 7 }, relacao: { npc: 'piers', minimo: 10 }, naoVista: 'sec-in03-livro', ou: [{ rota: 'A' }, { rota: 'B' }] }] },
    trancada: 'O mercado de Eldraven ainda não está no seu caminho.',
    pontos: [
      { id: 'banca-de-piers', rotulo: 'Banca de Piers', tipo: 'pessoa', x: 30, y: 62 },
      { id: 'tenda-de-ilse', rotulo: 'Tenda roxa', tipo: 'porta', x: 74, y: 56, condicao: { capitulo: { minimo: 9 } }, observacao: 'A tenda está fechada. Do lado de dentro, alguém embaralha cartas.' },
      // PE-05 abre o campo antes do Cap. IX, depois do registro da paróquia
      { id: 'campo-dos-sem-pedra', rotulo: 'Campo dos Sem-Pedra', tipo: 'lugar', x: 52, y: 26, condicao: { ou: [{ capitulo: { minimo: 9 } }, { vista: 'sec-pe05-registro' }] }, observacao: 'O cemitério dos que morreram sem família para pagar uma pedra. Montes de terra, sem nome nenhum.' },
      // IN-03: o escritório do escriturário morto (só aparece com cena)
      { id: 'escritorio-do-escrivao', rotulo: 'Escritório do escriturário', tipo: 'porta', x: 16, y: 34 },
      // PE-05: o registro da paróquia; IN-08: a loja do cartógrafo e a prensa (só aparecem com cena)
      { id: 'registro-da-paroquia', rotulo: 'Registro da paróquia', tipo: 'porta', x: 86, y: 30 },
      { id: 'loja-do-cartografo', rotulo: 'Loja do cartógrafo', tipo: 'porta', x: 14, y: 76 },
      { id: 'prensa-de-eldraven', rotulo: 'Prensa', tipo: 'porta', x: 62, y: 80 },
      // lote S9 (EX-08): a trilha dos contrabandistas de sal (só aparece com cena)
      { id: 'rota-do-sal', rotulo: 'Trilha do sal', tipo: 'lugar', x: 88, y: 76 },
    ],
  },
];

export const LOCALIDADES_DA_HISTORIA_MAP: Readonly<Record<string, Localidade>> = Object.fromEntries(LOCALIDADES_DA_HISTORIA.map((l) => [l.id, l]));

/** Ponto de interesse → localidade (os ids de ponto são únicos no jogo todo). */
export const LOCALIDADE_DO_PONTO: Readonly<Record<string, string>> = Object.fromEntries(
  LOCALIDADES_DA_HISTORIA.flatMap((l) => l.pontos.map((p) => [p.id, l.id] as const)),
);
