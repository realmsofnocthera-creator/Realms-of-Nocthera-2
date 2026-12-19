import type { CenaDaHistoria, Condicao, TelaDaCena } from '../tipos';

/**
 * Capítulo XIV — O Devorador de Essência (meio do Ato V, com a dobradiça 5). Fonte: `docs/narrativa/CAP_XIV.md`
 * (aprovado em 29/11/2026) e `SISTEMAS.md` (3.4, 3.5 e 4.1). Os finais trancados aparecem acinzentados, com a razão, e
 * o de maior tendência vem destacado. As falas foram escritas na implementação (lote 12) e são **proposta, a
 * confirmar** pelo Yuri, assim como as regras comentadas como proposta (quem está no Anel, as vozes vivas e a luta).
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

// ---- Quem está no Anel (proposta: os mesmos da fogueira do Cap. XII, pela estrada escolhida) ----
const EDRAN_PRESENTE: Condicao = { vivo: 'edran', ou: [{ flag: { id: 'edran_destino', igual: 'norte' } }, { flag: { id: 'caminho', igual: 'aldeias' } }] };
const LYSENNE_E_CAELITH: Condicao = { vivo: 'lysenne', flag: { id: 'lysenne', igual: 'fugiu' }, ou: [{ flag: { id: 'caminho', igual: 'pantano' } }] };
const NERYS_PRESENTE: Condicao = { ou: [{ flag: { id: 'caminho', igual: 'dragoes' } }, { flag: { id: 'caminho', igual: 'aldeias' } }, { flag: { id: 'cure_for_all' } }] };
const GODRIC_PRESENTE: Condicao = { flag: { id: 'godric_destino', igual: 'amparado' } };

/** Três ou mais vozes vivas (SISTEMAS.md 3.5): a lanterna ou a caravana. Proposta: "poucas" não chega a três. */
const VOZES_VIVAS: Condicao = { ou: [{ flag: { id: 'voices', igual: 'algumas' } }, { flag: { id: 'voices', igual: 'muitas' } }] };

// ---- A disponibilidade dos finais (SISTEMAS.md 4.1) ----
const LACO_ABERTO: Condicao = { semFlag: 'voice_lost', ou: [{ semFlag: 'mercy_fire', ...VOZES_VIVAS }] };
const SABER_ABERTO: Condicao = {
  rota: 'A',
  ...GODRIC_PRESENTE,
  ou: [
    { flag: { id: 'resina_colhida' }, ou: [{ flag: { id: 'demon_nameable' } }, { flag: { id: 'danka_truth' } }] },
    { flag: { id: 'cocoon_samples' }, ou: [{ flag: { id: 'demon_nameable' } }, { flag: { id: 'danka_truth' } }] },
  ],
};
const FUGA_ABERTA: Condicao = {
  rota: 'B',
  ou: [{ vivo: 'edran', flag: { id: 'edran_land_invite' } }, LYSENNE_E_CAELITH],
};
const PODER_ABERTO: Condicao = {
  ou: [
    { flag: { id: 'caminho', igual: 'imperial' } },
    { flag: { id: 'cassian', igual: 'marcha' } },
    { flag: { id: 'nocthera_ally' }, ou: [{ flag: { id: 'evelyne_favor', minimo: 1 } }] },
    { flag: { id: 'cerco', igual: 'resiste' } },
    // a rede de segurança: sem nenhum outro final, o Poder por omissão
    { flag: { id: 'final_por_omissao' } },
  ],
};

