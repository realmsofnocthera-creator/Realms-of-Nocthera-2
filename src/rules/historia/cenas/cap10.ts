import type { CenaDaHistoria, TelaDaCena } from '../tipos';

/**
 * Capítulo X — O Dia da Brasa (abre o Ato IV). Fonte: `docs/narrativa/CAP_X.md` (aprovado em 29/11/2026), os nós `k_*`
 * da árvore e `SISTEMAS.md` (2.4 e 4.3). Ponto fixo: a invasão chega a Salgueira e Wren morre. Nota de tom do
 * capítulo: **o ato nunca é mostrado**, só o antes e o depois; não há tela de fracasso nem forma de impedir o ponto
 * fixo. A dobradiça 4 é onde o Guardião está (a escolha de aliados do Cap. IX): em Salgueira, perto (Alaric ou
 * Aurelian) ou longe (Evelyne ou os Picos). As falas foram escritas na implementação (lote 8) e são **proposta, a
 * confirmar** pelo Yuri, assim como os efeitos comentados como proposta. As lutas (a emboscada e a porta da escola)
 * acontecem na arena, com replay.
 */

/** Onde o Guardião está: `presenca` = salgueira, perto ou longe (gravada na véspera). */
function ramoDaPresenca(salgueira: string, perto: string, longe: string): TelaDaCena {
  return {
    tipo: 'ramo',
    casos: [
      { condicao: { flag: { id: 'presenca', igual: 'salgueira' } }, ir: salgueira },
      { condicao: { flag: { id: 'presenca', igual: 'perto' } }, ir: perto },
    ],
    senao: longe,
  };
}

