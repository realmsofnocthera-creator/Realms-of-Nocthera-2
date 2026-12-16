import type { CenaDaHistoria } from '../tipos';

/**
 * NA-05 — O Retrato de Quem Não Posou (`SEC_NARRATIVAS_1.md`, aprovado em 29/11/2026). Nas duas rotas, da festa de
 * Salgueira ao fim do Cap. IX. Uma pintora itinerante (SEC-12) quer retratar o Guardião e não sabe com que nome assinar.
 * Cada um lembra uma coisa diferente dele, e ninguém lembra o rosto. Com rosto, sem rosto ou destruído. O rosto (ou a
 * falta dele) aparece no nome público do Cap. XII. Textos: **proposta, a confirmar**.
 */

const PEDIDO: CenaDaHistoria = {
  id: 'sec-na05-pedido',
  titulo: 'A pintora',
  capitulo: 8,
  ponto: 'cavalete-da-pintora',
  missao: 'sec-na-05',
  fundo: 'vila',
  telas: [
    { tipo: 'narracao', texto: 'Um cavalete na ponta da praça. Uma mulher de uns quarenta anos, com tinta até os cotovelos, pinta a festa sem olhar para a tela.' },
    { tipo: 'fala', quem: 'pintora', expressao: 'feliz', texto: 'Odile Varenne. (aponta o pincel para você) Você. Faz meia hora que eu tento te pôr no quadro e você nunca está em lugar nenhum. (sorri) Eu assino cada retrato. Qual é o seu nome?' },
    {
      tipo: 'escolha',
      id: 'nome',
      pergunta: 'O nome.',
      opcoes: [
        { id: 'a', texto: '"Eu não tenho um."', efeitos: [{ tipo: 'relacao', npc: 'pintora', n: 2 }], ir: 'sem-nome' },
        { id: 'b', texto: 'Dar um nome qualquer.', efeitos: [{ tipo: 'relacao', npc: 'pintora', n: -1 }], ir: 'falso' },
        { id: 'c', texto: 'Não responder.', ir: 'calado' },
      ],
    },
    { rotulo: 'sem-nome', tipo: 'fala', quem: 'pintora', texto: '(o pincel para no ar) Ninguém nunca me disse isso. (anota alguma coisa na borda da tela) Então eu vou ter de pintar você pelos outros.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'falso', tipo: 'fala', quem: 'pintora', texto: '(rindo baixo) Não. Esse não é o seu. Dá para ver na boca de quem diz. (volta à tela) Tudo bem. Eu pergunto aos outros.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'calado', tipo: 'narracao', texto: 'Você não responde. Ela sorri, como quem ganhou alguma coisa.' },
    { tipo: 'fala', quem: 'pintora', texto: 'Melhor ainda. Eu pergunto aos outros.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Ela vira uma tela nova, em branco, e escreve no canto: "o que ninguém viu inteiro".' },
  ],
};

