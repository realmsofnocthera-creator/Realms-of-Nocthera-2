# Modo História — motor próprio, mapa e cenas

**Data:** 14/12/2026 (revisado em 19/12/2026). **Status em uma linha:** a primeira campanha está completa (Caps. IV a XV nas duas rotas, os quatro finais) e todas as missões secundárias do plano estão no jogo; a revisão de 19/12/2026 corrigiu os erros E1–E17 e trouxe as melhorias da seção 9.

- **Campanha:** os Capítulos IV a XV (Atos II a V), lotes 1 a 13. Lotes 1 e 2 aprovados em 09/12/2026; 3 e 4 em 10/12/2026; nos lotes 5 a 12 o Yuri mandou seguir (10 e 11/12/2026); o lote 13 e o fim da campanha foram **aprovados em 11/12/2026** ("Aprovado!"). `HISTORIA_LIBERADA` está em 15.
- **Missões secundárias:** lotes S1 a S11, aprovados ou liberados entre 12 e 14/12/2026 (seções 4.38 a 4.59). Com o S11, o plano está completo.
- **Revisão de 19/12/2026:** seção 9 (o que mudou e as propostas a confirmar).

Base: `docs/implementacao/PLANO_DA_LORE.md`, `ANEXO_A_CAPITULOS.md`, `ANEXO_B_SECUNDARIAS.md` e `docs/narrativa/` (trazidos do branch da narrativa). Pedido do Yuri: o botão **História** (acima de Arena) abre um modo próprio, em estilo **visual novel com point-and-click**, com um **motor novo** (não o do Painel do Mestre) e o progresso salvo no Firestore.

## 1. Como o jogador joga

1. **Mapa do continente (Vhaldoria).** As cinco áreas do cânone: o Sul, o Império de Valdren, o Ducado de Nocthera, o Pântano de Nythara e as Ilhas do Sol Negro. Só o Sul está aberto agora; tocar numa área trancada diz por quê. A área com o objetivo pisca com um "!".
2. **Mapa da região (o Sul).** Costa ao sul, terras altas no noroeste, a floresta de Velária a oeste, o rio, as planícies e os pântanos. As localidades aparecem com um ícone pelo tipo (estação, acampamento, floresta, vila, cidade, pântano, ruína). Trancadas mostram um cadeado e o motivo.
3. **Localidade.** Uma ilustração com **pontos de interesse** (pessoas, objetos, portas, lugares). Um ponto com cena brilha (dourado com "!" na linha principal). Sem cena, o ponto mostra uma **observação** curta (explorar sem gastar nada).
4. **Cena.** Fundo, retrato de quem fala, caixa de texto que aparece letra a letra (um toque completa, o outro avança), **escolhas** (as importantes em vermelho, com o aviso "Escolha importante"), **investigação** (tocar nos objetos da cena para examinar; a cena só segue depois de examinar o mínimo) e **histórico** da cena. Depois de uma escolha que mexe numa relação, aparece "Fulano vai se lembrar disso." (sem número e sem dizer se foi para o bem).
5. **Fim da cena.** "Concluir cena" grava tudo. Ao mudar de capítulo aparece a abertura do capítulo novo. Quando acaba o conteúdo publicado, o objetivo vira "A história segue em breve" (D5) e o progresso fica guardado.

## 2. O motor (código)

| Camada | Onde | O que tem |
|---|---|---|
| Catálogos e conteúdo | `src/rules/historia/` | Tipos, elenco (37 personagens com o valor inicial da tabela 1.1 e a alcunha das fichas), glossário de flags, capítulos, regiões, localidades com pontos, as cenas (`cenas/cap04.ts` a `cap09.ts`, com arquivos `a`/`b` por rota nos Caps. IV e V), os inimigos das lutas (`inimigos.ts`), a liberação (`HISTORIA_LIBERADA`) e as missões secundárias com os verbetes (`secundarias/`) |
| Motor puro | `src/game/historia/` | `estado.ts` (estado, leitura tolerante, condições, efeitos e as regras do plano 5.4), `cena.ts` (executar a cena, validar o conteúdo, listar todos os caminhos), `visao.ts` (o mapa resolvido que vai para a tela), `luta.ts` (o inimigo de uma luta da história e a semente), `missoes.ts` (a janela, a situação de cada missão e o Diário) |
| Servidor | `src/server/historia.ts` | Ler o mapa, mostrar a cena até a próxima decisão, concluir a cena numa transação |
| API | `src/app/api/historia/` | `GET /api/historia`, `POST /api/historia/cena`, `POST /api/historia/cena/concluir` |
| Telas | `src/components/historia/` | `HistoriaScreen` (navegação), `MapasDaHistoria` (continente e região), `CenaDaHistoria` (localidade e cena), `ArteDaHistoria` (arte provisória) |
| Página | `src/app/historia/` | O botão História do Hub agora leva para cá (antes ia para `/campanha`) |

**Cena.** Uma lista de telas: `narracao`, `fala`, `escolha` (2 a 5 opções, condição opcional, efeitos e rótulo para onde vai), `investigar` (pontos sobre a ilustração, cada um com texto e efeitos, e um mínimo), `ramo` (destino condicional e ecos de secundária), `efeito` (pontos fixos), `luta` (uma luta na arena, abaixo), `ir` e `fim`. O texto aceita `{apelido:<npc>}`, que vira o nome que aquele personagem usa para o Guardião naquele momento (Edran: "Novato" abaixo de 25 e "Parceiro" a partir de 25, como no cânone).

**Lutas da história (lote 5).** Toda luta acontece **na arena, com replay**, como na Caçada, nunca só em texto. A tela `luta` pausa a cena; o servidor resolve o combate com o **personagem real** (vida cheia) contra o inimigo de `INIMIGOS_DA_HISTORIA`, montado a partir do monstro da Caçada da mesma categoria corporal com o nível mais perto do personagem e os multiplicadores do inimigo (proposta). A semente é fixa por jogador, cena e luta (reabrir mostra o mesmo replay). A luta não dá XP, ouro nem itens, e o resultado não muda o caminho: o texto seguinte serve à vitória e à derrota. O navegador responde `lutou` depois de assistir; a conclusão confere tudo de novo no servidor. Sem arte própria, o inimigo aparece como silhueta.

**Efeitos e condições:** os do plano (5.4): flag, contador, relação, ruptura, tendência, apelido, morte, rota, capítulo e verbete; condições por flag, relação, **diferença entre dois contadores** (a regra do Conselho, H − C), rota, capítulo, vivo ou morto, cena vista e "ou". Regras testadas: relação entre 0 e 50 (25 depois de ruptura), tendência das secundárias até +3 por eixo, Saber só conta na Rota A e Fuga só na B (o resto fica guardado), âncora não morre, capítulo só avança, rota só se define uma vez, flag fora do glossário é erro.

**Validação do conteúdo** (roda nos testes, em todas as cenas): rótulos existentes e únicos, flags e personagens nos catálogos, toda escolha com uma opção sempre visível, investigação com mínimo possível, pontos dentro da ilustração, todo fundo existe na arte, e **todo caminho de toda cena termina**. Os testes também jogam as duas rotas do prólogo ao fim do capítulo e conferem as fronteiras R1, R2 e R3 nas duas rotas.

## 3. Segurança e Firestore

- O estado narrativo fica em **`historias/{uid}`**, um documento separado do personagem. O personagem vai inteiro para o navegador em várias rotas; a história não: **relações, tendência e contadores nunca saem do servidor** (regra da narrativa). As regras do Firestore já negam tudo que não está liberado, então o cliente não lê esse documento.
- **Durante a cena** o navegador manda as respostas dadas até ali e recebe só os passos já alcançados. Ramos não tomados, condições e efeitos não são enviados (evita spoiler pelo tráfego). Isso é só leitura (1 leitura por decisão, nenhuma gravação).
- **Ao concluir**, o servidor roda a cena de novo a partir do estado salvo, recusa caminho impossível (opção que não existia, investigação abaixo do mínimo, cena fora de ordem ou já vista) e grava tudo numa transação: **uma gravação por cena**. Um código de uso único torna o pedido idempotente (repetir não aplica duas vezes).
- O sistema `historia` entrou na lista de sistemas que o Dono liga e desliga no Painel.

## 4. Conteúdo

### 4.1 Lote 1 (aprovado pelo Yuri em 09/12/2026)

| Cena | Onde | O que acontece |
|---|---|---|
| O que aconteceu em Velária | Estação, portão | Resumo do Ato I (narração) e o início do Capítulo IV |
| Convocação e relatório (`e4a`) | Estação, sala de Godric | A carta do rei; investigação da mesa |
| Decisão de ampliar a investigação (`e4b`) | Estação, mesa da equipe | Vesemir e Edran discordam |
| A menina e a cria preservada (`e4_wren`) | Estação, sala da cria | Investigação da sala; escolha de Wren (+2 / +3 e `wren_notebook` / Maren +1 e Vesemir +1) |
| Fechando o relatório (`e4_report`) | Estação, sala de Godric | **Escolha importante:** C+1 / H+2, Poder +1 / C+2, Laço +1 |
| No acampamento (`choice1`) | Acampamento | **Escolha importante:** Rota A ou Rota B (na B, H+1 de base) |
| A despedida de Edran (Rota A) | Acampamento, Edran | Reconhecer o trabalho (+2) / frio (−2) / prometer voltar (+1) |
| Godric e Vesemir partem (Rota B) | Acampamento | O pedido a Godric (`godric_letter` / Godric +2 e C+1 / nada) |

Aprovados junto: as falas, o prólogo em narração (em vez do Ato I jogável), as flags `edran_despedida`, `wren_ressentida`, `viu_marcas_da_cria` e `leu_carta_de_alaric`, e os números da despedida de Edran.

### 4.2 Lote 2, Rota A: a viagem, Eldervar e o Conselho

| Cena | Onde | O que acontece |
|---|---|---|
| Partida de Velária (`e4_departure`, `e4_road_conversation`) | Acampamento, carroça | Godric e Vesemir na estrada: o Conselho vai ler o relatório pelas próprias fronteiras |
| Uma conversa reservada com Vesemir | Estrada para Eldervar | **Escolha importante:** Vesemir +2 / +3 / +1 |
| Enquanto isso: Edran sozinho (`a_edran_alone`) | Floresta de Velária | Cena de corte. Muda conforme a despedida (marcas na casca, nenhuma marca, olhar para a estrada). O pó do leito seco e o zumbido nas árvores: Edran contrai a enfermidade (ponto fixo da Rota A, sem flag) |
| Chegada a Eldervar | Eldervar, portões | Investigação (estandartes da Igreja, carroças do Norte, guardas); escolha: Godric +1 / Vesemir +1 / `eldervar_observada` |
| Os anfitriões do Sul | Paço real | Hugh, Brenna e Ilaria; a corte dividida |
| Encontro com Evelyne | Terraço | "Isso é um ofício. Não é um nome." Escolha: Evelyne +2 / +1 / +3 e `lucan_notice`; o contexto de Nocthera e da perseguição à magia |
| Preparação para o Conselho | Aposentos da comitiva | Godric +2, `godric_support` e C+1 / Vesemir +2 (o medo de que o Conselho queira sangue) / descansar |
| O Conselho das Coroas | Salão das Coroas | Investigação de quem está à mesa (mínimo 2 de 5); a apresentação reage ao relatório; **escolha importante, o testemunho:** C+2, Vesemir +2, Laço +1 / Godric +2, Saber +1 / H+2, Vesemir −1, Severan +1, Poder +1 / Godric +1, Fuga +1; as posições; o Auxílio de Caça |
| O jardim: Lysenne | Jardim | "Quieto". Lysenne +2 / +3, `lysenne_bond` e Fuga +1 / +1 |
| Orlan Mereth (opcional) | Galeria | "Eu estive." Pista pequena |
| A audiência privada com Alaric | Aposentos do rei | **Escolha importante:** H+2 e Poder +1 / C+2, Alaric +2 e Laço +1 / Alaric +3 e Saber +1 |
| A resolução do Conselho | Salão das Coroas | **R1, R2 ou R3** pela regra de `SISTEMAS.md` 3.1, guardada na flag `conselho` |
| Carta de Velária | Pátio | Edran não voltou; "Ele disse que você viria" se houve promessa. Fim do capítulo: o jogador passa ao Capítulo V |

### 4.3 Lote 2, Rota B: o campo com Edran

| Cena | Onde | O que acontece |
|---|---|---|
| Salgueira (`b_journey`, `b_salgueira`) | Salgueira, casa dos Hawkins | Segunda cena de Wren (reage a `wren_ressentida` e a `wren_notebook`); Edran ensina a ler o chão (investigação); escolha: a mensagem de Godric (Maren +2, só com `godric_letter`) / Maren +1 / calar |
| Os locais não examinados | Floresta, trilha dos herbívoros | Investigação dos três lugares e das botas de Ansel (mínimo 3): "Isso não é fuga. É procissão." |
| A noite: Edran e o terreno | Floresta, fogueira de Edran | Perguntar sobre o mapa: Edran +2 e `edran_terreno` / não perguntar |
| A fronteira de Namar | Charcos de Namar, posto dos vigias | Bram e Nerys: "Esse também andou." |
| A Chamada | Lanternas do lago | **Escolha importante:** Nerys +3, Edran +2, Laço +1 / Nerys −2, `edran_hardened`, Saber +1 (dormente na B) e a Caverna Muda / Bram +2 |
| O que Namar sabe | Casa de Nerys | O pedido de silêncio de Nythara; "o bicho que mora dentro"; Nerys pede as amostras de Vesemir |
| Notícias do Conselho | Posto dos vigias | As cartas de Godric e Vesemir; **R1, R2 ou R3** decidido sem o Guardião (base H+1, relatório e pedido a Godric) |
| O caminho da Caverna Muda | Trilha para o norte | Com `wren_notebook`, as datas de Wren apontam para a mesma serra. Fim do capítulo: o jogador passa ao Capítulo V |

Depois do fim do Cap. IV, o objetivo vai para o Cap. V (Rhys na estrada, na Rota A; a subida da serra, na Rota B).

### 4.4 Lote 2: aprovado pelo Yuri em 09/12/2026 ("Todos aprovados")

- As **falas** de todas as cenas do lote 2.
- **Hugh +1 e Brenna −1** quando o Guardião diz ao rei para aceitar a ajuda (a árvore diz "Hugh aprova; Brenna reprova", sem número).
- Flags novas: `conselho` (R1, R2 ou R3, guardada para a hostilidade do Cap. VII, `SISTEMAS.md` 3.2) e `edran_terreno` (Edran contou do terreno perto de Trigalva na Rota B; prepara `edran_land_invite` do Cap. VIII). `eldervar_observada` vem da árvore.
- **Rota B, "as relações"**: o `CAP_IV.md` diz que na B a resolução depende do relatório, da despedida "e das relações", sem dizer como as relações pesam. Por ora só contam H e C (base H+1, relatório e pedido a Godric), e as três resoluções são alcançáveis. Se o Yuri quiser que as relações pesem, falta a regra.
- A cena **Enquanto isso: Edran sozinho** é jogada como corte (o Guardião não está lá) e fica na Floresta de Velária.
- **Orlan** é cena opcional (não marca objetivo).
- O eco da secundária IN-04 ("O Veneno do Jardim") fica para quando as secundárias existirem.

### 4.5 Lote 3, Rota A: o retorno ao Sul (Cap. V)

Fonte: `docs/narrativa/CAP_V.md` (parte A), os nós `v_a_open`…`v_a_end` da árvore e a tabela 4.3 do `SISTEMAS.md`.

| Cena | Onde | O que acontece | Efeitos |
|---|---|---|---|
| O mandato e a estrada de volta | Estrada para Eldervar, Rhys | Rhys (19 anos) conta do zumbido de Edran; a viagem muda por R1 (Corvin e o turíbulo; o olhar de Brenna), R2 (a comissão e o selo de Tamsyn) ou R3 (a coluna do Sul) | — |
| A volta à Estação | Estação, pátio | O bilhete de Edran ("não vão atrás sozinhos"); o pátio ocupado conforme R1/R2/R3; Wren, cena 2 (fria se `wren_ressentida`); a página do silêncio com `wren_notebook`; em R1, o "homem do sol de brasa". **Promessa a Wren** | prometer: Wren +3, `promise_wren_edran` / tentar: Wren +2 / não prometer: 0 |
| O rastro de Edran | Floresta, carvalho velho | Os cortes na casca (regulares se ele "reconheceu", tardios se "promessa", nenhum se "fria"); a página de Wren poupa um dia; investigação (pó, cantil, corda, mín. 2); Edran amarrado ao carvalho; a recepção pelas três despedidas | — |
| O Curador | Salgueira, caravana | Aurelian falha, fica a noite sem dormir; "Há uma mulher em Namar". **Escolha** | segredo: Aurelian +3, `aurelian_secret`, Laço +1 / perguntar: Aurelian +2, Saber +1 / hospital: Aurelian +1, Edran −2, `church_knows_host`, Poder +1 |
| O relógio do mandato | Salgueira, Edran | O prazo por R1/R2/R3. **Dobradiça 2A (importante)** | Namar com Edran: Edran +3, Laço +2 / mandato: Godric +2, Edran −3, Poder +1, `promise_broken_edran` se havia promessa (a de voltar ou a feita a Wren) / todos: Vesemir +3, Godric +2, `saber_early`, Saber +2 |
| Namar | Charcos, casa de Nerys | Só para quem foi. "Visitante"; as lanternas retardam; a cura em três coisas (flor do lago, resina do casulo, a voz de quem conhece o doente); "o véu vê o que a lanterna não vê"; "Pé-Leve" | — |
| Qual é o seu nome? | Lanternas do lago (ou a tenda em Salgueira, se seguiu o mandato) | Edran pergunta o nome, o Guardião não responde, Edran dá um: **Novato** (< 25) ou **Parceiro** (≥ 25); o zumbido recua quando ele fala | capítulo VI |

### 4.6 Lote 3, Rota B: a Caverna Muda (Cap. V)

| Cena | Onde | O que acontece | Efeitos |
|---|---|---|---|
| A subida para a serra | Serra, trilha | O caminho do pescador (se o seguiu) ou a descrição de Nerys; R1: **Corvin Hask** pergunta da toca; R2: o batedor mago de Orlan com o bilhete; R3: os soldados do Sul e o observador imperial | R1: `corvin_met` = mentiu, calou ou verdade |
| Rhys alcança os dois | Serra, pedra do vigia | Rhys traz a carta de Dunstan; Edran o chama de moleque e o ensina a ler a trilha; a vigília dividida | — |
| A Caverna Muda | Serra, caverna | O silêncio (reconhecido com `wren_notebook`); investigação (carcaças, botas de Ansel, casulo, resina, garras; mín. 3); Rhys toca a casca. **O que o casulo significa (importante)** | toca: H+2, `cocoon_lair`, Poder +1 / impedido: C+2, `cocoon_prevented`, Edran +2, Laço +1 / amostras: `cocoon_samples` (a resina), Saber +1 |
| O ancião na boca da caverna | Serra, caverna | O dragão velho bloqueia, não ataca. **Escolha importante** (primeiro contato antes da dobradiça 3) | imóvel e segurar Rhys: `kaldrun_bond` +2, Rhys −1, Edran +1, Laço +1 / recuar: +1, Edran +1 / mãos abertas: +3, Edran −1, Laço +1 |
| O acampamento | Serra, acampamento | A quem contar, por R1/R2/R3. **Dobradiça 2B (importante)** | reportar: Godric +2, Poder +1 / segredo: Fuga +1 / só a Godric e Vesemir: Godric +1, Saber +1 (dormente na B) |
| A segunda Chamada | Serra, acampamento | Rhys anda para a caverna (`rhys_infected`); o estágio segue o que o Guardião fez com o pescador; Edran grita "Rhys!" e o rapaz para | `rhys_estagio` 2 (segurou), 3 (seguiu) ou 1 (Bram) |
| O nome que para um homem | Serra, acampamento | "Vamos a Namar. Agora."; fumaça de caça no horizonte se o local foi reportado | capítulo VI |

O ancião não tem nome para o grupo ainda: nas cenas é "o dragão" (o nome é do Cap. VII, `kaldrun_name`). Não há luta no Cap. V; quando houver, será na arena com replay.

### 4.7 Lote 3: aprovado pelo Yuri em 10/12/2026 ("Pode continuar")

O que estava como proposta no lote 3 e foi aprovado:

- As **falas** de todas as cenas do Cap. V.
- Flags novas: `pescador` (segurou, seguiu ou Bram, gravada na Chamada do Cap. IV: o estágio de Rhys lê isto; sem ela, Edran endurecido vale "seguiu"), `dobradica_2a` (namar, mandato, todos: o Cap. VI abre a viagem à serra de três jeitos), `caverna_relatada` (reportou, segredo, godric: o "local reportado" da hostilidade do Cap. VII e o reencontro do Cap. VI) e `rhys_estagio` (1 a 3).
- **`promise_broken_edran`** quando há qualquer promessa (a de voltar, do Cap. IV, ou a feita a Wren) e o Guardião segue o mandato.
- **Seguir o mandato**: o fim ("Qual é o seu nome?") acontece na última noite em Salgueira, antes de Dunstan levar Edran; Namar fica fechada para o Guardião.
- Os efeitos "mais tarde" ficam para o Cap. VI: Vesemir +1 pelas amostras e Godric −2 pelo segredo.
- **Dobradiça 2B**: Godric +2 e +1 são aplicados já no Cap. V (ele não está presente, mas os números são ocultos); o −2 do segredo só quando ele descobrir.
- **H e C no casulo** (H+2 / C+2): somam nos mesmos contadores do Conselho (máximo 20); a hostilidade do Cap. VII lê as flags do casulo, não H e C.

### 4.8 Lote 4, as rotas: a chegada à serra (Cap. VI)

Fonte: `docs/narrativa/CAP_VI.md` (aprovado em 29/11/2026), os nós `w_*` da árvore e as seções 2.2, 2.4, 3.2 e 4.3 do `SISTEMAS.md`. A Serra da Caverna Muda abre para a Rota A no Cap. VI; a pedra do vigia e o acampamento de pedras ficam só na Rota B. Três pontos novos na serra: **Acampamento do mandato**, **Tenda de Edran** (Rota A) e **Carroça de Dunstan**.

| Cena | Rota | Onde | O que acontece | Efeitos |
|---|---|---|---|---|
| A viagem à serra | A | Serra, trilha | Três jeitos, pela dobradiça 2A: com Edran e Nerys (Namar); o mandato primeiro e Edran chegando dois dias depois na carroça de Dunstan ("Chegou primeiro. Como mandava o papel." se a promessa foi quebrada); todos juntos, seis dias atrasados | — |
| Godric e a ferida | A | Serra, tenda de Edran | Godric diz "Fragmento do Caos"; com relação ≥ 20 conta de Loric, o pai que arrancou os olhos | relação ≥ 20: Godric +2 |
| De volta a Namar | B | Charcos, casa de Nerys | As três coisas da cura; a resina já veio, com `cocoon_samples`; "Eu não sou nada dele" / "Você gritou o nome dele a noite inteira" | — |
| A volta à serra | B | Charcos, trilha | Edran diz o nome de Rhys o caminho todo | — |
| O reencontro | B | Serra, acampamento do mandato | Godric e Vesemir conforme `caverna_relatada`: "Você fez o que eu faria." / descobre o segredo / "Obrigado por confiar em mim" | segredo: Godric −2 / amostras: Vesemir +1 (os efeitos adiados do Cap. V) |

### 4.9 Lote 4, o comum: a Noite dos Nomes (Cap. VI)

