# Poço sem Fundo (modo 2 do Grau II)

Desenhado pelo Yuri em 06/12/2026. **Decidido pelo Yuri** está marcado como tal; o resto é **proposta, a confirmar**.
Esta versão **substitui** o Poço de "3 lutas por nível com N rodadas" de `GRAU_2_MODOS_E_MECANICAS.md` (modo 2) e a forma de
conseguir Runas da seção 5 daquele documento.

## 1. A corrida (decidido pelo Yuri)

- **Um modo só, infinito**, igual para todos os jogadores no dia.
- **Bônus e ônus do dia** sorteados por semente da data de Brasília, por exemplo "+30% de dano elétrico, −40% de dano sombrio".
  Mudam à 0h (Brasília).
- Os inimigos vêm um de cada vez, **sem limite de quantidade**. Cada inimigo derrotado deixa o próximo **mais difícil**.
- **Cartas:** ao matar um inimigo aparecem **3 cartas** sorteadas entre as **12** do modo (+30% de dano, +30% de chance crítica
  etc.). O jogador escolhe 1. O limite é de **15 cartas** por corrida, e os bônus se acumulam.
- **Limite de rodadas:** cerca de **60 rodadas para a corrida inteira** (todas as lutas gastam do mesmo orçamento).
- **Tentativas ilimitadas**; vale a melhor corrida do dia.
- **Ranking único, para todos** (não é por classe). A pontuação é o número de inimigos derrotados.

## 2. Propostas, a confirmar

| Ponto | Proposta |
| --- | --- |
| Desempate | menos rodadas gastas; depois, quem chegou primeiro |
| Vida entre lutas | passa de um inimigo para o outro, sem cura grátis (cartas de cura ganham valor) |
| Cartas repetidas | pode repetir a mesma carta e ela acumula; a redução de dano segue o teto de 80% |
| Oferta de cartas | fixada por semente (data, jogador, nº do inimigo): sair e voltar não troca as 3 cartas |
| Inimigos | do bestiário, em ordem fixa por semente do dia, para todos enfrentarem os mesmos |
| Dificuldade | +8% de vida e ataque por inimigo morto, começando em 0,8 da escala do Labirinto (ver a simulação, seção 7) |

### As 12 cartas (proposta)

| Carta | Efeito |
| --- | --- |
| Fúria | +30% de dano |
| Olho de Águia | +30% de chance crítica |
| Golpe Letal | +40% de dano crítico |
| Perfuração | ignora 15% da defesa |
| Vitalidade | +25% de HP máximo |
| Couraça | −15% de dano recebido |
| Sede | cura 5% do dano causado |
| Escudo Vivo | Sobreescudo de 10% do HP a cada inimigo morto |
| Eco Elemental | +30% de dano do elemento favorecido no dia |
| Pressa | +10% de Agilidade |
| Fôlego | +4 rodadas no orçamento |
| Segunda Chance | revive 1 vez com 30% do HP |

## 3. Recompensa por ranking (tabela decidida pelo Yuri)

Entregue **todo dia à 0h de Brasília**, em caixas de runa. Os sorteios de uma caixa são de **runas diferentes**.
A raridade vai de Comum a Divino (`comum, raro, muito raro, épico, lendário, mítico, divino`, as mesmas das gemas).
A porcentagem entre parênteses é a chance da raridade mais alta da faixa.

| Posição | Sorteios | Raridades |
| --- | --- | --- |
| 1º | 4 | Lendário a Divino (2% Divino) |
| 2º | 3 | Épico a Divino (1% Divino) |
| 3º | 2 | Épico a Divino (0,9% Divino) |
| 4º–10º | 2 | Muito raro a Mítico (3% Mítico) |
| 11º–50º | 4 | Raro a Lendário (3% Lendário) |
| 51º–100º | 3 | Comum a Épico (7% Épico) |
| Quem participou | 2 | Comum a Muito raro (17% Muito raro) |

### Chance de cada raridade dentro da faixa (proposta; só a mais alta é do Yuri)

