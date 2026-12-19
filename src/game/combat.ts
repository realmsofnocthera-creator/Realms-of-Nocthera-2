import { Attributes } from '@/rules/attributes';
import { getClassById } from '@/rules/classes';
import { GAME_CONFIG } from '@/rules/config';
import { Elemento, ModificadoresElementais } from '@/rules/elements';
import { defDoMonstro, MonsterDefinition } from '@/rules/monsters';
import { DADOS_CACADA_MAP } from '@/rules/cacada';
import { getRaceById } from '@/rules/races';
import {
  EFEITOS_STATUS,
  EfeitoStatus,
  QUANTIDADE_REMOCAO_BENCAO_DIVINA,
} from '@/rules/statusEffects';
import {
  aplicarMultiplicadorElemental,
  calcularMultiplicadorElemental,
  combinarModificadores,
  obterModificadoresRaciais,
  obterTextoReacaoElemental,
  ReacaoElemental,
} from './elements';
import {
  calcularDanoEfeito,
  EfeitoAtivo,
  EventoEfeito,
  processarTickEfeitos,
  removerEfeitos,
  sorteioStatus,
  tentarAplicarEfeito,
} from './statusEffects';
import {
  aplicarDano,
  aplicarDisciplinaDoGuerreiro,
  aplicarFluxoArcano,
  aplicarGracaDivina,
  aplicarMuralhaDeFerro,
  aplicarPassosRapidos,
  aplicarResistenciaBarbara,
  bonusPassivaPermanenteDanoPercentual,
  calcularAgilidadeEfetiva,
  calcularDefesaFisica,
  calcularHpMax,
  calcularSobreescudoMax,
  calcularChanceCritico,
  OpcoesCalculoStatus,
} from './index';
import {
  aplicarBonusContraSobreescudo,
  calcularDanoComBonusSomados,
  limitarReducaoDanoPercentual,
  calcularMitigacaoFisicaEfetiva,
  calcularMitigacaoMagicaEfetiva,
  reduzirDanoPercentual,
} from './combate/efeitos';
import { calcularInstintoSobrevivencia } from './combate/passivasClasse';
import { chanceDeAtaqueExtraPorAgilidade } from './combate/ataqueExtra';
import { estadoInicialDasPassivas, resolverPassivasPeriodicas, temPassivasPeriodicas, type EstadoDasPassivas } from './combate/passivasPeriodicas';
import { fatorDeDanoDaClasse } from '@/rules/ajusteDeClasses';
import { LadoCombate, multiplicadorCritico, sorteioCritico } from './combate/critico';
import { sobreescudoInicialDoMonstro } from './combate/sobreescudoMonstro';
import { elementoDaArmaNaRodada, EquipamentoCombate } from './combate/equipamentoCombate';
import {
  adicoesDeStatus,
  bonusChanceStatusRelativa,
  bonusCriticoDeArmadura,
  bonusDanoDeArmadura,
  bonusDanoElementalDeArmadura,
  bonusDanoQueimaduraDeArmadura,
  bonusDanoVariosGolpesDeArmadura,
  bonusBloqueioDeArmadura,
  bonusEspancadorDeArmadura,
  ladraoDeVigorDeArmadura,
  ressuscitarDisparaDeArmadura,
  bateriaDeArmadura,
  auraGelidaProntaDeArmadura,
  danoRefletidoDeArmadura,
  chanceSangramentoRefletidoDeArmadura,
  rouboDeVidaDeArmadura,
  multiplicadorCriticoDeArmadura,
  curaPorCriticoDeArmadura,
  regeneracaoPorRodadaDeArmadura,
  surtoDeVigorDeArmadura,
  polimentoProtetorDeArmadura,
  reducaoPrimeiroGolpeDeArmadura,
  bencaoDivinaDeArmadura,
  bonusCuraDeArmadura,
  bonusMitigacaoDeArmadura,
  chanceExtraRelativaEmPontos,
  reducaoChanceStatusDeArmadura,
  reducaoDanoStatusDeArmadura,
  reducaoDuracaoStatusDeArmadura,
  EstadoGolpeArmadura,
} from './combate/habilidadesArmaduraCombate';
import { reacaoDoCorpo } from './combate/corpo';
import {
  bonusDanoDeGemas,
  CONTADORES_DA_CLASSE,
  contadoresIniciaisDeGemas,
  bonusDanoDeStatusDeGemas,
  chanceDeRodadaExtraNoStatusDeGemas,
  chanceSangramentoNoCriticoDeGemas,
  duracaoExtraDoStatusDeGemas,
  chanceDeIgnorarPrimeiroGolpeDeGemas,
  chanceDeRepetirGolpeDeGemas,
  coracaoDeMagmaDeGemas,
  criticoComReducaoDeGemas,
  curaAoQuebrarSobreescudoDeGemas,
  marcaDoApocalipseDeGemas,
  penetracaoDeGemas,
  recargaRacialComGemas,
  chanceDeContadorInicialDeGemas,
  iniciativaDeGemas,
  curaAoVencerDeGemas,
  reducaoDeDanoCriticoDeGemas,
  reducaoRecebidaDeGemas,
  sobreescudoAoSofrerGolpeForteDeGemas,
} from './combate/gemasCombate';
import { dispararPedrasDaArvore, EstadoDaPedra, pedraAtivaEm, reducaoDaPassivaDaArvore, retaliacaoExtraDoJuramentoDaArvore, valorDosGanchos, AjustesDaArvore, AJUSTES_PADRAO_DA_ARVORE, ajustesDaArvore, fatorDoJuramentoDaArvore, ataqueDuploDaArvore, comModificadoresDaArvore, golpeExtraDaArvore, penetracaoDaArvore, statusExtraDaArvore } from './combate/arvoreCombate';
import { acaoDaRunaNoGolpe, ajustesComRunas, bonusDanoDasRunas, CUSTO_DAS_RUNAS, curaDaUltimateDaRuna, custoDoAniquilar, ecoDaRuna, gritoDaRuna, penetracaoDasRunas, purgaDaRuna, quebraDoEscudoDaRuna, reverberacaoDaRuna, RODADAS_DO_GRITO, rouboDeVidaDasRunas, sobreescudoDasRunas, statusDasRunas, temRunaNoMotor, runasQueMexeramNoDano } from './combate/runasCombate';
import { aplicarBonusElemental } from './combate/bonusElemento';
import { decidirDesfecho } from './combate/desfecho';
import { aplicarEfeitoControle, estaImuneAoStatus, imunidadesDeChefe } from './combate/efeitosControle';
import {
  AcontecimentoDaLuta,
  bonusDosGatilhos,
  consumirGolpeDosGatilhos,
  dispararGatilhos,
  EstadoGatilhosEmblema,
  novoEstadoGatilhos,
} from './combate/gatilhosEmblema';
import {
  bonusCriticoCondicionalDeEmblemas,
  bonusDanoCondicionalDeEmblemas,
  bonusElementalCondicionalDeEmblemas,
  ContextoEmblema,
  duracaoComBonus,
  fatorDanoCriticoDeEmblemas,
  ignorarDefesaDeEmblemas,
} from './combate/emblemasCombate';
import {
  EstadoDeLuta,
  adicionarMarcas,
  condicoesDoAlvo,
  registrarEstadoDeLuta,
} from './combate/bonusStatusAlvo';
import { obterResistenciasRaciais, reducaoChanceStatusRacial } from './resistenciasRaciais';
import {
  CategoriaCorporal,
  NOMES_TIPO_GOLPE,
  SubtipoFisico,
  TipoGolpe,
  modificadoresElementaisDaCategoria,
} from '@/rules/corposMonstros';
import {
  EfeitoDefensivoAtivo,
  TipoEfeitoDefensivo,
  adicionarEfeitoDefensivo,
  avancarRodadaEfeitosDefensivos,
  calcularDanoRedirecionado,
  consumirAbsorcaoMagica,
  estaImortal,
  gastarEscudoTemporario,
  percentualRedirecionamento,
  reducaoDanoRecebidoPorEfeitos,
} from './combate/efeitosDefensivos';
import {
  CuraContinuaAtiva,
  RessurreicaoParcialEstado,
  TipoEfeitoCura,
  aplicarCuras,
  processarCuraContinua,
  tentarRessurreicaoParcial,
} from './combate/efeitosCura';
import {
  BuffAtivo,
  adicionarBuffs,
  aplicarBuffsAosAtributos,
  avancarBuffs,
  bonusDanoDosBuffs,
  bonusDefesaDosBuffs,
  MULTIPLICADOR_AGILIDADE_DUPLO_PADRAO,
  multiplicadorAgilidadeParaDuplo,
} from './combate/efeitosBuffs';
import {
  AplicacaoDebuff,
  DebuffAtivo,
  agilidadeComExaustao,
  avancarDebuffs,
  adicionarDebuffs,
  bonusDanoDosDebuffs,
  acordarDaParalisia,
  consumirIncapacitacao,
  consumirPontoFraco,
  incapacitacaoAtiva,
  removerLentidaoDeOrigem,
  TipoIncapacitacao,
  fatorCuraPercentual,
  percentualPontoFraco,
  reducaoDefesaDosDebuffs,
  reducaoDefesaPorPressao,
} from './combate/efeitosDebuffs';
import {
  definicaoRacialDeAtaque,
  obterHabilidadeRacial,
  racialDeveDisparar,
} from './combate/racial';
import { HabilidadesEquipadas } from '@/rules/habilidadesEquipadas';
import type { AcaoMonstro, HabilidadeMonstro, PassivasMonstro } from '@/rules/monsters';
import {
  atualizarMecanicaNoFimDaRodada,
  iniciarMecanica,
  bonusDanoContraAMecanica,
  bonusDanoDaMecanica,
  criarEstadoMecanica,
  EstadoMecanicaChefe,
  escolherAcaoMecanica,
} from './combate/mecanicasChefe';
import {
  ContextoHabilidade,
  ResultadoHabilidade,
  separarPassivasDanoDaClasse,
  obterHabilidade,
  habilidadeLiberadaPorTier,
  obterModificadoresPassivaSubclasse,
  obterSlotAcionado,
  resolverDanoHabilidade,
} from './combate/habilidades';
import {
  bonusHabilidadePorAscensao,
  escalarPorNivelHabilidade,
  NiveisHabilidade,
} from '@/rules/progressaoHabilidade';

/**
 * Bônus (%) do nível da habilidade da classe que disparou neste ataque (Ascensão, 2.2.1):
 * a primeira é o ataque básico, a segunda a habilidade especial e a terceira o ultimate.
 */
function bonusDoNivelDaAcionada(
  bonusNivel: Partial<NiveisHabilidade> | undefined,
  acionada: string,
  basico: string,
  especial: string,
  ultimate: string
): number {
  if (!bonusNivel) return 0;
  if (acionada === ultimate) return bonusNivel.ultimate ?? 0;
  if (acionada === especial) return bonusNivel.habilidadeEspecial ?? 0;
  if (acionada === basico) return bonusNivel.ataqueBasico ?? 0;
  return 0;
}

/**
 * Habilidade de monstro (Caçada): conta os ataques de cada habilidade e devolve a ação que dispara neste
 * ataque. Se duas ficarem prontas juntas, vai a mais rara (maior N); a outra dispara no próximo ataque.
 * Com várias ações, elas se alternam a cada disparo.
 */
function escolherAcaoMonstro(c: Combatente): AcaoMonstro | undefined {
  const habilidades = c.habilidadesMonstro;
  if (!habilidades || habilidades.length === 0) return undefined;
  const contadores = habilidades.map((_, k) => (c.contadoresHabilidadeMonstro?.[k] ?? 0) + 1);
  const alternancia = habilidades.map((_, k) => c.alternanciaHabilidadeMonstro?.[k] ?? 0);
  let escolhida = -1;
  habilidades.forEach((h, k) => {
    if (h.acoes.length > 0 && contadores[k] >= Math.max(1, h.aCada) && (escolhida < 0 || h.aCada > habilidades[escolhida].aCada)) {
      escolhida = k;
    }
  });
  let acao: AcaoMonstro | undefined;
  if (escolhida >= 0) {
    const h = habilidades[escolhida];
    acao = h.acoes[alternancia[escolhida] % h.acoes.length];
    alternancia[escolhida] += 1;
    contadores[escolhida] = 0;
  }
  c.contadoresHabilidadeMonstro = contadores;
  c.alternanciaHabilidadeMonstro = alternancia;
  return acao;
}

/** Redução do dano recebido (%) dos emblemas do defensor: física ou mágica, geral e, contra chefes, a do Rugido Dominante. */
export function reducaoDanoDeEmblemas(
  e: { reducaoDano: { fisico: number; magico: number; todos: number; chefes: number }; reducaoDanoDeAfetados?: { veneno: number; negativo: number } } | undefined,
  ehDanoFisico: boolean,
  atacanteEhChefe: boolean,
  /** O atacante está envenenado / com algum efeito negativo (Febre Devoradora e Reflexo da Lua). */
  atacanteAfetado: { veneno: boolean; negativo: boolean } = { veneno: false, negativo: false }
): number {
  if (!e) return 0;
  return (
    e.reducaoDano.todos +
    (ehDanoFisico ? e.reducaoDano.fisico : e.reducaoDano.magico) +
    (atacanteEhChefe ? e.reducaoDano.chefes : 0) +
    (atacanteAfetado.veneno ? e.reducaoDanoDeAfetados?.veneno ?? 0 : 0) +
    (atacanteAfetado.negativo ? e.reducaoDanoDeAfetados?.negativo ?? 0 : 0)
  );
}

/** Estado do golpe para as condições dos emblemas de quem ataca. */
function contextoDeEmblema(atacante: Combatente, defensor: Combatente, hpAlvo: number, hpAtacante: number, sobreescudoAlvo: number): ContextoEmblema {
  const alvoStatus = new Set<ContextoEmblema['alvoStatus'] extends ReadonlySet<infer T> ? T : never>();
  for (const s of defensor.statusAtivos ?? []) {
    if (s === 'veneno' || s === 'queimadura') alvoStatus.add(s);
  }
  for (const e of defensor.estadosDeLuta ?? []) alvoStatus.add(e);
  const condicoes = condicoesDoAlvo(defensor);
  if (condicoes.includes('congelado')) alvoStatus.add('congelado');
  return {
    hpAlvo,
    hpMaxAlvo: defensor.hpMax,
    hpAtacante,
    hpMaxAtacante: atacante.hpMax,
    alvoChefe: defensor.chefe === true,
    alvoComEscudo: sobreescudoAlvo > 0,
    alvoComBonus: (defensor.buffs ?? []).length > 0,
    alvoComNegativo: (defensor.statusAtivos?.length ?? 0) > 0 || condicoes.length > 0,
    alvoStatus,
  };
}

/** Bônus de dano das passivas do monstro atacante (chefes Especiais): HP baixo, Fúria acumulada, bônus por rodadas. */
export function bonusDanoPassivasMonstro(atacante: Combatente, hpAtual: number, rodada: number): number {
  const p = atacante.passivasMonstro;
  if (!p) return 0;
  let total = 0;
  if (p.bonusDanoAbaixoMetadePercentual && atacante.hpMax > 0 && hpAtual < atacante.hpMax / 2) {
    total += p.bonusDanoAbaixoMetadePercentual;
  }
  const passadas = Math.max(0, rodada - 1);
  if (p.furia) total += Math.min(p.furia.maximoAcumulos, passadas) * p.furia.percentualPorAcumulo;
  if (p.furiaPorDemora) total += Math.max(0, rodada - p.furiaPorDemora.limite) * p.furiaPorDemora.percentualPorRodada;
  if (p.bonusDanoACada) {
    total += Math.min(p.bonusDanoACada.limitePercentual, Math.floor(passadas / Math.max(1, p.bonusDanoACada.rodadas)) * p.bonusDanoACada.percentual);
  }
  return total;
}

/** Redução de dano recebido das passivas do monstro defensor (soma na regra 1.2.2, com o teto de 80%). */
export function reducaoDanoPassivasMonstro(defensor: Combatente, hpAtual: number, sobreescudo: number, ehDanoFisico: boolean): number {
  const p = defensor.passivasMonstro;
  if (!p) return 0;
  let total = 0;
  if (ehDanoFisico) total += p.reducaoDanoFisicoPercentual ?? 0;
  if (p.reducaoDanoComNucleoPercentual && sobreescudo > 0) total += p.reducaoDanoComNucleoPercentual;
  if (p.reducaoDanoAbaixoMetadePercentual && defensor.hpMax > 0 && hpAtual < defensor.hpMax / 2) {
    total += p.reducaoDanoAbaixoMetadePercentual;
  }
  return total;
}

/** Transforma a ação do monstro numa definição de habilidade, para seguir o mesmo caminho das habilidades do jogador. */
function definicaoDaAcaoMonstro(acao: AcaoMonstro, tipoDano: 'fisico' | 'magico') {
  return {
    id: `monstro_${acao.nome}`,
    espaco: 'basico' as const,
    tipoDano,
    executar: (): ResultadoHabilidade => ({
      nome: acao.nome,
      tipoDano,
      percentualDano: 100,
      ignorarDefesaPercentual: 0,
      bonusDanoPercentual: 0,
      bonusContraSobreescudoPercentual: 0,
      curaPercentualDanoCausado: 0,
      curaPercentualHpMax: 0,
      ...acao.efeito,
    }),
  };
}

// Mantém a API pública de combat.ts (a função mora em combate/passivasClasse.ts)
export { calcularInstintoSobrevivencia };

export {
  aplicarDisciplinaDoGuerreiro,
  aplicarFluxoArcano,
  aplicarGracaDivina,
  aplicarMuralhaDeFerro,
  aplicarPassosRapidos,
  aplicarResistenciaBarbara,
  calcularAgilidadeEfetiva,
  calcularDefesaFisica,
  aplicarBonusContraSobreescudo,
  calcularMitigacaoFisicaEfetiva,
  calcularMitigacaoMagicaEfetiva,
  reduzirDanoPercentual,
};

/** Ataques básicos das classes: não contam como "usar uma habilidade" (Frenesi). */
export const ATAQUES_BASICOS: ReadonlySet<string> = new Set(['Golpe Bárbaro', 'Golpe do Guardião', 'Faísca Arcana', 'Golpe Rápido', 'Luz Sagrada', 'Corte Preciso']);

export interface Combatente {
  nome: string;
  hp: number;
  hpMax: number;
  /** Só chefes de ranking: a vida que vale para os danos em % da vida máxima (a vida deles é uma reserva sem fim). */
  hpReferenciaDePercentuais?: number;
  sobreescudo: number;
  atributos: Attributes;
  racaId?: string;
  classeId?: string;
  linhagem?: string;
  nivel?: number;
  ouro?: number;
  mitigacao?: number;
  habilidadesEquipadas?: HabilidadesEquipadas;
  subclasseAtualId?: string | null;
  subclasseTiers?: Record<string, number>;
  /** Ascensão de Habilidade (A0 a A10, roadmap 2.2.1): define o nível de cada habilidade. */
  ascensaoHabilidade?: number;
  modificadoresElementais?: ModificadoresElementais;
  elementoAtaque?: Elemento;
  /** Segundo elemento do monstro: os golpes alternam com o elementoAtaque, um por rodada (subespécies). */
  elementoAlternado?: Elemento;
  /** % a mais no dano dos golpes elementais (subespécie de elemento intensificado). */
  danoElementalPercentual?: number;
  /** Elemento escolhido pelo Feiticeiro: vale nas habilidades da classe que não têm elemento próprio (1.5.2). */
  elementoDaClasse?: Elemento;
  /** Status a que o combatente é imune (chefes: Sono, Paralisia e Congelamento; e os que o monstro define). */
  imunidadesStatus?: EfeitoStatus[];
  /** Habilidades do monstro (a cada N ataques) e os contadores delas na luta. */
  habilidadesMonstro?: readonly HabilidadeMonstro[];
  contadoresHabilidadeMonstro?: number[];
  alternanciaHabilidadeMonstro?: number[];
  /** Enfurecido: abaixo de 50% de HP (ou do limiar próprio) ganha +20% de dano. */
  enfurecido?: boolean;
  /** Limiar próprio do Enfurecido (% da vida). Ex.: o Urso Colérico enfurece com 60%. */
  enfurecidoLimiarPercentual?: number;
  /** Passivas dos chefes Especiais da Batalha Sangrenta. */
  passivasMonstro?: PassivasMonstro;
  /** Mecânica única de um chefe da Provação do Guerreiro (estado da luta). */
  mecanicaChefe?: EstadoMecanicaChefe;
  /** Estado dos gatilhos dos emblemas durante a luta (usos, pilhas e bônus temporários). */
  gatilhosEmblema?: EstadoGatilhosEmblema;
  /** Monstro chefe (alguns efeitos, como o Rugido Dominante do Grizzham, reduzem o dano que ele causa). */
  chefe?: boolean;
  /** Status de dano contínuo ativos (copiado do estado da luta antes de cada ação; base dos bônus por status do alvo). */
  statusAtivos?: EfeitoStatus[];
  /** Sangramento e Maldição: duram até o fim da luta. */
  estadosDeLuta?: EstadoDeLuta[];
  /** Marcas no combatente (+3% de dano por marca para quem as aproveita, até +15%). */
  marcas?: number;
  /** Categoria corporal (monstros): define fraquezas e resistências a tipos de dano (roadmap 1.3). */
  categoriaCorporal?: CategoriaCorporal;
  /** Só Aberrante: fraquezas e resistências próprias da criatura. */
  fraquezasProprias?: TipoGolpe[];
  resistenciasProprias?: TipoGolpe[];
  /** Subtipo do dano físico do atacante (vem da arma equipada). */
  tipoDanoFisico?: SubtipoFisico;
  /** Equipamento (ficha de combate): bônus em % da arma, elementos e status da arma. Só entra pela ficha. */
  equipamento?: EquipamentoCombate;
  contadorFuriaSelvagem?: number;
  contadorIraBarbaro?: number;
  contadorPosturaGuardiao?: number;
  contadorJuramentoGuardiao?: number;
  posturaGuardiaoAtiva?: boolean;
  juramentoGuardiaoAtivo?: boolean;
  contadorExplosaoArcana?: number;
  contadorAcumuloArcano?: number;
  cargasAcumuloArcano?: number;
  contadorCataclismoArcano?: number;
  contadorRajadaGolpes?: number;
  contadorSedeSangueBandido?: number;
  cargasSedeSangueBandido?: number;
  contadorDancaLaminas?: number;
  contadorBencaoDivina?: number;
  contadorFeInabalavel?: number;
  cargasFeInabalavel?: number;
  contadorMilagreDivino?: number;
  contadorIaijutsu?: number;
  contadorFocoAbsoluto?: number;
  cargasFocoAbsoluto?: number;
  contadorCorteDoVazio?: number;
  /** Frenesi (habilidade de armadura): golpes que ainda recebem o bônus depois de usar uma habilidade. */
  frenesiRestante?: number;
  /** Rodada do último ataque (Aura Gélida volta depois de 3 rodadas sem atacar). */
  ultimaRodadaDeAtaque?: number;
  /** Bloqueio Ofensivo: uma habilidade defensiva foi usada e o próximo golpe ganha o bônus. */
  bloqueioOfensivoPronto?: boolean;
  /** Ressuscitar: já disparou nesta luta. */
  ressuscitarUsado?: boolean;
  /** Ressuscitar: o dano de status não age até o fim desta rodada. */
  imunidadeDanoStatusAteRodada?: number;
  /** Bateria: golpes recebidos, se está ativa, quando volta a contar e as imunidades que ela colocou. */
  bateria?: { golpes: number; ativa: boolean; bloqueadaAteRodada: number; imunidadesColocadas: EfeitoStatus[] };
  /** Efeitos de Mitigação e defesa ativos (só durante a luta; nunca persistidos). */
  efeitosDefensivos?: EfeitoDefensivoAtivo[];
  /** Cura Contínua ativa (só durante a luta). */
  curaContinua?: CuraContinuaAtiva;
  /** Ressurreição Parcial preparada ou já usada nesta luta. */
  ressurreicaoParcial?: RessurreicaoParcialEstado;
  /** Dano Acumulativo: bônus de dano (%) acumulado pelos usos anteriores da habilidade. */
  danoAcumulativoPercentual?: number;
  /** Buffs temporários ativos (aumentos de atributo, Sincronismo, Delírio Controlado). */
  buffs?: BuffAtivo[];
  /** Debuffs ativos (Enfraquecimento, Cicatrização, Ponto Fraco, Pressão, Exaustão, Distração). */
  debuffs?: DebuffAtivo[];
  /** Habilidade racial ativa: ações que faltam para poder disparar de novo (0 = pronta). */
  recargaRacialRestante?: number;
  /** A habilidade racial de ataque (Vampiro, Draconiano) disparou nesta ação e substitui o ataque. */
  racialAtaquePendente?: boolean;
  /** Foco: % de defesa do inimigo que o PRÓXIMO ataque ignora. */
  focoProximoAtaque?: number;
  /** Ímpeto Imprudente ativo: bônus de dano e defesa reduzida pelos próximos ataques de quem o usou. */
  impeto?: { ataquesRestantes: number; bonusDanoPercentual: number; reducaoDefesaPercentual: number };
  /** Estrela do monstro da Caçada (Olhar do Abismo: dano a mais contra monstros 10★ a 12★). */
  estrelaDoMonstro?: number;
  /** Estado das gemas durante a luta (nunca persistido): golpes seguidos, último dano sofrido e disparos únicos. */
  gemasNaLuta?: {
    golpesSeguidos: number;
    /** Rodada em que sofreu dano pela última vez (Mestre das Rodadas conta as rodadas depois dela). */
    ultimaRodadaDanoRecebido?: number;
    coracaoDeMagmaUsado?: boolean;
    /** Quantas vezes cada nó da Árvore de uso limitado já disparou na luta. */
    arvoreUsos?: Record<string, number>;
    /** Pedra angular da Árvore dos Caminhos: disparo único, efeitos ativos e pendências. */
    arvorePedra?: EstadoDaPedra;
    marcaDoApocalipseAplicada?: boolean;
    /** O contador inicial da Especial (bônus secundário) já foi sorteado. */
    contadorInicialSorteado?: boolean;
    /** Runas: golpes seguidos sem ser atingido (Ímpeto) e ataques básicos na luta (Escudo). */
    runaImpeto?: number;
    runaBasicos?: number;
  };
}

export interface AtaqueLog {
  /** O monstro estava Enfurecido neste ataque (abaixo de 50% de HP). */
  enfurecidoAtivo?: boolean;
  atacante: string;
  defensor: string;
  danoBruto: number;
  danoEfetivo: number;
  sobreescudoRestante: number;
  hpRestante: number;
  mensagem: string;
  habilidadeAcionada?:
    | 'Golpe Bárbaro'
    | 'Fúria Selvagem'
    | 'Ira do Bárbaro'
    | 'Golpe do Guardião'
    | 'Postura do Guardião'
    | 'Juramento do Guardião'
    | 'Faísca Arcana'
    | 'Explosão Arcana'
    | 'Cataclismo Arcano'
    | 'Golpe Rápido'
    | 'Rajada de Golpes'
    | 'Dança das Lâminas'
    | 'Luz Sagrada'
    | 'Bênção Divina'
    | 'Milagre Divino'
    | 'Corte Preciso'
    | 'Iaijutsu'
    | 'Corte do Vazio'
    | string;
  instintoSobrevivenciaAtivo?: boolean;
  iraAbaixo30Ativo?: boolean;
  ultimoBastiaoAtivo?: boolean;
  posturaDefensivaAplicada?: boolean;
  juramentoDefensivoAplicado?: boolean;
  cargasAcumuloConsumidas?: number;
  cargasAcumuloRestantes?: number;
  bonusSobreescudoCataclismoAtivo?: boolean;
  numeroGolpes?: number;
  danoPorGolpe?: number;
  golpes?: number[];
  cargasSedeSangueBandidoConsumidas?: number;
  cargasSedeSangueBandidoRestantes?: number;
  ignorarDefesaFisicaPercentual?: number;
  curaHp?: number;
  /** Quantos golpes desta ação foram críticos (dano dobrado depois da defesa). */
  golpesCriticos?: number;
  /** Efeitos de Mitigação e defesa que a habilidade colocou no atacante. */
  efeitosDefensivosAplicados?: TipoEfeitoDefensivo[];
  /** O defensor estava com Imortalidade Breve: o golpe não causou dano. */
  imortalidadeBreve?: boolean;
  /** Dano devolvido ao atacante pelo Redirecionamento do defensor. */
  danoRedirecionado?: number;
  /** Espinhos de Dravakhar: dano devolvido ao atacante pela armadura de quem se defendeu. */
  danoRefletido?: number;
  /** Retaliação do Juramento do Guardião: dano devolvido ao atacante pelo Cavaleiro. */
  danoRetaliado?: number;
  /** Bônus de Dano Acumulativo (%) usado neste golpe. */
  danoAcumulativoPercentual?: number;
  /** Habilidade racial que disparou nesta ação (HP abaixo de 50%). */
  racialAcionada?: string;
  /** O atacante estava distraído e perdeu a ação. */
  distraido?: boolean;
  /** O atacante perdeu a ação por Paralisia, Sono, Loucura ou Distração (Bloco C). */
  incapacitado?: TipoIncapacitacao;
  /** Um golpe de fogo encerrou a lentidão do Congelamento, ou a Paralisia acabou com este golpe. */
  statusEncerrado?: 'congelamento' | 'paralisia';
  /** Debuffs que a habilidade colocou no inimigo. */
  debuffsAplicados?: string[];
  /** Status (ex.: Sangramento) aplicados no inimigo sem sorteio; quem processa é o resolverCombate. */
  statusForcadosNoAlvo?: EfeitoStatus[];
  /** Status que a habilidade tenta aplicar no alvo, com sorteio de chance (Bloco C / catálogo). */
  statusComChanceNoAlvo?: { status: EfeitoStatus; chanceExtraPercentual?: number }[];
  /** Ponto Fraco do alvo consumido neste golpe (% a mais de dano). */
  pontoFracoConsumido?: number;
  /** Dano da Inversão de Sorte no alvo (ignora defesa). */
  inversaoDeSorteDano?: number;
  /** Buffs que a habilidade colocou em quem a usou. */
  buffsAplicados?: string[];
  /** Foco: % de defesa ignorada neste ataque por causa do Foco. */
  focoPercentual?: number;
  /** Aceleração: este ataque é a ação extra concedida pela habilidade. */
  acaoExtra?: boolean;
  /** Ímpeto Imprudente estava ativo neste golpe. */
  impetoImprudenteAtivo?: boolean;
  /** Runas de Habilidade que agiram neste ataque (ids de efeito, para o efeito na tela). */
  runasAcionadas?: string[];
  /** Efeitos de Cura e restauração que a habilidade aplicou em quem a usou. */
  efeitosCuraAplicados?: TipoEfeitoCura[];
  /** HP recuperado pelas curas da habilidade. */
  curaHabilidade?: number;
  /** Quantos efeitos negativos a Limpeza pediu para remover (a remoção é feita pelo resolverCombate). */
  efeitosNegativosRemovidos?: number;
  /** O defensor caiu a 0 e voltou pela Ressurreição Parcial. */
  ressurreicaoDefensor?: boolean;
  /** O atacante caiu a 0 (Redirecionamento) e voltou pela Ressurreição Parcial. */
  ressurreicaoAtacante?: boolean;
  atacanteHpRestante?: number;
  cargasFeInabalavelConsumidas?: number;
  cargasFeInabalavelRestantes?: number;
  cargasFocoAbsolutoConsumidas?: number;
  cargasFocoAbsolutoRestantes?: number;
  bonusSobreescudoCorteDoVazioAtivo?: boolean;
  golpeExtraCorteDoVazioAtivo?: boolean;
  danoGolpeExtraCorteDoVazio?: number;
  danoEfetivoGolpeExtraCorteDoVazio?: number;
  elemento?: Elemento;
  multiplicadorElemental?: number;
  reacaoElemental?: ReacaoElemental;
  tipoGolpe?: TipoGolpe;
  multiplicadorTipoDano?: number;
  reacaoTipoDano?: 'fraqueza' | 'resistência';
}

export interface EventoCuraRodada {
  tipo: 'curaContinua' | 'ressurreicao' | 'regeneracao';
  combatente: string;
  /** HP recuperado (Cura Contínua) ou HP com que voltou (Ressurreição). */
  valor: number;
}

export interface TurnoLog {
  numeroTurno: number;
  ataques: AtaqueLog[];
  eventosEfeitos: EventoEfeito[];
  /** Cura Contínua e Ressurreição Parcial no fim da rodada. */
  eventosCura?: EventoCuraRodada[];
  /** Mecânica única do chefe (Provação do Guerreiro): o que mudou nesta rodada. */
  eventosMecanica?: string[];
}

export interface OpcoesResolverCombate {
  rngStatus?: (rodada: number, indiceAtaque: number) => number;
  /** Sorteio do crítico em [0, 100) (testes). Sem ele, usa sorteioCritico(seed, ...). */
  rngCritico?: (
    rodada: number,
    indiceAtaque: number,
    indiceGolpe: number,
    lado: LadoCombate
  ) => number;
}

export interface ResultadoCombate {
  vencedor: 'personagem' | 'monstro';
  /** O combate terminou em empate (no PvE o jogador perde). */
  empate?: boolean;
  /** Por que acabou: um lado caiu ou passou do limite de rodadas. */
  motivoFim?: 'derrota' | 'limite_rodadas';
  logTurnos: TurnoLog[];
  mensagens: string[];
  xpGanho: number;
  ouroGanho: number;
  ouroPerdido: number;
  personagemFinal: {
    hp: number;
    hpMax: number;
    ouro: number;
  };
  /** Vida do monstro no fim (as Incursões somam o dano causado numa vida compartilhada). */
  monstroFinal?: { hp: number; hpMax: number; sobreescudo: number };
}

/**
 * Determina a iniciativa entre dois combatentes.
 * Retorna 'A' se agilidadeA vencer, 'B' se agilidadeB vencer.
 * Em caso de empate, realiza sorteio determinístico baseado na seed fornecida.
 */
export function iniciativa(agilidadeA: number, agilidadeB: number, seed: number = 0): 'A' | 'B' {
  if (agilidadeA > agilidadeB) {
    return 'A';
  }
  if (agilidadeB > agilidadeA) {
    return 'B';
  }
  // Empate: sorteio baseado na seed
  const s = Math.abs(Math.floor(seed));
  return s % 2 === 0 ? 'A' : 'B';
}

/**
 * Calcula o dano físico com base na Força (+1 de dano por ponto).
 * - Se for Bandido nível 12+, aplica permanentemente "Passos Rápidos" (+5% de dano físico no cálculo base).
 * - Se for Samurai nível 12+, aplica permanentemente "Disciplina do Guerreiro" (+5% de dano físico no cálculo base).
 */
export function calcularDanoFisico(forca: number, opcoes?: OpcoesCalculoStatus): number {
  const base = Math.max(0, forca);
  const classeNormalizada = opcoes?.classeId?.trim().toLowerCase();
  const nivel = opcoes?.nivel ?? 1;
  const bonusPassivaI = bonusHabilidadePorAscensao(opcoes?.ascensaoHabilidade).passivaI;
  if (classeNormalizada === 'bandido' && nivel >= 12) {
    return aplicarPassosRapidos(0, base, nivel, opcoes!.classeId, bonusPassivaI).danoFisico;
  }
  if (classeNormalizada === 'samurai' && nivel >= 12) {
    return aplicarDisciplinaDoGuerreiro(0, base, nivel, opcoes!.classeId, bonusPassivaI).danoFisico;
  }
  return base;
}

/**
 * Calcula o dano mágico com base na Inteligência (+1 de dano por ponto).
 * Se for Feiticeiro nível 12+, aplica permanentemente "Fluxo Arcano" (+10% dano mágico base).
 */
export function calcularDanoMagico(inteligencia: number, opcoes?: OpcoesCalculoStatus): number {
  const base = Math.max(0, inteligencia);
  const classeNormalizada = opcoes?.classeId?.trim().toLowerCase();
  const nivel = opcoes?.nivel ?? 1;
  if (classeNormalizada === 'feiticeiro' && nivel >= 12) {
    const bonusPassivaI = bonusHabilidadePorAscensao(opcoes?.ascensaoHabilidade).passivaI;
    return aplicarFluxoArcano(base, nivel, opcoes!.classeId, bonusPassivaI).danoMagico;
  }
  return base;
}

/**
 * Passiva Racial "Sede de Sangue" (Vampiro):
 * Função pura que aplica cura de 5% do dano físico causado ao HP do próprio atacante,
 * sem nunca ultrapassar o HP máximo.
 */
export function aplicarSedeDeSangue(
  hpAtual: number,
  hpMax: number,
  danoFisicoCausado: number,
  percentualRouboVida: number = 5
): number {
  if (danoFisicoCausado <= 0 || hpAtual <= 0 || percentualRouboVida <= 0) {
    return Math.min(hpAtual, hpMax);
  }
  const cura = (danoFisicoCausado * percentualRouboVida) / 100;
  return Math.min(hpMax, hpAtual + cura);
}

/**
 * Habilidade Especial do Bárbaro (Nível 5+) — Fúria Selvagem:
 * Função pura que gerencia o contador de ataques básicos. No 3º ataque consecutivo
 * (3º, 6º, 9º...), aciona "Fúria Selvagem" com bônus temporário de Força e dano adicional
 * naquele golpe, reiniciando o contador para 0.
 */
export function processarFuriaSelvagem(
  contadorAtual: number,
  nivel: number = 5,
  /** A cada quantos ataques básicos dispara (3; as runas de gatilho mudam). */
  limiar: number = 3
): {
  acionada: boolean;
  novoContador: number;
  bonusForcaTemporario: number;
  danoAdicional: number;
} {
  if (nivel < 5) {
    return {
      acionada: false,
      novoContador: 0,
      bonusForcaTemporario: 0,
      danoAdicional: 0,
    };
  }

  const proximo = contadorAtual + 1;
  if (proximo >= limiar) {
    return {
      acionada: true,
      novoContador: 0,
      bonusForcaTemporario: 3,
      danoAdicional: 2,
    };
  }

  return {
    acionada: false,
    novoContador: proximo,
    bonusForcaTemporario: 0,
    danoAdicional: 0,
  };
}

