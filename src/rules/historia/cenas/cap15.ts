import type { CenaDaHistoria, Condicao, Efeito, TelaDaCena } from '../tipos';

/**
 * Capítulo XV — A Primeira Fissura (fecha o Ato V e a primeira campanha). Fonte: `docs/narrativa/CAP_XV.md` (aprovado
 * em 29/11/2026) e `SISTEMAS.md` (3.4 e 4). O Devorador morre e a fissura abre em todos os finais; muda como ele
 * morre, para onde vai a essência e quem fica de pé. As variantes seguem o protetor (P1 e P2: A; P3: B; P4: C) e, no
 * Poder, o patrocinador. As falas foram escritas na implementação (lote 13) e são **proposta, a confirmar** pelo Yuri,
 * assim como as regras comentadas como proposta (quem morre no Laço A, as lutas e as cartas de epílogo).
 */

/** Uma fala ou narração que só aparece quando a condição vale. */
function se(rotulo: string, condicao: Condicao, telas: TelaDaCena[], depois: string): TelaDaCena[] {
  return [
    { rotulo, tipo: 'ramo', casos: [{ condicao, ir: `${rotulo}-sim` }], senao: depois },
    { ...telas[0], rotulo: `${rotulo}-sim` } as TelaDaCena,
    ...telas.slice(1),
    { tipo: 'ir', ir: depois },
  ];
}

/**
 * Uma carta de epílogo: a primeira condição que vale mostra o seu texto (com os efeitos); sem nenhuma, o `senao` (ou
 * nada). Depois segue para `depois`.
 */
function carta(rotulo: string, casos: [Condicao, string, Efeito[]?][], senao: string | null, depois: string): TelaDaCena[] {
  const telas: TelaDaCena[] = [
    {
      rotulo,
      tipo: 'ramo',
      casos: casos.map(([condicao], i) => ({ condicao, ir: `${rotulo}-${i}` })),
      senao: senao ? `${rotulo}-senao` : depois,
    },
  ];
  casos.forEach(([, texto, efeitos], i) => {
    if (efeitos) telas.push({ rotulo: `${rotulo}-${i}`, tipo: 'efeito', efeitos }, { tipo: 'narracao', texto });
    else telas.push({ rotulo: `${rotulo}-${i}`, tipo: 'narracao', texto });
    telas.push({ tipo: 'ir', ir: depois });
  });
  if (senao) telas.push({ rotulo: `${rotulo}-senao`, tipo: 'narracao', texto: senao }, { tipo: 'ir', ir: depois });
  return telas;
}

const VIGIAS_HOSTIS: Condicao = { ou: [{ flag: { id: 'protetor', igual: 'P1' } }, { flag: { id: 'protetor', igual: 'P2' } }] };
const P3: Condicao = { flag: { id: 'protetor', igual: 'P3' } };
const P4: Condicao = { flag: { id: 'protetor', igual: 'P4' } };
const LYSENNE_E_CAELITH: Condicao = { vivo: 'lysenne', flag: { id: 'lysenne', igual: 'fugiu' }, ou: [{ flag: { id: 'caminho', igual: 'pantano' } }] };
/** SISTEMAS.md 3.4: com o demônio enfraquecido em 3 ou mais (líquido), o clímax custa uma perda a menos. */
const DEMONIO_FRACO: Condicao = { diferenca: { de: 'demon_weaker', menos: 'demon_stronger', minimo: 3 } };

