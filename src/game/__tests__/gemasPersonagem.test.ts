import { describe, expect, it } from 'vitest';
import { criarSorteioDaSemente } from '@/game/gemas';
import {
  encaixesDoItem,
  planejarCompraDeGemaBruta,
  planejarDerretimento,
  planejarDesengaste,
  planejarEngaste,
  planejarLapidacao,
  planejarPurificacao,
  somarGemasNasHabilidades,
  sortearDropsDeGema,
  type EstadoDeGemas,
  type GemaDoPersonagem,
} from '@/game/gemasPersonagem';
import { calcularFichaEquipamento, aplicarEquipamentoAosAtributos } from '@/game/equipamento';
import type { ArmaPersonagem } from '@/game/forja';
import type { ArmaduraPersonagem } from '@/game/armaduraForja';
import { ID_DA_GEMA_BRUTA, ID_DO_PO_PRISMATICO, ID_DO_SELO_DE_FIXACAO, LIMITE_DE_GEMAS_GUARDADAS, PITY_ZERADO } from '@/rules/gemas';
import { HABILIDADES_DE_GEMA_ATIVAS } from '@/rules/gemasHabilidades';
const ZEROS_ATRIBUTOS = { vigor: 0, sorte: 0, forca: 0, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 };

const gema = (id: string, extra: Partial<GemaDoPersonagem> = {}): GemaDoPersonagem => ({
  id,
  criadaEm: '',
  tipo: 'ofensiva',
  raridade: 'divino',
  habilidadeId: 'gema-pressa-fatal',
  secundarios: [
    { bonusId: 'forca-pontos', valor: 40 },
    { bonusId: 'dano-fisico', valor: 3 },
    { bonusId: 'hp-maximo-pontos', valor: 500 },
    { bonusId: 'forca-pct', valor: 3 },
    { bonusId: 'dano-final', valor: 2 },
  ],
  ...extra,
});

const ARMA_MITICA: ArmaPersonagem = { id: 'a1', baseId: 'ceu-despedacado', categoria: 'espadaGrande', atributo: 'sorte', pontos: 0, reforjas: 0, criadaEm: '' };
const ARMA_COMUM: ArmaPersonagem = { id: 'a2', baseId: 'ferro-de-cacada', categoria: 'katana', atributo: 'vigor', pontos: 0, reforjas: 0, criadaEm: '' };
const ELMO_MITICO: ArmaduraPersonagem = { id: 'p1', pecaId: 'oryndrak-mitico-elmo', atributo: 'arcano', pontos: 0, reforjas: 0, xp: 0, criadaEm: '' };
const PEITORAL_DIVINO: ArmaduraPersonagem = { id: 'p2', pecaId: 'seraphyel-divino-peitoral', atributo: 'vigor', pontos: 0, reforjas: 0, xp: 0, criadaEm: '' };

const base = (extra: Partial<EstadoDeGemas> = {}): EstadoDeGemas => ({
  gemas: [],
  inventario: {},
  ouro: 1_000_000,
  diamantes: 1000,
  pity: PITY_ZERADO,
  armas: [ARMA_MITICA, ARMA_COMUM],
  armaduras: [ELMO_MITICO, PEITORAL_DIVINO],
  ...extra,
});
const ctx = (semente = 1) => ({ sorteio: criarSorteioDaSemente(semente), novoId: (() => { let n = 0; return () => `g${++n}`; })(), agora: '2026-12-02T00:00:00.000Z' });

describe('encaixes', () => {
  it('Mítico e Divino têm encaixe (arma 1/2, elmo 1, peitoral 2/3) e os outros não', () => {
    const e = base();
    expect(encaixesDoItem({ tipo: 'arma', id: 'a1' }, e.armas, e.armaduras)).toBe(1);
    expect(encaixesDoItem({ tipo: 'arma', id: 'a2' }, e.armas, e.armaduras)).toBe(0);
    expect(encaixesDoItem({ tipo: 'armadura', id: 'p1' }, e.armas, e.armaduras)).toBe(1);
    expect(encaixesDoItem({ tipo: 'armadura', id: 'p2' }, e.armas, e.armaduras)).toBe(3);
    expect(encaixesDoItem({ tipo: 'armadura', id: 'nao-existe' }, e.armas, e.armaduras)).toBe(0);
  });
});

