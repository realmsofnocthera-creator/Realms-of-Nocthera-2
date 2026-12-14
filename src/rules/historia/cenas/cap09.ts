import type { CenaDaHistoria, TelaDaCena } from '../tipos';

/**
 * Capítulo IX — O Norte Não Responde (fecha o Ato III). Fonte: `docs/narrativa/CAP_IX.md` (aprovado em 29/11/2026),
 * os nós `z_*` da árvore e `SISTEMAS.md` (2.4, 3.3 e 4.3). As migrações recomeçam, os dragões ancestrais vão ao norte
 * para vigiar, o Guardião escolhe a quem pedir ajuda e o Posto de Reth deixa de responder. As falas foram escritas na
 * implementação (lote 7) e são **proposta, a confirmar** pelo Yuri, assim como os efeitos comentados como proposta.
 */

/** O desfecho da dobradiça 3: P3 ou P4 (o grupo sabe) contra P1 ou P2. */
function ramoDoProtetor(sabe: string, naoSabe: string): TelaDaCena {
  return {
    tipo: 'ramo',
    casos: [{ condicao: { ou: [{ flag: { id: 'protetor', igual: 'P3' } }, { flag: { id: 'protetor', igual: 'P4' } }] }, ir: sabe }],
    senao: naoSabe,
  };
}

