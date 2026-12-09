/**
 * Jogador-robô do ciclo de testes (Fase 0, 09/12/2026). Fora do CI: só roda com ROBO=1.
 *   ROBO=1 npx vitest run scripts/teste/robo.test.ts
 * Joga pelo characterService com o repositório em memória, só na Caçada (o caminho principal de XP), avançando o relógio
 * 45 s por luta, distribuindo os pontos pela build da classe e liberando o Grau II quando pode. Sem forja nem equipamento
 * (mede o piso: quanto o jogo exige de quem só caça). Grava as métricas em scripts/teste/saida/robo-<classe>.json.
 */
import { describe, it, vi } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createCharacter, distribuirPontos, equiparArmaDoPersonagem, equiparArmaduraDoPersonagem, executarCacada, fabricarArma, fabricarArmadura, getCharacterByUid } from '@/server/characterService';
import { agirNaExpedicao } from '@/server/expedicao';
import { ARMAS_BASE } from '@/rules/armasCatalogo';
import { PECAS_ARMADURA } from '@/rules/armadurasCatalogo';
import { NIVEL_DA_EXPEDICAO, VAGAS_DE_EXPEDICAO, expedicaoPronta, expedicoesDoDocumento } from '@/rules/expedicao';
import type { CharacterDocument } from '@/server/characterService';
import { liberarGrau2 } from '@/server/grau';
import { executarIntro } from '@/server/intro';
import { resetCharacterStore } from '@/test/repositorioMemoria';
import { ESTRELAS_CACADA, MONSTROS_CACADA_DADOS } from '@/rules/cacada';
import { estadoDoGrau2 } from '@/rules/grau';

type Atr = 'vigor' | 'sorte' | 'forca' | 'vitalidade' | 'arcano' | 'inteligencia' | 'agilidade';
const BUILDS: Record<string, { raca: string; categoria: string; pesos: Partial<Record<Atr, number>> }> = {
  barbaro: { raca: 'orc', categoria: 'espadaGrande', pesos: { forca: 2, vigor: 1 } },
  cavaleiro: { raca: 'humano', categoria: 'espadaEscudo', pesos: { forca: 1, vigor: 1, vitalidade: 1 } },
  feiticeiro: { raca: 'elfo', categoria: 'grimorio', pesos: { inteligencia: 2, vigor: 1 } },
  profeta: { raca: 'humano', categoria: 'cajado', pesos: { inteligencia: 2, vigor: 1 } },
  bandido: { raca: 'vampiro', categoria: 'lanca', pesos: { agilidade: 1, forca: 1, vigor: 1 } },
  samurai: { raca: 'anao', categoria: 'katana', pesos: { forca: 2, agilidade: 1 } },
};
const FORJAR = process.env.ROBO_FORJA !== '0';

/** Forja gananciosa: a melhor arma da categoria que der (evoluindo a atual) e a melhor peça de cada espaço; equipa. */
async function forjarEEquipar(uid: string, c: CharacterDocument, categoria: string, estrelaMax: number, log: string[], lutas: number): Promise<CharacterDocument> {
  const armas = c.armas ?? [];
  const bases = ARMAS_BASE.filter((b) => b.estrela <= estrelaMax && !armas.some((a) => a.baseId === b.id)).sort((a, b) => b.estrela - a.estrela || b.posicao - a.posicao);
  for (const b of bases) {
    const anterior = b.consome ? armas.find((a) => a.baseId === b.consome && a.categoria === categoria) : undefined;
    if (b.consome && !anterior) continue;
    if (!b.consome && armas.some((a) => a.categoria === categoria && (ARMAS_BASE.find((x) => x.id === a.baseId)?.estrela ?? 0) >= b.estrela)) continue;
    try {
      const r = await fabricarArma(uid, { baseId: b.id, categoria, ...(anterior ? { armaAnteriorId: anterior.id } : {}) }, { aleatorio: () => 0.5 });
      c = (await equiparArmaDoPersonagem(uid, r.arma.id)).character; log.push(`luta ${lutas} nv ${c.nivel}: arma ${b.id} (${b.estrela}★)`);
      break;
    } catch { /* falta material ou ouro */ }
  }
  const porEspaco = new Map<string, number>();
  for (const a of c.armaduras ?? []) { const p = PECAS_ARMADURA.find((x) => x.id === a.pecaId); if (p) porEspaco.set(p.espaco, Math.max(porEspaco.get(p.espaco) ?? 0, p.estrela)); }
  const pecas = PECAS_ARMADURA.filter((p) => p.estrela <= estrelaMax && p.estrela > (porEspaco.get(p.espaco) ?? 0)).sort((a, b) => b.estrela - a.estrela);
  const feitos = new Set<string>();
  for (const p of pecas) {
    if (feitos.has(p.espaco)) continue;
    try {
      const r = await fabricarArmadura(uid, p.id, { aleatorio: () => 0.5 });
      c = (await equiparArmaduraDoPersonagem(uid, r.armadura.id)).character; feitos.add(p.espaco); log.push(`luta ${lutas} nv ${c.nivel}: ${p.espaco} ${p.id} (${p.estrela}★)`);
    } catch { /* falta material ou ouro */ }
  }
  return (await getCharacterByUid(uid))!;
}

