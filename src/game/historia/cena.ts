import {
  FLAGS_DA_HISTORIA_MAP,
  GUARDIAO,
  LOCALIDADE_DO_PONTO,
  NPCS_DA_HISTORIA_MAP,
  type CenaDaHistoria,
  type Condicao,
  type Efeito,
  type Eixo,
  type Expressao,
  type TelaDaCena,
} from '@/rules/historia';
import { INIMIGOS_DA_HISTORIA_MAP, lutaDificil } from '@/rules/historia/inimigos';
import type { MonsterDefinition } from '@/rules/monsters';
import type { ResultadoCombate } from '@/game/combat';
import type { CharacterDocument } from '@/server/characterService';
import { MISSOES_SECUNDARIAS_MAP, VERBETES_DA_HISTORIA_MAP } from '@/rules/historia/secundarias';
import { missaoAberta } from './missoes';
import { tipografia } from './tipografia';
import { apelidoDoGuardiao, aplicarEfeitos, avaliarCondicao, ErroDaHistoria, MENSAGEM_DA_HISTORIA, tendenciaQueConta, valorDaRelacao, type EstadoDaHistoria } from './estado';

/**
 * Execução de uma cena (PLANO_DA_LORE 5.7). A mesma função pura serve aos dois lados do servidor:
 * - para mostrar: roda a cena com as respostas dadas até agora e devolve só o que o jogador já pode ver (os ramos
 *   não tomados e os efeitos nunca saem do servidor);
 * - para concluir: roda a cena inteira de novo, a partir do estado salvo, e recusa qualquer caminho impossível.
 */

/** A resposta de uma escolha é o id da opção; a de uma investigação, os pontos examinados, na ordem; a de uma luta, `lutou`. */
export type RespostaDaCena = string | string[];

/** A resposta que encerra uma luta (o resultado é do servidor, não do navegador). */
export const RESPOSTA_DA_LUTA = 'lutou';

/** A luta resolvida pelo servidor, para a tela tocar o replay na arena. */
export interface CombateDaHistoria {
  resultado: ResultadoCombate;
  monstro: MonsterDefinition;
  hpInicial: number;
  /** O personagem como estava ao lutar (a arena desenha o herói, a classe e a skin dele). */
  personagem: CharacterDocument;
}

export type PassoDaCena =
  | { tipo: 'narracao'; texto: string }
  | { tipo: 'fala'; quem: string; nome: string; texto: string; expressao?: Expressao }
  | {
      tipo: 'escolha';
      id: string;
      pergunta?: string;
      importante?: boolean;
      /** `trancada`: a razão (a opção aparece acinzentada); `destaque`: a mais perto da tendência de quem joga. */
      opcoes: { id: string; texto: string; trancada?: string; destaque?: boolean }[];
      escolhida?: string;
      /** Quem vai se lembrar da escolha (sem dizer se para o bem ou para o mal: os números são ocultos). */
      lembram?: string[];
    }
  | {
      tipo: 'investigar';
      id: string;
      texto: string;
      minimo: number;
      pontos: { id: string; rotulo: string; x: number; y: number; texto: string }[];
      examinados?: string[];
    }
  | {
      tipo: 'luta';
      id: string;
      inimigo: string;
      nome: string;
      texto: string;
      /** Inimigo bem mais forte que o monstro-base (a tela avisa antes da arena). */
      dificil?: boolean;
      lutou?: boolean;
      /** Depois da luta, se o servidor resolveu: venceu ou não (a linha de vitória ou de derrota vem no passo seguinte). */
      venceu?: boolean;
      /** Só no passo pendente, preenchido pelo servidor. */
      combate?: CombateDaHistoria;
    };

export interface ResultadoDaCena {
  passos: PassoDaCena[];
  estado: EstadoDaHistoria;
  /** A cena parou esperando uma resposta (o último passo é uma escolha ou uma investigação sem resposta). */
  pendente: boolean;
  fim: boolean;
}

const MAXIMO_DE_PASSOS = 600;

/** Troca `{apelido:<npc>}` pelo nome que aquele personagem usa para o Guardião agora. */
export function textoDaCena(texto: string, estado: EstadoDaHistoria): string {
  return tipografia(texto).replace(/\{apelido:([a-z]+)\}/g, (_, npc: string) => apelidoDoGuardiao(estado, npc));
}

