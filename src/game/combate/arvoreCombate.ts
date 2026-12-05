import type { HabilidadesArmaduraAtivas } from './habilidadesArmaduraCombate';

/**
 * Ganchos da Árvore dos Caminhos no combate (Grau II, Fase C3). O motor lê o mesmo mapa das habilidades de armadura:
 * cada gancho dos nós abertos entra como `arvore:<id>` com o número do nó (soma). As funções abaixo são puras e cada lote
 * de ganchos fica numa seção. Os ids vêm de `src/rules/arvoreDosCaminhos.ts` e `src/rules/arvoreOutrasClasses.ts`.
 */

export const PREFIXO_DO_GANCHO_DA_ARVORE_NO_MOTOR = 'arvore:';

/** Soma do valor dos ganchos pedidos (0 se nenhum está ativo). */
export function valorDosGanchos(h: HabilidadesArmaduraAtivas | undefined, ids: readonly string[]): number {
  if (!h) return 0;
  let total = 0;
  for (const id of ids) total += h[PREFIXO_DO_GANCHO_DA_ARVORE_NO_MOTOR + id] ?? 0;
  return total;
}

const abaixo = (hp: number, hpMax: number, limitePercentual: number) => hpMax > 0 && hp * 100 < hpMax * limitePercentual;
const acima = (hp: number, hpMax: number, limitePercentual: number) => hpMax > 0 && hp * 100 > hpMax * limitePercentual;

// ---------------------------------------------------------------------------------------------------------------------
// Lote 1: condicionais (dano, redução de dano e cura por rodada)

const DANO_COM_HP_ALTO = ['cond-hp-alto-dano', 'arq-cond-hp-alto-dano', 'feit-cond-hp-alto-dano', 'due-cond-hp-alto-dano', 'prof-cond-hp-alto-dano', 'ron-cond-hp-alto-dano', 'sam-cond-hp-alto-dano'] as const;
const DANO_COM_HP_BAIXO = ['bar-cond-hp-baixo-dano', 'bar-cond-hp-baixo-dano-hibrido'] as const;
const DANO_COM_HP_MUITO_BAIXO = ['bar-cond-hp-muito-baixo-dano'] as const;
const DANO_NAS_RODADAS_INICIAIS = ['cond-rodadas-iniciais-dano', 'ban-cond-rodadas-iniciais-dano', 'ken-cond-rodadas-iniciais-dano'] as const;
const DANO_COM_SOBREESCUDO = ['cond-sobreescudo-dano'] as const;
const DANO_EM_ALVO_SOB_STATUS = ['sab-cond-alvo-sob-status-dano', 'inq-cond-alvo-sob-status-dano', 'ban-cond-alvo-sob-status-dano'] as const;
const REDUCAO_COM_SOBREESCUDO = ['cond-sobreescudo-reducao', 'bar-cond-sobreescudo-reducao'] as const;
/** Com o HP abaixo de 50% o híbrido do Bárbaro também recebe 5% a menos de dano. */
const REDUCAO_COM_HP_BAIXO_FIXA = { ids: ['bar-cond-hp-baixo-dano-hibrido'], percentual: 5 } as const;
const CURA_COM_HP_BAIXO = ['cond-hp-baixo-cura', 'bar-cond-hp-baixo-cura', 'sac-cond-hp-baixo-cura'] as const;

/** Rodadas em que valem os nós "nas 3 primeiras rodadas da luta". */
export const RODADAS_INICIAIS_DA_ARVORE = 3;

export interface EstadoDoGolpeDaArvore {
  rodada: number;
  /** Nome da habilidade usada no golpe (como o motor a chama: 'Fúria Selvagem', 'Carga Esmagadora'...). */
  habilidade?: string;
  tipoDeAcao?: 'basico' | 'especial' | 'ultimate';
  hpAlvo?: number;
  hpMaxAlvo?: number;
  hpAtacante?: number;
  hpMaxAtacante?: number;
  atacanteComSobreescudo?: boolean;
  /** O alvo está sob algum status negativo (veneno, queimadura, controle...). */
  alvoSobStatus?: boolean;
}

/** % de dano a mais dos nós condicionais (entra no mesmo grupo das gemas). */
export function bonusDanoDaArvore(h: HabilidadesArmaduraAtivas | undefined, e: EstadoDoGolpeDaArvore): number {
  if (!h) return 0;
  const hp = e.hpAtacante ?? 0;
  const hpMax = e.hpMaxAtacante ?? 0;
  let total = 0;
  if (acima(hp, hpMax, 70)) total += valorDosGanchos(h, DANO_COM_HP_ALTO);
  if (abaixo(hp, hpMax, 50)) total += valorDosGanchos(h, DANO_COM_HP_BAIXO);
  if (abaixo(hp, hpMax, 25)) total += valorDosGanchos(h, DANO_COM_HP_MUITO_BAIXO);
  if (e.rodada <= RODADAS_INICIAIS_DA_ARVORE) total += valorDosGanchos(h, DANO_NAS_RODADAS_INICIAIS);
  if (e.atacanteComSobreescudo) total += valorDosGanchos(h, DANO_COM_SOBREESCUDO);
  if (e.alvoSobStatus) total += valorDosGanchos(h, DANO_EM_ALVO_SOB_STATUS);
  total += bonusDanoDosModificadores(h, e);
  return total;
}

export interface EstadoDoGolpeRecebidoDaArvore {
  hp: number;
  hpMax: number;
  comSobreescudo: boolean;
}

