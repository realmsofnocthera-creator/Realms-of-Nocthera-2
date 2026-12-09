# CAPÍTULO XII — O CAMINHO AO NORTE

**Fecha o Ato IV (Ruptura).** **Status:** **[APROVADO]** em 29/11/2026. Na árvore, tudo o que é novo entra como **Planejado**. Valores e regras são ocultos e são propostas.

---

## 1. Conceito

O Guardião deixa o sul em ruínas. A "ruptura" do Ato IV é também a dele: já não é um desconhecido. Há quem o chame de várias coisas, e ele escolhe um caminho que diz **quem ele quer ser quando chegar**. São quatro estradas ao norte, cada uma com seus companheiros, seus custos e uma verdade diferente. O capítulo termina no **Portão de Neve**, onde Vesemir ouve primeiro o que vai chamá-lo.

## 2. Função narrativa

- **Encerra o Ato IV** e prepara o Ato V.
- A escolha do caminho **soma à tendência** dos finais e define a **companhia** de Althor.
- **Dá o rosto de Cassian** e **as Morvárias** (a cena que faltava), e **Orruveth**.
- **Põe em campo a regra do nome:** o Guardião, que não tem nome, só pode ser chamado pelos nomes que lhe deram.
- **Mostra os nomes que o mundo lhe dá** (alcunha pública).
- **Posiciona os vigias:** os dragões ancestrais, nas cristas.

## 3. Personagens

| Personagem | Papel |
|---|---|
| Vesemir | Sempre vai: a profecia o puxa |
| Cassian | Estrada Imperial |
| Orruveth, Thalvar | Rota dos Dragões |
| As Morvárias | Pântano de Nythara |
| Bram, Odo, Dunstan, Rhys, Edran | Caminho das Aldeias |
| Zofia, Konrad, Teodor | A força |
| Lysenne, Caelith | A fuga |
| Godric, Nerys | Os saberes |
| Kaldrun | Se P4, segue o demônio |

---

## 4. Desenvolvimento

**1. A partida.** O sul para trás. Maren dá ao Guardião um desenho de Wren: o **homem com um sol de brasa** (Cassian). Se P4, na noite da partida a rachadura cede e **o demônio escapa**: a Chamada volta a toda força, as lanternas morrem, e **Kaldrun** passa voando, ferido, atrás dele. O tempo acabou.

**2. O caminho ao norte.** **Escolha importante.** A **matriz de rotas** decide o que cada estrada soma, já que o Saber é só da Rota A e a Fuga só da B:
 - **A Estrada Imperial.** Poder +2 (A e B). Companheiros: Zofia, Konrad (se voltado), Teodor (se testemunha). Rápida, protegida, e com Cassian na frente.
 - **A Rota dos Dragões.** Saber +2 na A; na B, Laço +1 e Fuga +1. Companheiros: Thalvar (se amigo), Godric (se amparado), Nerys. Lenta e fria; leva a **Orruveth**.
 - **O Pântano de Nythara.** Fuga +2 na B; na A, Saber +1 e Laço +1. Companheiros: Lysenne e Caelith (se ajudou), Edran (se vivo), Rhys. Leva às **Morvárias**.
 - **O Caminho das Aldeias.** Laço +2 (A e B). Companheiros: Edran, Rhys, Dunstan, Bram, Odo, Nerys. A mais lenta, mas cria uma **caravana de vozes** (`voices`).
 **Vesemir vai sempre.**

**3. As quatro estradas.**
 - **A Estrada Imperial: a mesa de Cassian.** No acampamento da Grande Caça, Cassian convida o Guardião a jantar. É sincero, alimenta refugiados, bendiz os feridos. Diante da ordem escrita, não nega: *"Foi necessário. Quando o Caos entra numa casa, não se negocia com a casa."* Oferece: *"Venha. O dragão será morto, e você poderá enterrar a menina em paz."* **Escolha:** aceitar marchar com a Grande Caça (Poder +2; ele fica sob a proteção da Igreja); recusar e seguir à parte (*"Então o encontrarei lá."*); mostrar-lhe o desenho de Wren (Cassian o estuda e diz *"Ela era boa."* Não muda, mas algo se rompe; se `aurelian_ally`, Aurelian chega para confrontá-lo, velhos amigos).
 - **A Rota dos Dragões: Orruveth.** Nos Picos, a **anciã** recebe o Guardião. *"O que sobe das raízes não tem nome. Quem lhe dá um nome o torna alguém, e alguém pode morrer."* E: *"Quem não tem nome só pode ser chamado pelos nomes que lhe deram."* **Escolha:** aceitar o saber (Saber +1; flag `demon_nameable`: no Ato V ele poderá nomear o demônio; custo: o fardo de ouvir o que ele foi antes de ser nada); recusar (Fuga +1; ele mantém a inocência). Se houve `draconian_ally`, Orruveth já o conhece e o acompanha com uma banda de draconianos.
 - **O Pântano de Nythara: as Morvárias.** Atrás do véu, **as três** falam em uníssono: *"Quem te chama?"* Ele diz muitos nomes. *"Muitos nomes. Nenhum seu."* Chamam-no de **"o Ausente"**. Dão-lhe uma **lanterna** cuja luz chama sem som, e cobram: *"Quando o selo ceder, responda quando chamarmos."* (flag `morvaria_debt`). O que há atrás do véu continua em aberto.
 - **O Caminho das Aldeias: a caravana.** Passam por Salgueira, Trigalva e Namar. Cada sobrevivente conta o nome de um morto; o Guardião aprende todos. Bram acende as lanternas; Odo oferece a balsa. Se `named_wren` e Maren +3, **Maren acompanha**: *"Quero ver o que levou minha filha."*

