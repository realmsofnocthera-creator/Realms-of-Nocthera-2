import type { Elemento } from './elements';
import type { EfeitoStatus } from './statusEffects';
/**
 * Bônus de conjunto dos equipamentos Divinos do 12★ (Grau II), decididos pelo Yuri em 01/12/2026:
 * - só o Divino tem bônus de conjunto (o Mítico não);
 * - contam as 5 peças de armadura e a arma Divina do mesmo monstro (6 peças do mesmo conjunto; peças misturadas não contam);
 * - cada peça vale um nível de conjunto, e as passivas se desbloqueiam e se somam conforme a quantidade de peças (a primeira em 2 ou 3 peças, conforme o conjunto);
 * - a de 6 peças é a mais forte e é uma passiva única.
 * Os textos, os números e o degrau inicial de cada conjunto são PROPOSTA do Claude, a confirmar pelo Yuri. Só dados: o efeito no combate vem depois
 * (regra nova do motor, uma de cada vez, com o golden master regravado). Cada peça Divina também terá 1 encaixe de gema extra (sistema de gemas depois).
 */
/** O que a passiva faz de forma fixa (sem depender do ritmo da luta). As periódicas (a cada N rodadas ou golpes) ficam sem `fx` por enquanto. */
export interface EfeitoFixoDePassiva {
  /** Menos dano recebido destes elementos, em %. */
  resistencia?: { elementos: readonly Elemento[]; percentual: number };
  /** Uma segunda resistência (Kragmoor: fogo 15% e terra 10%). */
  resistenciaExtra?: { elementos: readonly Elemento[]; percentual: number };
  /** Mais dano destes elementos, em %. */
  danoElemental?: { elementos: readonly Elemento[]; percentual: number };
  /** Pontos somados à chance base de aplicar o status. */
  statusPontos?: { status: EfeitoStatus; pontos: number };
  agilidadePercentual?: number;
  mitigacaoPercentual?: number;
  /** +% de dano com o HP de quem ataca abaixo de 50%. */
  danoComPoucaVida?: number;
  /** % do dano causado que volta como HP. */
  rouboDeVida?: number;
}

/**
 * O que a passiva faz no ritmo da luta. O dano extra é calculado sobre o golpe médio que o personagem deu na rodada (ou nos golpes contados), sem defesa:
 * o motor não tem como "ignorar parte da defesa" de um golpe numa camada separada, então as passivas que diziam isso viraram golpes extras equivalentes.
 */
export interface EfeitoPeriodicoDePassiva {
  gatilho: { tipo: 'rodadas' | 'golpes'; cada: number } | { tipo: 'aoReceberGolpe'; chancePercentual: number };
  /** Golpes extras: cada um causa este % do golpe médio dado no período. */
  golpesExtras?: { quantidade: number; percentual: number };
  /** Sobreescudo ganho, em % do HP máximo (até o teto dele). */
  sobreescudoPercentualHp?: number;
  /** % do dano dos golpes extras que volta como HP. */
  curaPercentualDoDano?: number;
  /** Status aplicado no inimigo com esta chance. */
  statusNoAlvo?: { status: EfeitoStatus; chancePercentual: number };
  /** Ao receber um golpe: devolve o dano dele (como se tivesse sido evitado). */
  evitarGolpe?: boolean;
}

export interface PassivaDeConjunto {
  /** Quantas peças do mesmo conjunto precisam estar equipadas. */
  pecas: number;
  nome: string;
  efeito: string;
  /** Efeito fixo que o combate já aplica (ausente nas passivas periódicas, que entram depois). */
  fx?: EfeitoFixoDePassiva;
  /** Efeito periódico que o combate aplica no fim de cada rodada. */
  periodica?: EfeitoPeriodicoDePassiva;
}

export interface BonusDeConjunto {
  /** O id do conjunto de armadura Divino (`<monstro>-divino`). */
  conjuntoId: string;
  /** Monstro 12★ dono do conjunto (a arma Divina dele é a 6ª peça). */
  monstroId: string;
  /** 2 ou 3: quantas peças abrem a primeira passiva. */
  degrauInicial: 2 | 3;
  passivas: readonly PassivaDeConjunto[];
}