/** Expedições: coleta as prontas e manda as vagas livres (turno de 8 h se der, senão 2 h). */
async function cuidarDaExpedicao(uid: string, c: CharacterDocument, agora: Date): Promise<void> {
  if (c.nivel < NIVEL_DA_EXPEDICAO) return;
  const ativas = expedicoesDoDocumento((c as { expedicoes?: unknown }).expedicoes) ?? [];
  for (const e of ativas) if (expedicaoPronta(e, agora)) { try { await agirNaExpedicao(uid, 'coletar', { vaga: e.vaga }, agora); } catch { /* */ } }
  const depois = (await getCharacterByUid(uid))!;
  const ocupadas = new Set((expedicoesDoDocumento((depois as { expedicoes?: unknown }).expedicoes) ?? []).map((e) => e.vaga));
  for (let v = 0; v < VAGAS_DE_EXPEDICAO; v++) if (!ocupadas.has(v)) { for (const horas of [8, 2]) { try { await agirNaExpedicao(uid, 'enviar', { vaga: v, horas }, agora); break; } catch { /* */ } } }
}
const LUTA_MS = 45_000;
const MAX_LUTAS = Number(process.env.ROBO_MAX ?? 60_000);
const CLASSES = (process.env.ROBO_CLASSES ?? Object.keys(BUILDS).join(',')).split(',');

function distribuicao(pontos: number, pesos: Partial<Record<Atr, number>>) {
  const d: Record<Atr, number> = { vigor: 0, sorte: 0, forca: 0, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 };
  const lista = Object.entries(pesos) as [Atr, number][];
  const total = lista.reduce((t, [, p]) => t + p, 0);
  let resto = pontos;
  for (const [a, p] of lista) { const n = Math.floor((pontos * p) / total); d[a] += n; resto -= n; }
  d[lista[0][0]] += resto;
  return d;
}

