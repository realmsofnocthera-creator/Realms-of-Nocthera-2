import { poderDosGanchosDaArvore } from '@/game/poderDosBonus';
import { poderMaximoDaClasse } from '@/game/poderMaximoSimulacao';
import { bonusDaArvore, type ArvoreDoPersonagem } from '@/game/arvorePersonagem';
import { somasDeBonusNoPico } from '@/game/gemasCombateSimulacao';
import { PEDRAS_DA_ARVORE, reducaoDaPassivaDaArvore, reducaoRecebidaDaArvore } from '@/game/combate/arvoreCombate';
import { caminhosDaClasse, pontosDaArvore, type CaminhoDaArvore, type NoDaArvore } from '@/rules/arvoreDosCaminhos';

/**
 * Simulação do melhor caso da Árvore dos Caminhos (Grau II, Fase C): com os 60 pontos do nível 60, qual a melhor distribuição
 * em Poder, quanto a Árvore soma ao Poder máximo e quanta redução de dano a Árvore empilha com as gemas (teto de 80%, regra 1.2.2).
 * Só para o relatório `docs/ARVORE_MELHOR_CASO.md` e os testes. Os itens do Labirinto não entram (só pontos e linhas).
 */

/** A linha N só abre com todas as linhas de cima gastas (3 pontos por linha): com k pontos num Caminho, as linhas cheias e o resto na seguinte. */
const LINHAS = 9;
const NOS_POR_LINHA = 3;

export interface MelhorCasoDaClasse {
  classeId: string;
  semArvore: number;
  comArvore: number;
  ganho: number;
  /** Pontos gastos em cada Caminho (na ordem de `caminhosDaClasse`). */
  distribuicao: number[];
  arvore: ArvoreDoPersonagem;
  /** Redução do dano recebido empilhada no pior momento (HP baixo, com Sobreescudo, Pedra ativa), antes do teto de 80%. */
  reducaoFisica: number;
  reducaoMagica: number;
  /** A mesma conta sem a Árvore (gemas no pico e as passivas do Cavaleiro). */
  reducaoFisicaSemArvore: number;
  reducaoMagicaSemArvore: number;
  /** Poder que vem dos nós de gancho (o resto do ganho vem dos nós de bônus). */
  poderDosGanchos: number;
}

/** Ganho de Poder de cada nó sozinho (e a opção da Escolha que mais rende). */
function ganhoDosNos(classeId: string, base: number, caminhos: readonly CaminhoDaArvore[]): Map<string, { ganho: number; opcao?: 0 | 1 }> {
  const mapa = new Map<string, { ganho: number; opcao?: 0 | 1 }>();
  for (const c of caminhos) {
    for (const n of c.nos) {
      const opcoes: (0 | 1 | undefined)[] = n.tipo === 'escolha' ? [0, 1] : [undefined];
      let melhor = { ganho: -Infinity, opcao: undefined as 0 | 1 | undefined };
      for (const opcao of opcoes) {
        const arvore: ArvoreDoPersonagem = { nos: [n.id], escolhas: opcao === undefined ? {} : { [n.id]: opcao } };
        const ganho = poderMaximoDaClasse(classeId, arvore).total - base;
        if (ganho > melhor.ganho) melhor = { ganho, opcao };
      }
      mapa.set(n.id, melhor);
    }
  }
  return mapa;
}

/** Os nós que valem a pena com k pontos num Caminho: as linhas de cima cheias e os melhores da linha seguinte. */
function nosComPontos(c: CaminhoDaArvore, k: number, ganhos: Map<string, { ganho: number }>): NoDaArvore[] {
  const cheias = Math.min(LINHAS, Math.floor(k / NOS_POR_LINHA));
  const escolhidos = c.nos.filter((n) => n.linha <= cheias);
  const resto = cheias < LINHAS ? k - cheias * NOS_POR_LINHA : 0;
  const daLinha = c.nos.filter((n) => n.linha === cheias + 1).sort((a, b) => (ganhos.get(b.id)?.ganho ?? 0) - (ganhos.get(a.id)?.ganho ?? 0));
  return [...escolhidos, ...daLinha.slice(0, resto)];
}