const QUADRO: CenaDaHistoria = {
  id: 'sec-na05-quadro',
  titulo: 'O que os outros lembram',
  capitulo: 8,
  ponto: 'cavalete-da-pintora',
  missao: 'sec-na-05',
  condicao: { vista: 'sec-na05-pedido' },
  fundo: 'vila',
  telas: [
    { tipo: 'narracao', texto: 'Dois dias depois, Odile tem a tela cheia de esboços pequenos. Nenhum é de um rosto.' },
    {
      tipo: 'escolha',
      id: 'entrevistas',
      pergunta: 'Ela vai perguntar a quem conhece você.',
      opcoes: [
        { id: 'a', texto: 'Ir junto e ouvir o que dizem.', efeitos: [{ tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'junto' },
        { id: 'b', texto: 'Ficar à parte.', ir: 'parte' },
      ],
    },
    { rotulo: 'junto', tipo: 'narracao', texto: 'Você vai junto, um passo atrás dela. É estranho ouvir os outros falarem de você como de alguém que não está ali.' },
    { tipo: 'ramo', casos: [{ condicao: { rota: 'A', vivo: 'edran' }, ir: 'edran' }, { condicao: { vivo: 'rhys' }, ir: 'rhys' }], senao: 'maren' },
    { rotulo: 'edran', tipo: 'fala', quem: 'edran', texto: 'O passo. (pensa) Anda sem barulho, mas não é de propósito. É como se o chão já conhecesse.' },
    { tipo: 'ir', ir: 'maren' },
    { rotulo: 'rhys', tipo: 'fala', quem: 'rhys', texto: 'O passo. Pisa onde eu ia pisar, só que antes.' },
    { rotulo: 'maren', tipo: 'fala', quem: 'maren', texto: 'As mãos. Ficam paradas quando todo mundo mexe as suas. (pausa) Eu reparo em mãos. É da escola.' },
    { tipo: 'ramo', casos: [{ condicao: { vivo: 'wren' }, ir: 'wren' }], senao: 'vesemir?' },
    { rotulo: 'wren', tipo: 'fala', quem: 'wren', texto: 'As costas! (rindo) Porque ele sempre fica atrás. Eu conheço mais as costas dele que a cara.' },
    { rotulo: 'vesemir?', tipo: 'ramo', casos: [{ condicao: { vivo: 'vesemir' }, ir: 'vesemir' }], senao: 'esboco' },
    { rotulo: 'vesemir', tipo: 'fala', quem: 'vesemir', texto: '(depois de muito tempo) Os olhos. Olham o que os outros não querem olhar. (vira as costas) Pinte só isso.' },
    { tipo: 'ir', ir: 'esboco' },
    { rotulo: 'parte', tipo: 'narracao', texto: 'Você fica do outro lado da praça. De longe, vê cada um apontar para uma parte do próprio corpo: o pé, a mão, as costas, os olhos.' },
    { rotulo: 'esboco', tipo: 'narracao', texto: 'Odile mostra o esboço: um vulto de costas, uma mão parada, uma luz onde devia estar a cabeça. Ninguém lembrou o rosto inteiro.' },
    { tipo: 'fala', quem: 'pintora', texto: 'Falta uma coisa. (olha para você) Ou não falta. Você decide.' },
    {
      tipo: 'escolha',
      id: 'retrato',
      importante: true,
      pergunta: 'O retrato.',
      opcoes: [
        { id: 'a', texto: 'Posar para ela. Dar o rosto.', efeitos: [{ tipo: 'flag', id: 'portrait_face', valor: true }, { tipo: 'relacao', npc: 'pintora', n: 1 }], ir: 'rosto' },
        { id: 'b', texto: 'Pedir que pinte só o que os outros lembram.', efeitos: [{ tipo: 'flag', id: 'portrait_faceless', valor: true }], ir: 'sem-rosto' },
        { id: 'c', texto: 'Pedir que destrua o esboço.', efeitos: [{ tipo: 'flag', id: 'portrait_none', valor: true }, { tipo: 'relacao', npc: 'pintora', n: -1 }], ir: 'destruir' },
      ],
    },
    { rotulo: 'rosto', tipo: 'narracao', texto: 'Uma tarde inteira sentado num banco, sem se mexer. Quando ela vira a tela, é você. Um rosto que você mesmo quase não conhece.' },
    { tipo: 'fala', quem: 'pintora', texto: '(assinando no canto) "Sem título." (pausa) Mas agora todo mundo vai saber quem é.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'sem-rosto', tipo: 'narracao', texto: 'Ela termina o quadro do jeito que está: o passo, as mãos, as costas, os olhos, e uma luz no lugar do rosto.' },
    { tipo: 'fala', quem: 'pintora', texto: '(assinando, devagar) Vou pôr o nome de quem mais falou de você. É o mais perto que eu chego.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'destruir', tipo: 'narracao', texto: 'Odile olha você um momento, depois rasga o esboço em quatro. Guarda o pedaço de carvão no bolso, não a folha.' },
    { tipo: 'fala', quem: 'pintora', texto: 'Tudo bem. (limpando as mãos) Tem gente que só existe enquanto ninguém olha.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'A festa continua na praça. Ninguém mais repara no cavalete.' },
  ],
};

export const CENAS_DE_NA05: readonly CenaDaHistoria[] = [PEDIDO, QUADRO];