describe.runIf(process.env.ROBO === '1')('jogador-robô', () => {
  for (const classe of CLASSES) {
    it(`${classe}: do nível 1 ao 60 só na Caçada`, async () => {
      (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
      resetCharacterStore();
      let agora = new Date('2026-12-07T12:00:00-03:00').getTime();
      vi.useFakeTimers({ toFake: ['Date'], now: agora });
      const uid = 'robo-' + classe;
      const b = BUILDS[classe];
      await createCharacter(uid, { nome: 'Robo' + classe, racaId: b.raca, classeId: classe, pontos: distribuicao(10, b.pesos) });
      const porNivel: Record<number, { lutas: number; vitorias: number; minutos: number }> = {};
      const porEstrela: Record<number, { lutas: number; vitorias: number; rodadas: number[] }> = {};
      let ouroGanho = 0, ouroPerdido = 0, lutas = 0, seed = 1, rebaixar = 0, derrotasSeguidas = 0;
      const marcos: Record<string, { lutas: number; horas: number }> = {};
      const forja: string[] = []; const errosExp: string[] = [];
      await executarIntro(uid, 1);
      let c = (await getCharacterByUid(uid))!;
      while (lutas < MAX_LUTAS && c.nivel < 60) {
        if (c.pontosDisponiveis > 0) c = await distribuirPontos(uid, distribuicao(c.pontosDisponiveis, b.pesos));
        if (c.nivel >= 30 && (c.grau ?? 1) === 1 && estadoDoGrau2(c).podeLiberar) {
          c = (await liberarGrau2(uid)).character;
          marcos['grau2'] = { lutas, horas: +(lutas * LUTA_MS / 3.6e6).toFixed(1) };
          continue;
        }
        // estrelas abertas: nível mínimo e chave da anterior (ou sem chave), e a 10★+ exige o Grau II
        const chaves = c.cacadaChavesVencidas ?? [];
        if (FORJAR && lutas % 10 === 0) {
          try { await cuidarDaExpedicao(uid, c, new Date(agora)); } catch (e) { if (errosExp.length < 5) errosExp.push((e as Error).message); }
          c = await forjarEEquipar(uid, (await getCharacterByUid(uid))!, b.categoria, Math.max(1, ...(c.cacadaChavesVencidas ?? [0]).map((x) => x + 1)), forja, lutas);
        }
        const abertas = ESTRELAS_CACADA.filter((e) => c.nivel >= e.nivelMinimo && (e.estrela === 1 || e.semChaveAnterior || chaves.includes(e.estrela - 1)) && (e.estrela < 10 || (c.grau ?? 1) === 2)).map((e) => e.estrela);
        let alvo = Math.max(...abertas);
        // no 30 do Grau I, os Selos só caem na 9★
        if (rebaixar > 0) { alvo = Math.max(1, alvo - 1); rebaixar--; }
        const daEstrela = MONSTROS_CACADA_DADOS.filter((m) => m.estrela === alvo);
        const chave = daEstrela.find((m) => m.chave);
        const comuns = daEstrela.filter((m) => !m.chave);
        const tentarChave = chave && !chaves.includes(alvo) && ESTRELAS_CACADA.some((e) => e.estrela === alvo + 1) && lutas % 5 === 0;
        const monstro = tentarChave ? chave! : comuns[lutas % comuns.length];
        agora += LUTA_MS; vi.setSystemTime(agora);
        const ouroAntes = c.ouro; const nivelAntes = c.nivel;
        let r;
        try { r = await executarCacada(uid, monstro.id, { seed: seed++ }); } catch (e) { throw new Error(`luta ${lutas} (${monstro.id}, nv ${c.nivel}): ${(e as Error).message}`); }
        lutas++;
        c = r.character;
        const venceu = r.resultado.vencedor === 'personagem';
        const pe = (porEstrela[alvo] ??= { lutas: 0, vitorias: 0, rodadas: [] });
        pe.lutas++; if (venceu) pe.vitorias++;
        pe.rodadas.push((r.resultado as { logTurnos?: unknown[] }).logTurnos?.length ?? 0);
        const pn = (porNivel[nivelAntes] ??= { lutas: 0, vitorias: 0, minutos: 0 });
        pn.lutas++; if (venceu) pn.vitorias++; pn.minutos += LUTA_MS / 60000;
        if (c.ouro >= ouroAntes) ouroGanho += c.ouro - ouroAntes; else ouroPerdido += ouroAntes - c.ouro;
        if (venceu) derrotasSeguidas = 0; else if (++derrotasSeguidas >= 3) { rebaixar = 30; derrotasSeguidas = 0; }
        for (const n of [10, 20, 30, 31, 40, 45, 50, 60]) if (c.nivel >= n && !marcos['nv' + n]) marcos['nv' + n] = { lutas, horas: +(lutas * LUTA_MS / 3.6e6).toFixed(1) };
      }
      const mediana = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0; };
      const estrelas = Object.fromEntries(Object.entries(porEstrela).map(([e, v]) => [e, { lutas: v.lutas, vitoriaPct: +(100 * v.vitorias / v.lutas).toFixed(1), rodadasMediana: mediana(v.rodadas), rodadasP90: [...v.rodadas].sort((a, b) => a - b)[Math.floor(v.rodadas.length * 0.9)] ?? 0 }]));
      const saida = { classe, raca: b.raca, nivelFinal: c.nivel, grau: c.grau ?? 1, lutas, horasA45s: +(lutas * LUTA_MS / 3.6e6).toFixed(1), ouroFinal: c.ouro, ouroGanho, ouroPerdido, selos: c.inventario?.['selo-da-travessia'] ?? 0, chaves: c.cacadaChavesVencidas, marcos, forja, errosExp, inventarioFinal: c.inventario, estrelas, porNivel };
      const pasta = join(__dirname, 'saida'); mkdirSync(pasta, { recursive: true });
      writeFileSync(join(pasta, `robo-${classe}.json`), JSON.stringify(saida, null, 1));
      console.log(JSON.stringify({ classe, nivelFinal: saida.nivelFinal, grau: saida.grau, lutas, horas: saida.horasA45s, marcos, ouroFinal: c.ouro, selos: saida.selos }));
      vi.useRealTimers();
    }, 3_600_000);
  }
});
