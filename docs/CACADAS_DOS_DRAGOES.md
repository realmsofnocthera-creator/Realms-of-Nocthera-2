# Caçadas dos Dragões: planejamento (17/12/2026)

**Revisado em 17/12/2026 com as respostas do Yuri** (começa na 6★; 30 Entradas grátis e 30 compradas por 5 Diamantes; Varredura aprovada; 3 materiais por raridade, 21 por dragão; lista de artes completa). Os pontos em aberto estão no item 8. Nada disto está implementado: o pedido foi planejar primeiro. Os números de força saem da **simulação** (o mesmo método do Labirinto) depois da aprovação; aqui estão a estrutura, as curvas e as regras.

Decidido pelo Yuri em 17/12/2026: o dragão demoníaco é **o Devorador de Essência**; o ancestral é **Kaldrun, o Dragão Ancião, "o Protetor"** (dos documentos da narrativa). Caçadas em **6★ a 12★** (7 dificuldades, a 5★ ficou de fora), chance de 1% de material Divino na 12★, uma dificuldade nova a cada 3 dias, 12★ no 18º dia, Crafting dentro da própria tela.

## 0. Respostas do Yuri já aplicadas (17/12/2026)
1. **Começa na 6★:** são **7 dificuldades (6★ a 12★)**, uma nova a cada 3 dias, e a **12★ no 18º dia** fecha a conta (dias 0, 3, 6, 9, 12, 15 e 18). Conto o 18º dia como 18 dias depois do início (06/01/2027 às 20:00, restando 14 dias de temporada).
2. **Entradas:** 30 grátis por dia e 30 compradas por dia, a **5 Diamantes** cada.
3. **Varredura:** aprovada.
4. **Drops:** **cada raridade tem 3 materiais**, **21 por dragão** (42 no total).
5. **Artes:** a minha lista anterior reaproveitava demais. Os dragões só existem como figura parada (a do botão): faltam as folhas de combate, as arenas e a interface. O item 6 foi refeito com tudo isso.

## 1. Estrutura do modo

- **Entrada:** no Hub da Temporada, o botão no **dragão dourado** abre a tela com Kaldrun selecionado; o botão no **dragão vermelho**, com o Devorador. É **uma tela só** (`/temporada/cacadas`), com a troca de dragão no topo.
- **Duas abas na mesma tela:** **Caçar** (a escada das 7 dificuldades) e **Forja do Dragão** (o Crafting). O painel de material mostra "Faltam 3 Escamas: caçar na 8★" e leva direto à dificuldade que mais dá aquele material. É assim que o Crafting não parece outro sistema.
- **A luta** é a Caçada que já existe (uma luta, por rodadas, resolvida no servidor, com replay), contra o dragão da estrela escolhida. O dragão é um chefe com as habilidades do item 2.4, **limite de rodadas** e **Fúria** (item 2.3).
- **Requisitos para entrar na dificuldade (mostrados na tela):** data de abertura (com contagem regressiva), **nível mínimo da estrela** (6★: 20, 7★: 23, 8★: 26, 9★: 30, 10★: 31, 11★: 40, 12★: 50) e Grau II da 10★ em diante, como na Caçada normal. **Não** é preciso vencer a dificuldade anterior (quem entra tarde pode pular), mas a tela mostra o **"Equipamento esperado"**.
- **Entradas (a moeda de tempo do modo):** **30 grátis por dia** para os dois dragões juntos (reinicia às 0h de Brasília), que acumulam até **90** (3 dias). Mais **30 compradas por dia, a 5 Diamantes cada** (até 150 Diamantes por dia, valor fixo). Cada luta gasta 1. O check-in "Presentes da Convergência" também pode dar entradas.
- **Varredura (aprovada):** depois de vencer a dificuldade uma vez com mais de 50% da vida sobrando, libera **Varredura ×N** (N entradas, vitórias resolvidas no servidor sem replay, para farmar material). O servidor sorteia cada vitória como numa luta normal.
- **Calendário** (Brasília, a temporada começa em 19/12 às 20:00):

| Dificuldade | Abre | Dia | Nível mín. | Equipamento esperado |
| --- | --- | ---: | ---: | --- |
| 6★ | 19/12 20:00 | 0 | 20 | o que o jogador já tem |
| 7★ | 22/12 20:00 | 3 | 23 | peças Comum a Raro do dragão |
| 8★ | 25/12 20:00 | 6 | 26 | Raro a Muito raro |
| 9★ | 28/12 20:00 | 9 | 30 | Muito raro a Épico |
| 10★ | 31/12 20:00 | 12 | 31 | Épico a Lendário |
| 11★ | 03/01 20:00 | 15 | 40 | Lendário a Mítico |
| 12★ | 06/01 20:00 | 18 | 50 | Mítico e gemas |

