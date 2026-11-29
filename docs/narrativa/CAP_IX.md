# CAPÍTULO IX — O NORTE NÃO RESPONDE

**Fecha o Ato III.** **Status:** **[PROPOSTA]** para aprovação. Na árvore, tudo o que é novo entra como **Planejado**. Valores são ocultos e são propostas.

---

## 1. Conceito

A falsa paz se rompe. As migrações recomeçam, outros dragões ancestrais cruzam o céu rumo ao norte, e as cartas do Sul ao Império ficam sem resposta. **"O Norte não responde"** tem dois sentidos: as montanhas geladas onde o dragão demoníaco se esconde, e o Império que cala antes de atacar. O capítulo termina quando o último posto de vigia da fronteira deixa de responder.

## 2. Função narrativa

- **Rompe a calma:** a crise não acabou (P1, P2) ou o mundo não sabe que não acabou (P3, P4).
- **Revela que os outros dragões não fogem, vão vigiar.** A mesma lógica de Kaldrun, em escala maior.
- **Faz o jogador escolher aliados**, e portanto os rumos dos finais (a primeira vez que a tendência recebe pesos explícitos).
- **Planta a ironia da profecia de Vesemir:** o que "todo homem busca" é ser chamado pelo nome, e isso também é a arma da criatura.
- **Termina com a invasão** (ponto fixo) começando.

## 3. Personagens

| Personagem | Papel |
|---|---|
| Odo Wickham | O barqueiro da Ponte de Avelorn, a voz do povo |
| Thalvar Kess | Revela o que os dragões vão fazer (ou não, se há ressentimento) |
| Piers Tallowmere | O mercador de Eldraven, que vende informação |
| Ilse Corrow | A cartomante |
| Godric, Vesemir, Edran/Rhys, Nerys | A equipe e o mapa das migrações |
| Alaric, Brenna, Ilaria, Osric | O Sul sem resposta |
| Evelyne, Orlan | Nocthera como aliada possível |
| Aurelian | A Igreja que duvida |
| Orruveth | Os Picos, longe |
| Corvin e a autoridade (R1/R2/R3) | Os arqueiros na ponte |

---

## 4. Desenvolvimento

**1. Os corredores de migração.** Dez dias depois da festa. Na **Ponte de Avelorn**, o rio está cheio de animais atravessando para o norte, em silêncio. **Odo Wickham** conduz a balsa. A sombra de **três dragões ancestrais** passa alta, rumo ao norte. Pânico. Na ponte, os arqueiros da autoridade (R1, os remanescentes de Corvin; R2, a guarda da comissão; R3, o esquadrão do tenente) erguem os arcos. **Escolha importante:**
 - **Impedir os arqueiros.** `dragons_spared` +1; Thalvar +2 mais tarde; atrito com a autoridade (Severan nota que "o Sem-Nome atrapalha caçadas").
 - **Ajudar o povo a atravessar, ignorando os dragões.** Odo +2; um dragão é atingido e cai nas colinas (flag `dragon_shot`).
 - **Deixar a autoridade decidir.** Os arqueiros atiram e um dragão cai. A omissão de novo (Thalvar −1).

**2. O terreno vazio** *(se `edran_land_invite`)*. Em Trigalva, Edran mostra o terreno que quer comprar: um campo sem um único pássaro. "Eu tinha pensado que ia ouvir os pássaros daqui." Silêncio. Sem escolha.

**3. O mercador de Eldraven.** **Piers Tallowmere**, cansado: as caravanas do norte pararam, e há depósitos imperiais sendo erguidos na fronteira. **Escolha:** pagar (Piers +2; flag `intel_depots`); ameaçar (Piers −2; informação parcial); recusar (sem informação).

**4. A cartomante** *(opcional)*. **Ilse Corrow**, no mercado, não pergunta o nome: "Você não tem nome. As cartas riram." Responde uma pergunta. **Escolha:**
 - **"O que Vesemir vai encontrar?"** *"Ao norte, alguém vai chamá-lo pelo nome. Ele vai responder."* É a profecia em duas leituras: o que todo homem busca, e a arma da criatura.
 - **"O que sou eu?"** *"Um que ainda não foi chamado."*
 - **"O que viu atrás do véu?"** *"Não pergunte. Se eu disser, ele me ouve."*

**5. O que Thalvar tem a dizer.** O ferreiro traz notícias: os dragões **não fogem, vão vigiar**. É a tradição dos Picos: o primeiro dragão, o das Raízes Eternas, segurou o selo, e seus descendentes herdam o dever. Conforme o desfecho da dobradiça 3:
 - **P3 ou P4:** Thalvar fala diretamente e convida o Guardião aos Picos, onde Orruveth sabe "como se mata o que sobe das raízes".
 - **P1 ou P2:** Thalvar é hostil. **Escolha:** pedir perdão sem pedir nada (Thalvar +3: ele conta a verdade como um presente); pedir a informação direto (Thalvar −1: recusa); deixá-lo (sem revelação).

