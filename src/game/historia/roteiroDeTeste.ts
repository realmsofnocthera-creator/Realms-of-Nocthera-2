import { CENAS_DA_HISTORIA_MAP, romano } from '@/rules/historia';
import { estadoInicialDaHistoria, type EstadoDaHistoria } from './estado';
import { executarCena, type RespostaDaCena } from './cena';
import { visaoDaHistoria, type VisaoDaHistoria } from './visao';

/**
 * Um caminho fixo pelos Caps. IV a VII (o comum e as duas rotas até o fim do Cap. VII), para a prévia (prints) e para os testes: joga as N primeiras cenas e devolve o estado.
 * Só roda no servidor (a página da prévia é um componente de servidor).
 */
export const ROTEIRO_COMUM: [string, RespostaDaCena[]][] = [
  ['c00-prologo', []],
  ['c04-e4a', [['carta', 'mapa']]],
  ['c04-e4b', []],
  ['c04-e4-wren', [['corpo', 'marcas'], 'b']],
  ['c04-e4-report', ['c']],
];
export const ROTEIRO_A: [string, RespostaDaCena[]][] = [
  ['c04-choice1', ['a']],
  ['c04-a-edran-hurt', ['c']],
  ['c04-e4-departure', []],
  ['c04-e4-vesemir-private', ['b']],
  ['c04-a-edran-alone', []],
  ['c04-e4-arrival', [['estandartes'], 'c']],
  ['c04-e4-hosts', []],
  ['c04-e4-evelyne-meeting', ['c']],
  ['c04-e4-preparation', ['a']],
  ['c04-e4-council-session', [['severan', 'tamsyn'], 'a']],
  ['c04-e4-garden', ['b']],
  ['c04-e4-orlan', []],
  ['c04-e4-alaric-private', ['c']],
  ['c04-e4-resolution', []],
  ['c04-e4-closing', []],
];
export const ROTEIRO_B: [string, RespostaDaCena[]][] = [
  ['c04-choice1', ['b']],
  ['c04-b-godric-vesemir', ['a']],
  ['c04-b-salgueira', [['raposa', 'cascos'], 'a']],
  ['c04-b-unexamined', [['leito', 'bosque', 'trilha', 'botas']]],
  ['c04-b-night-edran', ['a']],
  ['c04-b-namar', []],
  ['c04-b-chamada', ['a']],
  ['c04-b-namar-knows', []],
  ['c04-b-council-news', []],
  ['c04-b-end', []],
];

export const ROTEIRO_A5: [string, RespostaDaCena[]][] = [
  ['c05-a-open', []],
  ['c05-a-estacao', ['a']],
  ['c05-a-rastro', [['po', 'cantil']]],
  ['c05-a-aurelian', ['a']],
  ['c05-a-decisao', ['a']],
  ['c05-a-namar', []],
  ['c05-a-end', []],
];
export const ROTEIRO_B5: [string, RespostaDaCena[]][] = [
  ['c05-b-open', []],
  ['c05-b-rhys', []],
  ['c05-b-cave', [['carcacas', 'casulo', 'resina'], 'b']],
  ['c05-b-kaldrun', ['a']],
  ['c05-b-decisao', ['c']],
  ['c05-b-chamada2', []],
  ['c05-b-end', []],
];

export const ROTEIRO_A6: [string, RespostaDaCena[]][] = [
  ['c06-a-viagem', ['a']],
  ['c06-a-ferida', []],
  ['c06-acampamento', ['a']],
  ['c06-wren', ['a']],
  ['c06-noite', ['c']],
  ['c06-kaldrun', ['c']],
  ['c06-fim', []],
];
export const ROTEIRO_B6: [string, RespostaDaCena[]][] = [
  ['c06-b-namar', []],
  ['c06-b-volta', ['b']],
  ['c06-b-reencontro', []],
  ['c06-acampamento', ['b']],
  ['c06-wren', ['b']],
  ['c06-noite', ['a']],
  ['c06-kaldrun', ['a']],
  ['c06-fim', []],
];