| Cena | Onde | O que acontece | Efeitos |
|---|---|---|---|
| O clérigo e a curandeira | Serra, acampamento do mandato | O acampamento por R1/R2/R3 (Corvin nas bordas em R2 e R3); Irmão Teodor Ames chama Nerys de bruxa. **Escolha importante** | interceder: Nerys +2, `camp_trust` 1, `church_knows_nerys`, Laço +1 / Godric com fatos: Nerys +1, Saber +1 / dizer que é da Igreja: Poder +1 e, com a carta de Aurelian (`aurelian_secret`), `camp_trust` 1; sem ela, Nerys −2, `camp_trust` −1, `church_knows_nerys` |
| A menina no acampamento | Serra, carroça de Dunstan | Wren escondida no carroção; o bilhete de Maren ("Traga-a de volta"); o caderno aponta a serra. **Promessa** | ensinar: Wren +3, `promise_wren_teach`, Laço +1 / o norte: Wren +3, `promise_wren_north`, Fuga +1 / mandar de volta: nada |
| A Noite dos Nomes | Serra, acampamento do mandato | O amigo (Edran na A, Rhys na B) e os batedores Tomm Brack e Pell andam para a serra. **Escolha importante** | o amigo: Tomm e Pell perdidos, Laço +1 / os batedores: Pell salvo pelo nome bordado, Tomm perdido, o amigo piora, Laço +1 / organizar: Laço +2; com `camp_trust` ≥ 1 ninguém se perde, senão Tomm se perde e o amigo piora |
| O ancião ao amanhecer | Serra, caverna | Vesemir vai junto; o corpo de Tomm (e o de Pell) na boca da caverna. Rota A, primeiro contato (**escolha importante**); Rota B, o `kaldrun_bond` do Cap. V decide (≥ 2 deixa chegar, ≥ 3 baixa a cabeça) e dizer o nome do morto traz o sopro quente | A: imóvel `kaldrun_bond` +2, Vesemir +1 / recuar +1 / mãos abertas +3, Vesemir +2 ("Eu esperava medo. É outra coisa.") |
| Amanhã, a toca | Serra, acampamento do mandato | R1 "Ele chama gente. Mate-o."; R2 mais um dia; R3 o prazo; Godric e Vesemir discordam; Corvin jura subir se Tomm morreu. Fim do Ato II | capítulo VII |

O ancião ainda não tem nome para o grupo. Não há luta no Cap. VI; a primeira será na arena com replay.

### 4.10 Lote 4: aprovado pelo Yuri em 10/12/2026 ("Perfeito, continue")

O que estava como proposta no lote 4 e foi aprovado:

- As **falas** de todas as cenas do Cap. VI.
- NPCs novos: **Irmão Teodor Ames** (já existia como id, agora com o nome completo), **Tomm Brack** e **Pell**, todos com relação inicial 10.
- Flags novas: `tomm_perdido` e `pell_perdido` (quem se perdeu na Noite: a hostilidade do Cap. VII soma +1 por "Tomm perdido") e `amigo_piorou` (o amigo piorou um estágio; na Rota B, `rhys_estagio` +1, até 3).
- **Na Noite**, chamar o amigo perde os dois batedores; chamar os batedores salva só Pell (o nome está bordado no alforje) e o amigo piora; organizar sem a confiança do acampamento salva Pell (um soldado o conhecia) e perde Tomm.
- **O mandato na Rota A**: Edran chega à serra dois dias depois, na carroça de Dunstan.
- **Wren** reconhece a promessa do Cap. V cumprida ("Você trouxe ele") quando Edran está no acampamento sem promessa quebrada.
- **Dizer o nome do morto** ao ancião é uma escolha sem efeito numérico (só o sopro).

### 4.11 Lote 5: o Capítulo VII, A Última Vigília

Fonte: `docs/narrativa/CAP_VII.md` (aprovado em 29/11/2026), os nós `x_*` da árvore e as seções 3.2, 3.4 e 4.3 do `SISTEMAS.md`. As duas rotas fazem o capítulo juntas, na Serra da Caverna Muda (ponto novo: **Forja do draconiano**).

| Cena | Onde | O que acontece | Efeitos |
|---|---|---|---|
| A manhã depois | Acampamento do mandato | O conselho de guerra por R1 (Corvin e o capitão), R2 (o oficial da comissão) ou R3 (o tenente de Brenna). **Escolha importante: quem entra** | poucos: `expedicao` poucos, Saber +1 / a força toda: Poder +1 / dois grupos: nada |
| O ferreiro exilado | Forja do draconiano | Thalvar Kess, provocado pelos soldados | como igual: Thalvar +4, `kaldrun_name`, Saber +1 / defendê-lo: Thalvar +3, `camp_trust` −1, Laço +1 / seguir caminho: nada |
| A descida | Caverna Muda | Primeira vez (A) ou segunda (B); o casulo aberto; colher a resina (quem já tem o pote da Rota B não precisa) | `resina_colhida` |
| As runas dos vigias | Caverna Muda | Investigação (o olho, as raízes, as garras; mín. 2). Com o nome ou com Thalvar junto (relação ≥ 9), ele lê: **um posto de vigia draconiano sobre uma rachadura nas raízes** | `runas_lidas` |
| O que ele guarda | Caverna Muda | Só com `kaldrun_name` e `kaldrun_bond` ≥ 2: o Guardião atravessa o fogo velho e vê a coisa presa na resina, chamando. **Kaldrun não é a causa; é a barreira** | `guarda_vista` |
| O confronto | Caverna Muda | A hostilidade (abaixo); a autoridade perde a paciência. **Dobradiça 3 (importante)** | atacar: **luta na arena**, P1, Poder +2 / ficar: P2, Fuga +2, Thalvar −4 (B: Edran −2) / o nome (exige `guarda_vista`): P3 se hostilidade ≥ 4 (Laço +1, Saber +1, `demon_weaker` +1), senão P4 (Laço +2) / os fatos (R2 ou R3, com as runas): P4 se hostilidade ≤ 4, senão P2 |
| A falsa calma | Acampamento do mandato | P1 a P3: a Chamada para, o amigo acorda sem febre, a festa; Nerys avisa que os parasitas ficaram. P4: a Chamada continua, mais fraca, e a Igreja vai querer saber | capítulo VIII |

**A hostilidade (SISTEMAS 3.2):** R1 +3, R3 +2, R2 +1; `cocoon_lair` +1; Tomm perdido +1; local reportado (Rota B) +1; a força toda +1; menos `cocoon_prevented`, `camp_trust` ≥ 1, poucos e `corvin_met` = verdade (que também soma +1 como relato, então não muda a conta). Fica guardada com **5 de base** (a soma do motor não desce de 0): "≥ 4" é "≥ 9" no código.

### 4.12 Os quatro caminhos, como ficaram

- **P1, a morte por engano:** a luta contra "O ancião da Caverna Muda" na arena; depois, as lanças terminam o que o Guardião começou e o demônio rompe o teto rumo ao norte.
- **P2, a morte vista:** o Guardião dá um passo para o lado; Thalvar vira as costas; na Rota B, Edran o confronta ("Você ficou olhando").
- **P3, a morte por escolha:** Kaldrun cobre a retirada com a última chama e cai de pé; o demônio sobe ferido.
- **P4, o ancião vive:** a autoridade recua; o fogo velho está mais baixo; Teodor anota tudo para a Igreja.

### 4.13 Lote 5: o Yuri mandou seguir em 10/12/2026 ("Continue")

- As **falas** de todas as cenas do Cap. VII.
- **A luta do P1:** o ancião com 1,6× a vida e 0,5× o ataque do monstro-base (escamoso, de nível perto do personagem), sem XP nem ouro; o texto segue igual na vitória e na derrota.
- **Thalvar lê as runas** com o nome ou com relação ≥ 9 (quem o defendeu: 6 + 3).
- **Os fatos** convencem com hostilidade até 4 (um ponto mais brandos que o nome); acima disso, o ancião morre visto (P2) e Thalvar −2.
- **P4:** Thalvar +3. **P2:** Thalvar −4 e, na Rota B, Edran −2.
- **P3** soma `demon_weaker` +1 (o demônio escapa ferido; regra 3.4 aprovada).
- A **alcunha pública** do Guardião depois do confronto (CAP_VII.md, 8) ficou para o Cap. VIII.

### 4.14 Lote 6: o Capítulo VIII, Dias de Falsa Paz

Fonte: `docs/narrativa/CAP_VIII.md` (aprovado em 29/11/2026), os nós `y_*` da árvore e as seções 2.4, 3.4 e 4.3 do `SISTEMAS.md`. As duas rotas fazem o capítulo juntas: o regresso na serra, a cura em Namar (os Charcos agora abrem para a Rota A também) e os dias em Salgueira (ponto novo: **Praça**).

| Cena | Onde | O que acontece | Efeitos |
|---|---|---|---|
| O regresso (dia 1) | Acampamento do mandato | O tom pelo P1 a P4 (Corvin pago, Thalvar hostil; Thalvar de costas e o olhar de Edran na B; a vigília de Thalvar; o ancião vivo e marcado pela Igreja). Wren e Maren esperam em Salgueira. **Interlúdio não jogável:** a mesa de mapas em Valdren, com Salgueira marcada (em R1, as tropas já posicionadas) | — |
| O fundo do lago (dia 2) | Lanternas do lago (Namar) | O mergulho à noite e a imagem dos que andaram até aqui. **Quantas flores** | necessário: Bram +2, `nythara_respect`, Laço +1 / máximo: Bram −2, `lake_harmed`, `cure_for_all`, Laço +2 / uma a mais: Nerys +2, `cure_for_all`, Saber +1 |
| A voz (dia 3) | Casa de Nerys | O ritual: a flor chama, a resina prende, a voz ancora. Na A, o Guardião chama "Edran", e ele responde "Parceiro" (relação ≥ 25) ou "Novato"; na B, Edran chama "Rhys", e Rhys responde "Edran", sem o "senhor". **A criatura expelida (importante)** | `amigo_curado` / queimar: `demon_weaker` +1, Laço +1 / a Godric: Godric +2, `parasite_kept`, Saber +2 |
| Cassian chega (dia 4) | Praça (Salgueira) | O inquisidor e o turíbulo; Aurelian o enfrenta, com `aurelian_secret`; Tobias e a pista dos corpos. **O que fazer com Tobias (importante)** | esconder na Estação: Tobias +3, `tobias_hidden`, Laço +2 (Teodor vê a carroça) / Namar: Tobias +2, `nythara_respect`, `tobias_namar`, Laço +1, Fuga +1 / não se envolver: Tobias queimado (morre), Fuga +1 |
| As lições de Wren (dias 4 a 6) | Casa dos Hawkins | Com `promise_wren_teach`: **investigação** com as três lições (pegadas, trilha, vento; cada uma soma 1 a `wren_lessons`), e Wren lê os rastros dos escoteiros de Valdren. Com `promise_wren_north`: o mapa do norte no caderno. Sem promessa: Wren olha de longe | `wren_lessons`, `wren_tracks`, `wren_mapa_norte` |
| A festa de Salgueira (dia 6) | Praça | O último jantar. **Godric e Maren:** ficar / ir escrever / a carta (só com `godric_letter`). Vesemir e o pássaro de madeira (relação ≥ 25). **O convite de Edran** | ficar: Godric +1, `godric_stayed` / a carta: Maren +2 / aceitar: `edran_land_invite` / recusar: Edran −1 |
| O último dia de paz | Casa dos Hawkins | Wren conta as lanternas no telhado; com `wren_tracks`, conta também as luzes pequenas na orla da floresta | capítulo IX |

### 4.15 Os ecos das secundárias

Os ecos das secundárias no Cap. VIII (PE-06, PE-13, PE-14, IN-01, IN-02, NA-08) ficam para quando as secundárias entrarem (seção 7). As cenas já têm o lugar deles: a voz, Cassian e a festa.

### 4.16 Lote 6: o Yuri mandou seguir em 10/12/2026 ("Continue")

- As **falas** de todas as cenas do Cap. VIII e o **interlúdio** como o fim da cena do regresso (o motor não tem cena sem ponto no mapa).
- **O ritual acontece na casa de Nerys**, em Namar, no dia seguinte à flor; o amigo fica curado (`amigo_curado`) nas duas rotas.
- **Tobias em Namar** liga `nythara_respect` (a flag é booleana; o texto do capítulo diz "+1") e grava `tobias_namar`.
- **A carta de Godric** virou uma terceira opção, que só aparece com `godric_letter` (o capítulo lista três saídas; a árvore põe a carta dentro de "deixá-lo ir"). Quem entrega a carta não fica (`godric_stayed` só em "ficar").
- **As lições:** uma investigação com os três pontos (mínimo 3). `wren_tracks` só com as três lições. O mapa do norte grava `wren_mapa_norte`.
- **Recusar o convite:** Edran −1 (a árvore). **Dizer que não sabe:** nada.
- `HISTORIA_LIBERADA` em 8: quem termina o capítulo vê "O norte não responde no próximo capítulo".

### 4.17 Lote 7: o Capítulo IX, O Norte Não Responde

Fonte: `docs/narrativa/CAP_IX.md` (aprovado em 29/11/2026), os nós `z_*` da árvore e as seções 2.4, 3.3 e 4.3 do `SISTEMAS.md`. Três localidades novas no Sul, que aparecem no Cap. IX: **Ponte de Avelorn** (a balsa de Odo), **Trigalva** (o terreno) e **Eldraven** (o mercado, a tenda de Ilse e o Campo dos Sem-Pedra); na Estação, o ponto **Thalvar**.

| Cena | Onde | O que acontece | Efeitos |
|---|---|---|---|
| Os corredores de migração | Ponte de Avelorn | Os animais atravessando em silêncio, Odo na balsa, três dragões rumo ao norte e os arqueiros da autoridade (R1: os de Corvin; R2: a guarda da comissão; R3: o esquadrão do tenente). **Os arqueiros (importante)** | impedir: `dragons_spared` +1 (Thalvar +2 quando ele chega; o relatório a Valdren) / o povo: Odo +2, `dragon_shot` / a autoridade: `dragon_shot` (Thalvar −1 quando ele chega) |
| O terreno vazio (opcional) | Trigalva | Só com `edran_land_invite`: o campo sem um único pássaro | — |
| O mercador de Eldraven | Banca de Piers | As caravanas paradas e os depósitos imperiais | pagar: Piers +2, `intel_depots` / ameaçar: Piers −2, `intel_parcial` / recusar: nada |
| A cartomante (opcional) | Tenda roxa | Ilse não pergunta o nome. Uma pergunta | Vesemir: "alguém vai chamá-lo pelo nome. Ele vai responder" (`leitura_de_ilse`) / "O que sou eu?" / "atrás do véu": "se eu disser, ele me ouve" |
| O que Thalvar tem a dizer | Estação (Thalvar) | Os dragões não fogem, vão vigiar (o selo das Raízes Eternas). P3 ou P4: direto, com o convite aos Picos. P1 ou P2: hostil | `dragoes_vigiam` / perdão: Thalvar +3 / direto: Thalvar −1, sem revelação / deixá-lo: sem revelação |
| O conselho da equipe | Sala de Godric | O mapa: as migrações convergem em Althor. P1 ou P2: "a hipótese estava errada"; P3 ou P4: Alaric ouve, Hugh descarta, Evelyne quer ver. **A quem pedir ajuda (importante)** | Alaric: `south_ready` +1, Laço +2 / Evelyne: `nocthera_ally`, `evelyne_favor` +1, Poder +2 / Orruveth: `draconian_ally`, Saber +2, Fuga +1 / Aurelian: `aurelian_ally`, Laço +1, Saber +1 / Salgueira: `salgueira_prepared`, Laço +1. Todas gravam `aliado` |
| O Posto de Reth não responde | Casa dos Hawkins | As cartas sem resposta, Reth sem sinal, a fumaça e a mensagem de Brenna: "O Império cruzou a fronteira." Com `wren_tracks`, Wren entende as luzes | capítulo X |

### 4.18 Os ecos das secundárias

O eco de PE-01 (o código de luzes de Wren em Reth) e os outros do Cap. IX ficam para quando as secundárias entrarem.

### 4.19 Lote 7: o Yuri mandou seguir em 10/12/2026 ("Pode continuar")

- As **falas** de todas as cenas do Cap. IX.
- **Thalvar reage à ponte quando chega** (+2 ou −1), e não na hora da ponte (o capítulo diz "mais tarde").
- **"Deixar a autoridade decidir"** também grava `dragon_shot` (um dragão cai nos dois casos).
- **A informação parcial de Piers** ganhou a flag `intel_parcial` (o cerco do Cap. XI pode contá-la pela metade).
- **Thalvar vem à Estação** (Thalvar): a cena acontece lá, e não na serra.
- **O conselho da equipe na sala de Godric**, com as respostas de Alaric, Hugh e Evelyne chegando por carta; a escolha de aliados grava `aliado` (onde o Guardião está no Cap. X).
- **O fim em Salgueira**: a mensagem de Brenna chega pela voz de um cavaleiro de Eldervar, e Wren está no telhado.
- `HISTORIA_LIBERADA` em 9: quem termina o capítulo vê "O Dia da Brasa começa no próximo capítulo".

### 4.20 Lote 8: o Capítulo X, O Dia da Brasa

Fonte: `docs/narrativa/CAP_X.md` (aprovado em 29/11/2026), os nós `k_*` da árvore e as seções 2.4 e 4.3 do `SISTEMAS.md`. Ponto fixo: a invasão chega a Salgueira e **Wren morre em todos os caminhos**. Nota de tom seguida à risca: **o ato nunca é mostrado**, só o antes e o depois; não há tela de fracasso. A **dobradiça 4** é onde o Guardião está, conforme o aliado do Cap. IX (`presenca`): **Salgueira** (ficou), **perto** (Alaric em Eldervar ou Aurelian em Trigalva: chega no dia seguinte) ou **longe** (Evelyne ou os Picos: a notícia chega dias depois).

| Cena | Onde | O que acontece | Efeitos |
|---|---|---|---|
| A véspera | Praça de Salgueira | Zofia Karst, a desertora, traz a ordem escrita (selo do Marechal, bênção de Cassian, assinatura de Severan). Em Salgueira ou perto: **as doze horas (importante)**. Longe: quem a encontra é Dunstan | `presenca`, `ordem_de_zofia` / evacuar: `salgueira_evacuated` / o capitão: `teodor_hesitou` (Osmund Kray e o irmão Teodor) / emboscar: **luta na arena** com os batedores, `first_blood`, Poder +1 / mensageiros: nada. Todas gravam `doze_horas` |
| O Dia da Brasa | Escola de Maren | Os clérigos bendizem e queimam. Dunstan luta. Wren corre para o sótão da escola: com as 3 lições do Cap. VIII lê o vento e salva **3 crianças**; sem elas, **1**. Presente: **a escola (importante)**. Ausente: só o depois | entrar: **luta na arena** com o soldado da porta, `first_blood`, +2 crianças / o portão: o povoado sai / segurar Maren: `maren_culpa`. Todas gravam `escola`; Wren morre |
| As cinzas | Casa dos Hawkins | O caderno de Wren, intacto debaixo das tábuas (investigar: a capa, a última página). "Aprendi." com a promessa de ensinar; o mapa "Para quando formos." com o caminho do norte. Dunstan vivo e ferido | `caderno_de_wren` |
| O irmão Teodor | Praça de Salgueira | O clérigo que não seguiu a vanguarda, com a lousa queimada (se hesitou na estrada, o turíbulo frio). **Teodor (importante)** | matar: `teodor_killed`, Poder +1 (mártir para a Igreja) / poupar: `teodor_spared` / testemunha: `teodor_witness`, Laço +1, Saber +1 |
| Godric e Maren | Casa dos Hawkins | Godric carrega a filha. "Você tinha uma filha." Maren vai para a estrada | ir com Maren: Maren +3, `godric_obcecado` / ficar com Godric: Godric +3, `ficou_com_godric` (com 35 ou mais: `godric_amparado`) / seguir a vanguarda: `seguiu_vanguarda`, Poder +1, Fuga +1. Capítulo XI |

As duas lutas usam o inimigo novo **Soldado da vanguarda** (`src/rules/historia/inimigos.ts`), na arena e com replay, como a do Cap. VII.

### 4.21 Os ecos das secundárias

Os ecos do Cap. X ficam para quando as secundárias entrarem.

### 4.22 Lote 8: o Yuri mandou seguir em 10/12/2026 ("Pode continuar")

- As **falas** de todas as cenas do Cap. X.
- **A presença** sai do aliado do Cap. IX: Salgueira = presente; Alaric ou Aurelian = perto; Evelyne ou Orruveth = longe.
- **Perto não escolhe na escola**: quem está a um dia de cavalo vê a véspera (e escolhe as doze horas), mas chega depois do fogo.
- **Crianças salvas** (`criancas_salvas`): 3 com as três lições de Wren, 1 sem elas, +2 se o Guardião entrar na escola.
- **O Soldado da vanguarda**: vida 0,9 e ataque 0,8 do herói, categoria sombrio (o jogo ainda não tem corpo humano entre as categorias; fica a silhueta até a arte).
- **Godric "amparado"** com 35 ou mais (SISTEMAS.md 1), gravado só se o Guardião ficar com ele.
- `HISTORIA_LIBERADA` em 10: quem termina o capítulo vê "O peso da ordem chega no próximo capítulo".

### 4.23 Lote 9: o Capítulo XI, O Peso da Ordem

Fonte: `docs/narrativa/CAP_XI.md` (aprovado em 29/11/2026) e as seções 1, 2.4, 3.3 e 4.3 do `SISTEMAS.md`. Vai do íntimo ao público: começa no luto e termina na guerra. **Eldervar abre nas duas rotas** a partir do Cap. XI, com dois pontos novos: o **Acampamento imperial** (Konrad) e a **Muralha**.

| Cena | Onde | O que acontece | Efeitos |
|---|---|---|---|
| A chamada dos nomes | Praça de Salgueira | O costume tomado de Namar: cada morto chamado três vezes. Pedem ao Guardião que chame Wren. Vesemir enterra o pássaro de madeira da irmã | chamar: `named_wren`, Maren +2, Laço +1 / pedir a Maren: Maren +1 / calar: Maren −1 |
| A vontade de Edran | Casa dos Hawkins | Curado (Rota A) ou na Rota B: vivo; com 25 ou mais segue ao norte ("Eu prometi."), senão fica. Sem a cura (Rota A): a última corda, "Queimem. Não quero alimentar aquilo." **O corpo (importante)** | `edran_destino` / queimar: `demon_weaker` +1, `edran_queimado` / enterrar: `demon_stronger` +1. A herança do terreno (`heranca_do_terreno`) |
| O que Godric se torna | Sala de Godric | **Amparado** (`godric_amparado` do Cap. X): entrega as notas e vai ao norte como pesquisador. **Corrompido** (guardou o parasita ou o Guardião seguiu a vanguarda): o baú dos Arquivos "de um admirador". **Obcecado** (o resto): "Preciso entender." | `godric_destino` / baú: ler (`read_chest`, Saber +1), queimar (Godric −3, `bau_queimado`) ou deixar |
| O Marechal e a ordem | Acampamento imperial | Bandeira branca, Zofia e Teodor (se testemunha). Konrad reconhece o próprio selo. **A ordem (importante)** | em privado: Konrad se volta (suspende as queimas; Severan o destitui) / diante das tropas: endurece, `outlawed` ("o Procurado") / ao Conselho: Nocthera rompe com o Império (`nocthera_ally`). Todas gravam `konrad` |
| A fuga de Lysenne | Muralha | Rota A: desce a muralha com Caelith; Rota B: na estrada. Com `lysenne_bond`, lembra o jardim | ajudar: Lysenne +3, Fuga +1, `evelyne_favor` −1 / ficar e lutar: Laço +1, +1 no cerco / avisar Evelyne: Lysenne −3, Poder +1. Todas gravam `lysenne` |
| O cerco de Eldervar | Portões | **Luta na arena** com o Oficial imperial, no adarve com Brenna. Depois, o placar de SISTEMAS.md 3.3 decide: resiste (Alaric e Brenna vivos), rendição negociada por Hugh, ou cai (Brenna morre nos portões; Alaric levado ao norte; Ilaria com a coroa) | `cerco_pontos`, `cerco`, `alaric_capturado` |
| A Grande Caça | Casa dos Hawkins | Severan proclama a cruzada ao norte; Cassian parte à frente. Zofia: "Eles vão matá-lo antes de vocês chegarem." Com `named_wren`, Maren vai junto. Vesemir: "Agora." | capítulo XII |

