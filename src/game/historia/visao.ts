import {
  CENAS_DA_HISTORIA,
  CENAS_DA_HISTORIA_MAP,
  VERBETES_DA_HISTORIA_MAP,
  HISTORIA_LIBERADA,
  LOCALIDADES_DA_HISTORIA,
  NPCS_DA_HISTORIA,
  MISSOES_SECUNDARIAS,
  NOME_DA_ROTA,
  LOCALIDADE_DO_PONTO,
  REGIOES_DO_CONTINENTE,
  capituloDaHistoria,
  romano,
  rotuloDoCapitulo,
  type CenaDaHistoria,
  type Rota,
  type TipoDeLocalidade,
} from '@/rules/historia';
import { apelidoDoGuardiao, avaliarCondicao, type EstadoDaHistoria } from './estado';
import { cenaDisponivel } from './cena';
import { diarioDaHistoria, type EntradaDoDiario } from './missoes';
import { tipografia } from './tipografia';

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
  /** Primeira vez: há cena aqui e o jogador nunca viu nenhuma neste lugar (o mapa marca "Novo"). */
  nova: boolean;
  /** Aberta, mas sem nada de novo agora (o mapa a acinzenta). */
  vazia: boolean;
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
  /** `rotulo`: o texto do topo ("Prólogo" no Cap. I; a rota pelo nome, nunca "Rota A"). */
  capitulo: { n: number; romano: string; titulo: string; ato: string; rotulo: string };
  rota: Rota | null;
  /** `localidade` e `ponto`: onde está a próxima cena da linha principal (a tira do objetivo leva até lá). */
  objetivo: { texto: string; localidade?: string; ponto?: string };
  /** O jogador chegou ao fim do que está publicado (D5). */
  continuaEmBreve: boolean;
  regioes: RegiaoNaTela[];
  localidades: LocalidadeNaTela[];
  cenasVistas: number;
  /** As missões secundárias que o jogador conhece (sem condição, efeito nem número). */
  diario: EntradaDoDiario[];
  /** Os verbetes ganhos, na ordem. */
  verbetes: { id: string; titulo: string; texto: string }[];
  /**
   * Quem o jogador já conhece (melhoria 17): só quem teve alguma troca com ele (relação mexida) ou morreu, com o nome,
   * como chama o Guardião e se está vivo. Nunca o valor da relação.
   */
  personagens: { id: string; nome: string; comoTeChama: string; vivo: boolean }[];
  /** O que aconteceu até aqui (melhoria 13): os títulos das cenas vistas, por capítulo, na ordem em que foram vistas. */
  historico: { capitulo: number; titulo: string; cenas: string[] }[];
  /**
   * O fim da campanha (D12 da revisão de 19/12/2026, proposta a confirmar): o final, o título que ele dá, o que o jogador
   * decidiu (sem números) e as campanhas anteriores. Só existe depois do pós-créditos.
   */
  fechamento?: {
    final: string;
    nomeDoFinal: string;
    titulo: string;
    caminho: string;
    destinos: string[];
    missoes: { concluidas: number; total: number };
    verbetes: number;
    campanhas: number;
    finaisAnteriores: string[];
  };
}

/** Os quatro finais pelo nome, e o título que cada um dá (proposta, a confirmar). */
export const FINAIS_DA_HISTORIA: Record<string, { nome: string; titulo: string }> = {
  laco: { nome: 'O Laço dos Nomes', titulo: 'Quem Chama os Nomes' },
  saber: { nome: 'O Relicário', titulo: 'Guardião do Relicário' },
  fuga: { nome: 'A Partida', titulo: 'O Que Partiu' },
  poder: { nome: 'O Fogo', titulo: 'Portador do Fogo' },
};

