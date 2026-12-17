# Caçadas dos Dragões: planejamento (17/12/2026)

**Proposta do Claude, a confirmar pelo Yuri.** Nada disto está implementado: o pedido foi planejar primeiro. Os números de força saem da **simulação** (o mesmo método do Labirinto) depois da aprovação; aqui estão a estrutura, as curvas e as regras.

Decidido pelo Yuri em 17/12/2026: o dragão demoníaco é **o Devorador de Essência**; o ancestral é **Kaldrun, o Dragão Ancião, "o Protetor"** (dos documentos da narrativa). Caçadas em 5★ a 12★, chance de 1% de material Divino na 12★, uma dificuldade nova a cada 3 dias, 12★ no 18º dia, Crafting dentro da própria tela.

## 0. Dois pontos que preciso que você decida antes (a conta não fecha)

1. **Você escreveu "7 níveis" e listou 8 (5★ a 12★).** Com uma nova a cada 3 dias e a 12★ no dia 18, as 8 só cabem se **a 5★ e a 6★ abrirem juntas no início**. É o que está proposto abaixo (7 aberturas: dias 0, 3, 6, 9, 12, 15 e 18). Se preferir só 7 dificuldades, a 5★ sai.
2. **"18º dia"**: contei **18 dias depois do início** (06/01/2027 às 20:00, restando 14 dias de temporada para a 12★).

## 1. Estrutura do modo

- **Entrada:** no Hub da Temporada, o botão no **dragão dourado** abre a tela com Kaldrun selecionado; o botão no **dragão vermelho**, com o Devorador. É **uma tela só** (`/temporada/cacadas`), com a troca de dragão no topo.
- **Duas abas na mesma tela:** **Caçar** (a escada das 8 dificuldades) e **Forja do Dragão** (o Crafting). O painel de material mostra "Faltam 3 Escamas: caçar na 8★" e leva direto à dificuldade que mais dá aquele material. É assim que o Crafting não parece outro sistema.
- **A luta** é a Caçada que já existe (uma luta, por rodadas, resolvida no servidor, com replay), contra o dragão da estrela escolhida. O dragão é um chefe com as habilidades do item 2.4, **limite de rodadas** e **Fúria** (item 2.3).
- **Requisitos para entrar na dificuldade (mostrados na tela):** data de abertura (com contagem regressiva), **nível mínimo da estrela** (5★: 16, 6★: 20, 7★: 23, 8★: 26, 9★: 30, 10★: 31, 11★: 40, 12★: 50) e Grau II da 10★ em diante, como na Caçada normal. **Não** é preciso vencer a dificuldade anterior (quem entra tarde pode pular), mas a tela mostra o **"Equipamento esperado"**.
- **Entradas (a moeda de tempo do modo):** **8 grátis por dia** para os dois dragões juntos (reinicia às 0h de Brasília), acumulam até **24**. Extra: **15 Diamantes** cada, até **6 por dia**. O check-in "Presentes da Convergência" também pode dar entradas. Cada luta gasta 1.
- **Varredura:** depois de vencer a dificuldade uma vez com mais de 50% da vida sobrando, libera **Varredura ×N** (N entradas, vitórias resolvidas no servidor sem replay, para farmar material). Sem ela, o 1% do Divino seria impraticável.
- **Calendário** (Brasília, a temporada começa em 19/12 às 20:00):

| Dificuldade | Abre | Dia | Nível mín. | Equipamento esperado |
| --- | --- | ---: | ---: | --- |
| 5★ | 19/12 20:00 | 0 | 16 | o que o jogador já tem |
| 6★ | 19/12 20:00 | 0 | 20 | peças Comum a Raro do dragão |
| 7★ | 22/12 20:00 | 3 | 23 | Raro a Muito raro |
| 8★ | 25/12 20:00 | 6 | 26 | Muito raro a Épico |
| 9★ | 28/12 20:00 | 9 | 30 | Épico a Lendário |
| 10★ | 31/12 20:00 | 12 | 31 | Lendário |
| 11★ | 03/01 20:00 | 15 | 40 | Lendário a Mítico |
| 12★ | 06/01 20:00 | 18 | 50 | Mítico e gemas |