**O placar do cerco** (base 1, para não ficar negativo): `south_ready` +1, `nocthera_ally` +1, Konrad voltado +2, `intel_depots` +1, ordem ao Conselho +1, Brenna viva +1, Lysenne ficou +1, R1 −1. **4 ou mais** resiste; **2 ou 3** rendição; **1 ou menos** cai (os mesmos cortes da regra, com a base somada). No caminho fixo de teste: Rota A resiste com 6; Rota B rende-se com 2.

### 4.24 Os ecos das secundárias

Os ecos do Cap. XI (PE-02, PE-09, PE-10, PE-12, NA-11, IN-07 e IN-09) ficam para quando as secundárias entrarem.

### 4.25 Lote 9: o Yuri mandou seguir em 10/12/2026 ("Continue")

- As **falas** de todas as cenas do Cap. XI.
- **Edran sem a cura** só acontece se a cura for adiada; hoje o ritual do Cap. VIII sempre acontece, então na Rota A Edran sempre chega curado. A cena da última corda já está pronta para quando o adiamento entrar.
- **Enterrar Edran** fortalece o Devorador (`demon_stronger` +1): o capítulo diz que o parasita segue para o norte.
- **Godric corrompido** também quando o Guardião seguiu a vanguarda (o "deixou só" do capítulo); ir com Maren e ficar com Godric abaixo de 35 dão o obcecado.
- **Zofia sempre conta como testemunha** (ela não morre em nenhum caminho até aqui), então mostrar a ordem em privado sempre volta Konrad.
- **A luta do cerco** com o inimigo novo **Oficial imperial** (vida 1,2 e ataque 0,9 do herói, silhueta até a arte). O resultado do cerco não depende da luta: depende do placar.
- **Lysenne antes do cerco**: a cena dela vem antes do desfecho, para o "ficar e lutar" contar no placar.
- `HISTORIA_LIBERADA` em 11: quem termina o capítulo vê "O caminho ao norte começa no próximo capítulo".

### 4.26 Lote 10: o Capítulo XII, O Caminho ao Norte

Fonte: `docs/narrativa/CAP_XII.md` (aprovado em 29/11/2026) e as seções 2.4, 3.5 e 4 do `SISTEMAS.md`. Fecha o Ato IV. São **quatro estradas** ao norte e **só uma é jogada** por partida: depois da escolha, aparece no mapa do Sul a localidade **O Caminho ao Norte**, com o ponto da estrada escolhida (só ela), o **Último acampamento** e o **Portão de Neve**. Vesemir vai sempre.

| Cena | Onde | O que acontece | Efeitos |
|---|---|---|---|
| A partida | Casa dos Hawkins | Maren dá o desenho de Wren (o homem com o sol de brasa: "Esse não ri."). P4: a rachadura cede, o demônio escapa e Kaldrun passa voando atrás dele. **O caminho (importante)** | `desenho_de_wren`, `demonio_escapou` (P4), `caminho`. A matriz: Imperial Poder +2; Dragões Saber +2 (A) ou Laço +1 e Fuga +1 (B); Pântano Fuga +2 (B) ou Saber +1 e Laço +1 (A); Aldeias Laço +2 |
| A mesa de Cassian | Caminho ao Norte (Tenda de Cassian, Estrada Imperial) | O acampamento da Grande Caça; Konrad (se voltado) e Teodor (se testemunha) junto. Cassian não nega a ordem: "Foi necessário." | marchar: Poder +2 / à parte: "Então o encontrarei lá." / o desenho: "Ela era boa." (com `aurelian_ally`, Aurelian o confronta). Todas gravam `cassian` |
| Orruveth | Caminho ao Norte (Ninho de Orruveth, Rota dos Dragões) | Thalvar guia (com 25 ou mais). Com `draconian_ally`, Orruveth já o conhece e vai com uma banda. "O que sobe das raízes não tem nome..." **O saber (importante)** | aceitar: `demon_nameable`, Saber +1 / recusar: Fuga +1 |
| As Morvárias | Caminho ao Norte (O véu de Nythara) | Lysenne e Caelith esperam (se fugiram). "Quem te chama?" "Muitos nomes. Nenhum seu." | alcunha "o Ausente"; `morvaria_debt`, `lanterna_das_morvarias` |
| A caravana de vozes | Caminho ao Norte (A caravana, Caminho das Aldeias) | Salgueira, Trigalva, Namar: cada sobrevivente diz o nome de um morto. Bram e as lanternas, Odo e a balsa. Com `named_wren`, Maren vem: "Quero ver o que levou minha filha." | `voices` muitas, `maren_acompanha` |
| A fogueira dos nomes | Caminho ao Norte (Último acampamento) | Cada companheiro o chama por um nome (Edran, Lysenne, Nerys, Thalvar, Zofia, conforme a estrada; Vesemir sempre). O nome público, na ordem do capítulo | `voices` (algumas com a lanterna; poucas sem a lanterna e sem a caravana); `public_name`: o Que Chamou Wren, o Que Poupou, o Carrasco de Brasa, o Procurado ou o Sem-Nome |
| O Portão de Neve | Caminho ao Norte (Portão de Neve) | A trilha dos chamados e as botas de Ansel; os dragões vigias nas cristas (um ferido, com `dragon_shot`); P4: Kaldrun pousa (deixa chegar perto com `kaldrun_bond` 2 ou mais). Vesemir ouve o nome na voz da irmã; o Guardião o chama e ele responde: "Eu ouvi ela." | capítulo XIII; fim do Ato IV |

### 4.27 Os ecos das secundárias

Os ecos do Cap. XII ficam para quando as secundárias entrarem.

### 4.28 Proposta do lote 10 (o Yuri mandou seguir em 11/12/2026: "Continue")

- As **falas** de todas as cenas do Cap. XII.
- **Uma localidade só para o caminho** (O Caminho ao Norte, no canto nordeste do mapa do Sul), com um ponto por estrada (só o da escolhida aparece). As regiões do Norte continuam fechadas até o Ato V.
- **O nome de quem fala** mostra o nome inteiro quando ele começa com artigo ("As Morvárias"); antes só aparecia "As".
- **Maren**: no fim do Cap. XI ela diz que vai junto "se for pelas aldeias" (a fala foi ajustada), e só acompanha pelo Caminho das Aldeias, com `named_wren` (o capítulo pede também Maren +3, que `named_wren` já dá: +2 da chamada).
- **As vozes** (`voices`): muitas pela caravana, algumas com a lanterna das Morvárias, poucas no resto (SISTEMAS.md 3.5).
- **O nome público** segue a ordem do capítulo: quem chamou Wren é "o Que Chamou Wren" mesmo se tiver matado Teodor.
- **Sem luta na arena** neste capítulo: o capítulo não tem combate (as lutas voltam no Ato V).
- `HISTORIA_LIBERADA` em 12: quem termina o capítulo vê "O Ato V começa no próximo capítulo, nas Montanhas Geladas de Althor".

### 4.29 Lote 11: o Capítulo XIII, Os Que Chegaram Antes

Fonte: `docs/narrativa/CAP_XIII.md` (aprovado em 29/11/2026) e o `CANONE.md` (Ansel, o diário e Danka). Abre o Ato V. No mapa do Sul, **O Caminho ao Norte dá lugar às Montanhas Geladas de Althor**, no mesmo canto nordeste, com cinco pontos. A verdade vem pelo som e pela imagem, não por explicação.

| Cena | Onde | O que acontece | Efeitos |
|---|---|---|---|
| O lamento dos vigias | Althor (Crista dos vigias) | A subida com a companhia da estrada (a coluna de Cassian, Thalvar e os draconianos, Lysenne e Caelith com Rhys e a lanterna, ou a caravana). À noite os dragões cantam "Kaldrun". P1: o canto de quem morreu sem dever (com os draconianos, Thalvar: "Vocês o mataram."); P2: a omissão; P3: o orgulho (com `kaldrun_name`, os vigias sabem que o Guardião chamou o nome); P4: Kaldrun responde de uma crista | unir a voz: `dragons_trust`, Thalvar +2 / escutar em silêncio |
| A congregação de neve | Althor (Bacia de neve) | Centenas de chamados de pé, de frente para a montanha. **Luta na arena**: um chamado esvaziado defende a bacia. As vozes decidem o alcance (a caravana, a lanterna, ou poucas). **Escolha importante** | todos: Laço +2, `demon_weaker` +1 / os conhecidos: Saber +1, Laço +1 / subir sem parar: Fuga +1, `demon_stronger` +1. Grava `congregacao` |
| Ansel Pryce | Althor (A primeira fila) | Só quem o conhece pode chamá-lo: Godric (amparado), Dunstan (pelas aldeias), Rhys (pelo pântano), Vesemir (com 30 ou mais). Sem nenhum deles, o Guardião chama, Ansel diz "Obrigado" e morre. O diário: a Chamada aprende o nome e chama na voz de quem se ama; para P1 e P2, o desenho do dragão que segura a porta | quem chama +2, `quem_chamou_ansel`, `ansel` livre ou morto, `diario_de_ansel` |
| A irmã | Althor (Borda da bacia) | Danka, descalça na neve: "Vesi. Eu caí. Você disse que ia me segurar." **Escolha importante** | segurar: Vesemir −2, Laço +1, "Eu espero, Vesi." / deixá-lo ouvir: ele esquece o moinho, `vesemir_esvaziado` +1, Saber +1 / perguntar: "Sou muitos que morreram. Empresto rostos.", `danka_truth`, Saber +1. Grava `danka` |
| A coluna chega | Althor (Fumaça na encosta) | A Grande Caça chega (ou já estava, pela Estrada Imperial). Cassian: "Queimem-nos antes que o que está dentro deles chegue lá em cima." A primeira chama é acesa; o jogo não mostra o ato | `primeira_chama`; capítulo XIV |

### 4.30 Os ecos das secundárias

O capítulo ainda não lê `danka_named`; os ecos de "A Irmã Sem Túmulo" (PE-05) ficam para quando as secundárias entrarem.

### 4.31 Proposta do lote 11 (o Yuri mandou seguir em 11/12/2026: "Perfeito, continue")

- As **falas** de todas as cenas do Cap. XIII (o capítulo só fixa as falas de Thalvar, de Danka, de Ansel e de Cassian).
- **Uma localidade nova** (Montanhas Geladas de Althor) no lugar do Caminho ao Norte, que some do mapa no Cap. XIII. As regiões do Norte continuam fechadas.
- **Quem pode chamar Ansel**: Godric só se foi amparado (ele disse que iria ao norte como pesquisador); Dunstan só pelo Caminho das Aldeias; Rhys só pelo Pântano; Vesemir só com relação 30 ou mais (desde o Portão ele mesmo ouve a irmã; é o mesmo limite do Cap. XIV). Com alguém presente, o jogador ainda pode chamar ele mesmo, e Ansel morre.
- **Luta na arena** na bacia: um **chamado esvaziado** (aberrante, ataque de gelo, vida 1,1 e ataque 0,9 do monstro-base), que não estava no capítulo. Silhueta até a arte.
- **Danka** entra como personagem (âncora, sem alcunha para o Guardião); o acidente é o muro do moinho de "A Irmã Sem Túmulo".
- **Deixá-lo ouvir** grava `vesemir_esvaziado` 1 (o primeiro grau de esvaziamento) para o Cap. XIV.
- `HISTORIA_LIBERADA` em 13: quem termina o capítulo vê "No próximo capítulo, a pira dos chamados e o Anel dos Vigias".

### 4.32 Lote 12: o Capítulo XIV, O Devorador de Essência

Fonte: `docs/narrativa/CAP_XIV.md` (aprovado em 29/11/2026) e o `SISTEMAS.md` (3.4, 3.5 e 4.1). Meio do Ato V, com a **dobradiça 5**. Nas Montanhas de Althor, os pontos do Cap. XIII somem e entram cinco novos (a pira, a última subida, o Anel dos Vigias, Danka e o Devorador).

**Motor:** a escolha ganhou **opções trancadas** (`trancada: { condicao, razao }`): aparecem acinzentadas, com um cadeado e a razão, e o servidor recusa escolhê-las. E o **destaque** (`eixo`): entre as opções abertas com eixo, a de maior tendência que conta vem marcada "O seu caminho". O destaque é um sim ou não; os números continuam no servidor.

| Cena | Onde | O que acontece | Efeitos |
|---|---|---|---|
| A pira dos chamados | Althor (A pira) | O fogo anda entre os chamados, sem gritos. **Escolha importante.** Chamar: as vozes decidem quantos acordam; com `aurelian_ally`, "Cassian, basta." / "Enquanto houver quem abra a porta, nunca basta."; com `teodor_witness` (vivo), Teodor depõe. Cassian: "Piedade que não queima é crueldade lenta." | chamar: Laço +1 / ajudar a queimar: `mercy_fire`, Poder +1, `demon_weaker` +2 / salvar quem puder. Grava `pira` |
| As palavras antes do Anel | Althor (A última subida) | Edran, Lysenne, Nerys, Godric, Thalvar, Zofia e Rhys, conforme quem veio (as falas do capítulo) | — |
| O Anel dos Vigias | Althor (Anel dos Vigias) | O Devorador (a pele de resina com rostos, o zumbido de nomes) e Danka ao lado; P4: Kaldrun no perímetro. Ele chama o Guardião pelos nomes dos mortos (Wren; Edran, se morto) | responder: com três ou mais vozes vivas volta com a cicatriz, senão `voice_lost` / esperar os vivos: Laço +1 / "Eu não tenho nome. Mas tenho quem me chame.": `demon_weaker` +1. Grava `nomes` |
| Vesemir e Danka | Althor (Danka) | "Vesi. Agora. Você prometeu." **Escolha importante** | chamar e o ritual: com 30 ou mais e `cure_for_all`, salvo e esvaziado (`vesemir_esvaziado` 3); senão, tomado / deixá-lo ir: fica e morre (em paz com `danka_truth`; senão se junta aos chamados). Grava `vesemir` |
| A decisão (dobradiça 5) | Althor (O Devorador) | Os quatro finais como ações; os de outra rota não aparecem, os trancados aparecem acinzentados com a razão, o de maior tendência vem destacado. Depois, "Quieto." (Lysenne, Wren ou alguém) e **o primeiro golpe, na arena**, contra o Devorador de Essência | `final` (laço, saber, fuga, poder); `final_por_omissao`; capítulo XV |

As condições dos finais seguem o SISTEMAS.md 4.1: **Laço**, três ou mais vozes vivas (a lanterna ou a caravana), sem `voice_lost` e sem `mercy_fire`; **Saber** (só A), Godric amparado, a resina (`resina_colhida` ou `cocoon_samples`) e `demon_nameable` ou `danka_truth`; **Fuga** (só B), Edran vivo com `edran_land_invite`, ou Lysenne e Caelith pelo pântano; **Poder**, a Estrada Imperial ou marchar com Cassian, Evelyne (`nocthera_ally` com favor) ou o cerco resistido; sem nenhum, o **Poder por omissão**. Nos roteiros de teste, a Rota A só tem o Poder aberto (Alaric) e a Rota B tem Laço (destacado) e Fuga.

### 4.33 Os ecos das secundárias

Os ecos do Cap. XIV ficam para quando as secundárias entrarem.

### 4.34 Proposta do lote 12 (o Yuri mandou seguir em 11/12/2026: "Sim, pode continuar")

- As **falas** que o capítulo não fixa (a pira, o Anel, Vesemir tomado e salvo, as quatro saídas e o primeiro golpe).
- **"Três ou mais vozes vivas"** = `voices` algumas ou muitas (a lanterna ou a caravana); "poucas" não chega a três.
- **Quem está no Anel**: os mesmos da fogueira do Cap. XII, pela estrada; Nerys também sobe se tem a flor reservada (`cure_for_all`).
- **Empate no destaque**: fica a primeira opção na ordem (Laço, Saber, Fuga, Poder); o cânone pede "a que recebeu pontos por último", e o estado ainda não guarda isso.
- **Vesemir que fica sem `danka_truth`** se junta aos chamados e conta como morto para a história.
- **Luta na arena** no fim: o primeiro golpe no **Devorador de Essência** (escamoso, ataque sombrio, vida 2 e ataque 1,1 do monstro-base); a morte dele fica para o Cap. XV, como o capítulo pede. Silhueta até a arte.
- `HISTORIA_LIBERADA` em 14: quem termina vê "No próximo capítulo, o último: a morte do Devorador, a fissura e o seu final".

### 4.35 Lote 13: o Capítulo XV, A Primeira Fissura

Fonte: `docs/narrativa/CAP_XV.md` (aprovado em 29/11/2026) e o `SISTEMAS.md` (3.4). Fecha o Ato V e a **primeira campanha**. Nas Montanhas de Althor, os pontos do Cap. XIV somem e entram quatro (O Anel, A fissura, Depois e Meses depois). Regras gerais do capítulo cumpridas: o Guardião não morre; o Devorador morre e a fissura abre em todos os finais; a voz diz "Obrigado." em todos; ninguém fica sem final (o Poder por omissão).

| Cena | O que acontece | Efeitos |
|---|---|---|
| O último golpe | O final escolhido no Cap. XIV, com a variante pelo protetor (P1 e P2: A; P3: B; P4: C) e, no Poder, pelo patrocinador. **Luta na arena** em todos: o Devorador ferido (Laço, Saber, Poder) ou um chamado na descida (Fuga, omissão) | **Laço:** A, os vigias calados e uma perda (Rhys pelo pântano, Nerys pelos Picos ou aldeias, Edran se veio ao norte; senão um chamado liberto), **nenhuma com o demônio enfraquecido em 3 ou mais**; um vigia canta tarde com `dragons_trust` / B, um vigia morre dando a chama / C, Kaldrun lidera o coro e dorme. **Saber:** relicário frágil (um vigia morre), seguro (Thalvar e as runas) ou de Kaldrun (ele morre); a fenda entreaberta. **Fuga:** com Lysenne e Caelith (pelo pântano) ou com Edran e Rhys; os vigias ressentidos, respeitosos, ou Kaldrun que diz "Vá." e morre; o selo sem vigília. **Poder:** Cassian (a Igreja governa), Evelyne (a magia legitimada e a guerra) ou Alaric (Ilaria por trás do trono); P4: Kaldrun queimado. Grava `final_variante`, `kaldrun_destino`, `relicario`, `partiu_com`, `patrocinador`, `selo` |
| A fissura | A fenda do tamanho de uma mão e o "Obrigado." com o timbre do final (ao Guardião com tristeza; a Godric com interesse; a ninguém com desdém; ao Sol com orgulho). O nome que o mundo dá: Quem Chamou, Quem Abriu a Porta, Sem Rastro, a Espada do Sol, a Lâmina de Evelyne, o Braço de Alaric. O nome público do Cap. XII colore o tom | `nome_final` |
| Depois | As cartas de epílogo: Edran, Godric, Vesemir, Lysenne e Caelith, Nerys e Bram, Rhys, Zofia e Konrad, a Igreja (Teodor e Aurelian), Cassian, Maren e Dunstan, os draconianos, Kaldrun (só P4), o Sul e o Império, Nocthera, Nythara (a dívida) e o selo. "Fim da primeira campanha." | — |
| Meses depois | O pós-créditos: num porão de Arvend, um coveiro acha um demônio dormindo; o mensageiro da Igreja sorri e não conta | `campanha_concluida` |

**A herança** (seção 6 do capítulo): o estado da história já guarda tudo o que o capítulo pede (o final e a variante, quem vive e quem morreu, as relações, os estados do mundo, os nomes, as dívidas e os conhecimentos), em `historias/{uid}`, para as atualizações lerem.

### 4.36 Os ecos das secundárias

As cartas de epílogo das secundárias (Wren, Tomm, as promessas) ficam para quando as secundárias entrarem.

### 4.37 Proposta do lote 13 (aprovado pelo Yuri em 11/12/2026: "Aprovado!")

- As **falas e as cartas de epílogo** (o capítulo dá os estados; os textos são meus).
- **Quem morre no Laço A** ("o companheiro mais fraco"): o mais exposto entre os presentes, na ordem Rhys, Nerys e Edran; sem nenhum deles, um chamado liberto. Com o demônio enfraquecido em 3 ou mais, ninguém morre (SISTEMAS.md 3.4). A perda a mais com o demônio forte (−1 ou menos) ainda não está no código.
- **O patrocinador do Poder**, quando há mais de um: Cassian, depois Evelyne, depois Alaric.
- **O nome no Poder por omissão**: "Quem Assistiu" (o capítulo não dá um).
- **As lutas na arena**: o Devorador ferido (escamoso, sombrio, vida 1,5 e ataque 1,2) e o chamado esvaziado na descida. Silhueta até a arte.
- **Os epílogos e o pós-créditos** ficam como pontos no mapa de Althor ("Depois" e "Meses depois"), com o fundo da vila e o da caverna.
- `HISTORIA_LIBERADA` em 15: no fim, o objetivo diz "A primeira campanha terminou. O que você fez, quem vive e quem você é ficam guardados para as próximas atualizações."

### 4.38 Lote S1: as missões secundárias (o motor, o Diário e as quatro do Cap. IV)

Pedido do Yuri em 11/12/2026 ("Okay, pode começar!"), depois de ver que as 60 missões estavam escritas e aprovadas, mas fora do código. Fontes: `docs/narrativa/SECUNDARIAS_PLANO.md` (as regras), os `SEC_*.md` (os textos) e o `docs/implementacao/ANEXO_B_SECUNDARIAS.md` (janelas, flags e ecos).

**O motor.**
- Uma missão é um registro em `src/rules/historia/secundarias/missoes.ts`: código, título, categoria, a janela (`abre` e `ate`, em capítulos), o acesso (`condicao`: rota, relação, quem está vivo), o gancho do Diário e a cena de conclusão. As cenas dela são cenas comuns com `missao: '<id>'`, uma por arquivo de missão (`secundarias/ex01.ts`, `hc01.ts`, `na02.ts`, `na03.ts`).
- A cena de uma missão só abre com a missão **aberta**: dentro da janela, com o acesso valendo e ainda não concluída (`src/game/historia/missoes.ts`). O servidor recusa a cena fora disso, como qualquer cena indisponível.
- A tendência das cenas de missão conta como **secundária**: no máximo +3 por eixo somando todas as missões; Saber só na Rota A e Fuga só na B, como na campanha (3.4). O teste confere que cada missão dá no máximo +1 a cada contador.
- **Quando abre** (3.8): a missão do Cap. N abre depois da cena fixa do capítulo. Proposta para o Cap. IV: a cena fixa é a primeira escolha (a rota); com a rota escolhida, as do Cap. IV abrem.
- **Quando se perde** (3.2): ao começar o capítulo seguinte ao último da janela, a missão some do mapa; se o acesso cai antes (uma morte, por exemplo), também.
- **O Diário** (botão no topo do modo, com o número de missões abertas): as missões em andamento, as disponíveis (com a localidade da próxima cena), as que ficaram para trás e as concluídas, e uma aba de **verbetes** (a lore ganha nas missões). No último capítulo da janela, a missão mostra "O tempo está acabando."; depois de fechar, "A situação mudou.", sem dizer o que se perdeu. Nada de condição, flag ou número vai para a tela.
- No mapa, o ponto com cena de missão ganha uma **pena** (a linha principal segue com o "!" dourado).

**As quatro missões** (todas abrem no Cap. IV, nas duas rotas):