**6. O conselho da equipe.** Godric traz o mapa: as linhas de migração convergem em **Althor**; os parasitas expelidos rastejam para lá. Vesemir quer ir já. Nerys quer ficar com os doentes. Edran (ou Rhys) quer defender Salgueira.
 - **P1 ou P2:** Godric: "O dragão morreu e o fenômeno continua. A hipótese estava errada." O peso volta ao Guardião.
 - **P3 ou P4:** a equipe sabe. Godric: "Preciso de fatos, não de visões." Alaric ouve; Osric descarta; Evelyne quer ver.

**7. A quem pedir ajuda.** **Escolha importante.** Cada opção soma a uma **tendência** (Laço, Saber, Fuga, Poder; valores propostos e ocultos):
 - **Alaric e o Sul.** Laço +2. Brenna mobiliza; Ilaria vira aliada (`south_ready` +1).
 - **Evelyne e Nocthera.** Poder +2. Orlan e mágicos como conselheiros (`nocthera_ally`). Custo: Evelyne cobra um favor em Althor (flag `evelyne_favor`).
 - **Orruveth e os Picos.** Saber +2, Fuga +1. Uma viagem de cerca de seis dias ao extremo noroeste (`draconian_ally`). **O Guardião estará longe de Salgueira** quando o ataque vier.
 - **Aurelian e a dissidência da Igreja.** Laço +1, Saber +1. A dúvida cresce dentro da Igreja (`aurelian_ally`).
 - **Ninguém: preparar Salgueira.** Laço +1. Evacuação planejada com Halric (`salgueira_prepared`): mais aldeões vivos, mas **não Wren**.

**8. O Posto de Reth não responde.** Alaric escreveu três cartas a Severan, sem resposta. O **Posto de Vigia de Reth**, nas Planícies de Arvend, deixa de sinalizar. À noite, fumaça no horizonte. Brenna: "O Império cruzou a fronteira." Wren, no telhado, lia luzes pequenas na orla da floresta: eram os escoteiros. Fim do Ato III.

---

## 5. Dimensão emocional e filosófica

- **O jogador deve sentir:** o aperto de quem vê o céu cheio de dragões e as cartas sem resposta; a vergonha ou o alívio de ter ou não impedido os arqueiros; e o peso de escolher **quem** pedir ajuda, sabendo que cada um custa algo.
- **Questões:** *quem vigia o que sobe das raízes?* *Existe um conhecimento que não deveria ser buscado?* (os Picos); *o nome que cura também pode prender* (a leitura de Ilse).
- **Tema do Guardião:** ele escolhe com quem a história o mantém. Cada aliado é um modo de ser chamado.

## 6. Efeitos em chaves

| Escolha | Efeito |
|---|---|
| Arqueiros | `dragons_spared` ou `dragon_shot`; Thalvar |
| Mercador | `intel_depots` |
| Cartomante | A profecia em duas leituras; Ilse |
| Thalvar | A verdade sobre os dragões, ou não |
| Aliados | Tendência (+2/+1) e flags de aliança; onde o Guardião está no Ato IV |

## 7. Continuidade e ganchos para o Ato IV

- **Fixos:** a invasão; Wren morre; Edran (A) morre se a cura foi adiada; a fissura em Althor.
- **Onde o Guardião está no Capítulo X** depende da escolha de aliados: com Alaric (Eldervar), com Evelyne (a caminho de Nocthera), nos Picos (longe), com Aurelian (Trigalva) ou em Salgueira.
- **Salgueira:** em `salgueira_prepared`, mais aldeões saem antes; Wren volta para buscar o caderno (o mapa do norte) e não sai. Detalhes no Capítulo X.
- **Pistas pequenas:** o "ele me ouve" de Ilse; a fumaça de Reth; as luzes na orla.

## 8. Avaliação crítica

**Pontos fortes.** O fim do Ato III é uma encruzilhada de aliados, e cada um custa algo. A leitura dupla da profecia amarra o tema. "O Norte não responde" tem dois sentidos que se encontram no último beat.

**Riscos e correções.**
- **A escolha de aliados pode parecer um menu.** Mitigação: cada opção tem custo real (os Picos significam estar longe de Salgueira; Evelyne cobra um favor).
- **O capítulo reúne muitas cenas.** Mitigação: duas são opcionais (a cartomante, o terreno); a ponte e o mercador são curtas.
- **A leitura da profecia entrega a surpresa de Althor.** Mitigação: é ambígua; Vesemir lê só uma metade.
- **Quem escolhe os Picos pode sentir que "puniu" Wren.** Mitigação: a história é clara sobre o custo; o conhecimento tem preço, e o jogo não mente sobre isso.

## 9. Para sua aprovação

1. O título "O Norte Não Responde" serve?
2. A estrutura (ponte, mercador, cartomante, Thalvar, equipe, aliados, Reth)?
3. A **leitura de Ilse**: "alguém vai chamá-lo pelo nome. Ele vai responder", ligando a profecia à criatura de Althor?
4. **Os outros dragões vão vigiar, não fogem**, com Orruveth a explicar?
5. As cinco opções de aliado, e que **Orruveth e os Picos** signifiquem estar longe de Salgueira no ataque?
6. O fim do Ato III com o Posto de Reth?
