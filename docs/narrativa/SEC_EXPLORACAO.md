# MISSÕES SECUNDÁRIAS — LOTE 6: EXPLORAÇÃO

**EX-01 a EX-11.** **Status:** **[PROPOSTA]** aguardando aprovação. Na árvore de secundárias entram como **Em desenvolvimento** até a aprovação. Valores são ocultos e são propostas. Regras gerais em `SECUNDARIAS_PLANO.md`.

**Mecânica comum das missões de exploração [PROPOSTA]:**
- O foco é **descobrir**, não vencer. Não há combate obrigatório.
- Cada lugar tem **um obstáculo de caminho** (frio, escada podre, maré baixa, falta de guia) com **duas ou três formas de passar**, e **3 descobertas**; o contador `exNN_found` guarda quantas o jogador achou.
- A **recompensa é narrativa**: um **verbete do diário** (lore do mundo, com texto próprio), uma flag de eco e, às vezes, um pequeno ganho de relacionamento. Itens e equipamento ficam para a implementação.
- **Nenhum lugar revela** a localização das cavernas do subsolo, o segredo da Igreja ou o que é "o dia certo". As cavernas continuam em aberto. A Caverna Muda segue como único acesso estabelecido.

**Ajustes ao plano:** a lore das eras segue o cânone: **Era de Ouro** (do aprisionamento de Lautrec até a Era de Prata), **Era de Prata**, **Era de Bronze** (hoje, 1252 D.E.P.). EX-06 a EX-08 são **pós-invasão** e usam o chão queimado do Sul. Quando EX-02 oferece uma lanterna, ela pode servir como alternativa em NA-16 (aguarda sua decisão, no fim do documento).

| ID | Título | Onde | Abre e fecha |
|---|---|---|---|
| EX-01 | O Observatório da Era de Ouro | Floresta de Velária | Caps. IV–IX |
| EX-02 | A Gruta das Lanternas | Charcos de Namar | Caps. VII–IX |
| EX-03 | O Cemitério de Navios | Bacia de Elaris | Caps. VII–IX |
| EX-04 | Os Marcos de Arvend | Planícies de Arvend | Caps. VII–IX |
| EX-05 | A Capela Selada | O Sul | Caps. VII–IX |
| EX-06 | A Escada de Kharven | Altos de Kharven | Caps. X–XII |
| EX-07 | O Mirante dos Mil Nomes | Trigalva | Caps. X–XII |
| EX-08 | A Rota do Sal | Eldraven | Caps. X–XII |
| EX-09 | As Raízes Expostas | Estrada do norte | Cap. XIII |
| EX-10 | A Última Torre de Sinais | Estrada Imperial | Cap. XIII |
| EX-11 | A Fonte Que Não Congela | Montanhas de Althor | Caps. XIII–XIV |

---

## EX-01 — O OBSERVATÓRIO DA ERA DE OURO

**Resumo.** Uma torre de observação anterior à Era de Prata, esquecida na floresta.

**Acesso.** Caps. IV–IX, na Floresta de Velária, a um dia da Estação. Wren (se viva) ou Dunstan conhece a trilha: *"Tem uma torre que ninguém sobe. O telhado tem uma árvore dentro."*

**Desbloqueio.** Abre no Cap. IV; fecha ao começar o Cap. X.

**Desenvolvimento.**
1. **O caminho.** A torre está coberta de hera, e a escada interna apodreceu. **Escolha:** subir pela escada (arriscado; perde algo se cair, mas acha mais); escalar por fora pela hera (seguro e lento); pedir a Dunstan que segure uma corda (Dunstan +1; a subida é segura).
2. **A sala das lentes.** Uma luneta de latão com a lente rachada e uma mesa de pedra com **doze marcas** em círculo. **Descoberta 1:** a luneta ainda aponta para o céu setentrional, e a poeira diz que alguém a usou há pouco.
3. **O mapa do céu.** Um disco entalhado mostra doze folhas, uma árvore e, ao pé de cada folha, uma marca. Uma das folhas está **riscada com um prego**. **Descoberta 2:** a Era de Ouro era um tempo de vigília; quem construiu isto contava os mundos.
4. **O diário do vigia.** Um caderno de couro, em língua antiga, que o Guardião só consegue ler com ajuda. **Descoberta 3:** a última entrada diz *"O céu parou de responder. Continuo a olhar."* **Escolha importante:**
 - **Levar o diário** a Godric ou Vesemir (Saber +1; eles o traduzem).
 - **Copiá-lo** e deixar o original no lugar.
 - **Deixá-lo como está.**

