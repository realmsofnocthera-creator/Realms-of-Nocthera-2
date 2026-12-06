# Grau 2 (níveis 31–60): modos, mecânicas de personagem e por que jogar cada um

Versão 2, de 30/11/2026. Substitui a versão anterior depois das decisões do Yuri: **6 modos novos** (sem Ninho
Selvagem, Hidra e Sombras) e **6 mecânicas de personagem** (sem Familiares). Detalhe das 30 gemas exclusivas em
`docs/GEMAS_E_HABILIDADES_EXCLUSIVAS.md`. Tudo é **proposta, a confirmar pelo Yuri**.

Nomes: a "Árvore de Ascensão" passa a se chamar **Árvore dos Caminhos**, porque "Ascensão" já é a Ascensão de
Habilidade (A1 a A10, `progressaoHabilidade.ts`). Pelo mesmo motivo o "Rito da Ascensão" vira **Rito da Travessia**.

## 0. Como o Grau II abre (decidido pelo Yuri em 30/11/2026, já implementado)

O nível 30 é o teto do Grau I. O Grau II **não abre sozinho**:

| Requisito | Valor |
| --- | --- |
| Nível | 30 |
| **Selo da Travessia** (nome provisório) | 10 |
| Ouro | 40.000 |

- **Os selos** caem dos monstros **9★** da Caçada, **10% por vitória** (sem bônus de Sorte), então são cerca de 100
  vitórias para os 10. Quem já liberou o Grau II não recebe mais. O selo não aparece no Mercado (só materiais do
  catálogo são vendáveis), então ninguém compra a liberação.
- **A liberação** é uma única transação no servidor: cobra o ouro (com extrato), tira os 10 selos e vira Grau II. O
  XP que o personagem guardou no nível 30 vira níveis na hora.
- **A curva de XP** do 31 ao 60 é **+6,5% por nível**, arredondada para a dezena: o nível 31 pede 4.470 e o 60 pede
  27.730. **Subir do 30 ao 60 soma 362.130 XP, 10,5 vezes o Grau I inteiro (34.600).**
- No código: `src/rules/grau.ts`, `src/server/grau.ts`, `POST` e `GET /api/character/grau-2`, e o campo `grau` no
  personagem (sem ele, é Grau I). Os 4 pontos que subiam nível (combate, missões, ajuste do Mestre e `ganharXp`) leem o
  teto por personagem (30 ou 60).
- **Falta:** a tela para o jogador liberar (um painel em Desenvolvimento, por exemplo) e a arte do selo.

## 1. Visão geral: cada modo alimenta uma mecânica

| Modo | Mecânica única do modo | Mecânica de personagem que ele dá |
| --- | --- | --- |
| 1 Labirinto das Raízes | caminho ramificado, HP que passa de sala | **Árvore dos Caminhos** (pontos) |
| 2 Poço sem Fundo | orçamento de rodadas | **Runas de Habilidade** |
| 3 Abissais e Ápice (na Caçada) | afixo visível antes da luta | **Gemas e Engastes** |
| 4 Salão das Memórias | restrição de montagem | **Cartas Abissais** e o 10º espaço da Alma |
| 5 Sombra do Apocalipse | Quebra de Barreira | **Despertar de Subclasse** (Tiers 5 e 6) |
| 6 Portais Dimensionais | regra do portal e elemento do dia | **Afinidades Elementais** |

Todas as mecânicas somam no grupo da regra 1.2.2 (o teto de 80% de redução continua valendo).

## 2. Modo 3 dentro da Caçada: onde fica e como encaixa

Fica **dentro da Provação da Caçada** (mesmo card, mesma rota `/cacada`, mesma tela de combate), como um terceiro
ranque depois do baixo (1★–5★) e do alto (6★–9★): o **Ranque Mestre, 10★ a 12★**. Não é um card novo no menu.

O que muda no código (o que já existe e o que falta):