- **Cartão de cada dificuldade:** aberta (recorde de rodadas e vitórias), vencida (✔), bloqueada por data (cadeado, "Libera em 2d 14h" e a data), bloqueada por nível ("Requer nível 40"). Tudo calculado do `agora` no servidor.
- **Fim da temporada (20/01/2027 00:00):** equipamentos e materiais **ficam**; Entradas e Fragmentos somem (proposta; ver o item 8).

## 2. As oito dificuldades

### 2.1 A ideia da curva
Cada degrau multiplica a força do dragão, em vez de somar um valor fixo. A razão é calculada para o degrau pedir **cerca de 1,45× mais poder** do jogador, que é o que **uma raridade a mais do equipamento do dragão** entrega. O ciclo é: caça na estrela, forja a peça melhor, vence a estrela seguinte.

| Atributo | Crescimento por degrau | 5★ → 12★ |
| --- | ---: | ---: |
| Vida | ×1,55 | ×21,6 |
| Ataque | ×1,30 | ×6,3 |
| Defesa | ×1,20 | ×3,6 |
| Resistência ao próprio elemento | +3 pontos | 20% → 41% |

A Vida cresce mais que o ataque de propósito: o jogador também cresce uns ×6 de dano por rodada do nível 16 ao 50, então a luta fica **3,5× mais longa** (de 8 para 28 rodadas), e o ataque maior cobra erros sem virar morte em um golpe.

### 2.2 Tabela (índice 100 = o 5★; os valores absolutos saem da simulação)
| ★ | Vida | Ataque | Defesa | Resist. | Rodadas-alvo | Limite (Fúria) | Vitória do jogador de referência* |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 5★ | 100 | 100 | 100 | 20% | 8 | 16 | 90% |
| 6★ | 155 | 130 | 120 | 23% | 10 | 20 | 85% |
| 7★ | 240 | 169 | 144 | 26% | 12 | 24 | 80% |
| 8★ | 372 | 220 | 173 | 29% | 14 | 28 | 75% |
| 9★ | 577 | 286 | 207 | 32% | 17 | 34 | 70% |
| 10★ | 894 | 371 | 249 | 35% | 20 | 40 | 65% |
| 11★ | 1.386 | 483 | 299 | 38% | 24 | 48 | 60% |
| 12★ | 2.148 | 627 | 358 | 41% | 28 | 56 | 55% |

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
| 5★ | *Garra Dourada* | golpe sagrado básico, a cada rodada |
| 5★ | *Escamas do Protetor* | a cada 4 rodadas ergue um Sobreescudo de 20% da vida; se **não for quebrado em 2 rodadas**, o que sobrou vira cura ⚙ |
| 7★ | *Sopro Sagrado* | a cada 5 rodadas, ~220% de dano sagrado |
| 9★ | *Tremor do Ancião* | a cada 6 rodadas, ~160% de dano de terra com Sangramento |
| 11★ | *Despertar da Ancestralidade* | abaixo de 50% de vida: Mitigação +20% e as Escamas renovam a cada 3 rodadas ⚙ |
| 12★ | *Juramento Final* | abaixo de 25%: Muralha, imune a dano até o jogador quebrar 2 Escudos de Escamas ⚙ |

**O Devorador de Essência** (vermelho e negro, as almas nas asas; Sombrio e Fogo, corpo normal; fraco a Sagrado e Gelo, resiste a Sombrio e Fogo; causa **Maldição**). Identidade: **come o que o jogador construiu e cobra pela demora**.