export const ROTEIRO_A7: [string, RespostaDaCena[]][] = [
  ['c07-manha', ['a']],
  ['c07-thalvar', ['a']],
  ['c07-descida', ['a']],
  ['c07-runas', [['olho', 'raizes']]],
  ['c07-guarda', []],
  ['c07-confronto', ['c']],
  ['c07-fim', []],
];
export const ROTEIRO_B7: [string, RespostaDaCena[]][] = [
  ['c07-manha', ['b']],
  ['c07-thalvar', ['c']],
  ['c07-descida', ['b']],
  ['c07-runas', [['olho', 'garras']]],
  ['c07-confronto', ['a', 'lutou']],
  ['c07-fim', []],
];

export const ROTEIRO_A8: [string, RespostaDaCena[]][] = [
  ['c08-regresso', []],
  ['c08-lago', ['c']],
  ['c08-voz', ['b']],
  ['c08-cassian', ['a']],
  ['c08-licoes', [['pegadas', 'trilha', 'vento']]],
  ['c08-festa', ['a', 'a']],
  ['c08-fim', []],
];
export const ROTEIRO_B8: [string, RespostaDaCena[]][] = [
  ['c08-regresso', []],
  ['c08-lago', ['b']],
  ['c08-voz', ['a']],
  ['c08-cassian', ['c']],
  ['c08-licoes', []],
  ['c08-festa', ['b', 'c']],
  ['c08-fim', []],
];

export const ROTEIRO_A9: [string, RespostaDaCena[]][] = [
  ['c09-ponte', ['a']],
  ['c09-terreno', []],
  ['c09-mercador', ['a']],
  ['c09-ilse', ['a']],
  ['c09-thalvar', []],
  ['c09-equipe', ['c']],
  ['c09-reth', []],
];
export const ROTEIRO_B9: [string, RespostaDaCena[]][] = [
  ['c09-ponte', ['c']],
  ['c09-mercador', ['b']],
  ['c09-thalvar', ['a']],
  ['c09-equipe', ['e']],
  ['c09-reth', []],
];

// Cap. X: na Rota A o Guardião está longe (os Picos); na Rota B está em Salgueira e luta duas vezes na arena
export const ROTEIRO_A10: [string, RespostaDaCena[]][] = [
  ['c10-vespera', []],
  ['c10-brasa', []],
  ['c10-cinzas', [['capa']]],
  ['c10-teodor', ['c']],
  ['c10-godric', ['b']],
];
export const ROTEIRO_B10: [string, RespostaDaCena[]][] = [
  ['c10-vespera', ['c', 'lutou']],
  ['c10-brasa', ['a', 'lutou']],
  ['c10-cinzas', [['ultima']]],
  ['c10-teodor', ['a']],
  ['c10-godric', ['c']],
];

// Cap. XI: na Rota A, Konrad se volta e Eldervar resiste; na Rota B, o Procurado e a rendição negociada
export const ROTEIRO_A11: [string, RespostaDaCena[]][] = [
  ['c11-nomes', ['a']],
  ['c11-edran', []],
  ['c11-godric', ['a']],
  ['c11-konrad', ['a']],
  ['c11-lysenne', ['b']],
  ['c11-cerco', ['lutou']],
  ['c11-caca', []],
];
export const ROTEIRO_B11: [string, RespostaDaCena[]][] = [
  ['c11-nomes', ['c']],
  ['c11-edran', []],
  ['c11-godric', ['b']],
  ['c11-konrad', ['b']],
  ['c11-lysenne', ['a']],
  ['c11-cerco', ['lutou']],
  ['c11-caca', []],
];

// Cap. XII: na Rota A, a Rota dos Dragões e Orruveth; na Rota B, o Pântano e as Morvárias
export const ROTEIRO_A12: [string, RespostaDaCena[]][] = [
  ['c12-partida', ['b']],
  ['c12-orruveth', ['a']],
  ['c12-fogueira', []],
  ['c12-portao', []],
];
export const ROTEIRO_B12: [string, RespostaDaCena[]][] = [
  ['c12-partida', ['c']],
  ['c12-morvarias', []],
  ['c12-fogueira', []],
  ['c12-portao', []],
];

