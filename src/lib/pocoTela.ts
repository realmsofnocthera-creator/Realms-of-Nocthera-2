import { COR_DO_MELHOR_BONUS } from '@/lib/gemasBonus';
import { NOMES_DOS_ELEMENTOS, iconeDeElemento } from '@/assets/elementos';
import { hpMaxComCartas, rodadasDoOrcamento } from '@/game/poco';
import { CARTAS_DO_POCO_MAP, CARTAS_MAXIMAS, type IdDaCartaDoPoco } from '@/rules/poco';
import { NOMES_DAS_RARIDADES_DE_GEMA } from '@/rules/gemas';
import { RARIDADES_DA_RUNA, type RaridadeDaRuna } from '@/rules/runas';
import { TEXTOS_DO_POCO as T } from '@/rules/textosDoPoco';
import type { RespostaDoPoco } from '@/server/poco';

/** O que a tela do Poço mostra, já pronto (a tela só desenha). */

export interface ModificadorNaTela {
  elemento: string;
  nome: string;
  icone: string;
  percentual: number;
  texto: string;
}

export interface CartaNaTela {
  id: IdDaCartaDoPoco;
  nome: string;
  descricao: string;
  /** Quantas vezes a carta foi escolhida (as cartas acumulam). */
  quantidade: number;
}

export interface FaixaNaTela {
  id: string;
  nome: string;
  sorteios: number;
  sorteiosTexto: string;
  chances: { raridade: RaridadeDaRuna; nome: string; cor: string; percentual: number; texto: string }[];
  /** É a faixa da posição do jogador hoje. */
  minha: boolean;
}

export interface CorridaNaTela {
  fase: 'luta' | 'carta' | 'fim';
  inimigos: number;
  rodadasUsadas: number;
  orcamento: number;
  hp: number;
  hpMax: number;
  hpPercentual: number;
  cartas: CartaNaTela[];
  totalDeCartas: number;
  cartasCheias: boolean;
  oferta: CartaNaTela[];
  motivo?: 'derrota' | 'rodadas' | 'desistiu';
  /** Quantas rodadas durou a luta que encerrou a corrida (BUG-POCO-01). */
  rodadasDaUltimaLuta?: number;
  proximo?: { id: string; nome: string; numero: number };
}

export interface PocoNaTela {
  dia: string;
  bonus: ModificadorNaTela;
  onus: ModificadorNaTela;
  corrida: CorridaNaTela | null;
  melhor: { inimigos: number; rodadas: number } | null;
  corridasHoje: number;
  minhaPosicao: number | null;
  ranking: { posicao: number; nome: string; inimigos: number; rodadas: number; meu: boolean }[];
  faixas: FaixaNaTela[];
}

const percentualTexto = (v: number) => String(Math.round(v * 10) / 10).replace('.', ',');

function modificador(m: { elemento: keyof typeof NOMES_DOS_ELEMENTOS; percentual: number }, bonus: boolean): ModificadorNaTela {
  const nome = NOMES_DOS_ELEMENTOS[m.elemento];
  return { elemento: m.elemento, nome, icone: iconeDeElemento(m.elemento), percentual: m.percentual, texto: bonus ? T.bonusTexto(m.percentual, nome) : T.onusTexto(m.percentual, nome) };
}

function carta(id: IdDaCartaDoPoco, quantidade = 1): CartaNaTela {
  const c = CARTAS_DO_POCO_MAP[id];
  return { id, nome: c?.nome ?? id, descricao: c?.descricao ?? '', quantidade };
}

/** As cartas escolhidas, agrupadas (a ordem é a da primeira vez que saíram). */
export function agruparCartas(ids: readonly IdDaCartaDoPoco[]): CartaNaTela[] {
  const cont = new Map<IdDaCartaDoPoco, number>();
  for (const id of ids) cont.set(id, (cont.get(id) ?? 0) + 1);
  return [...cont.entries()].map(([id, q]) => carta(id, q));
}

/** Quanto falta para o dia fechar, em texto curto ("7h 12min", "12min", "menos de 1min"). */
export function tempoParaFechar(fechaEm: string, agora: number): string {
  const ms = Date.parse(fechaEm) - agora;
  if (!Number.isFinite(ms) || ms <= 0) return T.fechando;
  const min = Math.floor(ms / 60_000);
  if (min < 1) return 'menos de 1min';
  const h = Math.floor(min / 60);
  return h > 0 ? `${h}h ${String(min % 60).padStart(2, '0')}min` : `${min}min`;
}

export function pocoNaTela(r: RespostaDoPoco, meuNome: string): PocoNaTela {
  const c = r.corrida;
  const classificacao = r.classificacao;
  const minhaPosicao = classificacao?.minhaPosicao ?? null;
  const faixaMinha = minhaPosicao === null ? 'participou' : minhaPosicao === 1 ? 'primeiro' : minhaPosicao === 2 ? 'segundo' : minhaPosicao === 3 ? 'terceiro' : minhaPosicao <= 10 ? 'top10' : minhaPosicao <= 50 ? 'top50' : minhaPosicao <= 100 ? 'top100' : 'participou';
  const hpMax = c ? hpMaxComCartas(c.hpMaxBase, c.cartas) : 0;
  return {
    dia: r.dia,
    bonus: modificador(r.modificadores.bonus, true),
    onus: modificador(r.modificadores.onus, false),
    corrida: c
      ? {
          fase: c.fase,
          inimigos: c.inimigos,
          rodadasUsadas: c.rodadasUsadas,
          orcamento: rodadasDoOrcamento(c.cartas),
          hp: c.hp,
          hpMax,
          hpPercentual: hpMax > 0 ? Math.max(0, Math.min(100, Math.round((c.hp / hpMax) * 100))) : 0,
          cartas: agruparCartas(c.cartas),
          totalDeCartas: c.cartas.length,
          cartasCheias: c.cartas.length >= CARTAS_MAXIMAS,
          oferta: c.oferta.map((id) => carta(id)),
          ...(c.motivo ? { motivo: c.motivo } : {}),
          ...(c.rodadasDaUltimaLuta ? { rodadasDaUltimaLuta: c.rodadasDaUltimaLuta } : {}),
          ...(r.proximoInimigo ? { proximo: { id: r.proximoInimigo.id, nome: r.proximoInimigo.nome, numero: c.inimigos + 1 } } : {}),
        }
      : null,
    melhor: r.melhorDoDia ? { inimigos: r.melhorDoDia.inimigos, rodadas: r.melhorDoDia.rodadas } : null,
    corridasHoje: r.corridasHoje,
    minhaPosicao,
    ranking: (classificacao?.ranking ?? []).map((e) => ({ ...e, meu: e.nome === meuNome })),
    faixas: (classificacao?.faixas ?? []).map((f) => ({
      id: f.id,
      nome: f.nome,
      sorteios: f.sorteios,
      sorteiosTexto: T.sorteios(f.sorteios),
      chances: RARIDADES_DA_RUNA.filter((rar) => (f.chances[rar] ?? 0) > 0).map((rar) => ({ raridade: rar, nome: NOMES_DAS_RARIDADES_DE_GEMA[rar], cor: COR_DO_MELHOR_BONUS[rar], percentual: f.chances[rar]!, texto: `${percentualTexto(f.chances[rar]!)}%` })),
      minha: f.id === faixaMinha,
    })),
  };
}
