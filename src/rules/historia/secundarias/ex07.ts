import type { CenaDaHistoria } from '../tipos';

/**
 * EX-07 — O Mirante dos Mil Nomes (`SEC_EXPLORACAO.md`, aprovado em 29/11/2026). Nas duas rotas, do Dia da Brasa ao fim
 * do Cap. XII, em Trigalva. Um penhasco onde se escreve quem não se quer esquecer. Três descobertas (`ex07_found`): os
 * nomes da Era de Prata (o costume é mais velho que a Igreja e o Império), os bichos desenhados por Wren e, embaixo da
 * coruja, "Seu Guarda". Deixar, assinar o nome de Wren ao lado (Laço +1) ou copiar no caderno dela (Laço +1, só com o
 * caderno). Na fogueira do Cap. XII, alguém diz "Seu Guarda". Textos: **proposta, a confirmar**.
 */

const MIRANTE: CenaDaHistoria = {
  id: 'sec-ex07-mirante',
  titulo: 'O Mirante dos Mil Nomes',
  capitulo: 10,
  ponto: 'mirante-dos-nomes',
  missao: 'sec-ex-07',
  fundo: 'penhasco',
  telas: [
    { tipo: 'narracao', texto: 'Uma parede de pedra clara, alta como três casas, riscada de cima a baixo. Nomes. Milhares. Uns fundos, outros quase apagados pela chuva.' },
    { tipo: 'narracao', texto: 'Uma velha de Trigalva, que veio trazer flores, explica sem você perguntar: "É onde a gente escreve quem não quer esquecer."' },
    {
      tipo: 'escolha',
      id: 'subida',
      pergunta: 'Como chegar aos nomes?',
      opcoes: [
        { id: 'a', texto: 'Pela escada talhada na pedra.', ir: 'escada' },
        { id: 'b', texto: 'Escalando a parede, mais perto das marcas antigas.', ir: 'escalar' },
        { id: 'c', texto: 'Com a velha, que mostra a parte mais antiga.', ir: 'velha' },
      ],
    },
    { rotulo: 'escada', tipo: 'narracao', texto: 'Degraus gastos no meio, de tanta gente subindo. Em cada patamar, mais nomes, e flores secas presas nas frestas.' },
    { tipo: 'ir', ir: 'antigos' },
    { rotulo: 'escalar', tipo: 'narracao', texto: 'Você sobe pela parede, os dedos nas letras. Lá no alto, onde ninguém mais alcança, os nomes têm outra forma: letras de antes, cortadas a cinzel.' },
    { tipo: 'ir', ir: 'antigos' },
    { rotulo: 'velha', tipo: 'narracao', texto: 'A velha leva você pela beira do penhasco até uma laje meio coberta de musgo. Raspa o musgo com a unha. "Aqui. Minha avó já dizia que era velho."' },
    { rotulo: 'antigos', tipo: 'narracao', texto: 'Nomes da Era de Prata, quase lisos. Embaixo deles, datas que não batem com nenhum calendário da Igreja. O costume é mais velho que os templos. Mais velho que o Império.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex07_found', n: 1 }, { tipo: 'verbete', id: 'mirante-dos-nomes' }] },
    { tipo: 'narracao', texto: 'Num canto baixo, na altura de uma criança, desenhos a carvão protegidos pela pedra que avança por cima: uma coruja, uma raposa, um urso. Cada um com um nome.' },
    { tipo: 'narracao', texto: '"Dona Pena." "Senhor Rabo." "Bolota." A letra é redonda. Você conhece essa letra.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex07_found', n: 1 }] },
    { tipo: 'narracao', texto: 'A velha olha os desenhos e sorri pela primeira vez: "A menina que vinha com vocês. No dia em que a carroça parou no riacho, ela passou a tarde inteira aqui, sentada."' },
    { tipo: 'narracao', texto: 'Embaixo da coruja, menor, a mesma letra: "Seu Guarda."' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex07_found', n: 1 }] },
    {
      tipo: 'escolha',
      id: 'nome',
      importante: true,
      pergunta: 'O nome que Wren deixou embaixo da coruja.',
      opcoes: [
        { id: 'a', texto: 'Deixar como está.', efeitos: [{ tipo: 'flag', id: 'ex07_wren_name', valor: 'left' }], ir: 'deixar' },
        { id: 'b', texto: 'Riscar ao lado o nome dela, imitando a letra.', efeitos: [{ tipo: 'flag', id: 'ex07_wren_name', valor: 'signed' }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'assinar' },
        { id: 'c', texto: 'Copiar o desenho no caderno dela.', condicao: { flag: { id: 'wren_notebook' } }, efeitos: [{ tipo: 'flag', id: 'ex07_wren_name', valor: 'copied' }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'copiar' },
      ],
    },
    { rotulo: 'deixar', tipo: 'narracao', texto: 'Você não toca em nada. A letra é dela. O nome é seu. Os dois ficam ali, protegidos da chuva pela pedra.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'assinar', tipo: 'narracao', texto: 'Com a ponta de uma pedra, devagar, letra por letra, redonda como a dela: "Wren." Ao lado de "Seu Guarda". Sua mão treme no W.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'copiar', tipo: 'narracao', texto: 'Você abre o caderno de Wren numa página em branco, a última, e copia a coruja. E embaixo, com a sua letra quadrada: "Seu Guarda". Agora o caderno está terminado.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O vento sobe pelo penhasco e passa por cima dos nomes, todos ao mesmo tempo, como quem lê.' },
  ],
};

export const CENAS_DE_EX07: readonly CenaDaHistoria[] = [MIRANTE];
