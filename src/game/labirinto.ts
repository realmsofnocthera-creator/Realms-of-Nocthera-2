import type { Combatente } from '@/game/combat';
import { criarSorteioDaSemente, escolherPorPeso, type Sorteio } from '@/game/gemas';
import { BONUS_DE_GEMA_MAP, PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR } from '@/rules/gemas';
import {
  BASE_DO_GUARDIAO,
  BENCAOS_DAS_RAIZES,
  BENCAOS_DAS_RAIZES_MAP,
  BENCAOS_NA_OFERTA,
  BONUS_DA_ELITE,
  CURA_DA_FONTE_PERCENTUAL,
  CURA_DO_MERCADOR_PERCENTUAL,
  PRECOS_DO_MERCADOR,
  RESINA_AO_RECUSAR_BENCAO,
  RESINA_DA_ELITE,
  RESINA_POR_LUTA,
  AJUSTE_DO_MONSTRO,
  CHANCE_DE_MONSTRO_ANTIGO,
  DEFINICOES_DO_LABIRINTO_MAP,
  FRACAO_DO_PICO_DA_BENCAO,
  GUARDIAO,
  PESO_DA_RARIDADE_DA_BENCAO,
  PESO_DAS_SALAS,
  RARIDADES_DA_BENCAO,
  type DificuldadeDoLabirinto,
  type RaridadeDaBencao,
  type TipoDeSala,
} from '@/rules/labirinto';
import { MONSTROS_CACADA, MONSTROS_CACADA_MAP, DADOS_CACADA_MAP } from '@/rules/cacada';
import type { MonsterDefinition } from '@/rules/monsters';

/** Labirinto das Raízes: funções puras (mapa por semente, ofertas, monstros e bênçãos). O estado e a transação ficam em `src/server/labirinto.ts`. */

export interface BencaoSorteada {
  id: string;
  raridade: RaridadeDaBencao;
}

export interface EstadoDaCorrida {
  dificuldade: DificuldadeDoLabirinto;
  dia: string;
  semente: number;
  /** O andar atual (1 a `andares`). */
  andar: number;
  /** O que o jogador deve decidir agora. */
  fase: 'portas' | 'altar' | 'mercador' | 'fim';
  portas: TipoDeSala[];
  oferta?: BencaoSorteada[];
  hp: number;
  hpMax: number;
  bencaos: BencaoSorteada[];
  resina: number;
  /** Tudo o que a corrida já deu (os itens ficam com o jogador mesmo que ele perca). */
  ganhos: Record<string, number>;
  resultado?: 'vitoria' | 'derrota' | 'desistiu';
  /** Quantos andares o jogador já passou nesta corrida, com ou sem luta (fonte, altar e mercador contam). */
  andaresVencidos: number;
}

/** A semente da corrida: a mesma para todos no dia e na dificuldade. */
export function sementeDoDia(dia: string, dificuldade: DificuldadeDoLabirinto): number {
  let h = dificuldade === 'infernal' ? 7919 : 104729;
  for (const c of dia) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0;
  return h;
}

const semDoAndar = (semente: number, andar: number, extra = 0) => criarSorteioDaSemente(Math.imul(semente ^ 0x5bd1e995, andar * 2654435761 + 97 + extra));

/** O andar de elite fixo (5, 15, 25; com uma luta comum ao lado) e o de altar fixo (10, 20), fora do último. */
export function tipoFixoDoAndar(andar: number, andares: number): TipoDeSala | null {
  if (andar === andares) return 'chefe';
  if (andar % 10 === 5) return 'elite';
  if (andar % 10 === 0) return 'altar';
  return null;
}