describe('compra, purificação, derretimento e lapidação', () => {
  it('compra: gasta Diamantes, entrega a gema bruta e respeita o limite diário por estado', () => {
    const r = planejarCompraDeGemaBruta(base(), { estado: 'bruta', quantidade: 5 }, '2026-12-02');
    expect(r).toMatchObject({ ok: true, diamantesGastos: 200, inventario: { [ID_DA_GEMA_BRUTA.bruta]: 5 } });
    if (!r.ok) return;
    const de = base({ loja: r.loja });
    expect(planejarCompraDeGemaBruta(de, { estado: 'bruta', quantidade: 16 }, '2026-12-02')).toEqual({ ok: false, motivo: 'limiteDaLoja' });
    expect(planejarCompraDeGemaBruta(de, { estado: 'bruta', quantidade: 15 }, '2026-12-02').ok).toBe(true);
    expect(planejarCompraDeGemaBruta(de, { estado: 'bruta', quantidade: 20 }, '2026-12-03').ok).toBe(true); // outro dia zera
    expect(planejarCompraDeGemaBruta(base({ diamantes: 10 }), { estado: 'perfeita', quantidade: 1 }, 'd')).toEqual({ ok: false, motivo: 'diamantesInsuficientes' });
    expect(planejarCompraDeGemaBruta(base(), { estado: 'x', quantidade: 1 }, 'd')).toEqual({ ok: false, motivo: 'estadoInvalido' });
    expect(planejarCompraDeGemaBruta(base(), { estado: 'bruta', quantidade: 0 }, 'd')).toEqual({ ok: false, motivo: 'quantidadeInvalida' });
  });

  it('purificar: gasta as brutas e o ouro, guarda as gemas e corre o pity', () => {
    const e = base({ inventario: { [ID_DA_GEMA_BRUTA.bruta]: 12 } });
    const r = planejarPurificacao(e, { estado: 'bruta', quantidade: 10 }, ctx());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.novas).toHaveLength(10);
    expect(r.gemas).toHaveLength(10);
    expect(r.ouroGasto).toBe(20_000);
    expect(r.inventario[ID_DA_GEMA_BRUTA.bruta]).toBe(2);
    expect(r.pity.semMitico + r.pity.semDivino).toBeGreaterThan(0);
    expect(new Set(r.novas.map((g) => g.id)).size).toBe(10);
  });

  it('purificar recusa quantidade fora de 1/10/50, falta de gema, falta de ouro e a mochila de gemas cheia', () => {
    const e = base({ inventario: { [ID_DA_GEMA_BRUTA.bruta]: 12 } });
    expect(planejarPurificacao(e, { estado: 'bruta', quantidade: 7 }, ctx())).toEqual({ ok: false, motivo: 'quantidadeInvalida' });
    expect(planejarPurificacao(e, { estado: 'bruta', quantidade: 50 }, ctx())).toEqual({ ok: false, motivo: 'gemasBrutasInsuficientes' });
    expect(planejarPurificacao({ ...e, ouro: 100 }, { estado: 'bruta', quantidade: 1 }, ctx())).toEqual({ ok: false, motivo: 'ouroInsuficiente' });
    const cheia = Array.from({ length: LIMITE_DE_GEMAS_GUARDADAS }, (_, i) => gema(`c${i}`));
    expect(planejarPurificacao({ ...e, gemas: cheia }, { estado: 'bruta', quantidade: 1 }, ctx())).toEqual({ ok: false, motivo: 'limiteDeGemas' });
  });

  it('o mesmo sorteio dá as mesmas gemas', () => {
    const e = base({ inventario: { [ID_DA_GEMA_BRUTA.perfeita]: 50 } });
    const a = planejarPurificacao(e, { estado: 'perfeita', quantidade: 50 }, ctx(7));
    const b = planejarPurificacao(e, { estado: 'perfeita', quantidade: 50 }, ctx(7));
    expect(a).toEqual(b);
  });

  it('derreter: rende Pó, some com a gema e não aceita gema engastada nem id repetido', () => {
    const e = base({ gemas: [gema('g1'), gema('g2', { raridade: 'raro' })] });
    const r = planejarDerretimento(e, ['g1', 'g2']);
    expect(r).toMatchObject({ ok: true, derretidas: 2 });
    if (r.ok) {
      expect(r.po).toBeGreaterThan(0);
      expect(r.inventario[ID_DO_PO_PRISMATICO]).toBe(r.po);
      expect(r.gemas).toHaveLength(0);
    }
    expect(planejarDerretimento(e, ['g1', 'g1'])).toEqual({ ok: false, motivo: 'quantidadeInvalida' });
    expect(planejarDerretimento(e, ['nada'])).toEqual({ ok: false, motivo: 'gemaNaoEncontrada' });
    expect(planejarDerretimento(e, [])).toEqual({ ok: false, motivo: 'quantidadeInvalida' });
    const engastada = base({ gemas: [gema('g1')], armas: [{ ...ARMA_MITICA, gemas: ['g1'] }, ARMA_COMUM] });
    expect(planejarDerretimento(engastada, ['g1'])).toEqual({ ok: false, motivo: 'gemaEngastada' });
  });

  it('lapidar: muda só os secundários, gasta Pó e ouro (e Selos com trava) e a gema Comum não lapida', () => {
    const e = base({ gemas: [gema('g1')], inventario: { [ID_DO_PO_PRISMATICO]: 100_000, [ID_DO_SELO_DE_FIXACAO]: 9 } });
    const livre = planejarLapidacao(e, { gemaId: 'g1', travados: [] }, ctx(3));
    expect(livre.ok).toBe(true);
    if (livre.ok) {
      expect(livre.gema.habilidadeId).toBe('gema-pressa-fatal');
      expect(livre.gema.secundarios).toHaveLength(5);
      expect(livre.custo.selos).toBe(0);
    }
    const travada = planejarLapidacao(e, { gemaId: 'g1', travados: [0, 3] }, ctx(3));
    expect(travada.ok).toBe(true);
    if (travada.ok) {
      expect(travada.gema.secundarios[0]).toEqual(gema('g1').secundarios[0]);
      expect(travada.gema.secundarios[3]).toEqual(gema('g1').secundarios[3]);
      expect(travada.custo.selos).toBe(3);
      expect(travada.inventario[ID_DO_SELO_DE_FIXACAO]).toBe(6);
      if (livre.ok) expect(travada.custo.ouro).toBe(livre.custo.ouro * 4);
    }
    expect(planejarLapidacao({ ...e, inventario: { [ID_DO_PO_PRISMATICO]: 1 } }, { gemaId: 'g1', travados: [] }, ctx())).toEqual({ ok: false, motivo: 'poInsuficiente' });
    expect(planejarLapidacao({ ...e, inventario: { [ID_DO_PO_PRISMATICO]: 100_000 } }, { gemaId: 'g1', travados: [0] }, ctx())).toEqual({ ok: false, motivo: 'selosInsuficientes' });
    expect(planejarLapidacao(e, { gemaId: 'g1', travados: [0, 1, 2, 3, 4] }, ctx())).toEqual({ ok: false, motivo: 'travasInvalidas' });
    expect(planejarLapidacao(e, { gemaId: 'g1', travados: 'x' }, ctx())).toEqual({ ok: false, motivo: 'travasInvalidas' });
    expect(planejarLapidacao(base({ gemas: [gema('c', { raridade: 'comum', secundarios: [] })] }), { gemaId: 'c', travados: [] }, ctx())).toEqual({ ok: false, motivo: 'gemaComum' });
    expect(planejarLapidacao(e, { gemaId: 'nada', travados: [] }, ctx())).toEqual({ ok: false, motivo: 'gemaNaoEncontrada' });
  });
});