- **Cartão de cada dificuldade:** aberta (recorde de rodadas e vitórias), vencida (✔), bloqueada por data (cadeado, "Libera em 2d 14h" e a data), bloqueada por nível ("Requer nível 40"). Tudo calculado do `agora` no servidor.
- **Fim da temporada (20/01/2027 00:00):** equipamentos e materiais **ficam**; Entradas e Fragmentos somem (proposta; ver o item 8).

## 2. As sete dificuldades

### 2.1 A ideia da curva
Cada degrau multiplica a força do dragão, em vez de somar um valor fixo. A razão é calculada para o degrau pedir **cerca de 1,45× mais poder** do jogador, que é o que **uma raridade a mais do equipamento do dragão** entrega. O ciclo é: caça na estrela, forja a peça melhor, vence a estrela seguinte.

| Atributo | Crescimento por degrau | 6★ → 12★ |
| --- | ---: | ---: |
| Vida | ×1,55 | ×13,9 |
| Ataque | ×1,30 | ×4,8 |
| Defesa | ×1,20 | ×3,0 |
| Resistência ao próprio elemento | +3 pontos | 20% → 38% |

A Vida cresce mais que o ataque de propósito: o jogador também cresce uns ×4,8 de dano por rodada do nível 20 ao 50, então a luta fica **uns 3× mais longa** (de 8 para 24 rodadas), e o ataque maior cobra erros sem virar morte em um golpe.

### 2.2 Tabela (índice 100 = a 6★; os valores absolutos saem da simulação)
| ★ | Vida | Ataque | Defesa | Resist. | Rodadas-alvo | Limite (Fúria) | Vitória do jogador de referência* |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 6★ | 100 | 100 | 100 | 20% | 8 | 16 | 90% |
| 7★ | 155 | 130 | 120 | 23% | 10 | 20 | 85% |
| 8★ | 240 | 169 | 144 | 26% | 12 | 24 | 80% |
| 9★ | 372 | 220 | 173 | 29% | 15 | 30 | 72% |
| 10★ | 577 | 286 | 207 | 32% | 18 | 36 | 66% |
| 11★ | 894 | 371 | 249 | 35% | 21 | 42 | 60% |
| 12★ | 1.386 | 483 | 299 | 38% | 24 | 48 | 55% |

\*Jogador de referência: nível mínimo da estrela, com o **equipamento esperado** da tabela do item 1 e gemas na média. A meta cai de 90% para 55% porque a 12★ é o desafio do fim; quem tem equipamento um degrau acima sobe uns 15 pontos. A simulação ajusta os números até bater nessas metas (como no Labirinto).

### 2.3 Regras comuns da luta
- **Fúria:** passado o limite de rodadas da tabela, o dragão ganha **+10% de dano por rodada** (acumula). Impede lutas intermináveis de cura e dá sentido ao dano alto.
- **Chefe:** imune a Sono, Paralisia e Congelamento (regra dos chefes do jogo). Sangramento, Queimadura, Maldição, Veneno e Podridão valem, mas com a resistência de chefe da Caçada.
- **Duração:** o alvo de rodadas da tabela vale para o jogador de referência; é isso que a simulação mede.

### 2.4 Os dois dragões
Cada habilidade abre numa estrela (a luta fica mais rica, não só mais forte). As que mudam as regras do motor estão marcadas ⚙ (entram uma de cada vez, com o golden master regravado de propósito, como foi com as passivas de conjunto).

**Kaldrun, o Dragão Ancião, "o Protetor"** (dourado; Sagrado e Terra, corpo blindado; fraco a Sombrio e Relâmpago, resiste a Sagrado e Terra; causa **Sangramento**). Identidade: **defesa que se renova e pune quem não a quebra**.

| Abre em | Habilidade | O que faz |
| --- | --- | --- |
| 6★ | *Garra Dourada* | golpe sagrado básico, a cada rodada |
| 6★ | *Escamas do Protetor* | a cada 4 rodadas ergue um Sobreescudo de 20% da vida; se **não for quebrado em 2 rodadas**, o que sobrou vira cura ⚙ |
| 7★ | *Sopro Sagrado* | a cada 5 rodadas, ~220% de dano sagrado |
| 9★ | *Tremor do Ancião* | a cada 6 rodadas, ~160% de dano de terra com Sangramento |
| 11★ | *Despertar da Ancestralidade* | abaixo de 50% de vida: Mitigação +20% e as Escamas renovam a cada 3 rodadas ⚙ |
| 12★ | *Juramento Final* | abaixo de 25%: Muralha, imune a dano até o jogador quebrar 2 Escudos de Escamas ⚙ |