| Faixa | Comum | Raro | M. raro | Épico | Lendário | Mítico | Divino |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1º | | | | | 70% | 28% | **2%** |
| 2º | | | | 60% | 30% | 9% | **1%** |
| 3º | | | | 65,1% | 27% | 7% | **0,9%** |
| 4º–10º | | | 55% | 30% | 12% | **3%** | |
| 11º–50º | | 55% | 30% | 12% | **3%** | | |
| 51º–100º | 45% | 30% | 18% | **7%** | | | |
| Participou | 50% | 33% | **17%** | | | | |

**Ponto a conferir:** 11º–50º ganha 4 sorteios e 51º–100º ganha 3, mais que o 2º (3) e o 3º (2). Está como o Yuri mandou; a
qualidade compensa a quantidade, mas vale confirmar que é essa a intenção.

## 4. Runas (decidido pelo Yuri em 06/12/2026)

- Cada **habilidade** (Ataque Básico, Especial e Ultimate) tem **2 runas diferentes**, **para a classe e para cada subclasse**.
  Isso dá 6 runas por classe (36 no total) e 6 por subclasse (72), **108 runas**.
- O sorteio só dá runas **da classe do personagem** (a confirmar: e da subclasse dele).
- Cada runa tem **raridade** (Comum a Divino); quanto mais alta, maiores os números do efeito.
- As 24 runas gerais por espaço da seção 5 de `GRAU_2_MODOS_E_MECANICAS.md` viram **banco de ideias** para escrever as 108.
- **Texto e nome das 108 runas são do Yuri.** Preciso de uma tabela de valor por raridade (como a dos bônus de gema).

## 5. O que ainda falta decidir

1. A runa de subclasse sai só para quem **já escolheu** a subclasse? (proposta: sim)
2. ~~**Runa repetida**~~ **decidido pelo Yuri (07/12/2026): a repetida continua no inventário**, para trocas entre jogadores e outros usos. Cada cópia guarda a sua raridade.
3. Quantas runas por espaço o jogador **equipa** (proposta: 1 por espaço, as 3 ao mesmo tempo)
4. As 108 runas: quem escreve os efeitos? (proposta: o Claude propõe por arquétipo, o Yuri aprova)
5. Risco de equilíbrio do ranking único: uma classe pode dominar o topo. A simulação por classe mede isso antes de abrir.

## 6. Ordem de construção (proposta)

| Lote | Entrega |
| --- | --- |
| D1 | Regras como dados e funções puras: modificadores do dia, 12 cartas, curva de dificuldade, testes |
| D2 | Estado da corrida no servidor (transação, oferta de cartas por semente) |
| D3 | Ranking do dia e fechamento à 0h de Brasília, com a caixa de runas |
| D4 | Runas com raridade: dados, sorteio sem repetir na caixa, equipar |
| D5 | **Feito (07/12/2026):** tela do Poço no kit da Forja, com prévia `/previa/poco` (seção 12) |
| D6 | **Feito (08/12/2026):** runas no motor (gancho), golden master sem mudança, e Poder das runas (seção 13) |
| Antes | Simulação por classe (`pocoSimulacao.ts`) para fixar rodadas, dificuldade e cartas |

## 7. Simulação por classe (07/12/2026, proposta a confirmar)

Código em `src/game/poco.ts` e `src/game/pocoSimulacao.ts`. Cada corrida usa monstros 10★ a 12★ do bestiário (a mesma
escala do Labirinto), uma carta de 3 a cada morte, vida que passa de uma luta para a outra e as 60 rodadas na corrida inteira.
Estratégias de carta: **ofensiva**, **defensiva** e **aleatória**. Equipamento de nível 60: conjunto **Mítico 10★ sem gemas**
(jogador médio) e **Divino 12★ com 11 gemas Divinas na média** (fim de jogo). 20 a 30 corridas por linha; números = inimigos
derrotados. Ainda **sem** o bônus e o ônus do dia (que vêm no lote D1/D2).