export const PECAS_DO_CONJUNTO_COMPLETO = 6;
/** Cada peça Divina (arma e armaduras) ganha este número de encaixes de gema extra. */
export const ENCAIXES_DE_GEMA_EXTRA_DIVINO = 1;

type Linha = readonly [nome: string, efeito: string, fx?: EfeitoFixoDePassiva, periodica?: EfeitoPeriodicoDePassiva];
function conjunto(monstroId: string, degrauInicial: 2 | 3, [a, b, c, d]: readonly [Linha, Linha, Linha, Linha]): BonusDeConjunto {
  const passivas: PassivaDeConjunto[] = [
    { pecas: degrauInicial, nome: a[0], efeito: a[1], ...(a[2] ? { fx: a[2] } : {}), ...(a[3] ? { periodica: a[3] } : {}) },
    { pecas: 4, nome: b[0], efeito: b[1], ...(b[2] ? { fx: b[2] } : {}), ...(b[3] ? { periodica: b[3] } : {}) },
    { pecas: 5, nome: c[0], efeito: c[1], ...(c[2] ? { fx: c[2] } : {}), ...(c[3] ? { periodica: c[3] } : {}) },
    { pecas: PECAS_DO_CONJUNTO_COMPLETO, nome: d[0], efeito: d[1], ...(d[2] ? { fx: d[2] } : {}), ...(d[3] ? { periodica: d[3] } : {}) },
  ];
  return { conjuntoId: `${monstroId}-divino`, monstroId, degrauInicial, passivas };
}

