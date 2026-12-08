# Torre Invertida (Fase F, lote F1: regras puras)

Proposta do Claude, **a confirmar pelo Yuri** (08/12/2026). Só as regras existem no código; servidor e tela ainda não.

## O que é
A Torre Celestial ao contrário: andares **−1 a −100**, uma luta por andar, mesmo monstro para todos, vida e escudo voltam ao máximo, derrota só perde a luta, recompensa só uma vez. Exige **nível 31** (Grau II).

## Regras
- **Chefe a cada 10 andares** (−10, −20 … −100): 10 chefes, **Enfurecidos**, vida/dano ×1,15 sobre a escala do andar (exceto o −100, que já usa a escala final).
- **Estrelas dos chefes:** 3 de 10★, 3 de 11★ e 4 de 12★ (`ESTRELA_DO_CHEFE_DA_TORRE_INVERTIDA`). Usam os monstros-chefe da Caçada dessa estrela.
- **Andares comuns:** monstro do bestiário do Grau II escolhido de forma fixa pelo número do andar (≤30% do caminho 10★, até 65% 10–11★, o resto 11–12★). Chefes-chave ficam só nos andares de chefe.
- **Escala:** 1,4 no −1, 3,4 no último andar comum, 4,2 no chefe final (crescente, testado).
- Sem XP e sem ouro; o prêmio é material e a Árvore.

## Recompensas (proposta)
- Chefe derrotado: **material do monstro-chefe** (10★/11★/12★ conforme a estrela).
- **1 ponto da Árvore dos Caminhos a cada 25 andares** (4 no total, nos andares −25, −50, −75, −100).

## Arquivos
`src/rules/torreInvertida.ts`, `src/game/torreInvertida.ts`, `src/game/__tests__/torreInvertida.test.ts` (7 testes).

## Decisões em aberto
1. **Fonte dos 4 pontos:** hoje a Árvore só tem pontos por nível. Precisa aceitar uma fonte extra (campo no personagem). Proposta: `pontosExtrasDaArvore`, somado em `pontosDaArvore`.
2. **Material 10★:** o do monstro-chefe derrotado (proposta) ou um material único da Torre?
3. **Nomes e textos** dos andares e chefes: usar os do bestiário até o Yuri decidir.
4. **Tela:** no livro das Provações, no mesmo molde da Torre Celestial (com prévia e print).

## Próximos lotes
F2 servidor (progresso `andarVencido`, transação, recompensa única, rota) · F3 tela + prévia.