const PONTE: CenaDaHistoria = {
  id: 'c09-ponte',
  titulo: 'Os corredores de migração',
  capitulo: 9,
  ponto: 'balsa-de-odo',
  principal: true,
  condicao: { vista: 'c08-fim', capitulo: { minimo: 9 } },
  fundo: 'estrada',
  telas: [
    { tipo: 'narracao', texto: 'Dez dias depois da festa. Na Ponte de Avelorn, o rio está cheio de animais atravessando para o norte: cervos, javalis, raposas, lado a lado, em silêncio.' },
    // NA-01 (A Noiva do Barqueiro): rio abaixo, a casa na água, a passarela ou a noiva na margem; sem eco no "deixado"
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'river_home' } }, ir: 'noiva-casa' },
        { condicao: { flag: { id: 'river_bridge' } }, ir: 'noiva-passarela' },
        { condicao: { flag: { id: 'bride_landed' } }, ir: 'noiva-margem' },
      ],
      senao: 'odo',
    },
    { rotulo: 'noiva-casa', tipo: 'narracao', texto: 'Rio abaixo, a balsa passa por uma barca amarrada no juncal de Elaris, com uma lamparina acesa na proa. A noiva do rio acena de dentro da casa que flutua.' },
    { tipo: 'ir', ir: 'odo' },
    { rotulo: 'noiva-passarela', tipo: 'narracao', texto: 'Rio abaixo, a balsa passa pela passarela de Elaris, ainda presa à margem. Há uma lamparina acesa na ponta, onde a noiva costuma sentar.' },
    { tipo: 'ir', ir: 'odo' },
    { rotulo: 'noiva-margem', tipo: 'narracao', texto: 'Na margem de Elaris, uma mulher de vestido azul de rio olha a travessia com uma criança no colo. É a noiva. Ela pisa a terra como quem já se acostumou.' },
    { rotulo: 'odo', tipo: 'fala', quem: 'odo', expressao: 'surpresa', texto: '(empurrando a vara da balsa) Trinta anos neste rio, {apelido:odo}. Nunca vi raposa nadar junto com galinha. Elas nem se olham.' },
    // eco do HC-03 (O Siluro de Elaris)
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'siluro_killed' } }, ir: 'siluro-morto' },
        { condicao: { ou: [{ flag: { id: 'siluro_moved' } }, { flag: { id: 'siluro_waited' } }] }, ir: 'siluro-vivo' },
      ],
      senao: 'dragoes',
    },
    { rotulo: 'siluro-morto', tipo: 'fala', quem: 'odo', texto: '(olhando a água) O cabo nunca mais prendeu. (pausa) Também nunca mais vi peixe grande. Nenhum.' },
    { tipo: 'ir', ir: 'dragoes' },
    { rotulo: 'siluro-vivo', tipo: 'fala', quem: 'odo', texto: '(apontando com o queixo um redemoinho perto da margem) Os filhotes da velha. Já estão do tamanho de um braço. (quase sorri) Vão me dar trabalho um dia.' },
    { rotulo: 'dragoes', tipo: 'narracao', texto: 'Uma sombra passa sobre a água. Depois outra. Depois uma terceira. Três dragões ancestrais, altos, devagar, rumo ao norte.' },
    { tipo: 'narracao', texto: 'O pânico corre pela ponte. Carroças viram, crianças gritam, alguém joga uma trouxa no rio.' },
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'conselho', igual: 'R1' } }, ir: 'r1' },
        { condicao: { flag: { id: 'conselho', igual: 'R2' } }, ir: 'r2' },
      ],
      senao: 'r3',
    },
    { rotulo: 'r1', tipo: 'narracao', texto: 'Na cabeceira da ponte, os homens que sobraram de Corvin Hask armam os arcos. "Três de uma vez! É o dia mais rico das nossas vidas!"' },
    { tipo: 'ir', ir: 'arcos' },
    { rotulo: 'r2', tipo: 'narracao', texto: 'A guarda da comissão forma uma linha na cabeceira da ponte. O sargento grita que "o estudo pode esperar, a ponte não".' },
    { tipo: 'ir', ir: 'arcos' },
    { rotulo: 'r3', tipo: 'narracao', texto: 'O esquadrão do tenente de Brenna se posiciona em ordem na cabeceira da ponte. "Se descerem, a gente atira. Só se descerem."' },
    { rotulo: 'arcos', tipo: 'narracao', texto: 'Os arcos sobem. Os dragões não descem. Eles nem olham para baixo.' },
    {
      tipo: 'escolha',
      id: 'arqueiros',
      importante: true,
      pergunta: 'Os arqueiros miram o céu.',
      opcoes: [
        {
          id: 'a',
          texto: 'Impedir os arqueiros.',
          efeitos: [{ tipo: 'somar', id: 'dragons_spared', n: 1 }, { tipo: 'flag', id: 'ponte', valor: 'impediu' }],
          ir: 'impedir',
        },
        {
          id: 'b',
          texto: 'Ajudar o povo a atravessar, ignorando os dragões.',
          efeitos: [{ tipo: 'relacao', npc: 'odo', n: 2 }, { tipo: 'flag', id: 'dragon_shot', valor: true }, { tipo: 'flag', id: 'ponte', valor: 'povo' }],
          ir: 'povo',
        },
        {
          id: 'c',
          texto: 'Deixar a autoridade decidir.',
          efeitos: [{ tipo: 'flag', id: 'dragon_shot', valor: true }, { tipo: 'flag', id: 'ponte', valor: 'autoridade' }],
          ir: 'omissao',
        },
      ],
    },
    { rotulo: 'impedir', tipo: 'narracao', texto: 'Você sobe na mureta da ponte, na frente das flechas. "Eles não estão atacando ninguém! Olhem para eles!"' },
    { tipo: 'narracao', texto: 'Um arqueiro hesita. Outro baixa o arco. Os dragões passam e somem nas nuvens do norte.' },
    { tipo: 'narracao', texto: 'Alguém anota o seu rosto num caderno. Semanas depois, em Valdren, um relatório dirá que "o Sem-Nome atrapalha caçadas".' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'povo', tipo: 'narracao', texto: 'Você corre para as carroças viradas. Ergue uma, depois outra, empurra gente para a balsa de Odo.' },
    { tipo: 'narracao', texto: 'Atrás de você, a corda dos arcos estala. Um grito enorme, que não é humano. Um dos dragões desce em espiral e cai nas colinas.' },
    { tipo: 'fala', quem: 'odo', expressao: 'feliz', texto: '(sem soltar a vara) Você tirou vinte pessoas do rio. (olha as colinas) E alguém tirou um do céu.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'omissao', tipo: 'narracao', texto: 'Você não se mexe. A autoridade decide por você.' },
    { tipo: 'narracao', texto: 'As flechas sobem em nuvem. Um dragão desce em espiral, sem um som, e cai nas colinas. Os arqueiros comemoram. Os animais no rio não param de nadar.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Do outro lado do rio, a estrada leva a Eldraven, onde as caravanas do norte costumavam chegar.' },
  ],
};

