# MISSÕES SECUNDÁRIAS — LOTE 2: PERSONAGEM (PARTE 2)

**PE-09 a PE-15.** **Status:** **[APROVADO]** pelo autor em 29/11/2026. Na árvore de secundárias, nós **Confirmados**, com ecos na árvore principal. Valores são ocultos e são propostas. Regras gerais em `SECUNDARIAS_PLANO.md` (seção 3). Convenções do lote 1 se mantêm (códigos SEC-n; janelas II, III, IV).

**Ajuste ao plano:** PE-09 e PE-10 são **só Rota A**, porque na Rota B Lysenne e Ilaria só aparecem a partir do Cap. XI. PE-12 abre no Cap. X.

| ID | Título | Quem | Janela |
|---|---|---|---|
| PE-09 | As Cartas Devolvidas | Lysenne, Caelith e Evelyne | II (Caps. V–VI), só Rota A |
| PE-10 | O Plano de Ilaria | Ilaria | III (Caps. VIII–IX), só Rota A |
| PE-11 | O Dia que Sangrou, de Perto | Orlan | II–III, só Rota A |
| PE-12 | Os Papéis de Zofia | Zofia | IV (Caps. X–XI) |
| PE-13 | O Mago do Poço | Tobias | III (Caps. VI–VIII) |
| PE-14 | O Hospital Sem Nomes | Aurelian | III (Caps. VII–IX) |
| PE-15 | O Barco Sem Bandeira | Sölva | III–IV (Caps. IX–XI) |

---

## PE-09 — AS CARTAS DEVOLVIDAS

**Resumo.** Lysenne devolve as cartas de Evelyne sem abrir. Uma delas chega ao Guardião, com um pedido de Evelyne que não é ordem.

**Acesso.** **Só Rota A.** Caps. V–VI, em Eldervar, durante o Conselho. Exige `lysenne_bond` ou Lysenne ≥ 10. Evelyne procura o Guardião no fim de uma sessão: *"O Sem-Nome. Uma coisa que não é uma ordem. Entregue isto a minha irmã. Não leia."*

**Desbloqueio.** Abre no Cap. V; fecha ao começar o Cap. VII (só Rota A).

**Desenvolvimento.**
1. **O jardim.** Lysenne está no muro, e Caelith na árvore. Ela olha o selo de Nocthera e sorri sem humor: *"Mais uma. Quieto, eu devolvo cartas desde os dezesseis anos."* Ela não toma o envelope e faz uma pergunta: *"Só me diga se tem ordem. Eu não sei abrir sem saber."* **Escolha importante:**
 - **Abrir a carta e ler antes.** Lysenne +1; Evelyne −2 se descobrir. A carta traz um pedido de desculpa que não termina: *"Lysenne, eu devia ter perguntado. Eu nunca perguntei. Desculpa por—"* A frase corta. O Guardião diz a Lysenne: *"Não tem ordem."* `lysenne_letter` = read.
 - **Entregar sem abrir.** Lysenne ri e devolve o envelope fechado. `lysenne_letter` = refused. Lysenne +0; Evelyne +1 (o Guardião cumpriu).
 - **Dizer que tem ordem, para poupá-la.** Lysenne +2 agora e −3 depois, se descobrir. `lysenne_letter` = lied.
2. **A sala de Evelyne.** *"Ela leu?"* Evelyne pergunta como quem pergunta um número. **Escolha:**
 - **A verdade** (que leu, ou que não leu). Evelyne +1; ela fica um instante em silêncio. *"Obrigada. É raro."*
 - **Mentir para protegê-la.** Evelyne +0 por ora; −3 se descobrir.
 - **Não responder.** Evelyne +0; ela anota algo e muda de assunto.
 - **Contar a história do moinho** *(só se NA-04 foi feita)*. O Guardião fala de dois irmãos, um que quer ficar e outra que quer partir, e de como ninguém perguntou à mais nova. Evelyne +1; ela fica um tempo calada e anota algo. Flag `evelyne_mill`.