function nomeDeQuemFala(quem: string): string {
  if (quem === GUARDIAO) return 'Você';
  const nome = NPCS_DA_HISTORIA_MAP[quem]?.nome;
  if (!nome) return quem;
  // o primeiro nome; nomes com artigo ("As Morvárias", "O Velho") ficam inteiros
  return /^(O|A|Os|As) /.test(nome) ? nome : nome.split(' ')[0];
}

function rotulos(cena: CenaDaHistoria): Map<string, number> {
  const m = new Map<string, number>();
  cena.telas.forEach((t, i) => t.rotulo && m.set(t.rotulo, i));
  return m;
}

function npcsQueMudaram(antes: EstadoDaHistoria, depois: EstadoDaHistoria, efeitos: readonly Efeito[] | undefined): string[] {
  const ids = new Set((efeitos ?? []).flatMap((e) => (e.tipo === 'relacao' || e.tipo === 'ruptura' ? [e.npc] : [])));
  return [...ids].filter((npc) => valorDaRelacao(antes, npc) !== valorDaRelacao(depois, npc)).map((npc) => nomeDeQuemFala(npc));
}

/** Opções do servidor: o resultado de cada luta (resolvida com o personagem real), para a linha de vitória ou derrota. */
export interface OpcoesDaCena {
  resultadoDaLuta?: (lutaId: string, inimigo: string) => 'vitoria' | 'derrota';
}