### Resultado com a primeira proposta (+6% por inimigo, começando em 1,2)

| Classe | Mítico, sem gemas (mediana) | Divino + gemas, ofensiva (mediana) | Divino + gemas, defensiva |
| --- | --- | --- | --- |
| Bárbaro | 2 | 27 | 25 |
| Cavaleiro | 5 | 28 | 14 |
| Feiticeiro | 2 | 28 | 28 |
| Bandido | 2 | 26 | 26 |
| Profeta | 4 | 25 | 28 |
| Samurai | 2 | 25 | 24 |

### O que a simulação mostra

1. **Ranking único é viável.** No fim de jogo as 6 classes ficam entre 25 e 28 inimigos (mediana), sem uma classe dominando.
2. **As 60 rodadas quase não limitam.** Com equipamento Divino cada luta dura só **1,1 a 1,4 rodada** (2 a 3 no Cavaleiro). A
   corrida acaba por **derrota** (a vida acaba), não por rodadas. Só o **Cavaleiro** esbarra no orçamento (5% a 80% das corridas,
   conforme o orçamento e a carta). O orçamento só "morde" a partir de ~40 rodadas, e aí pune o Cavaleiro.
3. **O Mítico sem gemas quase não joga.** Com +6% e início em 1,2, a mediana é de **2 a 5** inimigos. Como o ranking dá
   prêmio a quem só participa, o modo precisa deixar o jogador médio passar de uns 10 inimigos.
4. **A carta decide pouco no fim de jogo, muito no meio.** Ofensiva ≥ aleatória, mas a diferença é pequena com Divino; a defensiva
   só ajuda o Cavaleiro quando o orçamento não aperta.

### Varredura (inimigos derrotados, mediana; Divino + gemas, ofensiva)

| Crescimento | Início | Orçamento | Mítico (6 classes) | Divino (6 classes) | Fim por rodadas (Cavaleiro) |
| --- | --- | --- | --- | --- | --- |
| +6% | 1,2 | 60 | 2 a 6 | 25 a 28 | 55% |
| +10% | 1,2 | 60 | 2 a 4 | 12 a 20 | 5% |
| +15% | 1,2 | 60 | 2 a 3 | 8 a 12 | 0% |
| **+8%** | **0,8** | **60** | **10 a 16** | **25 a 28** | **5%** |
| +8% | 0,8 | 40 | 10 a 16 | 23 a 28 | 80% (Div.), 55% (Mít.) |
| +10% | 0,8 | 40 | 7 a 12 | 21 a 23 | 60% |
| +10% | 0,6 | 40 | 15 a 17 | 24 a 25 | 70% |

### Recomendação (proposta, a confirmar)

- **+8% por inimigo, começando em 0,8, orçamento de 60** (já aplicado em `src/rules/poco.ts`): o Mítico sem gemas chega a
  10 a 16 inimigos, o Divino a 25 a 28 e as classes ficam parecidas.
- **Com 60 rodadas o modo mede sobrevivência, não velocidade.** Para a velocidade pesar, o orçamento precisa cair para ~40, mas
  aí o **Cavaleiro** perde (80% das corridas dele acabam por rodadas). Duas saídas: manter 60, ou 40 com uma regra a favor do
  Cavaleiro (por exemplo +1 rodada por inimigo derrotado, ou cartas de Fôlego mais comuns).
- **Fôlego e Segunda Chance** valem pouco no fim de jogo e muito no meio; vale testar quando o bônus do dia entrar.
- Os resultados mudam quando entrarem o **bônus e o ônus do dia** (elemento favorecido e elemento prejudicado): a simulação
  será refeita com o sorteio dos 7 dias da semana.

## 8. Bônus e ônus do dia (lote D1, 07/12/2026, proposta a confirmar)

