# CAPÍTULO XI — O PESO DA ORDEM

**Meio do Ato IV (Ruptura).** **Status:** **[PROPOSTA]** para aprovação. Na árvore, tudo o que é novo entra como **Planejado**. Valores e regras são ocultos e são propostas.

---

## 1. Conceito

Depois do fogo, cada um carrega uma ordem: a que Severan assinou, a que Aldric obedeceu, a que Godric dá à própria dor, a que Edran dá ao próprio corpo. O capítulo vai do íntimo ao público: começa com o **luto** e termina com a **guerra**. A pergunta que o atravessa: **o que se faz com o que se recebeu: uma ordem, um luto, um nome?**

## 2. Função narrativa

- Dá ao luto um capítulo, antes da guerra (pilar 8).
- **Resolve o destino de Edran** (morre sem cura, na Rota A) e **o que Godric se torna** (ponto planejado, com três variantes).
- Põe **a ordem escrita de Zofia** nas mãos de Aldric e vê o que ele faz.
- **Resolve o cerco de Eldervar**, o estado da guerra Norte-Sul.
- Planta o **plano do Império** de levar a guerra ao norte, em nome dos dragões.
- Aprofunda o tema do **nome**: agora honra os mortos.

## 3. Personagens

| Personagem | Papel |
|---|---|
| Maren, Godric, Vesemir | O luto; o bem que fica |
| Edran | O destino; a vontade dele |
| Aldric Vorsk | O Marechal diante da ordem |
| Zofia Karst, Teodor | Testemunhas |
| Alaric, Brenna, Osric, Ilaria | O cerco |
| Evelyne, Orlan, Lysenne, Caelith | A fuga de Lysenne |
| Severan, Cassian | A Grande Caça |

---

## 4. Desenvolvimento

**1. A chamada dos nomes.** Ao amanhecer, os sobreviventes se reúnem. O costume do povoado, tomado de Namar: cada nome dos mortos é chamado em voz alta, três vezes. Pedem ao Guardião que chame **Wren**. **Escolha:**
 - **Chamá-la pelo nome, em voz alta.** Maren +2; flag `named_wren`: é a primeira vez que ele **dá voz a um nome**. Laço +1.
 - **Pedir que Maren chame e ficar ao lado.** Maren +1.
 - **Calar.** Maren −1; a esquiva dele, de novo.
 **Vesemir** enterra o **pássaro de madeira** da irmã com Wren, e diz: "Alguém precisa guardar os que não têm mais quem os guarde." Pela primeira vez ele fala com a morta em vez de fugir de uma criança.

**2. O destino de Edran.**
 - **Rota A, sem cura:** *A última corda.* A febre o toma. Ele pede, em vez de ser amarrado, que alguém o **chame**. O Guardião chama; o parasita ainda o leva. Edran morre pronunciando o nome que deu a ele (**"Parceiro"** ou **"Novato"**). Pede: *"Queimem. Não quero alimentar aquilo."* **Escolha:** queimar o corpo (honra o desejo; `demon_weaker` +1) ou enterrá-lo (o parasita segue para o norte). O mapa do terreno perto de Trigalva passa ao Guardião: herança.
 - **Rota A, curado, ou Rota B:** Edran está vivo. Se a relação é de 25 ou mais, decide seguir com o Guardião ao norte: *"Eu prometi."* Se não, fica ajudando os sobreviventes, e o convite do terreno fica em suspenso.

**3. O que Godric se torna.** Regra proposta:
 - **Amparado:** relacionamento de 35 ou mais **e** o Guardião ficou com ele no Cap. X. Godric fica, quebrado, mas presente: entrega o posto a Halric (ou a Edran) e oferece suas notas ao Guardião: *"Fatos: o parasita, os dragões, o mapa."* Decide ir ao norte como pesquisador.
 - **Corrompido:** `parasite_kept` ou o Guardião o deixou só (e relacionamento abaixo de 35). Chega um **baú de arquivos** com o selo dos Arquivos da Igreja, "de um admirador". Godric o aceita. **Escolha:** ler antes de deixá-lo ir (flag `read_chest`: pista pequena; Saber +1); impedir e queimar o baú (Godric −3; ele fica furioso); deixá-lo ir (a omissão de novo).
 - **Obcecado** (padrão): Godric desaparece numa noite, deixando um bilhete: *"Preciso entender."* Foi estudar **a rachadura nas raízes**, sob a Caverna Muda.

**4. O Marechal e a ordem.** O Guardião cavalga sob bandeira branca ao acampamento de **Aldric**, fora de Eldervar, com **Zofia** (se viva) e **Teodor** (se `teodor_witness`). Aldric vê a ordem escrita, o selo dele, e a bênção de Cassian. Ele não diz nada por um tempo. **Escolha importante:**
 - **Mostrar-lhe em privado.** Se há a ordem e a testemunha (Teodor ou Zofia), **Aldric se volta**: suspende as queimas e ordena a retirada das aldeias. Severan o destitui; Aldric vira desertor (ou aliado).
 - **Expô-lo diante das tropas.** Ele endurece, para não perder a honra: continua a queimar e manda prender o Guardião, que vira procurado (flag `outlawed`).
 - **Levá-la ao Conselho** (Alaric e Evelyne). A ordem rompe o que resta da diplomacia: Nocthera rompe com o Império (`nocthera_ally` +1). Aldric segue endurecido.
 Sem a ordem (se foi perdida), só resta o endurecimento.

