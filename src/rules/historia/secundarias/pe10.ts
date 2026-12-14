import type { CenaDaHistoria } from '../tipos';

/**
 * PE-10 — O Plano de Ilaria (`SEC_PERSONAGEM_2.md`, aprovado em 29/11/2026). Só na Rota A, do regresso da serra ao fim
 * do Cap. IX; Ilaria viva e com relação 10 ou mais. Ela vira "Illa", filha de um moleiro, e o Guardião, o primo. Contar a
 * Brenna ou recusar encerra a missão (`pe10_refused`). Na aldeia de fronteira, o chefe (FIG-30) troca grão por sal com o
 * depósito imperial: expor com o título dela, ameaçar ou anotar tudo (a lista: `south_ready` +1). No cerco do Cap. XI, a
 * lista vira um espião a menos (só no texto). Textos: **proposta, a confirmar**.
 */

const PRIMO: CenaDaHistoria = {
  id: 'sec-pe10-primo',
  titulo: 'Illa',
  capitulo: 8,
  ponto: 'portoes-de-eldervar',
  missao: 'sec-pe-10',
  fundo: 'cidade',
  telas: [
    { tipo: 'narracao', texto: 'Nos portões de Eldervar, uma moça de capuz de lã grossa espera encostada no muro. Quando você passa, ela segura a sua manga.' },
    { tipo: 'fala', quem: 'ilaria', texto: '(baixinho, tirando o capuz um palmo) Senhor Guardião. Preciso de um primo. Alguém que ninguém olhe. (pausa) Aqui fora eu sou a Illa, filha de um moleiro. Vou visitar uma aldeia da fronteira e quero ver o Sul como ele é quando não tem princesa olhando.' },
    {
      tipo: 'escolha',
      id: 'primo',
      pergunta: 'O pedido de Ilaria.',
      opcoes: [
        { id: 'a', texto: 'Ser o primo dela.', efeitos: [{ tipo: 'relacao', npc: 'ilaria', n: 2 }], ir: 'aceitar' },
        { id: 'b', texto: 'Contar a Brenna.', efeitos: [{ tipo: 'relacao', npc: 'ilaria', n: -3 }, { tipo: 'flag', id: 'pe10_refused', valor: true }], ir: 'brenna' },
        { id: 'c', texto: 'Recusar.', efeitos: [{ tipo: 'flag', id: 'pe10_refused', valor: true }], ir: 'recusar' },
      ],
    },
    { rotulo: 'aceitar', tipo: 'fala', quem: 'ilaria', expressao: 'feliz', texto: '(sorri como criança) Então anda torto, primo. E não me chama de "senhora" na frente de ninguém.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'brenna', tipo: 'narracao', texto: 'Brenna escuta você até o fim e manda dois guardas aos portões. Ilaria volta ao paço entre eles, de capuz abaixado.' },
    { tipo: 'fala', quem: 'ilaria', texto: '(ao passar por você, sem parar) Você me trairia. (pausa) Já traiu. Bom saber.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'recusar', tipo: 'fala', quem: 'ilaria', texto: '(pondo o capuz de volta) Tudo bem. (pausa) Eu vou pedir a outro. Ou não vou.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Os portões se abrem para uma carroça de feno. A estrada da fronteira começa logo ali.' },
  ],
};

const ALDEIA: CenaDaHistoria = {
  id: 'sec-pe10-aldeia',
  titulo: 'O sal da fronteira',
  capitulo: 8,
  ponto: 'portoes-de-eldervar',
  missao: 'sec-pe-10',
  condicao: { vista: 'sec-pe10-primo', semFlag: 'pe10_refused' },
  fundo: 'estrada',
  telas: [
    { tipo: 'narracao', texto: 'Dois dias de carroça até uma aldeia de fronteira: vinte casas, um celeiro grande demais e sacos de sal empilhados na porta do chefe.' },
    { tipo: 'fala', quem: 'chefe-da-fronteira', texto: 'Bors Kettle. (desconfiado, depois simpático) Primos de moleiro, é? Comam com a gente. Aqui ninguém passa fome.' },
    { tipo: 'narracao', texto: 'De noite, Ilaria volta do celeiro pálida. Os sacos de grão da colheita têm uma marca de intendência. A mesma do depósito imperial do outro lado da fronteira. O chefe troca o trigo por sal.' },
    { tipo: 'fala', quem: 'chefe-da-fronteira', texto: '(quando vocês perguntam, sem baixar a voz) E daí? O sal do Sul não chega aqui faz um ano. Eles pagam. (os aldeões em volta concordam) Ele nos dá sal.' },
    { tipo: 'fala', quem: 'ilaria', texto: '(para você, baixo) Esse grão vai alimentar quem vem para cá. (pausa) E sem o sal, esta gente apodrece a carne no inverno.' },
    {
      tipo: 'escolha',
      id: 'chefe',
      importante: true,
      pergunta: 'O que fazer com o chefe?',
      opcoes: [
        { id: 'a', texto: 'Deixar Ilaria dizer quem é e mandar parar.', efeitos: [{ tipo: 'flag', id: 'ilaria_visit', valor: 'exposed' }, { tipo: 'relacao', npc: 'ilaria', n: 1 }], ir: 'expor' },
        { id: 'b', texto: 'Ameaçar o chefe você mesmo.', efeitos: [{ tipo: 'flag', id: 'ilaria_visit', valor: 'threatened' }], ir: 'ameacar' },
        { id: 'c', texto: 'Deixar passar e anotar tudo: nomes, preços, datas.', efeitos: [{ tipo: 'flag', id: 'ilaria_visit', valor: 'noted' }, { tipo: 'flag', id: 'ilaria_list', valor: true }, { tipo: 'somar', id: 'south_ready', n: 1 }, { tipo: 'relacao', npc: 'ilaria', n: 1 }], ir: 'anotar' },
      ],
    },
    { rotulo: 'expor', tipo: 'narracao', texto: 'Ilaria tira o capuz no meio da praça. "Ilaria Veyrond." O chefe se ajoelha na lama. O grão para de sair. O sal também.' },
    { tipo: 'narracao', texto: 'Em uma semana, Brenna e Hugh sabem da visita. Na fronteira, a contam como a história da "Illa", a princesa que veio de carroça.' },
    { tipo: 'ir', ir: 'volta' },
    { rotulo: 'ameacar', tipo: 'narracao', texto: 'Você fala com Bors atrás do celeiro, perto demais, baixo demais. Ele para de vender. Na manhã seguinte, ninguém na aldeia olha para vocês.' },
    { tipo: 'fala', quem: 'ilaria', texto: '(na carroça, de volta) Funcionou. (pausa) Eu não gostei de ver funcionar.' },
    { tipo: 'ir', ir: 'volta' },
    { rotulo: 'anotar', tipo: 'narracao', texto: 'Vocês ficam mais dois dias, comendo o pão do chefe e contando sacos. Ilaria escreve tudo num caderno pequeno: quem vende, quanto, para quem, por qual estrada.' },
    { rotulo: 'volta', tipo: 'fala', quem: 'ilaria', texto: '(sozinha, na boleia, quase para ela mesma) Eu recuso ferir civis. Mas e se não ferir for o que fere?' },
    {
      tipo: 'escolha',
      id: 'pergunta',
      pergunta: 'Ilaria espera uma resposta.',
      opcoes: [
        { id: 'a', texto: '"Essa pergunta é sua."', efeitos: [{ tipo: 'relacao', npc: 'ilaria', n: 1 }], ir: 'dela' },
        { id: 'b', texto: '"Com a lista, você decide melhor."', efeitos: [{ tipo: 'relacao', npc: 'ilaria', n: 2 }], ir: 'lista' },
        { id: 'c', texto: '"A coroa é isso."', efeitos: [{ tipo: 'relacao', npc: 'ilaria', n: -1 }], ir: 'coroa' },
      ],
    },
    { rotulo: 'dela', tipo: 'fala', quem: 'ilaria', texto: '(olhando a estrada) É. É minha. (pausa) Ninguém tinha me deixado ficar com uma pergunta antes.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'lista', tipo: 'fala', quem: 'ilaria', texto: '(apertando o caderno contra o peito) Decidir com números na mão. Meu pai nunca fez isso. (pausa) Talvez seja por isso.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'coroa', tipo: 'fala', quem: 'ilaria', texto: '(fria) Então eu vou ser uma péssima rainha. (vira o rosto) Ótimo.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Nos portões de Eldervar, Illa põe o capuz pela última vez e volta a ser Ilaria Veyrond.' },
  ],
};

export const CENAS_DE_PE10: readonly CenaDaHistoria[] = [PRIMO, ALDEIA];