/** As portas do andar: o jogador vê só o tipo da sala. */
export function portasDoAndar(semente: number, andar: number, dificuldade: DificuldadeDoLabirinto): TipoDeSala[] {
  const def = DEFINICOES_DO_LABIRINTO_MAP[dificuldade];
  const fixo = tipoFixoDoAndar(andar, def.andares);
  const sorteio = semDoAndar(semente, andar);
  // andar de elite: a Elite (mais itens e um altar depois) ou uma luta comum. Antes a Elite era a única porta e, com
  // equipamento fraco, encerrava a corrida sem escolha (BAL-06, ciclo de testes de 09/12/2026; proposta, a confirmar)
  if (fixo === 'elite') return sorteio() < 0.5 ? ['elite', 'luta'] : ['luta', 'elite'];
  if (fixo) return [fixo];
  const tipos = Object.keys(PESO_DAS_SALAS) as (keyof typeof PESO_DAS_SALAS)[];
  const quantidade = sorteio() < 0.5 ? 2 : 3;
  const portas: TipoDeSala[] = [];
  // a primeira porta é sempre uma luta (sempre há como avançar); as outras são sorteadas sem repetir o tipo
  portas.push('luta');
  const restantes = tipos.filter((t) => t !== 'luta');
  while (portas.length < quantidade) {
    const i = escolherPorPeso(restantes.map((t) => PESO_DAS_SALAS[t]), sorteio);
    portas.push(restantes[i]);
    restantes.splice(i, 1);
  }
  // embaralha para a luta nem sempre ser a primeira
  for (let i = portas.length - 1; i > 0; i--) {
    const j = Math.floor(sorteio() * (i + 1));
    [portas[i], portas[j]] = [portas[j], portas[i]];
  }
  return portas;
}

/** Multiplicador de vida e ataque do andar (linear do primeiro ao último comum; o chefe tem o seu). */
export function escalaDoAndar(dificuldade: DificuldadeDoLabirinto, andar: number): number {
  const def = DEFINICOES_DO_LABIRINTO_MAP[dificuldade];
  if (andar >= def.andares) return def.escala.chefe;
  const passos = Math.max(1, def.andares - 2);
  return def.escala.primeiro + ((def.escala.ultimoComum - def.escala.primeiro) * (andar - 1)) / passos;
}

/** Os monstros do Grau II (10★ a 12★) e os antigos (7★ a 9★), sem as variantes. */
export function monstrosPorEstrela(de: number, ate: number): MonsterDefinition[] {
  return MONSTROS_CACADA.filter((m) => {
    const d = DADOS_CACADA_MAP[m.id];
    return !!d && !d.varianteDe && !d.subespecie && d.estrela >= de && d.estrela <= ate;
  });
}

/** Quais estrelas "atuais" aparecem a cada andar: o início do Labirinto usa 10★ e o fim 12★. */
export function estrelasDoAndar(andar: number, andares: number): [number, number] {
  const f = andar / andares;
  if (f <= 0.3) return [10, 10];
  if (f <= 0.65) return [10, 11];
  return [11, 12];
}

/** O monstro de uma luta: sorteado pela semente do andar (a mesma para todos), com chance pequena de ser um monstro antigo. */
export function monstroDoAndar(semente: number, andar: number, dificuldade: DificuldadeDoLabirinto, tipo: 'luta' | 'elite'): MonsterDefinition {
  const def = DEFINICOES_DO_LABIRINTO_MAP[dificuldade];
  const sorteio = semDoAndar(semente, andar, tipo === 'elite' ? 1 : 2);
  const antigo = sorteio() * 100 < CHANCE_DE_MONSTRO_ANTIGO;
  const [de, ate] = antigo ? [7, 9] : estrelasDoAndar(andar, def.andares);
  const pool = monstrosPorEstrela(de, ate);
  const base = pool[Math.floor(sorteio() * pool.length)] ?? monstrosPorEstrela(10, 12)[0];
  return escalarMonstro(base, escalaDoAndar(dificuldade, andar), tipo === 'elite');
}

/** O Guardião: o chefe-chave 12★ com nome próprio. */
export function guardiaoDoLabirinto(dificuldade: DificuldadeDoLabirinto): MonsterDefinition {
  const base = MONSTROS_CACADA_MAP[BASE_DO_GUARDIAO];
  const g = GUARDIAO[dificuldade];
  const escalado = escalarMonstro(base, escalaDoAndar(dificuldade, DEFINICOES_DO_LABIRINTO_MAP[dificuldade].andares), false);
  return { ...escalado, id: g.id, nome: g.nome, chefe: true };
}

export function escalarMonstro(base: MonsterDefinition, escala: number, elite: boolean): MonsterDefinition {
  const vida = AJUSTE_DO_MONSTRO.vida * escala * (elite ? BONUS_DA_ELITE.vida : 1);
  const ataque = AJUSTE_DO_MONSTRO.ataque * escala * (elite ? BONUS_DA_ELITE.ataque : 1);
  const a = base.atributos;
  return {
    ...base,
    hp: Math.max(1, Math.round(base.hp * vida)),
    ...(base.sobreescudoInicial !== undefined ? { sobreescudoInicial: Math.round(base.sobreescudoInicial * vida) } : {}),
    atributos: { ...a, forca: Math.max(a.forca > 0 ? 1 : 0, Math.round(a.forca * ataque)), inteligencia: Math.max(a.inteligencia > 0 ? 1 : 0, Math.round(a.inteligencia * ataque)) },
  };
}

