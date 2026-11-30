# MISSÕES SECUNDÁRIAS — LOTE 5: INVESTIGAÇÕES

**IN-01 a IN-11.** **Status:** **[APROVADO]** pelo autor em 29/11/2026. Na árvore de secundárias, nós **Confirmados**. Valores são ocultos e são propostas. Regras gerais em `SECUNDARIAS_PLANO.md`.

**Mecânica comum das investigações [PROPOSTA]:**
- Cada investigação tem **3 a 4 pistas** espalhadas em cenas. O jogador **não precisa achar todas**; o contador `inNN_clues` guarda quantas.
- A **dedução** é uma escolha no fim. Quanto mais pistas, mais opções limpas aparecem; com poucas pistas, só há palpites, e um palpite errado **custa algo** (uma relação, uma vida, uma verdade perdida).
- **A verdade pode ser parcial.** Duas investigações (IN-02 e IN-07) terminam sem culpado confirmado.
- **O segredo da Igreja nunca é revelado.** IN-02 e IN-08 trazem duas das pistas pequenas do plano de pistas do autor (ver `SEGREDOS_DO_AUTOR.md`), de forma que **parecem burocracia comum** e sem apontar para ninguém.

**Ajustes ao plano:** IN-01 abre no Cap. VI (depois do princípio do nome no Cap. V). IN-03 pode ser o primeiro encontro com Piers, se o Guardião ainda não o conhece. Namar é acessível nas duas rotas **[PROPOSTA]**: a B passa lá no Cap. V; a A, com Nerys, a partir do Cap. VII.

| ID | Título | Onde | Abre e fecha |
|---|---|---|---|
| IN-01 | O Desaparecido de Namar | Charcos de Namar | Caps. VI–VII |
| IN-02 | Os Condenados que Sumiram | Bacia de Elaris | Caps. VII–IX |
| IN-03 | O Escriturário de Eldraven | Eldraven | Caps. V–VIII |
| IN-04 | O Veneno do Jardim | Eldervar (só Rota A) | Caps. IV–VI |
| IN-05 | A Aldeia que Parou de Falar | Trigalva | Caps. VII–IX |
| IN-06 | O Livro dos Depósitos | Fronteira norte | Caps. VIII–IX |
| IN-07 | A Carta Forjada | Planícies de Arvend | Caps. X–XII |
| IN-08 | O Mapa Adulterado | Eldraven | Caps. VII–VIII |
| IN-09 | Quem Acendeu Salgueira | Salgueira | Caps. X–XI |
| IN-10 | A Caravana Sem Condutor | Estrada do norte | Caps. XII–XIII |
| IN-11 | O Dragão Caído | Colinas | Caps. IX–XI (só com `dragon_shot`) |

---

## IN-01 — O DESAPARECIDO DE NAMAR

**Resumo.** Um pescador de lanternas sumiu três noites atrás, como o pesquisador da Estação: ouviu um som e partiu.

**Acesso.** Caps. VI–VII, nos Charcos de Namar. Bram (se Bram ≥ 12) acelera a busca: *"Ele acendia as lanternas do lado norte. Não voltou."*

**Desbloqueio.** Abre no Cap. VI; fecha ao começar o Cap. VIII.

**Desenvolvimento.**
1. **A casa.** **FIG-8**, o pescador, uns quarenta anos, deixou a lanterna acesa, a rede molhada e a mulher à espera. **Pista 1:** os pés descalços, na lama, saem da casa em linha reta, para o norte. A cadela dele não os segue e rosna para o norte.
2. **A mulher.** **FIG-9** conta que ele dormia de olhos abertos e que ria sozinho. **Pista 2:** ela o chamava por um apelido que só ela usava. **Escolha:** ouvir sem apressar (descobre o apelido e Laço +1); perguntar do último dia (descobre que ele gostava de falar com os mortos); pedir o caminho (ela aponta, mas chora).
3. **A trilha.** Atravessa um brejo até o limite de Namar. **Pista 3:** a água está parada, sem um peixe. **Pista 4** *(com Bram)*: ele explica a regra de Namar, a *chamada*: *"Quem é chamado pelo nome responde ao nome."*
4. **O limite.** O pescador está de pé na água, até o peito, olhando o norte. **Escolha importante:**
 - **Chamá-lo pelo apelido que só a mulher usava** (exige Pista 2). Ele vira o rosto, como quem acorda. `namar_called`.
 - **Chamá-lo pelo nome de batismo.** Ele hesita e não vira. Pode falhar.
 - **Segurá-lo à força.** Ele luta; o Guardião o arrasta, e o sono dele piora.
 - **Deixá-lo ir.** Ele anda para o norte e some. `namar_lost`.

