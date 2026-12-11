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
];

export const VERBETES_DA_HISTORIA_MAP: Readonly<Record<string, Verbete>> = Object.fromEntries(VERBETES_DA_HISTORIA.map((v) => [v.id, v]));
