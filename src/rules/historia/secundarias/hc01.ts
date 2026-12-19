import type { CenaDaHistoria } from '../tipos';

/**
 * HC-01 — O Javali de Três Sombras (`SEC_CONTRATOS.md`, aprovado em 30/11/2026). Contrato de caça: o quadro, duas
 * pistas (`hc01_clues`) e a virada (era uma mãe com dois leitões). Matar é legítimo e paga; leva à luta na arena.
 * Textos da implementação: **proposta, a confirmar**.
 */

const QUADRO: CenaDaHistoria = {
  id: 'sec-hc01-quadro',
  titulo: 'O quadro de contratos',
  capitulo: 4,
  ponto: 'quadro-de-contratos',
  missao: 'sec-hc-01',
  fundo: 'estrada',
  telas: [
    { tipo: 'narracao', texto: 'Um quadro de tábuas na beira da estrada, cheio de papéis velhos. Um só é novo: "Javali, três sombras. Destrói hortas. 40 coroas."' },
    { tipo: 'narracao', texto: 'O chefe da vila aparece antes de você terminar de ler. Leva você às hortas: couves pisadas, nabos arrancados e, no fim do terreno, uma cerca de estacas novas, ainda com cheiro de madeira cortada.' },
    { tipo: 'narracao', texto: '"Ergui no mês passado. Desde então, toda noite é isso. Só se vê ao anoitecer: três sombras. Um bicho do tamanho de uma vaca."' },
    {
      tipo: 'escolha',
      id: 'comeco',
      pergunta: 'Por onde começar?',
      opcoes: [
        { id: 'a', texto: 'Examinar as hortas antes de qualquer coisa.', ir: 'hortas' },
        { id: 'b', texto: 'Perguntar ao chefe sobre a cerca.', ir: 'chefe' },
        { id: 'c', texto: 'Esperar a noite e rondar.', ir: 'rondar' },
      ],
    },
    { rotulo: 'hortas', tipo: 'narracao', texto: 'Você se agacha entre as couves. O chefe bufa, impaciente, mas espera.' },
    { tipo: 'ir', ir: 'rastro' },
    { rotulo: 'chefe', tipo: 'narracao', texto: '"A cerca é minha e o terreno é meu", ele se irrita. "Paguei as estacas do meu bolso. Você veio caçar ou medir?" Mas ele aponta, sem querer, para onde a cerca termina: no meio de uma trilha batida.' },
    { tipo: 'ir', ir: 'rastro' },
    { rotulo: 'rondar', tipo: 'narracao', texto: 'Você dá a volta nas hortas antes de escurecer, para saber por onde o bicho vem.' },
    {
      rotulo: 'rastro',
      tipo: 'investigar',
      id: 'rastro',
      texto: 'O rastro.',
      minimo: 1,
      pontos: [
        { id: 'pegadas', rotulo: 'Pegadas', x: 38, y: 70, texto: 'Não é um animal. São três. Um rastro grande e fundo, de fêmea, e dois pequenos que andam colados a ele. Leitões.', efeitos: [{ tipo: 'somar', id: 'hc01_clues', n: 1 }] },
        { id: 'cerca', rotulo: 'A cerca nova', x: 72, y: 56, texto: 'A cerca fecha uma trilha que os bichos usam há anos: a terra está batida até a pedra. Do outro lado, a trilha continua para o norte.', efeitos: [{ tipo: 'somar', id: 'hc01_clues', n: 1 }] },
      ],
    },
    { tipo: 'narracao', texto: 'O sol baixa. Você escolhe um lugar perto da cerca e espera.' },
  ],
};

const NOITE: CenaDaHistoria = {
  id: 'sec-hc01-noite',
  titulo: 'As três sombras',
  capitulo: 4,
  ponto: 'quadro-de-contratos',
  missao: 'sec-hc-01',
  condicao: { vista: 'sec-hc01-quadro' },
  fundo: 'floresta',
  telas: [
    { tipo: 'narracao', texto: 'No escuro, as três sombras. A maior vem na frente, alta como uma vaca, e para diante da cerca. Duas menores se escondem debaixo da barriga dela.' },
    { tipo: 'narracao', texto: 'É uma javalina, magra de tanto andar, encurralada entre as estacas e as hortas. Ela vê você. Não ataca. Só rosna, baixo, sem sair da frente dos leitões.' },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'hc01_clues', minimo: 2 } }, ir: 'sabe' }], senao: 'escolha' },
    { rotulo: 'sabe', tipo: 'narracao', texto: 'Ela não vem destruir horta nenhuma. Vem passar, como passava todo ano, e a cerca está no caminho dela.' },
    {
      rotulo: 'escolha',
      tipo: 'escolha',
      id: 'javalina',
      importante: true,
      pergunta: 'O contrato paga quarenta coroas.',
      opcoes: [
        { id: 'a', texto: 'Matá-la e cobrar o contrato.', efeitos: [{ tipo: 'flag', id: 'boar_killed', valor: true }], ir: 'matar' },
        { id: 'b', texto: 'Abrir a cerca para os três passarem.', efeitos: [{ tipo: 'flag', id: 'boar_passed', valor: true }, { tipo: 'somar', id: 'eco_spared', n: 1 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'abrir' },
        { id: 'c', texto: 'Guiá-los até a floresta e dizer ao chefe que o contrato foi cumprido.', efeitos: [{ tipo: 'flag', id: 'boar_led', valor: true }, { tipo: 'somar', id: 'eco_spared', n: 1 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'guiar' },
      ],
    },
    { rotulo: 'matar', tipo: 'narracao', texto: 'Você avança. Ela abaixa a cabeça e vem, com tudo o que tem, entre você e os filhotes.' },
    { tipo: 'luta', id: 'javalina', inimigo: 'javalina', texto: 'Ela não recua. Nem quando devia.', vitoria: 'No fim, ela é que recua. Um passo, e depois não levanta mais.', derrota: 'Ela te joga na lama duas vezes. Na terceira, é o chefe da aldeia quem a acerta com o forcado, enquanto você ainda tenta respirar.' },
    { tipo: 'narracao', texto: 'Ao amanhecer, o chefe conta as quarenta coroas na sua mão, satisfeito. Os dois leitões ficam rondando a cerca por dois dias. No terceiro, não aparecem mais.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'abrir', tipo: 'narracao', texto: 'Você arranca três estacas. A javalina espera você se afastar, desconfiada, e só então passa, com os dois leitões colados na barriga. A trilha engole os três.' },
    { tipo: 'narracao', texto: 'De manhã, o chefe vê a cerca aberta e se recusa a pagar. "Contrato é contrato." Mas as hortas não são mais pisadas, nem naquela noite nem nas outras.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'guiar', tipo: 'narracao', texto: 'Você abre caminho pela lateral do terreno, devagar, e ela entende. Segue você até a borda da floresta, com os leitões atrás, e some na trilha do norte sem olhar para trás.' },
    { tipo: 'narracao', texto: 'Ao chefe, você diz que o bicho não volta mais. É verdade. Ele paga, desconfiado, e você não conta como.' },
    { rotulo: 'fim', tipo: 'efeito', efeitos: [{ tipo: 'verbete', id: 'javali' }] },
  ],
};

export const CENAS_DE_HC01: readonly CenaDaHistoria[] = [QUADRO, NOITE];
