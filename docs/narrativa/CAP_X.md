# CAPÍTULO X — O DIA DA BRASA

**Abre o Ato IV (Ruptura).** **Status:** **[APROVADO]** em 29/11/2026. Na árvore, tudo o que é novo entra como **Planejado**. Valores são ocultos e são propostas.

**Nota de tom.** Este capítulo contém a perda de uma criança. O roteiro conduz com contenção: o jogo mostra o antes e o depois, nunca o ato. Não há tela de "fracasso" nem forma de impedir o ponto fixo; há formas de **carregá-lo**.

---

## 1. Conceito

O Império cruza a fronteira e o fogo chega às casas. É o capítulo em que a campanha deixa de ser investigação e vira perda. O Guardião, que sempre quis fugir da violência, é puxado por ela. Ele **não pode impedir** o que acontece com Wren (ponto fixo), mas o que ele faz com as horas anteriores e com o que vem depois define **quem sobrevive, quem o culpa e o que ele carrega**.

## 2. Função narrativa

- **Ponto fixo:** a invasão do Sul; as tropas matam aldeões incendiando suas casas; **Wren morre**; Godric perde a filha e Maren o abandona.
- **Dobradiça 4:** onde o Guardião está e o que faz, determinado pela escolha de aliados do Capítulo IX.
- Dá peso real às **lições de Wren** (salvam crianças), à **promessa que fica** e ao **desejo de paz** do Guardião, que o mundo não respeita.
- Põe um rosto no fogo: o **irmão Teodor**, que o jogador conhece.
- Planta a prova que virará Konrad: a **ordem escrita de Severan** que Zofia traz.

## 3. Personagens

| Personagem | Papel |
|---|---|
| Wren, Maren | A vítima e a que perde; a escola |
| Godric | O pai; o ponto de quebra |
| Dunstan Stroud | Chefe de defesa; vê os clérigos com o fogo |
| Zofia Karst | A desertora que avisa e traz a ordem escrita |
| Capitão Osmund Kray | Comanda a vanguarda (secundário) |
| Irmão Teodor Ames | O clérigo que acende ou não acende |
| Edran/Rhys, Nerys | Aliados na defesa |
| Konrad Vorsk | Ausente; o mapa de que ele não gosta |

---

## 4. Desenvolvimento

### 1. A véspera: onde o Guardião está

Conforme a escolha de aliados do Capítulo IX:
 - **Em Salgueira** (preparou a defesa): presente, com doze horas e agência plena.
 - **Perto** (Alaric em Eldervar, ou Aurelian em Trigalva): a um dia de Salgueira; chega depois do fogo.
 - **Longe** (Evelyne em Nocthera, ou os Picos): dias de distância; chega muito depois.

### 2. A desertora

**Zofia Karst** chega a cavalo, exausta, e conta o plano: **queimar aldeias, com clérigos acompanhando, por ordem de Severan**. Traz **a ordem escrita**, com o selo do Marechal e a bênção de Cassian. Ela diz que o Marechal Konrad obedece, "e se arrependerá". Se o Guardião está longe, ela encontra **Dunstan**. Nomeia o comandante da vanguarda: **Capitão Osmund Kray**.

### 3. As doze horas *(se o Guardião está em Salgueira ou perto)*

**Escolha importante:**
 - **Evacuar o povoado para a floresta.** Muitos saem; Maren recusa deixar a escola enquanto houver criança (flag `salgueira_evacuated`). Mais vivos.
 - **Ir ao encontro do Capitão com a ordem escrita.** O Capitão se recusa; Teodor ouve e hesita (planta a dúvida dele).
 - **Emboscar a vanguarda na estrada.** O Guardião mata pela primeira vez (flag `first_blood`). A vanguarda ataca com mais fúria; Poder +1.
 - **Enviar mensageiros a Eldervar e esperar.** Brenna manda reforços, que chegam tarde.

### 4. O Dia da Brasa

A vanguarda chega ao amanhecer com cavalos e **turíbulos de brasa**. Os clérigos bendizem a aldeia. **Dunstan**, vendo-os acender o fogo sob o estandarte da Igreja, vê a fé se partir: ele luta pelo povoado. **Wren**, que sempre soube onde as crianças menores se escondem, **volta à escola** para tirá-las do sótão.
 - **Se o Guardião ensinou Wren** (`wren_lessons` = 3), ela as leva pela janela dos fundos: **três crianças se salvam**.
 - **Se não**, só uma.
 O teto cede. A cena **não é mostrada**: o jogo mostra o antes e o depois.

### 5. A escola *(se o Guardião está presente)*

**Escolha importante:**
 - **Entrar atrás de Wren.** Ele tira duas crianças. Chega tarde para ela. `first_blood` se tiver que lutar para entrar. Wren +0 (ela já não está).
 - **Segurar o portão** enquanto o povoado sai. Mais adultos se salvam; Wren morre sozinha.
 - **Levar Maren**, que tenta correr para dentro. Maren sobrevive; a culpa dela contra o Guardião é um peso.
 Em todas, Wren morre. A diferença é **como ele a carrega**.

### 6. As cinzas

