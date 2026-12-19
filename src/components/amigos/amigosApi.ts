import type { EstadoDosAmigos } from '@/rules/amigos';

export interface ResultadoDaBusca {
  nome: string;
  avatarId: string;
  classeId: string;
  racaId: string;
  nivel: number;
}

export interface PerfilPublico {
  nome: string;
  raca: string;
  classe: string;
  nivel: number;
  poderTotal: number;
  sobre: string;
}

export type AcaoNaTela = 'pedir' | 'aceitar' | 'recusar' | 'cancelar' | 'remover' | 'receberPedidos';

/** O que a tela dos Amigos pede ao servidor. A tela recebe isto por parâmetro, para a prévia usar dados de mentira. */
export interface AmigosApi {
  carregar(): Promise<EstadoDosAmigos>;
  agir(acao: AcaoNaTela, dados: { nome?: string; ativo?: boolean }): Promise<{ mensagem: string; estado: EstadoDosAmigos }>;
  buscar(texto: string): Promise<ResultadoDaBusca[]>;
  perfil(nome: string): Promise<PerfilPublico>;
  /** Chama um amigo para a guilda ou para o Teste de Equipe (os convites de sempre; o servidor confere quem pode). */
  chamar(para: 'guilda' | 'party', nome: string): Promise<string>;
}

async function pedir<T>(tokenFresco: () => Promise<string | null>, url: string, corpo?: unknown): Promise<T> {
  const token = await tokenFresco();
  const res = await fetch(url, {
    method: corpo === undefined ? 'GET' : 'POST',
    headers: { Authorization: `Bearer ${token ?? ''}`, ...(corpo === undefined ? {} : { 'Content-Type': 'application/json' }) },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  const json = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(json.error ?? 'Não foi possível agora. Tente de novo.');
  return json;
}

export function amigosApiDoServidor(tokenFresco: () => Promise<string | null>): AmigosApi {
  return {
    carregar: () => pedir<EstadoDosAmigos>(tokenFresco, '/api/amigos'),
    agir: (acao, dados) => pedir(tokenFresco, '/api/amigos', { acao, ...dados }),
    buscar: async (texto) => (await pedir<{ resultados: ResultadoDaBusca[] }>(tokenFresco, `/api/jogadores/buscar?q=${encodeURIComponent(texto)}`)).resultados,
    perfil: async (nome) => (await pedir<{ profile: PerfilPublico }>(tokenFresco, `/api/character/public/${encodeURIComponent(nome)}`)).profile,
    chamar: async (para, nome) => (await pedir<{ mensagem: string }>(tokenFresco, para === 'guilda' ? '/api/guilda' : '/api/teste-equipe', { acao: 'convidar', nome })).mensagem,
  };
}
