# Árvore dos Caminhos — as outras 5 classes

**Status:** proposta do Claude, a confirmar pelo Yuri (05/12/2026). Textos, nomes e números são rascunho; a estrutura é a mesma do Cavaleiro, aprovado (ver `ARVORE_DOS_CAMINHOS.md`): 3 Caminhos por classe, 27 nós em 9 linhas, 2 pontos por nível (60), as mesmas moedas e custos do Labirinto.

**Como ler:** cada classe tem um Caminho para cada subclasse e um terceiro, **híbrido**. Os Menores, Notáveis e Escolhas usam os bônus de gema que o motor já aplica (Menor = ⅓ do pico, Notável = ⅔, cada opção da Escolha = ½). Os nós que dizem "A Fúria…", "O Cataclismo…" ou "Ao cair abaixo de 30% de HP…" são **ganchos** novos para o motor: só entram no combate depois do texto aprovado. Cada Caminho tem 1 Notável condicional, 5 Modificadores e 1 Pedra angular (7 ganchos por Caminho; 21 por classe).

**Trava no jogo:** só a Árvore do Cavaleiro está aberta. As outras ficam fechadas (`CLASSES_COM_ARVORE_ABERTA`) até a sua aprovação.

**Pontos para conferir:**
1. Os Modificadores de cada subclasse mexem na habilidade que ela já tem no kit (ex.: "A Investida Sangrenta ignora mais 15% da defesa"). Quero que você confira se os efeitos fazem sentido para a fantasia de cada classe.
2. Os Caminhos híbridos misturam o kit base da classe (os contadores de 3 e de 7 ataques) com bônus gerais. É o lugar para ideias novas, se quiser outra identidade.
3. Os números dos ganchos (ex.: +20% de dano, +1 rodada) são propostas, a validar na simulação.

## Bárbaro

### Caminho da Fúria (berserker)

O Bárbaro que quanto mais sangra mais bate: Frenesi, Investida Sangrenta e Sangramento.

| Linha | Nó | Tipo | Moeda | Efeito |
| --- | --- | --- | --- | --- |
| 1 | Músculos de Guerra | Menor | Fragmento de Raízes | Força +1% |
| 1 | Golpe Brutal | Menor | Fragmento de Raízes | Dano físico +1,7% |
| 1 | Pulmão de Aço | Menor | Fragmento de Raízes | Vigor +1% |
| 2 | Sede de Briga | Menor | Fragmento de Raízes | Chance de crítico +1% |
| 2 | Pele Grossa | Menor | Fragmento de Raízes | Vitalidade +1% |
| 2 | Machado Rachador | Menor | Fragmento de Raízes | Penetração de defesa +1,7% |
| 3 | Sangue Quente | Menor | Fragmento de Raízes | HP máximo +1,35% |
| 3 | Fôlego Selvagem | Menor | Fragmento de Raízes | Dano da Habilidade Especial +1,7% |
| 3 | Frenesi Crescente | Notável | Núcleo de Raízes | +8% de dano enquanto o seu HP estiver abaixo de 50%. |
| 4 | Sede de Sangue | Notável | Núcleo de Raízes | Roubo de vida +1,05% |
| 4 | Grito de Guerra | Menor | Seiva Abissal | Dano da Ultimate +1,7% |
| 4 | Golpe Selvagem | Notável | Núcleo de Raízes | Dano final +1,6% |
| 5 | Crítico Sangrento | Menor | Seiva Abissal | Dano crítico +2,7% |
| 5 | Esmagador de Chefes | Notável | Núcleo de Raízes | Dano contra chefes +2,65% |
| 5 | Ímpeto Cego | Notável | Núcleo de Raízes | Chance de repetir o golpe com 50% do dano +2,65% |
| 6 | Passo de Fera | Menor | Seiva Abissal | Iniciativa +1 |
| 6 | Caçador de Feridos | Notável | Núcleo de Raízes | Dano em alvo com pouca vida (abaixo de 30%) +2,65% |
| 6 | Fúria Prolongada | Modificador de habilidade | Âmago da Árvore Morta | A Fúria Selvagem concede +1 de Força a mais (+4 em vez de +3). |
| 7 | Último Fôlego | Notável | Núcleo de Raízes | +12% de dano enquanto o seu HP estiver abaixo de 25%. |
| 7 | Investida Rubra | Modificador de habilidade | Âmago da Árvore Morta | A Investida Sangrenta ignora mais 15% da defesa do alvo. |
| 7 | Sangria Funda | Modificador de habilidade | Âmago da Árvore Morta | O Sangramento da Investida Sangrenta dura +1 rodada. |
| 8 | Voto de Sangue | Escolha | Âmago da Árvore Morta | Dano final +1,2% **OU** Roubo de vida +0,8% |
| 8 | Lições de Batalha | Menor | Seiva Abissal | XP ganho +1,35% |
| 8 | Voto de Ruptura | Escolha | Âmago da Árvore Morta | Penetração de defesa +2,5% **OU** Dano crítico +4% |
| 9 | Ira Ampliada | Modificador de habilidade | Âmago da Árvore Morta | A Ira do Bárbaro causa +20% de dano no golpe. |
| 9 | Fúria Imortal | Pedra angular | Âmago da Árvore Morta | Ao cair abaixo de 30% de HP: +25% de dano e +10% de roubo de vida por 3 rodadas (1× por luta). |
| 9 | Desvario Prolongado | Modificador de habilidade | Âmago da Árvore Morta | O Ímpeto Imprudente do Desvario Final dura +1 rodada. |

### Caminho da Pedra (colosso)

O Bárbaro que não cai: Casca de Pedra, Sobreescudo e cura no impacto.

