# Vinte e Cinco Invernos — bíblia da série

Série de vídeos curtos (vertical, 60 a 90 s por episódio) sobre o inverno de **1227 D.E.P.**, 25 anos antes da campanha do
Modo História. Escrita pelo Claude em 21/12/2026. **Tudo o que é novo aqui é proposta, a confirmar pelo Yuri.** Esta é a
entrega 1 (bíblia e arcos); o roteiro do piloto, o render e o resto da série vêm depois, cada um com aprovação.

Decisões do Yuri para esta série (21/12/2026): nome **Vinte e Cinco Invernos**; número de episódios **em aberto, um de
cada vez**; episódios de **60 a 90 s**, como o piloto; locução com **voz do ElevenLabs** (só voz e transcrição; vídeo
gerado no ElevenLabs continua proibido).

**Marcas usadas em cada fato:**

| Marca | Quer dizer |
|---|---|
| **[ESTABELECIDO]** | Já está no cânone, nas fichas aprovadas ou nas cenas aprovadas do jogo. A fonte vem entre parênteses. |
| **[DERIVADO]** | Conta feita a partir de algo estabelecido (por exemplo, idade em 1252 menos 25). Não cria fato novo, mas herda a incerteza do "cerca de" das fichas. |
| **[PROPOSTA]** | Criado para a série. Não vale como cânone até o Yuri aprovar. |

Fontes lidas: `docs/narrativa/CANONE.md`, `ELENCO.md`, `FICHAS.md`, `FICHAS_PARTE2.md`, `FICHAS_PARTE3.md`,
`REVISAO_CANONE.md`, `SEC_*.md`, `docs/implementacao/PLANO_DA_LORE.md`, `docs/MODO_HISTORIA.md`,
`src/rules/historia/mundo.ts`, `npcs.ts` e `secundarias/pe06.ts`; a fórmula em `docs/VIDEOS_VIRAIS_RPG.md`; as skills
`/low-poly` e `/ps2` do `claude-animation-skills`. O `SEGREDOS_DO_AUTOR.md` **não foi lido nem usado**: nada da série
toca o segredo da Igreja, e a Igreja nem aparece nos primeiros arcos.

---

## 1. A premissa em uma frase

> **Daqui a 25 invernos, um guardião vai mandar metade da paga para uma viúva, todo mês. Esta é a história do inverno
> que começou essa dívida.**

A série conta a "noite no norte" que o jogo só menciona de passagem: o rapaz que Edran Valtor carregou por onze
quilômetros na neve, a quem disse a verdade ("Você não passa da ponte") e com quem ficou até o fim. O público conhece o
fim desde o primeiro segundo. A tensão está em **como** se chega lá, **quem mais** volta para casa e **o que** Edran
carrega pelo resto da vida.

### Por que essa história

O jogo já tem as três pontas soltas, e nenhuma delas foi explicada:

1. **A viúva e a jarra.** Hedda Lark mora em Salgueira. "O marido dela marchou com Edran no norte, há muitos anos, e não
   voltou." Edran manda metade da paga "todo mês, desde aquele inverno", e ela guarda tudo numa jarra para o terreno dele.
   **[ESTABELECIDO]** (PE-06, `SEC_PERSONAGEM_1.md`, aprovado; texto da cena em `secundarias/pe06.ts`, lote S4 aprovado).
2. **A noite no norte.** Dunstan conta: "Uma noite, no norte. Um rapaz ferido, a perna aberta. Edran carregou ele nas
   costas por onze quilômetros, na neve. [...] E Edran disse a verdade: 'Você não passa da ponte.' E sentou com ele até
   o fim." **[ESTABELECIDO]** (PE-06, mesma cena).
3. **A guerra que o rei evitou.** Brenna Rathmore "perdeu soldados numa guerra que o rei evitou", e Dunstan "serviu sob
   Brenna". **[ESTABELECIDO]** (fichas de Brenna e Dunstan, aprovadas em 29/11/2026).

A série junta as três: **o rapaz da ponte é o marido de Hedda**, e ele morre numa escaramuça de fronteira que aconteceu
enquanto, em Eldervar, o rei negociava a paz. **[PROPOSTA]** O jogo não diz que o rapaz e o marido são a mesma pessoa,
mas nada o contradiz: Hedda fala de "aquele inverno" e de "no norte", e Dunstan também.

