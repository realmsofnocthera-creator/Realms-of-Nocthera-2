'use client';

import { resolveAvatarSrc } from '@/assets/avatars';
import { chefeDoDia, VIDA_DO_CHEFE_MUNDIAL } from '@/rules/chefeMundial';
import { ARTE_DOS_CHEFES_MUNDIAIS, type ArteDoChefeMundial } from '@/assets/chefesMundiaisArte';
import { TEXTOS_DO_CHEFE_MUNDIAL } from '@/rules/textosDoChefeMundial';
import { TorreInvertidaScreen } from '@/components/torreInvertida/TorreInvertidaScreen';
import { montarMonstroDaTorreInvertida, recompensaDoAndarInvertido } from '@/game/torreInvertida';
import { ARENAS_DOS_DRAGOES } from '@/assets/cacadaDragoesUi';
import { ehDragao } from '@/rules/cacadaDosDragoes';
import { DragoesScreen } from '@/components/dragoes/DragoesScreen';
import { EventosScreen } from '@/components/eventos/EventosScreen';
import { CrescimentoScreen } from '@/components/eventos/CrescimentoScreen';
import { RecrutamentoScreen } from '@/components/eventos/RecrutamentoScreen';
import { MARCOS_DO_RECRUTAMENTO, PREMIOS_DO_PODIO, RECOMPENSA_DE_QUEM_ENTRA, RECOMPENSA_POR_RECRUTADO } from '@/rules/eventos';
import { EscadaScreen } from '@/components/eventos/EscadaScreen';
import { premioDaPosicaoCompleto, premioDoMarcoNaTela } from '@/game/escadaPremios';
import { CAMINHOS_DA_ESCADA, ESCADA_FIM, ESCADA_INICIO, MARCO_DA_ESCADA_MAP, MARCOS_DA_ESCADA, POSICOES_COM_PREMIO, premioDaPosicao } from '@/rules/escada';
import { GastosScreen } from '@/components/eventos/GastosScreen';
import { visaoDosGastos } from '@/game/eventos';
import { SeguirScreen } from '@/components/eventos/SeguirScreen';
import { situacoesDoCrescimento } from '@/game/eventos';
import { REDES_DO_SEGUIR, REDES_DO_SEGUIR_INFO, EVENTOS } from '@/rules/eventos';
import { idDoMaterialDoDragao, FRAGMENTOS_DOS_DRAGOES, RARIDADES_DO_DRAGAO, TIPOS_DE_MATERIAL, type IdDoDragao as IdDragaoPrevia } from '@/rules/cacadaDosDragoes';
import { LabirintoScreen } from '@/components/labirinto/LabirintoScreen';
import { MAPA_DO_POCO } from '@/assets/mapasDoPoco';
import { MAPAS_DO_LABIRINTO } from '@/assets/mapasDoLabirinto';
import { GUARDIAO } from '@/rules/labirinto';
import { novaCorrida as novaCorridaDoLabirinto } from '@/game/labirinto';
import React, { useState } from 'react';
import { LinhaDeMensagem } from '@/components/chat/ChatFlutuante';
import { TemporadaScreen } from '@/components/temporada/TemporadaScreen';
import { ConfiguracoesScreen } from '@/components/config/ConfiguracoesScreen';
import { HudScreen } from '@/components/hud/HudScreen';
import { VipScreen } from '@/components/vip/VipScreen';
import { NIVEIS_DO_VIP } from '@/rules/vip';
import { RECOMPENSAS_DO_VIP } from '@/rules/vipRecompensas';
import type { CharacterDocument } from '@/server/characterService';
import { BestiarioScreen } from '@/components/bestiario/BestiarioScreen';
import { LivroDaCacada, lugarInicial, primeiroMonstro, type LugarNoLivro } from '@/components/cacada/LivroDaCacada';
import { DesenvolvimentoMenu } from '@/components/desenvolvimento/DesenvolvimentoMenu';
import { Grau2Panel } from '@/components/desenvolvimento/Grau2Panel';
import { GemasScreen } from '@/components/gemas/GemasScreen';
import { ResgateScreen } from '@/components/resgate/ResgateScreen';
import { FerreiroScreen } from '@/components/forja/FerreiroScreen';
import { ProvacoesScreen } from '@/components/provacoes/ProvacoesScreen';
import { MochilaScreen } from '@/components/mochila/MochilaScreen';
import { ArmaduraScreen } from '@/components/forja/ArmaduraScreen';
import { PainelDaArma, PainelDaMinhaArma } from '@/components/forja/PainelDaArma';
import { PainelDaMinhaPeca } from '@/components/forja/PainelDaPeca';
import { minhaPecaTela } from '@/lib/armaduraTela';
import { detalheDaMinhaArma } from '@/lib/forjaTela';
import { FichaEquipamentoPixel } from '@/components/ficha/FichaEquipamentoPixel';
import { detalheDaArma } from '@/lib/forjaTela';
import { PersonalizarPerfil } from '@/components/perfil/PersonalizarPerfil';
import { CombateCacada } from '@/components/cacada/CombateCacada';
import type { ResultadoCombate } from '@/game/combat';
import type { MonsterDefinition } from '@/rules/monsters';
import { GRAU_2 } from '@/rules/grau';
import { ArvorePanel } from '@/components/arvore/ArvorePanel';
import { RunasPanel } from '@/components/runas/RunasPanel';
import { PocoScreen } from '@/components/poco/PocoScreen';
import { inimigoDoPoco, modificadoresDoDia, ofertaDoInimigo, type EstadoDoPoco } from '@/game/poco';
import { FAIXAS_DO_POCO } from '@/rules/pocoRanking';
import type { RespostaDoPoco } from '@/server/poco';
import type { EspacoDaRuna } from '@/rules/runas';
import { caminhosDaClasse } from '@/rules/arvoreDosCaminhos';
import { estadoDoGrau2 } from '@/rules/grau';
import type { HistoriaDaPrevia } from '@/game/historia/roteiroDeTeste';
import { HistoriaScreen } from '@/components/historia/HistoriaScreen';
import { AmigosScreen } from '@/components/amigos/AmigosScreen';
import type { AmigosApi } from '@/components/amigos/amigosApi';
import { LIMITE_DE_AMIGOS, type AmigoNaTela, type EstadoDosAmigos } from '@/rules/amigos';

/** Um personagem de teste (nada disso vai para o banco). Os campos que as telas leem; o resto fica de fora. */
function heroi(extra: Record<string, unknown> = {}): CharacterDocument {
  return {
    uid: 'previa', nome: 'Aria', avatarId: 'a1', racaId: 'humano', classeId: 'cavaleiro', nivel: 40, xpAtual: 3000, pontosDisponiveis: 0,
    ouro: 52000, diamantes: 300, fragmentosAlma: 120, essenciaHabilidade: 40, fragmentosAscensao: 12,
    cacadaChavesVencidas: [1, 2, 3, 4, 5, 6, 7, 8, 10], inventario: {}, bestiario: {}, monstrosDerrotados: [],
    ...extra,
  } as unknown as CharacterDocument;
}