const GOLPE: CenaDaHistoria = {
  id: 'c15-golpe',
  titulo: 'O último golpe',
  capitulo: 15,
  ponto: 'o-anel',
  principal: true,
  condicao: { vista: 'c14-decisao', capitulo: { minimo: 15 } },
  fundo: 'anel',
  telas: [
    { tipo: 'narracao', texto: 'A resina rachada brilha. O Devorador de Essência se ergue de novo, mais lento, e os rostos dentro dele gritam sem som.' },
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'final', igual: 'laco' } }, ir: 'laco' },
        { condicao: { flag: { id: 'final', igual: 'saber' } }, ir: 'saber' },
        { condicao: { flag: { id: 'final', igual: 'fuga' } }, ir: 'fuga' },
        { condicao: { flag: { id: 'final_por_omissao' } }, ir: 'omissao' },
      ],
      senao: 'poder',
    },

    // ---- Laço: chamar pelos nomes (devolver) ----
    { rotulo: 'laco', tipo: 'luta', id: 'ultimo-golpe', inimigo: 'devorador-ferido', texto: 'O Devorador avança para calar quem chama. Alguém precisa segurá-lo enquanto os nomes são ditos.', vitoria: 'Você o segura. Ele pesa como uma montanha inteira, e você o segura.', derrota: 'Ele te arrasta pela neve, mas não chega a quem chama: as vozes ficam mais altas do que ele.' },
    { tipo: 'fala', quem: 'guardiao', expressao: 'choro', texto: 'Wren.' },
    { tipo: 'narracao', texto: 'Os chamados libertos dizem os seus mortos. A caravana repete. Um nome puxa outro, e outro.' },
    { tipo: 'ramo', casos: [{ condicao: P4, ir: 'laco-c' }, { condicao: P3, ir: 'laco-b' }], senao: 'laco-a' },
    // Variante A: os vigias lembram Kaldrun e não cantam; o chamado custa uma vida (menos com o demônio fraco)
    { rotulo: 'laco-a', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'final_variante', valor: 'a' }] },
    { tipo: 'narracao', texto: 'Nas cristas, os vigias ficam calados. Lembram Kaldrun. O chamado é só de vozes humanas, e vozes humanas cansam.' },
    { tipo: 'ramo', casos: [{ condicao: DEMONIO_FRACO, ir: 'laco-a-poupado' }], senao: 'laco-a-perda' },
    { rotulo: 'laco-a-poupado', tipo: 'narracao', texto: 'Alguém cambaleia, sem ar. Mas o Devorador já está fraco demais para levar mais ninguém. Ninguém cai.' },
    { tipo: 'ir', ir: 'laco-a-tarde' },
    // proposta: morre quem está mais exposto entre os presentes (Rhys, Nerys, Edran), senão um dos chamados libertos
    {
      rotulo: 'laco-a-perda',
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'caminho', igual: 'pantano' }, vivo: 'rhys' }, ir: 'perde-rhys' },
        { condicao: { vivo: 'nerys', ou: [{ flag: { id: 'caminho', igual: 'dragoes' } }, { flag: { id: 'caminho', igual: 'aldeias' } }] }, ir: 'perde-nerys' },
        { condicao: { vivo: 'edran', ou: [{ flag: { id: 'edran_destino', igual: 'norte' } }] }, ir: 'perde-edran' },
      ],
      senao: 'perde-chamado',
    },
    { rotulo: 'perde-rhys', tipo: 'narracao', texto: 'Rhys segura o último nome até o fim, com a voz sumindo. Quando o nome acaba, ele também. Queria ser lembrado. Você lembra.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'morte', npc: 'rhys' }] },
    { tipo: 'ir', ir: 'laco-a-tarde' },
    { rotulo: 'perde-nerys', tipo: 'narracao', texto: 'Nerys sustenta o chamado com as mãos no gelo, como num ritual. Quando ele acaba, ela não levanta.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'morte', npc: 'nerys' }] },
    { tipo: 'ir', ir: 'laco-a-tarde' },
    { rotulo: 'perde-edran', tipo: 'narracao', texto: 'Edran chama até a voz quebrar, e continua chamando sem voz. Quando o último nome sai, ele se senta no gelo e não se levanta mais.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'morte', npc: 'edran' }] },
    { tipo: 'ir', ir: 'laco-a-tarde' },
    { rotulo: 'perde-chamado', tipo: 'narracao', texto: 'Um dos chamados que vocês acordaram sustenta o último nome até cair. Ninguém sabia o nome dele. Você pergunta, depois, até descobrir.' },
    { rotulo: 'laco-a-tarde', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'dragons_trust' } }, ir: 'laco-a-vigia' }], senao: 'laco-fim' },
    { rotulo: 'laco-a-vigia', tipo: 'narracao', texto: 'No fim, tarde, um vigia canta. Só um. É o bastante para você saber que ouviram.' },
    { tipo: 'ir', ir: 'laco-fim' },
    // Variante B: os vigias cantam; um deles morre dando a chama
    { rotulo: 'laco-b', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'final_variante', valor: 'b' }] },
    { tipo: 'narracao', texto: 'O lamento de Kaldrun vira coro. Os vigias cantam os nomes junto com vocês. Um deles desce do pilar e dá a própria chama para fechar o que se abre. Não volta.' },
    { tipo: 'ir', ir: 'laco-fim' },
    // Variante C: Kaldrun lidera o coro e vive
    { rotulo: 'laco-c', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'final_variante', valor: 'c' }, { tipo: 'flag', id: 'kaldrun_destino', valor: 'dorme' }] },
    { tipo: 'narracao', texto: 'Kaldrun canta primeiro, rouco, e os vigias o seguem. Quando acaba, ele se deita no centro do Anel e fecha os olhos. Dorme. A vigília terminou.' },
    { rotulo: 'laco-fim', tipo: 'narracao', texto: 'Os rostos na pele do Devorador se soltam, um por um, e se desfazem em neve. A essência volta ao mundo. O gelo racha, e o vento é morno pela primeira vez.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'selo', valor: 'aberta' }] },
    { tipo: 'ir', ir: 'fim' },

    // ---- Saber: capturar a essência (reter) ----
    { rotulo: 'saber', tipo: 'luta', id: 'ultimo-golpe', inimigo: 'devorador-ferido', texto: 'O Devorador se debate contra a resina. Alguém precisa mantê-lo parado.', vitoria: 'Você o prende pelo pescoço contra o gelo. Ele para.', derrota: 'Ele se solta e te joga longe, mas a resina já está nas patas dele.' },
    { tipo: 'narracao', texto: 'Godric e Nerys derramam a resina. O gelo sobe pelas patas dele, depois pelo peito, até os rostos. Um relicário de gelo e resina, do tamanho de uma casa.' },
    { tipo: 'ramo', casos: [{ condicao: P4, ir: 'saber-c' }, { condicao: P3, ir: 'saber-b' }], senao: 'saber-a' },
    { rotulo: 'saber-a', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'final_variante', valor: 'a' }, { tipo: 'flag', id: 'relicario', valor: 'fragil' }] },
    { tipo: 'narracao', texto: 'Os vigias não aceitam. Um deles avança para quebrar o relicário, e vocês o derrubam. Ele morre no gelo. O selo fica torto, frágil.' },
    { tipo: 'ir', ir: 'saber-fim' },
    { rotulo: 'saber-b', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'final_variante', valor: 'b' }, { tipo: 'flag', id: 'relicario', valor: 'seguro' }] },
    { tipo: 'narracao', texto: 'Os vigias consentem. Thalvar grava as runas draconianas na resina, uma a uma. O selo fica firme.' },
    { tipo: 'ir', ir: 'saber-fim' },
    { rotulo: 'saber-c', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'final_variante', valor: 'c' }, { tipo: 'flag', id: 'relicario', valor: 'kaldrun' }, { tipo: 'flag', id: 'kaldrun_destino', valor: 'morreu' }] },
    { tipo: 'narracao', texto: 'Kaldrun deita o corpo sobre o relicário e sopra fogo nele, sem parar, até o gelo pegar. Gasta a vida inteira nisso. Quando o selo fecha, ele já não respira.' },
    { rotulo: 'saber-fim', tipo: 'narracao', texto: 'A rachadura acima do Anel não fecha. Fica entreaberta. Godric chega perto dela, e lê.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'selo', valor: 'entreaberta' }] },
    { tipo: 'ir', ir: 'fim' },

    // ---- Fuga: partir (abandonar) ----
    { rotulo: 'fuga', tipo: 'narracao', texto: 'Você dá as costas ao Anel. Atrás de você, os vigias descem dos pilares todos de uma vez.' },
    { tipo: 'luta', id: 'descida', inimigo: 'chamado-esvaziado', texto: 'Na descida, um chamado que ninguém acordou barra a trilha.', vitoria: 'Você abre a trilha. Ninguém olha para trás.', derrota: 'Ele te derruba na encosta. Uma mão te puxa pelo braço, e vocês descem correndo, deixando-o para trás.' },
    { tipo: 'ramo', casos: [{ condicao: LYSENNE_E_CAELITH, ir: 'fuga-lysenne' }], senao: 'fuga-edran' },
    { rotulo: 'fuga-lysenne', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'partiu_com', valor: 'lysenne' }] },
    { tipo: 'narracao', texto: 'Lysenne e Caelith seguem com você para a costa. Ninguém fala até o mar aparecer.' },
    { tipo: 'ir', ir: 'fuga-variante' },
    { rotulo: 'fuga-edran', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'partiu_com', valor: 'edran' }] },
    { tipo: 'narracao', texto: 'Edran vai na frente, e Rhys atrás, para o terreno perto de Trigalva. Edran assobia, desafinado, o caminho inteiro.' },
    { rotulo: 'fuga-variante', tipo: 'ramo', casos: [{ condicao: P4, ir: 'fuga-c' }, { condicao: P3, ir: 'fuga-b' }], senao: 'fuga-a' },
    { rotulo: 'fuga-a', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'final_variante', valor: 'a' }] },
    { tipo: 'narracao', texto: 'Os vigias matam o Devorador, e muitos morrem fazendo isso. A linhagem deles diminui. Dizem que Thalvar chorou. A sua paz, depois, tem fantasmas.' },
    { tipo: 'ir', ir: 'fuga-fim' },
    { rotulo: 'fuga-b', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'final_variante', valor: 'b' }] },
    { tipo: 'narracao', texto: 'Os vigias matam o Devorador. Entendem a sua saída como um direito: quem não tem nome não deve a vigília a ninguém. O luto de Kaldrun se abranda.' },
    { tipo: 'ir', ir: 'fuga-fim' },
    { rotulo: 'fuga-c', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'final_variante', valor: 'c' }, { tipo: 'flag', id: 'kaldrun_destino', valor: 'morreu' }] },
    { tipo: 'narracao', texto: 'Kaldrun mata o Devorador sozinho. Cai junto com ele. Antes de fechar os olhos, procura você na trilha, lá embaixo, e diz uma palavra só.' },
    { tipo: 'narracao', texto: '"Vá."' },
    { rotulo: 'fuga-fim', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'selo', valor: 'sem_vigilia' }] },
    { tipo: 'ir', ir: 'fim' },

    // ---- Poder: o fogo (impor); a variante é o patrocinador ----
    { rotulo: 'poder', tipo: 'luta', id: 'ultimo-golpe', inimigo: 'devorador-ferido', texto: 'O fogo branco na sua mão. O Devorador, de frente.', vitoria: 'Você não erra.', derrota: 'Ele quase te arranca o braço. Você golpeia mesmo assim, com o fogo escorrendo dos dedos.' },
    { tipo: 'narracao', texto: 'O golpe entra até o fundo. O fogo da Igreja corre por dentro da resina, e a essência sobe por ele como água por um cano.' },
    {
      tipo: 'ramo',
      casos: [
        { condicao: { ou: [{ flag: { id: 'caminho', igual: 'imperial' } }, { flag: { id: 'cassian', igual: 'marcha' } }] }, ir: 'poder-a' },
        { condicao: { flag: { id: 'nocthera_ally' }, ou: [{ flag: { id: 'evelyne_favor', minimo: 1 } }] }, ir: 'poder-b' },
      ],
      senao: 'poder-c',
    },
    { rotulo: 'poder-a', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'final_variante', valor: 'a' }, { tipo: 'flag', id: 'patrocinador', valor: 'cassian' }] },
    { tipo: 'narracao', texto: 'A essência enche um relicário solar nas mãos de Cassian. Ele o ergue para a coluna inteira ver. Naquela noite, a Igreja passa a governar Vhaldoria.' },
    { tipo: 'ir', ir: 'poder-kaldrun' },
    { rotulo: 'poder-b', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'final_variante', valor: 'b' }, { tipo: 'flag', id: 'patrocinador', valor: 'evelyne' }] },
    { tipo: 'narracao', texto: 'A essência vai para um frasco com o selo de Nocthera. Evelyne o recebe sem sorrir. A magia ganha uma lei, e a Igreja ganha uma guerra.' },
    { tipo: 'ir', ir: 'poder-kaldrun' },
    { rotulo: 'poder-c', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'final_variante', valor: 'c' }, { tipo: 'flag', id: 'patrocinador', valor: 'alaric' }] },
    { tipo: 'narracao', texto: 'A essência vai para o Sul, numa caixa de chumbo com o brasão de Alaric. O Sul se recompõe, frágil. Por trás do trono, quem decide é Ilaria.' },
    ...se('poder-kaldrun', P4, [
      { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'kaldrun_destino', valor: 'queimado' }] },
      { tipo: 'narracao', texto: 'Kaldrun tenta cobrir o Anel com as asas. O fogo branco o pega também.' },
    ], 'poder-fim'),
    { rotulo: 'poder-fim', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'selo', valor: 'aberta' }] },
    { tipo: 'ir', ir: 'fim' },

    // ---- Poder por omissão: a Igreja mata o dragão sem o Guardião ----
    { rotulo: 'omissao', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'final_variante', valor: 'a' }, { tipo: 'flag', id: 'patrocinador', valor: 'omissao' }] },
    { tipo: 'narracao', texto: 'Ninguém espera por você. Os clérigos passam pelos dois lados, com as tochas brancas.' },
    { tipo: 'luta', id: 'descida', inimigo: 'chamado-esvaziado', texto: 'Um chamado se vira para você no meio da fumaça. É tudo o que te deixam fazer.', vitoria: 'Ele cai. Ninguém percebe.', derrota: 'Ele te derruba na fumaça. Ninguém percebe isso também.' },
    { tipo: 'narracao', texto: 'Quando você se levanta, a Igreja já matou o dragão. A essência foi para um relicário solar. Ninguém pergunta o que você acha.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'selo', valor: 'aberta' }] },

    { rotulo: 'fim', tipo: 'narracao', texto: 'O Devorador de Essência está morto.' },
  ],
};

