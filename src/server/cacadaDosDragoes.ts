import { resolverCombate, type ResultadoCombate } from '@/game/combat';
import { sorteioDeDrops } from '@/game/cacada';
import {
  comprarEntradas,
  entradasGratisRestantes,
  entradasQuePodeComprarHoje,
  gastarEntradas,
  monstroDoDragao,
  planejarTroca,
  registroDoDia,
  sortearRecompensaDaVitoria,
  trocadasHoje,
  type ContadoresDeGarantia,
  type RecompensaDaVitoria,
  type RegistroDosDragoes,
} from '@/game/cacadaDosDragoes';
import { diaDeBrasilia } from '@/game/batalhaSangrenta';
import {
  CUSTO_DA_ENTRADA,
  DIFICULDADE_DO_DRAGAO_MAP,
  DIFICULDADES_DO_DRAGAO,
  DRAGOES,
  DRAGOES_MAP,
  FRAGMENTOS_DOS_DRAGOES,
  ID_TICKET_DO_DESEJO,
  LIMITE_DA_TROCA_POR_DIA,
  MATERIAIS_DOS_DRAGOES_MAP,
  MAXIMO_DA_VARREDURA,
  TITULO_CACADOR_DE_DRAGOES,
  VIDA_MINIMA_PARA_VARREDURA,
  ehDragao,
  ehEstrelaDoDragao,
  type EstrelaDoDragao,
  type IdDoDragao,
} from '@/rules/cacadaDosDragoes';
import type { MonsterDefinition } from '@/rules/monsters';
import { TEMPORADA_ATUAL, temporadaAberta } from '@/rules/temporada';
import { nomeDoItem } from '@/game/forja';
import {
  aplicarResultadoCombateEm,
  alterarSaldoEm,
  carregarPersonagem,
  combatenteDoPersonagem,
  salvarPersonagem,
  type CharacterDocument,
} from '@/server/characterService';
import { gerarSementeCombate } from '@/server/combateSemente';
import { repositorio } from '@/server/persistencia';
import { exigirSistemaLigado } from '@/server/sistemasLeitura';

/**
 * Caçadas dos Dragões (Temporada 0). O servidor decide tudo: a Entrada é gasta antes da luta, a semente é dele, os materiais saem do
 * sorteio com a garantia e o que o cliente recebe é só o que a tela mostra. A Forja do Dragão usa as rotas da Forja e do Ferreiro
 * (as peças dos Dragões estão nos mapas de armas e armaduras).
 */

export const MENSAGENS_DOS_DRAGOES = {
  sistema: 'As Caçadas dos Dragões só existem durante a Temporada 0.',
  dragao: 'Dragão inválido.',
  dificuldade: 'Dificuldade inválida.',
  fechada: 'Esta dificuldade ainda não abriu.',
  nivel: 'Seu nível ainda não alcança esta dificuldade.',
  grau: 'As dificuldades 10★ a 12★ são do Grau II.',
  semVarredura: 'Vença esta dificuldade uma vez com mais de metade da vida sobrando para liberar a Varredura.',
  quantidade: 'Quantidade inválida.',
  material: 'Material inválido para a Troca.',
  fragmentos: 'Fragmentos insuficientes.',
  diamantes: 'Diamantes insuficientes.',
} as const;

/** Mensagens de regra que a rota devolve como erro 400 (as outras viram 500). */
export const ERROS_DE_REGRA_DOS_DRAGOES: ReadonlySet<string> = new Set([
  ...Object.values(MENSAGENS_DOS_DRAGOES),
  'Você não tem Entradas suficientes. As gratuitas voltam à meia-noite (Brasília).',
  'Quantidade de Entradas inválida.',
  'Este material não pode ser comprado com Fragmentos.',
  'Quantidade inválida.',
]);

export type SituacaoDaDificuldade = 'aberta' | 'aguardando' | 'nivel' | 'grau';

export interface VisaoDaDificuldade {
  estrela: EstrelaDoDragao;
  situacao: SituacaoDaDificuldade;
  abreEm: string;
  nivelMinimo: number;
  vencida: boolean;
  varredura: boolean;
}

export interface VisaoDoDragao {
  id: IdDoDragao;
  dificuldades: VisaoDaDificuldade[];
  garantia: ContadoresDeGarantia;
}

export interface VisaoDosDragoes {
  temporadaAberta: boolean;
  entradas: { gratis: number; compradas: number; total: number; podeComprarHoje: number; custo: number };
  troca: { restanteHoje: number; limite: number };
  dragoes: VisaoDoDragao[];
}