**Desfechos.** Chamado de volta · arrastado · perdido.

**Flags.** `in01_clues` (0 a 4), `namar_called`, `namar_lost`.

**Perda.** Fecha ao começar o Cap. VIII.

**Tendência.** Laço +1 (chamado de volta). Nenhuma nos outros.

**Ecos.**
- **Cap. VIII (a voz):** com `namar_called`, Nerys já viu o nome funcionar uma vez (Nerys +1) e conduz o ritual com mais firmeza.

**NPCs secundários.** FIG-8, o pescador; FIG-9, a mulher dele.

**Avaliação crítica.** *Ponto forte:* planta o princípio do nome antes do ritual. *Risco:* mostrar demais o parasita. *Mitigação:* o pescador só *ouve*; o corpo não é aberto.

---

## IN-02 — OS CONDENADOS QUE SUMIRAM

**Resumo.** Três condenados por magia desapareceram de uma cela trancada na véspera da pira.

**Acesso.** Caps. VII–IX, na Bacia de Elaris. Exige a Igreja com presença local. O prefeito (figurante) pede ao Guardião, que já ajudou a aldeia, que descubra *"se foi fuga, suborno ou milagre"*.

**Desbloqueio.** Abre no Cap. VII; fecha ao começar o Cap. X.

**Desenvolvimento.**
1. **A cela.** Trancada por fora, com as três chaves no lugar. Dentro, três marcas de joelho, **pistas pequenas** de que estiveram em oração, e cera de vela derretida. **Pista 1:** a cela ainda está morna, e o ar tem cheiro de incenso. **FIG-10**, o carcereiro, jura que ninguém entrou.
2. **O carcereiro.** Sob pressão, lembra que *"três irmãos de branco"* passaram à tarde para dar a **última bênção**, com uma padiola coberta. Ele os deixou entrar, e não os viu sair. **Pista 2.** **Escolha:** acreditar nele (FIG-10 +1); desconfiar (FIG-10 −1; ele se cala); oferecer ajuda para sair dali (FIG-10 +2; ele conta mais).
3. **O livro.** Tobias (se conhecido) lhe empresta o caderno onde anotou a custódia dos corpos de condenados. **Pista 3:** o registro de custódia carrega um **selo do escritório dos arquivos**, igual ao de papéis comuns; parece **burocracia**. Sem Tobias, o Guardião vê o selo no livro do próprio carcereiro.
4. **O que fazer com o que se sabe.** Nenhum corpo, nenhum culpado: o caso termina com **uma suspeita, não uma resposta**. **Escolha importante:** o que dizer.
 - **A Cassian**, como fuga: ele manda caçar os três. `condemned_report` = cassian. Inocentes são presos.
 - **A Aurelian**, como possível transferência da Igreja: ele pede discrição e diz que não sabe. `condemned_report` = aurelian.
 - **À aldeia**, como suborno do carcereiro. FIG-10 é preso e nada se esclarece. `condemned_report` = town.
 - **A ninguém.** O caso fica sem resposta. `condemned_report` = none.

**Desfechos.** Cassian · Aurelian · aldeia · ninguém.

**Flags.** `in02_clues` (0 a 3), `condemned_report` (cassian, aurelian, town, none).

**Perda.** Fecha ao começar o Cap. X.

**Tendência.** Nenhuma.

**Ecos.**
- **Cap. VIII (Cassian chega):** com `condemned_report` = cassian, ele chega a Salgueira atento a fugitivos, e a pressão sobre Tobias sobe; com aurelian, Aurelian pede cuidado em silêncio.

**NPCs secundários.** FIG-10, o carcereiro.

**Avaliação crítica.** *Ponto forte:* é a primeira pista da campanha sobre os condenados, e nunca vira conclusão. *Risco:* o jogador adivinhar o segredo. *Mitigação:* todas as pistas têm explicação comum (fuga, suborno, transferência), e nenhuma aponta para uma pessoa.

