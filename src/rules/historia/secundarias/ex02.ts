import type { CenaDaHistoria } from '../tipos';

/**
 * EX-02 — A Gruta das Lanternas (`SEC_EXPLORACAO.md`, aprovado em 29/11/2026). Nas duas rotas, do regresso da serra ao
 * fim do Cap. IX; Bram vivo e com relação 12 ou mais. Três descobertas (`ex02_found`): as lanternas que acendem com nomes
 * ditos pelos outros, as paredes de nomes do Dia que Sangrou e a lanterna de etiqueta em branco. Levar, deixar ou
 * escrever um nome (Laço +1). Textos: **proposta, a confirmar**.
 */

const GRUTA: CenaDaHistoria = {
  id: 'sec-ex02-gruta',
  titulo: 'A gruta da maré baixa',
  capitulo: 8,
  ponto: 'gruta-das-lanternas',
  missao: 'sec-ex-02',
  fundo: 'gruta',
  telas: [
    { tipo: 'narracao', texto: 'A maré mais baixa do ano. Na margem do lago, onde sempre houve água, aparece uma boca de pedra escura, pingando.' },
    { tipo: 'fala', quem: 'bram', texto: '{apelido:bram}. (apontando com o queixo) Meu avô dizia que lá dentro tem lanternas que ninguém acendeu. Eu nunca tive coragem de olhar.' },
    {
      tipo: 'escolha',
      id: 'entrada',
      pergunta: 'Como entrar?',
      opcoes: [
        { id: 'a', texto: 'Esperar a água baixar mais um palmo.', ir: 'esperar' },
        { id: 'b', texto: 'Entrar andando, com água pela cintura.', ir: 'andar' },
        { id: 'c', texto: 'Ir no barco de Bram.', efeitos: [{ tipo: 'relacao', npc: 'bram', n: 1 }], ir: 'barco' },
      ],
    },
    { rotulo: 'esperar', tipo: 'narracao', texto: 'Uma hora sentado na lama. A água recua devagar, e a entrada fica alta o bastante para passar de cabeça baixa.' },
    { tipo: 'ir', ir: 'dentro' },
    { rotulo: 'andar', tipo: 'narracao', texto: 'A água é fria como poço. Você entra tateando a parede, com as botas cheias.' },
    { tipo: 'ir', ir: 'dentro' },
    { rotulo: 'barco', tipo: 'fala', quem: 'bram', texto: '(remando devagar, sem barulho) Se for para ter medo, que seja sentado.' },
    { rotulo: 'dentro', tipo: 'narracao', texto: 'Lá dentro, dezenas de lanternas penduradas no teto, todas apagadas. Ninguém pôs pavio novo nelas. Mesmo assim, não há poeira.' },
    { tipo: 'fala', quem: 'bram', texto: '(baixo) {apelido:bram}, olha onde pisa.' },
    { tipo: 'narracao', texto: 'Quando Bram diz o seu apelido, a lanterna mais perto de você acende sozinha. Uma chama pequena, amarela, sem fumaça.' },
    {
      tipo: 'investigar',
      id: 'gruta',
      texto: 'A gruta.',
      minimo: 2,
      pontos: [
        { id: 'lanternas', rotulo: 'As lanternas', x: 30, y: 30, texto: 'Você diz o seu próprio nome em voz alta. Nada. Bram diz o nome do avô, e outra lanterna acende. Elas só acendem para nomes que alguém diz por outra pessoa.', efeitos: [{ tipo: 'somar', id: 'ex02_found', n: 1 }] },
        { id: 'paredes', rotulo: 'As paredes', x: 70, y: 46, texto: 'As paredes estão riscadas de nomes, milhares, uns por cima dos outros. Embaixo de muitos, a mesma data: o Dia que Sangrou.', efeitos: [{ tipo: 'somar', id: 'ex02_found', n: 1 }, { tipo: 'verbete', id: 'gruta-das-lanternas' }] },
        { id: 'agua', rotulo: 'A água', x: 50, y: 76, texto: 'A água do fundo é parada e transparente. No chão de pedra, moedas antigas, anéis, um pente de criança.' },
      ],
    },
    { tipo: 'narracao', texto: 'No fundo, sozinha, uma lanterna com a etiqueta de pano em branco. Alguém escreveu embaixo, a carvão: "para quem o lago ainda não trouxe".' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex02_found', n: 1 }] },
    { tipo: 'fala', quem: 'bram', texto: '(depois de muito tempo) A maré volta daqui a pouco. Decida, {apelido:bram}.' },
    {
      tipo: 'escolha',
      id: 'lanterna',
      importante: true,
      pergunta: 'A lanterna em branco.',
      opcoes: [
        { id: 'a', texto: 'Levar a lanterna.', efeitos: [{ tipo: 'flag', id: 'gruta_lantern', valor: true }], ir: 'levar' },
        { id: 'b', texto: 'Deixar onde está.', ir: 'deixar' },
        { id: 'c', texto: 'Escrever um nome na etiqueta.', efeitos: [{ tipo: 'flag', id: 'gruta_named', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'escrever' },
      ],
    },
    { rotulo: 'levar', tipo: 'narracao', texto: 'Você solta a lanterna do gancho. Ela não acende, mas pesa mais do que deveria, como se estivesse cheia.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'deixar', tipo: 'narracao', texto: 'Você deixa a lanterna onde está. Ela balança um pouco quando vocês passam, e para.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'escrever', tipo: 'narracao', texto: 'Você escreve um nome com o carvão. Bram lê por cima do seu ombro e diz o nome em voz alta. A lanterna acende.' },
    { tipo: 'fala', quem: 'bram', texto: '(olhando a chama) Agora ele sabe por onde voltar.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Quando vocês saem, a água já cobre metade da entrada. Atrás, as lanternas acesas continuam acesas.' },
  ],
};

export const CENAS_DE_EX02: readonly CenaDaHistoria[] = [GRUTA];