export interface RespostaDosDragoes {
  character: CharacterDocument;
  visao: VisaoDosDragoes;
  mensagens: string[];
}

export interface RespostaDaLutaDoDragao extends RespostaDosDragoes {
  resultado: ResultadoCombate;
  luta: { monstro: MonsterDefinition; hpInicial: number; dragao: IdDoDragao; estrela: EstrelaDoDragao };
  recompensa?: RecompensaDaVitoria & { primeiraVitoria?: { diamantes: number; tickets: number }; varreduraLiberada?: boolean };
}

export interface OpcoesDosDragoes {
  agora?: Date;
  seed?: number;
}

function estadoDe(c: CharacterDocument, agora: Date): RegistroDosDragoes {
  return registroDoDia(c.dragoes, agora);
}

export function construirVisao(c: CharacterDocument, r: RegistroDosDragoes, agora: Date): VisaoDosDragoes {
  const aberta = temporadaAberta(TEMPORADA_ATUAL, agora);
  const dragoes: VisaoDoDragao[] = DRAGOES.map((d) => ({
    id: d.id,
    garantia: r.garantia[d.id] ?? { semMitico: 0, semDivino: 0 },
    dificuldades: DIFICULDADES_DO_DRAGAO.map((dif): VisaoDaDificuldade => {
      let situacao: SituacaoDaDificuldade = 'aberta';
      if (agora.getTime() < new Date(dif.abreEm).getTime()) situacao = 'aguardando';
      else if (dif.grauII && c.grau !== 2) situacao = 'grau';
      else if (c.nivel < dif.nivelMinimo) situacao = 'nivel';
      return {
        estrela: dif.estrela,
        situacao,
        abreEm: dif.abreEm,
        nivelMinimo: dif.nivelMinimo,
        vencida: (r.vencidas[d.id] ?? []).includes(dif.estrela),
        varredura: (r.varredura[d.id] ?? []).includes(dif.estrela),
      };
    }),
  }));
  return {
    temporadaAberta: aberta,
    entradas: { gratis: entradasGratisRestantes(r), compradas: r.compradas, total: entradasGratisRestantes(r) + r.compradas, podeComprarHoje: entradasQuePodeComprarHoje(r), custo: CUSTO_DA_ENTRADA },
    troca: { restanteHoje: Math.max(0, LIMITE_DA_TROCA_POR_DIA - trocadasHoje(r, agora)), limite: LIMITE_DA_TROCA_POR_DIA },
    dragoes,
  };
}

function resposta(c: CharacterDocument, r: RegistroDosDragoes, agora: Date, mensagens: string[] = []): RespostaDosDragoes {
  return { character: c, visao: construirVisao(c, r, agora), mensagens };
}

/** O estado das Caçadas (leitura, sem gravar nada). */
export async function estadoDosDragoes(uid: string, opcoes: OpcoesDosDragoes = {}): Promise<RespostaDosDragoes> {
  const agora = opcoes.agora ?? new Date();
  return repositorio.executarTransacao('dragoes:estado', async (ctx) => {
    const c = await carregarPersonagem(ctx, uid);
    return resposta(c, estadoDe(c, agora), agora);
  });
}

/** Confere se o personagem pode caçar aquela dificuldade agora. */
function validarEntrada(c: CharacterDocument, dragao: unknown, estrela: unknown, agora: Date): { dragao: IdDoDragao; estrela: EstrelaDoDragao } {
  if (!temporadaAberta(TEMPORADA_ATUAL, agora)) throw new Error(MENSAGENS_DOS_DRAGOES.sistema);
  if (!ehDragao(dragao)) throw new Error(MENSAGENS_DOS_DRAGOES.dragao);
  if (!ehEstrelaDoDragao(estrela)) throw new Error(MENSAGENS_DOS_DRAGOES.dificuldade);
  const dif = DIFICULDADE_DO_DRAGAO_MAP[estrela];
  if (agora.getTime() < new Date(dif.abreEm).getTime()) throw new Error(MENSAGENS_DOS_DRAGOES.fechada);
  if (dif.grauII && c.grau !== 2) throw new Error(MENSAGENS_DOS_DRAGOES.grau);
  if (c.nivel < dif.nivelMinimo) throw new Error(MENSAGENS_DOS_DRAGOES.nivel);
  return { dragao, estrela };
}