const TERRENO: CenaDaHistoria = {
  id: 'c09-terreno',
  titulo: 'O terreno vazio',
  capitulo: 9,
  ponto: 'terreno-de-edran',
  condicao: { vista: 'c09-ponte', flag: { id: 'edran_land_invite' } },
  fundo: 'floresta',
  telas: [
    { tipo: 'narracao', texto: 'Perto de Trigalva, Edran para a carroça num campo com um riacho e duas árvores tortas.' },
    { tipo: 'fala', quem: 'edran', expressao: 'feliz', texto: '(abrindo os braços) É aqui. A casa ali, a horta ali. E você reclamando da casa, ali.' },
    { tipo: 'narracao', texto: 'O vento passa pelo capim. O riacho corre. Mais nada. Nenhum pássaro, nem longe.' },
    { tipo: 'fala', quem: 'edran', expressao: 'choro', texto: '(baixo, depois de um tempo) Eu tinha pensado que ia ouvir os pássaros daqui.' },
    // eco do PE-04 (Casas de Passarinho): as quatro casas no terreno
    { tipo: 'ramo', casos: [{ condicao: { vista: 'sec-pe04-terreno' }, ir: 'casas' }], senao: 'aldeia?' },
    { rotulo: 'casas', tipo: 'fala', quem: 'edran', expressao: 'medo', texto: '(apontando as varas com o queixo) Quatro casas. Nenhuma ocupada.' },
    // eco do IN-05 (A Aldeia que Parou de Falar): Edran reconhece o silêncio
    {
      rotulo: 'aldeia?',
      tipo: 'ramo',
      casos: [{ condicao: { ou: [{ flag: { id: 'in05_wool' } }, { flag: { id: 'in05_names' } }, { flag: { id: 'in05_move' } }] }, ir: 'aldeia' }],
      senao: 'baixar',
    },
    { rotulo: 'aldeia', tipo: 'narracao', texto: 'Você conta da aldeia ao norte: quarenta pessoas de pé, viradas para o norte, escutando uma coisa que ninguém mais ouvia. E de como voltaram.' },
    { tipo: 'fala', quem: 'edran', expressao: 'medo', texto: '(olhando o capim parado) Isso eu já vi. Aqui, agora, sem pássaro nenhum. (pausa) Mas eles voltaram, você disse. Então tem volta.' },
    { rotulo: 'baixar', tipo: 'narracao', texto: 'Vocês ficam ali, em silêncio, até o sol baixar.' },
  ],
};

