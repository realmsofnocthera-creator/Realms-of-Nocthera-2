import { CLASSES } from '@/rules/classes';
import { SUBCLASSES } from '@/rules/subclasses';
import { RARIDADES_DE_GEMA, type RaridadeDeGema } from '@/rules/gemas';

/**
 * Runas de Habilidade (Grau II). Decidido pelo Yuri em 06/12/2026: **2 runas por habilidade** (Ataque Básico, Especial e Ultimate),
 * **para cada classe e cada subclasse** (6 + 12 = 18 donos × 3 habilidades × 2 = 108 runas), com raridade de Comum a Divino (as mesmas
 * das gemas). Vêm das caixas do ranking do Poço sem Fundo; o jogador equipa 1 por habilidade.
 *
 * Os 24 efeitos abaixo vêm do banco de ideias de `GRAU_2_MODOS_E_MECANICAS.md` (seção 5). **Os números por raridade, os nomes e a
 * distribuição dos efeitos entre as classes são proposta do Claude, a confirmar; os textos são do Yuri.** As runas ainda não
 * mexem no combate (o gancho no motor é o lote D6).
 */

export type EspacoDaRuna = 'basico' | 'especial' | 'ultimate';
export const ESPACOS_DA_RUNA: readonly EspacoDaRuna[] = ['basico', 'especial', 'ultimate'];
export const NOME_DO_ESPACO: Readonly<Record<EspacoDaRuna, string>> = { basico: 'Ataque Básico', especial: 'Habilidade Especial', ultimate: 'Ultimate' };

export const RARIDADES_DA_RUNA = RARIDADES_DE_GEMA;
export type RaridadeDaRuna = RaridadeDeGema;

export interface EfeitoDeRuna {
  id: string;
  espaco: EspacoDaRuna;
  nome: string;
  /** O texto com `{v}` no lugar do valor da raridade. */
  texto: string;
  /** O custo fixo da runa (não muda com a raridade), mostrado à parte. */
  custo?: string;
  /** O valor do efeito em cada raridade, de Comum a Divino. */
  valores: readonly [number, number, number, number, number, number, number];
}

const e = (id: string, espaco: EspacoDaRuna, nome: string, texto: string, valores: EfeitoDeRuna['valores'], custo?: string): EfeitoDeRuna => ({ id, espaco, nome, texto, valores, ...(custo ? { custo } : {}) });

export const EFEITOS_DE_RUNA: readonly EfeitoDeRuna[] = [
  // Ataque Básico
  e('sede', 'basico', 'Sede', 'O golpe cura {v}% do dano causado.', [1, 2, 3, 4, 5, 6, 8], '−8% de dano'),
  e('impeto', 'basico', 'Ímpeto', '+{v}% de dano a cada golpe seguido sem ser atingido (até 5 vezes).', [1, 1.5, 2, 2.5, 3, 3.5, 4]),
  e('perfurante', 'basico', 'Perfurante', 'Ignora {v}% da defesa do alvo.', [4, 5, 6, 7, 8, 10, 12], '−5% de dano'),
  e('elemental', 'basico', 'Elemental', 'O golpe ganha o elemento que você escolher e causa +{v}% de dano elemental.', [8, 10, 12, 15, 18, 21, 25], '−10% de dano base'),
  e('contagio', 'basico', 'Contágio', '{v}% de chance de aplicar Sangramento, Veneno ou Queimadura.', [4, 5, 6, 8, 10, 12, 15]),
  e('escudo', 'basico', 'Escudo', 'Todo 4º golpe dá Sobreescudo de {v}% do HP.', [1, 1.5, 2, 3, 4, 5, 6]),
  e('executor', 'basico', 'Executor', '+{v}% de dano se o alvo estiver abaixo de 30% de HP.', [6, 8, 10, 12, 15, 18, 22], '−5% de dano acima de 70%'),
  e('ritmo', 'basico', 'Ritmo', '+{v}% de Agilidade.', [2, 3, 4, 5, 6, 8, 10]),
  // Habilidade Especial
  e('curto-e', 'especial', 'Gatilho Curto', 'A Especial dispara no 2º ataque básico, em vez do 3º.', [40, 35, 30, 25, 20, 15, 10], '−{v}% de dano da Especial'),
  e('longo-e', 'especial', 'Gatilho Longo', 'A Especial dispara no 4º ataque básico e causa +{v}% de dano.', [15, 20, 25, 30, 35, 45, 55]),
  e('eco', 'especial', 'Eco', 'A Especial se repete com {v}% do dano.', [20, 25, 30, 35, 40, 50, 60]),
  e('corte', 'especial', 'Corte Profundo', 'A Especial tem {v}% de chance de aplicar Sangramento.', [30, 40, 50, 60, 70, 80, 100]),
  e('barreira', 'especial', 'Barreira', 'A Especial dá Sobreescudo de {v}% do HP.', [3, 4, 5, 6, 8, 10, 12]),
  e('purga', 'especial', 'Purga', 'A Especial tem {v}% de chance de remover 1 efeito negativo.', [30, 40, 50, 60, 75, 90, 100]),
  e('fenda', 'especial', 'Fenda', 'A Especial ignora {v}% da defesa do alvo.', [6, 8, 10, 12, 15, 18, 22], '−10% de dano da Especial'),
  e('reverb', 'especial', 'Reverberação', 'Cada Especial tem {v}% de chance de adiantar em 1 o contador da Ultimate.', [30, 40, 50, 60, 70, 85, 100]),
  // Ultimate
  e('curto-u', 'ultimate', 'Gatilho Curto', 'A Ultimate dispara no 6º ataque, em vez do 7º.', [30, 25, 20, 15, 12, 8, 5], '−{v}% de dano da Ultimate'),
  e('longo-u', 'ultimate', 'Gatilho Longo', 'A Ultimate dispara no 8º ataque e causa +{v}% de dano.', [10, 15, 20, 25, 30, 38, 50]),
  e('renasc', 'ultimate', 'Renascimento', 'Ao usar a Ultimate, cura {v}% do HP máximo.', [3, 4, 5, 6, 8, 10, 13]),
  e('quebra', 'ultimate', 'Quebra-escudo', 'A Ultimate remove 50% do Sobreescudo do alvo e causa +{v}% de dano contra ele.', [10, 15, 20, 30, 40, 50, 60]),
  e('grito', 'ultimate', 'Grito', 'A Ultimate enfraquece o alvo por 3 rodadas: −{v}% do dano dele.', [4, 6, 8, 10, 12, 15, 20]),
  e('vontade', 'ultimate', 'Última Vontade', '+{v}% de dano na Ultimate usada com HP abaixo de 30%.', [15, 20, 25, 30, 40, 50, 70]),
  e('aniquilar', 'ultimate', 'Aniquilar', 'A Ultimate causa +{v}% de dano.', [5, 7, 10, 13, 16, 20, 25], '−8% de mitigação por 2 rodadas'),
  e('tempestade', 'ultimate', 'Tempestade', 'A Ultimate causa +{v}% do dano em dano do seu elemento.', [8, 10, 12, 15, 18, 22, 28]),
];
export const EFEITOS_DE_RUNA_MAP: Readonly<Record<string, EfeitoDeRuna>> = Object.fromEntries(EFEITOS_DE_RUNA.map((x) => [x.id, x]));

