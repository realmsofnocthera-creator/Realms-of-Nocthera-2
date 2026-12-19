# Guerras de guilda e domínio de territórios

**19/12/2026 · proposta do Claude, números a confirmar.** Nada disto está no código. Vem da tabela de níveis da guilda (decidida pelo Yuri em 21/10/2026): o nível 5, **Proeminente**, desbloqueia "Guerras de guilda e domínio de territórios".

## 1. A ideia em uma frase

Toda semana, as guildas de nível 5 ou mais são pareadas duas a duas e cada lado luta contra os **membros** do outro, no motor da Arena (PvP assíncrono, o adversário não precisa estar online). Quem somar mais pontos vence a guerra. A vitória rende pontos de **Domínio**, e as 5 guildas com mais Domínio do mês seguram os 5 **Territórios**, cada um com um bônus pequeno para todos os membros.

Por que assim: reaproveita o que já existe e foi aprovado (a luta da Arena com `resolverCombatePvp`, as semanas de segunda a segunda em Brasília, o resgate de prêmios por faixa do Chefe de guildas) e não pede nenhum serviço novo.

## 2. Quem entra

- Guilda de **nível 5 (Proeminente)** ou mais, com pelo menos **5 alistados**.
- O **Líder ou um Oficial** alista o time da guerra: de **5 a 20 membros** (proposta). A guilda comporta até 50, mas a guerra é de 20 contra 20, para ser justa entre guildas de tamanhos diferentes.
- Só quem estava na guilda **no início da guerra** conta. Quem entra depois luta só na próxima.
- Guilda que não alista, ou alista menos de 5, fica de fora naquela semana (sem punição).

## 3. O ciclo da semana (horário de Brasília)

| Quando | O que acontece |
| --- | --- |
| Segunda 0h a terça 24h | **Alistamento** da guerra daquela semana. O Líder e os Oficiais escolhem o time. |
| Quarta 0h | **Pareamento** e **retrato dos combatentes**: a ficha de cada alistado é congelada. |
| Quarta 0h a domingo 24h | **Batalha** (5 dias). Cada alistado ataca. |
| Segunda 0h | **Resultado.** Cada participante resgata o prêmio pela tela (como no Chefe de guildas). |

O resultado sai junto com o fim do Chefe de guildas e da Arena, na segunda 0h, e o alistamento da guerra seguinte abre na mesma hora. O jogador sempre tem um motivo para voltar na segunda.

Por que congelar a ficha: se a ficha fosse a "de agora", o jogador poderia tirar o equipamento antes de ser atacado, ou ficar mais forte só para lutar. O retrato vale para atacar e para defender.

## 4. O pareamento

- **Poder de guerra** da guilda = soma do Poder Total dos 20 alistados (o Poder Total já existe, `docs/PODER_TOTAL.md`).
- As guildas alistadas são ordenadas por poder de guerra e **pareadas com a vizinha**: 1ª com 2ª, 3ª com 4ª e assim por diante. Ninguém enfrenta alguém muito mais forte.
- **Número ímpar:** a guilda que sobra enfrenta a **Guarnição**, um time de NPCs com **85% do poder dela** (proposta). A vitória sobre a Guarnição vale prêmios de 60% e **não conta** para o Domínio, para ninguém ficar sozinho de propósito.
- Ninguém enfrenta a mesma guilda duas semanas seguidas, se houver outra opção.

## 5. Como se luta

- **3 ataques por membro alistado**, por guerra (proposta). Sem compra de ataques extra com Diamantes (decisão a confirmar; sugiro que não, para a guerra não virar corrida de bolso).
- O jogador abre a lista dos 20 adversários, vê nível, classe e poder, e escolhe quem atacar. A luta usa o motor da Arena, com replay para quem quiser rever.
- **Um adversário só pode ser vencido uma vez** por quem ataca, mas pode ser atacado por vários da guilda inimiga.

### Pontuação (estilo "estrelas")

| Resultado do ataque | Pontos |
| --- | ---: |
| Derrota ou empate | 0 |
| Vitória | 1 |
| Vitória com **mais de 50% da vida sobrando** | 2 |

