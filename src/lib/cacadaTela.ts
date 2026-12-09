import type { CharacterDocument } from '@/server/characterService';
import { DADOS_CACADA_MAP, ESTRELAS_CACADA, MONSTROS_CACADA_DADOS, MONSTROS_CACADA_MAP, RanqueCacada } from '@/rules/cacada';
import { MATERIAIS_MAP } from '@/rules/materiais';
import { RARIDADE_MAP, RaridadeMaterial } from '@/rules/raridades';
import type { RaridadeMundo } from '@/rules/materiaisArmas';
import { estadoDaEstrela, ranqueLiberado } from '@/game/cacada';
import type { Elemento } from '@/rules/elements';
import { CORPOS, NOMES_TIPO_GOLPE, type TipoGolpe } from '@/rules/corposMonstros';

/** Lógica das telas da Caçada (ranque → estrelas → catálogo), sem React. */

type Personagem = Pick<CharacterDocument, 'nivel' | 'cacadaChavesVencidas'>;

export const NOME_ELEMENTO: Readonly<Record<Elemento, string>> = {
  fogo: 'Fogo', gelo: 'Gelo', relampago: 'Relâmpago', terra: 'Terra', vento: 'Vento', sagrado: 'Sagrado', sombrio: 'Sombrio',
};

export const COR_RARIDADE: Readonly<Record<RaridadeMaterial, string>> = {
  comum: '#B8B8B8', raro: '#5FCB6A', muitoRaro: '#5AA7F0', epico: '#C27BF0', lendario: '#F3B13C',
  // Divino: branco-pérola, aprovado pelo Yuri em 01/12/2026 (vem com halo e selo "✦" nas telas, para a cor não ser o único sinal).
  divino: '#FFF4D6',
};

/** As cores também valem para os materiais de mundo Míticos (vermelho, o mesmo das armas Míticas). */
export const COR_RARIDADE_MUNDO: Readonly<Record<RaridadeMundo, string>> = { ...COR_RARIDADE, mitico: '#E5484D' };

/** O nome de uma raridade de material de mundo (a Mítica não tem entrada na tabela de drops dos monstros). */
export const NOME_RARIDADE_MUNDO = (r: RaridadeMundo): string => (r === 'mitico' ? 'Mítico' : RARIDADE_MAP[r].nome);

export interface RanqueTela {
  ranque: RanqueCacada;
  nome: string;
  faixa: string;
  liberado: boolean;
  requisito: string;
}

export function ranquesDaCacada(c: Personagem): RanqueTela[] {
  return [
    { ranque: 'baixo', nome: 'Ranque Baixo', faixa: '1★ a 5★', liberado: ranqueLiberado('baixo', c.nivel, c.cacadaChavesVencidas), requisito: 'Nível 2' },
    { ranque: 'alto', nome: 'Ranque Alto', faixa: '6★ a 12★', liberado: ranqueLiberado('alto', c.nivel, c.cacadaChavesVencidas), requisito: 'Nível 20 e o monstro-chave da 5★' },
  ];
}

export interface EstrelaTela {
  estrela: number;
  nivelMinimo: number;
  liberada: boolean;
  bloqueio: string | null;
  chaveVencida: boolean;
  quantidadeMonstros: number;
  chave: string | null;
}

/** O monstro-chave de uma estrela (o dado da Caçada), ou undefined. */
export const monstroChaveDaEstrela = (estrela: number) => MONSTROS_CACADA_DADOS.find((m) => m.estrela === estrela && m.chave === true);

/** O aviso de estrela trancada pela chave, com o nome do monstro (BAL-10: antes só dizia a estrela). */
function textoDoBloqueioPorChave(anterior: number): string {
  const chave = monstroChaveDaEstrela(anterior);
  return chave ? `Vença ${chave.nome.split(',')[0]}, o monstro-chave da ${anterior}★` : `Vença o monstro-chave da ${anterior}★`;
}

/**
 * A estrela cujo monstro-chave o jogador precisa vencer agora: a mais alta já liberada cuja chave ainda não foi vencida e
 * que abre a estrela seguinte. O livro abre nela, no monstro-chave (BAL-10: no ciclo de testes o robô fez 100 lutas na 1★
 * sem achar a chave, que fica na última página). Sem nenhuma, null.
 */
export function estrelaDaProximaChave(c: Personagem): number | null {
  const vencidas = c.cacadaChavesVencidas ?? [];
  const candidatas = ESTRELAS_CACADA.filter((e) => {
    const seguinte = ESTRELAS_CACADA.find((x) => x.estrela === e.estrela + 1);
    return !!seguinte && !seguinte.semChaveAnterior && !vencidas.includes(e.estrela) && estadoDaEstrela(e.estrela, c.nivel, vencidas).liberada && !!monstroChaveDaEstrela(e.estrela);
  });
  return candidatas.length ? candidatas[candidatas.length - 1].estrela : null;
}