3. **Caelith.** Na saída, a Guarda-Sombra o para sem se aproximar: *"Se Evelyne me ordenar trazê-la de volta, eu vou. Quero que alguém saiba que eu sabia."* **Escolha:** prometer ajudar Lysenne se isso acontecer (Caelith +2; `caelith_promise`); dizer que ela decide por si (Caelith +1); ficar calado (Caelith +0).

**Desfechos.** Carta lida (Lysenne e Evelyne a um passo uma da outra) · carta recusada (tudo como estava) · carta mentida (a ferida cresce).

**Flags.** `lysenne_letter` (read, refused, lied), `caelith_promise` (B), `evelyne_told_truth` (B), `evelyne_mill` (B, só com NA-04).

**Perda.** Perdida no Cap. VI, com o fim do Conselho. Perdida se Lysenne < 10 ao fim do Cap. V.

**Tendência.** Laço +1 (a carta lida ou a verdade a Evelyne, ou `caelith_promise`), no máximo um. Fuga não se aplica: a missão é só da Rota A.

**Ecos.**
- **Cap. XI (a fuga de Lysenne):** com `lysenne_letter` = read, avisar Evelyne custa mais (Lysenne −4 em vez de −3); com `lied`, ela já não acredita no Guardião. Com `caelith_promise`, Caelith pode abrir a saída para a fuga.
- **Cap. XV, epílogo de Lysenne:** no final Laço, a carta que ela lê é a mesma, e a resposta é uma só linha. Com `lied`, ela lê tarde demais.
- **Cap. XII (a fogueira):** o tom de *"Quieto"* muda com `lysenne_letter`.
- **Cap. XV, epílogo de Lysenne (Laço):** com `evelyne_mill`, a última carta de Evelyne traz, pela primeira vez, uma pergunta: *"O que você quer?"*

**NPCs secundários.** Nenhum novo.

**Avaliação crítica.** *Ponto forte:* mostra Evelyne e Lysenne por uma única carta, sem que elas conversem. *Risco:* o Guardião virar mensageiro. *Mitigação:* a escolha é dele, e cada resposta tem custo. A pergunta *"tem ordem?"* resume o conflito das irmãs.

---

## PE-10 — O PLANO DE ILARIA

**Resumo.** Ilaria faz visitas anônimas às aldeias do Sul. Pede ao Guardião que a acompanhe numa, e descobre o preço de nunca ter sido testada.

**Acesso.** **Só Rota A.** Caps. VIII–IX, em Eldervar e na fronteira. Exige Ilaria ≥ 10. Perdida se o Guardião contou a Brenna. Ilaria o aborda de capuz: *"Senhor Guardião, preciso de um primo. Alguém que ninguém olhe."*

**Desbloqueio.** Abre no Cap. VIII; fecha ao começar o Cap. X (só Rota A).

**Desenvolvimento.**
1. **O primo.** Ela se chama de "Illa", filha de um moleiro. **Escolha:** fingir ser primo dela (Ilaria +2); contar a Brenna (Ilaria −3: *"Você me trairia?"* e a missão se encerra); recusar (Ilaria +0 e a missão se encerra).
2. **A aldeia.** **FIG-30**, o chefe da aldeia, vende o grão da colheita para o depósito imperial na fronteira, em troca de sal. Os aldeões o defendem: *"Ele nos dá sal."* Ilaria percebe que o grão alimentaria o inimigo. **Escolha importante:**
 - **Expor o chefe, com o título dela.** Ilaria revela quem é e manda parar. Os aldeões ficam sem sal, e Brenna e Hugh descobrem a visita. Ilaria +1; o chefe obedece.
 - **Pedir que o Guardião ameace o chefe.** O chefe para; os aldeões o odeiam. Ilaria +0; ela fica incomodada com o método.
 - **Deixar passar e anotar tudo.** O grão continua saindo, mas Ilaria tem uma lista de nomes e preços. Ilaria +1; `south_ready` fica mais barato.
