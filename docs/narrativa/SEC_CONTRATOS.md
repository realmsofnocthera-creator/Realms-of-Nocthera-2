# MISSÕES SECUNDÁRIAS — LOTE 7: CONTRATOS DE CAÇA

**HC-01 a HC-07.** **Status:** **[PROPOSTA]** aguardando aprovação. Na árvore de secundárias entram como **Em desenvolvimento** até a aprovação. Valores são ocultos e são propostas. Regras gerais em `SECUNDARIAS_PLANO.md`. Este é o **último lote**: com ele, as 60 missões estão escritas.

**Mecânica comum dos contratos [PROPOSTA]:**
- Cada contrato nasce de um **quadro de contratos** (uma entrada curta: o que pede, quanto paga).
- Tem **duas pistas de rastreio** e uma **virada**: a criatura não é o que o contrato diz.
- O Guardião escolhe entre **matar**, **poupar** e uma **terceira saída**. Matar é sempre uma opção legítima e paga melhor; poupar custa dinheiro ou tempo.
- Os contratos somam ao contador `eco_spared` (criaturas poupadas, de 0 a 7). **Nenhum contrato é condição única** de nada: o contador só aparece no **epílogo do mundo**.
- A recompensa é **narrativa e pequena**: moedas, uma reputação, um verbete do diário sobre a criatura. Mortes de animais não alteram os finais.
- São os **menos numerosos** e os menos conectados à trama, como pedido: cada um é uma história de dez minutos sobre **caçar o que não deveria ser caçado**.

**Ajuste ao plano:** HC-01 passa para o quadro de contratos da estrada do Sul, para existir nas duas rotas. HC-06 só existe no Caminho das Aldeias e no Pântano; HC-07, só na Estrada Imperial e na Rota dos Dragões.

| ID | Título | Onde | Abre e fecha |
|---|---|---|---|
| HC-01 | O Javali de Três Sombras | Estrada do Sul | Caps. IV–VI |
| HC-02 | A Matilha Muda | Trigalva | Caps. VII–IX |
| HC-03 | O Siluro de Elaris | Bacia de Elaris | Caps. VII–IX |
| HC-04 | A Fera Queimada de Reth | Planícies de Arvend | Caps. X–XII |
| HC-05 | O Contrato Duplo | Planícies de Arvend | Caps. X–XII |
| HC-06 | O Gigante de Lama | Charcos de Namar | Cap. XII |
| HC-07 | A Cabra-de-Pedra | Estrada do norte | Cap. XIII |

---

## HC-01 — O JAVALI DE TRÊS SOMBRAS

**Resumo.** Um javali gigante destrói as hortas de uma vila de estrada, e só é visto como três sombras ao anoitecer.

**Acesso.** Caps. IV–VI, no quadro de contratos da estrada do Sul (na Rota A, a caminho de Eldervar; na B, a caminho de Namar). A entrada diz: *"Javali, três sombras. Destrói hortas. 40 coroas."*

**Desbloqueio.** Abre no Cap. IV; fecha ao começar o Cap. VII.

**Desenvolvimento.**
1. **O quadro.** O chefe da vila (figurante) mostra as hortas pisadas e uma cerca nova, que ele ergueu há um mês. **Escolha:** examinar as hortas primeiro (acha o rastro de **três** animais, um grande e dois pequenos); falar com o chefe (ele se irrita); rondar à noite.
2. **O rastro.** **Pista 1:** o rastro grande é de uma **fêmea**, e os dois pequenos, de leitões. **Pista 2:** a cerca fecha um corredor que os animais usam há anos, e a trilha leva ao norte.
3. **A noite.** No escuro, o Guardião vê as três sombras: a javalina encurralada contra a cerca, com os leitões. Ela não ataca, só rosna.
4. **O que fazer.** **Escolha importante:**
 - **Matá-la**, pagando-se as quarenta coroas. Os leitões morrem de fome. `boar_killed`.
 - **Abrir a cerca** para os três passarem. Perde-se o pagamento, e o chefe protesta, mas as hortas deixam de ser pisadas. `boar_passed`; `eco_spared` +1.
 - **Levá-los à floresta**, como um guia, e voltar para dizer ao chefe que o contrato foi cumprido. `boar_led`; `eco_spared` +1.

**Desfechos.** Morta · passou · levada.

**Flags.** `hc01_clues` (0 a 2), `boar_killed`, `boar_passed`, `boar_led`; `eco_spared`.