/**
 * Ultimate do Bárbaro (Nível 30) — Ira do Bárbaro:
 * Função pura que gerencia o segundo contador de ataques básicos. No 7º ataque
 * (7º, 14º...), aciona "Ira do Bárbaro" com bônus fixo de Força/Vigor/Vitalidade e % de dano,
 * mais bônus extra se o HP estiver abaixo de 30%, reiniciando o contador para 0.
 */
export function processarIraDoBarbaro(
  contadorAtual: number,
  hpAtual: number,
  hpMax: number,
  nivel: number = 30,
  /** A cada quantos ataques básicos dispara (7; as runas de gatilho mudam). */
  limiar: number = 7
): {
  acionada: boolean;
  novoContador: number;
  bonusForca: number;
  bonusVigor: number;
  bonusVitalidade: number;
  percentualBonusDano: number;
  bonusExtraAbaixo30Ativo: boolean;
} {
  if (nivel < 30) {
    return {
      acionada: false,
      novoContador: 0,
      bonusForca: 0,
      bonusVigor: 0,
      bonusVitalidade: 0,
      percentualBonusDano: 0,
      bonusExtraAbaixo30Ativo: false,
    };
  }

  const proximo = contadorAtual + 1;
  if (proximo >= limiar) {
    const abaixoDe30 = hpMax > 0 && hpAtual > 0 && (hpAtual / hpMax) * 100 < 30;
    return {
      acionada: true,
      novoContador: 0,
      bonusForca: abaixoDe30 ? 9 : 5,
      bonusVigor: abaixoDe30 ? 5 : 3,
      bonusVitalidade: abaixoDe30 ? 5 : 3,
      percentualBonusDano: abaixoDe30 ? 50 : 30,
      bonusExtraAbaixo30Ativo: abaixoDe30,
    };
  }

  return {
    acionada: false,
    novoContador: proximo,
    bonusForca: 0,
    bonusVigor: 0,
    bonusVitalidade: 0,
    percentualBonusDano: 0,
    bonusExtraAbaixo30Ativo: false,
  };
}

/**
 * Calcula um golpe completo do Bárbaro de forma pura, integrando:
 * - Nível 1+: Golpe Bárbaro (ataque físico normal)
 * - Nível 5+: Fúria Selvagem (no 3º, 6º, 9º ataque básico)
 * - Nível 12+: Instinto de Sobrevivência (HP < 50% ou < 25%, sem acumular)
 * - Nível 30: Ira do Bárbaro (no 7º ataque básico, com bônus extra se HP < 30%)
 */
export function calcularGolpeBarbaro(params: {
  forcaBase: number;
  hpAtual: number;
  hpMax: number;
  nivel: number;
  contadorFuria: number;
  contadorIra: number;
  /** Bônus de dano de passivas de subclasse (Frenesi), em %, somado ao Instinto e à Ira. */
  bonusDanoExtraPercentual?: number;
  /** Bônus do nível de cada habilidade (Ascensão, 2.2.1), em %. */
  /** Ajustes da Árvore dos Caminhos nos contadores. */
  ajustes?: AjustesDaArvore;
  bonusNivel?: Partial<NiveisHabilidade>;
}): {
  habilidadeAcionada: 'Golpe Bárbaro' | 'Fúria Selvagem' | 'Ira do Bárbaro';
  danoBruto: number;
  novoContadorFuria: number;
  novoContadorIra: number;
  instintoAtivo: boolean;
  iraAbaixo30Ativo: boolean;
} {
  const { forcaBase, hpAtual, hpMax, nivel, contadorFuria, contadorIra } = params;
  const bonusDanoExtraPercentual = params.bonusDanoExtraPercentual ?? 0;

  const instinto = calcularInstintoSobrevivencia(hpAtual, hpMax, nivel, params.bonusNivel?.passivaI);
  const furia = processarFuriaSelvagem(contadorFuria, nivel, params.ajustes?.limiarDaEspecial);
  if (furia.acionada) furia.bonusForcaTemporario += params.ajustes?.forcaExtraDaFuria ?? 0;
  const ira = processarIraDoBarbaro(contadorIra, hpAtual, hpMax, nivel, params.ajustes?.limiarDaUltimate);

  let forcaEfetiva = calcularDanoFisico(forcaBase) + instinto.bonusForca;
  let percentualBonusTotal = instinto.percentualBonusDano + bonusDanoExtraPercentual;
  let danoAdicionalFixo = 0;
  let habilidadeAcionada: 'Golpe Bárbaro' | 'Fúria Selvagem' | 'Ira do Bárbaro' = 'Golpe Bárbaro';

  if (ira.acionada) {
    habilidadeAcionada = 'Ira do Bárbaro';
    forcaEfetiva += ira.bonusForca;
    percentualBonusTotal += ira.percentualBonusDano;
  } else if (furia.acionada) {
    habilidadeAcionada = 'Fúria Selvagem';
    forcaEfetiva += furia.bonusForcaTemporario;
    danoAdicionalFixo += furia.danoAdicional;
  }

  // Nível da habilidade acionada (Ascensão): soma no mesmo grupo de bônus
  percentualBonusTotal += bonusDoNivelDaAcionada(params.bonusNivel, habilidadeAcionada, 'Golpe Bárbaro', 'Fúria Selvagem', 'Ira do Bárbaro');
  const danoComPercentual = Math.ceil((forcaEfetiva * (100 + percentualBonusTotal)) / 100);
  const danoTotal = Math.max(GAME_CONFIG.DANO_MINIMO, danoComPercentual + danoAdicionalFixo);

  return {
    habilidadeAcionada,
    danoBruto: danoTotal,
    novoContadorFuria: furia.novoContador,
    novoContadorIra: ira.novoContador,
    instintoAtivo: instinto.ativo,
    iraAbaixo30Ativo: ira.bonusExtraAbaixo30Ativo,
  };
}

/**
 * Habilidade Especial do Cavaleiro (Nível 5+) — Postura do Guardião:
 * Função pura que gerencia o contador de ataques básicos do Cavaleiro.
 * A cada 3 ataques básicos (3º, 6º, 9º...), ativa "Postura do Guardião" para o próximo
 * turno defensivo do Cavaleiro (bônus temporário de Vitalidade e Sobreescudo, redução
 * de dano recebido e redirecionamento adicional de dano para o Sobreescudo antes do HP)
 * e reinicia o contador para 0.
 */
export function processarPosturaDoGuardiao(
  contadorAtual: number,
  nivel: number = 5,
  /** A cada quantos ataques básicos dispara (3; as runas de gatilho mudam). */
  limiar: number = 3
): {
  acionada: boolean;
  novoContador: number;
  bonusVitalidadeTemporario: number;
  bonusSobreescudoTemporario: number;
  reducaoDanoPercentual: number;
  absorcaoExtraSobreescudoPercentual: number;
} {
  if (nivel < 5) {
    return {
      acionada: false,
      novoContador: 0,
      bonusVitalidadeTemporario: 0,
      bonusSobreescudoTemporario: 0,
      reducaoDanoPercentual: 0,
      absorcaoExtraSobreescudoPercentual: 0,
    };
  }

  const proximo = contadorAtual + 1;
  if (proximo >= limiar) {
    return {
      acionada: true,
      novoContador: 0,
      bonusVitalidadeTemporario: 2,
      bonusSobreescudoTemporario: 4,
      reducaoDanoPercentual: 20,
      absorcaoExtraSobreescudoPercentual: 25,
    };
  }

  return {
    acionada: false,
    novoContador: proximo,
    bonusVitalidadeTemporario: 0,
    bonusSobreescudoTemporario: 0,
    reducaoDanoPercentual: 0,
    absorcaoExtraSobreescudoPercentual: 0,
  };
}

/**
 * Passiva II do Cavaleiro (Nível 20+) — Último Bastião:
 * Função pura que verifica se o HP do Cavaleiro está abaixo de 30% no momento de receber dano,
 * concedendo +15% Defesa Física, +15% Sobreescudo e -10% de dano físico recebido.
 */
export function calcularUltimoBastiao(
  hpAtual: number,
  hpMax: number,
  nivel: number = 20,
  /** Bônus do nível da Passiva II (Ascensão), em %. */
  bonusNivelPercentual = 0
): {
  ativo: boolean;
  bonusDefesaFisicaPercentual: number;
  bonusSobreescudoPercentual: number;
  reducaoDanoFisicoPercentual: number;
} {
  if (nivel < 20 || hpMax <= 0 || hpAtual <= 0) {
    return {
      ativo: false,
      bonusDefesaFisicaPercentual: 0,
      bonusSobreescudoPercentual: 0,
      reducaoDanoFisicoPercentual: 0,
    };
  }

  const percentualHp = (hpAtual / hpMax) * 100;
  if (percentualHp < 30) {
    return {
      ativo: true,
      bonusDefesaFisicaPercentual: escalarPorNivelHabilidade(15, bonusNivelPercentual),
      bonusSobreescudoPercentual: escalarPorNivelHabilidade(15, bonusNivelPercentual),
      reducaoDanoFisicoPercentual: escalarPorNivelHabilidade(10, bonusNivelPercentual),
    };
  }

  return {
    ativo: false,
    bonusDefesaFisicaPercentual: 0,
    bonusSobreescudoPercentual: 0,
    reducaoDanoFisicoPercentual: 0,
  };
}

/**
 * Ultimate do Cavaleiro (Nível 30) — Juramento do Guardião:
 * Função pura que gerencia o segundo contador de ataques básicos do Cavaleiro.
 * A cada 7 ataques básicos (7º, 14º...), ativa "Juramento do Guardião" para o próximo
 * turno defensivo (+5 Vitalidade, +3 Vigor, +20% Defesa Física, +20% Sobreescudo, -25% dano recebido)
 * e reinicie o contador para 0.
 * Retaliação (decidida pelo Yuri em 23/10/2026, no lugar da transferência de dano de aliados): enquanto o Juramento
 * vale, o Cavaleiro devolve RETALIACAO_DO_JURAMENTO_PERCENTUAL do dano recebido ao atacante.
 */
/** Retaliação do Juramento do Guardião: % do dano recebido que volta ao atacante. */
export const RETALIACAO_DO_JURAMENTO_PERCENTUAL = 30;

export function processarJuramentoDoGuardiao(
  contadorAtual: number,
  nivel: number = 30,
  limiar = 7
): {
  acionada: boolean;
  novoContador: number;
  bonusVitalidade: number;
  bonusVigor: number;
  bonusDefesaFisicaPercentual: number;
  bonusSobreescudoPercentual: number;
  reducaoDanoPercentual: number;
} {
  if (nivel < 30) {
    return {
      acionada: false,
      novoContador: 0,
      bonusVitalidade: 0,
      bonusVigor: 0,
      bonusDefesaFisicaPercentual: 0,
      bonusSobreescudoPercentual: 0,
      reducaoDanoPercentual: 0,
    };
  }

  const proximo = contadorAtual + 1;
  if (proximo >= limiar) {
    return {
      acionada: true,
      novoContador: 0,
      bonusVitalidade: 5,
      bonusVigor: 3,
      bonusDefesaFisicaPercentual: 20,
      bonusSobreescudoPercentual: 20,
      reducaoDanoPercentual: 25,
    };
  }

  return {
    acionada: false,
    novoContador: proximo,
    bonusVitalidade: 0,
    bonusVigor: 0,
    bonusDefesaFisicaPercentual: 0,
    bonusSobreescudoPercentual: 0,
    reducaoDanoPercentual: 0,
  };
}

/**
 * Calcula um ataque básico do Cavaleiro e atualiza os contadores de Postura do Guardião (a cada 3)
 * e Juramento do Guardião (a cada 7).
 */
export function calcularAtaqueCavaleiro(params: {
  forcaBase: number;
  nivel: number;
  contadorPostura: number;
  contadorJuramento: number;
  /** Bônus do nível de cada habilidade (Ascensão, 2.2.1), em %. */
  /** Ajustes da Árvore dos Caminhos nos contadores (gatilho a cada 6, cargas a mais). */
  ajustes?: AjustesDaArvore;
  bonusNivel?: Partial<NiveisHabilidade>;
}): {
  habilidadeAcionada: 'Golpe do Guardião' | 'Postura do Guardião' | 'Juramento do Guardião';
  danoBruto: number;
  novoContadorPostura: number;
  novoContadorJuramento: number;
  ativouPostura: boolean;
  ativouJuramento: boolean;
} {
  const { forcaBase, nivel, contadorPostura, contadorJuramento } = params;
  const postura = processarPosturaDoGuardiao(contadorPostura, nivel, params.ajustes?.limiarDaEspecial);
  const juramento = processarJuramentoDoGuardiao(contadorJuramento, nivel, (params.ajustes ?? AJUSTES_PADRAO_DA_ARVORE).limiarDaUltimate);

  let habilidadeAcionada: 'Golpe do Guardião' | 'Postura do Guardião' | 'Juramento do Guardião' =
    'Golpe do Guardião';

  if (juramento.acionada) {
    habilidadeAcionada = 'Juramento do Guardião';
  } else if (postura.acionada) {
    habilidadeAcionada = 'Postura do Guardião';
  }

  const bonusNivelAcionada = bonusDoNivelDaAcionada(
    params.bonusNivel,
    habilidadeAcionada,
    'Golpe do Guardião',
    'Postura do Guardião',
    'Juramento do Guardião'
  );
  const danoBruto = Math.max(
    GAME_CONFIG.DANO_MINIMO,
    Math.ceil((calcularDanoFisico(forcaBase) * (100 + bonusNivelAcionada)) / 100)
  );

  return {
    habilidadeAcionada,
    danoBruto,
    novoContadorPostura: postura.novoContador,
    novoContadorJuramento: juramento.novoContador,
    ativouPostura: postura.acionada,
    ativouJuramento: juramento.acionada,
  };
}

/**
 * Calcula e aplica a defesa do Cavaleiro ao receber dano em um turno defensivo (função pura):
 * - Nível 12+: "Muralha de Ferro" (+10% Defesa Física permanente)
 * - Nível 5+ com Postura do Guardião ativa: bônus temporário de Vitalidade (+2) e Sobreescudo (+4),
 *   redução de 20% do dano recebido e direcionamento adicional de parte do dano ao Sobreescudo antes do HP.
 * - Nível 20+ com HP < 30%: "Último Bastião" (+15% Defesa Física, +15% Sobreescudo, -10% dano físico recebido).
 * - Nível 30 com Juramento do Guardião ativo: +5 Vitalidade, +3 Vigor, +20% Defesa Física, +20% Sobreescudo, -25% dano recebido.
 */
export function aplicarDefesaCavaleiro(params: {
  danoBruto: number;
  mitigacaoBase?: number;
  vitalidadeBase: number;
  sobreescudoAtual: number;
  hpAtual: number;
  hpMax: number;
  nivel: number;
  ehDanoFisico?: boolean;
  posturaAtiva?: boolean;
  juramentoAtivo?: boolean;
  /** Voz Alta (Árvore): multiplica os efeitos do Juramento (0,85 quando ele dispara a cada 6 ataques). */
  fatorDoJuramento?: number;
  /** Multiplica o dano depois da defesa (crítico = 2). */
  multiplicadorPosDefesa?: number;
  /** Outras reduções de dano recebido (efeitos ativos), somadas às do Cavaleiro antes do teto de 80%. */
  reducaoDanoExtraPercentual?: number;
  /** Ajuste da defesa total em % (100 = sem ajuste; Ímpeto, Foco e Delírio entram aqui). */
  fatorDefesaPercentual?: number;
  /** Ascensão de Habilidade: o nível das passivas (Muralha de Ferro e Último Bastião). */
  ascensaoHabilidade?: number;
}): {
  sobreescudo: number;
  hp: number;
  danoEfetivo: number;
  ultimoBastiaoAtivo: boolean;
  posturaAplicada: boolean;
  juramentoAplicado: boolean;
} {
  const {
    danoBruto,
    mitigacaoBase = 0,
    vitalidadeBase,
    sobreescudoAtual,
    hpAtual,
    hpMax,
    nivel,
    ehDanoFisico = true,
    posturaAtiva = false,
    juramentoAtivo = false,
    fatorDoJuramento = 1,
    multiplicadorPosDefesa = 1,
    reducaoDanoExtraPercentual = 0,
    fatorDefesaPercentual = 100,
  } = params;

  const posturaAplicada = nivel >= 5 && posturaAtiva;
  const juramentoAplicado = nivel >= 30 && juramentoAtivo;
  const ultimoBastiao = calcularUltimoBastiao(
    hpAtual,
    hpMax,
    nivel,
    bonusHabilidadePorAscensao(params.ascensaoHabilidade).passivaII
  );

  // Vitalidade efetiva temporária do turno defensivo
  let vitalidadeTurn = vitalidadeBase;
  if (posturaAplicada) {
    vitalidadeTurn += 2;
  }
  if (juramentoAplicado) {
    vitalidadeTurn += 5 * fatorDoJuramento;
  }

  // Defesa Física base (inclui +10% de Muralha de Ferro se nível >= 12)
  let defesaFisica = calcularDefesaFisica(vitalidadeTurn, {
    classeId: 'cavaleiro',
    nivel,
    ascensaoHabilidade: params.ascensaoHabilidade,
  });

  let bonusDefesaPercentual = 0;
  let bonusSobreescudoPercentual = 0;
  let reducaoDanoPercentual = Math.max(0, reducaoDanoExtraPercentual);
  let bonusSobreescudoFixo = 0;

  if (posturaAplicada) {
    bonusSobreescudoFixo += 4; // +2 Vitalidade temporária = +4 Sobreescudo e absorção extra
    reducaoDanoPercentual += 20;
  }

  if (ultimoBastiao.ativo) {
    bonusDefesaPercentual += ultimoBastiao.bonusDefesaFisicaPercentual;
    bonusSobreescudoPercentual += ultimoBastiao.bonusSobreescudoPercentual;
    if (ehDanoFisico) {
      reducaoDanoPercentual += ultimoBastiao.reducaoDanoFisicoPercentual;
    }
  }

  if (juramentoAplicado) {
    bonusDefesaPercentual += 20 * fatorDoJuramento;
    bonusSobreescudoPercentual += 20 * fatorDoJuramento;
    reducaoDanoPercentual += 25 * fatorDoJuramento;
    bonusSobreescudoFixo += 5 * GAME_CONFIG.SOBREESCUDO_POR_PONTO_VITALIDADE * fatorDoJuramento;
  }

  defesaFisica = Math.ceil((defesaFisica * (100 + bonusDefesaPercentual)) / 100);
  const mitigacaoTotal = Math.floor(((mitigacaoBase + defesaFisica) * fatorDefesaPercentual) / 100);

  // Sobreescudo disponível no turno defensivo
  const baseEscudoParaBonus = sobreescudoAtual + bonusSobreescudoFixo;
  const sobreescudoEfetivo = Math.ceil(
    (baseEscudoParaBonus * (100 + bonusSobreescudoPercentual)) / 100
  );

  // Redução percentual do dano recebido
  const danoAposReducaoPercentual = reduzirDanoPercentual(
    danoBruto,
    limitarReducaoDanoPercentual(reducaoDanoPercentual)
  );

  // Aplica dano priorizando Sobreescudo (e direcionando parcela adicional na Postura do Guardião)
  const resultado = aplicarDano(
    danoAposReducaoPercentual,
    mitigacaoTotal,
    sobreescudoEfetivo,
    hpAtual,
    multiplicadorPosDefesa
  );
  const danoEfetivo =
    Math.max(GAME_CONFIG.DANO_MINIMO, danoAposReducaoPercentual - mitigacaoTotal) *
    multiplicadorPosDefesa;

  return {
    sobreescudo: resultado.sobreescudo,
    hp: resultado.hp,
    danoEfetivo,
    ultimoBastiaoAtivo: ultimoBastiao.ativo,
    posturaAplicada,
    juramentoAplicado,
  };
}

/**
 * Habilidade Especial do Feiticeiro (Nível 5+) — Explosão Arcana (Contador A):
 * Função pura que gerencia o contador A de ataques básicos. A cada 3 ataques básicos (3º, 6º, 9º...),
 * o ataque daquele turno vira "Explosão Arcana" (200% do dano mágico normal e ignora 10% da Defesa Mágica do alvo),
 * reiniciando o contador A para 0.
 */
export function processarExplosaoArcana(
  contadorAtual: number,
  nivel: number = 5,
  /** A cada quantos ataques básicos dispara (3; as runas de gatilho mudam). */
  limiar: number = 3
): {
  acionada: boolean;
  novoContador: number;
  multiplicadorDanoPercentual: number;
  ignorarDefesaMagicaPercentual: number;
} {
  if (nivel < 5) {
    return {
      acionada: false,
      novoContador: 0,
      multiplicadorDanoPercentual: 100,
      ignorarDefesaMagicaPercentual: 0,
    };
  }

  const proximo = contadorAtual + 1;
  if (proximo >= limiar) {
    return {
      acionada: true,
      novoContador: 0,
      multiplicadorDanoPercentual: 200,
      ignorarDefesaMagicaPercentual: 10,
    };
  }

  return {
    acionada: false,
    novoContador: proximo,
    multiplicadorDanoPercentual: 100,
    ignorarDefesaMagicaPercentual: 0,
  };
}

/**
 * Passiva II do Feiticeiro (Nível 20+) — Acúmulo Arcano (Contador B):
 * Função pura que gerencia o contador B de ataques básicos (independente do contador A).
 * A cada 3 ataques básicos, acumula 1 "carga" de Acúmulo Arcano (até 3 cargas).
 * O contador B não reinicia sozinho ao consumir cargas, apenas ao completar o ciclo de 3.
 */
export function processarAcumuloArcano(
  contadorAtual: number,
  cargasAtuais: number,
  nivel: number = 20,
  /** Limite de cargas (a Árvore pode somar +1). */
  maxCargas = 3
): {
  ganhouCarga: boolean;
  novoContador: number;
  novasCargas: number;
  bonusPercentualPorCarga: number;
} {
  if (nivel < 20) {
    return {
      ganhouCarga: false,
      novoContador: 0,
      novasCargas: 0,
      bonusPercentualPorCarga: 0,
    };
  }

  const cargasNormalizadas = Math.min(maxCargas, Math.max(0, cargasAtuais));
  const proximo = contadorAtual + 1;
  if (proximo >= 3) {
    return {
      ganhouCarga: true,
      novoContador: 0,
      novasCargas: Math.min(maxCargas, cargasNormalizadas + 1),
      bonusPercentualPorCarga: 10,
    };
  }

  return {
    ganhouCarga: false,
    novoContador: proximo,
    novasCargas: cargasNormalizadas,
    bonusPercentualPorCarga: 10,
  };
}

/**
 * Consome todas as cargas acumuladas de Acúmulo Arcano (até 3 cargas, +10% de dano mágico por carga)
 * em um ataque e zera as cargas restantes.
 */
export function aplicarCargasAcumuloArcano(
  danoMagico: number,
  cargasAtuais: number,
  nivel: number = 20,
  /** Bônus do nível da Passiva II (Ascensão), em %. */
  bonusNivelPercentual = 0,
  maxCargas = 3
): {
  danoComCargas: number;
  cargasConsumidas: number;
  cargasRestantes: number;
  percentualBonusAplicado: number;
} {
  if (nivel < 20 || cargasAtuais <= 0) {
    return {
      danoComCargas: danoMagico,
      cargasConsumidas: 0,
      cargasRestantes: 0,
      percentualBonusAplicado: 0,
    };
  }

  const cargasEfetivas = Math.min(maxCargas, Math.max(0, cargasAtuais));
  const percentualBonusAplicado = cargasEfetivas * escalarPorNivelHabilidade(10, bonusNivelPercentual);
  const danoComCargas = Math.ceil((danoMagico * (100 + percentualBonusAplicado)) / 100);

  return {
    danoComCargas,
    cargasConsumidas: cargasEfetivas,
    cargasRestantes: 0,
    percentualBonusAplicado,
  };
}

/**
 * Ultimate do Feiticeiro (Nível 30) — Cataclismo Arcano (Contador C):
 * Função pura que gerencia o contador C de ataques básicos (independente dos contadores A e B).
 * A cada 7 ataques básicos, o ataque daquele turno vira "Cataclismo Arcano":
 * 400% do dano mágico normal, ignorando 20% da Defesa Mágica, e causando +25% de dano
 * quando atingir o Sobreescudo do alvo. Reinicia o contador C para 0.
 */
export function processarCataclismoArcano(
  contadorAtual: number,
  nivel: number = 30,
  /** A cada quantos ataques básicos dispara (7; a Árvore pode baixar para 6). */
  limiar = 7
): {
  acionada: boolean;
  novoContador: number;
  multiplicadorDanoPercentual: number;
  ignorarDefesaMagicaPercentual: number;
  bonusDanoContraSobreescudoPercentual: number;
} {
  if (nivel < 30) {
    return {
      acionada: false,
      novoContador: 0,
      multiplicadorDanoPercentual: 100,
      ignorarDefesaMagicaPercentual: 0,
      bonusDanoContraSobreescudoPercentual: 0,
    };
  }

  const proximo = contadorAtual + 1;
  if (proximo >= limiar) {
    return {
      acionada: true,
      novoContador: 0,
      multiplicadorDanoPercentual: 400,
      ignorarDefesaMagicaPercentual: 20,
      bonusDanoContraSobreescudoPercentual: 25,
    };
  }

  return {
    acionada: false,
    novoContador: proximo,
    multiplicadorDanoPercentual: 100,
    ignorarDefesaMagicaPercentual: 0,
    bonusDanoContraSobreescudoPercentual: 0,
  };
}

/**
 * Calcula um golpe completo do Feiticeiro de forma pura, integrando:
 * - Nível 1+: Faísca Arcana (dano mágico por Inteligência)
 * - Nível 5+: Explosão Arcana no contador A (a cada 3 ataques: 200% dano mágico, ignora 10% Defesa Mágica)
 * - Nível 12+: Fluxo Arcano (+10% dano mágico base permanente)
 * - Nível 20+: Acúmulo Arcano no contador B independente (a cada 3 ataques acumula 1 carga até 3;
 *   cargas acumuladas concedem +10% dano por carga ao próximo ataque e são todas consumidas;
 *   o contador B só reinicia ao completar o ciclo de 3)
 * - Nível 30: Cataclismo Arcano no contador C independente (a cada 7 ataques: 400% dano mágico,
 *   ignora 20% Defesa Mágica e causa +25% de dano quando atingir o Sobreescudo do alvo)
 */
export function calcularGolpeFeiticeiro(params: {
  inteligenciaBase: number;
  nivel: number;
  contadorExplosao: number;
  contadorAcumulo: number;
  cargasAcumulo: number;
  contadorCataclismo: number;
  sobreescudoAlvo?: number;
  mitigacaoMagicaAlvo?: number;
  /** Bônus de dano de buffs (Ímpeto, Delírio), em %, somado no mesmo grupo dos outros bônus. */
  bonusDanoExtraPercentual?: number;
  /** Bônus do nível de cada habilidade (Ascensão, 2.2.1), em %. */
  /** Ajustes da Árvore dos Caminhos nos contadores (gatilho a cada 6, cargas a mais). */
  ajustes?: AjustesDaArvore;
  bonusNivel?: Partial<NiveisHabilidade>;
}): {
  habilidadeAcionada: 'Faísca Arcana' | 'Explosão Arcana' | 'Cataclismo Arcano';
  danoMagicoBase: number;
  danoBruto: number;
  mitigacaoEfetiva: number;
  ignorarDefesaMagicaPercentual: number;
  novoContadorExplosao: number;
  novoContadorAcumulo: number;
  novasCargasAcumulo: number;
  cargasConsumidas: number;
  novoContadorCataclismo: number;
  bonusSobreescudoCataclismoAtivo: boolean;
} {
  const {
    inteligenciaBase,
    nivel,
    contadorExplosao,
    contadorAcumulo,
    cargasAcumulo,
    contadorCataclismo,
    sobreescudoAlvo = 0,
    mitigacaoMagicaAlvo = 0,
  } = params;

  // Dano mágico base (já inclui +10% do Fluxo Arcano se nível >= 12)
  const danoMagicoBase = calcularDanoMagico(inteligenciaBase, {
    classeId: 'feiticeiro',
    nivel,
  });

  // Regra 1.2.2: o dano parte do valor SEM passivas; Fluxo Arcano, cargas e bônus contra
  // Sobreescudo entram juntos num único grupo de soma (ver calcularDanoComBonusSomados)
  const danoMagicoBruto = calcularDanoMagico(inteligenciaBase);
  const bonusFluxoArcano = bonusPassivaPermanenteDanoPercentual('feiticeiro', nivel, 'magico', params.bonusNivel?.passivaI);

  // Se houver cargas acumuladas antes deste ataque, consome todas as cargas para amplificar este golpe
  const consumo = aplicarCargasAcumuloArcano(danoMagicoBruto, cargasAcumulo, nivel, params.bonusNivel?.passivaII, 3 + (params.ajustes ?? AJUSTES_PADRAO_DA_ARVORE).cargasExtras);

  // Processa os 3 contadores independentes (A: Explosão Arcana, B: Acúmulo Arcano, C: Cataclismo Arcano)
  const explosao = processarExplosaoArcana(contadorExplosao, nivel, params.ajustes?.limiarDaEspecial);
  const acumulo = processarAcumuloArcano(contadorAcumulo, consumo.cargasRestantes, nivel, 3 + (params.ajustes ?? AJUSTES_PADRAO_DA_ARVORE).cargasExtras);
  const cataclismo = processarCataclismoArcano(contadorCataclismo, nivel, (params.ajustes ?? AJUSTES_PADRAO_DA_ARVORE).limiarDaUltimate);

  let habilidadeAcionada: 'Faísca Arcana' | 'Explosão Arcana' | 'Cataclismo Arcano' =
    'Faísca Arcana';
  let multiplicadorHabilidade = 100;
  let ignorarDefesaMagicaPercentual = 0;
  let bonusSobreescudoCataclismoAtivo = false;

  if (cataclismo.acionada) {
    habilidadeAcionada = 'Cataclismo Arcano';
    multiplicadorHabilidade = cataclismo.multiplicadorDanoPercentual;
    ignorarDefesaMagicaPercentual = cataclismo.ignorarDefesaMagicaPercentual;
    bonusSobreescudoCataclismoAtivo = sobreescudoAlvo > 0;
  } else if (explosao.acionada) {
    habilidadeAcionada = 'Explosão Arcana';
    multiplicadorHabilidade = explosao.multiplicadorDanoPercentual;
    ignorarDefesaMagicaPercentual = explosao.ignorarDefesaMagicaPercentual;
  }

  const danoCalculado = calcularDanoComBonusSomados(danoMagicoBruto, multiplicadorHabilidade, [
    bonusFluxoArcano,
    params.bonusDanoExtraPercentual ?? 0,
    consumo.percentualBonusAplicado,
    bonusSobreescudoCataclismoAtivo ? cataclismo.bonusDanoContraSobreescudoPercentual : 0,
    bonusDoNivelDaAcionada(params.bonusNivel, habilidadeAcionada, 'Faísca Arcana', 'Explosão Arcana', 'Cataclismo Arcano'),
  ]);

  const danoBruto = Math.max(GAME_CONFIG.DANO_MINIMO, danoCalculado);
  const mitigacaoEfetiva = calcularMitigacaoMagicaEfetiva(
    mitigacaoMagicaAlvo,
    ignorarDefesaMagicaPercentual
  );

  return {
    habilidadeAcionada,
    danoMagicoBase,
    danoBruto,
    mitigacaoEfetiva,
    ignorarDefesaMagicaPercentual,
    novoContadorExplosao: explosao.novoContador,
    novoContadorAcumulo: acumulo.novoContador,
    novasCargasAcumulo: acumulo.novasCargas,
    cargasConsumidas: consumo.cargasConsumidas,
    novoContadorCataclismo: cataclismo.novoContador,
    bonusSobreescudoCataclismoAtivo,
  };
}

/**
 * Habilidade Especial do Bandido (Nível 5+) — Rajada de Golpes (Contador A):
 * Função pura que gerencia o contador A de ataques básicos. A cada 3 ataques básicos (3º, 6º, 9º...),
 * o turno vira "Rajada de Golpes": 2 ataques consecutivos de 80% do dano físico normal cada (160% total),
 * reiniciando o contador A para 0.
 */
export function processarRajadaDeGolpes(
  contadorAtual: number,
  nivel: number = 5,
  /** A cada quantos ataques básicos dispara (3; as runas de gatilho mudam). */
  limiar: number = 3
): {
  acionada: boolean;
  novoContador: number;
  numeroGolpes: number;
  multiplicadorPorGolpePercentual: number;
  multiplicadorTotalPercentual: number;
} {
  if (nivel < 5) {
    return {
      acionada: false,
      novoContador: 0,
      numeroGolpes: 1,
      multiplicadorPorGolpePercentual: 100,
      multiplicadorTotalPercentual: 100,
    };
  }

  const proximo = contadorAtual + 1;
  if (proximo >= limiar) {
    return {
      acionada: true,
      novoContador: 0,
      numeroGolpes: 2,
      multiplicadorPorGolpePercentual: 80,
      multiplicadorTotalPercentual: 160,
    };
  }

  return {
    acionada: false,
    novoContador: proximo,
    numeroGolpes: 1,
    multiplicadorPorGolpePercentual: 100,
    multiplicadorTotalPercentual: 100,
  };
}

/**
 * Passiva II do Bandido (Nível 20+) — Sede de Sangue (Bandido) (Contador B):
 * Função pura que gerencia o contador B de ataques básicos (independente do contador A).
 * A cada 3 ataques básicos, acumula 1 carga de +5% de dano físico (até 3 cargas).
 * Diferente do Feiticeiro, as cargas NÃO se consomem no próximo ataque comum — só são aplicadas
 * e consumidas quando "Rajada de Golpes" (nível 5) ou "Dança das Lâminas" (nível 30) disparam.
 * (Nota: Distinta da passiva racial "Sede de Sangue" do Vampiro, que cura 5% do dano físico causado).
 */
export function processarSedeDeSangueBandido(
  contadorAtual: number,
  cargasAtuais: number,
  nivel: number = 20,
  /** Limite de cargas (a Árvore pode somar +1). */
  maxCargas = 3
): {
  ganhouCarga: boolean;
  novoContador: number;
  novasCargas: number;
  bonusPercentualPorCarga: number;
} {
  if (nivel < 20) {
    return {
      ganhouCarga: false,
      novoContador: 0,
      novasCargas: 0,
      bonusPercentualPorCarga: 0,
    };
  }

  const cargasNormalizadas = Math.min(maxCargas, Math.max(0, cargasAtuais));
  const proximo = contadorAtual + 1;
  if (proximo >= 3) {
    return {
      ganhouCarga: true,
      novoContador: 0,
      novasCargas: Math.min(maxCargas, cargasNormalizadas + 1),
      bonusPercentualPorCarga: 5,
    };
  }

  return {
    ganhouCarga: false,
    novoContador: proximo,
    novasCargas: cargasNormalizadas,
    bonusPercentualPorCarga: 5,
  };
}

/**
 * Aplica e consome as cargas acumuladas de "Sede de Sangue (Bandido)" (+5% de dano físico por carga,
 * até 3 cargas) SOMENTE quando uma habilidade especial ("Rajada de Golpes") ou ultimate ("Dança das Lâminas")
 * dispara. Em ataques comuns ("Golpe Rápido"), NÃO aplica o bônus e NÃO consome as cargas.
 */
export function aplicarCargasSedeDeSangueBandido(
  danoBaseGolpe: number,
  cargasAtuais: number,
  nivel: number = 20,
  ehGolpeEspecialOuUltimate: boolean = false,
  /** Bônus do nível da Passiva II (Ascensão), em %. */
  bonusNivelPercentual = 0,
  maxCargas = 3,
  /** Pontos a mais de dano por carga (Árvore). */
  bonusPorCargaExtra = 0
): {
  danoComCargas: number;
  cargasConsumidas: number;
  cargasRestantes: number;
  percentualBonusAplicado: number;
} {
  const cargasNormalizadas = Math.min(maxCargas, Math.max(0, cargasAtuais));
  if (nivel < 20 || cargasNormalizadas <= 0) {
    return {
      danoComCargas: danoBaseGolpe,
      cargasConsumidas: 0,
      cargasRestantes: 0,
      percentualBonusAplicado: 0,
    };
  }

  if (!ehGolpeEspecialOuUltimate) {
    return {
      danoComCargas: danoBaseGolpe,
      cargasConsumidas: 0,
      cargasRestantes: cargasNormalizadas,
      percentualBonusAplicado: 0,
    };
  }

  const percentualBonusAplicado = cargasNormalizadas * (escalarPorNivelHabilidade(5, bonusNivelPercentual) + bonusPorCargaExtra);
  const danoComCargas = Math.ceil((danoBaseGolpe * (100 + percentualBonusAplicado)) / 100);

  return {
    danoComCargas,
    cargasConsumidas: cargasNormalizadas,
    cargasRestantes: 0,
    percentualBonusAplicado,
  };
}

/**
 * Ultimate do Bandido (Nível 30) — Dança das Lâminas (Contador C):
 * Função pura que gerencia o contador C de ataques básicos (independente dos contadores A e B).
 * A cada 7 ataques básicos, o turno vira "Dança das Lâminas":
 * 5 ataques consecutivos de 75% do dano físico normal cada (375% total),
 * cada um ignorando 5% da Defesa Física do alvo. Reinicia o contador C para 0.
 */
export function processarDancaDasLaminas(
  contadorAtual: number,
  nivel: number = 30,
  /** A cada quantos ataques básicos dispara (7; a Árvore pode baixar para 6). */
  limiar = 7
): {
  acionada: boolean;
  novoContador: number;
  numeroGolpes: number;
  multiplicadorPorGolpePercentual: number;
  multiplicadorTotalPercentual: number;
  ignorarDefesaFisicaPercentual: number;
} {
  if (nivel < 30) {
    return {
      acionada: false,
      novoContador: 0,
      numeroGolpes: 1,
      multiplicadorPorGolpePercentual: 100,
      multiplicadorTotalPercentual: 100,
      ignorarDefesaFisicaPercentual: 0,
    };
  }

  const proximo = contadorAtual + 1;
  if (proximo >= limiar) {
    return {
      acionada: true,
      novoContador: 0,
      numeroGolpes: 5,
      multiplicadorPorGolpePercentual: 75,
      multiplicadorTotalPercentual: 375,
      ignorarDefesaFisicaPercentual: 5,
    };
  }

  return {
    acionada: false,
    novoContador: proximo,
    numeroGolpes: 1,
    multiplicadorPorGolpePercentual: 100,
    multiplicadorTotalPercentual: 100,
    ignorarDefesaFisicaPercentual: 0,
  };
}