3. **A volta.** Ilaria fala sozinha: *"Eu recuso ferir civis. Mas e se não ferir for o que fere?"* **Escolha:** dizer que a pergunta é dela (Ilaria +1); dizer que ela decidirá melhor com a lista (Ilaria +2); dizer que a coroa é isso (Ilaria −1).

**Desfechos.** Exposto · ameaçado · anotado.

**Flags.** `ilaria_visit` (exposed, threatened, noted), `south_ready` +1 (B), `ilaria_list` (B).

**Perda.** Perdida se o Guardião contou a Brenna, ou na Rota B, ou quando o Cap. X começar.

**Tendência.** Nenhuma (só `south_ready`).

**Ecos.**
- **Cap. XI (o cerco):** com `ilaria_list`, Ilaria entrega a Brenna os nomes de quem vendeu suprimentos, e o cerco tem um espião a menos. Com `exposed`, o Sul já a conhece como "Illa".
- **Cap. XIV (Laço):** Ilaria sustenta a escolha do Guardião com uma frase própria.

**NPCs secundários.** FIG-30, o chefe da aldeia; reaparece como nome na lista de Ilaria.

**Avaliação crítica.** *Ponto forte:* a idealista é testada pela primeira vez. *Risco:* um dilema muito claro. *Mitigação:* o chefe não é vilão, e a lista é a resposta menos heroica e mais útil.

---

## PE-11 — O DIA QUE SANGROU, DE PERTO

**Resumo.** Orlan leva o Guardião ao campo onde viu os demônios recuarem, e quer que alguém ouça.

**Acesso.** **Só Rota A.** Caps. V–IX (janela II–III), saindo de Eldervar. Exige Orlan ≥ 8. Perdida se Orlan morrer. Ele pede depois de uma sessão do Conselho: *"Ninguém quer ouvir um velho. Você já ouviu a todos. Posso lhe mostrar uma coisa?"*

**Desbloqueio.** Abre no Cap. V; fecha ao começar o Cap. X (só Rota A).

**Desenvolvimento.**
1. **A viagem.** Um dia a cavalo até uma colina rala, a **Colina das Três Estacas**. Orlan fala do que viu há cerca de sessenta anos, aos vinte: *"Eles não morreram. Entraram na terra, como quem tem endereço."* **Escolha:** perguntar o que ele viu (Orlan +2); perguntar o que ele acha (Orlan +1); ficar calado (Orlan +1).
2. **O campo.** Não há nada além de capim. Orlan aponta onde um demônio **se inclinou antes de afundar**, e pede ao Guardião que cave. Meio metro abaixo há **vidro negro** em forma de anel, o rastro de fogo demoníaco. *"Eu nunca pude provar."* O Guardião guarda um pedaço.
3. **O caderno.** Orlan mostra o caderno onde escreve de memória o que viu naquele dia. **Escolha importante:** *"Para quem devo copiar isto?"*
 - **Para Evelyne.** Orlan +1; ela passa a ouvi-lo. Poder +1. `orlan_notes` = evelyne.
 - **Para Godric.** Orlan +2; Godric ganha o dado. Saber +1. `orlan_notes` = godric. (Se Godric estiver na Estação.)
 - **Para ninguém, por ora.** Orlan +1. Ele diz *"Quando for hora, eu saberei"*.
4. **A volta.** Ele cai no sono no cavalo, e o Guardião o segura.

**Desfechos.** Notas com Evelyne · notas com Godric · notas guardadas.

**Flags.** `orlan_field` (B), `orlan_glass` (B), `orlan_notes` (evelyne, godric, none).

**Perda.** Perdida se Orlan morrer, ou depois do Cap. IX.

**Tendência.** Saber +1 se as notas vão a Godric; Poder +1 se vão a Evelyne; nenhuma se ficam guardadas.

