import { custoDoNo, normalizarArvore, pontosDisponiveis, pontosGastosPorCaminho } from '@/game/arvorePersonagem';
import {
  CLASSES_COM_ARVORE_ABERTA,
  NIVEL_QUE_ABRE_A_ARVORE,
  NOME_DO_TIPO_DE_NO,
  caminhosDaClasse,
  pontosDaArvore,
  pontosParaAbrirALinha,
  textoDoEfeito,
  type CaminhoDaArvore,
  type MoedaDaArvore,
  type NoDaArvore,
} from '@/rules/arvoreDosCaminhos';
import { glifoDoEfeito, type GlifoDaArvore } from '@/assets/arvoreUi';
import type { CharacterDocument } from '@/server/characterService';

/**
 * O que a tela da Árvore dos Caminhos mostra (só apresentação: a regra de verdade está em `game/arvorePersonagem.ts` e o servidor
 * confere tudo de novo). Função pura: recebe o personagem e devolve cada Caminho com o estado de cada nó.
 */

export type EstadoDoNoNaTela = 'aberto' | 'disponivel' | 'semItens' | 'semPontos' | 'linhaFechada';

export interface CustoNaTela {
  moeda: MoedaDaArvore;
  itemId: string;
  quantidade: number;
  tem: number;
}

export interface NoNaTela {
  no: NoDaArvore;
  estado: EstadoDoNoNaTela;
  custo: CustoNaTela;
  /** Nos nós de Escolha já abertos: 0 ou 1. */
  opcaoEscolhida?: 0 | 1;
  /** O texto de cada efeito (na Escolha, os dois). */
  textos: string[];
  /** O glifo de cada efeito (na Escolha aberta, o da opção escolhida vem em `glifo`). */
  glifos: GlifoDaArvore[];
  glifo: GlifoDaArvore;
  tipoNome: string;
  /** Quantos pontos faltam gastar no Caminho para abrir a linha deste nó (0 se já abriu). */
  faltamParaALinha: number;
}

export interface CaminhoNaTela {
  caminho: CaminhoDaArvore;
  gastos: number;
  nos: NoNaTela[];
  /** As linhas de 1 a 9 com quantos pontos faltam para abrir. */
  linhas: { linha: number; faltam: number }[];
}

export interface ArvoreNaTela {
  /** A Árvore está aberta para este personagem? */
  disponivel: boolean;
  /** Por que não (para o aviso). */
  motivo?: 'nivelBaixo' | 'classeSemArvore';
  pontosTotais: number;
  pontosLivres: number;
  pontosGastos: number;
  caminhos: CaminhoNaTela[];
}

export function arvoreDaTela(c: Pick<CharacterDocument, 'classeId' | 'nivel' | 'arvore' | 'inventario' | 'arvorePontosExtras'>): ArvoreNaTela {
  const arvore = normalizarArvore(c.arvore, c.classeId);
  const inventario = c.inventario ?? {};
  const lista = caminhosDaClasse(c.classeId);
  const pontosTotais = pontosDaArvore(c.nivel) + (c.arvorePontosExtras ?? 0);
  const pontosLivres = pontosDisponiveis(c.nivel, arvore, c.arvorePontosExtras);
  const base = { pontosTotais, pontosLivres, pontosGastos: arvore.nos.length };
  if (c.nivel < NIVEL_QUE_ABRE_A_ARVORE) return { ...base, disponivel: false, motivo: 'nivelBaixo', caminhos: [] };
  if (!CLASSES_COM_ARVORE_ABERTA.includes(c.classeId) || lista.length === 0) return { ...base, disponivel: false, motivo: 'classeSemArvore', caminhos: [] };
  const gastosPorCaminho = pontosGastosPorCaminho(arvore);
  const caminhos = lista.map((caminho): CaminhoNaTela => {
    const gastos = gastosPorCaminho[caminho.id] ?? 0;
    const nos = caminho.nos.map((no): NoNaTela => {
      const c1 = custoDoNo(arvore, caminho.id, no);
      const custo: CustoNaTela = { ...c1, tem: inventario[c1.itemId] ?? 0 };
      const aberto = arvore.nos.includes(no.id);
      const faltamParaALinha = Math.max(0, pontosParaAbrirALinha(no.linha) - gastos);
      const estado: EstadoDoNoNaTela = aberto
        ? 'aberto'
        : faltamParaALinha > 0
          ? 'linhaFechada'
          : pontosLivres < 1
            ? 'semPontos'
            : custo.tem < custo.quantidade
              ? 'semItens'
              : 'disponivel';
      const opcao = aberto && no.tipo === 'escolha' ? arvore.escolhas[no.id] : undefined;
      const glifos = no.efeitos.map(glifoDoEfeito);
      return {
        no,
        estado,
        custo,
        ...(opcao !== undefined ? { opcaoEscolhida: opcao } : {}),
        textos: no.efeitos.map((e) => textoDoEfeito(e, no.tipo)),
        glifos,
        glifo: glifos[opcao ?? 0] ?? 'runa',
        tipoNome: NOME_DO_TIPO_DE_NO[no.tipo],
        faltamParaALinha: aberto ? 0 : faltamParaALinha,
      };
    });
    const linhas = Array.from({ length: 9 }, (_, i) => ({ linha: i + 1, faltam: Math.max(0, pontosParaAbrirALinha(i + 1) - gastos) }));
    return { caminho, gastos, nos, linhas };
  });
  return { ...base, disponivel: true, caminhos };
}
