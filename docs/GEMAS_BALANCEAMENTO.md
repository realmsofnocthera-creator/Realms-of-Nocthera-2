# Gemas: balanceamento por simulação (G6)

Versão de 03/12/2026. **Atenção: as seções de tetos (0, 1 e 5) ficaram superadas: em 03/12/2026 o Yuri tirou todos os tetos de gema e adotou faixas por raridade; veja `docs/GEMAS_BONUS_SECUNDARIOS.md`.** **Todos os números abaixo vêm de simulação com semente fixa e de contas exatas sobre as tabelas do jogo** (`src/game/gemasSimulacao.ts`, travado por `src/game/__tests__/gemasSimulacao.test.ts`). Tudo que está marcado **[proposta]** é sugestão do Claude, **a confirmar pelo Yuri**; nada foi mudado nas regras por causa deste relatório.

Como regerar os números: `RELATORIO_GEMAS=/caminho/saida.json npx vitest run src/game/__tests__/gemasSimulacao.test.ts`.

## 0. Decisões do Yuri (03/12/2026), já no jogo

1. A gema **Danificada não avança o pity do Divino** (e não recebe a garantia dele).
2. **Teto por raridade nos bônus de pontos** (Força, Agilidade, Sorte, Inteligência, Arcano, Vitalidade, Vigor, HP máximo e Iniciativa): as gemas de cada raridade só somam, por bônus, até **1,5 vez o máximo que uma gema daquela raridade pode dar** (a regra de 1,5 é proposta do Claude, a confirmar). Força, por exemplo: Rara 21, Muito rara 31,2, Épica 41,4, Lendária 51,6, Mítica 61,8, Divina 72 (soma 279, mas a Divina nem sorteia pontos e a Mítica quase não). Onze Raras de Força, que davam 154 pontos, agora dão **21**.
3. **Teto de material raro (Sorte do caçador) baixado de 20 para 10.**

Código: `tetoDePontosDaRaridade` em `src/rules/gemas.ts` e `somarGemasNasHabilidades` em `src/game/gemasPersonagem.ts`.

## 1. Resumo (o que o Yuri precisava decidir; as decisões 1 a 3 acima já foram tomadas)

1. **[Decidido pelo Yuri em 03/12/2026, já no jogo]** a gema **Danificada não dá Divino**, então ela **não avança** o contador do Divino nem recebe a garantia dele; ela continua contando para o Mítico. Antes, 400 Danificadas (200 mil de ouro ou 4.000 Diamantes) davam um Divino garantido, o caminho mais barato. Agora o Divino só vem da Bruta (média de 363 rolagens) e da Perfeita (média de 173).
2. **Os bônus de "pontos" (Força, Agilidade, Sorte, Inteligência, Arcano, Vitalidade, Vigor, HP e Iniciativa) não têm teto.** Com 11 encaixes, só de Força daria até **528 pontos**; o personagem de nível 60 tem **187** pontos livres (10 iniciais + 3 por nível). E o caminho mais barato é o das gemas **Raras**, em que o bônus de pontos de categoria 1 é o mais provável (Força: 8,75% por slot): cerca de 11 relançamentos e **230 de Pó** por gema. **[proposta]** tetos novos para esses nove bônus (seção 5).
3. **Os tetos que já existem estão todos folgados para quem quiser acumular**: os 41 bônus com teto, exceto o de material raro, chegam nele com 2 a 9 gemas Divinas cheias. Mas **perseguir um bônus específico custa muito** (seção 4): o teto só aparece de verdade nos bônus de categorias 1 e 2, que são baratos.
4. **A Lapidação de gema Divina é cara de propósito e está em ordem de grandeza coerente**: um relançamento custa 1.700 de Pó, o que são 253 rolagens de gema Bruta derretidas (cerca de 506 mil de ouro só nas rolagens). Quem quiser *um* bônus de categoria 4 numa Divina gasta em média **18 relançamentos** (31 mil de Pó). **Não recomendo mudar** (decisão do Yuri de 02/12/2026: custo exponencial).
5. A Mítica e a Divina caem **mais do que a tabela promete** por causa do pity (seção 2): é o comportamento esperado; a tela de Purificar já mostra a chance da tabela e o contador.

## 2. Purificação: tabela, pity e a chance real