**Ecos.**
- **Cap. XI:** Orlan pode morrer protegendo Lysenne; quem fez PE-11 conhece o homem.
- **Cap. XIV (Saber, Rota A):** com `orlan_notes` = godric, Godric usa o dado para escolher a captura.
- **Futuro:** o vidro negro é um fio para as atualizações (o que ficou sob a terra).

**NPCs secundários.** Nenhum novo.

**Avaliação crítica.** *Ponto forte:* é a primeira pista física do subsolo, e dada por um velho que ninguém ouve. *Risco:* explicar demais o subsolo. *Mitigação:* o campo mostra só o rastro; as cavernas continuam em aberto.

---

## PE-12 — OS PAPÉIS DE ZOFIA

**Resumo.** Zofia guarda cópias de ordens imperiais, e não suporta mais carregá-las. Pede que o Guardião decida o que fazem com elas.

**Acesso.** Caps. X–XI, antes da cena do Marechal. Exige Zofia no Ato IV. **Par excludente com IN-09 (Quem Acendeu Salgueira)**: os mesmos documentos. Ela o procura num celeiro de Arvend: *"Civil, eu não posso ficar com isto."*

**Desbloqueio.** Abre no Cap. X; fecha ao começar o Cap. XII (antes da cena do Marechal).

**Desenvolvimento.**
1. **O celeiro.** Zofia dorme sobre os papéis. Está pálida, e tem a mão queimada de arrancar uma ordem do fogo. *"Eu os copiei antes de desertar."*
2. **Os papéis.** Quatorze povoados, um selo de Severan e uma nota de rodapé: *"Clérigos acompanham; tochas fornecidas pela Igreja."* O Guardião vê Salgueira na lista. Zofia: *"Eu escrevi os números. Eu escrevi."*
3. **O que fazer com eles.** **Escolha importante:**
 - **Entregar a Konrad**, sob bandeira branca, por intermédio de Zofia. Konrad ganha prova de que a ordem excedeu o que ele aceitaria; **Poder +1**. Risco: ele prende Zofia. `zofia_papers` = konrad.
 - **Levar a Alaric e Brenna**, como prova de guerra. **Laço +1**; o Sul se fortalece. `zofia_papers` = south.
 - **Queimar.** Zofia respira. Ninguém tem provas. `zofia_papers` = burned. Sem tendência.
 - **Guardar** para decidir depois. `zofia_papers` = kept; IN-09 continua possível.
4. **A despedida.** Zofia pergunta: *"Se eu fosse você, o que eu seria?"* O Guardião responde com o que quiser. Ela anota, sem ler.

**Desfechos.** Konrad · Sul · queimados · guardados.

**Flags.** `zofia_papers` (konrad, south, burned, kept), `zofia_arrested` (B, se Konrad a prende).

**Perda.** Perdida se Zofia morrer, ou quando o Cap. XII começar.

**Tendência.** Poder +1 (Konrad) **ou** Laço +1 (Sul), no máximo um.

**Ecos.**
- **Cap. XI (Konrad e a ordem):** com `zofia_papers` = konrad, Konrad já leu o que Severan assinou, e a escolha dele de **voltar-se** ou **endurecer** pesa mais; sem os papéis, ele ainda pode se voltar, mas só pelos fatos que o Guardião expõe.
- **IN-09:** se os papéis foram queimados ou entregues a Konrad, a investigação de Salgueira perde as provas escritas e só tem testemunhas.

**NPCs secundários.** Nenhum novo. O capitão Osmund Kray (já na árvore) aparece nos papéis.

**Avaliação crítica.** *Ponto forte:* um objeto que o jogador decide, e nenhuma opção é limpa. *Risco:* duplicar a ordem de Zofia do Cap. X. *Mitigação:* a ordem é uma folha; aqui são os papéis do mecanismo inteiro.

---

## PE-13 — O MAGO DO POÇO

**Resumo.** Tobias quer recuperar o grimório do mestre, escondido num poço de uma aldeia vigiada pela Igreja. Não pede que o Guardião use magia, só que o ajude a entrar e sair.

