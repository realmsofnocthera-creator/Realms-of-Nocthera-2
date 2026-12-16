# MISSÕES SECUNDÁRIAS — LOTE 4: NARRATIVAS INDEPENDENTES (PARTE 2)

**NA-09 a NA-16.** **Status:** **[APROVADO]** pelo autor em 29/11/2026. Na árvore de secundárias, nós **Confirmados**. Valores são ocultos e são propostas. Regras gerais em `SECUNDARIAS_PLANO.md`.

**Tom do lote.** A primeira metade (NA-09) ainda é a falsa paz. O resto acontece **depois da invasão**: são histórias pequenas de gente que sobreviveu e precisa decidir o que fazer com o que sobrou. Os que reaparecem têm código **SEC-n**; os de uma cena só são **figurantes nomeados** (**FIG-n**), conforme a regra aprovada.

**Ajustes ao plano:** NA-12 e NA-13 abrem no **Cap. XI**, depois da chamada dos nomes, para não tirar do Cap. XI a primeira vez que o Guardião dá voz a um nome. NA-12 passa para um povoado vizinho (Salgueira já tem a chamada no Cap. XI). NA-13 e NA-15 passam para as estradas de refugiados e do norte.

| ID | Título | Onde | Abre e fecha |
|---|---|---|---|
| NA-09 | O Jogo de Dados com a Morte | Bacia de Elaris | Caps. VII–IX |
| NA-10 | A Pedra de Remendos | Planícies de Arvend | Caps. X–XII |
| NA-11 | O Pão de Eldervar | Eldervar (só Rota A) | Caps. X–XII |
| NA-12 | O Funeral Sem Corpo | Povoado vizinho a Salgueira | Caps. XI–XII |
| NA-13 | O Menino do Sino | Estrada de refugiados | Caps. XI–XII |
| NA-14 | O Sacristão Que Parou de Acreditar | Trigalva | Caps. X–XII |
| NA-15 | A Estalagem dos Nomes Trocados | Estrada do norte | Caps. XII–XIII |
| NA-16 | Lanternas para os Mortos | Último vilarejo antes da subida | Cap. XIII |

---

## NA-09 — O JOGO DE DADOS COM A MORTE

**Resumo.** O primo de Odo apostou a própria vida num jogo de dados contra uma figura mascarada, no cais, na noite sem lua. Agora definha.

**Acesso.** Caps. VII–IX, na Bacia de Elaris. Exige Odo ≥ 14 (o valor inicial de Odo; se este for o primeiro encontro, Odo é apresentado aqui). Odo o procura com a vergonha de quem pede: *"É meu primo. Não sei se é lenda ou febre, mas ele acredita."*

**Desbloqueio.** Abre no Cap. VII; fecha ao começar o Cap. X.

**Desenvolvimento.**
1. **O primo.** **FIG-1**, jovem de uns vinte e cinco anos, febril, repete: *"Eu perdi. A Morte joga limpo."* A lenda dos cais diz que, na noite sem lua, a Morte joga dados com quem estiver desesperado: quem ganha leva um ano; quem perde, entrega o que tem. Ele entregou **três anos**.
2. **O mascarado.** No cais, **FIG-2** joga com uma máscara de caveira de cera. Cobra pouco, paga de volta pouco e cobra o resto em **dívida e medo**. Os dados são pesados. **Escolha:** observar o jogo sem se meter (descobre os dados pesados); jogar uma partida (o jogo é limpo se o Guardião jogar sem trapaça, mas o mascarado muda de jogo); falar com os outros apostadores (três outros têm dívidas).
3. **A partida.** **Escolha importante:**
 - **Expor os dados pesados diante dos apostadores.** Odo +2. O mascarado foge, deixando a máscara. As dívidas somem na confusão. `dice_exposed`.
 - **Ganhar a partida com dados limpos.** O mascarado perde e entrega o que tem: algumas moedas e um caderno de dívidas. Odo +1. `dice_won`.
 - **Pagar as dívidas e deixar o mascarado.** Custa as economias do grupo; o primo se cura aos poucos. Odo +1; `dice_paid`.
4. **A última rodada.** Qualquer que seja o desfecho, o primo melhora na manhã seguinte. O mascarado, antes de partir, diz: *"Eu só vendia o que já estava contado."* O que isso quer dizer, ninguém sabe.

**Desfechos.** Exposto · ganho · pago.

**Flags.** `dice_exposed`, `dice_won`, `dice_paid`.

