import { describe, it, expect } from 'vitest';
import {
  DADOS_CACADA_MAP,
  ESTRELAS_CACADA,
  MONSTROS_CACADA,
  MONSTROS_CACADA_DADOS,
  MONSTROS_CACADA_MAP,
  montarMonstroCacada,
} from '@/rules/cacada';
import { MATERIAIS, MATERIAIS_MAP } from '@/rules/materiais';
import { RARIDADES_MATERIAL, RaridadeMaterial } from '@/rules/raridades';
import { MONSTERS_MAP } from '@/rules/monsters';
import { resolverCombate } from '@/game/combat';

/** Provação da Caçada — bestiário v2 (35 monstros, 142 materiais), decidido pelo Yuri em 12/10/2026. */

const ORDEM: RaridadeMaterial[] = ['comum', 'raro', 'muitoRaro', 'epico', 'lendario'];
const ORDEM_COM_DIVINO: RaridadeMaterial[] = [...ORDEM, 'divino'];
const tetoRaridade = (estrela: number, chave: boolean): RaridadeMaterial => {
  if (estrela <= 2) return chave ? 'epico' : 'muitoRaro';
  if (estrela <= 5) return 'epico';
  if (estrela <= 7) return chave ? 'lendario' : 'epico';
  if (estrela >= 12) return 'divino'; // o Divino nasce na 12★ (Grau II)
  return 'lendario';
};

describe('Estrelas e ranques', () => {
  it('12 estrelas: ranque baixo 1★–5★ e alto 6★–12★, com os níveis mínimos aprovados', () => {
    expect(ESTRELAS_CACADA.map((e) => [e.estrela, e.ranque, e.nivelMinimo])).toEqual([
      [1, 'baixo', 2], [2, 'baixo', 5], [3, 'baixo', 8], [4, 'baixo', 12], [5, 'baixo', 16],
      [6, 'alto', 20], [7, 'alto', 23], [8, 'alto', 26], [9, 'alto', 30], [10, 'alto', 31], [11, 'alto', 40], [12, 'alto', 50],
    ]);
  });

  it('cada estrela de 1 a 8 tem exatamente um monstro-chave; a 9★ não tem; a 10★, a 11★ e a 12★ têm um cada', () => {
    for (let e = 1; e <= 12; e++) {
      const chaves = MONSTROS_CACADA_DADOS.filter((m) => m.estrela === e && m.chave);
      expect(chaves.length, `${e}★`).toBe(e === 9 ? 0 : 1);
    }
  });

  it('98 monstros (35 originais, 43 subespécies, 4 da 10★, 4 da 11★ e 12 da 12★), todos com nome e id únicos', () => {
    expect(MONSTROS_CACADA_DADOS).toHaveLength(98);
    expect(MONSTROS_CACADA_DADOS.filter((m) => m.subespecie)).toHaveLength(43);
    expect(MONSTROS_CACADA_DADOS.filter((m) => m.estrela === 10)).toHaveLength(4);
    expect(MONSTROS_CACADA_DADOS.filter((m) => m.estrela === 11)).toHaveLength(4);
    expect(MONSTROS_CACADA_DADOS.filter((m) => m.estrela === 12)).toHaveLength(12);
    expect(new Set(MONSTROS_CACADA_DADOS.map((m) => m.id)).size).toBe(98);
    expect(new Set(MONSTROS_CACADA_DADOS.map((m) => m.nome)).size).toBe(98);
    expect(MONSTROS_CACADA_DADOS.filter((m) => m.estrela === 7 && !m.subespecie).map((m) => m.nome)).toEqual([
      'Rathmorn', 'Kharvok', 'Zyrak', 'Dromvark, Mandíbula de Ferro',
    ]);
  });
});