/** A oferta do altar: 3 bênçãos diferentes, com a raridade sorteada. */
export function sortearOfertaDeBencaos(sorteio: Sorteio): BencaoSorteada[] {
  const ids = BENCAOS_DAS_RAIZES.map((b) => b.id);
  const oferta: BencaoSorteada[] = [];
  while (oferta.length < BENCAOS_NA_OFERTA) {
    const i = Math.floor(sorteio() * ids.length);
    const id = ids.splice(i, 1)[0];
    const r = escolherPorPeso(RARIDADES_DA_BENCAO.map((x) => PESO_DA_RARIDADE_DA_BENCAO[x]), sorteio);
    oferta.push({ id, raridade: RARIDADES_DA_BENCAO[r] });
  }
  return oferta;
}

/** O valor de uma bênção (o mesmo do bônus de gema com esse id, na fração do pico da raridade). */
export function valorDaBencao(b: BencaoSorteada): number {
  const def = BENCAOS_DAS_RAIZES_MAP[b.id];
  const bonus = def ? BONUS_DE_GEMA_MAP[def.bonusId] : undefined;
  return bonus ? Math.round(bonus.pico * FRACAO_DO_PICO_DA_BENCAO[b.raridade] * 100) / 100 : 0;
}

/** O combatente com as bênçãos da corrida somadas (uma cópia; as bênçãos entram como bônus de gema no motor). */
export function comBencaos(combatente: Combatente, bencaos: readonly BencaoSorteada[]): Combatente {
  if (bencaos.length === 0) return combatente;
  const habilidades = { ...(combatente.equipamento?.habilidadesArmadura ?? {}) };
  for (const b of bencaos) {
    const def = BENCAOS_DAS_RAIZES_MAP[b.id];
    if (!def) continue;
    const chave = PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR + def.bonusId;
    habilidades[chave] = (habilidades[chave] ?? 0) + valorDaBencao(b);
  }
  const base = combatente.equipamento ?? { bonusDanoFisicoPercentual: 0, bonusDanoMagicoPercentual: 0, bonusChanceCriticoPontos: 0, bonusChanceEfeitosPontos: 0, statusArma: [], elementosArma: [] };
  return { ...combatente, equipamento: { ...base, habilidadesArmadura: habilidades } };
}

/** O que um andar vencido dá: o item do modo, mais gema bruta e Pó por sorteio (o chefe dá o item final e nada mais). */
export function recompensaDoAndar(dificuldade: DificuldadeDoLabirinto, tipo: TipoDeSala, sorteio: Sorteio): Record<string, number> {
  const def = DEFINICOES_DO_LABIRINTO_MAP[dificuldade];
  if (tipo === 'chefe') return { [def.itemDoChefe]: 1 };
  const itens: Record<string, number> = { [def.itemDoAndar]: tipo === 'elite' ? def.quantidadeDaElite : def.quantidadeDoAndar };
  if (sorteio() * 100 < def.chanceDeGemaBruta) itens['gema-bruta'] = 1;
  if (sorteio() * 100 < def.chanceDePo) itens['po-prismatico'] = 1;
  return itens;
}

export function somarItens(a: Record<string, number>, b: Record<string, number>): Record<string, number> {
  const r = { ...a };
  for (const [id, q] of Object.entries(b)) r[id] = (r[id] ?? 0) + q;
  return r;
}

/** O que o personagem guarda do Labirinto: o dia, as corridas gastas e compradas por dificuldade, as dificuldades vencidas e a corrida atual. */
export interface RegistroDoLabirinto {
  dia: string;
  usadas: Partial<Record<DificuldadeDoLabirinto, number>>;
  extras: Partial<Record<DificuldadeDoLabirinto, number>>;
  vencidas: DificuldadeDoLabirinto[];
  /** O andar mais fundo já alcançado em cada dificuldade (recorde pessoal, mostrado na tela; não zera na virada do dia). O modo não tem ranking (decidido pelo Yuri em 04/12/2026). */
  melhor?: Partial<Record<DificuldadeDoLabirinto, number>>;
  corrida?: EstadoDaCorrida;
}

// ---------------------------------------------------------------------------------------------------------------------
// A corrida (máquina de estados pura: o servidor passa quem luta)

