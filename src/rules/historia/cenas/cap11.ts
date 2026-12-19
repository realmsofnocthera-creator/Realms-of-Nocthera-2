import type { CenaDaHistoria, Condicao, TelaDaCena } from '../tipos';

/**
 * Capítulo XI — O Peso da Ordem (meio do Ato IV). Fonte: `docs/narrativa/CAP_XI.md` (aprovado em 29/11/2026) e
 * `SISTEMAS.md` (1, 2.4, 3.3 e 4.3). Vai do íntimo ao público: começa no luto (a chamada dos nomes) e termina na
 * guerra (o cerco de Eldervar e a Grande Caça). As falas foram escritas na implementação (lote 9) e são **proposta,
 * a confirmar** pelo Yuri, assim como os efeitos comentados como proposta. A luta na muralha acontece na arena, com
 * replay.
 */

/** Soma `n` ao placar do cerco quando a condição vale (SISTEMAS.md 3.3); segue para `depois` nos dois casos. */
function pontoDoCerco(rotulo: string, condicao: Condicao, n: number, depois: string): TelaDaCena[] {
  return [
    { rotulo, tipo: 'ramo', casos: [{ condicao, ir: `${rotulo}-sim` }], senao: depois },
    { rotulo: `${rotulo}-sim`, tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'cerco_pontos', n }] },
    { tipo: 'ir', ir: depois },
  ];
}

const NOMES: CenaDaHistoria = {
  id: 'c11-nomes',
  titulo: 'A chamada dos nomes',
  capitulo: 11,
  ponto: 'praca-de-salgueira',
  principal: true,
  condicao: { vista: 'c10-godric', capitulo: { minimo: 11 } },
  fundo: 'vila',
  telas: [
    { tipo: 'narracao', texto: 'Ao amanhecer, os sobreviventes se reúnem debaixo do salgueiro preto. Ninguém combinou. Todos vieram.' },
    { tipo: 'narracao', texto: 'É um costume que o povoado tomou de Namar: cada nome dos mortos é chamado em voz alta, três vezes, para que a terra saiba quem recebe.' },
    { tipo: 'narracao', texto: 'Um nome. Outro. O ferreiro chama o filho e a voz falha na terceira vez.' },
    // NA-02: se a sineira morreu no campanário
    { tipo: 'ramo', casos: [{ condicao: { morto: 'sineira' }, ir: 'sineira' }], senao: 'lavrador?' },
    { rotulo: 'sineira', tipo: 'narracao', texto: 'Chamam Agnes Tolley, três vezes. Do fundo, alguém bate na tampa de um balde: três e uma.' },
    // eco da NA-07 (A Última Colheita): o lavrador ficou em Arvend quando Reth caiu
    { rotulo: 'lavrador?', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'farmer_left' } }, ir: 'olham' }, { condicao: { vista: 'sec-na07-poente' }, ir: 'lavrador' }], senao: 'olham' },
    { rotulo: 'lavrador', tipo: 'narracao', texto: 'Um refugiado de Arvend chama Oswin Barrow, três vezes. Você chama junto, na terceira. E diz, baixo, para quem estiver perto: o trigo foi cortado.' },
    { rotulo: 'olham', tipo: 'narracao', texto: 'Depois, todos olham para você.' },
    { tipo: 'fala', quem: 'dunstan', expressao: 'choro', texto: '(baixo) Ela ia querer que fosse você.' },
    {
      tipo: 'escolha',
      id: 'chamada',
      pergunta: 'Pedem que você chame Wren.',
      opcoes: [
        {
          id: 'a',
          texto: 'Chamá-la pelo nome, em voz alta.',
          efeitos: [{ tipo: 'flag', id: 'named_wren', valor: true }, { tipo: 'relacao', npc: 'maren', n: 2 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }],
          ir: 'chamar',
        },
        { id: 'b', texto: 'Pedir que Maren chame, e ficar ao lado dela.', efeitos: [{ tipo: 'relacao', npc: 'maren', n: 1 }], ir: 'maren' },
        { id: 'c', texto: 'Calar.', efeitos: [{ tipo: 'relacao', npc: 'maren', n: -1 }], ir: 'calar' },
      ],
    },
    { rotulo: 'chamar', tipo: 'fala', quem: 'guardiao', expressao: 'choro', texto: 'Wren. (pausa) Wren. (mais alto) Wren Hawkins.' },
    { tipo: 'narracao', texto: 'É a primeira vez que você dá voz a um nome diante de todos. A praça inteira escuta. Maren fecha os olhos e não chora.' },
    { tipo: 'ir', ir: 'vesemir' },
    { rotulo: 'maren', tipo: 'narracao', texto: 'Você toca o braço de Maren. Ela entende. Chama a filha três vezes, com a voz de quem chamava para o jantar. Você não sai do lado dela.' },
    { tipo: 'ir', ir: 'vesemir' },
    { rotulo: 'calar', tipo: 'narracao', texto: 'Você abre a boca e nada sai. Depois de um tempo longo demais, alguém do fundo chama por você. Maren não olha mais na sua direção.' },
    { rotulo: 'vesemir', tipo: 'ramo', casos: [{ condicao: { vivo: 'vesemir' }, ir: 'passaro' }], senao: 'fim' },
    { rotulo: 'passaro', tipo: 'narracao', texto: 'Vesemir se ajoelha na terra nova e deixa ali um pássaro de madeira, pequeno, gasto nas asas. Era da irmã dele.' },
    { tipo: 'fala', quem: 'vesemir', expressao: 'choro', texto: '(para a cova, não para você) Alguém precisa guardar os que não têm mais quem os guarde.' },
    { tipo: 'narracao', texto: 'Pela primeira vez, ele fala com a morta em vez de fugir de uma criança.' },
    // eco da PE-05 (A Irmã de Vesemir)
    { tipo: 'ramo', casos: [{ condicao: { vista: 'sec-pe05-campo' }, ir: 'danka' }], senao: 'fim' },
    { rotulo: 'danka', tipo: 'narracao', texto: 'Ele sabe fazer isso agora. Já fez uma vez, num campo de Eldraven, diante de um nome novo numa pedra.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O vento passa pelos galhos queimados do salgueiro e faz o mesmo barulho de sempre.' },
  ],
};