---

## IN-03 — O ESCRITURÁRIO DE ELDRAVEN

**Resumo.** Um escriturário que auditava grão para os depósitos imperiais foi morto, e Piers quer saber por quê.

**Acesso.** Caps. V–VIII, em Eldraven. Exige Piers ≥ 10. Se o Guardião ainda não o conhece, é este o primeiro encontro. Piers: *"Alguém matou um homem que contava grão. Isso é ruim para os dois lados."*

**Desbloqueio.** Abre no Cap. V; fecha ao começar o Cap. IX.

**Desenvolvimento.**
1. **O escritório.** **FIG-11**, o escriturário, jazia entre dois livros de contas, um rasgado. **Pista 1:** o livro rasgado tem colunas de saída que não batem com as de entrada.
2. **Os suspeitos.** Três: um rival da guilda (FIG-12), uma agente imperial que passou pela cidade (FIG-13) e o ajudante do escriturário (FIG-14). **Pista 2:** a agente tem álibi. **Pista 3:** o ajudante não sabe contar até dez.
3. **A virada.** O ajudante fala: ele só copiava, e quem o mandava era **um homem de Piers**. **Pista 4:** o segundo volume do livro de contas de Piers, que o próprio Piers guarda em casa, mostra que ele **vende para os dois lados**.
4. **O que fazer.** **Escolha importante:**
 - **Expor Piers à guilda e às autoridades de Eldervar.** Piers −3. Justiça, mas ele perde tudo. `piers_exposed`.
 - **Acobertar.** Piers +2; ele oferece a informação sobre os depósitos de graça (`intel_depots`). A morte do escriturário fica sem culpado. `piers_covered`.
 - **Exigir que Piers entregue o homem dele**, sem expô-lo. Piers +0; ele cumpre, a contragosto. `piers_handed`.

**Desfechos.** Exposto · acobertado · entregue.

**Flags.** `in03_clues` (0 a 4), `piers_exposed`, `piers_covered`, `piers_handed`.

**Perda.** Fecha ao começar o Cap. IX.

**Tendência.** Poder +1 (acobertar). Nenhuma nos outros.

**Ecos.**
- **Cap. IX (o mercador):** com `piers_covered`, Piers entrega a informação sem pagamento; com `piers_exposed`, ele não está (a guilda o prendeu) e há outro mercador; com `piers_handed`, o homem entregue está preso.

**NPCs secundários.** FIG-11 a FIG-14, o escriturário e os três suspeitos. Piers já existe.

**Avaliação crítica.** *Ponto forte:* é a ficha de Piers (dois livros de contas) virando enredo. *Risco:* a solução depender de ele ser o culpado. *Mitigação:* o culpado material é o homem dele, e o jogador decide quanto de Piers entra nessa conta.

---

## IN-04 — O VENENO DO JARDIM

**Resumo.** Durante o Conselho, um delegado menor é envenenado, e cada facção é suspeita.

**Acesso.** **Só Rota A.** Caps. IV–VI, em Eldervar. Alaric pede ao Guardião, como testemunha neutra, antes que a sessão do dia seguinte vire acusação.

**Desbloqueio.** Abre no Cap. IV; fecha ao começar o Cap. VII (só Rota A).

**Desenvolvimento.**
1. **O jardim.** **FIG-15**, o secretário de Ingvar, caiu no chafariz com a taça na mão. Está vivo, mas com a boca azul. **Pista 1:** o veneno é de uma erva comum, usada para ratos.
2. **Os suspeitos.** Um pajem de Lucan (FIG-16), o assistente de Tamsyn (FIG-17), a copeira (FIG-18). **Pista 2:** o pajem mostra o vinho, que trazia selos de Eldervar. **Pista 3:** o assistente cheirava a pântano, mas não sabe o que é veneno. **Escolha:** interrogar a copeira primeiro (Laço +1); o pajem (Poder +0); o assistente (Saber +0).
3. **A verdade.** A copeira perdeu o irmão numa incursão das Ilhas. Pôs a erva no vinho para deixá-lo doente, não para matá-lo. **Pista 4:** a erva pesada demais para um remédio.
4. **O que fazer.** **Escolha importante:**
 - **Revelar a copeira a Alaric**, em particular. Ele decide, e ela é poupada de morte. `poison_alaric`; Alaric +1.
 - **Dizer que foi um acidente com o vinho estragado.** Ninguém é culpado; ela fica livre. `poison_accident`; Hugh +1.
 - **Deixar a sessão acusar quem quiser.** O Conselho vira briga; o Guardião é ouvido. `poison_blame`; Brenna −1.