200.000 rolagens seguidas por estado, o pity correndo de uma para a outra. O pity empurra para cima apenas o Mítico e o Divino (as outras raridades ficam dentro de 1 ponto percentual da tabela).

| Estado | Comum | Raro | M. raro | Épico | Lendário | Mítico | Divino |
|---|---|---|---|---|---|---|---|
| **Danificada** tabela (%) | 65,00 | 22,00 | 9,00 | 2,90 | 1,00 | 0,10 | 0,00 |
| Danificada com pity (%) | 64,41 | 21,72 | 8,93 | 2,89 | 1,00 | 1,05 | 0,00 |
| **Bruta** tabela (%) | 40,00 | 30,00 | 17,00 | 9,00 | 3,50 | 0,45 | 0,05 |
| Bruta com pity (%) | 39,74 | 29,67 | 16,85 | 8,89 | 3,46 | 1,11 | 0,28 |
| **Perfeita** tabela (%) | 25,00 | 28,00 | 24,00 | 14,00 | 7,00 | 1,50 | 0,50 |
| Perfeita com pity (%) | 24,96 | 27,92 | 23,81 | 13,99 | 6,99 | 1,75 | 0,58 |

Leitura: o pity levanta o Mítico+ da Danificada, da Bruta e da Perfeita para cerca de 1,1%, 1,4% e 2,3% (a tabela diz 0,1%, 0,5% e 2,0%). O Divino da Danificada fica em 0%; o da Bruta e o da Perfeita sobe um pouco acima da tabela por causa do pity de 400.

| Estado | Rolagens até Mítico+ (exata) | Simulada | Maior espera | Rolagens até Divino (exata) | Simulada | Maior espera |
|---|---|---|---|---|---|---|
| Danificada | 95,2 | 95,3 | 100 | nunca | nunca | — |
| Bruta | 78,8 | 72,0 | 100 | 362,6 | 360,5 | 400 |
| Perfeita | 43,4 | 43,0 | 100 | 173,1 | 172,9 | 400 |

- "Exata" é a conta de espera com teto de pity: E = (1 − (1 − p)^N) / p. A do Mítico fica até 12% acima da simulada porque o pity do Divino também entrega um Mítico+ e interrompe a espera.
- O pity **nunca falha**: a maior espera simulada foi 100 rolagens sem Mítico+ e, para o Divino, 400 rolagens de Bruta ou Perfeita.

## 3. Custo para chegar ao Mítico e ao Divino

Esperança de custo, rolando só gemas de um estado e comprando na loja (20 por dia por estado), com o pity de 100 e 400.

| Estado | Ouro por Mítico+ | Ouro por Divino | Diamantes por Mítico+ | Diamantes por Divino | Dias de loja por Divino |
|---|---|---|---|---|---|
| Danificada | 47.604 | não dá Divino | 952 | — | — |
| Bruta | 157.692 | 725.241 | 3.154 | 14.505 | 18,1 |
| Perfeita | 216.845 | 865.342 | 10.842 | 43.267 | 8,7 |

Leitura: o limite diário da loja (20 por estado) só atrasa quem quer o Divino só pela loja: cerca de 9 dias na Perfeita e 18 na Bruta. A Danificada serve para Mítico e para ganhar Pó, não para Divino.

## 4. Derreter e Lapidar: a economia do Pó

Pó só vem de derreter gema (decidido pelo Yuri). O Pó médio que uma rolagem rende se a gema for derretida na hora: **3,1** (Danificada), **6,7** (Bruta) e **12,3** (Perfeita).

| Raridade | Secundários | Pó (sem trava) | Ouro (sem trava) | Pó (1 trava) | Ouro (1 trava) | Comuns derretidas por relançamento | Rolagens de gema Bruta por relançamento |
|---|---|---|---|---|---|---|---|
| Raro | 1 | 20 | 2.000 | 40 | 4.000 | 20 | 3,0 |
| Muito raro | 1 | 40 | 4.000 | 80 | 8.000 | 40 | 6,0 |
| Épico | 2 | 110 | 10.000 | 220 | 20.000 | 110 | 16,4 |
| Lendário | 3 | 300 | 25.000 | 600 | 50.000 | 300 | 44,7 |
| Mítico | 4 | 720 | 60.000 | 1.440 | 120.000 | 720 | 107,2 |
| Divino | 5 | 1.700 | 150.000 | 3.400 | 300.000 | 1.700 | 253,2 |

