// @vitest-environment node
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import {
  resolverCombate,
  resolverCombateEmGrupo,
  resolverCombatePvp,
  type Combatente,
} from '@/game/combat';
import { montarChefeGuerreiro } from '@/game/guerreiro';
import type { Attributes } from '@/rules/attributes';
import { CLASSES } from '@/rules/classes';
import { GAME_CONFIG } from '@/rules/config';
import { DADOS_CACADA_MAP, MONSTROS_CACADA } from '@/rules/cacada';
import { CHEFES_ESPECIAIS_MONSTROS } from '@/rules/chefesEspeciais';
import type { Elemento } from '@/rules/elements';
import { MONSTERS } from '@/rules/monsters';
import { RACES } from '@/rules/races';
import { SUBCLASSES } from '@/rules/subclasses';
import { TEXTOS_SUBCLASSE } from '@/rules/subclasseTextos';
import type { EfeitoStatus } from '@/rules/statusEffects';

/**
 * Golden master do motor de combate (Fundação do Grau 2).
 *
 * O combate é puro e determinístico pela semente. Este teste resolve algumas centenas de lutas (todas as classes, raças,
 * subclasses e tiers, equipamento com habilidades de armadura, chefes com mecânica própria, grupo e PvP) e compara o
 * resultado completo de cada uma (incluindo o registro rodada a rodada) com o que foi gravado em
 * `__golden__/combate.json`. Qualquer mudança no motor que altere uma luta existente aparece aqui, com o nome das lutas.
 *
 * Quando a mudança de combate é de propósito (uma regra nova do Yuri), regrave com:
 *   UPDATE_GOLDEN=1 npx vitest run src/game/__tests__/goldenMaster.test.ts
 * e revise o diff do JSON no PR. Mexer só em código novo (modificadores de luta desligados) NÃO deve mudar nada.
 */

const ARQUIVO = path.join(__dirname, '__golden__', 'combate.json');
const ATUALIZAR = process.env.UPDATE_GOLDEN === '1';

const ATRIBUTOS_DA_CLASSE: Readonly<Record<string, Partial<Attributes>>> = {
  barbaro: { vigor: 30, forca: 45, vitalidade: 20, agilidade: 10, sorte: 5 },
  cavaleiro: { vigor: 30, forca: 30, vitalidade: 35, agilidade: 10, sorte: 5 },
  feiticeiro: { vigor: 25, inteligencia: 45, arcano: 25, agilidade: 10, sorte: 5 },
  bandido: { vigor: 20, forca: 35, agilidade: 35, sorte: 15 },
  profeta: { vigor: 30, inteligencia: 35, arcano: 15, vitalidade: 20, sorte: 5 },
  samurai: { vigor: 25, forca: 40, agilidade: 25, sorte: 10, vitalidade: 10 },
};

const ZERO: Attributes = { vigor: 0, sorte: 0, forca: 0, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 };

interface OpcoesFicha {
  subclasseId?: string;
  tier?: number;
  ascensao?: number;
  equipado?: boolean;
  nivel?: number;
}

function ficha(classeId: string, racaId: string, o: OpcoesFicha = {}): Combatente {
  const atributos: Attributes = { ...ZERO, ...ATRIBUTOS_DA_CLASSE[classeId] };
  const hpMax = atributos.vigor * GAME_CONFIG.HP_POR_PONTO_VIGOR;
  const base: Combatente = {
    nome: `${classeId}-${racaId}${o.subclasseId ? `-${o.subclasseId}` : ''}`,
    hp: hpMax,
    hpMax,
    sobreescudo: atributos.vitalidade * 2,
    atributos,
    racaId,
    classeId,
    nivel: o.nivel ?? 30,
    ouro: 0,
    ...(racaId === 'draconiano' ? { linhagem: 'fogo' } : {}),
    ...(o.ascensao !== undefined ? { ascensaoHabilidade: o.ascensao } : {}),
  };
  if (o.subclasseId) {
    const t = TEXTOS_SUBCLASSE[o.subclasseId];
    base.subclasseAtualId = o.subclasseId;
    base.subclasseTiers = { [o.subclasseId]: o.tier ?? 4 };
    base.habilidadesEquipadas = {
      ataqueBasico: t.basico.id,
      habilidadeEspecial: t.especial.id,
      ultimate: t.ultimate.id,
    };
  }
  if (o.equipado) {
    const status: EfeitoStatus[] = ['sangramento'];
    const elementos: Elemento[] = ['fogo', 'gelo'];
    base.elementoAtaque = 'fogo';
    base.equipamento = {
      bonusDanoFisicoPercentual: 12,
      bonusDanoMagicoPercentual: 12,
      bonusChanceCriticoPontos: 5,
      bonusChanceEfeitosPontos: 10,
      statusArma: status,
      elementosArma: elementos,
      sobreescudoMaximo: base.sobreescudo,
      habilidadesArmadura: {
        'reforco-de-ataque': 5,
        'olho-critico': 4,
        'ataque-de-fogo': 4,
        agitador: 4,
        heroismo: 3,
        'reforco-de-defesa': 5,
        'bencao-divina': 3,
        coalescencia: 2,
        'exploracao-de-fraqueza': 2,
        'saque-critico': 2,
      },
    };
  }
  return base;
}