| Abre em | Habilidade | O que faz |
| --- | --- | --- |
| 5★ | *Mordida Rubra* | golpe sombrio, cura ~15% do dano causado |
| 5★ | *Devorar Essência* | a cada 4 rodadas remove o Sobreescudo e os bônus temporários do jogador e cura o mesmo valor ⚙ |
| 7★ | *Fome* | +3% de dano por rodada (até 15 acúmulos); some se o jogador causar um golpe de mais de 25% da vida dele ⚙ |
| 9★ | *Chama Sombria* | a cada 5 rodadas, 3 golpes de ~80% (fogo e sombrio) com Maldição |
| 11★ | *Coro das Almas* | abaixo de 50%: a cura do jogador cai 50% e cada Devorar rouba mais ⚙ |
| 12★ | *Banquete Final* | abaixo de 25%: converte 10% da vida atual em dano a cada rodada, em um golpe a cada 3 rodadas de ~300% ⚙ |

(Os números de dano seguem a Caçada 12★: % do ataque do dragão da estrela.)

## 3. Recompensas e economia

### 3.1 Materiais
Cada dragão tem **7 materiais, um por raridade** (Comum, Raro, Muito raro, Épico, Lendário, Mítico, Divino). São os mesmos em todas as estrelas: o que a estrela muda é a **chance**, e é isso que faz "subir de estrela" valer a pena. Nomes (proposta): **Kaldrun:** Escama de Ouro Gasta, Garra do Protetor, Presa Dourada, Olho do Ancião, Coração de Âmbar, Chifre Sagrado, **Essência Ancestral**. **Devorador:** Escama Carmesim, Garra Faminta, Presa Roxa, Olho de Brasa, Coração Voraz, Chifre da Fome, **Essência Devorada**.

**Chance por vitória** (cada raridade sorteia à parte, como na Caçada; a Sorte do caçador soma; o Comum é garantido):

| ★ | Comum | Raro | M. raro | Épico | Lendário | Mítico | Divino |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 5★ | 100% | 40% | 12% | 4% | 1% | 0,15% | 0,02% |
| 6★ | 100% | 42% | 14% | 5% | 1,4% | 0,25% | 0,04% |
| 7★ | 100% | 45% | 17% | 6,5% | 2% | 0,4% | 0,08% |
| 8★ | 100% | 48% | 20% | 8,5% | 2,8% | 0,65% | 0,15% |
| 9★ | 100% | 52% | 24% | 11% | 4% | 1% | 0,27% |
| 10★ | 100% | 56% | 28% | 14% | 5,5% | 1,6% | 0,48% |
| 11★ | 100% | 60% | 33% | 18% | 7,5% | 2,5% | 0,75% |
| 12★ | 100% | 65% | 38% | 22% | 10% | 4% | **1%** |

- **Quantidade por sorteio:** Comum 2 a 4; Raro a Lendário 1 a 3; **Mítico e Divino sempre 1.**
- **Garantia (pity):** na 12★, a cada **80 vitórias sem Divino** a próxima dá um (contador por dragão); na 11★ e 12★, **40 sem Mítico** garantem um. Sem a garantia o 1% é pura sorte; com ela o Divino sai, na média, a cada ~65 vitórias.
- **Alternativa de arte e economia:** se preferir sem garantia, é só tirar; o preço é o Divino depender de muita sorte.

### 3.2 Outros ganhos por vitória
| ★ | Fragmento do dragão | Ouro | XP |
| --- | ---: | ---: | --- |
| 5★ | 2 | 400 | 2,5% da base |
| 6★ | 3 | 700 | 2,5% |
| 7★ | 4 | 1.100 | 2,5% |
| 8★ | 6 | 1.700 | 2,5% |
| 9★ | 8 | 2.600 | 2,5% |
| 10★ | 12 | 4.000 | 2,5% |
| 11★ | 18 | 6.000 | 2,5% |
| 12★ | 26 | 9.000 | 2,5% |