**Perda.** Fecha ao começar o Cap. X.

**Tendência.** Nenhuma.

**Ecos.** Nenhum. A cena final ecoa o tema de contar anos (as vidas contadas) sem tocar na campanha.

**NPCs secundários.** FIG-1, o primo; FIG-2, o mascarado.

**Avaliação crítica.** *Ponto forte:* é folclore sem sobrenatural confirmado. *Risco:* o final ambíguo confundir. *Mitigação:* só a frase do mascarado fica em aberto; o resto é explicável.

---

## NA-10 — A PEDRA DE REMENDOS

**Resumo.** Um soldado imperial ferido se esconde num celeiro, e uma família o protege sem saber o que ele fez.

**Acesso.** Caps. X–XII, nas Planícies de Arvend, depois da invasão. O Guardião encontra um celeiro com a porta barrada por dentro e uma família de camponeses (figurantes) que insiste que não há ninguém.

**Desbloqueio.** Abre no Cap. X; fecha ao começar o Cap. XIII.

**Desenvolvimento.**
1. **O celeiro.** Dentro, um rapaz de uns dezenove anos, com a perna aberta e o uniforme escondido sob o feno. **SEC-15**: *"Eu não matei ninguém. Só levei a tocha."* A família o acolheu porque ele chorava. Não sabem que ele estava na vanguarda que queimou Salgueira.
2. **A confissão.** Ele conta em que casa acendeu o fogo e o que viu. **Escolha:** ouvir sem comentar (SEC-15 +1; ele se abre); perguntar o nome dele (SEC-15 +2: *"Ninguém me chama de nada desde que saí"*); acusar (SEC-15 −2; ele se fecha).
3. **A decisão.** A família descobre. O pai quer matar o rapaz; a mãe quer que ele fique. **Escolha importante:**
 - **Abrigá-lo até poder andar**, arriscando a família. `soldier_sheltered`. O Guardião fica até a perna fechar.
 - **Levá-lo como testemunha.** Se IN-09 está aberta, o depoimento serve de prova (`soldier_witness`); senão, ele só entrega o que viu.
 - **Entregá-lo a uma patrulha** de Eldervar ou ao Marechal sob bandeira branca. A patrulha o prende; Konrad (que não mata prisioneiros) o recebe sob bandeira, se o Guardião o levar. `soldier_returned`.
 - **Deixar os aldeões decidirem.** Eles o enforcam, a menos que o Guardião os impeça. `soldier_hanged`.
4. **A pedra.** Os aldeões, antes de ele partir, põem uma pedra na estrada com a data. Pergunta: *"Para quem é?"* Ninguém sabe.

**Desfechos.** Abrigado · testemunha · devolvido · enforcado.

**Flags.** `soldier_sheltered`, `soldier_witness`, `soldier_returned`, `soldier_hanged` (B).

**Perda.** Fecha ao começar o Cap. XIII.

**Tendência.** Poder +1 (devolvido a Konrad) **ou** Laço +1 (abrigado ou testemunha), no máximo um.

**Ecos.**
- **Cap. XI (Konrad e a ordem):** com `soldier_returned`, Konrad recebe o rapaz vivo e sob bandeira (Konrad +2), e a escolha de se voltar contra Severan pesa mais. Com `soldier_hanged`, ele sabe e endurece.
- **IN-09:** com `soldier_witness`, a investigação de Salgueira ganha um depoimento vivo.

**NPCs secundários.** SEC-15, o soldado (reaparece como testemunha ou na estrada); a família (figurantes sem código).

**Avaliação crítica.** *Ponto forte:* é o inimigo visto de perto, sem absolvê-lo. *Risco:* absolver o Império. *Mitigação:* ele *obedeceu*, e a missão não dá a ele a opção de fazer mais do que obedecer.

---

## NA-11 — O PÃO DE ELDERVAR

**Resumo.** Durante o cerco, uma padeira esconde o último saco de farinha, e a cidade passa fome.

**Acesso.** **Só Rota A.** Caps. X–XII, em Eldervar sitiada. O Guardião, num dos dias do cerco, ouve boatos de que alguém acumula farinha.

**Desbloqueio.** Abre no Cap. X; fecha ao começar o Cap. XIII (só Rota A).