**O Devorador de Essência** (vermelho e negro, as almas nas asas; Sombrio e Fogo, corpo normal; fraco a Sagrado e Gelo, resiste a Sombrio e Fogo; causa **Maldição**). Identidade: **come o que o jogador construiu e cobra pela demora**.

| Abre em | Habilidade | O que faz |
| --- | --- | --- |
| 6★ | *Mordida Rubra* | golpe sombrio, cura ~15% do dano causado |
| 6★ | *Devorar Essência* | a cada 4 rodadas remove o Sobreescudo e os bônus temporários do jogador e cura o mesmo valor ⚙ |
| 7★ | *Fome* | +3% de dano por rodada (até 15 acúmulos); some se o jogador causar um golpe de mais de 25% da vida dele ⚙ |
| 9★ | *Chama Sombria* | a cada 5 rodadas, 3 golpes de ~80% (fogo e sombrio) com Maldição |
| 11★ | *Coro das Almas* | abaixo de 50%: a cura do jogador cai 50% e cada Devorar rouba mais ⚙ |
| 12★ | *Banquete Final* | abaixo de 25%: converte 10% da vida atual em dano a cada rodada, em um golpe a cada 3 rodadas de ~300% ⚙ |

(Os números de dano seguem a Caçada 12★: % do ataque do dragão da estrela.)

## 3. Recompensas e economia

### 3.1 Materiais: 3 por raridade, 21 por dragão
Cada dragão tem **7 raridades × 3 materiais = 21 materiais** (Comum, Raro, Muito raro, Épico, Lendário, Mítico, Divino). Os 3 de cada raridade são de **partes diferentes do dragão** (um de couro/escama, um de garra/presa, um de núcleo/essência), e cada peça de equipamento pede uma combinação deles (item 4.3). São os mesmos em todas as estrelas: o que a estrela muda é a **chance**, e é isso que faz "subir de estrela" valer a pena. Quando uma raridade sai, **sorteia um dos 3** (como o "um dos 5" dos materiais de mundo).

Nomes (proposta; os do Mítico e do Divino carregam o tema):

| Raridade | Kaldrun, o Protetor | Devorador de Essência |
| --- | --- | --- |
| Comum | Escama de Ouro Gasta · Garra Cega · Pó Dourado | Escama Carmesim · Garra Rubra · Cinza Faminta |
| Raro | Escama Polida · Garra do Protetor · Brasa de Âmbar | Escama Rachada · Garra Faminta · Brasa Roxa |
| Muito raro | Placa Ancestral · Presa Dourada · Lágrima de Sol | Placa Devorada · Presa Roxa · Lágrima de Sangue |
| Épico | Couraça do Ancião · Olho do Ancião · Fragmento de Auréola | Couraça Voraz · Olho de Brasa · Fragmento de Eclipse |
| Lendário | Escama Lendária de Kaldrun · Garra da Vigília · Coração de Âmbar | Escama Lendária do Devorador · Garra do Banquete · Coração Voraz |
| Mítico | Escama Mítica da Aurora · Chifre Sagrado · Núcleo da Aurora | Escama Mítica do Eclipse · Chifre da Fome · Núcleo do Eclipse |
| Divino | Escama Ancestral · Presa do Último Juramento · **Essência Ancestral** | Escama Devorada · Presa do Último Banquete · **Essência Devorada** |

**Chance por vitória** (cada raridade sorteia à parte, como na Caçada; a Sorte do caçador soma; o Comum é garantido):

| ★ | Comum | Raro | M. raro | Épico | Lendário | Mítico | Divino |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 6★ | 100% | 42% | 14% | 5% | 1,4% | 0,25% | 0,04% |
| 7★ | 100% | 45% | 17% | 6,5% | 2% | 0,4% | 0,08% |
| 8★ | 100% | 48% | 20% | 8,5% | 2,8% | 0,65% | 0,15% |
| 9★ | 100% | 52% | 24% | 11% | 4% | 1% | 0,27% |
| 10★ | 100% | 56% | 28% | 14% | 5,5% | 1,6% | 0,48% |
| 11★ | 100% | 60% | 33% | 18% | 7,5% | 2,5% | 0,75% |
| 12★ | 100% | 65% | 38% | 22% | 10% | 4% | **1%** |