O título também vem do jogo: a jarra é "desde aquele inverno". Vinte e cinco invernos depois, o jogador chega a
Salgueira e encontra a jarra cheia.

---

## 2. Regras da série

### 2.1 Pontos fixos e votos

A série usa a mesma regra do Modo História: **pontos fixos que não mudam, e escolhas que mudam o caminho até eles**
(`CANONE.md` 9.1, "convergência com cicatriz"). Isso deixa a votação honesta: o público decide de verdade, e o cânone não
quebra.

**Pontos fixos da série (o voto não muda):**

| # | Ponto fixo | Marca |
|---|---|---|
| F1 | Edran, Dunstan e Brenna voltam vivos (estão vivos em 1252) | **[ESTABELECIDO]** |
| F2 | Brenna perde soldados numa luta de fronteira que o rei evita que vire guerra | **[ESTABELECIDO]** (a luta), **[PROPOSTA]** (que é em 1227) |
| F3 | Jory Lark, o marido de Hedda, é ferido na perna; Edran o carrega 11 km na neve, diz "Você não passa da ponte" e fica com ele até o fim | **[ESTABELECIDO]** (a noite, os 11 km, a frase), **[PROPOSTA]** (que é Jory) |
| F4 | Edran passa a mandar metade da paga para Hedda | **[ESTABELECIDO]** |
| F5 | Konrad Vorsk sobrevive (é o Marechal em 1252) | **[ESTABELECIDO]** |
| F6 | O Sul e o Império não entram em guerra aberta em 1227 | **[DERIVADO]** (a guerra foi evitada; a invasão só vem em 1252) |

**O que o voto muda [PROPOSTA]:** a ordem dos acontecimentos; quem dos personagens novos (Mags e Cobb, seção 4.3) volta
para casa; o que Edran promete e a quem; o que Konrad deve ao Sul; o que Hedda fica sabendo; pequenos objetos que podem
reaparecer depois (o cachecol, o caderno de sinais, a moeda). Cada episódio mostra o resultado do voto anterior (prova
social: "62% de vocês escolheram queimar a paliçada").

**Regra de honestidade:** nunca oferecer no voto uma opção que o cânone impede (salvar Jory, matar Konrad). Se o público
pedir o impossível nos comentários, a resposta do episódio seguinte é uma fala do próprio Edran: "Tem coisa que não se
escolhe. Se escolhe o resto."

### 2.2 Regras do mundo com números [PROPOSTA]

Cada episódio repete uma regra curta com número, como na fórmula:

- **12 guardiões** seguram o **Posto de Vigia de Reth** por **40 dias**, até a paz ser assinada em Eldervar.
- **A fumaça sobe duas vezes por dia**, ao amanhecer e ao pôr do sol. **Um dia inteiro sem fumaça** e Eldervar entende
  que Reth caiu. A fumaça de Reth abre a cadeia de sinais do Sul. **[ESTABELECIDO]**: a cadeia de sinais começava em Reth
  (EX-10) e, em 1252, "enquanto a fumaça subir, está tudo bem" (ponto *Estrada de Reth*, `mundo.ts`).
- **De Reth à Ponte do Vau Frio são 11 km**; logo depois da ponte fica Trigalva, onde há curandeiro.
- **Ninguém atravessa os marcos da fronteira.** Atravessar é dar ao Império o pretexto que ele precisa.

### 2.3 Tom

- **Dark fantasy contido.** Frio, fome, fumaça, honra, e uma ternura teimosa entre os guardiões. O horror vem do que
  falta (lenha, notícia, tempo), não de monstros.
- **Violência sugerida, sem gore.** A ferida de Jory nunca aparece; aparece a neve escura e o cachecol.
- **Ninguém é vilão.** Konrad é honrado; os soldados do outro lado também passam frio. O antagonista é o atraso: a paz é
  assinada, mas a notícia não chega a tempo.
- **Humor seco do Edran jovem**, que ainda não é amargo: o humor é o que sobra do Edran de 45 anos.
- **Sem sobrenatural nos primeiros arcos.** Nada de parasita, Chamada, dragão demoníaco ou Igreja secreta: isso é de
  1252. No máximo, a silhueta de um dragão ancestral passando alta no céu (os dragões já vigiavam há séculos, EX-04),
  sem explicação.