- Um relançamento de Raro vale 3 rolagens de Bruta; de Divino, 253. A curva é íngreme de propósito (o Divino é a meta final); os saltos que mais pesam são Lendário → Mítico (300 → 720) e Mítico → Divino (720 → 1.700).
- **Derreter uma gema Divina rende 250 de Pó**, 14,7% do custo de um relançamento de Divina. Não há ciclo: derreter uma Divina para lapidar outra perde 85% do valor.
- O ouro da Lapidação (150 mil na Divina, dobrando a cada trava) é pequeno perto do Pó; o gargalo é o Pó. Outro possível gargalo são os Selos de Fixação (11★ e 12★, 5% e 8% por vitória) para quem trava 3 ou 4 bônus (9 e 27 Selos).

**Relançamentos para ver um bônus específico** (sem travas, um alvo só, nos secundários da gema):

| Raridade | Força de pontos (cat. 1) | Dano final (cat. 4) |
|---|---|---|
| Raro | 11 relançamentos, 229 de Pó | não cai |
| Muito raro | 14, 582 de Pó | não cai |
| Épico | 11, 1.186 de Pó | 450, 49.528 de Pó |
| Lendário | 12, 3.435 de Pó | 100, 30.100 de Pó |
| Mítico | 17, 12.273 de Pó | 45, 32.671 de Pó |
| Divino | não cai (0%) | 18, 31.288 de Pó |

Ou seja, **o bônus mais barato por Pó é o de categoria 1 em gema Rara**, e é aí que a decisão 2 pega. O bônus de categoria 4 só vale a pena na Divina (e a Divina nunca traz categoria 1).

## 5. Tetos dos bônus secundários

O teto vale para a **soma** dos bônus de todas as gemas equipadas. A tabela mostra, para cada bônus com teto, quantas gemas **Divinas cheias** (valor máximo) bastam para bater nele e quanto a soma passaria dele se os 11 encaixes tivessem o bônus (o pior caso, só possível com muita Lapidação e muita sorte).

| Bônus | Teto | Máximo por gema Divina | Gemas cheias para o teto | Soma máxima com 11 encaixes | Passa do teto em |
|---|---|---|---|---|---|
| reducao-da-recarga-da-habilidade-racial | 2 | 1 | 2 | 11,0 | 450% |
| contador-da-especial-comeca-com-1 | 50 | 25 | 2 | 275,0 | 450% |
| ouro-ganho | 20 | 9 | 3 | 99,0 | 395% |
| xp-ganho | 20 | 9 | 3 | 99,0 | 395% |
| dano-em-alvo-com-pouca-vida-abaixo-de-30 | 20 | 9 | 3 | 99,0 | 395% |
| chance-de-1-rodada-nos-status-que-voce-aplica | 30 | 12 | 3 | 132,0 | 340% |
| dano-da-habilidade-especial | 25 | 9 | 3 | 99,0 | 296% |
| dano-da-ultimate | 25 | 9 | 3 | 99,0 | 296% |
| dano-dos-status-que-voce-aplica | 30 | 10 | 3 | 110,0 | 267% |
| sobreescudo-maximo | 30 | 10 | 3 | 110,0 | 267% |
| resistencia-a-status | 30 | 10 | 3 | 110,0 | 267% |
| cura-ao-vencer-a-luta | 15 | 5 | 3 | 55,0 | 267% |
| chance-de-ignorar-o-primeiro-golpe-recebido | 30 | 10 | 3 | 110,0 | 267% |
| mitigacao | 10 | 2,5 | 4 | 27,5 | 175% |
| regeneracao-por-rodada | 4 | 1 | 4 | 11,0 | 175% |
| reflexo-de-dano | 20 | 5 | 4 | 55,0 | 175% |
| forca-pct | 15 | 3,5 | 5 | 38,5 | 157% |
| inteligencia-pct | 15 | 3,5 | 5 | 38,5 | 157% |
| vitalidade-pct | 15 | 3,5 | 5 | 38,5 | 157% |
| vigor-pct | 15 | 3,5 | 5 | 38,5 | 157% |
| agilidade-pct | 15 | 3,5 | 5 | 38,5 | 157% |
| cura-recebida | 40 | 9 | 5 | 99,0 | 148% |
| dano-critico | 40 | 9 | 5 | 99,0 | 148% |
| roubo-de-vida | 8 | 1,8 | 5 | 19,8 | 148% |
| hp-maximo-pct | 20 | 4 | 5 | 44,0 | 120% |
| chance-de-aplicar-status | 20 | 4 | 5 | 44,0 | 120% |
| dano-elemental | 20 | 4 | 5 | 44,0 | 120% |
| dano-contra-chefes | 20 | 4 | 5 | 44,0 | 120% |
| resistencia-elemental-todos | 20 | 4 | 5 | 44,0 | 120% |
| reducao-de-dano-de-critico | 50 | 10 | 5 | 110,0 | 120% |
| penetracao-de-defesa | 25 | 4,5 | 6 | 49,5 | 98% |
| penetracao-de-resistencia-magica | 25 | 4,5 | 6 | 49,5 | 98% |
| chance-de-critico | 15 | 2,5 | 6 | 27,5 | 83% |
| dano-final | 12 | 2 | 6 | 22,0 | 83% |
| reducao-de-dano-fisico | 25 | 4 | 7 | 44,0 | 76% |
| reducao-de-dano-magico | 25 | 4 | 7 | 44,0 | 76% |
| sobreescudo-no-comeco-da-luta | 30 | 4 | 8 | 44,0 | 47% |
| chance-de-repetir-o-golpe-com-50-do-dano | 20 | 2,5 | 8 | 27,5 | 38% |
| dano-fisico | 25 | 3 | 9 | 33,0 | 32% |
| dano-magico | 25 | 3 | 9 | 33,0 | 32% |
| chance-de-material-raro-sorte-do-cacador | 20 | 1 | 20 | 11,0 | -45% |

