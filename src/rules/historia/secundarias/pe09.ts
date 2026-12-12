import type { CenaDaHistoria } from '../tipos';

/**
 * PE-09 — A Carta para Lysenne (`SEC_PESSOAIS.md`, aprovado em 29/11/2026). Rota A, depois do jardim do Conselho
 * (no jogo, o Conselho é no Cap. IV, então a missão abre no Cap. IV e vai até o VI: **proposta**). Evelyne pede ao
 * Guardião que leve uma carta à irmã e não a leia. A escolha (`lysenne_letter`: read, refused, lied) ecoa no Cap. XI,
 * na fogueira do Cap. XII e na carta do Cap. XV. Textos: **proposta, a confirmar**.
 */

const JARDIM: CenaDaHistoria = {
  id: 'sec-pe09-jardim',
  titulo: 'Uma coisa que não é uma ordem',
  capitulo: 4,
  ponto: 'jardim-do-paco',
  missao: 'sec-pe-09',
  fundo: 'jardim',
  telas: [
    { tipo: 'narracao', texto: 'Evelyne espera no jardim, longe dos guardas. Tem um envelope selado nas mãos e o segura como quem segura uma coisa quente.' },
    { tipo: 'fala', quem: 'evelyne', texto: '{apelido:evelyne}. Uma coisa que não é uma ordem. (estende o envelope) Entregue isto à minha irmã. Não leia.' },
    { tipo: 'narracao', texto: 'Ela vai embora antes que você responda. Lysenne está sentada no muro baixo, do outro lado das sebes, com os pés balançando.' },
    { tipo: 'fala', quem: 'lysenne', texto: '(vê o selo e ri sem alegria) A letra dela. Ela nunca me escreveu. Nem quando eu estava doente, nem quando a mãe morreu. (vira o envelope) O que diz?' },
    {
      tipo: 'escolha',
      id: 'carta',
      importante: true,
      pergunta: 'Lysenne espera, com o envelope fechado na mão.',
      opcoes: [
        { id: 'a', texto: 'Ler a carta com ela.', efeitos: [{ tipo: 'flag', id: 'lysenne_letter', valor: 'read' }, { tipo: 'relacao', npc: 'lysenne', n: 1 }], ir: 'ler' },
        { id: 'b', texto: '"Eu não li. Ela pediu."', efeitos: [{ tipo: 'flag', id: 'lysenne_letter', valor: 'refused' }, { tipo: 'relacao', npc: 'evelyne', n: 1 }], ir: 'recusar' },
        { id: 'c', texto: '"Ela disse que sente sua falta."', efeitos: [{ tipo: 'flag', id: 'lysenne_letter', valor: 'lied' }, { tipo: 'relacao', npc: 'lysenne', n: 2 }], ir: 'mentir' },
      ],
    },
    { rotulo: 'ler', tipo: 'narracao', texto: 'Ela rompe o selo e segura o papel de modo que você também veja. Uma linha só, riscada e reescrita três vezes:' },
    { tipo: 'narracao', texto: '"Lysenne, eu devia ter perguntado... Desculpa por—"' },
    { tipo: 'fala', quem: 'lysenne', texto: '(muito tempo em silêncio) Ela não terminou. (dobra a carta em quatro e guarda junto do peito) Claro que não terminou.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'recusar', tipo: 'fala', quem: 'lysenne', texto: '(olha você de lado) Você é leal a ela. Que estranho. (guarda o envelope fechado na manga) Eu leio depois. Ou não leio.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'mentir', tipo: 'narracao', texto: 'Lysenne fica parada. Depois sorri, um sorriso pequeno e torto, o primeiro que você vê nela. Não abre o envelope.' },
    { tipo: 'fala', quem: 'lysenne', texto: 'Sente minha falta. (repete baixo, como quem prova uma fruta) Sente minha falta.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Quando você volta pelas sebes, uma janela dos aposentos de Nocthera fecha a cortina.' },
  ],
};

