import { CENAS_DA_HISTORIA, LOCALIDADES_DA_HISTORIA_MAP, LOCALIDADE_DO_PONTO, MISSOES_SECUNDARIAS, type CategoriaDeMissao, type MissaoSecundaria } from '@/rules/historia';
import { avaliarCondicao, type EstadoDaHistoria } from './estado';

/**
 * As missões secundárias no motor (SECUNDARIAS_PLANO.md 3.2, 3.4 e 3.8). Uma missão está aberta dentro da janela de
 * capítulos e com o acesso valendo; quando a janela fecha (ou o acesso cai, como numa morte), ela se perde, e o Diário
 * mostra "a situação mudou" sem dizer o que se perdeu. Funções puras.
 */

export type SituacaoDaMissao = 'disponivel' | 'andamento' | 'concluida' | 'perdida';

export function missaoConcluida(m: MissaoSecundaria, estado: EstadoDaHistoria): boolean {
  return estado.vistas.includes(m.conclusao);
}

function missaoComecada(m: MissaoSecundaria, estado: EstadoDaHistoria): boolean {
  return CENAS_DA_HISTORIA.some((c) => c.missao === m.id && estado.vistas.includes(c.id));
}

/** Dentro da janela e com o acesso valendo (concluída ou não). */
function dentroDaJanela(m: MissaoSecundaria, estado: EstadoDaHistoria): boolean {
  return estado.capitulo >= m.abre && estado.capitulo <= m.ate && avaliarCondicao(m.condicao, estado);
}

/** A missão aceita cenas agora: na janela, com acesso e ainda não concluída. */
export function missaoAberta(m: MissaoSecundaria, estado: EstadoDaHistoria): boolean {
  return dentroDaJanela(m, estado) && !missaoConcluida(m, estado);
}

/**
 * Onde a missão está para o Diário, ou `undefined` se ela não aparece (ainda não abriu, ou é de outra rota). Perdida:
 * começou e o acesso caiu, ou passou o último capítulo da janela sem ser concluída (se o acesso vale, o jogador a teve).
 */
export function situacaoDaMissao(m: MissaoSecundaria, estado: EstadoDaHistoria): SituacaoDaMissao | undefined {
  if (missaoConcluida(m, estado)) return 'concluida';
  const comecada = missaoComecada(m, estado);
  if (dentroDaJanela(m, estado)) return comecada ? 'andamento' : 'disponivel';
  if (estado.capitulo > m.ate && (comecada || avaliarCondicao(m.condicao, estado))) return 'perdida';
  if (comecada) return 'perdida';
  return undefined;
}

export interface EntradaDoDiario {
  id: string;
  codigo: string;
  titulo: string;
  categoria: CategoriaDeMissao;
  situacao: SituacaoDaMissao;
  texto: string;
  /** A localidade da próxima cena (para disponível e em andamento). */
  onde?: string;
  /** Último capítulo da janela, sem dizer o que se perde (3.2). */
  aviso?: string;
}

const ORDEM: Record<SituacaoDaMissao, number> = { andamento: 0, disponivel: 1, perdida: 2, concluida: 3 };

export const AVISO_DO_DIARIO = { tempo: 'O tempo está acabando.', mudou: 'A situação mudou.' } as const;

/** As entradas do Diário: primeiro as em andamento, depois as disponíveis, as perdidas e as concluídas. */
export function diarioDaHistoria(estado: EstadoDaHistoria, cenaDisponivel: (cenaId: string) => boolean): EntradaDoDiario[] {
  const entradas: EntradaDoDiario[] = [];
  for (const m of MISSOES_SECUNDARIAS) {
    const situacao = situacaoDaMissao(m, estado);
    if (!situacao) continue;
    const proxima = situacao === 'disponivel' || situacao === 'andamento' ? CENAS_DA_HISTORIA.find((c) => c.missao === m.id && cenaDisponivel(c.id)) : undefined;
    const local = proxima ? LOCALIDADES_DA_HISTORIA_MAP[LOCALIDADE_DO_PONTO[proxima.ponto]] : undefined;
    entradas.push({
      id: m.id,
      codigo: m.codigo,
      titulo: m.titulo,
      categoria: m.categoria,
      situacao,
      texto: m.gancho,
      ...(local ? { onde: local.nome } : {}),
      ...(situacao === 'perdida' ? { aviso: AVISO_DO_DIARIO.mudou } : (situacao === 'disponivel' || situacao === 'andamento') && estado.capitulo === m.ate ? { aviso: AVISO_DO_DIARIO.tempo } : {}),
    });
  }
  return entradas.sort((a, b) => ORDEM[a.situacao] - ORDEM[b.situacao]);
}