/** Quem tem as runas: uma classe ou uma subclasse. */
export interface DonoDeRuna {
  id: string;
  tipo: 'classe' | 'subclasse';
  nome: string;
  classeId: string;
}

/** Os 2 efeitos de cada habilidade de cada dono (proposta, a confirmar). */
const ESCOLHA: Readonly<Record<string, readonly [readonly [string, string], readonly [string, string], readonly [string, string]]>> = {
  // classes
  barbaro: [['sede', 'impeto'], ['longo-e', 'corte'], ['vontade', 'aniquilar']],
  cavaleiro: [['escudo', 'perfurante'], ['barreira', 'purga'], ['renasc', 'grito']],
  feiticeiro: [['elemental', 'ritmo'], ['eco', 'reverb'], ['tempestade', 'curto-u']],
  bandido: [['executor', 'ritmo'], ['corte', 'fenda'], ['quebra', 'aniquilar']],
  profeta: [['escudo', 'contagio'], ['purga', 'reverb'], ['renasc', 'tempestade']],
  samurai: [['executor', 'ritmo'], ['fenda', 'curto-e'], ['vontade', 'longo-u']],
  // subclasses
  berserker: [['impeto', 'executor'], ['curto-e', 'corte'], ['vontade', 'curto-u']],
  colosso: [['escudo', 'perfurante'], ['barreira', 'longo-e'], ['renasc', 'longo-u']],
  vanguarda: [['perfurante', 'contagio'], ['fenda', 'reverb'], ['quebra', 'grito']],
  bastiao: [['escudo', 'sede'], ['barreira', 'purga'], ['renasc', 'quebra']],
  arquimago: [['elemental', 'ritmo'], ['longo-e', 'eco'], ['tempestade', 'longo-u']],
  sabio_arcano: [['contagio', 'elemental'], ['purga', 'reverb'], ['grito', 'curto-u']],
  assassino: [['executor', 'perfurante'], ['fenda', 'corte'], ['quebra', 'vontade']],
  duelista: [['ritmo', 'impeto'], ['curto-e', 'eco'], ['curto-u', 'aniquilar']],
  sacerdote: [['sede', 'escudo'], ['barreira', 'purga'], ['renasc', 'vontade']],
  inquisidor: [['contagio', 'executor'], ['corte', 'fenda'], ['aniquilar', 'grito']],
  kensei: [['perfurante', 'executor'], ['longo-e', 'fenda'], ['longo-u', 'aniquilar']],
  ronin: [['impeto', 'ritmo'], ['eco', 'reverb'], ['curto-u', 'tempestade']],
};

export const DONOS_DE_RUNA: readonly DonoDeRuna[] = [
  ...CLASSES.map((c): DonoDeRuna => ({ id: c.id, tipo: 'classe', nome: c.nome, classeId: c.id })),
  ...SUBCLASSES.map((s): DonoDeRuna => ({ id: s.id, tipo: 'subclasse', nome: s.nome, classeId: s.classeId })),
];