---

## 3. Linha do tempo de 1227

O cânone não registra eventos de 1227. **Tudo nesta seção é [PROPOSTA]**, exceto o que está marcado.

| Quando | O que acontece |
|---|---|
| Fim do outono de 1226 | Patrulhas do Império e do Sul se esbarram nos Marcos de Arvend. Duas mortes de cada lado. O rei Alaric chama o Império para negociar em Eldervar em vez de responder com tropas. (Alaric "impediu que conflitos virassem guerra generalizada" **[ESTABELECIDO]**, ficha.) |
| Primeiro mês do inverno | Brenna Rathmore, capitã, sobe a Reth com 12 guardiões para manter a fumaça e mostrar que o Sul não abandonou a fronteira. Jory Lark se casa com Hedda em Salgueira 9 dias antes de partir. |
| Dias 1 a 30 em Reth | Neve, vigia, fumaça duas vezes por dia. Do outro lado dos marcos, acampa uma companhia imperial do capitão Konrad Vorsk. Os dois lados se observam e não atiram. |
| Dia 31 | **Começa o piloto.** A lenha vai acabar em 2 dias; faltam 9. |
| Dias 31 a 40 | A crise da lenha, o contato com Konrad, um mensageiro que não chega. |
| Dia 34 (em Eldervar) | Alaric assina a paz: uma concessão que "deixa uma dívida" (ficha de Alaric **[ESTABELECIDO]**: "cada uma deixou uma dívida"). Proposta da concessão: o Sul aceita recuar a linha dos marcos uma légua para o sul em Arvend. |
| Dia 38 | A notícia não chegou a Reth. Uma patrulha imperial que também não sabe da paz cruza os marcos atrás de lenha. Escaramuça na neve. Brenna perde soldados. Jory é ferido na perna. |
| Noite do dia 38 | Os 11 km. "Você não passa da ponte." Jory morre antes da Ponte do Vau Frio. |
| Dia 39 | O mensageiro chega com a notícia da paz, assinada 5 dias antes. |
| Dia 40 e depois | Retorno a Salgueira. Edran entrega o cachecol a Hedda. Primeiro pagamento. |
| Vinte e cinco invernos depois | 1252 D.E.P. Um forasteiro sem nome chega à Estação de Velária. **[ESTABELECIDO]** (o Guardião, Cap. I). |

**Datas fixas que a série respeita:** o Dia em que Vhaldoria Sangrou foi por volta de 1192, 35 anos antes da série
**[ESTABELECIDO]**; a campanha é em 1252 **[ESTABELECIDO]**; Loric Hawkins morreu cerca de 35 anos antes de 1252, ou
seja, 10 anos antes da série **[ESTABELECIDO]** (PE-03); Danka, a irmã de Vesemir, já morreu em 1227 **[DERIVADO]**
(Vesemir tinha cerca de 20 anos e a perdeu quando criança).

---

## 4. Elenco de 1227

As idades de 1252 vêm das fichas ("cerca de"); as de 1227 são essas menos 25 **[DERIVADO]**.

### 4.1 O personagem fixo

**Edran Valtor, cerca de 20 anos.** **[DERIVADO]** (cerca de 45 em 1252). Rastreador no segundo inverno de guardião, o
mais novo do posto. Ri fácil e fala demais; ainda não é o homem que "diz não se importar". **Dunstan o chama de
"Novato"** **[PROPOSTA]**, o mesmo nome que Edran dará ao Guardião em 1252 **[ESTABELECIDO]** (Cap. V). O que ele tem em
jogo: **prometeu a Hedda trazer Jory de volta** **[PROPOSTA]**. A série mostra a origem dos limites que a ficha dele já
tem: "não deixa ninguém vivo para trás; não mente a quem está morrendo" **[ESTABELECIDO]** (ficha, aprovada) e o medo de
"criar laços e ter de enterrar as pessoas" **[ESTABELECIDO]**.

### 4.2 Personagens que já existem, mais jovens