- **Fragmento do dragão** (um por dragão): entra no custo da Forja e na **Troca** (item 4.4).
- **Primeira vitória em cada dificuldade e dragão (uma vez):** Diamantes 20, 30, 40, 60, 80, 120, 180, 300 (5★ a 12★), mais **1 Ticket do Desejo** a cada degrau a partir da 7★ (2 na 11★ e 3 na 12★). Vencer a **12★ dos dois dragões** dá o título **"Caçador de Dragões"**.
- **Primeira vitória do dia:** Fragmentos em dobro.

### 3.3 Quanto isto rende (conta de cabeça, a simulação refaz)
Um jogador que usa as 8 entradas diárias e a Varredura faz, por dia, 8 vitórias; na 12★ são 14 dias, ~112 vitórias, mais ~84 se comprar as 6 entradas extras diárias.
- **Lendário:** na 9★ a 12★, vem em poucos dias. **Mítico:** ~4 sorteios bons na 11★ e 12★, o que fecha **um conjunto Mítico** de um dragão na temporada.
- **Divino:** ~1,5 a 3 unidades na temporada. O Divino completo (6 peças com 1 Essência cada) de um dragão é **objetivo de mais de uma temporada**; é o topo e a razão de voltar. Se você quiser mais rápido, os botões são: unidades por peça, a garantia (80), o número de entradas.

## 4. Crafting: a Forja do Dragão

### 4.1 O que se fabrica
Para **cada dragão**: **6 armas** (uma por categoria: espada grande, katana, lança, espada e escudo, grimório, cajado) e **5 peças de armadura** (elmo, peitoral, luvas, perneiras, botas), cada uma em **7 raridades**. Cada peça de armadura tem a raridade como degrau: **são 11 equipamentos por dragão, cada um subindo em 7 degraus** (77 fabricações por dragão, as baixas bem baratas).

### 4.2 A regra de evolução (como você pediu)
`peça da raridade anterior` + `materiais novos da raridade` + `Fragmentos` + `ouro` → `peça da raridade seguinte`. A peça anterior é **consumida**. A Comum nasce direto dos materiais. Os materiais de raridade inferior **não** são pedidos de novo.

### 4.3 Receitas (unidades do material da raridade que se fabrica)
Arma (peitoral e perneiras: ×1,5, arredondado para cima; elmo, luvas e botas: ×0,5, mínimo 1):

| Fabricar | Material novo | Fragmentos | Ouro |
| --- | ---: | ---: | ---: |
| Comum | 8 | 10 | 1.000 |
| Raro | 6 | 25 | 2.500 |
| Muito raro | 4 | 60 | 6.000 |
| Épico | 3 | 140 | 15.000 |
| Lendário | 2 | 320 | 40.000 |
| Mítico | 2 | 700 | 100.000 |
| Divino | 1 | 1.400 | 250.000 |

- **Atributos por raridade:** os pontos sorteados seguem as faixas que já existem (Comum 1 a 9 … Mítico 101 a 150, Divino 151 a 220). O **dano fixo** da arma e o atributo fixo da armadura seguem a base da estrela equivalente: Comum 5★ (59), Raro 6★ (111), Muito raro 7★ (120), Épico 8★ (129), Lendário 9★ (141), Mítico 11★ (174), **Divino 12★ (204, +5%)**.
- **Habilidades de armadura:** o conjunto soma 5 / 6 / 8 / 9 / 10 / 12 / 13 níveis de Comum a Divino (12 e 13 são os totais atuais do Mítico e do Divino).
- **Customização:** Mítico até +20 e Divino até +40 pontos, como as outras (Bilhetes que já existem).
- **Gemas:** os encaixes normais; **a peça Divina ganha 1 encaixe extra**, regra do Divino.
- **Bônus de conjunto:** **só no Divino**, igual aos outros conjuntos (2, 4, 5 e 6 peças; a 6ª é a passiva única do dragão, a arma Divina conta como a sexta peça).

### 4.4 A Troca de materiais (sumidouro e piso)
Fragmentos compram material de Comum a Épico: 10, 30, 90 e 270 por unidade (limite de 30 trocas por dia para não anular a caçada). **Não** se compra Lendário, Mítico nem Divino. Isso tira a frustração das raridades baixas sem encostar no topo.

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

