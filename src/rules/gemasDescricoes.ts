import { HABILIDADES_ARMADURA_MAP } from '@/rules/habilidadesArmadura';
import { BONUS_DE_GEMA_MAP, type UnidadeDoBonus } from '@/rules/gemas';

/**
 * Os textos das gemas na tela: o efeito de cada nível das 30 gemas de assinatura (números do `docs/GEMAS_E_HABILIDADES_EXCLUSIVAS.md`,
 * os mesmos que o motor aplica em `combate/gemasCombate.ts`) e a escrita de um bônus secundário com a unidade dele.
 */

/** `{v}` vira o número do nível (nível 1, 2 e 3 em `v`). */
interface TextoDeNivel {
  texto: string;
  v: readonly [string, string, string];
}

const t = (texto: string, a: string, b: string, c: string): TextoDeNivel => ({ texto, v: [a, b, c] });

export const EFEITO_DAS_GEMAS_DE_ASSINATURA: Readonly<Record<string, TextoDeNivel>> = {
  'gema-couraca-abissal': t('Sobreescudo máximo +{v}%', '10', '20', '30'),
  'gema-pele-de-obsidiana': t('Recebe {v}% a menos de dano físico (no nível 3, devolve 5% dele)', '3', '6', '10'),
  'gema-garra-rasgante': t('Seus golpes críticos têm {v}% de chance de aplicar Sangramento', '20', '35', '50'),
  'gema-veneno-abissal': t('O Veneno que você aplica causa +{v}% de dano', '15', '30', '45'),
  'gema-brasa-voraz': t('A Queimadura que você aplica causa +{v}% de dano (do nível 2, dura +1 rodada)', '10', '20', '30'),
  'gema-mordida-congelante': t('+{v}% de chance (relativa) de Congelar', '10', '20', '30'),
  'gema-veu-das-sombras': t('O 1º golpe que você recebe na luta cai {v}%', '25', '40', '60'),
  'gema-coracao-de-magma': t('Abaixo de 40% de HP, cura {v}% do máximo (1 vez por luta)', '6', '9', '12'),
  'gema-olhar-do-abismo': t('+{v}% de dano contra monstros de 10★ a 12★', '3', '6', '10'),
  'gema-seiva-vital': t('Ao quebrar o Sobreescudo do alvo, cura {v}% do HP máximo', '3', '5', '8'),
  'gema-casca-viva': t('Ao receber um golpe que tira 15% ou mais do HP, ganha Sobreescudo de {v}%', '4', '7', '10'),
  'gema-raiz-profunda': t('Imune a Sono, Paralisia e Congelamento nas {v} primeiras rodadas', '1', '2', '3'),
  'gema-floresta-eterna': t('Regenera {v}% do HP máximo por rodada', '0,5', '1', '1,5'),
  'gema-pressa-fatal': t('+{v}% de dano nas 4 primeiras rodadas', '4', '8', '12'),
  'gema-ritmo-furioso': t('+1% de dano por golpe seguido, até +{v}%', '5', '8', '12'),
  'gema-golpe-de-misericordia': t('+{v}% de dano contra alvo abaixo de 25% de HP', '10', '20', '30'),
  'gema-sede-de-velocidade': t('+{v}% de Agilidade', '3', '6', '10'),
  'gema-concentracao-total': t('A Habilidade Especial causa +{v}% de dano', '8', '15', '25'),
  'gema-derradeiro': t('A Ultimate causa +{v}% de dano', '8', '15', '25'),
  'gema-mestre-das-rodadas': t('Cada rodada sem sofrer dano soma +{v}% de mitigação (até 3 vezes)', '1', '2', '3'),
  'gema-memoria-perfeita': t('O contador da Especial começa com 1 ataque já contado ({v})', 'nível 1', 'também o da Ultimate', 'e a Especial com 2'),
  'gema-quebra-barreira': t('+{v}% de dano contra alvo com Sobreescudo', '10', '20', '35'),
  'gema-janela-de-ouro': t('+{v}% de dano contra alvo sem Sobreescudo', '8', '15', '25'),
  'gema-ruptura-elemental': t('Golpes contra a fraqueza do alvo causam +{v}%', '6', '12', '20'),
  'gema-marca-do-apocalipse': t('O 1º golpe aplica Enfraquecimento de {v}% do dano do alvo por 3 rodadas', '5', '8', '12'),
  'gema-prisma-elemental': t('Dano elemental +{v}%', '2', '4', '6'),
  'gema-escudo-prismatico': t('Recebe {v}% a menos de dano elemental', '2', '4', '6'),
  'gema-eco-elemental': t('Golpes elementais têm {v}% de chance de repetir 50% do dano', '5', '10', '15'),
  'gema-fenda-estavel': t('+10% de chance de aplicar status; nível 2 e 3: duram +{v} rodada(s)', '0', '1', '2'),
  'gema-dimensao-propria': t('A recarga da habilidade racial cai {v} rodada(s)', '1', '2', '3'),
};

/** O efeito de uma habilidade principal no nível dado (1 a 3): o texto das gemas de assinatura ou o da habilidade de armadura. */
export function efeitoDaHabilidadeDeGema(id: string, nivel: number): string {
  const n = Math.max(1, Math.min(3, nivel));
  const assinatura = EFEITO_DAS_GEMAS_DE_ASSINATURA[id];
  if (assinatura) return assinatura.texto.replace('{v}', assinatura.v[n - 1]);
  const armadura = HABILIDADES_ARMADURA_MAP[id];
  return armadura?.niveis[Math.min(n, armadura.nivelMaximo)] ?? '';
}

const formatar = (valor: number): string => (Math.round(valor * 100) / 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 });

/** "+3,5%" ou "+40" ou "+0,6 rodada", conforme a unidade do bônus. */
export function valorDoBonusEscrito(unidade: UnidadeDoBonus, valor: number): string {
  const v = formatar(valor);
  switch (unidade) {
    case 'pontos':
      return `+${v}`;
    case 'pontosPercentuais':
      return `+${v} pts`;
    case 'rodadas':
      return `+${v} rodada${valor === 1 ? '' : 's'}`;
    case 'chance':
    case 'percentual':
    case 'percentualDoHp':
      return `+${v}%`;
  }
}

/** A linha de um bônus secundário, como "Dano final +1,5%". */
export function linhaDoBonus(bonusId: string, valor: number): string {
  const def = BONUS_DE_GEMA_MAP[bonusId];
  return def ? `${def.nome} ${valorDoBonusEscrito(def.unidade, valor)}` : bonusId;
}
