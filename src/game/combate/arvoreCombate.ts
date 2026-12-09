import type { ResultadoHabilidade } from './habilidades/tipos';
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
  /** O alvo tem alguma Marca (Marca da Condenação). */
  alvoMarcado?: boolean;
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
  if (e.alvoMarcado) total += valorDosGanchos(h, ['marcado-recebe-mais']);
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

// ---------------------------------------------------------------------------------------------------------------------
// Lote 3: durações (+1 rodada)

/** Rodadas a mais nos status que o personagem aplica (Sangramento da Investida, Queimadura, Sono do Torpor). */
export function duracaoExtraDoStatusDaArvore(h: HabilidadesArmaduraAtivas | undefined, status: string): number {
  if (status === 'sangramento') return valorDosGanchos(h, ['bar-sangramento-dura-mais']);
  if (status === 'queimadura') return valorDosGanchos(h, ['arq-queimadura-dura-mais', 'inq-queimadura-dura-mais']);
  if (status === 'sono') return valorDosGanchos(h, ['sab-sono-dura-mais']);
  return 0;
}

/** Soma 1 rodada à duração, se o efeito tiver uma (os buffs e debuffs usam `rodadas`; os defensivos, `duracaoRodadas`). */
const maisRodadas = <T extends object>(efeito: T, extra: number): T => {
  const e = efeito as Record<string, unknown>;
  if (typeof e.rodadas === 'number') return { ...efeito, rodadas: e.rodadas + extra };
  if (typeof e.duracaoRodadas === 'number') return { ...efeito, duracaoRodadas: e.duracaoRodadas + extra };
  return efeito;
};

/**
 * Os Modificadores de duração agem no resultado da habilidade, antes de o motor aplicar os efeitos: o Estandarte de Guerra,
 * a Muralha Inabalável, a Fúria do Colosso (a resistência), o Ímpeto do Desvario Final, o Sincronismo do Duelo Final,
 * a Agilidade dos Quatro Ventos, a Exaustão da Dança Solitária e a cura contínua da Graça Redentora.
 * Devolve o mesmo objeto se nenhum nó se aplica.
 */
