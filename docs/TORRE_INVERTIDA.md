# Torre Invertida (Fase F, lotes F1 e F2: regras e servidor)

Proposta do Claude, **a confirmar pelo Yuri** (08/12/2026). Regras, servidor e tela estão no código. Falta a arte (chefes, arena, carta).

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

## Servidor (F2)
- `executarTorreInvertida` (`src/server/characterService.ts`): uma transação por luta, como a Torre Celestial. Confere nível 31 e o andar, luta contra o monstro do andar, paga XP (com bônus racial) e ouro e, nos andares marcados, o ponto da Árvore. Reenvio com o mesmo `combateId` devolve o resultado gravado e não paga duas vezes.
- Rota: `POST /api/torre-invertida/iniciar` (semente do servidor, limite de taxa como nas outras provações).
- Personagem: `torreInvertidaAndar` (o andar mais fundo vencido, 1 a 100) e `arvorePontosExtras` (0 a 6), gravados no Firestore.
- Árvore dos Caminhos: os pontos totais passam a ser os do nível mais `arvorePontosExtras`. Os extras **não se perdem ao refazer a Árvore** (só os nós são desfeitos).
- Sistema `torreInvertida` na lista de sistemas, para o Dono ligar e desligar.
- Não conta nas missões da Torre Celestial.

## Tela e batalha (F3)
- Rota `/torre-invertida`, no livro das Provações (nível 31). A luta é a mesma da Caçada (`CombateCacada`): replay animado numa arena, com herói, monstro, golpes e habilidades.
- **Arena:** hoje usa o mapa do Poço (provisório). **Chefes:** sem arte, aparecem como silhueta.
- Prévia: `/previa/torre-invertida?estado=torre|resultado|derrota|completa&andar=N` e `/previa/luta?monstro=<id do chefe>&mapa=poco`.

## Arte que falta
Retrato, parado (8 quadros) e ataque (12) dos 10 chefes; mapas de arena próprios; carta final do livro; fundo, cenários e ícone da tela; ícone do ponto da Árvore.

## Arquivos
`src/rules/torreInvertida.ts`, `src/rules/chefesDaTorreInvertida.ts`, `src/game/torreInvertida.ts`, `src/server/characterService.ts`, `src/app/api/torre-invertida/iniciar/route.ts`, testes em `src/game/__tests__/torreInvertida.test.ts` e `src/server/__tests__/torreInvertida.test.ts`.

## Decisões em aberto
1. **Chefes únicos:** aprovar habilidades e números (propostos acima) e mandar a arte, que hoje cai na silhueta.
2. **Textos** dos andares e dos chefes.
3. **Tela:** no livro das Provações, no mesmo molde da Torre Celestial (com prévia e print).

## Próximos lotes
F3 tela (no livro das Provações, no molde da Torre Celestial) com prévia e print · missões, conquistas e ranking da Torre Invertida, se o Yuri quiser.