**Desfechos.** Diário levado · copiado · deixado.

**Flags.** `ex01_found` (0 a 3), `observatory_diary` (B).

**Perda.** Fecha ao começar o Cap. X (a Estação é atacada).

**Tendência.** Saber +1 (se levou ou copiou). Nenhuma no outro.

**Ecos.** Nenhum. É lore.

**Verbete do diário.** *O Observatório da Era de Ouro.*

**NPCs secundários.** Nenhum.

**Avaliação crítica.** *Ponto forte:* é a primeira aparição da Era de Ouro como lugar, e liga as doze folhas. *Risco:* o diário explicar demais. *Mitigação:* a última entrada fica no tom de dúvida.

---

## EX-02 — A GRUTA DAS LANTERNAS

**Resumo.** A origem das lanternas de Namar, numa gruta que acende sozinha.

**Acesso.** Caps. VII–IX, nos Charcos de Namar. Exige Bram ≥ 12 (ele mostra a entrada). Bram, de poucas palavras: *"As nossas lanternas vêm de lá. Não posso entrar. Você pode."*

**Desbloqueio.** Abre no Cap. VII; fecha ao começar o Cap. X.

**Desenvolvimento.**
1. **A água baixa.** A gruta fica na margem, atrás de uma cortina de junco, e a maré está baixa. **Escolha:** esperar a maré subir (seguro; perde um dia); entrar a pé, com água nos joelhos (frio e lama); pedir a Bram um barco raso (Bram +1).
2. **A luz que responde.** Lanternas de vidro soprado pendem do teto, apagadas. Quando alguém **diz um nome em voz alta** (Bram, do lado de fora, ou Nerys, se presente), uma das lanternas acende. **Descoberta 1:** a luz acende por nomes ditos *por outros*, não pelo Guardião. Ele só ouve.
3. **As paredes.** Centenas de nomes riscados nas paredes, em muitas mãos. **Descoberta 2:** a maioria vem do **Dia que Sangrou**: Namar não enterrou os mortos, só os nomeou.
4. **A lanterna sem nome.** Uma lanterna está apagada, com a etiqueta em branco: *"para quem o lago ainda não trouxe."* **Descoberta 3.** **Escolha importante:**
 - **Levar a lanterna** (Bram permite: *"Ela escolheu você"*). `gruta_lantern`.
 - **Deixá-la.** Bram sorri.
 - **Escrever um nome na etiqueta** (o jogador escolhe) e deixá-la acesa. `gruta_named`.

**Desfechos.** Levada · deixada · nomeada.

**Flags.** `ex02_found` (0 a 3), `gruta_lantern`, `gruta_named`.

**Perda.** Fecha ao começar o Cap. X.

**Tendência.** Laço +1 (nomeada). Nenhuma nos outros.

**Ecos.**
- **NA-16 (aguarda sua decisão):** `gruta_lantern` pode substituir a lanterna das Morvárias e Bram como condição de acesso a NA-16.

**Verbete do diário.** *A Gruta das Lanternas.*

**NPCs secundários.** Nenhum.

**Avaliação crítica.** *Ponto forte:* dá fundamento ao costume de Namar sem explicá-lo. *Risco:* a luz que responde parecer mágica demais. *Mitigação:* nunca responde ao Guardião, só aos outros.

---

## EX-03 — O CEMITÉRIO DE NAVIOS

**Resumo.** Embarcações encalhadas, de antes do Dia que Sangrou, num rio que encolheu.