const MERCADOR: CenaDaHistoria = {
  id: 'c09-mercador',
  titulo: 'O mercador de Eldraven',
  capitulo: 9,
  ponto: 'banca-de-piers',
  principal: true,
  condicao: { vista: 'c09-ponte' },
  fundo: 'cidade',
  telas: [
    { tipo: 'narracao', texto: 'Eldraven, o mercado da encruzilhada. Metade das bancas está vazia.' },
    // eco do IN-03 (O Escriturário de Eldraven): Piers exposto, acobertado ou tendo entregado o Gil
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'piers_exposed' } }, ir: 'exposto' },
        { condicao: { flag: { id: 'piers_covered' } }, ir: 'acobertado' },
        { condicao: { flag: { id: 'piers_handed' } }, ir: 'entregue' },
      ],
      senao: 'piers',
    },
    { rotulo: 'exposto', tipo: 'narracao', texto: 'A banca de Piers está fechada com tábuas, e alguém escreveu "LADRÃO" a carvão por cima. Na banca do lado, uma vendedora de especiarias acena para você.' },
    { tipo: 'narracao', texto: '"O gordo vendia para os dois lados, e eu fiquei com os fregueses dele. E com os segredos também. Quer saber o que o Império guarda na fronteira? Custa."' },
    {
      tipo: 'escolha',
      id: 'especiarias',
      pergunta: 'A vendedora estende a mão.',
      opcoes: [
        { id: 'a', texto: 'Pagar.', efeitos: [{ tipo: 'flag', id: 'intel_depots', valor: true }], ir: 'pagar-outra' },
        { id: 'b', texto: 'Recusar.', ir: 'fim' },
      ],
    },
    { rotulo: 'pagar-outra', tipo: 'narracao', texto: 'Ela desenha três pontos num pedaço de pano. Depósitos imperiais, na fronteira. Os mesmos que Piers teria vendido, pela metade do preço.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'acobertado', tipo: 'narracao', texto: 'Piers Tallowmere conta caixas que não vão chegar. Quando vê você, para de contar.' },
    { tipo: 'fala', quem: 'piers', texto: '{apelido:piers}. (baixo) A gente tem um morto em comum, lembra? Para você, saber não custa nada. (desdobra o mapa) Os três depósitos estão cheios. Ferraduras, flechas, grão. Ninguém guarda tanta ferradura para ficar em casa.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'intel_depots', valor: true }] },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'entregue', tipo: 'narracao', texto: 'Piers Tallowmere conta caixas que não vão chegar. Dizem que Gil Marrock ainda está na cadeia da guilda, esperando os juízes que não vêm por causa das estradas.' },
    { tipo: 'ir', ir: 'pergunta' },
    { rotulo: 'piers', tipo: 'narracao', texto: 'Piers Tallowmere conta caixas que não vão chegar.' },
    { rotulo: 'pergunta', tipo: 'fala', quem: 'piers', expressao: 'medo', texto: '{apelido:piers}. (suspira) As caravanas do norte pararam faz duas semanas. Nem uma carta, nem um cavalo.' },
    { tipo: 'fala', quem: 'piers', expressao: 'feliz', texto: 'Mas eu sei de umas coisas. Eu sempre sei de umas coisas. (esfrega os dedos) Saber custa caro em tempo de guerra. Ou de quase guerra.' },
    {
      tipo: 'escolha',
      id: 'piers',
      pergunta: 'O que fazer com o mercador?',
      opcoes: [
        { id: 'a', texto: 'Pagar.', efeitos: [{ tipo: 'relacao', npc: 'piers', n: 2 }, { tipo: 'flag', id: 'intel_depots', valor: true }], ir: 'pagar' },
        { id: 'b', texto: 'Ameaçar.', efeitos: [{ tipo: 'relacao', npc: 'piers', n: -2 }, { tipo: 'flag', id: 'intel_parcial', valor: true }], ir: 'ameacar' },
        { id: 'c', texto: 'Recusar.', ir: 'recusar' },
      ],
    },
    { rotulo: 'pagar', tipo: 'narracao', texto: 'Ele guarda as moedas sem contar. Puxa um mapa de carroceiro e marca três pontos na fronteira.' },
    { tipo: 'fala', quem: 'piers', texto: 'Depósitos. Imperiais. Grãos, flechas, ferraduras. Ninguém guarda tanta ferradura para ficar em casa. (dobra o mapa e entrega) Isso aqui não veio de mim.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'ameacar', tipo: 'narracao', texto: 'Você segura a gola dele. Piers fica branco e fala depressa, olhando para os lados.' },
    { tipo: 'fala', quem: 'piers', expressao: 'medo', texto: 'Tá, tá! Tem coisa sendo construída na fronteira. Galpões. Não sei de quê, não sei onde, eu juro!' },
    { tipo: 'narracao', texto: 'Ele mente sobre o "onde". Você sabe que ele mente. Ele sabe que você sabe.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'recusar', tipo: 'fala', quem: 'piers', expressao: 'raiva', texto: '(dando de ombros) Como quiser. Quando quiser saber, vai custar o dobro.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'No fim do mercado, uma tenda roxa e remendada. Uma mulher embaralha cartas sem olhar para elas.' },
  ],
};

const CARTOMANTE: CenaDaHistoria = {
  id: 'c09-ilse',
  titulo: 'A cartomante',
  capitulo: 9,
  ponto: 'tenda-de-ilse',
  condicao: { vista: 'c09-mercador' },
  fundo: 'cidade',
  telas: [
    { tipo: 'narracao', texto: 'Ilse Corrow vira três cartas na mesa antes de você sentar. Olha para elas, depois para você.' },
    { tipo: 'fala', quem: 'ilse', expressao: 'feliz', texto: 'Não vou perguntar o seu nome. Você não tem. (vira mais uma) As cartas riram quando você entrou.' },
    { tipo: 'fala', quem: 'ilse', texto: 'Uma pergunta. Só uma. As outras não respondem de graça.' },
    {
      tipo: 'escolha',
      id: 'pergunta',
      pergunta: 'O que perguntar a Ilse?',
      opcoes: [
        { id: 'a', texto: '"O que Vesemir vai encontrar?"', efeitos: [{ tipo: 'flag', id: 'leitura_de_ilse', valor: true }], ir: 'vesemir' },
        { id: 'b', texto: '"O que sou eu?"', ir: 'eu' },
        { id: 'c', texto: '"O que você viu atrás do véu?"', ir: 'veu' },
      ],
    },
    { rotulo: 'vesemir', tipo: 'narracao', texto: 'Ela toca uma carta com um homem de costas, numa estrada de neve.' },
    { tipo: 'fala', quem: 'ilse', texto: 'Ao norte, alguém vai chamá-lo pelo nome. (pausa) Ele vai responder.' },
    { tipo: 'narracao', texto: 'Soa como uma bênção. É o que todo homem busca: ser chamado. Você sai da tenda sem saber por que aquilo deixou um frio na sua nuca.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'eu', tipo: 'fala', quem: 'ilse', texto: '(sem virar carta nenhuma) Um que ainda não foi chamado.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'veu', tipo: 'narracao', texto: 'Ilse cobre as cartas com a mão espalmada, depressa, como quem apaga uma vela.' },
    { tipo: 'fala', quem: 'ilse', expressao: 'medo', texto: 'Não pergunte isso. (baixo) Se eu disser, ele me ouve.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Quando você olha para trás, a tenda já está fechada.' },
  ],
};

const THALVAR: CenaDaHistoria = {
  id: 'c09-thalvar',
  titulo: 'O que Thalvar tem a dizer',
  capitulo: 9,
  ponto: 'thalvar-na-estacao',
  principal: true,
  condicao: { vista: 'c09-mercador' },
  fundo: 'estacao',
  telas: [
    // a ponte, "mais tarde" (CAP_IX.md 4.1): impedir os arqueiros, Thalvar +2; deixar a autoridade decidir, Thalvar −1
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'ponte', igual: 'impediu' } }, ir: 'ponte-impediu' },
        { condicao: { flag: { id: 'ponte', igual: 'autoridade' } }, ir: 'ponte-omissao' },
      ],
      senao: 'chega',
    },
    { rotulo: 'ponte-impediu', tipo: 'efeito', efeitos: [{ tipo: 'relacao', npc: 'thalvar', n: 2 }] },
    { tipo: 'ir', ir: 'chega' },
    { rotulo: 'ponte-omissao', tipo: 'efeito', efeitos: [{ tipo: 'relacao', npc: 'thalvar', n: -1 }] },
    { rotulo: 'chega', tipo: 'narracao', texto: 'No portão da Estação, poeirento da estrada, Thalvar Kess. Veio a pé desde a serra.' },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'ponte', igual: 'impediu' } }, ir: 'soube' }], senao: 'protetor' },
    { rotulo: 'soube', tipo: 'fala', quem: 'thalvar', expressao: 'feliz', texto: 'Ouvi falar da ponte. De quem subiu na mureta. (um aceno curto) Isso se conta entre a minha gente.' },
    { rotulo: 'protetor', ...ramoDoProtetor('direto', 'hostil') },
    { rotulo: 'direto', tipo: 'fala', quem: 'thalvar', texto: 'Vocês acham que os dragões estão fugindo. Não estão. Estão indo vigiar.' },
    { rotulo: 'verdade', tipo: 'fala', quem: 'thalvar', texto: 'O primeiro dragão, o das Raízes Eternas, segurou o selo com o próprio corpo. Os filhos dele herdaram o dever. Kaldrun era um deles. Os que passaram pela ponte também.' },
    { tipo: 'fala', quem: 'thalvar', expressao: 'medo', texto: 'O que sobe das raízes está indo para o norte. Eles vão atrás, para segurar o que der.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'dragoes_vigiam', valor: true }] },
    ramoDoProtetor('convite', 'fim'),
    { rotulo: 'convite', tipo: 'fala', quem: 'thalvar', texto: 'Nos Picos, no extremo noroeste, vive Orruveth. Ele sabe como se mata o que sobe das raízes. (pausa) Se quiser ir, eu mostro o caminho.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'hostil', tipo: 'narracao', texto: 'Ele não entra. Fica do lado de fora do portão, os braços cruzados, e olha para você como se olhasse para a caverna.' },
    { tipo: 'fala', quem: 'thalvar', texto: 'Eu sei de uma coisa que vocês precisam saber. (pausa) Eu ainda não decidi se vocês merecem.' },
    {
      tipo: 'escolha',
      id: 'thalvar',
      pergunta: 'Thalvar espera.',
      opcoes: [
        { id: 'a', texto: 'Pedir perdão, sem pedir nada.', efeitos: [{ tipo: 'relacao', npc: 'thalvar', n: 3 }], ir: 'perdao' },
        { id: 'b', texto: 'Pedir a informação, direto.', efeitos: [{ tipo: 'relacao', npc: 'thalvar', n: -1 }], ir: 'direto-recusa' },
        { id: 'c', texto: 'Deixá-lo.', ir: 'deixar' },
      ],
    },
    { rotulo: 'perdao', tipo: 'narracao', texto: 'Você fala do ancião. Não pede nada. Quando termina, Thalvar fica muito tempo calado.' },
    { tipo: 'fala', quem: 'thalvar', expressao: 'feliz', texto: '(descruzando os braços) Então tome. Como um presente, não como paga.' },
    { tipo: 'ir', ir: 'verdade' },
    { rotulo: 'direto-recusa', tipo: 'fala', quem: 'thalvar', texto: 'Direto. (um riso seco) Foi assim que vocês entraram na caverna também. Não.' },
    { tipo: 'narracao', texto: 'Ele vira as costas e vai embora pela estrada.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'deixar', tipo: 'narracao', texto: 'Você fica em silêncio. Ele também. Depois de um tempo, ele vai embora, e o que sabia vai junto.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Na sala de Godric, a lamparina fica acesa a noite inteira.' },
  ],
};

const EQUIPE: CenaDaHistoria = {
  id: 'c09-equipe',
  titulo: 'O conselho da equipe',
  capitulo: 9,
  ponto: 'sala-de-godric',
  principal: true,
  condicao: { vista: 'c09-thalvar' },
  fundo: 'sala-godric',
  telas: [
    { tipo: 'narracao', texto: 'Godric pregou o mapa do Sul na parede, cheio de linhas a carvão: as rotas das migrações, uma por semana.' },
    { tipo: 'fala', quem: 'godric', expressao: 'surpresa', texto: 'Todas convergem. Aqui. (bate o dedo no alto do mapa) As Montanhas Geladas de Althor. Os parasitas que saíram dos doentes rastejavam para lá também.' },
    // eco da IN-08 (O Mapa Adulterado): o corredor do leste está inteiro, ou falta
    { tipo: 'ramo', casos: [{ condicao: { ou: [{ flag: { id: 'map_restored' } }, { flag: { id: 'map_private' } }] }, ir: 'leste-inteiro' }], senao: 'leste-falta' },
    { rotulo: 'leste-inteiro', tipo: 'narracao', texto: 'Ao lado, a cópia de Bastian Orme com as rotas do leste. Godric liga as linhas com carvão: o corredor do leste fecha o desenho. Não sobra dúvida.' },
    { tipo: 'ir', ir: 'marcos?' },
    { rotulo: 'leste-falta', tipo: 'fala', quem: 'godric', texto: '(franzindo a testa para o canto direito) Estranho. O leste está vazio demais. Ou os bichos evitam o leste, ou este mapa mente.' },
    // eco do EX-04 (Os Marcos de Arvend): a cópia dos marcos com Godric
    { rotulo: 'marcos?', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'marks_godric' } }, ir: 'marcos' }], senao: 'lobos?' },
    { rotulo: 'marcos', tipo: 'fala', quem: 'godric', texto: '(prendendo a sua cópia dos marcos de Arvend ao lado do mapa) As datas da Era de Prata seguem as mesmas linhas. (pausa) Esses corredores são antigos. Muito mais antigos que nós.' },
    // eco do HC-02 (A Matilha Muda): quem seguiu os lobos
    { rotulo: 'lobos?', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'wolves_followed' } }, ir: 'lobos' }], senao: 'convergem' },
    { rotulo: 'lobos', tipo: 'ramo', casos: [{ condicao: { vivo: 'nerys' }, ir: 'lobos-nerys' }], senao: 'lobos-vesemir' },
    { rotulo: 'lobos-nerys', tipo: 'fala', quem: 'nerys', expressao: 'medo', texto: '(olhando a linha que você traçou atrás da matilha de Trigalva) Os lobos também. (baixo) Os animais também ouvem.' },
    { tipo: 'ir', ir: 'convergem' },
    { rotulo: 'lobos-vesemir', tipo: 'fala', quem: 'vesemir', expressao: 'medo', texto: '(olhando a linha que você traçou atrás da matilha de Trigalva) Os lobos também. (baixo) Os animais também ouvem.' },
    { rotulo: 'convergem', ...ramoDoProtetor('sabe', 'errada') },
    { rotulo: 'errada', tipo: 'fala', quem: 'godric', expressao: 'surpresa', texto: '(tirando os óculos) O dragão morreu e o fenômeno continua. A hipótese estava errada. (olha para você) A nossa. A minha.' },
    { tipo: 'narracao', texto: 'Ninguém fala. Todos olham para você. O peso volta inteiro para as suas mãos.' },
    { tipo: 'ir', ir: 'cada' },
    { rotulo: 'sabe', tipo: 'fala', quem: 'godric', texto: 'Nós sabemos o que está lá em cima. Mas eu preciso de fatos, não de visões, para convencer quem tem soldados.' },
    { tipo: 'narracao', texto: 'As cartas chegam e voltam: Alaric ouve; Hugh descarta; Evelyne Duskryn escreve que "quer ver com os próprios olhos".' },
    { rotulo: 'cada', tipo: 'fala', quem: 'vesemir', expressao: 'raiva', texto: 'Eu vou já. Cada dia aqui é um dia a mais para aquilo crescer.' },
    { tipo: 'fala', quem: 'nerys', expressao: 'raiva', texto: 'E os doentes? Eu não deixo ninguém para trás com a coisa por dentro.' },
    { tipo: 'ramo', casos: [{ condicao: { rota: 'A' }, ir: 'edran' }], senao: 'rhys' },
    { rotulo: 'edran', tipo: 'fala', quem: 'edran', texto: 'Salgueira primeiro. Tem uma menina lá que conta lanternas. (cruza os braços) Alguém tem que ficar.' },
    { tipo: 'ir', ir: 'escolha' },
    { rotulo: 'rhys', tipo: 'fala', quem: 'rhys', texto: 'Salgueira primeiro. Se o Império vier, vem pela floresta. (olha para Edran) Alguém tem que ficar.' },
    { rotulo: 'escolha', tipo: 'fala', quem: 'godric', texto: 'Sozinhos, não chegamos a Althor. Precisamos de alguém. E todo mundo cobra alguma coisa.' },
    {
      tipo: 'escolha',
      id: 'aliado',
      importante: true,
      pergunta: 'A quem pedir ajuda?',
      opcoes: [
        {
          id: 'a',
          texto: 'Alaric e o Sul.',
          efeitos: [{ tipo: 'somar', id: 'south_ready', n: 1 }, { tipo: 'flag', id: 'aliado', valor: 'alaric' }, { tipo: 'tendencia', eixo: 'laco', n: 2 }],
          ir: 'alaric',
        },
        {
          id: 'b',
          texto: 'Evelyne e Nocthera.',
          efeitos: [
            { tipo: 'flag', id: 'nocthera_ally', valor: true },
            { tipo: 'somar', id: 'evelyne_favor', n: 1 },
            { tipo: 'flag', id: 'aliado', valor: 'evelyne' },
            { tipo: 'tendencia', eixo: 'poder', n: 2 },
          ],
          ir: 'evelyne',
        },
        {
          id: 'c',
          texto: 'Orruveth e os Picos.',
          efeitos: [
            { tipo: 'flag', id: 'draconian_ally', valor: true },
            { tipo: 'flag', id: 'aliado', valor: 'orruveth' },
            { tipo: 'tendencia', eixo: 'saber', n: 2 },
            { tipo: 'tendencia', eixo: 'fuga', n: 1 },
          ],
          ir: 'picos',
        },
        {
          id: 'd',
          texto: 'Aurelian e a dissidência da Igreja.',
          efeitos: [
            { tipo: 'flag', id: 'aurelian_ally', valor: true },
            { tipo: 'flag', id: 'aliado', valor: 'aurelian' },
            { tipo: 'tendencia', eixo: 'laco', n: 1 },
            { tipo: 'tendencia', eixo: 'saber', n: 1 },
          ],
          ir: 'aurelian',
        },
        {
          id: 'e',
          texto: 'Ninguém: preparar Salgueira.',
          efeitos: [{ tipo: 'flag', id: 'salgueira_prepared', valor: true }, { tipo: 'flag', id: 'aliado', valor: 'salgueira' }, { tipo: 'tendencia', eixo: 'laco', n: 1 }],
          ir: 'salgueira',
        },
      ],
    },
    { rotulo: 'alaric', tipo: 'narracao', texto: 'A carta segue para Eldervar com o selo de Godric. A resposta vem em três dias, na letra apertada de Brenna: "O Sul se mobiliza."' },
    { tipo: 'narracao', texto: 'Junto, um bilhete perfumado de Ilaria Veyrond: "Conte comigo. Mesmo para as coisas que o meu irmão não pode saber."' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'evelyne', tipo: 'narracao', texto: 'A resposta de Nocthera chega antes do mensageiro voltar: Orlan Mereth em pessoa, com dois magos e uma carta lacrada em roxo.' },
    { tipo: 'narracao', texto: '"Nocthera ajuda. Em Althor, eu cobro um favor. Não pergunte qual. — E."' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'picos', tipo: 'narracao', texto: 'Thalvar desenha o caminho num couro: seis dias para o extremo noroeste, por trilhas que só os draconianos usam.' },
    { tipo: 'narracao', texto: 'Seis dias de ida. Você olha o mapa de Godric e conta: Salgueira fica para trás, longe de tudo.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'aurelian', tipo: 'narracao', texto: 'Aurelian recebe você em Trigalva, num quarto sem incenso. Escuta tudo sem interromper.' },
    // eco do PE-14 (O Hospital Sem Nomes): o método contado ou a verdade às famílias abrem a porta mais fácil
    { tipo: 'ramo', casos: [{ condicao: { ou: [{ flag: { id: 'aurelian_told_cure' } }, { flag: { id: 'hospital_truth', igual: 'truth' } }, { flag: { id: 'hospital_truth', igual: 'ask' } }] }, ir: 'aurelian-onze' }], senao: 'aurelian-duvida' },
    { rotulo: 'aurelian-onze', tipo: 'fala', quem: 'aurelian', expressao: 'feliz', texto: 'Você ficou do meu lado quando eu disse os onze nomes. (pausa) Não precisa me convencer de nada, {apelido:aurelian}. Só me diga onde.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'aurelian-duvida', tipo: 'fala', quem: 'aurelian', texto: 'Há outros na Igreja que duvidam. Poucos. Mas duvidar é o começo de enxergar. (pausa) Eu falo com eles.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'salgueira', tipo: 'narracao', texto: 'Você e Dunstan passam três dias desenhando rotas de fuga: carroças, cestos, quem leva os velhos, onde o rio dá vau.' },
    { tipo: 'fala', quem: 'dunstan', expressao: 'medo', texto: 'Se vier, a gente sai em meia hora. (pausa) Quase todo mundo.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Naquela noite, ninguém na Estação consegue dormir.' },
  ],
};