function resumo(r: unknown): string {
  return createHash('sha256').update(JSON.stringify(r)).digest('hex').slice(0, 16);
}

type Caso = { id: string; rodar: () => unknown; vencedor?: () => string };

function montarCasos(): Caso[] {
  const casos: Caso[] = [];
  const classes = CLASSES.map((c) => c.id);
  const racas = RACES.map((r) => r.id);
  const amostraCacada = amostraDaCacada();
  const iniciais = MONSTERS.slice(0, 2);
  const monstros = [...iniciais, ...amostraCacada];
  const sementes = [7, 1234];

  // 1) Classe × raça × monstro × semente (habilidades padrão da classe)
  for (const c of classes) {
    for (const r of racas) {
      for (const m of monstros) {
        for (const s of sementes) {
          casos.push({ id: `base:${c}:${r}:${m.id}:${s}`, rodar: () => resolverCombate(ficha(c, r), m, s) });
        }
      }
    }
  }

  // 2) Subclasses em todos os tiers (e com a Ascensão no topo)
  for (const sub of SUBCLASSES) {
    for (const tier of [1, 2, 3, 4]) {
      for (const m of monstros.filter((_, i) => i % 3 === 0)) {
        for (const s of sementes) {
          casos.push({
            id: `sub:${sub.id}:t${tier}:${m.id}:${s}`,
            rodar: () => resolverCombate(ficha(sub.classeId, 'humano', { subclasseId: sub.id, tier, ascensao: 10 }), m, s),
          });
        }
      }
    }
  }

  // 3) Equipamento com elementos, status e habilidades de armadura
  for (const c of classes) {
    for (const m of monstros) {
      for (const s of sementes) {
        casos.push({ id: `equip:${c}:${m.id}:${s}`, rodar: () => resolverCombate(ficha(c, 'elfo', { equipado: true, ascensao: 6 }), m, s) });
      }
    }
  }

  // 4) Chefes com mecânica própria (Guerreiro) e chefes Especiais (Batalha Sangrenta)
  for (let d = 1; d <= 10; d++) {
    const chefe = montarChefeGuerreiro(d);
    for (const c of ['barbaro', 'feiticeiro', 'profeta']) {
      for (const s of sementes) {
        casos.push({ id: `guerreiro:${d}:${c}:${s}`, rodar: () => resolverCombate(ficha(c, 'humano', { equipado: true }), chefe, s) });
      }
    }
  }
  for (const chefe of CHEFES_ESPECIAIS_MONSTROS.slice(0, 6)) {
    for (const c of classes) {
      casos.push({ id: `especial:${chefe.id}:${c}`, rodar: () => resolverCombate(ficha(c, 'orc', { equipado: true }), chefe, 99) });
    }
  }

  // 5) Grupo (Teste de Equipe) e PvP (Arena)
  const chefeDoGrupo = montarChefeGuerreiro(5);
  for (const s of sementes) {
    casos.push({
      id: `grupo:${s}`,
      rodar: () => resolverCombateEmGrupo([ficha('cavaleiro', 'humano'), ficha('profeta', 'elfo'), ficha('feiticeiro', 'vampiro')], chefeDoGrupo, s),
    });
  }
  for (const a of classes) {
    for (const d of classes) {
      casos.push({ id: `pvp:${a}:${d}`, rodar: () => resolverCombatePvp(ficha(a, 'humano', { equipado: true }), ficha(d, 'anao'), 31) });
    }
  }
  // 6) Equipamento do Grau II: exclusivas e passivas do conjunto Divino (fixas e periódicas) contra monstros 12★ (proposta de 01/12/2026)
  const passivas12 = (c: string) => Object.fromEntries([2, 3, 4, 5, 6].map((n) => [`conjunto:${c}:${n}`, 1]));
  for (const [conjunto, exclusiva] of [['seraphyel', 'asas-de-seraphyel'], ['kragmoor', 'forja-de-kragmoor'], ['morgaroth', 'cobranca-de-morgaroth'], ['ozrakhael', 'julgamento-de-ozrakhael']] as const) {
    for (const c of ['cavaleiro', 'feiticeiro']) {
      const f = ficha(c, 'humano', { equipado: true, nivel: 50 });
      f.equipamento = { ...f.equipamento!, habilidadesArmadura: { ...f.equipamento!.habilidadesArmadura, [exclusiva]: 3, ...passivas12(`${conjunto}-divino`) } };
      const monstro = DADOS_CACADA_MAP[conjunto] ? MONSTROS_CACADA.find((m) => m.id === conjunto) : undefined;
      if (monstro) casos.push({ id: `divino:${conjunto}:${c}`, rodar: () => resolverCombate(f, monstro, 12) });
    }
  }
  // PvP e grupo com as passivas do conjunto Divino (proposta de 01/12/2026)
  const comPassivas = (nome: string, conjunto: string) => {
    const f = ficha('cavaleiro', 'humano', { equipado: true, nivel: 50 });
    f.nome = nome;
    f.equipamento = { ...f.equipamento!, habilidadesArmadura: { ...f.equipamento!.habilidadesArmadura, ...passivas12(`${conjunto}-divino`) } };
    return f;
  };
  casos.push({ id: 'divino:pvp:seraphyel-x-morgaroth', rodar: () => resolverCombatePvp(comPassivas('A', 'seraphyel'), comPassivas('B', 'morgaroth'), 31) });
  casos.push({ id: 'divino:pvp:kragmoor-x-comum', rodar: () => resolverCombatePvp(comPassivas('A', 'kragmoor'), ficha('barbaro', 'anao'), 31) });
  casos.push({
    id: 'divino:grupo',
    rodar: () => resolverCombateEmGrupo([comPassivas('A', 'ozrakhael'), comPassivas('B', 'seraphyel'), ficha('profeta', 'elfo')], montarChefeGuerreiro(5), 7),
  });
  return casos;
}

