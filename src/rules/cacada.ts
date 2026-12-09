import { Attributes } from './attributes';
import {
  Elemento,
  MODIFICADOR_FRAQUEZA,
  ModificadoresElementais,
} from './elements';
import { EfeitoStatus } from './statusEffects';
import { CategoriaCorporal, TipoGolpe } from './corposMonstros';
import { HabilidadeMonstro, MonsterDefinition } from './monsters';
import { SUBESPECIES_CACADA, SubespecieCacada } from './cacadaSubespecies';
import { XP_BASE_DA_CACADA } from './xpTable';
import { ajusteDaEstrela, categoriaDeEscala, escalarAtaque, escalarVida } from './escalaMonstros';
import { mapaDeEntradas } from '@/lib/mapaSeguro';

/**
 * Provação da Caçada (estilo Monster Hunter), decidida pelo Yuri em 12/10/2026.
 * Ranque baixo: 1★ a 5★ (abre no nível 2). Ranque alto: 6★ em diante (nível 20 e o monstro-chave da 5★); hoje vai até a 11★ (Grau II) e seguirá até a 15★.
 * Cada estrela abre ao vencer o monstro-chave da anterior, com o nível mínimo da tabela. A 9★ não tem chave; a 10★ abre pelo Grau II.
 */
export type RanqueCacada = 'baixo' | 'alto';

export interface EstrelaCacada {
  estrela: number;
  ranque: RanqueCacada;
  /** Nível mínimo do caçador e nível dos monstros comuns da estrela (o chave tem +1). */
  nivelMinimo: number;
  /** Quanto da base de XP a vitória paga, em % (padrão 5: 20 vitórias por nível). Grau II: 2,5 (40 vitórias por nível). */
  percentualXp?: number;
  /** Níveis acima do mínimo em que a vitória ainda paga XP cheio (padrão: GAME_CONFIG.CACADA_XP_NIVEIS_CHEIOS). */
  niveisCheios?: number;
  /** A estrela abre sem vencer o monstro-chave da anterior (padrão: precisa). A 10★ já exige o Grau II, que tem a própria chave (10 Selos). */
  semChaveAnterior?: boolean;
}

export const ESTRELAS_CACADA: readonly EstrelaCacada[] = [
  { estrela: 1, ranque: 'baixo', nivelMinimo: 2 },
  { estrela: 2, ranque: 'baixo', nivelMinimo: 5 },
  { estrela: 3, ranque: 'baixo', nivelMinimo: 8 },
  { estrela: 4, ranque: 'baixo', nivelMinimo: 12 },
  { estrela: 5, ranque: 'baixo', nivelMinimo: 16 },
  { estrela: 6, ranque: 'alto', nivelMinimo: 20 },
  { estrela: 7, ranque: 'alto', nivelMinimo: 23 },
  { estrela: 8, ranque: 'alto', nivelMinimo: 26 },
  { estrela: 9, ranque: 'alto', nivelMinimo: 30 },
  // Grau II (decidido pelo Yuri em 30/11/2026): fica no Ranque Alto, que seguirá até a 15★. Paga 2,5% (40 vitórias por nível) e
  // mantém o XP cheio por 8 níveis acima do mínimo, para o XP não acabar antes de a estrela seguinte abrir.
  { estrela: 10, ranque: 'alto', nivelMinimo: 31, percentualXp: 2.5, niveisCheios: 8, semChaveAnterior: true },
  // 11★ (30/11/2026): abre com o nível 40 e o monstro-chave da 10★ (Morthalak), como as estrelas do Grau I.
  { estrela: 11, ranque: 'alto', nivelMinimo: 40, percentualXp: 2.5, niveisCheios: 8 },
  // 12★ (01/12/2026): abre com o nível 50 e o monstro-chave da 11★ (Valdrakhor). Proposta, a confirmar.
  { estrela: 12, ranque: 'alto', nivelMinimo: 50, percentualXp: 2.5, niveisCheios: 8 },
];

/** Perfil de luta do monstro: muda a distribuição dos atributos (ágil ataca duas vezes; blindado aguenta mais; lento bate mais forte). */
export type PerfilMonstro = 'normal' | 'agil' | 'blindado' | 'lento';

/** Dados de um monstro da Caçada, como no bestiário v2. Vida e atributos saem da estrela e do perfil (montarMonstroCacada). */
export interface MonstroCacadaDados {
  id: string;
  nome: string;
  estrela: number;
  /** Monstro-chave: vencê-lo abre a estrela seguinte; é chefe (imune a Sono, Paralisia e Congelamento). */
  chave?: boolean;
  /** Variante (subespécie) de outro monstro: divide o material Comum da espécie. */
  varianteDe?: string;
  tipo: string;
  regiao?: string;
  descricao: string;
  categoriaCorporal: CategoriaCorporal;
  fraquezasProprias?: TipoGolpe[];
  resistenciasProprias?: TipoGolpe[];
  elementoAtaque?: Elemento;
  /** Segundo elemento: os golpes alternam com o elementoAtaque, um por rodada. */
  elementoAlternado?: Elemento;
  /** % a mais no dano dos golpes elementais (o intensificado: 50). */
  danoElementalPercentual?: number;
  /** Enfurece abaixo desta % de vida (padrão: a regra geral, 50%). */
  enfurecidoLimiarPercentual?: number;
  fracoA?: Elemento[];
  resisteA?: Elemento[];
  efeitosAplicados?: EfeitoStatus[];
  perfil?: PerfilMonstro;
  habilidades?: HabilidadeMonstro[];
  enfurecido?: boolean;
  imunidadesStatus?: EfeitoStatus[];
  /** Subespécie (das 43 de `cacadaSubespecies.ts`): monstro normal, derivado do original em `varianteDe`. */
  subespecie?: boolean;
  /** Ajuste da subespécie sobre a Força e a Vitalidade da estrela (%). */
  forcaPercentual?: number;
  vitalidadePercentual?: number;
  /** Materiais que o monstro dropa (ids de MATERIAIS); a raridade de cada um define a chance. */
  drops: string[];
}

/** Resistência elemental dos monstros da Caçada (−20%); a fraqueza usa o padrão do jogo (+40%). */
export const MODIFICADOR_RESISTENCIA_CACADA = -20;

/**
 * Pontos de atributo de referência de um caçador no nível L (10 iniciais + 3 por nível + 40 da subclasse a partir do 20).
 * Base do cálculo dos monstros: primeira versão, para ajustar em teste.
 */
export function pontosDeReferencia(nivel: number): number {
  return 14 + 3 * (nivel - 1) + (nivel >= 20 ? 40 : 0);
}

export const PERFIS: Readonly<
  Record<
    PerfilMonstro,
    { hp: number; forca: number; vitalidade: number; agilidade: number }
  >
> = {
  normal: { hp: 2.5, forca: 0.27, vitalidade: 0.1, agilidade: 0.1 },
  agil: { hp: 2.1, forca: 0.25, vitalidade: 0.08, agilidade: 0.28 },
  blindado: { hp: 2.75, forca: 0.24, vitalidade: 0.2, agilidade: 0.08 },
  lento: { hp: 3.1, forca: 0.31, vitalidade: 0.12, agilidade: 0 },
};

/** Monstro-chave: 20% mais vida e 8% mais força que os comuns da estrela (as habilidades e o Enfurecido fazem o resto). */
export const MULT_CHAVE = { hp: 1.2, forca: 1.08 };