/**
 * Calcula um golpe completo do Bandido de forma pura, integrando:
 * - Nível 1+: Golpe Rápido (dano físico normal por Força)
 * - Nível 5+: Rajada de Golpes no contador A (a cada 3 ataques: 2 golpes de 80% cada = 160% total)
 * - Nível 12+: Passos Rápidos (+5% dano físico no cálculo base permanente)
 * - Nível 20+: Sede de Sangue (Bandido) no contador B independente (a cada 3 ataques acumula 1 carga de +5% até 3;
 *   NÃO consome em ataques comuns, só aplica e consome quando Rajada de Golpes ou Dança das Lâminas disparam)
 * - Nível 30: Dança das Lâminas no contador C independente (a cada 7 ataques: 5 golpes de 75% cada = 375% total,
 *   cada um ignorando 5% da Defesa Física do alvo, e consome cargas pendentes do nível 20)
 */
export function calcularGolpeBandido(params: {
  forcaBase: number;
  nivel: number;
  contadorRajada: number;
  contadorSedeSangue: number;
  cargasSedeSangue: number;
  contadorDanca: number;
  mitigacaoFisicaAlvo?: number;
  /** Bônus de dano de buffs (Ímpeto, Delírio), em %, somado no mesmo grupo dos outros bônus. */
  bonusDanoExtraPercentual?: number;
  /** Bônus do nível de cada habilidade (Ascensão, 2.2.1), em %. */
  /** Ajustes da Árvore dos Caminhos nos contadores (gatilho a cada 6, cargas a mais). */
  ajustes?: AjustesDaArvore;
  bonusNivel?: Partial<NiveisHabilidade>;
}): {
  habilidadeAcionada: 'Golpe Rápido' | 'Rajada de Golpes' | 'Dança das Lâminas';
  danoFisicoBase: number;
  numeroGolpes: number;
  multiplicadorPorGolpePercentual: number;
  multiplicadorTotalPercentual: number;
  danoPorGolpe: number;
  golpes: number[];
  danoBruto: number;
  ignorarDefesaFisicaPercentual: number;
  mitigacaoPorGolpeEfetiva: number;
  novoContadorRajada: number;
  novoContadorSedeSangue: number;
  novasCargasSedeSangue: number;
  cargasConsumidas: number;
  novoContadorDanca: number;
} {
  const {
    forcaBase,
    nivel,
    contadorRajada,
    contadorSedeSangue,
    cargasSedeSangue,
    contadorDanca,
    mitigacaoFisicaAlvo = 0,
  } = params;

  // Dano físico base (já inclui +5% de Passos Rápidos se nível >= 12)
  const danoFisicoBase = calcularDanoFisico(forcaBase, {
    classeId: 'bandido',
    nivel,
  });

  // Avalia contadores A (Rajada de Golpes) e C (Dança das Lâminas)
  const rajada = processarRajadaDeGolpes(contadorRajada, nivel, params.ajustes?.limiarDaEspecial);
  const danca = processarDancaDasLaminas(contadorDanca, nivel, (params.ajustes ?? AJUSTES_PADRAO_DA_ARVORE).limiarDaUltimate);

  let habilidadeAcionada: 'Golpe Rápido' | 'Rajada de Golpes' | 'Dança das Lâminas' =
    'Golpe Rápido';
  let numeroGolpes = 1;
  let multiplicadorPorGolpePercentual = 100;
  let multiplicadorTotalPercentual = 100;
  let ignorarDefesaFisicaPercentual = 0;

  if (danca.acionada) {
    habilidadeAcionada = 'Dança das Lâminas';
    numeroGolpes = danca.numeroGolpes;
    multiplicadorPorGolpePercentual = danca.multiplicadorPorGolpePercentual;
    multiplicadorTotalPercentual = danca.multiplicadorTotalPercentual;
    ignorarDefesaFisicaPercentual = danca.ignorarDefesaFisicaPercentual;
  } else if (rajada.acionada) {
    habilidadeAcionada = 'Rajada de Golpes';
    numeroGolpes = rajada.numeroGolpes;
    multiplicadorPorGolpePercentual = rajada.multiplicadorPorGolpePercentual;
    multiplicadorTotalPercentual = rajada.multiplicadorTotalPercentual;
  }

  const ehGolpeEspecialOuUltimate = danca.acionada || rajada.acionada;

  // Regra 1.2.2: o dano parte do valor SEM passivas; Passos Rápidos e as cargas somam num grupo só
  const danoFisicoBruto = calcularDanoFisico(forcaBase);
  const bonusPassosRapidos = bonusPassivaPermanenteDanoPercentual('bandido', nivel, 'fisico', params.bonusNivel?.passivaI);

  // As cargas de Sede de Sangue (Bandido) SÓ são aplicadas e consumidas se Rajada de Golpes ou Dança das Lâminas disparar
  const consumo = aplicarCargasSedeDeSangueBandido(
    danoFisicoBruto,
    cargasSedeSangue,
    nivel,
    ehGolpeEspecialOuUltimate,
    params.bonusNivel?.passivaII,
    3 + (params.ajustes ?? AJUSTES_PADRAO_DA_ARVORE).cargasExtras
  );

  // Avança o contador B independente (Sede de Sangue do Bandido) a partir das cargas restantes
  const sedeSangue = processarSedeDeSangueBandido(
    contadorSedeSangue,
    consumo.cargasRestantes,
    nivel,
    3 + (params.ajustes ?? AJUSTES_PADRAO_DA_ARVORE).cargasExtras
  );

  const danoPorGolpe = Math.max(
    GAME_CONFIG.DANO_MINIMO,
    calcularDanoComBonusSomados(danoFisicoBruto, multiplicadorPorGolpePercentual, [
      bonusPassosRapidos,
      params.bonusDanoExtraPercentual ?? 0,
      consumo.percentualBonusAplicado,
      bonusDoNivelDaAcionada(params.bonusNivel, habilidadeAcionada, 'Golpe Rápido', 'Rajada de Golpes', 'Dança das Lâminas'),
    ])
  );
  const golpes = Array.from({ length: numeroGolpes }, () => danoPorGolpe);
  const danoBruto = danoPorGolpe * numeroGolpes;
  const mitigacaoPorGolpeEfetiva = calcularMitigacaoFisicaEfetiva(
    mitigacaoFisicaAlvo,
    ignorarDefesaFisicaPercentual
  );

  return {
    habilidadeAcionada,
    danoFisicoBase,
    numeroGolpes,
    multiplicadorPorGolpePercentual,
    multiplicadorTotalPercentual,
    danoPorGolpe,
    golpes,
    danoBruto,
    ignorarDefesaFisicaPercentual,
    mitigacaoPorGolpeEfetiva,
    novoContadorRajada: rajada.novoContador,
    novoContadorSedeSangue: sedeSangue.novoContador,
    novasCargasSedeSangue: sedeSangue.novasCargas,
    cargasConsumidas: consumo.cargasConsumidas,
    novoContadorDanca: danca.novoContador,
  };
}

/**
 * Habilidade Especial do Profeta (Nível 5+) — Bênção Divina (Contador A):
 * Função pura que gerencia o contador A de ataques básicos do Profeta.
 * A cada 3 ataques básicos (3º, 6º, 9º...), ao invés de atacar, o Profeta usa "Bênção Divina":
 * recupera 15% do HP máximo (sem ultrapassar o teto), remove 1 efeito negativo ativo e reinicia o contador A.
 */
export function processarBencaoDivina(
  contadorAtual: number,
  nivel: number = 5,
  /** A cada quantos ataques básicos dispara (3; as runas de gatilho mudam). */
  limiar: number = 3
): {
  acionada: boolean;
  novoContador: number;
  percentualCuraHp: number;
} {
  if (nivel < 5) {
    return {
      acionada: false,
      novoContador: 0,
      percentualCuraHp: 0,
    };
  }

  const proximo = contadorAtual + 1;
  if (proximo >= limiar) {
    return {
      acionada: true,
      novoContador: 0,
      percentualCuraHp: 15,
    };
  }

  return {
    acionada: false,
    novoContador: proximo,
    percentualCuraHp: 0,
  };
}

/**
 * Passiva II do Profeta (Nível 20+) — Fé Inabalável (Contador B):
 * Função pura que gerencia o contador B de ataques básicos (independente do contador A).
 * A cada 3 ataques básicos, acumula 1 carga de +15% de eficácia de cura (até 2 cargas).
 */
export function processarFeInabalavel(
  contadorAtual: number,
  cargasAtuais: number,
  nivel: number = 20,
  /** Limite de cargas (a Árvore pode somar +1). */
  maxCargas = 2
): {
  ganhouCarga: boolean;
  novoContador: number;
  novasCargas: number;
  bonusEficaciaPorCargaPercentual: number;
} {
  if (nivel < 20) {
    return {
      ganhouCarga: false,
      novoContador: 0,
      novasCargas: 0,
      bonusEficaciaPorCargaPercentual: 0,
    };
  }

  const cargasNormalizadas = Math.min(maxCargas, Math.max(0, cargasAtuais));
  const proximo = contadorAtual + 1;
  if (proximo >= 3) {
    return {
      ganhouCarga: true,
      novoContador: 0,
      novasCargas: Math.min(maxCargas, cargasNormalizadas + 1),
      bonusEficaciaPorCargaPercentual: 15,
    };
  }

  return {
    ganhouCarga: false,
    novoContador: proximo,
    novasCargas: cargasNormalizadas,
    bonusEficaciaPorCargaPercentual: 15,
  };
}

/**
 * Aplica e consome as cargas acumuladas de "Fé Inabalável" (+15% de eficácia de cura por carga,
 * até 2 cargas = +30%) no próximo efeito de cura/recuperação do Profeta ("Bênção Divina" ou "Milagre Divino").
 * Em ataques comuns ("Luz Sagrada"), NÃO consome as cargas.
 */
export function aplicarCargasFeInabalavel(
  curaHpBase: number,
  cargasAtuais: number,
  nivel: number = 20,
  ehEfeitoCura: boolean = true,
  /** Bônus do nível da Passiva II (Ascensão), em %. */
  bonusNivelPercentual = 0,
  maxCargas = 2,
  /** Pontos de eficácia a mais por carga (Árvore). */
  eficaciaExtraPorCarga = 0
): {
  curaHpFinal: number;
  cargasConsumidas: number;
  cargasRestantes: number;
  percentualBonusEficacia: number;
} {
  const cargasNormalizadas = Math.min(maxCargas, Math.max(0, cargasAtuais));
  if (nivel < 20 || cargasNormalizadas <= 0) {
    return {
      curaHpFinal: curaHpBase,
      cargasConsumidas: 0,
      cargasRestantes: 0,
      percentualBonusEficacia: 0,
    };
  }

  if (!ehEfeitoCura) {
    return {
      curaHpFinal: curaHpBase,
      cargasConsumidas: 0,
      cargasRestantes: cargasNormalizadas,
      percentualBonusEficacia: 0,
    };
  }

  const percentualBonusEficacia = cargasNormalizadas * (escalarPorNivelHabilidade(15, bonusNivelPercentual) + eficaciaExtraPorCarga);
  const curaHpFinal = Number(((curaHpBase * (100 + percentualBonusEficacia)) / 100).toFixed(4));

  return {
    curaHpFinal,
    cargasConsumidas: cargasNormalizadas,
    cargasRestantes: 0,
    percentualBonusEficacia,
  };
}

/**
 * Ultimate do Profeta (Nível 30) — Milagre Divino (Contador C):
 * Função pura que gerencia o contador C de ataques básicos (independente dos contadores A e B).
 * A cada 7 ataques básicos, ativa "Milagre Divino" no lugar de um ataque comum:
 * recupera 30% do HP máximo (sem ultrapassar o teto), remove todos os efeitos negativos ativos
 * e causa 150% do dano mágico normal contra o inimigo no mesmo turno. Reinicia o contador C.
 * // aguardando sistema de efeitos/resistências (bônus temporário de +15% dano/Defesa nos turnos seguintes)
 */
export function processarMilagreDivino(
  contadorAtual: number,
  nivel: number = 30,
  /** A cada quantos ataques básicos dispara (7; a Árvore pode baixar para 6). */
  limiar = 7
): {
  acionada: boolean;
  novoContador: number;
  percentualCuraHp: number;
  multiplicadorDanoMagicoPercentual: number;
} {
  if (nivel < 30) {
    return {
      acionada: false,
      novoContador: 0,
      percentualCuraHp: 0,
      multiplicadorDanoMagicoPercentual: 100,
    };
  }

  const proximo = contadorAtual + 1;
  if (proximo >= limiar) {
    // aguardando sistema de efeitos/resistências (bônus temporário de +15% dano/Defesa nos turnos seguintes)
    return {
      acionada: true,
      novoContador: 0,
      percentualCuraHp: 30,
      multiplicadorDanoMagicoPercentual: 150,
    };
  }

  return {
    acionada: false,
    novoContador: proximo,
    percentualCuraHp: 0,
    multiplicadorDanoMagicoPercentual: 100,
  };
}

/**
 * Calcula uma ação completa do Profeta de forma pura, integrando:
 * - Nível 1+: Luz Sagrada (ataque básico de dano mágico por Inteligência)
 * - Nível 5+: Bênção Divina no contador A (a cada 3 ataques, ao invés de atacar, recupera 15% HP máx sem ultrapassar o teto)
 * - Nível 12+: Graça Divina (+10% HP máximo permanente no cálculo de status)
 * - Nível 20+: Fé Inabalável no contador B independente (a cada 3 ataques acumula 1 carga de +15% eficácia de cura até 2 cargas;
 *   aplicada e consumida no próximo efeito de cura do Profeta)
 * - Nível 30: Milagre Divino no contador C independente (a cada 7 ataques, recupera 30% HP máx sem ultrapassar o teto
 *   e causa 150% do dano mágico normal no mesmo turno)
 */
export function calcularAcaoProfeta(params: {
  inteligenciaBase: number;
  hpAtual: number;
  hpMax: number;
  nivel: number;
  contadorBencao: number;
  contadorFeInabalavel: number;
  cargasFeInabalavel: number;
  contadorMilagre: number;
  /** Bônus do nível de cada habilidade (Ascensão, 2.2.1), em %: vale no dano e na cura da habilidade. */
  /** Ajustes da Árvore dos Caminhos nos contadores (gatilho a cada 6, cargas a mais). */
  ajustes?: AjustesDaArvore;
  bonusNivel?: Partial<NiveisHabilidade>;
}): {
  habilidadeAcionada: 'Luz Sagrada' | 'Bênção Divina' | 'Milagre Divino';
  causaDano: boolean;
  danoMagicoBase: number;
  danoBruto: number;
  curaHp: number;
  novoHp: number;
  novoContadorBencao: number;
  novoContadorFeInabalavel: number;
  novasCargasFeInabalavel: number;
  cargasConsumidas: number;
  novoContadorMilagre: number;
} {
  const {
    inteligenciaBase,
    hpAtual,
    hpMax,
    nivel,
    contadorBencao,
    contadorFeInabalavel,
    cargasFeInabalavel,
    contadorMilagre,
  } = params;

  const danoMagicoBase = calcularDanoMagico(inteligenciaBase, {
    classeId: 'profeta',
    nivel,
  });

  // Avalia contadores A (Bênção Divina) e C (Milagre Divino)
  const bencao = processarBencaoDivina(contadorBencao, nivel, params.ajustes?.limiarDaEspecial);
  const ajustesProfeta = params.ajustes ?? AJUSTES_PADRAO_DA_ARVORE;
  const milagre = processarMilagreDivino(contadorMilagre, nivel, ajustesProfeta.limiarDaUltimate);

  let habilidadeAcionada: 'Luz Sagrada' | 'Bênção Divina' | 'Milagre Divino' = 'Luz Sagrada';
  let causaDano = true;
  let danoBruto = Math.max(GAME_CONFIG.DANO_MINIMO, danoMagicoBase);
  let curaHpBase = 0;

  if (milagre.acionada) {
    habilidadeAcionada = 'Milagre Divino';
    causaDano = true;
    danoBruto = Math.max(
      GAME_CONFIG.DANO_MINIMO,
      Math.ceil((danoMagicoBase * milagre.multiplicadorDanoMagicoPercentual) / 100)
    );
    curaHpBase = (hpMax * (milagre.percentualCuraHp + ajustesProfeta.curaExtraDoMilagre)) / 100;
  } else if (bencao.acionada) {
    habilidadeAcionada = 'Bênção Divina';
    // Bênção Sagrada (Árvore): a Bênção também causa dano mágico
    causaDano = ajustesProfeta.danoDaBencao > 0;
    danoBruto = causaDano ? Math.max(GAME_CONFIG.DANO_MINIMO, Math.ceil((danoMagicoBase * ajustesProfeta.danoDaBencao) / 100)) : 0;
    curaHpBase = (hpMax * (bencao.percentualCuraHp + ajustesProfeta.curaExtraDaBencao)) / 100;
  }

  const ehEfeitoCura = milagre.acionada || bencao.acionada;

  // Nível da habilidade acionada (Ascensão): aumenta o dano e a cura dela
  const bonusNivelAcionada = bonusDoNivelDaAcionada(
    params.bonusNivel,
    habilidadeAcionada,
    'Luz Sagrada',
    'Bênção Divina',
    'Milagre Divino'
  );
  if (bonusNivelAcionada > 0) {
    if (danoBruto > 0) danoBruto = Math.ceil((danoBruto * (100 + bonusNivelAcionada)) / 100);
    curaHpBase = (curaHpBase * (100 + bonusNivelAcionada)) / 100;
  }

  // Se este turno tem efeito de cura (Bênção Divina ou Milagre Divino), aplica e consome as cargas acumuladas de Fé Inabalável
  const consumo = aplicarCargasFeInabalavel(
    curaHpBase,
    cargasFeInabalavel,
    nivel,
    ehEfeitoCura,
    params.bonusNivel?.passivaII,
    2 + (params.ajustes ?? AJUSTES_PADRAO_DA_ARVORE).cargasExtras,
    ajustesProfeta.eficaciaExtraPorCarga
  );

  // Avança o contador B independente (Fé Inabalável) a partir das cargas restantes
  const feInabalavel = processarFeInabalavel(
    contadorFeInabalavel,
    consumo.cargasRestantes,
    nivel,
    2 + (params.ajustes ?? AJUSTES_PADRAO_DA_ARVORE).cargasExtras
  );

  const novoHp = ehEfeitoCura
    ? Math.min(hpMax, Number((hpAtual + consumo.curaHpFinal).toFixed(4)))
    : Math.min(hpMax, hpAtual);

  return {
    habilidadeAcionada,
    causaDano,
    danoMagicoBase,
    danoBruto,
    curaHp: consumo.curaHpFinal,
    novoHp,
    novoContadorBencao: bencao.novoContador,
    novoContadorFeInabalavel: feInabalavel.novoContador,
    novasCargasFeInabalavel: feInabalavel.novasCargas,
    cargasConsumidas: consumo.cargasConsumidas,
    novoContadorMilagre: milagre.novoContador,
  };
}

/**
 * Habilidade Especial do Samurai (Nível 5+) — Iaijutsu (Contador A):
 * Função pura que gerencia o contador A de ataques básicos do Samurai.
 * A cada 3 ataques básicos (3º, 6º, 9º...), o turno vira "Iaijutsu":
 * 220% do dano físico normal, ignorando 10% da Defesa Física do alvo, e reinicia o contador A para 0.
 */
export function processarIaijutsu(
  contadorAtual: number,
  nivel: number = 5,
  /** A cada quantos ataques básicos dispara (3; as runas de gatilho mudam). */
  limiar: number = 3
): {
  acionada: boolean;
  novoContador: number;
  multiplicadorDanoPercentual: number;
  ignorarDefesaFisicaPercentual: number;
} {
  if (nivel < 5) {
    return {
      acionada: false,
      novoContador: 0,
      multiplicadorDanoPercentual: 100,
      ignorarDefesaFisicaPercentual: 0,
    };
  }

  const proximo = contadorAtual + 1;
  if (proximo >= limiar) {
    return {
      acionada: true,
      novoContador: 0,
      multiplicadorDanoPercentual: 220,
      ignorarDefesaFisicaPercentual: 10,
    };
  }

  return {
    acionada: false,
    novoContador: proximo,
    multiplicadorDanoPercentual: 100,
    ignorarDefesaFisicaPercentual: 0,
  };
}

/**
 * Passiva II do Samurai (Nível 20+) — Foco Absoluto (Contador B):
 * Função pura que gerencia o contador B de ataques básicos (independente do contador A).
 * A cada 3 ataques básicos, acumula 1 carga de +5% de dano físico (até 3 cargas).
 * As cargas só se aplicam e se consomem quando "Iaijutsu" (nível 5) ou "Corte do Vazio" (nível 30) disparam
 * (mesmo comportamento do Bandido nível 20 — NÃO vaza para ataques comuns).
 */
export function processarFocoAbsoluto(
  contadorAtual: number,
  cargasAtuais: number,
  nivel: number = 20,
  maxCargas = 3
): {
  ganhouCarga: boolean;
  novoContador: number;
  novasCargas: number;
  bonusPercentualPorCarga: number;
} {
  return processarSedeDeSangueBandido(contadorAtual, cargasAtuais, nivel, maxCargas);
}

/**
 * Aplica e consome as cargas acumuladas de "Foco Absoluto" (+5% de dano físico por carga, até 3 cargas)
 * SOMENTE quando "Iaijutsu" ou "Corte do Vazio" disparam. Em ataques comuns ("Corte Preciso"),
 * NÃO aplica o bônus e NÃO consome as cargas.
 */
export function aplicarCargasFocoAbsoluto(
  danoBaseGolpe: number,
  cargasAtuais: number,
  nivel: number = 20,
  ehGolpeEspecialOuUltimate: boolean = false,
  /** Bônus do nível da Passiva II (Ascensão), em %. */
  bonusNivelPercentual = 0,
  maxCargas = 3,
  bonusPorCargaExtra = 0
): {
  danoComCargas: number;
  cargasConsumidas: number;
  cargasRestantes: number;
  percentualBonusAplicado: number;
} {
  return aplicarCargasSedeDeSangueBandido(
    danoBaseGolpe,
    cargasAtuais,
    nivel,
    ehGolpeEspecialOuUltimate,
    bonusNivelPercentual,
    maxCargas,
    bonusPorCargaExtra
  );
}

/**
 * Ultimate do Samurai (Nível 30) — Corte do Vazio (Contador C):
 * Função pura que gerencia o contador C de ataques básicos (independente dos contadores A e B).
 * A cada 7 ataques básicos, o turno vira "Corte do Vazio":
 * 450% do dano físico normal, ignorando 25% da Defesa Física, causando +25% de dano quando atingir
 * o Sobreescudo do alvo, e concedendo golpe adicional automático de 100% do dano físico normal
 * se o HP resultante do inimigo ficar em 20% do HP máximo dele ou menos. Reinicia o contador C.
 */
export function processarCorteDoVazio(
  contadorAtual: number,
  nivel: number = 30,
  /** A cada quantos ataques básicos dispara (7; a Árvore pode baixar para 6). */
  limiar = 7
): {
  acionada: boolean;
  novoContador: number;
  multiplicadorDanoPercentual: number;
  ignorarDefesaFisicaPercentual: number;
  bonusDanoContraSobreescudoPercentual: number;
  limitePercentualHpGolpeExtra: number;
  multiplicadorGolpeExtraPercentual: number;
} {
  if (nivel < 30) {
    return {
      acionada: false,
      novoContador: 0,
      multiplicadorDanoPercentual: 100,
      ignorarDefesaFisicaPercentual: 0,
      bonusDanoContraSobreescudoPercentual: 0,
      limitePercentualHpGolpeExtra: 0,
      multiplicadorGolpeExtraPercentual: 0,
    };
  }

  const proximo = contadorAtual + 1;
  if (proximo >= limiar) {
    return {
      acionada: true,
      novoContador: 0,
      multiplicadorDanoPercentual: 450,
      ignorarDefesaFisicaPercentual: 25,
      bonusDanoContraSobreescudoPercentual: 25,
      limitePercentualHpGolpeExtra: 20,
      multiplicadorGolpeExtraPercentual: 100,
    };
  }

  return {
    acionada: false,
    novoContador: proximo,
    multiplicadorDanoPercentual: 100,
    ignorarDefesaFisicaPercentual: 0,
    bonusDanoContraSobreescudoPercentual: 0,
    limitePercentualHpGolpeExtra: 0,
    multiplicadorGolpeExtraPercentual: 0,
  };
}

/**
 * Calcula um golpe completo do Samurai de forma pura, integrando:
 * - Nível 1+: Corte Preciso (dano físico por Força)
 * - Nível 5+: Iaijutsu no contador A (a cada 3 ataques: 220% dano físico, ignora 10% Defesa Física, consome cargas de Foco Absoluto)
 * - Nível 12+: Disciplina do Guerreiro (+2 Agilidade e +5% dano físico base permanentes)
 * - Nível 20+: Foco Absoluto no contador B independente (a cada 3 ataques acumula 1 carga de +5% até 3;
 *   só se aplica e se consome quando Iaijutsu ou Corte do Vazio disparam, nunca em ataques comuns)
 * - Nível 30: Corte do Vazio no contador C independente (a cada 7 ataques: 450% dano físico, ignora 25% Defesa Física,
 *   +25% de dano quando atingir o Sobreescudo do alvo, consome cargas de Foco Absoluto e prepara golpe extra de 100%
 *   do dano físico normal caso o inimigo fique com <= 20% do HP máximo após o golpe principal)
 */
export function calcularGolpeSamurai(params: {
  forcaBase: number;
  nivel: number;
  contadorIaijutsu: number;
  contadorFocoAbsoluto: number;
  cargasFocoAbsoluto: number;
  contadorCorteDoVazio: number;
  sobreescudoAlvo?: number;
  mitigacaoFisicaAlvo?: number;
  /** Bônus de dano de buffs (Ímpeto, Delírio), em %, somado no mesmo grupo dos outros bônus. */
  bonusDanoExtraPercentual?: number;
  /** Bônus do nível de cada habilidade (Ascensão, 2.2.1), em %. */
  /** Ajustes da Árvore dos Caminhos nos contadores (gatilho a cada 6, cargas a mais). */
  ajustes?: AjustesDaArvore;
  bonusNivel?: Partial<NiveisHabilidade>;
}): {
  habilidadeAcionada: 'Corte Preciso' | 'Iaijutsu' | 'Corte do Vazio';
  danoFisicoBase: number;
  danoBrutoPrincipal: number;
  danoGolpeExtraBase: number;
  ignorarDefesaFisicaPercentual: number;
  mitigacaoEfetiva: number;
  bonusSobreescudoCorteDoVazioAtivo: boolean;
  novoContadorIaijutsu: number;
  novoContadorFocoAbsoluto: number;
  novasCargasFocoAbsoluto: number;
  cargasConsumidas: number;
  novoContadorCorteDoVazio: number;
} {
  const {
    forcaBase,
    nivel,
    contadorIaijutsu,
    contadorFocoAbsoluto,
    cargasFocoAbsoluto,
    contadorCorteDoVazio,
    sobreescudoAlvo = 0,
    mitigacaoFisicaAlvo = 0,
  } = params;

  // Dano físico base (já inclui +5% de Disciplina do Guerreiro se nível >= 12)
  const danoFisicoBase = calcularDanoFisico(forcaBase, {
    classeId: 'samurai',
    nivel,
  });

  // Avalia contadores A (Iaijutsu) e C (Corte do Vazio)
  const iaijutsu = processarIaijutsu(contadorIaijutsu, nivel, params.ajustes?.limiarDaEspecial);
  const corteDoVazio = processarCorteDoVazio(contadorCorteDoVazio, nivel, (params.ajustes ?? AJUSTES_PADRAO_DA_ARVORE).limiarDaUltimate);

  let habilidadeAcionada: 'Corte Preciso' | 'Iaijutsu' | 'Corte do Vazio' = 'Corte Preciso';
  let multiplicadorHabilidade = 100;
  let ignorarDefesaFisicaPercentual = 0;
  let bonusSobreescudoCorteDoVazioAtivo = false;

  if (corteDoVazio.acionada) {
    habilidadeAcionada = 'Corte do Vazio';
    multiplicadorHabilidade = corteDoVazio.multiplicadorDanoPercentual;
    ignorarDefesaFisicaPercentual = corteDoVazio.ignorarDefesaFisicaPercentual;
    bonusSobreescudoCorteDoVazioAtivo = sobreescudoAlvo > 0;
  } else if (iaijutsu.acionada) {
    habilidadeAcionada = 'Iaijutsu';
    multiplicadorHabilidade = iaijutsu.multiplicadorDanoPercentual;
    ignorarDefesaFisicaPercentual = iaijutsu.ignorarDefesaFisicaPercentual;
  }

  const ehGolpeEspecialOuUltimate = corteDoVazio.acionada || iaijutsu.acionada;

  // Regra 1.2.2: o dano parte do valor SEM passivas; Disciplina, cargas e bônus contra
  // Sobreescudo somam num grupo só
  const danoFisicoBruto = calcularDanoFisico(forcaBase);
  const bonusDisciplina = bonusPassivaPermanenteDanoPercentual('samurai', nivel, 'fisico', params.bonusNivel?.passivaI);

  // Aplica e consome cargas de Foco Absoluto SOMENTE em Iaijutsu ou Corte do Vazio (nunca em ataques comuns)
  const consumo = aplicarCargasFocoAbsoluto(
    danoFisicoBruto,
    cargasFocoAbsoluto,
    nivel,
    ehGolpeEspecialOuUltimate,
    params.bonusNivel?.passivaII,
    3 + (params.ajustes ?? AJUSTES_PADRAO_DA_ARVORE).cargasExtras,
    (params.ajustes ?? AJUSTES_PADRAO_DA_ARVORE).danoExtraPorCarga
  );

  // Avança o contador B independente (Foco Absoluto) a partir das cargas restantes
  const focoAbsoluto = processarFocoAbsoluto(
    contadorFocoAbsoluto,
    consumo.cargasRestantes,
    nivel,
    3 + (params.ajustes ?? AJUSTES_PADRAO_DA_ARVORE).cargasExtras
  );

  const danoCalculado = calcularDanoComBonusSomados(danoFisicoBruto, multiplicadorHabilidade, [
    bonusDisciplina,
    params.bonusDanoExtraPercentual ?? 0,
    consumo.percentualBonusAplicado,
    bonusSobreescudoCorteDoVazioAtivo ? corteDoVazio.bonusDanoContraSobreescudoPercentual : 0,
    bonusDoNivelDaAcionada(params.bonusNivel, habilidadeAcionada, 'Corte Preciso', 'Iaijutsu', 'Corte do Vazio'),
  ]);

  const danoBrutoPrincipal = Math.max(GAME_CONFIG.DANO_MINIMO, danoCalculado);
  const danoGolpeExtraBase = Math.max(GAME_CONFIG.DANO_MINIMO, danoFisicoBase);
  const mitigacaoEfetiva = calcularMitigacaoFisicaEfetiva(
    mitigacaoFisicaAlvo,
    ignorarDefesaFisicaPercentual
  );

  return {
    habilidadeAcionada,
    danoFisicoBase,
    danoBrutoPrincipal,
    danoGolpeExtraBase,
    ignorarDefesaFisicaPercentual,
    mitigacaoEfetiva,
    bonusSobreescudoCorteDoVazioAtivo,
    novoContadorIaijutsu: iaijutsu.novoContador,
    novoContadorFocoAbsoluto: focoAbsoluto.novoContador,
    novasCargasFocoAbsoluto: focoAbsoluto.novasCargas,
    cargasConsumidas: consumo.cargasConsumidas,
    novoContadorCorteDoVazio: corteDoVazio.novoContador,
  };
}

/**
 * Executa um turno de combate de um atacante contra um defensor.
 * - Aplica mitigação do defensor (usando aplicarDano de src/game/).
 * - Respeita dano mínimo de 1.
 * - Respeita o máximo de 2 ataques por turno quando a Agilidade do atacante
 *   for o dobro ou mais da do defensor (e agilidade > 0).
 * - Se o atacante for um Vampiro e causar dano físico, aplica a passiva "Sede de Sangue" (5% de roubo de vida).
 * - Se o atacante ou defensor for Bárbaro, Cavaleiro, Feiticeiro, Bandido, Profeta ou Samurai, aplica a progressão automática de classe conforme o nível.
 */
export function turnoDeCombate(
  atacante: Combatente,
  defensor: Combatente,
  numeroTurno: number = 1,
  opcoesTurno?: OpcoesTurno
): ResultadoTurno {
  // Paralisia, Sono, Loucura ou Distração: quem está incapacitado perde a ação (e a rodada conta)
  const incapacitacao = incapacitacaoAtiva(atacante.debuffs);
  if (incapacitacao) {
    atacante.debuffs = consumirIncapacitacao(atacante.debuffs, incapacitacao);
    passarAcaoBuffs(atacante);
    const motivo = {
      distracao: 'está distraído',
      sono: 'está dormindo',
      loucura: 'está em surto de loucura',
      paralisia: 'está paralisado',
    }[incapacitacao];
    return {
      turnoLog: {
        numeroTurno,
        ataques: [
          {
            atacante: atacante.nome,
            defensor: defensor.nome,
            danoBruto: 0,
            danoEfetivo: 0,
            sobreescudoRestante: defensor.sobreescudo,
            hpRestante: defensor.hp,
            mensagem: `${atacante.nome} ${motivo} e perde a ação!`,
            ...(incapacitacao === 'distracao' ? { distraido: true } : {}),
            incapacitado: incapacitacao,
          },
        ],
        eventosEfeitos: [],
      },
      defensorHp: defensor.hp,
      defensorSobreescudo: defensor.sobreescudo,
      atacanteHp: atacante.hp,
    };
  }

  // Habilidade racial ativa: dispara sozinha com HP abaixo de 50% e depois espera a recarga (8 rodadas)
  let racialAcionada: string | undefined;
  if (
    racialDeveDisparar({
      racaId: atacante.racaId,
      hp: atacante.hp,
      hpMax: atacante.hpMax,
      recargaRestante: atacante.recargaRacialRestante,
    })
  ) {
    const racial = obterHabilidadeRacial(atacante.racaId)!;
    if (racial.tipo === 'buff') {
      // Os buffs valem já nesta ação (não esperam a próxima)
      atacante.buffs = [
        ...(atacante.buffs ?? []),
        ...adicionarBuffs([], racial.buffs).map((b) => ({ ...b, recemAplicado: false })),
      ];
      let efeitos = atacante.efeitosDefensivos ?? [];
      for (const a of racial.efeitosDefensivos ?? []) {
        efeitos = adicionarEfeitoDefensivo(efeitos, a, 0).efeitos;
      }
      atacante.efeitosDefensivos = efeitos;
      racialAcionada = racial.nome;
    } else if (atacante.classeId) {
      atacante.racialAtaquePendente = true;
      racialAcionada = racial.nome;
    }
    if (racialAcionada) {
      atacante.recargaRacialRestante = recargaRacialComGemas(GAME_CONFIG.RECARGA_HABILIDADE_RACIAL_RODADAS, atacante.equipamento?.habilidadesArmadura);
    }
  }

  // Atributos com buffs e debuffs (Exaustão) valem durante o turno inteiro; os originais voltam no fim
  const atributosOriginaisAtacante = atacante.atributos;
  const atributosOriginaisDefensor = defensor.atributos;
  atacante.atributos = atributosEfetivos(atributosOriginaisAtacante, atacante);
  defensor.atributos = atributosEfetivos(atributosOriginaisDefensor, defensor);
  try {
    const resultado = turnoDeCombateInterno(atacante, defensor, numeroTurno, opcoesTurno);
    atacante.racialAtaquePendente = false;
    if (racialAcionada && resultado.turnoLog.ataques.length > 0) {
      const primeiro = resultado.turnoLog.ataques[0];
      primeiro.racialAcionada = racialAcionada;
      primeiro.mensagem = `${atacante.nome} aciona ${racialAcionada}! ${primeiro.mensagem}`;
    }
    passarAcaoBuffs(atacante);
    return resultado;
  } finally {
    atacante.atributos = atributosOriginaisAtacante;
    defensor.atributos = atributosOriginaisDefensor;
  }
}

function atributosEfetivos(atributos: Attributes, c: Combatente): Attributes {
  const comBuffs = aplicarBuffsAosAtributos(atributos, c.buffs);
  return { ...comBuffs, agilidade: agilidadeComExaustao(comBuffs.agilidade, c.debuffs) };
}

/**
 * Fim da ação de quem atacou: os buffs recém-aplicados passam a valer e os demais perdem 1 rodada.
 * Os debuffs de duração (Enfraquecimento, Cicatrização, Pressão, Exaustão) também perdem 1 rodada.
 * O Delírio Controlado cobra HP a cada rodada dele; o risco é o desgaste, então nunca mata sozinho
 * (o HP não cai abaixo de 1).
 */
function passarAcaoBuffs(c: Combatente): void {
  if ((c.recargaRacialRestante ?? 0) > 0) {
    c.recargaRacialRestante = (c.recargaRacialRestante ?? 0) - 1;
  }
  if (c.debuffs && c.debuffs.length > 0) {
    c.debuffs = avancarDebuffs(c.debuffs).debuffs;
  }
  if (!c.buffs || c.buffs.length === 0) return;
  const avanco = avancarBuffs(c.buffs);
  c.buffs = avanco.buffs;
  if (avanco.perdaHpPercentual > 0 && c.hp > 0) {
    c.hp = Math.max(1, c.hp - Math.ceil((c.hpMax * avanco.perdaHpPercentual) / 100));
  }
}

