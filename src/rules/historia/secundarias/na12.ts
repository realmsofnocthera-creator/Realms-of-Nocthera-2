import type { CenaDaHistoria } from '../tipos';

/**
 * NA-12 — O Funeral Sem Corpo (`SEC_NARRATIVAS_2.md`, aprovado em 29/11/2026). Nas duas rotas, depois da chamada dos
 * nomes do Cap. XI e até a partida para o norte, em Brejo-Alto, o povoado vizinho de Salgueira que também ardeu.
 * Trinta e um caixões vazios; ouvir todos, só quem quer contar ou anotar em silêncio. O rito: os dois (Laço +1), só o
 * costume de Namar (`funeral_namar`, Laço +1) ou só a bênção (`funeral_church`). O Guardião diz o último nome, o de Edda,
 * três vezes (`funeral_voice`). Ecos: a caravana do Cap. XII, as vozes da fogueira e o Anel do Cap. XIV.
 * Textos: **proposta, a confirmar**.
 */

const FUNERAL: CenaDaHistoria = {
  id: 'sec-na12-funeral',
  titulo: 'O Funeral Sem Corpo',
  capitulo: 11,
  ponto: 'caminho-de-brejo-alto',
  missao: 'sec-na-12',
  fundo: 'cinzas',
  telas: [
    { tipo: 'narracao', texto: 'Brejo-Alto também ardeu. Das seis casas, sobraram duas e a capela sem telhado. No chão batido da praça, trinta e um caixões em fila.' },
    { tipo: 'narracao', texto: 'Feitos de vigas queimadas, pregados à noite pelo carpinteiro, que ainda tem fuligem nos braços. Todos vazios. Em cada um, uma tira de pano com um nome.' },
    { tipo: 'narracao', texto: 'Uma mulher de Namar, casada aqui, explica sem levantar a voz: "O costume diz que o último nome é dito por quem não é da casa. Você não é."' },
    {
      tipo: 'escolha',
      id: 'nomes',
      pergunta: 'Os sobreviventes querem contar de cada morto.',
      opcoes: [
        { id: 'a', texto: 'Pedir para ouvir todos, um por um.', ir: 'todos' },
        { id: 'b', texto: 'Ouvir só quem quer contar.', ir: 'alguns' },
        { id: 'c', texto: 'Anotar os nomes em silêncio.', ir: 'anotar' },
      ],
    },
    { rotulo: 'todos', tipo: 'narracao', texto: 'Leva a noite inteira. A que cantava lavando roupa. O que roncava tão alto que a vizinha batia na parede. O menino que subia no telhado da capela para ver o rio. Você aprende cada um.' },
    { tipo: 'ir', ir: 'rito' },
    { rotulo: 'alguns', tipo: 'narracao', texto: 'Uns falam, outros só dizem o nome e voltam para o seu canto. Ninguém precisa explicar nada. Você ouve o que vem.' },
    { tipo: 'ir', ir: 'rito' },
    { rotulo: 'anotar', tipo: 'narracao', texto: 'Você escreve os trinta e um nomes num papel dobrado, com cuidado com as letras. O carpinteiro olha por cima do seu ombro e corrige um.' },
    { rotulo: 'rito', tipo: 'ramo', casos: [{ condicao: { vista: 'sec-pe08-visitante', vivo: 'clerigo-itinerante' }, ir: 'mathis' }], senao: 'clerigo' },
    { rotulo: 'mathis', tipo: 'fala', quem: 'clerigo-itinerante', texto: '(de livro fechado, na beira da praça) {apelido:clerigo-itinerante}. Eu gostaria de dizer a bênção do Sol. (pausa) Se me deixarem.' },
    { tipo: 'ir', ir: 'escolha' },
    { rotulo: 'clerigo', tipo: 'narracao', texto: 'Um clérigo de passagem, de capa empoeirada, pede para dizer a bênção do Sol. Os aldeões se olham. Querem só o costume de Namar.' },
    {
      rotulo: 'escolha',
      tipo: 'escolha',
      id: 'rito',
      importante: true,
      pergunta: 'Qual rito para os trinta e um?',
      opcoes: [
        { id: 'a', texto: 'Os dois, um depois do outro.', efeitos: [{ tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'dois' },
        { id: 'b', texto: 'Só o costume de Namar.', efeitos: [{ tipo: 'flag', id: 'funeral_namar', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'namar' },
        { id: 'c', texto: 'Só a bênção da Igreja.', efeitos: [{ tipo: 'flag', id: 'funeral_church', valor: true }], ir: 'bencao' },
      ],
    },
    { rotulo: 'dois', tipo: 'narracao', texto: 'O clérigo reza baixo, e é ouvido. Depois os aldeões chamam os nomes, um por caixão. Ninguém sai dali sozinho.' },
    { tipo: 'ir', ir: 'ultimo' },
    { rotulo: 'namar', tipo: 'narracao', texto: 'O clérigo fecha o livro e se afasta até a estrada, magoado. Os aldeões chamam os nomes, um por caixão, sem pressa.' },
    { tipo: 'ir', ir: 'ultimo' },
    { rotulo: 'bencao', tipo: 'narracao', texto: 'O clérigo diz a bênção inteira, de pé, na frente dos caixões. Os aldeões abaixam a cabeça e obedecem, calados. Os nomes ficam nas tiras de pano.' },
    { rotulo: 'ultimo', tipo: 'narracao', texto: 'Sobra um caixão, o menor. Na tira de pano: "Edda, 6 anos." Ninguém achou o corpo. Ninguém vai achar.' },
    { tipo: 'narracao', texto: 'Todos olham para você. Você diz o nome. Uma vez. Duas. Três, como manda o costume.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'funeral_voice', valor: true }] },
    { tipo: 'narracao', texto: 'Na terceira vez, a mulher de Namar fecha os olhos e diz: "Agora ela sabe por onde voltar."' },
  ],
};

export const CENAS_DE_NA12: readonly CenaDaHistoria[] = [FUNERAL];