- **Quantidade por sorteio:** Comum 2 a 4; Raro a Lendário 1 a 3; **Mítico e Divino sempre 1.**
- **Garantia (pity), proposta:** na 12★, a cada **80 vitórias sem Divino** a próxima dá um (contador por dragão); na 11★ e 12★, **40 sem Mítico** garantem um. Sem a garantia o 1% é pura sorte; com ela o Divino sai, na média, a cada ~65 vitórias. É só tirar se preferir sem.

### 3.2 Outros ganhos por vitória
| ★ | Fragmento do dragão | Ouro (proposta, a calibrar) | XP |
| --- | ---: | ---: | --- |
| 6★ | 3 | 250 | 2,5% da base |
| 7★ | 4 | 400 | 2,5% |
| 8★ | 6 | 600 | 2,5% |
| 9★ | 8 | 900 | 2,5% |
| 10★ | 12 | 1.400 | 2,5% |
| 11★ | 18 | 2.000 | 2,5% |
| 12★ | 26 | 3.000 | 2,5% |

(O ouro por vitória é menor que na proposta anterior: com 30 lutas por dia, o ouro das Caçadas viraria inflação. A simulação do ouro ajusta.)

- **Fragmento do dragão** (um por dragão): entra no custo da Forja e na **Troca** (item 4.4).
- **Primeira vitória em cada dificuldade e dragão (uma vez):** Diamantes 30, 40, 60, 80, 120, 180 e 300 (6★ a 12★), mais **1 Ticket do Desejo** a cada degrau a partir da 8★ (2 na 11★ e 3 na 12★). Vencer a **12★ dos dois dragões** dá o título **"Caçador de Dragões"**.
- **Primeira vitória do dia:** Fragmentos em dobro.

### 3.3 Quanto isto rende (conta de cabeça; a simulação refaz)
Com **30 Entradas grátis por dia** e a Varredura, um jogador faz 30 vitórias por dia. Na 12★ são 14 dias: **~420 vitórias grátis** (e até ~840 comprando as 30 extras por dia).
- **Lendário:** vem em poucos dias a partir da 9★. **Mítico:** na 11★ e 12★ são 2 a 4 por dia-útil de caça, o que fecha **vários conjuntos Míticos** na temporada.
- **Divino (1% no 12★):** ~4 a 5 unidades grátis na temporada (com a garantia de 80, uns 5 a 6) e **10 a 12 comprando as extras**. O conjunto Divino completo de **um** dragão pede 13 unidades (item 4.3). Quem joga grátis chega a **arma Divina + 1 ou 2 peças**; quem compra as Entradas extras quase fecha o conjunto de **um** dragão; os dois dragões completos são meta de mais de uma temporada. Se for muito fácil ou difícil, os botões são: unidades por peça, a garantia (80) e o preço das Entradas.

## 4. Crafting: a Forja do Dragão

### 4.1 O que se fabrica
Para **cada dragão**: **6 armas** (uma por categoria: espada grande, katana, lança, espada e escudo, grimório, cajado) e **5 peças de armadura** (elmo, peitoral, luvas, perneiras, botas), cada uma em **7 raridades**. Cada peça de armadura tem a raridade como degrau: **são 11 equipamentos por dragão, cada um subindo em 7 degraus** (77 fabricações por dragão, as baixas bem baratas).

### 4.2 A regra de evolução (como você pediu)
`peça da raridade anterior` + `materiais novos da raridade` + `Fragmentos` + `ouro` → `peça da raridade seguinte`. A peça anterior é **consumida**. A Comum nasce direto dos materiais. Os materiais de raridade inferior **não** são pedidos de novo.

### 4.3 Receitas
Cada raridade tem 3 materiais (A, B e C, de partes diferentes do dragão). **Arma:** pede os 3, com mais do A. **Armadura:** cada peça pede o conjunto de materiais da sua parte do corpo (elmo: A e C; peitoral: A e B; luvas: B e C; perneiras: A e B; botas: B e C), nas quantidades abaixo (peitoral e perneiras ×1,5, arredondado para cima; elmo, luvas e botas ×0,5, mínimo 1 por material pedido; **no Mítico e no Divino não há ×1,5**: 1 de cada material pedido).