export interface OpcoesTurno {
    /**
     * Sorteio do crítico em [0, 100) para cada golpe. Sem ele, não há crítico
     * (resolverCombate sempre passa um, derivado da semente).
     */
    sorteioCritico?: (indiceAtaque: number, indiceGolpe: number) => number;
    /** Sorteio em [0, 100) das defesas com chance (Bênção Divina), por golpe recebido. Sem ele, não disparam. */
    sorteioDefesa?: (indiceAtaque: number, indiceGolpe: number) => number;
    /** Sorteio em [0, 100) das mecânicas dos chefes do Guerreiro (determinístico pela semente). */
    sorteioMecanica?: (indice: number) => number;
    /** Sorteio em [0, 100) do ataque adicional dos emblemas (Ritmo da Tempestade). */
    sorteioAtaqueExtra?: () => number;
    /** Sorteio em [0, 100) do ataque extra por Agilidade (determinístico pela semente). Sem ele, não há ataque extra por Agilidade. */
    sorteioAgilidade?: () => number;
    /** Este é o primeiro golpe que o defensor sofre na luta (Pouso Seguro). */
    primeiroGolpeRecebido?: boolean;
    aoFinalizarAtaque?: (
      indiceAtaque: number,
      estadoDefensor: { hp: number; sobreescudo: number; hpMax: number }
    ) => { novoHpDefensor: number };
}

export interface ResultadoTurno {
  turnoLog: TurnoLog;
  defensorHp: number;
  defensorSobreescudo: number;
  atacanteHp: number;
}