const FISSURA: CenaDaHistoria = {
  id: 'c15-fissura',
  titulo: 'A fissura',
  capitulo: 15,
  ponto: 'a-fissura',
  principal: true,
  condicao: { vista: 'c15-golpe' },
  fundo: 'anel',
  telas: [
    { tipo: 'narracao', texto: 'Quando ele morre, o ar acima do Anel se abre. Do tamanho de uma mão. Sai dali uma luz fria, que não ilumina nada.' },
    { tipo: 'narracao', texto: 'E uma voz.' },
    {
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'final', igual: 'laco' } }, ir: 'laco' },
        { condicao: { flag: { id: 'final', igual: 'saber' } }, ir: 'saber' },
        { condicao: { flag: { id: 'final', igual: 'fuga' } }, ir: 'fuga' },
      ],
      senao: 'poder',
    },
    { rotulo: 'laco', tipo: 'narracao', texto: '"Obrigado." Para você. Com uma tristeza que quase parece sincera.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'nome_final', valor: 'quem_chamou' }] },
    { tipo: 'narracao', texto: 'Nos meses seguintes, as aldeias começam a chamar você de outro jeito. Quem Chamou.' },
    { tipo: 'ir', ir: 'publico' },
    { rotulo: 'saber', tipo: 'narracao', texto: '"Obrigado." Para Godric, que está mais perto da fenda. Com interesse.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'nome_final', valor: 'quem_abriu_a_porta' }] },
    { tipo: 'narracao', texto: 'Nos meses seguintes, nos Arquivos e nas tavernas, você ganha um nome que não queria. Quem Abriu a Porta.' },
    { tipo: 'ir', ir: 'publico' },
    { rotulo: 'fuga', tipo: 'narracao', texto: '"Obrigado." Para ninguém. Com desdém. Você já está longe demais para ouvir.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'nome_final', valor: 'sem_rastro' }] },
    { tipo: 'narracao', texto: 'Nos meses seguintes, contam a sua história nas estradas, cada vez diferente. Chamam você de Sem Rastro, o que não faz sentido, e é por isso que pega.' },
    { tipo: 'ir', ir: 'publico' },
    {
      rotulo: 'poder',
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'patrocinador', igual: 'evelyne' } }, ir: 'poder-evelyne' },
        { condicao: { flag: { id: 'patrocinador', igual: 'alaric' } }, ir: 'poder-alaric' },
        { condicao: { flag: { id: 'patrocinador', igual: 'omissao' } }, ir: 'poder-omissao' },
      ],
      senao: 'poder-cassian',
    },
    { rotulo: 'poder-cassian', tipo: 'narracao', texto: '"Obrigado." Para o Sol. Com orgulho. Cassian ajoelha, achando que é para ele.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'nome_final', valor: 'espada_do_sol' }] },
    { tipo: 'narracao', texto: 'Nos meses seguintes, os púlpitos de Vhaldoria inteira dizem o seu nome novo. A Espada do Sol.' },
    { tipo: 'ir', ir: 'publico' },
    { rotulo: 'poder-evelyne', tipo: 'narracao', texto: '"Obrigado." Para o Sol, que não teve nada com isso. Com orgulho.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'nome_final', valor: 'lamina_de_evelyne' }] },
    { tipo: 'narracao', texto: 'Nos meses seguintes, em Nocthera, chamam você de um jeito que Evelyne nunca usa em voz alta. A Lâmina de Evelyne.' },
    { tipo: 'ir', ir: 'publico' },
    { rotulo: 'poder-alaric', tipo: 'narracao', texto: '"Obrigado." Para o Sol. Com orgulho, e um pouco de pressa.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'nome_final', valor: 'braco_de_alaric' }] },
    { tipo: 'narracao', texto: 'Nos meses seguintes, no Sul, você é o Braço de Alaric. Ilaria escreve o nome nos editais com a própria mão.' },
    { tipo: 'ir', ir: 'publico' },
    { rotulo: 'poder-omissao', tipo: 'narracao', texto: '"Obrigado." Para o Sol. Com orgulho. Você estava lá, e não fez diferença.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'nome_final', valor: 'quem_assistiu' }] },
    { tipo: 'narracao', texto: 'Nos meses seguintes, quase ninguém fala de você. Os poucos que falam dizem: Quem Assistiu.' },
    // o nome público do Cap. XII modifica o tom, mas não define
    {
      rotulo: 'publico',
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'public_name', igual: 'chamou_wren' } }, ir: 'pub-wren' },
        { condicao: { flag: { id: 'public_name', igual: 'carrasco' } }, ir: 'pub-carrasco' },
        { condicao: { flag: { id: 'public_name', igual: 'procurado' } }, ir: 'pub-procurado' },
        { condicao: { flag: { id: 'public_name', igual: 'poupou' } }, ir: 'pub-poupou' },
      ],
      senao: 'pub-sem-nome',
    },
    { rotulo: 'pub-wren', tipo: 'narracao', texto: 'Em Salgueira, ainda dizem o nome antigo: o Que Chamou Wren. Dizem baixo, como quem guarda.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'pub-carrasco', tipo: 'narracao', texto: 'Em Salgueira, ainda dizem o nome antigo: o Carrasco de Brasa. Não dizem perto de você.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'pub-procurado', tipo: 'narracao', texto: 'Os cartazes de procurado ainda estão nas paredes de Eldervar. Ninguém os arrancou. Ninguém os renovou.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'pub-poupou', tipo: 'narracao', texto: 'Na Igreja, alguns ainda dizem o nome antigo, o Que Poupou, e baixam os olhos.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'pub-sem-nome', tipo: 'narracao', texto: 'Antes, você era o Sem-Nome. Agora tem nomes demais.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Você não escolheu nenhum deles. Mas é você que eles chamam.' },
  ],
};

