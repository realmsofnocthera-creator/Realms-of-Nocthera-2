# Eventos (19/12/2026, proposta a confirmar)

O botão **Eventos** do Hub está liberado e abre `/eventos`, com um cartão por evento (arte do Yuri, recortada das folhas). Todos os números abaixo são **proposta, a confirmar**.

## Fase 1 (no jogo)

### Crescimento de 7 dias e de 14 dias
- Aparece para a conta nova por 7 dias (dias 1 a 7 da conta) e, em seguida, o de 14 dias (dias 8 a 14). Os dias seguem o horário de Brasília.
- Uma missão abre por dia; a recompensa é paga direto em Diamantes e ouro. Cumprir todas libera a **recompensa final**.
- Missões do de 7 dias: login; nível 5; 5 vitórias; forjar 1 arma; Torre andar 3; 20 vitórias; login e reivindicar. Final: 1.000 Diamantes + 100.000 de ouro.
- Missões do de 14 dias: nível 15; 60 vitórias; Torre andar 8; forjar 3 armas; nível 22; 150 vitórias; login. Final: 2.000 Diamantes + 250.000 de ouro.
- Contas criadas antes do lançamento não veem o evento (a janela conta a partir da criação da conta).
- Regras em `src/rules/eventos.ts`, cálculo em `src/game/eventos.ts`, transações em `src/server/eventos.ts`.

### Evento de Seguir (permanente)
- Discord, YouTube e Instagram: 50 Diamantes por rede, uma vez por conta.
- Fluxo de confiança (decidido pelo Yuri): o botão abre a página da rede e, depois de 8 segundos, o servidor libera o resgate. O servidor confere o tempo; o contador da tela é só visual.

## Em breve (um por vez, cada um com prints)
1. **Recrutamento** (infinito): código por jogador, recompensa por recrutado, pódio mensal que zera todo mês.
2. **Gastos**: pontos comprados com dinheiro real, na loja do evento (usa a infraestrutura do Mercado Pago).
3. **Escada do Crescimento**: corrida para chegar primeiro a 3★, 5★, dificuldade 10 de um modo etc.

## Prévia
`/previa/eventos?dia=3`, `/previa/eventos-crescimento?e=7|14&dia=<1-14>&resgatadas=<n>&tudo=1&final=1`, `/previa/eventos-seguir?abertas=youtube&seguidas=discord`.
