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

## Chefes únicos (nomes aprovados pelo Yuri em 08/12/2026; no código, sem imagem por enquanto)
Cada chefe é um monstro só da Torre (`src/rules/chefesDaTorreInvertida.ts`), fora da Caçada e do bestiário, sem material. Chefe de verdade (imune a Sono, Paralisia e Congelamento) e Enfurecido. Elementos, habilidades e percentuais são **proposta, a calibrar por simulação**.

| Andar | ★ | Chefe | Elemento | Habilidades |
| --- | --- | --- | --- | --- |
| −10 | 10 | Orvakhul, Sentinela do Avesso | Sombrio | Golpe do Avesso, Muralha Oca (escudo) |
| −20 | 10 | Myrrhakai, Espelho Estilhaçado | Relâmpago | Chuva de Cacos (sangramento), Reflexo Cruel |
| −30 | 10 | Gorthenak, Carcereiro das Raízes Mortas | Terra | Corrente de Raízes (veneno), Cela Viva |
| −40 | 11 | Ilvharanza, Rainha do Espelho Negro | Sombrio | Beijo do Espelho (maldição), Duas Rainhas, Véu Sem Reflexo |
| −50 | 11 | Zeruthal, Aquele que Cai para o Céu | Vento/Sagrado | Penas de Lâmina, Ascensão Negada |
| −60 | 11 | Khazdorun, Juiz da Queda Eterna | Terra | Martelo da Sentença, Toga de Chumbo (escudo), Veredito Final |
| −70 | 12 | Vaeloth, Arconte do Abismo Voltado | Sombrio | Piso Voltado, Queda Sem Fundo (loucura), Abismo Fechado |
| −80 | 12 | Sorrathyn, Coroa Sem Firmamento | Fogo/Sombrio | Tributo (queimadura), Órbita da Coroa, Reinado Vazio |
| −90 | 12 | Ulmarkhaan, Eclipse Devorador de Estrelas | Sombrio/Fogo | Boca do Eclipse (queimadura), Estrela Engolida, Noite Total |
| −100 | 12 | Nocthyrel, a Sombra Invertida do Cume | Sombrio/Sagrado | Eco Invertido (maldição), Cume de Sombras (loucura), Fim do Avesso |

O −100 é o mais forte em vida (escala final 4,2) e enfurece cedo (60% de vida).

## Arquivos
`src/rules/torreInvertida.ts`, `src/rules/chefesDaTorreInvertida.ts`, `src/game/torreInvertida.ts`, `src/game/__tests__/torreInvertida.test.ts` (7 testes).

## Decisões em aberto
1. **Fonte dos 6 pontos:** hoje a Árvore só tem pontos por nível. Precisa aceitar uma fonte extra (campo no personagem). Proposta: `pontosExtrasDaArvore`, somado em `pontosDaArvore`.
2. **Chefes únicos:** aprovar habilidades e números (propostos acima) e mandar a arte, que hoje cai na silhueta.
3. **Textos** dos andares e dos chefes.
4. **Tela:** no livro das Provações, no mesmo molde da Torre Celestial (com prévia e print).

## Próximos lotes
F2 servidor (progresso `andarVencido`, transação, recompensa única, rota) · F3 tela + prévia.
