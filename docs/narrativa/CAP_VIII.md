# CAPÍTULO VIII — DIAS DE FALSA PAZ

**Meio do Ato III.** **Status:** **[APROVADO]** em 29/11/2026. Na árvore, tudo o que é novo entra como **Planejado**. Valores são ocultos e são propostas.

---

## 1. Conceito

A calma depois da tempestade, e a calma que antecede a outra. O sul respira: a Chamada cessou (ou enfraqueceu), a febre baixou, o acampamento se desfaz. O Guardião tem **seis dias** de relativa paz para curar quem pode ser curado, cumprir o que prometeu, e conhecer melhor as pessoas que vai perder. É o capítulo em que a história **deixa o jogador gostar de todo mundo**, porque o Ato IV vai cobrar.

## 2. Função narrativa

- **Ritmo.** Alterna com o peso do capítulo VII: intimidade, humor, contemplação (pilar 8).
- **A cura**, em três etapas: a flor, a resina, a voz. O princípio do nome vira cena.
- **Cassian chega.** A Igreja deixa de ser um estandarte e passa a ter um rosto: o fogo.
- **Cumpre promessas:** lições de Wren (se `promise_wren_teach`), o mapa do norte (se `promise_wren_north`).
- **Planta o Ato IV:** a mesa de mapas de Severan com Salgueira marcada; os rastros de cavalos de Valdren que só Wren sabe ler.
- **A última festa:** o jantar em que todos estão na mesma mesa.

## 3. Personagens

| Personagem | Papel |
|---|---|
| Edran (A) / Rhys (B) | A cura |
| Nerys, Bram | A flor e o ritual |
| Wren, Maren | As lições, o mapa, a festa |
| Godric, Vesemir | Reconciliar ou não; a criatura expelida |
| Cassian Torvell | O Inquisidor chega |
| Aurelian Vael | Opõe-se ao amigo, se `aurelian_secret` |
| Tobias Quillon | O mago refugiado e a pista pequena dos corpos |
| Teodor | O clérigo que aprende o caminho das aldeias |
| Severan, Lucan | Interlúdio: a mesa de mapas |

---

## 4. Desenvolvimento

**1. O regresso (dia 1).** O acampamento se desfaz. O tom depende do desfecho da dobradiça 3:
 - **P1:** vitória. Corvin recebe seu pagamento; Thalvar se afasta, hostil; Nerys, séria: "Não acabou."
 - **P2:** vitória fria. Thalvar vira as costas em silêncio; Edran (B) dirige ao Guardião um olhar longo.
 - **P3:** o grupo guarda o segredo. A Chamada cessou, e o mundo celebra um erro que a equipe sabe ser erro. Thalvar presta uma vigília ao morto.
 - **P4:** Kaldrun vive, ferido, na caverna; a Igreja o marca. A Chamada continua, fraca.
 O Guardião volta a **Salgueira**, onde Maren e Wren o esperam.

**2. Interlúdio: a mesa de mapas** *(cena não jogável)*. Em Valdren, Severan, Lucan e o Marechal Konrad diante de um mapa do Sul. Marcas vermelhas em povoados, entre eles **Salgueira**. Em **R1**, as tropas que ficaram "para garantir a paz" já estão posicionadas. Severan: "A paz não se constrói sozinha." Lucan não afirma nada. Konrad olha o mapa mais tempo que os outros.

**3. O fundo do lago (dia 2).** Em Namar, **Bram** e **Nerys** levam o Guardião ao Lago das Lanternas. À noite, mergulho para colher a **flor do fundo**. Na superfície, a imagem dos que andaram até aqui. **Escolha:**
 - **Só o necessário.** Bram +2; flag `nythara_respect`.
 - **O máximo possível** (flores para os doentes de Salgueira). Bram −2; flags `lake_harmed` e `cure_for_all`; Nythara se ofende. Mais gente salva.
 - **Uma flor a mais para Nerys estudar.** Nerys +2; flag `cure_for_all`: ela poderá repetir a cura depois (usada em Vesemir, Cap. XIV).

**4. A voz (dia 3).** O ritual: a flor chama o parasita à superfície, a resina o prende, e a voz de quem conhece o doente o ancora.
 - **Rota A:** o Guardião chama **"Edran"**; Edran responde, de volta, com o nome do Guardião (**"Parceiro"** se o relacionamento é ≥ 25; **"Novato"** se não).
 - **Rota B:** Edran chama **"Rhys"**; Rhys responde "Edran", pela primeira vez sem o "senhor".
 O parasita sai: algo pálido, do tamanho de um dedo, que rasteja para o norte. **Escolha importante:**
 - **Queimá-lo.** Seguro. Cada parasita queimado **enfraquece o dragão demoníaco** em Althor (flag `demon_weaker`).
 - **Entregá-lo a Godric para estudo.** Godric +2; flag `parasite_kept`: abre o Saber; **risco** de escapar e infectar outro.
 Se a cura é adiada para o capítulo IX, o estágio piora; depois dele, **é tarde** (Edran morre no Ato IV, na Rota A).