/** Os 35 monstros originais do bestiário v2. */
const MONSTROS_ORIGINAIS: readonly MonstroCacadaDados[] = [
  {
    id: 'rato-da-floresta',
    nome: 'Rato da Floresta',
    estrela: 1,
    tipo: 'Fera pequena',
    regiao: 'Florestas',
    descricao: 'Roedor ágil que ataca em sequência rápida.',
    categoriaCorporal: 'feral',
    fracoA: ['fogo'],
    perfil: 'agil',
    drops: ['pelo-de-rato', 'cauda-de-rato', 'dente-afiado'],
  },
  {
    id: 'lobo-cinzento',
    nome: 'Lobo Cinzento',
    estrela: 1,
    tipo: 'Fera',
    regiao: 'Florestas',
    descricao: 'Caçador solitário de mordida profunda.',
    categoriaCorporal: 'feral',
    fracoA: ['fogo'],
    efeitosAplicados: ['sangramento'],
    drops: ['pele-de-lobo-cinzento', 'presa-de-lobo', 'olho-de-lobo'],
  },
  {
    id: 'esqueleto',
    nome: 'Esqueleto',
    estrela: 1,
    tipo: 'Morto-vivo',
    regiao: 'Ruínas',
    descricao: 'Guerreiro antigo reerguido; não sangra nem se envenena.',
    categoriaCorporal: 'aberrante',
    fraquezasProprias: ['contusao'],
    resistenciasProprias: ['corte', 'perfuracao'],
    elementoAtaque: 'sombrio',
    fracoA: ['sagrado'],
    resisteA: ['sombrio'],
    perfil: 'blindado',
    imunidadesStatus: ['sangramento', 'veneno'],
    drops: ['osso-velho', 'cranio-rachado', 'po-de-ossos-antigos'],
  },
  {
    id: 'urso-gigante',
    nome: 'Urso Gigante',
    estrela: 1,
    chave: true,
    tipo: 'Fera',
    regiao: 'Florestas',
    descricao: 'O maior predador da floresta; golpes lentos e pesados.',
    categoriaCorporal: 'feral',
    elementoAtaque: 'terra',
    fracoA: ['fogo'],
    efeitosAplicados: ['sangramento'],
    habilidades: [
      {
        aCada: 3,
        acoes: [{ nome: 'Patada Pesada', efeito: { percentualDano: 180 } }],
      },
    ],
    enfurecido: true,
    drops: [
      'pele-grossa-de-urso',
      'garra-de-urso',
      'gordura-densa',
      'coracao-de-urso-gigante',
    ],
  },
  {
    id: 'vargheist',
    nome: 'Vargheist',
    estrela: 2,
    tipo: 'Fera',
    regiao: 'Savanas',
    descricao: 'Caça em grupos e concentra ataques nos alvos feridos.',
    categoriaCorporal: 'feral',
    fracoA: ['gelo'],
    efeitosAplicados: ['sangramento'],
    habilidades: [
      {
        aCada: 1,
        acoes: [
          {
            nome: 'Caça em Grupo',
            efeito: {
              efeitosNoAlvo: [
                {
                  tipo: 'pressao',
                  percentualDefesa: 20,
                  limiteHpPercentual: 50,
                  rodadas: 3,
                },
              ],
            },
          },
        ],
      },
    ],
    drops: ['couro-de-vargheist', 'presa-serrilhada', 'juba-aspera'],
  },
  {
    id: 'noctyrr',
    nome: 'Noctyrr',
    estrela: 2,
    tipo: 'Voador',
    regiao: 'Grutas',
    descricao: 'Usa ondas sonoras para desorientar os caçadores.',
    categoriaCorporal: 'organicoDesprotegido',
    elementoAtaque: 'vento',
    fracoA: ['fogo'],
    perfil: 'agil',
    habilidades: [
      {
        aCada: 4,
        acoes: [
          {
            nome: 'Onda Sonora',
            efeito: { efeitosNoAlvo: [{ tipo: 'distracao', acoes: 1 }] },
          },
        ],
      },
    ],
    drops: ['membrana-de-asa', 'orelha-de-eco', 'cristal-de-eco'],
  },
  {
    id: 'murdrax',
    nome: 'Murdrax',
    estrela: 2,
    tipo: 'Réptil',
    regiao: 'Pântanos',
    descricao: 'Enterra-se na lama e ataca por baixo.',
    categoriaCorporal: 'escamoso',
    elementoAtaque: 'terra',
    fracoA: ['gelo'],
    resisteA: ['terra'],
    efeitosAplicados: ['veneno'],
    habilidades: [
      {
        aCada: 3,
        acoes: [
          {
            nome: 'Emboscada da Lama',
            efeito: { ignorarDefesaPercentual: 30, percentualDano: 130 },
          },
        ],
      },
    ],
    drops: ['escama-de-lama', 'garra-lodosa', 'glandula-do-pantano'],
  },
  {
    id: 'vargheist-alfa',
    nome: 'Vargheist Alfa, Gêmeo Devorador',
    estrela: 2,
    chave: true,
    varianteDe: 'vargheist',
    tipo: 'Fera',
    regiao: 'Savanas',
    descricao:
      'Duas cabeças atacam em ritmos diferentes. Ferir uma delas aumenta a agressividade da outra.',
    categoriaCorporal: 'feral',
    fracoA: ['gelo'],
    efeitosAplicados: ['sangramento'],
    habilidades: [
      {
        aCada: 2,
        acoes: [
          {
            nome: 'Mordida Gêmea',
            efeito: { numeroGolpes: 2, percentualDano: 70 },
          },
        ],
      },
    ],
    enfurecido: true,
    drops: [
      'couro-de-vargheist',
      'cranio-gemeo',
      'presa-do-alfa',
      'coracao-bicefalo',
    ],
  },
  {
    id: 'grizzharn',
    nome: 'Grizzharn',
    estrela: 3,
    tipo: 'Fera',
    regiao: 'Florestas antigas',
    descricao: 'Alterna golpes pesados, agarrões e ataques de esmagamento.',
    categoriaCorporal: 'feral',
    elementoAtaque: 'terra',
    fracoA: ['fogo'],
    habilidades: [
      {
        aCada: 3,
        acoes: [
          {
            nome: 'Agarrão',
            efeito: {
              efeitosNoAlvo: [{ tipo: 'exaustao', percentual: 30, rodadas: 2 }],
            },
          },
          { nome: 'Esmagamento', efeito: { percentualDano: 180 } },
        ],
      },
    ],
    drops: [
      'pelo-de-grizzharn',
      'garra-esmagadora',
      'placa-de-ombro',
      'ambar-ancestral',
    ],
  },
  {
    id: 'rhazkida',
    nome: 'Rhazkida',
    estrela: 3,
    tipo: 'Insetoide',
    regiao: 'Túneis',
    descricao: 'Acumula veneno nos ataques consecutivos.',
    categoriaCorporal: 'quitinoso',
    fracoA: ['fogo'],
    efeitosAplicados: ['veneno'],
    habilidades: [
      {
        aCada: 1,
        acoes: [
          {
            nome: 'Ferrão Acumulado',
            efeito: {
              acumulativo: { percentualPorAtaque: 5, limitePercentual: 30 },
            },
          },
        ],
      },
    ],
    drops: [
      'carapaca-de-rhazkida',
      'ferrao-venenoso',
      'bolsa-de-veneno',
      'nucleo-toxico',
    ],
  },
  {
    id: 'floragoth',
    nome: 'Floragoth',
    estrela: 3,
    tipo: 'Planta predatória',
    regiao: 'Pântanos',
    descricao:
      'Prende vítimas com raízes e libera esporos debilitantes. Fraqueza: Fogo.',
    categoriaCorporal: 'organicoDesprotegido',
    elementoAtaque: 'terra',
    fracoA: ['fogo'],
    resisteA: ['terra'],
    efeitosAplicados: ['veneno'],
    habilidades: [
      {
        aCada: 3,
        acoes: [
          {
            nome: 'Raízes',
            efeito: {
              efeitosNoAlvo: [{ tipo: 'exaustao', percentual: 30, rodadas: 2 }],
            },
          },
          {
            nome: 'Esporos',
            efeito: {
              efeitosNoAlvo: [
                { tipo: 'enfraquecimento', percentual: 20, rodadas: 2 },
              ],
            },
          },
        ],
      },
    ],
    drops: [
      'fibra-vegetal',
      'raiz-constritora',
      'saco-de-esporos',
      'flor-carnivora',
    ],
  },
  {
    id: 'cryovarn',
    nome: 'Cryovarn, o Crisol',
    estrela: 3,
    chave: true,
    tipo: 'Fera',
    regiao: 'Tundra',
    descricao: 'Congela os chifres e executa investidas devastadoras.',
    categoriaCorporal: 'feral',
    elementoAtaque: 'gelo',
    fracoA: ['fogo'],
    resisteA: ['gelo'],
    efeitosAplicados: ['congelamento'],
    habilidades: [
      {
        aCada: 3,
        acoes: [
          {
            nome: 'Investida Glacial',
            efeito: { ignorarDefesaPercentual: 100, percentualDano: 150 },
          },
        ],
      },
    ],
    enfurecido: true,
    drops: [
      'pelagem-gelida',
      'chifre-congelado',
      'cristal-de-gelo-eterno',
      'coracao-do-crisol',
    ],
  },
  {
    id: 'zaryth',
    nome: 'Zaryth',
    estrela: 4,
    tipo: 'Serpe',
    regiao: 'Penhascos',
    descricao: 'Acumula eletricidade nas espinhas e libera descargas.',
    categoriaCorporal: 'escamoso',
    elementoAtaque: 'relampago',
    fracoA: ['terra'],
    resisteA: ['relampago'],
    efeitosAplicados: ['paralisia'],
    habilidades: [
      {
        aCada: 1,
        acoes: [
          {
            nome: 'Carga Elétrica',
            efeito: {
              acumulativo: { percentualPorAtaque: 5, limitePercentual: 30 },
            },
          },
        ],
      },
      {
        aCada: 4,
        acoes: [
          {
            nome: 'Descarga',
            efeito: { ignorarDefesaPercentual: 100, percentualDano: 160 },
          },
        ],
      },
    ],
    drops: [
      'escama-condutora',
      'espinho-eletrico',
      'glandula-de-raio',
      'gema-de-tempestade',
    ],
  },
  {
    id: 'drazhkar',
    nome: 'Drazhkar',
    estrela: 4,
    tipo: 'Colosso subterrâneo',
    regiao: 'Deserto',
    descricao: 'Enterra-se e emerge sob os jogadores.',
    categoriaCorporal: 'rochoso',
    elementoAtaque: 'terra',
    fracoA: ['vento'],
    resisteA: ['terra'],
    perfil: 'blindado',
    habilidades: [
      {
        aCada: 3,
        acoes: [
          {
            nome: 'Enterrar',
            efeito: {
              percentualDano: 60,
              efeitosNoUsuario: [
                {
                  efeito: 'escudoTemporario',
                  valorPercentual: 40,
                  duracaoRodadas: 2,
                },
              ],
            },
          },
          {
            nome: 'Emergir',
            efeito: { ignorarDefesaPercentual: 40, percentualDano: 170 },
          },
        ],
      },
    ],
    drops: [
      'casca-arenosa',
      'garra-escavadora',
      'placa-de-arenito',
      'nucleo-do-deserto',
    ],
  },
  {
    id: 'pesthyr',
    nome: 'Pesthyr',
    estrela: 4,
    tipo: 'Voador',
    regiao: 'Terras contaminadas',
    descricao:
      'Espalha nuvens de praga e ataca por mergulho. Fraqueza: Sagrado.',
    categoriaCorporal: 'organicoDesprotegido',
    elementoAtaque: 'sombrio',
    fracoA: ['sagrado'],
    resisteA: ['sombrio'],
    efeitosAplicados: ['podridaoEscarlate'],
    habilidades: [
      {
        aCada: 3,
        acoes: [
          {
            nome: 'Mergulho',
            efeito: { ignorarDefesaPercentual: 100, percentualDano: 150 },
          },
        ],
      },
    ],
    drops: [
      'pena-contaminada',
      'bico-pestilento',
      'bolsa-de-praga',
      'esporo-negro',
    ],
  },
  {
    id: 'nythrakka',
    nome: 'Nythrakka, a Matriz',
    estrela: 4,
    chave: true,
    tipo: 'Aracnídeo',
    regiao: 'Catacumbas',
    descricao: 'Cria redes endurecidas que imobilizam caçadores.',
    categoriaCorporal: 'quitinoso',
    elementoAtaque: 'sombrio',
    fracoA: ['fogo'],
    resisteA: ['sombrio'],
    efeitosAplicados: ['paralisia'],
    habilidades: [
      {
        aCada: 3,
        acoes: [
          {
            nome: 'Rede Endurecida',
            efeito: {
              efeitosNoAlvo: [{ tipo: 'exaustao', percentual: 30, rodadas: 2 }],
              statusComChanceNoAlvo: [
                { status: 'paralisia', chanceExtraPercentual: 30 },
              ],
            },
          },
        ],
      },
    ],
    enfurecido: true,
    drops: [
      'quitina-escura',
      'fio-endurecido',
      'glandula-de-seda',
      'ovo-da-matriz',
    ],
  },
  {
    id: 'abysskar',
    nome: 'Abysskar',
    estrela: 5,
    tipo: 'Aquático',
    regiao: 'Lagos subterrâneos',
    descricao: 'Paralisa os alvos com descargas elétricas.',
    categoriaCorporal: 'escamoso',
    elementoAtaque: 'relampago',
    fracoA: ['terra'],
    resisteA: ['relampago'],
    efeitosAplicados: ['paralisia'],
    habilidades: [
      {
        aCada: 3,
        acoes: [
          { nome: 'Descarga', efeito: { statusComChanceNoAlvo: [{ status: 'paralisia', chanceExtraPercentual: 30 }] } },
        ],
      },
    ],
    drops: [
      'escama-abissal',
      'barbatana-eletrica',
      'orgao-voltaico',
      'perola-das-profundezas',
    ],
  },
  {
    id: 'vorthak',
    nome: 'Vorthak',
    estrela: 5,
    tipo: 'Dracônico',
    regiao: 'Abismos',
    descricao: 'Rastreia vibrações e contra-ataca movimentos bruscos.',
    categoriaCorporal: 'escamoso',
    elementoAtaque: 'sombrio',
    fracoA: ['sagrado'],
    resisteA: ['sombrio'],
    habilidades: [
      {
        aCada: 3,
        acoes: [
          {
            nome: 'Contra-ataque',
            efeito: {
              efeitosNoUsuario: [
                {
                  efeito: 'redirecionamento',
                  valorPercentual: 30,
                  duracaoRodadas: 1,
                },
              ],
            },
          },
        ],
      },
    ],
    drops: [
      'escama-draconica-escura',
      'garra-do-abismo',
      'orgao-sensorial',
      'sangue-draconico',
    ],
  },
  {
    id: 'nythrakka-matriarca-do-casulo',
    nome: 'Nythrakka, Matriarca do Casulo',
    estrela: 5,
    chave: true,
    varianteDe: 'nythrakka',
    tipo: 'Aracnídeo',
    regiao: 'Catacumbas (ver ponto 2)',
    descricao:
      'Gera filhotes durante o combate. Destruir o abdômen reduz a reprodução, mas aumenta a agressividade da matriarca.',
    categoriaCorporal: 'quitinoso',
    elementoAtaque: 'sombrio',
    fracoA: ['fogo'],
    resisteA: ['sombrio'],
    efeitosAplicados: ['paralisia'],
    habilidades: [
      {
        aCada: 3,
        acoes: [
          { nome: 'Ninhada', efeito: { numeroGolpes: 3, percentualDano: 60 } },
        ],
      },
    ],
    enfurecido: true,
    drops: [
      'quitina-escura',
      'casulo-vivo',
      'abdomen-da-matriarca',
      'coroa-da-matriarca',
    ],
  },
  {
    id: 'dravoryx',
    nome: 'Dravoryx',
    estrela: 6,
    tipo: 'Wyvern',
    regiao: 'Montanhas',
    descricao: 'Alterna mergulhos aéreos e ataques de cauda.',
    categoriaCorporal: 'escamoso',
    elementoAtaque: 'vento',
    fracoA: ['relampago'],
    resisteA: ['vento'],
    efeitosAplicados: ['sangramento'],
    perfil: 'agil',
    habilidades: [
      {
        aCada: 3,
        acoes: [
          {
            nome: 'Mergulho e Cauda',
            efeito: { numeroGolpes: 2, percentualDano: 80 },
          },
        ],
      },
    ],
    drops: [
      'escama-de-wyvern',
      'membrana-aerea',
      'cauda-afiada',
      'gema-das-alturas',
    ],
  },
  {
    id: 'thalassyr',
    nome: 'Thalassyr',
    estrela: 6,
    tipo: 'Leviatã',
    regiao: 'Rios profundos',
    descricao: 'Controla correntes e tenta arrastar os caçadores para a água.',
    categoriaCorporal: 'escamoso',
    elementoAtaque: 'gelo',
    fracoA: ['relampago'],
    resisteA: ['gelo'],
    habilidades: [
      {
        aCada: 3,
        acoes: [
          {
            nome: 'Correnteza',
            efeito: {
              efeitosNoAlvo: [
                { tipo: 'exaustao', percentual: 30, rodadas: 2 },
                { tipo: 'enfraquecimento', percentual: 20, rodadas: 2 },
              ],
            },
          },
        ],
      },
    ],
    drops: [
      'escama-fluvial',
      'barbatana-de-leviata',
      'glandula-de-corrente',
      'perola-do-leviata',
    ],
  },
  {
    id: 'gravorn',
    nome: 'Gravorn',
    estrela: 6,
    tipo: 'Wyvern brutal',
    regiao: 'Montanhas rochosas',
    descricao:
      'Um predador de mandíbula poderosa e três chifres curvados. Usa o peso do corpo para esmagar presas contra paredões.',
    categoriaCorporal: 'blindadoPesado',
    elementoAtaque: 'terra',
    fracoA: ['vento'],
    resisteA: ['terra'],
    perfil: 'blindado',
    habilidades: [
      {
        aCada: 1,
        acoes: [
          {
            nome: 'Mandíbula',
            efeito: { bonusContraSobreescudoPercentual: 25 },
          },
        ],
      },
      {
        aCada: 3,
        acoes: [
          {
            nome: 'Esmagar',
            efeito: {
              percentualDano: 180,
              bonusContraSobreescudoPercentual: 25,
            },
          },
        ],
      },
    ],
    drops: [
      'casco-rochoso',
      'chifre-curvo',
      'mandibula-esmagadora',
      'medula-de-gravorn',
    ],
  },
  {
    id: 'raizark',
    nome: 'Raizark, o Trovão das Escarpas',
    estrela: 6,
    chave: true,
    tipo: 'Wyvern',
    regiao: 'Escarpas',
    descricao:
      'Uma wyvern dominante que armazena energia elétrica nos chifres e a descarrega ao golpear o solo. A quebra dos chifres altera seu padrão de combate.',
    categoriaCorporal: 'escamoso',
    elementoAtaque: 'relampago',
    fracoA: ['gelo'],
    resisteA: ['relampago'],
    efeitosAplicados: ['paralisia'],
    habilidades: [
      {
        aCada: 1,
        acoes: [
          {
            nome: 'Chifres Carregados',
            efeito: {
              acumulativo: { percentualPorAtaque: 5, limitePercentual: 20 },
            },
          },
        ],
      },
      {
        aCada: 4,
        acoes: [
          {
            nome: 'Golpe no Solo',
            efeito: { ignorarDefesaPercentual: 100, percentualDano: 170 },
          },
        ],
      },
    ],
    enfurecido: true,
    drops: [
      'escama-do-trovao',
      'chifre-carregado',
      'pelo-estatico',
      'gema-do-trovao',
      'coracao-da-tempestade',
    ],
  },
  {
    id: 'rathmorn',
    nome: 'Rathmorn',
    estrela: 7,
    tipo: 'Wyvern',
    regiao: 'Ermos vulcânicos',
    descricao:
      'Caçador aéreo de asas largas, capaz de mergulhar e liberar rajadas de fogo concentrado.',
    categoriaCorporal: 'escamoso',
    elementoAtaque: 'fogo',
    fracoA: ['gelo'],
    resisteA: ['fogo'],
    efeitosAplicados: ['queimadura'],
    habilidades: [
      {
        aCada: 3,
        acoes: [
          {
            nome: 'Rajada de Fogo',
            efeito: {
              ignorarDefesaPercentual: 100,
              percentualDano: 150,
              statusForcadosNoAlvo: ['queimadura'],
            },
          },
        ],
      },
    ],
    drops: [
      'escama-vulcanica',
      'asa-ignea',
      'bolsa-de-chamas',
      'placa-incandescente',
    ],
  },
  {
    id: 'kharvok',
    nome: 'Kharvok',
    estrela: 7,
    tipo: 'Colosso mineral',
    regiao: 'Caldeiras vulcânicas',
    descricao:
      'Criatura revestida por basalto. Expõe o núcleo incandescente quando a armadura se parte.',
    categoriaCorporal: 'rochoso',
    elementoAtaque: 'fogo',
    fracoA: ['gelo'],
    resisteA: ['fogo'],
    efeitosAplicados: ['queimadura'],
    perfil: 'blindado',
    habilidades: [
      {
        aCada: 4,
        acoes: [
          {
            nome: 'Armadura de Basalto',
            efeito: {
              percentualDano: 60,
              efeitosNoUsuario: [
                {
                  efeito: 'escudoTemporario',
                  valorPercentual: 50,
                  duracaoRodadas: 3,
                },
              ],
            },
          },
        ],
      },
    ],
    enfurecido: true,
    drops: [
      'basalto-bruto',
      'fragmento-de-armadura',
      'magma-solidificado',
      'nucleo-incandescente',
    ],
  },
  {
    id: 'zyrak',
    nome: 'Zyrak',
    estrela: 7,
    tipo: 'Wyvern voadora',
    regiao: 'Cânions',
    descricao:
      'Caçador aéreo: ataca com mergulhos rápidos, garras venenosas e sopros de fogo. Quando ferido nas asas, passa a lutar mais agressivamente no solo.',
    categoriaCorporal: 'escamoso',
    elementoAtaque: 'fogo',
    fracoA: ['relampago'],
    resisteA: ['fogo'],
    efeitosAplicados: ['veneno'],
    perfil: 'agil',
    habilidades: [
      {
        aCada: 3,
        acoes: [
          {
            nome: 'Mergulho',
            efeito: { ignorarDefesaPercentual: 100, percentualDano: 150 },
          },
          {
            nome: 'Sopro de Fogo',
            efeito: { statusForcadosNoAlvo: ['queimadura'] },
          },
        ],
      },
    ],
    enfurecido: true,
    drops: [
      'escama-de-zyrak',
      'garra-venenosa',
      'asa-de-canion',
      'glandula-ignea',
    ],
  },
  {
    id: 'dromvark',
    nome: 'Dromvark, Mandíbula de Ferro',
    estrela: 7,
    chave: true,
    tipo: 'Wyvern bruta',
    regiao: 'Desfiladeiros',
    descricao:
      'Predador voraz que agarra presas e usa a força do pescoço para arremessá-las. Quanto mais tempo luta, mais agressivo se torna.',
    categoriaCorporal: 'blindagemMedia',
    elementoAtaque: 'sombrio',
    fracoA: ['relampago', 'sagrado'],
    resisteA: ['sombrio'],
    efeitosAplicados: ['sangramento'],
    habilidades: [
      {
        aCada: 1,
        acoes: [
          {
            nome: 'Voracidade',
            efeito: {
              acumulativo: { percentualPorAtaque: 5, limitePercentual: 25 },
            },
          },
        ],
      },
      {
        aCada: 3,
        acoes: [
          {
            nome: 'Agarrão e Arremesso',
            efeito: {
              ignorarDefesaPercentual: 100,
              percentualDano: 150,
              efeitosNoAlvo: [{ tipo: 'exaustao', percentual: 30, rodadas: 2 }],
            },
          },
        ],
      },
    ],
    drops: [
      'couro-de-ferro',
      'dente-voraz',
      'mandibula-de-ferro',
      'saliva-corrosiva',
      'coracao-insaciavel',
    ],
  },
  {
    id: 'vaelgrun',
    nome: 'Vaelgrun',
    estrela: 8,
    tipo: 'Dragão Ancião',
    regiao: 'Cordilheiras tempestuosas',
    descricao:
      'Elemento: Vento • Carapaça: escamas metálicas. Gera correntes de ar ao bater as asas; sua presença torna perigosa toda a área.',
    categoriaCorporal: 'blindadoPesado',
    elementoAtaque: 'vento',
    fracoA: ['relampago'],
    resisteA: ['vento'],
    perfil: 'blindado',
    habilidades: [
      {
        aCada: 3,
        acoes: [
          {
            nome: 'Vendaval',
            efeito: {
              efeitosNoAlvo: [{ tipo: 'exaustao', percentual: 30, rodadas: 2 }],
              efeitosNoUsuario: [
                {
                  efeito: 'resistenciaFisica',
                  valorPercentual: 20,
                  duracaoRodadas: 3,
                },
              ],
            },
          },
        ],
      },
    ],
    drops: [
      'escama-metalica',
      'placa-sobreposta',
      'asa-do-vendaval',
      'gema-do-ceu',
      'folego-do-anciao',
    ],
  },
  {
    id: 'nershaga',
    nome: 'Nershaga',
    estrela: 8,
    tipo: 'Dragão Ancião',
    regiao: 'Florestas úmidas e ruínas',
    descricao:
      'Elemento: Trevas • Camuflagem e miasma. Altera a cor do corpo e libera uma névoa que confunde os caçadores; desgasta a presa antes de se aproximar.',
    categoriaCorporal: 'escamoso',
    elementoAtaque: 'sombrio',
    fracoA: ['sagrado'],
    resisteA: ['sombrio'],
    efeitosAplicados: ['loucura'],
    habilidades: [
      {
        aCada: 3,
        acoes: [
          {
            nome: 'Miasma',
            efeito: {
              efeitosNoAlvo: [
                { tipo: 'enfraquecimento', percentual: 20, rodadas: 2 },
              ],
              statusComChanceNoAlvo: [
                { status: 'loucura', chanceExtraPercentual: 30 },
              ],
            },
          },
        ],
      },
    ],
    drops: [
      'pele-mimetica',
      'glandula-de-miasma',
      'olho-mutavel',
      'nevoa-cristalizada',
      'essencia-das-sombras',
    ],
  },
  {
    id: 'ghorvazul',
    nome: 'Ghorvazul',
    estrela: 8,
    tipo: 'Dragão Ancião do Piche Negro',
    descricao:
      'Um colosso de corpo maciço, coberto por uma substância negra espessa que adere ao terreno. Movimentos lentos, mas cada ataque altera grandes partes da arena.',
    categoriaCorporal: 'amorfo',
    elementoAtaque: 'fogo',
    fracoA: ['gelo'],
    resisteA: ['fogo'],
    efeitosAplicados: ['queimadura'],
    perfil: 'lento',
    habilidades: [
      {
        aCada: 1,
        acoes: [
          {
            nome: 'Piche Aderente',
            efeito: {
              efeitosNoAlvo: [
                {
                  tipo: 'pressao',
                  percentualDefesa: 20,
                  limiteHpPercentual: 50,
                  rodadas: 3,
                },
              ],
            },
          },
        ],
      },
      {
        aCada: 4,
        acoes: [
          {
            nome: 'Explosão de Piche',
            efeito: { ignorarDefesaPercentual: 100, percentualDano: 200 },
          },
        ],
      },
    ],
    drops: [
      'piche-endurecido',
      'escama-betumada',
      'glandula-de-piche',
      'coracao-de-piche',
      'chama-negra-eterna',
    ],
  },
  {
    id: 'tharvok',
    nome: 'Tharvok, Leão das Cinzas',
    estrela: 8,
    chave: true,
    tipo: 'Dragão Ancião',
    descricao:
      'Um dragão leonino que espalha partículas combustíveis e provoca explosões ao sacudir a juba. Quando enfurecido, transforma o campo de batalha numa zona de detonações.',
    categoriaCorporal: 'escamoso',
    elementoAtaque: 'fogo',
    fracoA: ['gelo'],
    resisteA: ['fogo'],
    efeitosAplicados: ['queimadura'],
    habilidades: [
      {
        aCada: 3,
        acoes: [
          {
            nome: 'Explosão de Cinzas',
            efeito: { ignorarDefesaPercentual: 100, percentualDano: 150 },
          },
        ],
      },
    ],
    enfurecido: true,
    drops: [
      'juba-cinzenta',
      'po-explosivo',
      'garra-flamejante',
      'chifre-do-leao',
      'coroa-das-cinzas',
    ],
  },
  {
    id: 'oryndrak',
    nome: 'Oryndrak, Serpe dos Céus',
    estrela: 9,
    tipo: 'Leviatã aéreo',
    descricao:
      'Manipula correntes de ar para levitar rochas e atacar de posições elevadas. A arena muda conforme seus movimentos.',
    categoriaCorporal: 'escamoso',
    elementoAtaque: 'vento',
    fracoA: ['relampago'],
    resisteA: ['vento'],
    perfil: 'agil',
    habilidades: [
      {
        aCada: 2,
        acoes: [
          {
            nome: 'Rajada Aérea',
            efeito: { numeroGolpes: 2, percentualDano: 70 },
          },
        ],
      },
      {
        aCada: 4,
        acoes: [
          {
            nome: 'Chuva de Rochas',
            efeito: { ignorarDefesaPercentual: 100, percentualDano: 170 },
          },
        ],
      },
    ],
    drops: [
      'escama-celeste',
      'pena-de-vento',
      'pedra-levitante',
      'olho-do-ceu',
      'coracao-celeste',
    ],
  },
  {
    id: 'reydras',
    nome: 'Reydras, Chifre da Tormenta',
    estrela: 9,
    tipo: 'Predador das tempestades',
    descricao:
      'Adaptado a tempestades elétricas. Seus chifres concentram descargas que percorrem o solo e explodem em pontos específicos.',
    categoriaCorporal: 'escamoso',
    elementoAtaque: 'relampago',
    fracoA: ['terra'],
    resisteA: ['relampago'],
    efeitosAplicados: ['paralisia'],
    habilidades: [
      {
        aCada: 3,
        acoes: [
          {
            nome: 'Descarga no Solo',
            efeito: {
              ignorarDefesaPercentual: 100,
              percentualDano: 150,
              statusComChanceNoAlvo: [{ status: 'paralisia', chanceExtraPercentual: 30 }],
            },
          },
        ],
      },
    ],
    drops: [
      'escama-tempestuosa',
      'chifre-condutor',
      'membrana-carregada',
      'gema-da-tormenta',
      'alma-do-trovao',
    ],
  },
  {
    id: 'dravakhar',
    nome: 'Dravakhar, Espinho Soberano',
    estrela: 9,
    tipo: 'Dragão Ancião',
    descricao:
      'Predador de força brutal cujos espinhos crescem e endurecem durante a luta. Quanto mais tempo passa sem interrupções, mais agressivo se torna.',
    categoriaCorporal: 'blindadoPesado',
    fracoA: ['relampago'],
    efeitosAplicados: ['sangramento'],
    perfil: 'blindado',
    habilidades: [
      {
        aCada: 1,
        acoes: [
          {
            nome: 'Espinhos Crescentes',
            efeito: {
              acumulativo: { percentualPorAtaque: 6, limitePercentual: 60 },
            },
          },
        ],
      },
      {
        aCada: 4,
        acoes: [
          {
            nome: 'Espinhos Endurecidos',
            efeito: {
              percentualDano: 80,
              efeitosNoUsuario: [
                {
                  efeito: 'resistenciaFisica',
                  valorPercentual: 20,
                  duracaoRodadas: 3,
                },
              ],
            },
          },
        ],
      },
    ],
    drops: [
      'espinho-endurecido',
      'couro-espinhoso',
      'garra-soberana',
      'espinho-ancestral',
      'coracao-soberano',
    ],
  },
  {
    id: 'urdumor',
    nome: 'Urdumor, Manto Devorador',
    estrela: 9,
    tipo: 'Leviatã de tentáculos',
    descricao:
      'Reveste o corpo com uma substância inflamável. O combate alterna entre tentáculos, manto protetor e exposição do núcleo.',
    categoriaCorporal: 'amorfo',
    elementoAtaque: 'fogo',
    fracoA: ['gelo'],
    resisteA: ['fogo'],
    efeitosAplicados: ['queimadura'],
    habilidades: [
      {
        aCada: 2,
        acoes: [
          {
            nome: 'Tentáculos',
            efeito: { numeroGolpes: 3, percentualDano: 60 },
          },
          {
            nome: 'Manto Inflamável',
            efeito: {
              percentualDano: 60,
              efeitosNoUsuario: [
                {
                  efeito: 'escudoTemporario',
                  valorPercentual: 40,
                  duracaoRodadas: 2,
                },
              ],
            },
          },
        ],
      },
    ],
    enfurecido: true,
    drops: [
      'tentaculo-queimado',
      'manto-inflamavel',
      'ventosa-gigante',
      'nucleo-do-devorador',
      'coracao-primordial',
    ],
  },
];

