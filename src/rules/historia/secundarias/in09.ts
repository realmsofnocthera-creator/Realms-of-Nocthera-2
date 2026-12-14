import type { CenaDaHistoria } from '../tipos';

/**
 * IN-09 — Quem Acendeu Salgueira (`SEC_INVESTIGACOES.md`, aprovado em 29/11/2026). Nas duas rotas, do Dia da Brasa ao
 * fim do Cap. XI; Maren ou Dunstan vivos ("Quero um nome."). Três pistas (`in09_clues`): as ferraduras de Valdren, as
 * tochas com selo eclesiástico e o estandarte do Capitão Osmund Kray. Para saber quem mandou, é preciso prova escrita
 * (os papéis de Zofia guardados, PE-12) ou depoimento (o soldado de NA-10); sem isso, só se sabe quem queimou. O nome
 * vai a Konrad (Poder +1), a Alaric (Laço +1), aos sobreviventes ou fica guardado. Ouvir Maren primeiro dá relação, não
 * Laço (o teto de +1 por missão vem do nome). Textos: **proposta, a confirmar**.
 */

const CINZAS: CenaDaHistoria = {
  id: 'sec-in09-cinzas',
  titulo: 'As cinzas',
  capitulo: 10,
  ponto: 'ruas-queimadas',
  missao: 'sec-in-09',
  fundo: 'cinzas',
  telas: [
    { tipo: 'ramo', casos: [{ condicao: { vivo: 'maren' }, ir: 'maren' }], senao: 'dunstan' },
    { rotulo: 'maren', tipo: 'narracao', texto: 'Maren está sentada no degrau do que foi a casa, com as mãos pretas de carvão. Não chora. Já chorou.' },
    { tipo: 'fala', quem: 'maren', texto: '(sem levantar os olhos) Eu não quero vingança, {apelido:maren}. (pausa) Quero um nome. Quero saber a quem eu odeio.' },
    { tipo: 'ir', ir: 'ruas' },
    { rotulo: 'dunstan', tipo: 'narracao', texto: 'Dunstan Stroud anda entre as casas queimadas com um caderno de Godric debaixo do braço, anotando o que sobrou.' },
    { tipo: 'fala', quem: 'dunstan', texto: '(fechando o caderno) Eles vão escrever que foi a guerra. A guerra não acende tocha. (pausa) Quero um nome.' },
    { rotulo: 'ruas', tipo: 'narracao', texto: 'As ruas de Salgueira. O cheiro ainda está no ar, dias depois. O salgueiro da praça ficou de pé, preto até a ponta dos galhos.' },
    {
      tipo: 'investigar',
      id: 'ruas',
      texto: 'As ruas queimadas.',
      minimo: 2,
      pontos: [
        { id: 'ferraduras', rotulo: 'As marcas na estrada', x: 24, y: 76, texto: 'Ferraduras de Valdren, com o cravo em cruz dos ferreiros de regimento. As mesmas que Wren desenhou no caderno, semanas antes.', efeitos: [{ tipo: 'somar', id: 'in09_clues', n: 1 }] },
        { id: 'tochas', rotulo: 'Os tocos de tocha', x: 62, y: 70, texto: 'Tocos de tocha jogados nas valas, todos iguais, de cabo torneado. Num deles, o fogo não comeu tudo: um selo de cera eclesiástico, carimbado na madeira.', efeitos: [{ tipo: 'somar', id: 'in09_clues', n: 1 }] },
        { id: 'salgueiro', rotulo: 'O salgueiro', x: 88, y: 40, texto: 'Alguém amarrou fitas nos galhos pretos. Uma para cada casa. Faltam fitas.' },
      ],
    },
    { tipo: 'narracao', texto: 'Quem sobreviveu dorme nos celeiros de fora da vila. Todos viram alguma coisa. Ninguém viu tudo.' },
    {
      tipo: 'escolha',
      id: 'ouvir',
      pergunta: 'Quem você ouve primeiro?',
      opcoes: [
        { id: 'a', texto: 'Maren.', condicao: { vivo: 'maren' }, efeitos: [{ tipo: 'relacao', npc: 'maren', n: 2 }, { tipo: 'somar', id: 'in09_clues', n: 1 }], ir: 'ouvir-maren' },
        { id: 'b', texto: 'Dunstan.', condicao: { vivo: 'dunstan' }, efeitos: [{ tipo: 'relacao', npc: 'dunstan', n: 1 }, { tipo: 'somar', id: 'in09_clues', n: 1 }], ir: 'ouvir-dunstan' },
        { id: 'c', texto: 'Os aldeões.', efeitos: [{ tipo: 'somar', id: 'in09_clues', n: 1 }], ir: 'ouvir-aldeoes' },
      ],
    },
    { rotulo: 'ouvir-maren', tipo: 'fala', quem: 'maren', texto: 'Tinha um homem a cavalo que não desceu. Dava as ordens de cima. Um estandarte cinza com um lobo de três patas. (pausa) Ele olhou para a escola antes de apontar.' },
    { tipo: 'ir', ir: 'kray' },
    { rotulo: 'ouvir-dunstan', tipo: 'fala', quem: 'dunstan', texto: 'Eu vi dois estandartes. O do regimento, cinza, com um lobo de três patas. E outro, branco, mais atrás, com os clérigos. (pausa) O branco não se mexeu a noite toda.' },
    { tipo: 'ir', ir: 'kray' },
    { rotulo: 'ouvir-aldeoes', tipo: 'narracao', texto: 'Os aldeões falam todos juntos e se contradizem. Uns rezam no meio da frase. Mas todos lembram do estandarte cinza e de um capitão de barba ruiva que não desceu do cavalo.' },
    { rotulo: 'kray', tipo: 'narracao', texto: 'O lobo de três patas é o brasão de uma casa só, nas listas de Valdren: a do Capitão Osmund Kray. Quem acendeu, agora, tem nome e testemunhas.' },
  ],
};

