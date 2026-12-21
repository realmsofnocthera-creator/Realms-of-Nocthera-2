import { presenteDoDocumento, presenteVazio, type PresenteDoCorreio } from '@/rules/correio';

/**
 * Códigos de presente (16/12/2026, proposta a confirmar): o jogador digita o código em Configurações e o presente
 * chega pelo Correio. O Mestre cria os códigos no painel. Cada jogador usa um código uma vez só; o código tem um
 * limite de usos (sempre) e pode ter validade. Nada de regra de jogo na tela: o servidor decide tudo.
 */

export const CODIGO_MINIMO = 4;
export const CODIGO_MAXIMO = 24;
export const USOS_MAXIMOS_DO_CODIGO = 5000;
/** Quantos códigos o painel lista de uma vez. */
export const CODIGOS_LISTADOS = 100;

export interface CodigoDePresente {
  /** O código, já normalizado (maiúsculas, sem espaços). É o id do documento. */
  codigo: string;
  /** O título e o texto da mensagem que chega ao Correio. */
  titulo: string;
  texto: string;
  presente: PresenteDoCorreio;
  usosMaximos: number;
  usos: number;
  /** Os jogadores que já usaram (cada um só uma vez). */
  usadoPor: string[];
  /** ISO. Sem data = não vence. */
  expiraEm?: string;
  ativo: boolean;
  criadoEm: string;
  criadoPor: string;
}

/** O que o jogador digitou, sem espaços e em maiúsculas; letras, números e hífen. Devolve '' se não for um código possível. */
export function normalizarCodigo(bruto: unknown): string {
  if (typeof bruto !== 'string') return '';
  const c = bruto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '').toUpperCase();
  return c.length >= CODIGO_MINIMO && c.length <= CODIGO_MAXIMO && /^[A-Z0-9-]+$/.test(c) ? c : '';
}

export type SituacaoDoCodigo = 'ok' | 'inexistente' | 'desativado' | 'vencido' | 'esgotado' | 'ja-usado';

/** A situação de um código para um jogador. As mensagens para o jogador não distinguem inexistente, desativado e vencido. */
export function situacaoDoCodigo(c: CodigoDePresente | null, uid: string, agora: Date): SituacaoDoCodigo {
  if (!c) return 'inexistente';
  if (!c.ativo) return 'desativado';
  if (c.expiraEm && new Date(c.expiraEm).getTime() <= agora.getTime()) return 'vencido';
  if (c.usadoPor.includes(uid)) return 'ja-usado';
  if (c.usos >= c.usosMaximos) return 'esgotado';
  return 'ok';
}

function texto(v: unknown): string {
  return typeof v === 'string' ? v : '';
}

/** Lê o documento do Firestore (nulo se estiver quebrado). */
export function codigoDoDocumento(bruto: unknown): CodigoDePresente | null {
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return null;
  const o = bruto as Record<string, unknown>;
  const codigo = normalizarCodigo(o.codigo);
  const presente = presenteDoDocumento(o.presente);
  if (!codigo || !presente || presenteVazio(presente)) return null;
  const usadoPor = Array.isArray(o.usadoPor) ? o.usadoPor.filter((u): u is string => typeof u === 'string') : [];
  const usosMaximos = typeof o.usosMaximos === 'number' && Number.isInteger(o.usosMaximos) && o.usosMaximos > 0 ? Math.min(o.usosMaximos, USOS_MAXIMOS_DO_CODIGO) : 1;
  return {
    codigo,
    titulo: texto(o.titulo),
    texto: texto(o.texto),
    presente,
    usosMaximos,
    usos: typeof o.usos === 'number' && Number.isInteger(o.usos) && o.usos >= 0 ? o.usos : usadoPor.length,
    usadoPor,
    ...(typeof o.expiraEm === 'string' && o.expiraEm ? { expiraEm: o.expiraEm } : {}),
    ativo: o.ativo !== false,
    criadoEm: texto(o.criadoEm),
    criadoPor: texto(o.criadoPor),
  };
}

/**
 * Os códigos que já nascem com o jogo (19/12/2026, pedido do Yuri): o Mestre não precisa cadastrar. O servidor cria o documento no primeiro
 * resgate; a partir daí o painel do Mestre vê, conta os usos e pode desligar o código como qualquer outro. Nomes, textos e quantidades:
 * proposta, a confirmar.
 */
export const CODIGOS_FIXOS: readonly Omit<CodigoDePresente, 'usos' | 'usadoPor' | 'ativo' | 'criadoEm' | 'criadoPor'>[] = [
  {
    codigo: 'BETATESTERS',
    titulo: 'Recompensa dos Beta Testers',
    texto: 'Obrigado por testar Realms of Nocthera antes de todo mundo. Aqui está o seu presente: 100 Diamantes, o título Beta Tester e a skin Carrasco Costurado.',
    presente: { diamantes: 100, titulos: ['beta-tester'], cosmeticos: ['skin-beta-carrasco'] },
    usosMaximos: USOS_MAXIMOS_DO_CODIGO,
  },
  {
    // Pedido do Yuri em 21/12/2026: um código de uso único com o conjunto Mítico completo do Oryndrak (9★) em status máximo.
    // 5 peças de armadura (30 a 45 pontos no sorteio normal; aqui 45, nível 30 de XP) e a arma Mítica Céu Despedaçado (katana, 150 pontos, +20 de Customização).
    codigo: 'ORYNDRAK-86785399',
    titulo: 'Conjunto Mítico do Oryndrak',
    texto: 'Um presente do Yuri: o conjunto Mítico completo do Oryndrak (5 peças de armadura e a arma Céu Despedaçado), com os melhores status possíveis.',
    presente: {
      armaduras: (['elmo', 'peitoral', 'luvas', 'perneiras', 'botas'] as const).map((espaco) => ({
        id: `cod-oryndrak-${espaco}`, pecaId: `oryndrak-mitico-${espaco}`, atributo: 'vigor' as const, pontos: 45, reforjas: 0, xp: 10000, criadaEm: '2026-12-21T12:00:00.000Z',
      })),
      armas: [{ id: 'cod-oryndrak-arma', baseId: 'ceu-despedacado', categoria: 'katana' as const, atributo: 'agilidade' as const, pontos: 150, reforjas: 0, customizacao: { dano: 10, atributo: 10 }, criadaEm: '2026-12-21T12:00:00.000Z' }],
    },
    usosMaximos: 1,
  },
];

/** O código fixo com esse nome (já normalizado), pronto para gravar no primeiro resgate. */
export function codigoFixo(codigo: string, agora: Date): CodigoDePresente | null {
  const f = CODIGOS_FIXOS.find((c) => c.codigo === codigo);
  return f ? { ...f, usos: 0, usadoPor: [], ativo: true, criadoEm: agora.toISOString(), criadoPor: 'jogo' } : null;
}