**Desfechos.** Alaric decide · acidente · briga.

**Flags.** `in04_clues` (0 a 4), `poison_alaric`, `poison_accident`, `poison_blame`.

**Perda.** Fecha ao começar o Cap. VII.

**Tendência.** Laço +1 (Alaric decide). Nenhuma nos outros.

**Ecos.**
- **Cap. IV (depois da sessão):** com `poison_blame`, Ingvar chega à sessão seguinte já ofendido; com `poison_accident`, o tom é mais ameno.

**NPCs secundários.** FIG-15 a FIG-18, o secretário, o pajem, o assistente e a copeira.

**Avaliação crítica.** *Ponto forte:* um caso de corte que testa o Conselho sem tocar nos votos. *Risco:* um crime com culpada simpática demais. *Mitigação:* o veneno foi um erro de dose, e não de intenção.

---

## IN-05 — A ALDEIA QUE PAROU DE FALAR

**Resumo.** Numa aldeia de Trigalva, ninguém conversa, e todos olham para o norte ao entardecer.

**Acesso.** Caps. VII–IX, em Trigalva. Um carroceiro conta ao Guardião: *"Passei por lá. Ninguém me respondeu. Todos olhavam para o mesmo lado."*

**Desbloqueio.** Abre no Cap. VII; fecha ao começar o Cap. X.

**Desenvolvimento.**
1. **A praça.** Quarenta pessoas de pé, em silêncio, de rosto virado para o norte, no mesmo horário. **Pista 1:** uma criança, **FIG-19**, ainda fala, porque estava com o ouvido tapado de lã por causa de uma otite.
2. **A criança.** *"Eles ouvem uma coisa. Eu não."* **Pista 2:** a lã. **Pista 3:** quem dormiu longe da praça fala um pouco mais.
3. **O professor.** **FIG-20** começou a ficar sem voz e tem um caderno. **Pista 4:** os anotadores dizem que o som começou na noite em que os pássaros pararam, e aumenta.
4. **O que fazer.** **Escolha importante:**
 - **Tapar os ouvidos de todos com lã** e levá-los a dormir em outro lugar. Funciona em parte. `in05_wool`.
 - **Chamar cada um pelo nome**, a noite toda (exige Namar ou Nerys). Eles viram, um por um. Laço +1. `in05_names`.
 - **Mandar a aldeia para o sul.** Metade parte, metade fica de pé. `in05_move`.
 - **Não fazer nada.** A aldeia continua olhando o norte.

**Desfechos.** Lã · nomes · mudança · nada.

**Flags.** `in05_clues` (0 a 4), `in05_wool`, `in05_names`, `in05_move`.

**Perda.** Fecha ao começar o Cap. X.

**Tendência.** Laço +1 (nomes). Nenhuma nos outros.

**Ecos.**
- **Cap. IX (o terreno vazio):** com qualquer desfecho exceto *nada*, Edran (se presente) diz *"Isso eu já vi"* diante do campo sem pássaros.

**NPCs secundários.** FIG-19, a criança; FIG-20, o professor.

**Avaliação crítica.** *Ponto forte:* mostra a Chamada em escala de aldeia sem nenhum monstro. *Risco:* repetir NA-13. *Mitigação:* aqui são quarenta, e a lã é solução prática.

---

## IN-06 — O LIVRO DOS DEPÓSITOS

**Resumo.** Um livro de contas comprado de um contrabandista mostra o que o Império estocava antes da invasão.

**Acesso.** Caps. VIII–IX, na fronteira norte. Exige Piers ≥ 10 e tê-lo conhecido (por IN-03 ou pela cena do mercador, Cap. IX). **FIG-21**, um contrabandista, vende o livro por um preço que o Guardião não pode pagar.

**Desbloqueio.** Abre no Cap. VIII; fecha ao começar o Cap. X.

