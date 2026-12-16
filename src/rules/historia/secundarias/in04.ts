import type { CenaDaHistoria } from '../tipos';

/**
 * IN-04 — O Veneno do Jardim (`SEC_INVESTIGACOES.md`, aprovado em 29/11/2026). Só Rota A, em Eldervar, depois da
 * primeira sessão do Conselho. Quatro pistas (`in04_clues`): com três ou mais, a copeira confessa e o Guardião decide;
 * com menos, só dá para adivinhar, e um palpite errado vira briga no Conselho (`poison_blame`).
 *
 * Proposta da implementação: a ordem dos interrogatórios não dá tendência (o documento põe Laço +1 em "a copeira
 * primeiro", mas a linha de Tendência da missão só lista "Alaric decide", e o teto da missão é +1 por eixo). Textos:
 * **proposta, a confirmar**.
 */

const CHAFARIZ: CenaDaHistoria = {
  id: 'sec-in04-chafariz',
  titulo: 'O secretário no chafariz',
  capitulo: 4,
  ponto: 'chafariz-do-paco',
  missao: 'sec-in-04',
  fundo: 'jardim',
  telas: [
    { tipo: 'narracao', texto: 'Um pajem do rei acha você na galeria. "Sua Majestade pede que venha. Sem alarde."' },
    { tipo: 'narracao', texto: 'No chafariz do paço, um homem magro, de casaco das Ilhas, está deitado na borda de pedra, encharcado. A boca está azul. Está vivo. Ao lado dele, uma taça de prata caída.' },
    { tipo: 'fala', quem: 'alaric', texto: 'É o secretário de Ingvar. Se ele morrer, amanhã não há Conselho: há guerra. Você não deve nada a ninguém nesta casa, {apelido:alaric}. Olhe e me diga o que viu.' },
    {
      tipo: 'investigar',
      id: 'chafariz',
      texto: 'O chafariz.',
      minimo: 1,
      pontos: [
        { id: 'taca', rotulo: 'A taça', x: 30, y: 72, texto: 'No fundo da taça, um resto de vinho com cheiro amargo de erva-de-rato. É a que se compra em qualquer feira, para os celeiros.', efeitos: [{ tipo: 'somar', id: 'in04_clues', n: 1 }] },
        { id: 'boca', rotulo: 'O secretário', x: 56, y: 58, texto: 'Boca azul, unhas roxas, a respiração curta. Veneno, não doença. Mas pouco para matar um homem deste tamanho.' },
        { id: 'mesa', rotulo: 'A mesa do vinho', x: 80, y: 44, texto: 'Três criados serviram esta mesa hoje: um pajem de Lucan, o assistente de Tamsyn e a copeira do paço.' },
      ],
    },
    {
      tipo: 'escolha',
      id: 'ordem',
      pergunta: 'Quem você ouve primeiro?',
      opcoes: [
        { id: 'a', texto: 'A copeira do paço.', ir: 'copeira' },
        { id: 'b', texto: 'O pajem de Lucan.', ir: 'pajem' },
        { id: 'c', texto: 'O assistente de Tamsyn.', ir: 'assistente' },
      ],
    },
    { rotulo: 'copeira', tipo: 'narracao', texto: 'A copeira se assusta antes de qualquer pergunta. Responde rápido, olhando para as próprias mãos.' },
    { tipo: 'ir', ir: 'suspeitos' },
    { rotulo: 'pajem', tipo: 'narracao', texto: 'O pajem fala alto e devagar, como quem foi ensinado a falar com nobres, e se ofende com cada pergunta.' },
    { tipo: 'ir', ir: 'suspeitos' },
    { rotulo: 'assistente', tipo: 'narracao', texto: 'O assistente de Tamsyn nem entende de início do que é acusado. Pergunta se o homem "comeu a planta errada".' },
    {
      rotulo: 'suspeitos',
      tipo: 'investigar',
      id: 'suspeitos',
      texto: 'Os três criados.',
      minimo: 1,
      pontos: [
        { id: 'pajem', rotulo: 'O pajem', x: 24, y: 56, texto: 'Ele mostra o jarro que serviu: vinho da adega do paço, com os selos de Eldervar ainda no gargalo. O veneno não veio de fora com Lucan.', efeitos: [{ tipo: 'somar', id: 'in04_clues', n: 1 }] },
        { id: 'assistente', rotulo: 'O assistente', x: 50, y: 50, texto: 'Ele cheira a pântano, às ervas de Tamsyn. Mas não sabe distinguir erva-de-rato de hortelã. Não foi ele.', efeitos: [{ tipo: 'somar', id: 'in04_clues', n: 1 }] },
        { id: 'copeira', rotulo: 'A copeira', x: 76, y: 56, texto: 'Ela diz que só encheu as taças. Tem uma fita preta no pulso, escondida debaixo da manga, e as mãos vermelhas de tanto esfregar.' },
      ],
    },
    { tipo: 'narracao', texto: 'A noite avança. Amanhã cedo, a sessão. Alaric espera um nome antes disso.' },
  ],
};