| Linha | Nó | Tipo | Moeda | Efeito |
| --- | --- | --- | --- | --- |
| 1 | Pele de Pedra | Menor | Fragmento de Raízes | Redução de dano físico +1,7% |
| 1 | Coração de Rocha | Menor | Fragmento de Raízes | HP máximo +1,35% |
| 1 | Costas Largas | Menor | Fragmento de Raízes | Vitalidade +1% |
| 2 | Couro Duro | Menor | Fragmento de Raízes | Sobreescudo máximo +2% |
| 2 | Fôlego Pesado | Menor | Fragmento de Raízes | Vigor +1% |
| 2 | Escudo Natural | Menor | Fragmento de Raízes | Sobreescudo no começo da luta +2% do HP |
| 3 | Passo Firme | Menor | Fragmento de Raízes | Resistência a status +2% |
| 3 | Golpe Pesado | Menor | Fragmento de Raízes | Dano físico +1,7% |
| 3 | Montanha Viva | Notável | Núcleo de Raízes | Regeneração por rodada +0,55% do HP |
| 4 | Casca Rachada | Notável | Núcleo de Raízes | Reflexo de dano +2,65% |
| 4 | Carne Dura | Menor | Seiva Abissal | Redução de dano mágico +1,7% |
| 4 | Raiz Profunda | Notável | Núcleo de Raízes | Chance de ignorar o primeiro golpe recebido +4% |
| 5 | Pedra Bruta | Menor | Seiva Abissal | Resistência elemental (todos) +1,35% |
| 5 | Sangue Lento | Notável | Núcleo de Raízes | Cura recebida +5,3% |
| 5 | Sob a Pedra | Notável | Núcleo de Raízes | −8% de dano recebido enquanto houver Sobreescudo. |
| 6 | Pé de Chumbo | Menor | Seiva Abissal | Força +1% |
| 6 | Muralha Natural | Notável | Núcleo de Raízes | Mitigação +1,35% |
| 6 | Casca Reforçada | Modificador de habilidade | Âmago da Árvore Morta | A Casca de Pedra reduz mais 4% do dano físico recebido. |
| 7 | Cura Teimosa | Notável | Núcleo de Raízes | Abaixo de 30% de HP, recupera 4% do HP máximo por rodada. |
| 7 | Impacto Maior | Modificador de habilidade | Âmago da Árvore Morta | O Impacto Sísmico cura +5% do HP máximo. |
| 7 | Golpe que Cura | Modificador de habilidade | Âmago da Árvore Morta | O Golpe Esmagador cura +5% do dano causado. |
| 8 | Voto de Pedra | Escolha | Âmago da Árvore Morta | Cura recebida +4% **OU** Sobreescudo máximo +3% |
| 8 | Lições da Rocha | Menor | Seiva Abissal | XP ganho +1,35% |
| 8 | Voto de Granito | Escolha | Âmago da Árvore Morta | Redução de dano mágico +2,5% **OU** Resistência elemental (todos) +2% |
| 9 | Escudo do Impacto | Modificador de habilidade | Âmago da Árvore Morta | O Escudo Temporário do Impacto Sísmico absorve +25%. |
| 9 | Colosso Eterno | Pedra angular | Âmago da Árvore Morta | Ao cair abaixo de 30% de HP: −20% de dano recebido e cura 8% do HP máximo (1× por luta). |
| 9 | Fúria Duradoura | Modificador de habilidade | Âmago da Árvore Morta | A resistência da Fúria do Colosso dura +1 rodada. |

### Caminho do Sangue e da Pedra (híbrido)

O Bárbaro híbrido: a fúria que protege e o sangue que cura.

| Linha | Nó | Tipo | Moeda | Efeito |
| --- | --- | --- | --- | --- |
| 1 | Mão de Ferro | Menor | Fragmento de Raízes | Força +1% |
| 1 | Couro Grosso | Menor | Fragmento de Raízes | Redução de dano físico +1,7% |
| 1 | Alma Forte | Menor | Fragmento de Raízes | HP máximo +1,35% |
| 2 | Golpe de Machado | Menor | Fragmento de Raízes | Dano físico +1,7% |
| 2 | Escudo de Sangue | Menor | Fragmento de Raízes | Sobreescudo máximo +2% |
| 2 | Fôlego de Ferro | Menor | Fragmento de Raízes | Vigor +1% |
| 3 | Olhar Firme | Menor | Fragmento de Raízes | Resistência a status +2% |
| 3 | Começo Forte | Menor | Fragmento de Raízes | Sobreescudo no começo da luta +2% do HP |
| 3 | Dor que Alimenta | Notável | Núcleo de Raízes | Roubo de vida +1,05% |
| 4 | Sangue Teimoso | Notável | Núcleo de Raízes | Regeneração por rodada +0,55% do HP |
| 4 | Rugido | Menor | Seiva Abissal | Dano da Ultimate +1,7% |
| 4 | Golpe Final | Notável | Núcleo de Raízes | Dano final +1,6% |
| 5 | Crítico Pesado | Menor | Seiva Abissal | Dano crítico +2,7% |
| 5 | Quebra-Osso | Notável | Núcleo de Raízes | Penetração de defesa +3,3% |
| 5 | Pele Ressentida | Notável | Núcleo de Raízes | Reflexo de dano +2,65% |
| 6 | Pressa Bárbara | Menor | Seiva Abissal | Iniciativa +1 |
| 6 | Cacique | Notável | Núcleo de Raízes | Dano contra chefes +2,65% |
| 6 | Fúria que Protege | Modificador de habilidade | Âmago da Árvore Morta | A Fúria Selvagem também dá 4% de Sobreescudo máximo. |
| 7 | Lutar Ferido | Notável | Núcleo de Raízes | +8% de dano e −5% de dano recebido enquanto o seu HP estiver abaixo de 50%. |
| 7 | Instinto Afiado | Modificador de habilidade | Âmago da Árvore Morta | O Instinto de Sobrevivência dá +5% de dano físico a mais. |
| 7 | Ira Defensiva | Modificador de habilidade | Âmago da Árvore Morta | A Ira do Bárbaro também reduz 15% do dano recebido por 2 rodadas. |
| 8 | Voto de Fúria | Escolha | Âmago da Árvore Morta | Dano final +1,2% **OU** Dano crítico +4% |
| 8 | Lições do Clã | Menor | Seiva Abissal | XP ganho +1,35% |
| 8 | Voto de Muralha | Escolha | Âmago da Árvore Morta | Redução de dano físico +2,5% **OU** Cura recebida +4% |
| 9 | Resistência Maior | Modificador de habilidade | Âmago da Árvore Morta | A Resistência Bárbara dá +5% de HP máximo a mais. |
| 9 | Último Rugido | Pedra angular | Âmago da Árvore Morta | Ao cair abaixo de 30% de HP: +20% de dano, −10% de dano recebido e cura 8% do HP máximo (1× por luta). |
| 9 | Fúria Selvagem Maior | Modificador de habilidade | Âmago da Árvore Morta | A Fúria Selvagem causa +10% de dano no golpe. |

## Feiticeiro

### Caminho do Fogo e do Raio (arquimago)

O Feiticeiro de dano puro: Bola de Fogo, Tempestade de Raios e Meteoro.

