import type { CenaDaHistoria } from '../tipos';

/**
 * PE-03 — As Cartas de Loric (`SEC_PERSONAGEM_1.md`, aprovado em 29/11/2026, com o destino de Loric decidido: morreu
 * cego há cerca de trinta e cinco anos, três anos depois de se cegar, e deixou sete cartas ambíguas). Rota A, Godric ≥ 20
 * (o limiar em que ele conta de Loric, no Cap. VI). As cartas não nomeiam nada: ligam Loric à Chamada sem explicar.
 * Ecos no Cap. XI (o luto de Godric) e no Saber do Cap. XIV ("procure acompanhado"). Textos: **proposta, a confirmar**.
 */

const CAIXA: CenaDaHistoria = {
  id: 'sec-pe03-caixa',
  titulo: 'A caixa de Loric',
  capitulo: 8,
  ponto: 'quarto-de-godric',
  missao: 'sec-pe-03',
  fundo: 'sala-godric',
  telas: [
    { tipo: 'narracao', texto: 'O quarto dos fundos da Estação tem uma cama de campanha, livros em pilhas e, numa prateleira alta, uma caixa de madeira escura, de cantos gastos.' },
    { tipo: 'fala', quem: 'godric', texto: 'Eu a encontrei junto dele. Tinha quinze anos. (não tira a caixa da prateleira) Nunca abri.' },
    { tipo: 'fala', quem: 'godric', texto: 'Quero abrir. Agora, antes que a coisa lá fora me dê outra desculpa. (olha para você) Preciso de uma testemunha, não de um conselho.' },
    {
      tipo: 'escolha',
      id: 'testemunha',
      pergunta: 'Godric espera.',
      opcoes: [
        { id: 'a', texto: '"Estou aqui."', efeitos: [{ tipo: 'relacao', npc: 'godric', n: 1 }], ir: 'aqui' },
        { id: 'b', texto: '"Por que agora?"', ir: 'agora' },
        { id: 'c', texto: '"Tem certeza?"', ir: 'certeza' },
      ],
    },
    { rotulo: 'aqui', tipo: 'fala', quem: 'godric', texto: '(um aceno curto) Amanhã à noite. Quando a equipe dormir.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'agora', tipo: 'fala', quem: 'godric', texto: 'Porque vi gente andar descalça para o norte de olhos abertos. Ele também andou. (pausa) Amanhã à noite.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'certeza', tipo: 'fala', quem: 'godric', texto: '(quase um riso) Não. Por isso preciso de alguém na sala. Amanhã à noite.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Ao sair, você vê que a poeira em cima da caixa tem a marca de dedos. Ele já a pegou muitas vezes.' },
  ],
};

const CARTAS: CenaDaHistoria = {
  id: 'sec-pe03-cartas',
  titulo: 'Sete cartas',
  capitulo: 8,
  ponto: 'quarto-de-godric',
  missao: 'sec-pe-03',
  condicao: { vista: 'sec-pe03-caixa' },
  fundo: 'sala-godric',
  telas: [
    { tipo: 'narracao', texto: 'A tampa resiste e depois cede. Dentro, sete placas finas de cera, enroladas em pano. As letras foram riscadas com a ponta de um prego, tortas, fundas, de quem já não via o que escrevia.' },
    { tipo: 'fala', quem: 'godric', texto: '(passa o polegar na primeira linha) "Godric, que me encontrou." (engole) Todas começam assim.' },
    {
      tipo: 'escolha',
      id: 'cartas',
      importante: true,
      pergunta: 'Godric segura a primeira placa.',
      opcoes: [
        { id: 'a', texto: 'Ler as sete juntos, em voz alta.', efeitos: [{ tipo: 'flag', id: 'loric_letters_shared', valor: true }, { tipo: 'relacao', npc: 'godric', n: 3 }, { tipo: 'tendencia', eixo: 'saber', n: 1 }], ir: 'juntos' },
        { id: 'b', texto: 'Deixar que ele leia sozinho e conversar depois.', efeitos: [{ tipo: 'relacao', npc: 'godric', n: 1 }], ir: 'sozinho' },
        { id: 'c', texto: 'Sugerir que ele queime as cartas.', efeitos: [{ tipo: 'flag', id: 'loric_letters_burned', valor: true }, { tipo: 'relacao', npc: 'godric', n: -2 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'queimar' },
      ],
    },
    { rotulo: 'juntos', tipo: 'narracao', texto: 'Vocês leem uma por vez, à luz da lamparina. As três primeiras são de pai: desculpas, a casa, o telhado que goteja, o que ele esperava do filho.' },
    { tipo: 'narracao', texto: 'A quarta: "Há um lugar onde tudo é chamado ao mesmo tempo. Eu o vi sem querer ver."' },
    { tipo: 'narracao', texto: 'A quinta: "Tirei os olhos porque achei que, sem ver, não saberia para onde ir quando me chamassem. Fui chamado e respondi."' },
    { tipo: 'narracao', texto: 'A sexta: "A coisa só chama quem está olhando."' },
    { tipo: 'narracao', texto: 'A sétima é a mais curta: "Não procure. Se procurar, procure acompanhado."' },
    { tipo: 'fala', quem: 'godric', texto: '(muito tempo depois) Acompanhado. (e olha para você)' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'sozinho', tipo: 'narracao', texto: 'Você espera no corredor. A lamparina fica acesa até de madrugada. De manhã, Godric está na mesa da equipe com os olhos vermelhos e uma xícara de chá frio.' },
    { tipo: 'fala', quem: 'godric', texto: 'Ele pedia desculpas. Falava da casa. (pausa) E de um lugar. Não sei explicar o resto. Talvez não deva.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'queimar', tipo: 'narracao', texto: 'Godric olha para você como se você tivesse batido nele. Depois olha para a caixa. Por um tempo longo.' },
    { tipo: 'narracao', texto: 'Ele leva as placas até a lareira da Estação, uma por uma, sem ler nenhuma além da primeira linha. A cera derrete e escorre entre as brasas, e as letras somem com ela.' },
    { tipo: 'fala', quem: 'godric', texto: '(sem se virar) Talvez seja o melhor. (a voz falha) Eu nunca vou saber.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Loric Hawkins viveu três anos depois de se cegar. Morreu numa primavera, há uns trinta e cinco anos. O filho tinha quinze.' },
  ],
};

export const CENAS_DE_PE03: readonly CenaDaHistoria[] = [CAIXA, CARTAS];
