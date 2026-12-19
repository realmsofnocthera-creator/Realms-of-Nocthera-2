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

## Em breve (um por vez, cada um com prints)
1. **Gastos**: pontos comprados com dinheiro real, na loja do evento (usa a infraestrutura do Mercado Pago).
2. **Escada do Crescimento**: corrida para chegar primeiro a 3★, 5★, dificuldade 10 de um modo etc.

## Prévia
`/previa/eventos?dia=3`, `/previa/eventos-crescimento?e=7|14&dia=<1-14>&resgatadas=<n>&tudo=1&final=1`, `/previa/eventos-seguir?abertas=youtube&seguidas=discord`, `/previa/eventos-recrutamento?recrutados=7[&passado=1][&uso=ja-usou]`.