| Linha | Nó | Tipo | Moeda | Efeito |
| --- | --- | --- | --- | --- |
| 1 | Mente Afiada | Menor | Fragmento de Raízes | Inteligência +1% |
| 1 | Chama Viva | Menor | Fragmento de Raízes | Dano mágico +1,7% |
| 1 | Fôlego Arcano | Menor | Fragmento de Raízes | Vigor +1% |
| 2 | Olho Arcano | Menor | Fragmento de Raízes | Chance de crítico +1% |
| 2 | Corpo de Brasa | Menor | Fragmento de Raízes | Vitalidade +1% |
| 2 | Centelha Perfurante | Menor | Fragmento de Raízes | Penetração de resistência mágica +1,7% |
| 3 | Mana Funda | Menor | Fragmento de Raízes | HP máximo +1,35% |
| 3 | Magia Concentrada | Menor | Fragmento de Raízes | Dano da Habilidade Especial +1,7% |
| 3 | Poder Crescente | Notável | Núcleo de Raízes | Dano elemental +2,65% |
| 4 | Fogo Vampírico | Notável | Núcleo de Raízes | Roubo de vida +1,05% |
| 4 | Meteoro Menor | Menor | Seiva Abissal | Dano da Ultimate +1,7% |
| 4 | Arcano Absoluto | Notável | Núcleo de Raízes | Dano final +1,6% |
| 5 | Crítico Arcano | Menor | Seiva Abissal | Dano crítico +2,7% |
| 5 | Caçador de Titãs | Notável | Núcleo de Raízes | Dano contra chefes +2,65% |
| 5 | Eco Arcano | Notável | Núcleo de Raízes | Chance de repetir o golpe com 50% do dano +2,65% |
| 6 | Passo Etéreo | Menor | Seiva Abissal | Iniciativa +1 |
| 6 | Carrasco Arcano | Notável | Núcleo de Raízes | Dano em alvo com pouca vida (abaixo de 30%) +2,65% |
| 6 | Queima Duradoura | Modificador de habilidade | Âmago da Árvore Morta | A Queimadura que o Arquimago aplica dura +1 rodada. |
| 7 | Fôlego de Mana | Notável | Núcleo de Raízes | +6% de dano mágico enquanto o seu HP estiver acima de 70%. |
| 7 | Raios Encadeados | Modificador de habilidade | Âmago da Árvore Morta | A Tempestade de Raios causa +10% de dano por golpe. |
| 7 | Meteoro Pesado | Modificador de habilidade | Âmago da Árvore Morta | O Meteoro ignora mais 15% da defesa do alvo. |
| 8 | Voto de Chama | Escolha | Âmago da Árvore Morta | Dano final +1,2% **OU** Dano elemental +2% |
| 8 | Lições Arcanas | Menor | Seiva Abissal | XP ganho +1,35% |
| 8 | Voto de Ruptura | Escolha | Âmago da Árvore Morta | Penetração de resistência mágica +2,5% **OU** Dano crítico +4% |
| 9 | Explosão Ampliada | Modificador de habilidade | Âmago da Árvore Morta | A Explosão Arcana ignora mais 15% da Defesa Mágica do alvo. |
| 9 | Supernova | Pedra angular | Âmago da Árvore Morta | Ao cair abaixo de 30% de HP: +25% de dano mágico e Queimadura garantida no próximo golpe (1× por luta). |
| 9 | Cataclismo Maior | Modificador de habilidade | Âmago da Árvore Morta | O Cataclismo Arcano causa 450% do dano mágico em vez de 400%. |

### Caminho do Gelo e da Mente (sabio_arcano)

O Feiticeiro de controle: Lança de Gelo, Sono e Loucura.

| Linha | Nó | Tipo | Moeda | Efeito |
| --- | --- | --- | --- | --- |
| 1 | Mente Gélida | Menor | Fragmento de Raízes | Inteligência +1% |
| 1 | Frio Cortante | Menor | Fragmento de Raízes | Dano mágico +1,7% |
| 1 | Calma Interior | Menor | Fragmento de Raízes | Vigor +1% |
| 2 | Olhar Sereno | Menor | Fragmento de Raízes | Chance de aplicar status +1,35% |
| 2 | Corpo Frio | Menor | Fragmento de Raízes | Vitalidade +1% |
| 2 | Véu Mental | Menor | Fragmento de Raízes | Redução de dano mágico +1,7% |
| 3 | Reserva Arcana | Menor | Fragmento de Raízes | HP máximo +1,35% |
| 3 | Sabedoria Prática | Menor | Fragmento de Raízes | Dano da Habilidade Especial +1,7% |
| 3 | Geada Profunda | Notável | Núcleo de Raízes | Dano dos status que você aplica +4% |
| 4 | Mente Aberta | Notável | Núcleo de Raízes | Chance de +1 rodada nos status que você aplica +4% |
| 4 | Eclipse Menor | Menor | Seiva Abissal | Dano da Ultimate +1,7% |
| 4 | Poder Sutil | Notável | Núcleo de Raízes | Dano final +1,6% |
| 5 | Foco Gélido | Menor | Seiva Abissal | Resistência a status +2% |
| 5 | Estudo de Fraquezas | Notável | Núcleo de Raízes | Dano contra chefes +2,65% |
| 5 | Eco Gélido | Notável | Núcleo de Raízes | Chance de repetir o golpe com 50% do dano +2,65% |
| 6 | Passo Sereno | Menor | Seiva Abissal | Iniciativa +1 |
| 6 | Quebra-Gelo | Notável | Núcleo de Raízes | Dano em alvo com pouca vida (abaixo de 30%) +2,65% |
| 6 | Torpor Profundo | Modificador de habilidade | Âmago da Árvore Morta | O Sono do Feitiço do Torpor dura +1 rodada. |
| 7 | Mestre do Controle | Notável | Núcleo de Raízes | +8% de dano contra alvo sob algum status negativo. |
| 7 | Gelo Rachante | Modificador de habilidade | Âmago da Árvore Morta | A Lança de Gelo tem +10% de chance de Congelamento. |
| 7 | Loucura Funda | Modificador de habilidade | Âmago da Árvore Morta | A chance de Loucura do Eclipse da Mente sobe +15%. |
| 8 | Voto da Mente | Escolha | Âmago da Árvore Morta | Dano final +1,2% **OU** Chance de aplicar status +2% |
| 8 | Lições do Sábio | Menor | Seiva Abissal | XP ganho +1,35% |
| 8 | Voto do Gelo | Escolha | Âmago da Árvore Morta | Dano dos status que você aplica +3% **OU** Dano elemental +2% |
| 9 | Sabedoria Plena | Modificador de habilidade | Âmago da Árvore Morta | A Sabedoria Arcana reduz mais 4% do dano mágico recebido. |
| 9 | Eclipse Eterno | Pedra angular | Âmago da Árvore Morta | Ao cair abaixo de 30% de HP: o inimigo perde a próxima ação e você recebe −15% de dano por 2 rodadas (1× por luta). |
| 9 | Cataclismo Gélido | Modificador de habilidade | Âmago da Árvore Morta | O Cataclismo Arcano tem 25% de chance de aplicar Congelamento. |

### Caminho da Chama Gelada (híbrido)

O Feiticeiro híbrido: o Acúmulo Arcano e o Cataclismo, sem escolher entre fogo e gelo.

