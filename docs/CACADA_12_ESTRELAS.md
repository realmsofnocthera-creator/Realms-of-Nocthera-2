# Caçada 12★: os Divinos Caídos

Versão de 01/12/2026, revisada em 02/12/2026. **Aprovado pelo Yuri em 02/12/2026** (textos, nomes, elementos, habilidades e números; os números de força seguem sujeitos à calibragem por simulação). Já está no jogo, com arte provisória (retrato e mapa), animação e ícone finais do Yuri, armas e armaduras (Míticas e Divinas). Segue `CACADA_10_ESTRELAS.md` e `CACADA_11_ESTRELAS.md`.

## A estrela
- **12★, Ranque Alto, nível mínimo 50.** Abre com o monstro-chave da 11★ (Valdrakhor). Monstros comuns nível 50, o monstro-chave 51.
- **XP:** 2,5% da base (369 por vitória, ≈40 vitórias por nível), XP cheio por 8 níveis acima do mínimo.
- **Força:** ajuste de estrela próprio (vida ×1,55 e ataque ×1,15 nos comuns; ×1,5 e ×1,12 no monstro-chave). Proposta, a calibrar por simulação.
- **Tema:** o fundo do Vazio. Os Soberanos governavam as câmaras; os **Divinos Caídos** são o que restou dos deuses que caíram até lá.

## A raridade Divino (nova)
- **Cor: branco-pérola `#FFF4D6`** (aprovada pelo Yuri em 01/12/2026), sempre com halo dourado e o selo "✦" ao lado do nome (a cor não é o único sinal).
- Vale para **materiais e armas** (`RaridadeMaterial` ganhou `divino`; `RaridadeArma` herda). Só cai na 12★: **cada monstro solta 6 materiais**, do Comum
  ao Divino. Chance **0,25%** por vitória (aprovada;  a Sorte do caçador soma, como nas outras).
- Números provisórios nas tabelas: armadura Divina com atributo sorteado de 45 a 60 e habilidades do conjunto no nível 13; cada material Divino vale
  120 pontos de pesquisa da guilda. **A arte própria da raridade (ícone de material, placa e moldura de slot) vem no final**: hoje o Divino usa a arte do Lendário.
- Arte provisória do item-base: `scripts/arte/divino.px.js` (Essência do Serafim Caído).

## O Divino, decidido pelo Yuri (01/12/2026)
| Tema | Decisão |
| --- | --- |
| Armas | atributo sorteado de **151 a 220** pontos (Mítico: 101–150) |
| Customização | o Divino também customiza, até **+40 pontos** (Mítico: +20), cada um por 20.000 de ouro e **1 Bilhete de customização divina**, que cai nos monstros 12★ (1% por vitória, **aprovada**; o Mítico segue com o Bilhete de melhoria, 20 pontos) |
| Armaduras | conjunto Divino com os números da proposta: 45 a 60 pontos sorteados por peça e 13 níveis de habilidade no conjunto |
| Como se obtém | **evolui do Mítico**, com materiais mais difíceis (os materiais Divinos da 12★ entram na receita) |
| Conjuntos | cada arma e armadura Míticas tem o seu próprio conjunto; dá para misturar conjuntos e juntar habilidades de conjuntos diferentes; o **bônus final do conjunto completo (as 6 peças)** é sempre o mais forte e é uma **passiva única**; o Divino também ganha **um encaixe de gema extra** |

Já no jogo (regras, sem tela de forja): faixa 151–220, `pontosMaximosDaCustomizacao`, `BILHETE_DIVINO` com o drop de 1% na 12★ e a ficha dele na mochila. A forja
Divina em si (receitas, armas, armaduras, conjuntos e passivas) vem no final, junto das armas Míticas das 10★ e 11★.

**Pendente, para o Yuri confirmar (a leitura dos conjuntos):** (1) "6 peças" = 5 peças de armadura + a arma do mesmo monstro? (2) os "6 níveis de habilidade" são do
conjunto inteiro (hoje o Mítico tem 12 níveis em 5 peças) ou por peça? (3) a passiva única vale só com as 6 peças do **mesmo** conjunto, sem contar peças misturadas?
(4) o encaixe de gema extra é por peça Divina ou um só no conjunto?

## Os monstros
| # | Monstro | Elemento e corpo | Perfil | Chave |
| --- | --- | --- | --- | --- |
| 1 | **Seraphyel, Serafim das Seis Asas Queimadas** | fogo e sagrado (alternam), etéreo | ágil | |
| 2 | **Kragmoor, Colosso-Forja dos Deuses Mortos** | fogo, blindado pesado | blindado | |
| 3 | **Ishvaleth, Oráculo das Luas Quebradas** | sombrio, cristalino | normal | |
| 4 | **Ozrakhael, o Deus Caído do Último Céu** | sagrado e sombrio (alternam), blindagem média | normal | sim |

- **Seraphyel:** fraco a gelo e sombrio, resiste a fogo e sagrado, causa Queimadura. *Seis Asas* (a cada 2: 3 golpes de ~60%) · *Hino da Queda* (a cada 4: 2 golpes de ~90% com Queimadura) · *Queda do Serafim* (a cada 6: ~240%, ignora ~30% da defesa).
- **Kragmoor:** fraco a gelo, resiste a fogo e terra, causa Sangramento. *Martelo da Forja* (a cada 3: ~200%, ignora ~40%) · *Carapaça Divina* (a cada 4: Sobreescudo de ~50%) · *Chuva de Brasas* (a cada 6: 3 golpes de ~85%).
- **Ishvaleth:** fraco a fogo e sagrado, resiste a sombrio e gelo, causa Maldição. *Profecia Cobrada* (a cada 3: ~150%, cura ~25% do dano) · *Véu das Luas* (a cada 4: Sobreescudo de ~40%) · *Chuva de Luas* (a cada 5: 4 golpes de ~55%, chance extra de Maldição).
- **Ozrakhael (chave):** fraco a sombrio, resiste a sagrado, causa Podridão Escarlate, **Enfurecido** abaixo de 50% de vida, imune a Sono, Paralisia e Congelamento. *Julgamento Final* (a cada 3: ~140%, cura ~30%) · *Coroa de Seis Sóis* (a cada 4: 4 golpes de ~65%) · *Queda dos Céus* (a cada 6: ~260%, ignora ~40%).
- Vencê-lo abriria a 13★, que ainda não existe: o Grau II termina aqui.