describe('Monstros prontos para o combate', () => {
  it('nível = mínimo da estrela (chave +1); o chave é chefe', () => {
    for (const m of MONSTROS_CACADA) {
      const d = DADOS_CACADA_MAP[m.id];
      const min = ESTRELAS_CACADA.find((e) => e.estrela === d.estrela)!.nivelMinimo;
      // o teto de 30 vale para as estrelas do Grau I; as do Grau II (mínimo acima de 30) passam dele
      const bruto = min + (d.chave ? 1 : 0);
      expect(m.nivel).toBe(min > 30 ? bruto : Math.min(30, bruto));
      expect(m.chefe).toBe(d.chave === true);
      expect(m.hp).toBeGreaterThan(0);
    }
  });

  it('ficam fora do combate comum (só entram pela Caçada)', () => {
    for (const m of MONSTROS_CACADA) expect(MONSTERS_MAP[m.id]).toBeUndefined();
  });

  it('peças novas do bestiário: Esqueleto imune a Sangramento e Veneno; Enfurecido nos que o bestiário pede', () => {
    expect(MONSTROS_CACADA_MAP['esqueleto'].imunidadesStatus).toEqual(['sangramento', 'veneno']);
    expect(MONSTROS_CACADA_MAP['urso-gigante'].enfurecido).toBe(true);
    expect(MONSTROS_CACADA_MAP['lobo-cinzento'].enfurecido).toBeUndefined();
    expect(MONSTROS_CACADA_MAP['grizzharn'].habilidades?.[0].acoes.map((a) => a.nome)).toEqual(['Agarrão', 'Esmagamento']);
  });

  it('variantes: mesma categoria corporal da espécie e dividem o material Comum', () => {
    for (const d of MONSTROS_CACADA_DADOS.filter((x) => x.varianteDe)) {
      const base = DADOS_CACADA_MAP[d.varianteDe!];
      expect(base, d.id).toBeDefined();
      expect(d.categoriaCorporal).toBe(base.categoriaCorporal);
      expect(d.estrela).toBeGreaterThanOrEqual(base.estrela);
      expect(d.drops[0]).toBe(base.drops[0]);
    }
  });

  it('toda luta termina e é determinística', () => {
    const heroi = () => ({
      nome: 'Caçador', racaId: 'humano', classeId: 'cavaleiro', nivel: 30, hp: 600, hpMax: 600, sobreescudo: 100,
      atributos: { vigor: 120, sorte: 5, forca: 60, vitalidade: 30, arcano: 0, inteligencia: 0, agilidade: 25 },
    });
    for (const m of MONSTROS_CACADA) {
      const a = resolverCombate(heroi(), m, 3);
      expect(a.logTurnos.length, m.id).toBeLessThan(100);
      expect(resolverCombate(heroi(), m, 3)).toEqual(a);
    }
  });
});

describe('Drops e materiais', () => {
  it('raridades: Comum garantido, Raro 35%, Muito raro 12%, Épico 4%, Lendário 1%, Divino 0,25%', () => {
    expect(RARIDADES_MATERIAL.map((r) => [r.id, r.estrelas, r.chancePercentual])).toEqual([
      ['comum', 1, 100], ['raro', 2, 35], ['muitoRaro', 3, 12], ['epico', 4, 4], ['lendario', 5, 1], ['divino', 6, 0.25],
    ]);
  });

  it('todo drop existe no catálogo; cada monstro tem um Comum (o primeiro) e raridades em ordem, sem repetir', () => {
    for (const d of MONSTROS_CACADA_DADOS) {
      const rar = d.drops.map((id) => {
        expect(MATERIAIS_MAP[id], `${d.id}: ${id}`).toBeDefined();
        return MATERIAIS_MAP[id].raridade;
      });
      expect(rar[0]).toBe('comum');
      expect(rar.filter((r) => r === 'comum')).toHaveLength(1);
      expect(new Set(d.drops).size).toBe(d.drops.length);
      expect(rar.map((r) => ORDEM_COM_DIVINO.indexOf(r))).toEqual([...rar.map((r) => ORDEM_COM_DIVINO.indexOf(r))].sort((x, y) => x - y));
    }
  });

  it('teto de raridade por estrela (1★–2★ até Muito raro, chave até Épico; Lendário só em chaves 6★–7★ e em 8★–9★)', () => {
    for (const d of MONSTROS_CACADA_DADOS) {
      const max = Math.max(...d.drops.map((id) => ORDEM_COM_DIVINO.indexOf(MATERIAIS_MAP[id].raridade)));
      expect(max, d.id).toBe(ORDEM_COM_DIVINO.indexOf(tetoRaridade(d.estrela, d.chave === true)));
    }
  });

  it('395 materiais (142 dos originais, 141 das subespécies, 20 da 10★, 20 da 11★ e 72 da 12★); cada um cai de algum monstro e guarda a menor estrela de onde cai', () => {
    expect(MATERIAIS).toHaveLength(395);
    expect(new Set(MATERIAIS.map((m) => m.id)).size).toBe(395);
    for (const mat of MATERIAIS) {
      const fontes = MONSTROS_CACADA_DADOS.filter((d) => d.drops.includes(mat.id));
      expect(fontes.length, mat.id).toBeGreaterThan(0);
      expect(mat.estrelaOrigem).toBe(Math.min(...fontes.map((f) => f.estrela)));
    }
  });
});