**Acesso.** Caps. VII–IX, na Bacia de Elaris. Odo (se Odo ≥ 14) conhece: *"A margem leste tem casco de navio que ninguém tira. O rio foi embora e os navios ficaram."*

**Desbloqueio.** Abre no Cap. VII; fecha ao começar o Cap. X.

**Desenvolvimento.**
1. **O leito seco.** Dez cascos meio enterrados na lama. **Escolha:** entrar pelo meio, de bota, nos riscos de afundar (acha mais); contornar pela margem (seguro, mas longo); pedir a Odo que conduza (Odo +1).
2. **O capitão.** Num casco, uma cabine com um diário. **Descoberta 1:** *"O céu ficou vermelho. O rio recuou como quem tem medo."* É a página do **Dia que Sangrou**.
3. **As cartas.** Um baú com **doze cartas não entregues**, seladas. **Descoberta 2.** **Escolha:** entregar as que puder (Laço +1); ler uma para saber a quem; guardar para depois.
4. **O nome do barco.** Num casco de proa quebrada, um nome apagado: só restam as letras *"…QUIETA"*. **Descoberta 3.** **Escolha importante:**
 - **Entregar as cartas** às famílias que acharem. Só **uma** está viva. `ships_letters`.
 - **Levar o diário** a Godric ou a Orlan, como testemunho. `ships_diary`.
 - **Deixar tudo** no casco.

**Desfechos.** Cartas entregues · diário levado · deixado.

**Flags.** `ex03_found` (0 a 3), `ships_letters`, `ships_diary`.

**Perda.** Fecha ao começar o Cap. X.

**Tendência.** Laço +1 (cartas). Nenhuma nos outros.

**Ecos.** Nenhum.

**Verbete do diário.** *O Rio que Foi Embora.*

**NPCs secundários.** Nenhum. Uma neta (figurante, FIG-27), a única viva, recebe a carta.

**Avaliação crítica.** *Ponto forte:* o Dia que Sangrou visto por quem o viu do rio. *Risco:* a missão parecer só um baú. *Mitigação:* a carta entregue vira uma cena de dois minutos com uma pessoa.

---

## EX-04 — OS MARCOS DE ARVEND

**Resumo.** Pedras antigas acompanham as rotas migratórias e carregam anotações draconianas.

**Acesso.** Caps. VII–IX, nas Planícies de Arvend. Thalvar ≥ 6 ajuda a lê-las. Thalvar, sem olhar: *"As pedras não são nossas. Mas fomos nós que gravamos."*

**Desbloqueio.** Abre no Cap. VII; fecha ao começar o Cap. X.

**Desenvolvimento.**
1. **A linha de pedras.** Uma fileira de menires que se perde no horizonte, cada um a uma légua do próximo. **Escolha:** percorrer a linha a pé (um dia); ver do alto, de um outeiro (seguro, mas perde detalhe); seguir com Thalvar (Thalvar +1; ele lê).
2. **As marcas.** Cada pedra tem marcas de datas e traços. **Descoberta 1:** as datas começam **na Era de Prata** e seguem até hoje, uma por geração.
3. **A pedra de Kaldrun.** Uma pedra tem uma marca diferente, funda, de uma garra. **Descoberta 2:** é a marca do **Dragão Ancião**, que passou por ali durante séculos.
4. **O que os dragões vigiam.** Entre as marcas há um símbolo repetido: *olho aberto sobre raiz*. **Descoberta 3:** a rota é **dever**, não fuga, e vem de muito antes. **Escolha importante:** copiar as marcas.
 - **Para Godric**, como dado (Saber +1).
 - **Para Thalvar**, como respeito (Thalvar +2; ele agradece em silêncio).
 - **Não copiar.**

**Desfechos.** Para Godric · para Thalvar · nenhuma cópia.

**Flags.** `ex04_found` (0 a 3), `marks_godric`, `marks_thalvar`.

**Perda.** Fecha ao começar o Cap. X.

**Tendência.** Saber +1 (Godric). Nenhuma nos outros.

