import { cosmeticosDoDocumento, equipadosDoDocumento, possuidosDaConta } from '@/rules/cosmeticos';
import { AsyncLocalStorage } from 'node:async_hooks';
import { FieldPath, type DocumentData, type Firestore, type Transaction } from 'firebase-admin/firestore';
import { AVATARES_DISPONIVEIS, getAvatarById } from '@/rules/avatars';
import { entradaDaArenaDoDocumento, LUTAS_GUARDADAS, semanasNaArenaDoDocumento, type EntradaDaArena, type ModoDaArena, type ReplayDaArena } from '@/rules/arena';
import { bausDeEscolhaDoDocumento } from '@/rules/arenaRanqueada';
import { runasDoDocumento } from '@/rules/runas';
import { campeonatoDoDocumento, type CampeonatoDoDia } from '@/rules/campeonato';
import { bloqueadosDoDocumento, canalDoDocumento, type CanalDocumento } from '@/rules/chat';
import { comprasNaLojaDoDocumento } from '@/rules/loja';
import { comprasMensaisDoDocumento, pedidosDoDocumento } from '@/rules/compras';
import { passesDoDocumento } from '@/rules/passes';
import { normalizarHabilidadesEquipadas, ZEROS_ATRIBUTOS } from '@/game';
import { lerArmasPersonagem } from '@/game/forja';
import { lerArmadurasPersonagem } from '@/game/armaduraForja';
import { lerGemasPersonagem, lerLojaDeGemas, lerPityDeGemas } from '@/game/gemasPersonagem';
import { normalizarArvore } from '@/game/arvorePersonagem';
import { EQUIPAMENTO_VAZIO, lerEquipamentoPersonagem } from '@/game/equipamento';
import { EmblemaItem, lerEmblemasPersonagem } from '@/game/emblemas';
import { lerCartasPersonagem } from '@/rules/almas';
import type { Attributes } from '@/rules/attributes';
import type { CharacterDocument, TransactionDocument } from '@/server/characterService';
import { descreverErro, registrarLog } from '@/server/log';
import { fecharExtrato, tratarDivergencias } from '@/server/extrato';
import { historiaDoDocumento, type EstadoDaHistoria } from '@/game/historia/estado';
import { cadastrosDaRedeDoDocumento, observarJogadores, type CadastrosDaRede } from '@/server/integridade';
import { ehPapelMestre } from '@/rules/mestre';
import { ehTipoDeConteudo } from '@/rules/conteudo';
import type { ProgressoDaCampanha } from '@/game/campanha';
import { comprimirMapa, descomprimirMapa } from '@/rules/mapaComprimido';
import type { MissoesDoJogador } from '@/game/missoes';
import { chaveDeBusca, type CampoDoRanking, type CriterioDeRanking, type RankingGuardado, type ResumoDePersonagem } from '@/rules/social';
import { contratosDoDocumento } from '@/game/contratos';
import { entradaDoDocumento, participacoesDoDocumento, type EntradaDoChefeSemanal } from '@/rules/chefeSemanal';
import { chavesDoDocumento, partyDoDocumento, type PartyDocumento } from '@/rules/testeEquipe';
import { colecionaveisDoDocumento, contadorPorSeloDoDocumento } from '@/rules/colecionaveis';
import { expedicoesDoDocumento } from '@/rules/expedicao';
import { maestriasDoDocumento } from '@/rules/maestrias';
import { bestiarioDoDocumento } from '@/rules/bestiario';
import { conquistasDoDocumento, estatisticasDoDocumento, MAXIMO_DE_MONSTROS_DERROTADOS, monstrosDerrotadosDoDocumento, vocacoesDerrotadasDoDocumento } from '@/rules/conquistas';
import { ehMoldura } from '@/rules/molduras';
import { idempotenciaDoDocumento } from '@/rules/idempotencia';
import { resgatadosDoDocumento } from '@/rules/vipRecompensas';
import { ehTitulo, titulosDoDocumento } from '@/rules/titulos';
import { checkinDoDocumento, diarioDoDocumento } from '@/rules/diario';
import { revisaoDoDocumento, ritmoDoDocumento, type EntradaDeRevisao } from '@/rules/integridade';
import { anuncioDoDocumento, type AnuncioDoMercado } from '@/rules/mercado';
import { leilaoDoDocumento, type LeilaoDoDia } from '@/rules/leilao';
import { ELEMENTOS, type Elemento } from '@/rules/elements';
import { codigoDoDocumento, type CodigoDePresente } from '@/rules/codigosDePresente';
import { amigosDoDocumento, type AmigosDoJogador } from '@/rules/amigos';
import type { DocDeGuerra, FiltroDeGuerra } from '@/rules/guerraDeGuilda';
import { correioGeralDoDocumento, mensagemDoDocumento, mensagensDoDocumento, type MensagemGeral } from '@/rules/correio';
import { entradaDoPocoDoDocumento, participacoesDoPocoDoDocumento, type EntradaDoPoco } from '@/rules/pocoRanking';
import { entradaMundialDoDocumento, participacoesMundiaisDoDocumento, type EntradaDoChefeMundial } from '@/rules/chefeMundial';
import { bonusDeGuildaDoDocumento } from '@/rules/pesquisa';
import { chaveDoNomeDaGuilda, guildaDoDocumento, type GuildaDocumento } from '@/rules/guilda';
import { configuracaoDoDocumento, type ConfiguracaoDeSistemas } from '@/rules/sistemas';
import { apelacaoDoDocumento, limiteDoDocumento, MAXIMO_DE_ADVERTENCIAS, sancaoDocumentoVazio, silencioDoDocumento, type Advertencia, type SancaoDocumento } from '@/rules/sancoes';
import {
  ConteudoDocumento,
  ContextoTransacao,
  EntradaLogAdmin,
  ErroPersistencia,
  PapelMestreDocumento,
  RegistroCombate,
  Repositorio,
  ResumoConteudo,
  ResumoVersao,
  VersaoConteudo,
} from './tipos';

function aceiteLegalDoDocumento(valor: unknown): { termosVersao: string; aceitoEm: string } | undefined {
  if (!valor || typeof valor !== 'object') return undefined;
  const v = valor as { termosVersao?: unknown; aceitoEm?: unknown };
  return typeof v.termosVersao === 'string' && typeof v.aceitoEm === 'string' ? { termosVersao: v.termosVersao, aceitoEm: v.aceitoEm } : undefined;
}

/** A coleção de cada modo da Arena (7.5). */
const colecaoDaArena = (modo: ModoDaArena = 'arena') => (modo === 'ranqueada' ? 'arenaRanqueada' : 'arena');

const texto = (v: unknown) => (typeof v === 'string' ? v : '');
/** Áreas de monstros descansando: só chaves de texto com tempo numérico; vazio vira "sem descansos". */
function descansosDoDocumento(bruto: unknown): Record<string, number> | undefined {
  if (typeof bruto !== 'object' || bruto === null || Array.isArray(bruto)) return undefined;
  const entradas = Object.entries(bruto as Record<string, unknown>).filter((e): e is [string, number] => typeof e[1] === 'number' && Number.isFinite(e[1])).slice(0, 200);
  return entradas.length ? Object.fromEntries(entradas) : undefined;
}
const CAMPOS_DO_RESUMO_PUBLICO = ['nome', 'avatarId', 'classeId', 'racaId', 'nivel', 'xpAtual', 'escondidoNoRanking', 'escondidoNaBusca'];

/** Um personagem para ranking e busca (só o público), com tolerância a dado estranho. */
function resumoPublicoDoDocumento(data: DocumentData, campo?: CampoDoRanking, uid?: string): ResumoDePersonagem | null {
  if (typeof data.nome !== 'string' || !data.nome) return null;
  const numero = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  return {
    nome: data.nome,
    avatarId: texto(data.avatarId),
    classeId: texto(data.classeId),
    racaId: texto(data.racaId),
    nivel: numero(data.nivel),
    xpAtual: numero(data.xpAtual),
    ...(campo ? { valor: numero(data[campo]) } : {}),
    ...(data.escondidoNoRanking === true ? { escondidoNoRanking: true } : {}),
    ...(data.escondidoNaBusca === true ? { escondidoNaBusca: true } : {}),
    ...(uid ? { uid } : {}),
  };
}

const idsDeParty = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && /^p_[a-f0-9]{12}$/.test(x)))].slice(0, 10) : []);
const idsDeGuilda = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && /^g_[a-z0-9]{6,32}$/.test(x)))].slice(0, 10) : []);

function rankingDoDocumento(criterio: CriterioDeRanking, data: DocumentData | undefined): RankingGuardado | null {
  if (!data || typeof data.atualizadoEm !== 'string' || !Array.isArray(data.entradas)) return null;
  const entradas = (data.entradas as unknown[]).flatMap((e) => {
    if (typeof e !== 'object' || e === null) return [];
    const o = e as Record<string, unknown>;
    if (typeof o.nome !== 'string' || typeof o.posicao !== 'number' || typeof o.valor !== 'number') return [];
    return [{ posicao: o.posicao, nome: o.nome, avatarId: texto(o.avatarId), classeId: texto(o.classeId), racaId: texto(o.racaId), nivel: typeof o.nivel === 'number' ? o.nivel : 0, valor: o.valor }];
  });
  return { criterio, atualizadoEm: data.atualizadoEm, entradas };
}

/** As missões do personagem lidas do banco, com tolerância: o que estiver fora do formato é descartado. */
function missoesDoDocumento(bruto: unknown): MissoesDoJogador | undefined {
  if (typeof bruto !== 'object' || bruto === null || Array.isArray(bruto)) return undefined;
  const saida: MissoesDoJogador = {};
  for (const [id, m] of Object.entries(bruto as Record<string, unknown>).slice(0, 200)) {
    if (typeof m !== 'object' || m === null) continue;
    const o = m as Record<string, unknown>;
    if (o.estado !== 'ativa' && o.estado !== 'concluida') continue;
    const progresso: Record<string, number> = {};
    if (typeof o.progresso === 'object' && o.progresso !== null) {
      for (const [k, v] of Object.entries(o.progresso as Record<string, unknown>).slice(0, 20)) if (typeof v === 'number' && Number.isFinite(v)) progresso[k] = v;
    }
    saida[id] = { estado: o.estado, progresso, iniciadaEm: typeof o.iniciadaEm === 'string' ? o.iniciadaEm : '', ...(typeof o.concluidaEm === 'string' ? { concluidaEm: o.concluidaEm } : {}) };
  }
  return Object.keys(saida).length ? saida : undefined;
}
/** O progresso da Campanha lido do banco, com tolerância: dado estranho vira "sem progresso" (volta ao início). */
function campanhaDoDocumento(bruto: unknown): { campanha?: ProgressoDaCampanha } {
  if (typeof bruto !== 'object' || bruto === null) return {};
  const c = bruto as Record<string, unknown>;
  if (typeof c.mapaId !== 'string' || !Number.isInteger(c.x) || !Number.isInteger(c.y)) return {};
  return {
    campanha: {
      mapaId: c.mapaId,
      x: c.x as number,
      y: c.y as number,
      baus: Array.isArray(c.baus) ? (c.baus as unknown[]).filter((b): b is string => typeof b === 'string').slice(0, 1000) : [],
      ...(descansosDoDocumento(c.descansos) ? { descansos: descansosDoDocumento(c.descansos) } : {}),
      ...(missoesDoDocumento(c.missoes) ? { missoes: missoesDoDocumento(c.missoes) } : {}),
      ...(Array.isArray(c.cenas) ? { cenas: (c.cenas as unknown[]).filter((b): b is string => typeof b === 'string').slice(0, 500) } : {}),
      atualizadoEm: typeof c.atualizadoEm === 'string' ? c.atualizadoEm : '',
    },
  };
}

function sancaoDoDocumento(uid: string, data: DocumentData | undefined): SancaoDocumento | null {
  if (!data) return null;
  const base = sancaoDocumentoVazio(uid);
  const advertencias: Advertencia[] = Array.isArray(data.advertencias)
    ? data.advertencias
        .filter((a: unknown): a is Record<string, unknown> => typeof a === 'object' && a !== null)
        .map((a) => ({ em: texto(a.em), por: texto(a.por), motivo: texto(a.motivo) }))
        .slice(-MAXIMO_DE_ADVERTENCIAS)
    : [];
  return {
    ...base,
    tipo: data.tipo === 'suspensao' || data.tipo === 'banimento' ? data.tipo : null,
    ate: typeof data.ate === 'string' ? data.ate : null,
    motivo: texto(data.motivo),
    aplicadaPor: texto(data.aplicadaPor),
    aplicadaEm: texto(data.aplicadaEm),
    advertencias,
    ...(limiteDoDocumento(data.limiteSilencioso) ? { limiteSilencioso: limiteDoDocumento(data.limiteSilencioso) } : {}),
    ...(silencioDoDocumento(data.silencioNoChat) ? { silencioNoChat: silencioDoDocumento(data.silencioNoChat) } : {}),
    ...(apelacaoDoDocumento(data.apelacao) ? { apelacao: apelacaoDoDocumento(data.apelacao) } : {}),
  };
}

const inteiroOuNulo = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) ? v : null);
const quantidadePositiva = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);

