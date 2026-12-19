import type { CenaDaHistoria } from '../tipos';

/**
 * HC-05 — O Contrato Duplo (`SEC_CONTRATOS.md`, aprovado em 29/11/2026). Nas duas rotas, do Dia da Brasa ao fim do
 * Cap. XII, nas Planícies de Arvend. Corvin (se vivo; senão, o capitão de Eldervar) traz dois contratos para o mesmo
 * urso-de-ferro: o intendente imperial paga cinquenta coroas pelo couro (vira estandarte); o capitão de Eldervar, trinta
 * e uma dívida perdoada. Duas pistas (`hc05_clues`). Matar o urso (**luta na arena**) e entregar ao Império (Poder +1,
 * Konrad +1), a Eldervar (Laço +1, Brenna +1) ou queimar o couro; ou poupá-lo (`eco_spared` +1). O intendente fala do
 * Guardião na cena do Marechal. Textos: **proposta, a confirmar**.
 */

const CONTRATOS: CenaDaHistoria = {
  id: 'sec-hc05-contratos',
  titulo: 'Dois contratos',
  capitulo: 10,
  ponto: 'clareira-do-urso',
  missao: 'sec-hc-05',
  fundo: 'floresta',
  telas: [
    { tipo: 'ramo', casos: [{ condicao: { vivo: 'corvin' }, ir: 'corvin' }], senao: 'capitao' },
    { rotulo: 'corvin', tipo: 'fala', quem: 'corvin', expressao: 'feliz', texto: '(abanando dois papéis) Olha só, {apelido:corvin}. Dois contratos para o mesmo animal. Um paga em ouro, o outro em pão. (sorri torto) Eu fico com a comissão de qualquer um.' },
    { tipo: 'ir', ir: 'contratos' },
    { rotulo: 'capitao', tipo: 'fala', quem: 'capitao-de-eldervar', texto: 'Capitão Harlan Reed, de Eldervar. (estende um papel) Tem um urso rondando a aldeia de Pedra-Funda. E tem um intendente imperial querendo o mesmo urso. Eu prefiro que seja você.' },
    { rotulo: 'contratos', tipo: 'narracao', texto: 'Contrato de Valdren: cinquenta coroas pelo couro inteiro de um urso-de-ferro. Contrato de Eldervar: trinta coroas e o perdão da dívida de grão de Pedra-Funda com o celeiro do rei.' },
    { tipo: 'fala', quem: 'intendente', texto: 'Albrecht Voss, intendente. (sem tirar as luvas) Couro de urso-de-ferro não fura, {apelido:intendente}. O regimento faz dele o estandarte. Um estandarte que não rasga é um regimento que não recua.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'hc05_clues', n: 1 }] },
    { tipo: 'narracao', texto: 'Os rastros do urso começam na beira da clareira, perto de Pedra-Funda.' },
  ],
};

const CLAREIRA: CenaDaHistoria = {
  id: 'sec-hc05-clareira',
  titulo: 'O urso-de-ferro',
  capitulo: 10,
  ponto: 'clareira-do-urso',
  missao: 'sec-hc-05',
  condicao: { vista: 'sec-hc05-contratos' },
  fundo: 'floresta',
  telas: [
    { tipo: 'narracao', texto: 'Você acha o urso ao meio-dia, dormindo ao sol numa pedra. O pelo é cinza de ferro, grosso como cerda de escova. O focinho é branco. Os dentes, gastos até a gengiva.' },
    { tipo: 'narracao', texto: 'Em Pedra-Funda, as crianças sabem dele. Vem às hortas no outono, come as abóboras caídas e vai embora. Nunca atacou ninguém. Nem cachorro.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'hc05_clues', n: 1 }, { tipo: 'verbete', id: 'urso-de-ferro' }] },
    { tipo: 'narracao', texto: 'Pelos dois lados da clareira chegam homens armados. De um, o intendente Voss com seis lanceiros. Do outro, o Capitão Reed com a milícia da aldeia. Todos olham para você.' },
    {
      tipo: 'escolha',
      id: 'lados',
      pergunta: 'Com quem você fala primeiro?',
      opcoes: [
        { id: 'a', texto: 'Com o intendente.', efeitos: [{ tipo: 'relacao', npc: 'konrad', n: 1 }], ir: 'intendente' },
        { id: 'b', texto: 'Com o capitão.', efeitos: [{ tipo: 'relacao', npc: 'brenna', n: 1 }], ir: 'capitao' },
        { id: 'c', texto: 'Com Corvin.', condicao: { vivo: 'corvin' }, efeitos: [{ tipo: 'relacao', npc: 'corvin', n: 1 }], ir: 'corvin' },
      ],
    },
    { rotulo: 'intendente', tipo: 'fala', quem: 'intendente', texto: 'O Marechal gosta de saber quem coopera. (pausa) Eu escrevo relatórios, {apelido:intendente}. Muitos.' },
    { tipo: 'ir', ir: 'decisao' },
    { rotulo: 'capitao', tipo: 'fala', quem: 'capitao-de-eldervar', texto: '(baixo) Se o couro for para eles, vira bandeira na frente da coluna que vem para cá. Pense nisso.' },
    { tipo: 'ir', ir: 'decisao' },
    { rotulo: 'corvin', tipo: 'fala', quem: 'corvin', texto: '(coçando a nuca) Sabe o que eu acho? Que urso velho não tem lado. (pausa) E que eu não devia ter aceitado nenhum dos dois.' },
    {
      rotulo: 'decisao',
      tipo: 'escolha',
      id: 'urso',
      importante: true,
      pergunta: 'O que fazer com o urso?',
      opcoes: [
        { id: 'a', texto: 'Matar e entregar o couro ao Império.', efeitos: [{ tipo: 'flag', id: 'bear_empire', valor: true }, { tipo: 'tendencia', eixo: 'poder', n: 1 }, { tipo: 'relacao', npc: 'konrad', n: 1 }], ir: 'matar' },
        { id: 'b', texto: 'Matar e entregar o couro a Eldervar.', efeitos: [{ tipo: 'flag', id: 'bear_south', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }, { tipo: 'relacao', npc: 'brenna', n: 1 }], ir: 'matar' },
        { id: 'c', texto: 'Matar e queimar o couro, para ninguém ficar com ele.', efeitos: [{ tipo: 'flag', id: 'bear_burned', valor: true }], ir: 'matar' },
        { id: 'd', texto: 'Poupá-lo, e dizer aos dois que ele fugiu.', efeitos: [{ tipo: 'flag', id: 'bear_spared', valor: true }, { tipo: 'somar', id: 'eco_spared', n: 1 }], ir: 'poupar' },
      ],
    },
    { rotulo: 'matar', tipo: 'narracao', texto: 'O urso acorda com o seu passo. Levanta devagar, maior do que parecia deitado, e olha para você com os olhos leitosos de bicho velho.' },
    { tipo: 'luta', id: 'urso-de-ferro', inimigo: 'urso-de-ferro', texto: 'O couro dele não fura fácil.', vitoria: 'Você acha a junta entre as placas de ferro.', derrota: 'Ele te joga contra uma árvore. Quando você abre os olhos, ele já está deitado, sangrando de tudo o que você acertou antes.' },
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'bear_empire' } }, ir: 'imperio' },
        { condicao: { flag: { id: 'bear_south' } }, ir: 'sul' },
      ],
      senao: 'queimar',
    },
    { rotulo: 'imperio', tipo: 'narracao', texto: 'Voss conta as cinquenta coroas na sua mão, uma por uma. Os lanceiros enrolam o couro e o amarram no cavalo de carga. A milícia de Pedra-Funda vai embora sem olhar para você.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'sul', tipo: 'narracao', texto: 'O Capitão Reed rasga a nota da dívida na frente da aldeia. O couro vai para Eldervar, onde as costureiras do rei fazem dele um estandarte do Sul. Voss parte sem dizer nada. Escreve depois.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'queimar', tipo: 'narracao', texto: 'Você arrasta o couro para a fogueira na frente dos dois. Demora a pegar. Voss grita; Reed grita mais alto. No fim, os dois lados vão embora furiosos, e a história vai com eles.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'poupar', tipo: 'narracao', texto: 'Você faz barulho, bate palmas, joga pedras na pedra, até o urso acordar assustado e sumir no mato. Para os dois lados, você abre as mãos: fugiu.' },
    { tipo: 'narracao', texto: 'Ninguém acredita. Ninguém consegue provar o contrário. No outono, as abóboras de Pedra-Funda continuam sumindo.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'A clareira fica vazia. Na pedra, o lugar onde o urso dormia ainda está morno.' },
  ],
};

export const CENAS_DE_HC05: readonly CenaDaHistoria[] = [CONTRATOS, CLAREIRA];