**Perda.** Fecha ao começar o Cap. VII.

**Tendência.** Laço +1 (passou ou levada). Nenhuma na morte.

**Ecos.** Epílogo do mundo, pelo contador `eco_spared`.

**Verbete do diário.** *O Javali de Três Sombras.*

**NPCs secundários.** Nenhum. O chefe da vila é figurante sem código.

**Avaliação crítica.** *Ponto forte:* a virada é concreta (era uma mãe). *Risco:* a lição ficar óbvia. *Mitigação:* matar paga bem e o jogo não castiga quem mata.

---

## HC-02 — A MATILHA MUDA

**Resumo.** Lobos que não uivam levam ovelhas em silêncio, em Trigalva.

**Acesso.** Caps. VII–IX, em Trigalva. Um pastor (figurante) oferece **trinta coroas** pela cabeça do líder: *"Eles não fazem barulho. Isso me dá mais medo que o uivo."*

**Desbloqueio.** Abre no Cap. VII; fecha ao começar o Cap. X.

**Desenvolvimento.**
1. **O redil.** Ovelhas desaparecidas sem um grito. **Pista 1:** o rastro dos lobos é reto, sem desvios, como quem anda sem farejar. **Pista 2:** os lobos não comem as ovelhas; só as **afastam** do redil.
2. **A noite.** O Guardião espera. A matilha chega, **silenciosa**, os olhos fixos no norte. Um lobo para, olha, e segue.
3. **A explicação.** Os lobos **ouvem a Chamada**. Eles não caçam: **caminham**. **Escolha:** seguir a matilha (descobre o corredor e as pegadas de outros animais); falar com o pastor (ele não entende); consultar Nerys ou Vesemir (se presentes).
4. **O que fazer.** **Escolha importante:**
 - **Matar o líder**, como pede o contrato. A matilha se dispersa e se perde. `wolves_killed`.
 - **Guardar o redil** até a matilha passar, sem matar. `wolves_guarded`; `eco_spared` +1.
 - **Seguir a matilha** até o corredor e vê-la atravessar. `wolves_followed`; `eco_spared` +1.

**Desfechos.** Líder morto · guarda · seguida.

**Flags.** `hc02_clues` (0 a 2), `wolves_killed`, `wolves_guarded`, `wolves_followed`; `eco_spared`.

**Perda.** Fecha ao começar o Cap. X.

**Tendência.** Saber +1 (seguida). Nenhuma nos outros.

**Ecos.**
- **Cap. IX (o conselho da equipe):** com `wolves_followed`, Godric acrescenta ao mapa que **os animais também ouvem**, o que reforça a hipótese de que a Chamada não age só em gente.

**Verbete do diário.** *A Matilha Muda.*

**NPCs secundários.** Nenhum.

**Avaliação crítica.** *Ponto forte:* mostra a Chamada em animais, com o silêncio da Estação (pássaros) em escala maior. *Risco:* repetir IN-05. *Mitigação:* aqui são lobos, e o contrato pede a cabeça de um líder que não é o culpado.

---

## HC-03 — O SILURO DE ELARIS

**Resumo.** Um peixe do tamanho de uma balsa bloqueia a travessia do rio.

**Acesso.** Caps. VII–IX, na Bacia de Elaris. Odo, o barqueiro, quer matá-lo: *"Ele prende o cabo da balsa. Perdi três travessias."* O contrato paga **vinte coroas** e uma travessia grátis.

**Desbloqueio.** Abre no Cap. VII; fecha ao começar o Cap. X.

**Desenvolvimento.**
1. **O cabo.** A balsa está parada, e o cabo se agita, preso a algo embaixo. **Pista 1:** a água perto do cabo está **turva de ovas**.
2. **O mergulho.** O Guardião (ou Odo) vê o siluro: velho, **cego de um olho**, preso entre as raízes do cais, rodeado de **milhares de ovas**. **Pista 2:** é a última grande fêmea do trecho. O rio encolheu, e os cascos antigos (EX-03) cobriram o resto do fundo.
3. **A decisão de Odo.** Ele hesita. **Escolha:** insistir no contrato (Odo +0, mas ele não reclama); contar o que viu (Odo +1); dizer que a escolha é dele (Odo +2).
4. **O que fazer.** **Escolha importante:**
 - **Matar o siluro.** A balsa volta a andar. `siluro_killed`.
 - **Mudar o cabo** para um ponto a montante, com uma noite de trabalho. O siluro desova, e a balsa não é mais prejudicada. `siluro_moved`; `eco_spared` +1; Odo +2.
 - **Pedir que Odo espere** o fim da desova, três dias. Ele aceita, mas perde trabalho. `siluro_waited`; `eco_spared` +1; Odo +1.

