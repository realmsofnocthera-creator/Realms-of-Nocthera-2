# MISSÕES SECUNDÁRIAS — LOTE 1: PERSONAGEM (PARTE 1)

**PE-01 a PE-08.** **Status:** **[APROVADO]** pelo autor em 29/11/2026. Na árvore, nós **Confirmados** (seção Missões Secundárias), com ecos nos pontos afetados da campanha principal. Valores são ocultos e são propostas. Regras gerais em `SECUNDARIAS_PLANO.md` (seção 3).

**Convenções do lote:** NPCs secundários usam códigos **SEC-n** (nomes na fase das fichas). O Guardião não tem nome, e quem fala com ele usa o apelido que a relação permite. "Janela" segue o plano: II = Caps. IV–VI, III = VII–IX, IV = X–XII.

| ID | Título | Quem | Janela |
|---|---|---|---|
| PE-01 | Os Três Mirantes | Wren | III (Caps. VIII–IX) |
| PE-02 | A Cadeira Vazia | Maren | III |
| PE-03 | As Cartas de Loric | Godric | III |
| PE-04 | Casas de Passarinho | Edran | III |
| PE-05 | A Irmã Sem Túmulo | Vesemir | III |
| PE-06 | Quem Conhece o Doente | Nerys e Edran | III (Caps. VII–VIII) |
| PE-07 | O Nome que Quero Ter | Rhys | II–IV |
| PE-08 | O Santuário de Dunstan | Dunstan | III |

---

## PE-01 — OS TRÊS MIRANTES

**Resumo.** Uma noite, três pontos altos e um caderno. Wren aprende, e ensina, a ler a floresta pelas luzes.

**Acesso.** Caps. VIII–IX, em Salgueira. Exige `promise_wren_teach` ou `promise_wren_north`. Wren procura o Guardião: *"Seu Guarda, preciso de uma testemunha. Meu caderno diz que os vaga-lumes sumiram antes dos pássaros."* Ela não quer permissão, quer alguém que **também veja**, porque o pai só aceita o que outros viram.

**Desbloqueio.** Abre no Cap. VIII; fecha ao começar o Cap. X.

**Desenvolvimento.**
1. **O telhado da escola.** Wren mostra uma página em três colunas (luz, hora, lugar). Maren aparece com um xale. **Escolha:** pedir a Maren, com honestidade, que a deixe ir (Maren +1, Wren +1); sair às escondidas com Wren (Wren +2, Maren −1: ela vai saber); recusar (Wren −2, missão encerrada).
2. **O morro do moinho.** **SEC-1**, viúva do moleiro, acende todas as noites um lampião "para quem volta". Explica o costume da região: lampião que balança é **aldeão**; luz fixa e alta é **caçador**; luz coberta e sem balanço é **quem não quer ser visto**. Wren anota. **Escolha:** perguntar por quem ela acende o lampião (Laço; a história do marido) ou perguntar o que fazer diante de uma luz coberta (a viúva: *"Não olhe de novo. Chame alguém."*). A segunda resposta é a que Wren repete no Cap. IX.
3. **A Pedra da Coruja, na madrugada.** Silêncio total, nem grilos. Wren desenha. Na orla, uma luz fixa e alta se afasta (um caçador); outra se apaga. *"Essa foi diferente."* Ela ri, orgulhosa: o código funciona. Então pergunta, conforme a promessa feita no Cap. VI: *"Quando a gente for ao norte, eu mapeio. Você não me deixa em casa, né?"* (se foi `promise_wren_teach`: *"Você me ensina a rastrear de verdade, não só de brincadeira?"*). **Escolha:**
 - **"Não deixo."** Wren +3; flag `wren_hope`.
 - **"Vamos ver quando chegar a hora."** Wren +1. Honesto e sem consolo.
 - **"Fique com a sua mãe."** Wren −2; ela fica quieta, e o jogador sente.

**Desfechos.** **Completo** (as três cenas): o caderno ganha a página *Os três mirantes*, com o código de luzes. **Parcial** (uma ou duas): só o código. **Encerrada** (recusou na cena 1): nada.

**Flags.** `wren_mirantes` (0 a 3), `light_code` (B), `wren_hope` (B).