export const BONUS_DE_CONJUNTO: readonly BonusDeConjunto[] = [
  conjunto('seraphyel', 2, [
    ['Resistência Celeste', '+15% de resistência a fogo e a sagrado', { resistencia: { elementos: ['fogo', 'sagrado'], percentual: 15 } }],
    ['Chama Sagrada', '+10% de dano de fogo e +10 pontos na chance de Queimadura', { danoElemental: { elementos: ['fogo'], percentual: 10 }, statusPontos: { status: 'queimadura', pontos: 10 } }],
    ['Hino Penetrante', 'a cada 3 golpes dados, um golpe extra de 25% de dano', undefined, { gatilho: { tipo: 'golpes', cada: 3 }, golpesExtras: { quantidade: 1, percentual: 25 } }],
    ['Seis Asas', 'a cada 4 rodadas, um golpe extra de 60% de dano, alternando fogo e sagrado', undefined, { gatilho: { tipo: 'rodadas', cada: 4 }, golpesExtras: { quantidade: 1, percentual: 60 } }],
  ]),
  conjunto('kragmoor', 3, [
    ['Pele de Forja', '+15% de resistência a fogo e +10% a terra', { resistencia: { elementos: ['fogo'], percentual: 15 }, resistenciaExtra: { elementos: ['terra'], percentual: 10 } }],
    ['Brasa Viva', '+10% de dano de fogo e +10 pontos na chance de Sangramento', { danoElemental: { elementos: ['fogo'], percentual: 10 }, statusPontos: { status: 'sangramento', pontos: 10 } }],
    ['Carapaça Divina', 'ao receber um golpe, 10% de chance de ganhar Sobreescudo de 3% da Vida', undefined, { gatilho: { tipo: 'aoReceberGolpe', chancePercentual: 10 }, sobreescudoPercentualHp: 3 }],
    ['Forja dos Deuses', 'a cada 4 rodadas, Sobreescudo de 12% da Vida e um golpe extra de 30% de dano', undefined, { gatilho: { tipo: 'rodadas', cada: 4 }, sobreescudoPercentualHp: 12, golpesExtras: { quantidade: 1, percentual: 30 } }],
  ]),
  conjunto('ishvaleth', 3, [
    ['Véu Lunar', '+15% de resistência a sombrio e a gelo', { resistencia: { elementos: ['sombrio', 'gelo'], percentual: 15 } }],
    ['Olhar Cobrador', '+10% de dano sombrio e +10 pontos na chance de Maldição', { danoElemental: { elementos: ['sombrio'], percentual: 10 }, statusPontos: { status: 'maldicao', pontos: 10 } }],
    ['Cura da Profecia', 'recupera 5% do dano causado em HP', { rouboDeVida: 5 }],
    ['Luas Quebradas', 'a cada 5 rodadas, 4 golpes extras de 40% de dano e Sobreescudo de 8% da Vida', undefined, { gatilho: { tipo: 'rodadas', cada: 5 }, golpesExtras: { quantidade: 4, percentual: 40 }, sobreescudoPercentualHp: 8 }],
  ]),
  conjunto('thyrmakar', 2, [
    ['Escamas da Maré', '+15% de resistência a relâmpago e a gelo', { resistencia: { elementos: ['relampago', 'gelo'], percentual: 15 } }],
    ['Descarga Viva', '+10% de dano de relâmpago e +10 pontos na chance de Paralisia', { danoElemental: { elementos: ['relampago'], percentual: 10 }, statusPontos: { status: 'paralisia', pontos: 10 } }],
    ['Mordida Voraz', 'recupera 4% do dano causado em HP', { rouboDeVida: 4 }],
    ['Maré Sem Fundo', 'a cada 4 rodadas, 2 golpes extras de 70% de dano e Paralisia garantida', undefined, { gatilho: { tipo: 'rodadas', cada: 4 }, golpesExtras: { quantidade: 2, percentual: 70 }, statusNoAlvo: { status: 'paralisia', chancePercentual: 100 } }],
  ]),
  conjunto('vhorgrim', 3, [
    ['Pele de Rocha', '+15% de resistência a terra e a fogo', { resistencia: { elementos: ['terra', 'fogo'], percentual: 15 } }],
    ['Tremor', '+10% de dano de terra e +10 pontos na chance de Paralisia', { danoElemental: { elementos: ['terra'], percentual: 10 }, statusPontos: { status: 'paralisia', pontos: 10 } }],
    ['Casca de Montanha', '−5% de dano recebido', { mitigacaoPercentual: 5 }],
    ['Monte Esquecido', 'a cada 5 rodadas, um golpe extra de 60% de dano e Sobreescudo de 10% da Vida', undefined, { gatilho: { tipo: 'rodadas', cada: 5 }, golpesExtras: { quantidade: 1, percentual: 60 }, sobreescudoPercentualHp: 10 }],
  ]),
  conjunto('nyxarael', 2, [
    ['Véu Sombrio', '+15% de resistência a sombrio', { resistencia: { elementos: ['sombrio'], percentual: 15 } }],
    ['Rosto Emprestado', '+10% de dano sombrio e +10 pontos na chance de Veneno', { danoElemental: { elementos: ['sombrio'], percentual: 10 }, statusPontos: { status: 'veneno', pontos: 10 } }],
    ['Ilusão', '10% de chance de evitar um golpe recebido', undefined, { gatilho: { tipo: 'aoReceberGolpe', chancePercentual: 10 }, evitarGolpe: true }],
    ['Mil Véus', 'a cada 3 rodadas, 3 golpes extras de 45% de dano', undefined, { gatilho: { tipo: 'rodadas', cada: 3 }, golpesExtras: { quantidade: 3, percentual: 45 } }],
  ]),
  conjunto('cryshanth', 2, [
    ['Pele de Geada', '+15% de resistência a gelo e a vento', { resistencia: { elementos: ['gelo', 'vento'], percentual: 15 } }],
    ['Hálito Gélido', '+10% de dano de gelo e +10 pontos na chance de Congelamento', { danoElemental: { elementos: ['gelo'], percentual: 10 }, statusPontos: { status: 'congelamento', pontos: 10 } }],
    ['Garras de Cristal', 'a cada 4 golpes dados, 3 golpes extras de 40% de dano', undefined, { gatilho: { tipo: 'golpes', cada: 4 }, golpesExtras: { quantidade: 3, percentual: 40 } }],
    ['Inverno Final', 'a cada 5 rodadas, um golpe extra de 200% de dano e Congelamento garantido', undefined, { gatilho: { tipo: 'rodadas', cada: 5 }, golpesExtras: { quantidade: 1, percentual: 200 }, statusNoAlvo: { status: 'congelamento', chancePercentual: 100 } }],
  ]),
  conjunto('zhallurex', 2, [
    ['Passo Rápido', '+10% de Agilidade', { agilidadePercentual: 10 }],
    ['Pausa do Instante', '+10 pontos na chance de Sono e +10% de dano de vento', { danoElemental: { elementos: ['vento'], percentual: 10 }, statusPontos: { status: 'sono', pontos: 10 } }],
    ['Tique Partido', 'a cada 3 rodadas, um golpe extra de 40% de dano', undefined, { gatilho: { tipo: 'rodadas', cada: 3 }, golpesExtras: { quantidade: 1, percentual: 40 } }],
    ['Hora Final', 'a cada 6 rodadas, um golpe extra de 230% de dano com 25% de chance de Sono', undefined, { gatilho: { tipo: 'rodadas', cada: 6 }, golpesExtras: { quantidade: 1, percentual: 230 }, statusNoAlvo: { status: 'sono', chancePercentual: 25 } }],
  ]),
  conjunto('morgaroth', 2, [
    ['Pelagem Infernal', '+15% de resistência a fogo e a sombrio', { resistencia: { elementos: ['fogo', 'sombrio'], percentual: 15 } }],
    ['Mordida do Portão', '+10% de dano de fogo e de sombrio e +10 pontos na chance de Sangramento', { danoElemental: { elementos: ['fogo', 'sombrio'], percentual: 10 }, statusPontos: { status: 'sangramento', pontos: 10 } }],
    ['Uivo', '+10% de dano abaixo de 50% da vida', { danoComPoucaVida: 10 }],
    ['Cobrança Eterna', 'a cada 4 rodadas, 3 golpes extras de 60% de dano que recuperam 15% do dano causado', undefined, { gatilho: { tipo: 'rodadas', cada: 4 }, golpesExtras: { quantidade: 3, percentual: 60 }, curaPercentualDoDano: 15 }],
  ]),
  conjunto('elythrael', 3, [
    ['Cristal Sagrado', '+15% de resistência a sagrado e a gelo', { resistencia: { elementos: ['sagrado', 'gelo'], percentual: 15 } }],
    ['Verso Final', '+10% de dano sagrado e +10 pontos na chance de Loucura', { danoElemental: { elementos: ['sagrado'], percentual: 10 }, statusPontos: { status: 'loucura', pontos: 10 } }],
    ['Parede de Cristal', 'ao receber um golpe, 10% de chance de ganhar Sobreescudo de 4% da Vida', undefined, { gatilho: { tipo: 'aoReceberGolpe', chancePercentual: 10 }, sobreescudoPercentualHp: 4 }],
    ['Coro Final', 'a cada 5 rodadas, 4 golpes extras de 50% de dano e Sobreescudo de 10% da Vida', undefined, { gatilho: { tipo: 'rodadas', cada: 5 }, golpesExtras: { quantidade: 4, percentual: 50 }, sobreescudoPercentualHp: 10 }],
  ]),
  conjunto('drazhkorath', 3, [
    ['Escamas Solares', '+15% de resistência a fogo e a vento', { resistencia: { elementos: ['fogo', 'vento'], percentual: 15 } }],
    ['Cinzas do Sol', '+10% de dano de fogo e +10 pontos na chance de Queimadura', { danoElemental: { elementos: ['fogo'], percentual: 10 }, statusPontos: { status: 'queimadura', pontos: 10 } }],
    ['Ruína', 'a cada 3 golpes dados, um golpe extra de 30% de dano', undefined, { gatilho: { tipo: 'golpes', cada: 3 }, golpesExtras: { quantidade: 1, percentual: 30 } }],
    ['Fim dos Mundos', 'a cada 6 rodadas, um golpe extra de 280% de dano', undefined, { gatilho: { tipo: 'rodadas', cada: 6 }, golpesExtras: { quantidade: 1, percentual: 280 } }],
  ]),
  conjunto('ozrakhael', 3, [
    ['Manto de Cinzas', '+15% de resistência a sagrado e a sombrio', { resistencia: { elementos: ['sagrado', 'sombrio'], percentual: 15 } }],
    ['Julgamento', '+10% de dano sagrado e sombrio e +10 pontos na chance de Podridão Escarlate', { danoElemental: { elementos: ['sagrado', 'sombrio'], percentual: 10 }, statusPontos: { status: 'podridaoEscarlate', pontos: 10 } }],
    ['Coroa Apagada', 'recupera 5% do dano causado em HP', { rouboDeVida: 5 }],
    ['Queda dos Céus', 'a cada 6 rodadas, um golpe extra de 260% de dano que recupera 20% do dano causado', undefined, { gatilho: { tipo: 'rodadas', cada: 6 }, golpesExtras: { quantidade: 1, percentual: 260 }, curaPercentualDoDano: 20 }],
  ]),
];

