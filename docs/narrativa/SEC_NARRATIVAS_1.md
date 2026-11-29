# MISSÕES SECUNDÁRIAS — LOTE 3: NARRATIVAS INDEPENDENTES (PARTE 1)

**NA-01 a NA-08.** **Status:** **[PROPOSTA]** aguardando aprovação. Na árvore de secundárias entram como **Em desenvolvimento** até a aprovação. Valores são ocultos e são propostas. Regras gerais em `SECUNDARIAS_PLANO.md`.

**O que são.** Pequenas histórias com começo, desenvolvimento e conclusão, sem ligação com os NPCs principais. Os personagens nascem e morrem na própria história, mas **um deles pode reaparecer** em um eco. O tema é o mundo vivendo por baixo da trama.

**Ajustes ao plano:** NA-05 passa a Salgueira, durante a festa (Caps. VIII–IX), porque no Ato III o Guardião não está em Eldervar nas duas rotas; NA-08 acontece **só no dia da festa** (Cap. VIII).

| ID | Título | Onde | Abre e fecha |
|---|---|---|---|
| NA-01 | A Noiva do Barqueiro | Bacia de Elaris | Caps. IV–VI |
| NA-02 | O Sino de Salgueira | Salgueira | Caps. IV–VIII |
| NA-03 | A Dívida do Estalajadeiro | Estalagem de beira de estrada | Caps. IV–VI |
| NA-04 | A Herdeira do Moinho | Trigalva | Caps. IV–VI |
| NA-05 | O Retrato de Quem Não Posou | Salgueira | Caps. VIII–IX |
| NA-06 | O Julgamento do Cão | Trigalva | Caps. VII–IX |
| NA-07 | A Última Colheita | Planícies de Arvend | Caps. VII–IX |
| NA-08 | O Teatro Itinerante | Salgueira (a festa) | Cap. VIII |

---

## NA-01 — A NOIVA DO BARQUEIRO

**Resumo.** Um casamento no rio e uma noiva que não desce da barca.

**Acesso.** Caps. IV–VI, na Bacia de Elaris, em qualquer rota. Ao cruzar o rio, o Guardião é puxado pelo noivo: *"Você, forasteiro, tem cara de quem não pertence a lugar nenhum. Venha."*

**Desbloqueio.** Abre no Cap. IV; fecha ao começar o Cap. VII.

**Desenvolvimento.**
1. **A barca parada.** O cais está enfeitado de junco e fita. A noiva não desce. **SEC-14**, o noivo, barqueiro de uns trinta anos: *"A tradição diz que ela desce quando o sino toca. Já tocou três vezes."* A família murmura que *"o rio guardou ela"*.
2. **A noiva.** **SEC-13**, uns vinte anos, é de uma família de **noivas do rio**: mulheres que se casam a bordo e prometem nunca pisar a margem depois. *"Minha mãe desceu uma vez e foi levada pela cheia na semana seguinte. Eles dizem que o rio cobra."* Ela ama o noivo, mas teme que descer seja a cheia chamando. **Escolha:**
 - **Perguntar o que ela quer.** *"Não sei. Ninguém me perguntou."* SEC-13 +2.
 - **Dizer que o rio não cobra nada.** Ela se fecha. SEC-13 −1.
 - **Ficar calado e ouvir.** Ela relaxa e fala mais. SEC-13 +1.
3. **A família.** A mãe do noivo (figurante) quer a nora em terra firme, e o avô diz que a tradição manda a noiva ficar. O noivo se dividiu entre as duas. **Escolha importante:**
 - **A casa na água.** Convencer o noivo a morar na barca com ela. Custa o orgulho dele e o sossego da mãe. SEC-13 +2; flag `river_home`.
 - **A passarela.** Construir, com os barqueiros, uma plataforma amarrada à margem: ela pisa sem "descer". Leva uma noite de trabalho. Flag `river_bridge`. A família aceita, a contragosto.
 - **Convencê-la a descer.** Ela desce aos tropeços e nada acontece. Flag `bride_landed`: o jogador não sabe se o rio cobrará.
 - **Deixar como está.** O casamento se desfaz sem rancor; ela fica na barca, sozinha.

**Desfechos.** Casa na água · passarela · desceu · deixado.

**Flags.** `river_home`, `river_bridge`, `bride_landed` (B).

**Perda.** Fecha ao começar o Cap. VII.

**Tendência.** Laço +1 (casa na água ou passarela). Nenhuma nos outros.