- De cada adversário, só conta o **melhor resultado** que a guilda inimiga conseguiu contra ele. Então cada defensor vale no máximo **2 pontos**, e a guerra vale **40 pontos** no total.
- Vence quem tiver **mais pontos** no domingo à noite. **Desempate:** menos ataques gastos; se ainda empatar, é **empate** de verdade.
- Os 3 ataques por membro, mais a regra de "melhor resultado por defensor", dão estratégia: atacar o que dá para vencer bem, e não todos o mesmo.

## 6. Prêmios da guerra (números a confirmar)

Cada participante (quem fez pelo menos 1 ataque) resgata o prêmio do resultado. Os valores seguem a mesma escala do Chefe de guildas (1.500 a 20.000 de ouro; 300 a 3.000 de XP de guilda).

| Resultado | Ouro por membro | XP de guilda (uma vez) | Baús de emblemas por membro | Pontos de Domínio |
| --- | ---: | ---: | --- | ---: |
| Vitória | 6.000 | 2.500 | 2 Épicos | 3 |
| Empate | 4.000 | 1.500 | 1 Épico | 1 |
| Derrota | 2.500 | 800 | 1 Muito raro | 0 |

- Contra a **Guarnição**: 60% do ouro e dos baús, e o XP de guilda de uma derrota na vitória.
- **Melhor atacante da guilda** (mais pontos feitos; desempate pelos ataques): **+20 Diamantes**. Os 3 primeiros ganham também **+1 Carta da Alma Lendária** (proposta).
- Quem não atacou nenhuma vez não resgata nada: a guerra é de quem luta.
- Os prêmios vão para o **Correio**, e o XP de guilda entra uma vez só, no primeiro resgate, como no Chefe de guildas.

## 7. Os Territórios

Os pontos de Domínio acumulam durante o **mês** (de segunda a segunda, 4 semanas) no **Ranking de Domínio**.

- Os **5 primeiros** do ranking seguram os **5 Territórios** na semana seguinte; o 1º escolhe primeiro, o 2º depois, e assim por diante. Quem não escolhe ganha o que sobrar.
- O bônus vale para **todos os membros da guilda dona** (não só os alistados) e **não soma com a Pesquisa de guilda**: vale o maior dos dois por ramo (para o Território nunca passar de uma Pesquisa no nível máximo, que dá 10% em XP e ouro).
- A guilda **perde** o Território quando sai do top 5; o ranking é refeito toda segunda 0h.

| Território | Bônus (proposta) |
| --- | --- |
| I | +3% de XP nas lutas |
| II | +3% de ouro nas lutas |
| III | +6% de XP de guilda dos contratos |
| IV | +1,5 ponto percentual de chance de materiais na Caçada |
| V | +9% nas recompensas das Incursões |

Os bônus são os de um nível de Pesquisa multiplicado por 3: pequenos, de propósito, para a guerra ser prestígio e não o único caminho de poder. Os **nomes e a arte dos Territórios** precisam do Yuri (não vou inventar lugares do mundo).

- **Fim do mês:** a guilda 1ª colocada do Ranking de Domínio ganha o **Brasão da Conquista** (cosmético da guilda, a decidir) e **100 Diamantes para cada membro que atacou na última guerra do mês**. A confirmar.
- O ranking recomeça no mês seguinte.

## 8. Defesas contra abuso

- Quem sai da guilda durante a guerra **continua como defensor** (a ficha congelada fica) mas **perde os ataques** que não usou e não resgata o prêmio.
- Quem entra depois do pareamento não luta nem defende.
- O Líder não pode trocar o time depois de quarta 0h.
- Guilda que se **desfaz** na batalha: o adversário vence com 40 pontos (todos os defensores contam como vencidos) e não ganha Domínio (para não se comprar vitória fácil criando guilda).
- Conta suspensa ou com sanção: o defensor continua (ninguém ganha vitória grátis), mas ela não resgata prêmio.
- Pareamento só entre guildas **com atividade** (pelo menos 1 alistamento no mês passado, ou nova); sem isso, a guilda "fantasma" afundaria o ranking de quem cair com ela.
- Os números escondidos (ficha dos defensores) nunca vão para o navegador, só o que a Arena já mostra.