| Fabricar | Arma: A + B + C | Fragmentos | Ouro |
| --- | --- | ---: | ---: |
| Comum | 6 + 4 + 2 | 10 | 1.000 |
| Raro | 4 + 3 + 2 | 25 | 2.500 |
| Muito raro | 3 + 2 + 1 | 60 | 6.000 |
| Épico | 2 + 2 + 1 | 140 | 15.000 |
| Lendário | 2 + 1 + 1 | 320 | 40.000 |
| Mítico | 1 + 1 + 1 | 700 | 100.000 |
| Divino | **1 + 1 + 1** | 1.400 | 250.000 |

- **Divino por dragão:** arma 3 unidades; elmo, luvas e botas 2 cada (1 + 1); peitoral e perneiras 2 cada (A e B, 1 de cada). Total ≈ **13 unidades** Divinas para o conjunto completo de um dragão (a Essência é a mais disputada). A conta do item 3.3 usa 13.
- **Atributos por raridade:** os pontos sorteados seguem as faixas que já existem (Comum 1 a 9 … Mítico 101 a 150, Divino 151 a 220). O **dano fixo** da arma e o atributo fixo da armadura seguem a base da estrela equivalente: Comum 5★ (59), Raro 6★ (111), Muito raro 7★ (120), Épico 8★ (129), Lendário 9★ (141), Mítico 11★ (174), **Divino 12★ (204, +5%)**.
- **Habilidades de armadura:** o conjunto soma 5 / 6 / 8 / 9 / 10 / 12 / 13 níveis de Comum a Divino (12 e 13 são os totais atuais do Mítico e do Divino).
- **Customização:** Mítico até +20 e Divino até +40 pontos, como as outras (Bilhetes que já existem).
- **Gemas:** os encaixes normais; **a peça Divina ganha 1 encaixe extra**, regra do Divino.
- **Bônus de conjunto:** **só no Divino**, igual aos outros conjuntos (2, 4, 5 e 6 peças; a 6ª é a passiva única do dragão, a arma Divina conta como a sexta peça).

### 4.4 A Troca de materiais (sumidouro e piso)
Fragmentos compram material de Comum a Épico (qualquer um dos 3): 10, 30, 90 e 270 por unidade, limite de **100 trocas por dia** (com 30 lutas por dia o jogador junta muito Fragmento). **Não** se compra Lendário, Mítico nem Divino. Isso tira a frustração das raridades baixas sem encostar no topo.

### 4.5 A tela da Forja
- À esquerda a lista das 11 peças do dragão com a raridade atual de cada uma (a sua melhor) e uma barrinha de 7 degraus.
- À direita a **pré-visualização**: a arte da peça, o nome, o dano ou atributo e **os valores já com o seu nível** (para o jogador ver o ganho), **as habilidades** com o nível que a raridade dá, e a **comparação com o que está equipado**.
- Receita embaixo: cada material com "tem/precisa" (vermelho se falta), o ouro, o Fragmento e o botão **Forjar**. Se falta material, o botão vira **"Caçar para conseguir"** e abre a dificuldade com a maior chance dele.
- A prévia da raridade seguinte e do **conjunto completo** (quantas peças, o próximo bônus) ficam no mesmo painel.

## 5. Armas, armaduras e habilidades exclusivas

### 5.1 Como as peças ganham identidade
1. **Habilidade de arma exclusiva por categoria** (12 no total), que sobe de nível com a raridade: **nível 1 no Lendário, 2 no Mítico, 3 no Divino**. As raridades abaixo só trazem o elemento e o status do dragão.
2. **Traço de cada peça de armadura** (10 no total), do **Épico** em diante.
3. **Habilidade exclusiva do conjunto** (1 por dragão, como as das outras estrelas), nível 1, 2 e 3 com 2, 4 e 5 peças.
4. **Passiva única das 6 peças** (1 por dragão), só no Divino.

Tudo isto é regra nova do motor (⚙): vão entrando uma de cada vez, com o golden master regravado de propósito.

### 5.2 Kaldrun, o Protetor: construir resistência, devolver
| Categoria | Arma (habilidade) | Efeito (nível 1 / 3) |
| --- | --- | --- |
| Espada grande | *Juramento do Protetor* | golpes pesados geram Sobreescudo de 10% / 20% do dano causado |
| Katana | *Fio de Ouro* | cada crítico aplica Sangramento sagrado e dá +4% / +8% de crítico por 3 rodadas |
| Lança | *Cravo do Ancião* | a cada 3 golpes, perfura: ignora 20% / 35% da defesa e cura 3% / 6% da vida |
| Espada e escudo | *Baluarte de Kaldrun* | ao sofrer mais de 20% da vida num golpe, reflete 30% / 60% e ganha 10% de Mitigação por 2 rodadas |
| Grimório | *Cântico Ancestral* | enquanto houver Sobreescudo, as magias regeneram 2% / 4% da vida por rodada |
| Cajado | *Vigília Dourada* | a cada 4 rodadas, uma Bênção que reduz o próximo golpe do inimigo em 25% / 45% |