O que restou. O caderno de Wren, **intacto sob o corpo ou nas mãos**. Se há `promise_wren_north`, o **mapa do norte** está dentro, com uma anotação: *"Para quando formos."* É a promessa que não se pode cumprir. Se houve `promise_wren_teach`, uma página de rastros e: *"Aprendi."* Se o Guardião não estava, **chega a esse silêncio**. Dunstan, se vivo, ferido; se morto, o corpo ao lado do portão.

### 7. O irmão Teodor

Teodor ficou. A vanguarda seguiu; ele não. Está sentado entre as cinzas, segurando uma lousa queimada, sem conseguir falar. **Escolha importante:**
 - **Matá-lo.** Primeira vingança. `teodor_killed`. A Igreja o lembra como mártir. Poder +1, mas o jogador carrega isso.
 - **Poupá-lo e deixá-lo ir.** `teodor_spared`. Ele partirá, e seu destino depende dele.
 - **Levá-lo como testemunha** (com a ordem de Zofia). `teodor_witness`. Ele pode depor ao Conselho, e a dúvida dentro da Igreja começa a ter um rosto. Laço +1, Saber +1.

### 8. Godric e Maren

Godric chega ou é chamado. Ele **carrega a filha**. **Maren** o olha: *"Você tinha uma filha."* Ela o abandona (ponto fixo). **Escolha:**
 - **Ficar com Maren e levá-la a salvo.** Maren +3. Godric fica só; ele piora (obcecado).
 - **Ficar com Godric.** Godric +3. Maren vai sem ele. Ajuda a **amparar** Godric (caminho "amparado", se o relacionamento for ≥ 35).
 - **Seguir a vanguarda.** O Guardião parte para o norte por vingança. Godric e Maren ficam sozinhos. Poder +1, Fuga +1.

### 9. Fim: a fumaça no sul

A vanguarda segue para Eldervar. A fumaça sobe de outros povoados. O Guardião, com o caderno de Wren no peito e a ordem de Zofia no alforje, olha para o norte, e pela primeira vez entende que a violência não o evita: ela o escolhe.

---

## 5. Dimensão emocional e filosófica

- **O jogador deve sentir:** a impotência de saber e não poder impedir; a culpa e a raiva; o peso de um objeto (o caderno) mais do que de qualquer discurso.
- **Questões:** *determinismo e livre-arbítrio:* o destino do Guardião parece já em movimento (o jogo o diz com Wren); *uma decisão necessária pode continuar sendo moralmente errada?* (matar Teodor); *quem acende o fogo é responsável, e quem manda?*
- **O Guardião:** o desejo de paz encontra o que o mundo faz com a paz. A primeira morte dele (se ocorre) é por causa dela.

## 6. Efeitos em chaves

| Escolha | Efeito |
|---|---|
| As doze horas | `salgueira_evacuated`; `first_blood`; Poder +1 |
| A escola | Quem se salva; como o Guardião a carrega |
| Teodor | `teodor_killed`, `teodor_spared` ou `teodor_witness` |
| Godric e Maren | Godric +3 ou Maren +3; Poder +1/Fuga +1 se segue a vanguarda |
| Lições de Wren | 3 crianças salvas (se `wren_lessons` = 3) |

## 7. Continuidade e ganchos

- **Fixos:** Wren morre; Maren abandona Godric; a invasão avança sobre Eldervar; Edran (A, sem cura) morre no Cap. XI.
- **Cap. XI:** a guerra no Sul; a ordem de Zofia; Konrad e a ordem; Godric e o que ele se torna; Edran.
- **Cap. XII:** a viagem ao norte.
- **Pistas pequenas:** o turíbulo que acendeu o fogo; a bênção de Cassian na ordem; Teodor.

## 8. Avaliação crítica

**Pontos fortes.** A perda é preparada por nove capítulos. O jogador é culpado e livre ao mesmo tempo. O caderno carrega mais do que um discurso.

**Riscos e correções.**
- **Morte de uma criança como "gatilho" é um recurso desgastado.** Mitigação: Wren **age**; ela é a razão de três vidas se salvarem; o caderno dela é pista real; o jogador a conheceu em cinco cenas.
- **O jogador pode sentir que foi enganado** se a promessa o leva a nada. Mitigação: o jogo avisa o custo; prometer ensinar pode ser cumprido.
- **A cena da escola pode ser gráfica demais.** Mitigação: o ato nunca é mostrado, só o antes e o depois.
- **Matar Teodor pode virar catarse barata.** Mitigação: o jogo não aplaude; a Igreja o torna mártir e Aurelian chora.
- **Muitas variantes de presença.** Mitigação: o ponto fixo é o mesmo; só o que o jogador *vê* muda.

## 9. Para sua aprovação

1. O título "O Dia da Brasa" serve?
2. A estrutura e as escolhas (doze horas, escola, Teodor, Godric e Maren)?
3. Wren **volta à escola para salvar as crianças**, e as lições dela decidem quantas?
4. O **caderno de Wren** como o objeto que carrega a promessa?
5. **Teodor** como o rosto do fogo, com as três saídas (matar, poupar, testemunha)?
6. O **Capitão Osmund Kray** como comandante da vanguarda?
7. A nota de tom: o ato nunca é mostrado?