| Linha | Nó | Tipo | Moeda | Efeito |
| --- | --- | --- | --- | --- |
| 1 | Mente Dupla | Menor | Fragmento de Raízes | Inteligência +1% |
| 1 | Chama Fria | Menor | Fragmento de Raízes | Dano mágico +1,7% |
| 1 | Corpo Arcano | Menor | Fragmento de Raízes | Vitalidade +1% |
| 2 | Olho Duplo | Menor | Fragmento de Raízes | Chance de crítico +1% |
| 2 | Véu Quente | Menor | Fragmento de Raízes | Redução de dano mágico +1,7% |
| 2 | Fôlego Frio | Menor | Fragmento de Raízes | Vigor +1% |
| 3 | Fonte Arcana | Menor | Fragmento de Raízes | HP máximo +1,35% |
| 3 | Foco Oculto | Menor | Fragmento de Raízes | Penetração de resistência mágica +1,7% |
| 3 | Gume Duplo | Notável | Núcleo de Raízes | Dano elemental +2,65% |
| 4 | Chama Sedenta | Notável | Núcleo de Raízes | Roubo de vida +1,05% |
| 4 | Grande Obra | Menor | Seiva Abissal | Dano da Ultimate +1,7% |
| 4 | Conjunção | Notável | Núcleo de Raízes | Dano final +1,6% |
| 5 | Crítico Duplo | Menor | Seiva Abissal | Dano crítico +2,7% |
| 5 | Quebra-Pacto | Notável | Núcleo de Raízes | Dano contra chefes +2,65% |
| 5 | Eco da Fonte | Notável | Núcleo de Raízes | Chance de repetir o golpe com 50% do dano +2,65% |
| 6 | Passo de Brasa | Menor | Seiva Abissal | Iniciativa +1 |
| 6 | Veneno Frio | Notável | Núcleo de Raízes | Dano dos status que você aplica +4% |
| 6 | Acúmulo Pleno | Modificador de habilidade | Âmago da Árvore Morta | O Acúmulo Arcano acumula até 4 cargas (em vez de 3). |
| 7 | Mente Firme | Notável | Núcleo de Raízes | +6% de dano mágico enquanto o seu HP estiver acima de 70%. |
| 7 | Explosão Constante | Modificador de habilidade | Âmago da Árvore Morta | A Explosão Arcana causa +20% de dano. |
| 7 | Cataclismo Rápido | Modificador de habilidade | Âmago da Árvore Morta | O Cataclismo Arcano dispara a cada 6 ataques básicos (em vez de 7). |
| 8 | Voto Arcano | Escolha | Âmago da Árvore Morta | Dano final +1,2% **OU** Penetração de resistência mágica +2,5% |
| 8 | Lições Duplas | Menor | Seiva Abissal | XP ganho +1,35% |
| 8 | Voto de Sombra | Escolha | Âmago da Árvore Morta | Redução de dano mágico +2,5% **OU** Cura recebida +4% |
| 9 | Fluxo Ampliado | Modificador de habilidade | Âmago da Árvore Morta | O Fluxo Arcano dá +5% de dano mágico a mais. |
| 9 | Conjunção Final | Pedra angular | Âmago da Árvore Morta | Ao cair abaixo de 30% de HP: o próximo Cataclismo dispara na hora e você recebe −10% de dano por 3 rodadas (1× por luta). |
| 9 | Faísca Dupla | Modificador de habilidade | Âmago da Árvore Morta | A Faísca Arcana tem 15% de chance de atacar duas vezes. |

## Bandido

### Caminho da Sombra (assassino)

O Bandido de golpe preciso: Ponto Fraco, Sangramento e Execução.

| Linha | Nó | Tipo | Moeda | Efeito |
| --- | --- | --- | --- | --- |
| 1 | Mão Leve | Menor | Fragmento de Raízes | Força +1% |
| 1 | Lâmina Fina | Menor | Fragmento de Raízes | Dano físico +1,7% |
| 1 | Pés Silenciosos | Menor | Fragmento de Raízes | Agilidade +1% |
| 2 | Olho de Falcão | Menor | Fragmento de Raízes | Chance de crítico +1% |
| 2 | Pele Curtida | Menor | Fragmento de Raízes | Vitalidade +1% |
| 2 | Ponta Envenenada | Menor | Fragmento de Raízes | Penetração de defesa +1,7% |
| 3 | Fôlego Curto | Menor | Fragmento de Raízes | Vigor +1% |
| 3 | Golpe Preparado | Menor | Fragmento de Raízes | Dano da Habilidade Especial +1,7% |
| 3 | Ponto Cego | Notável | Núcleo de Raízes | Dano crítico +5,3% |
| 4 | Lâmina Faminta | Notável | Núcleo de Raízes | Roubo de vida +1,05% |
| 4 | Execução Menor | Menor | Seiva Abissal | Dano da Ultimate +1,7% |
| 4 | Golpe Letal | Notável | Núcleo de Raízes | Dano final +1,6% |
| 5 | Veneno Lento | Menor | Seiva Abissal | Dano dos status que você aplica +2% |
| 5 | Caçador de Chefes | Notável | Núcleo de Raízes | Dano contra chefes +2,65% |
| 5 | Lâmina Dupla | Notável | Núcleo de Raízes | Chance de repetir o golpe com 50% do dano +2,65% |
| 6 | Passo de Sombra | Menor | Seiva Abissal | Iniciativa +1 |
| 6 | Carrasco | Notável | Núcleo de Raízes | Dano em alvo com pouca vida (abaixo de 30%) +2,65% |
| 6 | Ponto Fraco Duradouro | Modificador de habilidade | Âmago da Árvore Morta | O Ponto Fraco da Estocada Furtiva dá +5% de dano a mais no golpe seguinte. |
| 7 | Emboscada | Notável | Núcleo de Raízes | +10% de dano nas 3 primeiras rodadas da luta. |
| 7 | Sangria Mortal | Modificador de habilidade | Âmago da Árvore Morta | O Sangramento do Golpe nas Sombras tem +15% de chance. |
| 7 | Execução Profunda | Modificador de habilidade | Âmago da Árvore Morta | A Execução Silenciosa ignora mais 15% da defesa do alvo. |
| 8 | Voto da Lâmina | Escolha | Âmago da Árvore Morta | Dano final +1,2% **OU** Dano crítico +4% |
| 8 | Lições da Rua | Menor | Seiva Abissal | XP ganho +1,35% |
| 8 | Voto da Sombra | Escolha | Âmago da Árvore Morta | Penetração de defesa +2,5% **OU** Chance de aplicar status +2% |
| 9 | Rajada Veloz | Modificador de habilidade | Âmago da Árvore Morta | A Rajada de Golpes causa +20% de dano. |
| 9 | Sombra Mortal | Pedra angular | Âmago da Árvore Morta | Ao cair abaixo de 30% de HP: +25% de dano e +15% de chance de crítico por 3 rodadas (1× por luta). |
| 9 | Dança Letal | Modificador de habilidade | Âmago da Árvore Morta | A Dança das Lâminas ignora 10% da defesa em cada golpe (em vez de 5%). |

### Caminho da Finta (duelista)

O Bandido de velocidade e controle: estocadas, fintas e Sincronismo.