| Peça | Traço (Épico em diante) |
| --- | --- |
| Elmo da Vigília Dourada | +10% / 20% de Sobreescudo recebido |
| Peitoral das Escamas Ancestrais | 8% / 15% do dano sofrido vira Sobreescudo |
| Luvas do Pacto de Pedra | +10% de dano sagrado e de terra |
| Perneiras do Guardião | Mitigação de 6% / 12% abaixo de 50% da vida |
| Botas do Passo Firme | Agilidade +8% e imunidade a 1 efeito de controle por luta |

*Exclusiva do conjunto:* **Égide de Kaldrun** (2 / 4 / 5 peças): resistência sagrada e de terra +10 / 20 / 30%, e no nível 3 o Sobreescudo dura 1 rodada a mais.
*Passiva única (6 peças Divinas), **Juramento Final**:* ao cair abaixo de 30% da vida, uma vez por luta, erguer um escudo de 40% da vida máxima e curar 20%.

### 5.3 O Devorador de Essência: tomar, acumular, explodir
| Categoria | Arma (habilidade) | Efeito (nível 1 / 3) |
| --- | --- | --- |
| Espada grande | *Mordida Voraz* | rouba 6% / 12% do dano como vida; +2 acúmulos de Fome por golpe |
| Katana | *Corte de Essência* | ignora o Sobreescudo do alvo e remove 1 bônus dele; +10% / 20% de dano sombrio |
| Lança | *Ferrão da Fome* | aplica Maldição; +15% / 30% de dano contra amaldiçoados |
| Espada e escudo | *Escudo Devorador* | 30% / 50% do dano absorvido vira ataque no próximo golpe |
| Grimório | *Livro das Almas Devoradas* | a cada 4 rodadas, drena: dano sombrio de 140% / 220% e cura metade |
| Cajado | *Eclipse Rubro* | magia de fogo e sombrio; a cada 5 rodadas, um eclipse de +40% / 80% de dano que ignora resistência |

| Peça | Traço (Épico em diante) |
| --- | --- |
| Elmo da Fome Eterna | +10% / 20% de roubo de vida |
| Peitoral das Asas de Almas | 8% / 15% de chance de recuperar o dano de um golpe sofrido |
| Luvas da Garra Faminta | +12% de dano crítico |
| Perneiras do Predador | +8% / 15% de dano em alvos abaixo de 50% da vida |
| Botas do Passo Devorador | Agilidade +8% e +5% de dano por rodada seguida de ataque (até 25%) |

*Exclusiva do conjunto:* **Fome do Devorador** (2 / 4 / 5 peças): dano sombrio e de fogo +5 / 10 / 15%, e Fome acumula +1 por rodada.
*Passiva única (6 peças Divinas), **Banquete Final**:* a cada 4 rodadas, um golpe extra de 80% que cura 40% do dano, com a Fome elevada a 5 acúmulos.

### 5.4 Possibilidades de build
Kaldrun é **tanque e contra-ataque** (Sobreescudo, reflexo, regeneração; ótimo para o Cavaleiro e o Profeta). O Devorador é **dano acumulado e roubo de vida** (Bárbaro, Samurai e Feiticeiro). Misturar dá muita coisa: as habilidades de armadura se somam entre conjuntos, mas o **bônus de conjunto e a passiva única** exigem as seis peças do mesmo dragão, o que deixa a escolha entre "uma identidade completa" e "o melhor de cada".

## 6. Artes: levantamento completo (só planejado; nada foi feito)

**O que já existe (do Yuri):** a figura parada de cada dragão (`dragao_ancestral_kaldrun_px` e `dragao_demoniaco_devorador_px`, com versão 4×), o cenário da temporada e o botão. **Isto não basta para o modo:** na luta o dragão precisa de folhas de animação (parado e ataque), a luta precisa de arena, e a tela precisa de interface própria. A lista abaixo é a de tudo o que falta.

**Por código (sem arquivo novo):** as estrelas ★, a contagem regressiva, o cadeado (já existe), as barras de chance, o halo por raridade e a **tinta por dragão** (dourado e carmesim) em painéis e molduras, o brilho das peças fabricadas, o ticket de Entrada (SVG) e os efeitos de dano por elemento (já existem).