## 9. O que muda no código (esboço)

Não há agendador (`cron`) no projeto; tudo acontece **por demanda**, como o Chefe de guildas e a Arena:

- `src/rules/guerraDeGuilda.ts`: constantes, faixas, pontos, calendário (alistamento, batalha, resultado) e as funções puras de pareamento e pontuação.
- `src/server/guerraDeGuilda.ts`: alistar, ver a guerra, atacar, resgatar, e o Ranking de Domínio.
- **Pareamento:** a primeira pessoa que abrir a tela depois de quarta 0h dispara, numa transação com um documento-trava por semana (`guerras/{semana}`), o pareamento de todas as guildas alistadas. Nenhuma guilda é lida duas vezes.
- **Ficha congelada:** `guerras/{semana}/combatentes/{uid}` (uma por alistado, até 20 por guilda, para não estourar o limite de 1 MB do Firestore).
- **Luta:** `resolverCombatePvp` (o mesmo da Arena), com replay guardado como na Arena.
- **Resultado e prêmios:** calculados na primeira leitura depois de segunda 0h e entregues pelo Correio, com o resgate idempotente.
- **Territórios:** `dominio/{mes}` com os pontos por guilda; o bônus entra em `bonusDeGuilda` ao lado da Pesquisa (já aplicado a todos os membros).
- **Painel do Mestre:** ligar ou desligar a guerra, ajustar os números e ver os pareamentos.
- **Custo no Firestore:** cerca de 8 leituras por ataque (ficha do atacante, do defensor, documento da guerra e da guilda), 40 ataques por guilda por guerra no máximo; o pareamento é a única operação pesada, e roda uma vez por semana.

### Fases

1. **F1 regras e testes** (calendário, pareamento, pontuação, faixas, prêmios).
2. **F2 servidor** (alistar, pareamento, ficha congelada, atacar, resgatar).
3. **F3 tela** "Sala de Guerra" dentro da guilda (alistamento, placar, lista de adversários, replay, prêmios), com prévia e prints.
4. **F4 Territórios e Ranking de Domínio** (mapa com 5 bandeiras).
5. **F5 painel do Mestre, balanceamento por simulação e documento final.**

### Artes (para o Yuri decidir quem faz)

- O **mapa dos 5 Territórios** (uma imagem, com 5 pontos clicáveis) e **5 ícones** de Território.
- O **Brasão da Conquista** (cosmético mensal).
- Um **ícone de guerra** para o botão da guilda.
- Eu faço os ícones provisórios por código, como fiz com os do Labirinto e dos Amigos.

## 10. Perguntas para o Yuri

1. **Formato:** a guerra assíncrona de 20 contra 20, com ficha congelada, é o que você imaginava para "Guerras de guilda"? Ou prefere algo ao vivo, ou uma guerra contra **chefe de território**, em vez de guilda contra guilda?
2. **Alistamento:** 5 a 20 membros, escolhidos pelo Líder e Oficiais. Ou todos os membros lutam?
3. **Ataques:** 3 por membro, sem compra de extras. Concorda?
4. **Calendário:** alistar seg-ter, lutar qua-dom, resultado na segunda. Serve?
5. **Pareamento por poder**, com a **Guarnição** para a guilda que sobra. Concorda?
6. **Prêmios:** a escala (6.000 de ouro, 2.500 de XP de guilda, 2 baús Épicos na vitória) está boa? Mais ou menos generosa que o Chefe de guildas?
7. **Territórios:** 5, com os bônus pequenos acima e o top 5 mensal? Quer outros nomes e bônus? Quais são os lugares do mundo que devem virar Territórios?
8. **Brasão** e **Diamantes** do campeão do mês: concorda, e a arte do Brasão?
9. O nível **7 (Sede e especialização)** e os níveis **6 e 8** (hoje vazios) entram depois, em outra proposta.