**Desenvolvimento.**
1. **A fila.** Uma fila que dá a volta no quarteirão, e a padaria fechada. **FIG-3**, a padeira, está atrás do balcão com o rosto de quem não dorme.
2. **O saco.** Ela esconde o último saco de farinha de trigo, vinte quilos. Mostra a razão: a filha está doente e só aceita pão branco. *"Se eu der, ela morre. Se eu não der, o povo morre."* **Escolha:** ouvir o que ela quer fazer (FIG-3 +2); lembrar a ela do cerco (FIG-3 −1); examinar a filha (ela melhora com pão, mas também com qualquer sopa).
3. **O pão.** **Escolha importante:**
 - **Fazer pão para todos**, uma fatia por pessoa, e deixar a filha com a fatia comum. A cidade resiste mais, e a padeira se sente culpada. `siege_morale` alto.
 - **Guardar para a filha e para os doentes** do hospital da ala sul. Poucos recebem. `siege_morale` médio.
 - **Entregar a Brenna**, que requisita e distribui por turno militar. Justo, mas frio. `siege_requisition`.
4. **A fila no dia seguinte.** A padaria abre, ou não, e a fila anda.

**Desfechos.** Para todos · para os doentes · requisitado.

**Flags.** `siege_morale` (alto, médio), `siege_requisition` (B).

**Perda.** Fecha ao começar o Cap. XIII; perdida na Rota B.

**Tendência.** Laço +1 (para todos). Nenhuma nos outros.

**Ecos.**
- **Cap. XI (o cerco):** com `siege_morale` alto, Brenna chega à escolha do cerco com a guarda mais firme (uma fala dela), sem mudar as opções. Com `siege_requisition`, ela agradece com frieza.

**NPCs secundários.** FIG-3, a padeira.

**Avaliação crítica.** *Ponto forte:* a fome tem rosto. *Risco:* o dilema óbvio ("a filha ou todos"). *Mitigação:* a terceira opção, o requisito, é a mais *justa* e a mais fria.

---

## NA-12 — O FUNERAL SEM CORPO

**Resumo.** Aldeões enterram caixões vazios e dizem os nomes dos mortos. Pedem ao Guardião que diga o último.

**Acesso.** Caps. XI–XII, num **povoado vizinho a Salgueira** que também ardeu. Abre **depois** da chamada dos nomes do Cap. XI. O Guardião o encontra no caminho: *"O costume de Namar diz que o último nome deve ser dito por quem não é da casa."*

**Desbloqueio.** Abre no Cap. XI; fecha ao começar o Cap. XIII (abre depois da chamada dos nomes).

**Desenvolvimento.**
1. **Os caixões.** Trinta e um caixões feitos com vigas queimadas, todos vazios. **FIG-4**, o carpinteiro, os pregou à noite. Cada caixão tem uma tira com um nome.
2. **Os nomes.** Os sobreviventes contam um detalhe de cada morto: a que cantava, o que roncava, a criança que subia no telhado. O Guardião ouve e aprende alguns. **Escolha:** pedir para ouvir todos (leva a noite inteira; Laço +1); ouvir só os que querem contar (deixa em paz quem não quer); anotar em silêncio.
3. **O rito.** O clérigo itinerante (se vivo, de PE-08) pede para dizer a bênção da Igreja. Os aldeões querem só o costume de Namar. **Escolha importante:**
 - **Os dois ritos**, um depois do outro. O clérigo reza e é ouvido; os aldeões chamam os nomes. Todos saem um pouco menos sós.
 - **Só o costume de Namar.** O clérigo se retira, magoado. `funeral_namar`.
 - **Só a bênção.** Os aldeões obedecem, calados. `funeral_church`.
4. **O último nome.** Cabe ao Guardião dizer o trigésimo primeiro nome, o de uma menina cujo corpo nunca será achado. Ele o diz, três vezes. `funeral_voice`: `voices` +1.

**Desfechos.** Dois ritos · só Namar · só bênção.

**Flags.** `funeral_voice` (B), `funeral_namar`, `funeral_church`.

**Perda.** Fecha ao começar o Cap. XIII.

**Tendência.** Laço +1 (dois ritos ou só Namar). Nenhuma na bênção.

**Ecos.**
- **Cap. XII (o Caminho das Aldeias):** com `funeral_voice`, `voices` +1 na caravana; os aldeões se juntam a ela.
- **Cap. XIV (Laço):** o nome da menina é um dos que o Guardião sabe dizer.
- **Regra:** `voices` somadas pelas secundárias (NA-12, NA-13, NA-16) contam para o total, mas a campanha principal já oferece vozes suficientes no Cap. XII. **Nenhuma secundária é condição única** do final Laço.