/** Gemas de teste: uma de cada tipo e raridade, para ver a grade, o detalhe e os encaixes. */
const GEMAS_DE_TESTE = [
  // Divina: valor máximo de Dano final (pulsa), meio de Dano físico e mínimo de Dano da Especial (branco)
  { id: 'g1', tipo: 'ofensiva', raridade: 'divino', habilidadeId: 'gema-garra-rasgante', secundarios: [{ bonusId: 'dano-final', valor: 2.4 }, { bonusId: 'dano-fisico', valor: 3 }, { bonusId: 'dano-da-habilidade-especial', valor: 3.5 }, { bonusId: 'dano-critico', valor: 5 }, { bonusId: 'forca-pontos', valor: 21 }], criadaEm: '2026-12-02T00:00:00.000Z' },
  { id: 'g2', tipo: 'defensiva', raridade: 'mitico', habilidadeId: 'gema-couraca-abissal', secundarios: [{ bonusId: 'dano-fisico', valor: 1.2 }, { bonusId: 'dano-magico', valor: 3.5 }], criadaEm: '2026-12-02T00:00:00.000Z' },
  { id: 'g3', tipo: 'magica', raridade: 'epico', habilidadeId: 'gema-veneno-abissal', secundarios: [{ bonusId: 'dano-magico', valor: 0.8 }, { bonusId: 'dano-final', valor: 1.2 }], criadaEm: '2026-12-02T00:00:00.000Z' },
  { id: 'g4', tipo: 'ofensiva', raridade: 'comum', habilidadeId: 'olho-critico', secundarios: [], criadaEm: '2026-12-02T00:00:00.000Z' },
  // Muito rara: pior valor (branco) e valor máximo (azul)
  { id: 'g5', tipo: 'ofensiva', raridade: 'muitoRaro', habilidadeId: 'gema-pressa-fatal', secundarios: [{ bonusId: 'dano-fisico', valor: 1 }, { bonusId: 'dano-magico', valor: 2 }], criadaEm: '2026-12-02T00:00:00.000Z' },
  { id: 'g6', tipo: 'magica', raridade: 'lendario', habilidadeId: 'gema-prisma-elemental', secundarios: [{ bonusId: 'dano-fisico', valor: 2 }, { bonusId: 'dano-magico', valor: 4 }, { bonusId: 'dano-elemental', valor: 2.5 }], criadaEm: '2026-12-02T00:00:00.000Z' },
];

function Livro({ estrela, nivel }: { estrela: number; nivel: number }) {
  const ranque = estrela <= 5 ? 'baixo' : 'alto';
  const [lugar, setLugar] = useState<LugarNoLivro>({ ranque, estrela, monstroId: primeiroMonstro(estrela) });
  return (
    <div style={{ width: 'min(100vw, 640px)', margin: '0 auto', padding: '8px 0' }}>
      <LivroDaCacada personagem={heroi({ nivel })} lugar={lugar} aoMudarLugar={setLugar} ocupado={false} aoCacar={() => {}} />
    </div>
  );
}

/** Uma moldura parecida com a da tela de Desenvolvimento: fundo escuro e a largura de 640 que as telas usam (as medidas em cqw dependem dela). */
function Moldura({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ background: '#05070D', minHeight: '100dvh', padding: '3cqw' }}>
      <div className="forja-palco" style={{ height: 'auto', padding: '4cqw 2cqw', gap: '2cqw' }}>{children}</div>
    </div>
  );
}

/** A Árvore da prévia com o personagem em estado local: o servidor não existe aqui, então abrir o nó só funciona se a rota for simulada no teste. */
function ArvoreDaPrevia({ inicial, caminhoInicial, noInicial }: { inicial: CharacterDocument; caminhoInicial: number; noInicial?: string }) {
  const [c, setC] = useState(inicial);
  return <ArvorePanel character={c} idToken="previa" onCharacterChange={setC} caminhoInicial={caminhoInicial} noInicial={noInicial} />;
}

/** As Runas da prévia com o personagem em estado local (equipar chama a rota, que o teste simula). */
function RunasDaPrevia({ inicial, aba, runa }: { inicial: CharacterDocument; aba: EspacoDaRuna; runa?: string }) {
  const [c, setC] = useState(inicial);
  return <RunasPanel character={c} idToken="previa" onCharacterChange={setC} abaInicial={aba} runaInicial={runa} />;
}

/** A luta do Chefe Mundial como a tela real a mostra: replay resumido em 2x e, no fim, a volta à tela do chefe com o dano. */
function LutaDoChefeNaPrevia({ luta, personagem, titulo, cena, melhor, aviso }: { luta: { resultado: ResultadoCombate; monstro: MonsterDefinition }; personagem: CharacterDocument; titulo: string; cena: ArteDoChefeMundial | undefined; melhor: number; aviso: string }) {
  const [acabou, setAcabou] = useState(false);
  if (acabou) return <p role="status" className="fixed inset-0 flex items-center justify-center p-6 text-center font-cinzel font-bold" style={{ backgroundColor: '#0d0a12', color: '#B8F0B0' }}>{aviso}</p>;
  return <CombateCacada resultado={luta.resultado} personagem={personagem} monstro={luta.monstro} titulo={titulo} cena={cena} melhorDoDia={melhor} semAbertura resumo={{ acoes: 16 }} rapidoInicial semTelaDeFim onFim={() => setAcabou(true)} />;
}

