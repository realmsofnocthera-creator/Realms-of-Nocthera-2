import type { CenaDaHistoria } from '../tipos';

/**
 * NA-08 — O Teatro Itinerante (`SEC_NARRATIVAS_1.md`, aprovado em 29/11/2026). Só na festa de Salgueira (da cena das
 * lições ao fim do Cap. VIII), nas duas rotas. Uma companhia encena A Caçada ao Dragão com o desfecho que o público
 * conhece (morto em P1 e P2; escapou em P3 e P4), e a diretora (SEC-14) pergunta o que realmente aconteceu. A verdade,
 * o herói e o monstro, ou o final suavizado. Com o herói, a lenda do Cap. XII esconde o custo. Textos: **proposta, a
 * confirmar**.
 */

const PECA: CenaDaHistoria = {
  id: 'sec-na08-peca',
  titulo: 'A Caçada ao Dragão',
  capitulo: 8,
  ponto: 'palco-da-companhia',
  missao: 'sec-na-08',
  fundo: 'vila',
  telas: [
    { tipo: 'narracao', texto: 'Uma carroça aberta virou palco na ponta da praça. Um dragão de pano vermelho, com fitas no lugar do fogo, ensaia a morte pela terceira vez.' },
    { tipo: 'ramo', casos: [{ condicao: { ou: [{ flag: { id: 'protetor', igual: 'P3' } }, { flag: { id: 'protetor', igual: 'P4' } }] }, ir: 'escapou' }], senao: 'morreu' },
    { rotulo: 'morreu', tipo: 'narracao', texto: 'Na peça, o dragão cai no último ato, atravessado por uma lança de madeira pintada. Os atores se curvam. Ninguém do público pergunta mais nada.' },
    { tipo: 'ir', ir: 'diretora' },
    { rotulo: 'escapou', tipo: 'narracao', texto: 'Na peça, o dragão some numa nuvem de farinha e o herói fica olhando o céu. Os atores ainda não sabem o que ele diz no fim.' },
    { rotulo: 'diretora', tipo: 'fala', quem: 'diretora', texto: 'Mabel Thorne, diretora, autora e a perna esquerda do dragão. (aperta a sua mão com força) Disseram que você estava lá. Para a cena final eu preciso saber o que ele disse. O que realmente aconteceu.' },
    {
      tipo: 'escolha',
      id: 'lenda',
      importante: true,
      pergunta: 'O que contar à diretora?',
      opcoes: [
        { id: 'a', texto: 'A verdade, até onde dá para contar.', efeitos: [{ tipo: 'flag', id: 'legend_true', valor: true }], ir: 'verdade' },
        { id: 'b', texto: 'Deixar que ela embeleze.', efeitos: [{ tipo: 'flag', id: 'legend_heroic', valor: true }], ir: 'heroi' },
        { id: 'c', texto: 'Pedir que cancele a peça.', efeitos: [{ tipo: 'flag', id: 'legend_soft', valor: true }], ir: 'suave' },
      ],
    },
    { rotulo: 'verdade', tipo: 'narracao', texto: 'Você conta. A serra sem pássaros, o casulo, o ancião velho que não queria matar ninguém. Mabel escreve sem parar, e risca metade do texto.' },
    { tipo: 'narracao', texto: 'De noite, a peça é mais curta e mais estranha. Não tem vilão. O público aplaude devagar, sem saber se acabou.' },
    { tipo: 'ir', ir: 'depois' },
    { rotulo: 'heroi', tipo: 'fala', quem: 'diretora', expressao: 'feliz', texto: '(radiante) Um herói e um monstro. É o que eles querem, sabe? (enrola o roteiro) É o que eu sei fazer.' },
    { tipo: 'narracao', texto: 'De noite, o herói da peça tem uma capa vermelha e uma voz enorme. O dragão de pano ruge e morre (ou foge) entre gritos. A praça inteira vibra.' },
    { tipo: 'ir', ir: 'depois' },
    { rotulo: 'suave', tipo: 'fala', quem: 'diretora', expressao: 'feliz', texto: 'Cancelar? (ri) Eu não cancelo nem com chuva. (fica séria) Mas eu mudo o final. Ninguém morre no meu palco hoje.' },
    { tipo: 'narracao', texto: 'De noite, o dragão de pano não cai nem foge: deita no palco e dorme. O público ri, confuso, e depois aplaude.' },
    { rotulo: 'depois', tipo: 'fala', quem: 'diretora', texto: '(desmontando o palco, já de madrugada) Me diga uma coisa. (para, com o dragão de pano no ombro) Como termina uma história que ninguém viu?' },
    { tipo: 'narracao', texto: 'Você não sabe se ela espera resposta. Ela também não.' },
  ],
};

export const CENAS_DE_NA08: readonly CenaDaHistoria[] = [PECA];