**Perda.** Fecha no Cap. X, quando Wren morre. Perdida sem a promessa a Wren, ou se o Guardião a ofendeu antes.

**Tendência.** Nenhuma.

**Ecos.**
- **Cap. IX (Pequeno):** com `light_code`, Wren reconhece a **luz coberta** dos escoteiros e acorda Maren e o Guardião. *"Não olhe de novo. Chame alguém."*
- **Cap. X:** a página *Os três mirantes* aparece no caderno que sobrevive, ao lado do *"Para quando formos."* Com `wren_hope`, a anotação traz: *"Ele disse que não me deixava."*
- **Cap. XI:** Maren lê a página em voz alta na chamada dos nomes.

**NPCs secundários.** SEC-1: a viúva do moleiro; recorrente apenas no Cap. X (o lampião apagado).

**Avaliação crítica.** *Ponto forte:* Wren tem iniciativa e humor, o que torna a morte mais cara sem manipular. *Risco:* a cena 3 pode soar como chantagem emocional. *Mitigação:* nenhuma opção é "a correta"; a honestidade (b) nunca é punida mecanicamente, só tem menos esperança.

---

## PE-02 — A CADEIRA VAZIA

**Resumo.** Maren põe a mesa para Godric toda noite. Pede uma coisa ao Guardião: que o marido venha jantar ou que ela possa parar de esperar.

**Acesso.** Em Salgueira, quando Godric estiver na Estação (Rota A: a partir do Cap. VII; Rota B: depois do reencontro, a confirmar na revisão final). Exige Maren ≥ 8. Perdida se o Guardião a magoou antes.

**Desbloqueio.** Abre no Cap. VII; fecha ao começar o Cap. X (Rota B: abre quando Godric volta à Estação).

**Desenvolvimento.**
1. **A mesa.** Três pratos, um intocado. Maren mostra, sem drama, as cartas dos primeiros anos. *"Diga a ele que a ceia está na mesa. Não diga mais nada."*
2. **A Estação.** Godric está no meio de uma planilha. **Escolha:** entregar o recado seco (Godric +0; ele diz que vai tentar); insistir, com a verdade (Maren esperando, Wren desenhando; Godric +1 e incômodo; ele responde *"Eu sei"*); ou mentir a Maren dizendo que ele virá (Maren +2 agora, mas −3 depois, se ele não vier).
3. **A noite do jantar.** Três desfechos conforme as escolhas e o relacionamento com Godric (limiar 15):
 - **Ele vem.** Fica **vinte minutos**, fala do trabalho com a filha e vai embora com um caderno novo. Wren: *"Ele ficou."*
 - **Ele não vem.** Maren espera até a vela baixar. Wren leva o prato: *"Não serve mais, mãe."*
 - **Ele vem tarde.** Chega quando a mesa já foi recolhida e janta sozinho na cozinha. Maren não desce.
4. **A cadeira.** Maren decide: **manter** a cadeira posta ou **parar**. O Guardião pode dizer o que pensa, e Maren decide sozinha.

**Desfechos.** Godric veio (Godric +2, Maren +2) · não veio (Maren +1; ela se firma) · veio tarde (Godric +1; Maren +1; feridas abertas) · mentiu (Maren −3 ao saber).

**Flags.** `godric_came` (B), `maren_chair` (kept ou ended), `maren_lied_to` (B).

**Perda.** Perdida se o Guardião magoou Maren antes (relação < 10 ao fim do Cap. VII) ou se o Ato IV começar.

**Tendência.** Nenhuma.

**Ecos.**
- **Cap. XI (o luto de Godric):** se `godric_came`, a frase dele é *"Eu jantei. Uma vez."* Se não, é silêncio. Os dois são duros.
- **Cap. XII:** Maren acompanha se `named_wren` e Maren +3 (regra existente). Esta missão é um dos caminhos para chegar a +3.
- **`maren_chair`:** a cadeira aparece vazia no Cap. XI, ou removida.

**NPCs secundários.** Nenhum novo.

**Avaliação crítica.** *Ponto forte:* é uma cena de casa, sem monstros, e sustenta o peso do Ato IV. *Risco:* parecer novela. *Mitigação:* duas cenas curtas e um silêncio final, sem discurso.

---

## PE-03 — AS CARTAS DE LORIC