// Cap. XIII: na Rota A ninguém que conheça Ansel está presente (ele morre); na Rota B, Rhys o chama pelo pântano
export const ROTEIRO_A13: [string, RespostaDaCena[]][] = [
  ['c13-lamento', ['a']],
  ['c13-congregacao', ['lutou', 'a']],
  ['c13-ansel', []],
  ['c13-danka', ['c']],
  ['c13-coluna', []],
];
export const ROTEIRO_B13: [string, RespostaDaCena[]][] = [
  ['c13-lamento', ['b']],
  ['c13-congregacao', ['lutou', 'b']],
  ['c13-ansel', ['rhys']],
  ['c13-danka', ['b']],
  ['c13-coluna', []],
];

// Cap. XIV: na Rota A, a pira com fogo, a voz perdida, Vesemir tomado e o Poder (Alaric, cerco resistido); na Rota B,
// chamar os nomes na pira, esperar os vivos, Vesemir fica e a Fuga com Lysenne e Caelith
export const ROTEIRO_A14: [string, RespostaDaCena[]][] = [
  ['c14-pira', ['b']],
  ['c14-palavras', []],
  ['c14-anel', ['a']],
  ['c14-vesemir', ['a']],
  ['c14-decisao', ['poder', 'lutou']],
];
export const ROTEIRO_B14: [string, RespostaDaCena[]][] = [
  ['c14-pira', ['a']],
  ['c14-palavras', []],
  ['c14-anel', ['b']],
  ['c14-vesemir', ['b']],
  ['c14-decisao', ['fuga', 'lutou']],
];

// Cap. XV: na Rota A, o Poder com Alaric (P4: Kaldrun queimado); na Rota B, a Fuga com Lysenne e Caelith (P1: os vigias
// ressentidos); depois a fissura, os epílogos e o pós-créditos
export const ROTEIRO_A15: [string, RespostaDaCena[]][] = [
  ['c15-golpe', ['lutou']],
  ['c15-fissura', []],
  ['c15-epilogos', []],
  ['c15-poscreditos', []],
];
export const ROTEIRO_B15: [string, RespostaDaCena[]][] = [
  ['c15-golpe', ['lutou']],
  ['c15-fissura', []],
  ['c15-epilogos', []],
  ['c15-poscreditos', []],
];