**Como funciona (já no código, `src/game/poco.ts`):** o dia de Brasília (`AAAA-MM-DD`) é a semente. Sorteia **um elemento de bônus**
(+20%, +30% ou +40% de dano daquele elemento) e **outro elemento de ônus** (−20%, −30% ou −40%; teto de −40% decidido pelo Yuri em 07/12/2026). Os dois são sempre elementos
diferentes. Para o motor, o bônus é uma fraqueza a mais do monstro naquele elemento e o ônus é uma resistência a mais, usando os
modificadores elementais que já existem: **o motor de combate não muda** (o golden master continua verde).

**Só pesa quem bate com o elemento.** Um golpe sem elemento não é afetado. Quem tem arma, gema ou afinidade do elemento do bônus
ganha, e quem depende do elemento do ônus perde.

### Simulação de 14 dias seguidos (mediana de inimigos derrotados; ônus de até −40%)

| Equipamento | Pior dia | Melhor dia |
| --- | --- | --- |
| Divino + gemas | 25 (Bandido) | 30 |
| Mítico sem gemas | 8 (Profeta, ônus de −40% Sagrado) | 22 (bônus Terra) |

- No fim de jogo o dia muda pouco o resultado (25 a 30), então o **ranking não vira loteria**.
- No Mítico o dia ainda pesa, porque a arma do conjunto tem um elemento só, mas o pior dia subiu de 7 para 8 com o teto de −40%.
  É o efeito que o Yuri pediu (a build muda a cada dia).

## 9. A corrida no servidor (lote D2, 07/12/2026)

**Já no código:** `src/game/poco.ts` (máquina de estados pura), `src/server/poco.ts` (transações) e as rotas `GET /api/poco`,
`POST /api/poco/iniciar` e `POST /api/poco/agir`. Abre no Grau II, nível 31, e tem o interruptor `poco` no painel do Dono.

- **Fluxo.** `lutar` (o servidor escolhe o inimigo do dia e resolve a luta) → se vencer, vem a oferta de 3 cartas → `carta` (escolhe
  1) → `lutar` de novo. `desistir` acaba a corrida. O cliente nunca manda semente nem resultado.
- **Inimigos e ofertas são do dia, iguais para todos.** O inimigo número N e as 3 cartas depois dele saem da semente do dia, então
  recomeçar a corrida ou sair e voltar **não troca** as cartas. Só a semente do golpe (críticos, status) muda a cada luta.
- **HP passa de uma luta para a outra** sem cura grátis. **Vitalidade** cura o que aumenta no HP máximo.
- **Segunda Chance** revive uma vez com 30% do HP. **Fôlego** soma 4 rodadas ao orçamento. Uma luta que estoura o orçamento **não
  conta** (a corrida acaba ali).
- **Tentativas ilimitadas.** O registro guarda o **melhor do dia** (mais inimigos; empate, menos rodadas; empate, quem chegou
  primeiro) e quantas corridas foram feitas. Zera à 0h de Brasília. A corrida que atravessa a meia-noite termina com o dia em que
  começou e só pontua nesse dia.
- **Cartas no motor.** Entram pelos ganchos que o motor já tem (dano crítico, penetração, redução de dano, roubo de vida, dano
  elemental) e por ajustes diretos no combatente (dano, crítico, HP, Agilidade, Sobreescudo). **O motor de combate não mudou.**

### A simulação agora usa a mesma máquina do servidor

Refeita com `passoDoPoco` (cada corrida cai num dos 28 dias de dezembro, com o bônus e o ônus daquele dia). Mediana de inimigos
derrotados, 56 corridas por linha, estratégia de carta ofensiva:

| Classe | Mítico, sem gemas | Divino + gemas |
| --- | --- | --- |
| Bárbaro | 16 | 27 |
| Cavaleiro | 15 | 28 |
| Feiticeiro | 9 | 27 |
| Bandido | 9 | 26 |
| Profeta | 13 | 25 |
| Samurai | 10 | 25 |

