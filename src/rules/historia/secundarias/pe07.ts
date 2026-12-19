import type { CenaDaHistoria } from '../tipos';

/**
 * PE-07 — O Nome que Quero Ter (`SEC_PERSONAGEM_1.md`, aprovado em 29/11/2026). Rhys ≥ 8 e vivo, depois de conhecê-lo;
 * na Rota B, só até o Cap. VI (ele é o doente da cura). O conflito é sobre nome e crédito, não sobre vencer o urso.
 *
 * Proposta da implementação (regra fixa do Yuri: batalha é na arena, nunca só texto): quando o urso morre, a corrente
 * velha arrebenta e ele luta, na arena, uma última vez. Em "matar", o golpe final é de Rhys; em "emprestado", o Guardião
 * luta sozinho e entrega a lança a ele. Ecos: a fogueira do Cap. XII (Rota B) e a carta de Rhys no epílogo. Textos:
 * **proposta, a confirmar**.
 */

const TAVERNA: CenaDaHistoria = {
  id: 'sec-pe07-taverna',
  titulo: 'A balada do Velho Cobre',
  capitulo: 4,
  ponto: 'taverna-do-vau',
  missao: 'sec-pe-07',
  fundo: 'estalagem',
  telas: [
    { tipo: 'narracao', texto: 'A taverna do Vau está cheia de barqueiros e lenhadores. Num canto, um menestrel de chapéu amassado afina o alaúde.' },
    { tipo: 'fala', quem: 'menestrel', expressao: 'raiva', texto: 'E agora, a do Velho Cobre! O urso do Vau, pelo de cobre, vinte anos roubando as colmeias de Salgueira!' },
    { tipo: 'narracao', texto: 'Ele canta os versos de cada caçador que tentou: o que perdeu a bota, o que perdeu o cão, o que perdeu a coragem. No fim, para e olha a sala.' },
    { tipo: 'fala', quem: 'menestrel', texto: 'Falta um verso, amigos. Quem vai fazer o próximo?' },
    { tipo: 'narracao', texto: 'Rhys se levanta antes que você possa segurá-lo.' },
    { tipo: 'fala', quem: 'rhys', texto: 'Eu. (a voz falha, e ele repete mais alto) Eu faço.' },
    { tipo: 'ramo', casos: [{ condicao: { rota: 'B', vivo: 'edran' }, ir: 'edran' }], senao: 'dunstan' },
    { rotulo: 'edran', tipo: 'fala', quem: 'edran', texto: '(sem levantar os olhos da caneca) Senta, moleque.' },
    { tipo: 'fala', quem: 'rhys', texto: '(não senta) Você rastreava urso pelo cheiro na minha idade. Você mesmo disse.' },
    { tipo: 'ir', ir: 'rastro' },
    { rotulo: 'dunstan', tipo: 'narracao', texto: 'Quando vocês contam na Estação, Dunstan franze a testa: "Esse urso já levou três cães e a coragem de um caçador de Eldervar, rapaz." Rhys ouve de queixo erguido e não muda de ideia.' },
    { rotulo: 'rastro', tipo: 'narracao', texto: 'Na manhã seguinte, vocês sobem o rio acima do Vau. Rhys vai na frente, lendo o chão.' },
    { tipo: 'narracao', texto: 'Ele se agacha numa marca de pata e aponta para o leste, decidido. A marca está virada para o oeste.' },
    {
      tipo: 'escolha',
      id: 'rastro',
      pergunta: 'Rhys está seguindo o rastro ao contrário.',
      opcoes: [
        { id: 'a', texto: 'Corrigi-lo, baixo, só para ele.', efeitos: [{ tipo: 'relacao', npc: 'rhys', n: 1 }], ir: 'corrigir' },
        { id: 'b', texto: 'Deixar que erre.', ir: 'errar' },
        { id: 'c', texto: 'Contar a quem ensinou Rhys a rastrear.', efeitos: [{ tipo: 'relacao', npc: 'rhys', n: -2 }], ir: 'avisar' },
      ],
    },
    { rotulo: 'corrigir', tipo: 'narracao', texto: 'Você aponta o lado mais fundo da pegada. Rhys fica vermelho, olha de novo e vira para o oeste. "Ah. Certo." Ele não erra mais naquele dia.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'errar', tipo: 'narracao', texto: 'Você deixa. Rhys leva vocês um dia inteiro para o lado errado, até achar a mesma pegada pela segunda vez. Na volta, ele não fala nada. Anda com os olhos no chão.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'avisar', tipo: 'narracao', texto: 'Você conta. À noite, Rhys senta longe da fogueira.' },
    { tipo: 'fala', quem: 'rhys', texto: 'Você não confia em mim. (pausa) Tudo bem. Ninguém confia.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Ao entardecer, vocês acham a toca: um barranco de terra vermelha rio acima, com cheiro de mel velho e de bicho.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'verbete', id: 'velho-cobre' }] },
  ],
};

const TOCA: CenaDaHistoria = {
  id: 'sec-pe07-toca',
  titulo: 'A toca do Velho Cobre',
  capitulo: 4,
  ponto: 'toca-do-velho-cobre',
  missao: 'sec-pe-07',
  condicao: { vista: 'sec-pe07-taverna' },
  fundo: 'floresta',
  telas: [
    { tipo: 'narracao', texto: 'O Velho Cobre está na boca da toca. É menor do que na balada: um urso velho e magro, de pelo desbotado, com um olho branco.' },
    { tipo: 'narracao', texto: 'A pata de trás está presa numa armadilha de ferro tão antiga que a ferrugem colou a corrente na raiz de um carvalho. Ele não tenta fugir. Só respira.' },
    { tipo: 'fala', quem: 'rhys', expressao: 'medo', texto: '(erguendo a lança, as mãos tremendo) Se eu matar ele, o menestrel canta. Eu viro um verso. Eu viro alguém.' },
    {
      tipo: 'escolha',
      id: 'urso',
      importante: true,
      pergunta: 'Rhys espera que você diga alguma coisa.',
      opcoes: [
        { id: 'a', texto: 'Deixar que Rhys o mate.', efeitos: [{ tipo: 'flag', id: 'rhys_name', valor: 'killed' }, { tipo: 'flag', id: 'rhys_known', valor: true }, { tipo: 'relacao', npc: 'rhys', n: 2 }], ir: 'matar' },
        { id: 'b', texto: 'Soltar o urso.', efeitos: [{ tipo: 'flag', id: 'rhys_name', valor: 'spared' }, { tipo: 'relacao', npc: 'rhys', n: 1 }], ir: 'soltar' },
        { id: 'c', texto: 'Acabar o trabalho em silêncio e deixar que Rhys leve o crédito.', efeitos: [{ tipo: 'flag', id: 'rhys_name', valor: 'borrowed' }, { tipo: 'flag', id: 'rhys_known', valor: true }, { tipo: 'relacao', npc: 'rhys', n: 3 }], ir: 'emprestar' },
      ],
    },
    { rotulo: 'matar', tipo: 'narracao', texto: 'Rhys avança. O urso sente o cheiro do ferro, e o medo lhe dá a força que a idade tinha tirado: a raiz estala, a corrente arrebenta, e o Velho Cobre vem para cima de vocês dois, arrastando a armadilha.' },
    { tipo: 'luta', id: 'velho-cobre', inimigo: 'velho-cobre', texto: 'Você segura o urso para que Rhys possa golpear.', vitoria: 'Você o segura até ouvir o passo de Rhys atrás de você.', derrota: 'O urso te derruba, mas fica tempo demais em cima de você. É o tempo de que Rhys precisa.' },
    { tipo: 'narracao', texto: 'O golpe final é de Rhys. Ele fica de pé ao lado do corpo muito tempo, com a lança na mão, esperando sentir alguma coisa.' },
    { tipo: 'fala', quem: 'rhys', texto: '(baixo) Achei que ia ser maior.' },
    { tipo: 'narracao', texto: 'Uma semana depois, o menestrel canta o verso novo: "Rhys do Vau". Rhys sorri. Alguma coisa nele fica vazia.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'soltar', tipo: 'narracao', texto: 'Você se ajoelha e força a mola com a faca. O urso puxa a pata, olha para vocês com o olho bom e some no mato, mancando.' },
    { tipo: 'narracao', texto: 'Na taverna, o menestrel muda a balada: o último verso é sobre "o que soltou", sem nome. Rhys escuta de pé, no fundo.' },
    { tipo: 'fala', quem: 'rhys', texto: 'E agora? (pausa) O que é que eu sou?' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'emprestar', tipo: 'narracao', texto: 'Você manda Rhys esperar na trilha. Quando você chega perto, a corrente arrebenta e o urso vem para cima de você.' },
    { tipo: 'luta', id: 'velho-cobre-sozinho', inimigo: 'velho-cobre', texto: 'O Velho Cobre luta como na balada, uma última vez.', vitoria: 'Você vence. Não parece uma vitória.', derrota: 'Ele te deixa no chão e vai embora devagar. Volta para morrer na toca. Você o encontra de manhã, frio, com o focinho virado para a vila.' },
    { tipo: 'narracao', texto: 'Você entrega a lança a Rhys antes de entrar na vila.' },
    { tipo: 'narracao', texto: 'O menestrel canta "Rhys do Vau". Rhys aceita as canecas pagas e os tapinhas nas costas. Quando os olhos dele cruzam os seus, ele desvia. É um nome que ele sabe que não é dele, e você deu de presente o que nunca quis para si.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Rio abaixo, o Vau de Salgueira continua igual. Só a balada mudou.' },
  ],
};

export const CENAS_DE_PE07: readonly CenaDaHistoria[] = [TAVERNA, TOCA];