### A. Dragões em combate (2 dragões)
| Arte | Uso | Mínimo | Completo |
| --- | --- | ---: | ---: |
| Folha **parado** (8 quadros) | luta, cartão da dificuldade | 2 | 2 |
| Folha **ataque** (12 quadros) | luta | 2 | 2 |
| **Forma Enfurecida** (parado) | luta, abaixo de 50% e na Fúria | 0 (brilho vermelho por código) | 2 |
| Retrato quadrado | ícone do dragão nas abas, cartão, Forja | 0 (recorte da figura que já existe) | 2 |
| **Subtotal** | | **4** | **8** |

### B. Arenas
| Arte | Uso | Mínimo | Completo |
| --- | --- | ---: | ---: |
| Arena do Kaldrun (vertical, capa + animação por código, como os mapas da 10★ a 12★) | luta | 1 | 1 |
| Arena do Devorador | luta | 1 | 1 |
| Variação por fase (50% e 25% da vida) | luta | 0 (escurece e tinge por código) | 2 |
| **Subtotal** | | **2** | **4** |

### C. Interface da tela das Caçadas
| Arte | Uso | Mínimo | Completo |
| --- | --- | ---: | ---: |
| Cabeçalho da tela (placa com o nome, o dragão e as Entradas) | topo | 1 | 2 (um por dragão) |
| Cartão da dificuldade (moldura que serve a aberto, bloqueado, vencido e selecionado, trocando por código) | escada de 7 degraus | 1 | 2 |
| Abas Caçar / Forja do Dragão (acesa e apagada) | topo | 2 | 4 |
| Painel da Forja (moldura da lista, da prévia e da receita) | Forja | 1 | 2 |
| Seletor dos dois dragões (placa acesa e apagada) | topo | 2 | 4 |
| Selo de vitória e selo de "Varredura" | cartões | 2 | 2 |
| Ícone de **Entrada** | custo da luta | 1 | 1 |
| Ícone de **Fragmento** | custo da Forja | 1 | 2 |
| Barra de garantia (Divino e Mítico) | cartão da 11★ e 12★ | 0 (por código) | 1 |
| **Subtotal** | | **11** | **20** |

### D. Equipamentos (a mesma regra do Grau II: 1 desenho por peça, a raridade é moldura e halo por código)
| Arte | Uso | Mínimo | Completo |
| --- | --- | ---: | ---: |
| Armas: 6 categorias × 2 dragões | Forja, mochila, ficha, luta | 12 | 12 |
| Armaduras: 5 peças × 2 dragões | Forja, mochila, ficha | 10 | 10 |
| **Ilustração do conjunto completo** (cabeçalho da Forja e prévia) | Forja | 0 | 2 |
| **Subtotal** | | **22** | **24** |

### E. Materiais (21 por dragão, 42 no total)
| Arte | Mínimo | Completo |
| --- | ---: | ---: |
| 3 formas por dragão (couro/escama, garra/presa, núcleo/essência), tingidas por **raridade e por dragão por código** | 6 | |
| 42 ícones próprios, gerados de 6 desenhos-base por troca de paleta (`base` + `swap` do pxl) e detalhe extra no Mítico e no Divino | | 42 |
| **Subtotal** | **6** | **42** |

### F. Efeitos das habilidades na luta
| Arte | Uso | Mínimo | Completo |
| --- | --- | ---: | ---: |
| Escamas / Muralha de Kaldrun | Sobreescudo e Juramento Final | 0 (brilho por código) | 2 |
| Devorar / Fome / Banquete do Devorador | Devorar Essência, Fome e Banquete | 0 (brilho por código) | 3 |
| **Subtotal** | | **0** | **5** |

### Totais
| | Mínimo | Completo |
| --- | ---: | ---: |
| Dragões | 4 | 8 |
| Arenas | 2 | 4 |
| Interface | 11 | 20 |
| Equipamentos | 22 | 24 |
| Materiais | 6 | 42 |
| Efeitos | 0 | 5 |
| **Total** | **45** | **103** |