- No fim de jogo as 6 classes ficam entre 25 e 28 (ranking único segue viável).
- A estratégia **defensiva** (Couraça, Vitalidade, Sede primeiro) rende o mesmo no Divino para quase todas as classes, mas **estoura
  as 60 rodadas** em 50% a 100% das corridas: lutar devagar custa orçamento. Para o **Cavaleiro**, que já luta devagar, a defensiva
  é pior (16) e ele só vai bem com cartas de dano (28). Isso dá escolha real de carta.

### O que falta (próximos lotes)

| Lote | Entrega |
| --- | --- |
| D3 | **Feito (07/12/2026):** ranking do dia, fechamento à 0h de Brasília e as caixas de runa por posição (seção 11) |
| D4 | **Feito (07/12/2026):** as 108 runas com raridade, equipar e a tela de Runas (seção 10). Nomes e textos provisórios, a aprovar |
| D6 | **Feito (08/12/2026):** runas no motor e Poder das runas (seção 13) |

## 10. As 108 runas e a tela de Runas (lote D4, 07/12/2026, proposta a confirmar)

**Dados** (`src/rules/runas.ts`): 24 efeitos (8 por espaço), cada um com 7 valores, um por raridade (Comum a Divino). Cada dono
(6 classes + 12 subclasses) usa 2 efeitos por espaço: 18 × 3 × 2 = **108 runas**, id `<dono>:<espaco>:<efeito>`. Nomes e textos
são **provisórios**; os efeitos e números por raridade são proposta do Claude.

**Equipar** (`src/server/runas.ts`, rotas `/api/runas/equipar` e `/api/runas/desequipar`): exige Grau II, nível 31, runa possuída e
dono igual à classe ou à subclasse atual. 1 runa por espaço; equipar outra troca a antiga. Tudo em transação.

**Inventário:** `possuidas` guarda **quantas cópias** de cada raridade o jogador tem (`{ raro: 2, epico: 1 }`); a runa repetida **fica**,
como o Yuri decidiu em 07/12/2026. A equipada é `{ id, raridade }` e continua contando no inventário. Equipar sem dizer a raridade
usa a melhor cópia. O formato antigo (id → raridade) ainda é lido.

**Tela:** item "Runas" no menu do Desenvolvimento (nível 31), com 3 espaços equipados, abas Ataque / Especial / Ultimate, pop-up
com o efeito em todas as raridades. Prévia: `/previa/runas?estado=vazio|meio|cheio&aba=...&runa=<id>`.

**No combate:** desde o lote D6 (08/12/2026), ver a seção 13.

## 11. Ranking do dia e caixas de runa (lote D3, 07/12/2026)

**Ranking único** (todas as classes), por dia de Brasília. Vale a **melhor corrida do dia**: mais inimigos derrotados; empate, menos
rodadas gastas; empate total divide a posição. Só entra quem derrotou **pelo menos 1 inimigo** (quem desistiu na porta fica só na
participação). O melhor de cada jogador fica em `pocoDoDia/{dia}/jogadores/{uid}` (o limite silencioso, em `ocultos`, fora do ranking).
A posição é "quantos têm mais pontos + 1", como no Chefe Mundial. A tela recebe o top 10, a posição do jogador, a hora que o dia fecha
(0h de Brasília) e a tabela de faixas (`classificacao` em `GET /api/poco`).

**Fechamento sem cron.** Como no Chefe Mundial, o dia fecha "na primeira visita": ao abrir o Poço ou o Correio, o servidor manda a caixa
dos dias que já passaram (`mandarCaixasDoPoco`). Quem entrou no Poço no dia (marcado ao iniciar a corrida) recebe a caixa da faixa; do
101º em diante, ou sem ter entrado no ranking, vale a de participação. Cada dia é entregue **uma vez** (`pocoDias[].enviada`).

**A caixa** vem no Correio como presente `runas`: runas **diferentes**, só da **classe** do jogador e, se ele já escolheu, da
**subclasse** (no momento da entrega). O sorteio usa a semente `poco:<dia>:<uid>`, então o mesmo dia dá sempre a mesma caixa. Resgatar
põe as cópias no inventário (a repetida também).