function destinosDaCampanha(estado: EstadoDaHistoria): string[] {
  const f = estado.flags;
  const linhas: string[] = [];
  const edran = f.edran_destino;
  if (edran === 'norte') linhas.push('Edran seguiu com você até o norte.');
  else if (edran === 'ficou') linhas.push('Edran ficou para trás, no Sul.');
  else if (edran === 'morreu' || estado.mortos.includes('edran')) linhas.push('Edran não chegou ao fim da viagem.');
  const godric = f.godric_destino;
  if (godric === 'amparado') linhas.push('Godric esteve ao seu lado até o fim.');
  else if (godric) linhas.push('Godric seguiu um caminho que não era o seu.');
  if (estado.mortos.includes('wren')) linhas.push('Wren não sobreviveu ao Dia da Brasa.');
  else if (estado.vistas.includes('c10-brasa')) linhas.push('Wren sobreviveu ao Dia da Brasa.');
  if (typeof f.partiu_com === 'string') linhas.push(f.partiu_com === 'lysenne' ? 'Você partiu com Lysenne e Caelith.' : 'Você partiu com Edran.');
  return linhas;
}

/** A cena disponível num ponto (a primeira na ordem do catálogo), respeitando a liberação. */
export function cenaDoPonto(ponto: string, estado: EstadoDaHistoria): CenaDaHistoria | undefined {
  return CENAS_DA_HISTORIA.find((c) => c.ponto === ponto && c.capitulo <= HISTORIA_LIBERADA.capitulo && cenaDisponivel(c, estado));
}

/** As localidades onde o jogador já viu alguma cena. */
export function localidadesVisitadas(estado: EstadoDaHistoria): Set<string> {
  const s = new Set<string>();
  for (const id of estado.vistas) {
    const l = LOCALIDADE_DO_PONTO[CENAS_DA_HISTORIA_MAP[id]?.ponto ?? ''];
    if (l) s.add(l);
  }
  return s;
}