export function executarCena(cena: CenaDaHistoria, estadoInicial: EstadoDaHistoria, respostas: readonly RespostaDaCena[], opcoes: OpcoesDaCena = {}): ResultadoDaCena {
  const marcas = rotulos(cena);
  const irPara = (rotulo: string): number => {
    const i = marcas.get(rotulo);
    if (i === undefined) throw new ErroDaHistoria(`Rótulo inexistente: ${rotulo}`);
    return i;
  };
  let estado = estadoInicial;
  // a tendência das missões secundárias conta à parte, com o teto de +3 por eixo (SECUNDARIAS_PLANO.md 3.4)
  const origem = cena.missao ? 'secundaria' : 'principal';
  const passos: PassoDaCena[] = [];
  let i = 0;
  let r = 0;
  for (let guarda = 0; guarda < MAXIMO_DE_PASSOS; guarda++) {
    if (i >= cena.telas.length) return concluir();
    const tela: TelaDaCena = cena.telas[i];
    switch (tela.tipo) {
      case 'narracao':
        passos.push({ tipo: 'narracao', texto: textoDaCena(tela.texto, estado) });
        i++;
        break;
      case 'fala':
        passos.push({ tipo: 'fala', quem: tela.quem, nome: nomeDeQuemFala(tela.quem), texto: textoDaCena(tela.texto, estado), ...(tela.expressao && tela.expressao !== 'neutro' ? { expressao: tela.expressao } : {}) });
        i++;
        break;
      case 'escolha': {
        const visiveis = tela.opcoes.filter((o) => avaliarCondicao(o.condicao, estado));
        const aberta = (o: (typeof visiveis)[number]) => !o.trancada || avaliarCondicao(o.trancada.condicao, estado);
        const destaque = opcaoEmDestaque(visiveis.filter(aberta), estado);
        const passo: Extract<PassoDaCena, { tipo: 'escolha' }> = {
          tipo: 'escolha',
          id: tela.id,
          ...(tela.pergunta ? { pergunta: textoDaCena(tela.pergunta, estado) } : {}),
          ...(tela.importante ? { importante: true } : {}),
          opcoes: visiveis.map((o) => ({
            id: o.id,
            texto: textoDaCena(o.texto, estado),
            ...(!aberta(o) && o.trancada ? { trancada: textoDaCena(o.trancada.razao, estado) } : {}),
            ...(o.id === destaque ? { destaque: true } : {}),
          })),
        };
        passos.push(passo);
        if (r >= respostas.length) return { passos, estado, pendente: true, fim: false };
        const resposta = respostas[r++];
        const opcao = typeof resposta === 'string' ? visiveis.find((o) => o.id === resposta && aberta(o)) : undefined;
        if (!opcao) throw new ErroDaHistoria(MENSAGEM_DA_HISTORIA.respostaInvalida);
        const antes = estado;
        estado = aplicarEfeitos(estado, opcao.efeitos, origem);
        passo.escolhida = opcao.id;
        const lembram = npcsQueMudaram(antes, estado, opcao.efeitos);
        if (lembram.length > 0) passo.lembram = lembram;
        i = opcao.ir ? irPara(opcao.ir) : i + 1;
        break;
      }
      case 'investigar': {
        const passo: Extract<PassoDaCena, { tipo: 'investigar' }> = {
          tipo: 'investigar',
          id: tela.id,
          texto: textoDaCena(tela.texto, estado),
          minimo: tela.minimo,
          pontos: tela.pontos.map((p) => ({ id: p.id, rotulo: p.rotulo, x: p.x, y: p.y, texto: textoDaCena(p.texto, estado) })),
        };
        passos.push(passo);
        if (r >= respostas.length) return { passos, estado, pendente: true, fim: false };
        const resposta = respostas[r++];
        if (!Array.isArray(resposta) || new Set(resposta).size !== resposta.length || resposta.length < tela.minimo) {
          throw new ErroDaHistoria(MENSAGEM_DA_HISTORIA.respostaInvalida);
        }
        for (const id of resposta) {
          const ponto = tela.pontos.find((p) => p.id === id);
          if (!ponto) throw new ErroDaHistoria(MENSAGEM_DA_HISTORIA.respostaInvalida);
          estado = aplicarEfeitos(estado, ponto.efeitos, origem);
        }
        passo.examinados = [...resposta];
        i++;
        break;
      }
      case 'luta': {
        const passo: Extract<PassoDaCena, { tipo: 'luta' }> = {
          tipo: 'luta',
          id: tela.id,
          inimigo: tela.inimigo,
          nome: INIMIGOS_DA_HISTORIA_MAP[tela.inimigo]?.nome ?? tela.inimigo,
          texto: textoDaCena(tela.texto, estado),
          ...(lutaDificil(tela.inimigo) ? { dificil: true } : {}),
        };
        passos.push(passo);
        if (r >= respostas.length) return { passos, estado, pendente: true, fim: false };
        if (respostas[r++] !== RESPOSTA_DA_LUTA) throw new ErroDaHistoria(MENSAGEM_DA_HISTORIA.respostaInvalida);
        passo.lutou = true;
        const resultado = opcoes.resultadoDaLuta?.(tela.id, tela.inimigo);
        if (resultado) {
          passo.venceu = resultado === 'vitoria';
          const linha = resultado === 'vitoria' ? tela.vitoria : tela.derrota;
          if (linha) passos.push({ tipo: 'narracao', texto: textoDaCena(linha, estado) });
        }
        i++;
        break;
      }
      case 'ramo': {
        const caso = tela.casos.find((c) => avaliarCondicao(c.condicao, estado));
        i = caso ? irPara(caso.ir) : tela.senao ? irPara(tela.senao) : i + 1;
        break;
      }
      case 'efeito':
        estado = aplicarEfeitos(estado, tela.efeitos, origem);
        i++;
        break;
      case 'ir':
        i = irPara(tela.ir);
        break;
      case 'fim':
        return concluir();
    }
  }
  throw new ErroDaHistoria(MENSAGEM_DA_HISTORIA.laco);

  function concluir(): ResultadoDaCena {
    if (r < respostas.length) throw new ErroDaHistoria(MENSAGEM_DA_HISTORIA.respostasDemais);
    return { passos, estado, pendente: false, fim: true };
  }
}

/**
 * A opção destacada (SISTEMAS.md 4.1): entre as abertas que têm eixo, a de maior tendência que conta (o Saber só na
 * Rota A e a Fuga só na B). Só destaca quando há mais de uma com eixo e uma delas tem pontos; no empate, a primeira
 * (proposta: o cânone pede "a que recebeu pontos por último", que o estado não guarda).
 */
function opcaoEmDestaque(abertas: readonly { id: string; eixo?: Eixo }[], estado: EstadoDaHistoria): string | undefined {
  const comEixo = abertas.filter((o) => o.eixo);
  if (comEixo.length < 2) return undefined;
  const t = tendenciaQueConta(estado);
  let melhor = comEixo[0];
  for (const o of comEixo) if (t[o.eixo!] > t[melhor.eixo!]) melhor = o;
  return t[melhor.eixo!] > 0 ? melhor.id : undefined;
}

/** A cena está disponível: ainda não foi vista, a condição dela atende e, se é de uma missão, a missão está aberta. */
export function cenaDisponivel(cena: CenaDaHistoria, estado: EstadoDaHistoria): boolean {
  if (estado.vistas.includes(cena.id) || !avaliarCondicao(cena.condicao, estado)) return false;
  if (!cena.missao) return true;
  const missao = MISSOES_SECUNDARIAS_MAP[cena.missao];
  return !!missao && missaoAberta(missao, estado);
}