| Faixa | Sorteios | Chances (proposta; a mais alta é do Yuri) |
| --- | --- | --- |
| 1º | 4 | Lendário 70%, Mítico 28%, **Divino 2%** |
| 2º | 3 | Épico 60%, Lendário 30%, Mítico 9%, **Divino 1%** |
| 3º | 2 | Épico 65,1%, Lendário 27%, Mítico 7%, **Divino 0,9%** |
| 4º–10º | 2 | Muito raro 55%, Épico 30%, Lendário 12%, **Mítico 3%** |
| 11º–50º | 4 | Raro 55%, Muito raro 30%, Épico 12%, **Lendário 3%** |
| 51º–100º | 3 | Comum 45%, Raro 30%, Muito raro 18%, **Épico 7%** |
| Participação | 2 | Comum 50%, Raro 33%, **Muito raro 17%** |

**Pontos a conferir:** (1) com poucos jogadores no dia, quem fica em 1º leva a caixa de 4 Lendário+ com qualquer pontuação (o mínimo de
1 inimigo evita só o caso de zero); (2) uma classe com 6 runas (12 com subclasse) esgota o sorteio de runas **diferentes** se a caixa tiver
mais sorteios que isso, o que não acontece com a tabela atual.

### O que falta (próximos lotes)

| Lote | Entrega |
| --- | --- |
| D6 | **Feito (08/12/2026):** runas no motor e Poder das runas (seção 13) |

## 12. A tela do Poço (lote D5, 07/12/2026)

**Onde fica:** página `/poco`, 9ª provação do livro das Provações (nível 31; a 3ª abertura do livro). Há um capítulo novo no tutorial.

**Visual:** kit da Forja (painéis, botões e pop-ups de cristal e ouro; texto em pixel). Os elementos do bônus e do ônus usam os ícones de elemento do jogo.

**Telas (todas num só scroll):**
1. **Hoje no Poço:** bônus e ônus elementais do dia (ex.: +30% de dano Terra, −30% de dano Sombrio) e a contagem para o fechamento (0h de Brasília, pelo relógio do servidor).
2. **Sem corrida / fim:** o melhor de hoje, as corridas feitas, "Descer ao Poço" (ou "Nova corrida"); no fim, o motivo (caiu, rodadas acabaram, desistiu) e o resultado.
3. **Corrida:** "Inimigo N", derrotados, barra de vida, rodadas usadas do orçamento (60 + 4 por Fôlego), o próximo inimigo, **Lutar** e **Desistir**. Ao lutar, toca a animação de combate de sempre.
4. **Carta:** as 3 ofertadas, para escolher uma; as cartas já escolhidas ficam agrupadas ("Fúria ×2") com o contador /15.
5. **Ranking do dia:** top 10, a linha do jogador marcada e a posição dele. O botão "Ver as caixas por posição" abre a tabela de caixas, com a faixa do jogador marcada.

**Prévia:** `/previa/poco?estado=inicio|luta|carta|fim[&caixas=1][&cartas=0-7]`.

### Arte final do Yuri (07/12/2026)

Instalada a partir do `poco_sem_fundo.zip`: **cartão do livro** (384 x 216, `src/assets/images/provacoes/livro/carta-poco.webp`); **mapa das lutas**
(vídeo de 4 s, 720 x 1080 = a grade de 360 x 540 em dobro, AV1 + H.264 + capa, em `public/videos/poco` e `public/images/poco`, usado pelo
`CombateCacada` via `MAPA_DO_POCO`); **fundo da tela** (vídeo de 480 x 720, atrás do painel, com um véu escuro para o texto continuar legível);
**pódio** (acima do ranking, com os nomes do 2º, 1º e 3º) e **medalhas** de ouro, prata e bronze nas três primeiras linhas.
Código em `src/assets/mapasDoPoco.ts`. 
**Arte provisória do Claude, por código (07/12/2026; fontes `scripts/arte/poco.px.js` e `poco-efeitos.px.js`, instalador `instalar-poco.py`):**
os 12 ícones das cartas (24 x 24, na tela do Poço), a caixa de runa fechada e aberta (32 x 32, na tabela de caixas), os 24 ícones dos efeitos
de runa (16 x 16, no canto da pedra) e as 7 molduras de raridade (32 x 32, por cima da pedra; no lugar do aro em CSS). Tudo provisório até o Yuri mandar a final.
O efeito visual das runas no combate está feito (seção 13).