**NPCs secundários.** FIG-4, o carpinteiro (figurante).

**Avaliação crítica.** *Ponto forte:* é o costume de Namar ganhando um uso concreto. *Risco:* repetir a cena do Cap. XI. *Mitigação:* aqui são trinta e um estranhos, e é o Guardião quem fala por último.

---

## NA-13 — O MENINO DO SINO

**Resumo.** Entre os refugiados, um menino diz ouvir um sino que ninguém ouve.

**Acesso.** Caps. XI–XII, numa estrada de refugiados. Abre depois da chamada dos nomes. Se P4 (o demônio escapou no Cap. XII), o som é mais forte. **SEC-16**, um menino de uns nove anos, fica parado, olhando o norte.

**Desbloqueio.** Abre no Cap. XI; fecha ao começar o Cap. XIII (abre depois da chamada dos nomes).

**Desenvolvimento.**
1. **O menino.** Os pais morreram em Salgueira. Ele anda atrás de um grupo de refugiados sem falar. *"Tem um sino. Toca baixinho. Só eu ouço."* Os outros o acham maluco ou cansado.
2. **O sino.** O Guardião reconhece o sinal: a Chamada, em um ouvinte que ainda tem a voz de alguém que o chama pelo nome. **Escolha:** perguntar de onde vem (o menino aponta para o norte); perguntar se quer ir (ele diz que sim); perguntar se tem medo (ele diz que não: *"Tenho saudade"*).
3. **A decisão.** **Escolha importante:**
 - **Levá-lo na caravana.** Alguém precisa chamar o nome dele todas as noites para ancorá-lo. `bellboy_anchored`; `voices` +1.
 - **Deixá-lo com os refugiados**, que cuidam dele. Ele some uma noite, e ninguém sabe.
 - **Levá-lo a Nerys** (se na caravana), que o examina: ele ainda não tem o parasita, só o chamado. `bellboy_nerys`.
 - *(Com `bell_pattern` de NA-02):* **bater o toque *três e uma*** numa panela. O menino sorri e responde: o toque dos de casa o acalma. `bellboy_calmed`.
4. **A noite.** O Guardião fica acordado. De manhã, o menino ainda está lá.

**Desfechos.** Na caravana · deixado · com Nerys · acalmado pelo toque.

**Flags.** `bellboy_anchored`, `bellboy_nerys`, `bellboy_calmed` (B); `voices` +1.

**Perda.** Fecha ao começar o Cap. XIII.

**Tendência.** Laço +1 (na caravana ou acalmado). Nenhuma nos outros.

**Ecos.**
- **Cap. XII (o Caminho das Aldeias):** com `bellboy_anchored`, o menino é uma voz da caravana e fala na fogueira.
- **Cap. XIV (os nomes que o chamam):** no Anel, a criatura chama também o nome do menino, e o Guardião pode responder por ele.

**NPCs secundários.** SEC-16, o menino (reaparece no Cap. XII e no XIV).

**Avaliação crítica.** *Ponto forte:* é a Chamada vista em um menino, e o toque de NA-02 fecha o círculo. *Risco:* parecer cena de terror infantil. *Mitigação:* o menino não está em perigo imediato; o risco é a solidão.

---

## NA-14 — O SACRISTÃO QUE PAROU DE ACREDITAR

**Resumo.** Um sacristão perdeu a fé depois de ver uma casa queimar sob o estandarte da Igreja.

**Acesso.** Caps. X–XII, em Trigalva. A capela fica aberta, e o sacristão (**FIG-5**) não toca o sino do meio-dia.

**Desbloqueio.** Abre no Cap. X; fecha ao começar o Cap. XIII.

**Desenvolvimento.**
1. **A capela.** FIG-5, um homem de uns quarenta anos, sacristão há vinte, varre o chão sem olhar o altar. Os fiéis perguntam por que o sino calou, e ele responde que está *"fora de hora"*.
2. **A confissão.** Ele conta o que viu: clérigos acendendo uma casa e dizendo *"a luz purifica"*. Ele rezou, e o céu ficou como estava. **Escolha:** ouvir sem responder (FIG-5 +1); dizer que a fé não é dos clérigos (FIG-5 +1); dizer que o fogo foi um erro dos homens (FIG-5 +2, porque separa a Igreja do ato).
3. **O que fazer.** **Escolha importante:**
 - **Pedir que ele continue**, cuidando dos refugiados que dormem na capela. Ele fica, sem fé, com o dever. `sacristan_stays`.
 - **Pedir que ele escreva o que viu**, para entregar a Aurelian se o Guardião tiver `aurelian_ally`. A dissidência ganha uma testemunha. `sacristan_testimony`.
 - **Deixar que ele parta**, para onde o levem os pés. `sacristan_left`.