/** % a menos de dano recebido dos nós condicionais (soma com as outras reduções, teto de 80% da regra 1.2.2). */
export function reducaoRecebidaDaArvore(h: HabilidadesArmaduraAtivas | undefined, e: EstadoDoGolpeRecebidoDaArvore): number {
  if (!h) return 0;
  let total = 0;
  if (e.comSobreescudo) total += valorDosGanchos(h, REDUCAO_COM_SOBREESCUDO);
  if (abaixo(e.hp, e.hpMax, 50) && valorDosGanchos(h, REDUCAO_COM_HP_BAIXO_FIXA.ids) > 0) total += REDUCAO_COM_HP_BAIXO_FIXA.percentual;
  return total;
}

/** % do HP máximo que os nós recuperam por rodada (com o HP abaixo de 30%). */
export function curaPorRodadaDaArvore(h: HabilidadesArmaduraAtivas | undefined, hp: number, hpMax: number): number {
  return abaixo(hp, hpMax, 30) ? valorDosGanchos(h, CURA_COM_HP_BAIXO) : 0;
}

// ---------------------------------------------------------------------------------------------------------------------
// Lote 2: Modificadores de dano e de defesa ignorada por habilidade

/**
 * Modificadores que dão % de dano a uma habilidade (ou mais defesa ignorada). `fator` converte o número do nó no efeito:
 * 1 quando o texto já diz a %, e uma fração quando o texto fala de outra coisa (ex.: 450% → 500% de dano vale ×0,2222).
 */
interface ModificadorDeHabilidade {
  id: string;
  habilidades: readonly string[];
  fator?: number;
}

const DANO_POR_HABILIDADE: readonly ModificadorDeHabilidade[] = [
  { id: 'bar-ira-mais-forte', habilidades: ['Ira do Bárbaro'] },
  { id: 'bar-furia-selvagem-dano', habilidades: ['Fúria Selvagem'] },
  { id: 'arq-tempestade-mais', habilidades: ['Tempestade de Raios'] },
  { id: 'feit-explosao-mais', habilidades: ['Explosão Arcana'] },
  { id: 'arq-cataclismo-mais', habilidades: ['Cataclismo Arcano'], fator: 0.25 }, // 400% → 450%: +50 pontos = +12,5%
  { id: 'ban-rajada-mais', habilidades: ['Rajada de Golpes'] },
  { id: 'due-estocada-mais', habilidades: ['Estocada Dupla'] },
  { id: 'sam-iaijutsu-mais', habilidades: ['Iaijutsu'] },
  { id: 'ken-vazio-mais', habilidades: ['Corte do Vazio'], fator: 2 / 9 }, // 450% → 500%: +50 pontos = +11,1%
  { id: 'ron-corte-mais', habilidades: ['Corte Relâmpago'] },
];

const PENETRACAO_POR_HABILIDADE: readonly ModificadorDeHabilidade[] = [
  { id: 'carga-ignora-defesa', habilidades: ['Carga Esmagadora'] },
  { id: 'bar-investida-ignora-defesa', habilidades: ['Investida Sangrenta'] },
  { id: 'arq-meteoro-ignora-mais', habilidades: ['Meteoro'] },
  { id: 'arq-explosao-ignora-mais', habilidades: ['Explosão Arcana'] },
  { id: 'ban-execucao-ignora-mais', habilidades: ['Execução Silenciosa'] },
  { id: 'ban-danca-ignora-mais', habilidades: ['Dança das Lâminas'], fator: 0.5 }, // 5% → 10% por golpe: +5 pontos
  { id: 'ban-sede-ignora', habilidades: ['Rajada de Golpes', 'Dança das Lâminas'] },
  { id: 'ken-iaijutsu-ignora-mais', habilidades: ['Iaijutsu'] },
];

const somaPorHabilidade = (h: HabilidadesArmaduraAtivas, lista: readonly ModificadorDeHabilidade[], habilidade: string | undefined): number => {
  if (!habilidade) return 0;
  let total = 0;
  for (const m of lista) if (m.habilidades.includes(habilidade)) total += valorDosGanchos(h, [m.id]) * (m.fator ?? 1);
  return total;
};

/** Dano a mais dos Modificadores (e dos nós de passiva) no golpe. */
function bonusDanoDosModificadores(h: HabilidadesArmaduraAtivas, e: EstadoDoGolpeDaArvore): number {
  let total = somaPorHabilidade(h, DANO_POR_HABILIDADE, e.habilidade);
  const alvoFraco = abaixo(e.hpAlvo ?? 0, e.hpMaxAlvo ?? 0, 30);
  if (e.tipoDeAcao === 'especial' && alvoFraco) total += valorDosGanchos(h, ['especial-contra-fraco']);
  if (e.habilidade === 'Corte Decisivo' && alvoFraco) total += valorDosGanchos(h, ['ken-decisivo-mais']);
  // Passivas: Instinto de Sobrevivência (HP abaixo de 50%), Fluxo Arcano (sempre) e Olhar Julgador (alvo com status negativo)
  if (abaixo(e.hpAtacante ?? 0, e.hpMaxAtacante ?? 0, 50)) total += valorDosGanchos(h, ['bar-instinto-maior']);
  total += valorDosGanchos(h, ['feit-fluxo-mais']);
  if (e.alvoSobStatus) total += valorDosGanchos(h, ['inq-olhar-mais']);
  return total;
}

/** % da defesa do alvo que o golpe ignora a mais por causa dos Modificadores (soma com a Penetração das gemas). */
export function penetracaoDaArvore(h: HabilidadesArmaduraAtivas | undefined, habilidade: string | undefined): number {
  return h ? somaPorHabilidade(h, PENETRACAO_POR_HABILIDADE, habilidade) : 0;
}