/**
 * Os Primordiais do Abismo (10★, Grau II): proposta do Claude de 30/11/2026, a confirmar pelo Yuri (nomes, textos, habilidades e
 * números). Ainda sem arte: o jogo cai na silhueta até a arte ficar pronta. Os números de combate saem da estrela, do perfil e do
 * AJUSTE_DE_ESTRELA; os percentuais das habilidades são a calibrar por simulação.
 */
const MONSTROS_10_ESTRELAS: readonly MonstroCacadaDados[] = [
  {
    id: 'gravoskar',
    nome: 'Gravoskar, Titã das Raízes Partidas',
    estrela: 10,
    tipo: 'Titã primordial',
    regiao: 'Abismo das Raízes',
    descricao:
      'Uma floresta que se ergueu e aprendeu a andar. Cresceu sobre as raízes partidas de Yggdrasil, e a casca de musgo e madeira se refaz durante a luta: quem não a quebra rápido enfrenta um muro que não cai.',
    categoriaCorporal: 'rochoso',
    elementoAtaque: 'terra',
    fracoA: ['vento'],
    resisteA: ['terra'],
    perfil: 'blindado',
    habilidades: [
      { aCada: 3, acoes: [{ nome: 'Punho de Raiz', efeito: { percentualDano: 200, ignorarDefesaPercentual: 40 } }] },
      {
        aCada: 4,
        acoes: [
          {
            nome: 'Casca Primordial',
            efeito: { percentualDano: 70, efeitosNoUsuario: [{ efeito: 'escudoTemporario', valorPercentual: 35, duracaoRodadas: 3 }] },
          },
        ],
      },
      { aCada: 6, acoes: [{ nome: 'Tremor Primordial', efeito: { numeroGolpes: 2, percentualDano: 90 } }] },
    ],
    drops: ['lasca-de-raiz-petrificada', 'casca-primordial', 'seiva-fossilizada', 'punho-de-rocha-viva', 'coracao-da-raiz-partida'],
  },
  {
    id: 'nythralis',
    nome: 'Nythralis, Serpe das Brasas Negras',
    estrela: 10,
    tipo: 'Serpe de plumas negras',
    regiao: 'Abismo das Raízes',
    descricao:
      'Uma serpe longa que sobe das fendas quentes do Abismo, coberta de plumas negras como cinza. Move-se em ondas, e a boca e a língua guardam brasa viva. Quem encara o olhar dela sente o ar queimar antes do bote.',
    categoriaCorporal: 'escamoso',
    elementoAtaque: 'fogo',
    elementoAlternado: 'sombrio',
    fracoA: ['gelo'],
    resisteA: ['fogo'],
    efeitosAplicados: ['queimadura'],
    perfil: 'agil',
    habilidades: [
      { aCada: 3, acoes: [{ nome: 'Bote de Brasa', efeito: { numeroGolpes: 2, percentualDano: 80, statusForcadosNoAlvo: ['queimadura'] } }] },
      { aCada: 5, acoes: [{ nome: 'Língua Ardente', efeito: { percentualDano: 170 } }] },
    ],
    drops: ['pluma-de-cinza-negra', 'presa-rubra', 'escama-de-obsidiana-viva', 'olho-de-brasa', 'coracao-da-serpe-das-brasas'],
  },
  {
    id: 'umbrakhaan',
    nome: 'Umbrakhaan, Colosso das Mil Sombras',
    estrela: 10,
    tipo: 'Colosso de trevas',
    regiao: 'Abismo das Raízes',
    descricao:
      'Não é um corpo, é o que sobrou de mil corpos. Sombras enroladas em braços, mãos e caveiras de quem o Abismo já levou. Cada golpe é uma mão nova que se estica para puxar mais um.',
    categoriaCorporal: 'sombrio',
    elementoAtaque: 'sombrio',
    fracoA: ['sagrado'],
    resisteA: ['sombrio'],
    efeitosAplicados: ['maldicao'],
    habilidades: [
      { aCada: 2, acoes: [{ nome: 'Mil Mãos', efeito: { numeroGolpes: 2, percentualDano: 70 } }] },
      { aCada: 5, acoes: [{ nome: 'Abraço do Vazio', efeito: { percentualDano: 150, curaPercentualDanoCausado: 25 } }] },
    ],
    drops: ['fiapo-de-sombra', 'caveira-rachada', 'mao-de-nevoa-negra', 'veu-das-mil-almas', 'coracao-das-sombras-devoradas'],
  },
  {
    id: 'morthalak',
    nome: 'Morthalak, Devorador do Abismo',
    estrela: 10,
    chave: true,
    tipo: 'Verme devorador',
    regiao: 'Abismo das Raízes',
    descricao:
      'Roeu raízes de Yggdrasil por mil anos e engordou do que ela deixou escorrer. A couraça de espinhos de pedra nasceu do que ele engoliu. É o último dos Primordiais do caminho e o primeiro sinal do que vive ainda mais fundo.',
    categoriaCorporal: 'blindadoPesado',
    fracoA: ['sagrado'],
    efeitosAplicados: ['podridaoEscarlate'],
    habilidades: [
      { aCada: 3, acoes: [{ nome: 'Fome do Abismo', efeito: { percentualDano: 140, curaPercentualDanoCausado: 40 } }] },
      { aCada: 4, acoes: [{ nome: 'Mordida Esmagadora', efeito: { numeroGolpes: 3, percentualDano: 70 } }] },
    ],
    enfurecido: true,
    drops: ['mandibula-roida', 'baba-do-abismo', 'dente-de-raiz-devorada', 'vertebra-do-vazio', 'nucleo-devorador-do-abismo'],
  },
];

