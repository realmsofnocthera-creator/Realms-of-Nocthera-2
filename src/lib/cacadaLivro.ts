/** Lógica do livro da Caçada (sem React): as páginas da esquerda, o zigue-zague e o que cada fita pede. */

/** Quantos monstros cabem em cada página da esquerda (nem poluído, nem vazio). */
export const MONSTROS_POR_PAGINA = 3;

/**
 * Reparte uma lista em páginas de, no máximo, `porPagina` itens, deixando as páginas com quantidades parecidas (4 monstros
 * viram 2 + 2, não 3 + 1) para nenhuma página ficar vazia demais. Sempre há ao menos uma página, mesmo vazia.
 */
export function paginasDeMonstros<T>(lista: readonly T[], porPagina: number = MONSTROS_POR_PAGINA): T[][] {
  const quantas = Math.max(1, Math.ceil(lista.length / porPagina));
  const base = Math.floor(lista.length / quantas);
  const sobra = lista.length % quantas;
  const paginas: T[][] = [];
  let inicio = 0;
  for (let i = 0; i < quantas; i++) {
    const tamanho = base + (i < sobra ? 1 : 0);
    paginas.push(lista.slice(inicio, inicio + tamanho));
    inicio += tamanho;
  }
  return paginas;
}

/** O lado de cada monstro na página: um na esquerda, o seguinte na direita, e assim vai (como uma colagem). */
export function ladoNaPagina(indice: number): 'esq' | 'dir' {
  return indice % 2 === 0 ? 'esq' : 'dir';
}

/** O livro tem 5 fitas de arte por ranque; o Ranque Alto passa de 5 estrelas (6★ a 15★), então mostra um grupo de 5 de cada vez. */
export const FITAS_POR_GRUPO = 5;

/** A posição (0 a 4) da fita de uma estrela: o ranque Baixo usa as fitas de 1★ a 5★; o Alto, as de 6★ a 10★, depois as de 11★ a 15★. */
export function fitaDaEstrela(estrela: number): number {
  return estrela <= 5 ? estrela - 1 : (estrela - 6) % FITAS_POR_GRUPO;
}

/** O grupo de 5 fitas de uma estrela (0 no Baixo e em 6★ a 10★, 1 em 11★ a 15★...). */
export function grupoDeFitas(estrela: number): number {
  return estrela <= 5 ? 0 : Math.floor((estrela - 6) / FITAS_POR_GRUPO);
}

/** Só as estrelas do mesmo grupo de fitas da estrela escolhida. */
export function estrelasDoGrupo<T extends { estrela: number }>(estrelas: readonly T[], estrelaEscolhida: number): T[] {
  return estrelas.filter((e) => grupoDeFitas(e.estrela) === grupoDeFitas(estrelaEscolhida));
}

export interface GrupoDeEstrelas {
  /** 0 para 1★–5★ e 6★–10★, 1 para 11★–15★... */
  grupo: number;
  primeira: number;
  ultima: number;
  /** Alguma estrela do grupo está liberada para o personagem. */
  liberado: boolean;
}

/** Os grupos de 5 estrelas de um ranque, para o seletor do livro (só os que existem; o último pode ter menos de 5). */
export function gruposDeEstrelas(estrelas: readonly { estrela: number; liberada: boolean }[]): GrupoDeEstrelas[] {
  const mapa = new Map<number, GrupoDeEstrelas>();
  for (const e of [...estrelas].sort((a, b) => a.estrela - b.estrela)) {
    const g = grupoDeFitas(e.estrela);
    const atual = mapa.get(g);
    if (!atual) mapa.set(g, { grupo: g, primeira: e.estrela, ultima: e.estrela, liberado: e.liberada });
    else {
      atual.ultima = e.estrela;
      atual.liberado = atual.liberado || e.liberada;
    }
  }
  return [...mapa.values()];
}

/** A primeira estrela do próximo grupo de fitas do ranque (volta ao primeiro grupo depois do último); a mesma, se só há um grupo. */
export function primeiraEstrelaDoProximoGrupo(estrelas: readonly { estrela: number }[], estrelaEscolhida: number): number {
  const grupos = [...new Set(estrelas.map((e) => grupoDeFitas(e.estrela)))].sort((a, b) => a - b);
  if (grupos.length < 2) return estrelaEscolhida;
  const atual = grupos.indexOf(grupoDeFitas(estrelaEscolhida));
  const proximo = grupos[(atual + 1) % grupos.length];
  return Math.min(...estrelas.filter((e) => grupoDeFitas(e.estrela) === proximo).map((e) => e.estrela));
}