| Peça | Hoje | Mudança |
| --- | --- | --- |
| `ESTRELAS_CACADA` (`rules/cacada.ts`) | 9 estrelas, ranque `baixo` ou `alto` | + 10★ (nível 31), 11★ (nível 40), 12★ (nível 50); `RanqueCacada` ganha `mestre` |
| Monstro-chave | a 9★ **não tem chave** (é a última) | escolher 1 monstro da 9★ como chave; vencê-lo abre a 10★ |
| `montarMonstroCacada` | trava o nível do monstro em 30 (`Math.min(30, …)`) | tirar a trava; a tabela de XP passa a ir até o 60 |
| Tela (`CacadaScreen`) | seletor de estrelas por ranque | uma aba **Mestre** e, no topo dela, o card do **Ápice** |
| Materiais, armas, armaduras | 164 armas base × 6 categorias e os conjuntos | cada espécie Mestre nova traz material e peças; ver "custo" abaixo |

**Os afixos.** Cada monstro Mestre tem 1 afixo por semana (sorteio pela semana, igual para todos), **visível no
card antes da luta**, para o jogador se preparar (gemas, runas, cartas). Os 6 de lançamento usam campos que o
monstro já tem, então **o motor não muda** (já está em `src/rules/afixos.ts`, com testes):

| Afixo | O que o card promete |
| --- | --- |
| Enfurecido | abaixo de 50% de vida, +20% de dano |
| Blindado | defesa automática, como os chefes |
| Venenoso | os golpes podem envenenar |
| Glacial | golpes de Gelo (+25% de dano elemental) que podem congelar |
| Implacável | +4% de dano por rodada, até +32% |
| Rochoso | −20% de dano físico recebido |

**Espelhado** (devolve parte do dano) e **Vampírico** (cura com o dano) precisam de gancho novo no motor e ficam
para depois.

**O Ápice.** Uma vez por semana, um chefe com 2 fases (reaproveita `mecanicasChefe`), no topo da aba Mestre.

**Custo.** O trabalho grande é conteúdo, não código: cada espécie nova pede material, 6 armas e 1 armadura.
Proposta: **9 espécies no lançamento (3 por estrela)**, cada uma com 1 gema de assinatura, e as armas do Mestre
saem como um **ramo de evolução das armas Míticas atuais**, com os materiais Mestre, em vez de 54 armas novas.

## 3. Mecânica 1: Gemas e Engastes (como as habilidades de armadura)

### 3.1 A regra

Uma gema carrega **uma habilidade** e vale **1 nível** dela. Os níveis das gemas **somam com os da armadura** no
mesmo total que o jogo já usa (`somarHabilidades`, até o `nivelMaximo` da habilidade). Exemplo, com Reforço de
Ataque (nível máximo 7) e um conjunto que já dá 3 níveis:

| Gemas de Reforço de Ataque | Nível total | Efeito (da tabela que já existe) |
| --- | --- | --- |
| 0 | 3 | dano +3% |
| 1 | 4 | dano +4% e crítico +3% |
| 3 | 6 | dano +6% e crítico +3% |
| 4 | 7 | máximo da habilidade |

Em habilidades de nível máximo 3 (a maioria), 3 gemas bastam. Passou do máximo, a gema sobra: o jogador **não
desperdiça**, ele escolhe onde pôr cada encaixe.

### 3.2 O que entra como gema

- **As habilidades de armadura que o motor já aplica** (61 hoje; as 18 de "ajuste no motor" entram quando o motor
  as aplicar; as 7 de "sistema futuro" ficam de fora). As 4 habilidades dos monstros 9★ continuam **só nas
  armaduras** deles, para esses conjuntos manterem o valor.
- **30 habilidades exclusivas novas**, que só existem como gema (nunca em armadura). Lista, efeito por nível e
  origem em `docs/GEMAS_E_HABILIDADES_EXCLUSIVAS.md`.

### 3.3 Encaixes (os números aprovados)

- Arma: Lendária 2 e Mítica 3.
- Armadura, por peça: Épica 1 e Mítica 2.
- **Alerta de equilíbrio:** no máximo (arma Mítica e as 5 peças Míticas) são **13 encaixes = 13 níveis** em cima
  dos 12 do conjunto. O `nivelMaximo` de cada habilidade segura o excesso, mas o script de balanço precisa
  rodar o "tudo no máximo" antes de liberar. Se ficar forte demais, a saída mais simples é a armadura Mítica ter 1
  encaixe por peça (máximo de 8).

### 3.4 Como se consegue e se usa