**Desfechos.** Morto · cabo movido · espera.

**Flags.** `hc03_clues` (0 a 2), `siluro_killed`, `siluro_moved`, `siluro_waited`; `eco_spared`.

**Perda.** Fecha ao começar o Cap. X.

**Tendência.** Laço +1 (cabo movido). Nenhuma nos outros.

**Ecos.** Epílogo do mundo, pelo contador. Odo (se vivo) comenta o peixe no Cap. IX.

**Verbete do diário.** *O Siluro de Elaris.*

**NPCs secundários.** Nenhum; Odo já existe.

**Avaliação crítica.** *Ponto forte:* a virada ecológica (o rio que encolheu) liga o contrato ao tema de EX-03. *Risco:* Odo parecer um vilão. *Mitigação:* ele quer trabalhar, e a missão dá espaço para ele escolher.

---

## HC-04 — A FERA QUEIMADA DE RETH

**Resumo.** Uma criatura chamuscada ronda o posto silencioso, fugindo da fumaça.

**Acesso.** Caps. X–XII, nas Planícies de Arvend, depois da queda de Reth. Refugiados oferecem **vinte e cinco coroas**: *"Uma coisa queimada rondando de noite. Já atacou duas carroças."*

**Desbloqueio.** Abre no Cap. X; fecha ao começar o Cap. XIII.

**Desenvolvimento.**
1. **As carroças.** Duas carroças viradas, rastros de patas fundas. **Pista 1:** as marcas de **queimadura** nos arreios são de **tocha**, não de dragão.
2. **A trilha.** Cheiro de pelo queimado. **Pista 2:** a criatura é um **grande cervo** de chifres retorcidos, com metade do corpo cauterizado.
3. **O encontro.** Ela está aterrorizada, de olhos brancos, escondida num cercado quebrado. Cada vez que o vento traz fumaça de um povoado, **investe**. **Escolha:** acalmá-la com a voz (arriscado); atirar de longe; oferecer água.
4. **O que fazer.** **Escolha importante:**
 - **Dar-lhe o fim de misericórdia.** Rápido e limpo. `stag_mercy`.
 - **Levá-la até a floresta**, longe da fumaça, onde ela possa se esconder. `stag_led`; `eco_spared` +1.
 - **Usá-la como isca** contra uma patrulha imperial que vagueia perto, e ela morre. `stag_bait`; Poder +0.

**Desfechos.** Misericórdia · floresta · isca.

**Flags.** `hc04_clues` (0 a 2), `stag_mercy`, `stag_led`, `stag_bait`; `eco_spared`.

**Perda.** Fecha ao começar o Cap. XIII.

**Tendência.** Laço +1 (floresta). Nenhuma nos outros.

**Ecos.** Epílogo do mundo, pelo contador.

**Verbete do diário.** *A Fera Queimada.*

**NPCs secundários.** Nenhum.

**Avaliação crítica.** *Ponto forte:* a guerra chega aos animais, que não escolheram. *Risco:* a isca parecer uma opção cruel demais. *Mitigação:* é rara, tem custo moral, e o jogo a registra sem comentário.

---

## HC-05 — O CONTRATO DUPLO

**Resumo.** Duas partes contrataram a caça da mesma fera: o Império e Eldervar.

**Acesso.** Caps. X–XII, nas Planícies de Arvend. **Corvin Hask** (se vivo) ou um substituto oferece uma divisão: *"Dois contratos para o mesmo animal. Um paga em ouro; o outro, em pão."*

**Desbloqueio.** Abre no Cap. X; fecha ao começar o Cap. XIII.

