import type { CenaDaHistoria } from '../tipos';

/**
 * PE-08 — O Santuário de Dunstan (`SEC_PERSONAGEM_1.md`, aprovado em 29/11/2026: a mentira de Dunstan decide se ele vira
 * aliado ou abandona tudo no Cap. X). Nas duas rotas, no regresso da serra até o fim do Cap. IX, com Dunstan ≥ 10. O
 * clérigo itinerante é sincero e não sabe de nada: o horror é o que o sistema faz com as boas intenções. Ecos no Cap. X
 * (a fé se parte) e no Cap. XI. Textos: **proposta, a confirmar**.
 */

const TELHADO: CenaDaHistoria = {
  id: 'sec-pe08-telhado',
  titulo: 'O disco de cobre',
  capitulo: 8,
  ponto: 'santuario-do-sol',
  missao: 'sec-pe-08',
  fundo: 'estacao',
  telas: [
    { tipo: 'narracao', texto: 'No canto do pátio da Estação, um santuário do tamanho de um armário: quatro postes, um telhado caído e, na parede do fundo, um disco de sol de cobre, martelado à mão.' },
    { tipo: 'fala', quem: 'dunstan', texto: 'Fui eu que fiz. Trinta anos atrás, com um tacho velho. (passa a manga no cobre) Rezo aqui toda manhã. O telhado caiu na tempestade da semana passada. Me dá uma mão?' },
    { tipo: 'narracao', texto: 'Vocês passam a tarde erguendo vigas e pregando telhas de madeira. Dunstan trabalha cantarolando um hino desafinado.' },
    { tipo: 'ramo', casos: [{ condicao: { rota: 'B', vivo: 'edran' }, ir: 'edran' }], senao: 'fim' },
    { rotulo: 'edran', tipo: 'fala', quem: 'edran', texto: '(encostado num poste, de braços cruzados, com carinho) Ainda reza para o que não responde, velho?' },
    { tipo: 'fala', quem: 'dunstan', texto: '(sem parar de pregar) Responde. Só não do jeito que você quer.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Ao pôr do sol, o telhado está de pé. O disco de cobre pega a última luz e fica vermelho por um instante.' },
  ],
};

const VISITANTE: CenaDaHistoria = {
  id: 'sec-pe08-visitante',
  titulo: 'Os nomes',
  capitulo: 8,
  ponto: 'santuario-do-sol',
  missao: 'sec-pe-08',
  condicao: { vista: 'sec-pe08-telhado' },
  fundo: 'estacao',
  telas: [
    { tipo: 'narracao', texto: 'De manhã, um clérigo jovem bate no portão da Estação. Botas gastas, sorriso aberto, um livro de capa de couro debaixo do braço.' },
    { tipo: 'fala', quem: 'clerigo-itinerante', texto: 'Irmão Mathis Oren, da Igreja do Sol. Ando de povoado em povoado. (abre o livro) Peço os nomes de quem ouviu "um som estranho" nestes meses. Eles não serão punidos, {apelido:clerigo-itinerante}. Serão abençoados.' },
    { tipo: 'narracao', texto: 'Ele acredita no que diz. Dá para ver. Dunstan olha para você. Ele sabe que Wren ouviu. E Maren.' },
    {
      tipo: 'escolha',
      id: 'nomes',
      importante: true,
      pergunta: 'O irmão Mathis espera, com a pena pronta.',
      opcoes: [
        { id: 'a', texto: 'Ajudar Dunstan a enganar o clérigo.', efeitos: [{ tipo: 'flag', id: 'dunstan_lied', valor: true }, { tipo: 'relacao', npc: 'dunstan', n: 2 }], ir: 'mentir' },
        { id: 'b', texto: 'Dar os nomes que não importam: os já curados e os mortos.', efeitos: [{ tipo: 'relacao', npc: 'dunstan', n: 1 }], ir: 'parcial' },
        { id: 'c', texto: 'Pedir que Dunstan obedeça à Igreja.', efeitos: [{ tipo: 'flag', id: 'dunstan_obeyed', valor: true }, { tipo: 'relacao', npc: 'dunstan', n: -1 }], ir: 'obedecer' },
      ],
    },
    { rotulo: 'mentir', tipo: 'fala', quem: 'dunstan', texto: '(com a mão no peito, olhando o disco de cobre) Ninguém aqui ouviu nada, irmão. Juro pelo Sol.' },
    { tipo: 'narracao', texto: 'O clérigo agradece, abençoa o santuário novo e vai embora assobiando. Dunstan fica parado diante do disco. É a primeira mentira que ele conta ali dentro.' },
    { tipo: 'ir', ir: 'noite' },
    { rotulo: 'parcial', tipo: 'narracao', texto: 'Dunstan dita três nomes: dois aldeões já curados por Nerys e uma velha que morreu no inverno. O clérigo anota com letra bonita e parte contente.' },
    { tipo: 'ir', ir: 'noite' },
    { rotulo: 'obedecer', tipo: 'fala', quem: 'dunstan', expressao: 'feliz', texto: '(aliviado, quase feliz) Você tem razão. É a Igreja. (dita devagar) Wren Hawkins. Maren Hawkins. E os Tolley, da rua de baixo.' },
    { tipo: 'narracao', texto: 'O irmão Mathis anota cada nome com cuidado e reza por cada um, ali mesmo. Depois vai embora. Você não sabe para onde vai o livro.' },
    { rotulo: 'noite', tipo: 'narracao', texto: 'De noite, a luz de uma vela no santuário. Dunstan está sozinho diante do disco, de joelhos, sem rezar.' },
    {
      tipo: 'escolha',
      id: 'noite',
      pergunta: 'Dunstan está sozinho no santuário.',
      opcoes: [
        { id: 'a', texto: 'Ficar com ele.', efeitos: [{ tipo: 'relacao', npc: 'dunstan', n: 2 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'ficar' },
        { id: 'b', texto: 'Deixá-lo sozinho.', ir: 'deixar' },
      ],
    },
    { rotulo: 'ficar', tipo: 'narracao', texto: 'Você se ajoelha ao lado dele no chão de terra. Ele não diz nada por muito tempo.' },
    { tipo: 'fala', quem: 'dunstan', texto: '(enfim, olhando o cobre) Trinta anos, {apelido:dunstan}. E hoje foi a primeira vez que eu não soube o que ele queria de mim.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'deixar', tipo: 'narracao', texto: 'Você volta para dentro. A vela no santuário fica acesa até de manhã.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O telhado novo aguenta a chuva daquela noite. Não pinga nem uma gota.' },
  ],
};

export const CENAS_DE_PE08: readonly CenaDaHistoria[] = [TELHADO, VISITANTE];
