// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { criarSorteioDaSemente } from '@/game/gemas';
import {
  comBencaos,
  escalaDoAndar,
  guardiaoDoLabirinto,
  monstroDoAndar,
  novaCorrida,
  passoDoLabirinto,
  portasDoAndar,
  recompensaDoAndar,
  sementeDoDia,
  sortearOfertaDeBencaos,
  tipoFixoDoAndar,
  type EstadoDaCorrida,
} from '@/game/labirinto';
import { BENCAOS_DAS_RAIZES, DEFINICOES_DO_LABIRINTO, ID_AMAGO_DA_ARVORE_MORTA, ID_FRAGMENTO_DE_RAIZES, ID_NUCLEO_DE_RAIZES, ID_SEIVA_ABISSAL } from '@/rules/labirinto';
import { BONUS_DE_GEMA_MAP } from '@/rules/gemas';

const VENCE = (hp: number) => () => ({ venceu: true, hpFinal: hp });
const PERDE = () => ({ venceu: false, hpFinal: 0 });

describe('Labirinto das Raízes (regras puras)', () => {
  it('a semente é a mesma para todos no dia e muda com o dia e a dificuldade', () => {
    expect(sementeDoDia('2026-12-03', 'normal')).toBe(sementeDoDia('2026-12-03', 'normal'));
    expect(sementeDoDia('2026-12-03', 'normal')).not.toBe(sementeDoDia('2026-12-04', 'normal'));
    expect(sementeDoDia('2026-12-03', 'normal')).not.toBe(sementeDoDia('2026-12-03', 'infernal'));
  });

  it('o mapa é determinístico, sempre tem uma luta e fixa elite (com uma luta ao lado), altar e chefe', () => {
    for (const def of DEFINICOES_DO_LABIRINTO) {
      const semente = sementeDoDia('2026-12-03', def.id);
      for (let andar = 1; andar <= def.andares; andar++) {
        const portas = portasDoAndar(semente, andar, def.id);
        expect(portas).toEqual(portasDoAndar(semente, andar, def.id));
        const fixo = tipoFixoDoAndar(andar, def.andares);
        // a elite vem com uma luta comum ao lado (BAL-06): nunca uma única porta de Elite
        if (fixo === 'elite') expect([...portas].sort()).toEqual(['elite', 'luta']);
        else if (fixo) expect(portas).toEqual([fixo]);
        else {
          expect(portas.length).toBeGreaterThanOrEqual(2);
          expect(portas).toContain('luta');
          expect(new Set(portas).size).toBe(portas.length);
        }
      }
      expect(tipoFixoDoAndar(def.andares, def.andares)).toBe('chefe');
    }
  });

  it('a escala sobe do primeiro ao último andar e o chefe é o mais forte', () => {
    for (const def of DEFINICOES_DO_LABIRINTO) {
      expect(escalaDoAndar(def.id, 1)).toBeCloseTo(def.escala.primeiro, 6);
      expect(escalaDoAndar(def.id, def.andares - 1)).toBeCloseTo(def.escala.ultimoComum, 6);
      expect(escalaDoAndar(def.id, def.andares)).toBe(def.escala.chefe);
    }
  });

  it('os monstros do andar são sempre os mesmos e o Guardião tem nome próprio', () => {
    const a = monstroDoAndar(123, 7, 'normal', 'luta');
    expect(monstroDoAndar(123, 7, 'normal', 'luta')).toEqual(a);
    expect(monstroDoAndar(123, 7, 'normal', 'elite').hp).toBeGreaterThan(0);
    expect(guardiaoDoLabirinto('normal').nome).toBe('Besta das Raízes');
    expect(guardiaoDoLabirinto('infernal').nome).toBe('Viúva Alada');
    expect(guardiaoDoLabirinto('infernal').hp).toBeGreaterThan(guardiaoDoLabirinto('normal').hp);
  });

  it('antigos aparecem, mas raro', () => {
    let antigos = 0;
    const n = 600;
    for (let i = 1; i <= n; i++) {
      const m = monstroDoAndar(i * 7919, 3, 'normal', 'luta');
      if (m.nivel < 31) antigos++;
    }
    expect(antigos).toBeGreaterThan(0);
    expect(antigos / n).toBeLessThan(0.25);
  });

  it('as recompensas: Fragmento no normal, Núcleo no chefe; Seiva Abissal no infernal, Âmago no chefe', () => {
    const s = criarSorteioDaSemente(1);
    expect(recompensaDoAndar('normal', 'luta', s)[ID_FRAGMENTO_DE_RAIZES]).toBe(2); // BAL-07: eram 1 e 2
    expect(recompensaDoAndar('normal', 'elite', s)[ID_FRAGMENTO_DE_RAIZES]).toBe(3);
    expect(recompensaDoAndar('normal', 'chefe', s)).toEqual({ [ID_NUCLEO_DE_RAIZES]: 1 });
    expect(recompensaDoAndar('infernal', 'luta', s)[ID_SEIVA_ABISSAL]).toBe(1);
    expect(recompensaDoAndar('infernal', 'chefe', s)).toEqual({ [ID_AMAGO_DA_ARVORE_MORTA]: 1 });
  });

  it('a oferta do altar tem 3 bênçãos diferentes e as bênçãos vão para o combatente como bônus de gema', () => {
    const o = sortearOfertaDeBencaos(criarSorteioDaSemente(9));
    expect(new Set(o.map((b) => b.id)).size).toBe(3);
    for (const b of BENCAOS_DAS_RAIZES) expect(BONUS_DE_GEMA_MAP[b.bonusId]).toBeDefined();
    const c = comBencaos({ nome: 'x', hp: 10, hpMax: 10, sobreescudo: 0, atributos: { vigor: 0, sorte: 0, forca: 0, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 } }, [{ id: 'seiva-amarga', raridade: 'lendaria' }, { id: 'seiva-amarga', raridade: 'comum' }]);
    expect(c.equipamento?.habilidadesArmadura?.['bonus:dano-final']).toBeCloseTo(BONUS_DE_GEMA_MAP['dano-final'].pico * 4, 1);
  });
});