**Ecos.**
- **Cap. IX (os corredores de migração):** a balsa de Odo passa pela casa na água ou pela passarela, com uma lamparina acesa; com `bride_landed`, a noiva aparece na margem com uma criança no colo. Sem eco no desfecho "deixado".

**NPCs secundários.** SEC-13, a noiva; SEC-14, o noivo (figurantes, reaparecem uma vez no eco).

**Avaliação crítica.** *Ponto forte:* um dilema de pertencimento sem vilão. *Risco:* o folclore parecer exótico. *Mitigação:* o medo da noiva é concreto (a cheia que levou a mãe). Nenhuma opção traz castigo sobrenatural.

---

## NA-02 — O SINO DE SALGUEIRA

**Resumo.** O badalo do sino sumiu na véspera da colheita, e a aldeia precisa dele para anunciar a primeira gavela.

**Acesso.** Caps. IV–VIII, em Salgueira. Exige que o povoado ainda esteja de pé. O chefe da aldeia (figurante) pede ao Guardião, e Wren (se viva) acrescenta: *"Seu Guarda, o sino não toca desde terça."*

**Desbloqueio.** Abre no Cap. IV; fecha ao começar o Cap. IX.

**Desenvolvimento.**
1. **A aldeia sem hora.** Sem o sino, ninguém sabe quando começar. A reunião vira briga, com o clérigo itinerante (se PE-08 foi feito) tentando acalmar. O rito da primeira gavela exige o toque ao nascer do sol.
2. **O rastro.** Fiapos de lã no pátio e uma trilha até a cabana de **SEC-15**, uma sineira de uns setenta anos, que tocou o sino por quarenta. Ela confessa, sem rancor: *"Mudaram o toque. Agora dobra no crepúsculo, a Hora do Sol, e ninguém vem mais à festa da colheita. Eu escondi o badalo para ninguém tocar errado."* **Escolha importante:**
 - **Devolver o badalo à aldeia sem condição.** O sino volta a tocar pela Hora do Sol; SEC-15 fica calada. Sineira −2.
 - **Negociar dois toques**: o da colheita e um por semana ao crepúsculo. O chefe aceita, e SEC-15 sorri. Sineira +2; flag `bell_restored`.
 - **Deixar o badalo escondido.** A aldeia improvisa uma trompa. A sineira guarda o sino na memória. Sineira +1; `bell_hidden`.
3. **A primeira gavela.** Ao amanhecer, ela pede ao Guardião que segure a corda enquanto sobe ao campanário: *"Três e uma. É o toque dos de casa."* Ele aprende o toque (`bell_pattern`).

**Desfechos.** Sino devolvido sem condição · dois toques · badalo escondido.

**Flags.** `bell_restored` (B), `bell_hidden` (B), `bell_pattern` (B).

**Perda.** Fecha ao começar o Cap. IX.

**Tendência.** Nenhuma.

**Ecos.**
- **Cap. X (as doze horas):** com `bell_restored`, SEC-15 toca o toque *três e uma* quando a vanguarda chega, e a evacuação ganha minutos: um aldeão a mais vive (não altera Wren). **Ela morre no campanário**, salvo se há `salgueira_prepared`, e então sai com os últimos.
- **Cap. XI (chamada dos nomes):** o nome dela é chamado entre os mortos, se morreu.

**NPCs secundários.** SEC-15, a sineira (recorrente apenas no Cap. X).

**Avaliação crítica.** *Ponto forte:* um conflito pequeno que paga duas vezes depois. *Risco:* a Igreja virar vilã. *Mitigação:* mudar a hora é decisão administrativa de gente sincera; o preço é a vida da aldeia.

---

## NA-03 — A DÍVIDA DO ESTALAJADEIRO

**Resumo.** Um estalajadeiro paga com serviços uma dívida a um fantasma, todas as noites, há trinta anos.

**Acesso.** Caps. IV–VI, numa estalagem de beira de estrada (na Rota A, no caminho de Eldervar; na B, no caminho de Namar). A **Estalagem do Ganso Cego** tem a lareira acesa de dia e ninguém dorme lá. **SEC-16**, o estalajadeiro, aceita o Guardião de graça se ele não perguntar nada. Ele pergunta.

**Desbloqueio.** Abre no Cap. IV; fecha ao começar o Cap. VII.