**Resumo.** Godric guarda há décadas uma caixa fechada do pai. Pede ao Guardião que esteja presente quando ele a abrir.

**Acesso.** Rota A, a partir do Cap. VII (quando Godric volta à Estação). Exige Godric ≥ 20, o limiar de Loric no `SISTEMAS.md`. Perdida se Godric nunca contou de Loric. **Esta missão propõe o destino de Loric: aguarda sua decisão.**

**Desbloqueio.** Abre no Cap. VII; fecha ao começar o Cap. X (só Rota A).

**Desenvolvimento.**
1. **A caixa.** Fica na sala de Godric desde a adolescência: *"Eu a encontrei junto dele. Nunca abri."* Ele pede a presença do Guardião, e não ajuda: *"Preciso de uma testemunha, não de um conselho."*
2. **As sete cartas.** Escritas em cera, com um prego, porque Loric já estava cego. Cada uma começa com *"Godric, que me encontrou."*
 - **1 a 3:** pedidos de desculpa e instruções comuns (como cuidar da casa, o que ele esperava dele).
 - **4:** *"Há um lugar onde tudo é chamado ao mesmo tempo. Eu o vi sem querer ver."*
 - **5:** *"Tirei os olhos porque achei que, sem ver, não saberia para onde ir quando me chamassem. Fui chamado e respondi."*
 - **6:** *"A coisa só chama quem está olhando."*
 - **7:** *"Não procure. Se procurar, procure acompanhado."* Loric viveu **cerca de três anos** depois de se cegar e morreu numa primavera. **[PROPOSTA]** Há cerca de trinta e cinco anos.
3. **O que fazer com elas.** **Escolha importante:**
 - **Ler as sete juntos, em voz alta.** Godric +3; flag `loric_letters_shared`; Saber +1. Godric reage à 7: *"Acompanhado."* E olha para o Guardião.
 - **Deixar que ele leia sozinho e conversar depois.** Godric +1. Ele conta só parte.
 - **Sugerir queimar as cartas.** Godric −2, mas se ele queimar (flag `loric_letters_burned`) a obsessão diminui um pouco: Laço +1. O conhecimento se perde.

**Desfechos.** Compartilhadas · lidas sozinho · queimadas.

**Flags.** `loric_letters_shared` (B), `loric_letters_burned` (B).

**Perda.** Perdida na Rota B, se Godric < 20 ou se o Ato IV começar.

**Tendência.** Saber +1 (cartas compartilhadas, só Rota A) **ou** Laço +1 (cartas queimadas), no máximo um.

**Ecos.**
- **Cap. XI:** com `loric_letters_shared`, o luto de Godric tem um apoio; sem, é mais solitário.
- **Cap. XIV (Saber, Rota A):** Godric cita *"procure acompanhado"* ao escolher se o Guardião deve fazer a captura sozinho.
- **Futuro:** as cartas 4 e 6 ligam Loric à Chamada, sem explicar. É um fio para as atualizações.

**NPCs secundários.** Nenhum novo. Loric é fora de cena.

**Avaliação crítica.** *Ponto forte:* torna Godric humano antes do Ato IV e dá peso ao final Saber. *Risco:* as cartas explicarem demais. *Mitigação:* são ambíguas (outra dimensão, a Chamada, o Caos), e nenhuma nomeia a criatura. **Decisão pendente do autor:** o destino de Loric acima (morreu cego, cerca de trinta e cinco anos atrás, depois de três anos).

---

## PE-04 — CASAS DE PASSARINHO

**Resumo.** Edran constrói casas de passarinho no terreno que quer comprar. Nenhum pássaro vem.

**Acesso.** Caps. VIII–IX, em Trigalva. Exige `edran_land_invite` e Edran vivo. Ele pede discretamente: *"Preciso de braços para carregar tábuas. Não conta a ninguém."*

**Desbloqueio.** Abre no Cap. VIII; fecha ao começar o Cap. X.