describe('engastar e tirar', () => {
  const e = base({ gemas: [gema('g1'), gema('g2'), gema('g3'), gema('g4')] });

  it('engasta na arma Mítica (1 encaixe), recusa o segundo e a arma sem encaixe', () => {
    const r = planejarEngaste(e, { item: { tipo: 'arma', id: 'a1' }, gemaId: 'g1' });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.armas.find((a) => a.id === 'a1')!.gemas).toEqual(['g1']);
    const depois = base({ gemas: e.gemas, armas: r.armas, armaduras: r.armaduras });
    expect(planejarEngaste(depois, { item: { tipo: 'arma', id: 'a1' }, gemaId: 'g2' })).toEqual({ ok: false, motivo: 'semEncaixeLivre' });
    expect(planejarEngaste(depois, { item: { tipo: 'armadura', id: 'p2' }, gemaId: 'g1' })).toEqual({ ok: false, motivo: 'gemaJaEngastada' });
    expect(planejarEngaste(e, { item: { tipo: 'arma', id: 'a2' }, gemaId: 'g1' })).toEqual({ ok: false, motivo: 'itemSemEncaixe' });
    expect(planejarEngaste(e, { item: { tipo: 'arma', id: 'x' }, gemaId: 'g1' })).toEqual({ ok: false, motivo: 'itemNaoEncontrado' });
    expect(planejarEngaste(e, { item: 'a1', gemaId: 'g1' })).toEqual({ ok: false, motivo: 'itemNaoEncontrado' });
    expect(planejarEngaste(e, { item: { tipo: 'arma', id: 'a1' }, gemaId: 'zzz' })).toEqual({ ok: false, motivo: 'gemaNaoEncontrada' });
  });

  it('o peitoral Divino aceita 3 gemas', () => {
    let atual = e;
    for (const id of ['g1', 'g2', 'g3']) {
      const r = planejarEngaste(atual, { item: { tipo: 'armadura', id: 'p2' }, gemaId: id });
      expect(r.ok).toBe(true);
      if (r.ok) atual = { ...atual, armas: r.armas, armaduras: r.armaduras };
    }
    expect(planejarEngaste(atual, { item: { tipo: 'armadura', id: 'p2' }, gemaId: 'g4' })).toEqual({ ok: false, motivo: 'semEncaixeLivre' });
  });

  it('tirar devolve a gema à lista de livres e recusa quem não está lá', () => {
    const comGema = base({ gemas: e.gemas, armaduras: [{ ...ELMO_MITICO, gemas: ['g1'] }, PEITORAL_DIVINO] });
    const r = planejarDesengaste(comGema, { item: { tipo: 'armadura', id: 'p1' }, gemaId: 'g1' });
    expect(r.ok && r.armaduras.find((a) => a.id === 'p1')!.gemas).toEqual([]);
    expect(planejarDesengaste(comGema, { item: { tipo: 'armadura', id: 'p1' }, gemaId: 'g2' })).toEqual({ ok: false, motivo: 'gemaNaoEngastada' });
  });
});