**Desenvolvimento.**
1. **Os contratos.** Um intendente imperial (figurante) oferece **cinquenta coroas** pelo couro de um **urso-de-ferro**, um animal de pelagem rija. Um capitão de Eldervar oferece **trinta coroas** e a dispensa de uma dívida. **Pista 1:** o couro serve de estandarte.
2. **A fera.** **Pista 2:** o urso é **idoso**, e rondava a aldeia da qual o capitão fala, mas nunca a atacou.
3. **O conflito.** Os dois chegam ao mesmo tempo, na clareira, com homens armados. **Escolha:** falar com o intendente (Konrad +1 se ele lhe der ouvidos); com o capitão (Brenna +1); com Corvin (se vivo; Corvin +1).
4. **O que fazer.** **Escolha importante:**
 - **Matar o urso** e entregar o couro ao Império. Poder +1; Konrad +1. `bear_empire`.
 - **Matar o urso** e entregar o couro a Eldervar. Laço +1; Brenna +1. `bear_south`.
 - **Matar e queimar o couro**, para ninguém ficar com ele. Ambos os lados ficam furiosos. `bear_burned`.
 - **Poupar o urso**, e dizer aos dois que ele fugiu. `bear_spared`; `eco_spared` +1.

**Desfechos.** Império · Eldervar · queimado · poupado.

**Flags.** `hc05_clues` (0 a 2), `bear_empire`, `bear_south`, `bear_burned`, `bear_spared`; `eco_spared`.

**Perda.** Fecha ao começar o Cap. XIII.

**Tendência.** Poder +1 (Império) **ou** Laço +1 (Eldervar), no máximo um. Nenhuma nos outros.

**Ecos.**
- **Cap. XI (Konrad e a ordem):** com `bear_empire`, o intendente imperial fala bem do Guardião; com `bear_burned`, a notícia chega aos dois lados.

**Verbete do diário.** *O Urso-de-Ferro.*

**NPCs secundários.** Nenhum novo. Corvin (CAM-3) aparece se vivo.

**Avaliação crítica.** *Ponto forte:* o mesmo animal dá a escolha entre dois lados da guerra. *Risco:* parecer outra missão de lado. *Mitigação:* o urso não tem lado, e a saída mais sábia é fazê-lo desaparecer.

---

## HC-06 — O GIGANTE DE LAMA

**Resumo.** Um gigante de lama bloqueia a estrada da caravana nos Charcos de Namar.

**Acesso.** Cap. XII, **só no Caminho das Aldeias ou no Pântano de Nythara**. Bram (na primeira) ou um guia (no segundo) avisa: *"Ele acorda com roda de carroça. É o brejo se defendendo."*

**Desbloqueio.** Abre no Cap. XII; fecha ao começar o Cap. XIII (só no Caminho das Aldeias ou do Pântano).

**Desenvolvimento.**
1. **A estrada.** Uma poça enorme ocupa o caminho. As carroças afundam. **Pista 1:** a lama **se mexe** quando as rodas passam.
2. **A criatura.** Ela se levanta: um gigante de lama, com juncos nas costas e olhos de água. **Pista 2:** ela não ataca quem anda leve; só reage a **peso e barulho**.
3. **A caravana.** Os condutores querem forçar a passagem a ferro. **Escolha:** conter os condutores (o Guardião fala; Laço +1); ajudar a descarregar as carroças; deixar que tentem.
4. **O que fazer.** **Escolha importante:**
 - **Atravessar a pé, à noite**, com as rodas enroladas em trapos, e levar as carroças vazias, uma de cada vez. `giant_crossed`; `eco_spared` +1.
 - **Chamar Bram**, que acalma o gigante com lanternas. Exige Bram na caravana. `giant_lanterns`; `eco_spared` +1.
 - **Matar o gigante**, a ferro e fogo. Custa duas carroças e feridos. `giant_killed`. Nythara se ofende.

**Desfechos.** Atravessado · lanternas · morto.

**Flags.** `hc06_clues` (0 a 2), `giant_crossed`, `giant_lanterns`, `giant_killed`; `eco_spared`.

**Perda.** Fecha ao começar o Cap. XIII.

**Tendência.** Laço +1 (atravessado ou lanternas). Nenhuma na morte.

**Ecos.**
- **Cap. XII (o Pântano de Nythara):** com `giant_killed`, as Morvárias dizem *"Ele era nosso"* ao receber o Guardião; sem a morte, nada muda.

**Verbete do diário.** *O Gigante de Lama.*

**NPCs secundários.** Nenhum.

**Avaliação crítica.** *Ponto forte:* a natureza se defende sem ser monstro. *Risco:* as Morvárias ganharem uma fala demais. *Mitigação:* a fala é de uma linha, e só no caso de morte.

---

## HC-07 — A CABRA-DE-PEDRA

**Resumo.** Na neve, a caça é uma cabra de pedra. A Grande Caça já passou por ali.