| Linha | Nó | Tipo | Moeda | Efeito |
| --- | --- | --- | --- | --- |
| 1 | Passo Leve | Menor | Fragmento de Raízes | Agilidade +1% |
| 1 | Estocada Rápida | Menor | Fragmento de Raízes | Dano físico +1,7% |
| 1 | Fôlego de Esgrima | Menor | Fragmento de Raízes | Vigor +1% |
| 2 | Olho Atento | Menor | Fragmento de Raízes | Chance de crítico +1% |
| 2 | Postura Baixa | Menor | Fragmento de Raízes | Redução de dano físico +1,7% |
| 2 | Ponta Fina | Menor | Fragmento de Raízes | Penetração de defesa +1,7% |
| 3 | Corpo Elástico | Menor | Fragmento de Raízes | HP máximo +1,35% |
| 3 | Ritmo Constante | Menor | Fragmento de Raízes | Dano da Habilidade Especial +1,7% |
| 3 | Defesa Ágil | Notável | Núcleo de Raízes | Chance de ignorar o primeiro golpe recebido +4% |
| 4 | Sincronia | Notável | Núcleo de Raízes | Dano final +1,6% |
| 4 | Duelo Menor | Menor | Seiva Abissal | Dano da Ultimate +1,7% |
| 4 | Pele de Seda | Notável | Núcleo de Raízes | Mitigação +1,35% |
| 5 | Crítico Fino | Menor | Seiva Abissal | Dano crítico +2,7% |
| 5 | Rival de Chefes | Notável | Núcleo de Raízes | Dano contra chefes +2,65% |
| 5 | Segunda Lâmina | Notável | Núcleo de Raízes | Chance de repetir o golpe com 50% do dano +2,65% |
| 6 | Rapidez | Menor | Seiva Abissal | Iniciativa +1 |
| 6 | Finta Cruel | Notável | Núcleo de Raízes | Chance de aplicar status +2,65% |
| 6 | Distração Longa | Modificador de habilidade | Âmago da Árvore Morta | A Distração da Finta tem +15% de chance de durar uma rodada a mais. |
| 7 | Duelo Aberto | Notável | Núcleo de Raízes | +6% de dano enquanto o seu HP estiver acima de 70%. |
| 7 | Estocada Letal | Modificador de habilidade | Âmago da Árvore Morta | A Estocada Dupla causa +10% de dano. |
| 7 | Golpes Extras | Modificador de habilidade | Âmago da Árvore Morta | A Finta tem 20% de chance de desferir um golpe a mais. |
| 8 | Voto de Esgrima | Escolha | Âmago da Árvore Morta | Dano final +1,2% **OU** Dano crítico +4% |
| 8 | Lições de Duelo | Menor | Seiva Abissal | XP ganho +1,35% |
| 8 | Voto de Guarda | Escolha | Âmago da Árvore Morta | Redução de dano físico +2,5% **OU** Cura recebida +4% |
| 9 | Postura Dourada | Modificador de habilidade | Âmago da Árvore Morta | A Postura de Duelo reduz mais 4% do dano físico recebido. |
| 9 | Duelo Eterno | Pedra angular | Âmago da Árvore Morta | Ao cair abaixo de 30% de HP: o inimigo perde a próxima ação e você causa +20% de dano por 2 rodadas (1× por luta). |
| 9 | Sincronismo Longo | Modificador de habilidade | Âmago da Árvore Morta | O Sincronismo do Duelo Final dura +1 rodada. |

### Caminho do Ladrão de Vidas (híbrido)

O Bandido híbrido: Sede de Sangue, roubo de vida e golpes sujos.

| Linha | Nó | Tipo | Moeda | Efeito |
| --- | --- | --- | --- | --- |
| 1 | Dedos Ágeis | Menor | Fragmento de Raízes | Agilidade +1% |
| 1 | Faca Curta | Menor | Fragmento de Raízes | Dano físico +1,7% |
| 1 | Pulmões Fundos | Menor | Fragmento de Raízes | Vigor +1% |
| 2 | Olho Esperto | Menor | Fragmento de Raízes | Chance de crítico +1% |
| 2 | Capa Escura | Menor | Fragmento de Raízes | Redução de dano físico +1,7% |
| 2 | Veneno Barato | Menor | Fragmento de Raízes | Dano dos status que você aplica +2% |
| 3 | Sorte do Ladrão | Menor | Fragmento de Raízes | Sorte +5 |
| 3 | Bolsa Cheia | Menor | Fragmento de Raízes | Ouro ganho +1,35% |
| 3 | Gume Roubado | Notável | Núcleo de Raízes | Roubo de vida +1,05% |
| 4 | Esquiva Final | Notável | Núcleo de Raízes | Chance de ignorar o primeiro golpe recebido +4% |
| 4 | Golpe Sujo | Menor | Seiva Abissal | Dano da Ultimate +1,7% |
| 4 | Trato Sujo | Notável | Núcleo de Raízes | Dano final +1,6% |
| 5 | Alvo Fácil | Menor | Seiva Abissal | Dano crítico +2,7% |
| 5 | Contrato de Chefe | Notável | Núcleo de Raízes | Dano contra chefes +2,65% |
| 5 | Mãos Rápidas | Notável | Núcleo de Raízes | Chance de repetir o golpe com 50% do dano +2,65% |
| 6 | Passo Furtivo | Menor | Seiva Abissal | Iniciativa +1 |
| 6 | Faro de Sangue | Notável | Núcleo de Raízes | Dano em alvo com pouca vida (abaixo de 30%) +2,65% |
| 6 | Sede Duradoura | Modificador de habilidade | Âmago da Árvore Morta | A Sede de Sangue acumula até 4 cargas (em vez de 3). |
| 7 | Golpe Baixo | Notável | Núcleo de Raízes | +8% de dano contra alvo sob algum status negativo. |
| 7 | Rajada Dupla | Modificador de habilidade | Âmago da Árvore Morta | A Rajada de Golpes ganha um terceiro golpe de 50% do dano. |
| 7 | Dança Rápida | Modificador de habilidade | Âmago da Árvore Morta | A Dança das Lâminas dispara a cada 6 ataques básicos (em vez de 7). |
| 8 | Voto do Ladrão | Escolha | Âmago da Árvore Morta | Dano final +1,2% **OU** Roubo de vida +0,8% |
| 8 | Lições do Beco | Menor | Seiva Abissal | XP ganho +1,35% |
| 8 | Voto da Fuga | Escolha | Âmago da Árvore Morta | Redução de dano físico +2,5% **OU** Resistência a status +3% |
| 9 | Passos Ligeiros | Modificador de habilidade | Âmago da Árvore Morta | Os Passos Rápidos dão +1 de Agilidade a mais. |
| 9 | Último Golpe | Pedra angular | Âmago da Árvore Morta | Ao cair abaixo de 30% de HP: +10% de roubo de vida e +20% de dano por 3 rodadas (1× por luta). |
| 9 | Mãos Sujas | Modificador de habilidade | Âmago da Árvore Morta | Os golpes que gastam Sede de Sangue ignoram +5% da defesa. |

## Profeta

### Caminho da Luz (sacerdote)

O Profeta de cura e sustentação: Bênção, Prece de Cura e Graça Redentora.