### Números de combate da 12★ (conferidos no código em 02/12/2026)
| Perfil | Monstros | Nível | Vida | Força | Agilidade | XP/vitória |
| --- | --- | --- | --- | --- | --- | --- |
| ágil | Seraphyel, Nyxarael, Zhallurex | 50 | 3.271 | 673 | 56 | 369 |
| blindado | Kragmoor, Vhorgrim, Elythrael, Drazhkorath | 50 | 6.600 | 619 | 16 | 369 |
| normal | Ishvaleth, Thyrmakar, Cryshanth, Morgaroth | 50 | 3.898 | 727 | 20 | 369 |
| chave | Ozrakhael | 51 | 11.843 | 535 | 20 | 369 |

## O endgame: mais 8 monstros 12★ (decidido pelo Yuri em 01/12/2026)
A 12★ passa a ter **12 monstros**: os 4 Divinos Caídos acima e **8 novos**, o monstro-chave Ozrakhael por último no livro (4 páginas de 3 monstros). Os 8 cobrem os sete elementos do
jogo e todo status relevante, cada um com uma mecânica própria (proposta, a confirmar):
| # | Monstro | Elemento e corpo | Mecânica |
| --- | --- | --- | --- |
| 5 | **Thyrmakar, Leviatã da Maré Sem Fundo** | relâmpago, escamoso | 2 golpes a cada 2 rodadas, Paralisia forçada, mordida que cura; Enfurecido |
| 6 | **Vhorgrim, Titã do Monte Esquecido** | terra, rochoso | golpe que ignora 45% da defesa, Sobreescudo de 55%, 3 tremores; Paralisia |
| 7 | **Nyxarael, Rainha dos Mil Véus Sem Rosto** | sombrio, amorfo, ágil | 3 golpes a cada 2 rodadas, Veneno forçado, escudo de ilusão |
| 8 | **Cryshanth, Wyrm da Geada Eterna** | gelo, escamoso | Congelamento forçado, 3 garras, golpe final que ignora 35%; Enfurecido |
| 9 | **Zhallurex, Aranha-Relógio do Tempo Partido** | vento, quitinoso, ágil | 4 golpes a cada 2 rodadas, chance extra de Sono; |
| 10 | **Morgaroth, Cão Infernal dos Portões Caídos** | fogo e sombrio, feral | Sangramento forçado, 3 golpes que curam; Enfurecido |
| 11 | **Elythrael, Arauto de Cristal do Coro Morto** | sagrado, cristalino, blindado | chance extra de Loucura, escudo de 50%, 4 lâminas |
| 12 | **Drazhkorath, Dragão-Ruína do Último Sol** | fogo e vento, escamoso, blindado | Queimadura forçada, golpes de 200% e 290% que ignoram a defesa; Enfurecido |

Cada um solta 6 materiais (o 6º é Divino). **Total na 12★: 12 monstros, 72 materiais e 12 materiais Divinos**, cada um só cai do seu monstro.
Bestiário: Thyrmakar em Leviatãs, Vhorgrim em Elementais, Nyxarael em Espectros, Cryshanth e Drazhkorath em Draconídeos, Zhallurex em Insectoides, Morgaroth em Feras e Elythrael em Amaldiçoados.

**Para calibrar (números, não decisão):** a chance de 0,25% do material Divino por vitória dá em média **400 vitórias por material de cada monstro**, e a Customização
Divina pede 40 Bilhetes a 1% (**4.000 vitórias** de média por arma completa). São metas de endgame longas, mas só a simulação com o ouro, o tempo por luta e a sorte
do caçador diz se estão certas. Quem decide é o Yuri.

## Materiais (24 dos 4 Divinos Caídos; o 6º de cada monstro é Divino; os 48 dos 8 novos seguem o mesmo padrão e estão em `materiais.ts`)
- Seraphyel: Pluma de Cinza Sagrada · Pena de Seis Asas · Brasa de Auréola Partida · Gema da Chama Celeste · Coração do Serafim Caído · **Essência do Serafim Caído**
- Kragmoor: Placa de Ferro Divino · Dente de Engrenagem Morta · Casco da Bigorna Celeste · Núcleo de Forja Apagada · Coração do Colosso-Forja · **Fragmento do Martelo dos Deuses**
- Ishvaleth: Fio de Luz Lunar · Cristal de Lua Rachada · Véu das Luas Quebradas · Olho do Oráculo Cego · Coração do Oráculo · **Alma da Lua Partida**
- Ozrakhael: Manto de Cinzas Celestes · Coroa de Seis Sóis Apagados · Sopro do Último Céu · Olho do Deus Caído · Núcleo do Deus Caído · **Essência do Último Céu**

## Bestiário
Seraphyel em Draconídeos, Kragmoor em Relictos, Ishvaleth em Amaldiçoados e Ozrakhael em Primordiais (os 8 novos estão na tabela do endgame).

## Pendências
Retrato e mapa finais (hoje provisórios), arte própria da raridade Divino (hoje usa a do Lendário), efeito das exclusivas e das passivas no combate e calibragem por simulação. Cada uma tem lista explícita nos testes.
