import { CENAS_DA_HISTORIA, CENAS_DA_HISTORIA_MAP, NPCS_DA_HISTORIA_MAP, type CenaDaHistoria, type Efeito, type TelaDaCena } from '@/rules/historia';
import { executarCena, RESPOSTA_DA_LUTA, type RespostaDaCena } from './cena';
import { aplicarEfeitos, estadoInicialDaHistoria, valorDaRelacao, type EstadoDaHistoria } from './estado';
import { visaoDaHistoria } from './visao';

/**
 * Simulação da campanha com o próprio motor (C1 da revisão de 19/12/2026): partidas inteiras, do prólogo ao fim,
 * escolhendo como o jogador escolheria (ao acaso, ou "guloso" por um personagem) e indo às cenas que o mapa mostra.
 * Serve aos testes de alcance (cada final, cada limite de relação, cada localidade com tela) e ao balanceamento.
 * Funções puras e determinísticas (semente fixa).
 */

/** Gerador simples e determinístico (mulberry32). */
export function sorteador(semente: number): () => number {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface PerfilDaPartida {
  semente: number;
  /** Chance de ir a uma missão secundária quando há uma disponível (0 = só a linha principal; 1 = todas). */
  secundarias: number;
  /** Guloso: em cada escolha, a opção que mais sobe a relação com este personagem (no empate, ao acaso). */
  guloso?: string;
}

export interface ResultadoDaPartida {
  estado: EstadoDaHistoria;
  cenas: string[];
  /** A relação de cada personagem ao começar cada capítulo (só os que mudaram). */
  relacoesPorCapitulo: Record<number, Record<string, number>>;
  /** Telas em branco: a localidade de onde a cena saiu sumiu do mapa (E4). Hoje a tela cai no lugar seguro. */
  localidadesQueSumiram: { cena: string; localidade: string }[];
  /** As escolhas importantes e quantas opções estavam abertas em cada uma (D9: a decisão final é uma escolha?). */
  importantes: { cena: string; escolha: string; abertas: string[]; escolhida?: string }[];
  travou: boolean;
}

const LIMITE_DE_CENAS = 400;

function respostasDaCena(cena: CenaDaHistoria, estado: EstadoDaHistoria, aleatorio: () => number, guloso?: string): RespostaDaCena[] {
  const respostas: RespostaDaCena[] = [];
  for (let guarda = 0; guarda < 80; guarda++) {
    const r = executarCena(cena, estado, respostas);
    if (r.fim) return respostas;
    const ultimo = r.passos[r.passos.length - 1];
    if (ultimo.tipo === 'escolha') {
      const abertas = ultimo.opcoes.filter((o) => !o.trancada);
      let escolhida = abertas[Math.floor(aleatorio() * abertas.length)];
      if (guloso) {
        // o efeito de cada opção sobre o personagem (rodando a cena com ela)
        const ganho = (id: string) => {
          try {
            return valorDaRelacao(executarCena(cena, estado, [...respostas, id]).estado, guloso);
          } catch {
            return -1;
          }
        };
        const notas = abertas.map((o) => ({ o, g: ganho(o.id) }));
        const melhor = Math.max(...notas.map((n) => n.g));
        const empatadas = notas.filter((n) => n.g === melhor);
        escolhida = empatadas[Math.floor(aleatorio() * empatadas.length)].o;
      }
      respostas.push(escolhida.id);
    } else if (ultimo.tipo === 'investigar') {
      respostas.push(ultimo.pontos.map((p) => p.id));
    } else if (ultimo.tipo === 'luta') {
      respostas.push(RESPOSTA_DA_LUTA);
    }
  }
  throw new Error(`A cena ${cena.id} não terminou na simulação.`);
}

/** Uma partida inteira: em cada passo, as cenas que o mapa mostra (como o jogador as vê). */
export function jogarPartida(perfil: PerfilDaPartida): ResultadoDaPartida {
  const aleatorio = sorteador(perfil.semente);
  let estado = estadoInicialDaHistoria();
  const cenas: string[] = [];
  const relacoesPorCapitulo: ResultadoDaPartida['relacoesPorCapitulo'] = {};
  const localidadesQueSumiram: ResultadoDaPartida['localidadesQueSumiram'] = [];
  const importantes: ResultadoDaPartida['importantes'] = [];
  const fotografar = () => {
    relacoesPorCapitulo[estado.capitulo] ??= Object.fromEntries(Object.keys(NPCS_DA_HISTORIA_MAP).map((n) => [n, valorDaRelacao(estado, n)]));
  };
  for (let i = 0; i < LIMITE_DE_CENAS; i++) {
    fotografar();
    const visao = visaoDaHistoria(estado);
    const noMapa = visao.localidades.flatMap((l) => l.pontos.filter((p) => p.cena).map((p) => ({ l: l.id, cena: p.cena! })));
    const principais = noMapa.filter((x) => x.cena.principal);
    const outras = noMapa.filter((x) => !x.cena.principal);
    let alvo = principais[0];
    if (outras.length > 0 && (!alvo || aleatorio() < perfil.secundarias)) alvo = outras[Math.floor(aleatorio() * outras.length)];
    if (!alvo) return { estado, cenas, relacoesPorCapitulo, localidadesQueSumiram, importantes, travou: !estado.vistas.includes('c15-epilogos') && !visao.continuaEmBreve };
    const cena = CENAS_DA_HISTORIA_MAP[alvo.cena.id];
    const respostas = respostasDaCena(cena, estado, aleatorio, perfil.guloso);
    const r = executarCena(cena, estado, respostas);
    for (const p of r.passos) {
      if (p.tipo === 'escolha' && p.importante) importantes.push({ cena: cena.id, escolha: p.id, abertas: p.opcoes.filter((o) => !o.trancada).map((o) => o.id), ...(p.escolhida ? { escolhida: p.escolhida } : {}) });
    }
    estado = { ...r.estado, vistas: [...r.estado.vistas, cena.id] };
    cenas.push(cena.id);
    const depois = visaoDaHistoria(estado);
    if (!depois.localidades.some((l) => l.id === alvo.l && l.aberta)) localidadesQueSumiram.push({ cena: cena.id, localidade: alvo.l });
  }
  return { estado, cenas, relacoesPorCapitulo, localidadesQueSumiram, importantes, travou: true };
}

// ---------------------------------------------------------------------------------------------------------------
// Limite teórico: a soma de todos os ganhos possíveis de uma relação, cena a cena (uma cota superior, sem estado)

function maiorGanho(efeitos: readonly Efeito[] | undefined, npc: string): number {
  return (efeitos ?? []).reduce((s, e) => s + (e.tipo === 'relacao' && e.npc === npc && e.n > 0 ? e.n : 0), 0);
}

function ganhoDaCena(telas: readonly TelaDaCena[], npc: string): number {
  let soma = 0;
  for (const t of telas) {
    if (t.tipo === 'escolha') soma += Math.max(0, ...t.opcoes.map((o) => maiorGanho(o.efeitos, npc)));
    if (t.tipo === 'investigar') soma += t.pontos.reduce((s, p) => s + maiorGanho(p.efeitos, npc), 0);
    if (t.tipo === 'efeito') soma += maiorGanho(t.efeitos, npc);
  }
  return soma;
}

/** O maior valor que a relação pode ter ao fim de cada capítulo (cota superior: soma todos os ganhos das cenas até lá). */
export function limiteTeoricoDaRelacao(npc: string, filtro: (c: CenaDaHistoria) => boolean = () => true): Record<number, number> {
  const inicial = NPCS_DA_HISTORIA_MAP[npc]?.inicial ?? 0;
  const porCapitulo: Record<number, number> = {};
  let soma = inicial;
  for (let cap = 1; cap <= 15; cap++) {
    for (const c of CENAS_DA_HISTORIA) if (c.capitulo === cap && filtro(c)) soma += ganhoDaCena(c.telas, npc);
    porCapitulo[cap] = Math.min(50, soma);
  }
  return porCapitulo;
}

/** Aplica efeitos fora de uma cena (ajuda aos testes). */
export function comEfeitos(estado: EstadoDaHistoria, efeitos: Efeito[]): EstadoDaHistoria {
  return aplicarEfeitos(estado, efeitos);
}