**Ecos.**
- **Cap. IX (o conselho da equipe):** com `marks_godric`, Godric ganha a data das rotas e diz que **os corredores são antigos**, o que reforça a ideia de que a migração tem um propósito.

**Verbete do diário.** *Os Marcos de Arvend.*

**NPCs secundários.** Nenhum.

**Avaliação crítica.** *Ponto forte:* apoia o tema "os dragões vão vigiar" antes do Cap. IX. *Risco:* o símbolo explicar demais. *Mitigação:* ele diz dever, e não o que se vigia.

---

## EX-05 — A CAPELA SELADA

**Resumo.** Uma capela do Sol abandonada tem uma cripta lacrada por dentro.

**Acesso.** Caps. VII–IX, no Sul, num vale perto de Trigalva. Nerys ou Godric (se presentes) abrem a cripta: o selo é de uma antiga seita e não cede à força.

**Desbloqueio.** Abre no Cap. VII; fecha ao começar o Cap. X.

**Desenvolvimento.**
1. **A capela.** Teto caído, altar de pedra e um sol de cobre desbotado. O mato cresceu no altar. **Escolha:** entrar pelo portão (nada acontece); pela janela quebrada (mais rápido); com Dunstan, que reza antes de entrar (Dunstan +1, se PE-08).
2. **O selo.** A porta da cripta tem um selo de cera com um sol de **três raios**. **Descoberta 1:** é o selo de uma seita **anterior à atual Igreja**, uma das três do cisma de Midgard; a que perdeu. Nerys ou Godric o abre com paciência.
3. **O mural.** Dentro, a cripta tem uma única parede pintada: **três sóis**, um ao lado do outro, e um deles **raspado com um prego**, de dentro. **Descoberta 2.** No chão, uma esteira e uma vela, de alguém que viveu ali por muito tempo.
4. **O morador.** **Descoberta 3:** um esqueleto sentado, com um caderno vazio e uma lasca de pedra. A inscrição: *"O que raspei, raspei por medo."* **Escolha importante:**
 - **Copiar o mural** e levar a Godric (Saber +1).
 - **Enterrar o morador** com respeito e fechar a cripta. `chapel_buried`.
 - **Deixar tudo como estava.**

**Desfechos.** Mural copiado · enterrado · deixado.

**Flags.** `ex05_found` (0 a 3), `chapel_copied`, `chapel_buried`.

**Perda.** Fecha ao começar o Cap. X.

**Tendência.** Saber +1 (copiado). Nenhuma nos outros.

**Ecos.** Nenhum.

**Verbete do diário.** *A Capela Selada.* Texto: o cisma dos três sóis visto por um sobrevivente.

**NPCs secundários.** Nenhum.

**Avaliação crítica.** *Ponto forte:* a Guerra dos Três Sóis vira um lugar com um morador. *Risco:* a cripta apontar a Igreja atual. *Mitigação:* o mural só mostra a seita derrotada, e a inscrição é de medo, e não de acusação.

---

## EX-06 — A ESCADA DE KHARVEN

**Resumo.** Subir os Altos de Kharven e achar os ossos de um dragão muito antigo.

**Acesso.** Caps. X–XII, nos Altos de Kharven, depois da invasão. Thalvar (se amigo) ou um pastor (figurante) contam: *"Tem ossos lá em cima. Os refugiados dormem dentro."*

**Desbloqueio.** Abre no Cap. X; fecha ao começar o Cap. XIII.

**Desenvolvimento.**
1. **A subida.** Frio, vento e degraus de pedra lascados. **Escolha:** subir pela trilha direta (cansa, mas é um dia); pela escada dos pastores (seguro, dois dias); pedir a Thalvar que mostre (Thalvar +1; ele conhece um atalho).
2. **O arco de costelas.** No topo, um esqueleto imenso. O **arco das costelas** serve de abrigo a **vinte refugiados** do Sul, que acenderam uma fogueira dentro. **Descoberta 1.** Thalvar toca um osso e diz: *"Não é o primeiro. É um dos que vigiaram antes."*
3. **A garra.** Num osso, uma marca igual à do **olho aberto sobre raiz** (EX-04, se feita). **Descoberta 2.** Os refugiados contam que o osso **está morno**.
4. **O que fazer.** **Escolha importante:**
 - **Ficar uma noite**, levar mantimentos e conversar. Laço +1. `kharven_shelter`: a caravana terá abrigo conhecido no Cap. XII.
 - **Levar os refugiados para baixo**, ao Sul. Eles aceitam metade. `kharven_led`.
 - **Pegar uma lasca de osso para Thalvar.** Thalvar +2 se ele aceitar; ele pode se ofender (Thalvar −2). `kharven_bone`.