const VESPERA: CenaDaHistoria = {
  id: 'c10-vespera',
  titulo: 'A véspera',
  capitulo: 10,
  ponto: 'praca-de-salgueira',
  principal: true,
  condicao: { vista: 'c09-reth', capitulo: { minimo: 10 } },
  fundo: 'vila',
  telas: [
    // a dobradiça 4: o aliado do Cap. IX decide onde o Guardião está
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'aliado', igual: 'salgueira' } }, ir: 'p-salgueira' },
        { condicao: { ou: [{ flag: { id: 'aliado', igual: 'alaric' } }, { flag: { id: 'aliado', igual: 'aurelian' } }] }, ir: 'p-perto' },
      ],
      senao: 'p-longe',
    },
    { rotulo: 'p-salgueira', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'presenca', valor: 'salgueira' }] },
    { tipo: 'narracao', texto: 'Você ficou. As carroças de Dunstan estão carregadas na praça, e as rotas de fuga estão desenhadas a carvão na parede do celeiro.' },
    { tipo: 'ir', ir: 'zofia' },
    { rotulo: 'p-perto', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'presenca', valor: 'perto' }] },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'aliado', igual: 'alaric' } }, ir: 'perto-alaric' }], senao: 'perto-aurelian' },
    { rotulo: 'perto-alaric', tipo: 'narracao', texto: 'Você está em Eldervar, com Alaric, a um dia de cavalo de Salgueira. Os mapas de guerra cobrem a mesa do Salão das Coroas.' },
    { tipo: 'ir', ir: 'zofia' },
    { rotulo: 'perto-aurelian', tipo: 'narracao', texto: 'Você está em Trigalva, com Aurelian, a um dia de cavalo de Salgueira. Os padres que duvidam se reúnem num celeiro, à noite.' },
    { tipo: 'ir', ir: 'zofia' },
    { rotulo: 'p-longe', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'presenca', valor: 'longe' }] },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'aliado', igual: 'evelyne' } }, ir: 'longe-evelyne' }], senao: 'longe-picos' },
    { rotulo: 'longe-evelyne', tipo: 'narracao', texto: 'Você está na estrada para Nocthera, com Orlan e os magos de Evelyne. Salgueira fica a dias de distância.' },
    { tipo: 'ir', ir: 'zofia' },
    { rotulo: 'longe-picos', tipo: 'narracao', texto: 'Você está nas trilhas dos draconianos, a caminho dos Picos, com Thalvar. Salgueira fica a dias de distância.' },
    // a desertora
    { rotulo: 'zofia', tipo: 'narracao', texto: 'Uma mulher chega a cavalo, exausta, com o uniforme imperial rasgado nas insígnias. O cavalo cai de joelhos antes dela descer.' },
    ramoDaPresenca('zofia-aqui', 'zofia-aqui', 'zofia-dunstan'),
    { rotulo: 'zofia-aqui', tipo: 'fala', quem: 'zofia', expressao: 'medo', texto: 'Zofia Karst. Eu era do Império até ontem. (estende um papel dobrado) Eles vão queimar as aldeias. Com clérigos junto, para benzer o fogo.' },
    { tipo: 'narracao', texto: 'A ordem escrita, com o selo do Marechal e, embaixo, a bênção de Cassian Torvell. Assinada por Severan.' },
    { tipo: 'fala', quem: 'zofia', texto: 'O Marechal Konrad obedece. (pausa) E vai se arrepender. A vanguarda é do Capitão Osmund Kray. Chega em doze horas, talvez menos.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'ordem_de_zofia', valor: true }] },
    {
      tipo: 'escolha',
      id: 'horas',
      importante: true,
      pergunta: 'Doze horas. O que fazer?',
      opcoes: [
        { id: 'a', texto: 'Evacuar o povoado para a floresta.', efeitos: [{ tipo: 'flag', id: 'salgueira_evacuated', valor: true }, { tipo: 'flag', id: 'doze_horas', valor: 'evacuar' }], ir: 'evacuar' },
        { id: 'b', texto: 'Ir ao encontro do Capitão com a ordem escrita.', efeitos: [{ tipo: 'flag', id: 'teodor_hesitou', valor: true }, { tipo: 'flag', id: 'doze_horas', valor: 'capitao' }], ir: 'capitao' },
        { id: 'c', texto: 'Emboscar a vanguarda na estrada.', efeitos: [{ tipo: 'flag', id: 'first_blood', valor: true }, { tipo: 'flag', id: 'doze_horas', valor: 'emboscar' }, { tipo: 'tendencia', eixo: 'poder', n: 1 }], ir: 'emboscar' },
        { id: 'd', texto: 'Enviar mensageiros a Eldervar e esperar.', efeitos: [{ tipo: 'flag', id: 'doze_horas', valor: 'mensageiros' }], ir: 'mensageiros' },
      ],
    },
    { rotulo: 'evacuar', tipo: 'narracao', texto: 'Sinos, carroças, cestos. Os velhos nas carroças, as crianças pela mão. A fila sai pela trilha da floresta antes da meia-noite.' },
    { tipo: 'fala', quem: 'maren', texto: '(na porta da escola, com a lamparina) Vão. Eu fico até a última criança sair. (pausa) Não me olhe assim. É o meu trabalho.' },
    { tipo: 'ir', ir: 'noite' },
    { rotulo: 'capitao', tipo: 'narracao', texto: 'Você encontra o acampamento da vanguarda na estrada e pede para falar com o capitão, a ordem na mão.' },
    { tipo: 'narracao', texto: 'O Capitão Osmund Kray lê a ordem, dobra o papel e devolve. "Eu sei o que está escrito. Fui eu que recebi o original."' },
    { tipo: 'narracao', texto: 'Atrás dele, um clérigo jovem escuta tudo, pálido, o turíbulo apagado nas mãos. Irmão Teodor. Ele abaixa os olhos quando você o encara.' },
    { tipo: 'ir', ir: 'noite' },
    { rotulo: 'emboscar', tipo: 'narracao', texto: 'Na curva da estrada, antes da ponte de madeira, você espera no escuro.' },
    { tipo: 'luta', id: 'emboscada', inimigo: 'soldado-da-vanguarda', texto: 'Os batedores da vanguarda vêm na frente. Não há como voltar atrás.', vitoria: 'Você é mais rápido. Não por muito.', derrota: 'Ele te derruba no barro. Você acerta de baixo, às cegas, uma vez, e mais uma.' },
    { tipo: 'narracao', texto: 'Quando acaba, há um homem no chão que não vai levantar. Você nunca tinha feito isso. As suas mãos não param de tremer.' },
    { tipo: 'narracao', texto: 'Os outros fogem a galope. Vão contar. A vanguarda vai chegar com mais raiva.' },
    { tipo: 'ir', ir: 'noite' },
    { rotulo: 'mensageiros', tipo: 'narracao', texto: 'Três cavaleiros partem para Eldervar, um por estrada. Brenna vai mandar gente. Vai. Mas o caminho é de um dia.' },
    { tipo: 'ir', ir: 'noite' },
    { rotulo: 'zofia-dunstan', tipo: 'narracao', texto: 'Você não está lá. Quem a encontra é Dunstan Stroud.' },
    { tipo: 'fala', quem: 'zofia', expressao: 'raiva', texto: 'Eles vão queimar as aldeias. Com clérigos junto. (entrega o papel) Isso é a ordem. Guarde. Alguém precisa ver.' },
    { tipo: 'narracao', texto: 'Dunstan lê a ordem duas vezes. Na segunda, para no selo da Igreja e fica muito tempo olhando.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'ordem_de_zofia', valor: true }] },
    { rotulo: 'noite', tipo: 'narracao', texto: 'Naquela noite, em Salgueira, Wren não consegue dormir. Fica no telhado, contando as luzes da orla. Elas estão mais perto.' },
  ],
};

