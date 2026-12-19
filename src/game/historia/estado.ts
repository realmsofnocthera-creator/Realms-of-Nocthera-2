import {
  FLAGS_DA_HISTORIA_MAP,
  NPCS_DA_HISTORIA_MAP,
  type Condicao,
  type Efeito,
  type Eixo,
  type Rota,
  type ValorDeFlag,
} from '@/rules/historia';

/**
 * Estado narrativo do personagem no modo História (PLANO_DA_LORE 5.2). Fica no documento `historias/{uid}`, que só
 * o servidor lê: as relações, a tendência e os contadores nunca vão ao navegador.
 */
export interface EstadoDaHistoria {
  versao: 1;
  capitulo: number;
  rota: Rota | null;
  flags: Record<string, ValorDeFlag>;
  relacoes: Record<string, { valor: number; teto?: 25 }>;
  /** Da campanha principal. Saber fora da Rota A e Fuga fora da B ficam guardados, mas não contam (5.4). */
  tendencia: Record<Eixo, number>;
  /** Das missões secundárias, limitada a +3 por eixo. */
  tendenciaSecundaria: Record<Eixo, number>;
  ultimoEixo?: Eixo;
  apelidos: Record<string, string>;
  mortos: string[];
  /** Cenas concluídas, na ordem. */
  vistas: string[];
  verbetes: string[];
  /** Os últimos códigos de conclusão (idempotência): repetir o pedido não aplica os efeitos de novo. */
  usos: { codigo: string; cena: string }[];
  /** Novo Jogo+ (D11 da revisão de 19/12/2026): quantas campanhas o jogador já terminou e com que finais. */
  campanhas: number;
  finais: string[];
}

export class ErroDaHistoria extends Error {}

export const MENSAGEM_DA_HISTORIA = {
  cenaInexistente: 'Essa cena não existe.',
  cenaIndisponivel: 'Essa cena não está disponível agora.',
  respostaInvalida: 'Essa escolha não existe neste ponto da cena.',
  respostasDemais: 'A cena terminou antes de todas as respostas.',
  cenaIncompleta: 'A cena ainda não terminou.',
  laco: 'A cena não terminou (laço sem saída).',
} as const;

export const MAXIMO_DE_USOS_GUARDADOS = 20;
export const TETO_DA_TENDENCIA_SECUNDARIA = 3;
export const TETO_DA_RUPTURA = 25;
const EIXOS: readonly Eixo[] = ['laco', 'saber', 'fuga', 'poder'];

const zeros = (): Record<Eixo, number> => ({ laco: 0, saber: 0, fuga: 0, poder: 0 });

export function estadoInicialDaHistoria(): EstadoDaHistoria {
  return { versao: 1, capitulo: 1, rota: null, flags: {}, relacoes: {}, tendencia: zeros(), tendenciaSecundaria: zeros(), apelidos: {}, mortos: [], vistas: [], verbetes: [], usos: [], campanhas: 0, finais: [] };
}

/**
 * Migração dos saves (C3 da revisão de 19/12/2026): quando o id de uma cena ou de uma flag mudar no conteúdo, o nome
 * antigo entra aqui (antigo → novo), e quem já tinha o antigo guardado continua com a cena vista e a flag valendo.
 * Sem isso, renomear uma cena deixaria o jogador vê-la de novo, e uma flag renomeada sumiria do save.
 */
export const CENAS_RENOMEADAS: Readonly<Record<string, string>> = {};
export const FLAGS_RENOMEADAS: Readonly<Record<string, string>> = {};
/** A versão atual do documento; uma versão futura ganha um passo de migração em `historiaDoDocumento`. */
export const VERSAO_DA_HISTORIA = 1;

const ehObjeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const numero = (v: unknown, min: number, max: number, padrao: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.floor(v))) : padrao);
const textos = (v: unknown, max: number): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length <= 80).slice(-max) : []);