**Desfechos.** Abrigo · refugiados descem · lasca de osso.

**Flags.** `ex06_found` (0 a 2), `kharven_shelter`, `kharven_led`, `kharven_bone`.

**Perda.** Fecha ao começar o Cap. XIII.

**Tendência.** Laço +1 (abrigo). Nenhuma nos outros.

**Ecos.**
- **Cap. XII (a Rota dos Dragões):** com `kharven_shelter`, a caravana tem um abrigo conhecido; com `kharven_bone`, Thalvar leva a lasca a Orruveth.

**Verbete do diário.** *Os Ossos de Kharven.*

**NPCs secundários.** Nenhum. FIG-28, um pastor.

**Avaliação crítica.** *Ponto forte:* o lugar é abrigo, e não só ruína. *Risco:* o esqueleto ser identificado com o primeiro dragão. *Mitigação:* Thalvar o nega.

---

## EX-07 — O MIRANTE DOS MIL NOMES

**Resumo.** Um penhasco coberto de nomes riscados por gerações, e um nome que alguém deu ao Guardião.

**Acesso.** Caps. X–XII, em Trigalva. Qualquer aldeão conhece: *"O penhasco onde a gente escreve quem não quer esquecer."*

**Desbloqueio.** Abre no Cap. X; fecha ao começar o Cap. XIII.

**Desenvolvimento.**
1. **O penhasco.** Uma parede de pedra clara, riscada de cima a baixo. **Escolha:** subir pela escada talhada (a pé, seguro); escalar a parede (arriscado, mais perto das marcas antigas); ir com um velho que mostra a parte mais velha.
2. **Os mais antigos.** Nomes da Era de Prata, quase apagados. **Descoberta 1:** o costume é **mais velho** que a Igreja atual, e que o Império.
3. **Os nomes de bichos.** Num canto baixo, letras de criança em desenhos de coruja, raposa e urso, cada um com um nome. **Descoberta 2:** é a letra de **Wren**, e ela deu nome a cada animal, como no caderno.
4. **O nome embaixo da coruja.** Sob o desenho da coruja, a mesma letra: *"Seu Guarda."* **Descoberta 3.** É o apelido que Wren dava a ele. **Escolha importante:**
 - **Deixar o nome onde está.** `ex07_wren_name` = left.
 - **Riscar ao lado o nome de Wren**, com a mesma letra. Ele assina por ela. `ex07_wren_name` = signed.
 - **Copiar o desenho** no próprio caderno (se tiver o caderno de Wren). `ex07_wren_name` = copied.

**Desfechos.** Deixado · assinado · copiado.

**Flags.** `ex07_found` (0 a 3), `ex07_wren_name` (left, signed, copied).

**Perda.** Fecha ao começar o Cap. XIII.

**Tendência.** Laço +1 (assinado ou copiado). Nenhuma no deixado.

**Ecos.**
- **Cap. XII (a fogueira dos nomes):** entre os nomes que os companheiros dão ao Guardião entra **"Seu Guarda"**, dito por Maren ou Vesemir (se presentes), que viram o penhasco. Com `ex07_wren_name` = signed, a voz é de Maren, e o jogador ouve o nome que Wren lhe deu.

**Verbete do diário.** *O Mirante dos Mil Nomes.*

**NPCs secundários.** Nenhum.

**Avaliação crítica.** *Ponto forte:* um nome que alguém lhe deu, deixado por uma menina que já morreu. *Risco:* melodrama. *Mitigação:* a cena é só uma letra, e a opção de não tocar é válida.