function comDuracoesDaArvore(res: ResultadoHabilidade, h: HabilidadesArmaduraAtivas | undefined): ResultadoHabilidade {
  if (!h) return res;
  const tem = (id: string) => valorDosGanchos(h, [id]) > 0;
  const extra = (id: string) => (tem(id) ? valorDosGanchos(h, [id]) : 0);
  switch (res.nome) {
    case 'Estandarte de Guerra':
      return tem('estandarte-dura-mais') && res.buffs ? { ...res, buffs: res.buffs.map((b) => maisRodadas(b, extra('estandarte-dura-mais'))) } : res;
    case 'Muralha Inabalável':
      return tem('muralha-dura-mais') && res.efeitosNoUsuario ? { ...res, efeitosNoUsuario: res.efeitosNoUsuario.map((e) => maisRodadas(e, extra('muralha-dura-mais'))) } : res;
    case 'Fúria do Colosso':
      return tem('bar-furia-colosso-dura-mais') && res.efeitosNoUsuario
        ? { ...res, efeitosNoUsuario: res.efeitosNoUsuario.map((e) => (e.efeito.startsWith('resistencia') ? maisRodadas(e, extra('bar-furia-colosso-dura-mais')) : e)) }
        : res;
    case 'Desvario Final':
      return tem('bar-desvario-dura-mais') && res.impeto ? { ...res, impeto: { ...res.impeto, ataques: res.impeto.ataques + extra('bar-desvario-dura-mais') } } : res;
    case 'Duelo Final':
      return tem('due-sincronismo-mais') && res.buffs ? { ...res, buffs: res.buffs.map((b) => (b.tipo === 'sincronismo' ? maisRodadas(b, extra('due-sincronismo-mais')) : b)) } : res;
    case 'Quatro Ventos':
      return tem('ron-ventos-mais') && res.buffs
        ? { ...res, buffs: res.buffs.map((b) => (b.tipo === 'atributo' && b.atributo === 'agilidade' ? maisRodadas(b, extra('ron-ventos-mais')) : b)) }
        : res;
    case 'Dança da Lâmina Solitária':
      return tem('ron-exaustao-mais') && res.efeitosNoAlvo
        ? { ...res, efeitosNoAlvo: res.efeitosNoAlvo.map((d) => (d.tipo === 'exaustao' ? maisRodadas(d, extra('ron-exaustao-mais')) : d)) }
        : res;
    case 'Graça Redentora':
      return tem('sac-graca-dura-mais') && res.efeitosCura
        ? { ...res, efeitosCura: res.efeitosCura.map((c) => (c.efeito === 'curaContinua' ? maisRodadas(c, extra('sac-graca-dura-mais')) : c)) }
        : res;
    default:
      return res;
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Lote 4: chances de status e de efeito, golpes extras e ataques duplos

/** Sorteio de 0 a 100 do ataque (o `sorteioCritico` do turno com um índice próprio; sem ele, as chances não disparam). */
export type SorteioDaArvore = (indice: number) => number | undefined;

/** Índices do sorteio fora dos golpes reais (o 99 é do Sincronismo dos Quatro Ventos, o 12 de outro efeito). */
export const SORTEIO_ENFRAQUECE_DO_ESCUDO = 96;
export const SORTEIO_DISTRACAO_LONGA = 97;
export const SORTEIO_GOLPE_EXTRA = 98;

const sorteou = (sorteio: SorteioDaArvore | undefined, indice: number, chance: number): boolean => {
  if (chance <= 0 || !sorteio) return false;
  const v = sorteio(indice);
  return v !== undefined && v < chance;
};

const maisChanceNoStatus = (res: ResultadoHabilidade, status: string, extra: number): ResultadoHabilidade =>
  extra > 0 && res.statusComChanceNoAlvo
    ? { ...res, statusComChanceNoAlvo: res.statusComChanceNoAlvo.map((s) => (s.status === status ? { ...s, chanceExtraPercentual: (s.chanceExtraPercentual ?? 0) + extra } : s)) }
    : res;

/**
 * Chances das habilidades de subclasse: Congelamento da Lança de Gelo, Loucura do Eclipse da Mente, Sangramento do Golpe nas
 * Sombras (pontos a mais na chance do status), Sincronismo dos Quatro Ventos, o Enfraquecimento do Golpe de Escudo e a
 * Distração longa da Finta (sorteados no ataque).
 */
function comChancesDaArvore(res: ResultadoHabilidade, h: HabilidadesArmaduraAtivas | undefined, sorteio?: SorteioDaArvore): ResultadoHabilidade {
  if (!h) return res;
  const v = (id: string) => valorDosGanchos(h, [id]);
  switch (res.nome) {
    case 'Lança de Gelo':
      return maisChanceNoStatus(res, 'congelamento', v('sab-congela-mais'));
    case 'Eclipse da Mente':
      return maisChanceNoStatus(res, 'loucura', v('sab-loucura-mais'));
    case 'Golpe nas Sombras':
      return maisChanceNoStatus(res, 'sangramento', v('ban-sangramento-mais'));
    case 'Quatro Ventos':
      return v('ron-sincronismo-mais') > 0 && res.buffsComChance
        ? { ...res, buffsComChance: res.buffsComChance.map((b) => (b.buff.tipo === 'sincronismo' ? { ...b, chancePercentual: Math.min(100, b.chancePercentual + v('ron-sincronismo-mais')) } : b)) }
        : res;
    case 'Estocada Furtiva':
      return v('ban-ponto-fraco-mais') > 0 && res.efeitosNoAlvo
        ? { ...res, efeitosNoAlvo: res.efeitosNoAlvo.map((d) => (d.tipo === 'pontoFraco' ? { ...d, percentual: d.percentual + v('ban-ponto-fraco-mais') } : d)) }
        : res;
    case 'Lâmina Desembainhada':
      return v('ken-desembainhada-foco-mais') > 0 && res.foco ? { ...res, foco: { ignorarDefesaPercentual: res.foco.ignorarDefesaPercentual + v('ken-desembainhada-foco-mais') } } : res;
    case 'Fogo Sagrado':
      return v('inq-fogo-enfraquece-mais') > 0 && res.efeitosNoAlvo
        ? { ...res, efeitosNoAlvo: res.efeitosNoAlvo.map((d) => (d.tipo === 'enfraquecimento' ? { ...d, percentual: d.percentual + v('inq-fogo-enfraquece-mais') } : d)) }
        : res;
    case 'Golpe de Escudo':
      return sorteou(sorteio, SORTEIO_ENFRAQUECE_DO_ESCUDO, v('golpe-escudo-enfraquece'))
        ? { ...res, efeitosNoAlvo: [...(res.efeitosNoAlvo ?? []), { tipo: 'enfraquecimento', percentual: 10, rodadas: 2 }] }
        : res;
    case 'Finta':
      return sorteou(sorteio, SORTEIO_DISTRACAO_LONGA, v('due-distracao-mais')) && res.efeitosNoAlvo
        ? { ...res, efeitosNoAlvo: res.efeitosNoAlvo.map((d) => (d.tipo === 'distracao' ? { ...d, acoes: d.acoes + 1 } : d)) }
        : res;
    default:
      return res;
  }
}

/** Duração (Lote 3) e chances (Lote 4) das habilidades de subclasse, num passo só para o motor. */
export function comModificadoresDaArvore(res: ResultadoHabilidade, h: HabilidadesArmaduraAtivas | undefined, sorteio?: SorteioDaArvore): ResultadoHabilidade {
  return comDefesaECuraDaArvore(comChancesDaArvore(comDuracoesDaArvore(res, h), h, sorteio), h);
}

/**
 * Golpe a mais da habilidade, como fração do dano de um golpe dela (0 = nenhum): a Finta (20% de chance de um golpe inteiro),
 * a Dança da Lâmina Solitária (quarto golpe de 55%) e a Rajada de Golpes do Bandido (terceiro golpe de 50%).
 */
export function golpeExtraDaArvore(h: HabilidadesArmaduraAtivas | undefined, habilidade: string, sorteio?: SorteioDaArvore): number {
  if (!h) return 0;
  switch (habilidade) {
    case 'Finta':
      return sorteou(sorteio, SORTEIO_GOLPE_EXTRA, valorDosGanchos(h, ['due-golpe-extra'])) ? 1 : 0;
    case 'Dança da Lâmina Solitária':
      return valorDosGanchos(h, ['ron-danca-quarto-golpe']) / 100;
    case 'Rajada de Golpes':
      return valorDosGanchos(h, ['ban-rajada-terceiro-golpe']) / 100;
    default:
      return 0;
  }
}

/** A Faísca Arcana e a Luz Sagrada têm uma chance de atacar duas vezes (uma ação a mais, como a Aceleração). */
export function ataqueDuploDaArvore(h: HabilidadesArmaduraAtivas | undefined, habilidade: string, sorteio?: SorteioDaArvore): boolean {
  if (!h) return false;
  if (habilidade === 'Faísca Arcana') return sorteou(sorteio, SORTEIO_GOLPE_EXTRA, valorDosGanchos(h, ['feit-faisca-dupla']));
  if (habilidade === 'Luz Sagrada') return sorteou(sorteio, SORTEIO_GOLPE_EXTRA, valorDosGanchos(h, ['prof-luz-dupla']));
  return false;
}

/** Status com chance que o ataque base ganha: o Cataclismo Arcano pode congelar (pontos a mais na chance do status). */
export function statusExtraDaArvore(h: HabilidadesArmaduraAtivas | undefined, habilidade: string): { status: 'congelamento'; chanceExtraPercentual: number }[] {
  const v = habilidade === 'Cataclismo Arcano' ? valorDosGanchos(h, ['sab-cataclismo-congela']) : 0;
  return v > 0 ? [{ status: 'congelamento', chanceExtraPercentual: v }] : [];
}

// ---------------------------------------------------------------------------------------------------------------------
// Lote 5: gatilhos a cada 6, limites de cargas e dano por carga

/** O que a Árvore muda nos contadores das classes (os padrões do jogo: gatilho a cada 7, 3 cargas, 5% por carga). */
export interface AjustesDaArvore {
  /** A cada quantos ataques básicos dispara a Ultimate (7, ou 6 com o nó). */
  limiarDaUltimate: number;
  /** A cada quantos ataques básicos dispara a Especial (3; só as runas de gatilho mudam). */
  limiarDaEspecial: number;
  /** Cargas a mais no limite da passiva II (Acúmulo Arcano, Sede de Sangue, Fé Inabalável, Foco Absoluto). */
  cargasExtras: number;
  /** Pontos de dano a mais por carga do Foco Absoluto do Samurai. */
  danoExtraPorCarga: number;
  /** Força a mais da Fúria Selvagem do Bárbaro (+3 base). */
  forcaExtraDaFuria: number;
  /** Cura a mais (em % do HP máximo) da Bênção Divina e do Milagre Divino do Profeta. */
  curaExtraDaBencao: number;
  curaExtraDoMilagre: number;
  /** Pontos de eficácia de cura a mais por carga da Fé Inabalável. */
  eficaciaExtraPorCarga: number;
  /** A Bênção Divina também causa esse % do dano mágico (0 = não causa dano). */
  danoDaBencao: number;
}

const GATILHOS_A_CADA_6 = ['juramento-gatilho-curto', 'feit-cataclismo-cada-6', 'ban-danca-cada-6', 'prof-milagre-cada-6', 'sam-vazio-cada-6'] as const;
const CARGAS_EXTRAS = ['feit-acumulo-mais-carga', 'ban-sede-mais-carga', 'sac-fe-mais-carga', 'ken-foco-mais-carga'] as const;

export const AJUSTES_PADRAO_DA_ARVORE: AjustesDaArvore = { limiarDaUltimate: 7, limiarDaEspecial: 3, cargasExtras: 0, danoExtraPorCarga: 0, forcaExtraDaFuria: 0, curaExtraDaBencao: 0, curaExtraDoMilagre: 0, eficaciaExtraPorCarga: 0, danoDaBencao: 0 };

export function ajustesDaArvore(h: HabilidadesArmaduraAtivas | undefined): AjustesDaArvore {
  if (!h) return AJUSTES_PADRAO_DA_ARVORE;
  return {
    limiarDaUltimate: valorDosGanchos(h, GATILHOS_A_CADA_6) > 0 ? 6 : 7,
    limiarDaEspecial: 3,
    cargasExtras: valorDosGanchos(h, CARGAS_EXTRAS),
    danoExtraPorCarga: valorDosGanchos(h, ['sam-foco-mais-dano']),
    forcaExtraDaFuria: valorDosGanchos(h, ['bar-furia-forca-mais']),
    curaExtraDaBencao: valorDosGanchos(h, ['sac-bencao-mais']),
    curaExtraDoMilagre: valorDosGanchos(h, ['sac-milagre-mais']),
    eficaciaExtraPorCarga: valorDosGanchos(h, ['prof-fe-cura-mais']),
    danoDaBencao: valorDosGanchos(h, ['prof-bencao-dano']),
  };
}

/** Voz Alta: o Juramento do Guardião que ativa a cada 6 ataques tem −15% de efeito (multiplicador dos valores dele). */
export function fatorDoJuramentoDaArvore(h: HabilidadesArmaduraAtivas | undefined): number {
  return valorDosGanchos(h, ['juramento-gatilho-curto']) > 0 ? 0.85 : 1;
}

// ---------------------------------------------------------------------------------------------------------------------
// Lote 6: defesa, cura e Sobreescudo

/** Passivas das subclasses que reduzem mais o dano recebido: Casca de Pedra e Postura de Duelo (físico), Sabedoria Arcana (mágico). */
export function reducaoDaPassivaDaArvore(h: HabilidadesArmaduraAtivas | undefined, ehDanoFisico: boolean): number {
  return ehDanoFisico ? valorDosGanchos(h, ['bar-casca-reduz-mais', 'due-postura-mais']) : valorDosGanchos(h, ['sab-sabedoria-reduz-mais']);
}

const maisCuraNaLimpeza = (res: ResultadoHabilidade, extra: number): ResultadoHabilidade =>
  extra > 0 && res.efeitosCura ? { ...res, efeitosCura: res.efeitosCura.map((c) => (c.efeito === 'limpeza' ? { ...c, percentualHpMax: c.percentualHpMax + extra } : c)) } : res;

/**
 * Curas e proteções das habilidades de subclasse: o Impacto Sísmico (cura e Escudo Temporário maiores), o Golpe Esmagador e o
 * Julgamento Final (cura pelo dano causado), a Prece de Cura (cura da limpeza) e a Sentença (dano extra contra Sombrio).
 */
function comDefesaECuraDaArvore(res: ResultadoHabilidade, h: HabilidadesArmaduraAtivas | undefined): ResultadoHabilidade {
  if (!h) return res;
  const v = (id: string) => valorDosGanchos(h, [id]);
  switch (res.nome) {
    case 'Impacto Sísmico': {
      let r = res;
      if (v('bar-impacto-cura-mais') > 0) r = { ...r, curaPercentualHpMax: r.curaPercentualHpMax + v('bar-impacto-cura-mais') };
      if (v('bar-impacto-escudo-maior') > 0 && r.efeitosNoUsuario)
        r = { ...r, efeitosNoUsuario: r.efeitosNoUsuario.map((e) => (e.efeito === 'escudoTemporario' ? { ...e, valorPercentual: e.valorPercentual * (1 + v('bar-impacto-escudo-maior') / 100) } : e)) };
      return r;
    }
    case 'Golpe Esmagador':
      return v('bar-golpe-esmagador-cura-mais') > 0 ? { ...res, curaPercentualDanoCausado: res.curaPercentualDanoCausado + v('bar-golpe-esmagador-cura-mais') } : res;
    case 'Julgamento Final':
      return v('inq-julgamento-cura-mais') > 0 ? { ...res, curaPercentualDanoCausado: res.curaPercentualDanoCausado + v('inq-julgamento-cura-mais') } : res;
    case 'Prece de Cura':
      return maisCuraNaLimpeza(res, v('sac-prece-cura-mais'));
    case 'Sentença':
      return v('inq-sentenca-sombrio-mais') > 0 && res.bonusContraElementoAlvo
        ? { ...res, bonusContraElementoAlvo: { ...res.bonusContraElementoAlvo, percentual: res.bonusContraElementoAlvo.percentual + v('inq-sentenca-sombrio-mais') } }
        : res;
    default:
      return res;
  }
}

/** Percentual a mais que o Juramento do Guardião devolve de dano (30% + o nó). */
export const retaliacaoExtraDoJuramentoDaArvore = (h: HabilidadesArmaduraAtivas | undefined): number => valorDosGanchos(h, ['juramento-devolve-mais']);

// ---------------------------------------------------------------------------------------------------------------------
// Lote 7: Pedras angulares (1× por luta, ao cair abaixo de 30% de HP)

/** O que uma Pedra angular faz: o `valor` do nó é o número principal (dano, redução, cura ou devolução), o resto vem desta tabela. */
interface EfeitoDaPedra {
  rodadas: number;
  dano?: number;
  reducao?: number;
  rouboDeVida?: number;
  devolve?: number;
  critico?: number;
  /** Fração de um golpe a mais no Corte Relâmpago (Ronin). */
  golpeExtra?: number;
  curaHp?: number;
  limpeza?: boolean;
  inimigoPerdeAcao?: boolean;
  queimaduraGarantida?: boolean;
  cataclismoNaHora?: boolean;
  iaijutsuNaHora?: boolean;
}

export const PEDRAS_DA_ARVORE: Readonly<Record<string, EfeitoDaPedra>> = {
  'pedra-estandarte': { rodadas: 3, dano: 20, reducao: 10 },
  'pedra-escudo': { rodadas: 2, reducao: 20 },
  'pedra-juramento': { rodadas: 3, devolve: 25, curaHp: 10 },
  'bar-pedra-furia': { rodadas: 3, dano: 25, rouboDeVida: 10 },
  'bar-pedra-colosso': { rodadas: 3, reducao: 20, curaHp: 8 },
  'bar-pedra-rugido': { rodadas: 3, dano: 20, reducao: 10, curaHp: 8 },
  'arq-pedra-supernova': { rodadas: 3, dano: 25, queimaduraGarantida: true },
  'sab-pedra-eclipse': { rodadas: 2, reducao: 15, inimigoPerdeAcao: true },
  'feit-pedra-conjuncao': { rodadas: 3, reducao: 10, cataclismoNaHora: true },
  'ban-pedra-sombra': { rodadas: 3, dano: 25, critico: 15 },
  'due-pedra-duelo': { rodadas: 2, dano: 20, inimigoPerdeAcao: true },
  'ban-pedra-ladrao': { rodadas: 3, dano: 20, rouboDeVida: 10 },
  'sac-pedra-ressurreicao': { rodadas: 0, curaHp: 20, limpeza: true },
  'inq-pedra-julgamento': { rodadas: 3, dano: 25, queimaduraGarantida: true },
  'prof-pedra-milagre': { rodadas: 3, dano: 15, curaHp: 15 },
  'ken-pedra-lamina': { rodadas: 3, dano: 25, critico: 15 },
  'ron-pedra-vento': { rodadas: 3, dano: 20, golpeExtra: 0.55 },
  'sam-pedra-honra': { rodadas: 3, dano: 20, reducao: 10, iaijutsuNaHora: true },
};

/** Os efeitos que seguem valendo depois que a Pedra disparou. */
export interface PedraAtiva {
  /** Última rodada em que ainda vale. */
  ate: number;
  dano: number;
  reducao: number;
  rouboDeVida: number;
  devolve: number;
  critico: number;
  golpeExtra: number;
}

/** O estado da Pedra na luta (nunca persistido). */
export interface EstadoDaPedra {
  usada?: boolean;
  ativa?: PedraAtiva;
  limpezaPendente?: boolean;
  queimaduraGarantida?: boolean;
}

export interface DisparoDaPedra {
  curaPercentualHp: number;
  inimigoPerdeAcao: boolean;
  cataclismoNaHora: boolean;
  iaijutsuNaHora: boolean;
}

/** Limiar de HP das Pedras: abaixo de 30% do máximo. */
export const LIMIAR_DE_HP_DA_PEDRA = 30;

export const temPedraDaArvore = (h: HabilidadesArmaduraAtivas | undefined): boolean => !!h && Object.keys(PEDRAS_DA_ARVORE).some((id) => (h[PREFIXO_DO_GANCHO_DA_ARVORE_NO_MOTOR + id] ?? 0) > 0);

/**
 * Dispara as Pedras do personagem se o HP caiu abaixo de 30% e elas ainda não dispararam (1× por luta). Muda o estado e devolve o que
 * o motor precisa aplicar na hora (cura, o inimigo perder a ação, o próximo Cataclismo ou Iaijutsu); null se nada disparou.
 */
export function dispararPedrasDaArvore(h: HabilidadesArmaduraAtivas | undefined, estado: EstadoDaPedra, hp: number, hpMax: number, rodada: number): DisparoDaPedra | null {
  if (!h || estado.usada || !abaixo(hp, hpMax, LIMIAR_DE_HP_DA_PEDRA) || hp <= 0) return null;
  const donas = Object.entries(PEDRAS_DA_ARVORE).filter(([id]) => (h[PREFIXO_DO_GANCHO_DA_ARVORE_NO_MOTOR + id] ?? 0) > 0);
  if (donas.length === 0) return null;
  estado.usada = true;
  const ativa: PedraAtiva = { ate: rodada, dano: 0, reducao: 0, rouboDeVida: 0, devolve: 0, critico: 0, golpeExtra: 0 };
  const disparo: DisparoDaPedra = { curaPercentualHp: 0, inimigoPerdeAcao: false, cataclismoNaHora: false, iaijutsuNaHora: false };
  for (const [, e] of donas) {
    if (e.rodadas > 0) ativa.ate = Math.max(ativa.ate, rodada + e.rodadas);
    ativa.dano += e.dano ?? 0;
    ativa.reducao += e.reducao ?? 0;
    ativa.rouboDeVida += e.rouboDeVida ?? 0;
    ativa.devolve += e.devolve ?? 0;
    ativa.critico += e.critico ?? 0;
    ativa.golpeExtra = Math.max(ativa.golpeExtra, e.golpeExtra ?? 0);
    disparo.curaPercentualHp += e.curaHp ?? 0;
    disparo.inimigoPerdeAcao ||= e.inimigoPerdeAcao === true;
    disparo.cataclismoNaHora ||= e.cataclismoNaHora === true;
    disparo.iaijutsuNaHora ||= e.iaijutsuNaHora === true;
    if (e.limpeza) estado.limpezaPendente = true;
    if (e.queimaduraGarantida) estado.queimaduraGarantida = true;
  }
  estado.ativa = ativa;
  return disparo;
}

/** Os efeitos da Pedra que ainda valem nesta rodada (ou null). */
export const pedraAtivaEm = (estado: EstadoDaPedra | undefined, rodada: number): PedraAtiva | null => (estado?.ativa && rodada <= estado.ativa.ate ? estado.ativa : null);