- **Gema Bruta** cai dos monstros Abissais (modo 3). No **Ferreiro**, a **Lapidação** mostra **3 habilidades** da
  raridade da gema e o jogador **escolhe 1**. Trocar as 3 opções custa ouro (a "pena" de sempre).
- A raridade da gema vem da habilidade (as de nível máximo 1 e 3 são comuns e raras; as de 5 a 7 e as exclusivas,
  épicas, lendárias e míticas).
- **Gemas exclusivas** vêm só das fontes listadas no documento das 30 (a assinatura de cada espécie Mestre e os
  troféus dos outros 5 modos).
- Tirar uma gema custa ouro e a guarda; destruir devolve cacos. 3 gemas iguais da mesma raridade viram 1 da
  raridade seguinte (para os repetidos não ficarem mortos).
- Não repete Emblemas (item equipado com habilidades por estrela) nem Cartas da Alma (atributos passivos).

## 4. Mecânica 2: Árvore dos Caminhos (27 nós por ramo)

- **3 Caminhos por classe, 27 nós em cada um** (81 por classe, 486 no jogo). Dois Caminhos acompanham as duas
  subclasses da classe e o terceiro é **híbrido**.
- **Pontos:** 2 por nível de 31 a 60 (60, decidido pelo Yuri em 05/12/2026) + até 12 do Labirinto + 4 do primeiro clear de cada 25 andares da Torre
  Invertida = **46**. Dá para completar 1 Caminho (27) e meio outro (19); **ninguém completa os 3**. Redistribuir
  custa 100 Diamantes, como o reset de atributos.
- **Abertura:** cada linha de 3 nós abre depois de gastar 3 pontos × a linha anterior naquele Caminho (9 linhas).

**Os 27 nós de cada Caminho:**

| Tipo | Qtde | O que faz | Exemplo (Cavaleiro, Caminho do Escudo) |
| --- | --- | --- | --- |
| Menor | 12 | passiva simples: defesa, vida, resistência, XP | +2% de Defesa Física |
| Notável | 7 | passiva condicional | −8% de dano recebido enquanto houver Sobreescudo |
| Modificador de habilidade | 5 | muda como uma habilidade da classe funciona | Postura do Guardião também reflete 10% do dano |
| Escolha | 2 | um **ou** outro | Juramento: +15% de cura *ou* +10% de Sobreescudo |
| Pedra angular | 1 | o nó final | −20% de dano recebido por 2 rodadas ao cair abaixo de 30% de HP (1×/luta) |

**Os 18 Caminhos:**

| Classe | Caminho 1 (subclasse 1) | Caminho 2 (subclasse 2) | Caminho 3 (híbrido) |
| --- | --- | --- | --- |
| Bárbaro | Sangue (Berserker) | Pedra (Colosso) | Fera: regeneração e Sangramento |
| Cavaleiro | Estandarte (Vanguarda) | Escudo (Bastião) | Juramento: retaliação e apoio |
| Feiticeiro | Chama e Raio (Arquimago) | Gelo e Mente (Sábio Arcano) | Arcano Puro: contadores e cargas |
| Bandido | Lâmina Oculta (Assassino) | Floreio (Duelista) | Ladrão: Sorte, ouro e drops |
| Profeta | Luz (Sacerdote) | Pira (Inquisidor) | Oráculo: controle e limpeza |
| Samurai | Golpe Único (Kensei) | Vento (Ronin) | Bushido: precisão e resistência |

## 5. Mecânica 3: Runas de Habilidade (como mudam)

Uma runa **troca uma propriedade** do espaço da habilidade, não só soma número. Para não escrever 3 runas por
classe e subclasse, as runas são **por espaço** (Básico, Especial, Ultimate) e usam o que todas as classes têm em
comum: o **contador de ataques** (a Especial dispara no 3º ataque básico e a Ultimate no 7º), o dano, a defesa
ignorada e os efeitos do golpe. São 8 por espaço, **24 no total**, e o jogador equipa **1 por espaço**.

