# Árvore dos Caminhos — o piloto do Cavaleiro

**Status:** a árvore do Cavaleiro foi **aprovada pelo Yuri em 05/12/2026**, com 2 pontos por nível (60 no total). Proposta original do Claude de 04/12/2026; os custos em itens e os valores ainda podem ser ajustados no teste. A estrutura vem do `GRAU_2_MODOS_E_MECANICAS.md` (seção 4); o uso dos itens do Labirinto foi descrito pelo Yuri em 04/12. Textos, nomes e números dos 81 nós do Cavaleiro são **rascunho** dele (aceito pelo Yuri). Nada disto está aberto ao jogo: só os dados e os testes de estrutura existem (`src/rules/arvoreDosCaminhos.ts`).

## 1. Como funciona

- Cada classe tem **3 Caminhos de 27 nós**, em **9 linhas de 3**. Por Caminho: 12 Menores, 7 Notáveis, 5 Modificadores de habilidade, 2 Escolhas (um OU outro) e 1 Pedra angular.
- **Pontos da Árvore:** **2 por nível de 31 a 60 (60 no total, decidido pelo Yuri em 05/12)**. Cada nó custa **1 ponto + itens do Labirinto**. Ninguém completa os 3 Caminhos (81 nós para 60 pontos): dá para fechar um Caminho (27) e boa parte de outro (33).
- **Abrir a linha:** a linha N abre depois de gastar 3 × (N − 1) pontos no Caminho (2ª: 3, 3ª: 6, … 9ª: 24). Com 60 pontos, chegar à Pedra angular de um Caminho (24 pontos antes dela) deixa 36 para o resto.
- **Moedas (decisão do Yuri):**
  - **Fragmento de Raízes** → Menores do começo (linhas 1 a 3);
  - **Núcleo de Raízes** → Notáveis (os que caem da Besta);
  - **Seiva Abissal** → Menores seguintes (linha 4 em diante);
  - **Âmago da Árvore Morta** → Modificadores, Escolhas e Pedra angular.
  A quantidade **cresce a cada nó daquela moeda aberto** no Caminho.
- **Efeitos:** os Menores, Notáveis e Escolhas reaproveitam os bônus de gema que o motor já aplica (Menor = ⅓ do pico do bônus; Notável = ⅔; cada opção da Escolha = ½). Os que mudam a luta (condicionais, Modificadores, Pedra angular) são **ganchos** novos no motor e só entram no combate um a um, com o golden master verde. Tudo soma no grupo da regra 1.2.2 (teto de 80% de redução).
- **Redistribuir (proposta):** 100 Diamantes, devolve todos os pontos e metade dos itens gastos.

## 2. Custos em itens (proposta)

| Moeda | Nós no Caminho | Custo do 1º, 2º, 3º… |
| --- | --- | --- |
| Fragmento de Raízes | 8 | 12, 15, 19, 23, 28, 33, 40, 46 (total 216) |
| Núcleo de Raízes | 7 | 2, 3, 3, 4, 5, 6, 7 (total 30) |
| Seiva Abissal | 4 | 60, 80, 100, 120 (total 360) |
| Âmago da Árvore Morta | 8 | 2, 2, 3, 3, 4, 5, 6, 7 (total 32) |

Com uma corrida por dia de um Divino completo (Normal ≈ 8 Fragmentos + 1 Núcleo; Infernal ≈ 20 Seivas + 0,7 Âmago), **um Caminho inteiro** leva ≈ 27 dias de Fragmento, 30 de Núcleo, 18 de Seiva e 46 de Âmago: o Âmago é o gargalo, de propósito (os melhores nós são raros). As corridas extras (3 por dia a 20 Diamantes) aceleram.

## 3. Os 81 nós

### Caminho do Estandarte

O Cavaleiro que lidera o ataque: Marca no alvo, golpes pesados e o Estandarte de Guerra.