const CAMPOS_DO_RESUMO = ['tipo', 'id', 'nome', 'revisao', 'hashRascunho', 'editadoEm', 'editadoPor', 'criadoEm', 'criadoPor', 'versaoPublicada', 'hashPublicado', 'ultimaVersao'];
const CAMPOS_DA_VERSAO = ['versao', 'hash', 'publicadoEm', 'publicadoPor', 'motivo', 'origem', 'revertidaDe'];

function resumoConteudoDoDocumento(chave: string, data: DocumentData | undefined): ResumoConteudo | null {
  if (!data || !ehTipoDeConteudo(data.tipo) || typeof data.id !== 'string') return null;
  return {
    chave,
    tipo: data.tipo,
    id: data.id,
    nome: texto(data.nome),
    revisao: inteiroOuNulo(data.revisao) ?? 0,
    hashRascunho: texto(data.hashRascunho),
    editadoEm: texto(data.editadoEm),
    editadoPor: texto(data.editadoPor),
    criadoEm: texto(data.criadoEm),
    criadoPor: texto(data.criadoPor),
    versaoPublicada: inteiroOuNulo(data.versaoPublicada),
    hashPublicado: typeof data.hashPublicado === 'string' ? data.hashPublicado : null,
    ultimaVersao: inteiroOuNulo(data.ultimaVersao) ?? 0,
  };
}

/** Mapas grandes são guardados comprimidos (ver rules/mapaComprimido): descomprime ao ler e comprime ao gravar. */
function dadosDoTipo(tipo: string, dados: unknown): unknown {
  return tipo === 'mapa' ? descomprimirMapa(dados) : dados;
}
function dadosParaGravar(tipo: string, dados: unknown): unknown {
  return tipo === 'mapa' ? comprimirMapa(dados) : dados;
}

function conteudoDoDocumento(chave: string, data: DocumentData | undefined): ConteudoDocumento | null {
  const resumo = resumoConteudoDoDocumento(chave, data);
  return resumo ? { ...resumo, rascunho: dadosDoTipo(resumo.tipo, data?.rascunho ?? null) } : null;
}

function resumoVersaoDoDocumento(data: DocumentData | undefined): ResumoVersao | null {
  const versao = inteiroOuNulo(data?.versao);
  if (!data || versao === null) return null;
  return {
    versao,
    hash: texto(data.hash),
    publicadoEm: texto(data.publicadoEm),
    publicadoPor: texto(data.publicadoPor),
    motivo: texto(data.motivo),
    origem: data.origem === 'reversao' ? 'reversao' : 'publicacao',
    revertidaDe: inteiroOuNulo(data.revertidaDe),
  };
}

function versaoDoDocumento(data: DocumentData | undefined, tipo: string): VersaoConteudo | null {
  const resumo = resumoVersaoDoDocumento(data);
  return resumo ? { ...resumo, dados: dadosDoTipo(tipo, data?.dados ?? null) } : null;
}

function documentoDoConteudo(doc: ConteudoDocumento): DocumentData {
  const { chave: _chave, ...dados } = doc;
  return { ...dados, rascunho: dadosParaGravar(doc.tipo, doc.rascunho) };
}

function papelMestreDoDocumento(uid: string, data: DocumentData | undefined): PapelMestreDocumento | null {
  if (!data || !ehPapelMestre(data.papel)) return null;
  return {
    uid,
    papel: data.papel,
    concedidoPor: typeof data.concedidoPor === 'string' ? data.concedidoPor : '',
    concedidoEm: typeof data.concedidoEm === 'string' ? data.concedidoEm : '',
    motivo: typeof data.motivo === 'string' ? data.motivo : '',
  };
}

function entradaLogDoDocumento(id: string, data: DocumentData): EntradaLogAdmin | null {
  if (!ehPapelMestre(data.papel) || typeof data.acao !== 'string' || typeof data.uid !== 'string') return null;
  return {
    id,
    criadoEm: typeof data.criadoEm === 'string' ? data.criadoEm : '',
    uid: data.uid,
    email: typeof data.email === 'string' ? data.email : '',
    papel: data.papel,
    acao: data.acao,
    ...(typeof data.alvo === 'string' ? { alvo: data.alvo } : {}),
    ...(data.antes !== undefined ? { antes: data.antes } : {}),
    ...(data.depois !== undefined ? { depois: data.depois } : {}),
    ...(typeof data.motivo === 'string' ? { motivo: data.motivo } : {}),
    ...(typeof data.ip === 'string' ? { ip: data.ip } : {}),
  };
}

const TIMEOUT_TRANSACAO_MS = 10_000;
const TIMEOUT_LEITURA_MS = 5_000;
const TENTATIVAS_LEITURA = 3;

// Códigos gRPC transitórios: DEADLINE_EXCEEDED, RESOURCE_EXHAUSTED, ABORTED, INTERNAL, UNAVAILABLE
const CODIGOS_TRANSITORIOS = new Set(['4', '8', '10', '13', '14']);

class ErroTimeout extends Error {
  readonly code = 'TIMEOUT';
}

