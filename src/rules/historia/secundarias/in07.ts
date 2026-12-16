import type { CenaDaHistoria } from '../tipos';

/**
 * IN-07 — A Carta Forjada (`SEC_INVESTIGACOES.md`, aprovado em 29/11/2026). Nas duas rotas, do Dia da Brasa ao fim do
 * Cap. XII, nas Planícies de Arvend. Uma carta com o selo de Alaric diz que o rei ordenou o ataque a Reth. Três pistas
 * (`in07_clues`): o selo invertido e o tinteiro de chancelaria imperial; a cera de um fornecedor de Valdren; o escriba
 * (FIG-22) pago por um capitão para copiá-la depois que Reth caiu. Quem encomendou **não é identificado**. Levar o
 * escriba a Konrad (Poder +1, Konrad +2), a Alaric (Laço +1), soltá-lo ou queimar a carta. Konrad sabe no Cap. XI.
 * Textos: **proposta, a confirmar**.
 */

const CARTA: CenaDaHistoria = {
  id: 'sec-in07-carta',
  titulo: 'A carta',
  capitulo: 10,
  ponto: 'abrigo-de-refugiados',
  missao: 'sec-in-07',
  fundo: 'acampamento',
  telas: [
    { tipo: 'narracao', texto: 'No abrigo de refugiados, entre as fogueiras, um homem de capa de mensageiro de Eldervar segura um papel como quem segura uma cobra.' },
    { tipo: 'fala', quem: 'mensageiro-de-eldervar', texto: 'Cole Ashby, mensageiro do rei. (estende o papel) Esta carta circula nas aldeias, {apelido:mensageiro-de-eldervar}. Diz que o rei ordenou o ataque a Reth. (pausa) Eu estava no Salão naquela semana. Ele não ordenou nada.' },
    {
      tipo: 'investigar',
      id: 'carta',
      texto: 'A carta.',
      minimo: 2,
      pontos: [
        { id: 'selo', rotulo: 'O selo', x: 30, y: 70, texto: 'O selo de Alaric, bem feito. Mas a coroa está de cabeça para baixo: quem copiou trabalhou com o anel de outro, do avesso.', efeitos: [{ tipo: 'somar', id: 'in07_clues', n: 1 }] },
        { id: 'tinta', rotulo: 'A tinta', x: 54, y: 40, texto: 'Tinta ferrogálica, preta-azulada, de secagem lenta. É a tinta das chancelarias imperiais. Em Eldervar se usa tinta de fuligem.' },
        { id: 'cera', rotulo: 'A cera', x: 78, y: 64, texto: 'A cera tem fios de linho misturados, um costume dos cereiros de Valdren. Na borda, a marca de um fornecedor: um "H" dentro de uma vela.', efeitos: [{ tipo: 'somar', id: 'in07_clues', n: 1 }] },
      ],
    },
    { tipo: 'fala', quem: 'mensageiro-de-eldervar', texto: '(guardando o papel) Se o senhor achar quem escreveu, eu levo a notícia aonde o senhor mandar.' },
  ],
};

const ESCRIBA: CenaDaHistoria = {
  id: 'sec-in07-escriba',
  titulo: 'O escriba',
  capitulo: 10,
  ponto: 'abrigo-de-refugiados',
  missao: 'sec-in-07',
  condicao: { vista: 'sec-in07-carta' },
  fundo: 'acampamento',
  telas: [
    { tipo: 'narracao', texto: 'O cereiro do "H" fechou a loja e fugiu com a guerra. Mas um dos fregueses dele dorme no mesmo abrigo, numa esteira no canto: um homem magro de dedos manchados de azul.' },
    { tipo: 'fala', quem: 'escriba', expressao: 'medo', texto: '(antes de você dizer qualquer coisa) Lothar Fenn. Eu sei por que o senhor veio. (as mãos tremem) Eu sabia que alguém ia vir.' },
    { tipo: 'fala', quem: 'escriba', texto: 'Um capitão me pagou. Doze coroas de prata para copiar uma carta com o selo do rei do Sul. (engole) Eu copiei três dias depois de Reth cair. Depois, senhor. Para explicar a marcha.' },
    { tipo: 'fala', quem: 'escriba', texto: 'Ele não disse o nome. Eu não perguntei. Num ofício como o meu, quem pergunta não envelhece.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'in07_clues', n: 1 }] },
    {
      tipo: 'escolha',
      id: 'escriba',
      importante: true,
      pergunta: 'O que fazer com o escriba?',
      opcoes: [
        { id: 'a', texto: 'Levá-lo ao Marechal Konrad, sob bandeira branca.', efeitos: [{ tipo: 'flag', id: 'forger_konrad', valor: true }, { tipo: 'tendencia', eixo: 'poder', n: 1 }, { tipo: 'relacao', npc: 'konrad', n: 2 }], ir: 'konrad' },
        { id: 'b', texto: 'Levá-lo a Alaric, como prova.', efeitos: [{ tipo: 'flag', id: 'forger_alaric', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'alaric' },
        { id: 'c', texto: 'Deixá-lo partir.', efeitos: [{ tipo: 'flag', id: 'forger_free', valor: true }, { tipo: 'relacao', npc: 'escriba', n: 3 }], ir: 'partir' },
        { id: 'd', texto: 'Queimar a carta.', efeitos: [{ tipo: 'flag', id: 'forger_burned', valor: true }], ir: 'queimar' },
      ],
    },
    { rotulo: 'konrad', tipo: 'narracao', texto: 'Konrad ouve a confissão inteira de pé, sem interromper. Quando o escriba termina, o Marechal pede a carta, olha o selo invertido contra a luz e fica muito tempo calado.' },
    { tipo: 'fala', quem: 'konrad', texto: '(devolvendo a carta ao ajudante) Arquive. E descubra qual capitão tem doze coroas de prata a menos. (para você) Eu não gosto que mintam por mim. Nem depois.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'alaric', tipo: 'narracao', texto: 'Alaric manda ler a confissão em voz alta no Salão das Coroas, com o escriba presente e a carta passada de mão em mão. Cole Ashby leva a notícia às aldeias no dia seguinte.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'partir', tipo: 'narracao', texto: 'Você aponta a estrada. Lothar Fenn olha para você como se não tivesse entendido, depois junta a esteira e vai, sem correr, e some na primeira curva.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'queimar', tipo: 'narracao', texto: 'A carta queima depressa, com cheiro de linho. Cole Ashby olha as cinzas e balança a cabeça: sem papel, é a palavra dele contra a de todas as aldeias.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Quem pagou as doze coroas continua sem nome. A carta já tinha circulado. Isso ninguém desfaz.' },
  ],
};

export const CENAS_DE_IN07: readonly CenaDaHistoria[] = [CARTA, ESCRIBA];