**Desenvolvimento.**
1. **O livro.** Colunas de números, siglas de intendência e datas. **Pista 1:** os números são de **grão, óleo e tochas**, em quantidades de uma marcha de vários dias.
2. **O contrabandista.** O preço cai se o Guardião lhe fizer um favor: levar uma carta, esquecer um nome. **Escolha:** pagar (Piers ajuda se Piers ≥ 15); trocar por um favor (FIG-21 +1); roubar o livro (FIG-21 −2; ele se cala depois).
3. **A leitura.** Com Piers, **Pista 2:** as tochas são fornecidas por um contrato eclesiástico; **Pista 3:** os depósitos estão alinhados ao longo de uma estrada que leva a Salgueira.
4. **A dedução.** O ataque virá em cerca de duas semanas, de surpresa. **Escolha importante:** a quem contar.
 - **A Brenna** (Rota A, ou por carta na B). Ela alerta a guarda. `depots_brenna`.
 - **A Alaric**, por canais mais longos. A informação chega tarde. `depots_alaric`.
 - **Ao povo**, nas feiras. Pânico e desconfiança. `depots_rumor`.
 - **A ninguém.** Guarda para si. `depots_kept`.

**Desfechos.** Brenna · Alaric · povo · ninguém.

**Flags.** `in06_clues` (0 a 3), `depots_brenna`, `depots_alaric`, `depots_rumor`, `depots_kept`.

**Perda.** Fecha ao começar o Cap. X.

**Tendência.** Poder +1 (Brenna). Nenhuma nos outros.

**Ecos.**
- **Cap. IX (o posto de Reth):** com `depots_brenna`, Reth não cai de surpresa, e o sinal de alerta chega uma hora antes. Reth cai do mesmo jeito.

**NPCs secundários.** FIG-21, o contrabandista.

**Avaliação crítica.** *Ponto forte:* a invasão deixa de ser surpresa para o jogador e continua surpresa para o mundo. *Risco:* parecer que se pode evitar a guerra. *Mitigação:* o aviso só ganha **uma hora**.

---

## IN-07 — A CARTA FORJADA

**Resumo.** Uma carta culpa Eldervar pelo ataque a Reth, e não foi escrita lá.

**Acesso.** Caps. X–XII, nas Planícies de Arvend, depois da invasão. Um mensageiro de Eldervar (figurante) mostra o papel ao Guardião: *"Esta carta circula nas aldeias. Diz que o rei ordenou o ataque a Reth. Eu estava lá."*

**Desbloqueio.** Abre no Cap. X; fecha ao começar o Cap. XIII.

**Desenvolvimento.**
1. **A carta.** Letra bem desenhada, selo de Alaric. **Pista 1:** o selo está invertido, e o tinteiro é do tipo usado em chancelarias imperiais.
2. **O papel.** **Pista 2:** a cera é de um fornecedor de Valdren.
3. **O escriba.** Rastreando o fornecedor, o Guardião acha **FIG-22**, um escriba assustado, num abrigo de refugiados. Ele confessa: foi **pago por um capitão** para copiar a carta *"depois"* de Reth cair, para justificar a marcha. **Pista 3:** quem encomendou a carta não deu o nome.
4. **O que fazer.** **Escolha importante:**
 - **Levar o escriba a Konrad.** Ele se ofende com a falsificação e a investiga. Konrad +2. `forger_konrad`.
 - **Levar o escriba a Alaric.** O Sul ganha uma prova de que o Império fabrica causas. `forger_alaric`.
 - **Deixar que o escriba parta.** Ele some. `forger_free`.
 - **Queimar a carta.** Sem prova, ninguém acredita. `forger_burned`.

**Desfechos.** Konrad · Alaric · livre · queimada.

**Flags.** `in07_clues` (0 a 3), `forger_konrad`, `forger_alaric`, `forger_free`, `forger_burned`.

**Perda.** Fecha ao começar o Cap. XIII.

**Tendência.** Poder +1 (Konrad) **ou** Laço +1 (Alaric), no máximo um.

**Ecos.**
- **Cap. XI (Konrad e a ordem):** com `forger_konrad`, Konrad sabe que a guerra foi justificada depois, e a escolha de voltar-se contra Severan pesa mais; sem prova, ele endurece.

**NPCs secundários.** FIG-22, o escriba. O capitão que o pagou **não é identificado**.

**Avaliação crítica.** *Ponto forte:* o Império mente depois dos fatos. *Risco:* o jogador exigir um culpado. *Mitigação:* a investigação termina sem o nome, como a vida real.