export interface Runa {
  /** `<dono>:<espaço>:<efeito>`. */
  id: string;
  donoId: string;
  espaco: EspacoDaRuna;
  efeitoId: string;
  /** O nome provisório (o do efeito); o nome final é do Yuri. */
  nome: string;
  /** O nome da habilidade da classe a que a runa pertence. */
  habilidade: string;
}

const NOME_DA_HABILIDADE = (classeId: string, espaco: EspacoDaRuna): string => {
  const p = CLASSES.find((c) => c.id === classeId)!.progressao;
  return (espaco === 'basico' ? p.ataqueBasico : espaco === 'especial' ? p.habilidadeEspecial : p.ultimate).nome;
};

export const RUNAS: readonly Runa[] = DONOS_DE_RUNA.flatMap((d) =>
  ESPACOS_DA_RUNA.flatMap((espaco, i) =>
    ESCOLHA[d.id][i].map((efeitoId): Runa => ({ id: `${d.id}:${espaco}:${efeitoId}`, donoId: d.id, espaco, efeitoId, nome: EFEITOS_DE_RUNA_MAP[efeitoId].nome, habilidade: NOME_DA_HABILIDADE(d.classeId, espaco) }))
  )
);
export const RUNAS_MAP: Readonly<Record<string, Runa>> = Object.fromEntries(RUNAS.map((r) => [r.id, r]));

export const ehRaridadeDaRuna = (v: unknown): v is RaridadeDaRuna => typeof v === 'string' && (RARIDADES_DA_RUNA as readonly string[]).includes(v);

/** O texto da runa na raridade (com o valor no lugar de `{v}`). */
export function textoDaRuna(runa: Runa, raridade: RaridadeDaRuna): { efeito: string; custo?: string; valor: number } {
  const ef = EFEITOS_DE_RUNA_MAP[runa.efeitoId];
  const valor = ef.valores[RARIDADES_DA_RUNA.indexOf(raridade)];
  const fmt = (s: string) => s.replaceAll('{v}', String(valor).replace('.', ','));
  return { efeito: fmt(ef.texto), ...(ef.custo ? { custo: fmt(ef.custo) } : {}), valor };
}

/** Os donos cujas runas o personagem pode equipar: a classe e a subclasse atual. */
export const donosDoPersonagem = (classeId: string, subclasseId: string | null | undefined): string[] => [classeId, ...(subclasseId ? [subclasseId] : [])];

/** As runas que o personagem guarda e equipa. */
export interface RunasDoPersonagem {
  /** A melhor raridade de cada runa que já veio. */
  possuidas: Record<string, RaridadeDaRuna>;
  equipadas: Partial<Record<EspacoDaRuna, string>>;
}

export const MENSAGEM_DAS_RUNAS = {
  nivel: 'As Runas abrem no nível 31 (Grau II).',
  invalida: 'Runa inválida.',
  naoTem: 'Você não tem essa runa.',
  doutroDono: 'Essa runa é de outra classe ou subclasse.',
  espaco: 'Espaço de runa inválido.',
} as const;

/** Recebe uma runa: guarda a de maior raridade (repetida de raridade igual ou menor não muda nada) e diz se foi repetida. */
export function receberRuna(runas: RunasDoPersonagem | undefined, runaId: string, raridade: RaridadeDaRuna): { runas: RunasDoPersonagem; repetida: boolean } {
  const atual = runas ?? { possuidas: {}, equipadas: {} };
  const tem = atual.possuidas[runaId];
  if (tem && RARIDADES_DA_RUNA.indexOf(tem) >= RARIDADES_DA_RUNA.indexOf(raridade)) return { runas: atual, repetida: true };
  return { runas: { ...atual, possuidas: { ...atual.possuidas, [runaId]: raridade } }, repetida: !!tem };
}

/** Lê o campo `runas` do banco: só fica o que é runa de verdade, com raridade válida, e a equipada precisa estar entre as possuídas. */
export function runasDoDocumento(v: unknown): RunasDoPersonagem | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const bruto = v as { possuidas?: unknown; equipadas?: unknown };
  const possuidas: Record<string, RaridadeDaRuna> = {};
  if (bruto.possuidas && typeof bruto.possuidas === 'object') {
    for (const [id, r] of Object.entries(bruto.possuidas as Record<string, unknown>)) if (RUNAS_MAP[id] && ehRaridadeDaRuna(r)) possuidas[id] = r;
  }
  const equipadas: RunasDoPersonagem['equipadas'] = {};
  if (bruto.equipadas && typeof bruto.equipadas === 'object') {
    for (const espaco of ESPACOS_DA_RUNA) {
      const id = (bruto.equipadas as Record<string, unknown>)[espaco];
      if (typeof id === 'string' && possuidas[id] && RUNAS_MAP[id].espaco === espaco) equipadas[espaco] = id;
    }
  }
  return Object.keys(possuidas).length > 0 ? { possuidas, equipadas } : undefined;
}
