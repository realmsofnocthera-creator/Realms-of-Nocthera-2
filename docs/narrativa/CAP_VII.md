# CAPÍTULO VII — A ÚLTIMA VIGÍLIA

**Abre o Ato III (Consequências) e contém a dobradiça 3: o destino do protetor.** **Status:** **[APROVADO]** em 29/11/2026. Na árvore, tudo o que é novo entra como **Planejado**. Valores e regras numéricas são propostas e ocultas ao jogador.

---

## 1. Conceito

A manhã depois da Noite dos Nomes. O acampamento está convencido de que o dragão chama gente, e a boca da caverna está a poucos passos. O Guardião, que passou a vida tentando não deixar rastro, enfrenta a decisão em que **não decidir também é decidir**. O capítulo é a prova de que o desejo de paz dele ("se eu não deixar rastro, não causo dano") é falso: **quem fica olhando também mata.**

## 2. Função narrativa

- É a **dobradiça 3**: quem mata Kaldrun, ou se ele sobrevive.
- Mostra as consequências acumuladas dos capítulos IV a VI: a resolução do Conselho, a leitura do casulo, o `kaldrun_bond`, quem se perdeu na noite, a confiança do acampamento.
- Dá o que o jogador sempre soube pela metade: **o que Kaldrun guarda**.
- Liga o tema do nome ao ancião: o Guardião pode **chamá-lo pelo nome**.
- Fixa que **o dragão demoníaco será perseguido ao norte** (ponto fixo), e que a Chamada continuará.

## 3. Personagens

| Personagem | Papel |
|---|---|
| Kaldrun | O protetor. O que acontece a ele é a dobradiça |
| Thalvar Kess (DRA-1) | O ferreiro draconiano exilado; sabe o nome do ancião e lê as runas |
| Corvin Hask | R1: comanda a caçada. Em R2/R3, nas bordas |
| O oficial da comissão (R2), o tenente (R3) | A autoridade na caverna |
| Godric, Vesemir | Fatos e coração: podem convencer a autoridade |
| Nerys, Edran/Rhys | Ficam no acampamento, com as lanternas |
| Teodor | Clérigo; testemunha |

---

## 4. Desenvolvimento

**1. A manhã depois.** Conselho de guerra no acampamento. Conforme a resolução: **R1**, o capitão imperial e Corvin querem entrar com tudo; **R2**, o oficial da comissão exige estudo antes de matar; **R3**, o tenente de Brenna quer prazo e ordem. Todos olham para o Guardião. **Escolha importante, quem entra na caverna:**
 - **Poucos, sem armas pesadas** (Godric, Vesemir e um ou dois guias). Hostilidade −1; menos risco de provocar.
 - **A força toda.** Hostilidade +1; mais violência certa.
 - **Dois grupos**: um estuda, outro espera na boca. Hostilidade 0; dividido.

**2. O ferreiro exilado.** Na borda do acampamento, um **draconiano** forja e conserta. Soldados o provocam; ele não responde. **Thalvar Kess**: "Os humanos chamam de dragão. O nome dele é **Kaldrun**." **Escolha:**
 - **Falar com ele como igual** (Thalvar +4). Ele conta o nome e o que sabe das runas. Flag `kaldrun_name`.
 - **Defendê-lo dos soldados** (Thalvar +3; `camp_trust` −1: os soldados se ressentem). Ele só diz que "o nome é de quem o conhece".
 - **Ignorá-lo** (Thalvar 0).

**3. A descida.** Entram na **Caverna Muda**, passando pelo casulo aberto. Na Rota A, é a primeira vez; na B, a segunda. Quem quiser pode **colher a resina** (ingrediente da cura).

**4. As runas dos vigias.** Nas paredes, runas antigas. Vesemir reconhece o draconiano arcaico; só **com Thalvar** (ou `kaldrun_name`) elas são lidas: **a caverna é um posto de vigia** dos draconianos, sobre uma **rachadura nas raízes** (uma das "passagens raras"). Diz: *"Aqui vigia quem vigia o que sobe das raízes."* Sem Thalvar, ficam ininteligíveis.

**5. O que ele guarda** *(condicional: `kaldrun_name` e `kaldrun_bond` ≥ 2)*. Kaldrun permite que o Guardião, **sozinho**, atravesse a barreira de fogo velho e veja o que está no fundo: uma coisa pequena, errada, ainda mal formada, presa em resina e fogo, **chamando**. As cicatrizes de fogo no peito dele são de tê-la mantido assim. O Guardião sabe a verdade: **Kaldrun não é a causa; é a barreira.**

**6. O confronto.** Do lado de fora, a autoridade perde a paciência (ou o prazo). O Guardião precisa decidir. **Escolha importante, dobradiça 3:**
 - **Atacar com os caçadores.** *Disponível sempre.* Leva a **P1**.
 - **Deixar os caçadores agirem e ficar.** *Disponível sempre.* Leva a **P2**.
 - **Interpor-se e chamar Kaldrun pelo nome.** *Exige `kaldrun_name` e ter visto o que ele guarda.* Leva a **P3** ou **P4**, conforme a hostilidade.
 - **Convencer a autoridade com os fatos** *(R2 e R3; exige as runas e Godric)*. Pode levar diretamente a **P4**.

### A regra da hostilidade (proposta)

Soma a favor da violência: R1 +3, R3 +2, R2 +1; `cocoon_lair` +1; Tomm perdido +1; local reportado ao comando (Rota B) +1; expedição "força toda" +1. Subtrai: `cocoon_prevented` −1; `camp_trust` ≥ 1: −1; expedição "poucos" −1; `corvin_met` = verdade −1 (o respeito compensa o relato).
 - **Hostilidade ≥ 4:** a autoridade não recua. A escolha de interpor-se leva a **P3**.
 - **Hostilidade ≤ 3:** a autoridade recua. Leva a **P4**.