describe('Labirinto das Raízes (a corrida)', () => {
  const sorteio = () => criarSorteioDaSemente(5);
  function ate(estado: EstadoDaCorrida, tipo: string): EstadoDaCorrida {
    return estado.portas.includes(tipo as never) ? estado : estado;
  }
  void ate;

  it('uma corrida completa do normal: 15 andares, Fragmentos, Núcleo e vitória', () => {
    let e = novaCorrida('normal', '2026-12-03', 1000);
    const lutar = VENCE(1000);
    let guarda = 0;
    while (e.fase !== 'fim' && guarda++ < 200) {
      if (e.fase === 'portas') {
        // sempre a luta (nunca perde HP: o lutar devolve 1000)
        const i = e.portas.indexOf('luta') >= 0 ? e.portas.indexOf('luta') : 0;
        e = passoDoLabirinto(e, { tipo: 'porta', indice: i }, lutar, sorteio()).estado;
      } else if (e.fase === 'altar') e = passoDoLabirinto(e, { tipo: 'bencao', indice: 0 }, lutar, sorteio()).estado;
      else e = passoDoLabirinto(e, { tipo: 'sair' }, lutar, sorteio()).estado;
    }
    expect(e.resultado).toBe('vitoria');
    expect(e.andaresVencidos).toBe(15);
    expect(e.ganhos[ID_NUCLEO_DE_RAIZES]).toBe(1);
    expect(e.ganhos[ID_FRAGMENTO_DE_RAIZES]).toBeGreaterThanOrEqual(10);
    expect(e.ganhos[ID_SEIVA_ABISSAL]).toBeUndefined();
  });

  it('o infernal tem 30 andares e dá Seiva Abissal e o Âmago', () => {
    let e = novaCorrida('infernal', '2026-12-03', 1000);
    let guarda = 0;
    while (e.fase !== 'fim' && guarda++ < 400) {
      if (e.fase === 'portas') e = passoDoLabirinto(e, { tipo: 'porta', indice: Math.max(0, e.portas.indexOf('luta')) }, VENCE(1000), sorteio()).estado;
      else if (e.fase === 'altar') e = passoDoLabirinto(e, { tipo: 'recusar' }, VENCE(1000), sorteio()).estado;
      else e = passoDoLabirinto(e, { tipo: 'sair' }, VENCE(1000), sorteio()).estado;
    }
    expect(e.resultado).toBe('vitoria');
    expect(e.andaresVencidos).toBe(30);
    expect(e.ganhos[ID_AMAGO_DA_ARVORE_MORTA]).toBe(1);
    expect(e.ganhos[ID_SEIVA_ABISSAL]).toBeGreaterThanOrEqual(20);
  });

  it('perder encerra a corrida e os itens já ganhos ficam', () => {
    let e = novaCorrida('normal', '2026-12-03', 1000);
    e = passoDoLabirinto(e, { tipo: 'porta', indice: e.portas.indexOf('luta') }, VENCE(800), sorteio()).estado;
    expect(e.hp).toBe(800);
    expect(e.ganhos[ID_FRAGMENTO_DE_RAIZES]).toBe(2);
    const passo = passoDoLabirinto(e, { tipo: 'porta', indice: Math.max(0, e.portas.indexOf('luta')) }, PERDE, sorteio());
    expect(passo.estado.fase).toBe('fim');
    expect(passo.estado.resultado).toBe('derrota');
    expect(passo.estado.ganhos[ID_FRAGMENTO_DE_RAIZES]).toBe(2);
    expect(() => passoDoLabirinto(passo.estado, { tipo: 'porta', indice: 0 }, VENCE(1), sorteio())).toThrow();
  });

  it('desistir encerra; ações fora da fase falham', () => {
    const e = novaCorrida('normal', '2026-12-03', 1000);
    expect(passoDoLabirinto(e, { tipo: 'desistir' }, PERDE, sorteio()).estado.resultado).toBe('desistiu');
    expect(() => passoDoLabirinto(e, { tipo: 'bencao', indice: 0 }, PERDE, sorteio())).toThrow();
    expect(() => passoDoLabirinto(e, { tipo: 'porta', indice: 9 }, PERDE, sorteio())).toThrow();
  });

  it('o altar: escolher bênção, recusar dá Resina; o mercador cobra Resina', () => {
    const base = novaCorrida('normal', '2026-12-03', 1000);
    const noAltar: EstadoDaCorrida = { ...base, fase: 'altar', portas: [], oferta: sortearOfertaDeBencaos(sorteio()) };
    const escolhido = passoDoLabirinto(noAltar, { tipo: 'bencao', indice: 1 }, PERDE, sorteio()).estado;
    expect(escolhido.bencaos).toHaveLength(1);
    expect(escolhido.andar).toBe(2);
    const recusado = passoDoLabirinto(noAltar, { tipo: 'recusar' }, PERDE, sorteio()).estado;
    expect(recusado.resina).toBe(2);
    const noMercador: EstadoDaCorrida = { ...base, fase: 'mercador', portas: [], hp: 500, resina: 2 };
    const curado = passoDoLabirinto(noMercador, { tipo: 'comprar', oferta: 'cura' }, PERDE, sorteio()).estado;
    expect(curado.hp).toBe(750);
    expect(curado.resina).toBe(0);
    expect(() => passoDoLabirinto(curado, { tipo: 'comprar', oferta: 'cura' }, PERDE, sorteio())).toThrow(/Resina/);
  });

  it('andares passados sem luta (fonte, altar, mercador) contam no fim da corrida (BUG-LAB-03)', () => {
    const base = novaCorrida('normal', '2026-12-03', 1000);
    let e: EstadoDaCorrida = { ...base, portas: ['fonte'] };
    e = passoDoLabirinto(e, { tipo: 'porta', indice: 0 }, PERDE, sorteio()).estado;
    expect(e.andar).toBe(2);
    expect(e.andaresVencidos).toBe(1);
    e = passoDoLabirinto({ ...e, fase: 'altar', portas: [], oferta: sortearOfertaDeBencaos(sorteio()) }, { tipo: 'recusar' }, PERDE, sorteio()).estado;
    expect(e.andaresVencidos).toBe(2);
    e = passoDoLabirinto({ ...e, fase: 'mercador', portas: [] }, { tipo: 'sair' }, PERDE, sorteio()).estado;
    expect(e.andaresVencidos).toBe(3);
    const fim = passoDoLabirinto({ ...e, portas: ['luta'] }, { tipo: 'porta', indice: 0 }, PERDE, sorteio()).estado;
    expect(fim.resultado).toBe('derrota');
    expect(fim.andaresVencidos).toBe(3);
  });
});
