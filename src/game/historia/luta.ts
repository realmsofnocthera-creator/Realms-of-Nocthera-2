import { DADOS_CACADA_MAP, MONSTROS_CACADA } from '@/rules/cacada';
import { INIMIGOS_DA_HISTORIA_MAP } from '@/rules/historia';
import type { MonsterDefinition } from '@/rules/monsters';

/**
 * Lutas da história: o inimigo é montado a partir do monstro da Caçada da mesma categoria corporal com o nível mais
 * perto do personagem (sem variantes nem subespécies), com os multiplicadores do inimigo. Funções puras.
 */
export function inimigoDaHistoria(id: string, nivelDoPersonagem: number): MonsterDefinition {
  const def = INIMIGOS_DA_HISTORIA_MAP[id];
  if (!def) throw new Error(`Inimigo da história inexistente: ${id}`);
  const candidatos = MONSTROS_CACADA.filter((m) => {
    const d = DADOS_CACADA_MAP[m.id];
    return !!d && !d.varianteDe && !d.subespecie && m.categoriaCorporal === def.categoriaCorporal;
  });
  const pool = candidatos.length > 0 ? candidatos : MONSTROS_CACADA;
  const base = pool.reduce((melhor, m) => (Math.abs(m.nivel - nivelDoPersonagem) < Math.abs(melhor.nivel - nivelDoPersonagem) ? m : melhor), pool[0]);
  const a = base.atributos;
  const { habilidades: _habilidades, efeitosAplicados: _efeitos, elementoAlternado: _alternado, ...resto } = base;
  void _habilidades;
  void _efeitos;
  void _alternado;
  return {
    ...resto,
    id: def.id,
    nome: def.nome,
    categoriaCorporal: def.categoriaCorporal,
    ...(def.elementoAtaque ? { elementoAtaque: def.elementoAtaque } : {}),
    chefe: true,
    hp: Math.max(1, Math.round(base.hp * def.vida)),
    atributos: {
      ...a,
      forca: Math.max(a.forca > 0 ? 1 : 0, Math.round(a.forca * def.ataque)),
      inteligencia: Math.max(a.inteligencia > 0 ? 1 : 0, Math.round(a.inteligencia * def.ataque)),
    },
    xpConcedido: 0,
    ouroConcedido: { min: 0, max: 0 },
  };
}

/** A semente da luta: a mesma para o mesmo jogador, cena e luta (reabrir a cena mostra o mesmo replay). */
export function sementeDaLuta(uid: string, cenaId: string, lutaId: string): number {
  let h = 2166136261;
  for (const ch of `${uid}|${cenaId}|${lutaId}`) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 2147483647;
}