## 5. Os quatro caminhos

| Caminho | O que acontece | Por quê |
|---|---|---|
| **P1: A morte por engano** | O Guardião ataca com os caçadores. Kaldrun luta defendendo-se, sem querer matar, e cai. Seu último olhar é para o Guardião. O dragão demoníaco rompe o teto e sobe para o norte. | O falso triunfo. A história que o jogador provou. |
| **P2: A morte vista** | Os caçadores matam Kaldrun com o Guardião presente, sem agir. Thalvar vira as costas. | **A omissão.** O desejo de "não deixar rastro" cobra o preço. Edran (B) o confronta. |
| **P3: A morte por escolha** | O Guardião chama o nome. Kaldrun o reconhece, usa a última chama para cobrir a retirada do grupo e cai de pé. O demônio escapa **ferido, mais devagar**. | A equipe **sabe a verdade**, mas o mundo não. |
| **P4: O ancião vive** | A autoridade recua. Kaldrun fica, enfraquecido, e a Igreja o marca para ser caçado depois. O demônio **continua preso**, mas o fogo do ancião não dura. | **[EM ABERTO]** os detalhes do Ato V: Kaldrun segue o demônio ao norte e pode lutar ao lado do Guardião. |

**Em todos os caminhos, o dragão demoníaco vai ao norte e morre em Althor, abrindo a fissura (ponto fixo).** O que muda é quem sabe, quem está vivo, e o que o Guardião carrega.

## 6. Depois: a falsa calma

Quando Kaldrun cai (P1, P2, P3), a Chamada **cessa** no sul: o demônio foi para longe. Edran (A) e Rhys (B) acordam sem a febre alta. O acampamento comemora. **Nerys avisa:** os parasitas continuam dentro; sem a cura, eles os levarão. A calma é perigosa: o jogador pode adiar a cura. Em **P4**, a Chamada continua, mais fraca.

**Missões opcionais a partir daqui até o Ato IV:** as lições de Wren (se `promise_wren_teach`), a flor do lago, a voz (o ritual da cura) e a resina (se não foi colhida).

---

## 7. Dimensão emocional e filosófica

- **O jogador deve sentir:** o peso do que se sabe e do que se faz com isso; a dignidade de um animal que protege sem ser compreendido; a vergonha de ficar olhando.
- **Questões:** *quem age e quem assiste são igualmente responsáveis?* *Uma decisão necessária pode continuar sendo moralmente errada?* *Dar nome a algo é torná-lo alguém.*
- **O tema do Guardião:** o nome que ele não tem, o nome que dá. Ele **chama** Kaldrun, e a pergunta dele sobre si mesmo ecoa.

## 8. Efeitos em chaves

| Escolha | Efeito |
|---|---|
| Expedição | Hostilidade −1, +1 ou 0 |
| Thalvar | `kaldrun_name`; Thalvar; `camp_trust` |
| A descida | Resina (se colhida); runas lidas (com Thalvar) |
| Confronto | P1, P2, P3 ou P4; alcunha pública do Guardião |

## 9. Continuidade e ganchos

- **Fixos:** o demônio vai ao norte; a fissura em Althor; a invasão do Ato IV; Wren morre; Edran (A) pode morrer sem tratamento.
- **P3:** o grupo sabe e o mundo não. O Cap. VIII é uma **falsa paz política** com a equipe consciente.
- **P1/P2:** o Cap. VIII é uma **falsa paz** real, até a verdade chegar em Althor.
- **P4:** o Cap. VIII tem Kaldrun vivo, caçado, e a Igreja contra o Guardião.
- **Cassian** chega no Cap. VIII (benção da vitória; ou cobrança da heresia).
- **Pistas pequenas:** a rachadura nas raízes (a Zona do Caos); runas draconianas; a resina que é medicina e veneno.

## 10. Avaliação crítica

**Pontos fortes.** A dobradiça deixa de ser menu: depende de nome, bond, hostilidade e escolhas anteriores. Cada caminho cobra algo diferente. A omissão (P2) confronta o tema central do Guardião.

**Riscos e correções.**
- **O jogador pode ficar sem acesso ao caminho que quer** por não ter investido. Mitigação: "convencer a autoridade" oferece uma segunda porta em R2 e R3; e P1 e P2 existem sempre, como consequência honesta.
- **P4 (o ancião vive) mexe no Ato V.** Detalhes em aberto: proponho que Kaldrun siga o demônio e lute ao lado do Guardião. Precisa de sua aprovação.
- **O capítulo pode ser longo.** Mitigação: o confronto é curto; o peso está na descida e no contato.
- **A violência do P1 pode parecer "castigo".** Mitigação: o jogo nunca diz que o jogador errou; só mostra, na tela, o que ele fez.
- **Revelar o demônio ao Guardião** só em caminhos condicionais evita que o mistério acabe cedo para todos.

## 11. Para sua aprovação

1. Título "A Última Vigília" serve?
2. A estrutura (conselho de guerra, ferreiro, descida, runas, o que ele guarda, confronto) está boa?
3. Os **quatro caminhos** (P1 a P4) e as condições para chegar a cada um?
4. A regra de hostilidade (R1 mais violenta, R2 mais cautelosa)?
5. **P4**: Kaldrun segue o demônio e pode lutar ao lado do Guardião? Ou prefere outro destino?
6. A caverna como **posto de vigia draconiano sobre uma rachadura nas raízes**?
7. A **falsa calma** (a Chamada cessa com a morte de Kaldrun)?
