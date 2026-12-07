import { DESENVOLVIMENTO_ASSETS } from './desenvolvimentoAssets';
import { ICONE_DA_ARVORE } from '@/assets/arvoreUi';
import { ICONE_DAS_RUNAS_NO_MENU } from '@/assets/runasUi';
import { NIVEL_QUE_ABRE_A_ARVORE } from './arvoreBase';

export type DesenvolvimentoSecaoId =
  | 'atributos'
  | 'subclasse'
  | 'melhorarHabilidade'
  | 'avancoHabilidade'
  | 'maestrias'
  | 'grau2'
  | 'arvore'
  | 'runas';

export interface DesenvolvimentoMenuItem {
  id: DesenvolvimentoSecaoId;
  label: string;
  icone: string;
  disponivel: boolean;
  /** A seção só aparece no menu a partir deste nível (sem o campo, aparece sempre). */
  nivelMinimo?: number;
}

export const DESENVOLVIMENTO_MENU: readonly DesenvolvimentoMenuItem[] = [
  {
    id: 'atributos',
    label: 'Distribuição de Atributos',
    icone: DESENVOLVIMENTO_ASSETS.iconeDistribuicao,
    disponivel: true,
  },
  {
    id: 'subclasse',
    label: 'Subclasse',
    icone: DESENVOLVIMENTO_ASSETS.iconeSubclasse,
    disponivel: true,
  },
  {
    id: 'melhorarHabilidade',
    label: 'Melhorar Habilidade',
    icone: DESENVOLVIMENTO_ASSETS.botaoMelhorarHabilidade,
    disponivel: true,
  },
  {
    id: 'avancoHabilidade',
    label: 'Avanço de Habilidade',
    icone: DESENVOLVIMENTO_ASSETS.botaoAvancarHabilidade,
    disponivel: true,
  },
  {
    id: 'maestrias',
    label: 'Maestrias',
    icone: DESENVOLVIMENTO_ASSETS.iconeMaestrias,
    disponivel: true,
  },
  {
    // Árvore dos Caminhos (05/12/2026): abre no nível 31, logo abaixo de Maestrias (pedido do Yuri)
    id: 'arvore',
    label: 'Árvore',
    icone: ICONE_DA_ARVORE,
    disponivel: true,
    nivelMinimo: NIVEL_QUE_ABRE_A_ARVORE,
  },
  {
    // Runas de Habilidade (06/12/2026): abrem junto com o Grau II, logo abaixo da Árvore
    id: 'runas',
    label: 'Runas',
    icone: ICONE_DAS_RUNAS_NO_MENU,
    disponivel: true,
    nivelMinimo: NIVEL_QUE_ABRE_A_ARVORE,
  },
  {
    // Grau II (30/11/2026): aparece no nível 20, quando o jogador já caça nos 9★ e precisa saber para onde vai
    id: 'grau2',
    label: 'Grau II',
    icone: DESENVOLVIMENTO_ASSETS.iconeGrau2,
    disponivel: true,
    nivelMinimo: 20,
  },
] as const;

/** As seções que o personagem enxerga no menu, pelo nível. */
export function secoesVisiveis(nivel: number): readonly DesenvolvimentoMenuItem[] {
  return DESENVOLVIMENTO_MENU.filter((item) => nivel >= (item.nivelMinimo ?? 0));
}

export const DESENVOLVIMENTO_SECAO_PADRAO = 'atributos';
