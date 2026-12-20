# Eventos (19/12/2026, proposta a confirmar)

O botão **Eventos** do Hub está liberado e abre `/eventos`, com um cartão por evento (arte do Yuri, recortada das folhas). Todos os números abaixo são **proposta, a confirmar**.

## Fase 1 (no jogo)

### Crescimento de 7 dias e de 14 dias
- Aparece para a conta nova por 7 dias (dias 1 a 7 da conta) e, em seguida, o de 14 dias (dias 8 a 14). Os dias seguem o horário de Brasília.
- Uma missão abre por dia; a recompensa é paga direto em Diamantes e ouro. Cumprir todas libera a **recompensa final**.
- Missões do de 7 dias: login; nível 5; 5 vitórias; forjar 1 arma; Torre andar 3; 20 vitórias; login e reivindicar. Final: 300 Diamantes + 30.000 de ouro.
- Missões do de 14 dias: nível 15; 60 vitórias; Torre andar 8; forjar 3 armas; nível 22; 150 vitórias; login. Final: 600 Diamantes + 75.000 de ouro.
- Contas criadas antes do lançamento não veem o evento (a janela conta a partir da criação da conta).
- Regras em `src/rules/eventos.ts`, cálculo em `src/game/eventos.ts`, transações em `src/server/eventos.ts`.

### Evento de Seguir (permanente)
- WhatsApp (grupo), TikTok e Instagram (trocados pelo Yuri em 20/12/2026; ícones do WhatsApp e do TikTok provisórios, feitos por código): 50 Diamantes por rede, uma vez por conta.
- Fluxo de confiança (decidido pelo Yuri): o botão abre a página da rede e, depois de 8 segundos, o servidor libera o resgate. O servidor confere o tempo; o contador da tela é só visual.

### Evento de Recrutamento (infinito)
- Todo jogador ganha um código (`NOCT-XXXX-XXXX`) ao abrir o evento pela primeira vez. Quem é novo digita o código de um amigo e os dois ganham.
- **Quem entra:** 30 Diamantes + 3.000 de ouro (uma vez na vida; só nos primeiros 7 dias da conta; nunca o próprio código).
- **Quem recruta:** 20 Diamantes por recrutado, mais os marcos. **O recrutado só conta quando chega ao nível 5** (decidido pelo Yuri em 19/12/2026): quem entra ganha na hora, e o prêmio de quem recruta sai quando o amigo atinge o nível 5 e abre os Eventos. Marcos: 5 amigos = 50 Diamantes; 10 = 120 + 10 mil de ouro; 25 = 300 + 25 mil; 50 = 600 + 50 mil; 100 = 1.200 + 100 mil.
- **Pódio do mês** (zera todo mês, horário de Brasília; desempate para quem chegou antes): 1º = 500 Diamantes + 50 mil de ouro; 2º = 300 + 30 mil; 3º = 150 + 15 mil. O prêmio é resgatado no mês seguinte. **O 1º lugar também leva** (pedido do Yuri em 19/12/2026): uma Caixa de 3 Emblemas Míticos (sorteados, a quantidade é proposta) e 20 Pós Prismáticos, pelo Correio.
- Contra abuso: limite de pedidos por conta e por IP, conta nova, uma vez por conta. O nível 5 evita contas falsas.

### Evento de Gastos (mensal)
Proposta do Claude, a confirmar (o Yuri mandou seguir com as propostas em 19/12/2026).
- **Pontos:** 1 ponto a cada R$ 1,00 de compra **paga** na Loja Premium (Diamantes, pacotes, Passes, cosméticos). Compra estornada desconta os pontos. O evento zera todo mês (Brasília): a compra vale no mês em que foi paga.
- **Faixas pelo gasto do mês** (acumulam, resgate pelo botão): R$ 30 = 60 Diamantes + 20 mil de ouro; R$ 60 = 150 Diamantes + 10 Pós; R$ 120 = 330 Diamantes + 30 Pós + 2 Selos de Fixação; R$ 250 = 700 + 60 Pós + 5 Selos; R$ 500 = 1.500 + 120 Pós + 10 Selos; R$ 1.000 = 3.200 + 250 Pós + 20 Selos; R$ 2.000 = 7.000 + 500 Pós + 40 Selos. A devolução em Diamantes fica em torno de 12 a 17% do valor gasto (R$ 1 compra cerca de 20 Diamantes).
- **Loja de pontos** (limites por mês; ampliada a pedido do Yuri em 19/12/2026): Bolsa de ouro (**5 mil**) 5 pts, até 20; Pó Prismático ×10, 10 pts, até 10; Selo de Fixação, 15 pts, até 10; Diamantes ×100, 25 pts, até 10. Os pontos gastos na loja não diminuem as faixas.
  - **Escolhas** (decididas pelo Yuri): **gema mítica 50 pts** (até 3), **gema divina 150 pts** (até 1), **carta mítica 50 pts** (até 3) e **emblema mítico 50 pts** (até 3). Cartas e emblemas **não têm a raridade Divino** no jogo, então só entram no mítico; se o Yuri quiser Divino neles, é preciso criar a raridade antes.
  - Cada escolha vira um **baú de escolha**, aberto na Loja Premium (aba VIP): o jogador escolhe a carta, o emblema ou a **habilidade principal da gema** (qualquer uma das ativas); a gema sai com a raridade comprada e os bônus secundários sorteados. Gema respeita o limite de 300 guardadas.
  - **Mais 3 itens (propostas do Claude, a confirmar):** Gema Bruta ×5 (10 pts, até 10), Gema Bruta Perfeita ×3 (30 pts, até 5) e Diamantes ×500 (100 pts, até 2).