| Personagem | Em 1227 | Papel na série | Marca |
|---|---|---|---|
| **Dunstan Stroud** | ~25 anos | Guardião sob Brenna; reza todas as manhãs para um disco de sol de cobre. É quem, em 1252, conta a noite da ponte | Idade **[DERIVADO]**; serviu sob Brenna e a fé sincera **[ESTABELECIDO]**; o disco pequeno que leva ao posto **[PROPOSTA]** (o disco de cobre do santuário é **[ESTABELECIDO]**, PE-08) |
| **Brenna Rathmore** | ~30 anos | A capitã do posto. Realista, leal ao rei e frustrada com ele; nunca abandona civis | Idade **[DERIVADO]**; perdeu soldados numa guerra que o rei evitou **[ESTABELECIDO]**; a patente de capitã em 1227 **[PROPOSTA]** |
| **Konrad Vorsk** | ~30 anos | O capitão imperial do outro lado dos marcos. Homem de honra; não mata prisioneiros | Idade **[DERIVADO]**; honra e prisioneiros **[ESTABELECIDO]** (ficha); a presença em 1227 **[PROPOSTA]** |
| **Hedda Lark** | ~20 anos | Casada há 9 dias quando Jory parte. Tricota o cachecol vermelho | Existência e nome **[ESTABELECIDO]** (PE-06); idade e cachecol **[PROPOSTA]** |
| **Alaric Veyrond** | rei, meia-idade | Fora de cena quase sempre: aparece por carta e no episódio da assinatura | O rei que evita guerras com concessões **[ESTABELECIDO]**; idade **[PROPOSTA]** |

Participações possíveis, só se um episódio pedir e o Yuri aprovar **[PROPOSTA]**: Godric Hawkins (~25), já obcecado
desde a morte do pai, passando por Trigalva; Bram Ostrel (~35), em Namar; Orlan Mereth (~55). Ficam de fora: Lysenne,
Ilaria e Wren (ainda não nasceram), e toda a Igreja.

### 4.3 Personagens novos (poucos) [PROPOSTA]

| Personagem | Quem é | Por que existe |
|---|---|---|
| **Jory Lark** | ~19 anos, de Salgueira, recém-casado com Hedda. Faz piada de tudo, assobia mal, quer "uma casa com janela para o trigo". Usa o cachecol vermelho de Hedda | O rapaz da ponte. O espectador precisa conhecê-lo e gostar dele antes de perdê-lo (a mesma regra que o jogo usa para Wren: pelo menos três cenas antes da perda, `ELENCO.md` 3.2) |
| **Mags Tully** | ~40 anos, arqueira e cozinheira do posto, sarcástica. Conta a lenha em voz alta todo dia | A voz dos números ("lenha para 2 dias"). O voto pode decidir se ela volta |
| **Cobb Harrow** | ~55 anos, sinaleiro, quase surdo, cuida da fumaça há 30 invernos e do caderno de sinais | O guardião da regra da fumaça. O voto pode decidir se ele volta |

Um lugar novo **[PROPOSTA]**: a **Ponte do Vau Frio**, uma ponte de tábuas sobre o Riacho Frio, a 11 km ao sul de Reth,
na estrada para Trigalva. Uma ideia **[PROPOSTA] opcional, depende do Yuri**: Jory sonhava com uma casa perto de
Trigalva, e é por isso que Edran, 25 anos depois, quer um terreno justamente ali (o terreno perto de Trigalva é
**[ESTABELECIDO]**, ficha de Edran). Isso daria à jarra de Hedda um segundo sentido. Como mexe na motivação de um
personagem principal, só entra com aprovação.

---

## 5. Locais (o mesmo kit em todos os episódios)

| Local | Uso na série | Marca e ponte com o jogo |
|---|---|---|
| **Posto de Vigia de Reth** | Cenário principal: torre de pedra baixa, paliçada de troncos, fogueira de sinal no alto, nas Planícies de Arvend | **[ESTABELECIDO]** como posto da fronteira (Cap. IX, EX-10). O jogador vê a fumaça de Reth da *Estrada de Reth* |
| **Marcos de Arvend** | A linha de menires da fronteira, uma légua entre cada um | **[ESTABELECIDO]** (EX-04). O uso como fronteira em 1227 é **[PROPOSTA]** |
| **Planícies de Arvend** no inverno | A neve sobre o trigo cortado; a estrada para o sul | **[ESTABELECIDO]** (localidade do Modo História, Caps. VIII–XII) |
| **Ponte do Vau Frio** | O fim dos 11 km | **[PROPOSTA]**, lugar novo |
| **Trigalva** | As luzes que Edran vê da ponte | **[ESTABELECIDO]** (localidade do jogo; o terreno de Edran) |
| **Salgueira** | A partida (piloto, em lembrança) e o retorno | **[ESTABELECIDO]**; a *Casa da viúva* é um ponto da localidade no jogo |
| **Eldervar, o Salão das Coroas** | A assinatura da paz, em um episódio só | **[ESTABELECIDO]** (o Salão e a mesa redonda de pedra existem no jogo) |