**Desenvolvimento.**
1. **O terreno.** Um campo com um poço e uma cerca caída. **SEC-2**, a dona, uma viúva idosa, vende com medo: *"Os campos ficaram quietos."* **Escolha:** ajudar Edran a negociar com honestidade (SEC-2 aceita, Edran +1); pressioná-la (preço baixo, Edran +1, SEC-2 se fecha); ou pagar a diferença do próprio bolso (Edran +2: *"Isso não é para fazer"*).
2. **As casas.** Quatro caixas de pinho pendem em varas. Edran diz, sem olhar: *"É a promessa mais barata que conheço."* Fala do medo de enterrar quem ama e de por que prefere plantar coisas que não morrem em guerra.
3. **A espera.** Nenhum pássaro. Edran ri, e depois não ri. **Escolha:** insistir que ele assine a escritura agora (se Edran ≥ 25, ele inclui o Guardião como cossenhor: *"Parceiro"* no registro); deixar para depois (sem escritura); ou dizer que ele merece o terreno de qualquer jeito.
4. **A escritura.** Se Edran quiser, o tabelião pergunta o nome. O Guardião não tem um. Edran escreve o que o chama (**"Parceiro"** ou **"o Sem-Nome"**, conforme a relação). *Um registro com apelido, aceito por uma moeda.*

**Desfechos.** Escritura em nome dos dois (flag `edran_deed_shared`) · só dele (`edran_deed`) · sem escritura.

**Flags.** `edran_deed`, `edran_deed_shared` (B).

**Perda.** Perdida se Edran morrer ou sair do grupo; ou se `edran_land_invite` não foi aceito.

**Tendência.** Nenhuma.

**Ecos.**
- **Cap. IX (terreno vazio):** a cena ganha uma fala: *"Quatro casas. Nenhuma ocupada."*
- **Cap. XIV:** o *"O terreno é seu se der errado"* de Edran é literal se há `edran_deed_shared`.
- **Final Fuga (Cap. XV):** a casa de Edran e Rhys no epílogo existe de fato, com as caixas ainda nas varas.

**NPCs secundários.** SEC-2, a viúva dona do terreno; reaparece uma vez como testemunha no Cap. XI, se viva.

**Avaliação crítica.** *Ponto forte:* o nome e a identidade se encontram numa escritura. *Risco:* parecer feliz demais antes do luto. *Mitigação:* o silêncio dos pássaros fecha a cena sem consolo.

---

## PE-05 — A IRMÃ SEM TÚMULO

**Resumo.** Vesemir nunca soube onde a irmã está. O Guardião o acompanha a Eldraven para descobrir.

**Acesso.** Caps. VII–IX. Exige Vesemir ≥ 20 e Vesemir no grupo. Ele pede com rara franqueza: *"Quero saber onde ela está. Não preciso que você fale. Preciso de alguém que veja."*

**Desbloqueio.** Abre no Cap. VII; fecha ao começar o Cap. X.

**Desenvolvimento.**
1. **A viagem.** Vesemir fala da irmã, Danka, de oito anos, e do que sobrou dela: um pássaro de madeira. **Escolha:** perguntar como ela era (Vesemir +2); ficar calado (Vesemir +1); perguntar o que aconteceu (Vesemir +0 e um silêncio longo).
2. **O registro de Eldraven.** **SEC-3**, um escrivão de dedos manchados de tinta, acha no livro da paróquia: *"Danka, oito anos, sepultada no Campo dos Sem-Pedra."* Ele explica: *"Quem paga pedra, tem nome."* A família não pagou. **Escolha:** pagar a pedra com o dinheiro do Guardião (Vesemir +2); deixar Vesemir esculpir (Vesemir +1); não fazer nada (Vesemir −1).
3. **O Campo dos Sem-Pedra.** Um pasto sem marcos. Vesemir conta as fileiras pelos passos do escrivão. Ele diz o que nunca disse: ela caiu de um muro de moinho, e ele estava segurando a mão dela. *"Eu disse que ia te segurar."* Ela o chamava de **"Vesi"**. Ele pede que o Guardião não diga nada. **Escolha:**
 - **Ficar calado ao lado.** Vesemir +2. Depois de um longo tempo ele diz o nome dela em voz alta: `danka_named`.
 - **Pedir que ele diga o nome.** Vesemir +1. Ele o diz, tremendo: `danka_named`.
 - **Dizer que ela entenderia.** Vesemir +1. Ele não consegue dizer o nome: sem flag.
4. **A volta.** O pássaro de madeira continua com ele. Em Salgueira, Wren o olha sem pedir nada, e ele **não se esquiva**.