const EPILOGOS: CenaDaHistoria = {
  id: 'c15-epilogos',
  titulo: 'Depois',
  capitulo: 15,
  ponto: 'depois',
  principal: true,
  condicao: { vista: 'c15-fissura' },
  fundo: 'vila',
  telas: [
    { tipo: 'narracao', texto: 'Depois. O que ficou, e quem.' },
    // Edran
    ...carta('edran', [
      [{ morto: 'edran' }, 'Edran. O terreno perto de Trigalva ficou sem dono. Alguém planta ali mesmo assim, toda primavera.'],
      [{ flag: { id: 'partiu_com', igual: 'edran' }, ou: [{ flag: { id: 'widow_jar' } }] }, 'Edran. Vive no terreno com você. Na primeira primavera, a viúva Hedda Lark mandou de Salgueira uma jarra de mel. Está na janela, cheia de flores do campo.'],
      [{ flag: { id: 'partiu_com', igual: 'edran' } }, 'Edran. Vive no terreno com você. Plantou alguma coisa que ainda não deu, e fala dela todo dia.'],
      [{ flag: { id: 'final', igual: 'poder' } }, 'Edran. Recusou o fogo e foi embora antes de você voltar. Mandou dizer que o terreno continua lá.'],
    ], 'Edran. Voltou para o terreno. Diz que deu certo, e que agora a gente planta alguma coisa.', 'godric'),
    // Godric
    ...carta('godric', [
      [{ flag: { id: 'final', igual: 'saber' } }, 'Godric. Passa os dias na beira da fenda, lendo. Fala cada vez menos. As notas dele são cada vez mais longas.'],
      [{ flag: { id: 'godric_destino', igual: 'amparado' } }, 'Godric. Escreve com a equipe, na Estação. Toda manhã, um fato novo no quadro.'],
      [{ flag: { id: 'godric_destino', igual: 'corrompido' } }, 'Godric. Trabalha para os Arquivos da Igreja. Responde às cartas com o selo deles.'],
    ], 'Godric. Ainda está na rachadura nas raízes, sozinho. Não respondeu a nenhuma carta.', 'vesemir'),
    // Vesemir
    ...carta('vesemir', [
      [{ flag: { id: 'vesemir', igual: 'salvo' } }, 'Vesemir. Calmo. Não lembra de nenhuma irmã. Às vezes chora sem saber por quê, e pede desculpas.'],
      [{ flag: { id: 'vesemir', igual: 'tomado' } }, 'Vesemir. Anda pelas aldeias do norte com um sorriso que não é dele. As crianças correm dele.'],
    ], 'Vesemir. Ficou no Anel. Quem sobe até lá diz que o gelo, naquele ponto, nunca derrete.', 'lysenne'),
    // Lysenne e Caelith
    ...carta('lysenne', [
      [{ morto: 'lysenne' }, 'Lysenne. Caelith guarda a capa dela e não fala do assunto.'],
      [{ flag: { id: 'partiu_com', igual: 'lysenne' } }, 'Lysenne e Caelith. Livres, na costa. Caelith aprendeu a pescar. Lysenne, a dormir.'],
      // ecos do PE-09 (A Carta para Lysenne), no final Laço
      [{ flag: { id: 'final', igual: 'laco' }, ou: [{ flag: { id: 'evelyne_mill' } }] }, 'Lysenne e Caelith. Em Nocthera. Evelyne bateu na porta da irmã uma noite e perguntou só: "O que você quer?". Ficaram acordadas até de manhã.'],
      [{ flag: { id: 'final', igual: 'laco' }, ou: [{ flag: { id: 'lysenne_letter', igual: 'read' } }] }, 'Lysenne e Caelith. Em Nocthera. Lysenne escreveu de volta para a irmã. Também uma linha só. Também sem terminar.'],
      [{ flag: { id: 'final', igual: 'laco' }, ou: [{ flag: { id: 'lysenne_letter', igual: 'lied' } }] }, 'Lysenne e Caelith. Em Nocthera. Lysenne guarda uma carta que não diz o que você disse que dizia. Ela nunca cobrou.'],
      [{ flag: { id: 'final', igual: 'poder' } }, 'Lysenne e Caelith. De volta a Nocthera, na linha de sucessão. Ninguém lá sabe que ela fugiu.'],
    ], 'Lysenne e Caelith. Em Nocthera, sob o olhar de Evelyne. Escrevem para você uma vez por mês.', 'nerys'),
    // Nerys e Bram
    ...carta('nerys', [
      [{ morto: 'nerys' }, 'Nerys. Bram cuida da casa dela no lago e das flores. Não deixa ninguém colher.'],
      [{ flag: { id: 'final', igual: 'laco' } }, 'Nerys e Bram. Guardam a cura no lago de Namar e a ensinam a quem pede.'],
      [{ flag: { id: 'final', igual: 'saber' } }, 'Nerys e Bram. Estudam o que Godric manda da fenda. Discordam dele em tudo.'],
      [{ flag: { id: 'final', igual: 'poder' } }, 'Nerys e Bram. Perseguidos. As lanternas de Namar se apagam quando passa um clérigo.'],
    ], 'Nerys e Bram. Continuam no pântano, como sempre. As lanternas ficam acesas.', 'rhys'),
    // Rhys
    ...carta('rhys', [
      [{ morto: 'rhys' }, 'Rhys. Morreu querendo ser lembrado. Há um marco com o nome dele no Anel.'],
      [{ flag: { id: 'final', igual: 'laco' }, vivo: 'rhys' }, 'Rhys. Vivo. Herói, nas canções das aldeias. Ele finge que não ouve.'],
      // PE-07, Rota B: a balada do Velho Cobre, com o verso de Rhys ou sem
      [{ rota: 'B', vivo: 'rhys', flag: { id: 'rhys_name', igual: 'killed' } }, 'Rhys. Vivo. Nas tavernas do Sul, a balada do Velho Cobre tem um verso a mais: "Rhys do Vau". Ele canta junto, mais baixo a cada ano.'],
      [{ rota: 'B', vivo: 'rhys', flag: { id: 'rhys_name', igual: 'spared' } }, 'Rhys. Vivo. A balada do Velho Cobre termina com "o que soltou", sem nome. Rhys é o único que sabe de quem é o verso, e não conta.'],
      [{ rota: 'B', vivo: 'rhys', flag: { id: 'rhys_name', igual: 'borrowed' } }, 'Rhys. Vivo. A balada do Velho Cobre canta "Rhys do Vau". É o único verso que ele nunca canta junto.'],
    ], 'Rhys. Vivo. Ainda conta a história de um jeito em que ele aparece um pouco mais.', 'zofia'),
    // Zofia e Konrad
    ...carta('zofia', [
      [{ flag: { id: 'konrad', igual: 'endurecido' } }, 'Konrad. Endurecido, marechal de novo. Zofia não fala mais com ele.'],
      [{ flag: { id: 'konrad', igual: 'voltado' } }, 'Zofia e Konrad. Ela testemunhou. Ele desertou. Vivem os dois numa vila sem nome no mapa.'],
    ], 'Zofia. Testemunha, ainda decidindo de quê.', 'igreja'),
    // Teodor e Aurelian
    ...carta('igreja', [
      [{ vivo: 'teodor', flag: { id: 'teodor_witness' } }, 'Teodor e Aurelian. A dúvida deles se espalha pela Igreja, devagar, de capela em capela.'],
      // eco da NA-14 (O Sacristão Que Parou de Acreditar): o testemunho de Cuthbert diante de Aurelian
      [{ flag: { id: 'aurelian_ally' }, ou: [{ flag: { id: 'sacristan_testimony' } }] }, 'Aurelian e um sacristão de Trigalva. Contam o que viram, de capela em capela. Uma diocese pequena deixa de obedecer a Valdren. O sino de Trigalva toca ao meio-dia.'],
      [{ flag: { id: 'aurelian_ally' } }, 'Aurelian. Sozinho na dúvida. Reza pelos que queimaram, em voz alta, de propósito.'],
    ], 'Na Igreja, ninguém duvida em voz alta. Os que duvidavam estão de luto.', 'cassian'),
    // Cassian
    ...carta('cassian', [
      [{ flag: { id: 'patrocinador', igual: 'cassian' } }, 'Cassian. Triunfa. Governa sem coroa. Não envelhece, ou ninguém repara.'],
      [{ flag: { id: 'patrocinador', igual: 'omissao' } }, 'Cassian. Triunfa, com a essência num relicário solar. Agradece a você em público, pelo que você não fez.'],
    ], 'Cassian. Perdeu. Ainda prega. Cada vez menos gente vai ouvir.', 'maren'),
    // Maren e Dunstan
    ...carta('maren', [
      [{ flag: { id: 'maren_acompanha' } }, 'Maren e Dunstan. Reconstroem Salgueira. Maren viu o que levou a filha, e voltou para plantar um salgueiro novo.'],
    ], 'Maren e Dunstan. Reconstroem Salgueira, casa por casa. O salgueiro preto continua na praça.', 'draconianos'),
    // Thalvar e Orruveth
    ...carta('draconianos', [
      [{ ou: [{ flag: { id: 'dragons_trust' } }, { flag: { id: 'draconian_ally' } }] }, 'Thalvar e Orruveth. Os draconianos descem dos Picos para os mercados do Sul. Alguém os chama pelo nome.'],
    ], 'Thalvar e Orruveth. Os draconianos se fecham nos Picos, mais isolados do que antes.', 'kaldrun'),
    // Kaldrun (só P4)
    ...carta('kaldrun', [
      [{ flag: { id: 'kaldrun_destino', igual: 'dorme' } }, 'Kaldrun. Dorme no centro do Anel. A neve não fica nele.'],
      [{ flag: { id: 'kaldrun_destino', igual: 'morreu' } }, 'Kaldrun. Morto, de pé, na vigília que não deixou ninguém terminar por ele.'],
      [{ flag: { id: 'kaldrun_destino', igual: 'queimado' } }, 'Kaldrun. Queimado pelo fogo branco. O que sobrou dele virou relíquia num altar.'],
    ], null, 'sul'),
    // O Sul e o Império
    ...carta('sul', [
      [{ flag: { id: 'cerco', igual: 'resiste' } }, 'O Sul. Eldervar resistiu e Alaric ainda reina; Ilaria governa por trás dele. O Império de Severan sai da guerra enfraquecido.'],
      [{ flag: { id: 'cerco', igual: 'rendicao' } }, 'O Sul. Eldervar se rendeu. Alaric é rei no nome, e Severan, vitorioso, manda governadores.'],
    ], 'O Sul. Eldervar caiu. Severan venceu, e o Sul é uma província.', 'nocthera'),
    // Nocthera e Nythara
    ...carta('nocthera', [
      [{ flag: { id: 'patrocinador', igual: 'evelyne' } }, 'Nocthera. Evelyne, fortalecida, com a essência e uma guerra contra a Igreja.'],
      [{ flag: { id: 'patrocinador', igual: 'cassian' } }, 'Nocthera. Pressionada pela Igreja, que proscreve a magia. Evelyne fecha as fronteiras.'],
    ], 'Nocthera. Evelyne, isolada, observa.', 'nythara'),
    ...carta('nythara', [
      [{ flag: { id: 'morvaria_debt' } }, 'Nythara. As Morvárias ainda não cobraram a dívida. Mas mandaram dizer que lembram.'],
    ], 'Nythara. O véu continua fechado. Ninguém deve nada às Morvárias.', 'lanternas'),
    // eco da NA-16 (Lanternas para os Mortos): em Namar, as lanternas na água
    ...carta('lanternas', [
      [{ flag: { id: 'lantern_wren' } }, 'Em Namar, a cada inverno, alguém põe na água uma lanterna baixa, na altura de uma criança. É a que você acendeu por Wren.'],
      [{ flag: { id: 'lantern_kaldrun' } }, 'Em Namar, a cada inverno, uma lanterna desce o rio por um dragão. Os pescadores não sabem por quê, e acendem assim mesmo.'],
      [{ flag: { id: 'lantern_edran' } }, 'Em Namar, a cada inverno, uma lanterna desce o rio por Edran e pelos que partiram antes dele.'],
      [{ flag: { id: 'lantern_none' } }, 'Em Namar, a cada inverno, uma lanterna desce o rio sem nome nenhum. Dizem que é a que brilha mais firme.'],
    ], null, 'poupados'),
    // os contratos de caça: as criaturas poupadas (`eco_spared`) só aparecem aqui (SEC_CONTRATOS.md)
    ...carta('poupados', [
      [{ flag: { id: 'eco_spared', minimo: 1 } }, 'Nas estradas do Sul, os caçadores contam de um Guardião que deixava certos bichos passarem. Alguns quadros de contratos ganharam uma linha nova, a carvão: "Ver antes se não é mãe."'],
    ], null, 'estalagem'),
    // eco da NA-15 (A Estalagem dos Nomes Trocados): o livro da estalagem
    ...carta('estalagem', [
      [{ flag: { id: 'inn_name' } }, 'Na estalagem da estrada do norte, o livro trancado guarda a sua linha, com um dos nomes que lhe deram. Hilde Brask a mostra a quem pergunta.'],
      [{ flag: { id: 'inn_blank' } }, 'Na estalagem da estrada do norte, o livro trancado guarda uma linha em branco. Hilde Brask não deixa ninguém escrever nela.'],
      [{ flag: { id: 'inn_chosen' } }, 'Na estalagem da estrada do norte, o livro trancado guarda o nome que Hilde Brask escolheu para você. Ela nunca mostrou a ninguém.'],
    ], null, 'selo'),
    // O selo
    ...carta('selo', [
      [{ flag: { id: 'selo', igual: 'entreaberta' } }, 'O selo. A fissura, entreaberta. Godric a mantém assim.'],
      [{ flag: { id: 'selo', igual: 'sem_vigilia' } }, 'O selo. A fissura, pequena, sem ninguém de vigia.'],
    ], 'O selo. A fissura, pequena e aberta, acima do Anel.', 'fim'),
    { rotulo: 'fim', tipo: 'narracao', texto: 'Fim da primeira campanha.' },
  ],
};

const POS_CREDITOS: CenaDaHistoria = {
  id: 'c15-poscreditos',
  titulo: 'Meses depois',
  capitulo: 15,
  ponto: 'porao-de-arvend',
  principal: true,
  condicao: { vista: 'c15-epilogos' },
  fundo: 'porao',
  telas: [
    { tipo: 'narracao', texto: 'Meses depois. Planícies de Arvend. Um coveiro desce ao porão de uma casa vazia para buscar cal.' },
    { tipo: 'narracao', texto: 'No canto, no escuro, alguma coisa dorme. Não tem marca de ataque. Não tem cheiro. Respira devagar, como quem tem tempo.' },
    { tipo: 'narracao', texto: 'Um demônio.' },
    { tipo: 'narracao', texto: 'O coveiro sobe correndo e chama o primeiro que passa: um mensageiro da Igreja, a caminho de Eldervar.' },
    { tipo: 'narracao', texto: 'O mensageiro desce. Olha muito tempo. Depois sobe, agradece ao coveiro, e sorri. Não conta a ninguém.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'campanha_concluida', valor: true }] },
  ],
};

export const CENAS_DO_CAPITULO_15: readonly CenaDaHistoria[] = [GOLPE, FISSURA, EPILOGOS, POS_CREDITOS];