| Missão | Onde | Janela | O que acontece | Flags e ecos |
|---|---|---|---|---|
| **EX-01** O Observatório da Era de Ouro | Floresta de Velária, "Torre na hera" | IV–IX | Wren (ou Dunstan) leva à torre; subir pela escada podre, pela hera ou com a corda de Dunstan (+1); a luneta, o disco das doze folhas e o diário do vigia ("O céu parou de responder. Continuo a olhar."). Levar (Saber +1), copiar (Saber +1) ou deixar | `ex01_found` (0–3), `observatory_diary`; verbete *O Observatório da Era de Ouro* |
| **HC-01** O Javali de Três Sombras | Estrada do Sul, quadro de contratos | IV–VI | O contrato, as duas pistas (a fêmea com dois leitões; a cerca que fecha o corredor ao norte) e a noite. Matar (paga 40 coroas e **luta na arena** contra a javalina), abrir a cerca ou guiá-los à floresta (Laço +1) | `hc01_clues`, `boar_killed/passed/led`, `eco_spared`; verbete *O Javali de Três Sombras*; eco no **epílogo** (Cap. XV): com `eco_spared`, uma carta sobre os bichos poupados |
| **NA-02** O Sino de Salgueira | Salgueira, campanário | IV–VIII | O badalo sumiu; os fiapos de lã levam à sineira, Agnes Tolley, que escondeu o badalo porque mudaram o toque para a Hora do Sol. Devolver sem condição (Agnes −2), negociar dois toques (+2, `bell_restored`) ou deixar escondido (+1). Ela ensina o toque "três e uma" | `bell_restored`, `bell_hidden`, `bell_pattern`; eco no **Cap. X**: com os dois toques, ela toca "três e uma" na chegada da vanguarda e a evacuação ganha minutos; morre no campanário, salvo com `salgueira_prepared`; no **Cap. XI**, o nome dela é chamado |
| **NA-03** A Dívida do Estalajadeiro | Estrada do Sul, Estalagem do Ganso Cego | IV–VI | Hobb Fennick paga há trinta anos, em serviço, a dívida a um fantasma credor. O livro de contas, a viga (o recibo) e o porão. Contar a verdade possível, mostrar só o recibo (o fantasma vira hóspede) ou pedir que ele conte (Hobb +2) | `ghost_gone`, `ghost_guest` (e `na03_recibo`, da implementação); sem ecos |

**Lugares novos.** A **Estrada do Sul** (localidade nova, só nos Caps. IV a VI): a vila de beira de estrada com o quadro de contratos, a estalagem e as hortas. O documento põe as duas missões "no caminho de Eldervar (Rota A) e de Namar (Rota B)", então ela existe nas duas rotas. A Torre na hera entra na Floresta de Velária e o campanário em Salgueira; os dois pontos só aparecem quando há cena.

**Elenco novo.** Agnes Tolley, a sineira (SEC-11); Hobb Fennick, o estalajadeiro (FIG-34); o credor (o fantasma, que não morre por efeito). Inimigo novo: a javalina das três sombras (feral, vida 1,0 e ataque 0,8).

### 4.39 Proposta do lote S1 (o Yuri mandou seguir em 12/12/2026: "Continue")

- Os **textos das cenas**, os **ganchos do Diário** e os **verbetes**: os documentos dão os passos e as falas principais; o resto é meu.
- Os **nomes**: Agnes Tolley (a sineira), Hobb Fennick (o estalajadeiro) e a localidade **Estrada do Sul** (os documentos só dão os códigos SEC-11 e FIG-34 e "a vila de beira de estrada").
- **Quando abrem** as do Cap. IV: com a rota escolhida (a primeira escolha como "cena fixa" do capítulo).
- Os avisos do Diário: **"O tempo está acabando."** no último capítulo da janela e **"A situação mudou."** depois.
- No **NA-02**, o toque "três e uma" também é ensinado quando o badalo fica escondido (a sineira bate o toque na mesa); com o badalo devolvido sem condição, ela não ensina.
- No **NA-03**, se o jogador não examina a viga, a cena o leva até ela (o recibo é necessário para o fim).
- **Matar a javalina** abre uma luta na arena (o documento só diz que ela rosna; ela luta quando o Guardião avança).
- A carta de epílogo dos bichos poupados ("Ver antes se não é mãe"), que por enquanto só conta o HC-01.
- Arte provisória por código: os fundos da torre e da estalagem.

### 4.40 Lote S2: as outras quatro do Cap. IV (IN-04, NA-01, NA-04, PE-07)

Pedido do Yuri em 12/12/2026 ("Continue", depois do lote S1). São as quatro do Cap. IV que dependem de um lugar ou de uma pessoa ainda fora do mapa nesse capítulo: o Conselho (só na Rota A), a Bacia de Elaris, Trigalva e Rhys.

| Missão | Onde | Janela e acesso | O que acontece | Flags e ecos |
|---|---|---|---|---|
| **IN-04** O Veneno do Jardim | Eldervar, "Chafariz" do paço | IV–VI, **só Rota A**, depois da primeira sessão do Conselho | Alaric pede uma testemunha neutra: o secretário de Ingvar caiu no chafariz com a boca azul. A taça (erva-de-rato), os três criados (o vinho com os selos do paço; o assistente de Tamsyn que não conhece venenos) e a copa (a dose pesada demais: queria deixá-lo doente). **Com 3 ou mais pistas**, a copeira, Elsie Marrow, confessa (o irmão morreu numa incursão das Ilhas); **com menos**, só um palpite, e o palpite errado vira briga no Conselho. Fim: contar a Alaric em particular (Alaric +1, Laço +1), "vinho estragado" (Hugh +1) ou deixar a sessão acusar (Brenna −1) | `in04_clues` (0–4), `poison_alaric/accident/blame`; eco na **resolução do Conselho** (Cap. IV): com `poison_blame`, Ingvar chega ofendido; com `poison_accident`, o salão está mais calmo |
| **NA-01** A Noiva do Barqueiro | Bacia de Elaris, "Cais enfeitado" | IV–VI, nas duas rotas | A noiva, Ysolde Varr, de uma família de noivas do rio, não desce da barca: a cheia levou a mãe dela na semana em que desceu. O noivo, Tam Rendle, puxa o Guardião. Perguntar o que ela quer (+2), dizer que o rio não cobra (−1) ou ouvir (+1). Fim: a casa na água (+2, Laço +1), a passarela (Laço +1), convencê-la a descer ou deixar como está | `river_home`, `river_bridge`, `bride_landed`; verbete *As noivas do rio*; eco no **Cap. IX** (a Ponte de Avelorn): a lamparina na casa ou na passarela, ou a noiva na margem com uma criança no colo; sem eco no "deixado" |
| **NA-04** A Herdeira do Moinho | Trigalva, "Moinho" | IV–VI, nas duas rotas | Bertil Haske mantém as mós e não sabe ler números; Nell Haske mantém o livro e junta dinheiro para um navio. Ouvir a irmã (+1), o irmão (+1) ou os dois (+1 cada; a briga recomeça). As duas descobertas (o livro e as mós) e a proposta: compra em prestações ou um ano (Laço +1), o lado dela (vende e parte) ou o dele (ela fica, ressentida) | `mill_buyout`, `mill_year`, `mill_sold`, `mill_stay`; eco no **Cap. XI** (a vontade de Edran): carroças fugindo da planície contam que o moinho queimou (vendido) ou está de pé (alguém ficou) |
| **PE-07** O Nome que Quero Ter | Salgueira, "Taverna do Vau", e a Floresta de Velária, "Toca no barranco" | IV–XI; Rhys ≥ 8 e vivo, depois de conhecê-lo (Cap. V); na **Rota B, só até o Cap. VI** | O menestrel, Corin Bellweather, canta o Velho Cobre e pede o próximo verso; Rhys se levanta (na Rota B, Edran manda sentar; na A, Dunstan franze a testa na Estação). O rastro ao contrário: corrigir (+1), deixar errar ou contar a quem o ensinou (−2). A toca: o urso velho e quase cego numa armadilha antiga. Deixar Rhys matá-lo (+2; **luta na arena**, o golpe final é de Rhys), soltá-lo (+1) ou acabar em silêncio e dar o crédito a Rhys (+3; **luta na arena**, sozinho) | `rhys_name` (killed, spared, borrowed), `rhys_known`; verbete *A balada do Velho Cobre*; ecos na **fogueira do Cap. XII** (Rota B: a fala de Rhys muda) e na **carta de Rhys no epílogo** (Rota B: a balada com o verso de Rhys, ou sem) |

**Lugares novos.** A **Bacia de Elaris** (localidade nova, nas duas rotas, a leste de Eldervar), com o cais (só com cena) e a margem. Por enquanto ela só aparece nos Caps. IV a VI (a janela do NA-01), um pouco ao norte de onde Eldraven fica (no lote S3 ela foi para cima, porque Eldraven agora pode abrir no Cap. V para o IN-03); quando as outras missões do rio entrarem (EX-03, HC-03, NA-09 e PE-14), a posição volta a ser vista. **Trigalva** passa a abrir também nos Caps. IV a VI, com a rota escolhida (fecha nos Caps. VII e VIII e volta no IX); o terreno de Edran só aparece a partir do Cap. IX. Pontos novos (só com cena): o Chafariz do paço (Rota A), a Taverna do Vau em Salgueira e a Toca no barranco na Floresta de Velária.

**Elenco novo.** Elsie Marrow, a copeira (FIG-18); Ysolde Varr, a noiva (SEC-9); Tam Rendle, o noivo (SEC-10); Bertil e Nell Haske, os irmãos do moinho (FIG-35 e FIG-36); Corin Bellweather, o menestrel (SEC-5). O secretário de Ingvar, o pajem de Lucan e o assistente de Tamsyn (FIG-15 a FIG-17) não falam em cena, então ficaram sem nome. Inimigo novo: **o Velho Cobre** (feral, vida 1,1 e ataque 0,8).

### 4.41 Proposta do lote S2 (aprovada pelo Yuri em 12/12/2026: "Aprovo, pode continuar")

- Os **textos das cenas**, os **ganchos do Diário**, os dois **verbetes** e os **nomes** do elenco novo (os documentos só dão os códigos).
- No **IN-04**, a ordem dos interrogatórios não dá tendência: o documento põe Laço +1 em "a copeira primeiro", mas a linha de Tendência da missão só lista "Alaric decide", e o teto da missão é +1 por eixo. A regra das pistas: com 3 ou mais das 4, a copeira confessa; com menos, um palpite (acertar leva à confissão; errar marca `poison_blame` e Brenna −1, sem a copeira descoberta).
- No **IN-04**, a missão abre depois da primeira sessão do Conselho; o eco na resolução só aparece se o jogador fizer a missão antes da resolução (na mesma noite).
- No **PE-07**, a **luta na arena** (regra fixa: batalha é na arena): quando o urso morre, a corrente velha arrebenta e ele luta uma última vez. O documento só diz que Rhys o mata ou que o Guardião "acaba o trabalho".
- No **PE-07**, o acesso exige ter conhecido Rhys (Cap. V nas duas rotas), então a missão aparece no Diário só a partir dali, mesmo abrindo "no Cap. IV". Na Rota B, ela some do Diário no Cap. VII se não foi começada (o motor ainda não tem janela diferente por rota); se foi começada, fica "a situação mudou".
- O eco do **Cap. X** do PE-07 (Rhys herói local com `rhys_known`) ficou para depois: o capítulo não tem hoje uma cena onde ele caiba sem mudar a linha principal.
- No **NA-04**, a ligação com o PE-09 (a história do moinho para Evelyne) ficou de fora, como o documento pede, até o Yuri aprovar.
- **Trigalva** abre nos Caps. IV a VI para o NA-04 (antes, só no IX).
- Arte provisória por código: os fundos **rio** (a bacia com a barca de casamento) e **moinho** (o moinho na planície de trigo).

### 4.42 Lote S3: as dos Caps. V e VI (PE-09, PE-11, IN-03, IN-01, PE-13)

Pedido do Yuri em 12/12/2026 ("Aprovo, pode continuar", depois do lote S2). O PE-09 e o PE-11 nascem do Conselho; como o Conselho é no Cap. IV no jogo, as duas **abrem no Cap. IV** (proposta).

| Missão | Onde | Janela e acesso | O que acontece | Flags e ecos |
|---|---|---|---|---|
| **PE-09** A Carta para Lysenne | Eldervar, "Jardim" e "Aposentos de Nocthera" (novo, só com cena) | IV–VI, **só Rota A**, depois do jardim; laço com Lysenne ou Lysenne ≥ 10 | Evelyne: "Uma coisa que não é uma ordem. Entregue isto à minha irmã. Não leia." Lysenne pergunta o que diz. **Escolha importante**: ler com ela (Lysenne +1; a linha riscada "Lysenne, eu devia ter perguntado... Desculpa por—"), dizer que não leu (Evelyne +1) ou mentir que ela sente falta (Lysenne +2). De noite, Evelyne: "Ela leu?" (verdade +1; mentir; não responder; ou, **com o NA-04 concluído**, contar dos irmãos do moinho, +1). Caelith, no corredor: proteger as duas (+2), "ela decide" (+1) ou calar. Laço +1 uma vez só (carta lida, verdade ou promessa) | `lysenne_letter` (read, refused, lied), `evelyne_told_truth`, `evelyne_mill`, `caelith_promise`; ecos no **Cap. XI** (a fuga: Lysenne conta que abriu a carta, se você mentiu; Caelith lembra a promessa; avisar Evelyne custa −4 em vez de −3 se você leu a carta com ela), na **fogueira do Cap. XII** (a carta dobrada em quatro, ou o envelope ainda fechado) e na **carta de Lysenne no epílogo** (final Laço: "O que você quer?", com o moinho; a resposta sem fim; a carta que nunca foi cobrada) |
| **PE-11** O Arquimago que Ninguém Ouve | Eldervar, "Galeria", e Estrada para Eldervar, "Colina das Três Estacas" (novo) | IV–IX, **só Rota A**, depois de Orlan; Orlan vivo e ≥ 8 | Orlan mostra o mapa das Três Estacas, a vila de oitenta almas que sumiu numa noite: "Eles não morreram. Entraram na terra, como quem tem endereço." O que você viu (+2), o que acha (+1) ou ouvir (+1). No campo, o capim mais verde em círculo e, a um palmo, **vidro negro em anel**. **Escolha importante**: as notas a Evelyne (+1, Poder +1), a Godric (+2, Saber +1, se vivo) ou a ninguém (+1). Orlan dorme no cavalo na volta | `orlan_field`, `orlan_glass`, `orlan_notes` (evelyne, godric, none); verbete *As Três Estacas*; eco no **Saber do Cap. XIV**: Godric tira o caderno de Orlan, com a página nove corrigida |
| **IN-03** O Escriturário de Eldraven | Eldraven, "Escritório do escrivão" (novo) | V–VIII, nas duas rotas; Piers ≥ 10 | Piers: "Alguém matou um homem que contava grão. Isso é ruim para os dois lados." O escritório (o livro rasgado, pista), o corpo de Aldo Penwick e a janela. Os suspeitos: o rival da guilda (grita demais), a agente imperial (álibi, pista) e o ajudante, Wat Ferrow (não conta até dez, pista). De noite, Wat confessa que copiava para Gil Marrock, homem de Piers; na casa de Piers, o **segundo livro** (vende aos dois lados, pista). **Escolha importante**: expor (Piers −3; **trancada sem 3 pistas**: "Sem provas, ninguém em Eldervar vai ouvir."), acobertar (Piers +2, os depósitos de graça, Poder +1) ou exigir que ele entregue o Gil | `in03_clues` (0–4), `piers_exposed`, `piers_covered`, `piers_handed`; eco no **mercador do Cap. IX**: a banca fechada com tábuas e uma vendedora de especiarias que vende os depósitos; os depósitos de graça; ou o Gil na cadeia, e a conversa normal |
| **IN-01** O Desaparecido de Namar | Charcos de Namar, "Casa do pescador" (novo) | VI–VII; Rota B, ou Rota A com a dobradiça 2A em Namar ou em todos | A lanterna acesa de dia, as pegadas em linha reta para o norte (pista), a cadela que não as segue. Mirri Mossop: ele dormia de olhos abertos e ria de uma piada que contavam longe. Ouvir sem apressar (o apelido "Lontra", pista), o último dia ou o caminho. Com Bram ≥ 12, a regra da **chamada** de Namar (pista). A água parada como vidro (pista); Hal Mossop de pé na água, ouvindo. **Escolha importante**: o apelido (trancado sem tê-lo ouvido; ele volta; Laço +1), o nome de batismo (volta com 3 pistas; sem elas, segurar ou deixar), **segurá-lo à força (luta na arena)** ou deixá-lo ir | `in01_clues` (0–4), `in01_nickname`, `namar_called`, `namar_dragged`, `namar_lost`; eco no **ritual do Cap. VIII** (a voz): você já viu funcionar, Nerys +1 |
| **PE-13** O Livro no Poço de Brejo-Alto | Salgueira, "Sótão atrás do poço" e "Caminho de Brejo-Alto" (novos) | VI–VIII, nas duas rotas; Tobias vivo e ≥ 10; antes de Cassian chegar | O primeiro encontro com Tobias, mago escondido: um livro no fundo de um poço vigiado pela Igreja, sem magia. Aceitar (+2), perguntar do livro (+1) ou pôr condição. No poço: Tobias distrai o sacristão (+1; **a Igreja vê o rosto coberto**), pagar (+1) ou esperar a noite (+2). O livro é uma proteção de soleira. **Escolha importante**: desenhar em volta do sótão (Laço +1), guardar ou queimar (Tobias −2) | `seen_by_church`, `tobias_book`, `tobias_ward`, `tobias_ward_stay`; eco no **Cap. VIII** (Cassian chega): o sacristão conta do homem de rosto coberto; se você já conhece Tobias, ele te puxa para o sótão; com a proteção, uma **opção nova**: ele fica em Salgueira, atrás da linha de giz e sal (+2, Laço +1) |

**Lugares novos.** **Eldraven** abre nos Caps. V a VIII só para o IN-03 (Piers ≥ 10, até a missão acabar), com o escritório do escrivão; a tenda de Ilse e o campo dos sem-pedra continuam só a partir do IX. A **Bacia de Elaris** subiu no mapa (para não cobrir Eldraven). Pontos novos (só com cena): os Aposentos de Nocthera (Rota A), a Colina das Três Estacas, a Casa do pescador, o Sótão atrás do poço e o Caminho de Brejo-Alto.

**Elenco novo.** Wat Ferrow, o ajudante (IN-03); Mirri Mossop, a mulher do pescador (IN-01); sem fala em cena, Aldo Penwick (o morto), Gil Marrock (o homem de Piers) e Hal Mossop (o pescador). Inimigo novo: **o pescador chamado** (orgânico, vida 0,8 e ataque 0,6: luta para voltar à água). O noivo do NA-01 passou a se chamar **Tam Rendle** ("Corrow" já é o sobrenome de Ilse).

### 4.43 Proposta do lote S3 (aprovada pelo Yuri em 12/12/2026: "Perfeito, continue")

- Os **textos das cenas**, os **ganchos do Diário**, o verbete *As Três Estacas* e os **nomes** novos (Wat Ferrow, Mirri e Hal Mossop, Aldo Penwick, Gil Marrock, Tam Rendle, o apelido "Lontra").
- O **PE-09** e o **PE-11** abrem no Cap. IV (o Conselho do jogo); o PE-11 vai até o IX, enquanto Orlan vive.
- No **PE-09**, o Laço +1 vem uma vez só, com qualquer um dos três gestos (carta lida, verdade a Evelyne, promessa a Caelith), por causa do teto de +1 por eixo. A ligação com o NA-04 (a história do moinho) entrou como opção que só aparece com o NA-04 concluído; o eco no epílogo vale no final Laço.
- No **Cap. XI**, "Avisar Evelyne" tem duas versões (a mesma frase): −4 se você leu a carta com Lysenne, −3 nos outros casos.
- No **IN-03**, a pista do rival da guilda é falsa (só cor), e as outras três dão as pistas; acobertar Piers dá Poder +1 e os depósitos de graça; o eco do Cap. IX troca a cena do mercador conforme o fim.
- No **IN-01**, ouvir a mulher sem pressa não dá tendência (a linha da missão só lista "chamado de volta"); o nome de batismo funciona com 3 pistas ou mais; **segurar à força é luta na arena** (regra fixa) e deixa o pescador vivo, mas dormindo cada vez mais. O pescador só *ouve*: nada mostra o parasita.
- No **PE-13**, a distração **sempre** faz a Igreja ver o rosto coberto (sem sorteio); a opção nova do Cap. VIII só existe com a proteção desenhada; sem o PE-13, a cena de Cassian é a mesma de antes.
- O eco do PE-11 no Cap. XI ficou de fora: Orlan não aparece nos Caps. X a XV.
- Arte provisória por código: o fundo **escritório** (estante, mesa com livros de contas, janela), usado também no sótão de Tobias.

### 4.44 Lote S4: as do regresso da serra (PE-02, PE-03, PE-05, PE-06, PE-08, IN-08)

Pedido do Yuri em 12/12/2026 ("Perfeito, continue", depois do lote S3). O Cap. VII é inteiro na serra, então as seis **abrem no Cap. VIII, depois do regresso** (`c08-regresso`) — proposta.

| Missão | Onde | Janela e acesso | O que acontece | Flags e ecos |
|---|---|---|---|---|
| **PE-02** O Jantar de Godric | Salgueira, "Cozinha dos Hawkins" (novo), e Estação, "Sala de Godric" | VIII–IX, nas duas rotas; Godric vivo; Maren ≥ 10 | Maren põe a mesa com três pratos: "Diga a ele que é às seis. Só isso." Na sala, Godric e os papéis. O recado: seco, a verdade (Maren esperando, Wren desenhando a cadeira; Godric +1) ou **mentir a Maren** que ele vem (Maren +2). O jantar: com a verdade e Godric ≥ 15, ele vem às seis (Godric +2, Maren +2); só o recado seco com Godric ≥ 15, ou a verdade com menos, ele chega quase à meia-noite (+1, +1); senão, não vem (Maren +1). A mentira é descoberta no dia seguinte (Maren −3). A cadeira continua posta se ele veio | `pe02_recado`, `godric_came`, `godric_came_late`, `maren_chair` (kept, ended), `maren_lied_to`; eco no **Cap. XI** (Godric: "Eu jantei. Uma vez."; a terceira cadeira tirada da mesa) |
| **PE-03** As Cartas de Loric | Estação, "Quarto de Godric" (novo) | VIII–IX, **só Rota A**; Godric vivo e ≥ 20 | Godric mostra a caixa de cartas do irmão morto, Loric: sete, nunca abertas. Ajudar (+1), perguntar ou esperar. **Escolha importante**: ler as sete com ele (Godric +3, Saber +1; Loric escreve que procurar sozinho foi o erro dele), deixá-lo ler sozinho (+1) ou **queimá-las com ele** (Godric −2, Laço +1) | `loric_letters_shared`, `loric_letters_burned`; ecos no **Cap. XI** ("não se faz isso sozinho") e no **Saber do Cap. XIV** ("Procure, Godric. Mas procure acompanhado.") |
| **PE-05** A Irmã de Vesemir | Estação, "Sala da cria"; Eldraven, "Registro da paróquia" (novo) e "Campo dos sem-pedra" | VIII–IX, nas duas rotas; Vesemir vivo e ≥ 20 | Vesemir pede para ir a Eldraven: Danka, a irmã, foi enterrada sem pedra. No registro, Silas Brook acha a linha: "menina, oito anos, afogada no moinho". A pedra: paga (+2), esculpida por Vesemir (+1) ou nenhuma (−1). No campo, o nome: calar e deixar que ele escreva (+2), pedir que diga em voz alta (+1) — os dois dão o nome — ou dizer que ela entenderia (+1, sem nome) | `danka_grave`, `danka_stone`, `danka_named`; ecos no **Cap. XI** (o pássaro de madeira na cova de Wren: ele já fez isso uma vez) e no **Cap. XIII**: com o nome, uma **opção nova** diante de Danka ("Você não é ela. Ela está em Eldraven, com nome e pedra"; `danka` = nomeou, Vesemir +1, Laço +1) |
| **PE-06** A Memória de Edran | Charcos de Namar, "Horta de Nerys" (novo); Salgueira, "Casa da viúva" (novo) e "Casa dos Hawkins"; Estação, "Pátio" | **Só no Cap. VIII, só Rota A**, antes do ritual (`c08-voz`); Nerys ≥ 10 | Nerys: para chamar Edran de volta, a voz precisa saber de onde ele veio. Três lembranças: a viúva Hedda Lark e a jarra de mel que ele consertou (contar a ele, +2), Wren e a cerca, Dunstan e o mapa errado no pátio. Nerys conta quantas você trouxe | `edran_known` (0–3), `widow_jar`, `edran_told_jar`; eco no **ritual do Cap. VIII**: com as três, "Siga de volta ao começo" e Edran abre os olhos e diz "Parceiro" (+2); com duas e Edran ≥ 20 (ou Edran ≥ 25), "Parceiro"; senão, a fala de sempre. No **epílogo** (partiu com Edran), a jarra de mel da viúva na janela |
| **PE-08** O Santuário de Dunstan | Estação, "Santuário do Sol" (novo) | VIII–IX, nas duas rotas; Dunstan vivo e ≥ 10 | O telhado do santuário de cobre que Dunstan fez há trinta anos (na Rota B, Edran: "Ainda reza para o que não responde?" — "Responde. Só não do jeito que você quer."). O irmão Mathis Oren, sincero, pede os nomes de quem ouviu "um som estranho", para abençoá-los. **Escolha importante**: ajudar Dunstan a enganar (+2), dar nomes que não importam (+1) ou **pedir que obedeça** (−1; ele dita Wren e Maren). De noite, ficar com ele (+2, Laço +1) ou não | `dunstan_lied`, `dunstan_obeyed`; eco no **Cap. X**: obedeceu, ele vê o irmão Mathis entre os incendiários, solta a forquilha ("Eu dei os nomes") e não luta; mentiu, "a rachadura já estava ali" e ele luta sem rezar; nas cinzas, "Eu os abençoei" |
| **IN-08** O Mapa Adulterado | Eldraven, "Loja do cartógrafo" e "Prensa" (novos) | **Só no Cap. VIII**, nas duas rotas | Bastian Orme: "Meu mapa mudou. Eu não o mudei." Duas cópias: as rotas do leste somem (pista), a data de impressão com um ano de diferença ("erro de cópia", pista), a tinta (só cor). Na prensa, Ida Fell e a ordem do homem de terno cinza com o **selo da guilda** (pista). Falar com a guilda, perguntar a Piers (com o IN-03 e Piers acobertado ou entregando o Gil) ou seguir sozinho. **Escolha importante**: restaurar as rotas em todas as cópias (Piers −1), deixar a guilda esconder ou dar uma cópia verdadeira **só a Godric** (Saber +1 só na Rota A) | `in08_clues` (0–3), `map_restored`, `map_hidden`, `map_private`; eco no **conselho do Cap. IX**: com o mapa restaurado ou com Godric, o corredor do leste fecha o desenho; senão, Godric acha o leste "vazio demais" |