| Espaço | Runa | O que muda |
| --- | --- | --- |
| Básico | Sede | o golpe cura 3% do dano causado; −8% de dano |
| Básico | Ímpeto | +2% de dano a cada golpe seguido sem ser atingido (até +10%) |
| Básico | Perfurante | ignora 8% da defesa do alvo; −5% de dano |
| Básico | Elemental | o golpe ganha **o elemento que o jogador escolher** ao equipar; −10% de dano base, +15% de dano elemental |
| Básico | Contágio | 8% de chance de aplicar Sangramento, Veneno ou Queimadura |
| Básico | Escudo | todo 4º golpe dá Sobreescudo de 3% do HP |
| Básico | Executor | +12% de dano se o alvo estiver abaixo de 30% de HP; −5% acima de 70% |
| Básico | Ritmo | +6% de Agilidade |
| Especial | Gatilho Curto | o contador cai de 3 para **2** ataques; −25% de dano da Especial |
| Especial | Gatilho Longo | o contador sobe de 3 para **4**; +35% de dano |
| Especial | Eco | a Especial se repete com 40% do dano |
| Especial | Corte Profundo | a Especial aplica Sangramento (60%) |
| Especial | Barreira | a Especial dá Sobreescudo de 8% do HP |
| Especial | Purga | a Especial remove 1 efeito negativo |
| Especial | Fenda | ignora 15% da defesa; −10% de dano |
| Especial | Reverberação | cada Especial adianta o contador da Ultimate em 1 |
| Ultimate | Gatilho Curto | o contador cai de 7 para **6**; −15% de dano |
| Ultimate | Gatilho Longo | o contador sobe de 7 para **8**; +25% de dano |
| Ultimate | Renascimento | ao usar, cura 8% do HP máximo |
| Ultimate | Quebra-escudo | remove 50% do Sobreescudo do alvo e +30% de dano contra ele |
| Ultimate | Grito | aplica Enfraquecimento no alvo por 3 rodadas (−10% do dano dele) |
| Ultimate | Última Vontade | +40% de dano se usada com HP abaixo de 30% |
| Ultimate | Aniquilar | +15% de dano; −8% de mitigação por 2 rodadas |
| Ultimate | Tempestade | +20% do dano em dano do seu elemento |

Em habilidades de cura (Profeta), o "% de dano" vale para a **cura**. Cada runa precisa de teste por arquétipo
(dano físico, mágico, cura).

**Como se consegue (atualizado em 06/12/2026):** nas caixas de runa do ranking diário do **Poço sem Fundo**, com raridade
de Comum a Divino e só da classe do personagem. As runas passaram a ser **2 por habilidade, para a classe e para cada
subclasse (108)**; esta tabela de 24 é só banco de ideias. Ver `POCO_SEM_FUNDO.md`.

## 6. Mecânica 4: Despertar de Subclasse (como funciona)

- **Tier 5 (nível 45): Passiva Maior.** A passiva da subclasse evolui (Frenesi sobe de +20% para +30% e ganha um
  segundo limiar, por exemplo).
- **Tier 6 (nível 55): Despertar.** Uma **mecânica nova de gatilho**, no estilo do combate automático (por
  contagem, condição e gatilho, como as mecânicas dos chefes do Guerreiro).
- Custo de partida (em cima dos fragmentos de alma, ouro e fragmentos da subclasse que o Tier já pede): **10
  Essências do Apocalipse no Tier 5 e 25 no Tier 6.** `SUBCLASSE_TIER_MAX` passa de 4 para 6 (e os testes dos tiers
  também).

| Subclasse | Despertar | Como funciona |
| --- | --- | --- |
| Berserker | Sede de Carnificina | quando o alvo cai abaixo de 30%, entra em Frenesi Total por 3 rodadas: +25% de dano e cura 5% do dano; depois, Exaustão (−15% de dano por 2 rodadas). 1×/luta |
| Colosso | Terremoto Vivo | a cada 5 golpes recebidos, uma onda causa 150% da Defesa Física dele em dano |
| Vanguarda | Estandarte Eterno | as Marcas no alvo (máx. 5) duram a luta toda; com 5, o alvo recebe +15% de dano de todas as fontes |
| Bastião | Contra-ataque Juramentado | o dano que o Sobreescudo absorve se acumula (até 20% do HP) e é devolvido no próximo ataque básico |
| Kensei | Um Só Golpe | o 1º golpe da luta e o 1º depois de cada Ultimate são críticos garantidos, com +30% de dano |
| Ronin | Sem Mestre | cada golpe replicado soma +10% de dano, até 5 vezes |
| Assassino | Marca da Morte | o 1º golpe marca o alvo; marcado há 4 rodadas, a Execução Silenciosa causa +60% e ignora o Sobreescudo |
| Duelista | Ritmo do Duelo | cada Finta que aplica Distração dá 1 carga; com 3, o próximo Duelo Final é crítico garantido |
| Sacerdote | Graça Perpétua | cura além do máximo vira Sobreescudo (até 15% do HP); 1×/luta, ao cair a 0, volta com 30% |
| Inquisidor | Pira Sagrada | a Queimadura se acumula (até 3 pilhas): +30% de dano dela e +5% de dano sagrado no alvo por pilha |
| Arquimago | Convergência | alternar Fogo e Raio acumula carga; com 3, o próximo golpe explode com 250% |
| Sábio Arcano | Mente Gélida | o alvo sob Sono ou Congelamento recebe +20% de dano mágico e cada controle aplicado cura 5% |