| Linha | Nó | Tipo | Moeda | Efeito |
| --- | --- | --- | --- | --- |
| 1 | Fé Firme | Menor | Fragmento de Raízes | Inteligência +1% |
| 1 | Luz Pura | Menor | Fragmento de Raízes | Dano mágico +1,7% |
| 1 | Corpo Abençoado | Menor | Fragmento de Raízes | Vitalidade +1% |
| 2 | Mãos Curadoras | Menor | Fragmento de Raízes | Cura recebida +2,7% |
| 2 | Véu Sagrado | Menor | Fragmento de Raízes | Redução de dano mágico +1,7% |
| 2 | Vigília | Menor | Fragmento de Raízes | Vigor +1% |
| 3 | Alma Larga | Menor | Fragmento de Raízes | HP máximo +1,35% |
| 3 | Prece Forte | Menor | Fragmento de Raízes | Dano da Habilidade Especial +1,7% |
| 3 | Graça Contínua | Notável | Núcleo de Raízes | Regeneração por rodada +0,55% do HP |
| 4 | Vida Devolvida | Notável | Núcleo de Raízes | Cura ao vencer a luta +2% do HP |
| 4 | Graça Menor | Menor | Seiva Abissal | Dano da Ultimate +1,7% |
| 4 | Escudo da Fé | Notável | Núcleo de Raízes | Sobreescudo no começo da luta +4% do HP |
| 5 | Fé Inabalada | Menor | Seiva Abissal | Resistência a status +2% |
| 5 | Aura Ampla | Notável | Núcleo de Raízes | Mitigação +1,35% |
| 5 | Eco Sagrado | Notável | Núcleo de Raízes | Chance de repetir o golpe com 50% do dano +2,65% |
| 6 | Passo de Luz | Menor | Seiva Abissal | Iniciativa +1 |
| 6 | Luz Contra Chefes | Notável | Núcleo de Raízes | Dano contra chefes +2,65% |
| 6 | Prece Duradoura | Modificador de habilidade | Âmago da Árvore Morta | A Prece de Cura cura +5% do HP máximo. |
| 7 | Fé Ferida | Notável | Núcleo de Raízes | Abaixo de 30% de HP, recupera 4% do HP máximo por rodada. |
| 7 | Bênção Maior | Modificador de habilidade | Âmago da Árvore Morta | A Bênção Divina recupera +5% do HP máximo. |
| 7 | Fé Acumulada | Modificador de habilidade | Âmago da Árvore Morta | A Fé Inabalável acumula até 3 cargas (em vez de 2). |
| 8 | Voto de Cura | Escolha | Âmago da Árvore Morta | Cura recebida +4% **OU** Regeneração por rodada +0,4% do HP |
| 8 | Lições da Fé | Menor | Seiva Abissal | XP ganho +1,35% |
| 8 | Voto de Luz | Escolha | Âmago da Árvore Morta | Dano final +1,2% **OU** Dano crítico +4% |
| 9 | Milagre Maior | Modificador de habilidade | Âmago da Árvore Morta | O Milagre Divino recupera +10% do HP máximo. |
| 9 | Ressurreição | Pedra angular | Âmago da Árvore Morta | Ao cair abaixo de 30% de HP: recupera 20% do HP máximo e remove os efeitos negativos (1× por luta). |
| 9 | Graça Longa | Modificador de habilidade | Âmago da Árvore Morta | A cura contínua da Graça Redentora dura +1 rodada. |

### Caminho do Julgamento (inquisidor)

O Profeta de punição: Sentença, Fogo Sagrado e golpes contra o Sombrio.

| Linha | Nó | Tipo | Moeda | Efeito |
| --- | --- | --- | --- | --- |
| 1 | Fé Ardente | Menor | Fragmento de Raízes | Inteligência +1% |
| 1 | Pena Dura | Menor | Fragmento de Raízes | Dano mágico +1,7% |
| 1 | Fôlego da Pira | Menor | Fragmento de Raízes | Vigor +1% |
| 2 | Olho Julgador | Menor | Fragmento de Raízes | Chance de crítico +1% |
| 2 | Hábito de Ferro | Menor | Fragmento de Raízes | Vitalidade +1% |
| 2 | Luz Perfurante | Menor | Fragmento de Raízes | Penetração de resistência mágica +1,7% |
| 3 | Resolução | Menor | Fragmento de Raízes | HP máximo +1,35% |
| 3 | Fogo Controlado | Menor | Fragmento de Raízes | Dano da Habilidade Especial +1,7% |
| 3 | Culpa | Notável | Núcleo de Raízes | Dano dos status que você aplica +4% |
| 4 | Chama Devota | Notável | Núcleo de Raízes | Roubo de vida +1,05% |
| 4 | Sentença Final | Menor | Seiva Abissal | Dano da Ultimate +1,7% |
| 4 | Veredito | Notável | Núcleo de Raízes | Dano final +1,6% |
| 5 | Crítico Sagrado | Menor | Seiva Abissal | Dano crítico +2,7% |
| 5 | Cruzada | Notável | Núcleo de Raízes | Dano contra chefes +2,65% |
| 5 | Eco da Pena | Notável | Núcleo de Raízes | Chance de repetir o golpe com 50% do dano +2,65% |
| 6 | Passo do Juiz | Menor | Seiva Abissal | Iniciativa +1 |
| 6 | Execução Pública | Notável | Núcleo de Raízes | Dano em alvo com pouca vida (abaixo de 30%) +2,65% |
| 6 | Queima Sagrada | Modificador de habilidade | Âmago da Árvore Morta | A Queimadura do Fogo Sagrado dura +1 rodada. |
| 7 | Peso da Culpa | Notável | Núcleo de Raízes | +8% de dano contra alvo sob algum status negativo. |
| 7 | Sentença Ardente | Modificador de habilidade | Âmago da Árvore Morta | A Sentença causa +15% de dano extra contra Sombrio. |
| 7 | Fogo Maior | Modificador de habilidade | Âmago da Árvore Morta | O Enfraquecimento do Fogo Sagrado é +5% mais forte (25% em vez de 20%). |
| 8 | Voto de Fogo | Escolha | Âmago da Árvore Morta | Dano final +1,2% **OU** Dano dos status que você aplica +3% |
| 8 | Lições do Santo Ofício | Menor | Seiva Abissal | XP ganho +1,35% |
| 8 | Voto da Fé | Escolha | Âmago da Árvore Morta | Penetração de resistência mágica +2,5% **OU** Dano crítico +4% |
| 9 | Olhar Severo | Modificador de habilidade | Âmago da Árvore Morta | O Olhar Julgador dá +4% de dano mágico a mais contra alvo com status negativo. |
| 9 | Julgamento Eterno | Pedra angular | Âmago da Árvore Morta | Ao cair abaixo de 30% de HP: +25% de dano mágico e Queimadura garantida no próximo golpe (1× por luta). |
| 9 | Julgamento Curativo | Modificador de habilidade | Âmago da Árvore Morta | O Julgamento Final cura +10% do dano causado. |

### Caminho da Fé Dupla (híbrido)

O Profeta híbrido: o Milagre Divino e a Luz Sagrada que ferem e curam.