export const BONUS_DE_CONJUNTO_MAP: Readonly<Record<string, BonusDeConjunto>> = Object.fromEntries(BONUS_DE_CONJUNTO.map((b) => [b.conjuntoId, b]));

/** As passivas ativas com esta quantidade de peças do mesmo conjunto (somam: com 4 valem também as de 2 ou 3). */
export function passivasAtivas(conjuntoId: string, pecasEquipadas: number): readonly PassivaDeConjunto[] {
  const b = BONUS_DE_CONJUNTO_MAP[conjuntoId];
  return b ? b.passivas.filter((p) => pecasEquipadas >= p.pecas) : [];
}

/** O id da passiva no motor (a ficha de combate o põe junto das habilidades de armadura, com nível 1). */
export const idDaPassiva = (conjuntoId: string, pecas: number) => `conjunto:${conjuntoId}:${pecas}`;

/** Todas as passivas com efeito fixo, pelo id do motor. */
export const PASSIVAS_COM_EFEITO_FIXO: Readonly<Record<string, EfeitoFixoDePassiva>> = Object.fromEntries(
  BONUS_DE_CONJUNTO.flatMap((b) => b.passivas.filter((p) => p.fx).map((p) => [idDaPassiva(b.conjuntoId, p.pecas), p.fx as EfeitoFixoDePassiva]))
);

