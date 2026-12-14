import type { CenaDaHistoria } from '../tipos';

/**
 * NA-03 — A Dívida do Estalajadeiro (`SEC_NARRATIVAS_1.md`, aprovado em 29/11/2026). Um estalajadeiro paga com serviços,
 * há trinta anos, uma dívida a um fantasma. Sem ecos. Textos da implementação: **proposta, a confirmar**.
 */

const MEIA_NOITE: CenaDaHistoria = {
  id: 'sec-na03-meia-noite',
  titulo: 'A Estalagem do Ganso Cego',
  capitulo: 4,
  ponto: 'estalagem-ganso-cego',
  missao: 'sec-na-03',
  fundo: 'estalagem',
  telas: [
    { tipo: 'narracao', texto: 'A lareira está acesa em pleno dia. As camas estão feitas e ninguém dorme nelas.' },
    { tipo: 'fala', quem: 'estalajadeiro', texto: 'Cama, sopa e vinho, de graça. Só uma condição: não pergunte nada.' },
    { tipo: 'narracao', texto: 'Você pergunta.' },
    { tipo: 'narracao', texto: 'À meia-noite, Hobb Fennick está de joelhos diante da lareira, lustrando botas que ninguém calça. A porta se abre sem vento. Entra um homem de gibão antigo, cansado, translúcido como fumaça de vela.' },
    { tipo: 'narracao', texto: 'O fantasma põe três moedas no balcão.' },
    { tipo: 'fala', quem: 'credor', texto: 'Você me deve trinta coroas. Hoje vou aceitar as botas.' },
    { tipo: 'narracao', texto: 'Hobb sorri como quem já fez isso mil vezes.' },
    { tipo: 'fala', quem: 'estalajadeiro', texto: '(depois, servindo vinho) Meu pai pegou trinta coroas emprestadas com ele. O homem morreu na nossa escada, na noite em que meu pai jurava ter pago. Ninguém achou o recibo. Faz trinta anos que eu pago em serviço.' },
    {
      tipo: 'escolha',
      id: 'acreditar',
      pergunta: 'Em quem você acredita?',
      opcoes: [
        { id: 'a', texto: 'No fantasma: ele não mentiria por trinta anos.', efeitos: [{ tipo: 'relacao', npc: 'estalajadeiro', n: 1 }], ir: 'fantasma' },
        { id: 'b', texto: 'No estalajadeiro: o pai dele pagou.', ir: 'hobb' },
        { id: 'c', texto: 'Não opinar.', ir: 'calar' },
      ],
    },
    { rotulo: 'fantasma', tipo: 'fala', quem: 'estalajadeiro', expressao: 'surpresa', texto: '(surpreso) Ninguém nunca acreditou nele. Nem em mim, para dizer a verdade. (ri) Engraçado, isso me alivia.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'hobb', tipo: 'narracao', texto: 'O fantasma não discute. Só fica mais calado, e as moedas no balcão parecem mais frias.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'calar', tipo: 'narracao', texto: 'Você bebe o vinho em silêncio. Hobb não insiste.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O recibo, se existe, ainda está nesta casa. Amanhã você procura.' },
  ],
};

const RECIBO: CenaDaHistoria = {
  id: 'sec-na03-recibo',
  titulo: 'O recibo',
  capitulo: 4,
  ponto: 'estalagem-ganso-cego',
  missao: 'sec-na-03',
  condicao: { vista: 'sec-na03-meia-noite' },
  fundo: 'estalagem',
  telas: [
    {
      tipo: 'investigar',
      id: 'procura',
      texto: 'A procura pela casa.',
      minimo: 1,
      pontos: [
        { id: 'livro', rotulo: 'Livro de contas', x: 28, y: 58, texto: 'Na página daquele ano, a letra do pai: "Trinta coroas ao mercador. Pago." Mas um registro não é recibo, e o fantasma não aceita a palavra de ninguém.' },
        { id: 'viga', rotulo: 'Viga do balcão', x: 56, y: 40, texto: 'Numa fenda da viga, um papel dobrado em quatro: o recibo, assinado e datado. Pago. Na madeira em volta, uma marca funda, como de uma cabeça que bateu ali.', efeitos: [{ tipo: 'flag', id: 'na03_recibo', valor: true }] },
        { id: 'porao', rotulo: 'Porão', x: 80, y: 74, texto: 'Um gibão dobrado com cuidado sobre um barril. É o do fantasma. Mais nada.' },
      ],
    },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'na03_recibo' } }, ir: 'meia-noite' }], senao: 'falta' },
    { rotulo: 'falta', tipo: 'narracao', texto: 'Falta um lugar: o balcão. Numa fenda da viga, um papel dobrado em quatro. O recibo, assinado e datado. Pago. E, na madeira em volta, uma marca funda, como de uma cabeça que bateu ali.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'na03_recibo', valor: true }] },
    { rotulo: 'meia-noite', tipo: 'narracao', texto: 'À meia-noite, você põe o recibo no balcão, ao lado das três moedas. O fantasma o lê duas vezes.' },
    { tipo: 'fala', quem: 'credor', texto: '(baixo) Então por que eu ainda estou aqui?' },
    { tipo: 'narracao', texto: 'A marca na viga responde por você, e Hobb também a viu. A escada. A queda. E a dúvida, que agora é dele: se o pai empurrou.' },
    {
      tipo: 'escolha',
      id: 'divida',
      importante: true,
      pergunta: 'O que dizer ao fantasma?',
      opcoes: [
        { id: 'a', texto: 'A verdade possível: foi um acidente, e o pai teve medo de contar.', efeitos: [{ tipo: 'flag', id: 'ghost_gone', valor: true }], ir: 'verdade' },
        { id: 'b', texto: 'Mostrar só o recibo, e nada mais.', efeitos: [{ tipo: 'flag', id: 'ghost_guest', valor: true }], ir: 'hospede' },
        { id: 'c', texto: 'Pedir que ele mesmo conte como foi.', efeitos: [{ tipo: 'relacao', npc: 'estalajadeiro', n: 2 }, { tipo: 'flag', id: 'ghost_gone', valor: true }], ir: 'conto' },
      ],
    },
    { rotulo: 'verdade', tipo: 'narracao', texto: 'O fantasma escuta, acena uma vez e agradece. Quando a vela estala, ele não está mais lá. As três moedas também não.' },
    { tipo: 'narracao', texto: 'Hobb fica olhando a viga a noite inteira. Pela primeira vez em trinta anos, não deve nada a ninguém, e o silêncio dele pesa mais do que a dívida.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'hospede', tipo: 'narracao', texto: 'O fantasma guarda o recibo no gibão e se senta perto da lareira. Não cobra mais nada. Também não vai embora.' },
    { tipo: 'fala', quem: 'estalajadeiro', texto: '(servindo duas canecas) Agora ele é hóspede. Hóspede eu sei tratar.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'conto', tipo: 'fala', quem: 'credor', texto: '(depois de muito tempo) A escada estava molhada. Eu vinha descendo com pressa, com o recibo na mão. Ninguém me empurrou.' },
    { tipo: 'narracao', texto: 'Hobb chora sem barulho. Quando a vela estala, o fantasma sorri e já não está lá. A dívida se foi com ele.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Na manhã seguinte, a lareira do Ganso Cego está apagada, como numa estalagem qualquer.' },
  ],
};

export const CENAS_DE_NA03: readonly CenaDaHistoria[] = [MEIA_NOITE, RECIBO];