export function melhorCasoDaClasse(classeId: string, pontos: number = pontosDaArvore(60)): MelhorCasoDaClasse {
  const caminhos = caminhosDaClasse(classeId);
  const semArvore = poderMaximoDaClasse(classeId).total;
  const ganhos = ganhoDosNos(classeId, semArvore, caminhos);
  const maximo = LINHAS * NOS_POR_LINHA;
  // pontuação aditiva de cada Caminho com k pontos
  const pontuacao = caminhos.map((c) => Array.from({ length: maximo + 1 }, (_, k) => nosComPontos(c, k, ganhos).reduce((s, n) => s + (ganhos.get(n.id)?.ganho ?? 0), 0)));
  let melhor = { total: -Infinity, dist: [] as number[] };
  const dist = new Array<number>(caminhos.length).fill(0);
  const buscar = (i: number, restante: number, acumulado: number) => {
    if (i === caminhos.length - 1) {
      if (restante > maximo) return;
      const total = acumulado + pontuacao[i][restante];
      if (total > melhor.total) melhor = { total, dist: [...dist.slice(0, i), restante] };
      return;
    }
    for (let k = 0; k <= Math.min(maximo, restante); k++) {
      dist[i] = k;
      buscar(i + 1, restante - k, acumulado + pontuacao[i][k]);
    }
  };
  buscar(0, pontos, 0);

  const nos: string[] = [];
  const escolhas: Record<string, 0 | 1> = {};
  caminhos.forEach((c, i) => {
    // abre na ordem das linhas, como o jogo exige
    for (const n of nosComPontos(c, melhor.dist[i], ganhos).sort((a, b) => a.linha - b.linha)) {
      nos.push(n.id);
      const op = ganhos.get(n.id)?.opcao;
      if (n.tipo === 'escolha' && op !== undefined) escolhas[n.id] = op;
    }
  });
  const arvore: ArvoreDoPersonagem = { nos, escolhas };
  const comArvore = poderMaximoDaClasse(classeId, arvore).total;
  return { classeId, semArvore, comArvore, ganho: comArvore - semArvore, distribuicao: melhor.dist, arvore, ...reducoesNoMelhorCaso(classeId, arvore), poderDosGanchos: poderDosGanchosDaArvore(bonusDaArvore(arvore, classeId)) };
}

/** Quanto de redução de dano recebido o build empilha (gemas no pico + Árvore + Pedra ativa), antes do teto de 80%. */
function reducoesNoMelhorCaso(classeId: string, arvore: ArvoreDoPersonagem): Pick<MelhorCasoDaClasse, 'reducaoFisica' | 'reducaoMagica' | 'reducaoFisicaSemArvore' | 'reducaoMagicaSemArvore'> {
  const bonus = bonusDaArvore(arvore, classeId);
  const gemas = somasDeBonusNoPico(classeId);
  const pedra = Object.entries(PEDRAS_DA_ARVORE).reduce((s, [id, e]) => s + ((bonus['arvore:' + id] ?? 0) > 0 ? e.reducao ?? 0 : 0), 0);
  const estado = { hp: 1, hpMax: 100, comSobreescudo: true };
  const dosGanchos = reducaoRecebidaDaArvore(bonus, estado);
  const fis = (gemas['reducao-de-dano-fisico'] ?? 0) + (bonus['bonus:reducao-de-dano-fisico'] ?? 0) + dosGanchos + pedra + reducaoDaPassivaDaArvore(bonus, true);
  const mag = (gemas['reducao-de-dano-magico'] ?? 0) + (bonus['bonus:reducao-de-dano-magico'] ?? 0) + dosGanchos + pedra + reducaoDaPassivaDaArvore(bonus, false);
  // Cavaleiro: Postura (20) + Juramento (25) + Último Bastião (10, físico) valem junto das outras reduções
  const cavaleiro = classeId === 'cavaleiro' ? 45 : 0;
  const classeFis = cavaleiro + (classeId === 'cavaleiro' ? 10 : 0);
  const gemasFis = gemas['reducao-de-dano-fisico'] ?? 0;
  const gemasMag = gemas['reducao-de-dano-magico'] ?? 0;
  return { reducaoFisica: fis + classeFis, reducaoMagica: mag + cavaleiro, reducaoFisicaSemArvore: gemasFis + classeFis, reducaoMagicaSemArvore: gemasMag + cavaleiro };
}