function turnoDeCombateInterno(
  atacante: Combatente,
  defensor: Combatente,
  numeroTurno: number,
  opcoesTurno?: OpcoesTurno
): ResultadoTurno {
  const nivelAtacante = atacante.nivel ?? 1;
  const nivelDefensor = defensor.nivel ?? 1;

  const agilAtacante = calcularAgilidadeEfetiva(atacante.atributos.agilidade, {
    classeId: atacante.classeId,
    nivel: nivelAtacante,
  });
  const agilDefensor = calcularAgilidadeEfetiva(defensor.atributos.agilidade, {
    classeId: defensor.classeId,
    nivel: nivelDefensor,
  });

  // Ataque extra por Agilidade: uma chance (e não mais um corte seco), sorteada pela semente da luta. O Sincronismo soma 10 pontos percentuais.
  // Sem o sorteio (quem chama o turno sozinho, sem semente), não há ataque extra.
  const chanceAgilidade = chanceDeAtaqueExtraPorAgilidade(
    agilAtacante,
    agilDefensor,
    multiplicadorAgilidadeParaDuplo(atacante.buffs) < MULTIPLICADOR_AGILIDADE_DUPLO_PADRAO
  );
  const temDobroAgilidade = chanceAgilidade > 0 && !!opcoesTurno?.sorteioAgilidade && opcoesTurno.sorteioAgilidade() < chanceAgilidade * 100;
  let maxAtaques = temDobroAgilidade ? GAME_CONFIG.MAXIMO_ATAQUES_POR_TURNO : 1;
  // Ritmo da Tempestade (emblema): chance de um ataque adicional para quem ainda não ataca duas vezes
  const chanceAtaqueAdicional = atacante.equipamento?.emblemas?.chanceAtaqueAdicional ?? 0;
  let ataqueAdicionalDeEmblema = false;
  if (maxAtaques === 1 && chanceAtaqueAdicional > 0 && opcoesTurno?.sorteioAtaqueExtra && opcoesTurno.sorteioAtaqueExtra() < chanceAtaqueAdicional) {
    maxAtaques = GAME_CONFIG.MAXIMO_ATAQUES_POR_TURNO;
    ataqueAdicionalDeEmblema = true;
  }
  let acaoExtraConcedida = false;

  const classeAtacante = atacante.classeId?.trim().toLowerCase();
  const ehBarbaroAtacante = classeAtacante === 'barbaro';
  const ehCavaleiroAtacante = classeAtacante === 'cavaleiro';
  const ehFeiticeiroAtacante = classeAtacante === 'feiticeiro';
  const ehBandidoAtacante = classeAtacante === 'bandido';
  const ehProfetaAtacante = classeAtacante === 'profeta';
  const ehSamuraiAtacante = classeAtacante === 'samurai';
  // Ascensão de Habilidade (2.2.1): nível de cada habilidade de quem ataca e de quem defende
  const bonusNivelAtacante = bonusHabilidadePorAscensao(atacante.ascensaoHabilidade);
  const bonusNivelDefensor = bonusHabilidadePorAscensao(defensor.ascensaoHabilidade);

  // Determina dano do atacante (físico ou mágico, o que for maior; Feiticeiro e Profeta sempre usam dano mágico; Bandido e Samurai sempre usam dano físico)
  const danoFisico = calcularDanoFisico(atacante.atributos.forca, {
    classeId: atacante.classeId,
    nivel: nivelAtacante,
    ascensaoHabilidade: atacante.ascensaoHabilidade,
  });
  const danoMagico = calcularDanoMagico(atacante.atributos.inteligencia, {
    classeId: atacante.classeId,
    nivel: nivelAtacante,
    ascensaoHabilidade: atacante.ascensaoHabilidade,
  });
  const ehDanoFisicoPadrao =
    ehFeiticeiroAtacante || ehProfetaAtacante
      ? false
      : ehBandidoAtacante || ehSamuraiAtacante
        ? true
        : danoFisico >= danoMagico;
  const danoBasePadrao =
    ehFeiticeiroAtacante || ehProfetaAtacante
      ? danoMagico
      : ehBandidoAtacante || ehSamuraiAtacante
        ? danoFisico
        : Math.max(danoFisico, danoMagico);
  const danoBrutoPadrao = Math.max(GAME_CONFIG.DANO_MINIMO, danoBasePadrao);

  const classeDefensor = defensor.classeId?.trim().toLowerCase();
  const ehCavaleiroDefensor = classeDefensor === 'cavaleiro';

  const racaAtacante = atacante.racaId ? getRaceById(atacante.racaId) : undefined;
  const temSedeDeSangue =
    racaAtacante?.passivaRacial.efeito === 'roubarVidaDanoFisico';

  // A Vitalidade reduz o dano de TODA classe (1 ponto = 1 de Defesa Física): o Cavaleiro soma a dele dentro de aplicarDefesaCavaleiro (com Muralha de
  // Ferro e os bônus de postura); os outros personagens somam aqui. Monstros não têm classe e já trazem a DEF deles em `mitigacao`.
  const defesaPorVitalidade = defensor.classeId && !ehCavaleiroDefensor ? calcularDefesaFisica(defensor.atributos.vitalidade) : 0;
  const mitigacao = (defensor.mitigacao ?? 0) + defesaPorVitalidade;
  const ataques: AtaqueLog[] = [];

  let hpAtual = defensor.hp;
  let sobreescudoAtual = defensor.sobreescudo;
  let hpAtacanteAtual = atacante.hp;
  let contadorFuria = atacante.contadorFuriaSelvagem ?? 0;
  let contadorIra = atacante.contadorIraBarbaro ?? 0;
  let contadorPostura = atacante.contadorPosturaGuardiao ?? 0;
  let contadorJuramento = atacante.contadorJuramentoGuardiao ?? 0;
  let posturaAtacanteAtiva = atacante.posturaGuardiaoAtiva ?? false;
  let juramentoAtacanteAtivo = atacante.juramentoGuardiaoAtivo ?? false;
  let contadorExplosao = atacante.contadorExplosaoArcana ?? 0;
  let contadorAcumulo = atacante.contadorAcumuloArcano ?? 0;
  let cargasAcumulo = atacante.cargasAcumuloArcano ?? 0;
  let contadorCataclismo = atacante.contadorCataclismoArcano ?? 0;
  let contadorRajada = atacante.contadorRajadaGolpes ?? 0;
  let contadorSedeSangue = atacante.contadorSedeSangueBandido ?? 0;
  let cargasSedeSangue = atacante.cargasSedeSangueBandido ?? 0;
  let contadorDanca = atacante.contadorDancaLaminas ?? 0;
  let contadorBencao = atacante.contadorBencaoDivina ?? 0;
  let contadorFe = atacante.contadorFeInabalavel ?? 0;
  let cargasFe = atacante.cargasFeInabalavel ?? 0;
  let contadorMilagre = atacante.contadorMilagreDivino ?? 0;
  let contadorIaijutsu = atacante.contadorIaijutsu ?? 0;
  let contadorFoco = atacante.contadorFocoAbsoluto ?? 0;
  let cargasFoco = atacante.cargasFocoAbsoluto ?? 0;
  let contadorCorteVazio = atacante.contadorCorteDoVazio ?? 0;

  const posturaDefensorAtiva = defensor.posturaGuardiaoAtiva ?? false;
  const juramentoDefensorAtivo = defensor.juramentoGuardiaoAtivo ?? false;

  // Acerto crítico (Sorte): 2% + 0,1% por ponto, sorteado em cada golpe
  const chanceCriticoAtacante =
    calcularChanceCritico(atacante.atributos.sorte) + (atacante.equipamento?.bonusChanceCriticoPontos ?? 0);

  for (let i = 0; i < maxAtaques; i++) {
    if (hpAtual <= 0 || hpAtacanteAtual <= 0) break;

    let danoBruto = danoBrutoPadrao;
    let ehDanoFisico = ehDanoFisicoPadrao;
    let mitigacaoParaAtaque = mitigacao;
    let habilidadeAcionada: string | undefined;
    let instintoSobrevivenciaAtivo: boolean | undefined;
    let iraAbaixo30Ativo: boolean | undefined;
    let ultimoBastiaoAtivo: boolean | undefined;
    let posturaDefensivaAplicada: boolean | undefined;
    let juramentoDefensivoAplicado: boolean | undefined;
    let cargasAcumuloConsumidas: number | undefined;
    let cargasAcumuloRestantes: number | undefined;
    let bonusSobreescudoCataclismoAtivo: boolean | undefined;
    let numeroGolpes: number | undefined;
    let danoPorGolpe: number | undefined;
    let golpes: number[] | undefined;
    let cargasSedeSangueBandidoConsumidas: number | undefined;
    let cargasSedeSangueBandidoRestantes: number | undefined;
    let ignorarDefesaFisicaPercentual: number | undefined;
    let curaHp: number | undefined;
    let cargasFeInabalavelConsumidas: number | undefined;
    let cargasFeInabalavelRestantes: number | undefined;
    let cargasFocoAbsolutoConsumidas: number | undefined;
    let cargasFocoAbsolutoRestantes: number | undefined;
    let bonusSobreescudoCorteDoVazioAtivo: boolean | undefined;
    let golpeExtraCorteDoVazioAtivo: boolean | undefined;
    let danoGolpeExtraCorteDoVazio: number | undefined;
    let danoEfetivoGolpeExtraCorteDoVazio: number | undefined;
    let danoGolpeExtraSamuraiPotencial = 0;
    let acaoCausaDano = true;

    // Modificadores de passiva de subclasse do atacante (ex: Frenesi do Berserker).
    // Entram no mesmo grupo de soma dos outros bônus de dano (regra 1.2.2).
    const modsPassivaAtacante = obterModificadoresPassivaSubclasse({
      subclasseAtualId: atacante.subclasseAtualId,
      subclasseTiers: atacante.subclasseTiers,
      hp: hpAtacanteAtual,
      hpMax: atacante.hpMax,
      nivel: nivelAtacante,
      bonusNivelPercentual: bonusNivelAtacante.passivaI,
    });

    // Bônus de dano mágico da passiva da subclasse (ex.: Olhar Julgador do Inquisidor), com o extra contra alvo com status negativo
    const alvoComStatusNegativo =
      (defensor.statusAtivos?.length ?? 0) > 0 || condicoesDoAlvo(defensor).length > 0;
    const bonusDanoMagicoPassiva =
      (modsPassivaAtacante.bonusDanoMagicoPercentual ?? 0) +
      (alvoComStatusNegativo ? modsPassivaAtacante.bonusDanoMagicoContraStatusPercentual ?? 0 : 0);
    // Eficácia de cura da passiva da subclasse (ex.: Aura Sagrada do Sacerdote): soma com Fé Inabalável e Cicatrização
    const bonusEficaciaCuraAtacante =
      (modsPassivaAtacante.bonusEficaciaCuraPercentual ?? 0) + bonusCuraDeArmadura(atacante.equipamento?.habilidadesArmadura);
    // O Profeta calcula a ação da classe antes da habilidade equipada: se a habilidade da subclasse tomar o lugar, a cura da classe é desfeita
    const hpAntesAcaoProfeta = hpAtacanteAtual;

    // Bônus de dano de buffs de quem ataca (Ímpeto Imprudente e Delírio Controlado): entram na soma de cada caminho
    const impetoNesteAtaque =
      atacante.impeto && atacante.impeto.ataquesRestantes > 0 ? atacante.impeto : undefined;
    // Debuffs: o Enfraquecimento de quem ataca reduz o dano; o Ponto Fraco do alvo aumenta (e é consumido no golpe)
    const pontoFracoNesteAtaque = percentualPontoFraco(defensor.debuffs);
    // O tipo de dano do golpe padrão: Feiticeiro e Profeta causam dano mágico; as demais classes, o do atributo maior
    const tipoDanoDaClasse: 'fisico' | 'magico' =
      ehFeiticeiroAtacante || ehProfetaAtacante ? 'magico' : ehDanoFisicoPadrao ? 'fisico' : 'magico';
    // Monstro Enfurecido (Caçada): abaixo de 50% de HP ganha +20% de dano, na mesma soma dos outros bônus
    const enfurecidoNesteAtaque =
      atacante.enfurecido === true &&
      atacante.hpMax > 0 &&
      hpAtacanteAtual < (atacante.hpMax * (atacante.enfurecidoLimiarPercentual ?? GAME_CONFIG.ENFURECIDO_LIMIAR_HP_PERCENTUAL)) / 100;
    // Habilidades de armadura que dependem do estado da luta (HP de quem ataca, HP e Enfurecido do alvo)
    const estadoArmadura: EstadoGolpeArmadura = {
      hpAtacante: hpAtacanteAtual,
      hpMaxAtacante: atacante.hpMax,
      sobreescudoAtacante: atacante.sobreescudo,
      sobreescudoMaxAtacante: atacante.equipamento?.sobreescudoMaximo ?? 0,
      hpAlvo: hpAtual,
      hpMaxAlvo: defensor.hpMax,
      alvoEnfurecido:
        defensor.enfurecido === true &&
        defensor.hpMax > 0 &&
        hpAtual < (defensor.hpMax * (defensor.enfurecidoLimiarPercentual ?? GAME_CONFIG.ENFURECIDO_LIMIAR_HP_PERCENTUAL)) / 100,
      rodada: numeroTurno,
      primeiraAcao: numeroTurno === 1 && i === 0,
      frenesiAtivo: (atacante.frenesiRestante ?? 0) > 0,
      auraGelidaPronta: auraGelidaProntaDeArmadura(atacante.ultimaRodadaDeAtaque, numeroTurno),
      bloqueioOfensivoPronto: atacante.bloqueioOfensivoPronto === true,
    };
    const contextoEmblema = contextoDeEmblema(atacante, defensor, hpAtual, hpAtacanteAtual, sobreescudoAtual);
    const bonusDanoArmadura = bonusDanoDeArmadura(atacante.equipamento?.habilidadesArmadura, estadoArmadura);
    const bonusDanoBuffsPorTipo = (tipo: 'fisico' | 'magico'): number =>
      bonusDanoArmadura +
      (enfurecidoNesteAtaque ? GAME_CONFIG.ENFURECIDO_BONUS_DANO_PERCENTUAL : 0) +
      bonusDanoPassivasMonstro(atacante, hpAtacanteAtual, numeroTurno) +
      bonusDanoDaMecanica(atacante.mecanicaChefe) +
      bonusDanoContraAMecanica(defensor.mecanicaChefe) +
      (tipo === 'fisico'
        ? atacante.equipamento?.bonusDanoFisicoPercentual ?? 0
        : atacante.equipamento?.bonusDanoMagicoPercentual ?? 0) +
      (impetoNesteAtaque?.bonusDanoPercentual ?? 0) +
      bonusDanoDosBuffs(atacante.buffs, tipo) +
      bonusDanoDosDebuffs(atacante.debuffs) +
      bonusDanoCondicionalDeEmblemas(atacante.equipamento?.emblemas, contextoEmblema) +
      bonusDosGatilhos(atacante.gatilhosEmblema, numeroTurno).dano +
      (i > 0 ? atacante.equipamento?.emblemas?.danoGolpesSeguidosPercentual ?? 0 : 0) +
      (defensor.chefe === true ? atacante.equipamento?.contraChefes?.danoPercentual ?? 0 : 0) +
      pontoFracoNesteAtaque;
    const bonusDanoBuffs = bonusDanoBuffsPorTipo(
      ehBarbaroAtacante || ehCavaleiroAtacante || ehBandidoAtacante || ehSamuraiAtacante
        ? 'fisico'
        : tipoDanoDaClasse
    );
    let debuffsNovosNoAlvo: AplicacaoDebuff[] | undefined;
    // Foco: este ataque ignora parte da defesa do inimigo (consumido ao atacar)
    const focoNesteAtaque = atacante.focoProximoAtaque ?? 0;

    if (ehBarbaroAtacante) {
      const golpe = calcularGolpeBarbaro({
        ajustes: ajustesComRunas(atacante.equipamento?.habilidadesArmadura),
        forcaBase: atacante.atributos.forca,
        hpAtual: hpAtacanteAtual,
        hpMax: atacante.hpMax,
        nivel: nivelAtacante,
        contadorFuria,
        contadorIra,
        bonusDanoExtraPercentual: modsPassivaAtacante.bonusDanoFisicoPercentual + bonusDanoBuffs,
        bonusNivel: bonusNivelAtacante,
      });
      danoBruto = golpe.danoBruto;
      contadorFuria = golpe.novoContadorFuria;
      contadorIra = golpe.novoContadorIra;
      habilidadeAcionada = golpe.habilidadeAcionada;
      instintoSobrevivenciaAtivo = golpe.instintoAtivo;
      iraAbaixo30Ativo = golpe.iraAbaixo30Ativo;
    } else if (ehCavaleiroAtacante) {
      const golpeCavaleiro = calcularAtaqueCavaleiro({
        ajustes: ajustesComRunas(atacante.equipamento?.habilidadesArmadura),
        forcaBase: atacante.atributos.forca,
        nivel: nivelAtacante,
        contadorPostura,
        contadorJuramento,
        bonusNivel: bonusNivelAtacante,
      });
      danoBruto =
        bonusDanoBuffs !== 0
          ? Math.max(
              GAME_CONFIG.DANO_MINIMO,
              Math.ceil((golpeCavaleiro.danoBruto * Math.max(0, 100 + bonusDanoBuffs)) / 100)
            )
          : golpeCavaleiro.danoBruto;
      contadorPostura = golpeCavaleiro.novoContadorPostura;
      contadorJuramento = golpeCavaleiro.novoContadorJuramento;
      habilidadeAcionada = golpeCavaleiro.habilidadeAcionada;
      if (golpeCavaleiro.ativouPostura) {
        posturaAtacanteAtiva = true;
      }
      if (golpeCavaleiro.ativouJuramento) {
        juramentoAtacanteAtivo = true;
      }
    } else if (ehFeiticeiroAtacante) {
      const golpeFeiticeiro = calcularGolpeFeiticeiro({
        ajustes: ajustesComRunas(atacante.equipamento?.habilidadesArmadura),
        inteligenciaBase: atacante.atributos.inteligencia,
        nivel: nivelAtacante,
        contadorExplosao,
        contadorAcumulo,
        cargasAcumulo,
        contadorCataclismo,
        sobreescudoAlvo: sobreescudoAtual,
        mitigacaoMagicaAlvo: mitigacao,
        bonusDanoExtraPercentual: bonusDanoBuffs,
        bonusNivel: bonusNivelAtacante,
      });
      danoBruto = golpeFeiticeiro.danoBruto;
      mitigacaoParaAtaque = golpeFeiticeiro.mitigacaoEfetiva;
      contadorExplosao = golpeFeiticeiro.novoContadorExplosao;
      contadorAcumulo = golpeFeiticeiro.novoContadorAcumulo;
      cargasAcumulo = golpeFeiticeiro.novasCargasAcumulo;
      contadorCataclismo = golpeFeiticeiro.novoContadorCataclismo;
      habilidadeAcionada = golpeFeiticeiro.habilidadeAcionada;
      cargasAcumuloConsumidas = golpeFeiticeiro.cargasConsumidas;
      cargasAcumuloRestantes = golpeFeiticeiro.novasCargasAcumulo;
      bonusSobreescudoCataclismoAtivo = golpeFeiticeiro.bonusSobreescudoCataclismoAtivo;
    } else if (ehBandidoAtacante) {
      const golpeBandido = calcularGolpeBandido({
        ajustes: ajustesComRunas(atacante.equipamento?.habilidadesArmadura),
        forcaBase: atacante.atributos.forca,
        nivel: nivelAtacante,
        contadorRajada,
        contadorSedeSangue,
        cargasSedeSangue,
        contadorDanca,
        mitigacaoFisicaAlvo: mitigacao,
        bonusDanoExtraPercentual: bonusDanoBuffs,
        bonusNivel: bonusNivelAtacante,
      });
      danoBruto = golpeBandido.danoBruto;
      mitigacaoParaAtaque = golpeBandido.mitigacaoPorGolpeEfetiva;
      contadorRajada = golpeBandido.novoContadorRajada;
      contadorSedeSangue = golpeBandido.novoContadorSedeSangue;
      cargasSedeSangue = golpeBandido.novasCargasSedeSangue;
      contadorDanca = golpeBandido.novoContadorDanca;
      habilidadeAcionada = golpeBandido.habilidadeAcionada;
      numeroGolpes = golpeBandido.numeroGolpes;
      danoPorGolpe = golpeBandido.danoPorGolpe;
      golpes = golpeBandido.golpes;
      cargasSedeSangueBandidoConsumidas = golpeBandido.cargasConsumidas;
      cargasSedeSangueBandidoRestantes = golpeBandido.novasCargasSedeSangue;
      ignorarDefesaFisicaPercentual = golpeBandido.ignorarDefesaFisicaPercentual;
    } else if (ehProfetaAtacante) {
      const acaoProfeta = calcularAcaoProfeta({
        ajustes: ajustesComRunas(atacante.equipamento?.habilidadesArmadura),
        inteligenciaBase: atacante.atributos.inteligencia,
        hpAtual: hpAtacanteAtual,
        hpMax: atacante.hpMax,
        nivel: nivelAtacante,
        contadorBencao,
        contadorFeInabalavel: contadorFe,
        cargasFeInabalavel: cargasFe,
        contadorMilagre,
        bonusNivel: bonusNivelAtacante,
      });
      // Cicatrização reduz a cura do Profeta (Bênção e Milagre)
      const fatorCuraProfeta = Math.max(0, fatorCuraPercentual(atacante.debuffs) + bonusEficaciaCuraAtacante) / 100;
      const curaProfeta = acaoProfeta.curaHp * fatorCuraProfeta;
      danoBruto =
        acaoProfeta.causaDano && bonusDanoBuffs + bonusDanoMagicoPassiva !== 0
          ? Math.max(
              GAME_CONFIG.DANO_MINIMO,
              Math.ceil((acaoProfeta.danoBruto * Math.max(0, 100 + bonusDanoBuffs + bonusDanoMagicoPassiva)) / 100)
            )
          : acaoProfeta.danoBruto;
      acaoCausaDano = acaoProfeta.causaDano;
      hpAtacanteAtual =
        fatorCuraProfeta === 1
          ? acaoProfeta.novoHp
          : Math.min(atacante.hpMax, hpAtacanteAtual + curaProfeta);
      contadorBencao = acaoProfeta.novoContadorBencao;
      contadorFe = acaoProfeta.novoContadorFeInabalavel;
      cargasFe = acaoProfeta.novasCargasFeInabalavel;
      contadorMilagre = acaoProfeta.novoContadorMilagre;
      habilidadeAcionada = acaoProfeta.habilidadeAcionada;
      curaHp = curaProfeta;
      cargasFeInabalavelConsumidas = acaoProfeta.cargasConsumidas;
      cargasFeInabalavelRestantes = acaoProfeta.novasCargasFeInabalavel;
    } else if (ehSamuraiAtacante) {
      const golpeSamurai = calcularGolpeSamurai({
        ajustes: ajustesComRunas(atacante.equipamento?.habilidadesArmadura),
        forcaBase: atacante.atributos.forca,
        nivel: nivelAtacante,
        contadorIaijutsu,
        contadorFocoAbsoluto: contadorFoco,
        cargasFocoAbsoluto: cargasFoco,
        contadorCorteDoVazio: contadorCorteVazio,
        sobreescudoAlvo: sobreescudoAtual,
        mitigacaoFisicaAlvo: mitigacao,
        bonusDanoExtraPercentual: bonusDanoBuffs,
        bonusNivel: bonusNivelAtacante,
      });
      danoBruto = golpeSamurai.danoBrutoPrincipal;
      danoGolpeExtraSamuraiPotencial = golpeSamurai.danoGolpeExtraBase;
      mitigacaoParaAtaque = golpeSamurai.mitigacaoEfetiva;
      contadorIaijutsu = golpeSamurai.novoContadorIaijutsu;
      contadorFoco = golpeSamurai.novoContadorFocoAbsoluto;
      cargasFoco = golpeSamurai.novasCargasFocoAbsoluto;
      contadorCorteVazio = golpeSamurai.novoContadorCorteDoVazio;
      habilidadeAcionada = golpeSamurai.habilidadeAcionada;
      ignorarDefesaFisicaPercentual = golpeSamurai.ignorarDefesaFisicaPercentual;
      cargasFocoAbsolutoConsumidas = golpeSamurai.cargasConsumidas;
      cargasFocoAbsolutoRestantes = golpeSamurai.novasCargasFocoAbsoluto;
      bonusSobreescudoCorteDoVazioAtivo = golpeSamurai.bonusSobreescudoCorteDoVazioAtivo;
    } else if (bonusDanoBuffs !== 0) {
      // Combatentes sem classe (monstros): os bônus e debuffs de dano (Enfraquecimento, Ponto Fraco...) valem igual
      danoBruto = Math.max(
        GAME_CONFIG.DANO_MINIMO,
        Math.ceil((danoBruto * Math.max(0, 100 + bonusDanoBuffs)) / 100)
      );
    }

    let novoImpeto: Combatente['impeto'];
    let novoFoco: number | undefined;
    let buffsAplicados: string[] | undefined;
    let debuffsAplicados: string[] | undefined;
    let statusForcadosNoAlvo: EfeitoStatus[] | undefined;
    let golpesMarcadores = 0;
    let elementoDaHabilidade: Elemento | undefined;
    let statusComChance: { status: EfeitoStatus; chanceExtraPercentual?: number }[] | undefined;
    let inversaoDeSorte: ResultadoHabilidade['inversaoDeSorte'];
    let ignorarResistenciaElementalDoGolpe = false;
    let danoAcumulativoUsado: number | undefined;

    // Interceptação de Habilidade equipada (subclasse ou customizada)
    let resultadoHabilidadeInterceptada: ResultadoHabilidade | undefined;
    let efeitosDefensivosAplicados: TipoEfeitoDefensivo[] | undefined;
    // Habilidade racial de ataque (Vampiro, Draconiano): no lugar do 1º ataque da ação em que disparou
    // Habilidade de monstro (Caçada): a cada N ataques entra no lugar do ataque básico
    const acaoMonstro = atacante.classeId
      ? undefined
      : atacante.mecanicaChefe
        ? escolherAcaoMecanica(atacante.mecanicaChefe, {
            sorteio: (indice) => opcoesTurno?.sorteioMecanica?.(indice) ?? 50,
            alvo: { atributos: defensor.atributos },
            debuffsDoChefe: atacante.debuffs,
          })
        : escolherAcaoMonstro(atacante);
    const defHabMonstro = acaoMonstro
      ? definicaoDaAcaoMonstro(acaoMonstro, ehDanoFisicoPadrao ? 'fisico' : 'magico')
      : undefined;
    const racialDeAtaque =
      i === 0 && atacante.racialAtaquePendente && atacante.racaId
        ? definicaoRacialDeAtaque(atacante.racaId, atacante.linhagem)
        : undefined;
    let elementoRacial: Elemento | undefined;
    if ((atacante.classeId && (racialDeAtaque || atacante.habilidadesEquipadas)) || defHabMonstro) {
      const slot = atacante.classeId ? obterSlotAcionado(atacante.classeId, habilidadeAcionada) : null;
      const habEquipada = slot && atacante.habilidadesEquipadas ? atacante.habilidadesEquipadas[slot] : undefined;
      // Habilidade de subclasse só vale com a subclasse ativa e o tier do espaço comprado (2.1.4); senão age a da classe
      const habId = habEquipada && habilidadeLiberadaPorTier(habEquipada, atacante) ? habEquipada : undefined;
      const defHab =
        racialDeAtaque?.definicao ?? (habId ? obterHabilidade(habId) : undefined) ?? defHabMonstro;
      if (racialDeAtaque) {
        elementoRacial = racialDeAtaque.elemento;
      }
      if (defHab) {
        const tipoPrevisto = defHab.tipoDano ?? 'fisico';
        const danoBasePlano = tipoPrevisto === 'fisico' ? danoFisico : danoMagico;
        const passivasClasse = separarPassivasDanoDaClasse({
          classeId: atacante.classeId ?? '',
          danoBasePlano,
          hp: hpAtacanteAtual,
          hpMax: atacante.hpMax,
          nivel: nivelAtacante,
          bonusNivelPassivaI: bonusNivelAtacante.passivaI,
        });
        const danoBase = passivasClasse.danoBase;
        const ctxHab: ContextoHabilidade = {
          atacante: {
            hp: hpAtacanteAtual,
            hpMax: atacante.hpMax,
            nivel: nivelAtacante,
          },
          alvo: {
            hp: hpAtual,
            hpMax: defensor.hpMax,
            sobreescudo: sobreescudoAtual,
            mitigacaoFisica: mitigacao,
            mitigacaoMagica: mitigacao,
            condicoes: condicoesDoAlvo(defensor),
            marcas: defensor.marcas ?? 0,
            elemento: defensor.elementoAtaque,
          },
          danoBase,
          marcasExtras: valorDosGanchos(atacante.equipamento?.habilidadesArmadura, ['marca-limite-mais']),
          bonusDanoExtraPercentual:
            passivasClasse.bonusDanoPercentual +
            (tipoPrevisto === 'fisico' ? modsPassivaAtacante.bonusDanoFisicoPercentual : bonusDanoMagicoPassiva),
        };

        const resHab = comModificadoresDaArvore(aplicarBonusElemental(defHab.executar(ctxHab)), atacante.equipamento?.habilidadesArmadura, (idx) => opcoesTurno?.sorteioCritico?.(i, idx));
        if (resHab.tipoDano !== tipoPrevisto) {
          throw new Error(
            `Tipo de dano retornado (${resHab.tipoDano}) difere do tipo de dano definido na habilidade "${defHab.id}" (${tipoPrevisto}).`
          );
        }

        // Dano ofensivo (catálogo 1.2): bônus acumulado e Ímpeto entram na mesma soma
        const bonusAcumulativo = resHab.acumulativo ? atacante.danoAcumulativoPercentual ?? 0 : 0;
        const ctxResolvido: ContextoHabilidade = {
          ...ctxHab,
          bonusDanoExtraPercentual:
            (ctxHab.bonusDanoExtraPercentual ?? 0) +
            bonusAcumulativo +
            // Acúmulo Arcano do Feiticeiro: as cargas gastas neste ataque valem também para a habilidade equipada
            (ehFeiticeiroAtacante && !racialDeAtaque && cargasAcumuloConsumidas
              ? aplicarCargasAcumuloArcano(0, cargasAcumuloConsumidas, nivelAtacante, bonusNivelAtacante.passivaII)
                  .percentualBonusAplicado
              : 0) +
            bonusDanoBuffsPorTipo(tipoPrevisto) +
            // Nível da habilidade equipada no espaço (Ascensão, 2.2.1); a racial de ataque não tem nível
            (!racialDeAtaque && slot ? bonusNivelAtacante[slot] : 0),
        };
        const { danoBruto: novoDanoBruto, mitigacaoEfetiva } = resolverDanoHabilidade(
          resHab,
          ctxResolvido
        );
        if (resHab.acumulativo) {
          danoAcumulativoUsado = bonusAcumulativo;
          atacante.danoAcumulativoPercentual = Math.min(
            resHab.acumulativo.limitePercentual,
            bonusAcumulativo + resHab.acumulativo.percentualPorAtaque
          );
        }
        if (resHab.impeto && resHab.impeto.ataques > 0) {
          novoImpeto = {
            ataquesRestantes: resHab.impeto.ataques,
            bonusDanoPercentual: resHab.impeto.bonusDanoPercentual,
            reducaoDefesaPercentual: resHab.impeto.reducaoDefesaPercentual,
          };
        }
        ignorarResistenciaElementalDoGolpe = resHab.ignorarResistenciaElemental === true;

        // Atributos e buffs (catálogo 1.2): valem a partir da próxima ação
        if (resHab.buffs && resHab.buffs.length > 0) {
          atacante.buffs = adicionarBuffs(atacante.buffs, resHab.buffs);
          buffsAplicados = resHab.buffs.map((b) => (b.tipo === 'atributo' ? `atributo:${b.atributo}` : b.tipo));
        }
        // Buffs com chance (ex.: Sincronismo do Quatro Ventos, 30%): o sorteio é o do próprio ataque (golpe 99, fora dos golpes reais)
        for (const { buff, chancePercentual } of resHab.buffsComChance ?? []) {
          const sorteio = opcoesTurno?.sorteioCritico?.(i, 99);
          if (sorteio !== undefined && sorteio < chancePercentual) {
            atacante.buffs = adicionarBuffs(atacante.buffs, [buff]);
            buffsAplicados = [...(buffsAplicados ?? []), buff.tipo === 'atributo' ? `atributo:${buff.atributo}` : buff.tipo];
          }
        }
        if (resHab.foco && resHab.foco.ignorarDefesaPercentual > 0) {
          novoFoco = Math.min(100, resHab.foco.ignorarDefesaPercentual);
        }
        // Debuffs e controle (catálogo 1.2): valem no inimigo a partir da próxima ação dele
        if (resHab.efeitosNoAlvo && resHab.efeitosNoAlvo.length > 0) {
          debuffsNovosNoAlvo = resHab.efeitosNoAlvo;
          debuffsAplicados = resHab.efeitosNoAlvo.map((d) => d.tipo);
        }
        if (resHab.statusForcadosNoAlvo && resHab.statusForcadosNoAlvo.length > 0) {
          statusForcadosNoAlvo = resHab.statusForcadosNoAlvo;
        }
        inversaoDeSorte = resHab.inversaoDeSorte;
        elementoDaHabilidade = resHab.elemento;
        if (resHab.statusComChanceNoAlvo && resHab.statusComChanceNoAlvo.length > 0) {
          statusComChance = resHab.statusComChanceNoAlvo;
        }
        if (resHab.marcar) {
          golpesMarcadores = Math.max(1, resHab.numeroGolpes ?? 1);
        }
        // Aceleração: +1 ação extra neste round (uma vez por turno)
        if (resHab.acaoExtra && !acaoExtraConcedida) {
          acaoExtraConcedida = true;
          maxAtaques += 1;
        }

        danoBruto = novoDanoBruto;
        habilidadeAcionada = resHab.nome;
        ehDanoFisico = resHab.tipoDano === 'fisico';
        mitigacaoParaAtaque = mitigacaoEfetiva;
        acaoCausaDano = true;
        golpes = undefined;
        numeroGolpes = undefined;
        danoPorGolpe = undefined;
        // Golpe Duplo / Dano Replicado: vários golpes na mesma ação, cada um com o dano da habilidade
        if (resHab.numeroGolpes && resHab.numeroGolpes > 1) {
          numeroGolpes = resHab.numeroGolpes;
          danoPorGolpe = novoDanoBruto;
          golpes = Array.from({ length: resHab.numeroGolpes }, () => novoDanoBruto);
          danoBruto = novoDanoBruto * resHab.numeroGolpes;
        }
        // Árvore dos Caminhos: golpe a mais (Finta, Dança da Lâmina Solitária)
        {
          const fracaoExtra = Math.max(
            golpeExtraDaArvore(atacante.equipamento?.habilidadesArmadura, resHab.nome, (idx) => opcoesTurno?.sorteioCritico?.(i, idx)),
            resHab.nome === 'Corte Relâmpago' ? pedraAtivaEm(atacante.gemasNaLuta?.arvorePedra, numeroTurno)?.golpeExtra ?? 0 : 0
          );
          if (fracaoExtra > 0 && golpes) {
            golpes = [...golpes, Math.max(GAME_CONFIG.DANO_MINIMO, Math.floor(novoDanoBruto * fracaoExtra))];
            numeroGolpes = golpes.length;
            danoBruto = golpes.reduce((acc, val) => acc + val, 0);
          }
        }
        // (o ataque racial não mexe nisso: a cura da classe continua valendo junto dele)
        if (ehProfetaAtacante && !racialDeAtaque) {
          hpAtacanteAtual = hpAntesAcaoProfeta;
          cargasFe += cargasFeInabalavelConsumidas ?? 0;
        }
        curaHp = undefined;
        instintoSobrevivenciaAtivo = undefined;
        iraAbaixo30Ativo = undefined;
        if (!ehFeiticeiroAtacante || racialDeAtaque) {
          cargasAcumuloConsumidas = undefined;
          cargasAcumuloRestantes = undefined;
        }
        bonusSobreescudoCataclismoAtivo = undefined;
        cargasSedeSangueBandidoConsumidas = undefined;
        cargasSedeSangueBandidoRestantes = undefined;
        ignorarDefesaFisicaPercentual = resHab.ignorarDefesaPercentual;
        cargasFeInabalavelConsumidas = undefined;
        cargasFeInabalavelRestantes = undefined;
        cargasFocoAbsolutoConsumidas = undefined;
        cargasFocoAbsolutoRestantes = undefined;
        bonusSobreescudoCorteDoVazioAtivo = undefined;
        golpeExtraCorteDoVazioAtivo = undefined;
        danoGolpeExtraCorteDoVazio = undefined;
        danoEfetivoGolpeExtraCorteDoVazio = undefined;
        danoGolpeExtraSamuraiPotencial = 0;

        resultadoHabilidadeInterceptada = resHab;

        // Mitigação e defesa (catálogo 1.2): efeitos que a habilidade coloca em quem a usou
        if (resHab.efeitosNoUsuario && resHab.efeitosNoUsuario.length > 0) {
          const sobreescudoMaxAtacante = calcularSobreescudoMax(atacante.atributos.vitalidade, {
            classeId: atacante.classeId,
            nivel: nivelAtacante,
            subclasseAtualId: atacante.subclasseAtualId,
            subclasseTiers: atacante.subclasseTiers,
            ascensaoHabilidade: atacante.ascensaoHabilidade,
          });
          let efeitosAtacante = atacante.efeitosDefensivos ?? [];
          for (const aplicacao of resHab.efeitosNoUsuario) {
            const res = adicionarEfeitoDefensivo(efeitosAtacante, aplicacao, sobreescudoMaxAtacante);
            efeitosAtacante = res.efeitos;
            atacante.sobreescudo =
              Math.max(0, atacante.sobreescudo - res.sobreescudoRemovido) + res.sobreescudoGanho;
          }
          atacante.efeitosDefensivos = efeitosAtacante;
          efeitosDefensivosAplicados = resHab.efeitosNoUsuario.map((a) => a.efeito);
        }
      }
    }

    const runasAcionadas = new Set<string>();
    // Árvore dos Caminhos: o que o ataque base ganha (a habilidade equipada que trocou o ataque já foi tratada acima)
    if (acaoCausaDano && !resultadoHabilidadeInterceptada) {
      const armaduraDaArvore = atacante.equipamento?.habilidadesArmadura;
      const sorteioDaArvore = (idx: number) => opcoesTurno?.sorteioCritico?.(i, idx);
      if (!acaoExtraConcedida && ataqueDuploDaArvore(armaduraDaArvore, habilidadeAcionada ?? '', sorteioDaArvore)) {
        acaoExtraConcedida = true;
        maxAtaques += 1;
      }
      const statusDaArvore = statusExtraDaArvore(armaduraDaArvore, habilidadeAcionada ?? '');
      if (statusDaArvore.length > 0) statusComChance = [...(statusComChance ?? []), ...statusDaArvore];
      const fracaoExtraBase = golpeExtraDaArvore(armaduraDaArvore, habilidadeAcionada ?? '', sorteioDaArvore);
      if (fracaoExtraBase > 0 && golpes && golpes.length > 0) {
        golpes = [...golpes, Math.max(GAME_CONFIG.DANO_MINIMO, Math.floor(golpes[0] * fracaoExtraBase))];
        numeroGolpes = golpes.length;
        danoBruto = golpes.reduce((acc, val) => acc + val, 0);
      }
      // Runa Eco: a Especial se repete com parte do dano (um golpe a mais na mesma ação)
      const acaoDaRunaBase = acaoDaRunaNoGolpe(atacante.classeId, habilidadeAcionada);
      const fracaoDoEco = acaoDaRunaBase ? ecoDaRuna(armaduraDaArvore, acaoDaRunaBase) : 0;
      if (fracaoDoEco > 0 && danoBruto > 0) {
        runasAcionadas.add('eco');
        const golpesAntes = golpes && golpes.length > 0 ? golpes : [danoBruto];
        golpes = [...golpesAntes, Math.max(GAME_CONFIG.DANO_MINIMO, Math.floor(golpesAntes.reduce((acc, val) => acc + val, 0) * fracaoDoEco))];
        numeroGolpes = golpes.length;
        danoPorGolpe = golpes[0];
        danoBruto = golpes.reduce((acc, val) => acc + val, 0);
      }
    }

    // Pedra angular: a Queimadura garantida vai no próximo golpe que causa dano
    if (acaoCausaDano && atacante.gemasNaLuta?.arvorePedra?.queimaduraGarantida) {
      atacante.gemasNaLuta.arvorePedra.queimaduraGarantida = false;
      statusForcadosNoAlvo = [...(statusForcadosNoAlvo ?? []), 'queimadura'];
    }
    // Runas: Contágio (básico) e Corte Profundo (Especial) aplicam o status sorteado
    const acaoDaRuna = acaoDaRunaNoGolpe(atacante.classeId, habilidadeAcionada);
    const runasDoAtacante = temRunaNoMotor(atacante.equipamento?.habilidadesArmadura) ? atacante.equipamento?.habilidadesArmadura : undefined;
    if (acaoCausaDano && acaoDaRuna && runasDoAtacante) {
      const statusDaRuna = statusDasRunas(runasDoAtacante, acaoDaRuna, (idx) => opcoesTurno?.sorteioCritico?.(i, idx));
      if (statusDaRuna.length > 0) {
        statusForcadosNoAlvo = [...(statusForcadosNoAlvo ?? []), ...statusDaRuna];
        runasAcionadas.add(acaoDaRuna === 'basico' ? 'contagio' : 'corte');
      }
    }
    // Árvore dos Caminhos (defesa): o que a habilidade acionada concede a quem a usou
    if (acaoCausaDano && atacante.equipamento?.habilidadesArmadura) {
      const hArv = atacante.equipamento.habilidadesArmadura;
      const nome = habilidadeAcionada ?? '';
      const tetoEscudo = atacante.equipamento.sobreescudoMaximo ?? 0;
      const darSobreescudo = (percentual: number) => {
        if (percentual > 0 && tetoEscudo > 0)
          atacante.sobreescudo = Math.min(Math.max(tetoEscudo, atacante.sobreescudo), atacante.sobreescudo + Math.ceil((tetoEscudo * percentual) / 100));
      };
      if (nome === 'Postura do Guardião' && valorDosGanchos(hArv, ['postura-da-dano']) > 0) {
        atacante.buffs = adicionarBuffs(atacante.buffs, [{ tipo: 'bonusDano', percentual: valorDosGanchos(hArv, ['postura-da-dano']), tipoDano: 'fisico', rodadas: 2 }]);
      }
      if (nome === 'Fúria Selvagem') darSobreescudo(valorDosGanchos(hArv, ['bar-furia-da-escudo']));
      if (nome === 'Ira do Bárbaro' && valorDosGanchos(hArv, ['bar-ira-reduz']) > 0) {
        const reducao = valorDosGanchos(hArv, ['bar-ira-reduz']);
        let efeitosIra = atacante.efeitosDefensivos ?? [];
        for (const efeito of ['resistenciaFisica', 'resistenciaMagica'] as const) {
          efeitosIra = adicionarEfeitoDefensivo(efeitosIra, { efeito, valorPercentual: reducao, duracaoRodadas: 2 }, tetoEscudo).efeitos;
        }
        atacante.efeitosDefensivos = efeitosIra;
      }
      // Escudo Partilhado: a Habilidade Especial dá Sobreescudo, até 3 vezes por luta
      const bonusEspecial = valorDosGanchos(hArv, ['especial-sobreescudo']);
      if (bonusEspecial > 0 && atacante.classeId && obterSlotAcionado(atacante.classeId, nome) === 'habilidadeEspecial') {
        const usos = ((atacante.gemasNaLuta ??= { golpesSeguidos: 0 }).arvoreUsos ??= {});
        if ((usos['especial-sobreescudo'] ?? 0) < 3) {
          usos['especial-sobreescudo'] = (usos['especial-sobreescudo'] ?? 0) + 1;
          darSobreescudo(bonusEspecial);
        }
      }
    }

    // Runas: o que a habilidade usada concede ou custa (Escudo, Barreira, Purga, Reverberação, Renascimento, Grito, Aniquilar)
    if (acaoDaRuna && runasDoAtacante) {
      const estadoDaRuna = (atacante.gemasNaLuta ??= { golpesSeguidos: 0 });
      if (acaoDaRuna === 'basico') estadoDaRuna.runaBasicos = (estadoDaRuna.runaBasicos ?? 0) + 1;
      const sorteioDaRuna = (idx: number) => opcoesTurno?.sorteioCritico?.(i, idx);
      const escudoDaRuna = sobreescudoDasRunas(runasDoAtacante, acaoDaRuna, estadoDaRuna.runaBasicos ?? 0);
      if (escudoDaRuna > 0) {
        runasAcionadas.add(acaoDaRuna === 'basico' ? 'escudo' : 'barreira');
        const ganho = Math.ceil((atacante.hpMax * escudoDaRuna) / 100);
        const teto = atacante.equipamento?.sobreescudoMaximo ?? 0;
        atacante.sobreescudo = teto > 0 ? Math.min(Math.max(teto, atacante.sobreescudo), atacante.sobreescudo + ganho) : atacante.sobreescudo + ganho;
      }
      if (purgaDaRuna(runasDoAtacante, acaoDaRuna, sorteioDaRuna) && (atacante.debuffs?.length ?? 0) > 0) {
        runasAcionadas.add('purga');
        atacante.debuffs = atacante.debuffs!.slice(1);
      }
      if (reverberacaoDaRuna(runasDoAtacante, acaoDaRuna, sorteioDaRuna)) {
        runasAcionadas.add('reverb');
        const teto = ajustesComRunas(runasDoAtacante).limiarDaUltimate - 1;
        const adiantar = (c: number) => Math.min(teto, c + 1);
        if (ehBarbaroAtacante) contadorIra = adiantar(contadorIra);
        else if (ehCavaleiroAtacante) contadorJuramento = adiantar(contadorJuramento);
        else if (ehFeiticeiroAtacante) contadorCataclismo = adiantar(contadorCataclismo);
        else if (ehBandidoAtacante) contadorDanca = adiantar(contadorDanca);
        else if (ehProfetaAtacante) contadorMilagre = adiantar(contadorMilagre);
        else if (ehSamuraiAtacante) contadorCorteVazio = adiantar(contadorCorteVazio);
      }
      const curaDaRuna = curaDaUltimateDaRuna(runasDoAtacante, acaoDaRuna);
      if (curaDaRuna > 0 && hpAtacanteAtual > 0) {
        runasAcionadas.add('renasc');
        const fator = Math.max(0, fatorCuraPercentual(atacante.debuffs)) / 100;
        hpAtacanteAtual = Math.min(atacante.hpMax, hpAtacanteAtual + Math.floor((atacante.hpMax * curaDaRuna * fator) / 100));
      }
      const grito = acaoCausaDano ? gritoDaRuna(runasDoAtacante, acaoDaRuna) : 0;
      if (grito > 0) {
        runasAcionadas.add('grito');
        const atual = defensor.debuffs?.find((d) => d.tipo === 'enfraquecimento');
        if (!atual || (atual.percentual ?? 0) <= grito) defensor.debuffs = adicionarDebuffs(defensor.debuffs, [{ tipo: 'enfraquecimento', percentual: grito, rodadas: RODADAS_DO_GRITO }]);
      }
      if (custoDoAniquilar(runasDoAtacante, acaoDaRuna)) {
        atacante.debuffs = adicionarDebuffs(atacante.debuffs, [{ tipo: 'reducaoDefesa', percentual: CUSTO_DAS_RUNAS.aniquilarMitigacao, rodadas: CUSTO_DAS_RUNAS.aniquilarRodadas }]);
      }
    }

    // Ímpeto Imprudente: este ataque gasta 1 dos N; uma nova aplicação (da habilidade usada agora) vale a partir do próximo
    if (impetoNesteAtaque && atacante.impeto) {
      const restantes = atacante.impeto.ataquesRestantes - 1;
      atacante.impeto = restantes > 0 ? { ...atacante.impeto, ataquesRestantes: restantes } : undefined;
    }
    if (novoImpeto) {
      atacante.impeto = novoImpeto;
    }
    // Foco: o ataque que usou o Foco o consome; um novo Foco vale a partir do próximo
    if (acaoCausaDano && focoNesteAtaque > 0) {
      atacante.focoProximoAtaque = undefined;
    }
    if (novoFoco !== undefined) {
      atacante.focoProximoAtaque = novoFoco;
    }
    // Milagre Divino (ultimate do Profeta): +15% de dano e de defesa nas 2 rodadas seguintes (decisão do Yuri, 09/10/2026)
    if (habilidadeAcionada === 'Milagre Divino') {
      atacante.buffs = adicionarBuffs(atacante.buffs, [
        {
          tipo: 'bonusDanoDefesa',
          id: 'milagreDivino',
          danoPercentual: GAME_CONFIG.MILAGRE_DIVINO_BONUS_PERCENTUAL,
          defesaPercentual: GAME_CONFIG.MILAGRE_DIVINO_BONUS_PERCENTUAL,
          rodadas: GAME_CONFIG.MILAGRE_DIVINO_BONUS_RODADAS,
        },
      ]);
    }
    // Ladrão de Vigor (habilidade de armadura): cada golpe que acerta enfraquece o alvo
    const enfraquecimentoLadrao = acaoCausaDano ? ladraoDeVigorDeArmadura(atacante.equipamento?.habilidadesArmadura) : 0;
    if (enfraquecimentoLadrao > 0) {
      const atual = defensor.debuffs?.find((d) => d.tipo === 'enfraquecimento');
      if (!atual || (atual.percentual ?? 0) <= enfraquecimentoLadrao) {
        defensor.debuffs = adicionarDebuffs(defensor.debuffs, [{ tipo: 'enfraquecimento', percentual: enfraquecimentoLadrao, rodadas: 2 }]);
      }
    }
    // Marca do Apocalipse (gema): o primeiro golpe da luta enfraquece o alvo por 3 rodadas
    const marcaDoApocalipse = acaoCausaDano ? marcaDoApocalipseDeGemas(atacante.equipamento?.habilidadesArmadura) : 0;
    if (marcaDoApocalipse > 0 && atacante.gemasNaLuta?.marcaDoApocalipseAplicada !== true) {
      (atacante.gemasNaLuta ??= { golpesSeguidos: 0 }).marcaDoApocalipseAplicada = true;
      defensor.debuffs = adicionarDebuffs(defensor.debuffs, [{ tipo: 'enfraquecimento', percentual: marcaDoApocalipse, rodadas: 3 }]);
    }
    // Ponto Fraco: o golpe que o aproveitou o consome; um novo Ponto Fraco vale a partir do próximo golpe
    if (acaoCausaDano && pontoFracoNesteAtaque > 0) {
      defensor.debuffs = consumirPontoFraco(defensor.debuffs);
    }
    if (debuffsNovosNoAlvo && acaoCausaDano) {
      defensor.debuffs = adicionarDebuffs(defensor.debuffs, debuffsNovosNoAlvo);
    }
    // Marca: cada golpe da habilidade marcadora coloca 1 marca no alvo
    if (golpesMarcadores > 0 && acaoCausaDano) {
      adicionarMarcas(defensor, golpesMarcadores, valorDosGanchos(atacante.equipamento?.habilidadesArmadura, ['marca-limite-mais']));
    }

    // Identifica se o golpe atual possui elemento (via habilidade de classe cadastrada ou elementoAtaque do combatente/monstro)
    let elementoGolpe: Elemento | undefined;
    if (acaoCausaDano) {
      // Habilidade de registro com elemento próprio (ex.: subclasses) vale mais que o elemento da classe
      elementoGolpe = elementoDaHabilidade;
      if (elementoGolpe === undefined && atacante.classeId && habilidadeAcionada) {
        const classeDef = getClassById(atacante.classeId);
        if (classeDef) {
          const { ataqueBasico, habilidadeEspecial, ultimate } = classeDef.progressao;
          if (habilidadeAcionada === ataqueBasico.nome) {
            elementoGolpe = ataqueBasico.elemento;
          } else if (habilidadeAcionada === habilidadeEspecial.nome) {
            elementoGolpe = habilidadeEspecial.elemento;
          } else if (habilidadeAcionada === ultimate.nome) {
            elementoGolpe = ultimate.elemento;
          }
        }
      }
      // Elemento escolhido pelo Feiticeiro: nas habilidades da classe sem elemento próprio (1.5.2)
      if (elementoGolpe === undefined && atacante.elementoDaClasse !== undefined) {
        elementoGolpe = atacante.elementoDaClasse;
      }
      if (elementoGolpe === undefined && elementoRacial !== undefined) {
        elementoGolpe = elementoRacial;
      }
      if (elementoGolpe === undefined && atacante.elementoAtaque !== undefined) {
        // Subespécie de dois elementos: alternam por rodada (o primeiro na 1ª rodada)
        elementoGolpe = atacante.elementoAlternado
          ? elementoDaArmaNaRodada([atacante.elementoAtaque, atacante.elementoAlternado], numeroTurno)
          : atacante.elementoAtaque;
      }
      // Elemento da arma equipada (com dois elementos, alternam por rodada)
      if (elementoGolpe === undefined && atacante.equipamento) {
        elementoGolpe = elementoDaArmaNaRodada(atacante.equipamento.elementosArma, numeroTurno);
      }
    }

    // Cálculo elemental na ordem exigida:
    // (a) dano bruto normal já calculado acima
    // (b) obtém modificadores do alvo (monstro pelo campo dele, ou personagem via obterModificadoresRaciais)
    // (c) calcula o multiplicador com calcularMultiplicadorElemental
    // (d) aplica com aplicarMultiplicadorElemental sobre o dano bruto
    // (e) segue o fluxo já existente: mitigação → Sobreescudo → HP
    let multiplicadorElemental: number | undefined;
    let reacaoElemental: ReacaoElemental | undefined;

    if (acaoCausaDano && elementoGolpe !== undefined) {
      const modsRaciaisDefensor = defensor.racaId
        ? obterModificadoresRaciais(defensor.racaId, defensor.linhagem)
        : {};
      const modificadoresCombinados = combinarModificadores(
        modsRaciaisDefensor,
        defensor.modificadoresElementais ?? {}
      );
      // Dano Elemental Forçado: ignora resistências e imunidades do alvo; fraquezas continuam valendo
      const modificadoresAlvo: ModificadoresElementais = ignorarResistenciaElementalDoGolpe
        ? {
            ...modificadoresCombinados,
            [elementoGolpe]: Math.max(0, modificadoresCombinados[elementoGolpe] ?? 0),
          }
        : modificadoresCombinados;

      multiplicadorElemental = calcularMultiplicadorElemental(elementoGolpe, modificadoresAlvo);
      reacaoElemental = obterTextoReacaoElemental(elementoGolpe, modificadoresAlvo);
      danoBruto = aplicarMultiplicadorElemental(danoBruto, multiplicadorElemental);

      if (golpes && golpes.length > 0) {
        golpes = golpes.map((g) =>
          aplicarMultiplicadorElemental(g, multiplicadorElemental as number)
        );
        danoPorGolpe = golpes[0];
        danoBruto = golpes.reduce((acc, val) => acc + val, 0);
      }

      // Dano elemental de quem ataca: o +10% da arma elemental e as habilidades de armadura (somam entre si)
      const bonusElementalAtacante =
        bonusDanoElementalDeArmadura(
          atacante.equipamento?.habilidadesArmadura,
          atacante.equipamento?.elementosArma,
          elementoGolpe,
          estadoArmadura
        ) +
        (atacante.equipamento?.emblemas?.danoElemental[elementoGolpe] ?? 0) +
        bonusElementalCondicionalDeEmblemas(atacante.equipamento?.emblemas, elementoGolpe, contextoEmblema) +
        // Subespécie de elemento intensificado: +50% nos golpes elementais (1.11.3)
        (atacante.danoElementalPercentual ?? 0);
      if (bonusElementalAtacante > 0) {
        const aplicarBonus = (v: number): number => Math.floor((v * (100 + bonusElementalAtacante)) / 100);
        danoBruto = aplicarBonus(danoBruto);
        if (golpes && golpes.length > 0) {
          golpes = golpes.map(aplicarBonus);
          danoPorGolpe = golpes[0];
          danoBruto = golpes.reduce((acc, val) => acc + val, 0);
        }
        if (danoGolpeExtraSamuraiPotencial > 0) {
          danoGolpeExtraSamuraiPotencial = aplicarBonus(danoGolpeExtraSamuraiPotencial);
        }
      }
    }

    // No Ar (habilidade de armadura): +10% nas habilidades de vários golpes
    const bonusVariosGolpes = acaoCausaDano
      ? bonusDanoVariosGolpesDeArmadura(atacante.equipamento?.habilidadesArmadura, golpes?.length ?? 0)
      : 0;
    if (bonusVariosGolpes > 0 && golpes) {
      golpes = golpes.map((g) => Math.floor((g * (100 + bonusVariosGolpes)) / 100));
      danoPorGolpe = golpes[0];
      danoBruto = golpes.reduce((acc, val) => acc + val, 0);
    }

    // Investida Voraz (emblema): do segundo golpe em diante da mesma ação, +% de dano
    const bonusGolpesSeguidos = atacante.equipamento?.emblemas?.danoGolpesSeguidosPercentual ?? 0;
    if (acaoCausaDano && bonusGolpesSeguidos > 0 && golpes && golpes.length > 1) {
      golpes = golpes.map((g, indice) => (indice === 0 ? g : Math.floor((g * (100 + bonusGolpesSeguidos)) / 100)));
      danoPorGolpe = golpes[0];
      danoBruto = golpes.reduce((acc, val) => acc + val, 0);
    }

    // Balanceamento 2.4: o ajuste de dano total da classe do atacante (antes da defesa e do crítico)
    const fatorDaClasse = acaoCausaDano ? fatorDeDanoDaClasse(atacante.classeId) : 100;
    if (fatorDaClasse !== 100) {
      const ajustar = (v: number): number => Math.max(GAME_CONFIG.DANO_MINIMO, Math.floor((v * fatorDaClasse) / 100));
      danoBruto = ajustar(danoBruto);
      if (golpes && golpes.length > 0) {
        golpes = golpes.map(ajustar);
        danoPorGolpe = golpes[0];
        danoBruto = golpes.reduce((acc, val) => acc + val, 0);
      }
      if (danoGolpeExtraSamuraiPotencial > 0) {
        danoGolpeExtraSamuraiPotencial = ajustar(danoGolpeExtraSamuraiPotencial);
      }
    }

    // Roadmap 1.3: tipo do golpe (Contusão/Corte/Perfuração da arma, ou mágico) contra o corpo do alvo.
    // Multiplicador à parte do elemental (±25%), aplicado antes de defesa e crítico.
    let tipoGolpe: TipoGolpe | undefined;
    let multiplicadorTipoDano: number | undefined;
    let reacaoTipoDano: 'fraqueza' | 'resistência' | undefined;
    if (acaoCausaDano) {
      tipoGolpe = ehDanoFisico ? atacante.tipoDanoFisico : 'magico';
      const corpo = reacaoDoCorpo(defensor, tipoGolpe);
      if (corpo.fatorPercentual !== 100) {
        multiplicadorTipoDano = corpo.fatorPercentual / 100;
        reacaoTipoDano = corpo.reacao;
        const fator = corpo.fatorPercentual;
        const aplicar = (v: number): number => Math.floor((v * fator) / 100);
        danoBruto = aplicar(danoBruto);
        if (golpes && golpes.length > 0) {
          golpes = golpes.map(aplicar);
          danoPorGolpe = golpes[0];
          danoBruto = golpes.reduce((acc, val) => acc + val, 0);
        }
        if (danoGolpeExtraSamuraiPotencial > 0) {
          danoGolpeExtraSamuraiPotencial = aplicar(danoGolpeExtraSamuraiPotencial);
        }
      }
    }

    // Gemas (Grau II): o dano das gemas forma um grupo à parte, aplicado depois da fraqueza do corpo e antes da defesa
    if (acaoCausaDano && atacante.equipamento?.habilidadesArmadura) {
      const slotDaGema = atacante.classeId ? obterSlotAcionado(atacante.classeId, habilidadeAcionada) : null;
      const bonusDanoGemas = (pedraAtivaEm(atacante.gemasNaLuta?.arvorePedra, numeroTurno)?.dano ?? 0) + bonusDanoDeGemas(atacante.equipamento.habilidadesArmadura, {
        rodada: numeroTurno,
        tipoDeAcao: slotDaGema === 'ultimate' ? 'ultimate' : slotDaGema === 'habilidadeEspecial' ? 'especial' : 'basico',
        alvoComSobreescudo: sobreescudoAtual > 0,
        hpAlvo: hpAtual,
        hpMaxAlvo: defensor.hpMax,
        golpesSeguidos: atacante.gemasNaLuta?.golpesSeguidos ?? 0,
        contraFraqueza: reacaoElemental === 'fraqueza' || reacaoTipoDano === 'fraqueza',
        golpeElemental: elementoGolpe !== undefined,
        estrelaDoAlvo: defensor.estrelaDoMonstro,
        hpAtacante: hpAtacanteAtual,
        hpMaxAtacante: atacante.hpMax,
        atacanteComSobreescudo: atacante.sobreescudo > 0,
        alvoSobStatus: (defensor.statusAtivos?.length ?? 0) > 0 || condicoesDoAlvo(defensor).length > 0,
        alvoMarcado: (defensor.marcas ?? 0) > 0,
        habilidade: habilidadeAcionada,
      }) + (acaoDaRuna && runasDoAtacante
        ? bonusDanoDasRunas(runasDoAtacante, {
            tipoDeAcao: acaoDaRuna,
            golpesSemSerAtingido: atacante.gemasNaLuta?.runaImpeto ?? 0,
            hpAlvo: hpAtual,
            hpMaxAlvo: defensor.hpMax,
            hpAtacante: hpAtacanteAtual,
            hpMaxAtacante: atacante.hpMax,
            alvoComSobreescudo: sobreescudoAtual > 0,
          })
        : 0);
      if (acaoDaRuna && runasDoAtacante) {
        for (const id of runasQueMexeramNoDano(runasDoAtacante, { tipoDeAcao: acaoDaRuna, golpesSemSerAtingido: atacante.gemasNaLuta?.runaImpeto ?? 0, hpAlvo: hpAtual, hpMaxAlvo: defensor.hpMax, hpAtacante: hpAtacanteAtual, hpMaxAtacante: atacante.hpMax, alvoComSobreescudo: sobreescudoAtual > 0 })) runasAcionadas.add(id);
      }
      // Runa Quebra-escudo: a Ultimate tira metade do Sobreescudo do alvo antes do golpe
      const quebra = acaoDaRuna && runasDoAtacante ? quebraDoEscudoDaRuna(runasDoAtacante, acaoDaRuna) : 0;
      if (quebra > 0 && sobreescudoAtual > 0) sobreescudoAtual = Math.floor(sobreescudoAtual * (1 - quebra));
      if (bonusDanoGemas > 0 || (runasDoAtacante && bonusDanoGemas !== 0)) {
        const aplicarGemas = (v: number): number => Math.floor((v * (100 + bonusDanoGemas)) / 100);
        danoBruto = aplicarGemas(danoBruto);
        if (golpes && golpes.length > 0) {
          golpes = golpes.map(aplicarGemas);
          danoPorGolpe = golpes[0];
          danoBruto = golpes.reduce((acc, val) => acc + val, 0);
        }
        if (danoGolpeExtraSamuraiPotencial > 0) danoGolpeExtraSamuraiPotencial = aplicarGemas(danoGolpeExtraSamuraiPotencial);
      }
    }

    // Bloco C: o golpe pode encerrar status de controle do defensor
    let statusEncerrado: 'congelamento' | 'paralisia' | undefined;
    if (acaoCausaDano) {
      if (elementoGolpe === 'fogo') {
        // Congelamento: o dano de fogo encerra a lentidão antes do fim
        const semGelo = removerLentidaoDeOrigem(defensor.debuffs, 'congelamento');
        if (semGelo.removeu) {
          defensor.debuffs = semGelo.debuffs;
          statusEncerrado = 'congelamento';
        }
      }
      // Paralisia: ao ser atingido o alvo acorda e perde Agilidade por 2 rodadas
      const lentidaoAoAcordar = EFEITOS_STATUS.paralisia.lentidaoAoAcordar;
      if (lentidaoAoAcordar && danoBruto > 0) {
        const acordou = acordarDaParalisia(defensor.debuffs, lentidaoAoAcordar);
        if (acordou.acordou) {
          defensor.debuffs = acordou.debuffs;
          statusEncerrado = 'paralisia';
        }
      }
    }

    // Modificadores de passiva de subclasse do defensor (ex: Casca de Pedra do Colosso)
    const modsPassivaDefensor = obterModificadoresPassivaSubclasse({
      subclasseAtualId: defensor.subclasseAtualId,
      subclasseTiers: defensor.subclasseTiers,
      hp: hpAtual,
      hpMax: defensor.hpMax,
      nivel: nivelDefensor,
      bonusNivelPercentual: bonusNivelDefensor.passivaI,
    });
    // Ímpeto Imprudente do defensor: a defesa dele cai enquanto durar (o Cavaleiro calcula a própria defesa à parte)
    const impetoDefensor =
      defensor.impeto && defensor.impeto.ataquesRestantes > 0 ? defensor.impeto : undefined;
    // Ajuste da defesa do defensor: Ímpeto (−), Foco do atacante (−) e Delírio Controlado (+); 100 = sem ajuste
    const fatorDefesaPercentual =
      acaoCausaDano
        ? ((100 - (impetoDefensor?.reducaoDefesaPercentual ?? 0)) *
            (100 - focoNesteAtaque) *
            (100 - ignorarDefesaDeEmblemas(atacante.equipamento?.emblemas, contextoEmblema)) *
            (100 +
              bonusDefesaDosBuffs(defensor.buffs) +
              bonusMitigacaoDeArmadura(defensor.equipamento?.habilidadesArmadura, hpAtual, defensor.hpMax, numeroTurno) +
              (defensor.equipamento?.emblemas?.defPercentual ?? 0) +
              bonusDosGatilhos(defensor.gatilhosEmblema, numeroTurno).def) *
            (100 - reducaoDefesaPorPressao(defensor.debuffs, hpAtual, defensor.hpMax)) *
            (100 - reducaoDefesaDosDebuffs(defensor.debuffs))) /
          10_000_000_000
        : 100;
    if (fatorDefesaPercentual !== 100 && !ehCavaleiroDefensor) {
      mitigacaoParaAtaque = Math.floor(
        (mitigacaoParaAtaque * Math.max(0, fatorDefesaPercentual)) / 100
      );
    }

    // Gemas: Penetração de defesa (golpe físico) e de resistência mágica (golpe mágico) ignoram parte da mitigação do alvo
    const penetracaoGemas = acaoCausaDano
      ? Math.min(100, penetracaoDeGemas(atacante.equipamento?.habilidadesArmadura, ehDanoFisico) + penetracaoDaArvore(atacante.equipamento?.habilidadesArmadura, habilidadeAcionada) + (acaoDaRuna ? penetracaoDasRunas(runasDoAtacante, acaoDaRuna) : 0))
      : 0;
    if (penetracaoGemas > 0) mitigacaoParaAtaque = Math.floor((mitigacaoParaAtaque * (100 - penetracaoGemas)) / 100);

    // Efeitos de Mitigação e defesa do defensor (Resistências, Contrapeso, Absorção Mágica, Imortalidade...)
    const efeitosDefensor = defensor.efeitosDefensivos ?? [];
    // Gemas: o primeiro golpe recebido pode ser ignorado por completo (bônus secundário)
    const ignorouPrimeiroGolpe =
      acaoCausaDano &&
      opcoesTurno?.primeiroGolpeRecebido === true &&
      (opcoesTurno?.sorteioDefesa?.(i, 2) ?? 100) < chanceDeIgnorarPrimeiroGolpeDeGemas(defensor.equipamento?.habilidadesArmadura);
    const defensorImortal = acaoCausaDano && (estaImortal(efeitosDefensor) || ignorouPrimeiroGolpe);
    // Resistência racial de dano recebido (1.4.1/1.4.2) entra na mesma soma, junto das reduções dos efeitos
    const resistenciaRacialDefensor = acaoCausaDano ? obterResistenciasRaciais(defensor.racaId) : undefined;
    const reducaoDosEfeitosAtivos = acaoCausaDano
      ? reducaoDanoRecebidoPorEfeitos(efeitosDefensor, {
          ehDanoFisico,
          hp: hpAtual,
          hpMax: defensor.hpMax,
        })
      : 0;
    const reducaoPorEfeitos = acaoCausaDano
      ? reducaoDosEfeitosAtivos +
        (pedraAtivaEm(defensor.gemasNaLuta?.arvorePedra, numeroTurno)?.reducao ?? 0) +
        // Aumento de Bloqueio (habilidade de armadura): com uma habilidade defensiva ativa, +10% de redução
        bonusBloqueioDeArmadura(defensor.equipamento?.habilidadesArmadura, reducaoDosEfeitosAtivos) +
        // Bênção Divina (habilidade de armadura): chance por golpe recebido, na mesma soma com teto de 80%
        bencaoDivinaDeArmadura(defensor.equipamento?.habilidadesArmadura, opcoesTurno?.sorteioDefesa?.(i, 0)) +
        reducaoPrimeiroGolpeDeArmadura(defensor.equipamento?.habilidadesArmadura, opcoesTurno?.primeiroGolpeRecebido === true) +
        // Gemas: Pele de Obsidiana, Escudo Prismático, Véu das Sombras e Mestre das Rodadas
        reducaoRecebidaDeGemas(defensor.equipamento?.habilidadesArmadura, {
          ehDanoFisico,
          golpeElemental: elementoGolpe !== undefined,
          primeiroGolpeRecebido: opcoesTurno?.primeiroGolpeRecebido === true,
          rodadasSemDano: Math.max(0, numeroTurno - 1 - (defensor.gemasNaLuta?.ultimaRodadaDanoRecebido ?? 0)),
          hp: hpAtual,
          hpMax: defensor.hpMax,
          comSobreescudo: sobreescudoAtual > 0,
        }) +
        (ehDanoFisico
          ? resistenciaRacialDefensor?.danoFisicoPercentual ?? 0
          : resistenciaRacialDefensor?.danoMagicoPercentual ?? 0) +
        reducaoDanoPassivasMonstro(defensor, hpAtual, sobreescudoAtual, ehDanoFisico) +
        bonusDosGatilhos(defensor.gatilhosEmblema, numeroTurno).reducao +
        (atacante.chefe === true ? defensor.equipamento?.contraChefes?.reducaoPercentual ?? 0 : 0) +
        reducaoDanoDeEmblemas(defensor.equipamento?.emblemas, ehDanoFisico, atacante.chefe === true, {
          veneno: atacante.statusAtivos?.includes('veneno') === true,
          negativo: (atacante.statusAtivos?.length ?? 0) > 0 || condicoesDoAlvo(atacante).length > 0,
        })
      : 0;

    // Regra 1.2.2: as reduções de dano recebido somam, com teto de 80%
    // (no Cavaleiro, a soma é feita dentro de aplicarDefesaCavaleiro, junto das reduções dele)
    const reducaoRecebidaTotal =
      (ehDanoFisico
        ? modsPassivaDefensor.reducaoDanoFisicoRecebidoPercentual
        : modsPassivaDefensor.reducaoDanoMagicoRecebidoPercentual ?? 0) +
      reducaoDaPassivaDaArvore(defensor.equipamento?.habilidadesArmadura, ehDanoFisico) +
      reducaoPorEfeitos;
    if (!ehCavaleiroDefensor && acaoCausaDano && reducaoRecebidaTotal > 0) {
      const reducaoLimitada = limitarReducaoDanoPercentual(reducaoRecebidaTotal);
      if (golpes && golpes.length > 1) {
        golpes = golpes.map((g) => reduzirDanoPercentual(g, reducaoLimitada));
        danoPorGolpe = golpes[0];
        danoBruto = golpes.reduce((acc, val) => acc + val, 0);
      } else {
        danoBruto = reduzirDanoPercentual(danoBruto, reducaoLimitada);
      }
      if (ehDanoFisico && danoGolpeExtraSamuraiPotencial > 0) {
        danoGolpeExtraSamuraiPotencial = reduzirDanoPercentual(
          danoGolpeExtraSamuraiPotencial,
          reducaoLimitada
        );
      }
    }
    const sobreescudoDefensorAntes = sobreescudoAtual;

    // Crítico: cada golpe sorteia; o dano dobra depois da defesa
    let golpesCriticos = 0;
    const multiplicadorCriticoDoGolpe = (indiceGolpe: number): number => {
      if (!acaoCausaDano || !opcoesTurno?.sorteioCritico) {
        return 1;
      }
      // Crítico das habilidades de armadura; "contra fraqueza" = o golpe acertou fraqueza de elemento ou de tipo
      const chanceDoGolpe =
        chanceCriticoAtacante +
        (pedraAtivaEm(atacante.gemasNaLuta?.arvorePedra, numeroTurno)?.critico ?? 0) +
        bonusCriticoCondicionalDeEmblemas(atacante.equipamento?.emblemas, contextoEmblema) +
        bonusCriticoDeArmadura(
          atacante.equipamento?.habilidadesArmadura,
          estadoArmadura,
          reacaoElemental === 'fraqueza' || reacaoTipoDano === 'fraqueza',
          indiceGolpe
        );
      const mult = multiplicadorCritico(
        opcoesTurno.sorteioCritico(i, indiceGolpe),
        chanceDoGolpe
      );
      if (mult > 1) {
        golpesCriticos++;
        // Reforço Crítico, Brilho Crítico e Fulgor Crítico (habilidades de armadura)
        return criticoComReducaoDeGemas(
          multiplicadorCriticoDeArmadura(mult, atacante.equipamento?.habilidadesArmadura, elementoGolpe !== undefined) *
            fatorDanoCriticoDeEmblemas(atacante.equipamento?.emblemas, contextoEmblema),
          reducaoDeDanoCriticoDeGemas(defensor.equipamento?.habilidadesArmadura)
        );
      }
      return mult;
    };

    let danoEfetivo: number;
    if (!acaoCausaDano) {
      danoEfetivo = 0;
    } else if (defensorImortal) {
      // Imortalidade Breve: o golpe não causa dano nenhum
      danoEfetivo = 0;
    } else if (golpes && golpes.length > 1) {
      let totalEfetivoGolpes = 0;
      for (const [indiceGolpe, danoGolpeIndividual] of golpes.entries()) {
        const multCritico = multiplicadorCriticoDoGolpe(indiceGolpe);
        if (ehCavaleiroDefensor) {
          const defRes = aplicarDefesaCavaleiro({
            danoBruto: danoGolpeIndividual,
            mitigacaoBase: mitigacaoParaAtaque,
            vitalidadeBase: defensor.atributos.vitalidade,
            sobreescudoAtual,
            hpAtual,
            hpMax: defensor.hpMax,
            nivel: nivelDefensor,
            ascensaoHabilidade: defensor.ascensaoHabilidade,
            ehDanoFisico,
            posturaAtiva: posturaDefensorAtiva,
            juramentoAtivo: juramentoDefensorAtivo,
            fatorDoJuramento: fatorDoJuramentoDaArvore(defensor.equipamento?.habilidadesArmadura),
            multiplicadorPosDefesa: multCritico,
            reducaoDanoExtraPercentual: reducaoPorEfeitos,
            fatorDefesaPercentual,
          });
          sobreescudoAtual = defRes.sobreescudo;
          hpAtual = defRes.hp;
          totalEfetivoGolpes += defRes.danoEfetivo;
          ultimoBastiaoAtivo = defRes.ultimoBastiaoAtivo;
          posturaDefensivaAplicada = defRes.posturaAplicada;
          juramentoDefensivoAplicado = defRes.juramentoAplicado;
        } else {
          const resGolpe = aplicarDano(
            danoGolpeIndividual,
            mitigacaoParaAtaque,
            sobreescudoAtual,
            hpAtual,
            multCritico
          );
          const efetivoGolpe =
            Math.max(GAME_CONFIG.DANO_MINIMO, danoGolpeIndividual - mitigacaoParaAtaque) *
            multCritico;
          totalEfetivoGolpes += efetivoGolpe;
          sobreescudoAtual = resGolpe.sobreescudo;
          hpAtual = resGolpe.hp;
        }
      }
      danoEfetivo = totalEfetivoGolpes;
    } else if (ehCavaleiroDefensor) {
      const defRes = aplicarDefesaCavaleiro({
        danoBruto,
        mitigacaoBase: mitigacaoParaAtaque,
        vitalidadeBase: defensor.atributos.vitalidade,
        sobreescudoAtual,
        hpAtual,
        hpMax: defensor.hpMax,
        nivel: nivelDefensor,
        ascensaoHabilidade: defensor.ascensaoHabilidade,
        ehDanoFisico,
        posturaAtiva: posturaDefensorAtiva,
        juramentoAtivo: juramentoDefensorAtivo,
        fatorDoJuramento: fatorDoJuramentoDaArvore(defensor.equipamento?.habilidadesArmadura),
        multiplicadorPosDefesa: multiplicadorCriticoDoGolpe(0),
        reducaoDanoExtraPercentual: reducaoPorEfeitos,
            fatorDefesaPercentual,
      });
      sobreescudoAtual = defRes.sobreescudo;
      hpAtual = defRes.hp;
      danoEfetivo = defRes.danoEfetivo;
      ultimoBastiaoAtivo = defRes.ultimoBastiaoAtivo;
      posturaDefensivaAplicada = defRes.posturaAplicada;
      juramentoDefensivoAplicado = defRes.juramentoAplicado;
    } else {
      const multCritico = multiplicadorCriticoDoGolpe(0);
      const res = aplicarDano(
        danoBruto,
        mitigacaoParaAtaque,
        sobreescudoAtual,
        hpAtual,
        multCritico
      );
      danoEfetivo =
        Math.max(GAME_CONFIG.DANO_MINIMO, danoBruto - mitigacaoParaAtaque) * multCritico;
      sobreescudoAtual = res.sobreescudo;
      hpAtual = res.hp;
    }

    // Golpe adicional automático de "Corte do Vazio" (Samurai Nível 30):
    // Depois de aplicar o dano do Corte do Vazio, verifica o HP resultante do inimigo:
    // se ficou em 20% do HP máximo dele ou menos, aplica automaticamente um golpe adicional
    // de 100% do dano físico normal (dano separado, mesma mitigação).
    if (ehSamuraiAtacante && habilidadeAcionada === 'Corte do Vazio' && !defensorImortal) {
      const ficouEm20PorCentoOuMenos =
        defensor.hpMax > 0 && hpAtual <= (defensor.hpMax * 20) / 100;
      if (ficouEm20PorCentoOuMenos) {
        golpeExtraCorteDoVazioAtivo = true;
        danoGolpeExtraCorteDoVazio = danoGolpeExtraSamuraiPotencial;
        if (ehCavaleiroDefensor) {
          const defResExtra = aplicarDefesaCavaleiro({
            danoBruto: danoGolpeExtraSamuraiPotencial,
            mitigacaoBase: mitigacaoParaAtaque,
            vitalidadeBase: defensor.atributos.vitalidade,
            sobreescudoAtual,
            hpAtual,
            hpMax: defensor.hpMax,
            nivel: nivelDefensor,
            ascensaoHabilidade: defensor.ascensaoHabilidade,
            ehDanoFisico,
            posturaAtiva: false,
            juramentoAtivo: false,
            multiplicadorPosDefesa: multiplicadorCriticoDoGolpe(1),
            reducaoDanoExtraPercentual: reducaoPorEfeitos,
            fatorDefesaPercentual,
          });
          sobreescudoAtual = defResExtra.sobreescudo;
          hpAtual = defResExtra.hp;
          danoEfetivoGolpeExtraCorteDoVazio = defResExtra.danoEfetivo;
        } else {
          const multCriticoExtra = multiplicadorCriticoDoGolpe(1);
          const resExtra = aplicarDano(
            danoGolpeExtraSamuraiPotencial,
            mitigacaoParaAtaque,
            sobreescudoAtual,
            hpAtual,
            multCriticoExtra
          );
          danoEfetivoGolpeExtraCorteDoVazio =
            Math.max(
              GAME_CONFIG.DANO_MINIMO,
              danoGolpeExtraSamuraiPotencial - mitigacaoParaAtaque
            ) * multCriticoExtra;
          sobreescudoAtual = resExtra.sobreescudo;
          hpAtual = resExtra.hp;
        }
        danoBruto += danoGolpeExtraCorteDoVazio;
        danoEfetivo += danoEfetivoGolpeExtraCorteDoVazio;
      } else {
        golpeExtraCorteDoVazioAtivo = false;
        danoGolpeExtraCorteDoVazio = 0;
        danoEfetivoGolpeExtraCorteDoVazio = 0;
      }
    }

    // Espancador (habilidade de armadura): o golpe que quebra o Sobreescudo do alvo causa dano extra, direto no HP
    if (acaoCausaDano && !defensorImortal && sobreescudoDefensorAntes > 0 && sobreescudoAtual <= 0 && hpAtual > 0) {
      const espancador = bonusEspancadorDeArmadura(atacante.equipamento?.habilidadesArmadura);
      if (espancador > 0) {
        const extra = Math.floor((danoEfetivo * espancador) / 100);
        hpAtual = Math.max(0, hpAtual - extra);
        danoEfetivo += extra;
      }
    }
    // Seiva Vital (gema): quebrar o Sobreescudo do alvo cura quem atacou
    if (acaoCausaDano && !defensorImortal && sobreescudoDefensorAntes > 0 && sobreescudoAtual <= 0) {
      const seiva = curaAoQuebrarSobreescudoDeGemas(atacante.equipamento?.habilidadesArmadura);
      if (seiva > 0 && hpAtacanteAtual > 0) hpAtacanteAtual = Math.min(atacante.hpMax, hpAtacanteAtual + Math.floor((atacante.hpMax * seiva) / 100));
    }
    // Eco Elemental e o bônus de repetir o golpe (gemas): chance de o golpe repetir com 50% do dano, direto no HP
    if (acaoCausaDano && !defensorImortal && hpAtual > 0 && danoEfetivo > 0) {
      const chanceRepetir = chanceDeRepetirGolpeDeGemas(atacante.equipamento?.habilidadesArmadura, elementoGolpe !== undefined);
      if (chanceRepetir > 0 && (opcoesTurno?.sorteioCritico?.(i, 12) ?? 100) < chanceRepetir) {
        const repeticao = Math.floor(danoEfetivo / 2);
        hpAtual = Math.max(0, hpAtual - repeticao);
        danoEfetivo += repeticao;
      }
    }

    // Inversão de Sorte: se a Agilidade do alvo for menor ou igual à de quem usou, o alvo sofre dano direto
    let inversaoDeSorteDano: number | undefined;
    if (inversaoDeSorte && acaoCausaDano && !defensorImortal && agilDefensor <= agilAtacante && hpAtual > 0) {
      inversaoDeSorteDano = Math.ceil((defensor.hpMax * inversaoDeSorte.percentualHpMaxAlvo) / 100);
      hpAtual = Math.max(0, hpAtual - inversaoDeSorteDano);
    }

    // Ressurreição Parcial: se o defensor caiu a 0, volta com X% do HP (uma vez por luta)
    let ressurreicaoDefensor = false;
    if (hpAtual <= 0 && defensor.ressurreicaoParcial) {
      const rev = tentarRessurreicaoParcial(defensor.ressurreicaoParcial, hpAtual, defensor.hpMax);
      if (rev.ressuscitou) {
        hpAtual = rev.hp;
        defensor.ressurreicaoParcial = rev.estado;
        ressurreicaoDefensor = true;
      }
    }

    // Polimento Protetor (habilidade de armadura): ao ser acertado, chance de ganhar Sobreescudo; entra depois do golpe
    if (acaoCausaDano && hpAtual > 0 && danoEfetivo > 0) {
      const ganhoPolimento = polimentoProtetorDeArmadura(defensor.equipamento?.habilidadesArmadura, opcoesTurno?.sorteioDefesa?.(i, 1));
      if (ganhoPolimento > 0) {
        const teto = defensor.equipamento?.sobreescudoMaximo ?? 0;
        sobreescudoAtual = Math.min(Math.max(teto, sobreescudoAtual), sobreescudoAtual + Math.floor((defensor.hpMax * ganhoPolimento) / 100));
      }
    }

    // Gemas de quem foi atingido: guarda a rodada do dano (Mestre das Rodadas), Casca Viva e Coração de Magma
    if (acaoCausaDano && danoEfetivo > 0) {
      const estadoGemas = (defensor.gemasNaLuta ??= { golpesSeguidos: 0 });
      estadoGemas.ultimaRodadaDanoRecebido = numeroTurno;
      estadoGemas.runaImpeto = 0;
      const gemasDefensor = defensor.equipamento?.habilidadesArmadura;
      if (hpAtual > 0 && gemasDefensor) {
        const casca = sobreescudoAoSofrerGolpeForteDeGemas(gemasDefensor, danoEfetivo, defensor.hpMax);
        if (casca > 0) {
          const teto = defensor.equipamento?.sobreescudoMaximo ?? 0;
          sobreescudoAtual = Math.min(Math.max(teto, sobreescudoAtual), sobreescudoAtual + Math.floor((defensor.hpMax * casca) / 100));
        }
        const magma = coracaoDeMagmaDeGemas(gemasDefensor, hpAtual, defensor.hpMax, estadoGemas.coracaoDeMagmaUsado === true);
        if (magma > 0) {
          estadoGemas.coracaoDeMagmaUsado = true;
          hpAtual = Math.min(defensor.hpMax, hpAtual + Math.floor((defensor.hpMax * magma) / 100));
        }
      }
    }
    // Ressuscitar e Bateria (habilidades de armadura de quem foi atingido)
    const armaduraDefensor = defensor.equipamento?.habilidadesArmadura;
    if (acaoCausaDano && danoEfetivo > 0 && armaduraDefensor) {
      const tetoEscudo = defensor.equipamento?.sobreescudoMaximo ?? 0;
      const darSobreescudo = (percentual: number) => {
        sobreescudoAtual = Math.min(Math.max(tetoEscudo, sobreescudoAtual), sobreescudoAtual + Math.floor((defensor.hpMax * percentual) / 100));
      };
      if (ressuscitarDisparaDeArmadura(armaduraDefensor, hpAtual, defensor.hpMax, defensor.ressuscitarUsado === true)) {
        defensor.ressuscitarUsado = true;
        darSobreescudo(10);
        defensor.imunidadeDanoStatusAteRodada = numeroTurno + 1;
      }
      if (bateriaDeArmadura(armaduraDefensor) && hpAtual > 0) {
        const bateria = defensor.bateria ?? { golpes: 0, ativa: false, bloqueadaAteRodada: 0, imunidadesColocadas: [] };
        if (bateria.ativa && sobreescudoAtual <= 0) {
          // Sobreescudo quebrado: desativa, tira as imunidades e só volta a contar daqui a 4 rodadas
          defensor.imunidadesStatus = (defensor.imunidadesStatus ?? []).filter((e) => !bateria.imunidadesColocadas.includes(e));
          bateria.ativa = false;
          bateria.golpes = 0;
          bateria.imunidadesColocadas = [];
          bateria.bloqueadaAteRodada = numeroTurno + 4;
        } else if (!bateria.ativa && numeroTurno >= bateria.bloqueadaAteRodada) {
          bateria.golpes += 1;
          if (bateria.golpes >= 3) {
            bateria.ativa = true;
            bateria.golpes = 0;
            darSobreescudo(10);
            const atuais = defensor.imunidadesStatus ?? [];
            bateria.imunidadesColocadas = (['loucura', 'paralisia'] as EfeitoStatus[]).filter((e) => !atuais.includes(e));
            defensor.imunidadesStatus = [...atuais, ...bateria.imunidadesColocadas];
          }
        }
        defensor.bateria = bateria;
      }
    }

    // O Sobreescudo gasto sai primeiro do Escudo Temporário; a Absorção Mágica vale para um ataque mágico só
    if (acaoCausaDano && efeitosDefensor.length > 0) {
      let efeitosAtualizados = gastarEscudoTemporario(
        efeitosDefensor,
        Math.max(0, sobreescudoDefensorAntes - sobreescudoAtual)
      );
      if (!ehDanoFisico) {
        efeitosAtualizados = consumirAbsorcaoMagica(efeitosAtualizados);
      }
      defensor.efeitosDefensivos = efeitosAtualizados;
    }

    // Redirecionamento (counter): parte do dano recebido volta para o atacante, sem defesa
    const danoRedirecionado = acaoCausaDano
      ? calcularDanoRedirecionado(danoEfetivo, percentualRedirecionamento(efeitosDefensor))
      : 0;
    if (danoRedirecionado > 0) {
      const resRedirecionado = aplicarDano(danoRedirecionado, 0, atacante.sobreescudo, hpAtacanteAtual);
      atacante.sobreescudo = resRedirecionado.sobreescudo;
      hpAtacanteAtual = resRedirecionado.hp;
    }
    // Espinhos de Dravakhar (habilidade de armadura): parte do dano recebido volta para o atacante, sem defesa
    const danoRefletido = acaoCausaDano ? danoRefletidoDeArmadura(defensor.equipamento?.habilidadesArmadura, danoEfetivo, ehDanoFisico) : 0;
    if (danoRefletido > 0) {
      const resRefletido = aplicarDano(danoRefletido, 0, atacante.sobreescudo, hpAtacanteAtual);
      atacante.sobreescudo = resRefletido.sobreescudo;
      hpAtacanteAtual = resRefletido.hp;
    }
    // Retaliação do Juramento do Guardião: com o Juramento valendo, 30% do dano recebido volta para o atacante, sem defesa
    const hDefensorArvore = defensor.equipamento?.habilidadesArmadura;
    const danoRetaliadoDoJuramento =
      acaoCausaDano && juramentoDefensivoAplicado
        ? Math.floor((danoEfetivo * (RETALIACAO_DO_JURAMENTO_PERCENTUAL + retaliacaoExtraDoJuramentoDaArvore(hDefensorArvore))) / 100)
        : 0;
    // Postura Reflexiva (Árvore): com a Postura valendo, parte do dano recebido volta para o atacante
    const danoPosturaRefletido =
      acaoCausaDano && posturaDefensivaAplicada ? Math.floor((danoEfetivo * valorDosGanchos(hDefensorArvore, ['postura-reflete'])) / 100) : 0;
    const pedraDoDefensor = pedraAtivaEm(defensor.gemasNaLuta?.arvorePedra, numeroTurno);
    const danoPedraDevolvido = acaoCausaDano && pedraDoDefensor && pedraDoDefensor.devolve > 0 ? Math.floor((danoEfetivo * pedraDoDefensor.devolve) / 100) : 0;
    const danoRetaliado = danoRetaliadoDoJuramento + danoPosturaRefletido + danoPedraDevolvido;
    if (danoRetaliado > 0) {
      const resRetaliado = aplicarDano(danoRetaliado, 0, atacante.sobreescudo, hpAtacanteAtual);
      atacante.sobreescudo = resRetaliado.sobreescudo;
      hpAtacanteAtual = resRetaliado.hp;
    }
    // Retaliação Total (Árvore): quem leva a retaliação do Juramento fica enfraquecido
    if (danoRetaliadoDoJuramento > 0 && valorDosGanchos(hDefensorArvore, ['retaliacao-enfraquece']) > 0) {
      atacante.debuffs = adicionarDebuffs(atacante.debuffs, [{ tipo: 'enfraquecimento', percentual: valorDosGanchos(hDefensorArvore, ['retaliacao-enfraquece']), rodadas: 2 }]);
    }
    // Juramento Selado (Árvore): o Último Bastião também cura, uma vez por luta
    if (ultimoBastiaoAtivo && hpAtual > 0 && valorDosGanchos(hDefensorArvore, ['ultimo-juramento-cura']) > 0) {
      const usosDefensor = ((defensor.gemasNaLuta ??= { golpesSeguidos: 0 }).arvoreUsos ??= {});
      if (!usosDefensor['ultimo-juramento-cura']) {
        usosDefensor['ultimo-juramento-cura'] = 1;
        hpAtual = Math.min(defensor.hpMax, hpAtual + Math.floor((defensor.hpMax * valorDosGanchos(hDefensorArvore, ['ultimo-juramento-cura'])) / 100));
      }
    }
    // Pedra angular (Árvore): ao cair abaixo de 30% de HP, dispara uma vez por luta
    if (acaoCausaDano && hpAtual > 0 && defensor.equipamento?.habilidadesArmadura) {
      const estadoPedra = ((defensor.gemasNaLuta ??= { golpesSeguidos: 0 }).arvorePedra ??= {});
      const disparoPedra = dispararPedrasDaArvore(defensor.equipamento.habilidadesArmadura, estadoPedra, hpAtual, defensor.hpMax, numeroTurno);
      if (disparoPedra) {
        if (disparoPedra.curaPercentualHp > 0) hpAtual = Math.min(defensor.hpMax, hpAtual + Math.floor((defensor.hpMax * disparoPedra.curaPercentualHp) / 100));
        if (disparoPedra.inimigoPerdeAcao) atacante.debuffs = adicionarDebuffs(atacante.debuffs, [{ tipo: 'distracao', acoes: 1 }]);
        if (disparoPedra.cataclismoNaHora) defensor.contadorCataclismoArcano = ajustesComRunas(defensor.equipamento.habilidadesArmadura).limiarDaUltimate - 1;
        if (disparoPedra.iaijutsuNaHora) defensor.contadorIaijutsu = 2;
      }
    }
    let ressurreicaoAtacante = false;
    if (hpAtacanteAtual <= 0 && atacante.ressurreicaoParcial) {
      const rev = tentarRessurreicaoParcial(atacante.ressurreicaoParcial, hpAtacanteAtual, atacante.hpMax);
      if (rev.ressuscitou) {
        hpAtacanteAtual = rev.hp;
        atacante.ressurreicaoParcial = rev.estado;
        ressurreicaoAtacante = true;
      }
    }

    // Cicatrização: as curas de quem a sofre ficam menos eficazes
    const fatorCura = Math.max(0, fatorCuraPercentual(atacante.debuffs) + bonusEficaciaCuraAtacante) / 100;

    // Chama Restauradora (habilidade de armadura): cada golpe crítico recupera HP
    const curaPorCritico = acaoCausaDano ? curaPorCriticoDeArmadura(atacante.equipamento?.habilidadesArmadura, golpesCriticos) : 0;
    if (curaPorCritico > 0 && hpAtacanteAtual > 0) {
      hpAtacanteAtual = Math.min(atacante.hpMax, hpAtacanteAtual + Math.floor((atacante.hpMax * curaPorCritico * fatorCura) / 100));
    }
    // Manto de Urdumor (habilidade de armadura): parte do dano causado volta como HP
    const rouboDeVida = acaoCausaDano ? rouboDeVidaDeArmadura(atacante.equipamento?.habilidadesArmadura) + (pedraAtivaEm(atacante.gemasNaLuta?.arvorePedra, numeroTurno)?.rouboDeVida ?? 0) + (acaoDaRuna ? rouboDeVidaDasRunas(runasDoAtacante, acaoDaRuna) : 0) : 0;
    if (rouboDeVida > 0 && hpAtacanteAtual > 0) {
      hpAtacanteAtual = aplicarSedeDeSangue(hpAtacanteAtual, atacante.hpMax, danoEfetivo, rouboDeVida * fatorCura);
    }

    if (ehDanoFisico && temSedeDeSangue && racaAtacante) {
      hpAtacanteAtual = aplicarSedeDeSangue(
        hpAtacanteAtual,
        atacante.hpMax,
        danoEfetivo,
        racaAtacante.passivaRacial.valor * fatorCura
      );
    }

    if (acaoCausaDano && resultadoHabilidadeInterceptada) {
      if (resultadoHabilidadeInterceptada.curaPercentualDanoCausado > 0) {
        hpAtacanteAtual = aplicarSedeDeSangue(
          hpAtacanteAtual,
          atacante.hpMax,
          danoEfetivo,
          resultadoHabilidadeInterceptada.curaPercentualDanoCausado * fatorCura
        );
      }
      if (resultadoHabilidadeInterceptada.curaPercentualHpMax > 0) {
        const curaHpMax =
          (atacante.hpMax * resultadoHabilidadeInterceptada.curaPercentualHpMax * fatorCura) / 100;
        hpAtacanteAtual = Math.min(atacante.hpMax, hpAtacanteAtual + curaHpMax);
      }
    }

    // Cura e restauração (catálogo 1.2): curas da habilidade em quem a usou
    let efeitosCuraAplicados: TipoEfeitoCura[] | undefined;
    let curaHabilidade: number | undefined;
    let efeitosNegativosRemovidos: number | undefined;
    const aplicacoesCura = resultadoHabilidadeInterceptada?.efeitosCura;
    if (aplicacoesCura && aplicacoesCura.length > 0 && hpAtacanteAtual > 0) {
      const curas = aplicarCuras({
        hp: hpAtacanteAtual,
        hpMax: atacante.hpMax,
        sobreescudo: atacante.sobreescudo,
        sobreescudoMax: calcularSobreescudoMax(atacante.atributos.vitalidade, {
          classeId: atacante.classeId,
          nivel: nivelAtacante,
          subclasseAtualId: atacante.subclasseAtualId,
          subclasseTiers: atacante.subclasseTiers,
            ascensaoHabilidade: atacante.ascensaoHabilidade,
        }),
        eficaciaPercentual: fatorCura * 100,
        curaContinuaAtual: atacante.curaContinua,
        ressurreicaoAtual: atacante.ressurreicaoParcial,
        aplicacoes: aplicacoesCura,
      });
      hpAtacanteAtual = curas.hp;
      atacante.sobreescudo = curas.sobreescudo;
      atacante.curaContinua = curas.curaContinua;
      atacante.ressurreicaoParcial = curas.ressurreicaoParcial;
      efeitosCuraAplicados = curas.aplicados;
      curaHabilidade = curas.curaHp;
      if (curas.efeitosNegativosARemover > 0) {
        efeitosNegativosRemovidos = curas.efeitosNegativosARemover;
      }
    }

    const sufixoDuplo =
      maxAtaques > 1 ? ` (Ataque ${i + 1}/${maxAtaques} - ${ataqueAdicionalDeEmblema ? 'Ritmo da Tempestade' : 'Agilidade Superior'})` : '';
    const sufixoHabilidade =
      habilidadeAcionada &&
      habilidadeAcionada !== 'Golpe Bárbaro' &&
      habilidadeAcionada !== 'Golpe do Guardião' &&
      habilidadeAcionada !== 'Faísca Arcana' &&
      habilidadeAcionada !== 'Golpe Rápido' &&
      habilidadeAcionada !== 'Luz Sagrada' &&
      habilidadeAcionada !== 'Corte Preciso'
        ? ` [${habilidadeAcionada}]`
        : '';
    const sufixoElemental =
      acaoCausaDano && elementoGolpe
        ? reacaoElemental
          ? ` (elemento: ${elementoGolpe} — ${reacaoElemental})`
          : ` (elemento: ${elementoGolpe})`
        : '';
    const sufixoCorpo =
      reacaoTipoDano && tipoGolpe
        ? ` [${NOMES_TIPO_GOLPE[tipoGolpe]}: ${reacaoTipoDano === 'fraqueza' ? 'fraqueza' : 'resistência'} do corpo]`
        : '';
    const sufixoControle =
      statusEncerrado === 'congelamento'
        ? ` O fogo derreteu o gelo de ${defensor.nome}!`
        : statusEncerrado === 'paralisia'
          ? ` ${defensor.nome} acorda da paralisia, mas fica mais lento!`
          : '';
    const sufixoDefesa =
      sufixoControle +
      (defensorImortal ? ` ${defensor.nome} está com Imortalidade Breve!` : '') +
      (danoRedirecionado > 0
        ? ` ${defensor.nome} devolve ${danoRedirecionado} de dano (Redirecionamento)!`
        : '') +
      (danoRefletido > 0 ? ` ${defensor.nome} devolve ${danoRefletido} de dano (Espinhos)!` : '') +
      (danoRetaliado > 0 ? ` ${defensor.nome} devolve ${danoRetaliado} de dano (Retaliação)!` : '') +
      (ressurreicaoDefensor ? ` ${defensor.nome} volta à luta (Ressurreição Parcial)!` : '') +
      (ressurreicaoAtacante ? ` ${atacante.nome} volta à luta (Ressurreição Parcial)!` : '') +
      (curaHabilidade !== undefined && curaHabilidade > 0
        ? ` ${atacante.nome} recupera ${curaHabilidade} HP!`
        : '');
    const sufixoCritico =
      golpesCriticos === 0
        ? ''
        : golpesCriticos === 1
          ? ' CRÍTICO!'
          : ` ${golpesCriticos} golpes CRÍTICOS!`;
    const mensagem = !acaoCausaDano
      ? `${atacante.nome} canaliza${sufixoHabilidade}${sufixoDuplo} restaurando +${curaHp ?? 0} HP! (${atacante.nome} HP: ${hpAtacanteAtual}/${atacante.hpMax})`
      : `${atacante.nome} ataca ${defensor.nome}${sufixoHabilidade}${sufixoDuplo} causando ${danoEfetivo} de dano${sufixoElemental}${sufixoCorpo}!${sufixoCritico}${sufixoDefesa} (${defensor.nome} HP: ${hpAtual}/${defensor.hpMax})`;

    // Frenesi, Aura Gélida e Bloqueio Ofensivo (habilidades de armadura): estado que passa para o próximo ataque
    const armaduraAtacante = atacante.equipamento?.habilidadesArmadura;
    if (armaduraAtacante && acaoCausaDano) {
      const ataqueBasico = !habilidadeAcionada || ATAQUES_BASICOS.has(habilidadeAcionada);
      if ((armaduraAtacante.frenesi ?? 0) >= 3) {
        if (!ataqueBasico) atacante.frenesiRestante = 2;
        else if (estadoArmadura.frenesiAtivo) atacante.frenesiRestante = Math.max(0, (atacante.frenesiRestante ?? 0) - 1);
      }
      if (estadoArmadura.bloqueioOfensivoPronto) atacante.bloqueioOfensivoPronto = false;
      atacante.ultimaRodadaDeAtaque = numeroTurno;
      // Ritmo Furioso (gema): golpes seguidos que causaram dano; zera quando o golpe não causa dano
      const estadoGemasAtacante = (atacante.gemasNaLuta ??= { golpesSeguidos: 0 });
      estadoGemasAtacante.golpesSeguidos = danoEfetivo > 0 ? estadoGemasAtacante.golpesSeguidos + 1 : 0;
      if (runasDoAtacante && danoEfetivo > 0) estadoGemasAtacante.runaImpeto = (estadoGemasAtacante.runaImpeto ?? 0) + 1;
    }
    if (armaduraAtacante && (armaduraAtacante['bloqueio-ofensivo'] ?? 0) > 0 && efeitosDefensivosAplicados && efeitosDefensivosAplicados.length > 0) {
      atacante.bloqueioOfensivoPronto = true;
    }

    ataques.push({
      atacante: atacante.nome,
      defensor: defensor.nome,
      danoBruto,
      danoEfetivo,
      sobreescudoRestante: sobreescudoAtual,
      hpRestante: hpAtual,
      mensagem,
      ...(habilidadeAcionada ? { habilidadeAcionada } : {}),
      ...(elementoGolpe !== undefined ? { elemento: elementoGolpe } : {}),
      ...(multiplicadorElemental !== undefined ? { multiplicadorElemental } : {}),
      ...(reacaoElemental !== undefined ? { reacaoElemental } : {}),
      ...(multiplicadorTipoDano !== undefined ? { tipoGolpe, multiplicadorTipoDano, reacaoTipoDano } : {}),
      ...(statusEncerrado ? { statusEncerrado } : {}),
      ...(instintoSobrevivenciaAtivo !== undefined ? { instintoSobrevivenciaAtivo } : {}),
      ...(iraAbaixo30Ativo !== undefined ? { iraAbaixo30Ativo } : {}),
      ...(ultimoBastiaoAtivo !== undefined ? { ultimoBastiaoAtivo } : {}),
      ...(enfurecidoNesteAtaque ? { enfurecidoAtivo: true } : {}),
      ...(posturaDefensivaAplicada !== undefined ? { posturaDefensivaAplicada } : {}),
      ...(juramentoDefensivoAplicado !== undefined ? { juramentoDefensivoAplicado } : {}),
      ...(cargasAcumuloConsumidas !== undefined ? { cargasAcumuloConsumidas } : {}),
      ...(cargasAcumuloRestantes !== undefined ? { cargasAcumuloRestantes } : {}),
      ...(bonusSobreescudoCataclismoAtivo !== undefined ? { bonusSobreescudoCataclismoAtivo } : {}),
      ...(numeroGolpes !== undefined ? { numeroGolpes } : {}),
      ...(danoPorGolpe !== undefined ? { danoPorGolpe } : {}),
      ...(golpes !== undefined ? { golpes } : {}),
      ...(cargasSedeSangueBandidoConsumidas !== undefined
        ? { cargasSedeSangueBandidoConsumidas }
        : {}),
      ...(cargasSedeSangueBandidoRestantes !== undefined
        ? { cargasSedeSangueBandidoRestantes }
        : {}),
      ...(ignorarDefesaFisicaPercentual !== undefined ? { ignorarDefesaFisicaPercentual } : {}),
      ...(curaHp !== undefined ? { curaHp } : {}),
      ...(golpesCriticos > 0 ? { golpesCriticos } : {}),
      ...(efeitosDefensivosAplicados ? { efeitosDefensivosAplicados } : {}),
      ...(defensorImortal ? { imortalidadeBreve: true } : {}),
      ...(danoRedirecionado > 0 ? { danoRedirecionado } : {}),
      ...(danoRefletido > 0 ? { danoRefletido } : {}),
      ...(danoRetaliado > 0 ? { danoRetaliado } : {}),
      ...(danoAcumulativoUsado !== undefined ? { danoAcumulativoPercentual: danoAcumulativoUsado } : {}),
      ...(impetoNesteAtaque ? { impetoImprudenteAtivo: true } : {}),
      ...(runasAcionadas.size > 0 ? { runasAcionadas: [...runasAcionadas] } : {}),
      ...(acaoCausaDano && focoNesteAtaque > 0 ? { focoPercentual: focoNesteAtaque } : {}),
      ...(buffsAplicados ? { buffsAplicados } : {}),
      ...(debuffsAplicados ? { debuffsAplicados } : {}),
      ...(statusForcadosNoAlvo ? { statusForcadosNoAlvo } : {}),
      ...(statusComChance ? { statusComChanceNoAlvo: statusComChance } : {}),
      ...(acaoCausaDano && pontoFracoNesteAtaque > 0 ? { pontoFracoConsumido: pontoFracoNesteAtaque } : {}),
      ...(inversaoDeSorteDano ? { inversaoDeSorteDano } : {}),
      ...(acaoExtraConcedida && i === maxAtaques - 1 ? { acaoExtra: true } : {}),
      ...(efeitosCuraAplicados ? { efeitosCuraAplicados } : {}),
      ...(curaHabilidade !== undefined ? { curaHabilidade } : {}),
      ...(efeitosNegativosRemovidos !== undefined ? { efeitosNegativosRemovidos } : {}),
      ...(ressurreicaoDefensor ? { ressurreicaoDefensor: true } : {}),
      ...(ressurreicaoAtacante ? { ressurreicaoAtacante: true } : {}),
      ...(ehProfetaAtacante || efeitosCuraAplicados || (resultadoHabilidadeInterceptada && (resultadoHabilidadeInterceptada.curaPercentualDanoCausado > 0 || resultadoHabilidadeInterceptada.curaPercentualHpMax > 0))
        ? { atacanteHpRestante: hpAtacanteAtual }
        : {}),
      ...(cargasFeInabalavelConsumidas !== undefined ? { cargasFeInabalavelConsumidas } : {}),
      ...(cargasFeInabalavelRestantes !== undefined ? { cargasFeInabalavelRestantes } : {}),
      ...(cargasFocoAbsolutoConsumidas !== undefined ? { cargasFocoAbsolutoConsumidas } : {}),
      ...(cargasFocoAbsolutoRestantes !== undefined ? { cargasFocoAbsolutoRestantes } : {}),
      ...(bonusSobreescudoCorteDoVazioAtivo !== undefined
        ? { bonusSobreescudoCorteDoVazioAtivo }
        : {}),
      ...(golpeExtraCorteDoVazioAtivo !== undefined ? { golpeExtraCorteDoVazioAtivo } : {}),
      ...(danoGolpeExtraCorteDoVazio !== undefined ? { danoGolpeExtraCorteDoVazio } : {}),
      ...(danoEfetivoGolpeExtraCorteDoVazio !== undefined
        ? { danoEfetivoGolpeExtraCorteDoVazio }
        : {}),
    });

    if (opcoesTurno?.aoFinalizarAtaque) {
      const posAtaque = opcoesTurno.aoFinalizarAtaque(i, {
        hp: hpAtual,
        sobreescudo: sobreescudoAtual,
        hpMax: defensor.hpMax,
      });
      hpAtual = posAtaque.novoHpDefensor;
      if (hpAtual <= 0 && defensor.ressurreicaoParcial) {
        const rev = tentarRessurreicaoParcial(defensor.ressurreicaoParcial, hpAtual, defensor.hpMax);
        if (rev.ressuscitou) {
          hpAtual = rev.hp;
          defensor.ressurreicaoParcial = rev.estado;
          ataques[ataques.length - 1].ressurreicaoDefensor = true;
        }
      }
    }
  }

  defensor.hp = hpAtual;
  defensor.sobreescudo = sobreescudoAtual;
  atacante.hp = hpAtacanteAtual;
  if (ehBarbaroAtacante) {
    atacante.contadorFuriaSelvagem = contadorFuria;
    atacante.contadorIraBarbaro = contadorIra;
  }
  if (ehCavaleiroAtacante) {
    atacante.contadorPosturaGuardiao = contadorPostura;
    atacante.contadorJuramentoGuardiao = contadorJuramento;
    atacante.posturaGuardiaoAtiva = posturaAtacanteAtiva;
    atacante.juramentoGuardiaoAtivo = juramentoAtacanteAtivo;
  }
  if (ehFeiticeiroAtacante) {
    atacante.contadorExplosaoArcana = contadorExplosao;
    atacante.contadorAcumuloArcano = contadorAcumulo;
    atacante.cargasAcumuloArcano = cargasAcumulo;
    atacante.contadorCataclismoArcano = contadorCataclismo;
  }
  if (ehBandidoAtacante) {
    atacante.contadorRajadaGolpes = contadorRajada;
    atacante.contadorSedeSangueBandido = contadorSedeSangue;
    atacante.cargasSedeSangueBandido = cargasSedeSangue;
    atacante.contadorDancaLaminas = contadorDanca;
  }
  if (ehProfetaAtacante) {
    atacante.contadorBencaoDivina = contadorBencao;
    atacante.contadorFeInabalavel = contadorFe;
    atacante.cargasFeInabalavel = cargasFe;
    atacante.contadorMilagreDivino = contadorMilagre;
  }
  if (ehSamuraiAtacante) {
    atacante.contadorIaijutsu = contadorIaijutsu;
    atacante.contadorFocoAbsoluto = contadorFoco;
    atacante.cargasFocoAbsoluto = cargasFoco;
    atacante.contadorCorteDoVazio = contadorCorteVazio;
  }
  if (ehCavaleiroDefensor) {
    defensor.posturaGuardiaoAtiva = false;
    defensor.juramentoGuardiaoAtivo = false;
  }

  return {
    turnoLog: {
      numeroTurno,
      ataques,
      eventosEfeitos: [],
    },
    defensorHp: hpAtual,
    defensorSobreescudo: sobreescudoAtual,
    atacanteHp: hpAtacanteAtual,
  };
}