// ---------------------------------------------------------------------------------------------------------------
// Validação do conteúdo (os testes rodam em todas as cenas; no Painel, isso seria a validação ao publicar)

function errosDaCondicao(c: Condicao | undefined, onde: string, cenasConhecidas: ReadonlySet<string>): string[] {
  if (!c) return [];
  const erros: string[] = [];
  if (c.flag && !FLAGS_DA_HISTORIA_MAP[c.flag.id]) erros.push(`${onde}: flag fora do glossário (${c.flag.id})`);
  if (c.semFlag && !FLAGS_DA_HISTORIA_MAP[c.semFlag]) erros.push(`${onde}: flag fora do glossário (${c.semFlag})`);
  for (const id of c.diferenca ? [c.diferenca.de, c.diferenca.menos] : []) {
    if (FLAGS_DA_HISTORIA_MAP[id]?.tipo !== 'N') erros.push(`${onde}: diferença precisa de flags numéricas (${id})`);
  }
  for (const npc of [c.relacao?.npc, c.vivo, c.morto]) if (npc && !NPCS_DA_HISTORIA_MAP[npc]) erros.push(`${onde}: personagem fora do elenco (${npc})`);
  for (const id of [c.vista, c.naoVista]) if (id && !cenasConhecidas.has(id)) erros.push(`${onde}: cena inexistente (${id})`);
  for (const o of c.ou ?? []) erros.push(...errosDaCondicao(o, onde, cenasConhecidas));
  return erros;
}

function errosDosEfeitos(efeitos: readonly Efeito[] | undefined, onde: string): string[] {
  const erros: string[] = [];
  for (const ef of efeitos ?? []) {
    if (ef.tipo === 'flag' || ef.tipo === 'somar') {
      const def = FLAGS_DA_HISTORIA_MAP[ef.id];
      if (!def) erros.push(`${onde}: flag fora do glossário (${ef.id})`);
      else if (ef.tipo === 'somar' && def.tipo !== 'N') erros.push(`${onde}: ${ef.id} não é contador`);
      else if (ef.tipo === 'flag') {
        const ok = def.tipo === 'B' ? typeof ef.valor === 'boolean' : def.tipo === 'N' ? typeof ef.valor === 'number' : (def.valores ?? []).includes(String(ef.valor));
        if (!ok) erros.push(`${onde}: valor inválido para ${ef.id}`);
      }
    }
    if ((ef.tipo === 'relacao' || ef.tipo === 'ruptura' || ef.tipo === 'morte') && !NPCS_DA_HISTORIA_MAP[ef.npc]) erros.push(`${onde}: personagem fora do elenco (${ef.npc})`);
    if (ef.tipo === 'relacao' && (Math.abs(ef.n) > 4 || ef.n === 0)) erros.push(`${onde}: magnitude de relação fora de ±1..±4`);
    if (ef.tipo === 'verbete' && !VERBETES_DA_HISTORIA_MAP[ef.id]) erros.push(`${onde}: verbete inexistente (${ef.id})`);
  }
  return erros;
}

