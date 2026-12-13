import type { CenaDaHistoria } from '../tipos';

/**
 * PE-04 — Casas de Passarinho (`SEC_PERSONAGEM_1.md`, aprovado em 29/11/2026). Nas duas rotas, da festa (o convite de
 * Edran) ao fim do Cap. IX; Edran vivo. O terreno de Trigalva, a viúva que vende com medo (SEC-2), as quatro casas de
 * pinho e nenhum pássaro. A escritura só dele, em nome dos dois (com Edran 25 ou mais: "Parceiro") ou nenhuma. Edran
 * conta as casas vazias no terreno do Cap. IX. Textos: **proposta, a confirmar**.
 */

const TERRENO: CenaDaHistoria = {
  id: 'sec-pe04-terreno',
  titulo: 'Tábuas de pinho',
  capitulo: 8,
  ponto: 'terreno-de-edran',
  missao: 'sec-pe-04',
  fundo: 'campo',
  telas: [
    { tipo: 'narracao', texto: 'Edran chega com uma carroça de tábuas e um olhar de quem pede segredo. O terreno tem um poço, uma cerca caída e duas árvores tortas.' },
    { tipo: 'fala', quem: 'dona-do-terreno', texto: 'Wilma Thorpe. (apertando o xale) O terreno é bom, moço. Era do meu marido. (olha o campo) Só que os campos ficaram quietos. Eu quero vender antes que fiquem mais.' },
    {
      tipo: 'escolha',
      id: 'preco',
      pergunta: 'A negociação.',
      opcoes: [
        { id: 'a', texto: 'Ajudar Edran a negociar com honestidade.', efeitos: [{ tipo: 'relacao', npc: 'edran', n: 1 }, { tipo: 'relacao', npc: 'dona-do-terreno', n: 1 }], ir: 'honesto' },
        { id: 'b', texto: 'Pressionar pelo preço baixo.', efeitos: [{ tipo: 'relacao', npc: 'edran', n: 1 }, { tipo: 'relacao', npc: 'dona-do-terreno', n: -2 }], ir: 'pressionar' },
        { id: 'c', texto: 'Pagar a diferença do próprio bolso.', efeitos: [{ tipo: 'relacao', npc: 'edran', n: 2 }], ir: 'pagar' },
      ],
    },
    { rotulo: 'honesto', tipo: 'fala', quem: 'dona-do-terreno', texto: '(depois de pensar) Pelo preço do meu marido, então. Ele ia gostar de um homem que quer plantar.' },
    { tipo: 'ir', ir: 'casas' },
    { rotulo: 'pressionar', tipo: 'narracao', texto: 'Ela aceita depressa, sem olhar para vocês. Vai embora antes de contar as moedas.' },
    { tipo: 'ir', ir: 'casas' },
    { rotulo: 'pagar', tipo: 'fala', quem: 'edran', texto: '(segurando o seu pulso, tarde demais) Isso não é para fazer, {apelido:edran}. (solta) Tá. Eu te devo uma casa inteira agora.' },
    { rotulo: 'casas', tipo: 'narracao', texto: 'O resto da tarde, vocês serram e pregam. Quatro caixas de pinho, cada uma com um furo redondo, pregadas em varas compridas.' },
    { tipo: 'fala', quem: 'edran', texto: '(sem olhar para você, pendurando a última) É a promessa mais barata que eu conheço. (pausa) Eu tenho medo de enterrar quem eu gosto. Prefiro plantar coisa que não morre em guerra.' },
    { tipo: 'narracao', texto: 'Vocês sentam no capim e esperam. O vento mexe as varas. Nenhum pássaro.' },
  ],
};

const ESCRITURA: CenaDaHistoria = {
  id: 'sec-pe04-escritura',
  titulo: 'A escritura',
  capitulo: 8,
  ponto: 'terreno-de-edran',
  missao: 'sec-pe-04',
  condicao: { vista: 'sec-pe04-terreno' },
  fundo: 'campo',
  telas: [
    { tipo: 'narracao', texto: 'Três dias depois, as quatro casas continuam vazias. Edran ri disso. Depois para de rir.' },
    { tipo: 'fala', quem: 'edran', texto: 'O tabelião de Trigalva passa aqui amanhã. (chuta uma pedra) Se eu assinar, é meu de verdade. Se não assinar, é só um lugar onde eu pendurei caixas.' },
    {
      tipo: 'escolha',
      id: 'escritura',
      importante: true,
      pergunta: 'A escritura.',
      opcoes: [
        { id: 'a', texto: 'Insistir que ele assine agora.', efeitos: [{ tipo: 'flag', id: 'edran_deed', valor: true }], ir: 'assinar' },
        { id: 'b', texto: 'Deixar para depois da guerra.', ir: 'depois' },
        { id: 'c', texto: 'Dizer que ele merece o terreno de qualquer jeito.', efeitos: [{ tipo: 'relacao', npc: 'edran', n: 1 }, { tipo: 'flag', id: 'edran_deed', valor: true }], ir: 'merece' },
      ],
    },
    { rotulo: 'merece', tipo: 'fala', quem: 'edran', texto: '(coçando a nuca) Ninguém nunca me disse que eu merecia alguma coisa. (pausa) Tá. Eu assino.' },
    { rotulo: 'assinar', tipo: 'narracao', texto: 'O tabelião abre o livro na mesa da carroça. Edran escreve o nome devagar, com a língua entre os dentes.' },
    { tipo: 'ramo', casos: [{ condicao: { relacao: { npc: 'edran', minimo: 25 } }, ir: 'parceiro' }], senao: 'so-dele' },
    { rotulo: 'parceiro', tipo: 'fala', quem: 'edran', texto: '(sem levantar os olhos) Tem espaço para mais um nome? (o tabelião pergunta o seu; você não tem) Escreve "Parceiro". É assim que eu chamo.' },
    { tipo: 'narracao', texto: 'O tabelião hesita, recebe uma moeda e escreve. Um registro com apelido. Aceito.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'edran_deed_shared', valor: true }] },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'so-dele', tipo: 'narracao', texto: 'O tabelião sopra a tinta e fecha o livro. Edran dobra a cópia em quatro e guarda no bolso da camisa, perto do peito.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'depois', tipo: 'fala', quem: 'edran', texto: '(concordando com a cabeça, rápido demais) É. Depois. Depois é melhor. (olha as caixas) Elas não vão a lugar nenhum.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O sol baixa atrás das varas. Quatro casas. Nenhuma ocupada.' },
  ],
};

export const CENAS_DE_PE04: readonly CenaDaHistoria[] = [TERRENO, ESCRITURA];