**Acesso.** Caps. VI–VIII, antes de Cassian chegar a Salgueira (Cap. VIII, dia 4). Exige Tobias ≥ 10. Perdida se ele foi entregue à Igreja.

**Desbloqueio.** Abre no Cap. VI; fecha no dia 3 do Cap. VIII, antes do ritual da cura.

**Desenvolvimento.**
1. **O pedido.** Tobias, escondido em Salgueira, confessa: *"Meu mestre morreu quando a Igreja chegou ao colégio. O livro dele está num poço seco, em Brejo-Alto. Sozinho eu não consigo."* **Escolha:** aceitar de imediato (Tobias +2); perguntar o que há no livro (Tobias +1; ele fala de teoria de proteção, não de armas); aceitar com condição (Tobias +0: *"Nada de magia comigo"*).
2. **A aldeia.** Brejo-Alto tem um posto da Igreja e **FIG-31**, o sacristão, que vigia o poço de dia. **Escolha:**
 - **Distrair o sacristão.** Tobias +1; ele desce ao poço. Um aldeão vê (`seen_by_church` com probabilidade média).
 - **Pagar ao sacristão.** Tobias +1; o sacristão se cala, mas guarda o rosto do Guardião.
 - **Entrar à noite.** Tobias +2; mais arriscado, mas ninguém vê (sem `seen_by_church`).
3. **O poço.** O livro está num pano oleado, com anotações em margem de **proteções contra olhares**: marcas que escondem uma pessoa de quem a procura. Tobias o lê às pressas e hesita: *"Se eu usar isto, a Igreja sabe que há um mago."* **Escolha:** pedir que ele use a proteção em Salgueira (`tobias_ward`); aconselhar que o guarde (sem proteção); ou queimar o livro (Tobias −2, mas nenhuma pista leva à Igreja).

**Desfechos.** Livro com proteção · livro guardado · livro queimado.

**Flags.** `tobias_ward` (B), `tobias_book` (B), `seen_by_church` (B).

**Perda.** Perdida se Tobias foi entregue à Igreja, ou depois do dia 3 do Cap. VIII.

**Tendência.** Laço +1 (se `tobias_ward`). Nenhuma nos outros desfechos.

**Ecos.**
- **Cap. VIII (Cassian chega):** com `tobias_ward`, Tobias passa despercebido na primeira visita de Cassian, e a escolha ganha uma saída (esconder Tobias). Com `seen_by_church`, Cassian chega com o relato do sacristão: *"Um homem de rosto coberto levou um livro."* A pressão sobe.
- **Cap. XI:** Tobias aparece mais seguro, se vivo.

**NPCs secundários.** FIG-31, o sacristão de Brejo-Alto; **FIG-32**, um aldeão que vê o Guardião no poço (só se `seen_by_church`).

**Avaliação crítica.** *Ponto forte:* devolve um mago ao tema de **esconder-se**. *Risco:* a missão ser um roubo simples. *Mitigação:* o dilema é o que fazer com o livro, e todas as saídas têm um preço para Tobias.

---

## PE-14 — O HOSPITAL SEM NOMES

**Resumo.** Aurelian pede ajuda para identificar onze mortos sem nome do seu hospital. Todos morreram com os mesmos sinais.

**Acesso.** Caps. VII–IX, na Bacia de Elaris. Exige Aurelian ≥ 15. Perdida se o Guardião o desafiou abertamente. O hospital **nunca fecha** e Aurelian **nunca dorme**: parecem só dois traços do homem. Ele o recebe de pé: *"Meu filho, tenho onze mortos sem nome. Nunca enterrei um que não tivesse."*

**Desbloqueio.** Abre no Cap. VII; fecha ao começar o Cap. X.