- Os bônus de categoria 1 e 2 são os que realmente chegam ao teto (são baratos de perseguir); os de categoria 4 ficam muito longe na prática (seção 4).
- O bônus de **material raro (Sorte do caçador)** tem teto 20 e máximo 1 por gema: a soma de 11 encaixes dá 11, nunca chega ao teto. (Já baixado para 10 em 03/12/2026.)
- **Nenhum teto parece baixo demais**; o mais apertado é o da redução da recarga racial (teto 2, máximo 1 por gema) e é de propósito.

### Bônus sem teto

| Bônus (sem teto) | Máximo por gema Divina | Soma máxima com 11 encaixes |
|---|---|---|
| forca-pontos | 48 | 528 |
| agilidade-pontos | 42 | 462 |
| sorte | 34 | 374 |
| inteligencia-pontos | 48 | 528 |
| arcano | 48 | 528 |
| vitalidade-pontos | 48 | 528 |
| vigor-pontos | 48 | 528 |
| hp-maximo-pontos | 600 | 6.600 |
| iniciativa | 8 | 88 |

Para comparar: o personagem de nível 60 tem **187 pontos livres**, fora o que vem de armas e peças.

**[Decidido em 03/12/2026]** o teto é por raridade da gema, 1,5 gema cheia (seção 0); a proposta anterior de um teto único (120, 100, 80, 1.500 e 20) foi trocada por ela.

## 6. O que eu recomendo fazer

| # | Decisão | O que eu recomendo | Impacto |
|---|---|---|---|
| 1 | Danificada fora do pity do Divino | **Feito (03/12/2026)** | O Divino só vem da Bruta e da Perfeita |
| 2 | Tetos dos 9 bônus de pontos | **Feito (03/12/2026)**: teto por raridade, 1,5 gema cheia | Fecha o caminho barato de empilhar Raras |
| 3 | Teto de material raro | **Feito (03/12/2026)**: 20 → 10 | Só coerência |
| 4 | Custos da Lapidação e da Purificação | Manter | Já coerentes com as decisões do Yuri |
| 5 | Tetos existentes | Manter | Todos folgados |

As decisões 2 e 3 são só números em `src/rules/gemas.ts`.

## 7. Como o relatório foi feito

