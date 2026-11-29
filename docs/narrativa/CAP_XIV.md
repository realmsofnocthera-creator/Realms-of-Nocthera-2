# CAPÍTULO XIV — O DEVORADOR DE ESSÊNCIA

**Meio do Ato V.** Contém a **dobradiça 5**. **Status:** **[APROVADO]** em 29/11/2026. Na árvore, tudo o que é novo entra como **Planejado**. Valores e regras são ocultos e são propostas.

---

## 1. Conceito

O confronto. O Guardião enfrenta, na mesma noite, **o fogo de Cassian, a voz dos mortos e o dragão demoníaco**. O capítulo é um teste do que ele construiu: as pessoas que o chamam, os nomes que carrega, os que ele salvou. E termina com a decisão em que se escolhe **o que fazer com o que o dragão devorou**: devolvê-lo, retê-lo, abandoná-lo ou queimá-lo.

## 2. Função narrativa

- **Cobra a congregação:** a pira dos chamados, e o que restou deles.
- **Põe à prova o nome:** o demônio chama o Guardião pelos nomes dos mortos; só os vivos o seguram.
- **Fecha o arco de Vesemir** (ou o prepara).
- **Dá o rosto do dragão demoníaco**, o Devorador de Essência.
- **Contém a dobradiça 5:** a decisão que define os quatro finais, filtrada por **rota, tendência e o que está possível**.
- **Respeita a regra do autor:** o jogador só vê os finais ainda possíveis, e os trancados aparecem acinzentados, com a razão.

## 3. Personagens

| Personagem | Papel |
|---|---|
| Cassian, os clérigos | A pira |
| Aurelian (`aurelian_ally`), Teodor (`teodor_witness`) | A dúvida da Igreja |
| Os companheiros | As últimas palavras; as vozes |
| Vesemir, Danka | A resolução da profecia |
| O Devorador de Essência | O dragão demoníaco |
| Os vigias, Kaldrun (P4) | O perímetro |
| Nerys, Godric, Edran, Lysenne, Thalvar, Orlan | As opções do final |

---

## 4. Desenvolvimento

**1. A pira dos chamados.** O fogo avança entre os chamados, **em silêncio**: eles não gritam. Cassian murmura orações. **Escolha importante:**
 - **Chamar os chamados pelo nome**, diante da pira. Os que acordam gritam, e alguns já queimaram; as **vozes** decidem quantos. Se há `aurelian_ally`, **Aurelian** se põe entre Cassian e o fogo (*"Cassian, basta."* *"Enquanto houver quem abra a porta, nunca basta."*). Se há `teodor_witness`, Teodor depõe e clérigos baixam os turíbulos. Cassian: *"Piedade que não queima é crueldade lenta."* Laço +1.
 - **Ajudar a queimar.** Poder +1; `mercy_fire`: os chamados morrem sem sofrer, o demônio perde alimento (`demon_weaker` +2). O jogo não mostra e o jogador sabe.
 - **Salvar quem puder e deixar o resto.** Metade e metade.
 O número que resta é a conta de tudo o que veio antes (`voices`, caravana, lanterna).

**2. As palavras antes do Anel.** Quem está presente diz algo curto: Edran (vivo): *"O terreno é seu se der errado. Se der certo, a gente planta alguma coisa."* Lysenne: *"Eu escolhi estar aqui. Lembre disso."* Nerys: *"Se eu falhar na cura, fale o nome deles bem alto."* Godric (amparado): *"Fatos. E volte."* Thalvar: *"Chame-o pelo nome quando ele cair."* Zofia: *"Ainda não sei se sou desertora ou testemunha."* Rhys: *"Eu quero ser lembrado."*

**3. O Anel.** Uma bacia de gelo cercada por pilares de pedra, o **Anel dos Vigias**, onde os dragões ancestrais esperam, imóveis. No centro, **o Devorador de Essência**: maior que Kaldrun e muito mais errado, a pele como resina onde se movem rostos, um zumbido que repete nomes. **Danka** está ao lado dele. Os vigias o seguram, mas **não podem matá-lo**: a morte dele abre a rachadura. Eles deixam passar quem não tem nome. Em P4, Kaldrun está no perímetro.

**4. Os nomes que te chamam.** O demônio chama o Guardião **pelos nomes que lhe deram os mortos**: *"Seu Guarda"* (Wren), *"Parceiro"* (Edran, se morto). **Escolha:**
 - **Responder ao nome de quem perdeu.** Ele dá um passo; os vivos precisam chamá-lo de volta. Com **três ou mais** vozes vivas presentes, ele volta, com a cicatriz. **Com menos, perde a voz para os nomes** (flag `voice_lost`: ele não poderá mais chamar nomes em voz alta; tranca o final Laço).
 - **Esperar que os vivos o chamem.** Confiar. Laço +1.
 - **Dizer: "Eu não tenho nome. Mas tenho quem me chame."** O demônio recua: não pode segurar quem tem nomes dos vivos. Exige ao menos uma voz viva. `demon_weaker` +1.