/** O monstro como combatente (vida, escudo, imunidades de chefe, mecânica): o mesmo objeto é usado na luta em grupo. */
export function montarCombatenteDoMonstro(monstro: MonsterDefinition): Combatente {
  return {
    nome: monstro.nome,
    hp: monstro.hp,
    hpMax: monstro.hp,
    ...(monstro.hpReferenciaDePercentuais !== undefined ? { hpReferenciaDePercentuais: monstro.hpReferenciaDePercentuais } : {}),
    sobreescudo: monstro.sobreescudoInicial ?? sobreescudoInicialDoMonstro(monstro.hp),
    atributos: { ...monstro.atributos },
    ouro: 0,
    // DEF do monstro (como a mitigação de um personagem): a definida nele, ou metade da Vitalidade nos blindados e chefes
    mitigacao: defDoMonstro(monstro),
    // Categoria corporal dá fraquezas elementais (Sombrio → Sagrado); o que o monstro define explicitamente vale mais
    modificadoresElementais: {
      ...modificadoresElementaisDaCategoria(monstro.categoriaCorporal),
      ...(monstro.modificadoresElementais ?? {}),
    },
    elementoAtaque: monstro.elementoAtaque,
    ...(monstro.elementoAlternado ? { elementoAlternado: monstro.elementoAlternado } : {}),
    ...(monstro.danoElementalPercentual ? { danoElementalPercentual: monstro.danoElementalPercentual } : {}),
    ...(monstro.enfurecidoLimiarPercentual ? { enfurecidoLimiarPercentual: monstro.enfurecidoLimiarPercentual } : {}),
    imunidadesStatus:
      monstro.chefe || monstro.imunidadesStatus
        ? [...new Set([...(monstro.chefe ? imunidadesDeChefe() : []), ...(monstro.imunidadesStatus ?? [])])]
        : undefined,
    habilidadesMonstro: monstro.habilidades,
    enfurecido: monstro.enfurecido,
    ...(monstro.passivas ? { passivasMonstro: monstro.passivas } : {}),
    ...(monstro.mecanica ? { mecanicaChefe: criarEstadoMecanica(monstro.mecanica) } : {}),
    ...(monstro.chefe ? { chefe: true } : {}),
    categoriaCorporal: monstro.categoriaCorporal,
    ...(DADOS_CACADA_MAP[monstro.id] ? { estrelaDoMonstro: DADOS_CACADA_MAP[monstro.id].estrela } : {}),
    fraquezasProprias: monstro.fraquezasProprias ? [...monstro.fraquezasProprias] : undefined,
    resistenciasProprias: monstro.resistenciasProprias
      ? [...monstro.resistenciasProprias]
      : undefined,
  };
}