### O fluxo da tela (07/12/2026, corrigido a pedido do Yuri: "olhe como os outros modos já são feitos")

1. **Saguão** (ao entrar pelas Provações): o **fundo animado do Yuri** (`fundo_tela_poco`), o voltar, o título, o painel **Hoje no Poço** (bônus e ônus do dia e o fechamento),
   o botão **Ranking do dia** (pop-up com o pódio, as medalhas, a sua posição e "Ver as caixas por posição"), o melhor de hoje e o botão **Entrar no Poço**
   ("Continuar a descida" se já houver corrida hoje). No fim de uma corrida, o resultado aparece no saguão.
2. **Entrar no Poço** começa a corrida e **a luta já começa** (a animação de combate de sempre, no **mapa do Poço**; a abertura "A Batalha começa" só no 1º inimigo).
3. Depois de cada vitória: a **escolha da carta** sobre a arena (vida, rodadas, cartas em ícones, as 3 opções, Desistir). Escolheu, **a próxima luta começa sozinha**.
   Com a mão cheia (15 cartas), vai direto para a próxima luta.
4. Caiu, acabaram as rodadas ou desistiu: volta ao saguão com o resultado.

Prévia: `/previa/poco?estado=inicio|luta|carta|fim[&placar=1][&caixas=1]` e o combate no mapa do Poço em `/previa/luta?monstro=gravoskar&mapa=poco`.

## 13. As runas no combate e no Poder (lote D6, 08/12/2026, proposta a confirmar)

**Como entram.** As runas equipadas viram entradas do motor `runa:<efeito>` com o valor da raridade (`src/game/runasPersonagem.ts`), somadas
às da Árvore dos Caminhos na ficha do personagem. **Só valem as runas da classe e da subclasse atual**: quem troca de subclasse continua
com a runa antiga equipada, mas ela fica parada até voltar. A **Ritmo** (+% de Agilidade) entra como o bônus de gema de Agilidade, então
aparece nos atributos e no Poder como qualquer Agilidade.

**O que cada uma faz no motor** (`src/game/combate/runasCombate.ts`; ligado em `src/game/combat.ts`). A runa só age na habilidade da classe
do seu espaço: o ataque básico, a Especial ou a Ultimate (uma habilidade de subclasse que toma o lugar do ataque não dispara runa).