/**
 * Os Soberanos do Vazio (11★, Grau II): proposta do Claude de 30/11/2026, a confirmar pelo Yuri (nomes, textos, habilidades e números). Ainda sem
 * arte (a perspectiva do jogo é 3/4: a arte vem do ElevenLabs e de uma pixelagem leve, depois). Os percentuais das habilidades são a calibrar por simulação.
 */
const MONSTROS_11_ESTRELAS: readonly MonstroCacadaDados[] = [
  {
    id: 'aurelhion',
    nome: 'Aurelhion, Cavaleiro do Trono Vazio',
    estrela: 11,
    tipo: 'Campeão espectral',
    regiao: 'Câmaras do Vazio',
    descricao:
      'Uma armadura de ouro rachada, sem ninguém dentro, que ainda guarda um trono que já não existe. A luz que o move esqueceu a quem servia e hoje julga todo vivo que passa: quem não aguenta a sentença cai sem entender o motivo.',
    categoriaCorporal: 'eterio',
    elementoAtaque: 'sagrado',
    fracoA: ['sombrio'],
    resisteA: ['sagrado'],
    efeitosAplicados: ['loucura'],
    perfil: 'blindado',
    habilidades: [
      { aCada: 3, acoes: [{ nome: 'Sentença do Trono', efeito: { percentualDano: 180, ignorarDefesaPercentual: 30 } }] },
      {
        aCada: 5,
        acoes: [
          {
            nome: 'Égide Vazia',
            efeito: { percentualDano: 60, efeitosNoUsuario: [{ efeito: 'escudoTemporario', valorPercentual: 45, duracaoRodadas: 3 }] },
          },
        ],
      },
      { aCada: 4, acoes: [{ nome: 'Lâminas de Luz', efeito: { numeroGolpes: 3, percentualDano: 65 } }] },
    ],
    drops: ['placa-de-armadura-vazia', 'pena-de-aureola-partida', 'veu-de-luz-cinzenta', 'gema-do-trono-vazio', 'coracao-do-cavaleiro-vazio'],
  },
  {
    id: 'nhyssara',
    nome: 'Nhyssara, Rainha das Mil Teias Congeladas',
    estrela: 11,
    tipo: 'Aracnídea soberana',
    regiao: 'Câmaras do Vazio',
    descricao:
      'Tece nas câmaras mais frias do Vazio, onde a respiração vira geada antes de sair. Cada fio da teia é um pedaço de gelo vivo, e quem se prende a eles é devorado devagar, congelado até o último pensamento.',
    categoriaCorporal: 'quitinoso',
    elementoAtaque: 'gelo',
    fracoA: ['fogo'],
    resisteA: ['gelo'],
    efeitosAplicados: ['congelamento'],
    perfil: 'agil',
    habilidades: [
      { aCada: 3, acoes: [{ nome: 'Teia Gélida', efeito: { numeroGolpes: 2, percentualDano: 75, statusForcadosNoAlvo: ['congelamento'] } }] },
      { aCada: 5, acoes: [{ nome: 'Banquete de Gelo', efeito: { percentualDano: 160, curaPercentualDanoCausado: 20 } }] },
    ],
    drops: ['fio-de-teia-gelida', 'presa-de-gelo-eterno', 'casulo-de-geada', 'olho-de-cristal-gelido', 'coracao-da-rainha-congelada'],
  },
  {
    id: 'veyranthor',
    nome: 'Veyranthor, Hidra das Tempestades Mortas',
    estrela: 11,
    tipo: 'Hidra',
    regiao: 'Câmaras do Vazio',
    descricao:
      'Cinco cabeças que pensam separadas e rugem juntas. Nasceu de uma tempestade que nunca terminou, presa no fundo do Vazio, e cada cabeça solta uma descarga própria. Quando uma cai, as outras ficam mais furiosas.',
    categoriaCorporal: 'escamoso',
    elementoAtaque: 'relampago',
    fracoA: ['terra'],
    resisteA: ['relampago'],
    efeitosAplicados: ['paralisia'],
    habilidades: [
      { aCada: 2, acoes: [{ nome: 'Cinco Cabeças', efeito: { numeroGolpes: 3, percentualDano: 55 } }] },
      { aCada: 5, acoes: [{ nome: 'Tempestade Morta', efeito: { numeroGolpes: 2, percentualDano: 100, ignorarDefesaPercentual: 25 } }] },
    ],
    enfurecido: true,
    drops: ['escama-fulminada', 'dente-de-cabeca-cortada', 'membrana-eletrizada', 'olho-da-tempestade-morta', 'coracao-das-cinco-tempestades'],
  },
  {
    id: 'valdrakhor',
    nome: 'Valdrakhor, Rei Cego do Vazio',
    estrela: 11,
    chave: true,
    tipo: 'Rei antigo',
    regiao: 'Câmaras do Vazio',
    descricao:
      'O soberano de tudo o que vive abaixo das raízes. Coroado, acorrentado e cego há mil anos, governa pelo som: um sussurro dele põe o mais forte para dormir, e um grito derruba as câmaras. É o último dos Soberanos do caminho e o primeiro sinal de que o Vazio tem fundo.',
    categoriaCorporal: 'blindagemMedia',
    elementoAtaque: 'vento',
    fracoA: ['relampago'],
    resisteA: ['vento'],
    efeitosAplicados: ['sono'],
    habilidades: [
      { aCada: 3, acoes: [{ nome: 'Sussurro do Vazio', efeito: { percentualDano: 120, statusComChanceNoAlvo: [{ status: 'sono', chanceExtraPercentual: 10 }] } }] },
      { aCada: 4, acoes: [{ nome: 'Trono de Ventos', efeito: { numeroGolpes: 3, percentualDano: 75 } }] },
      { aCada: 6, acoes: [{ nome: 'Coroa de Tempestade', efeito: { percentualDano: 230, ignorarDefesaPercentual: 35 } }] },
    ],
    enfurecido: true,
    drops: ['manto-de-farrapos-do-vazio', 'coroa-rachada-do-vazio', 'sopro-do-rei-cego', 'olho-cego-do-soberano', 'nucleo-do-soberano-do-vazio'],
  },
];

