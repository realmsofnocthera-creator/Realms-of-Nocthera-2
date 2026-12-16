import type { CenaDaHistoria } from '../tipos';

/**
 * PE-14 — O Hospital Sem Nomes (`SEC_PERSONAGEM_2.md`, aprovado em 29/11/2026). Nas duas rotas, do regresso da serra
 * ao fim do Cap. IX; Aurelian vivo e ≥ 15. A Igreja como cuidado real, com um homem que cuida e não entende. O hospital
 * nunca fecha e Aurelian nunca dorme: são só traços dele, sem pista. Nada aqui aponta para outro Arcebispo. Ecos no
 * conselho do Cap. IX (a opção Aurelian), na dissidência dos Caps. XII e XIV (os onze nomes). Textos: **proposta, a
 * confirmar**.
 */

const ALA: CenaDaHistoria = {
  id: 'sec-pe14-ala',
  titulo: 'A ala do fundo',
  capitulo: 8,
  ponto: 'hospital-de-elaris',
  missao: 'sec-pe-14',
  fundo: 'hospital',
  telas: [
    { tipo: 'narracao', texto: 'O hospital da Igreja em Elaris não tem porta fechada. Aurelian Vael recebe você de pé, de manga arregaçada, como se não tivesse dormido. Os outros dizem que ele nunca dorme.' },
    { tipo: 'fala', quem: 'aurelian', texto: '{apelido:aurelian}, tenho onze mortos sem nome. (pausa) Em quarenta anos, nunca enterrei um que não tivesse.' },
    { tipo: 'narracao', texto: 'Na ala do fundo, onze leitos, onze lençóis puxados até o queixo. Chegaram caminhando para o norte, sem falar e sem comer, e caíram na estrada.' },
    { tipo: 'fala', quem: 'irma-de-enfermaria', texto: 'Guardei o que tinham nos bolsos, Guardião. (abre uma caixa de madeira) Pouca coisa. Ninguém carrega muito quando vai para o norte assim.' },
    {
      tipo: 'escolha',
      id: 'ala',
      pergunta: 'A irmã espera.',
      opcoes: [
        { id: 'a', texto: 'Examinar os pertences com cuidado, um por um.', efeitos: [{ tipo: 'relacao', npc: 'aurelian', n: 1 }], ir: 'pertences' },
        { id: 'b', texto: 'Perguntar como morreram.', ir: 'como' },
        { id: 'c', texto: 'Ajudar a trocar os lençóis primeiro.', efeitos: [{ tipo: 'relacao', npc: 'aurelian', n: 1 }], ir: 'lencois' },
      ],
    },
    { rotulo: 'pertences', tipo: 'narracao', texto: 'Você põe cada coisa num pano, com o número do leito. Aurelian observa em silêncio e, no fim, faz que sim com a cabeça, devagar.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'como', tipo: 'fala', quem: 'aurelian', texto: 'Sem causa. (olha os leitos) Pararam. Como um relógio que ninguém deu corda.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'lencois', tipo: 'narracao', texto: 'Você e a irmã trocam os onze lençóis antes de qualquer pergunta. Aurelian segura a ponta do último sem dizer nada.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Na caixa: uma ferradura com a marca de um ferrador, um fecho de sela de latão, um dente de ouro solto, e mais oito coisas pequenas demais para dizer quem eram.' },
  ],
};