/** Erros de conteúdo de uma cena (vazio = válida). */
export function validarCena(cena: CenaDaHistoria, cenasConhecidas: ReadonlySet<string>): string[] {
  const erros: string[] = [];
  const marcas = new Set<string>();
  for (const t of cena.telas) {
    if (!t.rotulo) continue;
    if (marcas.has(t.rotulo)) erros.push(`${cena.id}: rótulo repetido (${t.rotulo})`);
    marcas.add(t.rotulo);
  }
  const alvo = (rotulo: string, onde: string) => !marcas.has(rotulo) && erros.push(`${cena.id}/${onde}: rótulo inexistente (${rotulo})`);
  if (!LOCALIDADE_DO_PONTO[cena.ponto]) erros.push(`${cena.id}: ponto de interesse inexistente (${cena.ponto})`);
  if (cena.missao && !MISSOES_SECUNDARIAS_MAP[cena.missao]) erros.push(`${cena.id}: missão inexistente (${cena.missao})`);
  if (cena.missao && cena.principal) erros.push(`${cena.id}: cena de missão não pode ser da linha principal`);
  erros.push(...errosDaCondicao(cena.condicao, cena.id, cenasConhecidas));
  const falas = (texto: string, onde: string) => {
    for (const m of texto.matchAll(/\{apelido:([a-z]+)\}/g)) if (!NPCS_DA_HISTORIA_MAP[m[1]]) erros.push(`${cena.id}/${onde}: apelido de personagem inexistente (${m[1]})`);
  };
  cena.telas.forEach((t, i) => {
    const onde = `tela ${i}`;
    if (t.tipo === 'narracao') falas(t.texto, onde);
    if (t.tipo === 'fala') {
      if (t.quem !== GUARDIAO && !NPCS_DA_HISTORIA_MAP[t.quem]) erros.push(`${cena.id}/${onde}: quem fala não está no elenco (${t.quem})`);
      falas(t.texto, onde);
    }
    if (t.tipo === 'escolha') {
      if (t.opcoes.length < 2 || t.opcoes.length > 5) erros.push(`${cena.id}/${onde}: escolha precisa de 2 a 5 opções`);
      if (!t.opcoes.some((o) => !o.condicao)) erros.push(`${cena.id}/${onde}: escolha sem opção sempre visível`);
      if (new Set(t.opcoes.map((o) => o.id)).size !== t.opcoes.length) erros.push(`${cena.id}/${onde}: opções com id repetido`);
      for (const o of t.opcoes) {
        if (o.ir) alvo(o.ir, `${onde}/${o.id}`);
        erros.push(...errosDaCondicao(o.trancada?.condicao, `${cena.id}/${onde}/${o.id}`, cenasConhecidas));
        erros.push(...errosDaCondicao(o.condicao, `${cena.id}/${onde}/${o.id}`, cenasConhecidas), ...errosDosEfeitos(o.efeitos, `${cena.id}/${onde}/${o.id}`));
        falas(o.texto, onde);
      }
    }
    if (t.tipo === 'investigar') {
      if (t.pontos.length < 1 || t.minimo < 0 || t.minimo > t.pontos.length) erros.push(`${cena.id}/${onde}: investigação com mínimo impossível`);
      if (new Set(t.pontos.map((p) => p.id)).size !== t.pontos.length) erros.push(`${cena.id}/${onde}: pontos com id repetido`);
      for (const p of t.pontos) {
        if (p.x < 0 || p.x > 100 || p.y < 0 || p.y > 100) erros.push(`${cena.id}/${onde}/${p.id}: posição fora da ilustração`);
        erros.push(...errosDosEfeitos(p.efeitos, `${cena.id}/${onde}/${p.id}`));
      }
    }
    if (t.tipo === 'ramo') {
      for (const c of t.casos) {
        alvo(c.ir, onde);
        erros.push(...errosDaCondicao(c.condicao, `${cena.id}/${onde}`, cenasConhecidas));
      }
      if (t.senao) alvo(t.senao, onde);
    }
    if (t.tipo === 'efeito') erros.push(...errosDosEfeitos(t.efeitos, `${cena.id}/${onde}`));
    if (t.tipo === 'luta') {
      if (!INIMIGOS_DA_HISTORIA_MAP[t.inimigo]) erros.push(`${cena.id}/${onde}: inimigo inexistente (${t.inimigo})`);
      falas(t.texto, onde);
    }
    if (t.tipo === 'ir') alvo(t.ir, onde);
  });
  return erros;
}

/**
 * Todos os caminhos de uma cena a partir de um estado (cada combinação de opções; nas investigações, examina tudo).
 * Serve aos testes: todo caminho termina, e os pontos fixos são atravessados por todos.
 */
export function caminhosDaCena(cena: CenaDaHistoria, estado: EstadoDaHistoria, limite = 500): ResultadoDaCena[] {
  const finais: ResultadoDaCena[] = [];
  const fila: RespostaDaCena[][] = [[]];
  while (fila.length > 0 && finais.length < limite) {
    const respostas = fila.shift()!;
    const r = executarCena(cena, estado, respostas);
    if (r.fim) {
      finais.push(r);
      continue;
    }
    const ultimo = r.passos[r.passos.length - 1];
    if (ultimo.tipo === 'escolha') {
      for (const o of ultimo.opcoes) if (!o.trancada) fila.push([...respostas, o.id]);
    }
    else if (ultimo.tipo === 'investigar') fila.push([...respostas, ultimo.pontos.map((p) => p.id)]);
    else if (ultimo.tipo === 'luta') fila.push([...respostas, RESPOSTA_DA_LUTA]);
  }
  return finais;
}