/**
 * Os Divinos Caídos (12★, Grau II): proposta do Claude de 01/12/2026, a confirmar pelo Yuri (nomes, textos, habilidades e números). Sem arte ainda
 * (3/4 no ElevenLabs e pixelagem leve, no final). Cada um solta 6 materiais: do Comum ao Lendário e, só aqui, o **Divino** (raridade nova, branco-pérola).
 * Os percentuais das habilidades são a calibrar por simulação.
 */
const MONSTROS_12_ESTRELAS: readonly MonstroCacadaDados[] = [
  {
    id: 'seraphyel',
    nome: 'Seraphyel, Serafim das Seis Asas Queimadas',
    estrela: 12,
    tipo: 'Serafim caído',
    regiao: 'Fundo do Vazio',
    descricao:
      'Foi o primeiro a cair quando os céus racharam, e o fogo da queda nunca se apagou: as seis asas ardem sem se consumir. Ainda canta, mas o hino virou sentença, e cada nota ora queima, ora ilumina quem tem a infelicidade de ouvir.',
    categoriaCorporal: 'eterio',
    elementoAtaque: 'fogo',
    elementoAlternado: 'sagrado',
    fracoA: ['gelo', 'sombrio'],
    resisteA: ['fogo', 'sagrado'],
    efeitosAplicados: ['queimadura'],
    perfil: 'agil',
    habilidades: [
      { aCada: 2, acoes: [{ nome: 'Seis Asas', efeito: { numeroGolpes: 3, percentualDano: 60 } }] },
      { aCada: 4, acoes: [{ nome: 'Hino da Queda', efeito: { numeroGolpes: 2, percentualDano: 90, statusForcadosNoAlvo: ['queimadura'] } }] },
      { aCada: 6, acoes: [{ nome: 'Queda do Serafim', efeito: { percentualDano: 240, ignorarDefesaPercentual: 30 } }] },
    ],
    drops: ['pluma-de-cinza-sagrada', 'pena-de-seis-asas', 'brasa-de-aureola-partida', 'gema-da-chama-celeste', 'coracao-do-serafim-caido', 'essencia-do-serafim-caido'],
  },
  {
    id: 'kragmoor',
    nome: 'Kragmoor, Colosso-Forja dos Deuses Mortos',
    estrela: 12,
    tipo: 'Colosso-forja',
    regiao: 'Fundo do Vazio',
    descricao:
      'Uma forja do tamanho de uma catedral que aprendeu a andar. Fez as armas dos deuses e, quando eles morreram, continuou martelando o nada. Cada passo derrama brasa, e a couraça de ferro divino não se amassa: só se derrete.',
    categoriaCorporal: 'blindadoPesado',
    elementoAtaque: 'fogo',
    fracoA: ['gelo'],
    resisteA: ['fogo', 'terra'],
    efeitosAplicados: ['sangramento'],
    perfil: 'blindado',
    habilidades: [
      { aCada: 3, acoes: [{ nome: 'Martelo da Forja', efeito: { percentualDano: 200, ignorarDefesaPercentual: 40 } }] },
      {
        aCada: 4,
        acoes: [
          {
            nome: 'Carapaça Divina',
            efeito: { percentualDano: 60, efeitosNoUsuario: [{ efeito: 'escudoTemporario', valorPercentual: 50, duracaoRodadas: 3 }] },
          },
        ],
      },
      { aCada: 6, acoes: [{ nome: 'Chuva de Brasas', efeito: { numeroGolpes: 3, percentualDano: 85 } }] },
    ],
    drops: ['placa-de-ferro-divino', 'dente-de-engrenagem-morta', 'casco-da-bigorna-celeste', 'nucleo-de-forja-apagada', 'coracao-do-colosso-forja', 'fragmento-do-martelo-dos-deuses'],
  },
  {
    id: 'ishvaleth',
    nome: 'Ishvaleth, Oráculo das Luas Quebradas',
    estrela: 12,
    tipo: 'Oráculo',
    regiao: 'Fundo do Vazio',
    descricao:
      'Um olho enorme cercado de luas de cristal em pedaços, que giram em volta dele sem nunca se encontrar. Vê todas as mortes que ainda vão acontecer e as cobra com juros: cada profecia dele chega um instante antes do golpe.',
    categoriaCorporal: 'cristalino',
    elementoAtaque: 'sombrio',
    fracoA: ['fogo', 'sagrado'],
    resisteA: ['sombrio', 'gelo'],
    efeitosAplicados: ['maldicao'],
    habilidades: [
      { aCada: 3, acoes: [{ nome: 'Profecia Cobrada', efeito: { percentualDano: 150, curaPercentualDanoCausado: 25 } }] },
      { aCada: 4, acoes: [{ nome: 'Véu das Luas', efeito: { percentualDano: 50, efeitosNoUsuario: [{ efeito: 'escudoTemporario', valorPercentual: 40, duracaoRodadas: 3 }] } }] },
      { aCada: 5, acoes: [{ nome: 'Chuva de Luas', efeito: { numeroGolpes: 4, percentualDano: 55, statusComChanceNoAlvo: [{ status: 'maldicao', chanceExtraPercentual: 10 }] } }] },
    ],
    drops: ['fio-de-luz-lunar', 'cristal-de-lua-rachada', 'veu-das-luas-quebradas', 'olho-do-oraculo-cego', 'coracao-do-oraculo', 'alma-da-lua-partida'],
  },
  {
    id: 'thyrmakar',
    nome: 'Thyrmakar, Leviatã da Maré Sem Fundo',
    estrela: 12,
    tipo: 'Leviatã elétrico',
    regiao: 'Fundo do Vazio',
    descricao:
      'Vive onde o mar do Vazio perde o fundo e a luz, e guarda nas escamas toda a tempestade que já caiu sobre ele. Cada onda que ergue é uma descarga, e o rugido faz a água tremer antes de o corpo aparecer.',
    categoriaCorporal: 'escamoso',
    elementoAtaque: 'relampago',
    fracoA: ['terra'],
    resisteA: ['relampago', 'gelo'],
    efeitosAplicados: ['paralisia'],
    habilidades: [
      { aCada: 2, acoes: [{ nome: 'Maré Elétrica', efeito: { numeroGolpes: 2, percentualDano: 70 } }] },
      { aCada: 4, acoes: [{ nome: 'Rugido da Tempestade', efeito: { percentualDano: 130, statusForcadosNoAlvo: ['paralisia'] } }] },
      { aCada: 6, acoes: [{ nome: 'Mandíbula do Abismo', efeito: { percentualDano: 250, ignorarDefesaPercentual: 30, curaPercentualDanoCausado: 15 } }] },
    ],
    enfurecido: true,
    drops: ['escama-de-mare-eletrica', 'barbatana-das-ondas-eletricas', 'dente-de-abismo-marinho', 'olho-de-tempestade-submersa', 'coracao-do-leviata-sem-fundo', 'essencia-da-mare-primeira'],
  },
  {
    id: 'vhorgrim',
    nome: 'Vhorgrim, Titã do Monte Esquecido',
    estrela: 12,
    tipo: 'Titã de pedra',
    regiao: 'Fundo do Vazio',
    descricao:
      'Um monte inteiro que se levantou do chão do Vazio quando o último deus caiu em cima dele. Fala em tremores, pensa em eras e cada passo reescreve o mapa da câmara onde pisa.',
    categoriaCorporal: 'rochoso',
    elementoAtaque: 'terra',
    fracoA: ['vento'],
    resisteA: ['terra', 'fogo'],
    efeitosAplicados: ['paralisia'],
    perfil: 'blindado',
    habilidades: [
      { aCada: 3, acoes: [{ nome: 'Punho do Monte', efeito: { percentualDano: 190, ignorarDefesaPercentual: 45 } }] },
      { aCada: 4, acoes: [{ nome: 'Casca de Montanha', efeito: { percentualDano: 50, efeitosNoUsuario: [{ efeito: 'escudoTemporario', valorPercentual: 55, duracaoRodadas: 3 }] } }] },
      { aCada: 6, acoes: [{ nome: 'Tremor Ancestral', efeito: { numeroGolpes: 3, percentualDano: 80 } }] },
    ],
    drops: ['lasca-de-monte-esquecido', 'punho-de-rocha-ancestral', 'casco-de-montanha-viva', 'nucleo-do-primeiro-monte', 'coracao-do-tita-de-pedra', 'fragmento-do-alicerce-do-mundo'],
  },
  {
    id: 'nyxarael',
    nome: 'Nyxarael, Rainha dos Mil Véus Sem Rosto',
    estrela: 12,
    tipo: 'Rainha ilusionista',
    regiao: 'Fundo do Vazio',
    descricao:
      'Nunca mostra o mesmo rosto duas vezes, porque nunca teve um. Cada véu que veste é a lembrança de alguém que já se perdeu no Vazio, e quem ouve a voz dela acredita ver quem mais amou, até a lâmina chegar.',
    categoriaCorporal: 'amorfo',
    elementoAtaque: 'sombrio',
    fracoA: ['sagrado'],
    resisteA: ['sombrio'],
    efeitosAplicados: ['veneno'],
    perfil: 'agil',
    habilidades: [
      { aCada: 2, acoes: [{ nome: 'Mil Véus', efeito: { numeroGolpes: 3, percentualDano: 55 } }] },
      { aCada: 4, acoes: [{ nome: 'Rosto Emprestado', efeito: { percentualDano: 110, statusForcadosNoAlvo: ['veneno'] } }] },
      { aCada: 5, acoes: [{ nome: 'Véu de Ilusão', efeito: { percentualDano: 40, efeitosNoUsuario: [{ efeito: 'escudoTemporario', valorPercentual: 40, duracaoRodadas: 3 }] } }] },
    ],
    drops: ['fio-de-veu-sem-rosto', 'glandula-de-veneno-etereo', 'veu-das-mil-ilusoes', 'olho-sem-rosto', 'coracao-da-rainha-sem-rosto', 'alma-dos-mil-veus'],
  },
  {
    id: 'cryshanth',
    nome: 'Cryshanth, Wyrm da Geada Eterna',
    estrela: 12,
    tipo: 'Wyrm glacial',
    regiao: 'Fundo do Vazio',
    descricao:
      'Um dragão que dormiu tanto tempo que o gelo cresceu por dentro dele. Quando acorda, o ar vira cristal antes de alcançar os pulmões, e o hálito não queima: apenas para tudo o que é vivo.',
    categoriaCorporal: 'escamoso',
    elementoAtaque: 'gelo',
    fracoA: ['fogo'],
    resisteA: ['gelo', 'vento'],
    efeitosAplicados: ['congelamento'],
    habilidades: [
      { aCada: 3, acoes: [{ nome: 'Hálito de Geada', efeito: { percentualDano: 150, statusForcadosNoAlvo: ['congelamento'] } }] },
      { aCada: 4, acoes: [{ nome: 'Garras de Cristal', efeito: { numeroGolpes: 3, percentualDano: 65 } }] },
      { aCada: 6, acoes: [{ nome: 'Inverno Final', efeito: { percentualDano: 250, ignorarDefesaPercentual: 35 } }] },
    ],
    enfurecido: true,
    drops: ['escama-de-geada-eterna', 'presa-de-gelo-antigo', 'membrana-de-geada-viva', 'olho-de-gelo-eterno', 'coracao-do-wyrm-congelado', 'sopro-da-geada-primeira'],
  },
  {
    id: 'zhallurex',
    nome: 'Zhallurex, Aranha-Relógio do Tempo Partido',
    estrela: 12,
    tipo: 'Aranha temporal',
    regiao: 'Fundo do Vazio',
    descricao:
      'Uma teia de engrenagens e instantes quebrados, tecida por uma criatura que anda um segundo à frente de si mesma. Quem a enfrenta sente o golpe antes de ver o movimento, e adormece na pausa entre dois ticks.',
    categoriaCorporal: 'quitinoso',
    elementoAtaque: 'vento',
    fracoA: ['relampago'],
    resisteA: ['vento'],
    efeitosAplicados: ['sono'],
    perfil: 'agil',
    habilidades: [
      { aCada: 2, acoes: [{ nome: 'Tique Partido', efeito: { numeroGolpes: 4, percentualDano: 45 } }] },
      { aCada: 4, acoes: [{ nome: 'Pausa do Instante', efeito: { percentualDano: 100, statusComChanceNoAlvo: [{ status: 'sono', chanceExtraPercentual: 15 }] } }] },
      { aCada: 6, acoes: [{ nome: 'Hora Final', efeito: { percentualDano: 230, ignorarDefesaPercentual: 30 } }] },
    ],
    drops: ['fio-do-instante-partido', 'garra-de-relogio-quebrado', 'casulo-do-tempo-parado', 'nucleo-de-engrenagem-temporal', 'coracao-do-relogio-partido', 'essencia-do-instante-eterno'],
  },
  {
    id: 'morgaroth',
    nome: 'Morgaroth, Cão Infernal dos Portões Caídos',
    estrela: 12,
    tipo: 'Cão infernal',
    regiao: 'Fundo do Vazio',
    descricao:
      'Guardava os portões do céu e, quando eles caíram, continuou guardando as ruínas. Reconhece quem passou por ali pelo cheiro e persegue por toda a eternidade quem fugiu sem pagar a passagem.',
    categoriaCorporal: 'feral',
    elementoAtaque: 'fogo',
    elementoAlternado: 'sombrio',
    fracoA: ['gelo', 'sagrado'],
    resisteA: ['fogo', 'sombrio'],
    efeitosAplicados: ['sangramento'],
    habilidades: [
      { aCada: 2, acoes: [{ nome: 'Mordida do Portão', efeito: { numeroGolpes: 2, percentualDano: 75, statusForcadosNoAlvo: ['sangramento'] } }] },
      { aCada: 4, acoes: [{ nome: 'Uivo Infernal', efeito: { percentualDano: 140, ignorarDefesaPercentual: 20 } }] },
      { aCada: 6, acoes: [{ nome: 'Cobrança Eterna', efeito: { numeroGolpes: 3, percentualDano: 90, curaPercentualDanoCausado: 15 } }] },
    ],
    enfurecido: true,
    drops: ['pelagem-de-cinza-infernal', 'presa-de-portao-caido', 'brasa-dos-portoes-caidos', 'olho-do-cao-infernal', 'coracao-do-cao-dos-portoes', 'alma-do-portao-caido'],
  },
  {
    id: 'elythrael',
    nome: 'Elythrael, Arauto de Cristal do Coro Morto',
    estrela: 12,
    tipo: 'Arauto cristalino',
    regiao: 'Fundo do Vazio',
    descricao:
      'O regente de um coro que já não existe. Mil vozes presas em cristal cantam por ele o mesmo verso, e quem escuta até o fim enlouquece de beleza, sem nunca ter percebido o golpe.',
    categoriaCorporal: 'cristalino',
    elementoAtaque: 'sagrado',
    fracoA: ['sombrio'],
    resisteA: ['sagrado', 'gelo'],
    efeitosAplicados: ['loucura'],
    perfil: 'blindado',
    habilidades: [
      { aCada: 3, acoes: [{ nome: 'Verso Final', efeito: { percentualDano: 160, statusComChanceNoAlvo: [{ status: 'loucura', chanceExtraPercentual: 10 }] } }] },
      { aCada: 4, acoes: [{ nome: 'Parede de Cristal', efeito: { percentualDano: 50, efeitosNoUsuario: [{ efeito: 'escudoTemporario', valorPercentual: 50, duracaoRodadas: 3 }] } }] },
      { aCada: 5, acoes: [{ nome: 'Coro de Lâminas', efeito: { numeroGolpes: 4, percentualDano: 55 } }] },
    ],
    drops: ['pedra-de-coro-morto', 'pena-de-cristal-sagrado', 'cristal-das-vozes-perdidas', 'olho-do-arauto-de-cristal', 'coracao-do-arauto-de-cristal', 'eco-do-coro-final'],
  },
  {
    id: 'drazhkorath',
    nome: 'Drazhkorath, Dragão-Ruína do Último Sol',
    estrela: 12,
    tipo: 'Dragão-ruína',
    regiao: 'Fundo do Vazio',
    descricao:
      'O dragão que apagou o último sol e ainda carrega as cinzas dele nas asas. Onde passa, a luz some e o chão vira vidro. É o maior de todos os vivos do Vazio, e o mais cansado: luta como quem quer acabar logo.',
    categoriaCorporal: 'escamoso',
    elementoAtaque: 'fogo',
    elementoAlternado: 'vento',
    fracoA: ['gelo'],
    resisteA: ['fogo', 'vento'],
    efeitosAplicados: ['queimadura'],
    perfil: 'blindado',
    habilidades: [
      { aCada: 3, acoes: [{ nome: 'Asa de Cinzas', efeito: { numeroGolpes: 2, percentualDano: 90, statusForcadosNoAlvo: ['queimadura'] } }] },
      { aCada: 4, acoes: [{ nome: 'Sol Apagado', efeito: { percentualDano: 200, ignorarDefesaPercentual: 35 } }] },
      { aCada: 6, acoes: [{ nome: 'Fim dos Mundos', efeito: { percentualDano: 290, ignorarDefesaPercentual: 40 } }] },
    ],
    enfurecido: true,
    drops: ['escama-de-cinza-solar', 'chifre-de-ruina', 'asa-do-ultimo-sol', 'gema-do-fim-dos-mundos', 'coracao-do-dragao-ruina', 'essencia-do-ultimo-sol'],
  },
  {
    id: 'ozrakhael',
    nome: 'Ozrakhael, o Deus Caído do Último Céu',
    estrela: 12,
    chave: true,
    tipo: 'Deus caído',
    regiao: 'Fundo do Vazio',
    descricao:
      'O que sobrou do último dos deuses, depois que os outros caíram um a um. Veste um manto de cinzas e uma coroa de seis sóis apagados, e ainda julga: não o que fizeram, mas o que fariam. É o fundo do Vazio, e o primeiro sinal de que algo ainda mais velho espera abaixo.',
    categoriaCorporal: 'blindagemMedia',
    elementoAtaque: 'sagrado',
    elementoAlternado: 'sombrio',
    fracoA: ['sombrio'],
    resisteA: ['sagrado'],
    efeitosAplicados: ['podridaoEscarlate'],
    habilidades: [
      { aCada: 3, acoes: [{ nome: 'Julgamento Final', efeito: { percentualDano: 140, curaPercentualDanoCausado: 30 } }] },
      { aCada: 4, acoes: [{ nome: 'Coroa de Seis Sóis', efeito: { numeroGolpes: 4, percentualDano: 65 } }] },
      { aCada: 6, acoes: [{ nome: 'Queda dos Céus', efeito: { percentualDano: 260, ignorarDefesaPercentual: 40 } }] },
    ],
    enfurecido: true,
    drops: ['manto-de-cinzas-celestes', 'coroa-de-seis-sois-apagados', 'sopro-do-ultimo-ceu', 'olho-do-deus-caido', 'nucleo-do-deus-caido', 'essencia-do-ultimo-ceu'],
  },
];