/**
 * Luta em grupo (Teste de Equipe): o chefe e os status nele são os mesmos para todos os aliados. Cada aliado tem o
 * próprio motor, e o grupo avança uma rodada de cada aliado por vez contra o mesmo chefe.
 */
export interface AlvoCompartilhado {
  m: Combatente;
  efeitosMonstroStatus: Map<EfeitoStatus, EfeitoAtivo>;
}

/**
 * Resolve o combate completo turno a turno de forma pura e determinística.
 */
export function resolverCombate(
  personagem: Combatente,
  monstro: MonsterDefinition,
  seed: number = 42,
  opcoes?: OpcoesResolverCombate
): ResultadoCombate {
  const motor = motorDeCombate(personagem, monstro, seed, opcoes);
  let passo = motor.next();
  while (!passo.done) passo = motor.next();
  return passo.value;
}

/** A cópia do personagem com que a luta começa (o motor é puro: nunca mexe na ficha recebida). */
function clonarPersonagemParaLuta(personagem: Combatente): Combatente {
  const clone: Combatente = {
    nome: personagem.nome,
    hp: personagem.hp,
    hpMax: personagem.hpMax,
    sobreescudo: personagem.sobreescudo,
    atributos: { ...personagem.atributos },
    racaId: personagem.racaId,
    classeId: personagem.classeId,
    linhagem: personagem.linhagem,
    nivel: personagem.nivel,
    ouro: personagem.ouro ?? 0,
    mitigacao: personagem.mitigacao ?? 0,
    habilidadesEquipadas: personagem.habilidadesEquipadas
      ? { ...personagem.habilidadesEquipadas }
      : undefined,
    subclasseAtualId: personagem.subclasseAtualId,
    subclasseTiers: personagem.subclasseTiers
      ? { ...personagem.subclasseTiers }
      : undefined,
    ascensaoHabilidade: personagem.ascensaoHabilidade,
    modificadoresElementais: personagem.modificadoresElementais
      ? { ...personagem.modificadoresElementais }
      : undefined,
    elementoAtaque: personagem.elementoAtaque,
    ...(personagem.elementoDaClasse ? { elementoDaClasse: personagem.elementoDaClasse } : {}),
    tipoDanoFisico: personagem.tipoDanoFisico,
    equipamento: personagem.equipamento
      ? {
          ...personagem.equipamento,
          statusArma: [...personagem.equipamento.statusArma],
          elementosArma: [...personagem.equipamento.elementosArma],
          habilidadesArmadura: personagem.equipamento.habilidadesArmadura
            ? { ...personagem.equipamento.habilidadesArmadura }
            : undefined,
        }
      : undefined,
    contadorFuriaSelvagem: personagem.contadorFuriaSelvagem ?? 0,
    contadorIraBarbaro: personagem.contadorIraBarbaro ?? 0,
    contadorPosturaGuardiao: personagem.contadorPosturaGuardiao ?? 0,
    contadorJuramentoGuardiao: personagem.contadorJuramentoGuardiao ?? 0,
    posturaGuardiaoAtiva: personagem.posturaGuardiaoAtiva ?? false,
    juramentoGuardiaoAtivo: personagem.juramentoGuardiaoAtivo ?? false,
    contadorExplosaoArcana: personagem.contadorExplosaoArcana ?? 0,
    contadorAcumuloArcano: personagem.contadorAcumuloArcano ?? 0,
    cargasAcumuloArcano: personagem.cargasAcumuloArcano ?? 0,
    contadorCataclismoArcano: personagem.contadorCataclismoArcano ?? 0,
    contadorRajadaGolpes: personagem.contadorRajadaGolpes ?? 0,
    contadorSedeSangueBandido: personagem.contadorSedeSangueBandido ?? 0,
    cargasSedeSangueBandido: personagem.cargasSedeSangueBandido ?? 0,
    contadorDancaLaminas: personagem.contadorDancaLaminas ?? 0,
    contadorBencaoDivina: personagem.contadorBencaoDivina ?? 0,
    contadorFeInabalavel: personagem.contadorFeInabalavel ?? 0,
    cargasFeInabalavel: personagem.cargasFeInabalavel ?? 0,
    contadorMilagreDivino: personagem.contadorMilagreDivino ?? 0,
    contadorIaijutsu: personagem.contadorIaijutsu ?? 0,
    contadorFocoAbsoluto: personagem.contadorFocoAbsoluto ?? 0,
    cargasFocoAbsoluto: personagem.cargasFocoAbsoluto ?? 0,
    contadorCorteDoVazio: personagem.contadorCorteDoVazio ?? 0,
  };
  // Memória Perfeita (gema): a Especial e a Ultimate já começam a luta com ataques contados
  const contadoresDaClasse = personagem.classeId ? CONTADORES_DA_CLASSE[personagem.classeId] : undefined;
  if (contadoresDaClasse) {
    const inicial = contadoresIniciaisDeGemas(personagem.equipamento?.habilidadesArmadura);
    const contadores = clone as unknown as Record<string, number>;
    if (inicial.especial > 0) contadores[contadoresDaClasse.especial] = Math.max(contadores[contadoresDaClasse.especial] ?? 0, inicial.especial);
    if (inicial.ultimate > 0) contadores[contadoresDaClasse.ultimate] = Math.max(contadores[contadoresDaClasse.ultimate] ?? 0, inicial.ultimate);
  }
  return clone;
}

/** Os efeitos de Mitigação e defesa contam os turnos do inimigo: perdem 1 rodada depois que ele age. */
function passarRodadaEfeitosDefensivos(alvoDosAtaques: Combatente): void {
  if (!alvoDosAtaques.efeitosDefensivos || alvoDosAtaques.efeitosDefensivos.length === 0) return;
  const avanco = avancarRodadaEfeitosDefensivos(alvoDosAtaques.efeitosDefensivos);
  alvoDosAtaques.efeitosDefensivos = avanco.efeitos;
  if (avanco.sobreescudoRemovido > 0) {
    alvoDosAtaques.sobreescudo = Math.max(0, alvoDosAtaques.sobreescudo - avanco.sobreescudoRemovido);
  }
}

/** O que o lado que aplica um status soma a ele (emblemas): duração do veneno e dos controles e dano do sangramento. */
interface BonusDoAplicador {
  duracaoVeneno: number;
  duracaoControle: number;
  danoSangramento: number;
  /** Os emblemas de quem aplicou reagem ao controle aplicado. */
  aoControlar: (eventosEfeitosDoTurno: EventoEfeito[]) => void;
  /** Rodadas a mais que as gemas de quem aplicou dão ao status (Brasa Voraz e Fenda Estável). */
  duracaoExtraDeGemas?: (status: EfeitoStatus) => number;
}

/** O que um lado precisa da luta: a rodada, os sorteios e onde os índices dos sorteios dele começam. */
interface LutaDoLado {
  rodada: () => number;
  sorteioStatus: (rodada: number, indice: number) => number;
  sorteioCritico: (rodada: number, indiceAtaque: number, indiceGolpe: number) => number;
  /** Somado aos índices dos sorteios do lado: 0 no PvE; no PvP, o segundo jogador usa outro trecho. */
  deslocamento: number;
  /** No PvP os eventos de status trazem o nome de quem sofreu (os dois lados são jogadores). */
  alvoNosEventos: boolean;
}

/**
 * Um lado da luta que é um personagem: os status que ele sofre, os emblemas, as habilidades de armadura e a ação dele
 * (o turno e o que vem depois: status no inimigo, limpezas e gatilhos). No PvE o inimigo é o monstro; no PvP, outro lado.
 */
function criarLadoDoPersonagem(
  p: Combatente,
  inimigo: () => Combatente,
  statusDoInimigo: () => EfeitoStatus[],
  aplicarStatusNoInimigo: (efeitoId: EfeitoStatus, sorteio: number, chanceExtraPontos: number, eventosEfeitosDoTurno: EventoEfeito[]) => void,
  luta: LutaDoLado
) {
  const d = luta.deslocamento;
  const sorteio = (rodada: number, indice: number) => luta.sorteioStatus(rodada, indice + d);
  // Estado local de efeitos do personagem apenas durante a luta (nunca persistido)
  let efeitosPersonagem: Map<EfeitoStatus, EfeitoAtivo> = new Map();
  if ((p.equipamento?.emblemas?.gatilhos.length ?? 0) > 0) p.gatilhosEmblema = novoEstadoGatilhos();
  const alvoDoEvento = () => (luta.alvoNosEventos ? { alvo: p.nome } : {});

  // Gatilhos dos emblemas: o que acontece na luta chama as habilidades que reagem a isso
  let mensagensDeEmblemas: string[] = [];
  let sorteiosDeGatilho = 0;
  let morteDoInimigoTratada = false;
  const dispararEmblemas = (acontecimento: AcontecimentoDaLuta, eventosEfeitosDoTurno: EventoEfeito[]) => {
    const estado = p.gatilhosEmblema;
    if (!estado || p.hp <= 0) return;
    const m = inimigo();
    const turno = luta.rodada();
    const disparos = dispararGatilhos(p.equipamento?.emblemas, estado, acontecimento, {
      rodada: turno,
      hpMaxProprio: p.hpMax,
      sorteio: () => sorteio(turno, 3000 + sorteiosDeGatilho++),
    });
    for (const disparo of disparos) {
      const partes: string[] = [];
      if (disparo.cura > 0) {
        const cura = Math.min(p.hpMax - p.hp, disparo.cura);
        if (cura > 0) {
          p.hp += cura;
          partes.push(`recupera ${cura} de HP`);
        }
      }
      if (disparo.escudoPercentual && disparo.escudoRodadas) {
        const res = adicionarEfeitoDefensivo(
          p.efeitosDefensivos ?? [],
          { efeito: 'escudoTemporario', valorPercentual: disparo.escudoPercentual, duracaoRodadas: disparo.escudoRodadas },
          p.hpMax
        );
        p.efeitosDefensivos = res.efeitos;
        p.sobreescudo = Math.max(0, p.sobreescudo + res.sobreescudoGanho - res.sobreescudoRemovido);
        partes.push(`ganha ${res.sobreescudoGanho} de escudo`);
      }
      if (disparo.removerNegativos && efeitosPersonagem.size > 0) {
        efeitosPersonagem = removerEfeitos(efeitosPersonagem, 'todos').efeitos;
        partes.push('remove os efeitos negativos');
      }
      if (disparo.debuffDefesaNoInimigo && m.hp > 0) {
        m.debuffs = adicionarDebuffs(m.debuffs, [{ tipo: 'reducaoDefesa', ...disparo.debuffDefesaNoInimigo }]);
        partes.push(`${m.nome} perde ${disparo.debuffDefesaNoInimigo.percentual}% de DEF`);
      }
      if (disparo.sangramentoNoInimigo && m.hp > 0) {
        aplicarStatusNoInimigo('sangramento', 0, 0, eventosEfeitosDoTurno);
        partes.push(`${m.nome} sangra`);
      }
      if (disparo.danoExtra > 0 && m.hp > 0) {
        m.hp = Math.max(0, m.hp - disparo.danoExtra);
        partes.push(`causa ${disparo.danoExtra} de dano extra`);
      }
      mensagensDeEmblemas.push(`Emblema — ${disparo.nome}: ${partes.length > 0 ? partes.join(', ') : 'ativou'}.`);
    }
  };
  /** A morte do inimigo (por golpe, dano contínuo ou dano refletido) dispara as habilidades "ao derrotar um inimigo". */
  const tratarMorteDoInimigo = (eventosEfeitosDoTurno: EventoEfeito[]) => {
    if (inimigo().hp > 0 || morteDoInimigoTratada) return;
    morteDoInimigoTratada = true;
    dispararEmblemas({ evento: 'inimigoMorto' }, eventosEfeitosDoTurno);
  };
  /** HP baixo: as habilidades de "quando o HP fica abaixo de X%" conferem o HP depois de cada dano. */
  const conferirHpDosEmblemas = (eventosEfeitosDoTurno: EventoEfeito[]) => {
    if (p.hp > 0 && p.hpMax > 0) dispararEmblemas({ evento: 'hpAbaixo', hpPercentual: (p.hp * 100) / p.hpMax }, eventosEfeitosDoTurno);
  };

  // Resistências a status da armadura (nível somado das habilidades): chance, dano e duração do que o personagem sofre
  const armaduraDoPersonagem = () => p.equipamento?.habilidadesArmadura;
  const reducaoChancePersonagem = (efeitoId: EfeitoStatus): number =>
    Math.min(
      100,
      reducaoChanceStatusRacial(p.racaId, efeitoId) +
        reducaoChanceStatusDeArmadura(armaduraDoPersonagem(), efeitoId, luta.rodada()) +
        (p.equipamento?.emblemas?.resistenciaStatusPercentual ?? 0)
    );
  /** Ressuscitar: o dano de status não age até o fim da rodada que ele marcou. */
  const semDanoDeStatus = (): boolean => (p.imunidadeDanoStatusAteRodada ?? 0) >= luta.rodada();
  const danoDeStatusNoPersonagem = (efeitoId: EfeitoStatus, dano: number): number =>
    semDanoDeStatus() ? 0 : Math.floor((dano * (100 - reducaoDanoStatusDeArmadura(armaduraDoPersonagem(), efeitoId))) / 100);
  /** Resistência a Flagelo: encurta a duração do dano contínuo que acabou de ser aplicado ou renovado no personagem. */
  const encurtarDuracaoNoPersonagem = (efeitoId: EfeitoStatus): void => {
    const reducao = reducaoDuracaoStatusDeArmadura(armaduraDoPersonagem(), efeitoId);
    const ativo = efeitosPersonagem.get(efeitoId);
    if (reducao <= 0 || !ativo) return;
    const duracao = Math.max(1, Math.ceil(((EFEITOS_STATUS[efeitoId].duracaoRodadas ?? 1) * (100 - reducao)) / 100));
    efeitosPersonagem = new Map(efeitosPersonagem).set(efeitoId, { ...ativo, rodadasRestantes: Math.min(ativo.rodadasRestantes, duracao) });
  };
  const rodadasDoStatusNoPersonagem = (efeitoId: EfeitoStatus): number | undefined =>
    efeitosPersonagem.get(efeitoId)?.rodadasRestantes ?? EFEITOS_STATUS[efeitoId].duracaoRodadas;

  // Efeitos que o personagem resistiu na ação do inimigo (PvP; no PvE quem conta são os efeitos do próprio monstro)
  let efeitosResistidos = 0;
  /**
   * Aplica um status no personagem (habilidade do inimigo): forçado (sorteio 0) ou com chance; respeita imunidade e
   * redução racial. `doAplicador` (PvP) soma os emblemas de quem aplicou.
   */
  const receberStatus = (
    efeitoId: EfeitoStatus,
    sorteioDoStatus: number,
    chanceExtraPontos: number,
    eventosEfeitosDoTurno: EventoEfeito[],
    doAplicador?: BonusDoAplicador
  ) => {
    if (estaImuneAoStatus(p, efeitoId)) {
      eventosEfeitosDoTurno.push({ tipo: 'imune', efeito: efeitoId, ...alvoDoEvento() });
      return;
    }
    const reducao = reducaoChancePersonagem(efeitoId);
    const tentativa = tentarAplicarEfeito(efeitosPersonagem, efeitoId, sorteioDoStatus, reducao, chanceExtraPontos);
    efeitosPersonagem = tentativa.efeitos;
    if (doAplicador && tentativa.resultado === 'nao_ativou' && reducao > 0 && sorteioDoStatus < (EFEITOS_STATUS[efeitoId]?.chanceAtivacao ?? 0) + chanceExtraPontos) {
      efeitosResistidos++;
    }
    if (tentativa.resultado === 'aplicado' || tentativa.resultado === 'renovado') {
      encurtarDuracaoNoPersonagem(efeitoId);
      // Contaminação Persistente de quem aplicou: o veneno dura mais
      const veneno = efeitoId === 'veneno' ? efeitosPersonagem.get('veneno') : undefined;
      if (veneno && (doAplicador?.duracaoVeneno ?? 0) > 0) {
        efeitosPersonagem = new Map(efeitosPersonagem).set('veneno', { ...veneno, rodadasRestantes: duracaoComBonus(veneno.rodadasRestantes, doAplicador!.duracaoVeneno) });
      }
      // Gemas de quem aplicou: Brasa Voraz e Fenda Estável alongam o status
      const extraDeGemas = doAplicador?.duracaoExtraDeGemas?.(efeitoId) ?? 0;
      const ativoAgora = efeitosPersonagem.get(efeitoId);
      if (extraDeGemas > 0 && ativoAgora) efeitosPersonagem = new Map(efeitosPersonagem).set(efeitoId, { ...ativoAgora, rodadasRestantes: ativoAgora.rodadasRestantes + extraDeGemas });
    }
    const definicao = EFEITOS_STATUS[efeitoId];
    if (tentativa.resultado === 'controle') {
      const danoImediato = definicao.percentualHpMax > 0 ? calcularDanoEfeito(p.hpMax, definicao.percentualHpMax) : 0;
      p.hp = Math.max(0, p.hp - danoImediato);
      aplicarEfeitoControle(p, efeitoId, doAplicador?.duracaoControle ?? 0);
      doAplicador?.aoControlar(eventosEfeitosDoTurno);
      eventosEfeitosDoTurno.push({ tipo: 'controle', efeito: efeitoId, ...(danoImediato > 0 ? { dano: danoImediato } : {}), ...alvoDoEvento() });
    } else if (tentativa.resultado === 'aplicado' || tentativa.resultado === 'renovado') {
      eventosEfeitosDoTurno.push({ tipo: tentativa.resultado, efeito: efeitoId, rodadasRestantes: rodadasDoStatusNoPersonagem(efeitoId), ...alvoDoEvento() });
    } else if (tentativa.resultado === 'instantaneo') {
      const base = calcularDanoEfeito(p.hpMax, definicao.percentualHpMax);
      const bonus = efeitoId === 'sangramento' ? doAplicador?.danoSangramento ?? 0 : 0;
      const danoInstantaneo = danoDeStatusNoPersonagem(efeitoId, bonus > 0 ? Math.floor((base * (100 + bonus)) / 100) : base);
      p.hp = Math.max(0, p.hp - danoInstantaneo);
      registrarEstadoDeLuta(p, efeitoId);
      eventosEfeitosDoTurno.push({ tipo: 'instantaneo', efeito: efeitoId, dano: danoInstantaneo, ...alvoDoEvento() });
    }
  };

  /** Estado de quem tem a armadura (o personagem) para as habilidades de status de ataque. */
  const estadoArmaduraDoPersonagem = (): EstadoGolpeArmadura => ({
    hpAtacante: p.hp,
    hpMaxAtacante: p.hpMax,
    sobreescudoAtacante: p.sobreescudo,
    sobreescudoMaxAtacante: p.equipamento?.sobreescudoMaximo ?? 0,
    hpAlvo: inimigo().hp,
    hpMaxAlvo: inimigo().hpMax,
    alvoEnfurecido: false,
  });
  /** Pontos a somar à chance base do status que o personagem aplica: o do Grimório e o bônus relativo das habilidades. */
  const chanceExtraDoStatus = (status: EfeitoStatus): number =>
    (p.equipamento?.bonusChanceEfeitosPontos ?? 0) +
    chanceExtraRelativaEmPontos(
      status,
      bonusChanceStatusRelativa(p.equipamento?.habilidadesArmadura, status, estadoArmaduraDoPersonagem()) +
        (status === 'congelamento' || status === 'sono' ? p.equipamento?.emblemas?.chanceStatus[status] ?? 0 : 0)
    );

  const removerDoPersonagem = (quantos: number | 'todos', eventosEfeitosDoTurno: EventoEfeito[]) => {
    const rem = removerEfeitos(efeitosPersonagem, quantos);
    efeitosPersonagem = rem.efeitos;
    for (const efeitoRemovido of rem.removidos) {
      eventosEfeitosDoTurno.push({ tipo: 'removido', efeito: efeitoRemovido, ...alvoDoEvento() });
    }
  };

  const executarAcaoPersonagemBase = (
    rodada: number,
    ataquesDoTurno: AtaqueLog[],
    eventosEfeitosDoTurno: EventoEfeito[],
    opcoesDoDefensor?: Partial<OpcoesTurno>
  ) => {
    const m = inimigo();
    m.statusAtivos = statusDoInimigo();
    // Gema secundária: chance de o contador da Especial começar com +1 (sorteada uma vez, antes da 1ª ação)
    const estadoGemasInicial = (p.gemasNaLuta ??= { golpesSeguidos: 0 });
    if (!estadoGemasInicial.contadorInicialSorteado) {
      estadoGemasInicial.contadorInicialSorteado = true;
      const chanceContador = chanceDeContadorInicialDeGemas(p.equipamento?.habilidadesArmadura);
      const campo = p.classeId ? CONTADORES_DA_CLASSE[p.classeId]?.especial : undefined;
      if (campo && chanceContador > 0 && sorteio(rodada, 5100) < chanceContador) {
        const contadores = p as unknown as Record<string, number>;
        contadores[campo] = (contadores[campo] ?? 0) + 1;
      }
    }
    const tPersonagem = turnoDeCombate(p, m, rodada, {
      sorteioCritico: (idxAtk, idxGolpe) => luta.sorteioCritico(rodada, idxAtk, idxGolpe),
      sorteioAtaqueExtra: () => sorteio(rodada, 3900),
      sorteioAgilidade: () => luta.sorteioCritico(rodada, 77, 0),
      ...opcoesDoDefensor,
    });
    passarRodadaEfeitosDefensivos(m);
    ataquesDoTurno.push(...tPersonagem.turnoLog.ataques);

    for (const atk of tPersonagem.turnoLog.ataques) {
      // Sangramento Forçado (catálogo 1.2): status aplicado no inimigo sem sorteio de chance
      for (const efeitoId of atk.statusForcadosNoAlvo ?? []) {
        aplicarStatusNoInimigo(efeitoId, 0, 0, eventosEfeitosDoTurno);
      }
      // Status com chance (ex.: Paralisia de uma habilidade de Relâmpago, com +5% de chance): sorteia a ativação
      (atk.statusComChanceNoAlvo ?? []).forEach((s, i) => {
        aplicarStatusNoInimigo(
          s.status,
          sorteio(rodada, 100 + i),
          (s.chanceExtraPercentual ?? 0) + chanceExtraDoStatus(s.status),
          eventosEfeitosDoTurno
        );
      });
      // Status da arma: cada golpe que causa dano tenta aplicar cada status com a chance base dele
      if (p.equipamento && atk.danoBruto > 0 && !atk.incapacitado) {
        p.equipamento.statusArma.forEach((status, i) => {
          aplicarStatusNoInimigo(
            status,
            sorteio(rodada, 300 + ataquesDoTurno.indexOf(atk) * 4 + i),
            chanceExtraDoStatus(status),
            eventosEfeitosDoTurno
          );
        });
        // Adição de Veneno, Paralisia, Sono e Explosão: chance fixa por golpe, só se a arma não aplicar o status
        adicoesDeStatus(p.equipamento.habilidadesArmadura, p.equipamento.statusArma).forEach((a, i) => {
          if (sorteio(rodada, 600 + ataquesDoTurno.indexOf(atk) * 4 + i) < a.chancePercentual) {
            aplicarStatusNoInimigo(a.status, 0, 0, eventosEfeitosDoTurno);
          }
        });
      }
      // Garra Rasgante (gema): golpe crítico com chance de aplicar Sangramento
      if ((atk.golpesCriticos ?? 0) > 0 && atk.danoBruto > 0 && !atk.incapacitado) {
        const chanceGarra = chanceSangramentoNoCriticoDeGemas(p.equipamento?.habilidadesArmadura);
        if (chanceGarra > 0 && sorteio(rodada, 750 + ataquesDoTurno.indexOf(atk)) < chanceGarra) aplicarStatusNoInimigo('sangramento', 0, 0, eventosEfeitosDoTurno);
      }
      // Limpeza (catálogo 1.2): remove de 1 a 3 efeitos negativos do personagem
      if (atk.efeitosNegativosRemovidos) removerDoPersonagem(atk.efeitosNegativosRemovidos, eventosEfeitosDoTurno);
      if (atk.habilidadeAcionada === 'Bênção Divina') removerDoPersonagem(QUANTIDADE_REMOCAO_BENCAO_DIVINA, eventosEfeitosDoTurno);
      else if (atk.habilidadeAcionada === 'Milagre Divino') removerDoPersonagem('todos', eventosEfeitosDoTurno);
    }
  };

  /** Cura que o personagem recebeu na rodada atual (base da Reversão da Selvara). */
  let curaDoPersonagemNaRodada = 0;
  const executarAcao = (rodada: number, ataquesDoTurno: AtaqueLog[], eventosEfeitosDoTurno: EventoEfeito[], opcoesDoDefensor?: Partial<OpcoesTurno>) => {
    const hpAntes = p.hp;
    const inicioDosAtaques = ataquesDoTurno.length;
    executarAcaoPersonagemBase(rodada, ataquesDoTurno, eventosEfeitosDoTurno, opcoesDoDefensor);
    curaDoPersonagemNaRodada += Math.max(0, p.hp - hpAntes);

    // Emblemas: os bônus de "próximo ataque" gastam um golpe; depois os golpes desta ação disparam as habilidades
    const golpesDaAcao = ataquesDoTurno.slice(inicioDosAtaques).filter((a) => a.atacante === p.nome && a.danoBruto > 0 && !a.incapacitado);
    if (golpesDaAcao.length > 0) consumirGolpeDosGatilhos(p.gatilhosEmblema, rodada);
    for (const atk of golpesDaAcao) {
      if ((atk.golpesCriticos ?? 0) > 0) {
        dispararEmblemas({ evento: 'criticoDado', danoDoGolpe: atk.danoPorGolpe ?? atk.danoBruto }, eventosEfeitosDoTurno);
      }
      if (atk.elemento) {
        dispararEmblemas(
          { evento: 'golpeElemental', elemento: atk.elemento, danoCausado: atk.danoEfetivo, hpAtualDoAlvo: atk.hpRestante, hpMaxDoAlvo: inimigo().hpMax },
          eventosEfeitosDoTurno
        );
      }
    }
    tratarMorteDoInimigo(eventosEfeitosDoTurno);
  };

  // Pouso Seguro: o primeiro golpe que o personagem sofre na luta
  let personagemJaFoiAtingido = false;

  return {
    c: p,
    /** O sorteio de status deste lado (com o deslocamento dele). */
    sorteio,
    get efeitos() {
      return efeitosPersonagem;
    },
    set efeitos(e: Map<EfeitoStatus, EfeitoAtivo>) {
      efeitosPersonagem = e;
    },
    get jaFoiAtingido() {
      return personagemJaFoiAtingido;
    },
    set jaFoiAtingido(v: boolean) {
      personagemJaFoiAtingido = v;
    },
    get curaNaRodada() {
      return curaDoPersonagemNaRodada;
    },
    set curaNaRodada(v: number) {
      curaDoPersonagemNaRodada = v;
    },
    /** Tira as mensagens dos emblemas acumuladas (vão para o log da rodada). */
    tomarMensagensDeEmblemas(): string[] {
      const m = mensagensDeEmblemas;
      mensagensDeEmblemas = [];
      return m;
    },
    tomarEfeitosResistidos(): number {
      const n = efeitosResistidos;
      efeitosResistidos = 0;
      return n;
    },
    dispararEmblemas,
    tratarMorteDoInimigo,
    conferirHpDosEmblemas,
    reducaoChancePersonagem,
    danoDeStatusNoPersonagem,
    encurtarDuracaoNoPersonagem,
    rodadasDoStatusNoPersonagem,
    semDanoDeStatus,
    receberStatus,
    executarAcao,
    /** O que os emblemas deste personagem somam aos status que ele aplica. */
    bonusDoAplicador(): BonusDoAplicador {
      return {
        duracaoVeneno: p.equipamento?.emblemas?.duracaoStatus.veneno ?? 0,
        duracaoControle: p.equipamento?.emblemas?.duracaoStatus.controle ?? 0,
        danoSangramento: p.equipamento?.emblemas?.danoStatus.sangramento ?? 0,
        aoControlar: (eventos) => dispararEmblemas({ evento: 'controleAplicado' }, eventos),
        duracaoExtraDeGemas: (status) => duracaoExtraDoStatusDeGemas(p.equipamento?.habilidadesArmadura, status),
      };
    },
    /** Bônus de dano do dano contínuo que este personagem causa (armadura e emblemas). */
    bonusDoDanoContinuo(): { queimadura: number; veneno: number } {
      return {
        queimadura: bonusDanoQueimaduraDeArmadura(p.equipamento?.habilidadesArmadura) + (p.equipamento?.emblemas?.danoStatus.queimadura ?? 0),
        veneno: (p.equipamento?.emblemas?.danoStatus.veneno ?? 0) + bonusDanoDeStatusDeGemas(p.equipamento?.habilidadesArmadura).veneno,
      };
    },
    /** Espinhos de Dravakhar: o dano devolvido tem chance de causar Sangramento em quem atacou. */
    espinhos(ataquesRecebidos: readonly AtaqueLog[], rodada: number, eventosEfeitosDoTurno: EventoEfeito[]) {
      const chance = chanceSangramentoRefletidoDeArmadura(p.equipamento?.habilidadesArmadura);
      if (chance <= 0) return;
      ataquesRecebidos.forEach((atk, idx) => {
        if ((atk.danoRefletido ?? 0) > 0 && sorteio(rodada, 700 + idx) < chance) aplicarStatusNoInimigo('sangramento', 0, 0, eventosEfeitosDoTurno);
      });
    },
    /** Emblemas defensivos depois da ação do inimigo: atacado, dano recebido, efeito resistido e HP baixo. */
    reagirAAcaoDoInimigo(golpesRecebidos: number, hpAntes: number, resistidos: number, eventosEfeitosDoTurno: EventoEfeito[]) {
      if (p.hp > 0 && golpesRecebidos > 0) {
        dispararEmblemas({ evento: 'atacadoPorInimigo' }, eventosEfeitosDoTurno);
        const perdido = Math.max(0, hpAntes - p.hp);
        if (perdido > 0) {
          dispararEmblemas({ evento: 'danoRecebido', percentualHpPerdido: (perdido * 100) / Math.max(1, p.hpMax) }, eventosEfeitosDoTurno);
        }
      }
      if (resistidos > 0) dispararEmblemas({ evento: 'efeitoResistido' }, eventosEfeitosDoTurno);
      conferirHpDosEmblemas(eventosEfeitosDoTurno);
    },
    /** Dano contínuo no fim da rodada (o bônus é o de quem causou: zero no PvE, o do outro jogador no PvP). */
    tickDeStatus(eventosEfeitosDoTurno: EventoEfeito[], bonusDeQuemCausou = { queimadura: 0, veneno: 0 }) {
      if (p.hp <= 0) return;
      const tick = processarTickEfeitos(efeitosPersonagem, p.hpMax, {
        queimadura: -reducaoDanoStatusDeArmadura(armaduraDoPersonagem(), 'queimadura') + bonusDeQuemCausou.queimadura,
        podridaoEscarlate: -reducaoDanoStatusDeArmadura(armaduraDoPersonagem(), 'podridaoEscarlate'),
        veneno: -reducaoDanoStatusDeArmadura(armaduraDoPersonagem(), 'veneno') + bonusDeQuemCausou.veneno,
      });
      efeitosPersonagem = tick.efeitos;
      for (const e of tick.eventos) eventosEfeitosDoTurno.push(luta.alvoNosEventos ? { ...e, alvo: p.nome } : e);
      if (tick.danoTotal > 0 && !semDanoDeStatus()) {
        p.hp = Math.max(0, p.hp - tick.danoTotal);
        conferirHpDosEmblemas(eventosEfeitosDoTurno);
      }
    },
    /** Regeneração e Surto de Vigor (habilidades de armadura) de quem está de pé. */
    curaDeArmadura(eventosCuraDoTurno: EventoCuraRodada[]) {
      if (p.hp <= 0) return;
      if (p.gemasNaLuta?.arvorePedra?.limpezaPendente) {
        p.gemasNaLuta.arvorePedra.limpezaPendente = false;
        if (efeitosPersonagem.size > 0) efeitosPersonagem = removerEfeitos(efeitosPersonagem, 'todos').efeitos;
        p.debuffs = [];
      }
      const regeneracao = regeneracaoPorRodadaDeArmadura(armaduraDoPersonagem(), p.hp, p.hpMax);
      if (regeneracao > 0 && p.hp < p.hpMax) {
        const cura = Math.min(p.hpMax - p.hp, Math.floor((p.hpMax * regeneracao) / 100));
        if (cura > 0) {
          p.hp += cura;
          eventosCuraDoTurno.push({ tipo: 'regeneracao', combatente: p.nome, valor: cura });
        }
      }
      const surto = surtoDeVigorDeArmadura(armaduraDoPersonagem()) + valorDosGanchos(armaduraDoPersonagem(), ['sobreescudo-regenera']);
      const tetoSobreescudo = p.equipamento?.sobreescudoMaximo ?? 0;
      if (surto > 0 && p.sobreescudo < tetoSobreescudo) {
        p.sobreescudo = Math.min(tetoSobreescudo, p.sobreescudo + Math.floor((tetoSobreescudo * surto) / 100));
      }
    },
  };
}

type LadoDoPersonagem = ReturnType<typeof criarLadoDoPersonagem>;

/** Cura no fim da rodada de qualquer combatente: Ressurreição Parcial (se o dano contínuo derrubou) e Cura Contínua. */
function curasDoFimDaRodada(combatentes: readonly Combatente[], eventosCuraDoTurno: EventoCuraRodada[]): void {
  for (const c of combatentes) {
    if (c.hp <= 0 && c.ressurreicaoParcial) {
      const rev = tentarRessurreicaoParcial(c.ressurreicaoParcial, c.hp, c.hpMax);
      if (rev.ressuscitou) {
        c.hp = rev.hp;
        c.ressurreicaoParcial = rev.estado;
        eventosCuraDoTurno.push({ tipo: 'ressurreicao', combatente: c.nome, valor: rev.hp });
      }
    }
    if (c.hp > 0 && c.curaContinua) {
      const bonusEficaciaCura =
        obterModificadoresPassivaSubclasse({
          subclasseAtualId: c.subclasseAtualId,
          subclasseTiers: c.subclasseTiers,
          hp: c.hp,
          hpMax: c.hpMax,
          nivel: c.nivel,
          bonusNivelPercentual: bonusHabilidadePorAscensao(c.ascensaoHabilidade).passivaI,
        }).bonusEficaciaCuraPercentual ?? 0;
      const tickCura = processarCuraContinua(
        c.curaContinua,
        c.hp,
        c.hpMax,
        Math.max(0, fatorCuraPercentual(c.debuffs) + bonusEficaciaCura + bonusCuraDeArmadura(c.equipamento?.habilidadesArmadura))
      );
      c.hp = tickCura.hp;
      c.curaContinua = tickCura.estado;
      eventosCuraDoTurno.push({ tipo: 'curaContinua', combatente: c.nome, valor: tickCura.cura });
    }
  }
}

/**
 * Passivas periódicas do conjunto Divino de um lado (PvE, grupo e PvP): no fim da rodada, o dono recebe Sobreescudo e cura, o inimigo leva o dano extra
 * (sem defesa) e os status garantidos ou sorteados. Devolve se houve dano extra (quem chama confere a morte do inimigo).
 */
function aplicarPassivasPeriodicasDoConjunto(
  dono: Combatente,
  inimigo: Combatente,
  estado: EstadoDasPassivas,
  ctx: {
    rodada: number;
    ataquesDoTurno: readonly AtaqueLog[];
    sorteio: (indice: number) => number;
    aplicarStatusNoInimigo: (status: EfeitoStatus) => void;
    mensagens: string[];
  }
): boolean {
  const meusAtaques = ctx.ataquesDoTurno.filter((a) => a.atacante === dono.nome && a.danoEfetivo > 0 && !a.incapacitado);
  const res = resolverPassivasPeriodicas(dono.equipamento?.habilidadesArmadura, estado, {
    rodada: ctx.rodada,
    golpesDados: meusAtaques.reduce((soma, a) => soma + (a.numeroGolpes ?? 1), 0),
    danoDado: meusAtaques.reduce((soma, a) => soma + a.danoEfetivo, 0),
    golpesRecebidos: ctx.ataquesDoTurno.filter((a) => a.atacante === inimigo.nome && a.danoEfetivo > 0).map((a) => a.danoEfetivo),
    sorteio: ctx.sorteio,
  });
  if (res.sobreescudoPercentualHp > 0) {
    const teto = dono.equipamento?.sobreescudoMaximo ?? 0;
    dono.sobreescudo = Math.min(Math.max(teto, dono.sobreescudo), dono.sobreescudo + Math.ceil((dono.hpMax * res.sobreescudoPercentualHp) / 100));
  }
  if (res.hpRecuperado > 0) dono.hp = Math.min(dono.hpMax, dono.hp + res.hpRecuperado);
  if (res.danoExtra > 0) {
    const aplicado = aplicarDano(res.danoExtra, 0, inimigo.sobreescudo, inimigo.hp);
    inimigo.sobreescudo = aplicado.sobreescudo;
    inimigo.hp = aplicado.hp;
  }
  for (const status of res.statusNoAlvo) ctx.aplicarStatusNoInimigo(status);
  ctx.mensagens.push(...res.mensagens);
  return res.danoExtra > 0;
}