---

## IN-08 — O MAPA ADULTERADO

**Resumo.** Alguém redesenha as rotas de migração dos mapas públicos para esconder os corredores.

**Acesso.** Caps. VII–VIII, em Eldraven. Um cartógrafo (figurante) estranha: *"Meu mapa mudou. Eu não o mudei."*

**Desbloqueio.** Abre no Cap. VII; fecha ao começar o Cap. IX.

**Desenvolvimento.**
1. **Duas cópias.** O cartógrafo, **FIG-23**, mostra duas cópias do mesmo mapa. **Pista 1:** as rotas de migração do leste somem na segunda. **Pista 2:** as duas cópias trazem a **data de impressão com um ano de diferença**, e o cartógrafo atribui ao **erro de cópia**.
2. **O impressor.** **FIG-24** mostra a ordem de trabalho: um homem de terno cinza, que pagou em prata e pediu discrição. **Pista 3:** o homem tem o selo da guilda de Eldraven.
3. **A guilda.** Os mercadores querem esconder os corredores para que as caravanas não cancelem rotas. **Escolha:** falar com a guilda (e dizer o que viu); com Piers (se IN-03); ou seguir sozinho.
4. **O que fazer.** **Escolha importante:**
 - **Restaurar o mapa em todas as cópias públicas.** A guilda se irrita; Piers −1. `map_restored`.
 - **Deixar a guilda esconder**, evitando pânico. `map_hidden`.
 - **Entregar uma cópia verdadeira só a Godric**, em segredo. `map_private`.

**Desfechos.** Restaurado · escondido · privado.

**Flags.** `in08_clues` (0 a 3), `map_restored`, `map_hidden`, `map_private`.

**Perda.** Fecha ao começar o Cap. IX.

**Tendência.** Saber +1 (privado; só conta na Rota A). Nenhuma nos outros.

**Ecos.**
- **Cap. IX (o conselho da equipe):** com `map_restored` ou `map_private`, o mapa de Godric traz o corredor leste completo; sem, ele falta, e Godric apenas desconfia.

**NPCs secundários.** FIG-23 e FIG-24, o cartógrafo e o impressor.

**Avaliação crítica.** *Ponto forte:* um problema de informação que se entrelaça com o comércio. *Risco:* a pista da data parecer sinalizada demais. *Mitigação:* o cartógrafo a descarta como erro, e o jogador tende a fazer o mesmo.

---

## IN-09 — QUEM ACENDEU SALGUEIRA

**Resumo.** Descobrir qual unidade queimou as casas e quem deu a ordem.

**Acesso.** Caps. X–XI, em Salgueira. **Par excludente com PE-12:** os mesmos documentos. Maren ou Dunstan (se vivos) pedem: *"Quero um nome."*

**Desbloqueio.** Abre no Cap. X; fecha ao começar o Cap. XII (par excludente com PE-12).

**Desenvolvimento.**
1. **As cinzas.** **Pista 1:** ferraduras de Valdren nas marcas da estrada (as mesmas que Wren leu). **Pista 2:** restos de tochas com selo eclesiástico.
2. **Os sobreviventes.** Contam o que viram. **Pista 3:** o estandarte de um capitão, **Osmund Kray**, e a presença de clérigos. **Escolha:** ouvir primeiro Maren (Laço +1); Dunstan (que vê o estandarte da Igreja); os aldeões (menos claros, mais fiéis).
3. **A ordem.** Para chegar a quem mandou, o Guardião precisa de **prova escrita** (os papéis de Zofia, se `zofia_papers` = kept) ou **depoimento** (o soldado de NA-10, se `soldier_witness`). Sem nenhum dos dois, só se sabe quem queimou, não quem mandou.
4. **O nome.** **Escolha importante:** o que fazer com o que se descobriu.
 - **Dar a Konrad**, que honra e pune. `burners_konrad`. Poder +1.
 - **Dar a Alaric**, como causa de guerra. `burners_alaric`. Laço +1.
 - **Dar aos sobreviventes**, e deixar que eles decidam. `burners_survivors`.
 - **Ficar com o nome.** `burners_kept`.

**Desfechos.** Konrad · Alaric · sobreviventes · guardado.

