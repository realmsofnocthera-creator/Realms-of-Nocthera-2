/**
 * Modo História: os tipos do motor próprio (sem o Painel do Mestre). Conteúdo e regras ficam em código
 * (`src/rules/historia/`), o motor é puro (`src/game/historia/`) e o estado de cada personagem fica num documento
 * só do servidor (`historias/{uid}`), porque as relações, a tendência e os contadores são ocultos ao jogador.
 * Base: `docs/implementacao/PLANO_DA_LORE.md` (seções 5.2 a 5.8), adaptado ao mapa e às cenas em código.
 */

export type Rota = 'A' | 'B';
export type Eixo = 'laco' | 'saber' | 'fuga' | 'poder';
export type ValorDeFlag = boolean | number | string;

/** O que uma escolha, uma investigação ou uma tela de efeito muda no estado. */
export type Efeito =
  | { tipo: 'flag'; id: string; valor: ValorDeFlag }
  | { tipo: 'somar'; id: string; n: number }
  | { tipo: 'relacao'; npc: string; n: number }
  | { tipo: 'ruptura'; npc: string }
  | { tipo: 'tendencia'; eixo: Eixo; n: number }
  | { tipo: 'apelido'; quem: string; nome: string }
  | { tipo: 'morte'; npc: string }
  | { tipo: 'rota'; rota: Rota }
  | { tipo: 'capitulo'; n: number }
  | { tipo: 'verbete'; id: string };

/** Tudo em E; `ou` dá um nível de "ou", que basta para a lore. */
export interface Condicao {
  flag?: { id: string; igual?: ValorDeFlag; minimo?: number; maximo?: number };
  semFlag?: string;
  relacao?: { npc: string; minimo?: number; maximo?: number };
  /** Diferença entre duas flags numéricas (sem valor = 0): a regra do Conselho, H − C ≥ 2 (`SISTEMAS.md` 3.1). */
  diferenca?: { de: string; menos: string; minimo?: number; maximo?: number };
  rota?: Rota;
  capitulo?: { minimo?: number; maximo?: number };
  vivo?: string;
  morto?: string;
  /** A cena já foi concluída. */
  vista?: string;
  naoVista?: string;
  ou?: Condicao[];
}

export interface OpcaoDeEscolha {
  id: string;
  texto: string;
  /** Some da tela quando não atende. Toda escolha precisa de ao menos uma opção sem condição. */
  condicao?: Condicao;
  efeitos?: Efeito[];
  /** Rótulo para onde vai; sem ele, segue para a tela seguinte. */
  ir?: string;
  /**
   * Aparece acinzentada, com a razão, quando a condição não atende (os finais trancados da dobradiça 5, SISTEMAS.md
   * 4.1). Diferente de `condicao`, que esconde a opção. Se todas as opções podem trancar, a cena precisa de uma rede de
   * segurança antes da escolha (no Cap. XIV, `final_por_omissao` abre o Poder), e um teste deve cobri-la.
   */
  trancada?: { condicao: Condicao; razao: string };
  /** O eixo da tendência desta opção: entre as abertas, a de maior tendência vem destacada. */
  eixo?: Eixo;
}

/** Um objeto ou detalhe que o jogador examina dentro da cena (o "point-and-click" da cena). */
export interface PontoDeInvestigacao {
  id: string;
  rotulo: string;
  /** Posição sobre a ilustração da cena, em % (0 a 100). */
  x: number;
  y: number;
  texto: string;
  efeitos?: Efeito[];
}

export type TelaDaCena = { rotulo?: string } & (
  | { tipo: 'narracao'; texto: string }
  | { tipo: 'fala'; quem: string; texto: string }
  | { tipo: 'escolha'; id: string; pergunta?: string; importante?: boolean; opcoes: OpcaoDeEscolha[] }
  | { tipo: 'investigar'; id: string; texto: string; pontos: PontoDeInvestigacao[]; minimo: number }
  | { tipo: 'ramo'; casos: { condicao: Condicao; ir: string }[]; senao?: string }
  | { tipo: 'efeito'; efeitos: Efeito[] }
  /**
   * Uma luta na arena (com replay, como na Caçada): a cena pausa, o servidor resolve o combate com o personagem real
   * contra o inimigo (`INIMIGOS_DA_HISTORIA`) e a tela toca a luta. O resultado não muda o caminho da cena: o texto
   * seguinte vale para a vitória e para a derrota.
   */
  | { tipo: 'luta'; id: string; inimigo: string; texto: string }
  | { tipo: 'ir'; ir: string }
  | { tipo: 'fim' }
);

export interface CenaDaHistoria {
  id: string;
  titulo: string;
  capitulo: number;
  /** Ponto de interesse (dentro de uma localidade) que abre a cena. */
  ponto: string;
  /** Quando a cena fica disponível (além de ainda não ter sido vista). */
  condicao?: Condicao;
  /** Cena da linha principal: marca o objetivo no mapa. */
  principal?: boolean;
  /** Fundo da cena: id em `FUNDOS_DA_HISTORIA` (arte provisória). */
  fundo: string;
  telas: TelaDaCena[];
}

export type TipoDeLocalidade = 'estacao' | 'acampamento' | 'floresta' | 'vila' | 'cidade' | 'ruina' | 'caverna' | 'pantano' | 'estrada';

export interface PontoDeInteresse {
  id: string;
  rotulo: string;
  tipo: 'pessoa' | 'objeto' | 'porta' | 'lugar';
  /** Posição na ilustração da localidade, em %. */
  x: number;
  y: number;
  /** Texto curto quando não há cena disponível ali (observar o lugar). */
  observacao?: string;
  /** O ponto só aparece quando atende. */
  condicao?: Condicao;
}

export interface Localidade {
  id: string;
  regiao: string;
  nome: string;
  tipo: TipoDeLocalidade;
  descricao: string;
  /** Posição no mapa da região, em %. */
  x: number;
  y: number;
  fundo: string;
  /** Aparece no mapa (trancada) quando atende `visivel`; abre quando atende `aberta`. Sem condição = sempre. */
  visivel?: Condicao;
  aberta?: Condicao;
  /** Por que está trancada (texto ao tocar). */
  trancada?: string;
  pontos: PontoDeInteresse[];
}

export interface RegiaoDoContinente {
  id: string;
  nome: string;
  governo: string;
  descricao: string;
  aberta?: Condicao;
  trancada?: string;
}

export interface CapituloDaHistoria {
  n: number;
  ato: string;
  titulo: string;
  resumo: string;
}

export interface NpcDaHistoria {
  id: string;
  nome: string;
  /** Valor inicial da relação (0 a 50), de `SISTEMAS.md` 1.1. */
  inicial: number;
  /** Âncora: não morre por efeito (o Guardião, os governantes). */
  ancora?: boolean;
  /** Como chama o Guardião por padrão (D1); sem isso, "Você". */
  apelido?: string;
  /** Cor do retrato provisório. */
  cor: string;
}

export interface DefinicaoDeFlag {
  id: string;
  tipo: 'B' | 'N' | 'E';
  capitulo: number;
  valores?: readonly string[];
  maximo?: number;
}