**5. Cassian chega (dia 4).** O **Inquisidor** entra em Salgueira com clérigos e um turíbulo. **Cassian Torvell**: "O Sem-Nome. Ouvi falar." Ele protege os fracos e queima gente; exige confissão antes da pira. Ele comenta, sem acusar, que há "uma bruxa no brejo" e "um mago escondido". **Aurelian**, se `aurelian_secret`, o enfrenta com o respeito de séculos de amizade. **Tobias Quillon**, o mago refugiado, que se escondia ali, conta ao Guardião a pista pequena: *"Nunca vi o corpo de um condenado depois que o chamaram."* **Escolha importante, o que fazer com Tobias:**
 - **Escondê-lo na Estação.** Tobias +3. Risco: Teodor o reconhece (flag `tobias_hidden`).
 - **Mandá-lo a Namar**, sob a proteção de Nythara. Tobias +2; Nythara fica em dívida (`nythara_respect` +1).
 - **Não se envolver.** Cassian o encontra; ele é queimado diante do Guardião. A omissão de novo.

**6. As lições de Wren (dias 4 a 6).** Três cenas curtas, **se `promise_wren_teach`** (cada uma soma 1 a `wren_lessons`, de 0 a 3): ler pegadas, seguir uma trilha, ler o vento. No fim, Wren lê sozinha **rastros de cavalos ferrados de Valdren** no limite da floresta: escoteiros (flag `wren_tracks`). **Se `promise_wren_north`**, o Guardião desenha com ela um **mapa do norte** que ela guarda num caderno (objeto que reaparece no Ato IV). **Sem promessa**, Wren só o observa de longe.

**7. A festa de Salgueira (dia 6).** O último jantar, na mesma mesa: Maren, Wren, Dunstan, Edran, Rhys, Nerys, Godric e Vesemir, se vivos e presentes.
 - **Godric e Maren.** Ele chegou tarde, com um embrulho. **Escolha:** pedir que ele fique até o fim (Godric +1; ele fica, flag `godric_stayed`); deixá-lo ir escrever (ele sai e Maren o observa partir); se há `godric_letter`, ele entrega a carta (Maren +2).
 - **Vesemir e Wren.** Wren oferece um desenho. Vesemir, que evita crianças, mostra o **pássaro de madeira** da irmã dele. (Se Vesemir ≥ 25.)
 - **Edran e o terreno.** Edran convida o Guardião para ver o terreno perto de Trigalva "quando isso acabar". **Escolha:** aceitar (flag `edran_land_invite`, semente do final **Fuga** na Rota B); dizer que não sabe; recusar.

**8. Fim: o último dia de paz.** Wren, no telhado, conta lanternas. Se `wren_tracks`, ela conta também, no escuro, **luzes pequenas** na orla da floresta e não entende. Corte.

---

## 5. Dimensão emocional e filosófica

- **O jogador deve sentir:** carinho, humor, alívio, e um mal-estar crescente de quem sabe que a calma não dura.
- **Questões:** *Quem se salva quando não se pode salvar todos?* (a flor); *a omissão de novo* (Tobias); *o que se deve a alguém que não se pode manter?* (as promessas a Wren).
- **O tema do nome:** o ritual é o ponto mais alto. O Guardião **chama** e **é chamado** por um nome que lhe dão.

## 6. Efeitos em chaves

| Escolha | Efeito |
|---|---|
| Flor | `nythara_respect`, `lake_harmed` |
| Ritual | `demon_weaker` ou `parasite_kept` |
| Tobias | `tobias_hidden`; Nythara em dívida; ou ele é queimado |
| Lições de Wren | `wren_tracks`; mapa do norte |
| Festa | `godric_stayed`; `edran_land_invite` |

## 7. Continuidade e ganchos para o Capítulo IX

- **Fixos:** a invasão do Ato IV; Wren morre; Edran morre (A) se a cura for adiada demais.
- **Salgueira:** os clérigos de Cassian conhecem agora o caminho e a aldeia. No Ato IV, voltarão com o fogo.
- **Pistas pequenas:** os corpos que somem antes da pira; o turíbulo; o olhar de Konrad no mapa; os escoteiros ferrados.
- **Cap. IX:** novas migrações, outros dragões ancestrais indo ao norte; a decisão de ir.

## 8. Avaliação crítica

**Pontos fortes.** O ritmo muda. A cura é um ato emocional, não uma lista de coletas. A festa é o último respiro, e o jogador sabe que não pode ser salvo.

**Riscos e correções.**
- **Seis dias pode parecer devagar.** Mitigação: cada dia tem um propósito claro e uma escolha.
- **A omissão de Tobias repete o P2.** É intencional: o jogo mostra, com outro personagem, se o jogador aprendeu.
- **Cassian pode parecer exagerado.** Mitigação: ele é sincero, nunca cruel por prazer; e tem amizade sincera com Aurelian.
- **A festa pode soar sentimental demais.** Mitigação: humor seco de Edran, silêncios de Vesemir, e o contraste com o mapa de Severan.
- **Spoiler do Ato IV** nos escoteiros que Wren vê: é só um gesto pequeno, e o jogador a vê sem saber.

## 9. Para sua aprovação

1. Título "Dias de Falsa Paz" serve?
2. A estrutura em seis dias?
3. A cura em três etapas, e a escolha da criatura expelida (queimar enfraquece o dragão demoníaco; guardar abre o Saber, com risco)?
4. A chegada de Cassian e o dilema de Tobias?
5. As lições de Wren e o mapa do norte (a promessa que fica)?
6. A festa de Salgueira como o último jantar?