/** Leitura tolerante do documento: descarta o que não reconhece e nunca lança erro (quem não tem nada começa vazio). */
export function historiaDoDocumento(bruto: unknown): EstadoDaHistoria {
  const e = estadoInicialDaHistoria();
  if (!ehObjeto(bruto)) return e;
  e.capitulo = numero(bruto.capitulo, 1, 15, 1);
  e.rota = bruto.rota === 'A' || bruto.rota === 'B' ? bruto.rota : null;
  if (ehObjeto(bruto.flags)) {
    for (const [antigo, v] of Object.entries(bruto.flags)) {
      const id = FLAGS_RENOMEADAS[antigo] ?? antigo;
      if (FLAGS_DA_HISTORIA_MAP[id] && (typeof v === 'boolean' || typeof v === 'string' || (typeof v === 'number' && Number.isFinite(v)))) e.flags[id] = v;
    }
  }
  if (ehObjeto(bruto.relacoes)) {
    for (const [npc, r] of Object.entries(bruto.relacoes)) {
      if (!NPCS_DA_HISTORIA_MAP[npc] || !ehObjeto(r)) continue;
      const teto = r.teto === TETO_DA_RUPTURA ? TETO_DA_RUPTURA : undefined;
      e.relacoes[npc] = { valor: numero(r.valor, 0, teto ?? 50, NPCS_DA_HISTORIA_MAP[npc].inicial), ...(teto ? { teto } : {}) };
    }
  }
  for (const campo of ['tendencia', 'tendenciaSecundaria'] as const) {
    const t = bruto[campo];
    if (ehObjeto(t)) for (const eixo of EIXOS) e[campo][eixo] = numero(t[eixo], 0, 999, 0);
  }
  if (typeof bruto.ultimoEixo === 'string' && (EIXOS as readonly string[]).includes(bruto.ultimoEixo)) e.ultimoEixo = bruto.ultimoEixo as Eixo;
  if (ehObjeto(bruto.apelidos)) {
    for (const [quem, nome] of Object.entries(bruto.apelidos)) if (typeof nome === 'string' && nome.length <= 60) e.apelidos[quem] = nome;
  }
  e.mortos = textos(bruto.mortos, 100).filter((id) => NPCS_DA_HISTORIA_MAP[id]);
  e.vistas = [...new Set(textos(bruto.vistas, 2000).map((id) => CENAS_RENOMEADAS[id] ?? id))];
  e.verbetes = textos(bruto.verbetes, 500);
  if (Array.isArray(bruto.usos)) {
    e.usos = bruto.usos
      .filter((u): u is { codigo: string; cena: string } => ehObjeto(u) && typeof u.codigo === 'string' && typeof u.cena === 'string')
      .map((u) => ({ codigo: u.codigo, cena: CENAS_RENOMEADAS[u.cena] ?? u.cena }))
      .slice(-MAXIMO_DE_USOS_GUARDADOS);
  }
  e.campanhas = numero(bruto.campanhas, 0, 999, 0);
  e.finais = textos(bruto.finais, 50);
  return e;
}

/** Novo Jogo+: a história volta ao começo, mas os verbetes e a conta das campanhas e dos finais ficam (D11). */
export function recomecoDaHistoria(estado: EstadoDaHistoria): EstadoDaHistoria {
  const final = typeof estado.flags.final === 'string' ? estado.flags.final : undefined;
  return {
    ...estadoInicialDaHistoria(),
    verbetes: [...estado.verbetes],
    campanhas: estado.campanhas + 1,
    finais: final ? [...estado.finais, final] : [...estado.finais],
  };
}

export function valorDaRelacao(estado: EstadoDaHistoria, npc: string): number {
  return estado.relacoes[npc]?.valor ?? NPCS_DA_HISTORIA_MAP[npc]?.inicial ?? 0;
}

/** Como o NPC chama o Guardião agora (D1): o apelido gravado, a regra do cânone ou a alcunha da ficha. */
export function apelidoDoGuardiao(estado: EstadoDaHistoria, npc: string): string {
  const gravado = estado.apelidos[npc];
  if (gravado) return gravado;
  // CANONE.md: Edran o chama de "Novato" abaixo de 25 e de "Parceiro" a partir de 25
  if (npc === 'edran') return valorDaRelacao(estado, 'edran') >= 25 ? 'Parceiro' : 'Novato';
  return NPCS_DA_HISTORIA_MAP[npc]?.apelido ?? 'Você';
}

function compararFlag(valor: ValorDeFlag | undefined, f: NonNullable<Condicao['flag']>): boolean {
  if (f.igual !== undefined) return valor === f.igual || (f.igual === false && valor === undefined);
  // sem limite, 0 conta como "sem a flag" (o mesmo que `semFlag`, E16 da revisão de 19/12/2026)
  if (valor === undefined || valor === false || (valor === 0 && f.minimo === undefined)) return false;
  if (f.minimo !== undefined && !(typeof valor === 'number' && valor >= f.minimo)) return false;
  if (f.maximo !== undefined && !(typeof valor === 'number' && valor <= f.maximo)) return false;
  return true;
}

export function avaliarCondicao(c: Condicao | undefined, estado: EstadoDaHistoria): boolean {
  if (!c) return true;
  if (c.flag && !compararFlag(estado.flags[c.flag.id], c.flag)) return false;
  if (c.semFlag) {
    const v = estado.flags[c.semFlag];
    if (v !== undefined && v !== false && v !== 0) return false;
  }
  if (c.relacao) {
    const v = valorDaRelacao(estado, c.relacao.npc);
    if (c.relacao.minimo !== undefined && v < c.relacao.minimo) return false;
    if (c.relacao.maximo !== undefined && v > c.relacao.maximo) return false;
  }
  if (c.diferenca) {
    const num = (id: string) => (typeof estado.flags[id] === 'number' ? (estado.flags[id] as number) : 0);
    const d = num(c.diferenca.de) - num(c.diferenca.menos);
    if (c.diferenca.minimo !== undefined && d < c.diferenca.minimo) return false;
    if (c.diferenca.maximo !== undefined && d > c.diferenca.maximo) return false;
  }
  if (c.rota && estado.rota !== c.rota) return false;
  if (c.capitulo) {
    if (c.capitulo.minimo !== undefined && estado.capitulo < c.capitulo.minimo) return false;
    if (c.capitulo.maximo !== undefined && estado.capitulo > c.capitulo.maximo) return false;
  }
  if (c.vivo && estado.mortos.includes(c.vivo)) return false;
  if (c.morto && !estado.mortos.includes(c.morto)) return false;
  if (c.vista && !estado.vistas.includes(c.vista)) return false;
  if (c.naoVista && estado.vistas.includes(c.naoVista)) return false;
  if (c.ou && c.ou.length > 0 && !c.ou.some((o) => avaliarCondicao(o, estado))) return false;
  return true;
}