const PIRA: CenaDaHistoria = {
  id: 'c14-pira',
  titulo: 'A pira dos chamados',
  capitulo: 14,
  ponto: 'pira-dos-chamados',
  principal: true,
  condicao: { vista: 'c13-coluna', capitulo: { minimo: 14 } },
  fundo: 'althor',
  telas: [
    { tipo: 'narracao', texto: 'O fogo anda pela bacia devagar, de um chamado para o outro. Ninguém grita. Ninguém se vira.' },
    ...se('menos', { flag: { id: 'congregacao', igual: 'todos' } }, [
      { tipo: 'narracao', texto: 'São menos do que ontem. Os que vocês acordaram estão atrás de você, enrolados em cobertores, olhando o fogo.' },
    ], 'cassian'),
    { rotulo: 'cassian', tipo: 'narracao', texto: 'Cassian anda atrás dos clérigos, murmurando orações. A fumaça é doce e pesada.' },
    {
      tipo: 'escolha',
      id: 'pira',
      importante: true,
      pergunta: 'O fogo chega aos que ainda estão de pé.',
      opcoes: [
        { id: 'a', texto: 'Chamá-los pelo nome, diante da pira.', efeitos: [{ tipo: 'flag', id: 'pira', valor: 'chamou' }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'chamar' },
        { id: 'b', texto: 'Ajudar a queimar.', efeitos: [{ tipo: 'flag', id: 'pira', valor: 'queimou' }, { tipo: 'flag', id: 'mercy_fire', valor: true }, { tipo: 'tendencia', eixo: 'poder', n: 1 }, { tipo: 'somar', id: 'demon_weaker', n: 2 }], ir: 'queimar' },
        { id: 'c', texto: 'Salvar quem puder e deixar o resto.', efeitos: [{ tipo: 'flag', id: 'pira', valor: 'metade' }], ir: 'metade' },
      ],
    },
    // chamar: as vozes decidem quantos acordam
    {
      rotulo: 'chamar',
      tipo: 'ramo',
      casos: [
        { condicao: { flag: { id: 'voices', igual: 'muitas' } }, ir: 'chamar-muitas' },
        { condicao: { flag: { id: 'voices', igual: 'algumas' } }, ir: 'chamar-algumas' },
      ],
      senao: 'chamar-poucas',
    },
    { rotulo: 'chamar-muitas', tipo: 'narracao', texto: 'A caravana inteira grita nomes, por cima do fogo. Dezenas acordam. E, ao acordar, gritam: alguns já queimaram.' },
    { tipo: 'ir', ir: 'aurelian' },
    { rotulo: 'chamar-algumas', tipo: 'narracao', texto: 'A lanterna se abre perto do fogo. Os que estão dentro da luz acordam gritando. Os de fora, não.' },
    { tipo: 'ir', ir: 'aurelian' },
    { rotulo: 'chamar-poucas', tipo: 'narracao', texto: 'Você grita os nomes que sabe. Poucos. Dois acordam, e gritam, e você os arrasta para longe do fogo.' },
    ...se('aurelian', { flag: { id: 'aurelian_ally' } }, [
      { tipo: 'narracao', texto: 'Aurelian passa pelos clérigos e se põe entre Cassian e o fogo, de braços abertos.' },
      { tipo: 'fala', quem: 'aurelian', expressao: 'raiva', texto: 'Cassian, basta.' },
      { tipo: 'fala', quem: 'cassian', texto: 'Enquanto houver quem abra a porta, nunca basta.' },
    ], 'aurelian-onze'),
    // eco do PE-14 (O Hospital Sem Nomes)
    ...se('aurelian-onze', { flag: { id: 'aurelian_ally' }, vista: 'sec-pe14-chamada' }, [
      { tipo: 'narracao', texto: 'Aurelian não reza. Começa a dizer nomes, um por um, como em Elaris: os onze do hospital e depois os da caravana. Alguns clérigos repetem com ele.' },
    ], 'teodor'),
    ...se('teodor', { flag: { id: 'teodor_witness' }, vivo: 'teodor' }, [
      { tipo: 'narracao', texto: 'O irmão Teodor sobe numa pedra e conta, alto, o que viu em Salgueira. Uns poucos clérigos baixam os turíbulos.' },
    ], 'piedade'),
    { rotulo: 'piedade', tipo: 'fala', quem: 'cassian', texto: '(sem levantar a voz) Piedade que não queima é crueldade lenta.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'queimar', tipo: 'narracao', texto: 'Você pega uma tocha. O que acontece depois, você não conta a ninguém. Eles não sofrem. Você sabe disso, e sabe o que fez.' },
    { tipo: 'fala', quem: 'cassian', texto: '(acenando uma vez, quase com respeito) Piedade que não queima é crueldade lenta. Você entendeu.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'metade', tipo: 'narracao', texto: 'Você corre para os mais perto e chama os nomes que consegue. Metade volta. A outra metade fica para o fogo.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Lá em cima, além da bacia, os pilares do Anel dos Vigias aparecem entre as nuvens.' },
  ],
};

const PALAVRAS: CenaDaHistoria = {
  id: 'c14-palavras',
  titulo: 'As palavras antes do Anel',
  capitulo: 14,
  ponto: 'antes-do-anel',
  principal: true,
  condicao: { vista: 'c14-pira' },
  fundo: 'desfiladeiro',
  telas: [
    { tipo: 'narracao', texto: 'A última subida. Quem veio com você para, um de cada vez, e diz alguma coisa curta.' },
    ...se('edran', EDRAN_PRESENTE, [
      { tipo: 'fala', quem: 'edran', expressao: 'feliz', texto: 'O terreno é seu se der errado. Se der certo, a gente planta alguma coisa.' },
    ], 'lysenne'),
    ...se('lysenne', LYSENNE_E_CAELITH, [
      { tipo: 'fala', quem: 'lysenne', texto: 'Eu escolhi estar aqui. Lembre disso.' },
    ], 'nerys'),
    ...se('nerys', NERYS_PRESENTE, [
      { tipo: 'fala', quem: 'nerys', expressao: 'medo', texto: 'Se eu falhar na cura, fale o nome deles bem alto.' },
    ], 'godric'),
    ...se('godric', GODRIC_PRESENTE, [
      { tipo: 'fala', quem: 'godric', texto: 'Fatos. E volte.' },
    ], 'thalvar'),
    ...se('thalvar', { flag: { id: 'caminho', igual: 'dragoes' } }, [
      { tipo: 'fala', quem: 'thalvar', texto: 'Chame-o pelo nome quando ele cair.' },
    ], 'zofia'),
    ...se('zofia', { flag: { id: 'caminho', igual: 'imperial' } }, [
      { tipo: 'fala', quem: 'zofia', texto: 'Ainda não sei se sou desertora ou testemunha.' },
    ], 'rhys'),
    ...se('rhys', { flag: { id: 'caminho', igual: 'pantano' }, vivo: 'rhys' }, [
      { tipo: 'fala', quem: 'rhys', expressao: 'medo', texto: 'Eu quero ser lembrado.' },
    ], 'cabra'),
    // ecos do lote S11 (HC-07, EX-09, EX-10): a cabra, as raízes e a torre de sinais
    ...se('cabra', { flag: { id: 'caminho', igual: 'dragoes' }, ou: [{ flag: { id: 'goat_driven' } }, { flag: { id: 'goat_hidden' } }] }, [
      { tipo: 'narracao', texto: 'Orruveth passa por você e toca o seu ombro com dois dedos, sem parar. Na língua dos Picos, é obrigado.' },
    ], 'cabra-costas'),
    ...se('cabra-costas', { flag: { id: 'caminho', igual: 'dragoes' }, ou: [{ flag: { id: 'goat_hunted' } }] }, [
      { tipo: 'narracao', texto: 'Orruveth, quando chega a vez dela, vira as costas para você e fala com os outros.' },
    ], 'raizes'),
    ...se('raizes', { flag: { id: 'roots_rest' } }, [
      { tipo: 'narracao', texto: 'Os que ouviam a Chamada sobem com os olhos limpos. A noite nas raízes ainda está neles, como um copo de água no estômago.' },
    ], 'amostra'),
    ...se('amostra', { flag: { id: 'roots_sample' }, ou: [{ flag: { id: 'caminho', igual: 'dragoes' } }] }, [
      { tipo: 'narracao', texto: 'Orruveth olha a lasca de raiz pendurada no seu cinto e não diz nada. Não precisa.' },
    ], 'sinal'),
    ...se('sinal', { vista: 'sec-ex10-torre' }, [
      { tipo: 'narracao', texto: 'O Norte não respondeu. Lá embaixo, na torre apagada, alguém disse isso antes de você: "Eu mandei o aviso. Ninguém respondeu."' },
    ], 'sinaleiro'),
    ...se('sinaleiro', { flag: { id: 'tower_kept' } }, [
      { tipo: 'fala', quem: 'sinaleiro', expressao: 'feliz', texto: '(com as mãos ainda azuis) Desta vez alguém vai responder. Eu fico olhando daqui.' },
    ], 'vesemir'),
    { rotulo: 'vesemir', tipo: 'narracao', texto: 'Vesemir não diz nada. Anda na frente, mais rápido do que precisa.' },
  ],
};

const ANEL: CenaDaHistoria = {
  id: 'c14-anel',
  titulo: 'O Anel dos Vigias',
  capitulo: 14,
  ponto: 'anel-dos-vigias',
  principal: true,
  condicao: { vista: 'c14-palavras' },
  fundo: 'anel',
  telas: [
    { tipo: 'narracao', texto: 'Uma bacia de gelo cercada de pilares de pedra. Em cada pilar, um dragão ancestral, imóvel. O Anel dos Vigias.' },
    { tipo: 'narracao', texto: 'No centro, o Devorador de Essência. Maior que Kaldrun e muito mais errado. A pele é como resina, e dentro dela se movem rostos.' },
    { tipo: 'narracao', texto: 'Um zumbido sai dele sem parar. São nomes. Milhares, repetidos, gastos.' },
    { tipo: 'narracao', texto: 'Ao lado dele, descalça, Danka.' },
    { tipo: 'narracao', texto: 'Os vigias o seguram, mas não o matam: a morte dele abre a rachadura. Eles se afastam para você passar. Quem não tem nome pode entrar.' },
    ...se('kaldrun', { flag: { id: 'protetor', igual: 'P4' } }, [
      { tipo: 'narracao', texto: 'No perímetro, entre dois pilares, Kaldrun. Ferido, sem tirar os olhos do que escapou dele.' },
    ], 'nomes'),
    // os nomes que te deram os mortos
    { rotulo: 'nomes', tipo: 'narracao', texto: 'O zumbido muda. Fica mais baixo. Agora é só um nome, e é para você.' },
    ...se('wren', { morto: 'wren' }, [
      { tipo: 'narracao', texto: '"{apelido:wren}." Na voz de Wren. Exatamente na voz dela.' },
    ], 'edran'),
    ...se('edran', { morto: 'edran' }, [
      { tipo: 'narracao', texto: '"{apelido:edran}." Na voz de Edran, rindo, como no acampamento.' },
    ], 'edda'),
    // ecos da NA-12 e da NA-13: os nomes que o Guardião sabe dizer de volta
    ...se('edda', { flag: { id: 'funeral_voice' } }, [
      { tipo: 'narracao', texto: 'No meio do zumbido, uma vozinha diz "Edda". Você conhece esse nome. Disse três vezes, diante de um caixão vazio. Diz de novo, baixo, e a vozinha se cala.' },
    ], 'tam'),
    ...se('tam', { flag: { id: 'bellboy_anchored' } }, [
      { tipo: 'narracao', texto: 'O zumbido chama também "Tam". Lá atrás, perto dos pilares, o menino aperta as orelhas. Você responde por ele, alto: "Aqui." O nome dele volta para o lado de cá.' },
    ], 'fonte'),
    // ecos do lote S11 (EX-11 e NA-16): a fonte que não congela e as lanternas do pinheiro
    ...se('fonte', { flag: { id: 'fount_rested' } }, [
      { tipo: 'narracao', texto: 'Você já ouviu essas vozes, à beira de uma água que não gelava. Lá, respondeu a cada uma. Aqui, o zumbido não acha onde se agarrar.' },
    ], 'sono'),
    ...se('sono', { flag: { id: 'fount_drunk' } }, [
      { tipo: 'narracao', texto: 'O sono que a água da fonte segurou chega agora, de uma vez. As pálpebras pesam. O zumbido fica macio, convidativo.' },
    ], 'lanternas'),
    ...se('lanternas', { ou: [{ flag: { id: 'lantern_wren' } }, { flag: { id: 'lantern_kaldrun' } }, { flag: { id: 'lantern_edran' } }, { flag: { id: 'lantern_none' } }] }, [
      { tipo: 'narracao', texto: 'Entre os nomes, lá embaixo na encosta, pontos de luz: as lanternas do pinheiro, ainda acesas. Daqui, parecem mais perto do que estão.' },
    ], 'escolha'),
    {
      rotulo: 'escolha',
      tipo: 'escolha',
      id: 'nomes',
      pergunta: 'Os mortos chamam você.',
      opcoes: [
        { id: 'a', texto: 'Responder ao nome de quem perdeu.', efeitos: [{ tipo: 'flag', id: 'nomes', valor: 'respondeu' }], ir: 'responder' },
        { id: 'b', texto: 'Esperar que os vivos chamem você.', efeitos: [{ tipo: 'flag', id: 'nomes', valor: 'esperou' }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'esperar' },
        { id: 'c', texto: 'Dizer: "Eu não tenho nome. Mas tenho quem me chame."', efeitos: [{ tipo: 'flag', id: 'nomes', valor: 'negou' }, { tipo: 'somar', id: 'demon_weaker', n: 1 }], ir: 'negar' },
      ],
    },
    { rotulo: 'responder', tipo: 'narracao', texto: 'Você responde. Dá um passo para dentro do zumbido. O frio some. Tudo some.' },
    { tipo: 'ramo', casos: [{ condicao: VOZES_VIVAS, ir: 'voltou' }], senao: 'perdeu' },
    { rotulo: 'voltou', tipo: 'narracao', texto: 'E então, de trás, vozes. Muitas, cada uma dizendo um nome diferente para você. Você se vira para elas. Volta.' },
    { tipo: 'narracao', texto: 'Fica uma marca na sua garganta, fina, como uma queimadura de corda.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'perdeu', tipo: 'narracao', texto: 'De trás, uma voz só, a de Vesemir, chamando. É pouco. Você volta, mas alguma coisa fica lá dentro.' },
    { tipo: 'narracao', texto: 'Quando tenta dizer um nome em voz alta, não sai nada. A sua voz para os nomes ficou com ele.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'voice_lost', valor: true }] },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'esperar', tipo: 'narracao', texto: 'Você não responde. Fica parado no gelo, de olhos fechados, e espera.' },
    { tipo: 'fala', quem: 'vesemir', texto: '{apelido:vesemir}. Aqui.' },
    { tipo: 'narracao', texto: 'Uma voz, depois outra. Você abre os olhos.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'negar', tipo: 'fala', quem: 'guardiao', texto: 'Eu não tenho nome. Mas tenho quem me chame.' },
    { tipo: 'narracao', texto: 'O zumbido falha. O Devorador recua um passo no gelo. Não pode segurar quem é chamado pelos vivos.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Do centro do Anel, a menina levanta a cabeça. Não olha para você.' },
  ],
};

const VESEMIR: CenaDaHistoria = {
  id: 'c14-vesemir',
  titulo: 'Vesemir e Danka',
  capitulo: 14,
  ponto: 'centro-do-anel',
  principal: true,
  condicao: { vista: 'c14-anel' },
  fundo: 'anel',
  telas: [
    { tipo: 'fala', quem: 'danka', texto: 'Vesi. Agora. Você prometeu.' },
    { tipo: 'narracao', texto: 'Vesemir anda para o centro. Não corre. Não hesita.' },
    ...se('esquecido', { flag: { id: 'danka', igual: 'ouviu' } }, [
      { tipo: 'narracao', texto: 'Ele não lembra do moinho. Só sabe que ela o chama, e que é bom ser chamado.' },
    ], 'escolha'),
    {
      rotulo: 'escolha',
      tipo: 'escolha',
      id: 'vesemir',
      importante: true,
      pergunta: 'Vesemir vai até ela.',
      opcoes: [
        { id: 'a', texto: 'Chamá-lo pelo nome e fazer o ritual com Nerys.', ir: 'ritual' },
        { id: 'b', texto: 'Deixá-lo ir.', efeitos: [{ tipo: 'flag', id: 'vesemir', valor: 'ficou' }], ir: 'ir' },
      ],
    },
    { rotulo: 'ritual', tipo: 'fala', quem: 'guardiao', expressao: 'medo', texto: 'Vesemir!' },
    // SISTEMAS.md e CAP_XIV.md: salvo e esvaziado só com 30 ou mais e a flor reservada de Nerys
    { tipo: 'ramo', casos: [{ condicao: { relacao: { npc: 'vesemir', minimo: 30 }, flag: { id: 'cure_for_all' } }, ir: 'salvo' }], senao: 'tomado' },
    { rotulo: 'salvo', tipo: 'narracao', texto: 'Ele para. Nerys queima a flor reservada debaixo do nariz dele e diz o nome dele junto com você, três vezes.' },
    { tipo: 'narracao', texto: 'Vesemir pisca. Olha a menina como quem olha uma estranha. Depois olha para você, e chora, sem saber por quê.' },
    { tipo: 'fala', quem: 'vesemir', expressao: 'surpresa', texto: '(calmo, enxugando o rosto) Desculpe. Não sei o que me deu.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'vesemir', valor: 'salvo' }, { tipo: 'somar', id: 'vesemir_esvaziado', n: 3 }] },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'tomado', tipo: 'narracao', texto: 'Ele para. Vira-se para você. E sorri com um sorriso que não é dele.' },
    { tipo: 'fala', quem: 'vesemir', expressao: 'feliz', texto: '(com a voz de uma menina) Ele está comigo agora. Eu seguro ele. Desta vez eu seguro.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'vesemir', valor: 'tomado' }] },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'ir', tipo: 'narracao', texto: 'Você não diz o nome dele. Ele se ajoelha diante da menina e segura a mão dela.' },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'danka_truth' } }, ir: 'sabendo' }], senao: 'sem-saber' },
    { rotulo: 'sabendo', tipo: 'fala', quem: 'vesemir', expressao: 'choro', texto: '(sem se virar) Eu sei que não é ela. (pausa) É a única voz que me chama por um nome que eu amo.' },
    { tipo: 'narracao', texto: 'Ele fecha os olhos. Morre em paz, ajoelhado no gelo, segurando uma mão que não é de ninguém.' },
    { tipo: 'ir', ir: 'morte' },
    { rotulo: 'sem-saber', tipo: 'fala', quem: 'vesemir', expressao: 'choro', texto: '(baixinho) É a única voz que me chama por um nome que eu amo.' },
    { tipo: 'narracao', texto: 'Ele se levanta e fica de pé ao lado dela, de frente para a montanha. Como os outros. Não responde mais.' },
    { rotulo: 'morte', tipo: 'efeito', efeitos: [{ tipo: 'morte', npc: 'vesemir' }] },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O Devorador de Essência abre os olhos. Estão todos em você.' },
  ],
};

const DECISAO: CenaDaHistoria = {
  id: 'c14-decisao',
  titulo: 'A decisão',
  capitulo: 14,
  ponto: 'devorador',
  principal: true,
  condicao: { vista: 'c14-vesemir' },
  fundo: 'anel',
  telas: [
    { tipo: 'narracao', texto: 'O Anel atrás de você. A coluna na borda da bacia. E, na sua frente, o que comeu tudo isso.' },
    { tipo: 'narracao', texto: 'Ele vai morrer esta noite: os vigias não deixam outra saída. O que falta decidir é para onde vai o que ele devorou.' },
    // a rede de segurança (SISTEMAS.md 4.1): sem nenhum final aberto, o Poder fica aberto por omissão
    {
      tipo: 'ramo',
      casos: [{ condicao: { ou: [LACO_ABERTO, SABER_ABERTO, FUGA_ABERTA, PODER_ABERTO] }, ir: 'escolha' }],
      senao: 'omissao',
    },
    { rotulo: 'omissao', tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'final_por_omissao', valor: true }] },
    {
      rotulo: 'escolha',
      tipo: 'escolha',
      id: 'final',
      importante: true,
      pergunta: 'O que fazer com o que ele devorou?',
      opcoes: [
        {
          id: 'laco',
          texto: 'Chamar pelos nomes: todos os devorados, um por um, até a essência voltar ao mundo.',
          eixo: 'laco',
          trancada: { condicao: LACO_ABERTO, razao: 'Exige três ou mais vozes vivas, a sua voz para os nomes e chamados que ainda não queimaram.' },
          efeitos: [{ tipo: 'flag', id: 'final', valor: 'laco' }],
          ir: 'laco',
        },
        {
          id: 'saber',
          texto: 'Capturar a essência: Godric e a resina prendem o Devorador para estudo.',
          eixo: 'saber',
          condicao: { rota: 'A' },
          trancada: { condicao: SABER_ABERTO, razao: 'Exige Godric ao seu lado, a resina e um jeito de nomear o que está ali dentro.' },
          efeitos: [{ tipo: 'flag', id: 'final', valor: 'saber' }],
          ir: 'saber',
        },
        {
          id: 'fuga',
          texto: 'Partir: virar as costas ao Anel e deixar os vigias matarem o demônio.',
          eixo: 'fuga',
          condicao: { rota: 'B' },
          trancada: { condicao: FUGA_ABERTA, razao: 'Exige alguém com quem partir: Edran e o terreno, ou Lysenne e Caelith.' },
          efeitos: [{ tipo: 'flag', id: 'final', valor: 'fuga' }],
          ir: 'fuga',
        },
        {
          id: 'poder',
          texto: 'O fogo: desferir o golpe com o fogo da Igreja e canalizar a essência.',
          eixo: 'poder',
          // D9 da revisão de 19/12/2026 (proposta, a confirmar): o fogo da Igreja fica sempre à mão no Anel, então o
          // Poder nunca tranca; com outro final aberto, a decisão sempre tem pelo menos duas opções. Sem patrocinador,
          // é o Poder "por omissão" (a flag continua igual).
          efeitos: [{ tipo: 'flag', id: 'final', valor: 'poder' }],
          ir: 'poder',
        },
      ],
    },
    { rotulo: 'laco', tipo: 'narracao', texto: 'Você começa pelo primeiro nome que sabe. Atrás de você, as vozes vivas repetem. Os rostos na resina se viram para ouvir.' },
    { tipo: 'ir', ir: 'golpe' },
    { rotulo: 'saber', tipo: 'fala', quem: 'godric', texto: '(abrindo o pote de resina com as mãos firmes) Fatos. Segure-o parado tempo bastante, e eu faço o resto.' },
    // eco do PE-11 (O Arquimago que Ninguém Ouve)
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'orlan_notes', igual: 'godric' } }, ir: 'orlan' }], senao: 'saber-cartas' },
    { rotulo: 'orlan', tipo: 'narracao', texto: 'Do bolso do casaco, Godric tira um caderno de capa gasta e abre na página nove. A conta errada de Orlan está corrigida a lápis, na letra dele.' },
    // eco da PE-03 (As Cartas de Loric)
    { rotulo: 'saber-cartas', tipo: 'ramo', casos: [{ condicao: { flag: { id: 'loric_letters_shared' } }, ir: 'loric' }], senao: 'saber-golpe' },
    { rotulo: 'loric', tipo: 'fala', quem: 'godric', expressao: 'choro', texto: '(sem tirar os olhos do pote) Sétima carta de Loric: "Procure, Godric. Mas procure acompanhado." (pausa) Estou acompanhado.' },
    { rotulo: 'saber-golpe', tipo: 'ir', ir: 'golpe' },
    {
      rotulo: 'fuga',
      tipo: 'ramo',
      casos: [{ condicao: LYSENNE_E_CAELITH, ir: 'fuga-lysenne' }],
      senao: 'fuga-edran',
    },
    { rotulo: 'fuga-lysenne', tipo: 'narracao', texto: 'Lysenne já segura as rédeas. Caelith olha para trás uma vez só. Os vigias fecham o Anel atrás de vocês.' },
    { tipo: 'ir', ir: 'golpe' },
    { rotulo: 'fuga-edran', tipo: 'narracao', texto: 'Edran põe a mão no seu ombro. "Tem um terreno esperando." Os vigias fecham o Anel atrás de vocês.' },
    { tipo: 'ir', ir: 'golpe' },
    { rotulo: 'poder', tipo: 'narracao', texto: 'Um clérigo põe uma tocha na sua mão. O fogo é branco e não esquenta. Cassian, na borda, inclina a cabeça.' },
    // o fim do capítulo: o primeiro golpe (proposta: a luta na arena)
    { rotulo: 'golpe', tipo: 'narracao', texto: 'O Devorador de Essência se levanta. Os olhos dele são nomes.' },
    {
      tipo: 'ramo',
      casos: [{ condicao: LYSENNE_E_CAELITH, ir: 'quieto-lysenne' }, { condicao: { morto: 'wren' }, ir: 'quieto-wren' }],
      senao: 'quieto',
    },
    { rotulo: 'quieto-lysenne', tipo: 'fala', quem: 'lysenne', expressao: 'raiva', texto: 'Quieto.' },
    { tipo: 'ir', ir: 'responde' },
    { rotulo: 'quieto-wren', tipo: 'narracao', texto: '"Quieto." É a voz de Wren. Não vem do Devorador. Vem de trás de você.' },
    { tipo: 'ir', ir: 'responde' },
    { rotulo: 'quieto', tipo: 'narracao', texto: '"Quieto." É a voz de alguém. Você não sabe de quem.' },
    { rotulo: 'responde', tipo: 'narracao', texto: 'Você responde. E dá o primeiro golpe.' },
    { tipo: 'luta', id: 'devorador', inimigo: 'devorador-de-essencia', texto: 'O Devorador de Essência, no centro do Anel dos Vigias.', vitoria: 'Você encontra a rachadura na resina e enfia o golpe nela com tudo o que tem.', derrota: 'Ele te joga contra a borda do Anel. Você levanta sem sentir as pernas e golpeia de novo, de qualquer jeito, onde der.' },
    { tipo: 'narracao', texto: 'O golpe entra. A resina racha. Pela rachadura, uma luz que não é de fogo.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'capitulo', n: 15 }] },
  ],
};

export const CENAS_DO_CAPITULO_14: readonly CenaDaHistoria[] = [PIRA, PALAVRAS, ANEL, VESEMIR, DECISAO];