| Linha | Nó | Tipo | Moeda | Efeito |
| --- | --- | --- | --- | --- |
| 1 | Fé Dupla | Menor | Fragmento de Raízes | Inteligência +1% |
| 1 | Luz Quente | Menor | Fragmento de Raízes | Dano mágico +1,7% |
| 1 | Corpo Santo | Menor | Fragmento de Raízes | Vitalidade +1% |
| 2 | Mãos Firmes | Menor | Fragmento de Raízes | Cura recebida +2,7% |
| 2 | Véu de Fogo | Menor | Fragmento de Raízes | Redução de dano mágico +1,7% |
| 2 | Alento | Menor | Fragmento de Raízes | Vigor +1% |
| 3 | Alma Nobre | Menor | Fragmento de Raízes | HP máximo +1,35% |
| 3 | Prece Ardente | Menor | Fragmento de Raízes | Dano da Habilidade Especial +1,7% |
| 3 | Graça e Pena | Notável | Núcleo de Raízes | Regeneração por rodada +0,55% do HP |
| 4 | Sangue Santo | Notável | Núcleo de Raízes | Roubo de vida +1,05% |
| 4 | Milagre Menor | Menor | Seiva Abissal | Dano da Ultimate +1,7% |
| 4 | Dogma | Notável | Núcleo de Raízes | Dano final +1,6% |
| 5 | Crítico da Fé | Menor | Seiva Abissal | Dano crítico +2,7% |
| 5 | Cruzado | Notável | Núcleo de Raízes | Dano contra chefes +2,65% |
| 5 | Eco Santo | Notável | Núcleo de Raízes | Chance de repetir o golpe com 50% do dano +2,65% |
| 6 | Passo Santo | Menor | Seiva Abissal | Iniciativa +1 |
| 6 | Luz Rasteira | Notável | Núcleo de Raízes | Dano em alvo com pouca vida (abaixo de 30%) +2,65% |
| 6 | Fé que Cura | Modificador de habilidade | Âmago da Árvore Morta | A Fé Inabalável dá +5% de eficácia de cura a mais por carga. |
| 7 | Fé em Pé | Notável | Núcleo de Raízes | +6% de dano mágico enquanto o seu HP estiver acima de 70%. |
| 7 | Bênção Ardente | Modificador de habilidade | Âmago da Árvore Morta | A Bênção Divina também causa 80% de dano sagrado. |
| 7 | Milagre Rápido | Modificador de habilidade | Âmago da Árvore Morta | O Milagre Divino dispara a cada 6 ataques básicos (em vez de 7). |
| 8 | Voto Duplo | Escolha | Âmago da Árvore Morta | Dano final +1,2% **OU** Cura recebida +4% |
| 8 | Lições Sagradas | Menor | Seiva Abissal | XP ganho +1,35% |
| 8 | Voto de Escudo | Escolha | Âmago da Árvore Morta | Redução de dano mágico +2,5% **OU** Resistência a status +3% |
| 9 | Graça Maior | Modificador de habilidade | Âmago da Árvore Morta | A Graça Divina dá +5% de HP máximo a mais. |
| 9 | Milagre Final | Pedra angular | Âmago da Árvore Morta | Ao cair abaixo de 30% de HP: recupera 15% do HP máximo e +15% de dano por 3 rodadas (1× por luta). |
| 9 | Luz Dupla | Modificador de habilidade | Âmago da Árvore Morta | A Luz Sagrada tem 15% de chance de atacar duas vezes. |

## Samurai

### Caminho da Lâmina Perfeita (kensei)

O Samurai do golpe único: Iaijutsu, Foco Absoluto e Corte do Vazio.

| Linha | Nó | Tipo | Moeda | Efeito |
| --- | --- | --- | --- | --- |
| 1 | Mão Firme | Menor | Fragmento de Raízes | Força +1% |
| 1 | Corte Limpo | Menor | Fragmento de Raízes | Dano físico +1,7% |
| 1 | Respiração | Menor | Fragmento de Raízes | Vigor +1% |
| 2 | Olho Sereno | Menor | Fragmento de Raízes | Chance de crítico +1% |
| 2 | Quimono Firme | Menor | Fragmento de Raízes | Vitalidade +1% |
| 2 | Gume Perfeito | Menor | Fragmento de Raízes | Penetração de defesa +1,7% |
| 3 | Alma Calma | Menor | Fragmento de Raízes | HP máximo +1,35% |
| 3 | Estocada Perfeita | Menor | Fragmento de Raízes | Dano da Habilidade Especial +1,7% |
| 3 | Foco Pleno | Notável | Núcleo de Raízes | Dano crítico +5,3% |
| 4 | Lâmina Faminta | Notável | Núcleo de Raízes | Roubo de vida +1,05% |
| 4 | Decisivo Menor | Menor | Seiva Abissal | Dano da Ultimate +1,7% |
| 4 | Perfeição | Notável | Núcleo de Raízes | Dano final +1,6% |
| 5 | Mira Fria | Menor | Seiva Abissal | Iniciativa +1 |
| 5 | Caçador de Grandes | Notável | Núcleo de Raízes | Dano contra chefes +2,65% |
| 5 | Eco da Lâmina | Notável | Núcleo de Raízes | Chance de repetir o golpe com 50% do dano +2,65% |
| 6 | Passo Leve | Menor | Seiva Abissal | Agilidade +1% |
| 6 | Fim Honrado | Notável | Núcleo de Raízes | Dano em alvo com pouca vida (abaixo de 30%) +2,65% |
| 6 | Foco Duradouro | Modificador de habilidade | Âmago da Árvore Morta | O Foco Absoluto acumula até 4 cargas (em vez de 3). |
| 7 | Primeiro Corte | Notável | Núcleo de Raízes | +10% de dano nas 3 primeiras rodadas da luta. |
| 7 | Iaijutsu Maior | Modificador de habilidade | Âmago da Árvore Morta | O Iaijutsu ignora mais 15% da defesa do alvo. |
| 7 | Desembainhar Longo | Modificador de habilidade | Âmago da Árvore Morta | O Foco da Lâmina Desembainhada ignora +10% de defesa no ataque seguinte. |
| 8 | Voto da Lâmina | Escolha | Âmago da Árvore Morta | Dano final +1,2% **OU** Dano crítico +4% |
| 8 | Lições do Mestre | Menor | Seiva Abissal | XP ganho +1,35% |
| 8 | Voto do Vazio | Escolha | Âmago da Árvore Morta | Penetração de defesa +2,5% **OU** Dano da Ultimate +2,5% |
| 9 | Vazio Maior | Modificador de habilidade | Âmago da Árvore Morta | O Corte do Vazio causa 500% do dano físico em vez de 450%. |
| 9 | Lâmina Imortal | Pedra angular | Âmago da Árvore Morta | Ao cair abaixo de 30% de HP: +25% de dano e +15% de chance de crítico por 3 rodadas (1× por luta). |
| 9 | Perfeição Decisiva | Modificador de habilidade | Âmago da Árvore Morta | O Corte Decisivo causa +25% contra alvo abaixo de 30% de HP (em vez de +20%). |

### Caminho dos Quatro Ventos (ronin)

O Samurai errante de golpes rápidos: Corte Relâmpago, Dança Solitária e Sincronismo.