**Flags.** `in09_clues` (0 a 3), `named_burners`, `burners_konrad`, `burners_alaric`, `burners_survivors`, `burners_kept`.

**Perda.** Fecha ao começar o Cap. XII.

**Tendência.** Poder +1 (Konrad) **ou** Laço +1 (Alaric), no máximo um.

**Ecos.**
- **Cap. XI (Godric):** com `named_burners` entregue aos sobreviventes, Godric ouve o nome e decide se vai atrás dele (pesa na escolha de Godric).
- **Cap. XI (Konrad e a ordem):** com `burners_konrad`, Konrad sabe quem queimou, e a escolha de se voltar contra Severan fica mais pesada.

**NPCs secundários.** Nenhum novo; o Capitão Osmund Kray já existe.

**Avaliação crítica.** *Ponto forte:* o luto ganha um objeto. *Risco:* o jogador sentir que "resolveu". *Mitigação:* nenhum nome devolve Wren.

---

## IN-10 — A CARAVANA SEM CONDUTOR

**Resumo.** Uma caravana abandonada, com animais vivos e ninguém dentro.

**Acesso.** Caps. XII–XIII, em qualquer das estradas do norte. Os animais ainda estão amarrados, comendo no capim.

**Desbloqueio.** Abre no Cap. XII; fecha ao começar o Cap. XIV (só nas estradas do norte).

**Desenvolvimento.**
1. **A cena.** Doze carroças, vinte animais e **nenhum passageiro**. **Pista 1:** as xícaras ainda estão quentes. **Pista 2:** as pegadas partem para o norte, sem bagagem.
2. **O livro de contas do caravaneiro.** Registra **trinta e um nomes** de passageiros. **Escolha:** copiar os nomes (guarda para a chamada; Laço +1); levar o livro; deixá-lo.
3. **A lanterna.** Uma lanterna está acesa e pendurada na primeira carroça. **Pista 3:** alguém tentou chamar os outros de volta pelo nome, e foi o último a partir.
4. **O que fazer com a caravana.** **Escolha importante:**
 - **Tomar os animais e os mantimentos** para a caravana do Guardião. `caravan_supplies`.
 - **Seguir a trilha** e tentar alcançá-los. Perde um dia. `caravan_followed`.
 - **Queimar a caravana**, para ninguém usá-la. `caravan_burned`.
 - **Deixar tudo como está**, com a lanterna acesa. `caravan_left`.

**Desfechos.** Provisões · trilha · queimada · deixada.

**Flags.** `in10_clues` (0 a 3), `caravan_names` (N), `caravan_supplies`, `caravan_followed`, `caravan_burned`, `caravan_left`.

**Perda.** Fecha ao começar o Cap. XIV.

**Tendência.** Laço +1 (copiar nomes). Nenhuma nos outros.

**Ecos.**
- **Cap. XIII (a congregação):** com `caravan_names` copiados, alguns rostos da congregação são os da caravana, e o Guardião pode chamá-los pelo nome (uma opção a mais na escolha da congregação). Com `caravan_followed`, ele os alcança antes da subida.

**NPCs secundários.** Nenhum.

**Avaliação crítica.** *Ponto forte:* é a Chamada em escala de estrada e prepara a congregação do Cap. XIII. *Risco:* repetir IN-05. *Mitigação:* aqui não há ninguém para interrogar, só objetos.

---

## IN-11 — O DRAGÃO CAÍDO

**Resumo.** Onde caiu o dragão atingido na ponte, e quem foi vê-lo.

**Acesso.** **Só com `dragon_shot`** (o dragão atingido na ponte do Cap. IX). Caps. IX–XI, nas colinas. Thalvar (se ≥ 6) aparece, ou o Guardião encontra rastros de sangue grosso.

**Desbloqueio.** Abre no Cap. IX; fecha ao começar o Cap. XII (só se dragon_shot).

