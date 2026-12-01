/**
 * Bônus de conjunto dos equipamentos Divinos do 12★ (Grau II), decididos pelo Yuri em 01/12/2026:
 * - só o Divino tem bônus de conjunto (o Mítico não);
 * - contam as 5 peças de armadura e a arma Divina do mesmo monstro (6 peças do mesmo conjunto; peças misturadas não contam);
 * - cada peça vale um nível de conjunto, e as passivas se desbloqueiam e se somam conforme a quantidade de peças (a primeira em 2 ou 3 peças, conforme o conjunto);
 * - a de 6 peças é a mais forte e é uma passiva única.
 * Os textos, os números e o degrau inicial de cada conjunto são PROPOSTA do Claude, a confirmar pelo Yuri. Só dados: o efeito no combate vem depois
 * (regra nova do motor, uma de cada vez, com o golden master regravado). Cada peça Divina também terá 1 encaixe de gema extra (sistema de gemas depois).
 */
export interface PassivaDeConjunto {
  /** Quantas peças do mesmo conjunto precisam estar equipadas. */
  pecas: number;
  nome: string;
  efeito: string;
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

type Linha = readonly [nome: string, efeito: string];
function conjunto(monstroId: string, degrauInicial: 2 | 3, [a, b, c, d]: readonly [Linha, Linha, Linha, Linha]): BonusDeConjunto {
  const passivas: PassivaDeConjunto[] = [
    { pecas: degrauInicial, nome: a[0], efeito: a[1] },
    { pecas: 4, nome: b[0], efeito: b[1] },
    { pecas: 5, nome: c[0], efeito: c[1] },
    { pecas: PECAS_DO_CONJUNTO_COMPLETO, nome: d[0], efeito: d[1] },
  ];
  return { conjuntoId: `${monstroId}-divino`, monstroId, degrauInicial, passivas };
}

export const BONUS_DE_CONJUNTO: readonly BonusDeConjunto[] = [
  conjunto('seraphyel', 2, [
    ['Resistência Celeste', '+15% de resistência a fogo e a sagrado'],
    ['Chama Sagrada', '+10% de dano de fogo e +10 pontos na chance de Queimadura'],
    ['Hino Penetrante', 'a cada 3 golpes dados, o próximo ignora 15% da defesa'],
    ['Seis Asas', 'a cada 4 rodadas, um golpe extra de 60% de dano, alternando fogo e sagrado'],
  ]),
  conjunto('kragmoor', 3, [
    ['Pele de Forja', '+15% de resistência a fogo e +10% a terra'],
    ['Brasa Viva', '+10% de dano de fogo e +10 pontos na chance de Sangramento'],
    ['Carapaça Divina', 'ao receber um golpe, 10% de chance de ganhar Sobreescudo de 3% da Vida'],
    ['Forja dos Deuses', 'a cada 4 rodadas, Sobreescudo de 12% da Vida e o próximo golpe causa +30% de dano'],
  ]),
  conjunto('ishvaleth', 3, [
    ['Véu Lunar', '+15% de resistência a sombrio e a gelo'],
    ['Olhar Cobrador', '+10% de dano sombrio e +10 pontos na chance de Maldição'],
    ['Cura da Profecia', 'recupera 5% do dano causado em HP'],
    ['Luas Quebradas', 'a cada 5 rodadas, 4 golpes de 40% de dano e Sobreescudo de 8% da Vida'],
  ]),
  conjunto('thyrmakar', 2, [
    ['Escamas da Maré', '+15% de resistência a relâmpago e a gelo'],
    ['Descarga Viva', '+10% de dano de relâmpago e +10 pontos na chance de Paralisia'],
    ['Mordida Voraz', 'recupera 4% do dano causado em HP'],
    ['Maré Sem Fundo', 'a cada 4 rodadas, um golpe duplo de 70% de dano que causa Paralisia garantida'],
  ]),
  conjunto('vhorgrim', 3, [
    ['Pele de Rocha', '+15% de resistência a terra e a fogo'],
    ['Tremor', '+10% de dano de terra e +10 pontos na chance de Paralisia'],
    ['Casca de Montanha', '−5% de dano recebido'],
    ['Monte Esquecido', 'a cada 5 rodadas, o próximo golpe ignora 45% da defesa e o personagem ganha Sobreescudo de 10% da Vida'],
  ]),
  conjunto('nyxarael', 2, [
    ['Véu Sombrio', '+15% de resistência a sombrio'],
    ['Rosto Emprestado', '+10% de dano sombrio e +10 pontos na chance de Veneno'],
    ['Ilusão', '10% de chance de evitar um golpe recebido'],
    ['Mil Véus', 'a cada 3 rodadas, 3 golpes de 45% de dano e 20% de chance de evitar o próximo golpe recebido'],
  ]),
  conjunto('cryshanth', 2, [
    ['Pele de Geada', '+15% de resistência a gelo e a vento'],
    ['Hálito Gélido', '+10% de dano de gelo e +10 pontos na chance de Congelamento'],
    ['Garras de Cristal', 'a cada 4 golpes dados, 3 golpes de 40% de dano'],
    ['Inverno Final', 'a cada 5 rodadas, um golpe de 200% de dano que ignora 30% da defesa e causa Congelamento'],
  ]),
  conjunto('zhallurex', 2, [
    ['Passo Rápido', '+10% de Agilidade'],
    ['Pausa do Instante', '+10 pontos na chance de Sono e +10% de dano de vento'],
    ['Tique Partido', 'a cada 3 rodadas, um golpe extra de 40% de dano'],
    ['Hora Final', 'a cada 6 rodadas, um golpe de 230% de dano com 25% de chance de Sono'],
  ]),
  conjunto('morgaroth', 2, [
    ['Pelagem Infernal', '+15% de resistência a fogo e a sombrio'],
    ['Mordida do Portão', '+10% de dano de fogo e de sombrio e +10 pontos na chance de Sangramento'],
    ['Uivo', '+10% de dano abaixo de 50% da vida'],
    ['Cobrança Eterna', 'a cada 4 rodadas, 3 golpes de 60% de dano que recuperam 15% do dano causado'],
  ]),
  conjunto('elythrael', 3, [
    ['Cristal Sagrado', '+15% de resistência a sagrado e a gelo'],
    ['Verso Final', '+10% de dano sagrado e +10 pontos na chance de Loucura'],
    ['Parede de Cristal', 'ao receber um golpe, 10% de chance de ganhar Sobreescudo de 4% da Vida'],
    ['Coro Final', 'a cada 5 rodadas, 4 lâminas de 50% de dano e Sobreescudo de 10% da Vida'],
  ]),
  conjunto('drazhkorath', 3, [
    ['Escamas Solares', '+15% de resistência a fogo e a vento'],
    ['Cinzas do Sol', '+10% de dano de fogo e +10 pontos na chance de Queimadura'],
    ['Ruína', 'a cada 3 golpes dados, o próximo ignora 20% da defesa'],
    ['Fim dos Mundos', 'a cada 6 rodadas, um golpe de 280% de dano que ignora 40% da defesa'],
  ]),
  conjunto('ozrakhael', 3, [
    ['Manto de Cinzas', '+15% de resistência a sagrado e a sombrio'],
    ['Julgamento', '+10% de dano sagrado e sombrio e +10 pontos na chance de Podridão Escarlate'],
    ['Coroa Apagada', 'recupera 5% do dano causado em HP'],
    ['Queda dos Céus', 'a cada 6 rodadas, um golpe de 260% de dano que ignora 40% da defesa e recupera 20% do dano causado'],
  ]),
];

export const BONUS_DE_CONJUNTO_MAP: Readonly<Record<string, BonusDeConjunto>> = Object.fromEntries(BONUS_DE_CONJUNTO.map((b) => [b.conjuntoId, b]));

/** As passivas ativas com esta quantidade de peças do mesmo conjunto (somam: com 4 valem também as de 2 ou 3). */
export function passivasAtivas(conjuntoId: string, pecasEquipadas: number): readonly PassivaDeConjunto[] {
  const b = BONUS_DE_CONJUNTO_MAP[conjuntoId];
  return b ? b.passivas.filter((p) => pecasEquipadas >= p.pecas) : [];
}