**Acesso.** Cap. XIII, **só na Estrada Imperial ou na Rota dos Dragões**. Cassian (na primeira) ou Orruveth (na segunda) falam dela: *"Uma criatura do Caos"* ou *"uma das nossas"*.

**Desbloqueio.** Abre no Cap. XIII; fecha ao começar o Cap. XIV (só na Estrada Imperial ou na Rota dos Dragões).

**Desenvolvimento.**
1. **A neve.** Pegadas fundas, cascos duplos, e pedaços de pelo cinzento colados à rocha. **Pista 1:** a criatura pastoreia nas **raízes mornas** (EX-09, se feita).
2. **A cabra.** Uma cabra maior que um cavalo, com a pele dura como xisto. Ela está **cercada por soldados** da Grande Caça, que a tomam por criatura do Caos. **Pista 2:** ela é um **herbívoro**, e a pedra da pele é só camuflagem.
3. **O conflito.** Cassian, se presente, crê sinceramente que ela é uma ameaça. Orruveth, se presente, diz que é um **animal sagrado dos Picos**. **Escolha:** ouvir Cassian (Cassian +1); ouvir Orruveth (Orruveth +1); examinar a cabra (a pista é clara).
4. **O que fazer.** **Escolha importante:**
 - **Entregá-la à Grande Caça.** Cassian +2; Poder +1. `goat_hunted`.
 - **Afugentá-la** para a montanha antes que os soldados atirem. `goat_driven`; `eco_spared` +1; Cassian −1 se presente.
 - **Escondê-la** das duas partes, em uma fenda. `goat_hidden`; `eco_spared` +1.

**Desfechos.** Caçada · afugentada · escondida.

**Flags.** `hc07_clues` (0 a 2), `goat_hunted`, `goat_driven`, `goat_hidden`; `eco_spared`.

**Perda.** Fecha ao começar o Cap. XIV.

**Tendência.** Poder +1 (caçada) **ou** Laço +1 (afugentada ou escondida), no máximo um.

**Ecos.**
- **Cap. XIII (a subida):** com `goat_driven` ou `goat_hidden`, Orruveth (se presente) agradece em silêncio; com `goat_hunted`, ela vira as costas.
- **Epílogo do mundo:** contador `eco_spared`.

**Verbete do diário.** *A Cabra-de-Pedra.*

**NPCs secundários.** Nenhum.

**Avaliação crítica.** *Ponto forte:* fecha os contratos com a mesma pergunta do primeiro: quem decide o que é uma ameaça? *Risco:* simplificar Cassian. *Mitigação:* ele crê, de verdade, e sua escolha é humana.

---

## Resumo do lote

**Flags novas:** `hc01_clues` a `hc07_clues`, `boar_killed`, `boar_passed`, `boar_led`, `wolves_killed`, `wolves_guarded`, `wolves_followed`, `siluro_killed`, `siluro_moved`, `siluro_waited`, `stag_mercy`, `stag_led`, `stag_bait`, `bear_empire`, `bear_south`, `bear_burned`, `bear_spared`, `giant_crossed`, `giant_lanterns`, `giant_killed`, `goat_hunted`, `goat_driven`, `goat_hidden`; contador `eco_spared` (0 a 7).

**Tendência:** cada contrato soma no máximo +1. Laço: HC-01, HC-03, HC-04, HC-06; Saber: HC-02; Poder ou Laço: HC-05, HC-07. O limite de +3 por contador vale.

**NPCs:** nenhum NPC novo. Os contratos não criam SEC nem FIG.

**Alterações em capítulos já aprovados (a confirmar):** nenhuma cena fixa. Ecos nos Caps. IX, XI, XII e XIII e no epílogo do mundo.

## Para sua aprovação

1. **A mecânica comum** (quadro de contratos, duas pistas, virada, matar legítimo, `eco_spared` só no epílogo)?
2. **HC-01, HC-02 e HC-03:** as viradas (a mãe, a Chamada nos lobos, o peixe que desova)?
3. **HC-04:** a isca como opção rara e cruel?
4. **HC-05:** o urso-de-ferro e as quatro saídas?
5. **HC-06:** o gigante de lama como defesa de Nythara e a fala das Morvárias?
6. **HC-07:** a cabra-de-pedra e o animal sagrado dos Picos?
7. **`eco_spared`:** o contador aparecer só no epílogo do mundo?