/**
 * Quantas peças de cada conjunto Divino estão equipadas: as 5 de armadura (pelo `conjuntoId` delas) e a arma Divina do mesmo monstro (a 6ª).
 * Entra `conjuntoId` repetido uma vez por peça; peças de conjuntos diferentes não se misturam.
 */
export function contarPecasDeConjunto(conjuntosDasPecas: readonly string[], armaDivinaDoMonstro?: string): Record<string, number> {
  const total: Record<string, number> = {};
  for (const c of conjuntosDasPecas) if (BONUS_DE_CONJUNTO_MAP[c]) total[c] = (total[c] ?? 0) + 1;
  if (armaDivinaDoMonstro && BONUS_DE_CONJUNTO_MAP[`${armaDivinaDoMonstro}-divino`]) {
    const id = `${armaDivinaDoMonstro}-divino`;
    total[id] = (total[id] ?? 0) + 1;
  }
  return total;
}

/** Os ids de motor de todas as passivas ativas (de todos os conjuntos) com estas contagens de peças. */
export function passivasAtivasDoMotor(contagem: Readonly<Record<string, number>>): string[] {
  return Object.entries(contagem).flatMap(([conjuntoId, n]) => passivasAtivas(conjuntoId, n).map((p) => idDaPassiva(conjuntoId, p.pecas)));
}

/** Todas as passivas periódicas, pelo id do motor. */
export const PASSIVAS_PERIODICAS: Readonly<Record<string, EfeitoPeriodicoDePassiva>> = Object.fromEntries(
  BONUS_DE_CONJUNTO.flatMap((b) => b.passivas.filter((p) => p.periodica).map((p) => [idDaPassiva(b.conjuntoId, p.pecas), p.periodica as EfeitoPeriodicoDePassiva]))
);