describe('Subespécies', () => {
  const subs = MONSTROS_CACADA_DADOS.filter((m) => m.subespecie);
  const original = (id: string) => DADOS_CACADA_MAP[DADOS_CACADA_MAP[id].varianteDe!];

  it('aparecem do 3★ ao 8★, nunca são chave e os originais de 8★ e 9★ não têm', () => {
    expect([...new Set(subs.map((s) => s.estrela))].sort()).toEqual([3, 4, 5, 6, 7, 8]);
    for (const s of subs) {
      expect(s.chave, s.id).toBeUndefined();
      expect(original(s.id).subespecie, s.id).toBeUndefined();
      expect(original(s.id).estrela, s.id).toBeLessThanOrEqual(7);
      expect(s.estrela, s.id).toBeGreaterThan(original(s.id).estrela);
    }
  });

  it('herdam perfil, habilidades, Enfurecido e imunidades; dividem o Comum e têm Raro, Muito raro, Épico (e Lendário no 8★)', () => {
    for (const s of subs) {
      const o = original(s.id);
      expect(s.perfil).toBe(o.perfil);
      expect(s.habilidades).toBe(o.habilidades);
      expect(s.enfurecido).toBe(o.enfurecido);
      expect(s.imunidadesStatus).toBe(o.imunidadesStatus);
      expect(s.drops[0]).toBe(o.drops[0]);
      const esperado: RaridadeMaterial[] = s.estrela >= 8 ? ['comum', 'raro', 'muitoRaro', 'epico', 'lendario'] : ['comum', 'raro', 'muitoRaro', 'epico'];
      expect(s.drops.map((id) => MATERIAIS_MAP[id].raridade), s.id).toEqual(esperado);
    }
  });

  it('elemento novo troca o do original, resiste a ele e fica fraca ao oposto; o status soma aos do original', () => {
    const cinzas = DADOS_CACADA_MAP['rato-das-cinzas'];
    expect([cinzas.elementoAtaque, cinzas.resisteA, cinzas.fracoA]).toEqual(['fogo', ['fogo'], ['gelo']]);
    const pestilento = DADOS_CACADA_MAP['rato-pestilento'];
    expect([pestilento.elementoAtaque, pestilento.efeitosAplicados, pestilento.fracoA]).toEqual([undefined, ['veneno'], ['fogo']]);
    expect(DADOS_CACADA_MAP['zyrak-carmesim'].efeitosAplicados).toEqual(['veneno']);
    expect(DADOS_CACADA_MAP['cryovarn-abissal'].resisteA).toEqual(['gelo', 'sombrio']);
    expect(DADOS_CACADA_MAP['cryovarn-abissal'].fracoA).toEqual(['fogo', 'sagrado']);
  });

  it('Força +15% no Urso Colérico, Cryovarn Furioso e Dromvark Devastador; Vitalidade +15% no Kharvok de Obsidiana', () => {
    expect(subs.filter((s) => s.forcaPercentual).map((s) => s.id).sort()).toEqual(['cryovarn-furioso', 'dromvark-devastador', 'urso-colerico']);
    expect(subs.filter((s) => s.vitalidadePercentual).map((s) => s.id)).toEqual(['kharvok-de-obsidiana']);
    const semAjuste = { ...DADOS_CACADA_MAP['urso-colerico'], id: 'teste', forcaPercentual: undefined };
    const comAjuste = MONSTROS_CACADA_MAP['urso-colerico'];
    expect(comAjuste.atributos.forca).toBeGreaterThan(montarMonstroCacada(semAjuste).atributos.forca);
  });
});