**Desenvolvimento.**
1. **A queda.** Um sulco de duzentos passos na colina, escamas no chão e fumaça. **Pista 1:** o dragão ainda respira, mas fraco.
2. **Os visitantes.** **FIG-25**, um caçador, e **FIG-26**, um mercador de escamas, já chegaram. **Pista 2:** eles vendem escamas para a Igreja e o Império. **Escolha:** expulsá-los (Thalvar +1); negociar um quinhão (Poder +0); ignorar.
3. **Thalvar.** Ele chega e vê o que fizeram. **Escolha:** contar a verdade (que foi atingido da ponte; Thalvar +2 por honestidade, −3 se descobrir mentira); calar; culpar a autoridade (se a autoridade atirou).
4. **O dragão.** **Escolha importante:**
 - **Ajudar Thalvar a curar o dragão**, com o que houver. `dragon_healed`. Ele sobrevive, fraco.
 - **Dar-lhe o fim de misericórdia.** O dragão morre sem dor. `dragon_mercy`. Thalvar fica em silêncio.
 - **Deixá-lo com Thalvar e partir.** `dragon_left`.

**Desfechos.** Curado · misericórdia · deixado.

**Flags.** `in11_clues` (0 a 2), `dragon_healed`, `dragon_mercy`, `dragon_left`.

**Perda.** Fecha ao começar o Cap. XII.

**Tendência.** Laço +1 (curado). Nenhuma nos outros.

**Ecos.**
- **Cap. XII (a Rota dos Dragões):** com `dragon_healed`, o dragão voa de novo (um vigia a mais em Althor) e Thalvar traz a ele; com `dragon_mercy`, Thalvar parte calado; sem a missão, nada muda.
- **Cap. XIII (o lamento dos vigias):** um vigia a mais, ou a menos, conforme o destino do dragão.

**NPCs secundários.** FIG-25 e FIG-26, o caçador e o mercador de escamas.

**Avaliação crítica.** *Ponto forte:* dá peso à escolha da ponte, que o jogador pode ter esquecido. *Risco:* só existir para quem errou. *Mitigação:* é a única missão com a flag como porta, e o erro vira cuidado.

---

## Resumo do lote

**Flags novas:** `in01_clues` a `in11_clues`, `namar_called`, `namar_lost`, `condemned_report`, `piers_exposed`, `piers_covered`, `piers_handed`, `poison_alaric`, `poison_accident`, `poison_blame`, `in05_wool`, `in05_names`, `in05_move`, `depots_brenna`, `depots_alaric`, `depots_rumor`, `depots_kept`, `forger_konrad`, `forger_alaric`, `forger_free`, `forger_burned`, `map_restored`, `map_hidden`, `map_private`, `named_burners`, `burners_konrad`, `burners_alaric`, `burners_survivors`, `burners_kept`, `caravan_names`, `caravan_supplies`, `caravan_followed`, `caravan_burned`, `caravan_left`, `dragon_healed`, `dragon_mercy`, `dragon_left`.

**Tendência:** cada missão soma no máximo +1 a um contador. Poder: IN-03, IN-06, IN-07, IN-09; Laço: IN-01, IN-04, IN-05, IN-07, IN-09, IN-10, IN-11; Saber: IN-08. O limite de +3 por contador vale: as secundárias nunca somam todas.

**Pistas do plano de pistas:** IN-02 traz a pista do selo do escritório dos arquivos, e IN-08, a da data com um ano de diferença, ambas explicáveis como burocracia e erro de cópia. Nenhuma aponta para ninguém.

**NPCs:** figurantes **FIG-8 a FIG-26** (dezenove). Nenhum SEC novo. Os recorrentes ficam em 16 de 25.

**Alterações em capítulos já aprovados (a confirmar):** nenhuma cena fixa. Ecos nos Caps. IV, VIII, IX, XI, XII e XIII. A congregação (Cap. XIII) ganha uma opção a mais para quem copiou os nomes de IN-10.

## Para sua aprovação

1. **A mecânica comum** (3 a 4 pistas, dedução, verdade parcial, palpite errado custa algo)?
2. **IN-01:** o apelido que só a mulher usava como chave para chamar de volta?
3. **IN-02:** terminar sem resposta, com as duas pistas pequenas (selo e custódia)?
4. **IN-03:** o culpado ser o homem de Piers, e as três saídas?
5. **IN-04, IN-05 e IN-06:** os três casos e o aviso de uma hora em Reth?
6. **IN-07:** a carta forjada sem identificar quem encomendou?
7. **IN-08:** a data com um ano de diferença como erro de cópia?
8. **IN-09:** o par excludente com PE-12 e a prova só por papéis ou testemunha?
9. **IN-10 e IN-11:** a opção extra na congregação (Cap. XIII) e a flag `dragon_shot` como porta da IN-11?
