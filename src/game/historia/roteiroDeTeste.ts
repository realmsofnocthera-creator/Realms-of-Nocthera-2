import { CENAS_DA_HISTORIA_MAP, romano } from '@/rules/historia';
import { estadoInicialDaHistoria, type EstadoDaHistoria } from './estado';
import { executarCena, type RespostaDaCena } from './cena';
import { visaoDaHistoria, type VisaoDaHistoria } from './visao';

/**
 * Um caminho fixo pelo Cap. IV, para a prévia (prints) e para os testes: joga as N primeiras cenas e devolve o estado.
 * Só roda no servidor (a página da prévia é um componente de servidor).
 */
const ROTEIRO_COMUM: [string, RespostaDaCena[]][] = [
  ['c00-prologo', []],
  ['c04-e4a', [['carta', 'mapa']]],
  ['c04-e4b', []],
  ['c04-e4-wren', [['corpo', 'marcas'], 'b']],
  ['c04-e4-report', ['c']],
];
const ROTEIRO_A: [string, RespostaDaCena[]][] = [['c04-choice1', ['a']], ['c04-a-edran-hurt', ['c']]];
const ROTEIRO_B: [string, RespostaDaCena[]][] = [['c04-choice1', ['b']], ['c04-b-godric-vesemir', ['a']]];

export function estadoDoRoteiro(cenas: number, rota: 'A' | 'B' = 'A'): EstadoDaHistoria {
  let e = estadoInicialDaHistoria();
  for (const [id, respostas] of [...ROTEIRO_COMUM, ...(rota === 'A' ? ROTEIRO_A : ROTEIRO_B)].slice(0, cenas)) {
    const r = executarCena(CENAS_DA_HISTORIA_MAP[id], e, respostas);
    e = { ...r.estado, vistas: [...r.estado.vistas, id] };
  }
  return e;
}

/** "corpo+marcas,b" (ou "corpo.marcas,b") → [['corpo','marcas'],'b'] (o + separa os pontos de uma investigação). */
export function respostasDoTexto(t: string | undefined): RespostaDaCena[] {
  if (!t) return [];
  // na URL, o + chega como espaço: aceita +, espaço e ponto
  return t.split(',').filter(Boolean).map((p) => (/[+ .]/.test(p) ? p.split(/[+ .]/).filter(Boolean) : p));
}

export interface HistoriaDaPrevia {
  visao: VisaoDaHistoria;
  tela: { tipo: 'continente' } | { tipo: 'regiao'; regiao: string } | { tipo: 'local'; local: string } | { tipo: 'cena'; local: string; cena: { cena: { id: string; titulo: string; fundo: string; capitulo: string }; passos: ReturnType<typeof executarCena>['passos']; pendente: boolean; fim: boolean }; respostas: RespostaDaCena[] };
  passo?: number;
  resumo?: { titulo: string; lembram: string[]; capituloNovo?: { romano: string; titulo: string } };
}

/** A prévia: ?tela=continente|regiao|local|cena|resumo&ate=N&rota=a|b&local=<id>&cena=<id>&r=<respostas>&passo=N */
export function historiaDaPrevia(o: Record<string, string | undefined>): HistoriaDaPrevia {
  const estado = estadoDoRoteiro(Number(o.ate ?? 0), o.rota === 'b' ? 'B' : 'A');
  const visao = visaoDaHistoria(estado);
  const tela = o.tela ?? 'continente';
  if (tela === 'regiao') return { visao, tela: { tipo: 'regiao', regiao: o.regiao ?? 'sul' } };
  if (tela === 'local') return { visao, tela: { tipo: 'local', local: o.local ?? 'estacao-velaria' } };
  if (tela === 'resumo') return { visao, tela: { tipo: 'local', local: o.local ?? 'estacao-velaria' }, resumo: { titulo: 'O que aconteceu em Velária', lembram: [], capituloNovo: { romano: romano(4), titulo: 'Conselho das Coroas' } } };
  if (tela === 'cena') {
    const c = CENAS_DA_HISTORIA_MAP[o.cena ?? 'c04-e4-wren'];
    const respostas = respostasDoTexto(o.r);
    const r = executarCena(c, estado, respostas);
    return {
      visao,
      tela: { tipo: 'cena', local: o.local ?? 'estacao-velaria', cena: { cena: { id: c.id, titulo: c.titulo, fundo: c.fundo, capitulo: `Capítulo ${romano(c.capitulo)}` }, passos: r.passos, pendente: r.pendente, fim: r.fim }, respostas },
      passo: o.passo !== undefined ? Number(o.passo) : r.passos.length - 1,
    };
  }
  return { visao, tela: { tipo: 'continente' } };
}