**Como se consegue:** a **Essência do Apocalipse** vem do modo 5 (a Sombra do Apocalipse): cada dificuldade, na
primeira vitória, dá mais Essência, e as vitórias seguintes dão menos.

## 7. Mecânica 5: Afinidades Elementais (como funcionam)

- **7 trilhas**, uma por elemento (fogo, gelo, relâmpago, terra, vento, sagrado, sombrio), nível 0 a 10 cada,
  **de toda a conta** (sem equipar nada).
- **Fonte:** os Portais Dimensionais. **Cada dia da semana abre o portal de um elemento** (segunda fogo, terça
  gelo, quarta relâmpago, quinta terra, sexta vento, sábado sagrado, domingo sombrio), com 3 entradas por dia
  sem acúmulo. Abrir o portal de outro dia custa 1 Chave de Fenda (50 Diamantes). Cada portal tem **uma regra
  própria** (modificador de luta):

| Elemento | Regra do portal |
| --- | --- |
| Fogo | sem cura para os dois lados |
| Gelo | a Agilidade dos dois cai 30% |
| Relâmpago | o dano de todos sobe 30% (lutas curtas e perigosas) |
| Terra | só dano físico vale (o mágico cai 50%) |
| Vento | o monstro alterna entre dois elementos a cada rodada |
| Sagrado | sem críticos |
| Sombrio | só dano mágico vale (o físico cai 50%) |

- **Recompensa:** Cristais de Afinidade do elemento do dia (3, 5 ou 8 por vitória, nas dificuldades Normal,
  Difícil e Pesadelo). **Subir o nível n custa 5 × n cristais** (275 para chegar ao 10).
- **Efeito por nível:** +1% de dano e +1% de resistência ao elemento (+10% no 10). **Marco no 5:** +10% de chance
  relativa de aplicar o status do elemento. **Marco no 10:** efeito de assinatura:

| Elemento | Assinatura no nível 10 |
| --- | --- |
| Fogo | a Queimadura dura +1 rodada |
| Gelo | o Congelamento tira mais 10% de Agilidade do alvo |
| Relâmpago | +10% de chance de Paralisia |
| Terra | +10% de Sobreescudo máximo |
| Vento | +10% de Agilidade |
| Sagrado | +10% de eficácia de cura e dano extra contra Sombrio |
| Sombrio | 3% de vida roubada nos golpes sombrios |

- **Por que dá escolha:** os 7 portais exigem fichas diferentes (o de Terra só premia dano físico), e o
  jogador decide que elemento sobe primeiro. Soma com as gemas de Ataque e Resistência elemental e a Runa
  Elemental (um sinergismo de propósito).

## 8. Mecânica 6: Cartas Abissais (o diferencial)

As Cartas da Alma de hoje (54 cartas, 9 espaços: 3 Alma, 3 Corpo e 3 Mente) têm 1 efeito **fixo por tipo** e de 1 a
3 efeitos **aleatórios**, todos **passivos** (% e pontos). As Abissais são diferentes em três coisas:

1. **Efeito de gatilho, não de número.** Cada Abissal tem **1 efeito que dispara numa condição**, como os Emblemas
   (reaproveita `gatilhosEmblema`): "ao cair abaixo de 30% de HP, ganha Sobreescudo de 15% (1× por luta)", "ao
   aplicar Congelamento, cura 4% do HP". Alma = ofensivas, Corpo = defensivas, Mente = utilidade e controle.