/** Um monstro comum por estrela (1★ a 9★), sem subespécies. */
function amostraDaCacada() {
  const dados = MONSTROS_CACADA;
  const porEstrela = new Map<number, (typeof dados)[number]>();
  for (const m of dados) {
    const estrela = estrelaDe(m.id);
    if (estrela !== undefined && !porEstrela.has(estrela) && !DADOS_CACADA_MAP[m.id]?.subespecie) porEstrela.set(estrela, m);
  }
  return [...porEstrela.entries()].sort((a, b) => a[0] - b[0]).map(([, m]) => m);
}

function estrelaDe(id: string): number | undefined {
  return DADOS_CACADA_MAP[id]?.estrela;
}

describe('Golden master do motor de combate', () => {
  const casos = montarCasos();

  it('o motor é determinístico: a mesma luta duas vezes dá o mesmo resultado', () => {
    for (const c of casos.filter((_, i) => i % 97 === 0)) {
      expect(resumo(c.rodar())).toBe(resumo(c.rodar()));
    }
  });

  it('a amostra cobre vitórias e derrotas (senão o teste não prova nada)', () => {
    const vencedores = new Map<string, number>();
    for (const c of casos.filter((x) => x.id.startsWith('base:') || x.id.startsWith('equip:'))) {
      const r = c.rodar() as { vencedor?: string };
      vencedores.set(String(r.vencedor), (vencedores.get(String(r.vencedor)) ?? 0) + 1);
    }
    const total = [...vencedores.values()].reduce((s, n) => s + n, 0);
    expect(vencedores.get('personagem') ?? 0).toBeGreaterThan(total * 0.15);
    expect(vencedores.get('monstro') ?? 0).toBeGreaterThan(total * 0.15);
  });

  it('cada luta continua igual à gravada (o registro rodada a rodada inclusive)', () => {
    const atual: Record<string, string> = {};
    for (const c of casos) atual[c.id] = resumo(c.rodar());

    if (ATUALIZAR) {
      mkdirSync(path.dirname(ARQUIVO), { recursive: true });
      writeFileSync(ARQUIVO, `${JSON.stringify(atual, null, 1)}\n`);
      return;
    }

    expect(existsSync(ARQUIVO), 'Sem o golden master gravado. Rode com UPDATE_GOLDEN=1.').toBe(true);
    const gravado = JSON.parse(readFileSync(ARQUIVO, 'utf8')) as Record<string, string>;
    const mudaram = Object.keys(atual).filter((id) => id in gravado && gravado[id] !== atual[id]);
    const novos = Object.keys(atual).filter((id) => !(id in gravado));
    const sumiram = Object.keys(gravado).filter((id) => !(id in atual));
    expect({ mudaram: mudaram.slice(0, 20), qtdMudaram: mudaram.length, novos: novos.length, sumiram: sumiram.length }).toEqual({
      mudaram: [],
      qtdMudaram: 0,
      novos: 0,
      sumiram: 0,
    });
  });
});