/**
 * O motor do combate: avança uma rodada a cada next() e devolve o resultado no fim. Com `compartilhado`, o monstro
 * (e os status nele) vem de fora e é dividido com os outros aliados.
 */
export function* motorDeCombate(
  personagem: Combatente,
  monstro: MonsterDefinition,
  seed: number = 42,
  opcoes?: OpcoesResolverCombate,
  compartilhado?: AlvoCompartilhado
): Generator<TurnoLog, ResultadoCombate, void> {
  // Clona instâncias para manter função 100% pura
  const p = clonarPersonagemParaLuta(personagem);

  const m: Combatente = compartilhado?.m ?? montarCombatenteDoMonstro(monstro);

  // Gerador pseudo-aleatório com seed fixa determinística (LCG)
  let s = Math.abs(Math.floor(seed)) || 1337;
  function nextRng(): number {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  }

  const logTurnos: TurnoLog[] = [];
  const mensagens: string[] = [];

  const agilPersonagemEfetiva = calcularAgilidadeEfetiva(p.atributos.agilidade, {
    classeId: p.classeId,
    nivel: p.nivel ?? 1,
  });
  const primeiroAtacante = iniciativa(
    // Iniciativa (gema secundária): pontos somados só para decidir quem age primeiro
    agilPersonagemEfetiva + iniciativaDeGemas(p.equipamento?.habilidadesArmadura),
    m.atributos.agilidade,
    Math.floor(nextRng() * 1000)
  );

  mensagens.push(
    `Iniciativa: ${primeiroAtacante === 'A' ? p.nome : m.nome} tem a vantagem e ataca primeiro!`
  );

  let turno = 1;
  const MAX_TURNOS = 100;

  // Status no monstro (só entram por habilidades do jogador, como o Sangramento Forçado)
  let efeitosMonstroStatus: Map<EfeitoStatus, EfeitoAtivo> = compartilhado?.efeitosMonstroStatus ?? new Map();
  const obterSorteioStatus = (rodada: number, indiceAtaque: number): number =>
    opcoes?.rngStatus
      ? opcoes.rngStatus(rodada, indiceAtaque)
      : sorteioStatus(seed, rodada, indiceAtaque);
  const obterSorteioCritico = (
    rodada: number,
    indiceAtaque: number,
    indiceGolpe: number,
    lado: LadoCombate
  ): number =>
    opcoes?.rngCritico
      ? opcoes.rngCritico(rodada, indiceAtaque, indiceGolpe, lado)
      : sorteioCritico(seed, rodada, indiceAtaque, indiceGolpe, lado);

  // O personagem: status que sofre, emblemas, armadura e a ação dele (a mesma do PvP)
  const lado = criarLadoDoPersonagem(
    p,
    () => m,
    () => [...efeitosMonstroStatus.keys()],
    (efeitoId, sorteio, chanceExtraPontos, eventosEfeitosDoTurno) => aplicarStatusNoMonstro(efeitoId, sorteio, chanceExtraPontos, eventosEfeitosDoTurno),
    {
      rodada: () => turno,
      sorteioStatus: obterSorteioStatus,
      sorteioCritico: (rodada, idxAtk, idxGolpe) => obterSorteioCritico(rodada, idxAtk, idxGolpe, 'personagem'),
      deslocamento: 0,
      alvoNosEventos: false,
    }
  );

  /** Aplica um status no monstro (jogador → monstro): forçado (sorteio 0) ou com chance; trata imunidade de chefes. */
  const aplicarStatusNoMonstro = (
    efeitoId: EfeitoStatus,
    sorteio: number,
    chanceExtraPontos: number,
    eventosEfeitosDoTurno: EventoEfeito[]
  ) => {
    if (estaImuneAoStatus(m, efeitoId)) {
      eventosEfeitosDoTurno.push({ tipo: 'imune', efeito: efeitoId, alvo: m.nome });
      return;
    }
    const tentativa = tentarAplicarEfeito(efeitosMonstroStatus, efeitoId, sorteio, 0, chanceExtraPontos);
    efeitosMonstroStatus = tentativa.efeitos;
    // Contaminação Persistente: o veneno que o personagem aplica dura mais
    const bonusDuracaoVeneno = p.equipamento?.emblemas?.duracaoStatus.veneno ?? 0;
    const venenoAtivo = efeitosMonstroStatus.get('veneno');
    if (
      efeitoId === 'veneno' &&
      bonusDuracaoVeneno > 0 &&
      venenoAtivo &&
      (tentativa.resultado === 'aplicado' || tentativa.resultado === 'renovado')
    ) {
      efeitosMonstroStatus = new Map(efeitosMonstroStatus).set('veneno', {
        ...venenoAtivo,
        rodadasRestantes: duracaoComBonus(venenoAtivo.rodadasRestantes, bonusDuracaoVeneno),
      });
    }
    // Gemas: Brasa Voraz e Fenda Estável alongam o status; o bônus secundário dá +1 rodada com chance
    if (tentativa.resultado === 'aplicado' || tentativa.resultado === 'renovado') {
      const gemasAplicador = p.equipamento?.habilidadesArmadura;
      const extraGemas =
        duracaoExtraDoStatusDeGemas(gemasAplicador, efeitoId) +
        (obterSorteioStatus(turno, 5200) < chanceDeRodadaExtraNoStatusDeGemas(gemasAplicador) ? 1 : 0);
      const ativoAgora = efeitosMonstroStatus.get(efeitoId);
      if (extraGemas > 0 && ativoAgora) efeitosMonstroStatus = new Map(efeitosMonstroStatus).set(efeitoId, { ...ativoAgora, rodadasRestantes: ativoAgora.rodadasRestantes + extraGemas });
    }
    if (tentativa.resultado === 'controle') {
      // Bloco C: dano imediato (se houver) e debuffs de controle no monstro
      const def = EFEITOS_STATUS[efeitoId];
      const danoImediato = def.percentualHpMax > 0 ? calcularDanoEfeito(m.hpReferenciaDePercentuais ?? m.hpMax, def.percentualHpMax) : 0;
      m.hp = Math.max(0, m.hp - danoImediato);
      aplicarEfeitoControle(m, efeitoId, p.equipamento?.emblemas?.duracaoStatus.controle ?? 0);
      lado.dispararEmblemas({ evento: 'controleAplicado' }, eventosEfeitosDoTurno);
      eventosEfeitosDoTurno.push({
        tipo: 'controle',
        efeito: efeitoId,
        ...(danoImediato > 0 ? { dano: danoImediato } : {}),
        alvo: m.nome,
      });
    } else if (tentativa.resultado === 'aplicado' || tentativa.resultado === 'renovado') {
      eventosEfeitosDoTurno.push({
        tipo: tentativa.resultado,
        efeito: efeitoId,
        rodadasRestantes: EFEITOS_STATUS[efeitoId].duracaoRodadas,
        alvo: m.nome,
      });
    } else if (tentativa.resultado === 'instantaneo') {
      // Sangramento e Maldição: dano de uma vez, em % do HP máximo do monstro
      const bonusDanoInstantaneo = efeitoId === 'sangramento' ? p.equipamento?.emblemas?.danoStatus.sangramento ?? 0 : 0;
      const danoInstantaneo = Math.floor(
        (calcularDanoEfeito(m.hpReferenciaDePercentuais ?? m.hpMax, EFEITOS_STATUS[efeitoId].percentualHpMax) * (100 + bonusDanoInstantaneo)) / 100
      );
      m.hp = Math.max(0, m.hp - danoInstantaneo);
      registrarEstadoDeLuta(m, efeitoId);
      eventosEfeitosDoTurno.push({
        tipo: 'instantaneo',
        efeito: efeitoId,
        dano: danoInstantaneo,
        alvo: m.nome,
      });
    }
  };

  let efeitosResistidosNaAcao = 0;
  const executarAcaoMonstroBase = (
    rodada: number,
    ataquesDoTurno: AtaqueLog[],
    eventosEfeitosDoTurno: EventoEfeito[]
  ) => {
    p.statusAtivos = [...lado.efeitos.keys()];
    m.statusAtivos = [...efeitosMonstroStatus.keys()];
    const efeitosMonstro = monstro.efeitosAplicados ?? [];
    const tMonstro = turnoDeCombate(m, p, rodada, {
      sorteioCritico: (idxAtk, idxGolpe) => obterSorteioCritico(rodada, idxAtk, idxGolpe, 'monstro'),
      // pela semente da luta (não pelo sorteio dos status, que os testes e o Mestre podem forçar)
      sorteioAgilidade: () => obterSorteioCritico(rodada, 77, 0, 'monstro'),
      sorteioDefesa: (idxAtk, idxGolpe) => obterSorteioStatus(rodada, 900 + idxAtk * 16 + idxGolpe),
      sorteioMecanica: (indice) => obterSorteioStatus(rodada, 1200 + indice),
      primeiroGolpeRecebido: !lado.jaFoiAtingido,
      aoFinalizarAtaque: (idxAtk, estadoDefensor) => {
        let hpDefensorAtual = estadoDefensor.hp;

        // Sorteio de efeitos acontece em todo ataque do monstro, mesmo que o Sobreescudo absorva o golpe inteiro
        for (const efeitoId of efeitosMonstro) {
          const valorSorteio = obterSorteioStatus(rodada, idxAtk);
          const tentativa = tentarAplicarEfeito(
            lado.efeitos,
            efeitoId,
            valorSorteio,
            lado.reducaoChancePersonagem(efeitoId)
          );
          lado.efeitos = tentativa.efeitos;
          // Resistiu: sem a resistência o sorteio teria ativado o efeito
          if (
            tentativa.resultado === 'nao_ativou' &&
            lado.reducaoChancePersonagem(efeitoId) > 0 &&
            valorSorteio < (EFEITOS_STATUS[efeitoId]?.chanceAtivacao ?? 0)
          ) {
            efeitosResistidosNaAcao++;
          }
          if (tentativa.resultado === 'aplicado' || tentativa.resultado === 'renovado') lado.encurtarDuracaoNoPersonagem(efeitoId);
          const definicao = EFEITOS_STATUS[efeitoId];

          if (tentativa.resultado === 'controle') {
            // Bloco C: dano imediato (se houver) e debuffs de controle no personagem
            if (estaImuneAoStatus(p, efeitoId)) {
              eventosEfeitosDoTurno.push({ tipo: 'imune', efeito: efeitoId });
            } else {
              const danoImediato =
                definicao.percentualHpMax > 0
                  ? calcularDanoEfeito(estadoDefensor.hpMax, definicao.percentualHpMax)
                  : 0;
              hpDefensorAtual = Math.max(0, hpDefensorAtual - danoImediato);
              aplicarEfeitoControle(p, efeitoId);
              eventosEfeitosDoTurno.push({
                tipo: 'controle',
                efeito: efeitoId,
                ...(danoImediato > 0 ? { dano: danoImediato } : {}),
              });
            }
          } else if (tentativa.resultado === 'aplicado') {
            eventosEfeitosDoTurno.push({
              tipo: 'aplicado',
              efeito: efeitoId,
              rodadasRestantes: lado.rodadasDoStatusNoPersonagem(efeitoId),
            });
          } else if (tentativa.resultado === 'renovado') {
            eventosEfeitosDoTurno.push({
              tipo: 'renovado',
              efeito: efeitoId,
              rodadasRestantes: lado.rodadasDoStatusNoPersonagem(efeitoId),
            });
          } else if (tentativa.resultado === 'instantaneo') {
            const danoInstantaneo = lado.danoDeStatusNoPersonagem(
              efeitoId,
              calcularDanoEfeito(estadoDefensor.hpMax, definicao.percentualHpMax)
            );
            hpDefensorAtual = Math.max(0, hpDefensorAtual - danoInstantaneo);
            registrarEstadoDeLuta(p, efeitoId);
            eventosEfeitosDoTurno.push({
              tipo: 'instantaneo',
              efeito: efeitoId,
              dano: danoInstantaneo,
            });
          }
        }

        return { novoHpDefensor: hpDefensorAtual };
      },
    });

    ataquesDoTurno.push(...tMonstro.turnoLog.ataques);
    if (tMonstro.turnoLog.ataques.some((a) => a.danoBruto > 0)) lado.jaFoiAtingido = true;
    lado.espinhos(tMonstro.turnoLog.ataques, rodada, eventosEfeitosDoTurno);
    passarRodadaEfeitosDefensivos(p);

    // Habilidades de monstro: status garantidos e com chance no caçador
    for (const atk of tMonstro.turnoLog.ataques) {
      for (const efeitoId of atk.statusForcadosNoAlvo ?? []) {
        lado.receberStatus(efeitoId, 0, 0, eventosEfeitosDoTurno);
      }
      (atk.statusComChanceNoAlvo ?? []).forEach((st, i) => {
        lado.receberStatus(st.status, obterSorteioStatus(rodada, 200 + i), st.chanceExtraPercentual ?? 0, eventosEfeitosDoTurno);
      });
    }
  };

  const executarAcaoMonstro = (rodada: number, ataquesDoTurno: AtaqueLog[], eventosEfeitosDoTurno: EventoEfeito[]) => {
    const hpAntes = p.hp;
    const inicioDosAtaques = ataquesDoTurno.length;
    efeitosResistidosNaAcao = 0;
    executarAcaoMonstroBase(rodada, ataquesDoTurno, eventosEfeitosDoTurno);

    // Emblemas: o que o inimigo fez nesta ação dispara as habilidades defensivas
    const golpesDoInimigo = ataquesDoTurno.slice(inicioDosAtaques).filter((a) => a.atacante === m.nome && a.danoBruto > 0 && !a.incapacitado);
    lado.reagirAAcaoDoInimigo(golpesDoInimigo.length, hpAntes, efeitosResistidosNaAcao, eventosEfeitosDoTurno);
    lado.tratarMorteDoInimigo(eventosEfeitosDoTurno);
  };

  // Mecânica única do chefe (Provação do Guerreiro): o que ela faz antes da primeira rodada (ex.: o pacto de Belzareth)
  let mensagensDaMecanicaPendentes: string[] = [];
  if (m.mecanicaChefe) {
    const inicio = iniciarMecanica(m.mecanicaChefe, { nomeDoChefe: m.nome, sorteio: (indice) => obterSorteioStatus(0, 2000 + indice) });
    mensagensDaMecanicaPendentes = inicio.mensagens;
    if (inicio.debuffsNoPersonagem) p.debuffs = adicionarDebuffs(p.debuffs, inicio.debuffsNoPersonagem);
  }

  const passivasPeriodicas = temPassivasPeriodicas(p.equipamento?.habilidadesArmadura);
  const estadoDasPassivas = estadoInicialDasPassivas();

  while (p.hp > 0 && m.hp > 0 && turno <= MAX_TURNOS) {
    if (compartilhado) efeitosMonstroStatus = compartilhado.efeitosMonstroStatus;
    const vidaDoChefeAntes = m.hp + m.sobreescudo;
    const vidaDoPersonagemAntes = p.hp;
    lado.curaNaRodada = 0;
    const ataquesDoTurno: AtaqueLog[] = [];
    const eventosEfeitosDoTurno: EventoEfeito[] = [];

    if (primeiroAtacante === 'A') {
      // Personagem ataca Monstro
      lado.executarAcao(turno, ataquesDoTurno, eventosEfeitosDoTurno);

      if (m.hp > 0) {
        // Monstro contra-ataca se ainda estiver vivo
        executarAcaoMonstro(turno, ataquesDoTurno, eventosEfeitosDoTurno);
      }
    } else {
      // Monstro ataca Personagem
      executarAcaoMonstro(turno, ataquesDoTurno, eventosEfeitosDoTurno);

      if (p.hp > 0) {
        // Personagem contra-ataca se ainda estiver vivo
        lado.executarAcao(turno, ataquesDoTurno, eventosEfeitosDoTurno);
      }
    }

    // Passivas periódicas do conjunto Divino (a cada N rodadas ou golpes, ou ao receber um golpe): só rodam quem as tem equipadas
    if (passivasPeriodicas && p.hp > 0 && m.hp > 0) {
      const causouDano = aplicarPassivasPeriodicasDoConjunto(p, m, estadoDasPassivas, {
        rodada: turno,
        ataquesDoTurno,
        sorteio: (indice) => obterSorteioStatus(turno, 3000 + indice),
        aplicarStatusNoInimigo: (status) => aplicarStatusNoMonstro(status, 0, 100, eventosEfeitosDoTurno),
        mensagens,
      });
      if (causouDano) lado.tratarMorteDoInimigo(eventosEfeitosDoTurno);
    }

    // No fim de cada rodada (depois que ambos os lados agiram), processa os ticks de DOT
    // Se o personagem já morreu no meio da rodada, não processa ticks
    lado.tickDeStatus(eventosEfeitosDoTurno);

    // Dano contínuo no monstro (Sangramento Forçado do jogador)
    if (m.hp > 0 && efeitosMonstroStatus.size > 0) {
      const tickMonstro = processarTickEfeitos(efeitosMonstroStatus, m.hpReferenciaDePercentuais ?? m.hpMax, lado.bonusDoDanoContinuo());
      efeitosMonstroStatus = tickMonstro.efeitos;
      for (const e of tickMonstro.eventos) {
        eventosEfeitosDoTurno.push({ ...e, alvo: m.nome });
      }
      if (tickMonstro.danoTotal > 0) {
        m.hp = Math.max(0, m.hp - tickMonstro.danoTotal);
        lado.tratarMorteDoInimigo(eventosEfeitosDoTurno);
      }
    }

    // Cura e restauração no fim da rodada: Ressurreição Parcial (se o dano contínuo derrubou) e Cura Contínua
    const eventosCuraDoTurno: EventoCuraRodada[] = [];
    lado.curaDeArmadura(eventosCuraDoTurno);
    curasDoFimDaRodada([p, m], eventosCuraDoTurno);

    let eventosMecanica: string[] = [...mensagensDaMecanicaPendentes, ...lado.tomarMensagensDeEmblemas()];
    mensagensDaMecanicaPendentes = [];
    if (m.mecanicaChefe && m.hp > 0 && p.hp > 0) {
      const curaDoPersonagemEmEventos = eventosCuraDoTurno
        .filter((e) => e.combatente === p.nome && e.tipo !== 'ressurreicao')
        .reduce((soma, e) => soma + (e.valor ?? 0), 0);
      const curaRecebida = lado.curaNaRodada + curaDoPersonagemEmEventos;
      const criticos = ataquesDoTurno.filter((a) => a.atacante === p.nome && (a.golpesCriticos ?? 0) > 0);
      const efeitosMecanica = atualizarMecanicaNoFimDaRodada(m.mecanicaChefe, {
        rodada: turno,
        chefe: { nome: m.nome, hpMax: m.hpMax },
        personagem: { nome: p.nome, hpMax: p.hpMax },
        danoSofridoDoChefe: Math.max(0, vidaDoChefeAntes - (m.hp + m.sobreescudo)),
        perdaDeVidaDoPersonagem: Math.max(0, vidaDoPersonagemAntes - p.hp + curaRecebida),
        curaRecebidaPeloPersonagem: curaRecebida,
        criticosDoPersonagem: { golpes: criticos.length, dano: criticos.reduce((soma, a) => soma + a.danoEfetivo, 0) },
        sorteio: (indice) => obterSorteioStatus(turno, 2100 + indice),
      });
      if (efeitosMecanica.danoAoPersonagem) p.hp = Math.max(0, p.hp - efeitosMecanica.danoAoPersonagem);
      if (efeitosMecanica.curaDoChefe) m.hp = Math.min(m.hpMax, m.hp + efeitosMecanica.curaDoChefe);
      if (efeitosMecanica.escudoDoChefe) m.sobreescudo += efeitosMecanica.escudoDoChefe;
      if (efeitosMecanica.debuffsNoPersonagem) p.debuffs = adicionarDebuffs(p.debuffs, efeitosMecanica.debuffsNoPersonagem);
      if (efeitosMecanica.debuffsNoChefe) m.debuffs = adicionarDebuffs(m.debuffs, efeitosMecanica.debuffsNoChefe);
      eventosMecanica = [...eventosMecanica, ...efeitosMecanica.mensagens];
    }

    logTurnos.push({
      numeroTurno: turno,
      ataques: ataquesDoTurno,
      eventosEfeitos: eventosEfeitosDoTurno,
      ...(eventosCuraDoTurno.length > 0 ? { eventosCura: eventosCuraDoTurno } : {}),
      ...(eventosMecanica.length > 0 ? { eventosMecanica } : {}),
    });

    turno++;
    if (compartilhado) compartilhado.efeitosMonstroStatus = efeitosMonstroStatus;
    yield logTurnos[logTurnos.length - 1];
  }

  // 1.11.1: empate e limite de rodadas (PvE: o jogador perde no empate; ganha quem tiver mais HP no limite)
  const desfecho = decidirDesfecho({
    hpJogador: p.hp,
    hpOponente: m.hp,
    limiteAtingido: p.hp > 0 && m.hp > 0,
    modo: 'pve',
  });
  if (desfecho.motivo === 'limite_rodadas') {
    mensagens.push(
      `Limite de ${MAX_TURNOS} rodadas atingido: vence quem tem mais HP (${p.nome} ${p.hp} × ${m.nome} ${m.hp}).`
    );
  }
  if (desfecho.empate) {
    mensagens.push(`Empate! Contra monstros, o jogador perde no empate.`);
  }

  if (desfecho.vencedor === 'jogador') {
    // Vitória do Personagem
    const xpGanho = monstro.xpConcedido;
    const diffOuro = monstro.ouroConcedido.max - monstro.ouroConcedido.min;
    const ouroGanho = Math.floor(nextRng() * (diffOuro + 1)) + monstro.ouroConcedido.min;

    mensagens.push(
      `Vitória gloriosa! ${p.nome} derrotou ${m.nome}! Recompensas: +${xpGanho} XP e +${ouroGanho} Ouro.`
    );

    // Cura ao vencer a luta (gema secundária): % do HP máximo devolvido ao fim da vitória
    const curaDaVitoria = Math.floor((p.hpMax * curaAoVencerDeGemas(p.equipamento?.habilidadesArmadura)) / 100);
    if (curaDaVitoria > 0 && p.hp > 0) p.hp = Math.min(p.hpMax, p.hp + curaDaVitoria);
    return {
      vencedor: 'personagem',
      motivoFim: desfecho.motivo,
      logTurnos,
      mensagens,
      xpGanho,
      ouroGanho,
      ouroPerdido: 0,
      monstroFinal: { hp: Math.max(0, m.hp), hpMax: m.hpMax, sobreescudo: Math.max(0, m.sobreescudo) },
      personagemFinal: {
        hp: p.hp,
        hpMax: p.hpMax,
        ouro: (p.ouro ?? 0) + ouroGanho,
      },
    };
  } else {
    // Derrota do Personagem - Regra de morte
    const ouroAtual = p.ouro ?? 0;
    const ouroPerdido = Math.min(ouroAtual, GAME_CONFIG.OURO_PERDIDO_MORTE);
    const ouroFinal = Math.max(0, ouroAtual - ouroPerdido);

    const hpMaximo = calcularHpMax(p.atributos.vigor, {
      classeId: p.classeId,
      nivel: p.nivel,
      ascensaoHabilidade: p.ascensaoHabilidade,
    });

    mensagens.push(
      `${p.nome} sucumbiu perante ${m.nome}... A morte cobra seu preço: -${ouroPerdido} de ouro. A vida foi restaurada ao máximo.`
    );

    return {
      vencedor: 'monstro',
      ...(desfecho.empate ? { empate: true } : {}),
      motivoFim: desfecho.motivo,
      logTurnos,
      mensagens,
      xpGanho: 0,
      ouroGanho: 0,
      ouroPerdido,
      monstroFinal: { hp: Math.max(0, m.hp), hpMax: m.hpMax, sobreescudo: Math.max(0, m.sobreescudo) },
      personagemFinal: {
        hp: hpMaximo,
        hpMax: hpMaximo,
        ouro: ouroFinal,
      },
    };
  }
}

export interface AliadoNoResultado {
  nome: string;
  /** Dano que este aliado tirou da vida e do escudo do chefe. */
  dano: number;
  /** Rodada em que caiu (null se terminou de pé). */
  caiuNaRodada: number | null;
}

/** O registro de um aliado na luta em grupo: a rodada de cada turno dele, para a tela reproduzir. */
export interface TurnoDoAliadoNoGrupo {
  /** A rodada do grupo (todos os aliados de pé jogam uma vez por rodada). */
  rodada: number;
  turno: TurnoLog;
}

export interface ResultadoCombateEmGrupo {
  vencedor: 'grupo' | 'monstro';
  motivoFim: 'derrota' | 'limite_rodadas';
  rodadas: number;
  aliados: AliadoNoResultado[];
  chefeFinal: { hp: number; hpMax: number };
  mensagens: string[];
  /** Para o replay: os turnos de cada aliado (na ordem de `aliados`), com o chefe compartilhado. Não é gravado em lugar nenhum. */
  replay: TurnoDoAliadoNoGrupo[][];
}

/**
 * Luta em grupo contra um chefe (Teste de Equipe, 7.4): até 3 aliados, cada um com o próprio motor (habilidades,
 * contadores e status do jeito de sempre), contra o MESMO chefe. A cada rodada, cada aliado de pé faz a sua rodada
 * na ordem; o chefe responde a cada um (golpeia todos). Os status no chefe são divididos entre os aliados.
 * Termina quando o chefe cai (vitória), quando todos caem ou no limite de 100 rodadas (derrota).
 * O chefe da luta em grupo não deve ter mecânica única (ela iniciaria uma vez por aliado).
 */
export function resolverCombateEmGrupo(aliadosPedidos: readonly Combatente[], monstro: MonsterDefinition, seed: number): ResultadoCombateEmGrupo {
  // dois aliados com o mesmo nome viram "Nome (2)": o registro da luta (e o replay) distingue quem agiu pelo nome
  const vistos = new Map<string, number>();
  const aliados = aliadosPedidos.map((a) => {
    const n = (vistos.get(a.nome) ?? 0) + 1;
    vistos.set(a.nome, n);
    return n === 1 ? a : { ...a, nome: `${a.nome} (${n})` };
  });
  const compartilhado: AlvoCompartilhado = { m: montarCombatenteDoMonstro(monstro), efeitosMonstroStatus: new Map() };
  const m = compartilhado.m;
  const motores = aliados.map((a, i) => motorDeCombate(a, monstro, seed + i * 7919, undefined, compartilhado));
  const estado = aliados.map((a) => ({ nome: a.nome, dano: 0, caiuNaRodada: null as number | null, ativo: true }));
  const mensagens: string[] = [];
  const replay: TurnoDoAliadoNoGrupo[][] = aliados.map(() => []);
  let rodada = 0;
  while (m.hp > 0 && estado.some((e) => e.ativo) && rodada < 100) {
    rodada++;
    for (const [i, motor] of motores.entries()) {
      const e = estado[i];
      if (!e.ativo || m.hp <= 0) continue;
      const antes = m.hp + m.sobreescudo;
      const passo = motor.next();
      e.dano += Math.max(0, antes - (m.hp + m.sobreescudo));
      if (!passo.done) replay[i].push({ rodada, turno: passo.value });
      if (passo.done) {
        e.ativo = false;
        if (passo.value.vencedor === 'monstro' && m.hp > 0) {
          e.caiuNaRodada = rodada;
          mensagens.push(`${e.nome} caiu na rodada ${rodada}.`);
        }
      }
    }
  }
  const venceu = m.hp <= 0;
  mensagens.push(venceu ? `Vitória! ${m.nome} foi derrotado em ${rodada} rodadas.` : estado.every((e) => e.caiuNaRodada !== null) ? `Derrota: todos caíram diante de ${m.nome}.` : `Limite de 100 rodadas: ${m.nome} resistiu.`);
  return {
    vencedor: venceu ? 'grupo' : 'monstro',
    motivoFim: venceu || estado.every((e) => e.caiuNaRodada !== null) ? 'derrota' : 'limite_rodadas',
    rodadas: rodada,
    aliados: estado.map(({ nome, dano, caiuNaRodada }) => ({ nome, dano, caiuNaRodada })),
    chefeFinal: { hp: Math.max(0, m.hp), hpMax: m.hpMax },
    mensagens,
    replay,
  };
}

export interface ResultadoCombatePvp {
  /** 'a' = quem atacou, 'b' = quem defendeu; 'ninguem' no empate (no PvP os dois perdem). */
  vencedor: 'a' | 'b' | 'ninguem';
  motivoFim: 'derrota' | 'limite_rodadas';
  logTurnos: TurnoLog[];
  mensagens: string[];
  finalA: { nome: string; hp: number; hpMax: number };
  finalB: { nome: string; hp: number; hpMax: number };
}

/** A vida em % (com casas, para o desempate do limite de rodadas). */
const vidaEmPorMilhao = (c: Combatente) => (c.hp > 0 && c.hpMax > 0 ? Math.max(1, Math.round((c.hp * 1_000_000) / c.hpMax)) : 0);

/**
 * Luta entre dois jogadores (Arena, 7.5): os dois lados usam tudo — classe, subclasse, status da arma, habilidades de
 * armadura, emblemas e o que as cartas dão à ficha. Pura e determinística pela semente. Termina quando um cai ou no
 * limite de 100 rodadas; no limite vence quem tem mais vida em %, e no empate os dois perdem (1.11.1).
 */
export function resolverCombatePvp(atacante: Combatente, defensor: Combatente, seed: number): ResultadoCombatePvp {
  const A = clonarPersonagemParaLuta(atacante);
  const B = clonarPersonagemParaLuta(defensor);
  // os golpes são separados pelo nome de quem bateu: dois nomes iguais viram nomes diferentes
  if (B.nome === A.nome) B.nome = `${B.nome} (defensor)`;
  const MAX_TURNOS = 100;
  let turno = 1;
  let s = Math.abs(Math.floor(seed)) || 1337;
  const nextRng = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  const sorteioDeStatus = (rodada: number, indice: number) => sorteioStatus(seed, rodada, indice);
  const ladoA: LadoDoPersonagem = criarLadoDoPersonagem(
    A,
    () => B,
    () => [...ladoB.efeitos.keys()],
    (efeitoId, sorteio, chanceExtra, eventos) => ladoB.receberStatus(efeitoId, sorteio, chanceExtra, eventos, ladoA.bonusDoAplicador()),
    { rodada: () => turno, sorteioStatus: sorteioDeStatus, sorteioCritico: (r, i, g) => sorteioCritico(seed, r, i, g, 'personagem'), deslocamento: 0, alvoNosEventos: true }
  );
  const ladoB: LadoDoPersonagem = criarLadoDoPersonagem(
    B,
    () => A,
    () => [...ladoA.efeitos.keys()],
    (efeitoId, sorteio, chanceExtra, eventos) => ladoA.receberStatus(efeitoId, sorteio, chanceExtra, eventos, ladoB.bonusDoAplicador()),
    { rodada: () => turno, sorteioStatus: sorteioDeStatus, sorteioCritico: (r, i, g) => sorteioCritico(seed, r, i, g, 'monstro'), deslocamento: 10_000, alvoNosEventos: true }
  );

  const logTurnos: TurnoLog[] = [];
  const mensagens: string[] = [];
  const primeiro = iniciativa(
    calcularAgilidadeEfetiva(A.atributos.agilidade, { classeId: A.classeId, nivel: A.nivel ?? 1 }) + iniciativaDeGemas(A.equipamento?.habilidadesArmadura),
    calcularAgilidadeEfetiva(B.atributos.agilidade, { classeId: B.classeId, nivel: B.nivel ?? 1 }) + iniciativaDeGemas(B.equipamento?.habilidadesArmadura),
    Math.floor(nextRng() * 1000)
  );
  const [ladoPrimeiro, ladoSegundo] = primeiro === 'A' ? [ladoA, ladoB] : [ladoB, ladoA];
  mensagens.push(`Iniciativa: ${ladoPrimeiro.c.nome} tem a vantagem e ataca primeiro!`);

  /** A ação de um lado contra o outro: o turno dele e a reação de quem apanhou (Pouso Seguro, espinhos e emblemas). */
  const acao = (x: LadoDoPersonagem, y: LadoDoPersonagem, rodada: number, ataquesDoTurno: AtaqueLog[], eventosEfeitosDoTurno: EventoEfeito[]) => {
    const hpAntes = y.c.hp;
    const inicio = ataquesDoTurno.length;
    x.c.statusAtivos = [...x.efeitos.keys()];
    x.executarAcao(rodada, ataquesDoTurno, eventosEfeitosDoTurno, {
      sorteioDefesa: (idxAtk, idxGolpe) => y.sorteio(rodada, 900 + idxAtk * 16 + idxGolpe),
      primeiroGolpeRecebido: !y.jaFoiAtingido,
    });
    const daAcao = ataquesDoTurno.slice(inicio).filter((a) => a.atacante === x.c.nome);
    if (daAcao.some((a) => a.danoBruto > 0)) y.jaFoiAtingido = true;
    y.espinhos(daAcao, rodada, eventosEfeitosDoTurno);
    y.reagirAAcaoDoInimigo(daAcao.filter((a) => a.danoBruto > 0 && !a.incapacitado).length, hpAntes, y.tomarEfeitosResistidos(), eventosEfeitosDoTurno);
    y.tratarMorteDoInimigo(eventosEfeitosDoTurno);
  };

  const passivasDoPrimeiro = temPassivasPeriodicas(ladoPrimeiro.c.equipamento?.habilidadesArmadura);
  const passivasDoSegundo = temPassivasPeriodicas(ladoSegundo.c.equipamento?.habilidadesArmadura);
  const estadoDoPrimeiro = estadoInicialDasPassivas();
  const estadoDoSegundo = estadoInicialDasPassivas();

  while (A.hp > 0 && B.hp > 0 && turno <= MAX_TURNOS) {
    ladoA.curaNaRodada = 0;
    ladoB.curaNaRodada = 0;
    const ataquesDoTurno: AtaqueLog[] = [];
    const eventosEfeitosDoTurno: EventoEfeito[] = [];
    acao(ladoPrimeiro, ladoSegundo, turno, ataquesDoTurno, eventosEfeitosDoTurno);
    if (ladoPrimeiro.c.hp > 0 && ladoSegundo.c.hp > 0) acao(ladoSegundo, ladoPrimeiro, turno, ataquesDoTurno, eventosEfeitosDoTurno);

    // Passivas periódicas do conjunto Divino de cada lado (na ordem de quem agiu primeiro): só rodam quem as tem equipadas
    for (const [x, y, deslocamentoDoSorteio, ativas] of [[ladoPrimeiro, ladoSegundo, 0, passivasDoPrimeiro], [ladoSegundo, ladoPrimeiro, 100, passivasDoSegundo]] as const) {
      if (!ativas || x.c.hp <= 0 || y.c.hp <= 0) continue;
      const causouDano = aplicarPassivasPeriodicasDoConjunto(x.c, y.c, x === ladoPrimeiro ? estadoDoPrimeiro : estadoDoSegundo, {
        rodada: turno,
        ataquesDoTurno,
        sorteio: (indice) => sorteioDeStatus(turno, 3000 + deslocamentoDoSorteio + indice),
        aplicarStatusNoInimigo: (status) => y.receberStatus(status, 0, 100, eventosEfeitosDoTurno, x.bonusDoAplicador()),
        mensagens,
      });
      if (causouDano) x.tratarMorteDoInimigo(eventosEfeitosDoTurno);
    }

    // Dano contínuo no fim da rodada: o bônus é o de quem causou
    ladoA.tickDeStatus(eventosEfeitosDoTurno, ladoB.bonusDoDanoContinuo());
    ladoB.tickDeStatus(eventosEfeitosDoTurno, ladoA.bonusDoDanoContinuo());
    ladoA.tratarMorteDoInimigo(eventosEfeitosDoTurno);
    ladoB.tratarMorteDoInimigo(eventosEfeitosDoTurno);

    const eventosCuraDoTurno: EventoCuraRodada[] = [];
    ladoA.curaDeArmadura(eventosCuraDoTurno);
    ladoB.curaDeArmadura(eventosCuraDoTurno);
    curasDoFimDaRodada([A, B], eventosCuraDoTurno);
    const eventosMecanica = [...ladoA.tomarMensagensDeEmblemas(), ...ladoB.tomarMensagensDeEmblemas()];

    logTurnos.push({
      numeroTurno: turno,
      ataques: ataquesDoTurno,
      eventosEfeitos: eventosEfeitosDoTurno,
      ...(eventosCuraDoTurno.length > 0 ? { eventosCura: eventosCuraDoTurno } : {}),
      ...(eventosMecanica.length > 0 ? { eventosMecanica } : {}),
    });
    turno++;
  }

  const desfecho = decidirDesfecho({
    hpJogador: vidaEmPorMilhao(A),
    hpOponente: vidaEmPorMilhao(B),
    limiteAtingido: A.hp > 0 && B.hp > 0,
    modo: 'pvp',
  });
  if (desfecho.motivo === 'limite_rodadas') {
    mensagens.push(`Limite de ${MAX_TURNOS} rodadas atingido: vence quem tem mais vida em % (${A.nome} ${Math.round(vidaEmPorMilhao(A) / 10_000)}% × ${B.nome} ${Math.round(vidaEmPorMilhao(B) / 10_000)}%).`);
  }
  const vencedor = desfecho.vencedor === 'jogador' ? 'a' : desfecho.vencedor === 'oponente' ? 'b' : 'ninguem';
  mensagens.push(vencedor === 'ninguem' ? 'Empate! No PvP, os dois perdem.' : `${vencedor === 'a' ? A.nome : B.nome} venceu!`);
  return {
    vencedor,
    motivoFim: desfecho.motivo,
    logTurnos,
    mensagens,
    finalA: { nome: A.nome, hp: Math.max(0, A.hp), hpMax: A.hpMax },
    finalB: { nome: B.nome, hp: Math.max(0, B.hp), hpMax: B.hpMax },
  };
}