export function estrelasDoRanque(c: Personagem, ranque: RanqueCacada): EstrelaTela[] {
  return ESTRELAS_CACADA.filter((e) => e.ranque === ranque).map((e) => {
    const estado = estadoDaEstrela(e.estrela, c.nivel, c.cacadaChavesVencidas);
    const monstros = MONSTROS_CACADA_DADOS.filter((m) => m.estrela === e.estrela);
    return {
      estrela: e.estrela,
      nivelMinimo: e.nivelMinimo,
      liberada: estado.liberada,
      bloqueio: estado.liberada
        ? null
        : estado.motivo === 'nivelInsuficiente'
          ? `Requer nível ${e.nivelMinimo}`
          : textoDoBloqueioPorChave(e.estrela - 1),
      chaveVencida: (c.cacadaChavesVencidas ?? []).includes(e.estrela),
      quantidadeMonstros: monstros.length,
      chave: monstros.find((m) => m.chave)?.nome ?? null,
    };
  });
}

export interface DropTela {
  id: string;
  nome: string;
  raridade: RaridadeMaterial;
  raridadeNome: string;
  chance: string;
  cor: string;
}

export function dropsTela(ids: readonly string[]): DropTela[] {
  return ids
    .map((id) => MATERIAIS_MAP[id])
    .filter(Boolean)
    .map((m) => ({
      id: m.id,
      nome: m.nome,
      raridade: m.raridade,
      raridadeNome: RARIDADE_MAP[m.raridade].nome,
      chance: m.raridade === 'comum' ? 'Garantido' : `${RARIDADE_MAP[m.raridade].chancePercentual}%`,
      cor: COR_RARIDADE[m.raridade],
    }));
}

export interface MonstroTela {
  id: string;
  nome: string;
  chave: boolean;
  tipo: string;
  /** A categoria do monstro (o `tipo`, sem a região): as divisões do Bestiário. */
  categoria: string;
  descricao: string;
  nivel: number;
  elemento: string | null;
  fracoA: string[];
  /** Tudo a que o monstro é fraco (tipos de golpe e elementos), sem repetir. */
  fraquezas: string[];
  /** Tudo a que o monstro resiste (tipos de golpe e elementos), sem repetir. */
  resistencias: string[];
  /** As mesmas listas com o que o ícone precisa (elemento ou tipo de golpe). */
  tracosFracos: TracoTela[];
  tracosResistentes: TracoTela[];
  drops: DropTela[];
}

/** Uma fraqueza ou resistência: um elemento (ícone do elemento) ou um tipo de golpe. */
export interface TracoTela {
  id: string;
  nome: string;
  elemento: Elemento | null;
  golpe: TipoGolpe | null;
}

const tracoDeGolpe = (t: TipoGolpe): TracoTela => ({ id: t, nome: NOMES_TIPO_GOLPE[t], elemento: null, golpe: t });
const tracoDeElemento = (e: Elemento): TracoTela => ({ id: e, nome: NOME_ELEMENTO[e], elemento: e, golpe: null });
const tracosUnicos = (l: TracoTela[]) => l.filter((t, i) => l.findIndex((x) => x.id === t.id) === i);

function tracosFracos(d: (typeof MONSTROS_CACADA_DADOS)[number]): TracoTela[] {
  const corpo = CORPOS[d.categoriaCorporal];
  return tracosUnicos([
    ...[...corpo.fraquezas, ...(d.fraquezasProprias ?? [])].map(tracoDeGolpe),
    ...[...(corpo.fraquezasElementais ?? []), ...(d.fracoA ?? [])].map(tracoDeElemento),
  ]);
}

function tracosResistentes(d: (typeof MONSTROS_CACADA_DADOS)[number]): TracoTela[] {
  const corpo = CORPOS[d.categoriaCorporal];
  return tracosUnicos([...[...corpo.resistencias, ...(d.resistenciasProprias ?? [])].map(tracoDeGolpe), ...(d.resisteA ?? []).map(tracoDeElemento)]);
}

export function monstrosDaEstrela(estrela: number): MonstroTela[] {
  return MONSTROS_CACADA_DADOS.filter((m) => m.estrela === estrela).map((d) => ({
    id: d.id,
    nome: d.nome,
    chave: d.chave === true,
    tipo: [d.tipo, d.regiao].filter(Boolean).join(' · '),
    categoria: d.tipo,
    descricao: d.descricao,
    nivel: MONSTROS_CACADA_MAP[d.id].nivel,
    elemento: d.elementoAtaque ? NOME_ELEMENTO[d.elementoAtaque] : null,
    fracoA: (d.fracoA ?? []).map((e) => NOME_ELEMENTO[e]),
    fraquezas: tracosFracos(d).map((t) => t.nome),
    resistencias: tracosResistentes(d).map((t) => t.nome),
    tracosFracos: tracosFracos(d),
    tracosResistentes: tracosResistentes(d),
    drops: dropsTela(d.drops),
  }));
}

export function estrelaDoMonstro(id: string): number | null {
  return DADOS_CACADA_MAP[id]?.estrela ?? null;
}

/** Todas as criaturas do jogo, da 1★ à 9★ (a ordem em que aparecem na Caçada). */
export function todosOsMonstros(): MonstroTela[] {
  return ESTRELAS_CACADA.flatMap((e) => monstrosDaEstrela(e.estrela));
}
