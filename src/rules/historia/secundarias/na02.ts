import type { CenaDaHistoria } from '../tipos';

/**
 * NA-02 — O Sino de Salgueira (`SEC_NARRATIVAS_1.md`, aprovado em 29/11/2026). A sineira (SEC-11) escondeu o badalo
 * porque mudaram o toque para a Hora do Sol. Ecos: Cap. X (com `bell_restored`, ela toca "três e uma" na chegada da
 * vanguarda) e Cap. XI (o nome dela na chamada, se morreu). Textos da implementação: **proposta, a confirmar**.
 */

const ALDEIA: CenaDaHistoria = {
  id: 'sec-na02-sino',
  titulo: 'A aldeia sem hora',
  capitulo: 4,
  ponto: 'campanario',
  missao: 'sec-na-02',
  fundo: 'vila',
  telas: [
    { tipo: 'narracao', texto: 'O chefe da aldeia segura você pela manga diante do campanário. O sino está lá em cima, inteiro. Só falta o badalo.' },
    { tipo: 'ramo', casos: [{ condicao: { vivo: 'wren' }, ir: 'wren' }], senao: 'reuniao' },
    { rotulo: 'wren', tipo: 'fala', quem: 'wren', texto: '{apelido:wren}, o sino não toca desde terça. E sem ele não tem primeira gavela, e sem primeira gavela ninguém começa a colher.' },
    { rotulo: 'reuniao', tipo: 'narracao', texto: 'Na reunião da noite, ninguém sabe a que horas começar. Uns querem o nascer do sol, como sempre foi; outros, a hora que a Igreja marcou. A conversa vira briga antes da segunda caneca.' },
    {
      tipo: 'investigar',
      id: 'patio',
      texto: 'O pátio do campanário.',
      minimo: 1,
      pontos: [
        { id: 'la', rotulo: 'Fiapos de lã', x: 40, y: 72, texto: 'Presos na porta do campanário, fiapos de lã cinzenta, de xale velho. Quem tirou o badalo não forçou nada: tinha a chave.' },
        { id: 'trilha', rotulo: 'Trilha na grama', x: 70, y: 64, texto: 'A grama amassada leva para fora da vila, até uma cabana com horta de ervas e um banco de pedra na porta.' },
      ],
    },
    { tipo: 'narracao', texto: 'A cabana é da sineira. Agnes Tolley tocou aquele sino por quarenta anos.' },
  ],
};

const SINEIRA: CenaDaHistoria = {
  id: 'sec-na02-sineira',
  titulo: 'A sineira',
  capitulo: 4,
  ponto: 'campanario',
  missao: 'sec-na-02',
  condicao: { vista: 'sec-na02-sino' },
  fundo: 'vila',
  telas: [
    { tipo: 'narracao', texto: 'Ela abre a porta antes de você bater, de xale cinzento. Debaixo do banco, enrolado num pano, o badalo.' },
    { tipo: 'fala', quem: 'sineira', texto: 'Fui eu. Não precisa fazer essa cara. (senta) Mudaram o toque. Agora ele dobra no crepúsculo, na Hora do Sol, e ninguém vem mais à festa da colheita. Eu escondi o badalo para ninguém tocar errado.' },
    { tipo: 'fala', quem: 'sineira', texto: 'Quarenta anos, meu filho. Eu sei a hora de cada casa desta vila pelo sino.' },
    {
      tipo: 'escolha',
      id: 'badalo',
      importante: true,
      pergunta: 'O badalo está nas suas mãos.',
      opcoes: [
        { id: 'a', texto: 'Devolver o badalo à aldeia, sem condição.', efeitos: [{ tipo: 'relacao', npc: 'sineira', n: -2 }], ir: 'devolver' },
        { id: 'b', texto: 'Negociar dois toques: o da colheita e um por semana ao crepúsculo.', efeitos: [{ tipo: 'relacao', npc: 'sineira', n: 2 }, { tipo: 'flag', id: 'bell_restored', valor: true }], ir: 'negociar' },
        { id: 'c', texto: 'Deixar o badalo escondido com ela.', efeitos: [{ tipo: 'relacao', npc: 'sineira', n: 1 }, { tipo: 'flag', id: 'bell_hidden', valor: true }], ir: 'esconder' },
      ],
    },
    { rotulo: 'devolver', tipo: 'narracao', texto: 'O ferreiro recoloca o badalo no mesmo dia. Ao crepúsculo, o sino dobra pela Hora do Sol. Agnes escuta da porta da cabana e não diz nada.' },
    { tipo: 'narracao', texto: 'Ela fecha a porta antes de você ir embora.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'negociar', tipo: 'narracao', texto: 'O chefe resmunga, faz contas que ninguém entende e aceita: a colheita ao nascer do sol, e um toque por semana ao crepúsculo. Agnes sorri pela primeira vez.' },
    { tipo: 'narracao', texto: 'Ao amanhecer, ela pede que você segure a corda enquanto sobe ao campanário. Lá de cima, conta o toque devagar, para você aprender.' },
    { tipo: 'fala', quem: 'sineira', texto: 'Três e uma. É o toque dos de casa. Quem é daqui sabe o que quer dizer.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'bell_pattern', valor: true }] },
    { tipo: 'narracao', texto: 'A primeira gavela é cortada com o sol nascendo. A vila inteira está no campo.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'esconder', tipo: 'narracao', texto: 'Você devolve o pano a ela. Na colheita, a aldeia improvisa uma trompa de chifre que ninguém sabe tocar direito, e todo mundo ri.' },
    { tipo: 'narracao', texto: 'Agnes bate o toque na mesa com os nós dos dedos, para você não esquecer: três e uma. O toque dos de casa.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'bell_pattern', valor: true }] },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Salgueira volta a ter hora.' },
  ],
};

export const CENAS_DE_NA02: readonly CenaDaHistoria[] = [ALDEIA, SINEIRA];
