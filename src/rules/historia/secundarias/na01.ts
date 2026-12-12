import type { CenaDaHistoria } from '../tipos';

/**
 * NA-01 — A Noiva do Barqueiro (`SEC_NARRATIVAS_1.md`, aprovado em 29/11/2026). Bacia de Elaris, nas duas rotas, Caps.
 * IV–VI. Um dilema de pertencimento sem vilão: nenhuma opção traz castigo sobrenatural. Eco no Cap. IX (a balsa de Odo
 * passa pela casa na água, pela passarela ou pela noiva na margem). Textos: **proposta, a confirmar**.
 */

const BARCA: CenaDaHistoria = {
  id: 'sec-na01-barca',
  titulo: 'A barca parada',
  capitulo: 4,
  ponto: 'cais-da-barca',
  missao: 'sec-na-01',
  fundo: 'rio',
  telas: [
    { tipo: 'narracao', texto: 'O cais de Elaris está enfeitado de junco e fita vermelha. Na ponta, uma barca de casamento, com flores amarradas no mastro. Ninguém dança.' },
    { tipo: 'fala', quem: 'noivo', texto: '(puxando você pela manga) Você, {apelido:noivo}. Tem cara de quem não pertence a lugar nenhum. Venha. Talvez ela escute alguém de fora.' },
    { tipo: 'fala', quem: 'noivo', texto: 'A tradição diz que ela desce quando o sino toca. Já tocou três vezes.' },
    { tipo: 'narracao', texto: 'Atrás dele, a família murmura. Uma tia diz, alto demais: "O rio guardou ela."' },
    { tipo: 'narracao', texto: 'A noiva está sentada na proa, de vestido azul de rio, com os pés descalços nas tábuas. Vinte anos, se tanto.' },
    { tipo: 'fala', quem: 'noiva', texto: 'Minha mãe também casou numa barca. Desceu uma vez, para enterrar o pai dela. A cheia levou ela na semana seguinte. (olha a margem) Eles dizem que o rio cobra.' },
    {
      tipo: 'escolha',
      id: 'noiva',
      pergunta: 'O que você diz a ela?',
      opcoes: [
        { id: 'a', texto: 'Perguntar o que ela quer.', efeitos: [{ tipo: 'relacao', npc: 'noiva', n: 2 }], ir: 'quer' },
        { id: 'b', texto: '"O rio não cobra nada. Foi uma cheia."', efeitos: [{ tipo: 'relacao', npc: 'noiva', n: -1 }], ir: 'cobra' },
        { id: 'c', texto: 'Ficar calado e ouvir.', efeitos: [{ tipo: 'relacao', npc: 'noiva', n: 1 }], ir: 'ouvir' },
      ],
    },
    { rotulo: 'quer', tipo: 'fala', quem: 'noiva', texto: '(depois de um tempo) Não sei. (quase ri) Ninguém nunca me perguntou.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'cobra', tipo: 'fala', quem: 'noiva', texto: '(o rosto se fecha) Fácil dizer, para quem não viu o rio subir.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'ouvir', tipo: 'narracao', texto: 'Você senta na borda do cais. Ela fala da mãe, do barulho da água à noite e do noivo, que rema contra a corrente de olhos fechados.' },
    { rotulo: 'fim', tipo: 'fala', quem: 'noiva', texto: 'Eu amo ele. Só não sei se descer é ir até ele ou ir até a cheia.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'verbete', id: 'noivas-do-rio' }] },
  ],
};

const FAMILIA: CenaDaHistoria = {
  id: 'sec-na01-familia',
  titulo: 'O casamento no cais',
  capitulo: 4,
  ponto: 'cais-da-barca',
  missao: 'sec-na-01',
  condicao: { vista: 'sec-na01-barca' },
  fundo: 'rio',
  telas: [
    { tipo: 'narracao', texto: 'A família se junta no cais. A mãe do noivo quer a nora em terra firme, numa casa de chão que não balança. O avô da noiva, de pé na barca, diz que a tradição manda ela ficar.' },
    { tipo: 'fala', quem: 'noivo', texto: '(no meio dos dois) Eu prometi a ela. E prometi à minha mãe. Não dá para cumprir as duas coisas.' },
    {
      tipo: 'escolha',
      id: 'casamento',
      importante: true,
      pergunta: 'O casamento está parado no cais.',
      opcoes: [
        { id: 'a', texto: 'Convencer o noivo a morar na barca com ela.', efeitos: [{ tipo: 'flag', id: 'river_home', valor: true }, { tipo: 'relacao', npc: 'noiva', n: 2 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'casa' },
        { id: 'b', texto: 'Construir com os barqueiros uma passarela presa à margem.', efeitos: [{ tipo: 'flag', id: 'river_bridge', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'passarela' },
        { id: 'c', texto: 'Convencê-la a descer.', efeitos: [{ tipo: 'flag', id: 'bride_landed', valor: true }], ir: 'desceu' },
        { id: 'd', texto: 'Deixar como está.', ir: 'deixar' },
      ],
    },
    { rotulo: 'casa', tipo: 'narracao', texto: 'O noivo engole o orgulho na frente da mãe e pula para dentro da barca. A mãe chora. A noiva ri pela primeira vez no dia.' },
    { tipo: 'narracao', texto: 'Ao anoitecer, alguém acende uma lamparina na proa. A barca vira casa.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'passarela', tipo: 'narracao', texto: 'Você passa a noite com os barqueiros, amarrando tábuas e barris vazios. Ao amanhecer, uma plataforma flutua presa à margem por cordas. Não é terra. Não é rio.' },
    { tipo: 'narracao', texto: 'A noiva pisa nela devagar, como quem testa gelo. Nada acontece. A família aceita, a contragosto, e o casamento termina de pé sobre a água.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'desceu', tipo: 'narracao', texto: 'Você estende a mão. Ela hesita, olha a água e desce aos tropeços para o cais. A família prende a respiração.' },
    { tipo: 'narracao', texto: 'Nada acontece. O rio continua correndo, barrento e indiferente. Ninguém sabe se ele esqueceu ou se só está esperando.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'deixar', tipo: 'narracao', texto: 'Você se afasta. No fim da tarde, o noivo desamarra as flores do mastro, uma por uma, sem raiva. O casamento se desfaz.' },
    { tipo: 'narracao', texto: 'A noiva fica na proa, sozinha, olhando a margem.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O rio de Elaris sobe e desce, como sempre.' },
  ],
};

export const CENAS_DE_NA01: readonly CenaDaHistoria[] = [BARCA, FAMILIA];