**Desenvolvimento.**
1. **A meia-noite.** SEC-16 está de joelhos, lustrando botas que ninguém calça. Um **fantasma credor**, de gibão e expressão cansada, entra e põe três moedas no balcão: *"Você me deve trinta coroas. Hoje vou aceitar as botas."* SEC-16 sorri como quem já fez isto mil vezes.
2. **A história.** O pai de SEC-16 pediu emprestadas trinta coroas ao mercador. O mercador morreu na escada da estalagem na noite em que o pai juraria ter pago. Ninguém achou o recibo. Há trinta anos, o filho paga em **serviço**. **Escolha:** acreditar no fantasma (SEC-16 +1: ele nunca foi acreditado); acreditar no estalajadeiro (o fantasma +0, mas se calar); não opinar.
3. **A procura.** O recibo pode estar na casa. **Escolha:** vasculhar o livro de contas (acha o registro, mas sem recibo); a viga do balcão (acha o recibo, assinado e datado: **pago**); o porão (acha o gibão do fantasma dobrado e nada mais).
4. **O que o fantasma queria.** Com o recibo, ele fica quieto: *"Então por que ainda estou aqui?"* A viga guarda também uma segunda coisa: a marca de uma queda, e a dúvida de se o pai o empurrou. **Escolha importante:**
 - **Contar ao fantasma a verdade possível** (foi um acidente e o pai ficou com medo de dizer). Ele agradece e parte. SEC-16 descobre a culpa do pai: +0, e o silêncio dele pesa.
 - **Mostrar só o recibo.** O fantasma fica, agora como hóspede: SEC-16 deixa de pagar e passa a servi-lo de graça. `ghost_guest`.
 - **Pedir que o fantasma conte como foi.** Ele lembra de uma escada molhada. SEC-16 +2 e a dívida some.

**Desfechos.** Verdade · hóspede · conto do fantasma.

**Flags.** `ghost_gone` (B), `ghost_guest` (B).

**Perda.** Fecha ao começar o Cap. VII.

**Tendência.** Nenhuma.

**Ecos.** Nenhum. É uma história contida.

**NPCs secundários.** SEC-16, o estalajadeiro (figurante). O fantasma credor é uma entidade da história, sem código.

**Avaliação crítica.** *Ponto forte:* o humor sombrio e a pergunta *"por que ainda estou aqui?"* ecoa a pergunta de Vesemir sem tocá-la. *Risco:* repetir o tema do nome. *Mitigação:* aqui é dinheiro e culpa, não nome.

---

## NA-04 — A HERDEIRA DO MOINHO

**Resumo.** Dois irmãos disputam o moinho do pai. A mais nova só quer partir.

**Acesso.** Caps. IV–VI, em Trigalva. O Guardião chega para moer grão e se vê no meio de uma briga.

**Desbloqueio.** Abre no Cap. IV; fecha ao começar o Cap. VII.

**Desenvolvimento.**
1. **O moinho.** **SEC-17**, o irmão mais velho, uns trinta e cinco anos, mantém as mós; **SEC-18**, a irmã, uns vinte e dois, mantém o livro. Ela quer vender e partir. Ele quer manter o que o pai deixou. Nenhum dos dois é cruel; o pai morreu sem testamento claro: *"O moinho é de quem ficar."*
2. **Os dois lados.** Cada um conta a história e pede ao Guardião que fique de seu lado. **Escolha:** ouvir primeiro a irmã (SEC-18 +1); ouvir primeiro o irmão (SEC-17 +1); ouvir os dois juntos (SEC-17 +1, SEC-18 +1; a briga recomeça).
3. **O que cada um não diz.** O irmão não sabe ler números e depende dela para o livro. A irmã guarda o dinheiro para uma passagem para o litoral. **Escolha importante:**
 - **A compra em parcelas.** O irmão compra a parte dela em prestações e ela parte com o primeiro pagamento. Os dois perdem algo. `mill_buyout`.
 - **Um ano.** Ela fica um ano e então decide, sem culpa; o irmão aprende a ler o livro. `mill_year`.
 - **Ficar do lado dela.** Ela vende a um estranho e parte. O irmão perde o moinho. `mill_sold`.
 - **Ficar do lado dele.** Ela fica por dever, ressentida. `mill_stay`.
4. **A despedida ou a mesa.** Na última cena, os dois sentam à mesa do pai: um com o livro aberto, o outro com uma peneira de farinha.

**Desfechos.** Compra · um ano · venda · dever.

**Flags.** `mill_buyout`, `mill_year`, `mill_sold`, `mill_stay`.