/** As missões secundárias com respostas fixas (para a prévia e os testes): diário levado, javalina poupada, dois toques. */
export const ROTEIRO_SECUNDARIAS: Readonly<Record<string, RespostaDaCena[]>> = {
  'sec-ex01-subida': ['c', ['luneta', 'mesa']],
  'sec-ex01-diario': [['disco', 'riscada'], 'a'],
  'sec-hc01-quadro': ['a', ['pegadas', 'cerca']],
  'sec-hc01-noite': ['b'],
  'sec-na02-sino': [['la', 'trilha']],
  'sec-na02-sineira': ['b'],
  'sec-na03-meia-noite': ['a'],
  'sec-na03-recibo': [['viga'], 'c'],
  'sec-in04-chafariz': [['taca', 'boca'], 'a', ['pajem', 'assistente']],
  'sec-in04-copeira': [['saquinho'], 'a'],
  'sec-na01-barca': ['a'],
  'sec-na01-familia': ['b'],
  'sec-na04-moinho': ['c'],
  'sec-na04-mesa': [['livro', 'mos'], 'b'],
  'sec-pe07-taverna': ['a'],
  'sec-pe07-toca': ['c', 'lutou'],
  // lote S3
  'sec-pe09-jardim': ['a'],
  'sec-pe09-evelyne': ['a', 'a'],
  'sec-pe11-pedido': ['a'],
  'sec-pe11-colina': [['anel'], 'b'],
  'sec-in03-escritorio': [['livro', 'corpo'], ['agente', 'ajudante']],
  'sec-in03-livro': [['segundo'], 'b'],
  'sec-in01-casa': [['pes'], 'a'],
  'sec-in01-limite': [['agua'], 'a'],
  'sec-pe13-pedido': ['a'],
  'sec-pe13-poco': ['c', 'a'],
  'sec-pe02-mesa': [],
  'sec-pe02-recado': ['b'],
  'sec-pe02-jantar': ['a'],
  'sec-pe03-caixa': ['a'],
  'sec-pe03-cartas': ['a'],
  'sec-pe05-pedido': ['a'],
  'sec-pe05-registro': ['a'],
  'sec-pe05-campo': ['a'],
  'sec-pe06-pedido': [],
  'sec-pe06-viuva': ['a'],
  'sec-pe06-wren': [],
  'sec-pe06-dunstan': [],
  'sec-pe06-nerys': [],
  'sec-pe08-telhado': [],
  'sec-pe08-visitante': ['a', 'a'],
  'sec-in08-loja': [['rotas', 'data']],
  'sec-in08-prensa': ['a', 'a'],
  // lote S5
  'sec-ex03-leito': ['c', 'a'],
  'sec-ex03-proa': ['a'],
  'sec-hc03-cabo': ['c'],
  'sec-hc03-noite': ['b'],
  'sec-na09-primo': [],
  'sec-na09-cais': ['a', 'a'],
  'sec-pe14-ala': ['a'],
  'sec-pe14-nomes': [['ferradura', 'dente'], 'c', 'a'],
  'sec-pe14-chamada': [],
  'sec-in02-cela': [['cera', 'joelhos'], 'c'],
  'sec-in02-livro': ['b'],
  // lote S6
  'sec-ex02-gruta': ['c', ['lanternas', 'paredes'], 'c'],
  'sec-ex04-marcos': ['b', ['datas', 'simbolo'], 'c'],
  'sec-ex05-capela': ['b', ['selo', 'mural'], 'b'],
  'sec-hc02-pastor': [['rastros', 'ovelha'], 'a'],
  'sec-hc02-noite': ['b'],
  'sec-in05-aldeia': [['menina', 'la', 'caderno']],
  'sec-in05-noite': ['a'],
  'sec-na06-julgamento': [['cao', 'ovelha'], 'b'],
  'sec-na07-colheita': ['a'],
  'sec-na07-poente': ['a'],
  // lote S7
  'sec-in06-livro': ['b'],
  'sec-in06-leitura': ['a'],
  'sec-na05-pedido': ['a'],
  'sec-na05-quadro': ['a', 'b'],
  'sec-na08-peca': ['a'],
  'sec-pe01-telhado': ['a', 'b'],
  'sec-pe01-pedra': ['a'],
  'sec-pe04-terreno': ['a'],
  'sec-pe04-escritura': ['a'],
  'sec-pe10-primo': ['a'],
  'sec-pe10-aldeia': ['c', 'b'],
  'sec-in11-sulco': ['a'],
  'sec-in11-dragao': ['a', 'a'],
  'sec-pe15-doca': ['a'],
  'sec-pe15-noite': ['a', 'a'],
  // lote S8
  'sec-pe12-celeiro': ['d', 'a'],
  'sec-na10-celeiro': ['b'],
  'sec-na10-pedra': ['b'],
  'sec-in09-cinzas': [['ferraduras', 'tochas'], 'a'],
  'sec-in09-nome': ['c'],
  'sec-in07-carta': [['selo', 'cera']],
  'sec-in07-escriba': ['b'],
  'sec-hc04-carrocas': [['arreios', 'rastros']],
  'sec-hc04-cercado': ['a', 'lutou', 'b'],
  'sec-hc05-contratos': [],
  'sec-hc05-clareira': ['b', 'd'],
  'sec-ex06-escada': ['b', 'a'],
  'sec-ex07-mirante': ['a', 'b'],
  'sec-ex08-rota': ['b', 'a'],
  'sec-na11-pao': ['a', 'a'],
  'sec-na14-sino': ['c', 'a'],
  'sec-na12-funeral': ['b', 'b'],
  'sec-na13-menino': ['c', 'a'],
  'sec-hc06-gigante': ['a', 'a'],
  'sec-in10-caravana': [['xicaras', 'pegadas'], 'a', 'b'],
  'sec-na15-estalagem': ['b', 'b'],
  'sec-hc07-cabra': ['c', 'b'],
  'sec-ex09-raizes': ['a', 'a'],
  'sec-ex10-torre': ['a', 'a'],
  'sec-ex11-fonte': ['a', 'a'],
  'sec-na16-lanternas': ['c'],
};