- `simularPurificacoes`: 200.000 rolagens por estado (semente 2026), com a mesma função `purificarGema` do jogo e o pity correndo de uma rolagem para a outra.
- `esperaExata`: conta direta sobre a tabela, para conferir a simulação (os testes exigem concordância de 5% no Divino e entre −12% e +3% no Mítico).
- `custoPorMeta`, `tabelaDeLapidacao`, `chanceDeCadaBonus` e `tabelaDeTetos`: contas sobre as tabelas de `src/rules/gemas.ts`, sem sorteio.
- A seção 2 a 7 é a simulação da **gema isolada**; o poder de combate (11 gemas Divinas) está na seção 8, com `gemasCombateSimulacao.ts`.

## 8. Luta simulada com 11 gemas Divinas (03/12/2026, proposta a confirmar)

Pergunta: com os tetos de gema fora, as 11 gemas Divinas deixam o combate quebrado? Resolvi o combate de verdade (`resolverCombate`, o mesmo motor do jogo) de personagens de nível 60 contra os 9 monstros 10★–12★ de amostra (3 por estrela), 20 sementes por par, e comparei quatro cenários. O código está em `src/game/gemasCombateSimulacao.ts`; para regerar: `RELATORIO_COMBATE_GEMAS=saida.json npx vitest run src/game/__tests__/gemasCombateSimulacao.test.ts`.

**Os cenários**
- **Sem gemas:** só o equipamento.
- **Sorteio médio:** 11 gemas Divinas rolando 5 bônus cada pelas regras reais (categorias do Divino 0/20/70/10, valor com pico de 1%). É o que a maioria dos jogadores de fim de jogo teria. Uma rodada diferente de sorteio por semente.
- **Build na média:** as 11 gemas com os 5 melhores bônus da classe (Dano final, Dano crítico, Dano físico ou mágico, Penetração e o atributo; o Cavaleiro usa Mitigação, Reduções de dano, Dano final e Regeneração), todos no valor médio da faixa Divina. Exige o jogador lapidar muito.
- **Build no pico:** o mesmo, com tudo no valor máximo (1% de chance em cada bônus de cada gema, então na prática é o teto teórico).

**Personagem:** nível 60, 190 pontos livres na distribuição da classe (a do golden master), equipamento real do catálogo com a arma e as 5 peças no meio da faixa de pontos, HP e Sobreescudo pelas fórmulas do jogo. Não entram: habilidades de assinatura das gemas, nível de Ascensão, emblemas, Cartas da Alma, maestrias e Raça (por isso o ponto de partida sem gemas é conservador; o que importa é a diferença entre os cenários).

### 8.1 Equipamento Divino 12★ (Seraphyel), vitórias e duração da luta

| Classe | Sem gemas | Sorteio médio | Build na média | Build no pico |
| --- | --- | --- | --- | --- |
| Bárbaro | 12% (2.8 rod.) | 36% (3.1 rod.) | 54% (2.4 rod.) | 69% (2.2 rod.) |
| Cavaleiro (build defensiva) | 8% (3.5 rod.) | 30% (4.2 rod.) | 85% (6.8 rod.) | 100% (7.0 rod.) |
| Feiticeiro | 25% (2.3 rod.) | 49% (2.5 rod.) | 63% (2.0 rod.) | 86% (1.9 rod.) |
| Bandido | 11% (2.4 rod.) | 27% (2.7 rod.) | 44% (2.2 rod.) | 66% (2.0 rod.) |
| Profeta | 14% (2.8 rod.) | 29% (3.0 rod.) | 56% (2.2 rod.) | 72% (1.8 rod.) |
| Samurai | 11% (2.5 rod.) | 24% (2.8 rod.) | 47% (2.3 rod.) | 56% (2.2 rod.) |

Por monstro (todas as classes juntas):

| Monstro | Sem gemas | Sorteio médio | Build na média | Build no pico |
| --- | --- | --- | --- | --- |
| gravoskar | 7% | 28% | 76% | 97% |
| nythralis | 31% | 74% | 94% | 100% |
| umbrakhaan | 51% | 84% | 88% | 94% |
| aurelhion | 0% | 7% | 42% | 59% |
| nhyssara | 25% | 49% | 77% | 83% |
| veyranthor | 5% | 26% | 51% | 75% |
| seraphyel | 0% | 3% | 21% | 48% |
| kragmoor | 0% | 1% | 8% | 39% |
| ishvaleth | 4% | 22% | 65% | 77% |

### 8.2 Equipamento Mítico 10★ (Gravoskar), o conjunto de entrada do Grau II