**Desenvolvimento.**
1. **A ala do fundo.** Onze leitos, onze lençóis. Os mortos chegaram caminhando para o norte, sem fala e sem comer, e caíram na estrada. Uma irmã, **SEC-7**, mostra o que tinham nos bolsos. **Escolha:** examinar os pertences com cuidado (Aurelian +1); perguntar como morreram (Aurelian +0; ele responde *"Sem causa"*); ficar com os lençóis (Aurelian +1).
2. **Os nomes.** Uma marca de ferrador, um fecho de selaria, um dente de ouro. O Guardião e Odo (se vivo) perguntam nos cais e mercados. Cada nome achado vira uma notícia. **Escolha importante:** o que dizer às famílias.
 - **A verdade:** *"Ele ouviu um som e partiu."* Laço +1; as famílias entendem menos, e o hospital fica sob suspeita.
 - **A versão do hospital:** *"Morreu de febre."* Aurelian +2; ninguém entra em pânico, e a verdade continua longe.
 - **Cada família decide:** perguntar se querem saber (Aurelian +1; Laço +1; leva mais tempo).
3. **A observação.** Aurelian conta, sem entender: os doentes **cujas famílias vieram os chamar** reagiam, e os sem nome não. **Escolha:** contar o que se sabe do método de Namar (`aurelian_told_cure`: Aurelian +2; risco de a Igreja saber de Nerys); guardar o segredo (Aurelian +0).
4. **A chamada.** Ao final, ele pede para dizer os onze nomes em voz alta, e o Guardião fica ao lado. É um costume que Aurelian não conhece, e aprende ali.

**Desfechos.** Verdade · versão do hospital · cada família decide; método contado ou não.

**Flags.** `hospital_names` (N 0 a 11), `hospital_truth` (truth, lie, ask), `aurelian_told_cure` (B).

**Perda.** Perdida se Aurelian se tornou hostil, ou na Rota B quando o Cap. X começar.

**Tendência.** Laço +1 (verdade ou "cada família"). Nenhuma na versão do hospital.

**Ecos.**
- **Cap. IX (aliados):** com `aurelian_told_cure` ou `hospital_truth` ≠ lie, a opção Aurelian é mais barata (`aurelian_ally`).
- **Cap. XII/XIV:** a dissidência de Aurelian cita os onze nomes.
- **Cap. VIII:** com `aurelian_told_cure`, `church_knows_nerys` sobe em risco.

**NPCs secundários.** SEC-7, a irmã de enfermaria; reaparece no Cap. XII como uma das vozes da caravana.

**Avaliação crítica.** *Ponto forte:* a Igreja aparece como cuidado real, com um homem que cuida e não entende. *Risco:* ligar a Igreja ao segredo. *Mitigação:* o único traço estranho (nunca dorme, o hospital nunca fecha) é só um detalhe de Aurelian e não carrega pista. Nada aqui aponta para outro Arcebispo.

---

## PE-15 — O BARCO SEM BANDEIRA

**Resumo.** Sölva contrabandeia famílias de magos para fora das Ilhas do Sol Negro. Pede que o Guardião vigie a doca enquanto ela desembarca uma noite.

**Acesso.** Caps. IX–XI, em **Dornavel**, um porto na costa sul **[PROPOSTA]**. Exige Sölva ≥ 10. Ela o chama de **"o Calado"**.

**Desbloqueio.** Abre no Cap. IX; fecha ao começar o Cap. XII.

**Desenvolvimento.**
1. **A doca.** Ela diz o que precisa: *"Três famílias. Um mestre-de-porto que não gosta de magos. Você só precisa ficar parado onde ele olha."* **Escolha:** aceitar (Sölva +2); perguntar por quê (Sölva +1: *"Porque o povo das ilhas não é um bloco, e eu sou a prova"*); recusar (missão encerrada).
2. **O mestre-de-porto.** **FIG-33** inspeciona todo barco. Uma criança, **SEC-8**, tem a mão marcada pelo uso de magia. **Escolha importante:**
 - **Distrair o inspetor com conversa.** Sölva +1; o barco passa, mas o inspetor lembra do Guardião.
 - **Subornar.** Sölva +1; custa as economias do grupo (Piers ajuda se Piers ≥ 10).
 - **Intervir de frente**, dizendo ao inspetor quem é o Guardião. Sölva −1: *"Não era para ser visto."* O inspetor deixa passar, mas há testemunhas.