**5. Vesemir e Danka.** Danka chama Vesemir de novo, do centro. Ele anda. **Escolha importante:**
 - **Chamá-lo pelo nome e fazer o ritual com Nerys.** Se o relacionamento é ≥ 30 e Nerys tem a flor reservada (`cure_for_all`), **Vesemir é salvo, mas esvaziado**: perde toda a memória de Danka, e o que buscava. Vive, calmo, sem saber por que chora. Se não, ele é **tomado**: Danka controla seu corpo.
 - **Deixá-lo ir.** Ele **escolhe ficar**, sabendo a verdade (se `danka_truth`) ou não: *"É a única voz que me chama por um nome que eu amo."* Morre em paz, ou se junta aos chamados.

**6. A decisão final (dobradiça 5).** O Guardião está diante do Devorador de Essência, com o Anel atrás e a coluna na borda. **Escolha importante.** Só são oferecidos os finais ainda possíveis; os demais aparecem **acinzentados**, com a razão. **A tendência acumulada** pesa: o final com mais pontos vem destacado, mas qualquer disponível pode ser escolhido.
 - **Chamar pelos nomes** *(Laço, A e B)*. Todos os presentes chamam o nome de cada um dos devorados (os chamados, as criaturas, Kaldrun, Wren, Tomm), até a essência voltar ao mundo. **Exige:** três ou mais vozes vivas; sem `voice_lost`; os chamados ainda não queimados.
 - **Capturar a essência** *(Saber, só Rota A)*. Godric e a resina prendem o Devorador de Essência para estudo; a essência fica retida. **Exige:** Godric presente (amparado); a resina; `demon_nameable` ou `danka_truth`.
 - **Partir** *(Fuga, só Rota B)*. O Guardião vira as costas ao Anel e deixa os vigias matarem o demônio, a um custo para eles. Parte com Edran ou com Lysenne e Caelith. **Exige:** Edran vivo e `edran_land_invite`, ou Lysenne e Caelith presentes.
 - **O fogo** *(Poder, A e B)*. O Guardião desfere o golpe com o fogo da Igreja; a essência é canalizada. **Exige:** um patrocinador: Cassian (estrada Imperial ou oferta aceita), Evelyne (`nocthera_ally`, com `evelyne_favor` cobrado) ou Alaric (cerco resistido).

**7. Fim: o primeiro golpe.** O Guardião dá um passo à frente. O Devorador de Essência abre os olhos que são nomes. *"Quieto."* É a voz de Lysenne, ou a de Wren, ou a de alguém. Ele responde.

---

## 5. Dimensão emocional e filosófica

- **O jogador deve sentir:** o horror calmo do fogo sem gritos, a ternura de ser chamado de volta, a vertigem de ouvir um nome amado no corpo de um monstro.
- **Questões:** *é possível preservar a humanidade em um mundo cruel?* (a pira); *o que resta de uma pessoa quando suas memórias desaparecem?* (Vesemir); *existe um conhecimento que não deveria ser buscado?* (Saber); *até onde pode ir o amor?* (Vesemir escolhe ficar).
- **O Guardião:** o que ele não é (não tem nome) é também o que o salva (ter quem o chame).

## 6. Efeitos em chaves

| Escolha | Efeito |
|---|---|
| Pira | Chamados salvos; Laço +1; ou `mercy_fire`, Poder +1, `demon_weaker` +2 |
| Nomes | `voice_lost`; Laço +1; `demon_weaker` +1 |
| Vesemir | Salvo e esvaziado, tomado ou ficou |
| Decisão final | Define o final (Laço, Saber, Fuga ou Poder), se disponível |

## 7. Continuidade e ganchos para o Capítulo XV

- **Fixos:** o Devorador de Essência morre; a fissura abre (pequena).
- **O que muda:** como ele morre e **para onde vai a essência**: ao mundo (Laço), retida (Saber), perdida (Fuga) ou capturada (Poder).
- **Cap. XV:** a morte, a fissura, os quatro finais com variantes, os epílogos modulares e o nome do Guardião.
- **Pistas pequenas:** Cassian insistir em queimar; o patrocínio; a fala *"Piedade que não queima é crueldade lenta."*

## 8. Avaliação crítica

**Pontos fortes.** O confronto é um teste emocional, não só de força. A regra do nome vira mecânica. Os finais aparecem como ações concretas, não como rótulos.

**Riscos e correções.**
- **A decisão final pode parecer um menu.** Mitigação: as opções são ações, a tendência pesa, e as trancadas explicam o motivo.
- **Perder a voz pode parecer punição.** Mitigação: só ocorre se o jogador isolou todos; o jogo mostra o porquê.
- **O fogo sem gritos pode ser perturbador demais.** É intencional; não se mostra o ato.
- **Vesemir salvo e esvaziado é triste.** É o ponto: o salvamento custa o que ele buscava.
- **O capítulo é denso.** Cada cena é curta; o ritmo é o de uma noite só.

## 9. Para sua aprovação

1. O título "O Devorador de Essência" serve?
2. A **pira dos chamados** e a escolha (chamar, queimar junto, salvar quem puder)?
3. Os **nomes que te chamam**, e perder a voz se faltarem vozes vivas?
4. A resolução de **Vesemir** (salvo e esvaziado, tomado, ou escolhe ficar)?
5. A **decisão final** com os quatro finais como ações, com as condições de cada um?
6. O **Devorador de Essência** como uma criatura com rostos na pele, e que os vigias não possam matá-lo?