describe('10★ (Grau II): os Primordiais do Abismo', () => {
  const dez = MONSTROS_CACADA_DADOS.filter((m) => m.estrela === 10);
  const estrela10 = ESTRELAS_CACADA.find((e) => e.estrela === 10)!;

  it('são 4: Gravoskar, Nythralis, Umbrakhaan e o monstro-chave Morthalak', () => {
    expect(dez.map((m) => m.id)).toEqual(['gravoskar', 'nythralis', 'umbrakhaan', 'morthalak']);
    expect(dez.filter((m) => m.chave).map((m) => m.id)).toEqual(['morthalak']);
  });

  it('a estrela pede o nível 31 (Grau II), paga 2,5% (40 vitórias por nível) e mantém o XP cheio por 8 níveis', () => {
    expect(estrela10).toMatchObject({ ranque: 'alto', nivelMinimo: 31, percentualXp: 2.5, niveisCheios: 8, semChaveAnterior: true });
    for (const m of dez) {
      const monstro = MONSTROS_CACADA_MAP[m.id];
      expect(monstro.nivel).toBe(m.chave ? 32 : 31);
      expect(monstro.xpConcedido).toBe(112); // 2,5% de 4.470
      expect(Math.ceil(4470 / monstro.xpConcedido)).toBe(40);
    }
  });

  it('cada um tem 5 materiais, do Comum ao Lendário, que só caem dele e nascem na 10★', () => {
    for (const m of dez) {
      expect(m.drops, m.id).toHaveLength(5);
      expect(m.drops.map((id) => MATERIAIS_MAP[id].raridade), m.id).toEqual(ORDEM);
      for (const id of m.drops) {
        expect(MATERIAIS_MAP[id].estrelaOrigem).toBe(10);
        expect(MONSTROS_CACADA_DADOS.filter((d) => d.drops.includes(id)).map((d) => d.id)).toEqual([m.id]);
      }
    }
  });

  it('têm descrição e habilidades; o verme é Enfurecido e os elementos seguem o plano', () => {
    for (const m of dez) {
      expect(m.descricao.length, m.id).toBeGreaterThan(80);
      expect(m.habilidades?.length, m.id).toBeGreaterThanOrEqual(2);
    }
    const por = Object.fromEntries(dez.map((m) => [m.id, m]));
    expect(por.gravoskar.elementoAtaque).toBe('terra');
    expect([por.nythralis.elementoAtaque, por.nythralis.elementoAlternado]).toEqual(['fogo', 'sombrio']);
    expect(por.umbrakhaan.elementoAtaque).toBe('sombrio');
    expect(por.morthalak.elementoAtaque).toBeUndefined();
    expect(por.morthalak.enfurecido).toBe(true);
  });

  it('a luta com cada um roda inteira e termina (o combate aceita as habilidades novas)', () => {
    const heroi = {
      nome: 'Teste', hp: 20000, hpMax: 20000, sobreescudo: 0, nivel: 31, ouro: 0, classeId: 'cavaleiro', racaId: 'humano',
      atributos: { vigor: 90, sorte: 0, forca: 120, vitalidade: 60, arcano: 0, inteligencia: 0, agilidade: 30 },
    };
    for (const m of dez) {
      const r = resolverCombate(heroi, MONSTROS_CACADA_MAP[m.id], 11);
      expect(['personagem', 'monstro']).toContain(r.vencedor);
      expect(r.logTurnos.length, m.id).toBeGreaterThan(1);
    }
  });
});