| Linha | Nó | Tipo | Moeda | Efeito |
| --- | --- | --- | --- | --- |
| 1 | Punho Firme | Menor | Fragmento de Raízes | Força +1% |
| 1 | Golpe Pesado | Menor | Fragmento de Raízes | Dano físico +1,7% |
| 1 | Fôlego de Batalha | Menor | Fragmento de Raízes | Vigor +1% |
| 2 | Olho de Marcha | Menor | Fragmento de Raízes | Chance de crítico +1% |
| 2 | Peito de Ferro | Menor | Fragmento de Raízes | Vitalidade +1% |
| 2 | Lâmina Afiada | Menor | Fragmento de Raízes | Penetração de defesa +1,7% |
| 3 | Disciplina | Menor | Fragmento de Raízes | HP máximo +1,35% |
| 3 | Carga Constante | Menor | Fragmento de Raízes | Dano da Habilidade Especial +1,7% |
| 3 | Ímpeto do Estandarte | Notável | Núcleo de Raízes | Dano final +1,6% |
| 4 | Sede de Vanguarda | Notável | Núcleo de Raízes | Roubo de vida +1,05% |
| 4 | Estandarte Erguido | Menor | Seiva Abissal | Dano da Ultimate +1,7% |
| 4 | Marca Cruel | Notável | Núcleo de Raízes | Dano contra chefes +2,65% |
| 5 | Crítico Brutal | Menor | Seiva Abissal | Dano crítico +2,7% |
| 5 | Carga Incontida | Notável | Núcleo de Raízes | Chance de repetir o golpe com 50% do dano +2,65% |
| 5 | Veterano de Guerra | Notável | Núcleo de Raízes | +6% de dano enquanto o seu HP estiver acima de 70%. |
| 6 | Passo de Marcha | Menor | Seiva Abissal | Iniciativa +1 |
| 6 | Executor da Linha | Notável | Núcleo de Raízes | Dano em alvo com pouca vida (abaixo de 30%) +2,65% |
| 6 | Marca Duradoura | Modificador de habilidade | Âmago da Árvore Morta | As Marcas da Vanguarda acumulam até 6 no alvo, em vez de 5 (+3% de dano por Marca). |
| 7 | Primeiro Sangue | Notável | Núcleo de Raízes | +10% de dano nas 3 primeiras rodadas da luta. |
| 7 | Carga sem Defesa | Modificador de habilidade | Âmago da Árvore Morta | A Carga Esmagadora ignora mais 15% da defesa do alvo. |
| 7 | Estandarte Longo | Modificador de habilidade | Âmago da Árvore Morta | O Estandarte de Guerra dá a Força por +1 rodada. |
| 8 | Voto de Ataque | Escolha | Âmago da Árvore Morta | Dano final +1,2% **OU** Dano contra chefes +2% |
| 8 | Escudo de Companhia | Menor | Seiva Abissal | Redução de dano físico +1,7% |
| 8 | Voto de Ruptura | Escolha | Âmago da Árvore Morta | Penetração de defesa +2,5% **OU** Dano crítico +4% |
| 9 | Golpe de Misericórdia | Modificador de habilidade | Âmago da Árvore Morta | A Habilidade Especial causa +25% de dano em alvo abaixo de 30% de HP. |
| 9 | Estandarte Imortal | Pedra angular | Âmago da Árvore Morta | Ao cair abaixo de 30% de HP: +20% de dano e −10% de dano recebido por 3 rodadas (1× por luta). |
| 9 | Marca da Condenação | Modificador de habilidade | Âmago da Árvore Morta | O alvo Marcado recebe +8% de dano de todas as fontes. |

### Caminho do Escudo

O Cavaleiro que não cai: Sobreescudo, resistência e o Último Juramento.