const EDRAN: CenaDaHistoria = {
  id: 'c11-edran',
  titulo: 'A vontade de Edran',
  capitulo: 11,
  ponto: 'casa-dos-hawkins',
  principal: true,
  condicao: { vista: 'c11-nomes' },
  fundo: 'vila',
  telas: [
    // Rota A sem a cura (o ritual adiado demais): a última corda. Rota A curada ou Rota B: Edran está vivo
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'amigo_curado' } }, ir: 'vivo' },
        { condicao: { rota: 'B' }, ir: 'vivo' },
      ],
      senao: 'febre',
    },
    { rotulo: 'febre', tipo: 'narracao', texto: 'A febre volta de noite e não vai mais embora. Edran está deitado no catre da casa dos Hawkins, as cordas no chão, ao lado.' },
    { tipo: 'fala', quem: 'edran', expressao: 'feliz', texto: 'Não me amarra. (um sorriso torto) Me chama. É melhor.' },
    { tipo: 'narracao', texto: 'Você chama. "Edran." Ele volta. "Edran." Ele volta de novo, mais devagar. Na terceira vez, a coisa dentro dele puxa mais forte que a sua voz.' },
    { tipo: 'fala', quem: 'edran', expressao: 'medo', texto: '(quase sem som) ... {apelido:edran}. (pausa) Queimem. Não quero alimentar aquilo.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'morte', npc: 'edran' }, { tipo: 'flag', id: 'edran_destino', valor: 'morreu' }, { tipo: 'flag', id: 'heranca_do_terreno', valor: true }] },
    { tipo: 'narracao', texto: 'No bolso do casaco dele, o mapa do terreno perto de Trigalva, dobrado em quatro. Agora é seu.' },
    {
      tipo: 'escolha',
      id: 'corpo',
      importante: true,
      pergunta: 'O corpo de Edran.',
      opcoes: [
        { id: 'a', texto: 'Queimar, como ele pediu.', efeitos: [{ tipo: 'somar', id: 'demon_weaker', n: 1 }, { tipo: 'flag', id: 'edran_queimado', valor: true }], ir: 'queimar' },
        // proposta: enterrar deixa o parasita seguir para o norte (demon_stronger +1)
        { id: 'b', texto: 'Enterrá-lo ao lado de Wren.', efeitos: [{ tipo: 'somar', id: 'demon_stronger', n: 1 }], ir: 'enterrar' },
      ],
    },
    { rotulo: 'queimar', tipo: 'narracao', texto: 'A pira é pequena e queima limpa. Quando a fumaça sobe, ela não vai para o norte. Sobe reto.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'enterrar', tipo: 'narracao', texto: 'Você o enterra ao pé do salgueiro. De noite, a terra da cova se mexe uma vez, de leve, como quem se vira no sono. Depois, nada.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'vivo', tipo: 'narracao', texto: 'Edran está sentado na soleira, com o braço apoiado no joelho, olhando o que sobrou da escola.' },
    { tipo: 'ramo', casos: [{ condicao: { relacao: { npc: 'edran', minimo: 25 } }, ir: 'norte' }], senao: 'fica' },
    { rotulo: 'norte', tipo: 'fala', quem: 'edran', texto: '(sem tirar os olhos das cinzas) Você vai ao norte. Eu vou junto. (pausa) Não discute. Eu prometi.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'edran_destino', valor: 'norte' }] },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'fica', tipo: 'fala', quem: 'edran', texto: 'Alguém tem que ajudar essa gente a levantar parede. (pausa) O terreno espera. Ele é bom em esperar.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'edran_destino', valor: 'ficou' }] },
    // NA-04 (A Herdeira do Moinho): a guerra chega à planície; o moinho fica de pé se alguém dos irmãos ficou
    {
      rotulo: 'fim',
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'mill_sold' } }, ir: 'moinho-queimado' },
        { condicao: { ou: [{ flag: { id: 'mill_buyout' } }, { flag: { id: 'mill_year' } }, { flag: { id: 'mill_stay' } }] }, ir: 'moinho-de-pe' },
      ],
      senao: 'madeira',
    },
    { rotulo: 'moinho-queimado', tipo: 'narracao', texto: 'Pela estrada passam carroças de Trigalva, fugindo da planície. O carroceiro conta que o moinho dos Haske queimou: o dono novo fugiu na primeira noite, e ninguém ficou para apagar.' },
    { tipo: 'ir', ir: 'madeira' },
    { rotulo: 'moinho-de-pe', tipo: 'narracao', texto: 'Pela estrada passam carroças de Trigalva, fugindo da planície. O carroceiro conta que o moinho dos Haske ainda está de pé: Bertil não quis sair de perto das mós e passou a noite apagando faísca com farinha molhada.' },
    { rotulo: 'madeira', tipo: 'narracao', texto: 'Lá fora, alguém começa a cortar madeira. O som segue o resto da manhã.' },
  ],
};