---

## EX-08 — A ROTA DO SAL

**Resumo.** Depósitos antigos da rota do sal, hoje usados como abrigo.

**Acesso.** Caps. X–XII, nos arredores de Eldraven. Piers (se Piers ≥ 10) conta onde ficam: *"A rota do sal tem escondidos que nem as caravanas lembram."*

**Desbloqueio.** Abre no Cap. X; fecha ao começar o Cap. XIII.

**Desenvolvimento.**
1. **O mapa de Piers.** Um desenho de seis pontos. **Escolha:** seguir todos (três dias); seguir os três mais perto (um dia); seguir só o mais fundo (mais arriscado, mais sal).
2. **Os depósitos.** Cada um é uma casinha de pedra, com sal, grãos e, em dois, cobertores. **Descoberta 1.** Um deles tem um **livro de passagem**: caravanas, datas e nomes. **Descoberta 2:** a última entrada é de **antes da invasão** e traz **o nome de uma criança** que se despediu.
3. **O abrigo.** Um depósito está **ocupado** por uma família de refugiados. **Descoberta 3.** **Escolha importante:**
 - **Dividir o sal e os mantimentos** com eles. `salt_shared`; Laço +1.
 - **Levar todos para a caravana.** `salt_caravan`.
 - **Pegar tudo para a própria caravana.** Poder +0; eles ficam sem. `salt_taken`.

**Desfechos.** Dividido · levados · tomado.

**Flags.** `ex08_found` (0 a 3), `salt_caches` (N 0 a 6), `salt_shared`, `salt_caravan`, `salt_taken`.

**Perda.** Fecha ao começar o Cap. XIII.

**Tendência.** Laço +1 (dividido ou levados). Nenhuma no tomado.

**Ecos.**
- **Cap. XII (o Caminho das Aldeias):** com `salt_caches` ≥ 3, a caravana não passa fome na travessia; com `salt_caravan`, a família se junta a ela.

**Verbete do diário.** *A Rota do Sal.*

**NPCs secundários.** Nenhum. A família é de figurantes sem código.

**Avaliação crítica.** *Ponto forte:* o mundo comercial de Eldraven aparece sem Piers. *Risco:* parecer coleta. *Mitigação:* o dilema é com a família, e não com o sal.

---

## EX-09 — AS RAÍZES EXPOSTAS

**Resumo.** Raízes de Yggdrasil afloram da neve, mornas ao toque.

**Acesso.** Cap. XIII, só na **Rota dos Dragões** ou no **Caminho das Aldeias**. Orruveth (na primeira) ou Bram (na segunda) apontam: *"Aquelas não são pedras."*

**Desbloqueio.** Abre no Cap. XIII; fecha ao começar o Cap. XIV (só na Rota dos Dragões ou no Caminho das Aldeias).

**Desenvolvimento.**
1. **A neve.** Uma crista de neve cede sob os pés. **Escolha:** contornar pelo vale (seguro, mais frio); atravessar pela crista (rápido, arriscado); pedir a Thalvar ou a Orruveth que guie (relação +1).
2. **As raízes.** Troncos grossos como cavalos saem da neve, **quentes**. **Descoberta 1.** Flores de gelo crescem ao redor, e os animais pequenos dormem encostados.
3. **O silêncio.** Aqui a **Chamada não alcança**. **Descoberta 2:** os que a ouviam dormem sem sonhos, por uma noite. Orruveth (se presente): *"Foi daqui que o primeiro vigia segurou o selo."*
4. **O que fazer.** **Descoberta 3:** uma raiz tem um corte velho, de lâmina de ferro, que se refez. **Escolha importante:**
 - **Descansar uma noite** em cima das raízes. A caravana recupera as forças. `roots_rest`.
 - **Cortar uma amostra** para Godric. Saber +1; Orruveth −2 se presente. `roots_sample`.
 - **Passar sem parar.** Nada acontece.

**Desfechos.** Descanso · amostra · passagem.

**Flags.** `ex09_found` (0 a 3), `roots_rest`, `roots_sample`.