3. **Onde esconder.** Uma das famílias não tem para onde ir. **Escolha:** **Namar** (Nythara não persegue magos; `mage_families_namar`; Bram +1), **a Estação** (Dunstan se opõe; perigoso depois do Cap. X) ou **uma estrada solitária** (sem rumo).
4. **A despedida.** Sölva se vira antes que digam obrigado.

**Desfechos.** Famílias em Namar · na Estação · sem rumo.

**Flags.** `mage_families_namar` (B), `solva_smuggle` (done, seen), `ingvar_notes` (B, se testemunhas viram o Guardião).

**Perda.** Perdida se Sölva morrer, ou se a Estação for evacuada.

**Tendência.** Laço +1 (Namar). Nenhuma nos outros.

**Ecos.**
- **Cap. XII (o Caminho das Aldeias):** com `mage_families_namar`, as famílias reaparecem em Namar entre as vozes da caravana.
- **Epílogo (Poder, o mundo):** com `ingvar_notes`, as Ilhas exigem de volta as famílias, e o Guardião é nomeado em um relatório de Ingvar.

**NPCs secundários.** FIG-33, o mestre-de-porto de Dornavel; **SEC-8**, a criança com a mão marcada (reaparece em Namar).

**Avaliação crítica.** *Ponto forte:* mostra que as Ilhas têm dissidência. *Risco:* o Guardião virar herói de contrabando. *Mitigação:* o crédito vai para Sölva, e o Guardião é só o "Calado".

---

## Resumo do lote

**Flags novas:** `lysenne_letter`, `caelith_promise`, `evelyne_told_truth`, `ilaria_visit`, `ilaria_list`, `orlan_field`, `orlan_glass`, `orlan_notes`, `zofia_papers`, `zofia_arrested`, `tobias_ward`, `tobias_book`, `seen_by_church`, `hospital_names`, `hospital_truth`, `aurelian_told_cure`, `mage_families_namar`, `solva_smuggle`, `ingvar_notes`.

**Tendência:** cada missão soma no máximo +1 a um contador. Nenhuma passa do teto de +3 por contador (lotes 1 e 2 juntos: Laço no máximo +4 teórico entre PE-02, PE-03, PE-08, PE-09, PE-13, PE-14, PE-15, mas os desfechos se excluem entre si, e o limite de +3 do plano vale).

**NPCs secundários:** recorrentes SEC-7 (a irmã de enfermaria) e SEC-8 (a criança com a mão marcada); figurantes FIG-30 a FIG-33 (o chefe da aldeia, o sacristão de Brejo-Alto, o aldeão testemunha, o mestre-de-porto).

**Alterações em capítulos já aprovados (a confirmar):** nenhuma cena fixa. Duas ganham uma opção (Cap. VIII: esconder Tobias; Cap. IX: o custo de Aurelian), e três um ajuste de custo ou fala (Caps. XI, XIV, XV).

## Para sua aprovação

1. **PE-09:** a carta de desculpas que não termina e a pergunta *"tem ordem?"*; Rota A apenas?
2. **PE-10:** o dilema de Ilaria (expor, ameaçar, anotar) e a lista como saída?
3. **PE-11:** o vidro negro no campo e o caderno de Orlan (a quem copiar)?
4. **PE-12:** o par excludente com IN-09 e as quatro saídas dos papéis?
5. **PE-13:** o grimório de proteção contra olhares e a opção extra no Cap. VIII?
6. **PE-14:** os onze mortos sem nome, a observação de Aurelian e o "nunca dorme" como detalhe inocente?
7. **PE-15:** Dornavel como porto da costa sul, os três destinos das famílias e `ingvar_notes`?