/** Joga cenas de missões depois do roteiro principal (com as respostas de `ROTEIRO_SECUNDARIAS`). */
export function comSecundarias(estado: EstadoDaHistoria, cenas: readonly string[]): EstadoDaHistoria {
  let e = estado;
  for (const id of cenas) {
    const r = executarCena(CENAS_DA_HISTORIA_MAP[id], e, ROTEIRO_SECUNDARIAS[id] ?? []);
    e = { ...r.estado, vistas: [...r.estado.vistas, id] };
  }
  return e;
}

export function estadoDoRoteiro(cenas: number, rota: 'A' | 'B' = 'A'): EstadoDaHistoria {
  let e = estadoInicialDaHistoria();
  for (const [id, respostas] of [...ROTEIRO_COMUM, ...(rota === 'A' ? [...ROTEIRO_A, ...ROTEIRO_A5, ...ROTEIRO_A6, ...ROTEIRO_A7, ...ROTEIRO_A8, ...ROTEIRO_A9, ...ROTEIRO_A10, ...ROTEIRO_A11, ...ROTEIRO_A12, ...ROTEIRO_A13, ...ROTEIRO_A14, ...ROTEIRO_A15] : [...ROTEIRO_B, ...ROTEIRO_B5, ...ROTEIRO_B6, ...ROTEIRO_B7, ...ROTEIRO_B8, ...ROTEIRO_B9, ...ROTEIRO_B10, ...ROTEIRO_B11, ...ROTEIRO_B12, ...ROTEIRO_B13, ...ROTEIRO_B14, ...ROTEIRO_B15])].slice(0, cenas)) {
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
  tela: { tipo: 'continente' } | { tipo: 'fim' } | { tipo: 'regiao'; regiao: string } | { tipo: 'local'; local: string } | { tipo: 'diario'; de: { tipo: 'continente' } } | { tipo: 'cena'; local: string; cena: { cena: { id: string; titulo: string; fundo: string; capitulo: string; ponto: string }; passos: ReturnType<typeof executarCena>['passos']; pendente: boolean; fim: boolean }; respostas: RespostaDaCena[] };
  passo?: number;
  resumo?: { titulo: string; lembram: string[]; capituloNovo?: { romano: string; titulo: string } };
}

/**
 * A prévia: ?tela=continente|regiao|local|diario|fim|cena|resumo&ate=N&rota=a|b&local=<id>&cena=<id>&r=<respostas>&passo=N
 * &sec=<cenas de missão jogadas depois do roteiro, separadas por vírgula>
 */
export function historiaDaPrevia(o: Record<string, string | undefined>): HistoriaDaPrevia {
  const estado = comSecundarias(estadoDoRoteiro(Number(o.ate ?? 0), o.rota === 'b' ? 'B' : 'A'), (o.sec ?? '').split(',').filter(Boolean));
  const visao = visaoDaHistoria(estado);
  const tela = o.tela ?? 'continente';
  if (tela === 'regiao') return { visao, tela: { tipo: 'regiao', regiao: o.regiao ?? 'sul' } };
  if (tela === 'local') return { visao, tela: { tipo: 'local', local: o.local ?? 'estacao-velaria' } };
  if (tela === 'diario') return { visao, tela: { tipo: 'diario', de: { tipo: 'continente' } } };
  if (tela === 'fim') return { visao, tela: { tipo: 'fim' } };
  if (tela === 'resumo') return { visao, tela: { tipo: 'local', local: o.local ?? 'estacao-velaria' }, resumo: { titulo: 'O que aconteceu em Velária', lembram: [], capituloNovo: { romano: romano(4), titulo: 'Conselho das Coroas' } } };
  if (tela === 'cena') {
    const c = CENAS_DA_HISTORIA_MAP[o.cena ?? 'c04-e4-wren'];
    const respostas = respostasDoTexto(o.r);
    const r = executarCena(c, estado, respostas);
    return {
      visao,
      tela: { tipo: 'cena', local: o.local ?? 'estacao-velaria', cena: { cena: { id: c.id, titulo: c.titulo, fundo: c.fundo, capitulo: `Capítulo ${romano(c.capitulo)}`, ponto: c.ponto }, passos: r.passos, pendente: r.pendente, fim: r.fim }, respostas },
      passo: o.passo !== undefined ? Number(o.passo) : r.passos.length - 1,
    };
  }
  return { visao, tela: { tipo: 'continente' } };
}