function comTimeout<T>(promessa: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    promessa,
    new Promise<T>((_, reject) => {
      timer = setTimeout(() => reject(new ErroTimeout(`Timeout de ${ms}ms no Firestore`)), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

function esperar(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function lerAtributos(origem: Record<string, unknown> | undefined, padrao: Attributes): Attributes {
  return {
    vigor: Number(origem?.vigor ?? padrao.vigor),
    // Documentos salvos antes da troca Mente → Sorte ainda guardam o valor em "mente"
    sorte: Number(origem?.sorte ?? origem?.mente ?? padrao.sorte),
    forca: Number(origem?.forca ?? padrao.forca),
    vitalidade: Number(origem?.vitalidade ?? padrao.vitalidade),
    arcano: Number(origem?.arcano ?? padrao.arcano),
    inteligencia: Number(origem?.inteligencia ?? padrao.inteligencia),
    agilidade: Number(origem?.agilidade ?? padrao.agilidade),
  };
}

const ATRIBUTOS_PADRAO_LEGADO: Attributes = {
  vigor: 2,
  sorte: 2,
  forca: 0,
  vitalidade: 0,
  arcano: 0,
  inteligencia: 0,
  agilidade: 0,
};

/** Converte o documento characters/{uid} do Firestore no formato usado pelo servidor. */
/** As cartas da Alma do documento (descarta o que é inválido) e as moedas da Alma. */
function almaDoDocumento(data: Record<string, unknown>): Partial<Pick<CharacterDocument, 'cartasItens' | 'cartasEquipadas' | 'cartasDescobertas' | 'poeiraDeAlma' | 'cacosDeAlma'>> {
  const { itens, equipadas, descobertas } = lerCartasPersonagem(data.cartasItens, data.cartasEquipadas, data.cartasDescobertas);
  const inteiro = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  return {
    ...(itens.length > 0 ? { cartasItens: itens } : {}),
    ...(equipadas.length > 0 ? { cartasEquipadas: equipadas } : {}),
    ...(descobertas.length > 0 ? { cartasDescobertas: descobertas } : {}),
    ...(inteiro(data.poeiraDeAlma) ? { poeiraDeAlma: inteiro(data.poeiraDeAlma) } : {}),
    ...(inteiro(data.cacosDeAlma) ? { cacosDeAlma: inteiro(data.cacosDeAlma) } : {}),
  };
}

/** Os emblemas do documento (descarta o que é inválido); sem emblemas, não devolve os campos. */
function emblemasDoDocumento(data: Record<string, unknown>): { emblemasItens?: EmblemaItem[]; emblemasEquipados?: string[] } {
  const { itens, equipados } = lerEmblemasPersonagem(data.emblemasItens, data.emblemasEquipados);
  return {
    ...(itens.length > 0 ? { emblemasItens: itens } : {}),
    ...(equipados.length > 0 ? { emblemasEquipados: equipados } : {}),
  };
}

/** O que está equipado, só se o jogador ainda tem: o comprado e as skins do VIP resgatadas de um nível que ele mantém. */
function cosmeticosEquipadosDoDocumento(data: Record<string, unknown>) {
  const possuidos = possuidosDaConta({ cosmeticos: cosmeticosDoDocumento(data.cosmeticos), gastoReal: typeof data.gastoReal === 'number' ? data.gastoReal : undefined, vipResgatados: resgatadosDoDocumento(data.vipResgatados) });
  return equipadosDoDocumento(data.cosmeticosEquipados, possuidos);
}

/** Árvore dos Caminhos do documento: só os nós da classe; sem nó aberto, nenhum campo. */
function arvoreDoDocumento(valor: unknown, classeId: string): Pick<CharacterDocument, 'arvore'> {
  const arvore = normalizarArvore(valor, classeId);
  return arvore.nos.length > 0 ? { arvore } : {};
}

export function personagemDoFirestore(uid: string, data: DocumentData): CharacterDocument {
  const classeIdResolvido =
    typeof data.classeId === 'string' && data.classeId ? data.classeId : 'barbaro';
  const avatarExistente =
    typeof data.avatarId === 'string' && getAvatarById(data.avatarId)
      ? data.avatarId
      : (getAvatarById(classeIdResolvido)?.id ?? AVATARES_DISPONIVEIS[0].id);

  const armas = lerArmasPersonagem(data.armas);
  const armaduras = lerArmadurasPersonagem(data.armaduras);

  return {
    uid: data.uid || uid,
    nome: data.nome || '',
    avatarId: avatarExistente,
    sobre: typeof data.sobre === 'string' ? data.sobre : '',
    racaId: typeof data.racaId === 'string' && data.racaId ? data.racaId : 'humano',
    classeId: classeIdResolvido,
    ...(typeof data.linhagem === 'string' && data.linhagem ? { linhagem: data.linhagem } : {}),
    nivel: Number(data.nivel || 1),
    xpAtual: Number(data.xpAtual || 0),
    pontosDisponiveis: Number(data.pontosDisponiveis || 0),
    pontosAlocadosPorNivel: lerAtributos(data.pontosAlocadosPorNivel, ZEROS_ATRIBUTOS),
    habilidadesEquipadas: normalizarHabilidadesEquipadas(
      classeIdResolvido,
      data.habilidadesEquipadas
    ),
    ouro: Number(data.ouro || 0),
    diamantes: Number(data.diamantes || 0),
    fragmentosAlma: Number(data.fragmentosAlma || 0),
    subclasseAtualId: typeof data.subclasseAtualId === 'string' ? data.subclasseAtualId : null,
    subclasseTiers:
      data.subclasseTiers && typeof data.subclasseTiers === 'object'
        ? (data.subclasseTiers as Record<string, number>)
        : {},
    fragmentosSubclasse:
      data.fragmentosSubclasse && typeof data.fragmentosSubclasse === 'object'
        ? (data.fragmentosSubclasse as Record<string, number>)
        : {},
    reforcoHabilidade: Number(data.reforcoHabilidade || 0),
    ascensaoHabilidade: Number(data.ascensaoHabilidade || 0),
    essenciaHabilidade: Number(data.essenciaHabilidade || 0),
    fragmentosAscensao: Number(data.fragmentosAscensao || 0),
    ...(data.grau === 2 ? { grau: 2 as const } : {}),
    inventario:
      data.inventario && typeof data.inventario === 'object'
        ? (data.inventario as Record<string, number>)
        : {},
    cacadaChavesVencidas: Array.isArray(data.cacadaChavesVencidas)
      ? (data.cacadaChavesVencidas as unknown[]).filter((n): n is number => typeof n === 'number')
      : [],
    ...(data.batalhaSangrenta &&
    typeof data.batalhaSangrenta === 'object' &&
    typeof (data.batalhaSangrenta as Record<string, unknown>).dia === 'string'
      ? {
          batalhaSangrenta: {
            dia: (data.batalhaSangrenta as Record<string, unknown>).dia as string,
            tentativas: Number((data.batalhaSangrenta as Record<string, unknown>).tentativas || 0),
          },
        }
      : {}),
    ...(data.guerreiroTentativas && typeof data.guerreiroTentativas === 'object'
      ? {
          guerreiroTentativas: Object.fromEntries(
            Object.entries(data.guerreiroTentativas as Record<string, unknown>).filter(([, v]) => typeof v === 'string')
          ) as Record<string, string>,
        }
      : {}),
    ...(data.guerreiroExtras && typeof data.guerreiroExtras === 'object'
      ? {
          guerreiroExtras: Object.fromEntries(Object.entries(data.guerreiroExtras as Record<string, unknown>).filter(([, v]) => typeof v === 'string')) as Record<string, string>,
        }
      : {}),
    ...(Array.isArray(data.guerreiroVencidas)
      ? { guerreiroVencidas: (data.guerreiroVencidas as unknown[]).filter((n): n is number => typeof n === 'number') }
      : {}),
    ...emblemasDoDocumento(data),
    ...almaDoDocumento(data),
    ...(typeof data.torreAndar === 'number' && data.torreAndar > 0 ? { torreAndar: Math.floor(data.torreAndar) } : {}),
    ...(typeof data.torreInvertidaAndar === 'number' && data.torreInvertidaAndar > 0 ? { torreInvertidaAndar: Math.min(100, Math.floor(data.torreInvertidaAndar)) } : {}),
    ...(typeof data.arvorePontosExtras === 'number' && data.arvorePontosExtras > 0 ? { arvorePontosExtras: Math.min(6, Math.floor(data.arvorePontosExtras)) } : {}),
    ...arvoreDoDocumento(data.arvore, classeIdResolvido),
    ...(lerGemasPersonagem(data.gemas) ? { gemas: lerGemasPersonagem(data.gemas) } : {}),
    ...(lerPityDeGemas(data.pityDeGemas) ? { pityDeGemas: lerPityDeGemas(data.pityDeGemas) } : {}),
    ...(lerLojaDeGemas(data.lojaDeGemas) ? { lojaDeGemas: lerLojaDeGemas(data.lojaDeGemas) } : {}),
    ...(typeof data.poderTotal === 'number' && data.poderTotal > 0 ? { poderTotal: Math.floor(data.poderTotal) } : {}),
    ...campanhaDoDocumento(data.campanha),
    ...(data.labirinto && typeof data.labirinto === 'object' && typeof (data.labirinto as Record<string, unknown>).dia === 'string'
      ? { labirinto: data.labirinto as NonNullable<CharacterDocument['labirinto']> }
      : {}),
    ...(data.dragoes && typeof data.dragoes === 'object' && typeof (data.dragoes as Record<string, unknown>).dia === 'string'
      ? { dragoes: data.dragoes as NonNullable<CharacterDocument['dragoes']> }
      : {}),
    ...(data.eventos && typeof data.eventos === 'object' && !Array.isArray(data.eventos) ? { eventos: data.eventos as NonNullable<CharacterDocument['eventos']> } : {}),
    ...(data.poco && typeof data.poco === 'object' && typeof (data.poco as Record<string, unknown>).dia === 'string'
      ? { poco: data.poco as NonNullable<CharacterDocument['poco']> }
      : {}),
    ...(runasDoDocumento(data.runas) ? { runas: runasDoDocumento(data.runas) } : {}),
    ...(Array.isArray(data.batalhaSangrentaVencidas)
      ? { batalhaSangrentaVencidas: (data.batalhaSangrentaVencidas as unknown[]).filter((v): v is string => typeof v === 'string') }
      : {}),
    armas,
    armaduras,
    equipamento: lerEquipamentoPersonagem(data.equipamento, armas, armaduras),
    ...(Array.isArray(data.perfilEquipamentos)
      ? { perfilEquipamentos: (data.perfilEquipamentos as unknown[]).filter((v): v is string => typeof v === 'string').slice(0, 4) }
      : {}),
    ...(data.escondidoNoRanking === true ? { escondidoNoRanking: true } : {}),
    ...(data.escondidoNaBusca === true ? { escondidoNaBusca: true } : {}),
    ...(typeof data.guildaId === 'string' && data.guildaId ? { guildaId: data.guildaId, guildaNome: texto(data.guildaNome) } : {}),
    ...(idsDeGuilda(data.convitesDeGuilda).length ? { convitesDeGuilda: idsDeGuilda(data.convitesDeGuilda) } : {}),
    ...(idsDeGuilda(data.pedidosDeGuilda).length ? { pedidosDeGuilda: idsDeGuilda(data.pedidosDeGuilda) } : {}),
    ...(contratosDoDocumento(data.contratos) ? { contratos: contratosDoDocumento(data.contratos) } : {}),
    ...(data.incursaoTentativas && typeof data.incursaoTentativas.dia === 'string' && typeof data.incursaoTentativas.usadas === 'number'
      ? { incursaoTentativas: { dia: data.incursaoTentativas.dia, usadas: data.incursaoTentativas.usadas } }
      : {}),
    ...(bonusDeGuildaDoDocumento(data.bonusDeGuilda) ? { bonusDeGuilda: bonusDeGuildaDoDocumento(data.bonusDeGuilda) } : {}),
    ...(participacoesDoDocumento(data.chefeSemanal) ? { chefeSemanal: participacoesDoDocumento(data.chefeSemanal) } : {}),
    ...(Array.isArray(data.testeEquipeConcluidas) ? { testeEquipeConcluidas: (data.testeEquipeConcluidas as unknown[]).filter((x): x is string => typeof x === 'string') } : {}),
    ...(chavesDoDocumento(data.chavesDaProvacao) ? { chavesDaProvacao: chavesDoDocumento(data.chavesDaProvacao) } : {}),
    ...(typeof data.selosDoAbismo === 'number' && Number.isInteger(data.selosDoAbismo) && data.selosDoAbismo > 0 ? { selosDoAbismo: data.selosDoAbismo } : {}),
    ...(contadorPorSeloDoDocumento(data.selosDeBusca) ? { selosDeBusca: contadorPorSeloDoDocumento(data.selosDeBusca) } : {}),
    ...(contadorPorSeloDoDocumento(data.garantiaDaBusca) ? { garantiaDaBusca: contadorPorSeloDoDocumento(data.garantiaDaBusca) } : {}),
    ...(colecionaveisDoDocumento(data.colecionaveis) ? { colecionaveis: colecionaveisDoDocumento(data.colecionaveis) } : {}),
    ...(quantidadePositiva(data.fragmentosDeMemoria) ? { fragmentosDeMemoria: quantidadePositiva(data.fragmentosDeMemoria) } : {}),
    ...(quantidadePositiva(data.pedrasDaRecordacao) ? { pedrasDaRecordacao: quantidadePositiva(data.pedrasDaRecordacao) } : {}),
    ...(expedicoesDoDocumento(data.expedicoes) ? { expedicoes: expedicoesDoDocumento(data.expedicoes) } : {}),
    ...(quantidadePositiva(data.avancosDeExpedicao) ? { avancosDeExpedicao: quantidadePositiva(data.avancosDeExpedicao) } : {}),
    ...(maestriasDoDocumento(data.maestrias) ? { maestrias: maestriasDoDocumento(data.maestrias) } : {}),
    ...(typeof data.elementoDaClasse === 'string' && (ELEMENTOS as readonly string[]).includes(data.elementoDaClasse) ? { elementoDaClasse: data.elementoDaClasse as Elemento } : {}),
    ...(diarioDoDocumento(data.diario) ? { diario: diarioDoDocumento(data.diario) } : {}),
    ...(checkinDoDocumento(data.checkin) ? { checkin: checkinDoDocumento(data.checkin) } : {}),
    ...(ritmoDoDocumento(data.ritmo) ? { ritmo: ritmoDoDocumento(data.ritmo) } : {}),
    ...(Array.isArray(data.anunciosNoMercado) ? { anunciosNoMercado: (data.anunciosNoMercado as unknown[]).filter((v): v is string => typeof v === 'string').slice(0, 50) } : {}),
    ...(Array.isArray(data.comprasNoMercado)
      ? { comprasNoMercado: (data.comprasNoMercado as unknown[]).filter((v): v is { de: string; em: string } => !!v && typeof (v as { de?: unknown }).de === 'string' && typeof (v as { em?: unknown }).em === 'string').slice(-30) }
      : {}),
    ...(comprasNaLojaDoDocumento(data.comprasNaLoja) ? { comprasNaLoja: comprasNaLojaDoDocumento(data.comprasNaLoja) } : {}),
    ...(quantidadePositiva(data.gastoReal) ? { gastoReal: quantidadePositiva(data.gastoReal) } : {}),
    ...(pedidosDoDocumento(data.pedidosDeCompra) ? { pedidosDeCompra: pedidosDoDocumento(data.pedidosDeCompra) } : {}),
    ...(comprasMensaisDoDocumento(data.comprasMensais) ? { comprasMensais: comprasMensaisDoDocumento(data.comprasMensais) } : {}),
    ...(passesDoDocumento(data.passes) ? { passes: passesDoDocumento(data.passes) } : {}),
    ...(data.iniciantePago === true ? { iniciantePago: true } : {}),
    ...(Number.isInteger(data.mochilaExpandida) && (data.mochilaExpandida as number) > 0 ? { mochilaExpandida: Math.min(10, data.mochilaExpandida as number) } : {}),
    ...(cosmeticosDoDocumento(data.cosmeticos) ? { cosmeticos: cosmeticosDoDocumento(data.cosmeticos) } : {}),
    ...(cosmeticosEquipadosDoDocumento(data) ? { cosmeticosEquipados: cosmeticosEquipadosDoDocumento(data) } : {}),
    ...(typeof data.vagaExtraDeExpedicaoAte === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.vagaExtraDeExpedicaoAte) ? { vagaExtraDeExpedicaoAte: data.vagaExtraDeExpedicaoAte } : {}),
    ...(aceiteLegalDoDocumento(data.aceiteLegal) ? { aceiteLegal: aceiteLegalDoDocumento(data.aceiteLegal) } : {}),
    ...(comprasNaLojaDoDocumento(data.comprasMoedasVip) ? { comprasMoedasVip: comprasNaLojaDoDocumento(data.comprasMoedasVip) } : {}),
    ...(quantidadePositiva(data.moedasVip) ? { moedasVip: quantidadePositiva(data.moedasVip) } : {}),
    ...(data.primeiraCompraFeita === true ? { primeiraCompraFeita: true } : {}),
    ...(quantidadePositiva(data.dividaDeDiamantes) ? { dividaDeDiamantes: quantidadePositiva(data.dividaDeDiamantes) } : {}),
    ...(typeof data.vipOuroDiario === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.vipOuroDiario) ? { vipOuroDiario: data.vipOuroDiario } : {}),
    ...(estatisticasDoDocumento(data.estatisticas) ? { estatisticas: estatisticasDoDocumento(data.estatisticas) } : {}),
    ...(vocacoesDerrotadasDoDocumento(data.vocacoesDerrotadasPvp) ? { vocacoesDerrotadasPvp: vocacoesDerrotadasDoDocumento(data.vocacoesDerrotadasPvp) } : {}),
    ...(typeof data.guildaDesde === 'string' && Number.isFinite(Date.parse(data.guildaDesde)) ? { guildaDesde: data.guildaDesde } : {}),
    ...(monstrosDerrotadosDoDocumento(data.monstrosDerrotados) ? { monstrosDerrotados: monstrosDerrotadosDoDocumento(data.monstrosDerrotados) } : {}),
    ...(bestiarioDoDocumento(data.bestiario) ? { bestiario: bestiarioDoDocumento(data.bestiario) } : {}),
    ...(conquistasDoDocumento(data.conquistas) ? { conquistas: conquistasDoDocumento(data.conquistas) } : {}),
    ...(titulosDoDocumento(data.titulos) ? { titulos: titulosDoDocumento(data.titulos) } : {}),
    ...(ehTitulo(data.tituloId) && titulosDoDocumento(data.titulos)?.includes(data.tituloId) ? { tituloId: data.tituloId } : {}),
    ...(ehMoldura(data.molduraId) ? { molduraId: data.molduraId } : {}),
    ...(idempotenciaDoDocumento(data.idempotencia) ? { idempotencia: idempotenciaDoDocumento(data.idempotencia) } : {}),
    ...(data.introConcluida === true ? { introConcluida: true } : {}),
    ...(resgatadosDoDocumento(data.vipResgatados) ? { vipResgatados: resgatadosDoDocumento(data.vipResgatados) } : {}),
    ...(quantidadePositiva(data.essenciaDeSoberano) ? { essenciaDeSoberano: quantidadePositiva(data.essenciaDeSoberano) } : {}),
    ...(mensagensDoDocumento(data.correio) ? { correio: mensagensDoDocumento(data.correio) } : {}),
    ...(correioGeralDoDocumento(data.correioGeral) ? { correioGeral: correioGeralDoDocumento(data.correioGeral) } : {}),
    ...(participacoesMundiaisDoDocumento(data.chefeMundial) ? { chefeMundial: participacoesMundiaisDoDocumento(data.chefeMundial) } : {}),
    ...(participacoesDoPocoDoDocumento(data.pocoDias) ? { pocoDias: participacoesDoPocoDoDocumento(data.pocoDias) } : {}),
    ...(semanasNaArenaDoDocumento(data.arena)?.length ? { arena: semanasNaArenaDoDocumento(data.arena) } : {}),
    ...(semanasNaArenaDoDocumento(data.ranqueada)?.length ? { ranqueada: semanasNaArenaDoDocumento(data.ranqueada) } : {}),
    ...(bausDeEscolhaDoDocumento(data.bausDeEscolha) ? { bausDeEscolha: bausDeEscolhaDoDocumento(data.bausDeEscolha) } : {}),
    ...(bloqueadosDoDocumento(data.bloqueadosNoChat) ? { bloqueadosNoChat: bloqueadosDoDocumento(data.bloqueadosNoChat) } : {}),
    ...(Array.isArray(data.campeonatos) ? { campeonatos: (data.campeonatos as unknown[]).filter((v): v is string => typeof v === 'string').slice(-30) } : {}),
    ...(typeof data.campeonatosVencidos === 'number' && data.campeonatosVencidos > 0 ? { campeonatosVencidos: Math.floor(data.campeonatosVencidos) } : {}),
    ...(typeof data.partyId === 'string' && data.partyId ? { partyId: data.partyId } : {}),
    ...(idsDeParty(data.convitesDeParty).length ? { convitesDeParty: idsDeParty(data.convitesDeParty) } : {}),
    ...(Array.isArray(data.subclassesDesbloqueadas) && data.subclassesDesbloqueadas.some((v: unknown) => typeof v === 'string')
      ? { subclassesDesbloqueadas: (data.subclassesDesbloqueadas as unknown[]).filter((v): v is string => typeof v === 'string').slice(0, 20) }
      : {}),
    ...(data.bonusSubclasseAplicado && typeof data.bonusSubclasseAplicado === 'object'
      ? { bonusSubclasseAplicado: lerAtributos(data.bonusSubclasseAplicado, ZEROS_ATRIBUTOS) }
      : {}),
    hpMax: 0,
    sobreescudoMax: 0,
    criadoEm: data.criadoEm || new Date().toISOString(),
    atributos: lerAtributos(data.atributos, ATRIBUTOS_PADRAO_LEGADO),
  };
}

/** Campos gravados em characters/{uid} (derivados como defesa e dano são recalculados na leitura). */
export function personagemParaFirestore(char: CharacterDocument): DocumentData {
  return {
    uid: char.uid,
    nome: char.nome,
    avatarId: char.avatarId,
    sobre: char.sobre ?? '',
    racaId: char.racaId,
    classeId: char.classeId,
    ...(char.linhagem ? { linhagem: char.linhagem } : {}),
    nivel: char.nivel,
    xpAtual: char.xpAtual,
    pontosDisponiveis: char.pontosDisponiveis,
    pontosAlocadosPorNivel: char.pontosAlocadosPorNivel ?? { ...ZEROS_ATRIBUTOS },
    ouro: char.ouro,
    diamantes: char.diamantes ?? 0,
    fragmentosAlma: char.fragmentosAlma ?? 0,
    subclasseAtualId: char.subclasseAtualId ?? null,
    subclasseTiers: char.subclasseTiers ?? {},
    fragmentosSubclasse: char.fragmentosSubclasse ?? {},
    ...(char.subclassesDesbloqueadas?.length ? { subclassesDesbloqueadas: char.subclassesDesbloqueadas } : {}),
    ...(char.bonusSubclasseAplicado ? { bonusSubclasseAplicado: char.bonusSubclasseAplicado } : {}),
    reforcoHabilidade: char.reforcoHabilidade ?? 0,
    ascensaoHabilidade: char.ascensaoHabilidade ?? 0,
    essenciaHabilidade: char.essenciaHabilidade ?? 0,
    fragmentosAscensao: char.fragmentosAscensao ?? 0,
    ...(char.grau === 2 ? { grau: 2 } : {}),
    inventario: char.inventario ?? {},
    cacadaChavesVencidas: char.cacadaChavesVencidas ?? [],
    ...(char.batalhaSangrenta ? { batalhaSangrenta: char.batalhaSangrenta } : {}),
    ...(char.labirinto ? { labirinto: semUndefined(char.labirinto) } : {}),
    ...(char.dragoes ? { dragoes: char.dragoes } : {}),
    ...(char.eventos ? { eventos: char.eventos } : {}),
    ...(char.poco ? { poco: char.poco } : {}),
    ...(char.runas ? { runas: char.runas } : {}),
    ...(char.batalhaSangrentaVencidas ? { batalhaSangrentaVencidas: char.batalhaSangrentaVencidas } : {}),
    ...(char.torreAndar ? { torreAndar: char.torreAndar } : {}),
    ...(char.torreInvertidaAndar ? { torreInvertidaAndar: char.torreInvertidaAndar } : {}),
    ...(char.arvorePontosExtras ? { arvorePontosExtras: char.arvorePontosExtras } : {}),
    ...(char.arvore?.nos.length ? { arvore: semUndefined(char.arvore) } : {}),
    ...(char.gemas ? { gemas: semUndefined(char.gemas) } : {}),
    ...(char.pityDeGemas ? { pityDeGemas: semUndefined(char.pityDeGemas) } : {}),
    ...(char.lojaDeGemas ? { lojaDeGemas: semUndefined(char.lojaDeGemas) } : {}),
    // Poder Total: campo derivado a cada gravação, só para o banco poder ordenar o Ranking
    ...(char.poderTotal && char.poderTotal > 0 ? { poderTotal: Math.floor(char.poderTotal) } : {}),
    ...(char.campanha ? { campanha: char.campanha } : {}),
    ...(char.guerreiroTentativas ? { guerreiroTentativas: char.guerreiroTentativas } : {}),
    ...(char.guerreiroExtras ? { guerreiroExtras: char.guerreiroExtras } : {}),
    ...(char.guerreiroVencidas ? { guerreiroVencidas: char.guerreiroVencidas } : {}),
    ...(char.emblemasItens && char.emblemasItens.length > 0 ? { emblemasItens: char.emblemasItens } : {}),
    ...(char.emblemasEquipados && char.emblemasEquipados.length > 0 ? { emblemasEquipados: char.emblemasEquipados } : {}),
    ...(char.cartasItens?.length ? { cartasItens: semUndefined(char.cartasItens) } : {}),
    ...(char.cartasEquipadas?.length ? { cartasEquipadas: char.cartasEquipadas } : {}),
    ...(char.cartasDescobertas?.length ? { cartasDescobertas: char.cartasDescobertas } : {}),
    ...(char.poeiraDeAlma ? { poeiraDeAlma: char.poeiraDeAlma } : {}),
    ...(char.cacosDeAlma ? { cacosDeAlma: char.cacosDeAlma } : {}),
    armas: char.armas ?? [],
    armaduras: char.armaduras ?? [],
    equipamento: char.equipamento ?? EQUIPAMENTO_VAZIO,
    ...(char.perfilEquipamentos ? { perfilEquipamentos: char.perfilEquipamentos } : {}),
    ...(char.escondidoNoRanking ? { escondidoNoRanking: true } : {}),
    ...(char.escondidoNaBusca ? { escondidoNaBusca: true } : {}),
    ...(char.guildaId ? { guildaId: char.guildaId, guildaNome: char.guildaNome ?? '' } : {}),
    ...(char.convitesDeGuilda?.length ? { convitesDeGuilda: char.convitesDeGuilda } : {}),
    ...(char.pedidosDeGuilda?.length ? { pedidosDeGuilda: char.pedidosDeGuilda } : {}),
    ...(char.contratos ? { contratos: semUndefined(char.contratos) } : {}),
    ...(char.incursaoTentativas ? { incursaoTentativas: char.incursaoTentativas } : {}),
    ...(char.bonusDeGuilda ? { bonusDeGuilda: char.bonusDeGuilda } : {}),
    ...(char.chefeSemanal?.length ? { chefeSemanal: semUndefined(char.chefeSemanal) } : {}),
    ...(char.testeEquipeConcluidas?.length ? { testeEquipeConcluidas: char.testeEquipeConcluidas } : {}),
    ...(char.chavesDaProvacao ? { chavesDaProvacao: char.chavesDaProvacao } : {}),
    ...(char.selosDoAbismo ? { selosDoAbismo: char.selosDoAbismo } : {}),
    ...(char.selosDeBusca && Object.keys(char.selosDeBusca).length ? { selosDeBusca: semUndefined(char.selosDeBusca) } : {}),
    ...(char.garantiaDaBusca && Object.keys(char.garantiaDaBusca).length ? { garantiaDaBusca: semUndefined(char.garantiaDaBusca) } : {}),
    ...(char.colecionaveis && Object.keys(char.colecionaveis).length ? { colecionaveis: semUndefined(char.colecionaveis) } : {}),
    ...(char.fragmentosDeMemoria ? { fragmentosDeMemoria: char.fragmentosDeMemoria } : {}),
    ...(char.pedrasDaRecordacao ? { pedrasDaRecordacao: char.pedrasDaRecordacao } : {}),
    ...(char.expedicoes?.length ? { expedicoes: semUndefined(char.expedicoes) } : {}),
    ...(char.avancosDeExpedicao ? { avancosDeExpedicao: char.avancosDeExpedicao } : {}),
    ...(char.maestrias && Object.keys(char.maestrias).length ? { maestrias: semUndefined(char.maestrias) } : {}),
    ...(char.elementoDaClasse ? { elementoDaClasse: char.elementoDaClasse } : {}),
    ...(char.diario ? { diario: semUndefined(char.diario) } : {}),
    ...(char.checkin ? { checkin: char.checkin } : {}),
    ...(char.ritmo ? { ritmo: semUndefined(char.ritmo) } : {}),
    ...(char.anunciosNoMercado?.length ? { anunciosNoMercado: char.anunciosNoMercado } : {}),
    ...(char.comprasNoMercado?.length ? { comprasNoMercado: char.comprasNoMercado } : {}),
    ...(char.comprasNaLoja ? { comprasNaLoja: char.comprasNaLoja } : {}),
    ...(char.gastoReal ? { gastoReal: char.gastoReal } : {}),
    ...(char.pedidosDeCompra?.length ? { pedidosDeCompra: semUndefined(char.pedidosDeCompra) } : {}),
    ...(char.comprasMensais ? { comprasMensais: char.comprasMensais } : {}),
    ...(char.passes ? { passes: char.passes } : {}),
    ...(char.moedasVip ? { moedasVip: char.moedasVip } : {}),
    ...(char.iniciantePago ? { iniciantePago: true } : {}),
    ...(char.mochilaExpandida ? { mochilaExpandida: char.mochilaExpandida } : {}),
    ...(char.vagaExtraDeExpedicaoAte ? { vagaExtraDeExpedicaoAte: char.vagaExtraDeExpedicaoAte } : {}),
    ...(char.cosmeticos?.length ? { cosmeticos: char.cosmeticos } : {}),
    ...(char.cosmeticosEquipados && Object.keys(char.cosmeticosEquipados).length ? { cosmeticosEquipados: char.cosmeticosEquipados } : {}),
    ...(char.aceiteLegal ? { aceiteLegal: char.aceiteLegal } : {}),
    ...(char.comprasMoedasVip ? { comprasMoedasVip: char.comprasMoedasVip } : {}),
    ...(char.primeiraCompraFeita ? { primeiraCompraFeita: true } : {}),
    ...(char.dividaDeDiamantes ? { dividaDeDiamantes: char.dividaDeDiamantes } : {}),
    ...(char.vipOuroDiario ? { vipOuroDiario: char.vipOuroDiario } : {}),
    ...(char.estatisticas && Object.keys(char.estatisticas).length ? { estatisticas: semUndefined(char.estatisticas) } : {}),
    ...(char.guildaDesde ? { guildaDesde: char.guildaDesde } : {}),
    ...(char.vocacoesDerrotadasPvp?.length ? { vocacoesDerrotadasPvp: char.vocacoesDerrotadasPvp.slice(0, 12) } : {}),
    ...(char.monstrosDerrotados?.length ? { monstrosDerrotados: char.monstrosDerrotados.slice(0, MAXIMO_DE_MONSTROS_DERROTADOS) } : {}),
    ...(char.bestiario && Object.keys(char.bestiario).length ? { bestiario: char.bestiario } : {}),
    ...(char.conquistas && Object.keys(char.conquistas).length ? { conquistas: char.conquistas } : {}),
    ...(char.titulos?.length ? { titulos: char.titulos } : {}),
    ...(char.tituloId ? { tituloId: char.tituloId } : {}),
    ...(char.molduraId ? { molduraId: char.molduraId } : {}),
    ...(char.idempotencia?.length ? { idempotencia: char.idempotencia } : {}),
    ...(char.introConcluida ? { introConcluida: true } : {}),
    ...(char.vipResgatados?.length ? { vipResgatados: char.vipResgatados } : {}),
    ...(char.essenciaDeSoberano ? { essenciaDeSoberano: char.essenciaDeSoberano } : {}),
    ...(char.correio?.length ? { correio: semUndefined(char.correio) } : {}),
    ...(char.correioGeral && Object.keys(char.correioGeral).length ? { correioGeral: char.correioGeral } : {}),
    ...(char.chefeMundial?.length ? { chefeMundial: semUndefined(char.chefeMundial) } : {}),
    ...(char.pocoDias?.length ? { pocoDias: semUndefined(char.pocoDias) } : {}),
    ...(char.arena?.length ? { arena: semUndefined(char.arena) } : {}),
    ...(char.ranqueada?.length ? { ranqueada: semUndefined(char.ranqueada) } : {}),
    ...(char.bausDeEscolha?.length ? { bausDeEscolha: char.bausDeEscolha } : {}),
    ...(char.campeonatos?.length ? { campeonatos: char.campeonatos } : {}),
    ...(char.bloqueadosNoChat?.length ? { bloqueadosNoChat: char.bloqueadosNoChat } : {}),
    ...(char.campeonatosVencidos ? { campeonatosVencidos: char.campeonatosVencidos } : {}),
    ...(char.partyId ? { partyId: char.partyId } : {}),
    ...(char.convitesDeParty?.length ? { convitesDeParty: char.convitesDeParty } : {}),
    // campos derivados, só para o banco poder ordenar e buscar (7.1): o nome em minúsculas e os contadores das provações
    nomeBusca: chaveDeBusca(char.nome),
    ...(char.batalhaSangrentaVencidas?.length ? { vitoriasBatalha: char.batalhaSangrentaVencidas.length } : {}),
    ...(char.guerreiroVencidas?.length ? { vitoriasGuerreiro: char.guerreiroVencidas.length } : {}),
    hpMax: char.hpMax,
    sobreescudoMax: char.sobreescudoMax,
    criadoEm: char.criadoEm,
    atributos: char.atributos,
  };
}

function transacaoParaFirestore(tx: TransactionDocument): DocumentData {
  return {
    uid: tx.uid,
    tipo: tx.tipo,
    quantidade: tx.quantidade,
    moeda: tx.moeda || 'ouro',
    motivo: tx.motivo,
    timestamp: tx.timestamp,
    ...(tx.chave ? { chave: tx.chave } : {}),
    ...(typeof tx.saldoAntes === 'number' ? { saldoAntes: tx.saldoAntes } : {}),
    ...(typeof tx.saldoDepois === 'number' ? { saldoDepois: tx.saldoDepois } : {}),
    ...(tx.operacao ? { operacao: tx.operacao } : {}),
    ...(typeof tx.ordem === 'number' ? { ordem: tx.ordem } : {}),
    ...(tx.semRegistro ? { semRegistro: true } : {}),
  };
}

/** Id do documento de preços do Mercado (a chave tem ":" e ids de item): seguro para o Firestore. */
const chaveDoPreco = (chave: string) => `p_${Buffer.from(chave, 'utf8').toString('base64url')}`;

/** Remove `undefined` (o Firestore rejeita) mantendo o resto do objeto. */
function semUndefined<T>(valor: T): T {
  return JSON.parse(JSON.stringify(valor)) as T;
}

/** A guilda como vai para o banco (com a quantidade de membros guardada para a lista das maiores). */
export function guildaParaFirestore(g: GuildaDocumento): DocumentData {
  return semUndefined({ ...g, nomeBusca: chaveDoNomeDaGuilda(g.nome), quantidadeMembros: g.membros.length });
}

class ContextoFirestore implements ContextoTransacao {
  private personagens = new Map<string, CharacterDocument>();
  /** Como cada personagem estava no banco antes desta transação (para fechar o extrato, 6.5-3). */
  private lidos = new Map<string, CharacterDocument | null>();
  private cadastrosDaRede = new Map<string, CadastrosDaRede>();
  private recrutamento = new Map<string, Record<string, unknown>>();
  private historias = new Map<string, EstadoDaHistoria>();
  private amigos = new Map<string, AmigosDoJogador>();
  private docsDeGuerra = new Map<string, DocDeGuerra>();
  /** null = apagar. */
  private anuncios = new Map<string, AnuncioDoMercado | null>();
  private precos = new Map<string, number[]>();
  private leiloes = new Map<string, LeilaoDoDia>();
  private arena = new Map<string, EntradaDaArena>();
  private replaysDaArena = new Map<string, ReplayDaArena>();
  private campeonatos = new Map<string, CampeonatoDoDia>();
  private canaisDoChat = new Map<string, CanalDocumento>();
  private nomes = new Map<string, { uid: string; nome: string }>();
  private transacoes: TransactionDocument[] = [];
  private combates = new Map<string, RegistroCombate>();
  /** null = apagar. */
  private guildas = new Map<string, GuildaDocumento | null>();
  private nomesDeGuilda = new Map<string, { guildaId: string; nome: string } | null>();
  private chefeSemanal = new Map<string, EntradaDoChefeSemanal>();
  private chefeMundial = new Map<string, EntradaDoChefeMundial>();
  private pocoDoDia = new Map<string, EntradaDoPoco>();
  private codigosDePresente = new Map<string, CodigoDePresente>();
  /** null = apagar. */
  private partys = new Map<string, PartyDocumento | null>();

  constructor(
    private readonly db: Firestore,
    private readonly tx: Transaction
  ) {}

  async lerPersonagem(uid: string): Promise<CharacterDocument | null> {
    const pendente = this.personagens.get(uid);
    if (pendente) return structuredClone(pendente);
    const snap = await this.tx.get(this.db.collection('characters').doc(uid));
    const data = snap.exists ? snap.data() : undefined;
    const lido = data ? personagemDoFirestore(uid, data) : null;
    if (!this.lidos.has(uid)) this.lidos.set(uid, lido ? structuredClone(lido) : null);
    return lido;
  }

  gravarPersonagem(personagem: CharacterDocument): void {
    this.personagens.set(personagem.uid, structuredClone(personagem));
  }

  async lerDonoDoNome(chaveNome: string): Promise<string | null> {
    const pendente = this.nomes.get(chaveNome);
    if (pendente) return pendente.uid;
    const snap = await this.tx.get(this.db.collection('nomes').doc(chaveNome));
    const uid = snap.exists ? snap.data()?.uid : null;
    return typeof uid === 'string' ? uid : null;
  }

  reservarNome(chaveNome: string, uid: string, nome: string): void {
    this.nomes.set(chaveNome, { uid, nome });
  }

  registrarTransacao(transacao: TransactionDocument): void {
    this.transacoes.push({ ...transacao });
  }

  async lerCombate(id: string): Promise<RegistroCombate | null> {
    const pendente = this.combates.get(id);
    if (pendente) return structuredClone(pendente);
    const snap = await this.tx.get(this.db.collection('combates').doc(id));
    return snap.exists ? (snap.data() as RegistroCombate) : null;
  }

  async lerEntradaChefeSemanal(semana: string, guildaId: string): Promise<EntradaDoChefeSemanal | null> {
    const pendente = this.chefeSemanal.get(`${semana}/${guildaId}`);
    if (pendente) return structuredClone(pendente);
    const snap = await this.tx.get(this.db.collection('chefeSemanal').doc(semana).collection('guildas').doc(guildaId));
    return snap.exists ? entradaDoDocumento(snap.data()) : null;
  }

  gravarEntradaChefeSemanal(entrada: EntradaDoChefeSemanal): void {
    this.chefeSemanal.set(`${entrada.semana}/${entrada.guildaId}`, structuredClone(entrada));
  }

  async lerEntradaChefeMundial(dia: string, uid: string, oculto = false): Promise<EntradaDoChefeMundial | null> {
    const pendente = this.chefeMundial.get(`${dia}/${uid}/${oculto ? 'o' : 'p'}`);
    if (pendente) return structuredClone(pendente);
    const snap = await this.tx.get(this.db.collection('chefeMundial').doc(dia).collection(oculto ? 'ocultos' : 'jogadores').doc(uid));
    return snap.exists ? entradaMundialDoDocumento(snap.data()) : null;
  }

  gravarEntradaChefeMundial(entrada: EntradaDoChefeMundial): void {
    this.chefeMundial.set(`${entrada.dia}/${entrada.uid}/${entrada.oculto ? 'o' : 'p'}`, structuredClone(entrada));
  }

  async lerEntradaDoPoco(dia: string, uid: string, oculto = false): Promise<EntradaDoPoco | null> {
    const pendente = this.pocoDoDia.get(`${dia}/${uid}/${oculto ? 'o' : 'p'}`);
    if (pendente) return structuredClone(pendente);
    const snap = await this.tx.get(this.db.collection('pocoDoDia').doc(dia).collection(oculto ? 'ocultos' : 'jogadores').doc(uid));
    return snap.exists ? entradaDoPocoDoDocumento(snap.data()) : null;
  }

  gravarEntradaDoPoco(entrada: EntradaDoPoco): void {
    this.pocoDoDia.set(`${entrada.dia}/${entrada.uid}/${entrada.oculto ? 'o' : 'p'}`, structuredClone(entrada));
  }

  async lerMensagemGeral(id: string): Promise<MensagemGeral | null> {
    const snap = await this.tx.get(this.db.collection('correioGeral').doc(id));
    return snap.exists ? mensagemDoDocumento(snap.data()) : null;
  }

  async lerCodigoDePresente(codigo: string): Promise<CodigoDePresente | null> {
    const pendente = this.codigosDePresente.get(codigo);
    if (pendente) return structuredClone(pendente);
    const snap = await this.tx.get(this.db.collection('codigosDePresente').doc(codigo));
    return snap.exists ? codigoDoDocumento(snap.data()) : null;
  }

  gravarCodigoDePresente(c: CodigoDePresente): void {
    this.codigosDePresente.set(c.codigo, structuredClone(c));
  }

  async lerCadastrosDaRede(marca: string): Promise<CadastrosDaRede | null> {
    const pendente = this.cadastrosDaRede.get(marca);
    if (pendente) return structuredClone(pendente);
    const snap = await this.tx.get(this.db.collection('cadastrosDaRede').doc(marca));
    return snap.exists ? cadastrosDaRedeDoDocumento(marca, snap.data()) : null;
  }

  async lerRecrutamento(id: string): Promise<Record<string, unknown> | null> {
    const pendente = this.recrutamento.get(id);
    if (pendente) return structuredClone(pendente);
    const snap = await this.tx.get(this.db.collection('recrutamento').doc(id));
    return snap.exists ? (snap.data() as Record<string, unknown>) : null;
  }

  gravarRecrutamento(id: string, dados: Record<string, unknown>): void {
    this.recrutamento.set(id, structuredClone(dados));
  }

  async lerHistoria(uid: string): Promise<EstadoDaHistoria> {
    const pendente = this.historias.get(uid);
    if (pendente) return structuredClone(pendente);
    const snap = await this.tx.get(this.db.collection('historias').doc(uid));
    return historiaDoDocumento(snap.exists ? snap.data() : undefined);
  }

  async lerAmigos(uid: string): Promise<AmigosDoJogador> {
    const pendente = this.amigos.get(uid);
    if (pendente) return structuredClone(pendente);
    const snap = await this.tx.get(this.db.collection('amigos').doc(uid));
    return amigosDoDocumento(snap.exists ? snap.data() : undefined);
  }

  gravarAmigos(uid: string, amigos: AmigosDoJogador): void {
    this.amigos.set(uid, structuredClone(amigos));
  }

  async lerDocDeGuerra(id: string): Promise<DocDeGuerra | null> {
    const pendente = this.docsDeGuerra.get(id);
    if (pendente) return structuredClone(pendente);
    const snap = await this.tx.get(this.db.collection('guerras').doc(id));
    return snap.exists ? (snap.data() as DocDeGuerra) : null;
  }

  gravarDocDeGuerra(id: string, dados: DocDeGuerra): void {
    this.docsDeGuerra.set(id, structuredClone(dados));
  }

  /** Lê os documentos já gravados que batem com o filtro (igualdades; não vê o que esta transação ainda vai gravar). */
  async listarDocsDeGuerra(filtro: FiltroDeGuerra): Promise<DocDeGuerra[]> {
    let q: FirebaseFirestore.Query = this.db.collection('guerras');
    for (const [campo, valor] of Object.entries(filtro)) q = q.where(campo, '==', valor);
    const snap = await this.tx.get(q);
    return snap.docs.map((d) => d.data() as DocDeGuerra);
  }

  gravarHistoria(uid: string, estado: EstadoDaHistoria): void {
    this.historias.set(uid, structuredClone(estado));
  }

  gravarCadastrosDaRede(c: CadastrosDaRede): void {
    this.cadastrosDaRede.set(c.marca, structuredClone(c));
  }

  async lerAnuncioDoMercado(id: string): Promise<AnuncioDoMercado | null> {
    if (this.anuncios.has(id)) return structuredClone(this.anuncios.get(id) ?? null);
    const snap = await this.tx.get(this.db.collection('mercado').doc(id));
    return snap.exists ? anuncioDoDocumento(id, snap.data()) : null;
  }

  gravarAnuncioDoMercado(a: AnuncioDoMercado): void {
    this.anuncios.set(a.id, structuredClone(a));
  }

  apagarAnuncioDoMercado(id: string): void {
    this.anuncios.set(id, null);
  }

  async lerPrecosDoMercado(chave: string): Promise<number[]> {
    const pendente = this.precos.get(chave);
    if (pendente) return [...pendente];
    const snap = await this.tx.get(this.db.collection('mercadoPrecos').doc(chaveDoPreco(chave)));
    const v = snap.exists ? snap.data()?.precos : null;
    return Array.isArray(v) ? v.filter((n): n is number => typeof n === 'number' && Number.isFinite(n)) : [];
  }

  gravarPrecosDoMercado(chave: string, precos: number[]): void {
    this.precos.set(chave, [...precos]);
  }

  async lerLeilao(dia: string): Promise<LeilaoDoDia | null> {
    const pendente = this.leiloes.get(dia);
    if (pendente) return structuredClone(pendente);
    const snap = await this.tx.get(this.db.collection('leilao').doc(dia));
    return snap.exists ? leilaoDoDocumento(dia, snap.data()) : null;
  }

  gravarLeilao(l: LeilaoDoDia): void {
    this.leiloes.set(l.dia, structuredClone(l));
  }

  async lerEntradaDaArena(semana: string, uid: string, oculto = false, modo: ModoDaArena = 'arena'): Promise<EntradaDaArena | null> {
    const pendente = this.arena.get(`${modo}/${semana}/${uid}/${oculto ? 'o' : 'p'}`);
    if (pendente) return structuredClone(pendente);
    const snap = await this.tx.get(this.db.collection(colecaoDaArena(modo)).doc(semana).collection(oculto ? 'ocultos' : 'jogadores').doc(uid));
    return snap.exists ? entradaDaArenaDoDocumento(snap.data()) : null;
  }

  gravarEntradaDaArena(entrada: EntradaDaArena): void {
    this.arena.set(`${entrada.modo ?? 'arena'}/${entrada.semana}/${entrada.uid}/${entrada.oculto ? 'o' : 'p'}`, structuredClone(entrada));
  }

  gravarReplayDaArena(replay: ReplayDaArena): void {
    this.replaysDaArena.set(replay.id, structuredClone(replay));
  }

  async lerCampeonato(dia: string): Promise<CampeonatoDoDia | null> {
    const pendente = this.campeonatos.get(dia);
    if (pendente) return structuredClone(pendente);
    const snap = await this.tx.get(this.db.collection('campeonatos').doc(dia));
    return snap.exists ? campeonatoDoDocumento(dia, snap.data()) : null;
  }

  gravarCampeonato(c: CampeonatoDoDia): void {
    this.campeonatos.set(c.dia, structuredClone(c));
  }

  async lerCanalDoChat(id: string): Promise<CanalDocumento | null> {
    const pendente = this.canaisDoChat.get(id);
    if (pendente) return structuredClone(pendente);
    const snap = await this.tx.get(this.db.collection('chat').doc(id));
    return snap.exists ? canalDoDocumento(id, snap.data()) : null;
  }

  gravarCanalDoChat(c: CanalDocumento): void {
    this.canaisDoChat.set(c.id, structuredClone(c));
  }

  async lerParty(id: string): Promise<PartyDocumento | null> {
    if (this.partys.has(id)) {
      const pendente = this.partys.get(id);
      return pendente ? structuredClone(pendente) : null;
    }
    const snap = await this.tx.get(this.db.collection('partys').doc(id));
    return snap.exists ? partyDoDocumento(id, snap.data()) : null;
  }

  gravarParty(party: PartyDocumento): void {
    this.partys.set(party.id, structuredClone(party));
  }

  apagarParty(id: string): void {
    this.partys.set(id, null);
  }

  gravarCombate(registro: RegistroCombate): void {
    this.combates.set(registro.id, structuredClone(registro));
  }

  async lerGuilda(id: string): Promise<GuildaDocumento | null> {
    if (this.guildas.has(id)) {
      const pendente = this.guildas.get(id);
      return pendente ? structuredClone(pendente) : null;
    }
    const snap = await this.tx.get(this.db.collection('guildas').doc(id));
    return snap.exists ? guildaDoDocumento(id, snap.data()) : null;
  }

  gravarGuilda(guilda: GuildaDocumento): void {
    this.guildas.set(guilda.id, structuredClone(guilda));
  }

  apagarGuilda(id: string): void {
    this.guildas.set(id, null);
  }

  async lerDonoDoNomeDeGuilda(chave: string): Promise<string | null> {
    if (this.nomesDeGuilda.has(chave)) return this.nomesDeGuilda.get(chave)?.guildaId ?? null;
    const snap = await this.tx.get(this.db.collection('nomesDeGuilda').doc(chave));
    const id = snap.exists ? snap.data()?.guildaId : null;
    return typeof id === 'string' ? id : null;
  }

  reservarNomeDeGuilda(chave: string, guildaId: string, nome: string): void {
    this.nomesDeGuilda.set(chave, { guildaId, nome });
  }

  liberarNomeDeGuilda(chave: string): void {
    this.nomesDeGuilda.set(chave, null);
  }

  /** Aplica todas as gravações pendentes na transação (depois de todas as leituras). */
  aplicar(operacao: string): void {
    const extrato = fecharExtrato(operacao, this.lidos, this.personagens, this.transacoes);
    tratarDivergencias(operacao, extrato.divergencias);
    const revisoes = observarJogadores(operacao, this.lidos, this.personagens, extrato.transacoes, extrato.divergencias);
    for (const r of revisoes) this.tx.set(this.db.collection('revisao').doc(r.id), semUndefined(r));
    for (const [uid, h] of this.historias) this.tx.set(this.db.collection('historias').doc(uid), semUndefined(h));
    for (const [uid, a] of this.amigos) this.tx.set(this.db.collection('amigos').doc(uid), semUndefined(a));
    for (const [id, d] of this.docsDeGuerra) this.tx.set(this.db.collection('guerras').doc(id), semUndefined(d));
    for (const c of this.codigosDePresente.values()) this.tx.set(this.db.collection('codigosDePresente').doc(c.codigo), semUndefined(c));
    for (const [id, d] of this.recrutamento) this.tx.set(this.db.collection('recrutamento').doc(id), semUndefined(d));
    for (const c of this.cadastrosDaRede.values()) this.tx.set(this.db.collection('cadastrosDaRede').doc(c.marca), { contas: c.contas });
    for (const [id, a] of this.anuncios) {
      const ref = this.db.collection('mercado').doc(id);
      if (a) this.tx.set(ref, semUndefined({ ...a, id: undefined }));
      else this.tx.delete(ref);
    }
    for (const [chave, precos] of this.precos) this.tx.set(this.db.collection('mercadoPrecos').doc(chaveDoPreco(chave)), { precos });
    for (const l of this.leiloes.values()) this.tx.set(this.db.collection('leilao').doc(l.dia), semUndefined({ itens: l.itens }));
    for (const e of this.arena.values()) this.tx.set(this.db.collection(colecaoDaArena(e.modo)).doc(e.semana).collection(e.oculto ? 'ocultos' : 'jogadores').doc(e.uid), semUndefined(e));
    for (const r of this.replaysDaArena.values()) this.tx.set(this.db.collection('arenaReplays').doc(r.id), semUndefined(r));
    // o Firestore não guarda lista dentro de lista: cada rodada vai como { lutas }
    for (const c of this.canaisDoChat.values()) this.tx.set(this.db.collection('chat').doc(c.id), semUndefined({ mensagens: c.mensagens }));
    for (const c of this.campeonatos.values()) this.tx.set(this.db.collection('campeonatos').doc(c.dia), semUndefined({ ...c, rodadas: c.rodadas.map((lutas) => ({ lutas })) }));
    for (const [uid, personagem] of this.personagens) {
      this.tx.set(this.db.collection('characters').doc(uid), personagemParaFirestore(personagem));
    }
    for (const [chave, dono] of this.nomes) {
      this.tx.set(this.db.collection('nomes').doc(chave), {
        uid: dono.uid,
        nome: dono.nome,
        criadoEm: new Date().toISOString(),
      });
    }
    for (const transacao of extrato.transacoes) {
      const id = transacao.id || `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      this.tx.create(this.db.collection('transactions').doc(id), transacaoParaFirestore(transacao));
    }
    for (const [id, registro] of this.combates) {
      this.tx.create(this.db.collection('combates').doc(id), semUndefined(registro));
    }
    for (const [id, guilda] of this.guildas) {
      const ref = this.db.collection('guildas').doc(id);
      if (guilda) this.tx.set(ref, guildaParaFirestore(guilda));
      else this.tx.delete(ref);
    }
    for (const [id, party] of this.partys) {
      const ref = this.db.collection('partys').doc(id);
      if (party) this.tx.set(ref, semUndefined(party));
      else this.tx.delete(ref);
    }
    for (const e of this.chefeSemanal.values()) {
      this.tx.set(this.db.collection('chefeSemanal').doc(e.semana).collection('guildas').doc(e.guildaId), semUndefined(e));
    }
    for (const e of this.chefeMundial.values()) {
      this.tx.set(this.db.collection('chefeMundial').doc(e.dia).collection(e.oculto ? 'ocultos' : 'jogadores').doc(e.uid), semUndefined(e));
    }
    for (const e of this.pocoDoDia.values()) {
      this.tx.set(this.db.collection('pocoDoDia').doc(e.dia).collection(e.oculto ? 'ocultos' : 'jogadores').doc(e.uid), semUndefined(e));
    }
    for (const [chave, dono] of this.nomesDeGuilda) {
      const ref = this.db.collection('nomesDeGuilda').doc(chave);
      if (dono) this.tx.set(ref, { guildaId: dono.guildaId, nome: dono.nome, criadoEm: new Date().toISOString() });
      else this.tx.delete(ref);
    }
  }
}

export function criarRepositorioFirestore(db: Firestore): Repositorio {
  const transacaoAtiva = new AsyncLocalStorage<string>();

  async function lerComRetry<T>(operacao: string, ler: () => Promise<T>): Promise<T> {
    let ultimoErro: unknown;
    for (let tentativa = 1; tentativa <= TENTATIVAS_LEITURA; tentativa++) {
      try {
        return await comTimeout(ler(), TIMEOUT_LEITURA_MS);
      } catch (error) {
        ultimoErro = error;
        const { codigo, mensagem } = descreverErro(error);
        const transitorio = CODIGOS_TRANSITORIOS.has(codigo) || error instanceof ErroTimeout;
        registrarLog(transitorio && tentativa < TENTATIVAS_LEITURA ? 'WARNING' : 'ERROR', 'firestore.leitura_falhou', {
          operacao,
          tentativa,
          codigo,
          mensagem,
        });
        if (!transitorio) break;
        if (tentativa < TENTATIVAS_LEITURA) await esperar(200 * 2 ** (tentativa - 1));
      }
    }
    throw new ErroPersistencia(operacao, ultimoErro);
  }

  return {
    async executarTransacao<T>(operacao: string, fn: (ctx: ContextoTransacao) => Promise<T>) {
      const externa = transacaoAtiva.getStore();
      if (externa) {
        throw new Error(`Transação "${operacao}" aberta dentro de "${externa}": use o contexto recebido.`);
      }

      const inicio = Date.now();
      try {
        // runTransaction já reexecuta em caso de conflito (ABORTED). Não há retry extra aqui:
        // depois de um timeout a gravação pode ter acontecido, e repetir duplicaria o efeito.
        const resultado = await comTimeout(
          transacaoAtiva.run(operacao, () =>
            db.runTransaction(async (tx) => {
              const ctx = new ContextoFirestore(db, tx);
              const valor = await fn(ctx);
              ctx.aplicar(operacao);
              return valor;
            })
          ),
          TIMEOUT_TRANSACAO_MS
        );
        return resultado;
      } catch (error) {
        // Erros de regra do jogo (saldo insuficiente, nome em uso...) sobem como estão
        const { codigo, mensagem } = descreverErro(error);
        const ehErroDoBanco =
          error instanceof ErroTimeout ||
          (typeof (error as { code?: unknown })?.code === 'number');
        if (!ehErroDoBanco) throw error;

        registrarLog('ERROR', 'firestore.transacao_falhou', {
          operacao,
          codigo,
          mensagem,
          duracaoMs: Date.now() - inicio,
        });
        throw new ErroPersistencia(operacao, error);
      }
    },

    async lerHistoria(uid: string) {
      return lerComRetry(`lerHistoria:${uid}`, async () => {
        const snap = await db.collection('historias').doc(uid).get();
        return historiaDoDocumento(snap.exists ? snap.data() : undefined);
      });
    },

    async lerDocDeGuerra(id: string) {
      return lerComRetry(`lerDocDeGuerra:${id}`, async () => {
        const snap = await db.collection('guerras').doc(id).get();
        return snap.exists ? (snap.data() as DocDeGuerra) : null;
      });
    },

    async listarDocsDeGuerra(filtro: FiltroDeGuerra) {
      return lerComRetry(`listarDocsDeGuerra:${JSON.stringify(filtro)}`, async () => {
        let q: FirebaseFirestore.Query = db.collection('guerras');
        for (const [campo, valor] of Object.entries(filtro)) q = q.where(campo, '==', valor);
        const snap = await q.get();
        return snap.docs.map((d) => d.data() as DocDeGuerra);
      });
    },

    async lerAmigos(uid: string) {
      return lerComRetry(`lerAmigos:${uid}`, async () => {
        const snap = await db.collection('amigos').doc(uid).get();
        return amigosDoDocumento(snap.exists ? snap.data() : undefined);
      });
    },

    async lerPersonagem(uid: string) {
      return lerComRetry(`lerPersonagem:${uid}`, async () => {
        const snap = await db.collection('characters').doc(uid).get();
        const data = snap.exists ? snap.data() : undefined;
        return data ? personagemDoFirestore(uid, data) : null;
      });
    },

    async lerGuilda(id: string) {
      return lerComRetry(`lerGuilda:${id}`, async () => {
        const snap = await db.collection('guildas').doc(id).get();
        return snap.exists ? guildaDoDocumento(id, snap.data()) : null;
      });
    },

    async listarChefeSemanal(semana: string, limite: number) {
      return lerComRetry(`listarChefeSemanal:${semana}`, async () => {
        const snap = await db.collection('chefeSemanal').doc(semana).collection('guildas').orderBy('total', 'desc').limit(limite).get();
        return snap.docs.flatMap((d) => entradaDoDocumento(d.data()) ?? []);
      });
    },

    async contarGuildasAcimaNoChefeSemanal(semana: string, total: number) {
      return lerComRetry(`contarChefeSemanal:${semana}`, async () => {
        const snap = await db.collection('chefeSemanal').doc(semana).collection('guildas').where('total', '>', total).count().get();
        return snap.data().count;
      });
    },

    async lerEntradaChefeSemanal(semana: string, guildaId: string) {
      return lerComRetry(`lerChefeSemanal:${semana}`, async () => {
        const snap = await db.collection('chefeSemanal').doc(semana).collection('guildas').doc(guildaId).get();
        return snap.exists ? entradaDoDocumento(snap.data()) : null;
      });
    },

    async lerParty(id: string) {
      return lerComRetry(`lerParty:${id}`, async () => {
        const snap = await db.collection('partys').doc(id).get();
        return snap.exists ? partyDoDocumento(id, snap.data()) : null;
      });
    },

    async listarChefeMundial(dia: string, limite: number) {
      return lerComRetry(`listarChefeMundial:${dia}`, async () => {
        const snap = await db.collection('chefeMundial').doc(dia).collection('jogadores').orderBy('dano', 'desc').limit(limite).get();
        return snap.docs.flatMap((d) => entradaMundialDoDocumento(d.data()) ?? []);
      });
    },

    async contarAcimaNoChefeMundial(dia: string, dano: number) {
      return lerComRetry(`contarChefeMundial:${dia}`, async () => {
        const snap = await db.collection('chefeMundial').doc(dia).collection('jogadores').where('dano', '>', dano).count().get();
        return snap.data().count;
      });
    },

    async listarPoco(dia: string, limite: number) {
      return lerComRetry(`listarPoco:${dia}`, async () => {
        const snap = await db.collection('pocoDoDia').doc(dia).collection('jogadores').orderBy('pontos', 'desc').limit(limite).get();
        return snap.docs.flatMap((d) => entradaDoPocoDoDocumento(d.data()) ?? []);
      });
    },

    async contarAcimaNoPoco(dia: string, pontos: number) {
      return lerComRetry(`contarPoco:${dia}`, async () => {
        const snap = await db.collection('pocoDoDia').doc(dia).collection('jogadores').where('pontos', '>', pontos).count().get();
        return snap.data().count;
      });
    },

    async lerEntradaDoPoco(dia: string, uid: string, oculto = false) {
      return lerComRetry(`lerPoco:${dia}`, async () => {
        const snap = await db.collection('pocoDoDia').doc(dia).collection(oculto ? 'ocultos' : 'jogadores').doc(uid).get();
        return snap.exists ? entradaDoPocoDoDocumento(snap.data()) : null;
      });
    },

    async lerEntradaChefeMundial(dia: string, uid: string, oculto = false) {
      return lerComRetry(`lerChefeMundial:${dia}`, async () => {
        const snap = await db.collection('chefeMundial').doc(dia).collection(oculto ? 'ocultos' : 'jogadores').doc(uid).get();
        return snap.exists ? entradaMundialDoDocumento(snap.data()) : null;
      });
    },

    async listarMensagensGerais(desde: string, limite: number) {
      return lerComRetry('listarMensagensGerais', async () => {
        const snap = await db.collection('correioGeral').where('criadaEm', '>=', desde).orderBy('criadaEm', 'desc').limit(limite).get();
        return snap.docs.flatMap((d) => mensagemDoDocumento(d.data()) ?? []);
      });
    },

    async listarCodigosDePresente(limite: number) {
      return lerComRetry('listarCodigosDePresente', async () => {
        const snap = await db.collection('codigosDePresente').orderBy('criadoEm', 'desc').limit(limite).get();
        return snap.docs.flatMap((d) => codigoDoDocumento(d.data()) ?? []);
      });
    },

    async gravarMensagemGeral(mensagem: MensagemGeral) {
      await gravarSimples(`gravarMensagemGeral:${mensagem.id}`, () => db.collection('correioGeral').doc(mensagem.id).set(semUndefined(mensagem)));
    },

    async listarRevisoesPendentes(limite: number) {
      return lerComRetry('listarRevisoesPendentes', async () => {
        // sem orderBy: ordenar no banco pediria um índice composto; a fila é pequena
        const snap = await db.collection('revisao').where('revisada', '==', false).get();
        return snap.docs
          .map((d) => revisaoDoDocumento(d.id, d.data()))
          .filter((r): r is EntradaDeRevisao => r !== null)
          .sort((a, b) => b.criadaEm.localeCompare(a.criadaEm))
          .slice(0, limite);
      });
    },

    async listarAnunciosDoMercado() {
      return lerComRetry('listarAnunciosDoMercado', async () => {
        const snap = await db.collection('mercado').get();
        return snap.docs.map((d) => anuncioDoDocumento(d.id, d.data())).filter((a): a is AnuncioDoMercado => a !== null);
      });
    },

    async lerLeilao(dia: string) {
      return lerComRetry(`lerLeilao:${dia}`, async () => {
        const snap = await db.collection('leilao').doc(dia).get();
        return snap.exists ? leilaoDoDocumento(dia, snap.data()) : null;
      });
    },

    async lerEntradaDaArena(semana: string, uid: string, oculto = false, modo: ModoDaArena = 'arena') {
      return lerComRetry(`lerArena:${modo}:${semana}`, async () => {
        const snap = await db.collection(colecaoDaArena(modo)).doc(semana).collection(oculto ? 'ocultos' : 'jogadores').doc(uid).get();
        return snap.exists ? entradaDaArenaDoDocumento(snap.data()) : null;
      });
    },

    async listarArenaPerto(semana: string, pontos: number, acima: boolean, limite: number, modo: ModoDaArena = 'arena') {
      return lerComRetry(`listarArenaPerto:${modo}:${semana}`, async () => {
        const col = db.collection(colecaoDaArena(modo)).doc(semana).collection('jogadores');
        const snap = await (acima ? col.where('pontos', '>=', pontos).orderBy('pontos', 'asc') : col.where('pontos', '<', pontos).orderBy('pontos', 'desc')).limit(limite).get();
        return snap.docs.flatMap((d) => entradaDaArenaDoDocumento(d.data()) ?? []);
      });
    },

    async listarArenaTopo(semana: string, limite: number, modo: ModoDaArena = 'arena') {
      return lerComRetry(`listarArenaTopo:${modo}:${semana}`, async () => {
        const snap = await db.collection(colecaoDaArena(modo)).doc(semana).collection('jogadores').orderBy('pontos', 'desc').limit(limite).get();
        return snap.docs.flatMap((d) => entradaDaArenaDoDocumento(d.data()) ?? []);
      });
    },

    async contarAcimaNaArena(semana: string, pontos: number, modo: ModoDaArena = 'arena') {
      return lerComRetry(`contarArena:${modo}:${semana}`, async () => {
        const snap = await db.collection(colecaoDaArena(modo)).doc(semana).collection('jogadores').where('pontos', '>', pontos).count().get();
        return snap.data().count;
      });
    },

    async lerCanalDoChat(id: string) {
      return lerComRetry(`lerCanalDoChat:${id}`, async () => {
        const snap = await db.collection('chat').doc(id).get();
        return snap.exists ? canalDoDocumento(id, snap.data()) : null;
      });
    },

    async lerCampeonato(dia: string) {
      return lerComRetry(`lerCampeonato:${dia}`, async () => {
        const snap = await db.collection('campeonatos').doc(dia).get();
        return snap.exists ? campeonatoDoDocumento(dia, snap.data()) : null;
      });
    },

    async lerReplayDaArena(id: string) {
      return lerComRetry(`lerReplayDaArena:${id}`, async () => {
        const snap = await db.collection('arenaReplays').doc(id).get();
        return snap.exists ? (snap.data() as ReplayDaArena) : null;
      });
    },

    async lerAnuncioDoMercado(id: string) {
      return lerComRetry(`lerAnuncioDoMercado:${id}`, async () => {
        const snap = await db.collection('mercado').doc(id).get();
        return snap.exists ? anuncioDoDocumento(id, snap.data()) : null;
      });
    },

    async gravarRevisao(entrada: EntradaDeRevisao) {
      await gravarSimples(`gravarRevisao:${entrada.id}`, () => db.collection('revisao').doc(entrada.id).set(semUndefined(entrada)));
    },

    async marcarRevisoes(ids: readonly string[], por: string, em: string) {
      let n = 0;
      for (const id of ids) {
        const ref = db.collection('revisao').doc(id);
        const snap = await lerComRetry(`lerRevisao:${id}`, () => ref.get());
        if (!snap.exists) continue;
        await gravarSimples(`marcarRevisao:${id}`, () => ref.set({ revisada: true, revisadaPor: por, revisadaEm: em }, { merge: true }));
        n++;
      }
      return n;
    },

    async listarPartys(limite: number) {
      return lerComRetry('listarPartys', async () => {
        const snap = await db.collection('partys').orderBy('atualizadaEm', 'desc').limit(limite).get();
        return snap.docs.flatMap((d) => partyDoDocumento(d.id, d.data()) ?? []);
      });
    },

    async listarGuildas(limite: number) {
      return lerComRetry('listarGuildas', async () => {
        const snap = await db.collection('guildas').orderBy('quantidadeMembros', 'desc').limit(limite).get();
        return snap.docs.flatMap((d) => guildaDoDocumento(d.id, d.data()) ?? []);
      });
    },

    async buscarGuildasPorPrefixo(prefixo: string, limite: number) {
      return lerComRetry(`buscarGuildas:${prefixo}`, async () => {
        const snap = await db.collection('guildas').where('nomeBusca', '>=', prefixo).where('nomeBusca', '<', `${prefixo}\uf8ff`).orderBy('nomeBusca').limit(limite).get();
        return snap.docs.flatMap((d) => guildaDoDocumento(d.id, d.data()) ?? []);
      });
    },

    async consultarTopo(campo: CampoDoRanking, limite: number) {
      return lerComRetry(`consultarTopo:${campo}`, async () => {
        const snap = await db.collection('characters').orderBy(campo, 'desc').limit(limite).select(...CAMPOS_DO_RESUMO_PUBLICO, campo).get();
        return snap.docs.flatMap((d) => {
          const r = resumoPublicoDoDocumento(d.data(), campo, d.id);
          return r ? [r] : [];
        });
      });
    },

    async consultarEscada(marcoId: string, limite: number) {
      const caminho = new FieldPath('eventos', 'escada', marcoId);
      return lerComRetry(`consultarEscada:${marcoId}`, async () => {
        const snap = await db.collection('characters').orderBy(caminho).limit(limite).select(...CAMPOS_DO_RESUMO_PUBLICO, 'cosmeticosEquipados', caminho).get();
        return snap.docs.flatMap((d) => {
          const data = d.data();
          const em = (data.eventos as { escada?: Record<string, unknown> } | undefined)?.escada?.[marcoId];
          if (typeof data.nome !== 'string' || !data.nome || typeof em !== 'string') return [];
          const skin = (data.cosmeticosEquipados as { skin?: unknown } | undefined)?.skin;
          return [{ uid: d.id, nome: data.nome, avatarId: texto(data.avatarId), classeId: texto(data.classeId), ...(typeof skin === 'string' && skin ? { skinId: skin } : {}), escondido: data.escondidoNoRanking === true, em }];
        });
      });
    },

    async contarNaEscadaAntes(marcoId: string, em: string) {
      return lerComRetry(`contarNaEscadaAntes:${marcoId}`, async () => {
        const snap = await db.collection('characters').where(new FieldPath('eventos', 'escada', marcoId), '<', em).count().get();
        return snap.data().count;
      });
    },

    async buscarPorPrefixo(prefixo: string, limite: number) {
      return lerComRetry(`buscarPorPrefixo:${prefixo}`, async () => {
        const snap = await db
          .collection('characters')
          .where('nomeBusca', '>=', prefixo)
          .where('nomeBusca', '<', `${prefixo}\uf8ff`)
          .orderBy('nomeBusca')
          .limit(limite)
          .select(...CAMPOS_DO_RESUMO_PUBLICO)
          .get();
        return snap.docs.flatMap((d) => {
          const r = resumoPublicoDoDocumento(d.data());
          return r ? [r] : [];
        });
      });
    },

    async lerRanking(criterio: CriterioDeRanking) {
      return lerComRetry(`lerRanking:${criterio}`, async () => {
        const snap = await db.collection('ranking').doc(criterio).get();
        return snap.exists ? rankingDoDocumento(criterio, snap.data()) : null;
      });
    },

    async gravarRanking(ranking: RankingGuardado) {
      await gravarSimples(`gravarRanking:${ranking.criterio}`, () => db.collection('ranking').doc(ranking.criterio).set({ atualizadoEm: ranking.atualizadoEm, entradas: ranking.entradas }));
    },

    async lerDonoDoNome(chaveNome: string) {
      return lerComRetry(`lerDonoDoNome:${chaveNome}`, async () => {
        const snap = await db.collection('nomes').doc(chaveNome).get();
        const uid = snap.exists ? snap.data()?.uid : null;
        return typeof uid === 'string' ? uid : null;
      });
    },

    async lerRevogacaoSessoes(uid: string) {
      return lerComRetry(`lerRevogacao:${uid}`, async () => {
        const snap = await db.collection('revogacoes').doc(uid).get();
        const valor = snap.exists ? snap.data()?.revogadoEm : null;
        return typeof valor === 'number' ? valor : null;
      });
    },

    async gravarRevogacaoSessoes(uid: string, revogadoEmSegundos: number) {
      try {
        await comTimeout(
          db.collection('revogacoes').doc(uid).set({
            revogadoEm: revogadoEmSegundos,
            atualizadoEm: new Date().toISOString(),
          }),
          TIMEOUT_LEITURA_MS
        );
      } catch (error) {
        const { codigo, mensagem } = descreverErro(error);
        registrarLog('ERROR', 'firestore.gravacao_falhou', {
          operacao: 'gravarRevogacao',
          codigo,
          mensagem,
        });
        throw new ErroPersistencia(`gravarRevogacao:${uid}`, error);
      }
    },

    async lerPapelMestre(uid: string) {
      return lerComRetry(`lerPapelMestre:${uid}`, async () => {
        const snap = await db.collection('mestres').doc(uid).get();
        return snap.exists ? papelMestreDoDocumento(uid, snap.data()) : null;
      });
    },

    async gravarPapelMestre(papel: PapelMestreDocumento) {
      await gravarSimples(`gravarPapelMestre:${papel.uid}`, () =>
        db.collection('mestres').doc(papel.uid).set({
          papel: papel.papel,
          concedidoPor: papel.concedidoPor,
          concedidoEm: papel.concedidoEm,
          motivo: papel.motivo,
        })
      );
    },

    async removerPapelMestre(uid: string) {
      await gravarSimples(`removerPapelMestre:${uid}`, () => db.collection('mestres').doc(uid).delete());
    },

    async listarPapeisMestre() {
      return lerComRetry('listarPapeisMestre', async () => {
        const snap = await db.collection('mestres').get();
        return snap.docs.flatMap((d) => {
          const papel = papelMestreDoDocumento(d.id, d.data());
          return papel ? [papel] : [];
        });
      });
    },

    async registrarLogAdmin(entrada: EntradaLogAdmin) {
      const { id, ...dados } = entrada;
      // create() falha se o documento já existe: o log nunca é sobrescrito
      await gravarSimples(`registrarLogAdmin:${id}`, () => db.collection('logAdmin').doc(id).create(dados));
    },

    async listarLogAdmin(limite: number) {
      return lerComRetry('listarLogAdmin', async () => {
        const snap = await db.collection('logAdmin').orderBy('criadoEm', 'desc').limit(limite).get();
        return snap.docs.flatMap((d) => {
          const entrada = entradaLogDoDocumento(d.id, d.data());
          return entrada ? [entrada] : [];
        });
      });
    },

    async lerConteudo(chave: string) {
      return lerComRetry(`lerConteudo:${chave}`, async () => {
        const snap = await db.collection('conteudo').doc(chave).get();
        return snap.exists ? conteudoDoDocumento(chave, snap.data()) : null;
      });
    },

    async listarConteudos(tipo) {
      return lerComRetry(`listarConteudos:${tipo}`, async () => {
        // select(): a lista não traz o rascunho (que pode ser grande)
        const snap = await db.collection('conteudo').where('tipo', '==', tipo).select(...CAMPOS_DO_RESUMO).get();
        return snap.docs.flatMap((d) => {
          const resumo = resumoConteudoDoDocumento(d.id, d.data());
          return resumo ? [resumo] : [];
        });
      });
    },

    async criarConteudo(doc: ConteudoDocumento) {
      try {
        await comTimeout(db.collection('conteudo').doc(doc.chave).create(documentoDoConteudo(doc)), TIMEOUT_LEITURA_MS);
        return true;
      } catch (error) {
        // ALREADY_EXISTS: a chave já está em uso
        if ((error as { code?: unknown })?.code === 6) return false;
        const { codigo, mensagem } = descreverErro(error);
        registrarLog('ERROR', 'firestore.gravacao_falhou', { operacao: 'criarConteudo', codigo, mensagem });
        throw new ErroPersistencia(`criarConteudo:${doc.chave}`, error);
      }
    },

    async salvarRascunhoConteudo(chave, revisaoBase, alteracao) {
      return transacaoDireta(`salvarRascunho:${chave}`, async (tx) => {
        const ref = db.collection('conteudo').doc(chave);
        const atual = conteudoDoDocumento(chave, (await tx.get(ref)).data());
        if (!atual) return 'inexistente' as const;
        if (atual.revisao !== revisaoBase) return 'conflito' as const;
        const novo: ConteudoDocumento = { ...atual, ...alteracao, revisao: atual.revisao + 1 };
        tx.set(ref, documentoDoConteudo(novo));
        return novo;
      });
    },

    async publicarVersaoConteudo(chave, condicao, versao) {
      return transacaoDireta(`publicarConteudo:${chave}`, async (tx) => {
        const ref = db.collection('conteudo').doc(chave);
        const atual = conteudoDoDocumento(chave, (await tx.get(ref)).data());
        if (!atual) return 'inexistente' as const;
        if (condicao.revisao !== undefined && atual.revisao !== condicao.revisao) return 'conflito' as const;
        if (condicao.ultimaVersao !== undefined && atual.ultimaVersao !== condicao.ultimaVersao) return 'conflito' as const;
        const numero = atual.ultimaVersao + 1;
        const nova: VersaoConteudo = { ...versao, versao: numero };
        const conteudo: ConteudoDocumento = { ...atual, versaoPublicada: numero, hashPublicado: nova.hash, ultimaVersao: numero };
        // create(): uma versão nunca é sobrescrita
        tx.create(ref.collection('versoes').doc(String(numero)), { ...nova, dados: dadosParaGravar(atual.tipo, nova.dados) });
        tx.set(ref, documentoDoConteudo(conteudo));
        return { conteudo, versao: nova };
      });
    },

    async listarVersoesConteudo(chave: string, limite: number) {
      return lerComRetry(`listarVersoes:${chave}`, async () => {
        const snap = await db
          .collection('conteudo')
          .doc(chave)
          .collection('versoes')
          .orderBy('versao', 'desc')
          .limit(limite)
          .select(...CAMPOS_DA_VERSAO)
          .get();
        return snap.docs.flatMap((d) => {
          const v = resumoVersaoDoDocumento(d.data());
          return v ? [v] : [];
        });
      });
    },

    async lerSancao(uid: string) {
      return lerComRetry(`lerSancao:${uid}`, async () => {
        const snap = await db.collection('sancoes').doc(uid).get();
        return snap.exists ? sancaoDoDocumento(uid, snap.data()) : null;
      });
    },

    async listarComLimiteSilencioso() {
      return lerComRetry('listarComLimiteSilencioso', async () => {
        // documentos sem o campo ou com null ficam de fora; são poucos
        const snap = await db.collection('sancoes').where('limiteSilencioso', '!=', null).get();
        return snap.docs.filter((d) => limiteDoDocumento(d.data().limiteSilencioso)).map((d) => d.id);
      });
    },

    async gravarSancao(doc: SancaoDocumento) {
      const { uid, ...dados } = doc;
      await gravarSimples(`gravarSancao:${uid}`, () => db.collection('sancoes').doc(uid).set(semUndefined(dados)));
    },

    async listarTransacoes(uid: string, limite: number) {
      return lerComRetry(`listarTransacoes:${uid}`, async () => {
        // sem orderBy: ordenar no banco pediria um índice composto; o volume por jogador é pequeno
        const snap = await db.collection('transactions').where('uid', '==', uid).get();
        return snap.docs
          .map((d): TransactionDocument => {
            const t = d.data();
            return {
              id: d.id,
              uid,
              tipo: t.tipo === 'perda' ? 'perda' : 'ganho',
              quantidade: typeof t.quantidade === 'number' ? t.quantidade : 0,
              moeda: typeof t.moeda === 'string' ? (t.moeda as TransactionDocument['moeda']) : 'ouro',
              motivo: texto(t.motivo),
              timestamp: texto(t.timestamp),
              ...(typeof t.chave === 'string' ? { chave: t.chave } : {}),
              ...(typeof t.saldoAntes === 'number' ? { saldoAntes: t.saldoAntes } : {}),
              ...(typeof t.saldoDepois === 'number' ? { saldoDepois: t.saldoDepois } : {}),
              ...(typeof t.operacao === 'string' ? { operacao: t.operacao } : {}),
              ...(typeof t.ordem === 'number' ? { ordem: t.ordem } : {}),
              ...(t.semRegistro === true ? { semRegistro: true } : {}),
            };
          })
          .sort((a, b) => b.timestamp.localeCompare(a.timestamp) || (b.ordem ?? 0) - (a.ordem ?? 0))
          .slice(0, limite);
      });
    },

    async lerConfiguracaoDeSistemas() {
      return lerComRetry('lerConfiguracaoDeSistemas', async () => {
        const snap = await db.collection('configuracao').doc('sistemas').get();
        return snap.exists ? configuracaoDoDocumento(snap.data()) : null;
      });
    },

    async gravarConfiguracaoDeSistemas(config: ConfiguracaoDeSistemas) {
      await gravarSimples('gravarConfiguracaoDeSistemas', () => db.collection('configuracao').doc('sistemas').set(config));
    },

    async listarCombatesDoJogador(uid: string, limite: number) {
      return lerComRetry(`listarCombates:${uid}`, async () => {
        const snap = await db.collection('combates').where('uid', '==', uid).get();
        return snap.docs
          .map((d) => d.data() as RegistroCombate)
          .sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)))
          .slice(0, limite);
      });
    },

    async excluirDadosDoJogador(uid: string, chaveNome: string | null) {
      await gravarSimples(`excluirDadosDoJogador:${uid}`, async () => {
        const refs = [db.collection('characters').doc(uid), db.collection('sancoes').doc(uid), db.collection('revogacoes').doc(uid), db.collection('historias').doc(uid), db.collection('amigos').doc(uid)];
        // O nome do jogador no ranking do Chefe Mundial (os dias em que ele lutou)
        const personagem = await db.collection('characters').doc(uid).get();
        for (const p of participacoesMundiaisDoDocumento(personagem.data()?.chefeMundial) ?? [])
          refs.push(db.collection('chefeMundial').doc(p.dia).collection('jogadores').doc(uid), db.collection('chefeMundial').doc(p.dia).collection('ocultos').doc(uid));
        for (const p of participacoesDoPocoDoDocumento(personagem.data()?.pocoDias) ?? [])
          refs.push(db.collection('pocoDoDia').doc(p.dia).collection('jogadores').doc(uid), db.collection('pocoDoDia').doc(p.dia).collection('ocultos').doc(uid));
        // A Arena (7.5): as entradas das semanas em que ele lutou e as vagas dos replays dele
        for (const s of semanasNaArenaDoDocumento(personagem.data()?.arena) ?? [])
          refs.push(db.collection('arena').doc(s.semana).collection('jogadores').doc(uid), db.collection('arena').doc(s.semana).collection('ocultos').doc(uid));
        for (const s of semanasNaArenaDoDocumento(personagem.data()?.ranqueada) ?? [])
          refs.push(db.collection('arenaRanqueada').doc(s.semana).collection('jogadores').doc(uid), db.collection('arenaRanqueada').doc(s.semana).collection('ocultos').doc(uid));
        for (let vaga = 0; vaga < LUTAS_GUARDADAS; vaga++) refs.push(db.collection('arenaReplays').doc(`${uid}_${vaga}`), db.collection('arenaReplays').doc(`${uid}_r${vaga}`));
        // Os anúncios dele no Mercado (7.2)
        for (const id of (personagem.data()?.anunciosNoMercado as unknown[] | undefined) ?? []) if (typeof id === 'string') refs.push(db.collection('mercado').doc(id));
        if (chaveNome) {
          const nome = await db.collection('nomes').doc(chaveNome).get();
          if (nome.exists && nome.data()?.uid === uid) refs.push(nome.ref);
        }
        const transacoes = await db.collection('transactions').where('uid', '==', uid).get();
        refs.push(...transacoes.docs.map((d) => d.ref));
        // As fichas congeladas dele nas Guerras de guilda
        const fichasDeGuerra = await db.collection('guerras').where('uid', '==', uid).get();
        refs.push(...fichasDeGuerra.docs.map((d) => d.ref));
        // lotes de 400 (o limite do Firestore é 500 por lote)
        for (let i = 0; i < refs.length; i += 400) {
          const lote = db.batch();
          for (const ref of refs.slice(i, i + 400)) lote.delete(ref);
          await lote.commit();
        }
      });
    },

    async lerVersaoConteudo(chave: string, versao: number) {
      return lerComRetry(`lerVersao:${chave}:${versao}`, async () => {
        const snap = await db.collection('conteudo').doc(chave).collection('versoes').doc(String(versao)).get();
        return snap.exists ? versaoDoDocumento(snap.data(), chave.split('__')[0]) : null;
      });
    },
  };

  /** Transação curta fora do contexto do jogo: erro do banco vira ErroPersistencia; o runTransaction já repete em conflito. */
  async function transacaoDireta<T>(operacao: string, fn: (tx: Transaction) => Promise<T>): Promise<T> {
    try {
      return await comTimeout(db.runTransaction(fn), TIMEOUT_TRANSACAO_MS);
    } catch (error) {
      const { codigo, mensagem } = descreverErro(error);
      registrarLog('ERROR', 'firestore.transacao_falhou', { operacao, codigo, mensagem });
      throw new ErroPersistencia(operacao, error);
    }
  }

  /** Gravação simples (sem transação): erro do banco vira ErroPersistencia e nunca sucesso silencioso. */
  async function gravarSimples(operacao: string, gravar: () => Promise<unknown>): Promise<void> {
    try {
      await comTimeout(gravar(), TIMEOUT_LEITURA_MS);
    } catch (error) {
      const { codigo, mensagem } = descreverErro(error);
      registrarLog('ERROR', 'firestore.gravacao_falhou', { operacao, codigo, mensagem });
      throw new ErroPersistencia(operacao, error);
    }
  }
}
