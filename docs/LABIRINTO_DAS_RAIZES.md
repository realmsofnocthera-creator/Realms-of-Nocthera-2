# Labirinto das Raízes — o modo (03/12/2026)

**Decidido pelo Yuri em 03/12/2026** (marcado "[Yuri]"); o resto é proposta do Claude, a confirmar. Já está no código: regras (`src/rules/labirinto.ts`), mapa e corrida (`src/game/labirinto.ts`), servidor (`src/server/labirinto.ts`), rotas `/api/labirinto`, `/iniciar` e `/agir`, tela provisória `/labirinto` e simulação de balanço.

## Decisões do Yuri
- **[Yuri]** Duas dificuldades: **Labirinto das Raízes** (15 andares) e **Labirinto das Raízes Infernal** (30 andares seguidos).
- **[Yuri]** Normal: os andares dão **Fragmento de Raízes** e o chefe final dá o **Núcleo de Raízes**.
- **[Yuri]** Infernal: os andares dão **Seiva Abissal** e o chefe do 30º andar dá o **Âmago da Árvore Morta**.
- **[Yuri]** Esses 4 itens serão usados na Árvore dos Caminhos (a Árvore é a fase seguinte).
- **[Yuri]** Corrida **diária**, com uma tentativa extra por **Diamantes** (e, no futuro, por VIP).
- **[Yuri]** Não há Calor: **o Inferno ocupa o lugar dele**.
- **[Yuri]** Monstros: os mesmos 20 da Caçada **e também monstros antigos, com chance menor**, e um **Guardião novo**.
- **[Yuri]** **Não há gemas exclusivas** deste modo nem de nenhum outro; só as gemas que já existem.
- **[Yuri]** Por andar vencido: Gemas Brutas e Pó Prismático em pequenas quantidades. O baú do Guardião dá **só** o item do modo.
- **[Yuri]** O Cavaleiro como piloto da Árvore: aprovado, mas só no futuro.
- **[Yuri, 04/12/2026]** O Infernal abre só depois de vencer o Normal uma vez.
- **[Yuri, 04/12/2026]** Tentativa extra: 20 Diamantes, até 3 por dia por dificuldade.
- **[Yuri, 04/12/2026]** **Sem ranking** neste modo (chegou a ser feito e foi retirado). O jogo só guarda o melhor andar de cada dificuldade como recorde pessoal.
- **[Yuri, 04/12/2026]** Sem ícone no Hub: os modos novos ficam nas Provações.
- **[Yuri, 04/12/2026]** Arte do Yuri instalada: os 2 mapas (Normal e Infernal, vídeo de 4 s, `src/assets/mapasDoLabirinto.ts`) e os 2 Guardiões com parado (8 quadros) e ataque (12): a **Besta das Raízes** no fim do Normal e a **Viúva Alada** no fim do Infernal (`scripts/labirinto/empacotar-chefes.py`). Os números dos Guardiões continuam saindo do Seraphyel (12★), escalados para o andar.
- **Tela refeita (04/12/2026, a pedido do Yuri):** a escolha de dificuldade são dois "portais" grandes (capa do mapa, Guardião animado, recompensas, trancado/liberado). Na corrida o mapa é o palco: as portas ficam sobre as entradas desenhadas nele (`posicoesDasPortas` em `labirintoUi.ts`), pulsam com a cor da sala, e ao tocar numa a câmera dá zoom até ela e escurece (0,76 s) antes da sala aparecer, que abre saindo do zoom; com "reduzir movimento" ligado não há zoom. Altar e Mercador viram painéis sobre o mapa escurecido; no topo ficam a trilha de andares, a vida, a resina e os ícones das bênçãos.
- Ícones do modo (provisórios, pixel art do Claude, `scripts/arte/labirinto.px.js`): 6 portas (luta, elite, fonte/descanso, altar, mercador, Guardião), os 4 itens e as 8 bênçãos; aparecem na tela do modo e na Mochila.
- **[Yuri, 04/12/2026]** Gema Bruta e Pó por andar: ficam como estão (20% a 40%).
- **[Yuri, 04/12/2026]** Card da provação enviado e instalado (livro, landing e tela de Provações; abre no nível 31; capítulo novo no tutorial).