const RETH: CenaDaHistoria = {
  id: 'c09-reth',
  titulo: 'O Posto de Reth não responde',
  capitulo: 9,
  ponto: 'casa-dos-hawkins',
  principal: true,
  condicao: { vista: 'c09-equipe' },
  fundo: 'vila',
  telas: [
    { tipo: 'narracao', texto: 'Alaric escreveu três cartas ao imperador Severan. Nenhuma voltou.' },
    { tipo: 'narracao', texto: 'Nas Planícies de Arvend, o Posto de Vigia de Reth deixa de sinalizar. Um dia sem fumaça de aviso. Dois.' },
    { tipo: 'narracao', texto: 'Na terceira noite, há fumaça no horizonte. Não a do posto. Muito mais.' },
    // eco do IN-06 (O Livro dos Depósitos): Brenna dobrou os vigias, e o alerta chega uma hora antes
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'depots_brenna' } }, ir: 'alerta' }], senao: 'cavaleiro' },
    { rotulo: 'alerta', tipo: 'narracao', texto: 'Os vigias dobrados por Brenna veem as tochas na estrada uma hora antes. Uma hora. É o que dá para salvar: as carroças de Reth saem com as crianças antes do fogo chegar. O posto cai do mesmo jeito.' },
    { rotulo: 'cavaleiro', tipo: 'narracao', texto: 'Um cavaleiro de Eldervar atravessa Salgueira sem parar, gritando a mensagem de Brenna para quem quiser ouvir.' },
    { tipo: 'fala', quem: 'brenna', expressao: 'medo', texto: '(a mensagem, na voz do cavaleiro) O Império cruzou a fronteira.' },
    { tipo: 'narracao', texto: 'No telhado dos Hawkins, Wren se encolhe no cobertor e olha para a orla da floresta.' },
    // eco do PE-01 (Os Três Mirantes): com o código de luzes, Wren reconhece a luz coberta e chama alguém
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'light_code' } }, ir: 'codigo' }, { condicao: { flag: { id: 'wren_tracks' } }, ir: 'escoteiros' }], senao: 'fim' },
    { rotulo: 'codigo', tipo: 'narracao', texto: 'Na orla, uma luz baixa, coberta, sem balanço. Wren desce do telhado correndo e acorda Maren e você.' },
    { tipo: 'fala', quem: 'wren', expressao: 'medo', texto: '(sem fôlego) Luz coberta. Eu não olhei de novo. (agarra a sua mão) Eu chamei alguém.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'escoteiros', tipo: 'fala', quem: 'wren', expressao: 'choro', texto: '(baixinho) As luzes pequenas. E as ferraduras. (aperta o caderno) Eram eles. Eu vi e não sabia.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O norte não responde. Agora, ele vem.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'capitulo', n: 10 }] },
  ],
};

export const CENAS_DO_CAPITULO_9: readonly CenaDaHistoria[] = [PONTE, TERRENO, MERCADOR, CARTOMANTE, THALVAR, EQUIPE, RETH];