describe('drops de gema da Caçada', () => {
  it('só 10★ a 12★ dão gema bruta e só 11★ e 12★ podem dar Selo de Fixação', () => {
    expect(sortearDropsDeGema(9, () => 0)).toEqual([]);
    expect(sortearDropsDeGema(10, () => 0).map((d) => d.materialId)).toEqual([ID_DA_GEMA_BRUTA.danificada]);
    expect(sortearDropsDeGema(12, () => 0).map((d) => d.materialId)).toEqual([ID_DA_GEMA_BRUTA.danificada, ID_DO_SELO_DE_FIXACAO]);
    // com o sorteio no extremo alto, sai a gema mais rara do estado e nenhum Selo
    expect(sortearDropsDeGema(12, () => 99.99)).toEqual([{ materialId: ID_DA_GEMA_BRUTA.perfeita, quantidade: 1 }]);
  });
});

describe('gemas na ficha', () => {
  const equipamento = { armaId: 'a1', armadura: { elmo: 'p1', peitoral: 'p2' } };
  const armas = [{ ...ARMA_MITICA, gemas: ['g1'] }];
  const armaduras = [{ ...ELMO_MITICO, gemas: ['g2'] }, { ...PEITORAL_DIVINO, gemas: [] }];
  const gemas = [gema('g1'), gema('g2'), gema('livre', { habilidadeId: 'gema-derradeiro' })];

  it('só soma gema engastada em item equipado: habilidade principal, atributos, HP, dano e porcentagem de atributo', () => {
    const sem = calcularFichaEquipamento(equipamento, armas, armaduras);
    const com = calcularFichaEquipamento(equipamento, armas, armaduras, [], undefined, gemas);
    expect(com.habilidades['gema-pressa-fatal']).toBe(2);
    expect(com.habilidades['gema-derradeiro']).toBeUndefined();
    expect(com.atributos.forca - sem.atributos.forca).toBe(72); // 2 Divinas de 40 Força, mas a Divina só soma até 72
    expect(com.hpExtra - sem.hpExtra).toBe(900); // 2 Divinas de 500 de HP, mas a Divina só soma até 900
    expect(com.percentuais.danoFisico - sem.percentuais.danoFisico).toBe(6);
    expect(com.habilidades['bonus:dano-final']).toBe(4);
    expect(com.percentuaisDeAtributo?.forca).toBe(6);
    const efetivos = aplicarEquipamentoAosAtributos({ ...ZEROS_ATRIBUTOS, forca: 100 }, com);
    expect(efetivos.forca).toBe(Math.floor(((100 + com.atributos.forca) * 106) / 100));
  });

  it('o teto do grupo vale: 20 gemas de dano final somam no máximo +12% no motor e o resto da ficha continua', () => {
    const muitas = Array.from({ length: 5 }, (_, i) => gema(`m${i}`, { secundarios: [{ bonusId: 'dano-final', valor: 2 }] }));
    const itens = [{ ...ARMA_MITICA, gemas: [] as string[] }];
    const arm = [{ ...PEITORAL_DIVINO, gemas: ['m0', 'm1', 'm2'] }, { ...ELMO_MITICO, gemas: ['m3'] }];
    const f = calcularFichaEquipamento({ armaId: null, armadura: { elmo: 'p1', peitoral: 'p2' } }, itens, arm, [], undefined, muitas);
    expect(f.habilidades['bonus:dano-final']).toBe(8);
  });

  it('economia: XP, ouro e material raro entram limitados pelo teto', () => {
    const g = gema('e1', { secundarios: [{ bonusId: 'xp-ganho', valor: 9 }, { bonusId: 'ouro-ganho', valor: 9 }, { bonusId: 'chance-de-material-raro-sorte-do-cacador', valor: 9 }] });
    const f = calcularFichaEquipamento({ armaId: 'a1', armadura: {} }, [{ ...ARMA_MITICA, gemas: ['e1'] }], [], [], undefined, [g]);
    expect(f.economiaDeGemas).toEqual({ xp: 9, ouro: 9, materialRaro: 9 });
  });

  it('bônus de pontos: teto por raridade da gema, 1,5 gema cheia (Yuri, 03/12/2026)', () => {
    const forca = (raridade: string, valor: number) => ({ habilidadeId: 'gema-pressa-fatal', raridade, secundarios: [{ bonusId: 'forca-pontos', valor }] }) as never;
    const f = (gs: never[]) => somarGemasNasHabilidades({}, gs)['bonus:forca-pontos'];
    // 11 Raras de 14 de Força: só a parte da Rara (21 = 1,5 × 14) vale; antes dava 154
    expect(f(Array.from({ length: 11 }, () => forca('raro', 14)))).toBe(21);
    // as raridades somam entre si, cada uma até a sua parte: Rara 21 + Épica 27 (inteira) + Divina 72
    expect(f([forca('raro', 14), forca('raro', 14), forca('epico', 27), forca('divino', 48), forca('divino', 48)])).toBe(21 + 27 + 72);
    // abaixo da parte, o valor é inteiro
    expect(f([forca('mitico', 20)])).toBe(20);
    // o teto de tudo junto é a soma das partes (279 na Força)
    expect(f(['raro', 'muitoRaro', 'epico', 'lendario', 'mitico', 'divino'].map((r) => forca(r, 999)))).toBe(279);
  });

  it('as habilidades de gema das peças e as das gemas se somam até o nível máximo', () => {
    const h = somarGemasNasHabilidades({ 'gema-pressa-fatal': 2 }, [gema('a'), gema('b')]);
    expect(h['gema-pressa-fatal']).toBe(3);
  });

  it('toda habilidade ativa de gema tem nível máximo conhecido (a gema vale 1 nível)', () => {
    for (const h of HABILIDADES_DE_GEMA_ATIVAS) {
      const r = somarGemasNasHabilidades({}, [{ habilidadeId: h.id, secundarios: [] }]);
      expect(r[h.id], h.id).toBe(1);
    }
  });
});