const NOMES: CenaDaHistoria = {
  id: 'sec-pe14-nomes',
  titulo: 'Os nomes',
  capitulo: 8,
  ponto: 'hospital-de-elaris',
  missao: 'sec-pe-14',
  condicao: { vista: 'sec-pe14-ala' },
  fundo: 'hospital',
  telas: [
    {
      tipo: 'investigar',
      id: 'pertences',
      texto: 'O que eles carregavam.',
      minimo: 2,
      pontos: [
        { id: 'ferradura', rotulo: 'A ferradura', x: 28, y: 64, texto: 'A marca do ferrador é um corvo. O ferreiro do vau reconhece: "Faço isso para os cavalos dos Brennan, da estrada de cima." O filho mais velho sumiu faz um mês.', efeitos: [{ tipo: 'somar', id: 'hospital_names', n: 1 }] },
        { id: 'fecho', rotulo: 'O fecho de sela', x: 52, y: 70, texto: 'O seleiro de Elaris guarda os moldes. Aquele fecho, só fez um: para uma moça que trabalhava nas cocheiras da balsa.', efeitos: [{ tipo: 'somar', id: 'hospital_names', n: 1 }] },
        { id: 'dente', rotulo: 'O dente de ouro', x: 74, y: 60, texto: 'No cais, todo mundo conhece o dente: era do velho Fenn, o pescador que ria de tudo. Ele saiu de casa numa terça e não voltou.', efeitos: [{ tipo: 'somar', id: 'hospital_names', n: 1 }] },
      ],
    },
    { tipo: 'narracao', texto: 'Um nome puxa outro. Em três dias, com a ajuda dos cais e dos mercados, os onze têm nome. E onze famílias esperam uma notícia.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'hospital_names', valor: 11 }] },
    {
      tipo: 'escolha',
      id: 'familias',
      importante: true,
      pergunta: 'O que dizer às famílias?',
      opcoes: [
        { id: 'a', texto: 'A verdade: "Ele ouviu um som e partiu."', efeitos: [{ tipo: 'flag', id: 'hospital_truth', valor: 'truth' }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'verdade' },
        { id: 'b', texto: 'A versão do hospital: "Morreu de febre."', efeitos: [{ tipo: 'flag', id: 'hospital_truth', valor: 'lie' }, { tipo: 'relacao', npc: 'aurelian', n: 2 }], ir: 'febre' },
        { id: 'c', texto: 'Perguntar a cada família se quer saber.', efeitos: [{ tipo: 'flag', id: 'hospital_truth', valor: 'ask' }, { tipo: 'relacao', npc: 'aurelian', n: 1 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'perguntar' },
      ],
    },
    { rotulo: 'verdade', tipo: 'narracao', texto: 'As famílias entendem menos do que se você tivesse dito febre. Uma mãe pergunta que som. Você não sabe responder. À noite, alguém pinta um sol riscado na porta do hospital.' },
    { tipo: 'ir', ir: 'observacao' },
    { rotulo: 'febre', tipo: 'narracao', texto: 'Febre é uma palavra que todo mundo conhece. As famílias choram, rezam e levam os corpos. Ninguém pergunta mais nada.' },
    { tipo: 'ir', ir: 'observacao' },
    { rotulo: 'perguntar', tipo: 'narracao', texto: 'Leva uma semana. Sete famílias querem saber. Quatro preferem a febre. Você conta a cada uma o que ela pediu, nem mais, nem menos.' },
    { rotulo: 'observacao', tipo: 'fala', quem: 'aurelian', texto: '(numa noite, olhando a ala vazia) Uma coisa eu não entendo, {apelido:aurelian}. Os doentes cujas famílias vinham chamar pelo nome... reagiam. Mexiam os olhos. Esses onze ninguém chamou.' },
    {
      tipo: 'escolha',
      id: 'metodo',
      pergunta: 'Aurelian não sabe o que viu.',
      opcoes: [
        { id: 'a', texto: 'Contar o que se sabe do método de Namar.', efeitos: [{ tipo: 'flag', id: 'aurelian_told_cure', valor: true }, { tipo: 'relacao', npc: 'aurelian', n: 2 }], ir: 'contar' },
        { id: 'b', texto: 'Guardar o segredo.', ir: 'guardar' },
      ],
    },
    { rotulo: 'contar', tipo: 'fala', quem: 'aurelian', texto: '(depois de ouvir tudo, muito quieto) A voz de quem conhece o doente. (fecha os olhos) Então eu tenho chamado errado a vida inteira. Com o nome da oração, não com o deles.' },
    { tipo: 'narracao', texto: 'Ele promete não falar de Nerys a ninguém. Você acredita nele. Não sabe se acredita em todos os que ouvem quando ele reza.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'guardar', tipo: 'narracao', texto: 'Você diz que também não sabe. Ele aceita, como aceita quase tudo, com a cabeça baixa.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Antes de você ir, Aurelian pede uma coisa que não sabe como pedir.' },
  ],
};

const CHAMADA: CenaDaHistoria = {
  id: 'sec-pe14-chamada',
  titulo: 'Onze nomes',
  capitulo: 8,
  ponto: 'hospital-de-elaris',
  missao: 'sec-pe-14',
  condicao: { vista: 'sec-pe14-nomes' },
  fundo: 'hospital',
  telas: [
    { tipo: 'fala', quem: 'aurelian', texto: 'Ouvi dizer que em Salgueira chamam os mortos pelo nome, em voz alta. (pausa) Eu queria dizer os onze. E queria que você ficasse do meu lado.' },
    { tipo: 'narracao', texto: 'Na ala vazia, de pé entre os leitos, ele diz os onze nomes, um de cada vez, devagar. Na metade, a voz falha. Você fica do lado dele até o último.' },
    { tipo: 'fala', quem: 'aurelian', texto: '(para os leitos, não para você) Quarenta anos de orações e ninguém me ensinou isso.' },
    { tipo: 'narracao', texto: 'A irmã Brígida, na porta, repete os nomes baixinho, como quem guarda para depois.' },
  ],
};

export const CENAS_DE_PE14: readonly CenaDaHistoria[] = [ALA, NOMES, CHAMADA];