/** Fraqueza que a subespécie ganha ao trocar de elemento (o oposto de cada elemento). */
const ELEMENTO_OPOSTO: Readonly<Record<Elemento, Elemento>> = {
  fogo: 'gelo',
  gelo: 'fogo',
  relampago: 'terra',
  terra: 'vento',
  vento: 'relampago',
  sagrado: 'sombrio',
  sombrio: 'sagrado',
};

/** Subespécie de elemento intensificado: +50% no dano dos golpes elementais (Yuri, 23/10/2026). */
export const DANO_DO_ELEMENTO_INTENSIFICADO = 50;

/**
 * Monta os dados de uma subespécie a partir do original: herda tipo, região, perfil, categoria corporal,
 * habilidades, Enfurecido e imunidades. Com elementos novos, resiste a eles e fica fraca aos opostos;
 * sem elemento novo, mantém as fraquezas e resistências do original. Nunca é monstro-chave.
 */
export function montarSubespecie(original: MonstroCacadaDados, s: SubespecieCacada): MonstroCacadaDados {
  const efeitos = [...(original.efeitosAplicados ?? [])];
  if (s.status && !efeitos.includes(s.status)) efeitos.push(s.status);
  const elementos = s.elementos ?? [];
  const elementoAtaque = elementos[0] ?? original.elementoAtaque;
  const fracoA =
    elementos.length > 0
      ? [...new Set(elementos.map((e) => ELEMENTO_OPOSTO[e]))].filter((e) => !elementos.includes(e))
      : original.fracoA;
  const resisteA = elementos.length > 0 ? [...elementos] : original.resisteA;
  return {
    id: s.id,
    nome: s.nome,
    estrela: s.estrela,
    varianteDe: original.id,
    subespecie: true,
    tipo: original.tipo,
    ...(original.regiao ? { regiao: original.regiao } : {}),
    descricao: s.descricao,
    categoriaCorporal: original.categoriaCorporal,
    ...(original.fraquezasProprias ? { fraquezasProprias: original.fraquezasProprias } : {}),
    ...(original.resistenciasProprias ? { resistenciasProprias: original.resistenciasProprias } : {}),
    ...(elementoAtaque ? { elementoAtaque } : {}),
    ...(elementos[1] ? { elementoAlternado: elementos[1] } : {}),
    ...(s.intensificado ? { danoElementalPercentual: DANO_DO_ELEMENTO_INTENSIFICADO } : {}),
    ...(s.enfurecidoLimiarPercentual ? { enfurecidoLimiarPercentual: s.enfurecidoLimiarPercentual } : {}),
    ...(fracoA && fracoA.length > 0 ? { fracoA } : {}),
    ...(resisteA && resisteA.length > 0 ? { resisteA } : {}),
    ...(efeitos.length > 0 ? { efeitosAplicados: efeitos } : {}),
    ...(original.perfil ? { perfil: original.perfil } : {}),
    ...(original.habilidades ? { habilidades: original.habilidades } : {}),
    ...(original.enfurecido ? { enfurecido: true } : {}),
    ...(original.imunidadesStatus ? { imunidadesStatus: original.imunidadesStatus } : {}),
    ...(s.forcaPercentual ? { forcaPercentual: s.forcaPercentual } : {}),
    ...(s.vitalidadePercentual ? { vitalidadePercentual: s.vitalidadePercentual } : {}),
    drops: [original.drops[0], ...s.drops],
  };
}