| Linha | Nó | Tipo | Moeda | Efeito |
| --- | --- | --- | --- | --- |
| 1 | Pele de Ferro | Menor | Fragmento de Raízes | Redução de dano físico +1,7% |
| 1 | Véu Rúnico | Menor | Fragmento de Raízes | Redução de dano mágico +1,7% |
| 1 | Coração Firme | Menor | Fragmento de Raízes | Vitalidade +1% |
| 2 | Escudo Pesado | Menor | Fragmento de Raízes | Sobreescudo máximo +2% |
| 2 | Fôlego do Guardião | Menor | Fragmento de Raízes | Vigor +1% |
| 2 | Muralha Viva | Menor | Fragmento de Raízes | HP máximo +1,35% |
| 3 | Postura Sólida | Menor | Fragmento de Raízes | Sobreescudo no começo da luta +2% do HP |
| 3 | Mente Calma | Menor | Fragmento de Raízes | Resistência a status +2% |
| 3 | Cravado no Chão | Notável | Núcleo de Raízes | Chance de ignorar o primeiro golpe recebido +4% |
| 4 | Sob a Sombra do Escudo | Notável | Núcleo de Raízes | −8% de dano recebido enquanto houver Sobreescudo. |
| 4 | Cota de Malha | Menor | Seiva Abissal | Redução de dano de crítico +2,7% |
| 4 | Pele de Pedra | Notável | Núcleo de Raízes | Regeneração por rodada +0,55% do HP |
| 5 | Aço Temperado | Menor | Seiva Abissal | Resistência elemental (todos) +1,35% |
| 5 | Contragolpe | Notável | Núcleo de Raízes | Reflexo de dano +2,65% |
| 5 | Provação Sobrevivida | Notável | Núcleo de Raízes | Cura ao vencer a luta +2% do HP |
| 6 | Joelho Dobrado | Menor | Seiva Abissal | Cura recebida +2,7% |
| 6 | Barreira Reforçada | Notável | Núcleo de Raízes | Mitigação +1,35% |
| 6 | Postura Reflexiva | Modificador de habilidade | Âmago da Árvore Morta | A Postura do Guardião também reflete 10% do dano recebido. |
| 7 | Último Alento | Notável | Núcleo de Raízes | Abaixo de 30% de HP, recupera 4% do HP máximo por rodada. |
| 7 | Muralha Prolongada | Modificador de habilidade | Âmago da Árvore Morta | A Muralha Inabalável dura +1 rodada. |
| 7 | Golpe de Escudo Atordoante | Modificador de habilidade | Âmago da Árvore Morta | O Golpe de Escudo tem 15% de chance de enfraquecer o alvo por 2 rodadas (−10% do dano dele). |
| 8 | Juramento de Defesa | Escolha | Âmago da Árvore Morta | Cura recebida +4% **OU** Sobreescudo máximo +3% |
| 8 | Lições da Guerra | Menor | Seiva Abissal | XP ganho +1,35% |
| 8 | Juramento de Resistência | Escolha | Âmago da Árvore Morta | Redução de dano mágico +2,5% **OU** Resistência elemental (todos) +2% |
| 9 | Juramento Selado | Modificador de habilidade | Âmago da Árvore Morta | O Último Juramento também cura 10% do HP máximo. |
| 9 | Bastião Final | Pedra angular | Âmago da Árvore Morta | Ao cair abaixo de 30% de HP: −20% de dano recebido por 2 rodadas (1× por luta). |
| 9 | Escudo Eterno | Modificador de habilidade | Âmago da Árvore Morta | O Sobreescudo se regenera 2% do máximo por rodada. |

### Caminho do Juramento

O Cavaleiro híbrido, de retaliação e apoio: devolve o que recebe e se fortalece com o Sobreescudo.