- **Recomendação:** começar pelo mínimo (45) e subir só o que o jogador sente: o primeiro a subir é o conjunto dos Materiais para 42 (é o que o jogador mais vê na Forja e nos drops), depois a Forma Enfurecida.
- **Quem faz:** as folhas dos dragões e as arenas são a sua arte (como os monstros e mapas do Grau II); a interface, os ícones de equipamento, de material e de Fragmento e Entrada eu faço como **provisórios** (pixel art por código, em `scripts/arte/`), até você mandar as finais. Se você preferir gerar as armas no ElevenLabs e pixelar com o codixel (como as 40 do Grau II), é só dizer; nunca vídeo.
- **Ordem de pedido sugerida a você:** (1) as folhas parado e ataque dos dois dragões; (2) as duas arenas.

## 7. Como implementar (depois da sua aprovação)

| Fase | Entrega |
| --- | --- |
| F1 | Regras e dados: estrelas, calendário, curva, chances, receitas, itens (`src/rules/cacadaDosDragoes.ts`), com testes |
| F2 | Servidor: Entradas, luta, drops, garantia, primeira vitória, Varredura, Troca (transações, persistência em três camadas, rotas) |
| F3 | Motor: as habilidades dos dragões (⚙, uma a uma, golden master regravado de propósito) |
| F4 | Forja: fabricação em transação e os itens como equipamentos do jogo |
| F5 | Habilidades e traços de equipamento no motor (⚙) |
| F6 | Tela (prévia e prints a cada passo) e a ligação com os botões do Hub |
| F7 | Simulação de balanço (6 classes, 20 dias) e ajuste dos números |
| F8 | Arte final (a que você mandar), documentos e .docx |

## 8. Decisões que ainda preciso de você
Respondidas em 17/12/2026: começa na 6★; 30 Entradas grátis e 30 compradas por 5 Diamantes; Varredura; 3 materiais por raridade.
1. **Acúmulo de Entradas:** as 30 grátis guardam até 90 (3 dias)? Ou não acumulam?
2. **Garantia:** Divino em 80 vitórias na 12★ e Mítico em 40 na 11★ e 12★, ou sem garantia?
3. **Divino:** o jogador grátis chega a arma + 1 ou 2 peças Divinas por temporada, e quem compra Entradas quase fecha o conjunto de um dragão (13 unidades): está no ponto, ou quer mais fácil?
4. **Fim da temporada:** equipamentos e materiais ficam; Entradas e Fragmentos somem. Pode?
5. **Ouro por vitória** menor (250 a 3.000) por causa das 30 lutas por dia: ok?
6. **Artes:** começo pelo mínimo (45 arquivos) e você me manda as folhas dos dragões e as arenas? Ou você prefere que eu faça tudo provisório primeiro?
7. **Nomes:** os 42 materiais, as peças e as habilidades são provisórios. O ancestral é mesmo **Kaldrun**?

## Estado da implementação (19/12/2026)

**Pronto e no jogo:** as artes (do Yuri), as regras (`src/rules/cacadaDosDragoes.ts`, `equipamentosDosDragoes.ts`), o motor do dragão (`src/game/cacadaDosDragoes.ts`: curva das 7 dificuldades, resistências, Sopro Sagrado, Tremor do Ancião, Mordida Rubra, Chama Sombria, Fome, Sobreescudo do Kaldrun e a Fúria por demora), o servidor (Entradas, luta, sorteio com garantia do Mítico e do Divino, Varredura, Troca de Fragmentos, primeira vitória), a tela `/temporada/cacadas` (abas Caçar e Forja, Troca, barras de garantia), o combate com a arena de 3 fases e a folha de Fúria, a Forja dos 70 equipamentos (armas e peças evoluem consumindo a anterior) e os dois botões do Hub da Temporada. Ícones de materiais e de peças: os de sempre, pintados pela raridade (decisão do Yuri, 19/12). Sem os efeitos de habilidade (F), também por decisão dele.

**Ainda não feito (⚙ motor):** renovar as Escamas, Devorar Essência, Despertar, Coro das Almas, Juramento Final e Banquete Final; as 12 habilidades das armas, as características das peças, as exclusivas dos conjuntos (Égide de Kaldrun, Fome do Devorador) e as passivas do Divino de 6 peças; o ×1,05 de dano da arma Divina. Hoje o equipamento dá só os atributos-base e as habilidades de armadura que já existem.

**Ainda não calibrado:** a vida e o ataque do dragão (`BASE_DA_6_ESTRELAS`) não passaram por simulação para as taxas de vitória alvo (90/85/80/72/66/60/55%).

**Provisório:** o Ticket do Desejo cai na mochila como item (o gacha não existe); o banner do título "Caçador de Dragões" é cópia do "Caçador de Soberanos"; nomes dos materiais e dos itens; a luta ainda não tem idempotência por `combateId` (clique duplo gasta 2 Entradas).