export const MENSAGEM_DO_LABIRINTO = {
  nivel: 'O Labirinto das Raízes abre no nível 31 (Grau II).',
  dificuldade: 'Dificuldade do Labirinto inválida.',
  infernalBloqueado: 'Vença o Labirinto das Raízes uma vez para abrir o Infernal.',
  semTentativas: 'Você já usou a corrida de hoje. Use Diamantes para uma tentativa extra.',
  limiteDeExtras: 'Você já usou todas as tentativas extras de hoje.',
  emAndamento: 'Você já está numa corrida. Termine ou desista dela.',
  semCorrida: 'Você não está numa corrida do Labirinto.',
  desatualizado: 'O andar mudou. Atualize a tela.',
  acaoInvalida: 'Ação inválida neste momento do Labirinto.',
  resinaInsuficiente: 'Resina insuficiente.',
} as const;

export type AcaoDoLabirinto =
  | { tipo: 'porta'; indice: number }
  | { tipo: 'bencao'; indice: number }
  | { tipo: 'recusar' }
  | { tipo: 'comprar'; oferta: 'cura' | 'bencao' }
  | { tipo: 'sair' }
  | { tipo: 'desistir' };

export interface LutaDoLabirinto {
  venceu: boolean;
  hpFinal: number;
}

export interface PassoDoLabirinto {
  estado: EstadoDaCorrida;
  /** A luta do passo (a rota devolve o registro dela ao cliente) e o que foi ganho nele. */
  luta?: { monstro: MonsterDefinition; tipo: 'luta' | 'elite' | 'chefe'; andar: number; seed: number };
  ganhosDoPasso: Record<string, number>;
  mensagens: string[];
}

export function novaCorrida(dificuldade: DificuldadeDoLabirinto, dia: string, hpMax: number): EstadoDaCorrida {
  const semente = sementeDoDia(dia, dificuldade);
  return { dificuldade, dia, semente, andar: 1, fase: 'portas', portas: portasDoAndar(semente, 1, dificuldade), hp: hpMax, hpMax, bencaos: [], resina: 0, ganhos: {}, andaresVencidos: 0 };
}

const seedDeLuta = (e: EstadoDaCorrida) => (Math.imul(e.semente, 31) + e.andar) >>> 0;

function irParaOProximoAndar(anterior: EstadoDaCorrida): EstadoDaCorrida {
  // sair do andar conta como passar por ele, com ou sem luta (fonte, altar, mercador: BUG-LAB-03)
  const e = { ...anterior, andaresVencidos: Math.max(anterior.andaresVencidos, anterior.andar) };
  const def = DEFINICOES_DO_LABIRINTO_MAP[e.dificuldade];
  if (e.andar >= def.andares) return { ...e, fase: 'fim', resultado: 'vitoria', portas: [], oferta: undefined };
  const andar = e.andar + 1;
  return { ...e, andar, fase: 'portas', portas: portasDoAndar(e.semente, andar, e.dificuldade), oferta: undefined };
}