const GODRIC: CenaDaHistoria = {
  id: 'c11-godric',
  titulo: 'O que Godric se torna',
  capitulo: 11,
  ponto: 'sala-de-godric',
  principal: true,
  condicao: { vista: 'c11-edran' },
  fundo: 'sala-godric',
  telas: [
    // ecos da PE-02 (O Jantar de Godric) e da PE-03 (As Cartas de Loric)
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'godric_came' } }, ir: 'jantou' }], senao: 'cadeira' },
    { rotulo: 'jantou', tipo: 'fala', quem: 'godric', texto: '(sem tirar os olhos dos papéis) Eu jantei. Uma vez. (pausa) Maren fez o ensopado de cevada. Eu devia ter ido mais.' },
    { rotulo: 'cadeira', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'maren_chair', igual: 'ended' } }, ir: 'sem-cadeira' }], senao: 'cartas' },
    { rotulo: 'sem-cadeira', tipo: 'narracao', texto: 'Você lembra da cozinha dos Hawkins. A terceira cadeira já não está mais na mesa.' },
    { rotulo: 'cartas', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'loric_letters_shared' } }, ir: 'loric' }], senao: 'kray?' },
    { rotulo: 'loric', tipo: 'fala', quem: 'godric', expressao: 'feliz', texto: 'Loric escreveu sete cartas e eu li todas com você. (quase sorri) Ele estava certo numa coisa: não se faz isso sozinho.' },
    // eco da IN-09 (lote S8): o nome entregue aos sobreviventes chega a Godric
    { rotulo: 'kray?', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'burners_survivors' } }, ir: 'kray' }], senao: 'destino' },
    { rotulo: 'kray', tipo: 'narracao', texto: 'Num canto do mapa de Godric, a lápis, um nome que os sobreviventes de Salgueira repetiram até ele ouvir: Osmund Kray. Sublinhado duas vezes.' },
    // regra proposta no CAP_XI.md: amparado (35 ou mais e ficou com ele no Cap. X); corrompido (guardou o parasita ou
    // foi deixado sozinho para seguir a vanguarda); obcecado no resto
    {
      rotulo: 'destino',
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'godric_amparado' } }, ir: 'amparado' },
        { condicao: { ou: [{ flag: { id: 'parasite_kept' } }, { flag: { id: 'seguiu_vanguarda' } }] }, ir: 'corrompido' },
      ],
      senao: 'obcecado',
    },
    { rotulo: 'amparado', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'godric_destino', valor: 'amparado' }] },
    { tipo: 'narracao', texto: 'Godric arruma a sala devagar. Os mapas na parede, os frascos, as notas. Ele parece mais velho e mais presente do que em semanas.' },
    { tipo: 'fala', quem: 'godric', texto: 'Entreguei o posto a Dunstan. (entrega um maço de papéis amarrado com barbante) Fatos: o parasita, os dragões, o mapa. Tudo o que eu sei.' },
    { tipo: 'fala', quem: 'godric', texto: '(pausa) Eu vou ao norte. Como pesquisador, não como chefe. Alguém tem que entender por que ela morreu.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'corrompido', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'godric_destino', valor: 'corrompido' }] },
    { tipo: 'narracao', texto: 'Um baú de arquivos chega à Estação numa carroça sem cocheiro conhecido. No canto da tampa, pequeno, o selo dos Arquivos da Igreja. Um bilhete: "De um admirador."' },
    { tipo: 'narracao', texto: 'Godric abre o baú sozinho. Quando você entra, ele já está de joelhos entre os papéis, e não levanta os olhos.' },
    { tipo: 'fala', quem: 'godric', texto: 'Eles sabem coisas, sabia? Sobre o que tem lá embaixo. Coisas que eu levaria anos para descobrir.' },
    {
      tipo: 'escolha',
      id: 'bau',
      pergunta: 'Godric vai levar o baú.',
      opcoes: [
        { id: 'a', texto: 'Ler alguns papéis antes de deixá-lo ir.', efeitos: [{ tipo: 'flag', id: 'read_chest', valor: true }, { tipo: 'tendencia', eixo: 'saber', n: 1 }], ir: 'ler' },
        { id: 'b', texto: 'Impedir e queimar o baú.', efeitos: [{ tipo: 'relacao', npc: 'godric', n: -3 }, { tipo: 'flag', id: 'bau_queimado', valor: true }], ir: 'queimar' },
        { id: 'c', texto: 'Deixá-lo ir.', ir: 'deixar' },
      ],
    },
    { rotulo: 'ler', tipo: 'narracao', texto: 'Um relatório antigo, de um mosteiro do norte: "o chamado se cala quando a coisa é nomeada". A tinta é mais nova que o papel.' },
    { tipo: 'narracao', texto: 'Godric pega o papel da sua mão sem pedir, fecha o baú e sai com ele pela estrada.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'queimar', tipo: 'narracao', texto: 'O papel velho pega fogo depressa. Godric tenta tirar as folhas das chamas com as mãos nuas.' },
    { tipo: 'fala', quem: 'godric', expressao: 'raiva', texto: '(as mãos queimadas, a voz baixa) Você não tinha o direito. Era o que eu tinha.' },
    { tipo: 'narracao', texto: 'Ele vai embora antes do anoitecer, sem se despedir.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'deixar', tipo: 'narracao', texto: 'Você não diz nada. Godric amarra o baú na carroça e sai pela estrada. Você fica olhando até a poeira assentar. De novo.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'obcecado', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'godric_destino', valor: 'obcecado' }] },
    { tipo: 'narracao', texto: 'A sala de Godric está vazia. A cama não foi desfeita. Na mesa, sob o tinteiro, um bilhete de uma linha só.' },
    { tipo: 'narracao', texto: '"Preciso entender."' },
    { tipo: 'narracao', texto: 'Os mapas da Caverna Muda sumiram da parede. Foi estudar a rachadura nas raízes, sozinho.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'A Estação fica muito quieta depois disso.' },
  ],
};