describe('11★ (Grau II): os Soberanos do Vazio', () => {
  const onze = MONSTROS_CACADA_DADOS.filter((m) => m.estrela === 11);
  const estrela11 = ESTRELAS_CACADA.find((e) => e.estrela === 11)!;

  it('são 4: Aurelhion, Nhyssara, Veyranthor e o monstro-chave Valdrakhor', () => {
    expect(onze.map((m) => m.id)).toEqual(['aurelhion', 'nhyssara', 'veyranthor', 'valdrakhor']);
    expect(onze.filter((m) => m.chave).map((m) => m.id)).toEqual(['valdrakhor']);
  });

  it('a estrela pede o nível 40 e a chave da 10★, paga 2,5% (40 vitórias por nível) e mantém o XP cheio por 8 níveis', () => {
    expect(estrela11).toMatchObject({ ranque: 'alto', nivelMinimo: 40, percentualXp: 2.5, niveisCheios: 8 });
    expect(estrela11.semChaveAnterior).toBeUndefined();
    for (const m of onze) {
      const monstro = MONSTROS_CACADA_MAP[m.id];
      expect(monstro.nivel).toBe(m.chave ? 41 : 40);
      expect(monstro.xpConcedido).toBe(197); // 2,5% de 7.870
      expect(Math.ceil(7870 / monstro.xpConcedido)).toBe(40);
    }
  });

  it('cada um tem 5 materiais, do Comum ao Lendário, que só caem dele e nascem na 11★', () => {
    for (const m of onze) {
      expect(m.drops, m.id).toHaveLength(5);
      expect(m.drops.map((id) => MATERIAIS_MAP[id].raridade), m.id).toEqual(ORDEM);
      for (const id of m.drops) {
        expect(MATERIAIS_MAP[id].estrelaOrigem).toBe(11);
        expect(MONSTROS_CACADA_DADOS.filter((d) => d.drops.includes(id)).map((d) => d.id)).toEqual([m.id]);
      }
    }
  });

  it('usam os quatro elementos que a 10★ não usou, e cada um tem o seu corpo', () => {
    const por = Object.fromEntries(onze.map((m) => [m.id, m]));
    expect(onze.map((m) => m.elementoAtaque)).toEqual(['sagrado', 'gelo', 'relampago', 'vento']);
    expect(onze.map((m) => m.categoriaCorporal)).toEqual(['eterio', 'quitinoso', 'escamoso', 'blindagemMedia']);
    expect(por.veyranthor.enfurecido).toBe(true);
    expect(por.valdrakhor.enfurecido).toBe(true);
    for (const m of onze) {
      expect(m.descricao.length, m.id).toBeGreaterThan(80);
      expect(m.habilidades?.length, m.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('a luta com cada um roda inteira e termina', () => {
    const heroi = {
      nome: 'Teste', hp: 30000, hpMax: 30000, sobreescudo: 0, nivel: 40, ouro: 0, classeId: 'cavaleiro', racaId: 'humano',
      atributos: { vigor: 120, sorte: 0, forca: 160, vitalidade: 80, arcano: 0, inteligencia: 0, agilidade: 30 },
    };
    for (const m of onze) {
      const r = resolverCombate(heroi, MONSTROS_CACADA_MAP[m.id], 11);
      expect(['personagem', 'monstro']).toContain(r.vencedor);
      expect(r.logTurnos.length, m.id).toBeGreaterThan(1);
    }
  });
});

describe('12★ (Grau II): os Divinos Caídos', () => {
  const doze = MONSTROS_CACADA_DADOS.filter((m) => m.estrela === 12);
  const estrela12 = ESTRELAS_CACADA.find((e) => e.estrela === 12)!;

  it('são 12: os 4 Divinos Caídos, os 8 do endgame e, por último, o monstro-chave Ozrakhael', () => {
    expect(doze.map((m) => m.id)).toEqual(['seraphyel', 'kragmoor', 'ishvaleth', 'thyrmakar', 'vhorgrim', 'nyxarael', 'cryshanth', 'zhallurex', 'morgaroth', 'elythrael', 'drazhkorath', 'ozrakhael']);
    expect(doze.filter((m) => m.chave).map((m) => m.id)).toEqual(['ozrakhael']);
  });

  it('a estrela pede o nível 50 e a chave da 11★, paga 2,5% (40 vitórias por nível) e mantém o XP cheio por 8 níveis', () => {
    expect(estrela12).toMatchObject({ ranque: 'alto', nivelMinimo: 50, percentualXp: 2.5, niveisCheios: 8 });
    expect(estrela12.semChaveAnterior).toBeUndefined();
    for (const m of doze) {
      const monstro = MONSTROS_CACADA_MAP[m.id];
      expect(monstro.nivel).toBe(m.chave ? 51 : 50);
      expect(monstro.xpConcedido).toBe(Math.round((14770 * 2.5) / 100));
    }
  });

  it('cada um tem 6 materiais, do Comum ao Divino, que só caem dele e nascem na 12★', () => {
    for (const m of doze) {
      expect(m.drops, m.id).toHaveLength(6);
      expect(m.drops.map((id) => MATERIAIS_MAP[id].raridade), m.id).toEqual(ORDEM_COM_DIVINO);
      for (const id of m.drops) {
        expect(MATERIAIS_MAP[id].estrelaOrigem).toBe(12);
        expect(MONSTROS_CACADA_DADOS.filter((d) => d.drops.includes(id)).map((d) => d.id)).toEqual([m.id]);
      }
    }
  });

  it('o Divino só cai da 12★', () => {
    const divinos = MATERIAIS.filter((m) => m.raridade === 'divino');
    expect(divinos).toHaveLength(12);
    expect(divinos.every((m) => m.estrelaOrigem === 12)).toBe(true);
  });

  it('cada um tem o seu elemento, o seu corpo e uma mecânica própria', () => {
    const por = Object.fromEntries(doze.map((m) => [m.id, m]));
    expect(['seraphyel', 'kragmoor', 'ishvaleth', 'ozrakhael'].map((id) => por[id].elementoAtaque)).toEqual(['fogo', 'fogo', 'sombrio', 'sagrado']);
    expect(por.seraphyel.elementoAlternado).toBe('sagrado');
    expect(por.ozrakhael.elementoAlternado).toBe('sombrio');
    expect(['seraphyel', 'kragmoor', 'ishvaleth', 'ozrakhael'].map((id) => por[id].categoriaCorporal)).toEqual(['eterio', 'blindadoPesado', 'cristalino', 'blindagemMedia']);
    // o endgame cobre os sete elementos do jogo
    expect(new Set(doze.flatMap((m) => [m.elementoAtaque, m.elementoAlternado])).has('terra')).toBe(true);
    expect(new Set(doze.map((m) => m.elementoAtaque))).toEqual(new Set(['fogo', 'sombrio', 'sagrado', 'relampago', 'terra', 'gelo', 'vento']));
    expect(por.ozrakhael.enfurecido).toBe(true);
    for (const m of doze) {
      expect(m.descricao.length, m.id).toBeGreaterThan(80);
      expect(m.habilidades?.length, m.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('a luta com cada um roda inteira e termina', () => {
    const heroi = {
      nome: 'Teste', hp: 40000, hpMax: 40000, sobreescudo: 0, nivel: 50, ouro: 0, classeId: 'cavaleiro', racaId: 'humano',
      atributos: { vigor: 160, sorte: 0, forca: 220, vitalidade: 100, arcano: 0, inteligencia: 0, agilidade: 40 },
    };
    for (const m of doze) {
      const r = resolverCombate(heroi, MONSTROS_CACADA_MAP[m.id], 12);
      expect(['personagem', 'monstro']).toContain(r.vencedor);
      expect(r.logTurnos.length, m.id).toBeGreaterThan(1);
    }
  });
});