4. **O meio-dia.** O sino toca, tocado por ele ou por outro, ou não toca.

**Desfechos.** Fica · testemunho · parte.

**Flags.** `sacristan_stays`, `sacristan_testimony`, `sacristan_left`.

**Perda.** Fecha ao começar o Cap. XIII.

**Tendência.** Laço +1 (fica ou testemunho). Nenhuma na partida.

**Ecos.**
- **Epílogo da Igreja (Cap. XV):** com `sacristan_testimony` e `aurelian_ally`, o epílogo da Igreja traz um cisma pequeno: Aurelian com uma testemunha em mãos.

**NPCs secundários.** FIG-5, o sacristão.

**Avaliação crítica.** *Ponto forte:* a dúvida da Igreja ganha um rosto humilde. *Risco:* a missão ser anti-Igreja. *Mitigação:* o sacristão não perde o amor ao próximo, só a certeza.

---

## NA-15 — A ESTALAGEM DOS NOMES TROCADOS

**Resumo.** Numa estalagem do norte, todos trocam de nome ao entrar. Pedem ao Guardião que assine o livro.

**Acesso.** Caps. XII–XIII, na estrada do norte (em qualquer das quatro). **FIG-6**, a estalajadeira, uns cinquenta anos, aponta o livro: *"Quem foge troca de nome. Aqui, quem quiser, deixa o de verdade."*

**Desbloqueio.** Abre no Cap. XII; fecha ao começar o Cap. XIV (só nas estradas do norte).

**Desenvolvimento.**
1. **A regra.** Ninguém diz o próprio nome na porta. Todos recebem um apelido. O livro, trancado, guarda na capa de dentro os **nomes de verdade**, escritos a lápis, *"para o caso de alguém precisar ser chamado de volta"*.
2. **As histórias.** Uma mulher que trocou de nome com a irmã morta; um desertor imperial; um ferreiro que fingia ser viúvo. **Escolha:** ouvir uma só história a fundo (Laço +1); ouvir um pouco de cada; ler o livro (acha os nomes verdadeiros de cinco hóspedes, e a estalajadeira se ofende).
3. **A assinatura.** **Escolha importante:**
 - **Assinar com um nome que lhe deram.** *Quieto*, *Parceiro*, *Pé-Leve*. Qual deles, ele escolhe. `inn_name`.
 - **Deixar a linha em branco.** FIG-6 diz que isso também vale. `inn_blank`.
 - **Pedir que a estalajadeira escolha.** Ela escreve algo e fecha o livro sem mostrar. `inn_chosen`.
4. **A manhã.** Alguém deixou uma nota com um nome e uma data. A estalajadeira a guarda no livro.

**Desfechos.** Nome dado · em branco · escolhido por ela.

**Flags.** `inn_name`, `inn_blank`, `inn_chosen`.

**Perda.** Fecha ao começar o Cap. XIV.

**Tendência.** Nenhuma.

**Ecos.**
- **Epílogo (mundo):** o livro da estalagem guarda o nome que ele assinou (ou a linha em branco, ou o que ela escolheu).

**NPCs secundários.** FIG-6, a estalajadeira.

**Avaliação crítica.** *Ponto forte:* é a identidade do Guardião em formato de livro de hóspedes. *Risco:* o tema do nome cansar. *Mitigação:* aqui é a **escolha de quem lhe dá o nome**, e a linha em branco é uma resposta.

---

## NA-16 — LANTERNAS PARA OS MORTOS

**Resumo.** Antes da subida, os viajantes acendem lanternas por quem não chegou.

**Acesso.** Cap. XIII, no último vilarejo antes da subida. Exige **Bram na caravana** (Caminho das Aldeias), **ou** a lanterna das Morvárias (`morvaria_debt`), **ou** a lanterna da gruta (`gruta_lantern`, de EX-02). Bram a oferece, ou o Guardião a acende sozinho.

**Desbloqueio.** Abre no Cap. XIII; fecha ao começar o Cap. XIV (exige Bram na caravana, a lanterna das Morvárias ou a lanterna da gruta (EX-02)).

