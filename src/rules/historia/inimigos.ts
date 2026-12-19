import type { CategoriaCorporal } from '@/rules/corposMonstros';
import type { Elemento } from '@/rules/elements';

/**
 * Inimigos das lutas da história. Não têm números fixos: o servidor parte do monstro da Caçada da mesma categoria
 * corporal com o nível mais perto do personagem e aplica os multiplicadores (assim a luta acompanha quem joga).
 * Números são **proposta, a confirmar** pelo Yuri. Sem arte própria, a arena mostra a silhueta.
 */
export interface InimigoDaHistoria {
  id: string;
  nome: string;
  categoriaCorporal: CategoriaCorporal;
  elementoAtaque?: Elemento;
  /** Multiplicador da vida do monstro-base. */
  vida: number;
  /** Multiplicador da força e da inteligência do monstro-base. */
  ataque: number;
}

export const INIMIGOS_DA_HISTORIA: readonly InimigoDaHistoria[] = [
  // Cap. VII, P1: o ancião luta para se defender, sem querer matar (muita vida, pouco ataque)
  { id: 'anciao-da-caverna', nome: 'O ancião da Caverna Muda', categoriaCorporal: 'escamoso', elementoAtaque: 'fogo', vida: 1.6, ataque: 0.5 },
  // Cap. X: os batedores da vanguarda de Osmund Kray (a emboscada) e o soldado na porta da escola. Proposta: o jogo
  // não tem corpo humano entre as categorias, então usa o sombrio (silhueta escura) até a arte chegar
  { id: 'soldado-da-vanguarda', nome: 'Soldado da vanguarda', categoriaCorporal: 'sombrio', elementoAtaque: 'fogo', vida: 0.9, ataque: 0.8 },
  // Cap. XI: o oficial que chega primeiro ao topo da escada no cerco de Eldervar (proposta, silhueta até a arte)
  { id: 'oficial-imperial', nome: 'Oficial imperial', categoriaCorporal: 'sombrio', elementoAtaque: 'fogo', vida: 1.2, ataque: 0.9 },
  // Cap. XIII: um chamado vazio demais para ser salvo, na bacia de neve de Althor (proposta, silhueta até a arte)
  { id: 'chamado-esvaziado', nome: 'Um chamado esvaziado', categoriaCorporal: 'aberrante', elementoAtaque: 'gelo', vida: 1.1, ataque: 0.9 },
  // Cap. XIV: o primeiro golpe no Devorador de Essência, no Anel dos Vigias (proposta, silhueta até a arte)
  { id: 'devorador-de-essencia', nome: 'O Devorador de Essência', categoriaCorporal: 'escamoso', elementoAtaque: 'sombrio', vida: 2, ataque: 1.1 },
  // Cap. XV: o Devorador ferido, no último golpe do Laço, do Saber e do Poder (proposta, silhueta até a arte)
  { id: 'devorador-ferido', nome: 'O Devorador de Essência, ferido', categoriaCorporal: 'escamoso', elementoAtaque: 'sombrio', vida: 1.5, ataque: 1.2 },
  // HC-01: a javalina encurralada na cerca, quando o Guardião escolhe matá-la (proposta, silhueta até a arte)
  { id: 'javalina', nome: 'A javalina das três sombras', categoriaCorporal: 'feral', vida: 1.0, ataque: 0.8 },
  // PE-07: o Velho Cobre, o urso do Vau, velho e quase cego, quando arranca a corrente da armadilha (proposta)
  { id: 'velho-cobre', nome: 'O Velho Cobre', categoriaCorporal: 'feral', vida: 1.1, ataque: 0.8 },
  // IN-01: o pescador chamado, quando o Guardião tenta tirá-lo da água à força (proposta)
  { id: 'pescador-chamado', nome: 'O pescador chamado', categoriaCorporal: 'organicoDesprotegido', vida: 0.8, ataque: 0.6 },
  // HC-03: o siluro de Elaris, a velha cega presa nas raízes do cais, quando o Guardião escolhe matá-la (proposta:
  // muita vida, quase nenhum ataque; ela mal se defende)
  { id: 'siluro', nome: 'O siluro de Elaris', categoriaCorporal: 'organicoDesprotegido', vida: 1.3, ataque: 0.5 },
  // HC-02: o líder da matilha muda, quando o Guardião escolhe matá-lo (proposta: um lobo velho que luta de verdade)
  { id: 'lobo-lider', nome: 'O líder da matilha muda', categoriaCorporal: 'feral', vida: 1.0, ataque: 0.9 },
  // lote S8: o cervo queimado de Reth (HC-04) e o urso-de-ferro (HC-05); números: proposta, a confirmar
  { id: 'cervo-queimado', nome: 'O cervo queimado de Reth', categoriaCorporal: 'feral', vida: 0.9, ataque: 0.8 },
  { id: 'urso-de-ferro', nome: 'O urso-de-ferro', categoriaCorporal: 'feral', vida: 1.2, ataque: 0.8 },
  // lote S10: o gigante de lama dos Charcos (HC-06), quando o Guardião escolhe matá-lo; números: proposta, a confirmar
  { id: 'gigante-de-lama', nome: 'O gigante de lama', categoriaCorporal: 'amorfo', vida: 1.3, ataque: 0.8 },
  { id: 'cabra-de-pedra', nome: 'A cabra-de-pedra', categoriaCorporal: 'rochoso', vida: 1.2, ataque: 0.7 },
];

/**
 * Luta difícil (melhoria 30 da revisão de 19/12/2026, proposta a confirmar): vida × ataque a partir de 1,5 vezes o
 * monstro-base. Hoje só os dois Devoradores; a cena avisa antes da arena, para o jogador se preparar.
 */
export const LIMIAR_DA_LUTA_DIFICIL = 1.5;

export function lutaDificil(inimigo: string): boolean {
  const i = INIMIGOS_DA_HISTORIA_MAP[inimigo];
  return !!i && i.vida * i.ataque >= LIMIAR_DA_LUTA_DIFICIL;
}

export const INIMIGOS_DA_HISTORIA_MAP: Readonly<Record<string, InimigoDaHistoria>> = Object.fromEntries(INIMIGOS_DA_HISTORIA.map((i) => [i.id, i]));