const KONRAD: CenaDaHistoria = {
  id: 'c11-konrad',
  titulo: 'O Marechal e a ordem',
  capitulo: 11,
  ponto: 'acampamento-de-konrad',
  principal: true,
  condicao: { vista: 'c11-godric' },
  fundo: 'acampamento',
  telas: [
    { tipo: 'narracao', texto: 'Você cavalga sob bandeira branca até o acampamento imperial, fora das muralhas de Eldervar. Zofia vai ao seu lado, o rosto coberto.' },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'teodor_witness' } }, ir: 'com-teodor' }], senao: 'tenda' },
    { rotulo: 'com-teodor', tipo: 'narracao', texto: 'Teodor vem atrás, a pé, com a lousa queimada debaixo do braço.' },
    { rotulo: 'tenda', tipo: 'narracao', texto: 'O Marechal Konrad Vorsk recebe vocês de pé. Você estende a ordem. Ele reconhece o próprio selo antes de ler a primeira linha.' },
    { tipo: 'narracao', texto: 'Ele lê até o fim. Para na bênção de Cassian. Fica em silêncio muito tempo.' },
    // ecos do lote S8 (PE-12, IN-07, IN-09, NA-10, HC-05): o que Konrad já sabe pesa na escolha (só no texto)
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'zofia_papers', igual: 'konrad' } }, ir: 'k-papeis' }], senao: 'k-carta?' },
    { rotulo: 'k-papeis', tipo: 'narracao', texto: 'Ele já conhece essa letra. Leu a lista inteira nos papéis que Zofia trouxe sob bandeira branca: quatorze povoados, e a nota das tochas no pé de cada folha.' },
    { rotulo: 'k-carta?', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'forger_konrad' } }, ir: 'k-carta' }], senao: 'k-nome?' },
    { rotulo: 'k-carta', tipo: 'fala', quem: 'konrad', expressao: 'raiva', texto: '(sem levantar os olhos) O escriba que você me trouxe copiou uma carta para justificar uma marcha que já tinha acontecido. (pausa) Eu marchei por ela.' },
    { rotulo: 'k-nome?', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'burners_konrad' } }, ir: 'k-nome' }], senao: 'k-rapaz?' },
    { rotulo: 'k-nome', tipo: 'narracao', texto: 'Na mesa dele, embaixo do tinteiro, o recado que você mandou de Salgueira. Um nome só: Osmund Kray.' },
    {
      rotulo: 'k-rapaz?',
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'soldier_returned' } }, ir: 'k-rapaz' },
        { condicao: { flag: { id: 'soldier_hanged' } }, ir: 'k-forca' },
      ],
      senao: 'k-urso?',
    },
    { rotulo: 'k-rapaz', tipo: 'fala', quem: 'konrad', texto: 'O rapaz da tocha anda de muleta pela minha enfermaria. Você o trouxe vivo, sob bandeira. (pausa) Eu não esqueço quem devolve os meus.' },
    { tipo: 'ir', ir: 'k-urso?' },
    { rotulo: 'k-forca', tipo: 'narracao', texto: 'Konrad sabe do celeiro de Arvend e da corda no carvalho. Não fala disso. A mandíbula dele fala.' },
    {
      rotulo: 'k-urso?',
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'bear_empire' } }, ir: 'k-urso' },
        { condicao: { flag: { id: 'bear_burned' } }, ir: 'k-couro' },
      ],
      senao: 'escolha',
    },
    { rotulo: 'k-urso', tipo: 'narracao', texto: 'Na porta da tenda, o intendente Voss cumprimenta você com a cabeça. Atrás dele, o couro do urso-de-ferro já é estandarte.' },
    { tipo: 'ir', ir: 'escolha' },
    { rotulo: 'k-couro', tipo: 'narracao', texto: 'Na porta da tenda, o intendente Voss olha para você de lado. A história do couro queimado chegou aos dois lados da guerra.' },
    {
      rotulo: 'escolha',
      tipo: 'escolha',
      id: 'konrad',
      importante: true,
      pergunta: 'O que fazer com a ordem diante de Konrad?',
      opcoes: [
        { id: 'a', texto: 'Mostrá-la a ele em privado, com a testemunha.', efeitos: [{ tipo: 'flag', id: 'konrad', valor: 'voltado' }], ir: 'privado' },
        { id: 'b', texto: 'Expô-lo diante das tropas.', efeitos: [{ tipo: 'flag', id: 'konrad', valor: 'endurecido' }, { tipo: 'flag', id: 'outlawed', valor: true }], ir: 'tropas' },
        {
          id: 'c',
          texto: 'Levar a ordem ao Conselho, a Alaric e Evelyne.',
          efeitos: [{ tipo: 'flag', id: 'konrad', valor: 'conselho' }, { tipo: 'flag', id: 'nocthera_ally', valor: true }],
          ir: 'conselho',
        },
      ],
    },
    { rotulo: 'privado', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'teodor_witness' } }, ir: 'teodor-fala' }], senao: 'zofia-fala' },
    { rotulo: 'teodor-fala', tipo: 'fala', quem: 'teodor', expressao: 'choro', texto: 'Eu estava lá, Marechal. Eu segurei o turíbulo. (a voz falha) Eles benzeram o fogo antes de acender.' },
    { tipo: 'ir', ir: 'voltado' },
    { rotulo: 'zofia-fala', tipo: 'fala', quem: 'zofia', expressao: 'raiva', texto: '(tirando o capuz) Eu servi com o senhor seis anos. O senhor me conhece. Eu vi Salgueira.' },
    { rotulo: 'voltado', tipo: 'narracao', texto: 'Konrad dobra a ordem com cuidado, como se ela pudesse quebrar.' },
    { tipo: 'fala', quem: 'konrad', expressao: 'raiva', texto: 'Mensageiros. Agora. As queimas estão suspensas. Todas as colunas se retiram das aldeias. (pausa) Por ordem minha.' },
    { tipo: 'narracao', texto: 'Antes do anoitecer, chega um corvo de Valdren: Severan destitui o Marechal. Konrad lê, guarda o papel e não tira a farda.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'tropas', tipo: 'narracao', texto: 'Você sobe numa carroça e lê a ordem em voz alta para os soldados, linha por linha, até a assinatura e a bênção.' },
    { tipo: 'narracao', texto: 'Os soldados olham para o Marechal. Konrad olha para você. Algo nele se fecha, como uma porta.' },
    { tipo: 'fala', quem: 'konrad', texto: '(sem levantar a voz) Prendam esse homem. As colunas seguem como foi ordenado.' },
    { tipo: 'narracao', texto: 'Você escapa por pouco, com Zofia, entre os cavalos. Ao amanhecer, há cartazes com o seu rosto nas estradas do Sul. Abaixo: "o Procurado".' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'conselho', tipo: 'narracao', texto: 'Você não deixa a ordem com Konrad. Leva-a à mesa de Alaric, onde Evelyne a lê duas vezes, devagar, e a passa ao rei sem uma palavra.' },
    { tipo: 'fala', quem: 'evelyne', expressao: 'raiva', texto: 'Nocthera não tem mais nada a tratar com o Império. (pausa) Diga ao seu rei que os meus magos estão à disposição dele.' },
    { tipo: 'narracao', texto: 'O que restava da diplomacia acaba ali. No acampamento imperial, Konrad não recebe resposta nenhuma, e as colunas seguem como foi ordenado.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Em volta de Eldervar, as fogueiras do cerco se acendem uma a uma.' },
  ],
};