function conferirFlag(id: string, valor: ValorDeFlag): void {
  const def = FLAGS_DA_HISTORIA_MAP[id];
  if (!def) throw new ErroDaHistoria(`Flag fora do glossário: ${id}`);
  const ok = def.tipo === 'B' ? typeof valor === 'boolean' : def.tipo === 'N' ? typeof valor === 'number' : typeof valor === 'string' && (def.valores ?? []).includes(valor);
  if (!ok) throw new ErroDaHistoria(`Valor inválido para a flag ${id}`);
}

function conferirNpc(npc: string): void {
  if (!NPCS_DA_HISTORIA_MAP[npc]) throw new ErroDaHistoria(`Personagem fora do elenco: ${npc}`);
}

/**
 * Aplica um efeito (devolve um estado novo). As regras do plano (5.4): relação entre 0 e 50 (25 depois de ruptura),
 * tendência das secundárias até +3 por eixo, âncora não morre, capítulo só avança, rota só se define uma vez.
 * Flag ou personagem fora dos catálogos é erro de conteúdo (o teste do conteúdo pega antes).
 */
export function aplicarEfeito(estado: EstadoDaHistoria, ef: Efeito, origem: 'principal' | 'secundaria' = 'principal'): EstadoDaHistoria {
  const e: EstadoDaHistoria = structuredClone(estado);
  switch (ef.tipo) {
    case 'flag':
      conferirFlag(ef.id, ef.valor);
      e.flags[ef.id] = ef.valor;
      break;
    case 'somar': {
      const def = FLAGS_DA_HISTORIA_MAP[ef.id];
      if (!def || def.tipo !== 'N') throw new ErroDaHistoria(`Contador fora do glossário: ${ef.id}`);
      const atual = typeof e.flags[ef.id] === 'number' ? (e.flags[ef.id] as number) : 0;
      e.flags[ef.id] = Math.min(def.maximo ?? 999, Math.max(0, atual + ef.n));
      break;
    }
    case 'relacao': {
      conferirNpc(ef.npc);
      const teto = e.relacoes[ef.npc]?.teto;
      const valor = Math.min(teto ?? 50, Math.max(0, valorDaRelacao(e, ef.npc) + ef.n));
      e.relacoes[ef.npc] = { valor, ...(teto ? { teto } : {}) };
      break;
    }
    case 'ruptura':
      conferirNpc(ef.npc);
      e.relacoes[ef.npc] = { valor: Math.min(TETO_DA_RUPTURA, valorDaRelacao(e, ef.npc)), teto: TETO_DA_RUPTURA };
      break;
    case 'tendencia':
      if (origem === 'secundaria') {
        e.tendenciaSecundaria[ef.eixo] = Math.max(0, Math.min(TETO_DA_TENDENCIA_SECUNDARIA, e.tendenciaSecundaria[ef.eixo] + ef.n));
      } else {
        e.tendencia[ef.eixo] = Math.max(0, e.tendencia[ef.eixo] + ef.n);
      }
      if (ef.n > 0) e.ultimoEixo = ef.eixo;
      break;
    case 'apelido':
      e.apelidos[ef.quem] = ef.nome;
      break;
    case 'morte':
      conferirNpc(ef.npc);
      if (!NPCS_DA_HISTORIA_MAP[ef.npc].ancora && !e.mortos.includes(ef.npc)) e.mortos.push(ef.npc);
      break;
    case 'rota':
      if (e.rota === null) e.rota = ef.rota;
      break;
    case 'capitulo':
      e.capitulo = Math.min(15, Math.max(e.capitulo, Math.floor(ef.n)));
      break;
    case 'verbete':
      if (!e.verbetes.includes(ef.id)) e.verbetes.push(ef.id);
      break;
  }
  return e;
}

export function aplicarEfeitos(estado: EstadoDaHistoria, efeitos: readonly Efeito[] | undefined, origem: 'principal' | 'secundaria' = 'principal'): EstadoDaHistoria {
  return (efeitos ?? []).reduce((e, ef) => aplicarEfeito(e, ef, origem), estado);
}

/** A tendência que conta para os finais: Saber só na Rota A, Fuga só na B (o resto fica dormente). */
export function tendenciaQueConta(estado: EstadoDaHistoria): Record<Eixo, number> {
  const soma = (eixo: Eixo) => estado.tendencia[eixo] + estado.tendenciaSecundaria[eixo];
  return {
    laco: soma('laco'),
    poder: soma('poder'),
    saber: estado.rota === 'A' ? soma('saber') : 0,
    fuga: estado.rota === 'B' ? soma('fuga') : 0,
  };
}