---

## 6. Arcos e episódios

Como o número de episódios é aberto e cada voto pode reordenar a história, a lista é uma **direção**, não uma grade
fechada. Cada arco termina num ponto fixo. A série termina onde o jogo começa.

### Arco 1 — Quarenta Dias (Reth, dias 31 a 37) [PROPOSTA]

A crise da lenha e o vizinho do outro lado. Pergunta do arco: *o posto aguenta até a paz?*

| Ep. | Título provisório | Gancho de abertura | Ponte com o jogo | Curiosidade real |
|---|---|---|---|---|
| 1 (piloto) | **A Dívida** | "Daqui a 25 invernos, ele vai mandar metade da paga para uma viúva. Todo mês." | Hedda Lark e a casa da viúva em Salgueira; Edran Valtor | Neve fresca engole o som (por isso o mundo fica mudo depois da nevasca) |
| 2 | A Fumaça | Mostra a opção vencedora do ep. 1 | O Posto de Reth e a fumaça vista da *Estrada de Reth* | No nosso mundo, em 1588, uma cadeia de fogueiras atravessou a Inglaterra avisando da Armada |
| 3 | O Outro Lado | "Do outro lado dos marcos, alguém também precisa que a fumaça suba." | Konrad Vorsk, o Marechal dos Caps. X e XI | Ferraduras com cravos para gelo (e Wren, em 1252, lê rastros de cavalos ferrados de Valdren, Cap. VIII) |
| 4 | Os Marcos | Konrad atravessa um marco, sozinho e desarmado | Os Marcos de Arvend (EX-04) | Gelo de 10 cm aguenta uma pessoa a pé; abaixo de 5 cm, ninguém deve pisar |
| 5 | A Carta do Rei | A carta de Alaric chega: "segurem a fumaça, a paz está perto" | Alaric Veyrond e o Salão das Coroas | O corpo corta o sangue dos dedos para salvar o tronco: é por isso que o frio começa pelas mãos |

### Arco 2 — A Paz Atrasada (dias 34 a 38) [PROPOSTA]

A paz é assinada em Eldervar e a notícia não sobe a estrada. Pergunta do arco: *quem chega primeiro, a notícia ou o
inimigo?* Episódios previstos: a assinatura em Eldervar (o único fora de Reth); o mensageiro que se perde na nevasca;
a patrulha imperial que também não sabe da paz; a escaramuça na neve (episódio no estilo PS2). Termina no **ponto
fixo F3**: Jory é ferido.

### Arco 3 — Onze Quilômetros (noite do dia 38) [PROPOSTA]

A caminhada, contada quilômetro a quilômetro (o número na tela desce de 11 até a ponte). Pergunta do arco: *o que Edran
diz quando Jory perguntar se vai viver?* O público sabe a resposta; o arco é sobre quanto custa dizê-la. Os votos
decidem o que acontece no caminho (parar ou seguir, o que Jory pede, o que Edran promete) e quem vai junto (Dunstan, que
em 1252 conta a história, precisa estar perto). Termina na frase "Você não passa da ponte" e em Edran sentado na neve.

### Arco 4 — Desde Aquele Inverno (o retorno) [PROPOSTA]

O mensageiro com a paz assinada 5 dias antes; o caminho de volta; a porta de Hedda em Salgueira; o cachecol; a primeira
moeda. O último episódio salta 25 invernos: a jarra cheia na casa da viúva, e um forasteiro sem nome chegando à Estação
de Velária. É o convite final: "a história continua no jogo".

---

## 7. Fórmula de cada episódio

Segue a fórmula de `VIDEOS_VIRAIS_RPG.md` (seção 1) e o roteiro-modelo (seção 2.4), comprimidos para 60 a 90 s:

| Tempo (piloto de ~75 s) | O que acontece |
|---|---|
| 0 a 3 s | Afirmação que cria dúvida, no meio da ação. Sem logo e sem "no episódio anterior". |
| 3 a 15 s | Quem é Edran, o que ele tem em jogo e a regra com número. Nos episódios seguintes, o resultado do voto (com a porcentagem) entra aqui. |
| 15 a 50 s | Três viradas, cada uma com um número. Uma delas traz a curiosidade real. |
| 50 a 60 s | A grande virada (tomada no estilo PS2). |
| 60 a 75 s | O final obrigatório: o dilema de Edran; "O que fazemos no próximo vídeo?" com as opções A e B; "Jogue agora em realmsofnocthera.com" e a ponte com o jogo. |

Recursos usados com honestidade: **lacuna de curiosidade** na abertura; **efeito Zeigarnik** no dilema aberto;
**aversão à perda** concreta (a lenha, o abrigo, a vida de Mags e Cobb); **efeito de investimento** no voto; **prova
social** com o resultado real do voto anterior (nunca inventado); **primazia e recência** (a frase mais forte abre, o
dilema fecha). Proibido: escassez falsa ("só hoje"), prometer no vídeo algo que o jogo não tem (por exemplo, jogar com o
Edran jovem: o Modo História é em 1252).

### Legenda do post [PROPOSTA]