2. **Tema e bônus de conjunto.** As 27 cartas são **9 temas × 3 cartas** (uma de Alma, uma de Corpo e uma de
   Mente), e o jogo **dá bônus com 2 e com 3 cartas do mesmo tema**. As Cartas da Alma de hoje não têm conjunto.
   Temas de partida: Cinzas (fogo), Geada, Tempestade (raio), Pedra (terra), Vendaval (vento), Aurora (sagrado),
   Eclipse (sombrio), Sangue (vida e Sangramento) e Ruína (quebra de defesa). Exemplo, tema Geada: 2 cartas =
   +8% de chance de Congelar; 3 cartas = o Congelamento também reduz 10% do dano do alvo.
3. **Só entram no 10º espaço, "Alma Desperta" (nível 50), mais os 9 normais.** Uma Abissal pode ficar em qualquer
   espaço, mas o 10º **só aceita Abissal**: ninguém o preenche sem ter jogado o Salão.

**Como se consegue:** no **Salão das Memórias**, cada sala dá **fragmentos de uma carta** (1 estrela = 2, 2 = 4,
3 = 6), e a carta se forma com 10 fragmentos. Como as 12 salas trocam a cada 2 semanas e são 27 cartas, o
conjunto inteiro leva cerca de 3 ciclos (6 semanas), um bom motivo para voltar. Os nomes das cartas são do Yuri.

## 9. Os 6 modos

### Modo 1 — Labirinto das Raízes
- **Mecânica única:** 15 salas (luta, elite, fonte de cura, altar, mercador) com a **mesma semente para todos na
  semana**. O HP passa de uma sala para a outra e cada altar dá uma **Bênção das Raízes** que só vale na corrida.
- **Recompensa:** pontos da Árvore dos Caminhos (1 por semana ao passar da sala 10, até 12) e 4 gemas exclusivas.
- **Construir:** M. Estado da corrida no servidor, mapa gerado pela semente. Skills: `roguelike`, `procedural-gen`.

### Modo 2 — Poço sem Fundo
- **Mecânica única (redesenhada pelo Yuri em 06/12/2026, ver `POCO_SEM_FUNDO.md`):** corrida infinita com bônus e ônus
  que mudam todo dia, uma carta (1 de 3, até 15) a cada inimigo morto, ~60 rodadas para a corrida inteira e inimigos cada
  vez mais fortes. Ranking único; recompensa diária às 0h de Brasília.
- **Recompensa:** caixas de runa por posição no ranking (Comum a Divino).
- **Construir:** P. O resultado do combate já tem o número de rodadas.

### Modo 3 — Monstros Abissais e Ápice (Caçada, Ranque Mestre)
- Ver a seção 2. **Recompensa:** Gemas Brutas, a assinatura de cada espécie (9 gemas exclusivas) e o material para
  evoluir as armas Míticas.
- **Construir:** M, mais o conteúdo das espécies.

### Modo 4 — Salão das Memórias
- **Mecânica única:** 12 salas que trocam a cada 2 semanas, cada uma **proíbe algo** ("sem Ultimate", "só 2
  habilidades equipadas", "sem cura"), com 3 estrelas por condições (vencer, em até X rodadas, com HP acima de
  Y%). O jogador **remonta a ficha** a cada sala.
- **Recompensa:** as Cartas Abissais e 4 gemas exclusivas.
- **Construir:** M. O validador das restrições.

### Modo 5 — Sombra do Apocalipse
- **Mecânica única:** o chefe da quinzena tem uma **Barreira** que só cai com o elemento ou o status da fraqueza
  dele; quebrada, ele fica 2 rodadas vulnerável (+200% de dano). Usa o Sobreescudo do monstro, que já existe.
  **4 dificuldades**, com prêmio na primeira vitória de cada; sem ranking diário (o Chefe Mundial já tem).
- **Recompensa:** Essência do Apocalipse (Despertar) e 4 gemas exclusivas.
- **Construir:** M.

### Modo 6 — Portais Dimensionais
- **Mecânica única:** a regra do portal e o elemento do dia (seção 7).
- **Recompensa:** Cristais de Afinidade e 5 gemas exclusivas.
- **Construir:** M, mas de graça se o modo 4 já tiver criado os modificadores de luta.