**Perda.** Fecha ao começar o Cap. VII.

**Tendência.** Laço +1 (compra ou um ano). Nenhuma nos outros.

**Ecos.**
- **Cap. XI (a invasão chegou à planície):** o moinho aparece de pé ou queimado, conforme quem ficou.
- **Sugestão de ligação (aguarda sua aprovação):** em **PE-09** (As Cartas Devolvidas), a cena de Evelyne ganharia uma opção extra: *contar a história do moinho* (Evelyne +1; ela ouve a história de dois irmãos e anota algo). É a única mudança em missão já aprovada.

**NPCs secundários.** SEC-17, o moleiro; SEC-18, a irmã (figurantes).

**Avaliação crítica.** *Ponto forte:* é o espelho invertido de Evelyne e Lysenne, onde quem fica é o mais velho. *Risco:* o paralelo ficar óbvio. *Mitigação:* a história é só dos dois irmãos, e o paralelo só vira cena em PE-09 se você aprovar.

---

## NA-05 — O RETRATO DE QUEM NÃO POSOU

**Resumo.** Uma pintora quer retratar o Guardião e não sabe com que nome assinar o quadro.

**Acesso.** Caps. VIII–IX, em Salgueira, durante a festa. **SEC-19**, uma pintora itinerante de uns quarenta anos, pinta cenas da festa e vê o Guardião à distância: *"Aquele que não está em lugar nenhum. Eu o quero."*

**Desbloqueio.** Abre no Cap. VIII; fecha ao começar o Cap. X.

**Desenvolvimento.**
1. **O pedido.** Ela pergunta o nome. *"Assino cada retrato."* **Escolha:** dizer que não tem nome (SEC-19 +2); dar um nome falso (ela percebe: SEC-19 −1); não responder (ela sorri).
2. **As memórias dos outros.** Para pintar quem não posa, ela pergunta a quem o conhece. Cada um lembra uma coisa diferente: Edran (ou Rhys) lembra do passo; Maren, das mãos; Wren, *"das costas, porque ele sempre fica atrás"*; Vesemir, dos olhos. Ninguém lembra o rosto inteiro. **Escolha:** acompanhá-la nas entrevistas (conhece melhor o que os outros veem; Laço +1); ficar à parte.
3. **O quadro.** Ela mostra o esboço: um vulto de costas, uma mão, uma luz. **Escolha importante:**
 - **Posar para ela**, dando o rosto. O retrato ganha um rosto, e o rosto circula. `portrait_face`.
 - **Pedir que pinte só o que os outros lembram.** O quadro fica sem rosto. `portrait_faceless`.
 - **Pedir que destrua o esboço.** Ela rasga e guarda o carvão. SEC-19 −1; `portrait_none`.
4. **A assinatura.** Se o quadro existe, ela assina com *"Sem título"* ou com o nome de quem mais o descreveu.

**Desfechos.** Com rosto · sem rosto · destruído.

**Flags.** `portrait_face`, `portrait_faceless`, `portrait_none`.

**Perda.** Fecha ao começar o Cap. X.

**Tendência.** Nenhuma.

**Ecos.**
- **Cap. XII (a fogueira dos nomes):** o nome público que o mundo grita já traz o rosto, se `portrait_face`: a lenda é a de um homem de rosto conhecido. Sem rosto, a lenda é só o nome.
- **Epílogo (mundo):** o quadro aparece numa parede (ou não).

**NPCs secundários.** SEC-19, a pintora (recorrente só no epílogo).

**Avaliação crítica.** *Ponto forte:* a pergunta *"o que sobra de alguém que ninguém vê?"* tem resposta em quadros. *Risco:* repetir o tema do nome. *Mitigação:* aqui o tema é o **rosto**, e o final dá o retrato como objeto.

---

## NA-06 — O JULGAMENTO DO CÃO

**Resumo.** A aldeia julga um cão acusado de matar ovelhas, e o Guardião é o juiz de fora.

**Acesso.** Caps. VII–IX, em Trigalva. O costume local manda que, quando a aldeia não concorda, um forasteiro seja o juiz. O chefe (figurante) escolhe o Guardião.

**Desbloqueio.** Abre no Cap. VII; fecha ao começar o Cap. X.