**5. O cerco de Eldervar.** A guerra se decide. Regra proposta: soma `south_ready` +1, `nocthera_ally` +1, Aldric voltado +2, `intel_depots` +1, ordem levada ao Conselho +1, Brenna viva +1; subtrai guarnição imperial de R1 −1.
 - **3 ou mais:** **Eldervar resiste.** Alaric vive; Brenna segura os portões.
 - **1 ou 2:** **Rendição negociada** por Osric, com termos: o Sul perde a independência, mas Eldervar não arde (caminho que se encaixa no Poder).
 - **0 ou menos:** **Eldervar cai.** Alaric é capturado e levado ao norte; Brenna morre nos portões. A sucessão (Ilaria) vira crise. Âncora: o jogador não o mata, mas a história o tira de cena.

**6. A fuga de Lysenne.** No caos, **Lysenne** e **Caelith** escapam. Na **Rota A**, no cerco, ao pé da muralha; na **Rota B**, na estrada. Ela pede que o Guardião a conduza. **Escolha:**
 - **Ajudá-la a fugir.** Lysenne +3; Fuga +1; custo: o favor de Evelyne piora (`evelyne_favor`).
 - **Persuadi-la a ficar e lutar.** Laço +1; sua magia segura Eldervar (+1 ao cerco).
 - **Avisar Evelyne.** Poder +1; Lysenne −3: a traição dele a ela.

**7. Fim: a Grande Caça.** Severan, em nome da "proteção contra os dragões", proclama uma **cruzada ao norte**. **Cassian** parte à frente com uma coluna de clérigos. Zofia: *"Eles vão matá-lo antes de vocês chegarem."* O Guardião, com o caderno de Wren no peito, decide: ir ao norte. Vesemir: *"Agora."*

---

## 5. Dimensão emocional e filosófica

- **O jogador deve sentir:** o silêncio depois do fogo; o luto como ritual; a ternura de ouvir um nome pronunciado; a raiva diante de uma ordem; a pressa de quem sabe que o tempo se esgotou.
- **Questões:** *quem é responsável: quem manda, quem executa, quem cala?* (Aldric); *o que resta de uma pessoa quando se perde o filho?* (Godric); *o conhecimento é fuga do luto?* (a rachadura); *o nome como honra, não só como arma.*
- **O Guardião:** ele **dá voz** a um nome pela primeira vez. É a virada do personagem que "nasceu pensando em ser desconhecido".

## 6. Efeitos em chaves

| Escolha | Efeito |
|---|---|
| Chamada dos nomes | `named_wren`; Maren; Laço +1 |
| Edran | Queimar o corpo ou enterrar; herança do terreno; ou segue ao norte |
| Godric | Amparado, corrompido (`read_chest`) ou obcecado |
| Aldric | Voltado, endurecido ou rompe com o Império (`nocthera_ally`); `outlawed` |
| Cerco | Resiste, rende-se ou cai |
| Lysenne | Fuga +1, Laço +1 ou Poder +1; `evelyne_favor` |

## 7. Continuidade e ganchos para o Capítulo XII

- **Fixos:** a morte do dragão demoníaco em Althor e a fissura; Wren; o fim do Ato IV é a **viagem ao norte**.
- **Cap. XII:** quem vai, que caminho (entre o exército, a Grande Caça e as rotas dos dragões), os Picos, Orruveth, e o primeiro contato com a neve.
- **Pistas pequenas:** o baú dos Arquivos; a bênção de Cassian na ordem; a insistência de Cassian em chegar primeiro.

## 8. Avaliação crítica

**Pontos fortes.** O luto antes da guerra respeita o ritmo. A chamada dos nomes honra o tema e dá ao Guardião a primeira palavra pública. As variantes de Godric usam o que o jogador fez antes, sem inventar novas.

**Riscos e correções.**
- **Muitos fios depois de um clímax.** Mitigação: o capítulo é modular: a chamada dos nomes tem espaço; Lysenne e o cerco podem ser breves.
- **A morte de Edran pode parecer cruel se o jogador não percebeu o relógio.** Mitigação: o jogo avisou em três capítulos; e a vontade dele (queimar o corpo) dá sentido.
- **O baú pode virar vilania óbvia.** Mitigação: o selo é discreto e "de um admirador".
- **A cena de Aldric pode virar discurso.** Mitigação: poucas falas; peso no silêncio e na ordem escrita.
- **A regra do cerco é opaca.** Mitigação: o jogador vê os efeitos (Alaric vive ou não), não os números.

## 9. Para sua aprovação

1. O título "O Peso da Ordem" serve?
2. A chamada dos nomes, e o Guardião dar voz ao nome de Wren pela primeira vez?
3. A **vontade de Edran** ("Queimem. Não quero alimentar aquilo"), com a escolha de queimar o corpo?
4. As três variantes de Godric, com a regra proposta?
5. A cena de **Aldric** e as saídas (voltar-se, endurecer, romper pela via do Conselho)?
6. O cerco de Eldervar (resiste, rende-se, cai) e a regra?
7. **Lysenne** e as três escolhas?
8. A **Grande Caça** como fim do capítulo?