### Conferência: nenhum modo repete o ciclo de outro

| Modo | O jogador decide… | Premia… |
| --- | --- | --- |
| 1 Labirinto | o caminho e as bênçãos | consistência numa corrida |
| 2 Poço | quanto dano em pouco tempo | velocidade |
| 3 Abissais | como se prepara antes da luta | preparo |
| 4 Salão | como remonta a ficha | adaptação |
| 5 Sombra do Apocalipse | qual golpe quebra a barreira | leitura do chefe |
| 6 Portais | qual elemento farmar no dia | planejamento |

## 10. As 6 expansões dos modos atuais

| Modo atual | Expansão | O que ganha |
| --- | --- | --- |
| Torre Celestial | **Torre Invertida**, andares −1 a −100 | materiais 10★ e 4 pontos da Árvore (1 a cada 25 andares) |
| Provação do Guerreiro | dificuldades 11–15 (Arcanos invertidos) | emblemas Míticos e Lendários |
| Teste de Equipe | party de 4 e a dificuldade **Abismo** | fragmentos de Cartas Abissais |
| Chefe Mundial | os 7 chefes definitivos, com fases | Essência de Soberano e ranking por Grau |
| Expedição | **Expedição Abissal** (nível 35) com uma escolha no meio | Gemas Brutas (a rota "para quem joga pouco") |
| Arena | faixa por Grau e temporada mensal | molduras |

## 11. Ordem de construção (revista)

0. **Fundação, sem dividir o `combat.ts`** (**feita** em 30/11/2026):
   - `src/game/__tests__/goldenMaster.test.ts`: 1.442 lutas com semente (todas as classes e raças, as 12 subclasses
     nos 4 tiers, equipamento com habilidades de armadura, chefes do Guerreiro e Especiais, grupo e PvP), cada uma
     comparada com o registro rodada a rodada gravado em `__golden__/combate.json`. Foi validado de propósito: mudar
     o multiplicador de crítico quebra 329 lutas e mudar o escudo do monstro de 10% para 11% também quebra.
   - `src/game/modificadoresDeLuta.ts`: modificadores como **transformação pura** da ficha, do monstro e das opções
     antes da luta (afixos, Agilidade dos dois lados, dano físico e mágico por lado, sem críticos e elementos do
     monstro). Sem modificadores devolve os mesmos objetos. **Não toca o motor.**
   - `scripts/balanco-xp.mjs`: a proposta de XP 31–60 (só leitura).
   - **Ainda pedem gancho no motor** (entram junto com o modo que os usa, cada um com o golden master verde):
     sem cura (Portal de Fogo e Salão), Ultimate proibida (Salão), Barreira (Sombra do Apocalipse), Espelhado e
     Vampírico.
   - Falta, e depende do Yuri: a troca dos chefes provisórios do Grau 1.
1. **Gemas e Engastes + Monstros Abissais (modo 3) + Lapidação.**
2. **Árvore dos Caminhos + Labirinto (modo 1).**
3. **Runas + Poço (modo 2)** e **Despertar + Sombra do Apocalipse (modo 5).**
4. **Afinidades + Portais (modo 6)** e **Cartas Abissais + Salão (modo 4).**

Cada mecânica entra junto com a sua fonte, nunca antes.

## 12. Riscos

- **Poder demais por empilhar** (gemas, runas, afinidades, árvore, cartas). Tudo entra no grupo da regra 1.2.2; o
  script de balanço roda o "melhor caso" antes de cada PR.
- **Texto e nome são do Yuri.** 30 gemas, 24 runas, 486 nós, 12 Despertares e 27 cartas. Cada mecânica só abre
  quando o texto dela estiver aprovado.
- **A Caçada tem uma tabela de XP própria.** O XP dos monstros vem de `XP_BASE_DA_CACADA` (a tabela antiga, separada
  da `XP_TABLE`), que **para no nível 30**. Antes do modo 3, estender essa tabela para os níveis 31, 40 e 50 (os
  níveis mínimos de 10★, 11★ e 12★); sem isso, a conta cai em `?? 0` e o monstro paga 1 XP. A `XP_TABLE` do Grau II já
  existe (seção 0).
- **Telas pesadas.** O `/hub` e a ficha já carregam 441 e 432 kB. Cada tela nova carrega sob demanda.