**Perda.** Fecha ao começar o Cap. XIV.

**Tendência.** Saber +1 (amostra, só Rota A). Nenhuma nos outros.

**Ecos.**
- **Cap. XIII (a subida):** com `roots_rest`, a caravana chega ao Anel com a **mente descansada** (os que ouviam a Chamada dormiram). Com `roots_sample`, Orruveth se ofende.

**Verbete do diário.** *As Raízes Expostas.*

**NPCs secundários.** Nenhum.

**Avaliação crítica.** *Ponto forte:* é Yggdrasil como lugar, e dá um descanso antes do clímax. *Risco:* o silêncio das raízes parecer solução para a Chamada. *Mitigação:* funciona só ali e só por uma noite.

---

## EX-10 — A ÚLTIMA TORRE DE SINAIS

**Resumo.** A torre final da cadeia de sinais que começava em Reth.

**Acesso.** Cap. XIII, só na **Estrada Imperial**, no começo da subida. Cassian (se a coluna o acompanha) a chama de *"posto da Grande Caça"*.

**Desbloqueio.** Abre no Cap. XIII; fecha ao começar o Cap. XIV (só na Estrada Imperial).

**Desenvolvimento.**
1. **A torre.** Uma torre de pedra, com um farol apagado. **Escolha:** subir direto (a escada gela); rodear a torre e entrar pelo porão; pedir a um soldado da coluna.
2. **O sinaleiro.** **FIG-29**, um sinaleiro imperial de uns trinta anos, vivo, de mãos azuis: *"Eu mandei o aviso. Ninguém respondeu."* **Descoberta 1:** ele era o último da cadeia, e o aviso de Reth passou por ele.
3. **O livro de sinais.** O registro das últimas mensagens, a última de Reth: *"Cruzaram. Não são tropas de fronteira. Trazem clérigos."* **Descoberta 2.** A resposta que veio de Valdren foi uma só linha, ilegível. **Descoberta 3:** o aviso chegou **tarde demais**; o Norte não respondeu.
4. **O que fazer com o sinaleiro e o livro.** **Escolha importante:**
 - **Dizer que não foi culpa dele** e levá-lo à coluna. FIG-29 +2; Laço +1. `tower_kept`.
 - **Levar o livro ao Norte** (a Cassian), como prova. Poder +1. `tower_north`.
 - **Levar o livro ao Sul**, a Alaric ou a Brenna, como prova da guerra. Laço +1. `tower_south`.
 - **Deixar tudo.**

**Desfechos.** Sinaleiro salvo · livro ao Norte · livro ao Sul · deixado.

**Flags.** `ex10_found` (0 a 3), `tower_kept`, `tower_north`, `tower_south`.

**Perda.** Fecha ao começar o Cap. XIV.

**Tendência.** Poder +1 (Norte) **ou** Laço +1 (resto), no máximo um.

**Ecos.**
- **Cap. XIII (a subida):** o Guardião lê o último sinal de Reth; *"O Norte não responde"* ganha a frase do sinaleiro.

**Verbete do diário.** *O Último Sinal de Reth.*

**NPCs secundários.** FIG-29, o sinaleiro.

**Avaliação crítica.** *Ponto forte:* fecha o título do Cap. IX, *O Norte Não Responde*, com a voz de quem mandou o aviso. *Risco:* parecer prova contra o Império. *Mitigação:* a carta termina ilegível, e quem leva a prova decide.

---

## EX-11 — A FONTE QUE NÃO CONGELA

**Resumo.** Uma nascente que corre mesmo no frio absoluto, um descanso antes do Anel.

**Acesso.** Caps. XIII–XIV, nas Montanhas de Althor, a um dia do Anel. Vesemir (se vivo) ou um guia: *"Há uma água que não congela. Os vigias a evitam."* Fecha **antes do Anel**.

**Desbloqueio.** Abre no Cap. XIII; fecha ao começar o Cap. XV (fecha antes do Anel).