const BRASA: CenaDaHistoria = {
  id: 'c10-brasa',
  titulo: 'O Dia da Brasa',
  capitulo: 10,
  ponto: 'escola-de-maren',
  principal: true,
  condicao: { vista: 'c10-vespera' },
  fundo: 'vila',
  telas: [
    ramoDaPresenca('ve', 'contam', 'contam'),
    { rotulo: 'contam', tipo: 'narracao', texto: 'Você não estava lá. O que segue é o que contaram depois, aos pedaços, quem sobreviveu.' },
    { rotulo: 've', tipo: 'narracao', texto: 'Amanhecer. Cavalos na estrada, e à frente deles, clérigos balançando turíbulos de brasa.' },
    { tipo: 'narracao', texto: 'Os clérigos bendizem a aldeia em voz alta, com palavras bonitas. Depois encostam as brasas nos telhados de palha.' },
    // NA-02: com os dois toques negociados, a sineira toca "três e uma" e a evacuação ganha minutos (um aldeão a mais
    // vive; Wren não muda). Ela morre no campanário, salvo com `salgueira_prepared`
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'bell_restored' }, vivo: 'sineira' }, ir: 'sino' }], senao: 'fogo' },
    { rotulo: 'sino', tipo: 'narracao', texto: 'Do campanário, o sino: três batidas e uma. O toque dos de casa. Quem é de Salgueira larga o que tem na mão e corre antes de entender por quê.' },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'salgueira_prepared' } }, ir: 'sino-sai' }], senao: 'sino-fica' },
    { rotulo: 'sino-sai', tipo: 'narracao', texto: 'Agnes Tolley toca até a última carroça passar. Depois desce a escada devagar e sai com os últimos, de xale na cabeça.' },
    { tipo: 'ir', ir: 'fogo' },
    { rotulo: 'sino-fica', tipo: 'narracao', texto: 'O sino toca enquanto o campanário queima. Ganha minutos, e com eles mais uma família na trilha. Depois para.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'morte', npc: 'sineira' }] },
    { rotulo: 'fogo', tipo: 'ramo', casos: [{ condicao: { ou: [{ flag: { id: 'salgueira_prepared' } }, { flag: { id: 'salgueira_evacuated' } }] }, ir: 'sairam' }], senao: 'dunstan' },
    { rotulo: 'sairam', tipo: 'narracao', texto: 'Metade da vila já está na trilha da floresta. As carroças de Dunstan voltam vazias, uma vez, duas, para buscar mais.' },
    { rotulo: 'dunstan', tipo: 'narracao', texto: 'Dunstan Stroud vê o fogo nascer debaixo do estandarte da Igreja. Algo nele se parte, devagar, como uma viga.' },
    { tipo: 'fala', quem: 'dunstan', expressao: 'raiva', texto: '(arrancando uma forquilha da cerca) Eu rezei a vida inteira para essa gente.' },
    // eco da PE-08 (O Santuário de Dunstan): a fé se parte de um jeito ou de outro
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'dunstan_obeyed' } }, ir: 'dunstan-deu' },
        { condicao: { flag: { id: 'dunstan_lied' } }, ir: 'dunstan-mentiu' },
      ],
      senao: 'dunstan-luta',
    },
    { rotulo: 'dunstan-deu', tipo: 'narracao', texto: 'No meio da rua, ele vê o irmão Mathis Oren entre os homens do estandarte, com o livro de capa de couro aberto. A forquilha cai da mão de Dunstan.' },
    { tipo: 'fala', quem: 'dunstan', expressao: 'choro', texto: '(sem voz) Eu dei os nomes.' },
    { tipo: 'narracao', texto: 'Ele fica parado no meio da fumaça até um vizinho puxá-lo pelo braço. Não luta. Não consegue.' },
    { tipo: 'ir', ir: 'wren' },
    { rotulo: 'dunstan-mentiu', tipo: 'narracao', texto: 'A rachadura já estava ali desde a manhã do santuário. Agora ela só termina de abrir. Ele luta pela vila sem rezar, com os dentes cerrados.' },
    { tipo: 'ir', ir: 'wren' },
    { rotulo: 'dunstan-luta', tipo: 'narracao', texto: 'Ele luta pela vila. Não é soldado. Luta assim mesmo.' },
    { rotulo: 'wren', tipo: 'narracao', texto: 'Wren sabe onde as crianças menores se escondem quando têm medo: no sótão da escola. Sempre soube. Ela corre para lá, contra a fumaça.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: { flag: { id: 'wren_lessons', minimo: 3 } }, ir: 'licoes' }],
      senao: 'sem-licoes',
    },
    { rotulo: 'licoes', tipo: 'narracao', texto: 'Ela lê o vento, como aprendeu. Leva as crianças pela janela dos fundos, contra a fumaça, uma de cada vez. Uma. Duas. Três.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'criancas_salvas', valor: 3 }] },
    { tipo: 'ir', ir: 'escola' },
    { rotulo: 'sem-licoes', tipo: 'narracao', texto: 'Ela tira uma criança pela janela dos fundos e volta para buscar as outras.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'criancas_salvas', valor: 1 }] },
    { rotulo: 'escola', ...ramoDaPresenca('presente', 'ausente', 'ausente') },
    { rotulo: 'presente', tipo: 'narracao', texto: 'Você chega à praça. A escola está em chamas, e Wren está lá dentro.' },
    {
      tipo: 'escolha',
      id: 'escola',
      importante: true,
      pergunta: 'A escola queima.',
      opcoes: [
        { id: 'a', texto: 'Entrar atrás de Wren.', efeitos: [{ tipo: 'flag', id: 'escola', valor: 'entrou' }], ir: 'entrar' },
        { id: 'b', texto: 'Segurar o portão enquanto o povoado sai.', efeitos: [{ tipo: 'flag', id: 'escola', valor: 'portao' }], ir: 'portao' },
        { id: 'c', texto: 'Segurar Maren, que tenta correr para dentro.', efeitos: [{ tipo: 'flag', id: 'escola', valor: 'maren' }, { tipo: 'flag', id: 'maren_culpa', valor: true }], ir: 'maren' },
      ],
    },
    { rotulo: 'entrar', tipo: 'narracao', texto: 'Um soldado da vanguarda está na porta da escola, de espada na mão. Ele não sai da frente.' },
    { tipo: 'luta', id: 'porta-da-escola', inimigo: 'soldado-da-vanguarda', texto: 'Ele não sai da frente. Você não tem tempo.', vitoria: 'Ele cai na soleira. Você passa por cima sem olhar.', derrota: 'Ele te joga contra o batente. Você se levanta primeiro; ele, não. Você entra cambaleando, com gosto de sangue na boca.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'first_blood', valor: true }, { tipo: 'somar', id: 'criancas_salvas', n: 2 }] },
    { tipo: 'narracao', texto: 'Lá dentro, só fumaça. Você acha duas crianças encolhidas debaixo de um banco e sai com uma em cada braço.' },
    { tipo: 'narracao', texto: 'Quando você se vira para entrar de novo, o teto cede.' },
    { tipo: 'ir', ir: 'depois' },
    { rotulo: 'portao', tipo: 'narracao', texto: 'Você segura o portão da cerca aberto, contra os cavalos, enquanto o povo passa correndo por baixo do seu braço.' },
    { tipo: 'narracao', texto: 'Muita gente passa. Velhos, mães, o ferreiro carregando o filho. Você não sai do portão. Wren está sozinha na escola.' },
    { tipo: 'narracao', texto: 'Quando o último passa, o teto da escola cede.' },
    { tipo: 'ir', ir: 'depois' },
    { rotulo: 'maren', tipo: 'narracao', texto: 'Maren corre para a escola. Você a segura pela cintura. Ela grita o nome da filha, bate em você, morde o seu braço.' },
    { tipo: 'narracao', texto: 'Você não solta. O teto cede.' },
    { tipo: 'fala', quem: 'maren', expressao: 'choro', texto: '(sem voz) Você me segurou. (olha para você) Você me segurou.' },
    { tipo: 'ir', ir: 'depois' },
    { rotulo: 'ausente', tipo: 'narracao', texto: 'O teto da escola cede.' },
    { rotulo: 'depois', tipo: 'efeito', efeitos: [{ tipo: 'morte', npc: 'wren' }] },
    { tipo: 'narracao', texto: 'Depois, só o silêncio de um lugar que queimou.' },
  ],
};

const CINZAS: CenaDaHistoria = {
  id: 'c10-cinzas',
  titulo: 'As cinzas',
  capitulo: 10,
  ponto: 'casa-dos-hawkins',
  principal: true,
  condicao: { vista: 'c10-brasa' },
  fundo: 'vila',
  telas: [
    ramoDaPresenca('aqui', 'chega', 'chega-tarde'),
    { rotulo: 'chega', tipo: 'narracao', texto: 'Você chega no dia seguinte, a cavalo, a tempo de ver a fumaça e não o fogo. É o silêncio que você encontra.' },
    { tipo: 'ir', ir: 'aqui' },
    { rotulo: 'chega-tarde', tipo: 'narracao', texto: 'Quando a notícia chega até você, Salgueira já parou de queimar há dias. Você volta assim mesmo. Encontra o silêncio.' },
    { rotulo: 'aqui', tipo: 'narracao', texto: 'O que restou é cinza e viga. A escola é um contorno no chão. O salgueiro da praça está preto até a metade.' },
    { tipo: 'narracao', texto: 'Debaixo das tábuas, protegido pelo corpo dela, o caderno de Wren. Intacto.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'caderno_de_wren', valor: true }] },
    {
      tipo: 'investigar',
      id: 'caderno',
      texto: 'O caderno de Wren. Abra as páginas.',
      minimo: 1,
      pontos: [
        { id: 'capa', rotulo: 'A capa', x: 30, y: 50, texto: 'Na capa, a letra redonda dela: "Wren Hawkins. Não mexa." E embaixo, menor: "Só o Guarda pode."' },
        { id: 'ultima', rotulo: 'A última página', x: 70, y: 50, texto: 'A última página tem a contagem das lanternas. Vinte e dois, vinte e três. Depois a conta para.' },
      ],
    },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'promise_wren_teach' } }, ir: 'aprendi' }], senao: 'mirantes?' },
    { rotulo: 'aprendi', tipo: 'narracao', texto: 'Uma página inteira de rastros: o casco do cervo, os galhos quebrados, uma seta para o vento. Embaixo, uma palavra só: "Aprendi."' },
    // eco do PE-01 (Os Três Mirantes): a página dos mirantes e, com a esperança, a linha escondida
    { rotulo: 'mirantes?', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'light_code' } }, ir: 'mirantes' }], senao: 'norte' },
    { rotulo: 'mirantes', tipo: 'narracao', texto: 'Uma página com três colunas: luz, hora, lugar. "Os três mirantes." O código das luzes, com a letra redonda dela. Sublinhado duas vezes: "Não olhe de novo. Chame alguém."' },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'wren_hope' } }, ir: 'esperanca' }], senao: 'norte' },
    { rotulo: 'esperanca', tipo: 'narracao', texto: 'No pé da página, pequeno, quase escondido: "Ele disse que não me deixava."' },
    { rotulo: 'norte', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'wren_mapa_norte' } }, ir: 'mapa' }], senao: 'dunstan' },
    { rotulo: 'mapa', tipo: 'narracao', texto: 'Dobrado no meio, o mapa do norte que vocês desenharam na varanda. Os nomes que ela inventou. No canto, a anotação: "Para quando formos."' },
    { rotulo: 'dunstan', tipo: 'narracao', texto: 'Dunstan está sentado ao lado do portão queimado, com um braço enfaixado e a forquilha quebrada no colo. Está vivo. Não parece saber disso.' },
    { tipo: 'fala', quem: 'dunstan', expressao: 'choro', texto: '(sem levantar os olhos) Eu vi quem acendeu. (pausa) Eu batizei os filhos dele.' },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'dunstan_obeyed' } }, ir: 'abencoei' }], senao: 'fim-portao' },
    { rotulo: 'abencoei', tipo: 'fala', quem: 'dunstan', expressao: 'choro', texto: 'O irmão Mathis prometeu que ia abençoar quem ouviu o som. (olha para as casas queimadas) Eu dei os nomes. Eu os abençoei.' },
    { rotulo: 'fim-portao', tipo: 'narracao', texto: 'O disco de cobre do santuário da Estação, longe dali, continua no lugar. Ele não pergunta por ele.' },
  ],
};

