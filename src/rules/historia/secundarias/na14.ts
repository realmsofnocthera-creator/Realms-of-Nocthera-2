import type { CenaDaHistoria } from '../tipos';

/**
 * NA-14 — O Sacristão Que Parou de Acreditar (`SEC_NARRATIVAS_2.md`, aprovado em 29/11/2026). Nas duas rotas, do Dia da
 * Brasa ao fim do Cap. XII, na capela de Trigalva. Cuthbert Lane, quarenta anos, vinte de sacristão, parou de tocar o
 * sino do meio-dia depois de ver clérigos acenderem uma casa dizendo que "a luz purifica". Ficar na capela (Laço +1),
 * testemunhar a Aurelian (Laço +1, só com Aurelian aliado) ou ir embora. O sino toca ou não. No epílogo, o testemunho com
 * Aurelian dá um cisma pequeno na Igreja. Textos: **proposta, a confirmar**.
 */

const SINO: CenaDaHistoria = {
  id: 'sec-na14-sino',
  titulo: 'O sino do meio-dia',
  capitulo: 10,
  ponto: 'capela-de-trigalva',
  missao: 'sec-na-14',
  fundo: 'capela',
  telas: [
    { tipo: 'narracao', texto: 'É meio-dia em Trigalva, e o sino da capela não toca. Na praça, uma mulher olha para a torre e depois para o chão, como quem perdeu a hora.' },
    { tipo: 'narracao', texto: 'Dentro, um homem varre o chão que já está limpo. Quarenta anos, mãos de quem puxou corda a vida inteira.' },
    { tipo: 'fala', quem: 'sacristao', texto: 'Cuthbert Lane. Sacristão. (continua varrendo) Vinte anos tocando esse sino. Nem com febre eu faltei. (pausa) Faz nove dias que não toco.' },
    { tipo: 'fala', quem: 'sacristao', texto: '(para a vassoura) Eu estava na estrada de Arvend, levando velas. Vi uma casa. Vi os clérigos com as tochas. O que ia na frente disse "a luz purifica" e encostou o fogo na palha. (pausa) Tinha gente dentro.' },
    { tipo: 'narracao', texto: 'Ele não chora. Encosta a vassoura na parede, com cuidado, como se ela pudesse cair e acordar alguém.' },
    {
      tipo: 'escolha',
      id: 'conversa',
      pergunta: 'O que dizer a ele?',
      opcoes: [
        { id: 'a', texto: 'Não dizer nada. Ouvir.', efeitos: [{ tipo: 'relacao', npc: 'sacristao', n: 1 }], ir: 'ouvir' },
        { id: 'b', texto: '"A fé não é dos clérigos. Era sua antes deles."', efeitos: [{ tipo: 'relacao', npc: 'sacristao', n: 1 }], ir: 'fe' },
        { id: 'c', texto: '"Foi erro de homens. Não de quem você reza."', efeitos: [{ tipo: 'relacao', npc: 'sacristao', n: 2 }], ir: 'erro' },
      ],
    },
    { rotulo: 'ouvir', tipo: 'fala', quem: 'sacristao', texto: '(depois de muito tempo) Obrigado por não me dizer que vai passar.' },
    { tipo: 'ir', ir: 'escolha' },
    { rotulo: 'fe', tipo: 'fala', quem: 'sacristao', texto: '(olha a corda do sino) Minha mãe tocava antes de mim. Ela nunca viu um clérigo de Valdren na vida. (pausa) Ela tocava assim mesmo.' },
    { tipo: 'ir', ir: 'escolha' },
    { rotulo: 'erro', tipo: 'fala', quem: 'sacristao', texto: '(fecha os olhos) Homens. (pausa) Eu queria muito que fosse isso. Acho que é isso. Acho.' },
    {
      rotulo: 'escolha',
      tipo: 'escolha',
      id: 'sino',
      importante: true,
      pergunta: 'O sacristão de Trigalva.',
      opcoes: [
        { id: 'a', texto: 'Pedir que fique e toque o sino. Para a aldeia, não para os clérigos.', efeitos: [{ tipo: 'flag', id: 'sacristan_stays', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'fica' },
        { id: 'b', texto: 'Levá-lo a Aurelian, para contar o que viu.', condicao: { flag: { id: 'aurelian_ally' } }, efeitos: [{ tipo: 'flag', id: 'sacristan_testimony', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'testemunho' },
        { id: 'c', texto: 'Deixá-lo ir embora, se é o que ele quer.', efeitos: [{ tipo: 'flag', id: 'sacristan_left', valor: true }], ir: 'parte' },
      ],
    },
    { rotulo: 'fica', tipo: 'narracao', texto: 'Cuthbert sobe a escada da torre devagar. Um minuto depois, o sino toca, atrasado, fora de hora. Na praça, a mulher levanta a cabeça. Alguém ri. Alguém chora.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'testemunho', tipo: 'fala', quem: 'sacristao', texto: '(pegando o chapéu) Aurelian Vael. Ouvi falar dele. (respira) Se ele quer ouvir, eu conto. Do jeito que foi. (pausa) Depois eu volto e toco o sino.' },
    { tipo: 'narracao', texto: 'Antes de sair, ele sobe à torre. O sino toca uma vez só. Como quem promete.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'parte', tipo: 'narracao', texto: 'Cuthbert deixa a chave da capela em cima do altar e sai pela estrada do sul, sem olhar para a torre. O sino fica quieto. Em Trigalva, as pessoas passam a perguntar a hora umas às outras.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'A corda do sino balança um pouco, sozinha, com o vento que entra pela porta.' },
  ],
};

export const CENAS_DE_NA14: readonly CenaDaHistoria[] = [SINO];