/** Compra Entradas com Diamantes (até 30 por dia). */
export async function comprarEntradasDosDragoes(uid: string, pedido: { quantidade: unknown }, opcoes: OpcoesDosDragoes = {}): Promise<RespostaDosDragoes> {
  await exigirSistemaLigado(uid, 'dragoes');
  const agora = opcoes.agora ?? new Date();
  return repositorio.executarTransacao('dragoes:comprar', async (ctx) => {
    let c = await carregarPersonagem(ctx, uid);
    if (!temporadaAberta(TEMPORADA_ATUAL, agora)) throw new Error(MENSAGENS_DOS_DRAGOES.sistema);
    const compra = comprarEntradas(estadoDe(c, agora), pedido.quantidade as number);
    if (!compra.ok) throw new Error(compra.mensagem);
    c = alterarSaldoEm(ctx, c, 'diamantes', -(compra.custo ?? 0), `Caçadas dos Dragões: ${compra.registro.compradasNoDia} Entradas`).character;
    c = salvarPersonagem(ctx, c, { dragoes: compra.registro });
    return resposta(c, compra.registro, agora, [`${pedido.quantidade} Entradas compradas por ${compra.custo} Diamantes.`]);
  });
}

function somarNoInventario(inventario: Record<string, number> | undefined, itens: ReadonlyArray<{ id: string; qtd: number }>): Record<string, number> {
  const novo = { ...(inventario ?? {}) };
  for (const i of itens) if (i.qtd > 0) novo[i.id] = (novo[i.id] ?? 0) + i.qtd;
  return novo;
}

/** Os dois dragões vencidos na 12★ dão o título. */
function tituloGanho(c: CharacterDocument, vencidas: RegistroDosDragoes['vencidas']): string[] | undefined {
  const completo = DRAGOES.every((d) => (vencidas[d.id] ?? []).includes(12));
  if (!completo || (c.titulos ?? []).includes(TITULO_CACADOR_DE_DRAGOES)) return undefined;
  return [...(c.titulos ?? []), TITULO_CACADOR_DE_DRAGOES];
}

/** Uma luta contra o dragão: gasta 1 Entrada e, ganhando, sorteia os materiais. Tudo numa transação. */
export async function lutarContraODragao(uid: string, pedido: { dragao: unknown; estrela: unknown }, opcoes: OpcoesDosDragoes = {}): Promise<RespostaDaLutaDoDragao> {
  await exigirSistemaLigado(uid, 'dragoes');
  const agora = opcoes.agora ?? new Date();
  const seed = opcoes.seed ?? gerarSementeCombate();
  return repositorio.executarTransacao('dragoes:lutar', async (ctx) => {
    let c = await carregarPersonagem(ctx, uid);
    const { dragao, estrela } = validarEntrada(c, pedido.dragao, pedido.estrela, agora);
    let r = estadoDe(c, agora);
    const gasto = gastarEntradas(r, 1);
    if (!gasto.ok) throw new Error(gasto.mensagem);
    r = gasto.registro;

    const monstro = monstroDoDragao(dragao, estrela);
    const combatente = combatenteDoPersonagem(c);
    const hpInicial = combatente.hp;
    const resultado = resolverCombate(combatente, monstro, seed);
    const pos = aplicarResultadoCombateEm(ctx, c, resultado, monstro.nome, undefined, true, monstro);
    c = pos.character;
    const mensagens = [...pos.mensagens];
    let recompensa: RespostaDaLutaDoDragao['recompensa'];

    if (resultado.vencedor === 'personagem') {
      const hoje = diaDeBrasilia(agora);
      const sorteio = sorteioDeDrops(seed);
      let i = 0;
      const aleatorio = () => sorteio(i++) / 100;
      const sorteada = sortearRecompensaDaVitoria(dragao, estrela, aleatorio, r.garantia[dragao] ?? { semMitico: 0, semDivino: 0 }, {
        primeiraDoDia: r.diaDaUltimaVitoria !== hoje,
        bonusDeSortePontos: c.bonusChanceDrop ?? 0,
      });
      const dif = DIFICULDADE_DO_DRAGAO_MAP[estrela];
      const jaVencida = (r.vencidas[dragao] ?? []).includes(estrela);
      const primeira = jaVencida ? undefined : dif.primeiraVitoria;
      const folga = resultado.personagemFinal.hpMax > 0 ? (resultado.personagemFinal.hp / resultado.personagemFinal.hpMax) * 100 : 0;
      const liberaVarredura = folga > VIDA_MINIMA_PARA_VARREDURA && !(r.varredura[dragao] ?? []).includes(estrela);

      const itens = [
        ...sorteada.materiais.map((m) => ({ id: m.materialId, qtd: m.quantidade })),
        { id: FRAGMENTOS_DOS_DRAGOES[dragao].id, qtd: sorteada.fragmentos },
        ...(primeira && primeira.tickets > 0 ? [{ id: ID_TICKET_DO_DESEJO, qtd: primeira.tickets }] : []),
      ];
      if (primeira) c = alterarSaldoEm(ctx, c, 'diamantes', primeira.diamantes, `Caçadas dos Dragões: primeira vitória ${estrela}★ (${DRAGOES_MAP[dragao].nome})`).character;

      const vencidas = primeira ? { ...r.vencidas, [dragao]: [...(r.vencidas[dragao] ?? []), estrela].sort((a, b) => a - b) } : r.vencidas;
      r = {
        ...r,
        vitorias: r.vitorias + 1,
        diaDaUltimaVitoria: hoje,
        vencidas,
        varredura: liberaVarredura ? { ...r.varredura, [dragao]: [...(r.varredura[dragao] ?? []), estrela].sort((a, b) => a - b) } : r.varredura,
        garantia: { ...r.garantia, [dragao]: sorteada.contadores },
      };
      const titulos = tituloGanho(c, r.vencidas);
      c = salvarPersonagem(ctx, c, { inventario: somarNoInventario(c.inventario, itens), dragoes: r, ...(titulos ? { titulos } : {}) });

      mensagens.push(`Drops: ${itens.map((d) => `${nomeDoItem(d.id)} x${d.qtd}`).join(', ')}.`);
      if (sorteada.garantidos.length > 0) mensagens.push('A garantia do dragão entrou: o item raro veio de graça.');
      if (primeira) mensagens.push(`Primeira vitória na ${estrela}★: +${primeira.diamantes} Diamantes${primeira.tickets ? ` e ${primeira.tickets} Ticket(s) do Desejo` : ''}.`);
      if (liberaVarredura) mensagens.push(`Varredura liberada na ${estrela}★.`);
      if (titulos) mensagens.push('Título conquistado: Caçador de Dragões.');
      recompensa = { ...sorteada, ...(primeira ? { primeiraVitoria: primeira } : {}), ...(liberaVarredura ? { varreduraLiberada: true } : {}) };
    } else {
      c = salvarPersonagem(ctx, c, { dragoes: r });
    }

    return { ...resposta(c, r, agora, mensagens), resultado, luta: { monstro, hpInicial, dragao, estrela }, recompensa };
  });
}