**Lugares novos.** Na Estação, o **Quarto de Godric** e o **Santuário do Sol**; em Salgueira, a **Cozinha dos Hawkins** e a **Casa da viúva**; nos Charcos, a **Horta de Nerys**; em Eldraven, o **Registro da paróquia**, a **Loja do cartógrafo** e a **Prensa** (todos só com cena). **Eldraven** passa a abrir no Cap. VIII inteiro (as missões do regresso), além da janela do IN-03 nos Caps. V a VII; o campo dos sem-pedra aparece no Cap. VIII só depois do registro do PE-05.

**Elenco novo.** Silas Brook, o escrivão da paróquia; Hedda Lark, a viúva; o irmão Mathis Oren, clérigo itinerante; Bastian Orme, o cartógrafo; Ida Fell, a impressora. Sem fala: Loric (o irmão de Godric, nas cartas) e o homem de terno cinza.

### 4.45 Proposta do lote S4 (aprovada pelo Yuri em 13/12/2026: "Sim aprovado, pode continuar")

- Os **textos das cenas**, os **ganchos do Diário** e os **nomes** novos (Silas Brook, Hedda Lark, Mathis Oren, Bastian Orme, Ida Fell; o conteúdo das cartas de Loric).
- As seis **abrem no Cap. VIII** (com o regresso), porque o Cap. VII é todo na serra; PE-06 e IN-08 fecham no fim do VIII (a PE-06 já fecha no ritual), as outras no fim do IX.
- **PE-02:** a regra do jantar (a verdade e Godric ≥ 15 trazem Godric às seis; a mentira nunca o traz); a condição Maren ≥ 10.
- **PE-05:** o nome de Danka vale tanto calando quanto pedindo em voz alta; a opção nova do Cap. XIII dá Laço +1 (proposta).
- **PE-08:** no Cap. X, a diferença é só de texto (Dunstan sobrevive e recebe o posto no Cap. XI do mesmo jeito); o irmão Mathis acredita no que diz e a missão não conta nada sobre a Igreja além do que o jogador já vê.
- **IN-08:** a cópia a Godric existe em duas versões (a mesma frase), com Saber +1 só na Rota A, como pede o plano.
- Arte provisória por código: os fundos **cozinha** (mesa com três pratos, vela, fogão) e **campo** (pasto com montinhos baixos); as cores dos 5 retratos novos.

### 4.46 Lote S5: as da Bacia de Elaris (EX-03, HC-03, NA-09, PE-14, IN-02)

Pedido do Yuri em 13/12/2026 ("Sim aprovado, pode continuar", depois do lote S4). Como as do S4, as cinco **abrem no Cap. VIII, depois do regresso** (o plano diz Cap. VII, que no jogo é todo na serra) e fecham ao começar o Cap. X — proposta. Todas nas duas rotas.

| Missão | Onde | Acesso | O que acontece | Flags e ecos |
|---|---|---|---|---|
| **EX-03** O Cemitério de Navios | Bacia de Elaris, "Leito seco" (novo) | — | Dez cascos na lama de um rio que encolheu. Atravessar pelo meio, pela margem ou com Odo (+1). O diário do capitão: "O céu ficou vermelho. O rio recuou como quem tem medo." Doze cartas não entregues. Na proa, "…QUIETA". **Escolha importante**: entregar as cartas (Laço +1; só uma família está viva, e a neta, Tilde Marsh, era "o menino da carta"), levar o diário a Godric, ou deixar tudo | `ex03_found` (0–3), `ships_letters`, `ships_diary`; verbete *O Rio que Foi Embora*; sem ecos |
| **HC-03** O Siluro de Elaris | Bacia de Elaris, "Balsa" (novo) | Odo vivo | Contrato de Odo (vinte coroas): o cabo da balsa preso. As ovas (pista) e, embaixo, a velha cega em cima delas: a última grande fêmea do trecho (pista). Odo hesita: contrato é contrato, contar o que viu (+1) ou "a escolha é sua" (+2). **Escolha importante**: **matar (luta na arena)**, mudar o cabo rio acima (Odo +2, Laço +1) ou esperar a desova (Odo +1); as duas últimas somam em `eco_spared` | `hc03_clues` (0–2), `siluro_killed`, `siluro_moved`, `siluro_waited`, `eco_spared`; verbete *O Siluro de Elaris*; eco na **ponte do Cap. IX** (Odo: "nunca mais vi peixe grande", ou os filhotes da velha) e no epílogo do mundo, pelo contador |
| **NA-09** O Jogo de Dados com a Morte | Bacia de Elaris, "Balsa" e "Cais de tábua" (novo) | Odo vivo e ≥ 14 | O primo de Odo, Pip, apostou três anos de vida com "a Morte" e definha. No cais, na noite sem lua, um mascarado de cera com dados pesados. Observar, jogar ou falar com os apostadores. **Escolha importante**: expor os dados (Odo +2), ganhar com dados limpos (+1) ou pagar as dívidas (+1). O primo melhora; o mascarado: "Eu só vendia o que já estava contado." | `dice_exposed`, `dice_won`, `dice_paid`; sem tendência nem ecos |
| **PE-14** O Hospital Sem Nomes | Bacia de Elaris, "Hospital" (novo) | Aurelian vivo e ≥ 15 | Onze mortos sem nome, que caminharam para o norte e caíram. A irmã Brígida e os pertences (+1). Investigar a ferradura, o fecho de sela e o dente de ouro; em três dias, os onze têm nome. **Escolha importante**: a verdade às famílias (Laço +1), "morreu de febre" (Aurelian +2) ou perguntar a cada uma (Aurelian +1, Laço +1). Aurelian estranha que os chamados pelo nome reagiam: contar o método de Namar (+2) ou guardar. No fim, ele diz os onze nomes em voz alta, com você ao lado | `hospital_names` (0–11), `hospital_truth` (truth, lie, ask), `aurelian_told_cure`; ecos no **conselho do Cap. IX** (com o método ou sem a mentira, Aurelian: "Só me diga onde") e na dissidência dos **Caps. XII e XIV** (os onze nomes) |
| **IN-02** Os Condenados que Sumiram | Bacia de Elaris, "Cadeia" (novo) | — | O prefeito Osric Venn: três condenados sumiram de uma cela trancada na véspera da pira. A cela morna com cheiro de incenso (pista); o carcereiro, Hamm Coll, lembra três irmãos de branco com uma padiola (pista); acreditar (+1), desconfiar (−1) ou ajudar (+2). O carimbo do escritório dos arquivos, igual ao de qualquer papel (pista), no caderno de Tobias se você o conhece. **Escolha importante**: a Cassian como fuga, a Aurelian como transferência, à vila como suborno (o carcereiro é preso) ou a ninguém. Termina com uma suspeita, nunca com uma resposta | `in02_clues` (0–3), `condemned_report` (cassian, aurelian, town, none); eco na **chegada de Cassian no Cap. VIII**, se o relatório chegou antes: Cassian vai "olhar cada sótão", ou Aurelian pede cuidado |

**Lugares.** A **Bacia de Elaris** volta ao mapa nos Caps. VIII e IX, com o Hospital, a Cadeia, a Balsa, o Leito seco e o Cais de tábua (todos só com cena).

**Elenco novo.** Tilde Marsh (a neta), Pip Wickham (o primo de Odo), o mascarado, a irmã Brígida Hale, o carcereiro Hamm Coll e o prefeito Osric Venn. Inimigo novo: **o siluro de Elaris** (orgânico, vida 1,3 e ataque 0,5: ela mal se defende).

### 4.47 Proposta do lote S5 (aprovada pelo Yuri em 13/12/2026: "Pode continuar")

- Os **textos**, os **ganchos**, os dois verbetes e os **nomes** novos (Tilde e Ada Marsh, Pip Wickham, Brígida Hale, Hamm Coll, Osric Venn; os mortos Brennan e Fenn).
- As cinco abrem no Cap. VIII, com o regresso, e fecham no fim do IX. Em Rota B, o PE-14 é o primeiro encontro com Aurelian, e o HC-03 e o NA-09 podem ser o primeiro com Odo.
- **HC-03:** matar o siluro é **luta na arena** (regra fixa); o Laço vem só de mudar o cabo.
- **PE-14:** contar o método **não** liga `church_knows_nerys` (o plano fala em "risco" e a flag hoje não muda nada depois do Cap. VI); o eco do Cap. IX é só de texto (a opção Aurelian não tem custo no jogo); os onze nomes acham-se com duas pistas de três.
- **IN-02:** a presença da Igreja na Bacia é o hospital de Aurelian; o eco de Cassian só vale se a missão for feita antes de ele chegar a Salgueira; nenhuma pista aponta para uma pessoa.
- Arte provisória por código: os fundos **cascos** (os navios na lama), **hospital** (a ala com os leitos) e **cela** (pedra, palha e vela).

### 4.48 Lote S6: as outras do Cap. VII (EX-02, EX-04, EX-05, HC-02, IN-05, NA-06, NA-07)

Pedido do Yuri em 13/12/2026 ("Pode continuar", depois do lote S5). Como as do S4 e do S5, as sete **abrem no Cap. VIII, depois do regresso** e fecham ao começar o Cap. X — proposta. Todas nas duas rotas.

| Missão | Onde | Acesso | O que acontece | Flags e ecos |
|---|---|---|---|---|
| **EX-02** A Gruta das Lanternas | Charcos de Namar, "Gruta na margem" (novo) | Bram vivo e ≥ 12 | A maré mais baixa do ano abre uma gruta. Esperar, entrar andando ou ir no barco de Bram (+1). As lanternas só acendem com nomes ditos por outra pessoa; as paredes têm milhares de nomes do Dia que Sangrou; no fundo, uma lanterna de etiqueta em branco, "para quem o lago ainda não trouxe". **Escolha importante**: levar a lanterna, deixar ou escrever um nome (Laço +1) | `ex02_found` (0–3), `gruta_lantern`, `gruta_named`; verbete *A Gruta das Lanternas*; sem ecos por enquanto |
| **EX-04** Os Marcos de Arvend | Planícies de Arvend (localidade nova), "Marcos de pedra" | — | Pedras de marco no trigo. A pé, do outeiro (estão em fila, de sul para norte) ou com Thalvar (+1). As datas da Era de Prata, a marca da garra de Kaldrun, o olho aberto sobre a raiz. **Escolha importante**: a cópia para Godric (Saber +1, só na Rota A), para Thalvar (+2) ou guardar | `ex04_found` (0–3), `marks_godric`, `marks_thalvar`; verbete *Os Marcos de Arvend*; eco no **conselho do Cap. IX** (Godric: "Esses corredores são antigos") |
| **EX-05** A Capela Selada | Trigalva, "Capela no vale" (novo) | Nerys ou Godric vivos | Uma capela selada a chumbo por fora, com o sol de três raios de uma ordem que perdeu uma disputa antiga. Pelo portão (Nerys ou Godric rompe o selo: "era para ninguém sair"), pela janela ou com Dunstan (+1). O mural de três sóis com o do meio raspado por dentro; o esqueleto: "O que raspei, raspei por medo." **Escolha importante**: copiar para Godric (Saber +1, só na Rota A), enterrar o morto ou deixar | `ex05_found` (0–3), `chapel_copied`, `chapel_buried`; verbete *A Capela Selada*; sem ecos. O mural não aponta para a Igreja de hoje |
| **HC-02** A Matilha Muda | Trigalva, "Redil" (novo) | — | O pastor Ned Furrow oferece trinta coroas. Os rastros retos (pista) e a ovelha viva do outro lado do morro (pista). Contar ao pastor, escrever a Nerys ou perguntar a Vesemir (+1). De noite, os lobos param e olham o norte. **Escolha importante**: **matar o líder (luta na arena)**, guardar o redil ou seguir a matilha (Saber +1 na Rota A); as duas últimas somam em `eco_spared` | `hc02_clues` (0–2), `wolves_killed`, `wolves_guarded`, `wolves_followed`, `eco_spared`; verbete *A Matilha Muda*; eco no **conselho do Cap. IX** (Nerys ou Vesemir: "Os animais também ouvem") |
| **IN-05** A Aldeia que Parou de Falar | Trigalva, "Aldeia ao norte" (novo) | — | O carroceiro Tad Rook: quarenta pessoas de pé, viradas para o norte. A menina Mira, que tem lã nos ouvidos e fala; a lã; quem dormiu longe da praça; o caderno do professor Aldous Crane ("o som começou quando os pássaros pararam"); três pistas de quatro. **Escolha importante**: lã nos ouvidos de todos, dizer os nomes a noite toda (com Nerys viva ou na Rota B; Laço +1), levá-los para o sul ou nada | `in05_clues` (0–4), `in05_wool`, `in05_names`, `in05_move`; eco no **terreno vazio do Cap. IX** (Edran: "Isso eu já vi"), se a aldeia voltou |
| **NA-06** O Julgamento do Cão | Trigalva, "Praça" (novo) | — | O chefe Garrick Holt quer um juiz de fora; a viúva Hester Moss: "Ele é o que me resta." O cão sem dentes, o corte de faca na ovelha, os vizinhos (o filho do chefe vendeu lã e carne). **Escolha importante**: expor o filho (Laço +1, chefe −2), absolver em silêncio e falar com o chefe a sós (Laço +1) ou condenar o cão (viúva −3; outra ovelha aparece morta) | `dog_cleared`, `dog_quiet`, `dog_condemned`; sem ecos por enquanto (o do cão na planície queimada fica para depois) |
| **NA-07** A Última Colheita | Planícies de Arvend, "Campo de trigo" | — | O lavrador Oswin Barrow, sessenta anos, viúvo, corta sozinho com oito foices no galpão. Perguntar do filho (+2), falar da guerra (−1) ou trabalhar calado (+1). **Escolha importante**: colher tudo (Laço +1), convencê-lo a partir (só enquanto Reth não caiu) ou deixá-lo. Ao poente: "Se alguém perguntar por mim, diga que o trigo foi cortado." | `farmer_grain`, `farmer_left`; ecos na **chamada dos nomes do Cap. XI** (se ficou, chamam Oswin Barrow) e na **caravana do Cap. XII** (os sacos de trigo na estrada ou ele mesmo, com a foice do filho) |

**Lugares.** Trigalva volta ao mapa no Cap. VIII (antes, no IX), com o Redil, a Aldeia ao norte, a Praça e a Capela no vale (todos só com cena); os Charcos de Namar ganham a Gruta na margem; e as **Planícies de Arvend** entram como localidade nova nos Caps. VIII e IX (os Marcos, o Campo de trigo e a Estrada de Reth, com a fumaça de aviso).

**Elenco novo.** Tad Rook (o carroceiro), Mira Dell (a menina da lã), Aldous Crane (o professor), Ned Furrow (o pastor), Hester Moss (a viúva do cão), Garrick Holt (o chefe de Trigalva) e Oswin Barrow (o lavrador). Inimigo novo: **o líder da matilha muda** (fera, vida 1,0 e ataque 0,9).

### 4.49 Proposta do lote S6 (aprovada pelo Yuri em 13/12/2026)

- Os **textos**, os **ganchos**, os quatro verbetes e os **nomes** novos (Tad Rook, Mira Dell, Aldous Crane, Ned Furrow, Hester Moss, Garrick Holt, Oswin Barrow e o filho dele, Tobin).
- As sete abrem no Cap. VIII, com o regresso, e fecham no fim do IX. Para isso, **Trigalva passa a abrir no Cap. VIII** (era no IX) e as **Planícies de Arvend** são uma localidade nova, ao norte, só nos Caps. VIII e IX.
- **EX-04 e EX-05:** a cópia para Godric só aparece na Rota A (o Saber da Rota A); na Rota B fica a cópia para Thalvar ou guardar.
- **HC-02:** matar o líder é **luta na arena** (regra fixa); seguir a matilha dá Saber só na Rota A.
- **IN-05:** dizer os nomes pede Nerys viva ou a Rota B (quem conhece o costume de Namar); o eco de Edran vale para qualquer desfecho menos "nada".
- **NA-06:** o Laço vem de expor ou de absolver em silêncio; examinar o cão não dá Laço (o teto de +1 por missão já vem da sentença).
- **NA-07:** se Oswin fica (colhendo ou não), ele morre quando Reth cai, e o nome dele é chamado no Cap. XI. Partir só aparece antes do Cap. IX chegar a Reth.
- Arte provisória por código: os fundos **gruta** (lanternas no teto e a água parada), **capela** (o mural de três sóis com o do meio riscado) e **trigal** (o trigo, as pedras e a torre de Reth); as cores dos 7 retratos novos.

### 4.50 Lote S7: as do Cap. VIII que faltavam e as do Cap. IX (IN-06, NA-05, NA-08, PE-01, PE-04, PE-10, IN-11, PE-15)

Pedido do Yuri em 13/12/2026 ("Aprovado pode continuar", depois do lote S6). Ao montar o S7, o Claude viu que **seis missões que o plano abre no Cap. VIII ainda não estavam no jogo**; elas entram aqui com as duas do Cap. IX, e com isso todo o Ato III tem as suas secundárias. Nenhuma tem luta (o plano não pede combate nelas).

| Missão | Onde | Acesso | O que acontece | Flags e ecos |
|---|---|---|---|---|
| **IN-06** O Livro dos Depósitos | Planícies de Arvend, "Barraca na fronteira" (novo), e a banca de Piers em Eldraven | Caps. VIII–IX; Piers vivo, ≥ 10 e já conhecido (IN-03 ou o mercador do Cap. IX) | O contrabandista Corr Vasko vende (ou mostra) um livro de contas. Piers lê: grão, óleo e tochas para uma marcha; tochas de contrato eclesiástico; depósitos na estrada de Salgueira (3 pistas). **Escolha importante**: contar a Brenna (Poder +1), a Alaric, ao povo ou a ninguém | `in06_clues` (0–3), `depots_brenna`, `depots_alaric`, `depots_rumor`, `depots_kept`; eco em **Reth (Cap. IX)**: com Brenna, o alerta chega uma hora antes, e o posto cai do mesmo jeito |
| **NA-05** O Retrato de Quem Não Posou | Salgueira, "Cavalete na praça" (novo) | Da festa ao fim do Cap. IX | A pintora Odile Varenne quer assinar o retrato e pergunta o nome. Cada um lembra uma coisa do Guardião, ninguém lembra o rosto (ir junto nas entrevistas: Laço +1). **Escolha importante**: com rosto, sem rosto (um vulto) ou sem retrato | `portrait_face`, `portrait_faceless`, `portrait_none`; eco na **fogueira dos nomes do Cap. XII** (os cartazes com o rosto, ou o vulto de costas) |
| **NA-08** O Teatro Itinerante | Salgueira, "Palco da companhia" (novo) | Só na festa (Cap. VIII) | A companhia encena A Caçada ao Dragão com o desfecho que o povo conhece (o dragão morre em P1 e P2, escapa em P3 e P4). A diretora Mabel Thorne pergunta o que houve. **Escolha importante**: a verdade, o herói e o monstro, ou o final suavizado | `legend_true`, `legend_heroic`, `legend_soft`; eco na **fogueira do Cap. XII** (com o herói, cantam a peça nas tavernas e a lenda esconde o custo) |
| **PE-01** Os Três Mirantes | Salgueira: a escola, o "Morro do lampião" e a "Pedra da Coruja" (novos) | Caps. VIII–IX; Wren viva e uma das promessas do Cap. VI | Wren precisa de uma testemunha para o caderno. Recusar encerra a missão. No morro, a viúva do moleiro, Ada Fenwick, ensina o código de luzes; na Pedra da Coruja, a luz que se apaga diferente. **Escolha importante**: "Não deixo" (esperança), "vamos ver" ou "fique com a sua mãe" | `wren_mirantes` (0–3), `light_code`, `wren_hope`, `pe01_refused`; ecos em **Reth (Cap. IX)** ("Eu chamei alguém") e no **caderno do Cap. X** (a página dos três mirantes e "Ele disse que não me deixava") |
| **PE-04** Casas de Passarinho | Trigalva, "Terreno de Edran" (agora abre no Cap. VIII com o convite) | O convite de Edran na festa; Edran vivo | A viúva Wilma Thorpe vende o terreno com medo dos campos quietos. Edran monta quatro casas de pinho e nenhum pássaro vem. **Escolha importante**: assinar a escritura (em nome dos dois, "Parceiro", com Edran 25 ou mais), deixar para depois ou "você merece" | `edran_deed`, `edran_deed_shared`; eco no **terreno do Cap. IX** (Edran: "Quatro casas. Nenhuma ocupada.") |
| **PE-10** O Plano de Ilaria | Eldervar, "Portões" (a partida e a aldeia de fronteira) | Só na Rota A; Ilaria viva e ≥ 10 | Ilaria vira "Illa", filha de moleiro, e o Guardião é o primo. Contar a Brenna (−3) ou recusar encerra a missão. Na aldeia, o chefe Bors Kettle troca grão por sal com o depósito imperial. **Escolha importante**: expor com o título dela, ameaçar ou anotar tudo (a lista: preparo do Sul +1) | `ilaria_visit` (exposed, threatened, noted), `ilaria_list`, `pe10_refused`; eco no **cerco do Cap. XI** (a lista: um espião a menos, só no texto) |
| **IN-11** O Dragão Caído | Ponte de Avelorn, "Colina do dragão" (novo) | Caps. IX–XI; o dragão atingido na ponte (`dragon_shot`), Thalvar vivo | Um sulco de duzentos passos e o dragão ainda respirando; o caçador Rolf Harrow e o mercador de escamas Simeon Gilt vendem para a Igreja e o Império (2 pistas). Contar a Thalvar o que houve na ponte (culpar a autoridade só se foi ela que atirou). **Escolha importante**: curar (Laço +1), o fim de misericórdia ou deixá-lo com Thalvar | `in11_clues` (0–2), `dragon_healed`, `dragon_mercy`, `dragon_left`; eco no **Portão de Neve do Cap. XII** (curado, um vigia a mais; misericórdia, uma crista vazia) |
| **PE-15** O Barco Sem Bandeira | **Dornavel** (localidade nova, porto da costa sul) | Caps. IX–XI; Sölva viva e ≥ 10 | Sölva tira famílias de magos das Ilhas e chama o Guardião de "o Calado". Recusar encerra a missão. O mestre-de-porto Ulric Brand e a menina marcada, Lia. Distrair, subornar ou intervir de frente (Ingvar fica sabendo). **Escolha importante**: esconder a família em Namar (Laço +1), na Estação (só no Cap. IX) ou numa estrada sem rumo | `solva_smuggle` (done, seen), `ingvar_notes`, `mage_families_namar`, `pe15_refused`; eco na **caravana do Cap. XII** (Lia e as famílias, se ficaram em Namar) |

