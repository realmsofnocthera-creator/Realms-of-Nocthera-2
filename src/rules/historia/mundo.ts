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
    x: 27,
    y: 38,
    fundo: 'estacao',
    pontos: [
      { id: 'portao-da-estacao', rotulo: 'Portão da estação', tipo: 'porta', x: 50, y: 78, observacao: 'O portão range como sempre. Lá fora, a floresta está quieta demais.' },
      { id: 'sala-de-godric', rotulo: 'Sala de Godric', tipo: 'porta', x: 22, y: 44, observacao: 'Mapas, relatórios e uma xícara de chá frio. Godric quase não sai daqui.' },
      { id: 'mesa-da-equipe', rotulo: 'Mesa da equipe', tipo: 'lugar', x: 50, y: 52, observacao: 'Canecas, amostras rotuladas e o cheiro de lamparina. Alguém deixou um mapa da floresta aberto.' },
      { id: 'sala-da-cria', rotulo: 'Sala da cria', tipo: 'porta', x: 78, y: 40, observacao: 'A porta fica trancada. Do outro lado, o corpo ressecado da cria, preservado por Vesemir.' },
      { id: 'quadro-de-avisos', rotulo: 'Quadro de avisos', tipo: 'objeto', x: 64, y: 30, observacao: 'Escala de vigias, uma lista de animais avistados fora do território e, embaixo, a letra de Wren: "os pássaros pararam".' },
    ],
  },
  {
    id: 'acampamento-velaria',
    regiao: 'sul',
    nome: 'Acampamento da Estação',
    tipo: 'acampamento',
    descricao: 'Barracas, carroças e uma fogueira na borda da clareira. É daqui que se parte.',
    x: 33,
    y: 46,
    fundo: 'acampamento',
    aberta: { vista: 'c04-e4-report' },
    trancada: 'O acampamento está sendo montado para a viagem. Termine o relatório com Godric antes.',
    pontos: [
      { id: 'fogueira', rotulo: 'Fogueira', tipo: 'lugar', x: 50, y: 60, observacao: 'A lenha estala. Alguém deixou uma caneca de caldo esfriando na pedra.' },
      { id: 'carroca-de-viagem', rotulo: 'Carroça de viagem', tipo: 'objeto', x: 24, y: 48, observacao: 'Caixas de amostras, o relatório lacrado e cobertores. Tudo pronto para Eldervar.' },
      { id: 'edran-na-cerca', rotulo: 'Edran', tipo: 'pessoa', x: 78, y: 52, condicao: { rota: 'A' } },
      { id: 'godric-e-vesemir', rotulo: 'Godric e Vesemir', tipo: 'pessoa', x: 30, y: 56, condicao: { rota: 'B' } },
    ],
  },
  {
    id: 'floresta-velaria',
    regiao: 'sul',
    nome: 'Floresta de Velária',
    tipo: 'floresta',
    descricao: 'A grande floresta do oeste. Os rastros começaram aqui.',
    x: 18,
    y: 28,
    fundo: 'floresta',
    pontos: [
      { id: 'arvore-marcada', rotulo: 'Árvore marcada', tipo: 'objeto', x: 26, y: 40, observacao: 'Riscos fundos na casca, altos demais para qualquer urso. A seiva escorreu e secou escura.' },
      { id: 'trilha-dos-herbivoros', rotulo: 'Trilha dos herbívoros', tipo: 'lugar', x: 58, y: 64, observacao: 'Cascos, todos na mesma direção: norte. Nenhuma pegada voltando.' },
      { id: 'clareira-da-cria', rotulo: 'Clareira da cria', tipo: 'lugar', x: 76, y: 36, observacao: 'O lugar onde a adulta morreu protegendo a cria. A grama ainda não voltou a crescer.' },
    ],
  },
  {
    id: 'salgueira',
    regiao: 'sul',
    nome: 'Salgueira',
    tipo: 'vila',
    descricao: 'O povoado mais próximo da estação. A família de Godric mora aqui.',
    x: 40,
    y: 56,
    fundo: 'vila',
    aberta: { capitulo: { minimo: 99 } },
    trancada: 'O caminho por Salgueira ainda não se abriu.',
    pontos: [],
  },
  {
    id: 'eldervar',
    regiao: 'sul',
    nome: 'Eldervar',
    tipo: 'cidade',
    descricao: 'A capital do Sul, onde o rei Alaric convocou o Conselho das Coroas.',
    x: 64,
    y: 70,
    fundo: 'cidade',
    aberta: { capitulo: { minimo: 99 } },
    trancada: 'O Conselho das Coroas espera em Eldervar. A estrada ainda não se abriu.',
    pontos: [],
  },
  {
    id: 'charcos-de-namar',
    regiao: 'sul',
    nome: 'Charcos de Namar',
    tipo: 'pantano',
    descricao: 'Os pântanos do sul, que pertencem a Nythara. Lanternas acesas sobre a água.',
    x: 76,
    y: 42,
    fundo: 'pantano',
    aberta: { capitulo: { minimo: 99 } },
    trancada: 'Os vigias de Namar não deixam ninguém passar.',
    pontos: [],
  },
  {
    id: 'altos-de-kharven',
    regiao: 'sul',
    nome: 'Altos de Kharven',
    tipo: 'ruina',
    descricao: 'As terras elevadas do noroeste, onde nasce o rio.',
    x: 16,
    y: 12,
    fundo: 'floresta',
    aberta: { capitulo: { minimo: 99 } },
    trancada: 'Nada leva você às terras altas, por enquanto.',
    pontos: [],
  },
];

export const LOCALIDADES_DA_HISTORIA_MAP: Readonly<Record<string, Localidade>> = Object.fromEntries(LOCALIDADES_DA_HISTORIA.map((l) => [l.id, l]));

/** Ponto de interesse → localidade (os ids de ponto são únicos no jogo todo). */
export const LOCALIDADE_DO_PONTO: Readonly<Record<string, string>> = Object.fromEntries(
  LOCALIDADES_DA_HISTORIA.flatMap((l) => l.pontos.map((p) => [p.id, l.id] as const)),
);