export interface RespostaDaVarredura extends RespostaDosDragoes {
  vitorias: number;
  derrotas: number;
  materiais: Record<string, number>;
  fragmentos: number;
  xp: number;
  ouro: number;
}

/** Varredura: `vezes` lutas resolvidas no servidor, sem replay, gastando 1 Entrada cada. Só nas dificuldades já vencidas com folga. */
export async function varrerODragao(uid: string, pedido: { dragao: unknown; estrela: unknown; vezes: unknown }, opcoes: OpcoesDosDragoes = {}): Promise<RespostaDaVarredura> {
  await exigirSistemaLigado(uid, 'dragoes');
  const agora = opcoes.agora ?? new Date();
  return repositorio.executarTransacao('dragoes:varrer', async (ctx) => {
    let c = await carregarPersonagem(ctx, uid);
    const { dragao, estrela } = validarEntrada(c, pedido.dragao, pedido.estrela, agora);
    const vezes = pedido.vezes;
    if (typeof vezes !== 'number' || !Number.isInteger(vezes) || vezes < 1 || vezes > MAXIMO_DA_VARREDURA) throw new Error(MENSAGENS_DOS_DRAGOES.quantidade);
    let r = estadoDe(c, agora);
    if (!(r.varredura[dragao] ?? []).includes(estrela)) throw new Error(MENSAGENS_DOS_DRAGOES.semVarredura);
    const gasto = gastarEntradas(r, vezes);
    if (!gasto.ok) throw new Error(gasto.mensagem);
    r = gasto.registro;

    const monstro = monstroDoDragao(dragao, estrela);
    const base = opcoes.seed ?? gerarSementeCombate();
    let garantia = r.garantia[dragao] ?? { semMitico: 0, semDivino: 0 };
    let diaDaUltima = r.diaDaUltimaVitoria;
    const hoje = diaDeBrasilia(agora);
    const materiais: Record<string, number> = {};
    let fragmentos = 0;
    let ouro = 0;
    let xp = 0;
    let vitorias = 0;
    let ultimo: ResultadoCombate | undefined;
    const bonusSorte = c.bonusChanceDrop ?? 0;

    for (let n = 0; n < vezes; n++) {
      const seed = (base + n * 7919) >>> 0;
      const resultado = resolverCombate(combatenteDoPersonagem(c), monstro, seed);
      if (resultado.vencedor !== 'personagem') continue;
      vitorias += 1;
      ultimo = resultado;
      xp += resultado.xpGanho;
      ouro += resultado.ouroGanho;
      const sorteio = sorteioDeDrops(seed);
      let i = 0;
      const sorteada = sortearRecompensaDaVitoria(dragao, estrela, () => sorteio(i++) / 100, garantia, { primeiraDoDia: diaDaUltima !== hoje, bonusDeSortePontos: bonusSorte });
      garantia = sorteada.contadores;
      diaDaUltima = hoje;
      for (const m of sorteada.materiais) materiais[m.materialId] = (materiais[m.materialId] ?? 0) + m.quantidade;
      fragmentos += sorteada.fragmentos;
    }

    const mensagens: string[] = [`Varredura: ${vitorias} vitória(s) em ${vezes} Entrada(s).`];
    if (ultimo && vitorias > 0) {
      // XP e ouro de todas as vitórias entram juntos (uma transação de ouro só)
      const somado: ResultadoCombate = { ...ultimo, xpGanho: xp, ouroGanho: ouro, mensagens: [] };
      c = aplicarResultadoCombateEm(ctx, c, somado, monstro.nome, undefined, true, monstro).character;
    }
    r = { ...r, vitorias: r.vitorias + vitorias, diaDaUltimaVitoria: diaDaUltima, garantia: { ...r.garantia, [dragao]: garantia } };
    const itens = [...Object.entries(materiais).map(([id, qtd]) => ({ id, qtd })), { id: FRAGMENTOS_DOS_DRAGOES[dragao].id, qtd: fragmentos }];
    c = salvarPersonagem(ctx, c, { inventario: somarNoInventario(c.inventario, itens), dragoes: r });
    if (vitorias > 0) mensagens.push(`Ganhos: ${itens.map((d) => `${nomeDoItem(d.id)} x${d.qtd}`).join(', ')}.`);
    return { ...resposta(c, r, agora, mensagens), vitorias, derrotas: vezes - vitorias, materiais, fragmentos, xp, ouro };
  });
}