/** Os 98 monstros da Caçada: os 35 originais, as 43 subespécies, os 4 da 10★ (Primordiais do Abismo), os 4 da 11★ (Soberanos do Vazio) e os 12 da 12★ (os 4 Divinos Caídos e os 8 do endgame). */
export const MONSTROS_CACADA_DADOS: readonly MonstroCacadaDados[] = [
  ...MONSTROS_ORIGINAIS,
  ...MONSTROS_10_ESTRELAS,
  ...MONSTROS_11_ESTRELAS,
  ...MONSTROS_12_ESTRELAS,
  ...SUBESPECIES_CACADA.map((s) => {
    const original = MONSTROS_ORIGINAIS.find((m) => m.id === s.varianteDe);
    if (!original) throw new Error(`Subespécie sem original: ${s.id} (${s.varianteDe})`);
    return montarSubespecie(original, s);
  }),
];

/** Monta a definição de combate de um monstro da Caçada (vida, atributos, XP e ouro a partir da estrela e do perfil). */
export function montarMonstroCacada(d: MonstroCacadaDados): MonsterDefinition {
  const estrela = ESTRELAS_CACADA.find((e) => e.estrela === d.estrela);
  if (!estrela)
    throw new Error(`Estrela inválida no monstro ${d.id}: ${d.estrela}`);
  // O teto de 30 continua valendo para as estrelas do Grau I (o conteúdo que já existe não muda, como os chefes 9★ da Batalha Sangrenta);
  // as estrelas do Grau II (mínimo acima de 30) passam dele.
  const nivelBruto = estrela.nivelMinimo + (d.chave ? 1 : 0);
  const nivel = estrela.nivelMinimo > 30 ? nivelBruto : Math.min(30, nivelBruto);
  const p = pontosDeReferencia(nivel);
  const perfil = PERFIS[d.perfil ?? 'normal'];
  const multHp = d.chave ? MULT_CHAVE.hp : 1;
  const multForca = d.chave ? MULT_CHAVE.forca : 1;
  const categoria = categoriaDeEscala(d.perfil, d.chave === true);
  const porEstrela = ajusteDaEstrela(d.estrela, categoria);
  const atributos: Attributes = {
    vigor: Math.round(p * 0.2),
    sorte: 0,
    // Balanceamento 2.3: o ataque sobe pela escala do nível e da categoria (normal, difícil, boss)
    forca: Math.max(1, Math.round(escalarAtaque(Math.max(1, Math.round(p * perfil.forca * multForca * (1 + (d.forcaPercentual ?? 0) / 100))), nivel, categoria) * porEstrela.kf)),
    vitalidade: Math.round(p * perfil.vitalidade * (1 + (d.vitalidadePercentual ?? 0) / 100)),
    arcano: 0,
    inteligencia: 0,
    agilidade: Math.max(1, Math.round(p * perfil.agilidade)),
  };
  const modificadoresElementais: ModificadoresElementais = {};
  for (const e of d.fracoA ?? [])
    modificadoresElementais[e] = MODIFICADOR_FRAQUEZA;
  for (const e of d.resisteA ?? [])
    modificadoresElementais[e] = MODIFICADOR_RESISTENCIA_CACADA;
  return {
    id: d.id,
    nome: d.nome,
    nivel,
    hp: Math.max(1, Math.round(escalarVida(Math.round(p * perfil.hp * multHp), nivel, categoria) * porEstrela.kh)),
    chefe: d.chave === true,
    ...(d.perfil === 'blindado' ? { blindado: true } : {}),
    categoriaCorporal: d.categoriaCorporal,
    ...(d.fraquezasProprias ? { fraquezasProprias: d.fraquezasProprias } : {}),
    ...(d.resistenciasProprias
      ? { resistenciasProprias: d.resistenciasProprias }
      : {}),
    atributos,
    // XP curto: 5% da base de XP da Caçada (tabela antiga, separada da XP_TABLE) no nível mínimo da estrela (a trava contra farm entra ao premiar)
    xpConcedido: Math.max(
      1,
      Math.round(((XP_BASE_DA_CACADA[estrela.nivelMinimo] ?? 0) * (estrela.percentualXp ?? 5)) / 100),
    ),
    ouroConcedido: { min: 8 * nivel, max: 15 * nivel },
    modificadoresElementais,
    ...(d.elementoAtaque ? { elementoAtaque: d.elementoAtaque } : {}),
    ...(d.elementoAlternado ? { elementoAlternado: d.elementoAlternado } : {}),
    ...(d.danoElementalPercentual ? { danoElementalPercentual: d.danoElementalPercentual } : {}),
    ...(d.enfurecidoLimiarPercentual ? { enfurecidoLimiarPercentual: d.enfurecidoLimiarPercentual } : {}),
    ...(d.efeitosAplicados ? { efeitosAplicados: d.efeitosAplicados } : {}),
    ...(d.habilidades ? { habilidades: d.habilidades } : {}),
    ...(d.enfurecido ? { enfurecido: true } : {}),
    ...(d.imunidadesStatus ? { imunidadesStatus: d.imunidadesStatus } : {}),
  };
}

/** Monstros da Caçada prontos para o combate. Ficam fora de MONSTERS_MAP: só entram pela Caçada (estrela e nível validados). */
export const MONSTROS_CACADA: readonly MonsterDefinition[] =
  MONSTROS_CACADA_DADOS.map(montarMonstroCacada);

export const MONSTROS_CACADA_MAP: Readonly<Record<string, MonsterDefinition>> =
  mapaDeEntradas(MONSTROS_CACADA.map((m) => [m.id, m]));

export const DADOS_CACADA_MAP: Readonly<Record<string, MonstroCacadaDados>> =
  mapaDeEntradas(MONSTROS_CACADA_DADOS.map((m) => [m.id, m]));