const LYSENNE: CenaDaHistoria = {
  id: 'c11-lysenne',
  titulo: 'A fuga de Lysenne',
  capitulo: 11,
  ponto: 'muralha-de-eldervar',
  principal: true,
  condicao: { vista: 'c11-konrad' },
  fundo: 'cidade',
  telas: [
    { tipo: 'ramo', casos: [{ condicao: { rota: 'A' }, ir: 'muralha' }], senao: 'estrada' },
    { rotulo: 'muralha', tipo: 'narracao', texto: 'Na primeira noite do cerco, ao pé da muralha, duas figuras descem por uma corda de lençóis amarrados. Lysenne e Caelith.' },
    { tipo: 'ir', ir: 'pede' },
    { rotulo: 'estrada', tipo: 'narracao', texto: 'Na estrada que chega à muralha, duas figuras a cavalo saem do escuro, sem tochas. Lysenne e Caelith, fugindo da comitiva de Evelyne.' },
    { rotulo: 'pede', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'lysenne_bond' } }, ir: 'jardim' }], senao: 'pedido' },
    { rotulo: 'jardim', tipo: 'fala', quem: 'lysenne', texto: '(baixo) Você me ouviu uma vez, no jardim. Me ouve de novo.' },
    { rotulo: 'pedido', tipo: 'fala', quem: 'lysenne', expressao: 'raiva', texto: 'Minha mãe vai usar a guerra para me prender de vez. Eu não volto. (olha para Caelith) Nós não voltamos. Nos tira daqui.' },
    // ecos do PE-09 (A Carta para Lysenne)
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'lysenne_letter', igual: 'lied' } }, ir: 'mentira' }], senao: 'promessa' },
    { rotulo: 'mentira', tipo: 'fala', quem: 'lysenne', expressao: 'choro', texto: '(um riso curto) Eu abri a carta, sabia? Depois. Ela não dizia que sentia a minha falta. (encolhe os ombros) Mas foi bom acreditar por uns meses.' },
    { rotulo: 'promessa', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'caelith_promise' } }, ir: 'caelith' }], senao: 'escolha' },
    { rotulo: 'caelith', tipo: 'fala', quem: 'caelith', texto: '(só para você) Você disse que protegia as duas. Agora é a hora de escolher como.' },
    {
      rotulo: 'escolha',
      tipo: 'escolha',
      id: 'lysenne',
      pergunta: 'Lysenne pede que você a conduza.',
      opcoes: [
        {
          id: 'a',
          texto: 'Ajudá-la a fugir.',
          efeitos: [{ tipo: 'flag', id: 'lysenne', valor: 'fugiu' }, { tipo: 'relacao', npc: 'lysenne', n: 3 }, { tipo: 'tendencia', eixo: 'fuga', n: 1 }, { tipo: 'somar', id: 'evelyne_favor', n: -1 }],
          ir: 'fugir',
        },
        { id: 'b', texto: 'Persuadi-la a ficar e lutar.', efeitos: [{ tipo: 'flag', id: 'lysenne', valor: 'ficou' }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'ficar' },
        {
          id: 'c-carta',
          texto: 'Avisar Evelyne.',
          condicao: { flag: { id: 'lysenne_letter', igual: 'read' } },
          // eco do PE-09: quem leu a carta com ela pesa mais ao entregá-la
          efeitos: [{ tipo: 'flag', id: 'lysenne', valor: 'avisou' }, { tipo: 'relacao', npc: 'lysenne', n: -4 }, { tipo: 'tendencia', eixo: 'poder', n: 1 }],
          ir: 'avisar',
        },
        {
          id: 'c',
          texto: 'Avisar Evelyne.',
          condicao: { ou: [{ flag: { id: 'lysenne_letter', igual: 'refused' } }, { flag: { id: 'lysenne_letter', igual: 'lied' } }, { naoVista: 'sec-pe09-jardim' }] },
          efeitos: [{ tipo: 'flag', id: 'lysenne', valor: 'avisou' }, { tipo: 'relacao', npc: 'lysenne', n: -3 }, { tipo: 'tendencia', eixo: 'poder', n: 1 }],
          ir: 'avisar',
        },
      ],
    },
    { rotulo: 'fugir', tipo: 'narracao', texto: 'Você os leva pela trilha dos pastores, longe das fogueiras. Na bifurcação, Lysenne aperta a sua mão uma vez, forte, e some no escuro com Caelith.' },
    { tipo: 'narracao', texto: 'Evelyne vai saber quem abriu o caminho. Ela sempre sabe.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'ficar', tipo: 'fala', quem: 'guardiao', texto: 'Se você for, a muralha cai. Fica. Depois, ninguém mais te prende.' },
    { tipo: 'narracao', texto: 'Lysenne olha para a cidade, depois para Caelith. Ele assente. Ela sobe de volta pela mesma corda, sem dizer nada.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'avisar', tipo: 'narracao', texto: 'Você manda um recado à tenda de Evelyne. Os guardas chegam antes de Lysenne alcançar a estrada.' },
    { tipo: 'fala', quem: 'lysenne', expressao: 'choro', texto: '(sendo levada, sem gritar) Eu achei que você era diferente.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Do outro lado da muralha, os tambores imperiais começam a bater.' },
  ],
};

const CERCO: CenaDaHistoria = {
  id: 'c11-cerco',
  titulo: 'O cerco de Eldervar',
  capitulo: 11,
  ponto: 'portoes-de-eldervar',
  principal: true,
  condicao: { vista: 'c11-lysenne' },
  fundo: 'cidade',
  telas: [
    { tipo: 'narracao', texto: 'Ao amanhecer, as escadas imperiais batem na muralha. Você está no adarve, ao lado de Brenna.' },
    { tipo: 'luta', id: 'muralha', inimigo: 'oficial-imperial', texto: 'Um oficial imperial chega ao topo da escada antes dos outros.', vitoria: 'Você o empurra escada abaixo, com escudo e tudo.', derrota: 'Ele te prende contra as ameias até que um arqueiro da muralha o acerta no pescoço. Você deve a vida a alguém cujo nome nunca vai saber.' },
    { tipo: 'narracao', texto: 'Ele cai. Outros sobem. A manhã inteira é isso: escadas, pedras, gritos, e o som dos tambores que não para.' },
    // eco do PE-10 (O Plano de Ilaria): a lista de quem vendia grão na fronteira (só no texto, proposta)
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'ilaria_list' } }, ir: 'lista' }], senao: 'pao?' },
    { rotulo: 'lista', tipo: 'narracao', texto: 'Na véspera, Ilaria entregou a Brenna um caderno pequeno: nomes, preços, estradas. Um dos homens do portão norte estava na lista. Esta manhã, ele não está no portão.' },
    // eco da NA-11 (O Pão de Eldervar): o último saco de farinha (só no texto, proposta)
    {
      rotulo: 'pao?',
      tipo: 'ramo',
      casos: [
        { condicao: { vivo: 'brenna', flag: { id: 'siege_morale', igual: 'alto' } }, ir: 'pao-alto' },
        { condicao: { vivo: 'brenna', flag: { id: 'siege_requisition' } }, ir: 'pao-quartel' },
      ],
      senao: 'placar',
    },
    { rotulo: 'pao-alto', tipo: 'fala', quem: 'brenna', texto: '(mastigando o último pedaço de pão, de olho na escada) Ninguém aqui está lutando com fome, {apelido:brenna}. (pausa) Isso eu não esqueço.' },
    { tipo: 'ir', ir: 'placar' },
    { rotulo: 'pao-quartel', tipo: 'fala', quem: 'brenna', expressao: 'feliz', texto: '(sem tirar os olhos do campo) A farinha chegou ao quartel. Obrigada. (pausa) A padeira não veio ver a gente partir o pão.' },
    // SISTEMAS.md 3.3, com base 1 para o placar não ficar negativo: resiste com 4 ou mais (3 na regra), rendição com 2
    // ou 3 (1 ou 2), cai com 1 ou menos (0 ou menos)
    { rotulo: 'placar', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'cerco_pontos', valor: 1 }] },
    ...pontoDoCerco('sul', { flag: { id: 'south_ready', minimo: 1 } }, 1, 'nocthera'),
    ...pontoDoCerco('nocthera', { flag: { id: 'nocthera_ally' } }, 1, 'voltado'),
    ...pontoDoCerco('voltado', { flag: { id: 'konrad', igual: 'voltado' } }, 2, 'depositos'),
    ...pontoDoCerco('depositos', { flag: { id: 'intel_depots' } }, 1, 'ordem'),
    ...pontoDoCerco('ordem', { flag: { id: 'konrad', igual: 'conselho' } }, 1, 'brenna'),
    ...pontoDoCerco('brenna', { vivo: 'brenna' }, 1, 'magia'),
    // proposta do CAP_XI.md 6: a magia de Lysenne segura a muralha (+1)
    ...pontoDoCerco('magia', { flag: { id: 'lysenne', igual: 'ficou' } }, 1, 'guarnicao'),
    ...pontoDoCerco('guarnicao', { flag: { id: 'conselho', igual: 'R1' } }, -1, 'desfecho'),
    {
      rotulo: 'desfecho',
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'cerco_pontos', minimo: 4 } }, ir: 'resiste' },
        { condicao: { flag: { id: 'cerco_pontos', minimo: 2 } }, ir: 'rendicao' },
      ],
      senao: 'cai',
    },
    { rotulo: 'resiste', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'cerco', valor: 'resiste' }] },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'konrad', igual: 'voltado' } }, ir: 'resiste-konrad' }], senao: 'resiste-portoes' },
    { rotulo: 'resiste-konrad', tipo: 'narracao', texto: 'À tarde, metade das colunas imperiais simplesmente não ataca. Os estandartes de Konrad ficam parados na colina, virados para o outro lado.' },
    { rotulo: 'resiste-portoes', tipo: 'narracao', texto: 'Brenna segura os portões até o sol se pôr. Quando a noite cai, as escadas param de bater. Eldervar resiste.' },
    { tipo: 'fala', quem: 'alaric', expressao: 'feliz', texto: '(no adarve, sujo de fuligem, a coroa esquecida em algum lugar) Ainda estamos aqui. (pausa) Ainda estamos aqui.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'rendicao', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'cerco', valor: 'rendicao' }] },
    { tipo: 'narracao', texto: 'No terceiro dia, Hugh sai pelos portões sozinho, desarmado, com um pano branco amarrado ao bastão.' },
    { tipo: 'fala', quem: 'hugh', texto: '(voltando à noite, cansado) O Sul perde a independência. Eldervar não arde. (pausa) Foi o melhor que o papel aceitou.' },
    { tipo: 'narracao', texto: 'Alaric assina em silêncio. Os estandartes dourados descem das torres, um por um. Ninguém morre naquela noite.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'cai', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'cerco', valor: 'cai' }, { tipo: 'morte', npc: 'brenna' }, { tipo: 'flag', id: 'alaric_capturado', valor: true }] },
    { tipo: 'narracao', texto: 'No segundo dia, o portão leste cede. Brenna fica nele até o fim, com a espada e com o nome de cada soldado que passa por ela.' },
    { tipo: 'narracao', texto: 'Alaric é levado acorrentado para o norte, numa carroça fechada. Ilaria fica no paço vazio, com a coroa do pai nas mãos e ninguém para quem entregá-la.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O que quer que tenha acontecido em Eldervar, a guerra Norte-Sul se decidiu ali.' },
  ],
};