**Desenvolvimento.**
1. **A tradição.** Em Namar, quando alguém parte e não volta, acende-se uma lanterna na água. Aqui, no último vilarejo, a lanterna sobe a trilha e é pendurada num pinheiro. **FIG-7**, uma velha do vilarejo, entrega as lanternas aos viajantes.
2. **As lanternas.** Cada companheiro acende uma, em silêncio: Vesemir pela irmã, Nerys por Bram (se ele ficou), Godric por Wren (se vivo), Thalvar por Kaldrun, Lysenne por quem não voltou. **Escolha:** acender uma lanterna por alguém (o Guardião escolhe quem); acender uma por ninguém (a lanterna sem nome); ficar de fora.
3. **A lanterna do Guardião.** **Escolha importante:**
 - **Por Wren.** `lantern_wren`. O Guardião a acende, e Maren (se na caravana) a olha.
 - **Por Kaldrun.** `lantern_kaldrun`. Thalvar se aproxima em silêncio.
 - **Por Edran ou por quem tenha partido.** `lantern_edran`.
 - **Por ninguém.** `lantern_none`: a luz sem nome, o que o define.
4. **A subida.** As lanternas ficam atrás, no pinheiro, e se veem por muito tempo.

**Desfechos.** Por Wren · por Kaldrun · por Edran · por ninguém.

**Flags.** `lantern_wren`, `lantern_kaldrun`, `lantern_edran`, `lantern_none`; `voices` +1 se acendeu por um nome.

**Perda.** Fecha ao começar o Cap. XIV.

**Tendência.** Laço +1 (por Wren, Kaldrun ou Edran). Nenhuma por ninguém.

**Ecos.**
- **Cap. XIV (os nomes que o chamam):** as lanternas acesas aparecem como pontos de luz entre os nomes que a criatura chama.
- **Epílogo de Namar:** as lanternas se repetem em Namar; a do Guardião é a que ele acendeu.

**NPCs secundários.** FIG-7, a velha do vilarejo.

**Avaliação crítica.** *Ponto forte:* fecha o ciclo das lanternas (Bram, Nerys, as Morvárias) com uma cena sem diálogo. *Risco:* melodrama. *Mitigação:* a cena é muda, e a escolha é *por quem*, com a opção de não escolher.

---

## Resumo do lote

**Flags novas:** `dice_exposed`, `dice_won`, `dice_paid`, `soldier_sheltered`, `soldier_witness`, `soldier_returned`, `soldier_hanged`, `siege_morale`, `siege_requisition`, `funeral_voice`, `funeral_namar`, `funeral_church`, `bellboy_anchored`, `bellboy_nerys`, `bellboy_calmed`, `sacristan_stays`, `sacristan_testimony`, `sacristan_left`, `inn_name`, `inn_blank`, `inn_chosen`, `lantern_wren`, `lantern_kaldrun`, `lantern_edran`, `lantern_none`; `evelyne_mill` (PE-09).

**Tendência:** cada missão soma no máximo +1; NA-10 soma Poder +1 ou Laço +1 (um só). O limite de +3 por contador vale.

**`voices`:** NA-12, NA-13 e NA-16 somam até +3 ao contador de vozes; a campanha principal já oferece vozes no Cap. XII, e **nenhuma secundária é condição única** do final Laço.

**NPCs:** recorrentes **SEC-15** (o soldado) e **SEC-16** (o menino); figurantes **FIG-1 a FIG-7** (o primo, o mascarado, a padeira, o carpinteiro, o sacristão, a estalajadeira, a velha).

**Alterações em capítulos já aprovados (a confirmar):** nenhuma cena fixa. Ecos em Caps. XI (duas vezes), XII, XIV e nos epílogos da Igreja, do mundo e de Namar.

## Para sua aprovação

1. **NA-09:** o folclore ambíguo e a frase final do mascarado?
2. **NA-10:** as quatro saídas do soldado (abrigo, testemunha, devolvido, enforcado) e o eco em Konrad?
3. **NA-11:** o dilema da farinha e o eco em Brenna?
4. **NA-12:** abrir só depois da chamada do Cap. XI, e o último nome dito pelo Guardião?
5. **NA-13:** a Chamada num menino e o toque *três e uma* de NA-02 como saída?
6. **NA-14:** o sacristão e o eco no epílogo da Igreja?
7. **NA-15 e NA-16:** o livro da estalagem e as lanternas por quem o Guardião escolher?
8. **`voices`:** as secundárias somarem até +3, sem nunca serem condição única do Laço?