| Linha | Nó | Tipo | Moeda | Efeito |
| --- | --- | --- | --- | --- |
| 1 | Passo Livre | Menor | Fragmento de Raízes | Agilidade +1% |
| 1 | Vento Cortante | Menor | Fragmento de Raízes | Dano físico +1,7% |
| 1 | Pulmão de Vento | Menor | Fragmento de Raízes | Vigor +1% |
| 2 | Olho de Andarilho | Menor | Fragmento de Raízes | Chance de crítico +1% |
| 2 | Capa Gasta | Menor | Fragmento de Raízes | Redução de dano físico +1,7% |
| 2 | Gume Rápido | Menor | Fragmento de Raízes | Penetração de defesa +1,7% |
| 3 | Corpo Leve | Menor | Fragmento de Raízes | HP máximo +1,35% |
| 3 | Dança Solitária | Menor | Fragmento de Raízes | Dano da Habilidade Especial +1,7% |
| 3 | Sincronia de Ventos | Notável | Núcleo de Raízes | Chance de repetir o golpe com 50% do dano +2,65% |
| 4 | Sede do Caminho | Notável | Núcleo de Raízes | Roubo de vida +1,05% |
| 4 | Ventos Menores | Menor | Seiva Abissal | Dano da Ultimate +1,7% |
| 4 | Quatro Lâminas | Notável | Núcleo de Raízes | Dano final +1,6% |
| 5 | Crítico Errante | Menor | Seiva Abissal | Dano crítico +2,7% |
| 5 | Matador de Mestres | Notável | Núcleo de Raízes | Dano contra chefes +2,65% |
| 5 | Pele de Vento | Notável | Núcleo de Raízes | Chance de ignorar o primeiro golpe recebido +4% |
| 6 | Passo do Vento | Menor | Seiva Abissal | Iniciativa +1 |
| 6 | Fim do Caminho | Notável | Núcleo de Raízes | Dano em alvo com pouca vida (abaixo de 30%) +2,65% |
| 6 | Exaustão Longa | Modificador de habilidade | Âmago da Árvore Morta | A Exaustão da Dança da Lâmina Solitária dura +1 rodada. |
| 7 | Ronda | Notável | Núcleo de Raízes | +6% de dano enquanto o seu HP estiver acima de 70%. |
| 7 | Corte Duplo | Modificador de habilidade | Âmago da Árvore Morta | O Corte Relâmpago causa +10% de dano. |
| 7 | Sincronismo Raro | Modificador de habilidade | Âmago da Árvore Morta | A chance de Sincronismo do Quatro Ventos sobe +15%. |
| 8 | Voto do Vento | Escolha | Âmago da Árvore Morta | Dano final +1,2% **OU** Dano crítico +4% |
| 8 | Lições da Estrada | Menor | Seiva Abissal | XP ganho +1,35% |
| 8 | Voto Solitário | Escolha | Âmago da Árvore Morta | Redução de dano físico +2,5% **OU** Cura recebida +4% |
| 9 | Dança Maior | Modificador de habilidade | Âmago da Árvore Morta | A Dança da Lâmina Solitária desfere um quarto golpe de 55%. |
| 9 | Vento Final | Pedra angular | Âmago da Árvore Morta | Ao cair abaixo de 30% de HP: +20% de dano e +1 golpe de 55% no Corte Relâmpago por 3 rodadas (1× por luta). |
| 9 | Ventos Longos | Modificador de habilidade | Âmago da Árvore Morta | O bônus de Agilidade do Quatro Ventos dura +1 rodada. |

### Caminho do Disciplinado (híbrido)

O Samurai híbrido: a disciplina do Iaijutsu e do Corte do Vazio, com a calma que dura.

| Linha | Nó | Tipo | Moeda | Efeito |
| --- | --- | --- | --- | --- |
| 1 | Mão Disciplinada | Menor | Fragmento de Raízes | Força +1% |
| 1 | Corte Preciso | Menor | Fragmento de Raízes | Dano físico +1,7% |
| 1 | Meditação | Menor | Fragmento de Raízes | Vigor +1% |
| 2 | Olho Treinado | Menor | Fragmento de Raízes | Chance de crítico +1% |
| 2 | Armadura de Laca | Menor | Fragmento de Raízes | Redução de dano físico +1,7% |
| 2 | Gume Firme | Menor | Fragmento de Raízes | Penetração de defesa +1,7% |
| 3 | Alma Serena | Menor | Fragmento de Raízes | HP máximo +1,35% |
| 3 | Técnica Refinada | Menor | Fragmento de Raízes | Dano da Habilidade Especial +1,7% |
| 3 | Postura Firme | Notável | Núcleo de Raízes | Chance de ignorar o primeiro golpe recebido +4% |
| 4 | Honra | Notável | Núcleo de Raízes | Dano final +1,6% |
| 4 | Golpe Final | Menor | Seiva Abissal | Dano da Ultimate +1,7% |
| 4 | Sede de Duelo | Notável | Núcleo de Raízes | Roubo de vida +1,05% |
| 5 | Crítico Honrado | Menor | Seiva Abissal | Dano crítico +2,7% |
| 5 | Desafio ao Mestre | Notável | Núcleo de Raízes | Dano contra chefes +2,65% |
| 5 | Lâmina Repetida | Notável | Núcleo de Raízes | Chance de repetir o golpe com 50% do dano +2,65% |
| 6 | Passo Disciplinado | Menor | Seiva Abissal | Iniciativa +1 |
| 6 | Misericórdia | Notável | Núcleo de Raízes | Dano em alvo com pouca vida (abaixo de 30%) +2,65% |
| 6 | Foco Sereno | Modificador de habilidade | Âmago da Árvore Morta | Cada carga do Foco Absoluto dá +2% de dano a mais. |
| 7 | Calma na Batalha | Notável | Núcleo de Raízes | +6% de dano enquanto o seu HP estiver acima de 70%. |
| 7 | Iaijutsu Rápido | Modificador de habilidade | Âmago da Árvore Morta | O Iaijutsu causa +10% de dano. |
| 7 | Vazio Rápido | Modificador de habilidade | Âmago da Árvore Morta | O Corte do Vazio dispara a cada 6 ataques básicos (em vez de 7). |
| 8 | Voto de Honra | Escolha | Âmago da Árvore Morta | Dano final +1,2% **OU** Dano crítico +4% |
| 8 | Lições do Dojo | Menor | Seiva Abissal | XP ganho +1,35% |
| 8 | Voto de Calma | Escolha | Âmago da Árvore Morta | Redução de dano físico +2,5% **OU** Resistência a status +3% |
| 9 | Disciplina Maior | Modificador de habilidade | Âmago da Árvore Morta | A Disciplina do Guerreiro dá +1 de Agilidade a mais. |
| 9 | Honra Final | Pedra angular | Âmago da Árvore Morta | Ao cair abaixo de 30% de HP: +20% de dano, −10% de dano recebido e o próximo Iaijutsu dispara na hora (1× por luta). |
| 9 | Corte Final | Modificador de habilidade | Âmago da Árvore Morta | Se o Corte do Vazio deixar o inimigo com 20% ou menos de HP, o golpe adicional causa +50% de dano. |
