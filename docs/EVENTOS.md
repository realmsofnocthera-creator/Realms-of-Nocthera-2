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
- Discord, YouTube e Instagram: 50 Diamantes por rede, uma vez por conta.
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

## Em breve
1. **Escada do Crescimento**: corrida para chegar primeiro a 3★, 5★, dificuldade 10 de um modo etc.

## Prévia
`/previa/eventos?dia=3`, `/previa/eventos-crescimento?e=7|14&dia=<1-14>&resgatadas=<n>&tudo=1&final=1`, `/previa/eventos-seguir?abertas=youtube&seguidas=discord`, `/previa/eventos-recrutamento?recrutados=7[&passado=1][&uso=ja-usou]`, `/previa/eventos-gastos?reais=130&usados=20`.