| Classe | Sem gemas | Sorteio médio | Build na média | Build no pico |
| --- | --- | --- | --- | --- |
| Bárbaro | 0% (2.2 rod.) | 1% (2.5 rod.) | 8% (2.2 rod.) | 27% (2.1 rod.) |
| Cavaleiro (build defensiva) | 0% (2.6 rod.) | 1% (3.2 rod.) | 39% (7.9 rod.) | 81% (11.5 rod.) |
| Feiticeiro | 0% (1.9 rod.) | 4% (2.1 rod.) | 7% (1.8 rod.) | 33% (1.8 rod.) |
| Bandido | 0% (1.9 rod.) | 0% (2.2 rod.) | 10% (1.9 rod.) | 22% (1.9 rod.) |
| Profeta | 1% (2.3 rod.) | 3% (2.6 rod.) | 18% (2.2 rod.) | 28% (2.1 rod.) |
| Samurai | 0% (2.0 rod.) | 0% (2.3 rod.) | 8% (2.0 rod.) | 19% (2.0 rod.) |

### 8.3 O que os números dizem

- **As gemas são um degrau grande, mas não quebram o jogo.** Com o sorteio médio, a taxa de vitória do equipamento Divino sobe de uns 12% para uns 30% (o Feiticeiro vai de 25% para 49%). Para chegar a 60%–70% o jogador precisa montar uma build e lapidar bastante; o pico teórico (tudo no máximo, 1% por valor) leva só o Cavaleiro defensivo a 100%, e as classes de dano ficam entre 56% e 86%. Nenhuma build, nem no pico, zera os chefes mais difíceis (Seraphyel 48%, Kragmoor 39%).
- **Quem mais se beneficia é a build defensiva do Cavaleiro**: de 8% para 85% na média e 100% no pico, e a luta dura o dobro (7 rodadas). Mitigação, Redução de dano físico e mágico e Regeneração somam sem teto de gema, e o Cavaleiro já tem muita Vitalidade. É o ponto a vigiar: o teto de 80% de redução de dano do jogo (`TETO_REDUCAO_DANO_PERCENTUAL`) é o que segura isso. Recomendo conferir se ele está sendo atingido no pico antes de aprovar os picos de Redução e Mitigação.
- **Com equipamento Mítico 10★ as gemas sozinhas não bastam:** sorteio médio dá 0%–4%, e só uma build no pico leva as classes de dano a 19%–33%. O Mítico precisa do equipamento e do nível, não da gema; isso é o esperado (a gema é refinamento de fim de jogo, e as gemas Divinas só chegam depois de muito gacha).
- **As lutas são curtas (2 a 4 rodadas) mesmo com gemas**, então bônus de duração (Regeneração por rodada, Reflexo) valem menos que Dano final, Dano crítico e Penetração. Isso já é assim hoje; as gemas só confirmam.

### 8.4 Decisões que isso deixa para o Yuri
1. **Aceitar o degrau do sorteio médio (+15 a +25 pontos de vitória no endgame)?** Eu acho saudável: dá motivo para farmar gemas sem tornar o 10★ trivial.
2. **Vigiar a build defensiva do Cavaleiro.** Se quiser segurar, a saída mais simples é baixar os picos de Mitigação (2%) e das Reduções de dano (5%), ou deixar as três na mesma categoria de raridade do Divino com pico menor. Não mexi em nada.
3. **Pico de Dano final (2,4%) e Dano crítico (8%) estão bem:** 11 gemas dão +26% de dano final e +88% de dano crítico no teto teórico, mas o jogador só chega perto disso com milhares de lapidações.

### 8.5 Conferência do teto de redução de dano (03/12/2026)

As reduções de dano das gemas (físico e mágico) entram na mesma soma das outras reduções e o motor limita o total em 80% (`limitarReducaoDanoPercentual`, nos dois caminhos: o do Cavaleiro e o dos demais). **Mitigação** não é uma redução de dano: é +% sobre a defesa (22% no pico das 11 gemas), então não passa por esse teto. Conclusão: o teto de 80% segura a build defensiva; os 100% do Cavaleiro no pico vêm de defesa, HP e Sobreescudo somados, não de redução sem limite. Nada a mudar agora; os picos de Mitigação e Reduções ficam como estão até o Yuri decidir.
