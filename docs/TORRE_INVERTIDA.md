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

## Recompensas (decidido pelo Yuri em 08/12/2026, números a confirmar)
- **Sem material de monstro.** Só XP, ouro e pontos da Árvore dos Caminhos.
- **6 pontos da Árvore no total**, 1 nos andares −15, −30, −45, −60, −80 e −100 (os andares são proposta).
- **XP:** 120 por andar; **ouro:** 200 + 20 × andar; o chefe paga ×5 (proposta).

## Chefes únicos (proposta de nomes, sem imagem por enquanto)
Cada chefe é um monstro novo, só da Torre (não reaproveita a Caçada). Tema: o avesso, o reflexo, o que cai em vez de subir.

| Andar | Estrela | Ideias de nome |
| --- | --- | --- |
| −10 | 10★ | Sentinela do Avesso |
| −20 | 10★ | Reflexo Quebrado |
| −30 | 10★ | Carcereiro das Raízes Invertidas |
| −40 | 11★ | Rainha do Espelho Negro |
| −50 | 11★ | O Que Cai Para Cima |
| −60 | 11★ | Juiz da Queda |
| −70 | 12★ | Arconte do Abismo Voltado |
| −80 | 12★ | Coroa Sem Céu |
| −90 | 12★ | Eclipse Devorador |
| −100 | 12★ | Nocthera Invertida, a Sombra do Cume |

## Arquivos
`src/rules/torreInvertida.ts`, `src/game/torreInvertida.ts`, `src/game/__tests__/torreInvertida.test.ts` (7 testes).

## Decisões em aberto
1. **Fonte dos 6 pontos:** hoje a Árvore só tem pontos por nível. Precisa aceitar uma fonte extra (campo no personagem). Proposta: `pontosExtrasDaArvore`, somado em `pontosDaArvore`.
2. **Chefes únicos:** aprovar os nomes e, depois, definir status e habilidades de cada um (hoje o código ainda usa os chefes da Caçada como base; trocar entra no próximo lote).
3. **Textos** dos andares e dos chefes.
4. **Tela:** no livro das Provações, no mesmo molde da Torre Celestial (com prévia e print).

## Próximos lotes
F2 servidor (progresso `andarVencido`, transação, recompensa única, rota) · F3 tela + prévia.