**Lugares.** Salgueira ganha o Palco, o Cavalete, o Morro do lampião e a Pedra da Coruja; as Planícies de Arvend, a Barraca na fronteira; a Ponte de Avelorn, a Colina do dragão; e **Dornavel** entra no Sul, só enquanto o PE-15 for possível. O terreno de Edran em Trigalva abre no Cap. VIII para quem recebeu o convite.

**Elenco novo.** Corr Vasko (contrabandista), Odile Varenne (pintora), Mabel Thorne (diretora da companhia), Ada Fenwick (viúva do moleiro), Wilma Thorpe (dona do terreno), Bors Kettle (chefe da aldeia de fronteira), Rolf Harrow (caçador de escamas), Simeon Gilt (mercador de escamas), Ulric Brand (mestre-de-porto) e Lia (a menina marcada).

### 4.51 Proposta do lote S7 (aprovada pelo Yuri em 14/12/2026)

- Os **textos**, os **ganchos** e os **nomes** novos (os dez acima e **Dornavel**, o porto, que o plano deixava sem nome).
- **Janelas:** IN-06, NA-05, PE-01, PE-04 e PE-10 vão do Cap. VIII ao fim do IX; NA-08 só existe na festa (Cap. VIII); IN-11 e PE-15 vão do Cap. IX ao fim do XI.
- **Recusas que encerram:** PE-01 (recusar no telhado), PE-10 (contar a Brenna ou recusar) e PE-15 (recusar na doca); a missão fica como perdida no Diário.
- **IN-06:** contar a Brenna dá Poder +1 e o alerta de Reth chega uma hora antes, mas **Reth cai do mesmo jeito** (o cânone do Cap. IX não muda).
- **PE-10:** a lista de Ilaria vira um espião a menos no cerco, **só no texto** (a luta do cerco não muda), e soma +1 no preparo do Sul.
- **IN-11:** só existe se o dragão foi atingido na ponte; a opção de culpar a autoridade só aparece quando foi ela que atirou.
- **PE-15:** esconder na Estação só aparece no Cap. IX (depois a Estação não é segura).
- Nenhuma das oito tem luta; nenhuma pista aponta para o segredo da Igreja (as tochas do contrato eclesiástico ficam ambíguas).
- Arte provisória por código: os fundos **colina** (o sulco fumegando e o dragão vermelho caído) e **porto** (a doca à noite e o farol apagado); as cores dos 10 retratos novos.

### 4.52 Lote S8: as do Cap. X em torno de Reth e de Salgueira queimada (PE-12, NA-10, IN-09, IN-07, HC-04, HC-05)

Pedido do Yuri em 14/12/2026 ("Continue", depois do lote S7). O plano abre **onze** missões no Cap. X; o Claude as dividiu em dois lotes do tamanho dos anteriores. O S8 tem as seis ligadas à queda de Reth e à queima de Salgueira, que se cruzam (os papéis de Zofia e o soldado servem de prova na investigação de Salgueira, e quase todas ecoam na cena do Marechal). O S9 terá as outras cinco (EX-06, EX-07, EX-08, NA-11 e NA-14). Todas **abrem depois das cinzas de Salgueira** (`c10-cinzas`), nas duas rotas.

| Missão | Onde | Acesso | O que acontece | Flags e ecos |
|---|---|---|---|---|
| **PE-12** Os Papéis de Zofia | Planícies de Arvend, "Celeiro abandonado" (novo) | Zofia viva e com a ordem do Cap. X; até a cena do Marechal (Cap. XI) | Zofia, com a mão queimada, guarda as cópias das ordens: quatorze povoados, o selo de Severan e a nota "tochas fornecidas pela Igreja"; Salgueira na oitava linha. **Escolha importante**: mandar a Konrad por ela (Poder +1), levar a Alaric e Brenna (Laço +1, preparo do Sul +1), queimar ou guardar. Depois, "Se eu fosse você, o que eu seria?" | `zofia_papers` (konrad, south, burned, kept); eco na **cena do Marechal** (ele já leu a lista); guardados, são a prova escrita do IN-09 |
| **NA-10** A Pedra de Remendos | Planícies de Arvend, "Celeiro de porta barrada" (novo) | Caps. X–XII | Greta Moor esconde um soldado de dezenove anos com a perna aberta: "Só levei a tocha." Ouvir, perguntar o nome (Emil Brandt) ou acusar. **Escolha importante**: abrigá-lo (Laço +1), levá-lo como testemunha (Laço +1), devolvê-lo a Konrad sob bandeira (Poder +1, Konrad +2) ou deixar a aldeia decidir (ele é enforcado). A pedra na estrada: "Para quem é?" | `soldier_name`, `soldier_sheltered`, `soldier_witness`, `soldier_returned`, `soldier_hanged`; ecos na **cena do Marechal** (o rapaz na enfermaria, ou a corda) e no **IN-09** (o depoimento) |
| **IN-09** Quem Acendeu Salgueira | Salgueira, "Ruas queimadas" (novo) | Maren ou Dunstan vivos; Caps. X–XI | "Quero um nome." As ferraduras de Valdren, os tocos de tocha com selo eclesiástico e o estandarte do lobo de três patas: o Capitão Osmund Kray (3 pistas). Quem **mandou** só com prova (os papéis guardados ou o soldado). **Escolha importante**: o nome a Konrad (Poder +1), a Alaric (Laço +1), aos sobreviventes ou guardado | `in09_clues` (0–3), `named_burners`, `burners_konrad`, `burners_alaric`, `burners_survivors`, `burners_kept`; ecos na **cena do Marechal** (o nome na mesa) e na **sala de Godric** (o nome no mapa, se foi aos sobreviventes) |
| **IN-07** A Carta Forjada | Planícies de Arvend, "Abrigo de refugiados" (novo) | Caps. X–XII | O mensageiro Cole Ashby mostra uma carta com o selo de Alaric que diz que o rei ordenou o ataque a Reth. O selo invertido, a cera de Valdren e o escriba Lothar Fenn, pago por um capitão para copiá-la **depois** que Reth caiu (3 pistas; o capitão fica sem nome). **Escolha importante**: o escriba a Konrad (Poder +1, Konrad +2), a Alaric (Laço +1), soltá-lo ou queimar a carta | `in07_clues` (0–3), `forger_konrad`, `forger_alaric`, `forger_free`, `forger_burned`; eco na **cena do Marechal** ("Eu marchei por ela") |
| **HC-04** A Fera Queimada de Reth | Planícies de Arvend, "Carroças viradas" (novo) | Caps. X–XII | Nan Shaw oferece vinte e cinco coroas. A queimadura é de tocha, não de dragão; é um cervo enorme, meio cauterizado (2 pistas). Acalmá-lo com a voz faz ele investir: **luta na arena**, até cair exausto; atirar ou deixar água evitam a luta. **Escolha importante**: misericórdia, levá-lo à floresta (Laço +1, `eco_spared` +1) ou usá-lo de isca contra uma patrulha (ele morre) | `hc04_clues` (0–2), `stag_mercy`, `stag_led`, `stag_bait`; verbete *A Fera Queimada*; eco no epílogo pelo contador |
| **HC-05** O Contrato Duplo | Planícies de Arvend, "Clareira de Pedra-Funda" (novo) | Caps. X–XII; Corvin se vivo (senão, o Capitão Harlan Reed) | O intendente Albrecht Voss paga cinquenta pelo couro do urso-de-ferro (vira estandarte); o Capitão Reed, trinta e a dívida da aldeia. O urso é velho e nunca atacou (2 pistas). Falar com o intendente (Konrad +1), o capitão (Brenna +1) ou Corvin (+1). **Escolha importante**: matar (**luta na arena**) e dar ao Império (Poder +1, Konrad +1), a Eldervar (Laço +1, Brenna +1) ou queimar o couro; ou poupar (`eco_spared` +1) | `hc05_clues` (0–2), `bear_empire`, `bear_south`, `bear_burned`, `bear_spared`; verbete *O Urso-de-Ferro*; eco na **cena do Marechal** (o estandarte, ou o couro queimado) |

**Lugares.** As **Planícies de Arvend** ficam no mapa até o Cap. XII (eram só os Caps. VIII e IX), com cinco pontos novos; a Estrada de Reth troca a fumaça de aviso por "Nenhuma fumaça sobe de Reth" a partir do Cap. X. Salgueira ganha as Ruas queimadas.

**Elenco novo.** Cole Ashby (mensageiro de Eldervar), Lothar Fenn (o escriba), o soldado ferido (Emil Brandt, que só diz o nome se perguntarem), Greta Moor (a lavradora), Nan Shaw (a refugiada), o intendente Albrecht Voss e o Capitão Harlan Reed. Inimigos novos: **o cervo queimado de Reth** (fera, vida 0,9 e ataque 0,8) e **o urso-de-ferro** (fera, vida 1,2 e ataque 0,8).

### 4.53 Proposta do lote S8 (aprovada pelo Yuri em 14/12/2026, "Pode seguir")

- Os **textos**, os **ganchos**, os dois verbetes e os **nomes** novos (os sete acima, Pedra-Funda e o brasão de Kray, o lobo de três patas).
- **Divisão do Cap. X em dois lotes** (S8 e S9) e a **abertura depois das cinzas** de Salgueira, no meio do Cap. X (entre as cenas fixas).
- **PE-12:** fecha na cena do Marechal (não no começo do Cap. XII, como no plano), porque os papéis só fazem sentido antes dela. **Konrad não prende Zofia** (o plano deixava o risco aberto, mas ela vai junto na cena do Marechal); levar ao Sul também soma +1 no preparo do Sul.
- **IN-09:** só os papéis **guardados** servem de prova escrita (como no plano); queimados ou com Konrad, aparece "já não estão com você". Ouvir Maren primeiro dá **relação +2, não Laço**, para manter o teto de +1 por missão.
- **NA-10:** "deixar a aldeia decidir" termina em enforcamento, sem a sub-opção de impedir (quem quer impedir escolhe abrigar). O soldado aparece como "O soldado ferido" mesmo depois de dizer o nome.
- **HC-04 e HC-05:** as lutas são **na arena** (regra fixa): acalmar o cervo e matar o urso. Atirar no cervo ou deixar água não dão luta.
- **Ecos no Cap. XI** são só texto: a escolha diante de Konrad continua a mesma, com o que ele já sabe dito antes.
- Arte provisória por código: os fundos **celeiro** (por dentro, com o feno) e **cinzas** (Salgueira queimada, o salgueiro preto); as cores dos 7 retratos novos.

### 4.54 Lote S9: as outras cinco do Cap. X (EX-06, EX-07, EX-08, NA-11, NA-14)

Pedido do Yuri em 14/12/2026 ("Pode seguir", depois do lote S8). São as cinco missões do Cap. X que ficaram fora do S8: três de exploração e duas narrativas. Quatro **abrem depois das cinzas de Salgueira** (`c10-cinzas`), nas duas rotas, e vão até o fim do Cap. XII. A NA-11 é só da Rota A e vive na véspera do cerco de Eldervar.

| Missão | Onde | Abre e fecha | Cenas | O que decide | Eco |
|---|---|---|---|---|---|
| EX-06 A Escada de Kharven | Altos de Kharven (abrem agora), Arco de costelas | Caps. X–XII | `sec-ex06-escada` | Subida (trilha, escada dos pastores ou com Thalvar, +1); duas descobertas (`ex06_found`: "é um dos que vigiaram antes" e o osso morno; com o EX-04 feito, a marca do olho sobre a raiz); ficar uma noite (Laço +1, `kharven_shelter`), levar os refugiados para baixo (`kharven_led`, metade aceita) ou tirar uma lasca para Thalvar (`kharven_bone`: +2 com relação 15 ou mais; senão −2 e ele recusa) | Na Rota dos Dragões (c12-orruveth): o abrigo nas costelas e Thalvar entregando a lasca a Orruveth ("Você o trouxe para casa") |
| EX-07 O Mirante dos Mil Nomes | Trigalva, Mirante dos Nomes | Caps. X–XII | `sec-ex07-mirante` | Como subir (escada, escalar, com a velha); três descobertas (`ex07_found`: os nomes da Era de Prata, mais velhos que a Igreja e o Império; os bichos com nome na letra de Wren; "Seu Guarda" embaixo da coruja); deixar (`left`), assinar o nome de Wren ao lado (`signed`, Laço +1) ou copiar no caderno dela (`copied`, Laço +1, só com `wren_notebook`) | Na fogueira (c12-fogueira): Maren diz "Seu Guarda" se assinou e ela veio na caravana; senão, Vesemir |
| EX-08 A Rota do Sal | Eldraven, Trilha do sal | Caps. X–XII, com Piers 10 ou mais | `sec-ex08-rota` | Os seis depósitos (`salt_caches` 6), os três mais perto (3) ou o mais fundo (3); três descobertas (`ex08_found`: o livro de passagem, o nome de Ivo, a família no depósito); dividir com a família (`salt_shared`, Laço +1), trazê-la na caravana (`salt_caravan`, Laço +1) ou levar tudo (`salt_taken`) | Na caravana (c12-aldeias): com 3 depósitos ou mais, ninguém passa fome; com a família, Ivo conta os sacos |
| NA-11 O Pão de Eldervar | Eldervar, Padaria (só Rota A) | Cap. XI, entre c11-konrad e c11-cerco | `sec-na11-pao` | Ouvir Elsa (+2), lembrar do cerco (−1) ou ver a menina; pão para todos na muralha (`siege_morale` = alto, Laço +1), para Pim e os doentes (`medio`) ou o saco para Brenna (`siege_requisition`, com Brenna viva) | No cerco (c11-cerco): Brenna agradece o pão na muralha, ou a farinha no quartel, friamente |
| NA-14 O Sacristão Que Parou de Acreditar | Trigalva, Capela da aldeia | Caps. X–XII | `sec-na14-sino` | Ouvir (+1), "a fé não é dos clérigos" (+1) ou "erro de homens" (+2); pedir que fique e toque o sino (`sacristan_stays`, Laço +1), levá-lo a Aurelian (`sacristan_testimony`, Laço +1, só com `aurelian_ally`) ou deixá-lo partir (`sacristan_left`, o sino fica mudo) | No epílogo (carta da Igreja): com Aurelian e o testemunho, sem Teodor, uma diocese pequena deixa de obedecer a Valdren e o sino de Trigalva toca |

**Lugares.** Os **Altos de Kharven** abrem do Dia da Brasa ao fim do Cap. XII (estavam sempre trancados), com o Arco de costelas. Trigalva ganha o Mirante dos Nomes e a Capela da aldeia; Eldraven, a Trilha do sal; Eldervar, a Padaria (só Rota A, a partir do Cap. XI).

**Elenco novo.** Elsa Corbin (a padeira de Eldervar) e a filha, Pim; Cuthbert Lane (o sacristão de Trigalva); Ivo e a família (no texto, sem retrato). A velha do mirante, a mulher do Sul nas costelas e o pastor de Kharven são figurantes, só na narração. Nenhuma luta neste lote: as fichas não têm combate.

### 4.55 Proposta do lote S9 (aprovada pelo Yuri em 14/12/2026, "Confirmo, continue")

- Os **textos**, os **ganchos**, os três verbetes (Os Ossos de Kharven, O Mirante dos Mil Nomes, A Rota do Sal) e os **nomes** novos (Elsa Corbin, Pim, Cuthbert Lane, Ivo, a Rua do Forno).
- **NA-11 no Cap. XI:** a ficha diz "Eldervar sitiada"; o cerco é no Cap. XI, então a missão abre depois de Konrad (quando as fogueiras imperiais acendem) e se perde quando o cerco começa. O eco é **só texto**: o pão não muda o placar do cerco.
- **EX-06:** Thalvar dá o gancho com relação **10 ou mais** (senão, um pastor); a lasca é aceita com relação **15 ou mais**. Recusada, a lasca não conta (`kharven_bone` volta a falso).
- **EX-07:** a velha reconhece "a menina que vinha com vocês" do dia em que a carroça de Edran parou no riacho (Cap. IX). O eco de Maren pede que ela esteja na caravana (`maren_acompanha`); sem ela, Vesemir diz o nome.
- **EX-08:** ir direto ao depósito mais fundo conta como **3 depósitos**, para chegar ao limite do eco (3 ou mais).
- **NA-14:** o caso do epílogo entra **depois** do de Teodor (Teodor e Aurelian juntos continua valendo) e antes do de Aurelian sozinho.
- Arte provisória por código: os fundos **costelas** (o arco no alto, com a fogueira), **penhasco** (a parede de nomes) e **padaria** (o forno aceso e o catre); as cores dos 2 retratos novos.

### 4.56 Lote S10: as dos Caps. XI e XII (NA-12, NA-13, HC-06, IN-10, NA-15)

Pedido do Yuri em 14/12/2026 ("Confirmo, continue", depois do lote S9). São as duas missões que o plano abre no Cap. XI e as três do Cap. XII. NA-12 e NA-13 **abrem depois da chamada dos nomes** (`c11-nomes`) e se perdem na **partida** para o norte (`c12-partida`), porque os ecos estão na caravana e na fogueira. HC-06, IN-10 e NA-15 ficam no **Caminho ao Norte**, depois da partida.

| Missão | Onde | Abre e fecha | Cenas | O que decide | Eco |
|---|---|---|---|---|---|
| NA-12 O Funeral Sem Corpo | Salgueira, Caminho de Brejo-Alto (o povoado vizinho, que também ardeu) | Cap. XI, depois de `c11-nomes`, até a partida | `sec-na12-funeral` | Ouvir todos, só quem quer ou anotar; o rito: os dois (Laço +1), só o costume de Namar (`funeral_namar`, Laço +1) ou só a bênção (`funeral_church`); o Guardião diz o último nome, Edda, três vezes (`funeral_voice`). O clérigo é o Irmão Mathis Oren se o PE-08 foi visto; senão, um clérigo de passagem | Na caravana (c12-aldeias), os de Brejo-Alto sobem; na fogueira, as vozes não ficam "poucas"; no Anel (c14-anel), "Edda" no zumbido |
| NA-13 O Menino do Sino | Planícies de Arvend, Estrada de Reth | Cap. XI, depois de `c11-nomes`, até a partida | `sec-na13-menino` | Tam ouve a Chamada (mais alto se o demônio escapou); levá-lo junto (`bellboy_anchored`, Laço +1), deixá-lo (some numa noite), levá-lo a Nerys (`bellboy_nerys`) ou o toque *três e uma* (`bellboy_calmed`, Laço +1, só com `bell_pattern` do NA-02) | Na fogueira, Tam diz como chama o Guardião ("Aqui"); as vozes não ficam "poucas"; no Anel, o Guardião responde por ele |
| HC-06 O Gigante de Lama | Caminho ao Norte, Estrada alagada | Cap. XII, só no Caminho das Aldeias ou no Pântano (antes das Morvárias), até a fogueira | `sec-hc06-gigante` | Duas pistas (`hc06_clues`); atravessar a pé, à noite (`giant_crossed`), chamar Bram com as lanternas (`giant_lanterns`, só nas Aldeias), os dois com Laço +1 e `eco_spared` +1; ou matá-lo (`giant_killed`, **luta na arena** contra o gigante de lama) | Nas Morvárias: "Ele era nosso." |
| IN-10 A Caravana Sem Condutor | Caminho ao Norte, Caravana parada | Cap. XII, depois da partida, até o Portão de Neve | `sec-in10-caravana` | Três pistas (`in10_clues`: as xícaras mornas, as pegadas, a lanterna); copiar os 31 nomes (`caravan_names`, Laço +1), levar ou deixar o livro; provisões, seguir a trilha, queimar ou deixar | Na congregação (c13-congregacao): uma opção a mais, chamar os nomes do livro (vale como "os que alguém conhece"); quem seguiu a trilha os alcança antes da subida |
| NA-15 A Estalagem dos Nomes Trocados | Caminho ao Norte, Estalagem | Cap. XII, depois da partida, até o Portão de Neve | `sec-na15-estalagem` | Ouvir a mulher que trocou de nome com a irmã (Laço +1), um pouco de cada ou abrir o livro (Hilde −2); assinar com um nome dado (`inn_name`), deixar em branco (`inn_blank`) ou deixar que ela escolha (`inn_chosen`) | No epílogo, uma carta nova: o livro da estalagem |

**Lugares.** O Caminho ao Norte ganha a Estrada alagada, a Caravana parada e a Estalagem (só aparecem com cena). NA-12 usa o caminho de Brejo-Alto (do PE-13) e NA-13 a Estrada de Reth, sem pontos novos.

**Elenco novo.** Hilde Brask (a estalajadeira); no texto, sem retrato: Tam, Edda, o carpinteiro e a mulher de Namar de Brejo-Alto. Inimigo novo: **o gigante de lama** (amorfo, vida 1,3 e ataque 0,8).

### 4.57 Proposta do lote S10 (aprovada pelo Yuri em 14/12/2026, "Pode seguir")

- Os **textos**, os **ganchos**, o verbete (O Gigante de Lama) e os **nomes** novos (Hilde Brask, Tam, Edda, os passageiros da caravana).
- **Janelas.** NA-12 e NA-13 fecham na **partida** (o plano dizia "ao começar o Cap. XIII"), porque os ecos são na caravana e na fogueira do Cap. XII. IN-10 e NA-15 fecham no **Portão de Neve** (o plano dizia "ao começar o Cap. XIV"): a estrada do norte sai do mapa no Cap. XIII, e o eco do IN-10 é na congregação. HC-06 fecha na fogueira (e, no Pântano, nas Morvárias, onde está o eco).
- **Vozes.** `voices` é uma escala (poucas, algumas, muitas), não um número: o último nome do NA-12 ou o Tam do NA-13 só **tiram das "poucas"** (passam a "algumas") quem não tem a lanterna das Morvárias nem a caravana. Nenhuma secundária é condição única de nada.
- **NA-12:** ouvir todos não dá Laço (o teto é +1 por missão; o Laço fica no rito).
- **HC-06:** matar o gigante é **luta na arena** (regra fixa); as duas carroças perdidas e os feridos ficam no texto. Bram só pode ser chamado no Caminho das Aldeias.
- **IN-10:** a opção nova da congregação tem os mesmos efeitos de "Libertar só os que alguém conhece".
- Arte: sem fundos novos (pântano, estrada, caravana, estalagem e cinzas já existiam); a cor do retrato de Hilde Brask.

### 4.58 Lote S11: as do Cap. XIII (HC-07, EX-09, EX-10, EX-11, NA-16), as últimas do plano

Pedido do Yuri em 14/12/2026 ("Pode seguir", depois do lote S10). As cinco ficam nas **Montanhas de Althor**, abrem **depois do lamento** (`c13-lamento`, a primeira cena do Cap. XIII) e se perdem na **pira** (`c14-pira`, o começo do Cap. XIV); a EX-11 vai até o **Anel** (`c14-anel`). Cada uma tem um ponto novo no mapa de Althor, que só aparece quando há cena.