const TEODOR: CenaDaHistoria = {
  id: 'c10-teodor',
  titulo: 'O irmão Teodor',
  capitulo: 10,
  ponto: 'praca-de-salgueira',
  principal: true,
  condicao: { vista: 'c10-cinzas' },
  fundo: 'vila',
  telas: [
    { tipo: 'narracao', texto: 'A vanguarda seguiu para Eldervar. Um clérigo não seguiu.' },
    { tipo: 'narracao', texto: 'O irmão Teodor está sentado nas cinzas da escola, segurando uma lousa queimada. Tenta falar. Não sai nada.' },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'teodor_hesitou' } }, ir: 'hesitou' }], senao: 'escolha' },
    { rotulo: 'hesitou', tipo: 'narracao', texto: 'É o clérigo que ouviu você na estrada, ao lado do capitão. O que abaixou os olhos. O turíbulo dele, ao lado, está frio. Talvez nunca tenha sido aceso.' },
    {
      rotulo: 'escolha',
      tipo: 'escolha',
      id: 'teodor',
      importante: true,
      pergunta: 'Teodor espera, sem fugir.',
      opcoes: [
        {
          id: 'a',
          texto: 'Matá-lo.',
          efeitos: [{ tipo: 'flag', id: 'teodor_killed', valor: true }, { tipo: 'morte', npc: 'teodor' }, { tipo: 'tendencia', eixo: 'poder', n: 1 }],
          ir: 'matar',
        },
        { id: 'b', texto: 'Poupá-lo e deixá-lo ir.', efeitos: [{ tipo: 'flag', id: 'teodor_spared', valor: true }], ir: 'poupar' },
        {
          id: 'c',
          texto: 'Levá-lo como testemunha, com a ordem de Zofia.',
          efeitos: [{ tipo: 'flag', id: 'teodor_witness', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }, { tipo: 'tendencia', eixo: 'saber', n: 1 }],
          ir: 'testemunha',
        },
      ],
    },
    { rotulo: 'matar', tipo: 'narracao', texto: 'Ele não levanta as mãos. Fecha os olhos, como quem reza. Depois, o silêncio é o mesmo de antes.' },
    { tipo: 'narracao', texto: 'Semanas depois, a Igreja o chamará de mártir, morto pelo Sem-Nome. Em algum lugar, Aurelian vai chorar.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'poupar', tipo: 'fala', quem: 'guardiao', texto: 'Vai.' },
    { tipo: 'narracao', texto: 'Ele demora a entender. Depois se levanta, deixa a lousa no chão e vai embora a pé, sem olhar para trás. O que ele fará com isso é dele.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'testemunha', tipo: 'narracao', texto: 'Você estende a ordem de Zofia para ele. Teodor lê o próprio nome entre os clérigos designados. Começa a chorar.' },
    { tipo: 'fala', quem: 'teodor', expressao: 'choro', texto: 'Eu falo. (a voz quebrada) Para quem quiser ouvir. Para o Conselho, para o Papa, para Deus. Eu falo.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Na estrada, alguém vem correndo. Godric.' },
  ],
};