## 6. Artes: levantamento (só planejado; nada foi feito)

**Já existem e serão reaproveitadas (do Yuri):** a forma de cada dragão (parado e ataque), o cenário da temporada, o pergaminho, os botões e molduras da Torre e a arte de raridades atual.

**Por código, sem arquivo novo:** estrelas ★, cartões de dificuldade, barras de chance, cadeado (já existe), contador regressivo, ticket de Entrada (SVG), moldura e halo por raridade (CSS, inclusive o halo do Divino), brilho das peças fabricadas, tinta por dragão (dourado e carmesim) nos materiais, efeitos de dano por elemento (já existem).

| # | Categoria | Arte | Onde usa | Arquivos |
| ---: | --- | --- | --- | ---: |
| A | Ícones de armas | 6 categorias × 2 dragões, **1 desenho por arma** (a raridade muda por moldura, halo e cor, por código) | Forja, mochila, ficha, luta | **12** |
| B | Ícones de armaduras | 5 peças × 2 dragões, 1 desenho por peça | Forja, mochila, ficha | **10** |
| C | Materiais | 7 formas (escama, garra, presa, olho, coração, chifre, essência), **uma só por raridade, tingida por código** em dourado ou carmesim | Forja, drops, mochila | **7** (ideal 14: um por dragão) |
| D | Fragmentos | 1 ícone, tingido por dragão | custo da Forja, Troca | **1** |
| E | Interface | **nenhuma**: reaproveita pergaminho, botões, cadeado e fundo da temporada (escurecido, com degradê do lado do dragão) | tela toda | 0 |
| F | Ilustrações | **nenhuma obrigatória.** Opcional: 1 arte do conjunto completo de cada dragão (cabeçalho da Forja) | topo da Forja | 0 (ideal 2) |
| G | Arena | reaproveita o cenário da temporada recortado (sem arquivo novo) | luta | 0 (ideal 1 arena por dragão) |
| | | | **Mínimo** | **30** |

- **Imagens dos equipamentos (preview):** a pré-visualização usa o próprio ícone ampliado com o halo da raridade; não há ilustração separada.
- **Total mínimo: 30 arquivos** (12 + 10 + 7 + 1). Ideal, com variações por dragão nos materiais e as duas artes do conjunto: **34 a 38**.
- **Como fazer:** os 22 ícones de equipamento e os materiais em pixel art, na perspectiva e no estilo das 40 armas do Grau II, **provisórios até você mandar a final** (regra do projeto). Se você tiver preferência por gerar as armas no ElevenLabs e pixelar com o codixel (como as 40 finais), é só dizer; nunca vídeo.
- **Não há vídeo nem animação nova de monstro**: os dragões já têm.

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

## 8. Decisões que preciso de você
1. **8 dificuldades com a 5★ e a 6★ abrindo juntas** (como proposto), ou 7 sem a 5★?
2. **Entradas:** 8 por dia (guardam até 24), extra por 15 Diamantes (até 6/dia)? Menos ou mais?
3. **Garantia** (Divino em 80 vitórias na 12★; Mítico em 40) ou sem garantia?
4. **Varredura** liberada depois de vencer com mais de 50% da vida?
5. **Quantas peças Divinas** por temporada você quer que um jogador médio alcance (hoje, 1 a 3)?
6. **Fim da temporada:** os equipamentos e materiais ficam; Entradas e Fragmentos somem. Pode?
7. **Quantos materiais por dragão:** 7 (proposto) ou materiais diferentes por estrela?
8. **Arte:** o mínimo (30) ou o ideal? E as armas no ElevenLabs ou pixel art por código?
9. **Nome:** "Escama de Ouro Gasta", "Essência Ancestral", "Essência Devorada" e os nomes das peças são provisórios. O ancestral é mesmo **Kaldrun**?