**Desenvolvimento.**
1. **O costume.** Um banco, uma balança de madeira e uma sentença que nenhum aldeão quer dar. **SEC-20**, a dona do cão, uma viúva de uns cinquenta anos, se recusa a entregá-lo: *"Ele é o que me resta."*
2. **A investigação.** Marcas de dente, uma cerca cortada, a lã encontrada longe. **Escolha:** examinar o cão (limpo, dentes sem sangue; Laço +1); examinar as ovelhas (corte limpo de faca, não dente); perguntar aos vizinhos (alguém não olha nos olhos).
3. **A verdade.** Quem matou as ovelhas foi o filho do chefe (figurante), que vendeu a carne e culpou o cão. O chefe é o mesmo que escolheu o juiz. **Escolha importante:**
 - **Expor o filho em público.** O cão é absolvido, o chefe se humilha; a aldeia se divide. `dog_cleared`.
 - **Absolver o cão sem dizer por quê**, e falar com o chefe em particular. A aldeia não sabe; o filho paga em trabalho. `dog_quiet`.
 - **Condenar o cão** para poupar a aldeia da briga. A viúva perde o cão. `dog_condemned`.
4. **A sentença.** Qualquer que seja, é lida em voz alta. A balança de madeira se inclina para um lado.

**Desfechos.** Exposto · discreto · condenado.

**Flags.** `dog_cleared`, `dog_quiet`, `dog_condemned`.

**Perda.** Fecha ao começar o Cap. X.

**Tendência.** Laço +1 (exposto ou discreto). Nenhuma na condenação.

**Ecos.** Cap. X–XI: o cão aparece na planície queimada, vivo ou não. Nenhum outro.

**NPCs secundários.** SEC-20, a viúva (figurante); o chefe e o filho (figurantes sem código).

**Avaliação crítica.** *Ponto forte:* a justiça tem custos para os dois lados. *Risco:* ser previsível (o culpado é o filho do chefe). *Mitigação:* a escolha não é *descobrir*, e sim *como dizer*.

---

## NA-07 — A ÚLTIMA COLHEITA

**Resumo.** Um fazendeiro se recusa a sair antes da guerra, e o Guardião tem poucos dias para decidir o que fazer.

**Acesso.** Caps. VII–IX, nas Planícies de Arvend, perto de Reth. **SEC-21**, um fazendeiro de uns sessenta anos, viúvo, tem oito foices e dois campos de trigo maduro.

**Desbloqueio.** Abre no Cap. VII; fecha ao começar o Cap. X.

**Desenvolvimento.**
1. **O campo.** Ele não quer visita, mas aceita ajuda. *"Se eu não cortar, apodrece. Se eu sair, apodrece do mesmo jeito."* Os vizinhos já foram embora, assustados com as caravanas que pararam.
2. **A conversa.** Ele conta de um filho no exército do Império e uma filha que casou longe. **Escolha:** perguntar do filho (SEC-21 +2; ele se abre); falar da guerra (SEC-21 −1; ele ignora); trabalhar calado (SEC-21 +1).
3. **Dois dias.** O Guardião corta trigo com ele. **Escolha importante:**
 - **Ajudar a colher tudo e armazenar.** Dois dias de trabalho. O grão fica guardado num celeiro seguro. `farmer_grain`.
 - **Convencê-lo a sair antes.** Ele recusa; se Reth ainda não caiu, pode aceitar partir com uma carroça. SEC-21 −1 ou +1.
 - **Deixá-lo.** O Guardião parte, e a colheita continua sem ele.
4. **O pôr do sol.** Ele pede que o Guardião diga a quem perguntar que o trigo foi cortado.

**Desfechos.** Colhido · partiu · deixado.

**Flags.** `farmer_grain` (B), `farmer_left` (B).

**Perda.** Fecha ao começar o Cap. X.

**Tendência.** Laço +1 (colhido). Nenhuma nos outros.

**Ecos.**
- **Cap. XII (o Caminho das Aldeias):** com `farmer_grain`, a caravana tem provisões a mais. Com `farmer_left`, ele está na caravana.
- **Cap. XI (a chamada dos nomes):** se ficou, o nome dele é chamado.

**NPCs secundários.** SEC-21, o fazendeiro (recorrente nos ecos).

**Avaliação crítica.** *Ponto forte:* uma recusa digna que vira custo concreto. *Risco:* sermão sobre fugir. *Mitigação:* o jogador não *deve* convencê-lo; o trabalho é a escolha mais humana.

---

## NA-08 — O TEATRO ITINERANTE