"Vinte e Cinco Invernos, ep. N" + 3 a 5 frases com números + a pergunta do voto + "Jogue agora em realmsofnocthera.com".
Hashtags fixas a definir com o Yuri (sugestão: #vinteecincoinvernos #rpg #darkfantasy #lowpoly #realmsofnocthera).
Seguindo o estudo de caso, a **conta da série pode ser separada da conta de divulgação** do jogo (decisão do Yuri).

---

## 8. Estilo visual

### 8.1 Low poly (cerca de 80% das tomadas)

Com a skill `/low-poly` e um template próprio da série (o original é a plataforma de trem; o template novo troca os
modelos e mantém o estilo):

- Render em **360×640**, ampliado 3× sem suavizar até 1080×1920; vértices levemente tremidos no shader; cores com
  dithering.
- Texturas de 16 a 64 px desenhadas em código (madeira da paliçada, pedra da torre, lã do cachecol, neve), filtro
  nearest. Modelos só de caixas, cones e cilindros.
- Lente grande-angular, câmera perto do sujeito, luz plana e quente perto do fogo.
- **Paleta por cena (3 a 5 cores + 1 destaque):** neve azul-acinzentada `#9fb0c4`, sombra fria `#2b3a52`, pedra
  `#5d5a63`, madeira `#6b4a32`, fogo `#f2a23a`; **destaque: o vermelho-brasa do cachecol de Jory `#c8342b`**. O
  vermelho só aparece no cachecol e no fogo, para o olho achar Jory em qualquer tomada.
- Neblina em todas as tomadas externas. Tocha quente contra a noite fria.
- **Legenda:** amarela pequena com contorno preto fino, a cerca de 2/3 da altura (y ≈ 1270 px), minúsculas, sem ponto
  final, dentro da área segura (o quadro vermelho da folha de contato: de 220 a 1500 px na vertical, 100 px de margem).
  Na cadência da fala: 2 a 4 palavras por cartão, a palavra-chave em branco (o amarelo é a cor base da legenda do
  estilo).
- Uma ideia por tomada, de 3 a 5 s.

**Kit de personagens (silhueta e cor, iguais em todos os episódios):**

| Personagem | Silhueta | Cores |
|---|---|---|
| Edran | Magro, capuz pontudo, arco curto nas costas | Capa verde-musgo `#4f6b45`, calça marrom |
| Jory | Mais baixo, sem capuz, cabelo claro, **cachecol vermelho** comprido | Gibão bege `#b8a27a`, cachecol `#c8342b` |
| Dunstan | O maior, ombros largos, disco de cobre no peito | Capa marrom-escura, disco `#c27a3a` |
| Brenna | Elmo com crista curta, lança | Cota cinza, capa azul-escura do Sul `#2f4a7a` |
| Mags | Avental sobre a cota, arco longo | Cinza e ocre |
| Cobb | Curvado, gorro de lã, caderno de sinais | Marrom-claro |
| Konrad e os imperiais | Capas pretas longas, elmos fechados, estandarte cinza | Preto `#1d1d22` e cinza `#7a7d85` |

**Kit de cenários:** a torre de Reth com a fogueira de sinal; a paliçada; o interior do posto (mesa, beliches, a pilha
de lenha que diminui de episódio em episódio); os marcos na neve; a estrada branca com a fileira de postes; a Ponte do
Vau Frio; a porta de Hedda.

### 8.2 PS2 (cerca de 20%: viradas, lutas, momentos de lenda)

Com a skill `/ps2` e um template próprio (o original é uma perseguição de carro; o novo usa o mesmo kit de luz, chão
molhado, fantasma e entrelaçamento):

- 3D suave e de baixa resolução, não pixelado: texturas pintadas e borradas, luz em manchas, neblina espessa, linhas
  de entrelaçamento, rastro fantasma no movimento rápido.
- Câmera baixa e próxima, com algo brilhante no chão molhado: a fogueira de sinal refletida no gelo derretido, a tocha
  na neve molhada.
- **HUD de época, com título e fonte próprios:** título dourado grande em serifada (Newsreader, do kit; licença OFL),
  linha pequena embaixo, prompt de botão. Exemplo do piloto: título **"DIA 31"**, linha **"posto de reth · faltam 9
  dias"**, prompt **"○ manter a fumaça"**. Nada de nome, fonte, logo ou interface de jogo real.
- Regra técnica da skill: toda posição vem de `t`, sem acumuladores nem `rnd()` na pose.

### 8.3 Dos dois

Violência sugerida, sem gore. Nada de marcas, logos, títulos ou personagens de jogos reais. Saída **1080×1920, 30 fps,
sem som** (a locução e a mixagem são feitas à parte). Toda entrega vem com a **folha de contato** da skill (o quadro
vermelho é a área segura), que serve de print para o Yuri aprovar.

---

## 9. Produção

### 9.1 Locução [PROPOSTA]

Voz de narrador grave e cansada, em português do Brasil, gerada no ElevenLabs. Proposta: **a voz é o Edran de 45 anos
contando a própria história** (o "eu" da narração dá o tom de lembrança e liga a série ao jogo). Alternativa: um
narrador neutro. A voz é escolhida na entrega 2, com uma amostra. As legendas saem da transcrição do áudio com tempos
por palavra (2 a 4 palavras por cartão).

### 9.2 Tempo de render

Medição real neste ambiente (21/12/2026, 4 núcleos, WebGL por software no Chrome sem tela): a cena padrão do
`/low-poly`, com 4,8 s, levou **1 min 58 s** para renderizar (cerca de **25 s de render por segundo de vídeo**). O `/ps2`
é cerca de um terço mais pesado, pela documentação da skill (2 min contra 1,5 min para 4 s).

| Piloto de ~75 s | Conta | Estimativa |
|---|---|---|
| ~60 s em low poly | 60 × 25 s | ~25 min |
| ~15 s em PS2 | 15 × 33 s | ~8 min |
| Total de um render completo | | **~35 min**, mais ~10 a 20% se as cenas tiverem mais modelos que a do teste |
| Com prévias (PNG por tomada) e uma ou duas correções | | **~1,5 a 2 h por episódio** |

Com esse custo, **60 a 90 s por episódio cabe** no ritmo de um episódio por vez. Dois por dia, como no estudo de caso,
exigiria renderizar à noite ou numa máquina com placa de vídeo. A decisão final da duração sai depois do render do
piloto, como pedido.

---

## 10. Perguntas para o Yuri

1. **A ligação central:** o rapaz da ponte (que Dunstan cita em PE-06) é o marido de Hedda, e se chama Jory Lark?
2. **A guerra que o rei evitou** é a de 1227, com a concessão dos marcos (a linha recua uma légua)?
3. **Konrad em 1227**, do outro lado dos marcos, com uma dívida de honra com o Sul que pode pesar em 1252?
4. **Personagens e lugar novos:** Jory, Mags Tully, Cobb Harrow e a Ponte do Vau Frio.
5. **O sonho de Jory** (uma casa perto de Trigalva) como origem do terreno de Edran: entra ou fica de fora?
6. **A voz:** Edran de 45 anos narrando, ou um narrador neutro?
7. **Contas:** a série sai numa conta própria ou na do jogo?
8. **Hashtags e horários** de publicação.