| Linha | Nó | Tipo | Moeda | Efeito |
| --- | --- | --- | --- | --- |
| 1 | Mão Firme | Menor | Fragmento de Raízes | Força +1% |
| 1 | Guarda Alta | Menor | Fragmento de Raízes | Redução de dano físico +1,7% |
| 1 | Vigília | Menor | Fragmento de Raízes | HP máximo +1,35% |
| 2 | Voto de Sangue | Menor | Fragmento de Raízes | Dano físico +1,7% |
| 2 | Voto de Ferro | Menor | Fragmento de Raízes | Sobreescudo máximo +2% |
| 2 | Voto de Paciência | Menor | Fragmento de Raízes | Cura recebida +2,7% |
| 3 | Escudeiro Fiel | Menor | Fragmento de Raízes | Resistência a status +2% |
| 3 | Olhar de Juiz | Menor | Fragmento de Raízes | Chance de aplicar status +1,35% |
| 3 | Retaliação | Notável | Núcleo de Raízes | Reflexo de dano +2,65% |
| 4 | Pacto de Guerra | Notável | Núcleo de Raízes | Dano final +1,6% |
| 4 | Voz do Estandarte | Menor | Seiva Abissal | Dano da Ultimate +1,7% |
| 4 | Sangue do Juramento | Notável | Núcleo de Raízes | Roubo de vida +1,05% |
| 5 | Marcha do Pacto | Menor | Seiva Abissal | Iniciativa +1 |
| 5 | Eco do Juramento | Notável | Núcleo de Raízes | Chance de repetir o golpe com 50% do dano +2,65% |
| 5 | Pele do Pacto | Notável | Núcleo de Raízes | Chance de ignorar o primeiro golpe recebido +4% |
| 6 | Selo de Resina | Menor | Seiva Abissal | Sobreescudo no começo da luta +2% do HP |
| 6 | Voto Quebrado | Notável | Núcleo de Raízes | Dano contra chefes +2,65% |
| 6 | Juramento Retaliador | Modificador de habilidade | Âmago da Árvore Morta | O Juramento do Guardião devolve 40% do dano recebido, em vez de 30%. |
| 7 | Aliança de Aço | Notável | Núcleo de Raízes | +8% de dano enquanto houver Sobreescudo. |
| 7 | Postura do Pacto | Modificador de habilidade | Âmago da Árvore Morta | A Postura do Guardião também dá +5% de dano por 2 rodadas. |
| 7 | Voz Alta | Modificador de habilidade | Âmago da Árvore Morta | O Juramento do Guardião ativa a cada 6 ataques básicos (em vez de 7), com −15% de efeito. |
| 8 | Voto Final | Escolha | Âmago da Árvore Morta | Dano final +1,2% **OU** Redução de dano físico +2,5% |
| 8 | Lições do Pacto | Menor | Seiva Abissal | XP ganho +1,35% |
| 8 | Voto de Cura | Escolha | Âmago da Árvore Morta | Cura ao vencer a luta +1,5% do HP **OU** Regeneração por rodada +0,4% do HP |
| 9 | Retaliação Total | Modificador de habilidade | Âmago da Árvore Morta | A Retaliação do Juramento também enfraquece o atacante por 2 rodadas (−10% do dano dele). |
| 9 | Pacto Inquebrável | Pedra angular | Âmago da Árvore Morta | Ao cair abaixo de 30% de HP: devolve 25% do dano recebido por 3 rodadas e cura 10% do HP máximo (1× por luta). |
| 9 | Escudo Partilhado | Modificador de habilidade | Âmago da Árvore Morta | A Habilidade Especial dá +4% de Sobreescudo máximo (até 3 vezes por luta). |


## 4. Decisões em aberto

1. **Valores dos nós** (⅓, ⅔ e ½ do pico) e **custos em itens**: propostas a confirmar.
2. **Regra de abrir a linha** (3 × linha anterior): a Pedra angular exige 24 pontos no Caminho; com 60 pontos, ainda faz sentido?
3. **Redistribuir:** 100 Diamantes e 50% dos itens devolvidos.
4. **Os ganchos** (Modificadores, Pedra e condicionais, 23 no total para o Cavaleiro) entram no motor só depois deste texto aprovado.
5. Torre Invertida (+pontos) fica para a Fase E/F; Conjuntos salvos ficam para depois (pedido do Yuri). **Poder de Combate (06/12/2026): feito**: é o Poder Total, que já soma a Árvore e se atualiza a cada nó aberto ou ao refazer a Árvore (`arvore.test.ts`).

## 5. Próximas etapas (depois da aprovação)

C2 servidor (alocar, redistribuir, transação) → C3 combate e Poder (ganchos, golden master verde, simulação do melhor caso) → C4 tela em Desenvolvimento, ícones (pxl) e cena de prévia. As outras 5 classes só depois do Cavaleiro aprovado.
