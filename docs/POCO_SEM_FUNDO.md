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
| Dificuldade | +6% de vida e ataque por inimigo morto (a simular por classe antes de fixar) |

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
