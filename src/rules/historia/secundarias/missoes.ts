import type { Condicao, MissaoSecundaria, Verbete } from '../tipos';

/**
 * As missões secundárias (`docs/narrativa/SEC_*.md`, aprovadas em 29 e 30/11/2026, e o Anexo B de 09/12/2026). Entram
 * no jogo em lotes, pela ordem da campanha. A janela segue o quadro de desbloqueio (SECUNDARIAS_PLANO.md 4b).
 * Os ganchos do Diário e os textos das cenas foram escritos na implementação e são **proposta, a confirmar** pelo Yuri.
 */

/**
 * A missão do Cap. IV abre "depois da cena fixa" do capítulo (3.8). Proposta: a cena fixa do Cap. IV é a primeira
 * escolha (a dobradiça 1); com a rota escolhida, as missões do capítulo abrem.
 */
export const ROTA_ESCOLHIDA: Condicao = { ou: [{ rota: 'A' }, { rota: 'B' }] };

export const MISSOES_SECUNDARIAS: readonly MissaoSecundaria[] = [
  {
    id: 'sec-ex-01',
    codigo: 'EX-01',
    titulo: 'O Observatório da Era de Ouro',
    categoria: 'exploracao',
    abre: 4,
    ate: 9,
    condicao: ROTA_ESCOLHIDA,
    gancho: 'Na Floresta de Velária, a um dia da Estação, há uma torre que ninguém sobe. Dizem que o telhado tem uma árvore dentro.',
    conclusao: 'sec-ex01-diario',
  },
  {
    id: 'sec-hc-01',
    codigo: 'HC-01',
    titulo: 'O Javali de Três Sombras',
    categoria: 'contrato',
    abre: 4,
    ate: 6,
    condicao: ROTA_ESCOLHIDA,
    gancho: 'No quadro de contratos da Estrada do Sul: "Javali, três sombras. Destrói hortas. 40 coroas."',
    conclusao: 'sec-hc01-noite',
  },
  {
    id: 'sec-na-02',
    codigo: 'NA-02',
    titulo: 'O Sino de Salgueira',
    categoria: 'narrativa',
    abre: 4,
    ate: 8,
    condicao: ROTA_ESCOLHIDA,
    gancho: 'O sino de Salgueira não toca desde terça, e a aldeia precisa dele para anunciar a primeira gavela da colheita.',
    conclusao: 'sec-na02-sineira',
  },
  {
    id: 'sec-na-03',
    codigo: 'NA-03',
    titulo: 'A Dívida do Estalajadeiro',
    categoria: 'narrativa',
    abre: 4,
    ate: 6,
    condicao: ROTA_ESCOLHIDA,
    gancho: 'Na Estalagem do Ganso Cego, na Estrada do Sul, a lareira fica acesa de dia e ninguém dorme lá. O estalajadeiro hospeda de graça quem não pergunta nada.',
    conclusao: 'sec-na03-recibo',
  },
  // Lote S2
  {
    id: 'sec-in-04',
    codigo: 'IN-04',
    titulo: 'O Veneno do Jardim',
    categoria: 'investigacao',
    abre: 4,
    ate: 6,
    // só Rota A, depois da primeira sessão do Conselho (é Alaric quem pede)
    condicao: { rota: 'A', vista: 'c04-e4-council-session' },
    gancho: 'Um delegado menor caiu no chafariz do paço com a taça na mão. Alaric quer uma testemunha neutra antes que a próxima sessão vire acusação.',
    conclusao: 'sec-in04-copeira',
  },
  {
    id: 'sec-na-01',
    codigo: 'NA-01',
    titulo: 'A Noiva do Barqueiro',
    categoria: 'narrativa',
    abre: 4,
    ate: 6,
    condicao: ROTA_ESCOLHIDA,
    gancho: 'Na Bacia de Elaris há um casamento no rio, e a noiva não desce da barca. O sino já tocou três vezes.',
    conclusao: 'sec-na01-familia',
  },
  {
    id: 'sec-na-04',
    codigo: 'NA-04',
    titulo: 'A Herdeira do Moinho',
    categoria: 'narrativa',
    abre: 4,
    ate: 6,
    condicao: ROTA_ESCOLHIDA,
    gancho: 'Em Trigalva, o moinho do velho Haske está parado. Os dois filhos dele não se entendem sobre quem fica com as mós.',
    conclusao: 'sec-na04-mesa',
  },
  {
    id: 'sec-pe-07',
    codigo: 'PE-07',
    titulo: 'O Nome que Quero Ter',
    categoria: 'personagem',
    abre: 4,
    ate: 11,
    // Rhys ≥ 8 e vivo, depois de conhecê-lo (Cap. V nas duas rotas); na Rota B ele é o doente da cura: só até o Cap. VI
    condicao: { vivo: 'rhys', relacao: { npc: 'rhys', minimo: 8 }, ou: [{ rota: 'A', vista: 'c05-a-open' }, { rota: 'B', vista: 'c05-b-rhys', capitulo: { maximo: 6 } }] },
    gancho: 'Na taverna do Vau, em Salgueira, um menestrel canta a balada do Velho Cobre, o urso do Vau, e pergunta quem fará o próximo verso. Rhys ficou de pé.',
    conclusao: 'sec-pe07-toca',
  },
];

export const MISSOES_SECUNDARIAS_MAP: Readonly<Record<string, MissaoSecundaria>> = Object.fromEntries(MISSOES_SECUNDARIAS.map((m) => [m.id, m]));

/** Os verbetes do Diário (lore). Textos de proposta, sem revelar o que o cânone guarda em segredo. */
export const VERBETES_DA_HISTORIA: readonly Verbete[] = [
  {
    id: 'observatorio',
    titulo: 'O Observatório da Era de Ouro',
    texto:
      'Uma torre de pedra mais velha que a Era de Prata, esquecida na Floresta de Velária. No alto, uma luneta de latão voltada para o céu do norte e um disco entalhado com doze folhas ao redor de uma árvore. Uma das folhas foi riscada com um prego. Quem a construiu não estudava as estrelas: vigiava alguma coisa. A última linha do caderno do vigia diz: "O céu parou de responder. Continuo a olhar."',
  },
  {
    id: 'javali',
    titulo: 'O Javali de Três Sombras',
    texto:
      'O contrato falava de um javali gigante que pisava as hortas da Estrada do Sul ao anoitecer. Eram três sombras porque eram três: uma javalina e dois leitões, presos entre uma cerca nova e o caminho que os bichos usavam há anos. A trilha deles seguia para o norte, como a de todos os outros.',
  },
  {
    id: 'noivas-do-rio',
    titulo: 'As noivas do rio',
    texto:
      'Na Bacia de Elaris, algumas famílias casam as filhas a bordo, e a noiva promete nunca mais pisar a margem. Dizem que o rio cobra de quem volta para a terra. Os barqueiros mais velhos contam as cheias pelo nome das mulheres que levaram; os mais novos dizem que a cheia leva quem está perto dela, noiva ou não.',
  },
  {
    id: 'velho-cobre',
    titulo: 'A balada do Velho Cobre',
    texto:
      'O Velho Cobre era o urso do Vau de Salgueira, de pelo avermelhado, que roubava colmeias e assustava os moleiros havia mais de vinte anos. A balada cresce um verso a cada geração: cada caçador que o enfrentou ganhou o seu. O último verso depende de quem conta.',
  },
];

export const VERBETES_DA_HISTORIA_MAP: Readonly<Record<string, Verbete>> = Object.fromEntries(VERBETES_DA_HISTORIA.map((v) => [v.id, v]));
