import { PREFIXO_DO_GANCHO_DA_ARVORE_NO_MOTOR } from '@/game/combate/arvoreCombate';
import { PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR } from '@/rules/gemas';
import {
  CAMINHOS_DA_ARVORE_MAP,
  CLASSES_COM_ARVORE_ABERTA,
  CUSTO_DE_REDISTRIBUIR_EM_DIAMANTES,
  FRACAO_DOS_ITENS_DEVOLVIDA,
  ID_DA_MOEDA,
  NIVEL_QUE_ABRE_A_ARVORE,
  caminhosDaClasse,
  custoDoProximoNo,
  pontosDaArvore,
  pontosParaAbrirALinha,
  valorDoBonusNoNo,
  type CaminhoDaArvore,
  type MoedaDaArvore,
  type NoDaArvore,
} from '@/rules/arvoreDosCaminhos';

/**
 * Árvore dos Caminhos do personagem (Grau II, Fase C2): as regras puras de abrir um nó e de refazer a Árvore.
 * Nada aqui mexe no banco: cada função recebe o estado e devolve o novo estado (ou o motivo de não poder), e o
 * `src/server/arvore.ts` faz a transação. Regras e números: `docs/ARVORE_DOS_CAMINHOS.md`.
 */

/** O que o personagem guarda: os nós abertos, na ordem em que foram abertos, e a opção escolhida em cada Escolha (0 ou 1). */
export interface ArvoreDoPersonagem {
  nos: string[];
  escolhas: Record<string, 0 | 1>;
}

export const ARVORE_VAZIA: ArvoreDoPersonagem = { nos: [], escolhas: {} };

export interface EstadoDaArvore {
  classeId: string;
  nivel: number;
  arvore: ArvoreDoPersonagem;
  /** Pontos que não vêm do nível (Torre Invertida: até 6). Não se perdem ao refazer a Árvore. */
  pontosExtras?: number;
  inventario: Readonly<Record<string, number>>;
  diamantes: number;
}

export type MotivoDaArvore =
  | 'nivelBaixo'
  | 'classeSemArvore'
  | 'noNaoEncontrado'
  | 'noJaAberto'
  | 'semPontos'
  | 'linhaFechada'
  | 'itensInsuficientes'
  | 'escolhaInvalida'
  | 'diamantesInsuficientes'
  | 'arvoreVazia';

export const MENSAGEM_DA_ARVORE: Readonly<Record<MotivoDaArvore, string>> = {
  nivelBaixo: `A Árvore dos Caminhos abre no nível ${NIVEL_QUE_ABRE_A_ARVORE}.`,
  classeSemArvore: 'A Árvore da sua classe ainda não está disponível.',
  noNaoEncontrado: 'Nó não encontrado.',
  noJaAberto: 'Este nó já está aberto.',
  semPontos: 'Você não tem pontos da Árvore sobrando.',
  linhaFechada: 'Gaste mais pontos neste Caminho para abrir esta linha.',
  itensInsuficientes: 'Itens do Labirinto insuficientes para este nó.',
  escolhaInvalida: 'Escolha uma das duas opções deste nó.',
  diamantesInsuficientes: 'Diamantes insuficientes',
  arvoreVazia: 'Sua Árvore não tem nós abertos.',
};

export type PlanoDaArvore<T> = ({ ok: true } & T) | { ok: false; motivo: MotivoDaArvore };
const falha = (motivo: MotivoDaArvore): { ok: false; motivo: MotivoDaArvore } => ({ ok: false, motivo });

const soma = (inv: Readonly<Record<string, number>>, id: string, delta: number): Record<string, number> => {
  const novo = { ...inv, [id]: (inv[id] ?? 0) + delta };
  if (novo[id] <= 0) delete novo[id];
  return novo;
};

/** Lê o que veio do banco (ou de um corpo de requisição), descartando o que não existe. */
export function normalizarArvore(bruto: unknown, classeId: string): ArvoreDoPersonagem {
  const b = (bruto ?? {}) as { nos?: unknown; escolhas?: unknown };
  const validos = new Set(caminhosDaClasse(classeId).flatMap((c) => c.nos.map((n) => n.id)));
  const nos = Array.isArray(b.nos) ? [...new Set(b.nos.filter((x): x is string => typeof x === 'string' && validos.has(x)))] : [];
  const escolhas: Record<string, 0 | 1> = {};
  if (b.escolhas && typeof b.escolhas === 'object')
    for (const [id, v] of Object.entries(b.escolhas as Record<string, unknown>)) if (nos.includes(id) && (v === 0 || v === 1)) escolhas[id] = v;
  return { nos, escolhas };
}