export function visaoDaHistoria(estado: EstadoDaHistoria): VisaoDaHistoria {
  const visitadas = localidadesVisitadas(estado);
  const todas: (LocalidadeNaTela & { conhecida: boolean })[] = LOCALIDADES_DA_HISTORIA.filter((l) => avaliarCondicao(l.visivel, estado)).map((l) => {
    const aberta = avaliarCondicao(l.aberta, estado);
    // o mundo muda com o estado: a primeira variante que atende troca descrição, fundo e o texto de trancada
    const v = l.variantes?.find((x) => avaliarCondicao(x.condicao, estado));
    const trancada = v?.trancada ?? l.trancada;
    const pontos: PontoNaTela[] = aberta
      ? l.pontos
          .filter((p) => avaliarCondicao(p.condicao, estado))
          .map((p) => {
            const cena = cenaDoPonto(p.id, estado);
            const vp = p.variantes?.find((x) => avaliarCondicao(x.condicao, estado));
            const observacao = tipografia(vp?.observacao ?? p.observacao ?? '');
            return {
              id: p.id,
              rotulo: vp?.rotulo ?? p.rotulo,
              tipo: p.tipo,
              x: p.x,
              y: p.y,
              ...(cena ? { cena: { id: cena.id, titulo: cena.titulo, principal: cena.principal === true, ...(cena.missao ? { missao: true } : {}) } } : {}),
              ...(observacao ? { observacao } : {}),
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
      descricao: tipografia(v?.descricao ?? l.descricao),
      x: l.x,
      y: l.y,
      fundo: v?.fundo ?? l.fundo,
      aberta,
      ...(!aberta && trancada ? { trancada: tipografia(trancada) } : {}),
      objetivo: pontos.some((p) => p.cena?.principal),
      novidade: pontos.some((p) => p.cena),
      nova: pontos.some((p) => p.cena) && !visitadas.has(l.id),
      vazia: aberta && !pontos.some((p) => p.cena),
      pontos,
      conhecida: visitadas.has(l.id) || (l.conhecida !== undefined && avaliarCondicao(l.conhecida, estado)),
    };
  });
  // o mapa abre aos poucos (D1): só o que tem cena agora, onde o jogador já esteve e o que é conhecido de saída
  const localidades: LocalidadeNaTela[] = todas.filter((l) => l.novidade || l.conhecida).map(({ conhecida: _, ...l }) => l);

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
        ponto: principal.p.id,
      }
    : { texto: HISTORIA_LIBERADA.texto };

  return {
    capitulo: { n: cap.n, romano: romano(cap.n), titulo: cap.n <= 1 ? cap.ato.replace(/^Ato I — /, 'Ato I · ') : cap.titulo, ato: cap.ato, rotulo: rotuloDoCapitulo(cap.n, estado.rota) },
    rota: estado.rota,
    objetivo,
    continuaEmBreve,
    regioes,
    localidades,
    cenasVistas: estado.vistas.length,
    diario: diarioDaHistoria(
      estado,
      (id) => {
        const c = CENAS_DA_HISTORIA_MAP[id];
        return !!c && c.capitulo <= HISTORIA_LIBERADA.capitulo && cenaDisponivel(c, estado);
      },
      (id) => {
        // a cena aparece no mapa? ou o lugar está trancado, ou outra cena ocupa o ponto (D8)
        const c = CENAS_DA_HISTORIA_MAP[id];
        const l = localidades.find((x) => x.id === LOCALIDADE_DO_PONTO[c.ponto]);
        if (!l || !l.aberta) return 'lugar';
        const p = l.pontos.find((x) => x.id === c.ponto);
        if (!p) return 'lugar';
        return p.cena?.id === id ? 'mapa' : 'ocupado';
      },
    ),
    verbetes: estado.verbetes.flatMap((id) => (VERBETES_DA_HISTORIA_MAP[id] ? [VERBETES_DA_HISTORIA_MAP[id]] : [])),
    personagens: NPCS_DA_HISTORIA.filter((n) => n.id in estado.relacoes || estado.mortos.includes(n.id)).map((n) => ({
      id: n.id,
      nome: n.nome,
      comoTeChama: apelidoDoGuardiao(estado, n.id),
      vivo: !estado.mortos.includes(n.id),
    })),
    ...(estado.flags.campanha_concluida
      ? {
          fechamento: {
            final: String(estado.flags.final ?? 'poder'),
            nomeDoFinal: FINAIS_DA_HISTORIA[String(estado.flags.final ?? 'poder')]?.nome ?? '',
            titulo: FINAIS_DA_HISTORIA[String(estado.flags.final ?? 'poder')]?.titulo ?? '',
            caminho: estado.rota ? NOME_DA_ROTA[estado.rota] : '',
            destinos: destinosDaCampanha(estado),
            missoes: {
              concluidas: MISSOES_SECUNDARIAS.filter((m) => estado.vistas.includes(m.conclusao)).length,
              // as da rota do jogador (as de outra rota não contam)
              total: MISSOES_SECUNDARIAS.filter((m) => !m.condicao?.rota || m.condicao.rota === estado.rota).length,
            },
            verbetes: estado.verbetes.length,
            campanhas: estado.campanhas,
            finaisAnteriores: estado.finais.map((x) => FINAIS_DA_HISTORIA[x]?.nome ?? x),
          },
        }
      : {}),
    historico: estado.vistas.reduce<VisaoDaHistoria['historico']>((h, id) => {
      const c = CENAS_DA_HISTORIA_MAP[id];
      if (!c) return h;
      let grupo = h.find((g) => g.capitulo === c.capitulo);
      if (!grupo) {
        const cc = capituloDaHistoria(c.capitulo);
        grupo = { capitulo: c.capitulo, titulo: c.capitulo <= 3 ? 'Prólogo' : `${romano(c.capitulo)} · ${cc.titulo}`, cenas: [] };
        h.push(grupo);
      }
      grupo.cenas.push(c.titulo);
      return h;
    }, []).sort((a, b) => a.capitulo - b.capitulo),
  };
}