## O que foi feito (proposta nos números)
- **Entrada:** Grau II e nível 31. **1 corrida grátis por dia e por dificuldade**; a extra custa 20 Diamantes (até 3 por dia). O Infernal abre ao vencer o normal uma vez (proposta). Dia pelo horário de Brasília.
- **Mapa:** mesma semente para todos no dia. Cada andar tem 2 ou 3 portas (o jogador vê só o tipo da sala). Sempre há uma luta. Andares 5, 15 e 25 têm a elite fixa com uma luta comum ao lado (a escolha é do jogador; antes a elite era a única porta, BAL-06 do ciclo de testes de 09/12/2026, proposta), 10 e 20 são altar fixo, o último é o Guardião.
- **Salas:** Luta, Elite (+30% de vida, +15% de ataque; depois dela vem um altar), Fonte (cura 30%), Altar (escolhe 1 de 3 Bênçãos) e Mercador (gasta Resina em cura de 25% ou em um altar).
- **Resina:** a moeda só da corrida: 1 por luta, 2 por elite, 2 ao recusar uma bênção.
- **Bênçãos das Raízes:** 8 bênçãos em 3 raridades (Comum 1×, Rara 2× e Lendária 3× o pico do bônus de gema equivalente (uma bênção vale de 1 a 3 gemas Divinas)). Valem só na corrida e usam os ganchos que o motor já tem (dano final, roubo de vida, regeneração, reflexo, penetração, redução de dano, dano crítico).
- **HP e escudo passam de andar para andar.** Perder encerra a corrida; os itens já ganhos ficam. Desistir também encerra, e a tentativa do dia se vai.
- **Monstros antigos:** 12% das lutas (7★ a 9★). O resto é 10★ no início, 10★ e 11★ no meio e 11★ e 12★ no fim.
- **Itens por andar:** normal 2 Fragmentos (elite 3; eram 1 e 2, BAL-07 do ciclo de testes de 09/12/2026, proposta); infernal 1 Seiva Abissal (elite 2); o Guardião dá 1 Núcleo (normal) ou 1 Âmago (infernal). Mais Gema Bruta (20% normal, 30% infernal) e Pó Prismático (30% e 40%) por andar.
- **Segurança:** o servidor resolve as lutas; o cliente só escolhe a ação e manda o andar (o clique duplo não age no andar errado).

## Balanceamento (simulação, 20 dias por classe, 6 classes, nível 60)
Estratégia do jogador simulado: cura quando o HP cai, pega altar, luta o resto.
| Equipamento | Normal: vitória | Normal: passa do meio | Infernal: vitória | Infernal: passa do meio |
| --- | ---: | ---: | ---: | ---: |
| Mítico 10★, sem gemas | 0% | 35% | 0% | 3% |
| Divino 12★, gemas na média | 62% | 100% | 17% | 82% |
| Divino 12★, gemas no pico | 72% | 100% | 28% | 93% |
Leitura: o normal é feito para o Divino completo e o Infernal é o desafio do fim de jogo. Quem tem só o Mítico chega à metade do normal. Os números de escala (`escala`, `AJUSTE_DO_MONSTRO`) estão em `src/rules/labirinto.ts` e a simulação em `src/game/labirintoSimulacao.ts` (`RELATORIO_LABIRINTO=arquivo.json npx vitest run src/game/__tests__/labirintoSimulacao.test.ts`).

## Pendente
- Arte final dos 18 ícones (hoje provisórios), se o Yuri quiser trocar.
- Textos das bênçãos e do mundo são rascunho.
- Sala de Evento (do rascunho antigo) ficou de fora; relíquias das elites também.
- A tentativa extra por VIP (o campo existe, falta a regra do VIP).
- Os itens ainda não têm uso até a Árvore dos Caminhos.