**Desfechos.** Com `danka_named` · sem `danka_named`.

**Flags.** `danka_grave` (B), `danka_named` (B), `danka_stone` (pago, esculpido ou nada).

**Perda.** Perdida se Vesemir sair do grupo, ou se o Cap. X começar.

**Tendência.** Nenhuma.

**Ecos.**
- **Cap. XIII (a irmã):** a frase *"Eu caí. Você disse que ia me segurar."* atinge com força maior, porque o jogador já sabe a origem. Com `danka_named`, a resposta de Vesemir é *"Você não é ela. Ela está em Eldraven, com nome e pedra"*; reduz o custo da cena (a ligação exata com `danka_truth` será definida na revisão final).
- **Cap. XI:** Vesemir enterra o pássaro de madeira com Wren, e quem fez PE-05 sabe o quanto isso custa.

**NPCs secundários.** SEC-3, o escrivão de Eldraven; reaparece por carta no Cap. IX, se o Guardião pagou a pedra.

**Avaliação crítica.** *Ponto forte:* prepara a cena mais cruel do Ato V sem avisar. *Risco:* soar como "pista" do jogo. *Mitigação:* a missão é sobre luto, e a criatura só reaparece muito depois. **Atenção:** a origem de Danka (muro de moinho) é uma **[PROPOSTA]**; a cena do Cap. XIII só fixa que ela caiu e que ele prometeu segurá-la.

---

## PE-06 — QUEM CONHECE O DOENTE

**Resumo.** Nerys avisa que a voz que ancora a cura só funciona se vier de quem conhece o doente. O Guardião precisa descobrir quem Edran é.

**Acesso.** **Só Rota A.** Caps. VII–VIII, antes do ritual (dia 3). Exige Nerys ≥ 10. Perdida se o ritual acontecer antes.

**Desbloqueio.** Abre no Cap. VII; fecha no dia 3 do Cap. VIII, antes do ritual da cura (só Rota A).

**Desenvolvimento.** Nerys pergunta: *"O que Edran faz quando acha que ninguém está olhando?"* O Guardião não sabe. Ela pede **três memórias**.
1. **A viúva.** **SEC-4**, viúva de um antigo companheiro de Edran, vive no povoado. Ele manda metade da paga para ela. Ela guarda **todo o dinheiro numa jarra**, sem gastar: *"É para o terreno dele. Quando comprar, devolvo."* **Escolha:** contar a Edran (ele fica bravo e depois chora; Edran +2), guardar o segredo (a jarra é dela), ou pedir que ela mesma conte.
2. **Wren.** Ela conta o que aprendeu com Edran: *"Ele disse que, se eu achar um rastro, tenho que seguir de volta ao começo, para nunca me perder."* O Guardião só ouve.
3. **Dunstan.** Conta uma noite no norte: Edran carregou um homem ferido por onze quilômetros e **disse a verdade a ele**: *"Você não passa da ponte."* Sentou-se com o homem até o fim. *"Disse a verdade e ficou. Isso é pior e melhor."*
4. **O ritual (Cap. VIII).** O Guardião chama *"Edran"*. A resposta depende de quantas memórias reuniu (`edran_known`):
 - **0 ou 1:** Edran responde *"Parceiro"* só com relação ≥ 25; senão, *"Novato"*.
 - **2:** o limiar cai para **20**.
 - **3:** o Guardião usa as memórias na chamada (*"Siga de volta ao começo"*), e Edran responde de olhos abertos: *"Parceiro."* Edran +2.

**Desfechos.** Por `edran_known` (0 a 3).

**Flags.** `edran_known` (N 0 a 3), `widow_jar` (B), `edran_told_jar` (B).

**Perda.** Perdida se o ritual acontecer antes, ou na Rota B (onde Rhys faz o papel de doente; ver PE-07).

**Tendência.** Nenhuma.

**Ecos.**
- **Cap. VIII:** a chamada com memórias.
- **PE-04 e Cap. XIV:** com `widow_jar`, a viúva é quem devolve o dinheiro a Edran quando ele compra o terreno (epílogo).

**NPCs secundários.** SEC-4, a viúva do companheiro; reaparece no epílogo de Edran (Fuga).