function acharNo(id: unknown): { caminho: CaminhoDaArvore; no: NoDaArvore } | null {
  if (typeof id !== 'string') return null;
  for (const caminho of Object.values(CAMINHOS_DA_ARVORE_MAP)) {
    const no = caminho.nos.find((n) => n.id === id);
    if (no) return { caminho, no };
  }
  return null;
}

/** Quantos pontos já foram gastos em cada Caminho. */
export function pontosGastosPorCaminho(arvore: ArvoreDoPersonagem): Record<string, number> {
  const r: Record<string, number> = {};
  for (const id of arvore.nos) {
    const achado = acharNo(id);
    if (achado) r[achado.caminho.id] = (r[achado.caminho.id] ?? 0) + 1;
  }
  return r;
}

export const pontosDisponiveis = (nivel: number, arvore: ArvoreDoPersonagem, pontosExtras = 0): number => Math.max(0, pontosDaArvore(nivel) + Math.max(0, Math.floor(pontosExtras)) - arvore.nos.length);

/** Quantos nós de uma moeda o Caminho já tem abertos (a posição na tabela de custos). */
function abertosDaMoeda(arvore: ArvoreDoPersonagem, caminhoId: string, moeda: MoedaDaArvore): number {
  let n = 0;
  for (const id of arvore.nos) {
    const achado = acharNo(id);
    if (achado && achado.caminho.id === caminhoId && achado.no.moeda === moeda) n++;
  }
  return n;
}

/** O custo em itens do próximo nó (para a tela mostrar e o servidor cobrar). */
export function custoDoNo(arvore: ArvoreDoPersonagem, caminhoId: string, no: NoDaArvore): { moeda: MoedaDaArvore; itemId: string; quantidade: number } {
  return { moeda: no.moeda, itemId: ID_DA_MOEDA[no.moeda], quantidade: custoDoProximoNo(no.moeda, abertosDaMoeda(arvore, caminhoId, no.moeda)) };
}

export interface ResultadoDeAbrirNo {
  arvore: ArvoreDoPersonagem;
  inventario: Record<string, number>;
  gasto: { itemId: string; quantidade: number };
}

/** Abrir um nó: 1 ponto + itens. A linha precisa estar aberta e a Escolha, decidida (opcao 0 ou 1). */
export function planejarAbrirNo(estado: EstadoDaArvore, pedido: { noId: unknown; opcao?: unknown }): PlanoDaArvore<ResultadoDeAbrirNo> {
  if (estado.nivel < NIVEL_QUE_ABRE_A_ARVORE) return falha('nivelBaixo');
  if (!CLASSES_COM_ARVORE_ABERTA.includes(estado.classeId) || caminhosDaClasse(estado.classeId).length === 0) return falha('classeSemArvore');
  const achado = acharNo(pedido.noId);
  if (!achado || achado.caminho.classeId !== estado.classeId) return falha('noNaoEncontrado');
  const { caminho, no } = achado;
  if (estado.arvore.nos.includes(no.id)) return falha('noJaAberto');
  if (pontosDisponiveis(estado.nivel, estado.arvore, estado.pontosExtras) < 1) return falha('semPontos');
  const gastosNoCaminho = pontosGastosPorCaminho(estado.arvore)[caminho.id] ?? 0;
  if (gastosNoCaminho < pontosParaAbrirALinha(no.linha)) return falha('linhaFechada');
  let opcao: 0 | 1 | undefined;
  if (no.tipo === 'escolha') {
    if (pedido.opcao !== 0 && pedido.opcao !== 1) return falha('escolhaInvalida');
    opcao = pedido.opcao;
  }
  const custo = custoDoNo(estado.arvore, caminho.id, no);
  if ((estado.inventario[custo.itemId] ?? 0) < custo.quantidade) return falha('itensInsuficientes');
  const arvore: ArvoreDoPersonagem = {
    nos: [...estado.arvore.nos, no.id],
    escolhas: opcao === undefined ? { ...estado.arvore.escolhas } : { ...estado.arvore.escolhas, [no.id]: opcao },
  };
  return { ok: true, arvore, inventario: soma(estado.inventario, custo.itemId, -custo.quantidade), gasto: { itemId: custo.itemId, quantidade: custo.quantidade } };
}