/** Troca Fragmentos por materiais de Comum a Épico do dragão (até 100 unidades por dia). */
export async function trocarFragmentos(uid: string, pedido: { materialId: unknown; quantidade: unknown }, opcoes: OpcoesDosDragoes = {}): Promise<RespostaDosDragoes> {
  await exigirSistemaLigado(uid, 'dragoes');
  const agora = opcoes.agora ?? new Date();
  return repositorio.executarTransacao('dragoes:trocar', async (ctx) => {
    let c = await carregarPersonagem(ctx, uid);
    if (!temporadaAberta(TEMPORADA_ATUAL, agora)) throw new Error(MENSAGENS_DOS_DRAGOES.sistema);
    const material = typeof pedido.materialId === 'string' ? MATERIAIS_DOS_DRAGOES_MAP[pedido.materialId] : undefined;
    if (!material) throw new Error(MENSAGENS_DOS_DRAGOES.material);
    const quantidade = pedido.quantidade;
    if (typeof quantidade !== 'number') throw new Error(MENSAGENS_DOS_DRAGOES.quantidade);
    const r = estadoDe(c, agora);
    const plano = planejarTroca(r, material.raridade, quantidade, agora);
    if (!plano.ok) throw new Error(plano.mensagem);
    const fragmentoId = FRAGMENTOS_DOS_DRAGOES[material.dragao].id;
    const inventario = { ...(c.inventario ?? {}) };
    if ((inventario[fragmentoId] ?? 0) < plano.custo) throw new Error(MENSAGENS_DOS_DRAGOES.fragmentos);
    inventario[fragmentoId] -= plano.custo;
    if (inventario[fragmentoId] === 0) delete inventario[fragmentoId];
    inventario[material.id] = (inventario[material.id] ?? 0) + quantidade;
    const novo: RegistroDosDragoes = { ...r, trocaDia: diaDeBrasilia(agora), trocadasNoDia: trocadasHoje(r, agora) + quantidade };
    c = salvarPersonagem(ctx, c, { inventario, dragoes: novo });
    return resposta(c, novo, agora, [`${material.nome} x${quantidade} por ${plano.custo} Fragmentos.`]);
  });
}

