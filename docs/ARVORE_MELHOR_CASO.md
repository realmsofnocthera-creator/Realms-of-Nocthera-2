# Árvore dos Caminhos — Poder dos ganchos e simulação do melhor caso

Proposta, a confirmar pelo Yuri (05/12/2026). Código: `src/game/arvoreSimulacao.ts`, `src/game/poderDosBonus.ts` (`poderDosGanchosDaArvore`), `src/rules/poderTotal.ts`.

## 1. Poder dos ganchos

Os nós de bônus (Menor, Notável, Escolha) já entravam no Poder como bônus de gema. Os **ganchos** (efeitos de combate) agora também contam, com peso fixo por nó:

| Tipo de gancho | Poder |
| --- | ---: |
| Modificador (muda uma habilidade: duração, chance, carga, dano extra…) | 12 |
| Condicional (só vale com HP alto/baixo, alvo marcado etc.; ids `cond-`) | 7 |
| Pedra Angular (nó final do Caminho) | 20 |

Régua: o pico de um bônus de gema vale 20 de Poder; um Modificador vale um pouco mais da metade disso, o Condicional um terço, e a Pedra Angular o mesmo que um bônus no pico. (Proposta, a confirmar.)

## 2. Melhor caso (60 pontos, nível 60)

Para cada classe a simulação enumera as distribuições dos 60 pontos entre os 3 Caminhos (linhas cheias e, na linha seguinte, os melhores nós) e fica com a de maior Poder. Mesma base do `PODER_TOTAL.md` (Seraphyel Divino completo, 11 gemas no pico).

| Classe | Sem Árvore | Com Árvore | Ganho | Dos ganchos | Pontos por Caminho |
| --- | ---: | ---: | ---: | ---: | --- |
| Bárbaro | 2447 | 2998 | +551 | 157 | 26 / 7 / 27 |
| Cavaleiro | 2416 | 2943 | +527 | 169 | 26 / 7 / 27 |
| Feiticeiro | 2436 | 2973 | +537 | 162 | 7 / 26 / 27 |
| Bandido | 2422 | 2955 | +533 | 162 | 26 / 27 / 7 |
| Profeta | 2442 | 2994 | +552 | 150 | 7 / 26 / 27 |
| Samurai | 2439 | 2985 | +546 | 99 | 16 / 27 / 17 |

## 3. Leitura

- A Árvore soma **~+530 de Poder (≈ +22%)** no melhor caso, e as classes continuam a ~2% uma da outra (2943 a 2998).
- Os ganchos são ~30% do ganho; o resto vem dos nós de bônus.
- Quase todas as classes concentram em **dois Caminhos cheios (27) e um com 7**: o melhor caso é especializar, não espalhar. O Samurai é o único com distribuição mais equilibrada (16/27/17), porque tem menos ganchos de peso.
- **Redução de dano (decidido pelo Yuri em 05/12/2026):** conta no Poder, mas só até o teto de 80%, igual ao combate (`poderDosBonus.ts`). Os números da tabela não mudam. Antes da decisão: o Cavaleiro só com gemas no pico (+ passivas da classe) já chega a 110% físico / 100% mágico, acima do teto de 80% (regra 1.2.2). A Árvore leva a 125% / 112% antes do teto. Ou seja, a Árvore não é o que quebra o teto no Cavaleiro: as gemas já quebravam. As demais classes ficam longe (≤ 35%).

## 4. Decisões em aberto

1. ~~Pesos 12 / 7 / 20 dos ganchos~~: aprovados.
2. ~~Excesso de redução acima de 80%~~: decidido, só conta até 80%.
3. ~~Abrir as outras 5 classes~~: feito, as 6 classes estão abertas no servidor.
