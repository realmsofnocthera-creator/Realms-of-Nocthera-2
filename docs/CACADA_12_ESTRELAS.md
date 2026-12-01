# Caçada 12★: os Divinos Caídos

Versão de 01/12/2026. **Proposta do Claude, a confirmar pelo Yuri**: nomes, textos, habilidades e números são provisórios. Já está no jogo, **sem arte**,
**sem armas e sem armaduras** (decisão do Yuri: só no final). Segue `CACADA_10_ESTRELAS.md` e `CACADA_11_ESTRELAS.md`.

## A estrela
- **12★, Ranque Alto, nível mínimo 50.** Abre com o monstro-chave da 11★ (Valdrakhor). Monstros comuns nível 50, o monstro-chave 51.
- **XP:** 2,5% da base (369 por vitória, ≈40 vitórias por nível), XP cheio por 8 níveis acima do mínimo.
- **Força:** ajuste de estrela próprio (vida ×1,55 e ataque ×1,15 nos comuns; ×1,5 e ×1,12 no monstro-chave). Proposta, a calibrar por simulação.
- **Tema:** o fundo do Vazio. Os Soberanos governavam as câmaras; os **Divinos Caídos** são o que restou dos deuses que caíram até lá.

## A raridade Divino (nova)
- **Cor: branco-pérola `#FFF4D6`** (aprovada pelo Yuri em 01/12/2026), sempre com halo dourado e o selo "✦" ao lado do nome (a cor não é o único sinal).
- Vale para **materiais e armas** (`RaridadeMaterial` ganhou `divino`; `RaridadeArma` herda). Só cai na 12★: **cada monstro solta 6 materiais**, do Comum
  ao Divino. Chance **0,25%** por vitória (proposta, a confirmar; a Sorte do caçador soma, como nas outras).
- Números provisórios nas tabelas: armadura Divina com atributo sorteado de 45 a 60 e habilidades do conjunto no nível 13; cada material Divino vale
  120 pontos de pesquisa da guilda. **A arte própria da raridade (ícone de material, placa e moldura de slot) vem no final**: hoje o Divino usa a arte do Lendário.
- Arte provisória do item-base: `scripts/arte/divino.px.js` (Essência do Serafim Caído).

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
- Vencê-lo abre a 13★ (ainda não existe).

## Materiais (24; o 6º de cada monstro é Divino)
- Seraphyel: Pluma de Cinza Sagrada · Pena de Seis Asas · Brasa de Auréola Partida · Gema da Chama Celeste · Coração do Serafim Caído · **Essência do Serafim Caído**
- Kragmoor: Placa de Ferro Divino · Dente de Engrenagem Morta · Casco da Bigorna Celeste · Núcleo de Forja Apagada · Coração do Colosso-Forja · **Fragmento do Martelo dos Deuses**
- Ishvaleth: Fio de Luz Lunar · Cristal de Lua Rachada · Véu das Luas Quebradas · Olho do Oráculo Cego · Coração do Oráculo · **Alma da Lua Partida**
- Ozrakhael: Manto de Cinzas Celestes · Coroa de Seis Sóis Apagados · Sopro do Último Céu · Olho do Deus Caído · Núcleo do Deus Caído · **Essência do Último Céu**

## Bestiário
Seraphyel em Draconídeos, Kragmoor em Relictos, Ishvaleth em Amaldiçoados e Ozrakhael em Primordiais.

## Pendências
Arte dos monstros e mapa da arena (10★, 11★ e 12★), armas (12★: uma Mítica e uma **Divina** por monstro), armaduras (falta decidir se há conjunto Divino),
arte da raridade Divino e calibragem por simulação. Cada uma tem lista explícita nos testes.