/** Os itens gastos até agora, por item (refaz a conta na ordem em que os nós foram abertos). */
export function itensGastosNaArvore(arvore: ArvoreDoPersonagem): Record<string, number> {
  const gastos: Record<string, number> = {};
  const parcial: ArvoreDoPersonagem = { nos: [], escolhas: {} };
  for (const id of arvore.nos) {
    const achado = acharNo(id);
    if (!achado) continue;
    const c = custoDoNo(parcial, achado.caminho.id, achado.no);
    gastos[c.itemId] = (gastos[c.itemId] ?? 0) + c.quantidade;
    parcial.nos.push(id);
  }
  return gastos;
}

export interface ResultadoDeRedistribuir {
  arvore: ArvoreDoPersonagem;
  inventario: Record<string, number>;
  diamantesGastos: number;
  devolvidos: Record<string, number>;
}

/** Refazer a Árvore: custa Diamantes, devolve todos os pontos e metade (arredondada para baixo) dos itens gastos. */
export function planejarRedistribuir(estado: EstadoDaArvore): PlanoDaArvore<ResultadoDeRedistribuir> {
  if (estado.arvore.nos.length === 0) return falha('arvoreVazia');
  if (estado.diamantes < CUSTO_DE_REDISTRIBUIR_EM_DIAMANTES) return falha('diamantesInsuficientes');
  const devolvidos: Record<string, number> = {};
  let inventario: Record<string, number> = { ...estado.inventario };
  for (const [itemId, q] of Object.entries(itensGastosNaArvore(estado.arvore))) {
    const volta = Math.floor(q * FRACAO_DOS_ITENS_DEVOLVIDA);
    if (volta > 0) {
      devolvidos[itemId] = volta;
      inventario = soma(inventario, itemId, volta);
    }
  }
  return { ok: true, arvore: { nos: [], escolhas: {} }, inventario, diamantesGastos: CUSTO_DE_REDISTRIBUIR_EM_DIAMANTES, devolvidos };
}

// ---------------------------------------------------------------------------------------------------------------------
// Efeitos no combate e no Poder

/**
 * Os bônus dos nós abertos, no formato do motor: `bonus:<id>` com a soma dos valores (os mesmos ids das gemas, então o combate
 * e o Poder já os entendem). Na Escolha vale só a opção escolhida. Os ganchos entram como `arvore:<gancho>` com o número do nó.
 */
/** Nós de gancho que são só um bônus de atributo: a Resistência Bárbara e a Graça Divina (+% de HP máximo), os Passos Rápidos e a Disciplina (+Agilidade). */
export const GANCHOS_QUE_VIRAM_BONUS: Readonly<Record<string, string>> = {
  'bar-resistencia-maior': 'hp-maximo-pct',
  'prof-graca-mais': 'hp-maximo-pct',
  'ban-passos-mais': 'agilidade-pontos',
  'sam-disciplina-mais': 'agilidade-pontos',
};

export function bonusDaArvore(bruto: unknown, classeId: string | undefined): Record<string, number> {
  if (!bruto || !classeId) return {};
  const arvore = normalizarArvore(bruto, classeId);
  const total: Record<string, number> = {};
  for (const id of arvore.nos) {
    const achado = acharNo(id);
    if (!achado) continue;
    const { no } = achado;
    const efeitos = no.tipo === 'escolha' ? [no.efeitos[arvore.escolhas[no.id] ?? 0]] : no.efeitos;
    for (const e of efeitos) {
      if (e.tipo === 'gancho' && GANCHOS_QUE_VIRAM_BONUS[e.gancho]) {
        // Passivas de atributo (HP máximo, Agilidade): entram como os bônus de gema, que a ficha e o Poder já somam
        const chave = PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR + GANCHOS_QUE_VIRAM_BONUS[e.gancho];
        total[chave] = Math.round(((total[chave] ?? 0) + (e.valor ?? 1)) * 10000) / 10000;
      } else if (e.tipo === 'gancho') {
        const chave = PREFIXO_DO_GANCHO_DA_ARVORE_NO_MOTOR + e.gancho;
        total[chave] = Math.round(((total[chave] ?? 0) + (e.valor ?? 1)) * 10000) / 10000;
      } else if (no.tipo === 'menor' || no.tipo === 'notavel' || no.tipo === 'escolha') {
        const chave = PREFIXO_DO_BONUS_DE_GEMA_NO_MOTOR + e.bonusId;
        total[chave] = Math.round(((total[chave] ?? 0) + valorDoBonusNoNo(e.bonusId, no.tipo)) * 10000) / 10000;
      }
    }
  }
  return total;
}