const CACA: CenaDaHistoria = {
  id: 'c11-caca',
  titulo: 'A Grande Caça',
  capitulo: 11,
  ponto: 'casa-dos-hawkins',
  principal: true,
  condicao: { vista: 'c11-cerco' },
  fundo: 'vila',
  telas: [
    { tipo: 'narracao', texto: 'Dias depois, um arauto da Igreja lê a proclamação na praça de Salgueira, de cima de um cavalo, sem descer.' },
    { tipo: 'narracao', texto: '"Em nome da proteção dos fiéis contra os dragões do norte, o Imperador Severan convoca a Grande Caça."' },
    { tipo: 'narracao', texto: 'Uma cruzada. Uma coluna de clérigos já partiu à frente do exército, sob o comando do Inquisidor Cassian Torvell.' },
    { tipo: 'fala', quem: 'zofia', expressao: 'medo', texto: '(depois que o arauto vai embora) Eles vão matá-lo antes de vocês chegarem. Seja o que for que está lá em cima.' },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'named_wren' } }, ir: 'maren' }], senao: 'caderno' },
    { rotulo: 'maren', tipo: 'fala', quem: 'maren', expressao: 'choro', texto: '(com a sacola pronta no ombro) Você chamou o nome dela na frente de todo mundo. (pausa) Se for pelas aldeias, me espere. Eu vou junto.' },
    { rotulo: 'caderno', tipo: 'narracao', texto: 'Você leva a mão ao peito. O caderno de Wren está ali, debaixo da camisa, onde fica desde as cinzas.' },
    { tipo: 'narracao', texto: 'Ao norte, as montanhas estão brancas pela primeira vez no ano.' },
    { tipo: 'ramo', casos: [{ condicao: { vivo: 'vesemir' }, ir: 'vesemir' }], senao: 'fim' },
    { rotulo: 'vesemir', tipo: 'fala', quem: 'vesemir', expressao: 'raiva', texto: '(já selando o cavalo) Agora.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Você decide. Vai ao norte.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'capitulo', n: 12 }] },
  ],
};

export const CENAS_DO_CAPITULO_11: readonly CenaDaHistoria[] = [NOMES, EDRAN, GODRIC, KONRAD, LYSENNE, CERCO, CACA];