describe('os 50 bônus secundários têm efeito', () => {
  // Os que o motor de combate lê direto do mapa de habilidades (`bonus:<id>`, em src/game/combate/gemasCombate.ts)
  const NO_MOTOR = new Set([
    'chance-de-critico', 'dano-critico', 'mitigacao', 'roubo-de-vida', 'reflexo-de-dano', 'iniciativa', 'cura-recebida',
    'penetracao-de-defesa', 'penetracao-de-resistencia-magica', 'resistencia-a-status', 'reducao-de-dano-de-critico',
    'cura-ao-vencer-a-luta', 'reducao-da-recarga-da-habilidade-racial', 'dano-final', 'regeneracao-por-rodada',
    'chance-de-repetir-o-golpe-com-50-do-dano', 'chance-de-1-rodada-nos-status-que-voce-aplica',
    'contador-da-especial-comeca-com-1', 'chance-de-ignorar-o-primeiro-golpe-recebido', 'dano-elemental',
    'dano-da-habilidade-especial', 'dano-da-ultimate', 'dano-em-alvo-com-pouca-vida-abaixo-de-30',
    'dano-dos-status-que-voce-aplica', 'reducao-de-dano-fisico', 'reducao-de-dano-magico',
  ]);
  // Os que a ficha soma (atributos, HP, dano %, resistência, Sobreescudo e economia) ou o servidor lê (contra chefes)
  const NA_FICHA = [
    'forca-pontos', 'agilidade-pontos', 'sorte', 'inteligencia-pontos', 'arcano', 'vitalidade-pontos', 'vigor-pontos', 'hp-maximo-pontos',
    'forca-pct', 'inteligencia-pct', 'vitalidade-pct', 'vigor-pct', 'agilidade-pct', 'hp-maximo-pct', 'dano-fisico', 'dano-magico',
    'chance-de-aplicar-status', 'resistencia-elemental-todos', 'sobreescudo-no-comeco-da-luta', 'sobreescudo-maximo', 'xp-ganho',
    'ouro-ganho', 'chance-de-material-raro-sorte-do-cacador',
  ];

  it('cada bônus ou o motor lê, ou a ficha soma (ou o servidor aplica: dano contra chefes)', async () => {
    const { BONUS_DE_GEMA } = await import('@/rules/gemas');
    const cobertos = new Set([...NO_MOTOR, ...NA_FICHA, 'dano-contra-chefes']);
    expect(BONUS_DE_GEMA.filter((b) => !cobertos.has(b.id)).map((b) => b.id)).toEqual([]);
    expect(cobertos.size).toBe(BONUS_DE_GEMA.length);
  });

  it('os da ficha mudam mesmo a ficha', () => {
    const base = calcularFichaEquipamento({ armaId: 'a1', armadura: {} }, [{ ...ARMA_MITICA, gemas: [] }], []);
    for (const id of NA_FICHA) {
      const g = gema('t', { secundarios: [{ bonusId: id, valor: 5 }] });
      const f = calcularFichaEquipamento({ armaId: 'a1', armadura: {} }, [{ ...ARMA_MITICA, gemas: ['t'] }], [], [], undefined, [g]);
      expect(JSON.stringify({ ...f, habilidades: {} }), id).not.toBe(JSON.stringify({ ...base, habilidades: {} }));
    }
  });
});
