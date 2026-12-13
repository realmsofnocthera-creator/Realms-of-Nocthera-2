import type { CenaDaHistoria } from '../tipos';

/**
 * NA-06 — O Julgamento do Cão (`SEC_NARRATIVAS_1.md`, aprovado em 29/11/2026). Nas duas rotas, do regresso da serra ao
 * fim do Cap. IX, na praça de Trigalva. O forasteiro vira juiz de um cão acusado de matar ovelhas; a dona, viúva, diz que
 * ele é o que lhe resta. A verdade: o filho do chefe matou e vendeu as ovelhas. Expor, absolver em silêncio ou condenar;
 * as duas primeiras dão Laço +1. Textos: **proposta, a confirmar**.
 */

const JULGAMENTO: CenaDaHistoria = {
  id: 'sec-na06-julgamento',
  titulo: 'O julgamento do cão',
  capitulo: 8,
  ponto: 'praca-de-trigalva',
  missao: 'sec-na-06',
  fundo: 'vila',
  telas: [
    { tipo: 'narracao', texto: 'Meia Trigalva está na praça. No meio, amarrado num poste, um cão de pastor velho, cinzento, que abana o rabo para todo mundo.' },
    { tipo: 'fala', quem: 'chefe-de-trigalva', texto: 'Garrick Holt, chefe do povoado. (alto, para a praça ouvir) Seis ovelhas mortas em um mês. O cão foi visto no pasto. Queremos um juiz de fora, {apelido:chefe-de-trigalva}, para ninguém dizer que foi briga de vizinho.' },
    { tipo: 'fala', quem: 'viuva-do-cao', texto: 'Hester Moss. (segurando a corda do cão com as duas mãos) Meu marido morreu no inverno. Os filhos foram para Eldervar. (pausa) Ele é o que me resta.' },
    {
      tipo: 'investigar',
      id: 'julgamento',
      texto: 'O caso.',
      minimo: 2,
      pontos: [
        { id: 'cao', rotulo: 'O cão', x: 50, y: 56, texto: 'Você abre a boca do cão. Faltam dentes, e os que sobram são gastos até a gengiva. Ele lambe a sua mão e senta. Esse cão não mata nem rato.' },
        { id: 'ovelha', rotulo: 'A ovelha morta', x: 24, y: 70, texto: 'A última ovelha está num canto, coberta de pano. A garganta foi aberta com um corte só, limpo e reto. Faca, não dente.' },
        { id: 'vizinhos', rotulo: 'Os vizinhos', x: 78, y: 40, texto: 'O ferreiro, baixinho: "O filho do Holt vendeu lã e carne em Eldraven no mês passado. Muita. E ele nem tem ovelha."' },
      ],
    },
    { tipo: 'narracao', texto: 'Atrás do chefe, um rapaz de uns vinte anos evita o seu olhar. Tem uma faca de esfolar na cinta, e a bainha é nova.' },
    { tipo: 'fala', quem: 'chefe-de-trigalva', texto: '(impaciente) E então, juiz? A praça espera.' },
    {
      tipo: 'escolha',
      id: 'sentenca',
      importante: true,
      pergunta: 'A sentença.',
      opcoes: [
        { id: 'a', texto: 'Expor o filho do chefe diante de todos.', efeitos: [{ tipo: 'flag', id: 'dog_cleared', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }, { tipo: 'relacao', npc: 'viuva-do-cao', n: 2 }, { tipo: 'relacao', npc: 'chefe-de-trigalva', n: -2 }], ir: 'expor' },
        { id: 'b', texto: 'Absolver o cão sem dizer por quê, e falar com o chefe a sós.', efeitos: [{ tipo: 'flag', id: 'dog_quiet', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }, { tipo: 'relacao', npc: 'viuva-do-cao', n: 1 }], ir: 'silencio' },
        { id: 'c', texto: 'Condenar o cão. A praça quer um culpado.', efeitos: [{ tipo: 'flag', id: 'dog_condemned', valor: true }, { tipo: 'relacao', npc: 'viuva-do-cao', n: -3 }], ir: 'condenar' },
      ],
    },
    { rotulo: 'expor', tipo: 'narracao', texto: 'Você mostra a garganta da ovelha, o corte reto, a faca nova. A praça inteira se vira para o rapaz. Ele não nega. Holt fica branco, depois vermelho.' },
    { tipo: 'fala', quem: 'chefe-de-trigalva', texto: '(entre os dentes) Ele vai pagar cada ovelha. (para você, mais baixo) E você nunca mais vai ser bem-vindo nesta praça.' },
    { tipo: 'ir', ir: 'viuva' },
    { rotulo: 'silencio', tipo: 'narracao', texto: '"O cão é inocente", você diz, e mais nada. Depois, atrás do moinho, mostra a faca ao chefe. Ele escuta tudo, olhando o chão.' },
    { tipo: 'fala', quem: 'chefe-de-trigalva', texto: '(muito tempo depois) As ovelhas vão ser pagas. Do meu bolso. (pausa) Obrigado por não fazer isso lá na frente.' },
    { tipo: 'ir', ir: 'viuva' },
    { rotulo: 'condenar', tipo: 'narracao', texto: 'A praça aplaude. Hester Moss não chora. Solta a corda devagar, entrega ao chefe, e vai para casa sem olhar para trás.' },
    { tipo: 'narracao', texto: 'Na semana seguinte, mais uma ovelha aparece morta. Com um corte reto.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'viuva', tipo: 'fala', quem: 'viuva-do-cao', texto: '(desamarrando o cão, que pula nas pernas dela) Vamos para casa, velho. (para você) Se precisar de um lugar para dormir em Trigalva, a porta é aquela azul.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'A praça esvazia. O poste fica lá, com um pedaço de corda pendurado.' },
  ],
};

export const CENAS_DE_NA06: readonly CenaDaHistoria[] = [JULGAMENTO];