const EVELYNE: CenaDaHistoria = {
  id: 'sec-pe09-evelyne',
  titulo: 'Ela leu?',
  capitulo: 4,
  ponto: 'aposentos-de-nocthera',
  missao: 'sec-pe-09',
  condicao: { vista: 'sec-pe09-jardim' },
  fundo: 'salao-noite',
  telas: [
    { tipo: 'narracao', texto: 'De noite, um criado leva você aos aposentos de Evelyne. Ela está de costas, olhando o fogo. Caelith espera junto da porta, imóvel como um móvel.' },
    { tipo: 'fala', quem: 'evelyne', texto: '(sem se virar) Ela leu?' },
    {
      tipo: 'escolha',
      id: 'resposta',
      pergunta: 'Evelyne não se vira.',
      opcoes: [
        { id: 'a', texto: 'Dizer a verdade.', efeitos: [{ tipo: 'flag', id: 'evelyne_told_truth', valor: true }, { tipo: 'relacao', npc: 'evelyne', n: 1 }], ir: 'verdade' },
        { id: 'b', texto: 'Mentir: "Leu. Chorou."', ir: 'mentira' },
        { id: 'c', texto: 'Não responder.', ir: 'silencio' },
        { id: 'd', texto: 'Contar dos irmãos do moinho de Trigalva.', condicao: { vista: 'sec-na04-mesa' }, efeitos: [{ tipo: 'flag', id: 'evelyne_mill', valor: true }, { tipo: 'relacao', npc: 'evelyne', n: 1 }], ir: 'moinho' },
      ],
    },
    { rotulo: 'verdade', tipo: 'fala', quem: 'evelyne', texto: '(os ombros descem um dedo) Obrigada. Ninguém nesta casa me diz a verdade. Nem eu mesma.' },
    { tipo: 'ir', ir: 'caelith' },
    { rotulo: 'mentira', tipo: 'fala', quem: 'evelyne', texto: '(vira-se, olha você por um longo momento) Lysenne não chora na frente de ninguém. (volta ao fogo) Mas obrigada por tentar.' },
    { tipo: 'ir', ir: 'caelith' },
    { rotulo: 'silencio', tipo: 'fala', quem: 'evelyne', texto: 'Entendo. (a voz não muda) Pode ir.' },
    { tipo: 'ir', ir: 'caelith' },
    { rotulo: 'moinho', tipo: 'narracao', texto: 'Você conta de Bertil e da irmã, das contas feitas do lado de cá do balcão, de vinte anos sem conversar sobre o que importava. Evelyne escuta tudo sem interromper.' },
    { tipo: 'fala', quem: 'evelyne', texto: '(baixo) E eles fizeram as pazes? (não espera a resposta) Não me diga. Prefiro não saber.' },
    { rotulo: 'caelith', tipo: 'narracao', texto: 'Na saída, Caelith anda ao seu lado pelo corredor. Só fala quando a porta já fechou.' },
    { tipo: 'fala', quem: 'caelith', texto: 'Ela escreveu aquela carta onze vezes. Eu queimei dez. (para) Se a irmã a machucar, eu machuco você. Se você a proteger, eu devo uma.' },
    {
      tipo: 'escolha',
      id: 'promessa',
      pergunta: 'Caelith espera uma resposta.',
      opcoes: [
        { id: 'a', texto: '"Eu protejo as duas."', efeitos: [{ tipo: 'flag', id: 'caelith_promise', valor: true }, { tipo: 'relacao', npc: 'caelith', n: 2 }], ir: 'prometer' },
        { id: 'b', texto: '"Isso é ela quem decide, não você."', efeitos: [{ tipo: 'relacao', npc: 'caelith', n: 1 }], ir: 'decide' },
        { id: 'c', texto: 'Ficar calado.', ir: 'calado' },
      ],
    },
    { rotulo: 'prometer', tipo: 'fala', quem: 'caelith', texto: '(um aceno curto) Vou lembrar disso.' },
    { tipo: 'ir', ir: 'laco' },
    { rotulo: 'decide', tipo: 'fala', quem: 'caelith', texto: '(quase um sorriso) É. Ela vive me dizendo isso.' },
    { tipo: 'ir', ir: 'laco' },
    { rotulo: 'calado', tipo: 'narracao', texto: 'Caelith espera, depois volta para a porta de Evelyne sem dizer mais nada.' },
    {
      rotulo: 'laco',
      tipo: 'ramo',
      casos: [{ condicao: { ou: [{ flag: { id: 'lysenne_letter', igual: 'read' } }, { flag: { id: 'evelyne_told_truth' } }, { flag: { id: 'caelith_promise' } }] }, ir: 'tendencia' }],
      senao: 'fim',
    },
    { rotulo: 'tendencia', tipo: 'efeito', efeitos: [{ tipo: 'tendencia', eixo: 'laco', n: 1 }] },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Duas irmãs, uma carta sem fim e um muro baixo entre as sebes. Você não sabe se ajudou ou piorou.' },
  ],
};

export const CENAS_DE_PE09: readonly CenaDaHistoria[] = [JARDIM, EVELYNE];
