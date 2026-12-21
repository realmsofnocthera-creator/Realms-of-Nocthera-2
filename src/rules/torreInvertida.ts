/**
 * Torre Invertida (Grau II, fase F). Desenho do `GRAU_2_MODOS_E_MECANICAS.md` seção 10 (andares −1 a −100, materiais 10★ e 4 pontos da
 * Árvore, 1 a cada 25 andares); as regras de luta repetem as da Torre Celestial (decididas pelo Yuri em 14/10/2026). **Números e o que
 * não estava definido são proposta do Claude (08/12/2026), a confirmar.**
 */
export const TORRE_INVERTIDA = {
  /** Os andares vão de −1 a −100; o jogador sobe de número descendo. */
  andares: 100,
  andaresPorChefe: 10,
  /** Vida e ataque do andar, na mesma escala do Labirinto Infernal: do primeiro ao último comum, e o chefe final. */
  escala: { primeiro: 1.4, ultimoComum: 3.4, chefeFinal: 4.2 },
  /** O chefe de cada 10 andares é um pouco mais forte que um monstro comum do mesmo andar. */
  bonusDoChefe: 1.15,
  /** Pontos da Árvore: 6 no total, 1 em cada um destes andares (decidido pelo Yuri em 08/12/2026: 6 pontos; os andares são proposta, a confirmar). */
  andaresComPontoDaArvore: [15, 30, 45, 60, 80, 100],
  /** XP e ouro por andar vencido (proposta, a confirmar); o chefe paga o multiplicador. Sem material de monstro (decidido pelo Yuri). */
  xpPorAndar: 120,
  ouroBasePorAndar: 200,
  ouroPorAndar: 20,
  multiplicadorDoChefe: 5,
} as const;

/** A Torre Invertida abre no nível 53 (pedido do Yuri em 21/12/2026; antes era 31). */
export const NIVEL_DA_TORRE_INVERTIDA = 53;

/** Estrelas dos chefes em ordem: os 3 primeiros 10★, os 3 seguintes 11★ e os 4 últimos 12★ (proposta). */
export const ESTRELA_DO_CHEFE_DA_TORRE_INVERTIDA: readonly number[] = [10, 10, 10, 11, 11, 11, 12, 12, 12, 12];

export const MENSAGEM_DA_TORRE_INVERTIDA = {
  nivel: 'A Torre Invertida abre no nível 53.',
  completa: 'Você já desceu a Torre Invertida inteira.',
} as const;

/** O andar como o jogador lê: −1, −2, ... −100. */
export const nomeDoAndarInvertido = (andar: number): string => `−${andar}`;