const COPEIRA: CenaDaHistoria = {
  id: 'sec-in04-copeira',
  titulo: 'A copa do paço',
  capitulo: 4,
  ponto: 'chafariz-do-paco',
  missao: 'sec-in-04',
  condicao: { vista: 'sec-in04-chafariz' },
  fundo: 'salao-noite',
  telas: [
    { tipo: 'narracao', texto: 'A copa do paço, depois da meia-noite. Panelas penduradas, um jarro lavado às pressas e a copeira sozinha, esfregando uma mesa que já está limpa.' },
    {
      tipo: 'investigar',
      id: 'copa',
      texto: 'A copa.',
      minimo: 1,
      pontos: [
        { id: 'saquinho', rotulo: 'O armário', x: 22, y: 46, texto: 'No fundo do armário, um saquinho de erva-de-rato pela metade e uma balança de cozinha. Pelo que falta, alguém pesou o dobro do que se dá para purgar um homem. Quem fez isto não sabia medir: queria deixá-lo doente, não morto.', efeitos: [{ tipo: 'somar', id: 'in04_clues', n: 1 }] },
        { id: 'fita', rotulo: 'A copeira', x: 56, y: 56, texto: 'A fita preta no pulso dela é de luto. Luto recente: o pano ainda não desbotou.' },
        { id: 'jarro', rotulo: 'O jarro', x: 82, y: 50, texto: 'Lavado três vezes. Ainda cheira a vinho, e a mais nada.' },
      ],
    },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'in04_clues', minimo: 3 } }, ir: 'sabe' }], senao: 'palpite' },
    { rotulo: 'palpite', tipo: 'narracao', texto: 'Você tem pedaços, não uma resposta. Amanhã alguém vai ser acusado, e o rei espera um nome.' },
    {
      tipo: 'escolha',
      id: 'palpite',
      pergunta: 'Quem pôs a erva no vinho?',
      opcoes: [
        { id: 'a', texto: 'A copeira.', ir: 'acertou' },
        { id: 'b', texto: 'O pajem de Lucan.', efeitos: [{ tipo: 'flag', id: 'poison_blame', valor: true }, { tipo: 'relacao', npc: 'brenna', n: -1 }], ir: 'errou' },
        { id: 'c', texto: 'O assistente de Tamsyn.', efeitos: [{ tipo: 'flag', id: 'poison_blame', valor: true }, { tipo: 'relacao', npc: 'brenna', n: -1 }], ir: 'errou' },
      ],
    },
    { rotulo: 'errou', tipo: 'narracao', texto: 'Você diz um nome ao rei. Ao amanhecer, os guardas levam o rapaz, que grita que é inocente. Lucan acusa as Ilhas de armar a farsa; Tamsyn acusa o Sul de esconder o culpado. Brenna tem de separar dois delegados aos empurrões.' },
    { tipo: 'narracao', texto: 'Na copa, a copeira lava o mesmo jarro pela quarta vez. Você nunca vai saber que foi ela.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'acertou', tipo: 'narracao', texto: 'Você diz o nome dela em voz alta. Ela larga o pano.' },
    { rotulo: 'sabe', tipo: 'fala', quem: 'copeira', texto: 'Meu irmão remava num barco de pesca. Os das Ilhas vieram numa noite sem lua. Acharam o barco. Não acharam ele.' },
    { tipo: 'fala', quem: 'copeira', expressao: 'choro', texto: 'Eu só queria que um deles passasse mal. Que vomitasse a noite inteira na casa do nosso rei. (a voz quebra) Eu não sei pesar erva, {apelido:copeira}. Nunca soube.' },
    {
      tipo: 'escolha',
      id: 'veneno',
      importante: true,
      pergunta: 'O que você faz com o que sabe?',
      opcoes: [
        { id: 'a', texto: 'Contar a Alaric, em particular, e deixar que ele decida.', efeitos: [{ tipo: 'flag', id: 'poison_alaric', valor: true }, { tipo: 'relacao', npc: 'alaric', n: 1 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'rei' },
        { id: 'b', texto: 'Dizer que foi vinho estragado. Ninguém tem culpa.', efeitos: [{ tipo: 'flag', id: 'poison_accident', valor: true }, { tipo: 'relacao', npc: 'hugh', n: 1 }], ir: 'acidente' },
        { id: 'c', texto: 'Não dizer nada e deixar a sessão acusar quem quiser.', efeitos: [{ tipo: 'flag', id: 'poison_blame', valor: true }, { tipo: 'relacao', npc: 'brenna', n: -1 }], ir: 'briga' },
      ],
    },
    { rotulo: 'rei', tipo: 'narracao', texto: 'Alaric ouve tudo sem interromper. Depois manda chamar a copeira, sozinho. Ela deixa o paço antes do amanhecer, com uma carta para uma casa do interior e a ordem de não voltar à capital.' },
    { tipo: 'fala', quem: 'alaric', texto: 'Ninguém morre por isto. (pausa) Mas eu não esqueço que a raiva entrou pela minha cozinha.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'acidente', tipo: 'narracao', texto: 'Você diz ao chanceler Hugh que um barril da adega velha azedou. Hugh fica tão aliviado que nem pergunta qual. A copeira continua no paço e evita o seu olhar pelo resto da estadia.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'briga', tipo: 'narracao', texto: 'Você não diz nada. De manhã, Lucan acusa as Ilhas de armar a farsa, Tamsyn acusa o Sul, e Brenna tem de separar dois delegados aos empurrões. Ela olha para você como quem sabe que você sabia.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O secretário de Ingvar sobrevive. Fica com a boca roxa por uma semana.' },
  ],
};

export const CENAS_DE_IN04: readonly CenaDaHistoria[] = [CHAFARIZ, COPEIRA];