**Desenvolvimento.**
1. **A trilha.** Gelo e pedra nua. **Escolha:** seguir o vapor, que sobe entre as pedras; seguir o som da água; pedir a um vigia que mostre (se há um na caravana).
2. **A nascente.** Uma bacia de pedra, com água clara e quente. Nenhum gelo, nenhum vento. **Descoberta 1:** é o único lugar das montanhas onde **o zumbido da Chamada cessa**.
3. **A noite.** A caravana dorme à beira da bacia. **Descoberta 2:** cada um sonha com o nome que o chamou de volta. O Guardião ouve, em sonho, as vozes que lhe deram um nome (Edran, Lysenne, Nerys, Thalvar, Wren), uma de cada vez.
4. **A manhã.** **Descoberta 3:** um nome novo está riscado na pedra da bacia, sem assinatura. **Escolha importante:**
 - **Dormir ao lado da nascente.** `fount_rested`. O grupo acorda firme.
 - **Beber da água** e seguir. Fica acordado, mas o sono o alcança no Anel. `fount_drunk`.
 - **Passar sem parar**, com pressa. Nada muda.

**Desfechos.** Descansado · bebeu · passou.

**Flags.** `ex11_found` (0 a 3), `fount_rested`, `fount_drunk`.

**Perda.** Fecha ao começar o Cap. XIV (antes do Anel).

**Tendência.** Laço +1 (dormir ao lado). Nenhuma nos outros.

**Ecos.**
- **Cap. XIV (os nomes que o chamam):** com `fount_rested`, quem dormiu responde com mais firmeza à criatura. O sonho dos nomes ressoa na cena.

**Verbete do diário.** *A Fonte Que Não Congela.*

**NPCs secundários.** Nenhum.

**Avaliação crítica.** *Ponto forte:* a última noite tranquila da campanha. *Risco:* parecer um buff. *Mitigação:* a vantagem é emocional (os nomes), e não numérica.

---

## Resumo do lote

**Flags novas:** `ex01_found` a `ex11_found`, `observatory_diary`, `gruta_lantern`, `gruta_named`, `ships_letters`, `ships_diary`, `marks_godric`, `marks_thalvar`, `chapel_copied`, `chapel_buried`, `kharven_shelter`, `kharven_led`, `kharven_bone`, `ex07_wren_name`, `salt_caches`, `salt_shared`, `salt_caravan`, `salt_taken`, `roots_rest`, `roots_sample`, `tower_kept`, `tower_north`, `tower_south`, `fount_rested`, `fount_drunk`.

**Tendência:** cada missão soma no máximo +1. Saber: EX-01, EX-04, EX-05, EX-09; Laço: EX-02, EX-03, EX-06, EX-07, EX-08, EX-10, EX-11; Poder: EX-10. O limite de +3 por contador vale.

**Verbetes do diário:** 11 verbetes de lore, um por lugar.

**NPCs:** figurantes **FIG-27 a FIG-29**. Nenhum SEC novo (os recorrentes ficam em 24 de 25).

**Alterações em capítulos já aprovados (a confirmar):** nenhuma cena fixa. Ecos nos Caps. IX, XII, XIII e XIV. A fogueira dos nomes do Cap. XII ganha o nome *"Seu Guarda"* (EX-07).

## Para sua aprovação

1. **A mecânica comum** (um obstáculo de caminho, 3 descobertas, verbete do diário, nada revelado sobre o subsolo)?
2. **EX-01, EX-03 e EX-05:** a lore da Era de Ouro, do Dia que Sangrou e do cisma dos três sóis?
3. **EX-02 e NA-16:** a lanterna da gruta poder servir de alternativa em NA-16 (que hoje exige Bram ou a lanterna das Morvárias)?
4. **EX-04 e EX-06:** o símbolo *olho aberto sobre raiz* para o dever dos dragões?
5. **EX-07:** o nome *"Seu Guarda"* riscado por Wren e o eco na fogueira do Cap. XII?
6. **EX-08, EX-09 e EX-11:** os abrigos e descansos antes do Anel?
7. **EX-10:** o último sinal de Reth e a escolha do que fazer com o livro?
