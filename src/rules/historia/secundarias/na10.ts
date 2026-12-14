import type { CenaDaHistoria } from '../tipos';

/**
 * NA-10 — A Pedra de Remendos (`SEC_NARRATIVAS_2.md`, aprovado em 29/11/2026). Nas duas rotas, do Dia da Brasa ao fim
 * do Cap. XII, nas Planícies de Arvend. Um soldado da vanguarda (SEC-15), ferido, escondido num celeiro por uma família
 * que não sabe o que ele fez. Ouvir, perguntar o nome (`soldier_name`) ou acusar. Abrigá-lo (Laço +1), levá-lo como
 * testemunha (Laço +1; serve de prova no IN-09), devolvê-lo a Konrad sob bandeira (Poder +1, Konrad +2) ou deixar os
 * aldeões decidirem (`soldier_hanged`). Konrad sabe no Cap. XI. Textos: **proposta, a confirmar**.
 */

const CELEIRO: CenaDaHistoria = {
  id: 'sec-na10-celeiro',
  titulo: 'A porta barrada',
  capitulo: 10,
  ponto: 'celeiro-barrado',
  missao: 'sec-na-10',
  fundo: 'celeiro',
  telas: [
    { tipo: 'narracao', texto: 'Um celeiro com a porta barrada por dentro. Na frente, uma família inteira, de pé, como quem guarda um túmulo.' },
    { tipo: 'fala', quem: 'mae-do-celeiro', texto: 'Greta Moor. (cruzando os braços) Não tem ninguém aí, {apelido:mae-do-celeiro}. Só os bichos.' },
    { tipo: 'narracao', texto: 'Lá dentro, alguém geme baixinho. Os bichos não gemem assim. Greta fecha os olhos e abre a porta.' },
    { tipo: 'narracao', texto: 'No feno, um rapaz de uns dezenove anos, com a perna aberta do joelho ao tornozelo, enfaixada com toalha de mesa. Debaixo do feno, mal escondido, um uniforme cinza de Valdren.' },
    { tipo: 'fala', quem: 'soldado-ferido', texto: '(tentando sentar, as mãos para cima) Eu não matei ninguém. (pausa) Só levei a tocha.' },
    { tipo: 'fala', quem: 'mae-do-celeiro', texto: 'Ele chorava na vala. Chorava como os meus choram. (baixo) Eu não perguntei de onde vinha.' },
    { tipo: 'fala', quem: 'soldado-ferido', texto: 'Salgueira. (não olha para ninguém) A terceira casa da rua do poço. Tinha uma mulher lá dentro chamando um nome. (pausa) Eu não lembro o nome. Eu tento lembrar todo dia.' },
    {
      tipo: 'escolha',
      id: 'ouvir',
      pergunta: 'O rapaz espera o que você vai dizer.',
      opcoes: [
        { id: 'a', texto: 'Ouvir sem dizer nada.', efeitos: [{ tipo: 'relacao', npc: 'soldado-ferido', n: 1 }], ir: 'ouvir' },
        { id: 'b', texto: 'Perguntar o nome dele.', efeitos: [{ tipo: 'relacao', npc: 'soldado-ferido', n: 2 }, { tipo: 'flag', id: 'soldier_name', valor: true }], ir: 'nome' },
        { id: 'c', texto: 'Acusá-lo.', efeitos: [{ tipo: 'relacao', npc: 'soldado-ferido', n: -2 }], ir: 'acusar' },
      ],
    },
    { rotulo: 'ouvir', tipo: 'narracao', texto: 'Você fica calado. Ele fala por uma hora: a marcha, os clérigos cantando atrás da coluna, o capitão que não descia do cavalo. Fala até a voz acabar.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'nome', tipo: 'fala', quem: 'soldado-ferido', texto: '(depois de muito tempo) Emil. Emil Brandt. (quase ri, e dói) Ninguém me chama de nada desde que saí de casa. Lá era "recruta". Aqui, "esse aí".' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'acusar', tipo: 'narracao', texto: 'Você diz o que ele é, em voz alta, com a família ouvindo. Ele abaixa as mãos e não fala mais nada. Greta olha para você como se você tivesse acendido a tocha.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Lá fora, o filho mais velho de Greta viu o uniforme. Ele já correu para chamar o pai.' },
  ],
};

const PEDRA: CenaDaHistoria = {
  id: 'sec-na10-pedra',
  titulo: 'A pedra de remendos',
  capitulo: 10,
  ponto: 'celeiro-barrado',
  missao: 'sec-na-10',
  condicao: { vista: 'sec-na10-celeiro' },
  fundo: 'celeiro',
  telas: [
    { tipo: 'narracao', texto: 'O marido de Greta chega com um forcado. Atrás dele, metade da aldeia. Greta se põe na porta do celeiro, de braços abertos.' },
    { tipo: 'fala', quem: 'mae-do-celeiro', texto: '(sem sair da porta) Ele fica até a perna fechar. Depois vocês fazem o que quiserem. (para você) Diga a eles. Você é de fora.' },
    {
      tipo: 'escolha',
      id: 'destino',
      importante: true,
      pergunta: 'O que fazer com o soldado?',
      opcoes: [
        { id: 'a', texto: 'Ficar e abrigá-lo até ele andar, arriscando a família.', efeitos: [{ tipo: 'flag', id: 'soldier_sheltered', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }, { tipo: 'relacao', npc: 'mae-do-celeiro', n: 2 }], ir: 'abrigar' },
        { id: 'b', texto: 'Levá-lo como testemunha do que aconteceu em Salgueira.', efeitos: [{ tipo: 'flag', id: 'soldier_witness', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'testemunha' },
        { id: 'c', texto: 'Devolvê-lo ao Marechal, sob bandeira branca.', efeitos: [{ tipo: 'flag', id: 'soldier_returned', valor: true }, { tipo: 'tendencia', eixo: 'poder', n: 1 }, { tipo: 'relacao', npc: 'konrad', n: 2 }], ir: 'devolver' },
        { id: 'd', texto: 'Deixar que a aldeia decida.', efeitos: [{ tipo: 'flag', id: 'soldier_hanged', valor: true }, { tipo: 'relacao', npc: 'mae-do-celeiro', n: -3 }], ir: 'aldeia' },
      ],
    },
    { rotulo: 'abrigar', tipo: 'narracao', texto: 'Você dorme na porta do celeiro por nove noites. Na terceira, alguém joga uma pedra no telhado. Na sexta, ninguém joga mais nada.' },
    { tipo: 'narracao', texto: 'Na décima manhã, o rapaz sai andando, de muleta, na direção contrária à de Valdren.' },
    { tipo: 'ir', ir: 'pedra' },
    { rotulo: 'testemunha', tipo: 'narracao', texto: 'Você o põe na garupa, com a perna amarrada numa tala. Ele não pergunta para onde vão. Só pergunta, na estrada, se vai ter de contar tudo de novo.' },
    { tipo: 'fala', quem: 'soldado-ferido', texto: '(baixinho) Conto. Quantas vezes precisar. (pausa) Talvez assim eu lembre o nome que ela chamava.' },
    { tipo: 'ir', ir: 'pedra' },
    { rotulo: 'devolver', tipo: 'narracao', texto: 'Você o leva numa carroça até a linha imperial, com um pano branco amarrado no varal. Os sentinelas apontam as lanças e depois as abaixam.' },
    { tipo: 'narracao', texto: 'O Marechal Konrad vem pessoalmente. Olha a perna do rapaz, olha você. Manda chamar o cirurgião, não o carrasco.' },
    { tipo: 'fala', quem: 'konrad', texto: 'Eu não mato prisioneiros, e não mato os meus. (pausa) Obrigado, {apelido:konrad}. Não vou esquecer de onde ele veio.' },
    { tipo: 'ir', ir: 'pedra' },
    { rotulo: 'aldeia', tipo: 'narracao', texto: 'Você dá um passo para trás. É o bastante. A aldeia entra no celeiro, e Greta não consegue segurar a porta.' },
    { tipo: 'narracao', texto: 'Ao amanhecer, há uma corda no carvalho da estrada. Ninguém olha para ela. Ninguém a tira.' },
    { rotulo: 'pedra', tipo: 'narracao', texto: 'Antes de você partir, os aldeões põem uma pedra na beira da estrada, remendada de barro, com a data riscada a faca.' },
    { tipo: 'fala', quem: 'mae-do-celeiro', texto: '(olhando a pedra) Para quem é? (ninguém responde) Para quem é essa pedra?' },
    { tipo: 'narracao', texto: 'Ninguém sabe. Ela fica ali mesmo assim.' },
  ],
};

export const CENAS_DE_NA10: readonly CenaDaHistoria[] = [CELEIRO, PEDRA];