| Missão | Onde | Abre e fecha | Cenas | O que decide | Eco |
|---|---|---|---|---|---|
| HC-07 A Cabra-de-Pedra | Althor, Cascos na neve | Cap. XIII, só na Estrada Imperial ou na Rota dos Dragões, até a pira | `sec-hc07-cabra` | Duas pistas (`hc07_clues`: o pasto morno, os dentes de herbívoro); ouvir Cassian (+1, Imperial), Orruveth (+1, Dragões) ou examinar; entregá-la à Caça (`goat_hunted`, Cassian +2, Poder +1, **luta na arena** contra a cabra-de-pedra), afugentá-la (`goat_driven`, Cassian −1 na Imperial) ou escondê-la (`goat_hidden`), as duas com Laço +1 e `eco_spared` +1 | Na última subida (c14-palavras), Orruveth agradece ou vira as costas; no epílogo, o contador `eco_spared` |
| EX-09 As Raízes Expostas | Althor, Raízes na neve | Cap. XIII, só na Rota dos Dragões ou no Caminho das Aldeias, até a pira | `sec-ex09-raizes` | Vale, crista ou um guia (Thalvar ou Bram, +1); três descobertas (`ex09_found`); descansar uma noite (`roots_rest`), cortar uma amostra para Godric (`roots_sample`: Saber +1 só na Rota A; Orruveth −2 nos Dragões) ou passar | Na última subida, os que ouviam a Chamada sobem "com os olhos limpos"; a amostra ofende Orruveth |
| EX-10 A Última Torre de Sinais | Althor, Torre de sinais | Cap. XIII, só na Estrada Imperial, até a pira | `sec-ex10-torre` | Três descobertas (`ex10_found`: o sinaleiro, o último sinal de Reth, a resposta ilegível de Valdren nove dias depois); levar o sinaleiro (`tower_kept`, +2, Laço +1), o livro a Cassian (`tower_north`, Poder +1), ao Sul (`tower_south`, Laço +1) ou deixar | Na última subida, "Eu mandei o aviso. Ninguém respondeu."; com `tower_kept`, o sinaleiro fala |
| EX-11 A Fonte Que Não Congela | Althor, Água que fumega | Caps. XIII e XIV, em qualquer estrada, até o Anel | `sec-ex11-fonte` | Vapor, som ou Orruveth (+1, Dragões); três descobertas (`ex11_found`: a Chamada cessa, o sonho dos nomes, um nome novo riscado na pedra); dormir ao lado (`fount_rested`, Laço +1), beber e seguir (`fount_drunk`) ou passar | No Anel (c14-anel), quem dormiu responde com mais firmeza; quem bebeu sente o sono chegar |
| NA-16 Lanternas para os Mortos | Althor, Último vilarejo | Cap. XIII, com Bram na caravana (Aldeias), a lanterna das Morvárias (`morvaria_debt`) ou a da gruta (`gruta_lantern`), até a pira | `sec-na16-lanternas` | Os companheiros acendem as suas, em silêncio (Vesemir, Godric, Thalvar, Nerys, Lysenne, conforme quem está); a do Guardião: por Wren (`lantern_wren`, só se ela morreu), por Kaldrun (`lantern_kaldrun`), por Edran (`lantern_edran`), Laço +1 cada, ou por ninguém (`lantern_none`) | No Anel, as lanternas do pinheiro como pontos de luz; no epílogo, uma carta nova: as lanternas em Namar |

**Elenco novo.** Aldo Krenn, o sinaleiro (FIG-29); a velha do vilarejo (FIG-7), só no texto. Inimigo novo: **a cabra-de-pedra** (rochosa, vida 1,2 e ataque 0,7).

**Fundos novos (provisórios, por código).** As raízes mornas na neve, a torre de sinais nevada, a fonte que fumega e o pinheiro das lanternas.

### 4.59 Lote S11, aprovado pelo Yuri em 14/12/2026

- Os **textos**, os **ganchos**, os quatro verbetes (A Cabra-de-Pedra, As Raízes Expostas, O Último Sinal de Reth, A Fonte Que Não Congela) e o **nome** do sinaleiro (Aldo Krenn).
- **Janelas.** As fichas dizem "fecha ao começar o Cap. XIV"; aqui fecham na **pira**, a primeira cena do Cap. XIV (é o mesmo momento). A EX-11 fecha no Anel, como a ficha pede. Abrem **depois do lamento**, para o jogador já estar nas montanhas.
- **HC-07:** a ficha não tem luta (os soldados atirariam); pela regra fixa das batalhas, **entregar a cabra é o Guardião quem a derruba, na arena**. Ouvir Cassian ou Orruveth só existe na estrada de cada um.
- **EX-09:** na Rota B, a amostra não dá Saber (a ficha diz "só Rota A"); Bram é o guia no Caminho das Aldeias (a ficha só cita Thalvar e Orruveth).
- **EX-10:** a resposta de Valdren fica **ilegível**: quem leva a prova decide. Sem efeito no cerco (já passou).
- **EX-11:** o "vigia" que mostra a trilha é Orruveth (Rota dos Dragões). A vantagem é só de texto, como a ficha pede.
- **NA-16:** a opção "por Wren" só aparece se Wren morreu; Nerys acende pela de Bram na Rota dos Dragões. **Vozes:** a ficha soma `voices` +1, mas as vozes já são decididas na fogueira do Cap. XII (antes desta missão) e são uma escala; a lanterna fica no eco do Anel e do epílogo, sem mudar finais (nenhuma secundária é condição única).
- Os **ecos "da subida"** ficam na cena da última subida (`c14-palavras`, a primeira depois da pira), que é a subida ao Anel.

## 5. Decisões do plano (D1 a D8) como ficaram

| # | Como ficou |
|---|---|
| D1 nome | O Guardião não tem nome: nas cenas fala como "Você"; os outros o chamam pela alcunha |
| D2 raça e vocação | Texto neutro (sem variantes por enquanto) |
| D3 mundo | Campanha pessoal: o estado do mundo é de cada personagem |
| D4 código ou Painel | **Mudou (decisão do Yuri):** tudo em código, motor próprio, sem o Painel |
| D5 liberação | `HISTORIA_LIBERADA` no código (sobe a cada lote); depois pode ir para a configuração do Painel |
| D6 secundárias | Em lotes, pela ordem da campanha: o lote S1 tem o motor, o Diário e as quatro do Cap. IV que existem nas duas rotas (seção 4.38); o S2, as outras quatro do Cap. IV (seção 4.40); o S3, as dos Caps. V e VI (seção 4.42); o S4, as do regresso da serra (seção 4.44); o S5, as da Bacia de Elaris (seção 4.46); o S6, as outras do Cap. VII (seção 4.48); o S7, as seis do Cap. VIII que faltavam e as duas do Cap. IX (seção 4.50); o S8, as seis do Cap. X em torno de Reth e de Salgueira (seção 4.52); o S9, as outras cinco do Cap. X (seção 4.54); o S10, as dos Caps. XI e XII (seção 4.56); o S11, as do Cap. XIII, as últimas do plano (seção 4.58) |
| D7 nomes de Alaric e Severan | Usados como estão no cânone (ainda provisórios) |
| D8 Ato I publicado | O modo novo não lê nada da campanha antiga; quem entra começa do prólogo |

## 6. Arte que falta (toda a atual é provisória, desenhada por código)

**Arte final em colagem de papel (14/12/2026, estilo aprovado pelo Yuri):** toda a arte do Modo História é em papel (skill
`papercraft`). Só o Modo História muda; o resto do jogo continua em pixel art. Pedidos do Yuri (14/12/2026): estética **medieval**
em tudo (Godric é um pesquisador *e* um homem medieval), arte **por capítulos**, **expressões** conforme a conversa, ícones no
mesmo estilo e tudo pensado **primeiro na vertical** (celular em pé).

- **Palco vertical (9:16).** A localidade e a cena ficam num palco 9:16 centrado (`PALCO` em `CenaDaHistoria.tsx`). O título e os
  botões ficam em cima, sobre um degradê. O retrato fica em pé sobre a caixa de fala, e a caixa, as escolhas e os botões ficam
  sobrepostos embaixo. Os pontos guardam x,y em % da ilustração inteira; `noPalco()` os espreme na faixa livre (12–74% da altura
  na localidade, 14–68% na investigação), para não ficarem sob o título nem sob a caixa.
- **Expressões.** A fala ganhou o campo opcional `expressao` (`neutro`, `feliz`, `choro`, `raiva`, `surpresa`, `medo`;
  `EXPRESSOES` em `tipos.ts`). O motor só passa adiante as que não são neutras. O retrato troca de imagem, e a que falta cai no
  neutro. O Cap. IV tem 63 falas marcadas (nenhuma de choro).
- **Caixa de diálogo, escolhas e botões em papel** (pedido do Yuri em 14/12/2026). A caixa de fala é uma folha de pergaminho com
  fibra, corte e uma segunda folha torta por baixo. O nome de quem fala vai numa etiqueta de papel colada torta (vermelho-cera;
  azul-ardósia para o guardião). As escolhas são tiras de papel levemente tortas, e os botões são de papel vermelho-cera. Tudo usa
  as classes `.papel*` em `globals.css`, seguindo `references/paper-ui.md` da skill. A barra do capítulo e do título saiu da cena:
  em cima ficam só dois discos de papel, o diário da cena (que mostra o capítulo e o título) e sair.
- **O topo das telas do mapa em papel** (pedido do Yuri em 14/12/2026; continente, região, localidade e Diário). Voltar e o Diário
  são discos de papel (o número de missões abertas vai numa etiqueta vermelho-cera). O título fica numa placa de papel, e o objetivo,
  numa folha com a etiqueta do capítulo e da rota.
- **Ícones dos pontos.** São medalhões de papel (pessoa, examinar, porta, lugar, visto, principal, missão, luta) que substituem
  os ícones de linha. Ficam em `icone-<nome>-v1.webp` (`IMAGEM_DO_ICONE`, `IconeDePapel`), e o ponto com cena brilha.

**Fluxo da arte:**

1. Gerar no ElevenLabs (`gpt-image-2.5-sunburst`, flow "História em papel, Cap. IV"), com imagens da galeria do papercraft como
   referência de estilo (só o estilo):
   - **Fundos:** 9:16, opacos, diorama visto de cima a uns 45°. O quarto de baixo fica calmo, porque a caixa de fala o cobre.
   - **Personagens:** uma folha 3:2 com fundo transparente: o mesmo busto em 6 expressões (neutro, feliz, choro / raiva,
     surpresa, medo), de três-quartos para a direita.
   - **Ícones:** uma folha 2:1 com fundo transparente, com 8 medalhões em grade 4×2.
2. Recortar com os scripts:
   - `scripts/arte/historia/recortar-expressoes.py folha.png <quem> <versao>`: 512×512, busto apoiado embaixo, a mesma escala
     nas 6 expressões.
   - `scripts/arte/historia/recortar-icones.py folha.png <versao>`: 128×128.
   - Os fundos vão para 900×1600 em webp.
3. Instalar em `public/images/historia/`, com a versão no nome (por causa do cache de um ano).
4. Registrar em `IMAGEM_DO_FUNDO`, `IMAGEM_DO_RETRATO` e `IMAGEM_DO_ICONE` (`ArteDaHistoria.tsx`).

Quem não tem imagem continua com o desenho em SVG. Um teste confere que cada imagem existe e aponta para um fundo ou personagem conhecido.

**Capítulo IV, primeira leva (14/12/2026):**

- **Os 15 fundos verticais:** prologo, sala-godric, estacao (v2), sala-da-cria, acampamento, floresta, vila, estrada, cidade,
  jardim, lanternas, pantano, salao, salao-noite e terraco. Os pontos do paço em Eldervar foram ajustados à arte nova.
- **5 personagens com as 6 expressões.** As aparências são **proposta, a confirmar**:
  - **Godric** (v2, medieval): túnica de lã, camisa de linho com cordão, capuz verde-musgo, a alça da bolsa com fivela de
    ferro, pena e óculos de aro rebitado.
  - **Vesemir:** gibão sálvia, manto cinza-esverdeado com broche de bronze, pedra de leitura num cordão e cabelo preso.
  - **Edran:** cicatriz na sobrancelha esquerda, gambesão, gola de pele de lobo, aljava e arco.
  - **Wren:** sardas, trança com uma folha, vestido ocre, capinha verde remendada e o caderno de desenhos.
  - **Maren:** touca de linho, vestido ameixa, xale rosa e uma pena presa.
- **Os outros 14 do Cap. IV com as 6 expressões** (14/12/2026; aparências em **proposta, a confirmar**):
  - Alaric: rei idoso, circlet de ouro, manto bordô com gola de arminho, medalhão do leão.
  - Evelyne: tranças em coroa, circlet de prata, vestido violeta de estrelas, broche de lua.
  - Severan: coroa de ferro com pontas, ombreiras de aço, sobreveste carmesim, manto de pele negra.
  - Nerys: cabelos cachos presos com junco, vestido verde-água, bolsa de ervas, colar de pedras de rio.
  - Lysenne: cabelo curto ao vento, capa lilás com capuz, anel de prata num cordão.
  - Bram: careca, barba grisalha trançada, capa de oleado mostarda, lanterna de papel no ombro.
  - Brenna: cabelo ruivo curto com mecha grisalha, cicatriz na face, peitoral de aço, manto vermelho com o leão.
  - Orlan: arquimago de barba prateada, túnica azul-marinho com runas de prata.
  - Ingvar: cabeça raspada, barba em duas tranças, capa de pele de foca, torque de ferro, sol negro.
  - Hugh: rosto fino, bigode, gibão ameixa, corrente de chanceler com a matriz do selo.
  - Ilaria: trança loira com fita de ouro, vestido creme e bordô, presilha do leão.
  - Dunstan: corado, bigode, coifa de malha baixada, sobreveste cinza com o sol bordado.
  - Tamsyn: cabelo curto cinza-claro, véu verde-acinzentado, corrente de prata na testa.
  - Lucan: arcebispo de cabelo prateado, vestes marfim e ouro, solidéu, pingente do sol.
- **O guardião com o rosto do avatar** (pedido do Yuri em 14/12/2026: "no estilo da história"). Cada um dos 18 avatares (os 6
  de classe e os 12 de subclasse) ganhou um busto de papel com as 6 expressões, redesenhado a partir da arte do avatar (a arte
  do avatar entrou como terceira referência no ElevenLabs). Quem usa elmo ou capuz aparece com a viseira erguida ou o capuz para
  trás, para o rosto aparecer. Os arquivos são `retrato-guardiao-<avatar>-<expressao>-v1.webp` (`AVATARES_DO_GUARDIAO`). A tela
  recebe o id do avatar do personagem (`resolveAvatarDefinition`) e escolhe o retrato; sem avatar, fica a silhueta. Um teste
  confere que todo avatar do jogo tem os 6 arquivos. Na prévia, `&avatar=<id>` troca o avatar (o padrão é `barbaro`).
- **O Cap. IV está com toda a arte.**

**Capítulo V (14/12/2026; aparências em proposta, a confirmar):**

- **3 fundos novos:**
  - `caravana`: a praça de Salgueira tomada pelas tendas brancas da caravana de cura, com macas, carroças cobertas e o poço.
  - `caverna`: o interior da Caverna Muda, com o casulo pálido preso à parede.
  - `serra`: a encosta da Serra da Caverna Muda ao entardecer, com a trilha, a pedra do vigia, a fenda no alto à direita e o
    acampamento. Os pontos da Serra foram ajustados à arte. O Caminho ao Norte e as Montanhas de Althor, que usavam o mesmo
    fundo, ganharam arte própria com os Caps. XI a XV.
  - Os outros lugares do Cap. V (estrada, estação, acampamento, floresta, lanternas e pântano) já tinham arte.
- **3 personagens novos com as 6 expressões:**
  - **Rhys:** 19 anos, sardas, cabelo castanho bagunçado, gibão de couro, capa verde grande demais com o broche do cervo da
    Estação, arco curto.
  - **Aurelian:** curandeiro de uns 50 anos, cabelo e barba grisalhos, olheiras de quem não descansa, vestes de linho branco com
    as mangas arregaçadas, estola marfim com um sol pequeno e a bolsa de ataduras. É um homem bondoso e sincero, sem pista nenhuma.
  - **Corvin:** caçador de uns 40 anos, cicatriz de garra no rosto, barba escura com fios grisalhos, manto de pele de lobo,
    besta às costas, um colar com um único dente e uma trompa de caça.
- **Expressões:** 61 das 89 falas do Cap. V foram marcadas (as outras ficam no neutro).
- O Cap. V está com toda a arte. O próximo é o Cap. VI.

**Capítulos VI a X (14/12/2026; aparências em proposta, a confirmar):**

- **Cenas:** nenhum fundo novo. As cenas dos Caps. VI a X só usam lugares que já tinham arte (acampamento, caravana, caverna,
  pântano, serra, floresta, lanternas, vila, cidade, estação, estrada e a sala de Godric).
- **4 fundos novos, para as localidades que abrem nesses capítulos:**
  - `costelas` (Altos de Kharven): o capim dourado ao entardecer, as costelas enormes de uma fera morta curvadas como os arcos
    de uma igreja sem teto, a fogueira entre elas, a nascente do rio e as pedras velhas no alto.
  - `rio` (Bacia de Elaris): o rio barrento atravessando a aldeia, o cais enfeitado com as barcas amarradas, o hospital, a
    cadeia, a balsa de corda, o leito seco rachado à direita e a margem com o poste da última cheia.
  - `trigal` (Planícies de Arvend): o trigo, o círculo de pedras antigas, o celeiro abandonado, o campo com as medas, o abrigo de
    lonas, a barraca da fronteira, o celeiro de porta barrada, as carroças viradas e a estrada que sobe até a torre de Reth.
  - `porto` (Dornavel): o porto de pedra escura, a doca com os barcos de pesca e as redes, as casas de ardósia e o farol apagado
    na ponta de pedra.
  - Os pontos das quatro localidades foram ajustados à arte.
- **8 personagens novos com as 6 expressões:**
  - **Irmão Teodor Ames:** clérigo jovem, de uns 24 anos, tonsura, batina cinza-clara com capuz, turíbulo de latão e um sol de
    madeira no peito.
  - **Thalvar Kess:** o ferreiro draconiano, de escamas verde-bronze, chifres curtos para trás, olhos âmbar, avental de couro
    chamuscado e uma argola de ferro no chifre. Calmo e digno, nada de monstro.
  - **Cassian Torvell:** o Arcebispo Inquisidor, de uns 55 anos, cabelo e barba grisalhos e curtos, vestes carmim e pretas com
    gola alta, manto preto e um sol de prata. Severo e sincero, sem pista nenhuma.
  - **Tobias Quillon:** o mago refugiado, de uns 35 anos, cabelo loiro-escuro desgrenhado, óculos redondos, capa azul gasta e
    remendada, dedos manchados de tinta.
  - **Piers Tallowmere:** o mercador de Eldraven, de uns 40 anos, barba castanha, chapéu de feltro com pena, gibão de veludo
    verde, capa de pele e a corrente da guilda.
  - **Ilse Corrow:** a cartomante, de uns 60 anos, tranças grisalhas com contas, olhos pálidos, xale roxo com capuz e o leque de
    cartas na mão.
  - **Odo Wickham:** o barqueiro, de uns 50 anos, bigodão, calvo, chapéu de palha surrado, túnica mostarda remendada e um rolo
    de corda no ombro.
  - **Zofia Karst:** a desertora, de uns 33 anos, coque apertado, cicatriz no queixo, gibão acolchoado vermelho-escuro sem a
    insígnia e o estojo de couro do livro de contas.
- **Expressões:** 110 das 182 falas dos Caps. VI a X foram marcadas (VI: 30 de 47; VII: 17 de 27; VIII: 28 de 50; IX: 26 de
  45; X: 9 de 13); as outras ficam no neutro.
- Os Caps. VI a X estão com toda a arte das cenas e dos rostos. O próximo é o Cap. XI.

#### Missões secundárias (14/12/2026; aparências em proposta, a confirmar)

Todas as secundárias têm arte em papel (pedido do Yuri em 14/12/2026, depois de aprovar o S11):

- **20 fundos** verticais 9:16 (`fundo-<id>-v1.webp`): capela, moinho, cela, pinheiro, cozinha, escritório, sinais, estalagem, cinzas, cascos, campo, padaria, raízes, celeiro, gruta, fonte, torre, hospital, colina e penhasco. O desenho provisório em SVG continua em `CENAS` como reserva enquanto a imagem carrega.
- **49 retratos com 6 expressões** (`retrato-<id>-<expressão>-v1.webp`, 294 arquivos): sacristão, moleiro e a irmã, noivo e noiva, prefeito, carcereiro, ajudante, mulher do pescador, primo de Odo, o mascarado (sem rosto: só postura), menestrel, soldado ferido, pintora, mensageiro de Eldervar, escriba, neta, pastor, copeira, diretora, padeira, sineira, chefe de Trigalva, viúva do cão, estalajadeiro, credor, carroceiro, menina da lã, professor, Sölva, mestre de porto, criança marcada, clérigo itinerante, chefe da fronteira, viúva do moleiro, dona do terreno, capitão de Eldervar, intendente, viúva, irmã de enfermaria, mercador e caçador de escamas, mãe do celeiro, refugiada, estalajadeira, escrivão, cartógrafo, impressora e contrabandista. Nada na aparência de ninguém denuncia o segredo da Igreja.
- **29 falas** ganharam expressão a partir das direções de cena entre parênteses ("(a voz quebra)", "(sorri)", "(recua)"); as demais ficam no neutro, até o Yuri pedir mais.
- Geração: ElevenLabs (fundos 760 créditos cada, folhas de retrato 837), recorte por `scripts/arte/historia/recortar-expressoes.py`.

#### Capítulos XI a XV (14/12/2026; aparências em proposta, a confirmar)

- **5 fundos novos.** Até aqui, o norte nevado usava a encosta da Serra (`serra`), e o porão do pós-créditos usava a Caverna Muda.
  - `caminho` (O Caminho ao Norte): a estrada de terra subindo para as montanhas no fim do outono, com a primeira neve no alto.
    Aparecem a estalagem com a janela acesa, o Portão de Neve entre os penhascos, a encruzilhada com a placa, o trecho alagado,
    a caravana parada e o último acampamento com a fogueira. Também serve à cena da fogueira dos nomes (Cap. XII).
  - `desfiladeiro`: a passagem estreita e nevada entre os penhascos, com uma trilha de pegadas que só sobe e mochilas, lanterna,
    cajado e cachecol meio enterrados. Serve ao Portão de Neve e às subidas dos Caps. XII a XIV.
  - `althor` (Montanhas Geladas de Althor): a bacia de neve. Em volta dela ficam a crista com os dragões adormecidos cobertos de
    neve, o anel de pilares e a torre de sinais no alto, as raízes rompendo a neve, a fonte quente, a fumaça na encosta e o
    último vilarejo de pedra.
  - `anel` (o Anel dos Vigias, Caps. XIV e XV): a bacia de gelo azul cercada de pilares, cada um com um dragão antigo imóvel e
    coberto de geada, e a rachadura escura no centro com uma luz pálida.
  - `porao` (o pós-créditos do Cap. XV): o porão de uma casa de fazenda vazia à noite, com a escada, o alçapão aberto e um fio
    de luar. No canto escuro há uma forma enrolada, dormindo, só silhueta.
  - Os pontos do Caminho ao Norte e das Montanhas de Althor foram ajustados à arte.