export function Previa({ cena, opcoes, luta, historia }: { cena: string; opcoes: Record<string, string | undefined>; luta?: { resultado: ResultadoCombate; monstro: MonsterDefinition }; historia?: HistoriaDaPrevia }) {
  const n = (k: string, padrao: number) => Number(opcoes[k] ?? padrao);
  // o modo História sem login: historia?tela=continente|regiao|local|cena|resumo&ate=<cenas jogadas>&rota=a|b&local=<id>&cena=<id>&r=<respostas>&passo=N
  if (cena === 'historia' && historia) {
    // a luta da história (se houver) recebe o personagem de teste aqui; ?arena=1 abre a arena direto
    if (historia.tela.tipo === 'cena') {
      for (const p of historia.tela.cena.passos) if (p.tipo === 'luta' && p.combate) p.combate = { ...p.combate, personagem: heroi({ nivel: 30, classeId: 'cavaleiro' }) };
    }
    return <HistoriaScreen tokenFresco={async () => null} visaoInicial={historia.visao} telaInicial={historia.tela} resumoInicial={historia.resumo} passoInicial={historia.passo} arenaInicial={opcoes.arena === '1'} semAnimacao avatar={opcoes.avatar ?? 'barbaro'} />;
  }
  if (cena === 'configuracoes') {
    return <ConfiguracoesScreen nomeDoPersonagem="Aldric" email="jogador@exemplo.com" entrada={opcoes.entrada === 'google' ? 'google' : 'senha'} tokenFresco={async () => null} previa previaExcluindo={opcoes.excluir === '1'} previaCodigo={opcoes.codigo ?? ''} />;
  }
  if (cena === 'temporada') {
    const quando = { antes: '2026-12-25T15:00:00-03:00', aberta: '2026-12-28T12:00:00-03:00', oraculo: '2027-01-05T12:00:00-03:00' }[opcoes.quando ?? 'antes'] ?? '2026-12-25T15:00:00-03:00';
    return <TemporadaScreen agora={new Date(quando)} pontoInicial={opcoes.ponto} />;
  }
  if (cena === 'amigos') {
    const nomes: [string, string, string, number, string | undefined][] = [
      ['Seraphine', 'feiticeiro', 'feiticeiro', 52, 'Lobos da Noite'],
      ['Borin', 'cavaleiro', 'cavaleiro', 38, undefined],
      ['Cyra', 'bandido', 'bandido', 27, 'Lobos da Noite'],
      ['Dorian', 'barbaro', 'barbaro', 21, undefined],
      ['Elowen', 'profeta', 'profeta', 44, 'Corvos'],
    ];
    const total = Math.min(LIMITE_DE_AMIGOS, Number(opcoes.n ?? nomes.length));
    const pessoa = (nome: string, classeId: string, avatarId: string, nivel: number, guilda?: string) => ({ nome, avatarId, classeId, racaId: 'humano', nivel, guilda });
    const amigos: AmigoNaTela[] = Array.from({ length: total }, (_, i) => {
      const [nome, classeId, avatarId, nivel, guilda] = nomes[i % nomes.length];
      return {
        ...pessoa(i < nomes.length ? nome : `${nome}${i}`, classeId, avatarId, nivel, guilda),
        desde: '2026-12-10T12:00:00.000Z',
        naMinhaGuilda: guilda === 'Lobos da Noite',
        naMinhaParty: i === 1,
        podeChamarParaGuilda: !guilda,
        podeChamarParaParty: i !== 1 && nivel >= 25,
      };
    });
    const estado: EstadoDosAmigos = {
      limite: LIMITE_DE_AMIGOS,
      receboPedidos: true,
      amigos,
      recebidos: [{ ...pessoa('Fenrir', 'cavaleiro', 'cavaleiro', 31), em: '2026-12-18T12:00:00.000Z' }, { ...pessoa('Gwen', 'feiticeiro', 'feiticeiro', 19, 'Corvos'), em: '2026-12-19T09:00:00.000Z' }],
      enviados: [{ ...pessoa('Hadrian', 'barbaro', 'barbaro', 40), em: '2026-12-17T12:00:00.000Z' }],
      eu: { temGuilda: true, temParty: true },
    };
    const api: AmigosApi = {
      carregar: async () => estado,
      agir: async () => ({ mensagem: '', estado }),
      buscar: async () => [pessoa('Aldric', 'cavaleiro', 'cavaleiro', 12), pessoa('Aldrin', 'feiticeiro', 'feiticeiro', 33)],
      perfil: async (nome) => ({ nome, raca: 'Humano', classe: 'Cavaleiro', nivel: 38, poderTotal: 18420, sobre: 'Procuro guilda para as caçadas.' }),
      chamar: async () => '',
    };
    const aba = opcoes.aba === 'pedidos' || opcoes.aba === 'adicionar' ? opcoes.aba : 'amigos';
    return <AmigosScreen api={api} abaInicial={aba} inicial={estado} />;
  }
  if (cena === 'chat') {
    const em = '2026-12-16T15:00:00.000Z';
    const msgs = [
      { id: '1', nome: 'Aldrik', texto: 'Alguém para a Torre hoje?', em, minha: false },
      { id: '2', nome: 'Seraphine', texto: 'Eu vou! Já passei do andar 40.', em, minha: false, emblema: true as const },
      { id: '3', nome: 'Valkyr', texto: 'Obrigado pela ajuda ontem, pessoal.', em, minha: false, emblema: true as const, decoracao: true as const },
      { id: '4', nome: 'Você', texto: 'Bora!', em, minha: true },
    ];
    return (
      <div className="min-h-screen flex items-start justify-center p-4" style={{ backgroundColor: '#14110d', color: '#F5E3B3' }}>
        <div className="w-full max-w-sm flex flex-col gap-1.5 rounded-sm border p-2.5" style={{ borderColor: '#C8A65655', backgroundColor: '#1d1812' }}>
          {msgs.map((m) => <LinhaDeMensagem key={m.id} m={m} />)}
        </div>
      </div>
    );
  }
  if (cena === 'livro') return <Livro estrela={n('e', 10)} nivel={n('nivel', 40)} />;
  if (cena === 'bestiario') return <BestiarioScreen personagem={heroi({ nivel: n('nivel', 40) })} />;
  if (cena === 'ficha' || cena === 'arma' || cena === 'minha-arma' || cena === 'minha-peca') {
    // um personagem com o conjunto Divino do Seraphyel: `pecas` peças de armadura equipadas e, com `arma=1`, a arma Divina como a 6ª
    const quantas = n('pecas', 3);
    const espacos = ['elmo', 'peitoral', 'luvas', 'perneiras', 'botas'] as const;
    const meuPersonagem = heroi({
      nivel: 60, grau: 2,
      armas: [{ id: 'w1', baseId: 'seraphyel-divina', categoria: 'espadaGrande', atributo: 'sorte', pontos: 180, reforjas: 0, gemas: ['g1', 'g3'], criadaEm: '2026-12-01T00:00:00.000Z' }],
      armaduras: espacos.slice(0, quantas).map((e) => ({ id: `s-${e}`, pecaId: `seraphyel-divino-${e}`, atributo: 'vigor', pontos: 50, reforjas: 0, xp: 0, gemas: e === 'elmo' ? ['g2'] : [], criadaEm: '2026-12-01T00:00:00.000Z' })),
      gemas: GEMAS_DE_TESTE,
      equipamento: { armaId: opcoes.arma === '1' ? 'w1' : null, armadura: Object.fromEntries(espacos.slice(0, quantas).map((e) => [e, `s-${e}`])) },
    });
    if (cena === 'minha-arma') {
      const d = detalheDaMinhaArma('w1', meuPersonagem);
      return <Moldura>{d && <PainelDaMinhaArma d={d} gemas={{ character: meuPersonagem, aoMudarPersonagem: () => {}, tokenFresco: async () => null }} />}</Moldura>;
    }
    if (cena === 'minha-peca') {
      const peca = (meuPersonagem.armaduras ?? [])[0];
      return (
        <Moldura>
          {peca && <PainelDaMinhaPeca m={minhaPecaTela(peca)} espaco="elmo" estrela={12} character={meuPersonagem} ocupado={false} onUsarOrbes={() => {}} aoMudarPersonagem={() => {}} tokenFresco={async () => null} />}
        </Moldura>
      );
    }
    if (cena === 'arma') {
      return (
        <Moldura>
          <PainelDaArma d={detalheDaArma(opcoes.base ?? 'seraphyel-divina', (opcoes.cat as 'espadaGrande') ?? 'espadaGrande', meuPersonagem)} categoria={(opcoes.cat as 'espadaGrande') ?? 'espadaGrande'} />
        </Moldura>
      );
    }
    return (
      <div style={{ width: 'min(100vw, 640px)', margin: '0 auto', background: '#05070D', containerType: 'inline-size', display: 'flex', flexDirection: 'column' }}>
        <FichaEquipamentoPixel character={meuPersonagem} onEquiparItem={async () => null} onDesequiparItem={async () => null} gemas={{ aoMudarPersonagem: () => {}, tokenFresco: async () => null }} />
      </div>
    );
  }
  if (cena === 'gemas') {
    const c = heroi({
      nivel: 60, grau: 2, ouro: 1200000, diamantes: 400,
      inventario: { 'gema-bruta-danificada': 40, 'gema-bruta': 12, 'gema-bruta-perfeita': 3, 'po-prismatico': 80, 'selo-de-fixacao': 6 },
      gemas: GEMAS_DE_TESTE, pityDeGemas: { semMitico: 37, semDivino: 120 },
    });
    return <GemasScreen character={c} onCharacterChange={() => {}} tokenFresco={async () => null} abaInicial={(opcoes.aba as 'purificar') ?? 'purificar'} gemaAbertaInicial={opcoes.gema ?? null} novasIniciais={opcoes.novas ? ['g1', 'g2', 'g3'] : null} lapidandoInicial={opcoes.lapidar ?? null} />;
  }
  if (cena === 'resgate') {
    // sem o servidor da loja: só a aba das gemas (a loja de gemas brutas) é real aqui
    const c = heroi({ nivel: 60, grau: 2, diamantes: 400, lojaDeGemas: { dia: new Date().toISOString().slice(0, 10), comprados: { bruta: 5 } } });
    return <ResgateScreen tokenFresco={async () => null} character={c} onCharacterChange={() => {}} abaInicial="gemas" />;
  }
  if (cena === 'ferreiro') return <FerreiroScreen character={heroi({ nivel: 60 })} />;
  if (cena === 'armaduras') {
    // o personagem derrotou o Seraphyel (12★) e tem materiais dele: o conjunto Divino aparece descoberto
    const inv = { 'gema-da-chama-celeste': 4, 'coracao-do-serafim-caido': 3, 'essencia-do-serafim-caido': 2, 'mundo-osso-de-deus-caido': 3, 'mundo-minerio-divino': 3, 'mundo-flor-do-ultimo-sol': 1 };
    const chaves = [1, 2, 3, 4, 5, 6, 7, 8, 10, 11];
    return (
      <Moldura>
        <ArmaduraScreen character={heroi({ nivel: 60, grau: 2, cacadaChavesVencidas: chaves, monstrosDerrotados: ['seraphyel'], inventario: inv })} onCharacterChange={() => {}} tokenFresco={async () => null} />
      </Moldura>
    );
  }
  if (cena === 'torre-invertida') {
    // a Torre Invertida sem login: estado=torre|resultado|derrota|completa, andar=N (o andar que o personagem enfrenta)
    const estado = opcoes.estado ?? 'torre';
    const andar = n('andar', 1);
    const c = heroi({ nivel: 45, grau: 2, torreInvertidaAndar: estado === 'completa' ? 100 : andar - 1, arvorePontosExtras: andar > 15 ? 1 : 0 });
    const venceu = estado !== 'derrota';
    const r = recompensaDoAndarInvertido(andar);
    const monstro = montarMonstroDaTorreInvertida(andar);
    const resposta = { character: c, combateId: 'previa', repetido: false, resultado: {} as ResultadoCombate, levelUps: 0, mensagens: [], torre: { andar, chefe: monstro.chefe === true, monstroId: monstro.id, nome: monstro.nome, venceu, xpGanho: venceu ? r.xp : 0, ouroGanho: venceu ? r.ouro : 0, pontosDaArvore: venceu ? r.pontosDaArvore : 0, proximoAndar: venceu ? andar + 1 : andar } };
    return <TorreInvertidaScreen character={c} onCharacterChange={() => {}} tokenFresco={async () => null} etapaInicial={estado === 'resultado' || estado === 'derrota' ? { tipo: 'resultado', antes: c, resposta } : undefined} />;
  }
  if (cena === 'provacoes') return <ProvacoesScreen personagem={heroi({ nivel: Number(opcoes.nivel ?? 45), grau: 2 })} />;
  if (cena === 'mochila') {
    const inv = { 'pelo-de-rato': 14, 'escama-celeste': 3, 'coracao-celeste': 1, 'casca-primordial': 2, 'seiva-fossilizada': 1, [GRAU_2.SELO_ID]: n('selos', 4), 'mundo-osso-bruto': 8, 'mundo-minerio-de-adamante': 3, 'mundo-seiva-de-yggdrasil': 1, 'mundo-gema-divina': 2, 'essencia-do-serafim-caido': 1, 'bilhete-divino': 5, 'punho-de-rocha-viva': 3, 'fragmento-de-raizes': 12, 'nucleo-de-raizes': 1, 'seiva-abissal': 7, 'amago-da-arvore-morta': 1 };
    return <MochilaScreen character={heroi({ inventario: inv, nivel: 30 })} />;
  }
  if (cena === 'vip') {
    // a tela do VIP sem login: nivel=<0-10> (o nível do jogador), skin=<id> (a skin equipada), resgatadas=1 (as do nível já resgatadas)
    const nivel = Math.max(0, Math.min(10, Number(opcoes.nivel ?? 4)));
    const resgatadas = opcoes.resgatadas === '1' ? RECOMPENSAS_DO_VIP.filter((x) => x.nivel <= nivel).map((x) => x.id) : [];
    return <VipScreen gastoCentavos={NIVEIS_DO_VIP[nivel].gastoCentavos} vipResgatados={resgatadas} aoResgatar={async () => ({ ok: true, mensagem: 'Resgatado.' })} equipados={{ ...(opcoes.skin ? { skin: opcoes.skin } : {}), ...(opcoes.aura ? { aura: opcoes.aura } : {}), ...(opcoes.efeito ? { efeito: opcoes.efeito } : {}) }} aoEquipar={async () => {}} />;
  }
  if (cena === 'chefe-mundial-luta' && luta) {
    // a luta do Chefe Mundial como a tela real a mostra (a cena animada, o dano da partida e a tela de fim): dia=AAAA-MM-DD, fraco=1
    const dia = opcoes.dia ?? '2026-12-20';
    const chefe = chefeDoDia(dia);
    const fraco = !!opcoes.fraco;
    const p = heroi({ nivel: 50, classeId: 'cavaleiro', ...(fraco ? { hpMax: 900, hpAtual: 900 } : { hpMax: 60000, hpAtual: 60000 }) });
    const vida = VIDA_DO_CHEFE_MUNDIAL + (luta.monstro.sobreescudoInicial ?? 0);
    const dano = Math.max(0, vida - (luta.resultado.monstroFinal?.hp ?? 0) - (luta.resultado.monstroFinal?.sobreescudo ?? 0));
    return (
      <Moldura>
        <LutaDoChefeNaPrevia luta={luta} personagem={p} titulo={TEXTOS_DO_CHEFE_MUNDIAL.chefeNaLuta(chefe.nome)} cena={ARTE_DOS_CHEFES_MUNDIAIS[chefe.id]} melhor={Number(opcoes.melhor ?? 0)} aviso={TEXTOS_DO_CHEFE_MUNDIAL.danoDaLuta(dano.toLocaleString('pt-BR'), dano.toLocaleString('pt-BR'))} />
      </Moldura>
    );
  }
  if (cena === 'luta' && luta) {
    // o combate de verdade (CombateCacada) com o resultado do motor, sem a abertura, para ver a arte animada em ação
    return <Moldura><CombateCacada resultado={luta.resultado} personagem={heroi({ nivel: 50, hpMax: 60000, hpAtual: 60000, classeId: opcoes.classe ?? 'cavaleiro', cosmeticosEquipados: { ...(opcoes.aura ? { aura: opcoes.aura } : {}), ...(opcoes.efeito ? { efeito: opcoes.efeito } : {}), ...(opcoes.skin ? { skin: opcoes.skin } : {}) } })} monstro={luta.monstro} titulo={luta.monstro.nome} estrela={Number(opcoes.e ?? 12)} mapaFase3={opcoes.monstro === 'dragao' && ehDragao(opcoes.dragao) ? ARENAS_DOS_DRAGOES[opcoes.dragao].fase3 : undefined} mapa={opcoes.monstro === 'dragao' && ehDragao(opcoes.dragao) ? ARENAS_DOS_DRAGOES[opcoes.dragao].fase1 : opcoes.mapa === 'poco' ? MAPA_DO_POCO : luta.monstro.id === GUARDIAO.normal.id ? MAPAS_DO_LABIRINTO.normal : luta.monstro.id === GUARDIAO.infernal.id ? MAPAS_DO_LABIRINTO.infernal : undefined} semAbertura onFim={() => {}} /></Moldura>;
  }
  if (cena === 'hub') {
    // a tela inicial com os cosméticos equipados: classe=, skin=, aura=, moldura=, vip=<0-10> (a moldura da loja ou do VIP)
    const eq = { ...(opcoes.skin ? { skin: opcoes.skin } : {}), ...(opcoes.aura ? { aura: opcoes.aura } : {}) };
    return <HudScreen personagem={heroi({ atributos: { vigor: 20, sorte: 15, forca: 30, vitalidade: 25, arcano: 10, inteligencia: 10, agilidade: 20 }, nivel: 45, classeId: opcoes.classe ?? 'cavaleiro', cosmeticosEquipados: eq, ...(opcoes.vip ? { gastoReal: NIVEIS_DO_VIP[Math.min(10, Number(opcoes.vip))].gastoCentavos } : {}), ...(opcoes.moldura ? { molduraId: opcoes.moldura, cosmeticos: [opcoes.moldura] } : {}) })} />;
  }
  if (cena === 'perfil') {
    // personalizar o perfil com as molduras da Loja Premium (moldura=<id> equipa uma; cosmeticos=<ids separados por vírgula> são os que o jogador tem)
    const meus = (opcoes.cosmeticos ?? '').split(',').filter(Boolean);
    // titulos=<ids> são os títulos que o jogador tem (o último vem escolhido); aba=titulo abre a aba dos títulos
    const titulos = (opcoes.titulos ?? '').split(',').filter(Boolean);
    const c = heroi({ nivel: 45, cosmeticos: meus, ...(opcoes.skin ? { cosmeticosEquipados: { skin: opcoes.skin } } : {}), ...(titulos.length ? { titulos, tituloId: titulos[titulos.length - 1] } : {}), ...(opcoes.moldura ? { molduraId: opcoes.moldura, cosmeticos: [...new Set([...meus, opcoes.moldura])] } : {}) });
    return <Moldura><PersonalizarPerfil personagem={c} abaInicial={opcoes.aba === 'titulo' ? 'titulo' : opcoes.aba === 'avatar' ? 'avatar' : 'moldura'} aoFechar={() => {}} aoTrocarAvatar={() => {}} aoTrocarTitulo={() => {}} /></Moldura>;
  }
  if (cena === 'eventos-recrutamento') {
    // o Recrutamento sem login: recrutados=<n> (quantos já recrutou), uso=ok|ja-usou|conta-antiga, passado=1 (ficou no pódio do mês anterior)
    const n = Number(opcoes.recrutados ?? 7);
    const c = heroi({});
    const reg = { codigo: 'NOCT-7F3K-A9X2' };
    const podio = [['Sir Valdric', 41], ['Morgana_Real', 33], ['Kael o Sombrio', 27], ['Lyra', 19], ['Thorn', 14], ['Você', n], ['Dragão Lento', 3]]
      .sort((a, b) => (b[1] as number) - (a[1] as number)).map((e, i) => ({ posicao: i + 1, nome: String(e[0]), recrutados: Number(e[1]), voce: e[0] === 'Você' }));
    const minha = podio.find((e) => e.voce);
    const dados = {
      character: c, mensagens: [],
      recrutamento: {
        codigo: reg.codigo, recrutados: n, uso: (opcoes.uso ?? 'ok') as 'ok' | 'ja-usou' | 'conta-antiga', aguardandoNivel: opcoes.uso === 'ja-usou' && opcoes.aguardando === '1', nivelParaContar: 5, diasParaUsar: 7,
        recompensaDeQuemEntra: RECOMPENSA_DE_QUEM_ENTRA, recompensaPorRecrutado: RECOMPENSA_POR_RECRUTADO,
        marcos: MARCOS_DO_RECRUTAMENTO.map((m) => ({ ...m, estado: (n >= m.recrutados ? (m.recrutados === 5 && opcoes.passado ? 'resgatado' : 'pronto') : 'bloqueado') as 'bloqueado' | 'pronto' | 'resgatado' })),
        mes: '2026-12', podio, minhaPosicao: minha?.posicao ?? null, meusNoMes: n, premiosDoPodio: PREMIOS_DO_PODIO.map((p, i) => (i === 0 ? { ...p, extras: ['Caixa de 3 Emblemas Míticos', '20 Pós Prismáticos'] } : p)),
        premioDoMesPassado: opcoes.passado ? { mes: '2026-11', posicao: 2, recompensa: PREMIOS_DO_PODIO[1], estado: 'pronto' as const } : null,
      },
    };
    return <RecrutamentoScreen character={c} onCharacterChange={() => {}} tokenFresco={async () => null} estadoInicial={dados} />;
  }
  if (cena === 'eventos-escada') {
    // a Escada do Crescimento sem login: caminho=<id>, marco=<id>, eu=<posição do jogador no marco; 0 = ainda não chegou>, resgatado=1, skins=<ids separados por vírgula, 1º ao 3º>
    const caminhoId = opcoes.caminho ?? 'cacada';
    const marcoId = opcoes.marco ?? MARCOS_DA_ESCADA.find((x) => x.caminho === caminhoId)?.id ?? 'cacada_3';
    const eu = Number(opcoes.eu ?? 4);
    const skins = (opcoes.skins ?? 'skin-vip-10,skin-vip-7,').split(',');
    const nomes = ['Aelindra', 'Korvath', 'Mirelle', 'Thorgal', 'Sevrin', 'Isolde', 'Brannoc', 'Yselda', 'Dorian', 'Nyx'];
    const classes = ['mago', 'cavaleiro', 'arqueiro', 'cavaleiro', 'mago', 'arqueiro', 'cavaleiro', 'mago', 'arqueiro', 'cavaleiro'];
    const base = Date.parse('2026-12-20T13:00:00Z');
    const c = heroi({ nome: 'Você' } as never);
    const entradas = nomes.map((nome, i) => ({ posicao: i + 1, nome: i + 1 === eu ? c.nome : nome, avatarId: '', classeId: classes[i], ...(skins[i] ? { skinId: skins[i] } : {}), em: new Date(base + i * 37 * 60000).toISOString(), eu: i + 1 === eu }));
    const marcoDef = MARCO_DA_ESCADA_MAP[marcoId];
    const premio = eu > 0 ? premioDaPosicao(marcoDef.peso, eu) : 0;
    const dados = {
      character: c,
      mensagens: [],
      escada: {
        posicoesComPremio: POSICOES_COM_PREMIO,
        inicio: ESCADA_INICIO,
        fim: ESCADA_FIM,
        caminhos: CAMINHOS_DA_ESCADA.map((cam) => ({ ...cam, marcos: MARCOS_DA_ESCADA.filter((x) => x.caminho === cam.id).map((x, i) => ({ id: x.id, nome: x.nome, peso: x.peso, premio: premioDoMarcoNaTela(x), atingido: cam.id === 'nivel' ? i < 3 : cam.id === caminhoId ? i <= 1 : false, resgatado: cam.id === 'nivel' ? i < 2 : cam.id === caminhoId ? i === 0 : false })) })),
      },
      podio: { marco: marcoId, entradas: entradas.slice(0, Number(opcoes.n ?? 10)), meu: eu > 0 ? { posicao: eu, premio, extras: premioDaPosicaoCompleto(marcoDef, eu).textoDosExtras, resgatado: opcoes.resgatado === '1', em: entradas[Math.min(eu, 10) - 1].em } : null },
    };
    return <EscadaScreen character={c} onCharacterChange={() => {}} tokenFresco={async () => null} estadoInicial={dados as never} caminhoInicial={caminhoId} marcoInicial={marcoId} />;
  }
  if (cena === 'eventos-gastos') {
    // o Evento de Gastos sem login: reais=<n> (quanto já gastou no mês), usados=<pontos já gastos na loja>
    const reaisGastos = Number(opcoes.reais ?? 130);
    const mes = '2026-12';
    const faixasFeitas = [30, 60, 120, 250, 500, 1000, 2000].filter((r) => r <= reaisGastos && r < Number(opcoes.pendente === '1' ? 120 : 9999));
    const c = heroi({ eventos: { gastos: { [mes]: { ganhos: reaisGastos, gastos: Number(opcoes.usados ?? 20), faixas: faixasFeitas, itens: { po: 2 } } } } } as never);
    const agora = new Date('2026-12-20T15:00:00Z');
    const dados = { character: c, mensagens: [], gastos: visaoDosGastos(c, agora) };
    return <GastosScreen character={c} onCharacterChange={() => {}} tokenFresco={async () => null} estadoInicial={dados} agora={agora} />;
  }
  if (cena === 'eventos' || cena === 'eventos-crescimento' || cena === 'eventos-seguir') {
    // os Eventos sem login: dia=<1-14> (dia da conta), tudo=1 (cumpriu todas as missões), resgatadas=<n> (quantos dias já resgatados), seguidas=<redes separadas por vírgula>, abertas=<redes>, e=7|14
    const dia = Math.max(1, Math.min(14, Number(opcoes.dia ?? 3)));
    const agora = new Date(Date.UTC(2026, 11, 19, 15, 0, 0));
    const criadoEm = new Date(agora.getTime() - (dia - 1) * 86400000).toISOString();
    const tudo = opcoes.tudo === '1';
    const nRes = Number(opcoes.resgatadas ?? 0);
    const dias = Array.from({ length: nRes }, (_, i) => i + 1);
    const c = heroi({ criadoEm, nivel: tudo ? 30 : 8, torreAndar: tudo ? 12 : 3, estatisticas: { vitorias: tudo ? 200 : 9, armasForjadas: tudo ? 5 : 0 },
      eventos: { crescimento: { crescimento7: { dias, final: opcoes.final === '1' }, crescimento14: { dias: [] } }, seguir: { resgatadas: (opcoes.seguidas ?? '').split(',').filter(Boolean) as never, abriu: Object.fromEntries((opcoes.abertas ?? '').split(',').filter(Boolean).map((r) => [r, agora.toISOString()])) as never } } } as never);
    const sit = situacoesDoCrescimento(c.eventos, c.criadoEm, { nivel: c.nivel, torreAndar: c.torreAndar, estatisticas: c.estatisticas }, agora);
    const seguidas = (opcoes.seguidas ?? '').split(',');
    const abertas = (opcoes.abertas ?? '').split(',');
    const dados = {
      character: c, mensagens: [],
      visao: {
        eventos: EVENTOS.map((e) => ({
          id: e.id, nome: e.nome, situacao: (e.construido ? 'aberto' : 'em-breve') as 'aberto' | 'em-breve',
          terminaEm: e.id === 'crescimento7' ? sit.find((x) => x.id === 'crescimento7')?.terminaEm ?? null : e.id === 'crescimento14' ? sit.find((x) => x.id === 'crescimento14')?.terminaEm ?? null : null,
          novo: e.id === 'crescimento7',
        })).filter((e) => (e.id !== 'crescimento7' && e.id !== 'crescimento14') || sit.find((x) => x.id === e.id)?.ativo),
        crescimento: sit,
        seguir: REDES_DO_SEGUIR.map((rede) => ({ rede, ...REDES_DO_SEGUIR_INFO[rede], estado: (seguidas.includes(rede) ? 'resgatada' : abertas.includes(rede) ? 'aberta' : 'livre') as 'livre' | 'aberta' | 'resgatada', diamantes: 50 })),
      },
    };
    const comum = { character: c, onCharacterChange: () => {}, tokenFresco: async () => null, estadoInicial: dados };
    if (cena === 'eventos-crescimento') return <CrescimentoScreen {...comum} evento={opcoes.e === '14' ? 'crescimento14' : 'crescimento7'} agora={agora} />;
    if (cena === 'eventos-seguir') return <SeguirScreen {...comum} />;
    return <EventosScreen {...comum} agora={agora} />;
  }
  if (cena === 'dragoes') {
    // as Caçadas dos Dragões sem login: dragao=kaldrun|devorador-de-essencia, aba=cacar|forja, estado=cedo|meio|tarde (quantas dificuldades já abriram e foram vencidas), item=<categoria ou espaço da Forja>
    const dragao = (opcoes.dragao === 'devorador-de-essencia' ? 'devorador-de-essencia' : 'kaldrun') as IdDragaoPrevia;
    const estado = opcoes.estado ?? 'meio';
    const abertas = estado === 'cedo' ? 1 : estado === 'tarde' ? 7 : 4;
    const inventario: Record<string, number> = { [FRAGMENTOS_DOS_DRAGOES[dragao].id]: 340 };
    for (const r of RARIDADES_DO_DRAGAO.slice(0, estado === 'cedo' ? 1 : 5)) for (const t of TIPOS_DE_MATERIAL) inventario[idDoMaterialDoDragao(dragao, r, t)] = estado === 'cedo' ? 3 : 14 - RARIDADES_DO_DRAGAO.indexOf(r) * 2;
    const c = heroi({ nivel: estado === 'tarde' ? 52 : 45, grau: 2, ouro: 480000, inventario });
    const dificuldades = ([6, 7, 8, 9, 10, 11, 12] as const).map((estrela, i) => ({
      estrela, situacao: (i < abertas ? 'aberta' : 'aguardando') as 'aberta' | 'aguardando', abreEm: ['2026-12-27T20:00:00-03:00', '2026-12-30T00:00:00-03:00', '2027-01-02T00:00:00-03:00', '2027-01-05T00:00:00-03:00', '2027-01-08T00:00:00-03:00', '2027-01-11T00:00:00-03:00', '2027-01-14T00:00:00-03:00'][i],
      nivelMinimo: [20, 23, 26, 30, 31, 40, 50][i], vencida: i < abertas - 1, varredura: i < abertas - 2,
    }));
    const dados = {
      character: c,
      mensagens: [],
      visao: {
        temporadaAberta: true,
        entradas: { gratis: 22, compradas: 8, total: 30, podeComprarHoje: 22, custo: 5 },
        troca: { restanteHoje: 100, limite: 100 },
        dragoes: [
          { id: 'kaldrun' as const, dificuldades, garantia: { semMitico: 17, semDivino: 41 } },
          { id: 'devorador-de-essencia' as const, dificuldades, garantia: { semMitico: 5, semDivino: 12 } },
        ],
      },
    };
    return <DragoesScreen character={c} onCharacterChange={() => {}} tokenFresco={async () => null} dragaoInicial={dragao} abaInicial={opcoes.aba === 'forja' ? 'forja' : 'cacar'} estadoInicial={dados} itemInicial={opcoes.item} />;
  }
  if (cena === 'labirinto') {
    // o Labirinto das Raízes sem login: o estado da corrida vem montado aqui (estado=inicio|portas|altar|mercador|fim, d=normal|infernal)
    const dif = (opcoes.d === 'infernal' ? 'infernal' : 'normal') as 'normal' | 'infernal';
    const estado = opcoes.estado ?? 'portas';
    const c = heroi({ nivel: 45, grau: 2 });
    const base = novaCorridaDoLabirinto(dif, '2026-12-03', 12400);
    const corrida = estado === 'inicio' ? undefined
      : estado === 'altar' ? { ...base, andar: 5, fase: 'altar' as const, portas: [], hp: 9100, resina: 3, oferta: [{ id: 'seiva-amarga', raridade: 'lendaria' as const }, { id: 'raiz-faminta', raridade: 'rara' as const }, { id: 'casca-dupla', raridade: 'comum' as const }], bencaos: [{ id: 'olho-do-galho', raridade: 'rara' as const }] }
        : estado === 'mercador' ? { ...base, andar: 8, fase: 'mercador' as const, portas: [], hp: 6200, resina: 4, bencaos: [{ id: 'olho-do-galho', raridade: 'rara' as const }, { id: 'veu-de-musgo', raridade: 'comum' as const }] }
          : estado === 'fim' ? { ...base, andar: 11, fase: 'fim' as const, portas: [], hp: 0, resultado: 'derrota' as const, andaresVencidos: 10, ganhos: { 'fragmento-de-raizes': 12, 'gema-bruta': 2, 'po-prismatico': 3 } }
            : estado === 'portas2' ? { ...base, andar: dif === 'infernal' ? 30 : 15, hp: 5400, resina: 5, bencaos: [{ id: 'olho-do-galho', raridade: 'rara' as const }, { id: 'garra-de-raiz', raridade: 'lendaria' as const }, { id: 'broto-persistente', raridade: 'comum' as const }], portas: ['chefe'] as 'chefe'[] }
            : { ...base, andar: 6, hp: 8800, resina: 2, bencaos: [{ id: 'olho-do-galho', raridade: 'rara' as const }], portas: ['luta', 'elite', 'fonte'] as ('luta' | 'elite' | 'fonte')[] };
    const dados = { character: c, corrida, tentativas: { normal: { gratis: 1, usadas: corrida ? 1 : 0, extrasCompradas: 0, extrasPossiveis: 3, custoDaExtra: 20 }, infernal: { gratis: 1, usadas: 0, extrasCompradas: 0, extrasPossiveis: 3, custoDaExtra: 20 } }, vencidas: ['normal' as const], mensagens: [] };
    return <LabirintoScreen character={c} onCharacterChange={() => {}} tokenFresco={async () => null} estadoInicial={dados} />;
  }
  if (cena === 'grau2') {
    const estado = opcoes.estado ?? 'pronto';
    const c = heroi(
      estado === 'liberado' || estado === 'animando' ? { grau: 2, nivel: 41, xpAtual: 5200, inventario: {} }
        : estado === 'faltam' ? { nivel: 30, ouro: 18000, inventario: { [GRAU_2.SELO_ID]: 4 } }
          : { nivel: 30, ouro: 52000, inventario: { [GRAU_2.SELO_ID]: 10 } }
    );
    return (
      <Moldura>
        {/* o mesmo desenho da tela de Desenvolvimento: o menu na coluna da esquerda e o painel da seção ao lado */}
        <div style={{ display: 'flex', gap: '1.6cqw', alignItems: 'flex-start' }}>
          <aside style={{ width: '19cqw', flexShrink: 0 }}>
            <DesenvolvimentoMenu secaoAtiva="grau2" onSelectSecao={() => {}} pontosDisponiveis={0} nivel={c.nivel} grau2Pronto={estadoDoGrau2(c).podeLiberar} />
          </aside>
          <section style={{ flex: 1, minWidth: 0 }}>
            <Grau2Panel character={c} idToken="previa" onCharacterChange={() => {}} celebracaoInicial={estado === 'animando'} />
          </section>
        </div>
      </Moldura>
    );
  }
  if (cena === 'arvore') {
    // a Árvore dos Caminhos sem login: estado=vazia|meio|cheia, caminho=0|1|2, no=<posição do nó no Caminho (0 a 26)> abre a tela do nó, cls=<classe>
    const estado = opcoes.estado ?? 'meio';
    const classeId = opcoes.cls ?? 'cavaleiro';
    const caminhos = caminhosDaClasse(classeId);
    const ids = (i: number, ate: number) => caminhos[i].nos.slice(0, ate).map((x) => x.id);
    const nos = estado === 'vazia' ? [] : estado === 'cheia' ? [...ids(0, 27), ...ids(1, 27), ...ids(2, 6)] : [...ids(0, 12), ...ids(1, 3)];
    const escolhas = Object.fromEntries(caminhos.flatMap((c) => c.nos).filter((x) => x.tipo === 'escolha' && nos.includes(x.id)).map((x) => [x.id, 0 as const]));
    const c = heroi({
      classeId, nivel: estado === 'vazia' ? 35 : estado === 'cheia' ? 60 : 50, arvore: { nos, escolhas },
      inventario: { 'fragmento-de-raizes': estado === 'vazia' ? 30 : 140, 'nucleo-de-raizes': estado === 'vazia' ? 1 : 12, 'seiva-abissal': estado === 'vazia' ? 0 : 340, 'amago-da-arvore-morta': estado === 'vazia' ? 0 : 4 },
    });
    const i = Number(opcoes.caminho ?? 0);
    const noInicial = opcoes.no !== undefined ? caminhos[i]?.nos[Number(opcoes.no)]?.id : undefined;
    return (
      <Moldura>
        {/* o mesmo desenho da tela de Desenvolvimento: o menu na coluna da esquerda e a Árvore (abaixo de Maestrias) ao lado */}
        <div style={{ display: 'flex', gap: '1.6cqw', alignItems: 'flex-start' }}>
          <aside style={{ width: '19cqw', flexShrink: 0 }}>
            <DesenvolvimentoMenu secaoAtiva="arvore" onSelectSecao={() => {}} pontosDisponiveis={0} nivel={c.nivel} />
          </aside>
          <section style={{ flex: 1, minWidth: 0 }}>
            <ArvoreDaPrevia inicial={c} caminhoInicial={i} noInicial={noInicial} />
          </section>
        </div>
      </Moldura>
    );
  }
  if (cena === 'runas') {
    // as Runas sem login: estado=vazio|meio|cheio, aba=basico|especial|ultimate, runa=<id da runa>|<raridade> abre o detalhe, sub=<subclasse>
    const estado = opcoes.estado ?? 'meio';
    const aba = (opcoes.aba ?? 'basico') as EspacoDaRuna;
    const sub = opcoes.sub ?? 'bastiao';
    const possuidas: Record<string, Record<string, number>> = estado === 'vazio' ? {} : Object.fromEntries(Object.entries({
      'cavaleiro:basico:escudo': 'epico', 'cavaleiro:basico:perfurante': 'raro', 'bastiao:basico:sede': 'lendario',
      'cavaleiro:especial:barreira': 'mitico', 'cavaleiro:especial:purga': 'comum', 'bastiao:especial:purga': 'muitoRaro',
      'cavaleiro:ultimate:renasc': 'divino', 'cavaleiro:ultimate:grito': 'raro', 'barbaro:basico:sede': 'divino',
      ...(estado === 'cheio' ? { 'bastiao:basico:escudo': 'comum', 'bastiao:ultimate:quebra': 'epico', 'bastiao:ultimate:renasc': 'lendario' } : {}),
    }).map(([id, r]) => [id, { [r]: id === 'cavaleiro:basico:escudo' ? 2 : 1 }]));
    const equipadas = estado === 'vazio' ? {} : { basico: { id: 'cavaleiro:basico:escudo', raridade: 'epico' }, especial: { id: 'cavaleiro:especial:barreira', raridade: 'mitico' }, ...(estado === 'cheio' ? { ultimate: { id: 'cavaleiro:ultimate:renasc', raridade: 'divino' } } : {}) };
    const c = heroi({ nivel: 45, grau: 2, subclasseAtualId: sub, runas: { possuidas, equipadas } as never });
    return (
      <Moldura>
        <div style={{ display: 'flex', gap: '1.6cqw', alignItems: 'flex-start' }}>
          <aside style={{ width: '19cqw', flexShrink: 0 }}>
            <DesenvolvimentoMenu secaoAtiva="runas" onSelectSecao={() => {}} pontosDisponiveis={0} nivel={c.nivel} />
          </aside>
          <section style={{ flex: 1, minWidth: 0 }}>
            <RunasDaPrevia inicial={c} aba={aba} runa={opcoes.runa} />
          </section>
        </div>
      </Moldura>
    );
  }
  if (cena === 'poco') {
    // o Poço sem Fundo sem login: estado=inicio|luta|carta|fim, caixas=1 abre a tabela das caixas, cartas=<0-15>
    const estado = opcoes.estado ?? 'luta';
    const dia = '2026-12-07';
    const c = heroi({ nivel: 45, grau: 2, nome: 'Aria' });
    const cartasDaCorrida = (['furia', 'vitalidade', 'couraca', 'furia', 'sede', 'olho-de-aguia', 'folego'] as const).slice(0, Math.min(7, n('cartas', 7)));
    const base: EstadoDoPoco = { dia, fase: 'luta', inimigos: 6, rodadasUsadas: 31, hp: 21400, hpMaxBase: 30000, cartas: [...cartasDaCorrida], oferta: [], reviveu: false };
    const corrida: EstadoDoPoco | undefined =
      estado === 'inicio' ? undefined
      : estado === 'carta' ? { ...base, fase: 'carta', oferta: ofertaDoInimigo(dia, 5) }
      : estado === 'fim' ? { ...base, fase: 'fim', inimigos: 14, rodadasUsadas: 58, hp: 0, motivo: 'rodadas' }
      : base;
    const nomes = ['Selene', 'Korvath', 'Ilyra', 'Aria', 'Bramm', 'Tessaly', 'Ordun', 'Nyxa', 'Valdor', 'Eirin'];
    const resposta: RespostaDoPoco = {
      character: c, dia, modificadores: modificadoresDoDia(dia), corridasHoje: estado === 'inicio' ? 0 : 3, mensagens: [],
      ...(corrida ? { corrida } : {}),
      ...(corrida?.fase === 'luta' ? { proximoInimigo: inimigoDoPoco(dia, corrida.inimigos) } : {}),
      ...(estado === 'inicio' ? {} : { melhorDoDia: { inimigos: 14, rodadas: 58, em: '2026-12-07T15:00:00.000Z' } }),
      classificacao: {
        agora: '2026-12-07T15:00:00.000Z', fechaEm: '2026-12-08T03:00:00.000Z', minhaPosicao: estado === 'inicio' ? null : 4, faixas: FAIXAS_DO_POCO,
        ranking: nomes.map((nome, i) => ({ posicao: i + 1, nome, inimigos: 27 - i * 2, rodadas: 52 + i })),
      },
    };
    return <PocoScreen character={c} onCharacterChange={() => {}} tokenFresco={async () => null} estadoInicial={resposta} caixasAbertas={opcoes.caixas === '1'} placarAberto={opcoes.placar === '1'} descidaInicial={estado === 'carta'} />;
  }
  return <p style={{ color: '#fff', padding: 24 }}>Cena desconhecida: {cena}</p>;
}

export { lugarInicial };
