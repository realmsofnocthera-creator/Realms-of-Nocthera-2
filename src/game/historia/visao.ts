import {
  CENAS_DA_HISTORIA,
  CENAS_DA_HISTORIA_MAP,
  VERBETES_DA_HISTORIA_MAP,
  HISTORIA_LIBERADA,
  LOCALIDADES_DA_HISTORIA,
  REGIOES_DO_CONTINENTE,
  capituloDaHistoria,
  romano,
  type CenaDaHistoria,
  type Rota,
  type TipoDeLocalidade,
} from '@/rules/historia';
import { avaliarCondicao, type EstadoDaHistoria } from './estado';
import { cenaDisponivel } from './cena';
import { diarioDaHistoria, type EntradaDoDiario } from './missoes';

/**
 * O que a tela do modo História recebe: o mapa já resolvido pelo estado (o que está aberto, trancado, onde há cena).
 * Nada de condição, efeito, relação ou contador: só textos e posições.
 */
export interface PontoNaTela {
  id: string;
  rotulo: string;
  tipo: 'pessoa' | 'objeto' | 'porta' | 'lugar';
  x: number;
  y: number;
  /** `missao`: a cena é de uma missão secundária (marcador próprio no mapa). */
  cena?: { id: string; titulo: string; principal: boolean; missao?: boolean };
  observacao?: string;
}

export interface LocalidadeNaTela {
  id: string;
  regiao: string;
  nome: string;
  tipo: TipoDeLocalidade;
  descricao: string;
  x: number;
  y: number;
  fundo: string;
  aberta: boolean;
  trancada?: string;
  /** Há cena da linha principal aqui. */
  objetivo: boolean;
  /** Há alguma cena disponível aqui. */
  novidade: boolean;
  pontos: PontoNaTela[];
}

export interface RegiaoNaTela {
  id: string;
  nome: string;
  governo: string;
  descricao: string;
  aberta: boolean;
  trancada?: string;
  objetivo: boolean;
}

export interface VisaoDaHistoria {
  capitulo: { n: number; romano: string; titulo: string; ato: string };
  rota: Rota | null;
  objetivo: { texto: string; localidade?: string };
  /** O jogador chegou ao fim do que está publicado (D5). */
  continuaEmBreve: boolean;
  regioes: RegiaoNaTela[];
  localidades: LocalidadeNaTela[];
  cenasVistas: number;
  /** As missões secundárias que o jogador conhece (sem condição, efeito nem número). */
  diario: EntradaDoDiario[];
  /** Os verbetes ganhos, na ordem. */
  verbetes: { id: string; titulo: string; texto: string }[];
}

/** A cena disponível num ponto (a primeira na ordem do catálogo), respeitando a liberação. */
export function cenaDoPonto(ponto: string, estado: EstadoDaHistoria): CenaDaHistoria | undefined {
  return CENAS_DA_HISTORIA.find((c) => c.ponto === ponto && c.capitulo <= HISTORIA_LIBERADA.capitulo && cenaDisponivel(c, estado));
}

export function visaoDaHistoria(estado: EstadoDaHistoria): VisaoDaHistoria {
  const localidades: LocalidadeNaTela[] = LOCALIDADES_DA_HISTORIA.filter((l) => avaliarCondicao(l.visivel, estado)).map((l) => {
    const aberta = avaliarCondicao(l.aberta, estado);
    const pontos: PontoNaTela[] = aberta
      ? l.pontos
          .filter((p) => avaliarCondicao(p.condicao, estado))
          .map((p) => {
            const cena = cenaDoPonto(p.id, estado);
            return {
              id: p.id,
              rotulo: p.rotulo,
              tipo: p.tipo,
              x: p.x,
              y: p.y,
              ...(cena ? { cena: { id: cena.id, titulo: cena.titulo, principal: cena.principal === true, ...(cena.missao ? { missao: true } : {}) } } : {}),
              ...(p.observacao ? { observacao: p.observacao } : {}),
            };
          })
          // um ponto sem cena e sem observação (uma pessoa que já disse tudo) não aparece
          .filter((p) => p.cena || p.observacao)
      : [];
    return {
      id: l.id,
      regiao: l.regiao,
      nome: l.nome,
      tipo: l.tipo,
      descricao: l.descricao,
      x: l.x,
      y: l.y,
      fundo: l.fundo,
      aberta,
      ...(!aberta && l.trancada ? { trancada: l.trancada } : {}),
      objetivo: pontos.some((p) => p.cena?.principal),
      novidade: pontos.some((p) => p.cena),
      pontos,
    };
  });

  const regioes: RegiaoNaTela[] = REGIOES_DO_CONTINENTE.map((r) => {
    const aberta = avaliarCondicao(r.aberta, estado);
    return {
      id: r.id,
      nome: r.nome,
      governo: r.governo,
      descricao: r.descricao,
      aberta,
      ...(!aberta && r.trancada ? { trancada: r.trancada } : {}),
      objetivo: localidades.some((l) => l.regiao === r.id && l.objetivo),
    };
  });

  const principal = localidades.flatMap((l) => l.pontos.filter((p) => p.cena?.principal).map((p) => ({ l, p })))[0];
  const cap = capituloDaHistoria(estado.capitulo);
  const continuaEmBreve = !principal;
  const objetivo = principal
    ? {
        // "Salgueira — Salgueira" não: quando a cena tem o nome do lugar, basta um
        texto: principal.p.cena!.titulo === principal.l.nome ? principal.l.nome : `${principal.p.cena!.titulo} — ${principal.l.nome}`,
        localidade: principal.l.id,
      }
    : { texto: HISTORIA_LIBERADA.texto };

  return {
    capitulo: { n: cap.n, romano: romano(cap.n), titulo: cap.titulo, ato: cap.ato },
    rota: estado.rota,
    objetivo,
    continuaEmBreve,
    regioes,
    localidades,
    cenasVistas: estado.vistas.length,
    diario: diarioDaHistoria(estado, (id) => {
      const c = CENAS_DA_HISTORIA_MAP[id];
      return !!c && c.capitulo <= HISTORIA_LIBERADA.capitulo && cenaDisponivel(c, estado);
    }),
    verbetes: estado.verbetes.flatMap((id) => (VERBETES_DA_HISTORIA_MAP[id] ? [VERBETES_DA_HISTORIA_MAP[id]] : [])),
  };
}