/** Aplica a ação do jogador. `lutar` resolve a luta (no servidor, com o combatente real) e devolve o HP final. */
export function passoDoLabirinto(
  estado: EstadoDaCorrida,
  acao: AcaoDoLabirinto,
  lutar: (monstro: MonsterDefinition, hpAtual: number, bencaos: readonly BencaoSorteada[], seed: number) => LutaDoLabirinto,
  sorteio: Sorteio
): PassoDoLabirinto {
  if (estado.fase === 'fim') throw new Error(MENSAGEM_DO_LABIRINTO.semCorrida);
  const def = DEFINICOES_DO_LABIRINTO_MAP[estado.dificuldade];
  const mensagens: string[] = [];
  if (acao.tipo === 'desistir') return { estado: { ...estado, fase: 'fim', resultado: 'desistiu', portas: [], oferta: undefined }, ganhosDoPasso: {}, mensagens: ['Você desistiu do Labirinto.'] };

  if (estado.fase === 'altar') {
    if (acao.tipo === 'recusar') {
      const e = irParaOProximoAndar({ ...estado, resina: estado.resina + RESINA_AO_RECUSAR_BENCAO });
      return { estado: e, ganhosDoPasso: {}, mensagens: [`Você recusou as bênçãos e ganhou ${RESINA_AO_RECUSAR_BENCAO} de Resina.`] };
    }
    if (acao.tipo !== 'bencao' || !estado.oferta?.[acao.indice]) throw new Error(MENSAGEM_DO_LABIRINTO.acaoInvalida);
    const escolhida = estado.oferta[acao.indice];
    const e = irParaOProximoAndar({ ...estado, bencaos: [...estado.bencaos, escolhida] });
    return { estado: e, ganhosDoPasso: {}, mensagens: [`Bênção recebida: ${BENCAOS_DAS_RAIZES_MAP[escolhida.id].nome}.`] };
  }

  if (estado.fase === 'mercador') {
    if (acao.tipo === 'sair') return { estado: irParaOProximoAndar(estado), ganhosDoPasso: {}, mensagens: [] };
    if (acao.tipo !== 'comprar') throw new Error(MENSAGEM_DO_LABIRINTO.acaoInvalida);
    const preco = PRECOS_DO_MERCADOR[acao.oferta];
    if (estado.resina < preco) throw new Error(MENSAGEM_DO_LABIRINTO.resinaInsuficiente);
    if (acao.oferta === 'cura') {
      const hp = Math.min(estado.hpMax, estado.hp + Math.ceil((estado.hpMax * CURA_DO_MERCADOR_PERCENTUAL) / 100));
      return { estado: { ...estado, hp, resina: estado.resina - preco }, ganhosDoPasso: {}, mensagens: [`O mercador curou ${hp - estado.hp} de vida.`] };
    }
    return { estado: { ...estado, resina: estado.resina - preco, fase: 'altar', oferta: sortearOfertaDeBencaos(sorteio) }, ganhosDoPasso: {}, mensagens: ['O mercador abriu um altar para você.'] };
  }

  // fase das portas
  if (acao.tipo !== 'porta') throw new Error(MENSAGEM_DO_LABIRINTO.acaoInvalida);
  const tipo = estado.portas[acao.indice];
  if (!tipo) throw new Error(MENSAGEM_DO_LABIRINTO.acaoInvalida);

  if (tipo === 'fonte') {
    const hp = Math.min(estado.hpMax, estado.hp + Math.ceil((estado.hpMax * CURA_DA_FONTE_PERCENTUAL) / 100));
    return { estado: irParaOProximoAndar({ ...estado, hp }), ganhosDoPasso: {}, mensagens: [`A fonte curou ${hp - estado.hp} de vida.`] };
  }
  if (tipo === 'altar') return { estado: { ...estado, fase: 'altar', portas: [], oferta: sortearOfertaDeBencaos(sorteio) }, ganhosDoPasso: {}, mensagens: ['Escolha uma Bênção das Raízes.'] };
  if (tipo === 'mercador') return { estado: { ...estado, fase: 'mercador', portas: [] }, ganhosDoPasso: {}, mensagens: ['O Mercador das Raízes abriu a banca.'] };

  const monstro = tipo === 'chefe' ? guardiaoDoLabirinto(estado.dificuldade) : monstroDoAndar(estado.semente, estado.andar, estado.dificuldade, tipo);
  const seed = seedDeLuta(estado);
  const r = lutar(monstro, estado.hp, estado.bencaos, seed);
  const luta = { monstro, tipo, andar: estado.andar, seed };
  if (!r.venceu) {
    return { estado: { ...estado, hp: 0, fase: 'fim', resultado: 'derrota', portas: [] }, luta, ganhosDoPasso: {}, mensagens: [`Você caiu no andar ${estado.andar} do Labirinto.`] };
  }
  const ganhos = recompensaDoAndar(estado.dificuldade, tipo, sorteio);
  const resina = tipo === 'elite' ? RESINA_DA_ELITE : RESINA_POR_LUTA;
  let e: EstadoDaCorrida = { ...estado, hp: r.hpFinal, resina: estado.resina + (tipo === 'chefe' ? 0 : resina), ganhos: somarItens(estado.ganhos, ganhos), andaresVencidos: estado.andar };
  mensagens.push(`Andar ${estado.andar} vencido: ${monstro.nome}.`);
  if (tipo === 'chefe' || estado.andar >= def.andares) {
    e = { ...e, fase: 'fim', resultado: 'vitoria', portas: [] };
  } else if (tipo === 'elite') {
    e = { ...e, fase: 'altar', portas: [], oferta: sortearOfertaDeBencaos(sorteio) };
    mensagens.push('A elite deixou um altar: escolha uma bênção.');
  } else {
    e = irParaOProximoAndar(e);
  }
  return { estado: e, luta, ganhosDoPasso: ganhos, mensagens };
}
