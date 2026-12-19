# Temporada (17/12/2026)

Decisão do Yuri: a Temporada tem **duas mecânicas**.

1. **Temporada**: todo o conteúdo do período (minigames, modos novos, lojas e o que vier).
2. **Passe de temporada**: como nos outros jogos, **60 níveis, versão Free e Premium**. Vem depois.

Começamos pela Temporada, pelo Hub.

## O que já está no jogo

- **Botão no Hub**, embaixo do botão "Eventos" (`BotaoTemporada.tsx`, arte do Yuri, 12 quadros de 100 ms; com **Reduzir movimento** fica o 1º quadro). Leva a `/temporada`.
- **Hub da Temporada** (`src/components/temporada/TemporadaScreen.tsx`, cenário do Yuri): **Temporada 0: Convergência Dracônica**, de **19/12/2026 20:00 a 20/01/2027 00:00** (Brasília). Cada ponto do cenário é um botão que abre a ficha do modo (tipo, descrição e situação):

| Ponto do cenário | Modo | Libera em |
| --- | --- | --- |
| Orbe | Oráculo das duas almas (minigame) | 27/12/2026 (00:00, a confirmar) |
| Ampulheta | Desejo por tempo limitado (gacha: skin divina exclusiva, cartas únicas e outras recompensas) | 19/12/2026 |
| Baú de presentes | Presentes da Convergência (check-in diário de 14 dias, com tickets do gacha) | 19/12/2026 |
| Trono | Divergência maligna (boss a cada 3 dias, pódio de dano, até 2 buffs aleatórios por dia, fraqueza e mecânica por boss) | 19/12/2026 |
| Abismo | Abismo (loja do evento: emblemas, tickets do gacha etc.) | 19/12/2026 |
| Dragão dourado | Caçada do Dragão Ancestral | sem data |
| Dragão vermelho | Caçada do Dragão Demoníaco | sem data |

- Situações do ponto: "Libera DD/MM às HH:MM", "Em construção" (já liberado, modo ainda não feito), "Em breve" (sem data), "Aberto", "Encerrada". Os modos ainda **não estão construídos**: a ficha só informa.
- **Definição** em `src/rules/temporada.ts` (`TEMPORADA_ATUAL`, `situacaoDoPonto`, `temporadaAberta`, `diasParaOFimDaTemporada`), com testes.
- **Prévia**: `/previa/temporada[?quando=antes|aberta|oraculo][&ponto=<id>]`.

## Decisões em aberto (propostas, a confirmar)

- **Hora** da liberação do Oráculo (27/12) e a **data** das duas Caçadas de dragão.
- Posição de cada botão no cenário (proposta do Claude).
- O que cada parte contém: quais minigames, quais modos, o que vende a loja e com que moeda (moeda da temporada?).
- O que acontece no **fim** (o que some, o que fica, o que vira recompensa).
- Quem pode entrar (nível mínimo?) e se o botão some entre temporadas.
- O Passe de temporada (60 níveis, Free e Premium) é a próxima etapa; o Premium vai pela Loja paga (Mercado Pago).
- A arte do zip traz os dois dragões separados (Kaldrun e "Devorador", pelos nomes dos arquivos): se "Devorador" for o nome do dragão demoníaco, me diga para registrar.