const NOME: CenaDaHistoria = {
  id: 'sec-in09-nome',
  titulo: 'O nome',
  capitulo: 10,
  ponto: 'ruas-queimadas',
  missao: 'sec-in-09',
  condicao: { vista: 'sec-in09-cinzas' },
  fundo: 'cinzas',
  telas: [
    { tipo: 'narracao', texto: 'Quem acendeu, você sabe. Falta quem mandou.' },
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'zofia_papers', igual: 'kept' } }, ir: 'papeis' },
        { condicao: { flag: { id: 'soldier_witness' } }, ir: 'testemunha' },
      ],
      senao: 'sem-prova',
    },
    { rotulo: 'papeis', tipo: 'narracao', texto: 'Você abre os papéis de Zofia no chão queimado. Salgueira, oitava linha. Ao lado, a coluna que você não tinha lido: "unidade executora: 3º de Valdren, Cap. O. Kray". E no pé, o selo de Severan.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'named_burners', valor: true }] },
    { tipo: 'ir', ir: 'decisao' },
    { rotulo: 'testemunha', tipo: 'fala', quem: 'soldado-ferido', texto: '(apoiado na muleta, sem olhar as casas) O capitão leu a ordem em voz alta antes de acender. Com o selo do Marechal e a bênção embaixo, assinada em Valdren. (pausa) Ele leu duas vezes. Gostou de ler.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'named_burners', valor: true }] },
    { tipo: 'ir', ir: 'decisao' },
    {
      rotulo: 'sem-prova',
      tipo: 'ramo',
      casos: [{ condicao: { ou: [{ flag: { id: 'zofia_papers', igual: 'burned' } }, { flag: { id: 'zofia_papers', igual: 'konrad' } }] }, ir: 'sem-papeis' }],
      senao: 'so-kray',
    },
    { rotulo: 'sem-papeis', tipo: 'narracao', texto: 'Os papéis de Zofia teriam o resto. Mas eles já não estão com você.' },
    { rotulo: 'so-kray', tipo: 'narracao', texto: 'Sem papel e sem testemunha, você tem um nome só: Osmund Kray. Quem mandou fica do outro lado da fronteira, sem rosto.' },
    {
      rotulo: 'decisao',
      tipo: 'escolha',
      id: 'nome',
      importante: true,
      pergunta: 'O que fazer com o que você descobriu?',
      opcoes: [
        { id: 'a', texto: 'Mandar a Konrad, que honra e pune os seus.', efeitos: [{ tipo: 'flag', id: 'burners_konrad', valor: true }, { tipo: 'tendencia', eixo: 'poder', n: 1 }], ir: 'konrad' },
        { id: 'b', texto: 'Levar a Alaric, como causa de guerra.', efeitos: [{ tipo: 'flag', id: 'burners_alaric', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'alaric' },
        { id: 'c', texto: 'Dar aos sobreviventes, e deixar que eles decidam.', efeitos: [{ tipo: 'flag', id: 'burners_survivors', valor: true }], ir: 'sobreviventes' },
        { id: 'd', texto: 'Ficar com o nome.', efeitos: [{ tipo: 'flag', id: 'burners_kept', valor: true }], ir: 'guardar' },
      ],
    },
    { rotulo: 'konrad', tipo: 'narracao', texto: 'Um mensageiro leva o nome sob bandeira branca. Volta dois dias depois com um recibo assinado pelo Marechal. Nada mais. Nenhuma palavra.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'alaric', tipo: 'narracao', texto: 'Alaric ouve o nome em silêncio e o repete uma vez, devagar, como quem guarda. Naquela noite, os arautos de Eldervar o gritam em todas as praças do Sul.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'sobreviventes', tipo: 'narracao', texto: 'Você diz o nome no celeiro, para quem sobrou. Ninguém grita. Uma velha o escreve a carvão na parede, em letras grandes, e todos olham para ele até escurecer.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'guardar', tipo: 'narracao', texto: 'Você guarda o nome. Para Maren, para Dunstan, para ninguém. Ele fica com você, pesado, num lugar onde só você o carrega.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Agora existe um nome. Ele não devolve uma casa. Não devolve Wren.' },
  ],
};

export const CENAS_DE_IN09: readonly CenaDaHistoria[] = [CINZAS, NOME];