- **8 personagens novos com as 6 expressões:**
  - **Marechal Konrad Vorsk:** de uns 55 anos, honrado e cansado. Bigode grisalho, uma cicatriz antiga na sobrancelha,
    ombreiras de aço, sobreveste vermelha com a ave negra do Império e a faixa dourada de marechal.
  - **Caelith Ravenor:** a guarda das sombras de Nocthera, de uns 28 anos. Cabelo preto curto com uma mecha prateada, casaco
    de couro carvão com forro violeta e o broche de lua crescente.
  - **Orruveth:** a matriarca draconiana dos picos, muito velha, da mesma espécie de Thalvar. Chifres longos com anéis de cobre,
    escamas marfim e cobre, manto cinza de lã com pele e colares de osso e cobre. Severa e digna, nada de monstro.
  - **Ansel Pryce:** o estudioso de uns 30 anos que a maldição secou. Rosto magro de pele fina, olhos cinzentos ainda vivos e
    casaco castanho com geada. É estranho, mas dá pena; não há nada sangrento.
  - **Danka:** a menina de uns oito anos de vestido azul-claro de verão na neve, com flocos no cabelo cor de palha e uma calma
    estranha. O rosto é o de uma criança comum.
  - **Oswin Barrow (o lavrador):** de uns 45 anos, barba castanha, colete de lã, boné de pano e o cabo da foice no ombro.
  - **Aldo Krenn (o sinaleiro):** de uns 50 anos, gorro de lã com abas, casacos de lã sobrepostos e a trompa de latão.
  - **As Morvárias:** as três aparecem juntas, cobertas por véus verde-musgo e cinza. **O rosto delas nunca aparece**, nem os
    olhos; só os véus, mechas brancas e as mãos velhas com anéis de prata. A emoção fica na postura e nas mãos: cabeças
    inclinadas, curvadas de luto, punhos cerrados, mãos erguidas, encolhidas umas nas outras.
- **Expressões:** 70 das 114 falas dos Caps. XI a XV foram marcadas (XI: 20 de 33; XII: 22 de 36; XIII: 15 de 21; XIV: 12 de
  23; XV: 1 de 1). As outras ficam no neutro.
- Os Caps. IV a XV estão com toda a arte das cenas e dos rostos: a campanha principal inteira em papel.

**Nunca gerar vídeo no ElevenLabs.**

- **Mapa do continente** de Vhaldoria (as cinco áreas, com a costa e os mares).
- **Mapa do Sul** com as localidades (Estação, Acampamento, Floresta de Velária, Salgueira, Estrada para Eldervar, Eldervar, Charcos de Namar, Altos de Kharven).
- **Ilustrações das localidades**, em 3/4, 16:9, com espaço para os pontos: Estação de Velária (pátio), Acampamento, Floresta de Velária, Salgueira, Estrada para Eldervar, Eldervar (a cidade e o paço), Charcos de Namar.
- **Fundos das cenas:** sala de Godric, sala da cria, o prólogo (floresta à noite), a estrada ao entardecer, o Salão das Coroas (de dia e os aposentos do rei à noite), o terraço sobre Eldervar, o jardim do paço à noite, as lanternas do lago de Namar; do Cap. V, a tenda do Curador, a serra sem pássaros e a Caverna Muda com o casulo rasgado; do Cap. VI, o acampamento do mandato aos pés da serra (de dia e na Noite dos Nomes); do Cap. VIII, o fundo do lago com as flores, a casa de Nerys no ritual, a praça de Salgueira com Cassian e a festa sob o salgueiro, e o telhado dos Hawkins à noite; do Cap. IX, a Ponte de Avelorn com os animais e os dragões no céu, o terreno de Trigalva, o mercado de Eldraven, a tenda de Ilse e a fumaça de Reth no horizonte; do Cap. X, Salgueira em chamas (os clérigos com os turíbulos), a escola queimando e Salgueira em cinzas com o salgueiro preto; do Cap. XI, a chamada dos nomes sob o salgueiro, o acampamento imperial fora de Eldervar e o cerco (a muralha e os portões); do Cap. XII, a mesa de Cassian, o ninho de Orruveth nos Picos, o véu das Morvárias, a caravana, a fogueira dos nomes e o Portão de Neve com os dragões vigias; do Cap. XIII, as cristas dos vigias à noite, a bacia com a congregação na neve, a borda da bacia com Danka e a coluna com os turíbulos (um fundo de neve próprio; hoje usa a serra); do Cap. XIV, a pira na bacia e o Anel dos Vigias (os pilares, os dragões imóveis e o Devorador no centro); do Cap. XV, a fissura acima do Anel (a luz fria), um fundo para cada final e o porão de Arvend com o demônio dormindo.
- **Serra da Caverna Muda** (localidade nova, Rota B no Cap. V e as duas rotas no Cap. VI, com o acampamento do mandato).
- **O ancião** (o dragão velho de cicatrizes de fogo no peito), quando o Yuri quiser vê-lo na cena.
- **Retratos** (busto, com 2 ou 3 expressões): Godric, Vesemir, Edran, Wren, Maren primeiro; depois Alaric, Hugh, Brenna, Ilaria, Evelyne, Lysenne, Orlan, Severan, Lucan, Ingvar, Tamsyn, Nerys, Bram e Dunstan; do Cap. V, Rhys, Aurelian e Corvin; do Cap. VI, Teodor, Tomm e Pell; do Cap. VIII, Cassian, Tobias e Konrad; do Cap. IX, Odo, Piers e Ilse; do Cap. X, Zofia Karst e o Capitão Osmund Kray; do Cap. XI, Caelith; do Cap. XII, Orruveth e as Morvárias (vultos atrás do véu); do Cap. XIII, Ansel (seco, de casaco de pesquisador) e Danka (menina de oito anos, descalça).
- **O Soldado da vanguarda** (as duas lutas do Cap. X) o **Oficial imperial** (o cerco do Cap. XI) e o **Chamado esvaziado** (a bacia do Cap. XIII) e o **Devorador de Essência** (o Cap. XIV: maior que Kaldrun, a pele de resina com rostos) para a arena, em 3/4; até lá, a silhueta.
- **Missões secundárias (S1):** a Torre na hera (por fora e a sala das lentes com a árvore), a Estrada do Sul (a vila, o quadro de contratos e as hortas), a Estalagem do Ganso Cego por dentro, o campanário de Salgueira; os retratos de Agnes Tolley, Hobb Fennick e do credor (fantasma de gibão); a **javalina** para a arena, em 3/4.
- **Missões secundárias (S2):** a Bacia de Elaris (o cais com a barca de casamento, a passarela), o moinho de Trigalva por dentro (as mós e a mesa do pai), a taverna do Vau, a toca do Velho Cobre e a copa do paço; os retratos de Elsie Marrow, Ysolde Varr, Tam Rendle, Bertil e Nell Haske e Corin Bellweather; o **Velho Cobre** (urso velho, de pelo avermelhado e um olho branco, arrastando a armadilha) para a arena, em 3/4.
- **Missões secundárias (S3):** o escritório do escrivão em Eldraven e a casa de Piers, os aposentos de Nocthera à noite, a Colina das Três Estacas (o anel de vidro negro), a casa de palafita do pescador e o limite de Namar, o sótão de Tobias e o poço de Brejo-Alto; os retratos de Wat Ferrow, Mirri Mossop e Caelith (já pedido); o **pescador chamado** (homem de pé na água, de olhos abertos) para a arena, em 3/4.
- **Missões secundárias (S4):** a cozinha dos Hawkins (a mesa com três pratos), o quarto de Godric (a caixa de cartas), o registro da paróquia, o campo dos sem-pedra com a pedra de Danka, a horta de Nerys, a casa da viúva, o santuário do Sol com o disco de cobre, a loja do cartógrafo e a prensa; os retratos de Silas Brook, Hedda Lark, irmão Mathis Oren, Bastian Orme e Ida Fell.
- **Missões secundárias (S5):** o leito seco com os cascos, a balsa e o cabo, o cais de tábua na noite sem lua, o hospital de Elaris (a ala do fundo) e a cela da cadeia; os retratos de Tilde Marsh, Pip Wickham, o mascarado (máscara de caveira de cera), a irmã Brígida, Hamm Coll e Osric Venn; o **siluro** (peixe enorme, cego de um olho, entre raízes) para a arena, em 3/4.
- **Missões secundárias (S6):** a gruta das lanternas na maré baixa, os marcos de pedra no trigo de Arvend, a capela selada (o mural de três sóis), o redil de Trigalva à noite com os lobos olhando o norte, a aldeia muda (quarenta pessoas de pé na praça), a praça do julgamento e o campo de Oswin com as oito foices; os retratos de Tad Rook, Mira Dell, Aldous Crane, Ned Furrow, Hester Moss, Garrick Holt e Oswin Barrow; o **líder da matilha** (lobo velho de focinho branco) para a arena, em 3/4.
- **Missões secundárias (S7):** a barraca do contrabandista, a banca de Piers, o cavalete na praça, o palco da companhia (o dragão de pano), o telhado da escola, o morro do lampião e a Pedra da Coruja à noite, o terreno com as quatro casas de passarinho, a aldeia de fronteira, a colina com o dragão caído e Dornavel (a doca e o farol apagado); os retratos de Corr Vasko, Odile Varenne, Mabel Thorne, Ada Fenwick, Wilma Thorpe, Bors Kettle, Rolf Harrow, Simeon Gilt, Ulric Brand e Lia; o **mapa do Sul** com Dornavel na costa.
- **Missões secundárias (S8):** o celeiro de Zofia, o celeiro da família com o soldado no feno, as ruas queimadas de Salgueira (para trocar o fundo provisório), o abrigo de refugiados, as carroças viradas no trigo e a clareira de Pedra-Funda; os retratos de Cole Ashby, Lothar Fenn, Emil Brandt, Greta Moor, Nan Shaw, Albrecht Voss e Harlan Reed; o **cervo queimado** (metade pelo, metade casca preta) e o **urso-de-ferro** (velho, de focinho branco) para a arena, em 3/4.
- **Missões secundárias (S9):** os Altos de Kharven (o mapa da localidade e o arco de costelas com a fogueira), o Mirante dos Nomes (a parede e os bichos a carvão), a trilha do sal e a gruta do depósito, a padaria de Eldervar e a capela de Trigalva com o sino; os retratos de Elsa Corbin e Cuthbert Lane.
- **Missões secundárias (S10):** os caixões vazios de Brejo-Alto, o menino na estrada de refugiados, o gigante de lama (para a arena, em 3/4), a caravana parada com a lanterna e a estalagem do norte com o livro trancado; o retrato de Hilde Brask.
- **Missões secundárias (S11):** a cabra-de-pedra (para a arena, em 3/4), as raízes na neve, a torre de sinais, a fonte que fumega e o pinheiro das lanternas; o retrato do sinaleiro.
- Ícones dos tipos de localidade e dos pontos de interesse.

## 7. Próximos passos (propostos)

1. ~~O Yuri lê e aprova o lote S11 (seção 4.59).~~ Aprovado em 14/12/2026: o plano das missões secundárias está completo.
2. **Os Caps. I a III** (o Ato I) no motor novo, para quem começa do zero, se o Yuri quiser.
3. **Arte do ancião** (Kaldrun) para a arena, em 3/4, no fluxo do Yuri (ElevenLabs e pixelagem leve); até lá, a silhueta.
4. Arte final (seção 6), começando pelos retratos do núcleo, pela Estação e por Eldervar.

## 8. Prévia (prints)

`/previa/historia?tela=continente|regiao|local|diario|fim|cena|resumo&ate=<cenas jogadas>&rota=a|b&local=<id>&cena=<id>&r=<respostas>&passo=N&sec=<cenas de missão>`. `sec` joga cenas de missão depois do caminho fixo, com as respostas de `ROTEIRO_SECUNDARIAS` (ex.: `historia?tela=diario&ate=34&rota=a&sec=sec-ex01-subida,sec-na02-sino,sec-na02-sineira`; `historia?tela=cena&local=estrada-do-sul&cena=sec-hc01-noite&ate=7&rota=b&sec=sec-hc01-quadro&r=a&arena=1`, a javalina na arena; `historia?tela=cena&local=eldervar&cena=sec-in04-copeira&ate=15&rota=a&sec=sec-in04-chafariz&r=saquinho`, a confissão; `historia?tela=cena&local=floresta-velaria&cena=sec-pe07-toca&ate=21&rota=a&sec=sec-pe07-taverna&r=c&arena=1`, o Velho Cobre na arena; `historia?tela=cena&local=eldraven&cena=sec-in03-livro&ate=20&rota=a&sec=sec-in03-escritorio&r=segundo.cofre`, o destino de Piers; `historia?tela=cena&local=charcos-de-namar&cena=sec-in01-limite&ate=22&rota=b&sec=sec-in01-casa&r=agua.junco,c&arena=1`, o pescador na arena; `historia?tela=cena&local=eldervar&cena=sec-pe09-jardim&ate=16&rota=a&r=a`, a carta lida; `historia?tela=cena&local=salgueira&cena=sec-pe02-jantar&ate=42&rota=a&sec=sec-pe02-mesa,sec-pe02-recado&passo=99`, a cadeira; `historia?tela=cena&local=estacao-velaria&cena=sec-pe08-visitante&ate=42&rota=b&sec=sec-pe08-telhado&passo=99`, os nomes; `historia?tela=cena&local=eldraven&cena=sec-in08-prensa&ate=42&rota=a&sec=sec-in08-loja&r=a&passo=99`, o destino do mapa; `historia?tela=cena&local=bacia-de-elaris&cena=sec-hc03-noite&ate=42&rota=a&sec=sec-hc03-cabo&r=a&arena=1`, o siluro na arena; `historia?tela=cena&local=bacia-de-elaris&cena=sec-pe14-nomes&ate=42&rota=a&sec=sec-pe14-ala&passo=99`, os pertences; `historia?tela=local&ate=42&local=planicies-de-arvend`, a localidade nova; `historia?tela=cena&local=trigalva&cena=sec-hc02-noite&ate=42&sec=sec-hc02-pastor&r=a&arena=1`, o líder da matilha na arena; `historia?tela=cena&local=charcos-de-namar&cena=sec-ex02-gruta&ate=42&r=c&passo=6`, as lanternas; `historia?tela=local&local=dornavel&ate=49`, o porto; `historia?tela=cena&local=salgueira&cena=sec-pe01-pedra&ate=47&sec=sec-pe01-telhado`, a promessa a Wren; `historia?tela=cena&local=ponte-de-avelorn&cena=sec-in11-sulco&ate=49`, o dragão caído; `historia?tela=cena&local=dornavel&cena=sec-pe15-noite&ate=49&sec=sec-pe15-doca`, a noite no porto; `historia?tela=local&local=planicies-de-arvend&ate=58`, Arvend depois de Reth; `historia?tela=cena&local=planicies-de-arvend&cena=sec-hc04-cercado&ate=58&sec=sec-hc04-carrocas&r=a&arena=1`, o cervo na arena; `historia?tela=cena&local=planicies-de-arvend&cena=sec-hc05-clareira&ate=58&sec=sec-hc05-contratos&r=a,a&arena=1`, o urso na arena; `historia?tela=local&local=altos-de-kharven&ate=58`, os Altos abertos; `historia?tela=cena&local=altos-de-kharven&cena=sec-ex06-escada&ate=58&passo=6`, as costelas; `historia?tela=cena&local=trigalva&cena=sec-ex07-mirante&ate=58&passo=11`, "Seu Guarda"; `historia?tela=cena&local=eldervar&cena=sec-na11-pao&ate=64&rota=a&passo=2`, a padaria na véspera do cerco; `historia?tela=local&local=caminho-ao-norte&ate=61&rota=b`, a estrada do norte pelo Pântano; `historia?tela=cena&local=caminho-ao-norte&cena=sec-hc06-gigante&ate=61&rota=b&r=c,c&arena=1`, o gigante de lama na arena; `historia?tela=local&local=montanhas-de-althor&ate=72&rota=a`, Althor pela Rota dos Dragões; `historia?tela=cena&local=montanhas-de-althor&cena=sec-hc07-cabra&ate=72&rota=a&r=c,a&arena=1`, a cabra-de-pedra na arena). O estado vem de um caminho fixo pelos Caps. IV a XV (`src/game/historia/roteiroDeTeste.ts`). O caminho fixo cobre as duas rotas até o fim do Cap. XV (`ate` conta as cenas: 5 do comum, mais 15 na Rota A ou 10 na B até o fim do Cap. IV, mais 7 do Cap. V em cada rota, mais 7 do Cap. VI na A ou 8 na B; o Cap. V começa em `ate=20` na A e `ate=15` na B; o Cap. VI em `ate=27` na A e `ate=22` na B; o Cap. VII em `ate=34` na A e `ate=30` na B; o Cap. VIII em `ate=41` na A e `ate=36` na B; o Cap. IX em `ate=48` na A e `ate=43` na B; o Cap. X em `ate=55` na A e `ate=48` na B; o Cap. XI em `ate=60` na A e `ate=53` na B; o Cap. XII em `ate=67` na A e `ate=60` na B; o Cap. XIII em `ate=71` na A e `ate=64` na B; o Cap. XIV em `ate=76` na A e `ate=69` na B; o Cap. XV em `ate=81` na A e `ate=74` na B). Uma luta pendente vem resolvida com um herói de teste do nível 30; `&arena=1` abre a arena direto. Ex.: `historia?tela=cena&cena=c04-e4-wren&ate=3&r=corpo.marcas` (a escolha de Wren, depois da investigação); `historia?tela=cena&local=eldervar&cena=c04-e4-council-session&ate=14&rota=a&r=severan.tamsyn` (o testemunho); `historia?tela=cena&local=charcos-de-namar&cena=c04-b-chamada&ate=11&rota=b` (a Chamada); `historia?tela=cena&local=salgueira&cena=c05-a-decisao&ate=24&rota=a` (a dobradiça 2A); `historia?tela=cena&local=serra-muda&cena=c05-b-kaldrun&ate=18&rota=b` (o ancião); `historia?tela=cena&local=serra-muda&cena=c06-noite&ate=31&rota=a` (a Noite dos Nomes); `historia?tela=cena&local=serra-muda&cena=c07-confronto&ate=34&rota=b&r=a&arena=1` (a luta do P1 na arena); `historia?tela=cena&local=charcos-de-namar&cena=c08-voz&ate=43&rota=a` (o ritual); `historia?tela=cena&local=estacao-velaria&cena=c09-equipe&ate=53&rota=a` (a quem pedir ajuda); `historia?tela=cena&local=salgueira&cena=c10-vespera&ate=48&rota=b&r=c&arena=1` (a emboscada na arena); `historia?tela=cena&local=eldervar&cena=c11-konrad&ate=63&rota=a` (o Marechal e a ordem); `historia?tela=cena&local=montanhas-de-althor&cena=c13-congregacao&ate=72&rota=a&r=lutou&arena=1` (a luta na bacia); `historia?tela=cena&local=montanhas-de-althor&cena=c14-decisao&ate=80&rota=a` (a dobradiça 5, com os finais trancados). Respostas de cenas diferentes vão separadas por vírgula; os pontos examinados numa investigação, por ponto (`.`).


## 9. Revisão de 19/12/2026

O Yuri mandou corrigir tudo o que estava na revisão (`REVISAO_MODO_HISTORIA.docx`). Os números e textos novos são **proposta, a confirmar**.

### 9.1 Erros corrigidos (E1–E17)

- **E1–E3 (números):** o Edran vira Parceiro no Cap. V com 16 (`LIMIAR_DO_PARCEIRO_NO_CAP_V`, antes era quase impossível) e ganha pontos a mais nos Caps. VI e VIII; o Godric fica "amparado" com 30; o Piers abre a IN-06 com 12; o final do Poder nunca fica trancado no Cap. XIV.
- **E4–E16:** destino seguro ao voltar de uma cena, código de conclusão reaproveitado (sem gravar duas vezes), opções trancadas em papel com o motivo, tipografia (travessões, aspas e reticências) num só lugar (`tipografia.ts`), "Fulano vai lembrar disso" só para quem está na cena, a variante de Eldervar na Rota B, o rótulo do Prólogo, 404 sem personagem, sem chat na História, flags que começam em 0 e posições do mapa.
- **E17:** o parágrafo de status deste documento foi dividido (acima).
- **C1 (alcance):** `src/game/historia/simulacao.ts` joga a campanha com escolhas sorteadas; `historiaAlcance.test.ts` (40 partidas) garante que nada trava, que os finais abrem e que os limiares do Edran, do Godric e do Piers são alcançáveis.
- **C3 (migração):** `VERSAO_DA_HISTORIA`, cenas e flags renomeadas viram aliases ao ler o documento.

### 9.2 O mundo e o mapa (D1–D6)

- O **mapa do Sul** foi redesenhado em papel, na vertical (montanhas, floresta, rio, lago, ponte, charcos, estradas e rosa dos ventos).
- O mapa **abre aos poucos**: só aparecem os lugares que têm cena agora, os já visitados e os conhecidos desde o começo (Estação e Eldervar). Lugar novo ganha a etiqueta "Novo"; lugar sem nada de novo fica esmaecido.
- **O mundo muda com a história:** Eldervar sob cerco (Cap. XI), Salgueira queimada depois do Dia da Brasa (fundo de cinzas), o acampamento do Cap. VIII e cerca de 20 pontos com texto novo por capítulo (a caravana que partiu, a forja apagada, as tendas vazias, o farol...).

### 9.3 Missões e Diário (D7, D8)

- O **Diário** virou papel, com as abas **Missões, Personagens, O caminho e Verbetes**: filtro por lugar, "Só as urgentes", o botão do lugar leva até ele, as perdidas e as concluídas ficam recolhidas.
- Avisos de **urgência**: "O tempo está acabando" um capítulo antes e "Última chance" no último capítulo da janela.
- **Até 8 missões à vista** (o resto em "Mostrar mais"). É só apresentação: limitar de verdade fecharia janelas e precisa da decisão do Yuri.
- **Personagens:** quem você conheceu, como cada um te chama e quem morreu. **O caminho:** as cenas jogadas, por capítulo.

### 9.4 Lutas, fim e recomeço (D11–D18)

- Todas as **21 lutas** têm uma linha de **vitória** e uma de **derrota**: o servidor resolve a luta com o personagem real e a cena conta o resultado (a história segue nos dois casos).
- **Aviso de luta difícil** antes da arena quando o inimigo passa de 1,5× o monstro-base em vida × ataque (`LIMIAR_DA_LUTA_DIFICIL`; hoje só os dois Devoradores).
- **Tela do fim da campanha** (`tela=fim`): o nome do final e um título (Laço: "Quem Chama os Nomes"; Saber: "Guardião do Relicário"; Fuga: "O Que Partiu"; Poder: "Portador do Fogo"), o que ficou de cada um, missões e verbetes, campanhas anteriores e créditos. O título ainda não aparece no perfil.
- **Recomeçar a história** (Novo Jogo+): só depois do fim; guarda os verbetes, conta as campanhas e os finais já vistos e zera o resto (`/api/historia/recomecar`).
- **Nomes das rotas:** "O Caminho do Conselho" (A) e "O Caminho do Campo" (B).
- **"Anteriormente…":** quem volta depois de 2 dias ou mais vê as últimas cenas do capítulo.

### 9.5 Telas da cena (T1–T9)

Controles da cena (voltar, automático, pular o já lido, velocidade do texto), histórico, texto anunciado a leitores de tela (`aria-live`), objetivo clicável que leva ao lugar, cenas encadeadas e a História abrindo onde o jogador parou.

### 9.6 Descoberta para o Yuri

Nas partidas com escolhas sorteadas, **cerca de 25–30% terminam com só o Poder aberto** no Cap. XIV (o Laço, o Saber e a Fuga pedem relações altas ou escolhas certas). Não é erro, mas o jogador casual tende a cair no Poder. Proposta: dizer no Diário o que falta para cada final, ou baixar um pouco os limiares.

### 9.7 Ficou para decidir (propostas)

- **D18:** uma página `/campanha` com o resumo para compartilhar.
- **Arena por região** (melhoria 28): o fundo da arena muda com o lugar da luta.
- **C6:** no Painel do Mestre, ver e zerar a História de um jogador (suporte).
- **C4:** guardar as respostas de cada cena compactadas, se os documentos crescerem.
- **Som** (melhoria 16) e **pré-carregar** os fundos da próxima cena (15).
- **T9:** dica "O seu caminho" no começo de cada capítulo.