**4. A fogueira dos nomes.** No último acampamento, cada companheiro o chama por um nome diferente (Edran, "Parceiro"; Lysenne, "Quieto"; Nerys, "Pé-Leve"; Thalvar, "o Mudo"). O **nome público** que o mundo grita depende do que ele fez: *o Que Chamou Wren* (`named_wren`); *o Que Poupou* (`teodor_spared`); *o Carrasco de Brasa* (`teodor_killed`); *o Procurado* (`outlawed`); *o Sem-Nome* (padrão). Flag `public_name`.

**5. O Portão de Neve.** O desfiladeiro que leva às **Montanhas Geladas de Althor**. A **trilha dos chamados**: pegadas, mochilas, e dezenas de corpos ressecados ao longo do caminho, como a cria do Capítulo III; as botas de **Ansel** passam adiante. Nas cristas, os **dragões ancestrais**, imóveis: os vigias. Se `dragon_shot`, um deles está ferido. Se P4, **Kaldrun** pousa no Portão: se `kaldrun_bond` ≥ 2, deixa o Guardião se aproximar. Vesemir ouve, sutil, **seu nome**, na voz da irmã. Dá um passo. O Guardião o chama: **"Vesemir."** Ele responde, e chora. *"Eu ouvi ela."* Fim do Ato IV.

---

## 5. Dimensão emocional e filosófica

- **O jogador deve sentir:** o peso de partir, a escolha de quem quer ser, a presença de Cassian como pessoa e não como vilão, e o arrepio do Portão.
- **Questões:** *quem somos quando somos chamados por nomes que não escolhemos?* (o Guardião e as alcunhas); *existe um saber que não deveria ser buscado?* (Orruveth); *uma decisão necessária pode continuar errada?* (Cassian); *o que se deve a quem nos chamou?* (as Morvárias).
- **Os finais:** as quatro estradas são, na prática, as quatro respostas à pergunta "com quem eu chego".

## 6. Efeitos em chaves

| Escolha | Efeito |
|---|---|
| Caminho | Tendência +2 (ou +1/+1 na rota em que o final está trancado) |
| Cassian | Poder +2 ou conflito; `aurelian_ally` o confronta |
| Orruveth | `demon_nameable`; Saber +1 ou Fuga +1 |
| Morvárias | `morvaria_debt`; a lanterna |
| Aldeias | `voices`; Maren acompanha (se `named_wren`) |
| Fogueira | `public_name` |

## 7. Continuidade e ganchos para o Ato V

- **Fixos:** o dragão demoníaco morre em Althor e a fissura se abre; Kaldrun (P4) segue o demônio.
- **Companhia:** cada estrada define quem entra em Althor.
- **Ato V:** a criatura de Vesemir; a regra do nome; a verdade sobre Althor; o confronto; os destinos.
- **Pistas pequenas:** o rosto que Cassian não nega; o "não tem nome" de Orruveth; o véu.

## 8. Avaliação crítica

**Pontos fortes.** Quatro estradas dão peso à escolha e ligam o Ato IV ao Ato V. A matriz de rotas é respeitada. A fogueira dos nomes usa o sistema que construímos. O Portão de Neve é o final natural do ato.

**Riscos e correções.**
- **Quatro estradas são muito conteúdo.** Mitigação: cada uma é uma cena com uma escolha, e só uma é jogada por partida. Tem de ser curta.
- **As estradas podem parecer "escolher o final" cedo.** Mitigação: elas somam à tendência, mas não a trancam; a decisão final vem no Ato V.
- **Cassian pode parecer tão simpático que apaga o que fez.** Mitigação: a ordem escrita está na mesa e ele não a nega; o jogo não perdoa nem o condena.
- **O Pântano esconde o véu sem resposta.** É intencional, mas o jogador pode se frustrar; Ilse e as Morvárias dão pistas, e o véu fica em aberto de propósito.
- **Maren acompanhar pode ser dolorido demais.** É opcional e só ocorre se o jogador a tratou bem.

## 9. Para sua aprovação

1. O título "O Caminho ao Norte" serve?
2. As **quatro estradas** (Imperial, Dragões, Pântano, Aldeias) e a matriz que decide o que cada uma soma?
3. A cena de **Cassian**, com a oferta e o desenho de Wren?
4. **Orruveth** e o saber: *"O que sobe das raízes não tem nome. Quem lhe dá um nome o torna alguém, e alguém pode morrer."*, mais *"Quem não tem nome só pode ser chamado pelos nomes que lhe deram."*
5. **As Morvárias** chamarem o Guardião de "o Ausente" e darem a lanterna, com a dívida?
6. **A caravana de vozes** e Maren acompanhar?
7. **A fogueira dos nomes** e o nome público?
8. O **Portão de Neve** como fim do Ato IV, com Vesemir ouvindo o próprio nome?