**Resumo.** Uma companhia encena *A Caçada ao Dragão* na festa da falsa paz, e quer saber o que realmente aconteceu.

**Acesso.** **Só no dia da festa** (Cap. VIII), em Salgueira. **SEC-22**, a diretora, uma mulher de uns cinquenta anos, ouviu rumores do que houve no território do ancião e escreve a peça em cima deles.

**Desbloqueio.** Abre no Cap. VIII; fecha ao começar o Cap. IX (só no dia da festa).

**Desenvolvimento.**
1. **O ensaio.** Palco de carroça, um dragão de pano e fita. A peça mostra o desfecho de acordo com o que **o público sabe**: um dragão que morreu (P1 e P2), ou o dragão que escapou (P3 e P4).
2. **A pergunta.** A diretora procura o Guardião, que parece saber: *"Você estava lá? Para a cena final eu preciso saber o que ele disse."* **Escolha:**
 - **Contar a verdade** do que se passou, com os detalhes que se pode. A peça fica mais curta e mais estranha. `legend_true`.
 - **Deixar que embeleze.** Ela escreve um herói e um monstro. `legend_heroic`.
 - **Pedir que cancele.** Ela recusa, mas muda o final. `legend_soft`.
3. **A apresentação.** O público assiste. Thalvar (se presente) reage conforme o que viu.
4. **Depois.** A diretora pergunta *"Como termina uma história que ninguém viu?"*, e o Guardião responde ou não.

**Desfechos.** Verdade · herói e monstro · final suavizado.

**Flags.** `legend_true`, `legend_heroic`, `legend_soft`.

**Perda.** Só no dia da festa; fecha ao começar o Cap. IX.

**Tendência.** Nenhuma.

**Ecos.**
- **Cap. VIII (a festa):** Thalvar (se presente) reage à peça. Com `legend_true`, silêncio respeitoso; com `legend_heroic`, ele vira as costas (P3 ou P4) ou concorda em silêncio (P1 ou P2).
- **Cap. XII (o nome público):** com `legend_heroic`, o nome que o mundo grita é o do herói, e a lenda esconde o custo.

**NPCs secundários.** SEC-22, a diretora da companhia (recorrente só no eco).

**Avaliação crítica.** *Ponto forte:* a memória pública da campanha vira escolha. *Risco:* a missão julgar o jogador pelo que fez. *Mitigação:* a peça reflete o desfecho, não o culpa.

---

## Resumo do lote

**Flags novas:** `river_home`, `river_bridge`, `bride_landed`, `bell_restored`, `bell_hidden`, `bell_pattern`, `ghost_gone`, `ghost_guest`, `mill_buyout`, `mill_year`, `mill_sold`, `mill_stay`, `portrait_face`, `portrait_faceless`, `portrait_none`, `dog_cleared`, `dog_quiet`, `dog_condemned`, `farmer_grain`, `farmer_left`, `legend_true`, `legend_heroic`, `legend_soft`.

**Tendência:** cada missão soma no máximo +1 e só a Laço (NA-01, NA-04, NA-06, NA-07). O total de Laço vindo de secundárias continua limitado a +3.

**NPCs secundários:** SEC-13 a SEC-22 (a noiva, o noivo, a sineira, o estalajadeiro, o moleiro, a irmã, a pintora, a viúva do cão, o fazendeiro, a diretora). **Isso fecha a conta de 22.** Peço sua decisão abaixo.

**Alterações em capítulos já aprovados (a confirmar):** nenhuma cena fixa. Ecos: Cap. IX, Cap. X, Cap. XII (duas vezes) e Cap. VIII; uma opção extra em PE-09, se aprovada.

## Para sua aprovação

1. **NA-01, NA-03, NA-06, NA-07:** os quatro dilemas e os desfechos?
2. **NA-02:** a sineira morrer no campanário no Cap. X (salvo `salgueira_prepared`) e o aviso "três e uma"?
3. **NA-04:** a opção extra em **PE-09** (contar a história do moinho a Evelyne)?
4. **NA-05:** o quadro com ou sem rosto e o efeito no nome público do Cap. XII?
5. **NA-08:** a peça refletir o desfecho da dobradiça 3 e a reação de Thalvar?
6. **Contagem de NPCs secundários:** a faixa era de 20 a 25, e as 60 missões já pedem mais. **Proposta:** contar só os que têm arco ou reaparecem como secundários (cerca de 25) e tratar os de uma cena só como **figurantes nomeados**, sem limite. Aprova?
