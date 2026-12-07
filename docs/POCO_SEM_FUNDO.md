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
2. **Runa repetida:** junta cópias e sobe de raridade, ou vira Pó? (proposta: junta cópias)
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
| D5 | Tela do modo no kit da Forja (com print) e prévia `/previa/poco` |
| D6 | Runas no motor (gancho) com golden master, e Poder das runas |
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
(+20%, +30% ou +40% de dano daquele elemento) e **outro elemento de ônus** (−30%, −40% ou −50%). Os dois são sempre elementos
diferentes. Para o motor, o bônus é uma fraqueza a mais do monstro naquele elemento e o ônus é uma resistência a mais, usando os
modificadores elementais que já existem: **o motor de combate não muda** (o golden master continua verde).

**Só pesa quem bate com o elemento.** Um golpe sem elemento não é afetado. Quem tem arma, gema ou afinidade do elemento do bônus
ganha, e quem depende do elemento do ônus perde.

### Simulação de 14 dias seguidos (mediana de inimigos derrotados)

| Equipamento | Pior dia | Melhor dia | Variação típica |
| --- | --- | --- | --- |
| Divino + gemas | 23 (Profeta, ônus de −50% Sagrado) | 30 (Cavaleiro e Feiticeiro) | ±10% |
| Mítico sem gemas | 7 (Profeta, ônus de −50% Sagrado) | 22 (Samurai, bônus Terra) | grande |

- No fim de jogo o dia muda pouco o resultado (23 a 30), então o **ranking não vira loteria**.
- No Mítico o dia pesa muito: a arma do conjunto é de um elemento só, e o ônus de −50% nesse elemento derruba o Profeta de 16 para 7.
  Isso **é** o efeito que o Yuri pediu (mudar a build a cada dia), mas quem só tem uma arma de um elemento fica refém do sorteio.
- Para suavizar sem tirar a graça: ônus no máximo −40% (proposta), ou deixar o ônus afetar só o dano **do elemento da arma**
  pela metade. A decidir.