const GODRIC: CenaDaHistoria = {
  id: 'c10-godric',
  titulo: 'Godric e Maren',
  capitulo: 10,
  ponto: 'casa-dos-hawkins',
  principal: true,
  condicao: { vista: 'c10-teodor' },
  fundo: 'vila',
  telas: [
    { tipo: 'narracao', texto: 'Godric não diz nada. Entra nas cinzas da escola e sai carregando a filha, enrolada no casaco dele.' },
    { tipo: 'narracao', texto: 'Maren está na porta do que foi a casa. Olha para ele por muito tempo.' },
    { tipo: 'fala', quem: 'maren', texto: 'Você tinha uma filha.' },
    { tipo: 'narracao', texto: 'Ela não grita. Pega a sacola que salvou do fogo e vai para a estrada. Não espera por ele.' },
    {
      tipo: 'escolha',
      id: 'godric',
      pergunta: 'Godric fica parado com a filha nos braços. Maren se afasta.',
      opcoes: [
        { id: 'a', texto: 'Ir com Maren e levá-la a salvo.', efeitos: [{ tipo: 'relacao', npc: 'maren', n: 3 }, { tipo: 'flag', id: 'godric_obcecado', valor: true }], ir: 'maren' },
        { id: 'b', texto: 'Ficar com Godric.', efeitos: [{ tipo: 'relacao', npc: 'godric', n: 3 }, { tipo: 'flag', id: 'ficou_com_godric', valor: true }], ir: 'godric' },
        {
          id: 'c',
          texto: 'Seguir a vanguarda.',
          efeitos: [{ tipo: 'flag', id: 'seguiu_vanguarda', valor: true }, { tipo: 'tendencia', eixo: 'poder', n: 1 }, { tipo: 'tendencia', eixo: 'fuga', n: 1 }],
          ir: 'seguir',
        },
      ],
    },
    { rotulo: 'maren', tipo: 'narracao', texto: 'Você alcança Maren na estrada e caminha ao lado dela, sem falar. Ela não manda você embora.' },
    { tipo: 'narracao', texto: 'Para trás, Godric fica sozinho nas cinzas. Quando você olha uma última vez, ele já está escrevendo alguma coisa, de joelhos, num papel queimado.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'godric', tipo: 'narracao', texto: 'Você fica. Ajuda Godric a cavar, ao pé do salgueiro preto. Ele não deixa ninguém mais tocar na terra.' },
    // SISTEMAS.md 1 pedia 35, que só fazendo as missões certas se alcançava (E2 da revisão de 19/12/2026): com 30 ou
    // mais, Godric "amparado" (XI), o que quem cuida dele na linha principal alcança (proposta, a confirmar)
    { tipo: 'ramo', casos: [{ condicao: { relacao: { npc: 'godric', minimo: 30 } }, ir: 'amparado' }], senao: 'sozinho' },
    { rotulo: 'amparado', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'godric_amparado', valor: true }] },
    { tipo: 'fala', quem: 'godric', expressao: 'choro', texto: '(quando acaba, a mão no seu ombro, pesada) Não vá embora. Hoje não.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'sozinho', tipo: 'narracao', texto: 'Quando acaba, ele senta ao lado da cova e não responde mais a ninguém.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'seguir', tipo: 'narracao', texto: 'Você monta. Não se despede. Godric e Maren ficam para trás, cada um sozinho, cada um de um lado da estrada.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'A vanguarda segue para Eldervar. A fumaça sobe de outros povoados, no horizonte, uma coluna depois da outra.' },
    { tipo: 'narracao', texto: 'Você leva o caderno de Wren junto ao peito e a ordem de Zofia no alforje. Olha para o norte.' },
    { tipo: 'narracao', texto: 'Pela primeira vez, você entende: a violência não evita você. Ela escolheu você.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'capitulo', n: 11 }] },
  ],
};

export const CENAS_DO_CAPITULO_10: readonly CenaDaHistoria[] = [VESPERA, BRASA, CINZAS, TEODOR, GODRIC];