| Espaço | Runa | No combate |
| --- | --- | --- |
| Básico | Sede | Cura v% do dano causado (como roubo de vida); −8% de dano no básico |
| Básico | Ímpeto | +v% de dano por golpe seguido sem ser atingido, até 5 (zera quando o herói sofre dano) |
| Básico | Perfurante | Ignora v% da defesa do alvo; −5% de dano |
| Básico | Elemental | +v% de dano e −10% (soma: v − 10). **Simplificação:** ainda não há escolha de elemento; o golpe não muda de elemento |
| Básico | Contágio | v% de chance de Sangramento, Veneno ou Queimadura (sorteado entre os 3) |
| Básico | Escudo | A cada 4º básico da luta, Sobreescudo de v% do HP máximo (respeita o teto de Sobreescudo) |
| Básico | Executor | +v% de dano com o alvo abaixo de 30%; −5% com o alvo acima de 70% |
| Básico | Ritmo | +v% de Agilidade (na ficha) |
| Especial | Gatilho Curto | A Especial dispara no 2º ataque; −v% de dano dela |
| Especial | Gatilho Longo | A Especial dispara no 4º ataque; +v% de dano dela |
| Especial | Eco | Um golpe a mais com v% do dano da Especial |
| Especial | Corte Profundo | v% de chance de Sangramento |
| Especial | Barreira | Sobreescudo de v% do HP máximo |
| Especial | Purga | v% de chance de tirar 1 debuff do herói (Enfraquecimento, Cicatrização...). **Ainda não** tira Veneno, Queimadura e Sangramento |
| Especial | Fenda | Ignora v% da defesa do alvo; −10% de dano da Especial |
| Especial | Reverberação | v% de chance de adiantar em 1 o contador da Ultimate (nunca a ponto de pular o disparo) |
| Ultimate | Gatilho Curto | A Ultimate dispara no 6º ataque; −v% de dano dela |
| Ultimate | Gatilho Longo | A Ultimate dispara um ataque depois (8º); +v% de dano dela |
| Ultimate | Renascimento | Cura v% do HP máximo (a Cicatrização reduz) |
| Ultimate | Quebra-escudo | Tira 50% do Sobreescudo do alvo antes do golpe; +v% de dano se ele tinha Sobreescudo |
| Ultimate | Grito | Enfraquecimento de v% no alvo por 3 rodadas (não troca um mais forte) |
| Ultimate | Última Vontade | +v% de dano com o HP do herói abaixo de 30% |
| Ultimate | Aniquilar | +v% de dano; o herói perde 8% de defesa por 2 rodadas |
| Ultimate | Tempestade | +v% de dano. **Simplificação:** entra como dano a mais, não como dano do elemento à parte |

O dano das runas entra no **mesmo grupo das gemas** (depois da fraqueza do corpo e antes da defesa). Os gatilhos curto e longo valem para as
6 classes (a Ira do Bárbaro ganhou o limiar ajustável, como as outras Ultimates já tinham pela Árvore). As chances usam o sorteio do ataque
(índices 90 a 94), então a mesma luta dá sempre o mesmo resultado.

**Golden master:** não mudou. Nenhum combatente do golden master tem runa, e sem runa o combate é idêntico (há teste para isso).

**Poder:** cada runa equipada soma pela raridade: Comum 4, Raro 6, Muito raro 8, Épico 10, Lendário 13, Mítico 16, **Divino 20** (o mesmo da
Pedra angular da Árvore). A Ritmo não soma aqui, porque a Agilidade dela já conta como atributo. Parte "Runas de Habilidade" do Poder
(`poderDasRunas` em `src/game/poderDosBonus.ts`; pesos em `src/rules/poderTotal.ts`).

**Testes:** `src/game/combate/__tests__/runasCombate.test.ts` (funções puras, personagem → motor, Poder e o motor de verdade: gatilhos da
Especial e da Ultimate, Aniquilar, Sede e Barreira).

**Decisões em aberto para o Yuri:** (1) a escolha de elemento da Elemental e da Tempestade (precisa de tela); (2) se a Purga também tira os
status de dano contínuo; (4) se o Ímpeto conta "sem ser atingido" (como está) ou "sem errar".

### O efeito visual no combate (08/12/2026)

Cada ataque do herói traz no registro as runas que agiram (`runasAcionadas`, ids de efeito): as que somaram ou tiraram dano ou defesa do alvo
na hora (só as que cumpriram a condição), e as que dispararam por sorteio ou contagem (Contágio, Corte Profundo, Escudo, Barreira, Purga,
Reverberação, Renascimento, Grito, Eco). Na luta, um **selo dourado** com o ícone e o nome da runa sobe sobre o herói, um depois do outro (até 3 por ataque),
na velocidade da luta (câmera lenta e 2x). Só aparece para quem tem runa equipada. Código: `AvisoDeRunas` em `src/components/cacada/EfeitosDeLuta.tsx`.
Prévia: `/previa/luta?monstro=gravoskar&mapa=poco&runas=1`. **Pesos do Poder das runas aprovados pelo Yuri (08/12/2026).**