- Só Diamantes, ouro e materiais das gemas: nada que dê poder de combate direto.
- Limite técnico: os pontos são somados na hora da entrega e do estorno do pedido (no personagem), sem depender da lista dos últimos 100 pedidos.

## Escada do Crescimento (corrida por marco, permanente)
Pedido do Yuri em 19/12/2026; marcos e prêmios são propostas do Claude, a confirmar.

- **Tela:** lista horizontal dos **caminhos** (um por modo), outra lista horizontal com os **marcos** do caminho e, embaixo, o **pódio do ranking** (mesma arte) com a **skin equipada** de cada jogador em cima do pedestal, a hora em que chegou ao marco, a lista do 4º ao 10º e a sua posição.
- **Corrida:** vale a **hora em que o marco foi atingido**. O servidor carimba essa hora a cada gravação do personagem que mexe em nível, Torre, Torre Invertida, monstros vencidos, Labirinto ou Dragões. O pódio e a posição saem de uma consulta ordenada por essa hora. 
- **Prêmio (Diamantes), por peso do marco** (na régua do Yuri: o maior prêmio de evento é 300): leve 100 / 60 / 30 e 10; médio 200 / 120 / 60 e 20; difícil 300 / 180 / 90 e 30 (1º / 2º / 3º e do 4º ao 100º). Resgata-se uma vez por marco, em qualquer momento depois de chegar; a posição de quem chegou não muda depois.
- **Jogador com nome escondido no ranking** aparece como "Jogador oculto" para os outros, sem avatar nem skin.

- **Extras além dos Diamantes (pedido do Yuri em 19/12/2026; proposta do Claude, a confirmar)**, por **grau do marco** (1 = conteúdo até o nível 30; 2 = Grau II, nível 31 em diante) e **peso**. Valem os mesmos extras para 1º, 2º e 3º; o 4º ao 100º leva a coluna "resto". Os baús são de escolha e abrem na Loja Premium (aba VIP).

| Grau | Peso | 1º ao 3º | 4º ao 100º |
| --- | --- | --- | --- |
| 1 | 1 | 40 Selos Encantados | 20 Selos Encantados + 5.000 de ouro |
| 1 | 2 | 60 Selos Encantados + baú de emblema épico | 30 Selos Encantados |
| 1 | 3 | 30 Selos da Eternidade + baú de emblema lendário | 40 Selos Encantados + 20.000 de ouro |
| 2 | 1 | 60 Selos Encantados + 20 Pós Prismáticos | 30 Selos Encantados + 5 Pós |
| 2 | 2 | 50 Selos da Eternidade + baú de emblema lendário + 40 Pós | 25 Selos da Eternidade + 10 Pós |
| 2 | 3 | **20 Selos da Origem** + 100 Selos da Eternidade + escolha de emblema mítico + 100 Pós + 5 Selos de Fixação | 40 Selos da Eternidade + baú de emblema épico + 20 Pós |

| Caminho | Marcos (peso) |
| --- | --- |
| Caçada (monstro-chave) | 3★ (1), 5★ (1), 8★ (2), 10★ (3), 11★ (3), 12★ (3) |
| Nível | 10 (1), 20 (1), 30 (2), 45 (2), 60 (3) |
| Torre | andar 10 (1), 25 (1), 50 (2), 75 (2), 100 (3) |
| Torre Invertida | andar 10 (1), 25 (2), 50 (2), 100 (3) |
| Labirinto | Normal 8 (1) e 15 (2); Infernal 10 (2), 20 (3) e 30 (3) |
| Dragões (vencer qualquer dragão) | 6★ (1), 8★ (2), 10★ (2), 12★ (3) |
| Batalha Sangrenta | Fácil (1), Médio (1), Difícil (2), Muito difícil (2), Inferno (3) |
| Guerreiro | dificuldade 1 (1), 3 (1), 5 (2), 8 (2), 10 (3) |
| Teste de Equipe | 1 teste (1), 3 (1), 6 (2), 12 (3) |

- **Período (decidido pelo Yuri em 19/12/2026):** a corrida vale de **19/12/2026 às 20h até 19/01/2027 às 20h** (Brasília). Só conta o marco atingido nesse período; **o pódio fica registrado para sempre** e os prêmios podem ser resgatados depois do fim. Quem já tinha o marco antes da primeira gravação dentro do período (veteranos) **não entra** na corrida desse marco (`escadaAntes`); nenhum carimbo antigo precisa ser zerado. Antes das 20h o Hub mostra "Em breve".
- **Também decidido:** entram os modos das Provações com progresso no personagem: Batalha Sangrenta (5 dificuldades), Guerreiro (dificuldades 1, 3, 5, 8 e 10) e Teste de Equipe (1, 3, 6 e 12 testes). Poço, Chefe Mundial e Expedição ficaram fora (corrida diária própria ou sem progresso para marcar).
- **Ainda em aberto:** incluir Modo História (capítulos) e Arena ranqueada, que hoje não entram porque o progresso deles não fica no personagem.

## Outras prévias
`/previa/eventos?dia=3`, `/previa/eventos-crescimento?e=7|14&dia=<1-14>&resgatadas=<n>&tudo=1&final=1`, `/previa/eventos-seguir?abertas=tiktok&seguidas=whatsapp`, `/previa/eventos-recrutamento?recrutados=7[&passado=1][&uso=ja-usou]`, `/previa/eventos-gastos?reais=130&usados=20`.