**Avaliação crítica.** *Ponto forte:* a cura deixa de ser só a lista flor-resina-voz e vira o jogador *conhecendo alguém*. *Risco:* parecer uma coleta de itens. *Mitigação:* cada memória é uma cena curta e muda a relação.

---

## PE-07 — O NOME QUE QUERO TER

**Resumo.** Rhys quer fazer seu nome sozinho. Pega um contrato maior do que pode, e o Guardião decide o que fazer com isso.

**Acesso.** Caps. IV–XI (janela II–IV), na Estação ou no campo. Exige Rhys ≥ 8. Perdida se Rhys morrer ou partir.

**Desbloqueio.** Abre no Cap. IV; fecha ao começar o Cap. XII (Rota B: antes do Cap. VII).

**Desenvolvimento.**
1. **A taverna.** **SEC-5**, um menestrel, canta a balada do **Velho Cobre**, o urso do Vau de Salgueira, e pergunta quem fará o próximo verso. Rhys se levanta. Dunstan franze a testa; em Rota B, Edran manda Rhys sentar.
2. **O rastro.** Rhys erra os sinais. **Escolha:** corrigi-lo (Rhys +1; ele aprende); deixar errar (Rhys +0; ele se perde um dia e perde orgulho); avisar Edran ou Dunstan (Rhys −2: *"Você não confia em mim"*).
3. **A toca.** Velho Cobre é velho e magro, **preso numa armadilha de ferro antiga**, quase cego. Rhys ergue a lança. *"Se eu o matar, o menestrel canta."* **Escolha:**
 - **Deixar que Rhys o mate.** Rhys ganha o verso: o menestrel o canta como *"Rhys do Vau"*. Flag `rhys_name` = killed; Rhys +2; algo nele fica vazio.
 - **Soltar o urso.** O urso foge; Rhys não ganha nome, e o menestrel muda a balada: *"o que soltou"*. `rhys_name` = spared; Rhys +1; ele pergunta *"E agora o que eu sou?"*
 - **Acabar o trabalho em silêncio e deixar Rhys levar o crédito.** `rhys_name` = borrowed; Rhys +3. É um nome que Rhys sabe que não é seu, e o Guardião *dá* o que nunca quis para si.

**Desfechos.** Nome ganho · nome mudado · nome emprestado.

**Flags.** `rhys_name` (killed, spared, borrowed), `rhys_known` (B).

**Perda.** Perdida se Rhys morrer ou partir. Rota B: Rhys é o doente da cura, então a missão deve ser feita antes do Cap. VII.

**Tendência.** Nenhuma.

**Ecos.**
- **Cap. X:** com `rhys_known`, Rhys pode virar herói local (e, no caminho Poder, o herói oficial da Igreja ou do Império, sem querer).
- **Cap. XII:** em Rota B, a voz de Rhys na fogueira ecoa o desfecho (ele chama o Guardião de *"veterano"* ou de algo novo, conforme `rhys_name`).
- **Epílogo (Rota B):** a balada do Velho Cobre é cantada com o verso de Rhys, ou sem.

**NPCs secundários.** SEC-5, o menestrel; reaparece como voz de balada em Cap. XII (a fogueira).

**Avaliação crítica.** *Ponto forte:* é o espelho invertido do Guardião. *Risco:* parecer uma caça comum. *Mitigação:* o conflito é sobre **nome e crédito**, não sobre vencer o urso. A opção "emprestado" é a mais coerente com um Guardião sem nome.

---

## PE-08 — O SANTUÁRIO DE DUNSTAN

**Resumo.** Dunstan reforma o santuário do Sol da Estação. Um visitante da Igreja pede os nomes de quem "ouviu o som".

**Acesso.** Caps. VII–IX, na Estação. Exige Dunstan ≥ 10. Perdida se a Estação for atacada (Cap. X) antes do fim.

**Desbloqueio.** Abre no Cap. VII; fecha ao começar o Cap. X.

**Desenvolvimento.**
1. **O santuário.** Dunstan reza todas as manhãs diante de um disco de sol de cobre, esculpido por ele. Pede ajuda para reerguer o telhado. Em Rota B, Edran aparece e brinca com carinho: *"Ainda reza para o que não responde?"* Dunstan: *"Responde. Só não do jeito que você quer."*
2. **O visitante.** **SEC-6**, um jovem clérigo itinerante, simpático e sincero, **coleta os nomes de quem ouviu "um som estranho"**. *"Eles não serão punidos. Serão abençoados."* Dunstan sabe que Wren e Maren ouviram. **Escolha importante:**
 - **Ajudar Dunstan a enganar o clérigo.** Dunstan +2; flag `dunstan_lied`. Ele mente pela primeira vez diante do sol, e isso o abala.
 - **Dar os nomes que não importam** (os de já curados ou mortos). Dunstan +1; o clérigo parte contente.
 - **Pedir que Dunstan obedeça.** Dunstan −1; flag `dunstan_obeyed`: ele entrega os nomes de bom grado, e o clérigo dá bênçãos aos listados (e o Guardião não sabe o que acontece depois).
3. **A noite.** Dunstan fica sozinho diante do disco. **Escolha:** ficar com ele (Dunstan +2, Laço +1) ou deixá-lo (sem custo).

**Desfechos.** Mentiu · protegeu parcialmente · obedeceu.

**Flags.** `dunstan_lied` (B), `dunstan_obeyed` (B).

**Perda.** Perdida no Cap. X.

**Tendência.** Laço +1 (ficar com Dunstan na noite). Nenhuma nos outros.

**Ecos.**
- **Cap. X (a fé se parte):** com `dunstan_lied`, Dunstan já tem a rachadura e **vira aliado** quando vê os clérigos acenderem o fogo. Com `dunstan_obeyed`, ele **abandona tudo**, destruído: foi quem entregou os nomes.
- **Cap. XI:** a reação de Dunstan à morte de Wren reflete a escolha.
- **Laço (final):** Dunstan é um dos sustentadores; o `dunstan_lied` o torna disponível com mais facilidade.

**NPCs secundários.** SEC-6, o clérigo itinerante; reaparece no Cap. X entre os que acendem o fogo, e só se `dunstan_obeyed`, confuso: *"Eu os abençoei."*

**Avaliação crítica.** *Ponto forte:* a fé do Segundo Guardião tem uma causa, não só o fogo. *Risco:* retratar o clérigo como vilão. *Mitigação:* ele é sincero e não sabe de nada; o horror é o que o sistema faz com as boas intenções.

---

## Resumo do lote

**Flags novas:** `wren_mirantes`, `light_code`, `wren_hope`, `godric_came`, `maren_chair`, `maren_lied_to`, `loric_letters_shared`, `loric_letters_burned`, `edran_deed`, `edran_deed_shared`, `danka_grave`, `danka_named`, `danka_stone`, `edran_known`, `widow_jar`, `edran_told_jar`, `rhys_name`, `rhys_known`, `dunstan_lied`, `dunstan_obeyed`.

**Tendência:** PE-03 Saber +1 (compartilhadas); PE-08 Laço +1; PE-03 Laço +1 (queimadas). Nenhuma passa do teto.

**NPCs secundários:** recorrentes SEC-1 a SEC-6 (a viúva do moleiro, a viúva dona do terreno, o escrivão de Eldraven, a viúva do companheiro de Edran, o menestrel, o clérigo itinerante).

**Alterações em capítulos já aprovados (a confirmar):** nenhuma muda cena fixa. Três pedem uma fala extra (Cap. IX, Cap. XIII, Cap. XIV) e duas, um ajuste de limiar (Cap. VIII: o limiar de "Parceiro" no ritual; Cap. XIII: o custo da irmã).

## Para sua aprovação

1. **PE-03 (Loric):** o destino proposto (morreu cego, há cerca de trinta e cinco anos, depois de três anos escrevendo) e a ambiguidade das cartas 4 a 7?
2. **PE-05:** a irmã **Danka** (oito anos, caiu de um muro de moinho, Campo dos Sem-Pedra, "Vesi") e o efeito de `danka_named` na cena do Cap. XIII?
3. **PE-06:** a cura ganhar três memórias e o limiar de "Parceiro" cair para 20 com duas delas?
4. **PE-07:** a opção "nome emprestado" e o urso Velho Cobre?
5. **PE-08:** a mentira de Dunstan decidir se ele vira aliado ou abandona tudo no Cap. X?
6. **PE-01, PE-02, PE-04:** os três tons (Wren, Maren e Edran) e os desfechos?
