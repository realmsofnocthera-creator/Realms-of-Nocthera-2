# ANEXO A — ROTEIRO DE IMPLEMENTAÇÃO POR CAPÍTULO

**Gerado da árvore principal** (`docs/narrativa/arvore_narrativa_nocthera.html`) em 09/12/2026. Faz parte de `PLANO_DA_LORE.md`. Não edite à mão: se a árvore mudar, gere de novo.

**Como ler.** Cada linha é um nó da árvore na ordem em que o jogador o encontra (o recuo mostra o que vem depois do quê). A coluna **Conteúdo sugerido** é o identificador que a cena ou a missão deve ganhar no Painel do Mestre (o padrão de ids do Painel não aceita `_`). Os **textos completos**, as falas e os efeitos estão no documento do capítulo e na própria árvore (clique no nó). Os **ecos** são falas ou cenas curtas que só existem se o jogador fez uma missão secundária (ver o Anexo B).

| Tipo na árvore | Vira no jogo |
|---|---|
| Cena | Uma cena do Painel (ou uma sequência de telas dentro de uma cena maior) |
| Escolha / Escolha importante | Uma tela `escolha` (formato 2 da cena, seção 5.5 do plano); as **Opções** são as alternativas, com os efeitos descritos no nó |
| Rota A / Rota B | O valor de `rota` no estado narrativo, fixado na escolha `choice1` do Cap. IV |
| Destino condicional | Um `ramo` da cena, decidido pelo estado (flags, relações, contadores) |
| Eco de secundária | Um `ramo` que só toca se a flag da missão secundária existir |

**Totais:** Opção: 169, Cena: 159, Destino condicional: 82, Eco de secundária: 71, Escolha importante: 32, Escolha: 28, Rota A: 3, Rota B: 3.

## Capítulo I — Chegada e Descoberta
*Ato I — Chegada e Descoberta*. **Ato I:** concluído na narrativa; conferir no Painel o que já está publicado antes de implementar.

O Guardião chega à Estação Ecológica de Velária, conhece Godric e Vesemir e recebe a primeira missão.

| Nó | Tipo | Título | Conteúdo sugerido |
|---|---|---|---|
| `e1a` | Cena | · Viagem para Velária | `c01-e1a` |
| `e1b` | Cena | · Emboscada na estrada | `c01-e1b` |
| `e1c` | Cena | · Chegada à Estação Ecológica | `c01-e1c` |
| `e1d` | Cena | · Primeira missão | `c01-e1d` |
| `e1prophecy` | Cena | · A profecia da cartomante | `c01-e1prophecy` |

## Capítulo II — Os Rastros do Desconhecido
*Ato I — Chegada e Descoberta*. **Ato I:** concluído na narrativa; conferir no Painel o que já está publicado antes de implementar.

A expedição encontra vestígios de uma criatura desconhecida, um pesquisador desaparece e o grupo avista uma silhueta gigantesca.

| Nó | Tipo | Título | Conteúdo sugerido |
|---|---|---|---|
| `e2a` | Cena | · Expedição à floresta | `c02-e2a` |
| `e2b` | Cena | · Vestígios incomuns | `c02-e2b` |
| `e2c` | Cena | · Desaparecimento do pesquisador | `c02-e2c` |
| `e2d` | Cena | · Silhueta gigantesca | `c02-e2d` |
| `e2e` | Cena | · Resíduo desconhecido | `c02-e2e` |

## Capítulo III — O Último dos Seus
*Ato I — Chegada e Descoberta*. **Ato I:** concluído na narrativa; conferir no Painel o que já está publicado antes de implementar.

O Guardião e Edran encontram uma criatura adulta e sua cria. A pequena morre na estação e seu corpo murcha como se sua vitalidade tivesse sido sugada.

| Nó | Tipo | Título | Conteúdo sugerido |
|---|---|---|---|
| `e3a` | Cena | · Retorno à floresta | `c03-e3a` |
| `e3b` | Cena | · A mãe e sua cria | `c03-e3b` |
| `e3c` | Cena | · A morte da adulta | `c03-e3c` |
| `e3d` | Cena | · Tentativa de salvamento | `c03-e3d` |
| `e3e` | Cena | · Melhora temporária | `c03-e3e` |
| `e3f` | Cena | · A deterioração | `c03-e3f` |
| `e3g` | Cena | · A morte e o corpo murchando | `c03-e3g` |
| `e3h` | Cena | · Preservação dos restos | `c03-e3h` |
| `e3i` | Cena | · Encerramento do Ato I | `c03-e3i` |

## Capítulo IV — Conselho das Coroas
*Ato II — Primeira Escolha*. Documento: `docs/narrativa/CAP_IV.md`.

A investigação chega às autoridades. O Sul, pelo rei de Eldervar, convoca o Conselho das Coroas na capital do Sul. A primeira grande escolha divide a campanha em duas rotas: a Rota A conhece a política; a Rota B, a doença.

| Nó | Tipo | Título | Conteúdo sugerido |
|---|---|---|---|
| `e4a` | Cena | · Convocação e relatório | `c04-e4a` |
| `e4b` | Cena | · · Decisão de ampliar a investigação | `c04-e4b` |
| `e4_wren` | Cena | · · · A menina e a cria preservada | `c04-e4-wren` |
| `e4_wren_choice` | Escolha | · · · · ESCOLHA — O QUE O GUARDIÃO FAZ COM WREN | `c04-e4-wren-choice` |
| `e4_wren_a` | Opção | · · · · · Deixá-la terminar o desenho |  |
| `e4_wren_b` | Opção | · · · · · Perguntar sobre o caderno e as datas |  |
| `e4_wren_c` | Opção | · · · · · Levá-la de volta para a mãe |  |
| `e4_report` | Cena | · · · · Fechando o relatório | `c04-e4-report` |
| `e4_report_choice` | **Escolha importante** | · · · · · ESCOLHA IMPORTANTE — COMO O RELATÓRIO DESCREVE A CRIATURA | `c04-e4-report-choice` |
| `e4_report_a` | Opção | · · · · · · Criatura desconhecida; pedir tempo |  |
| `e4_report_b` | Opção | · · · · · · Provavelmente um dragão |  |
| `e4_report_c` | Opção | · · · · · · Dar peso às vítimas: a cria que murchou e os animais mortos sem ferimentos |  |
| `choice1` | **Escolha importante** | · · · · · ESCOLHA IMPORTANTE — NO ACAMPAMENTO, ANTES DA VIAGEM | `c04-choice1` |
| `routeA` | **Rota A** | · · · · · · ROTA A — ACOMPANHAR GODRIC E VESEMIR |  |
| `a_important_choice_edran` | **Escolha importante** | · · · · · · REAÇÃO À ESCOLHA — EDRAN SENTE-SE ABANDONADO | `c04-a-important-choice-edran` |
| `a_edran_hurt` | Cena | · · · · · · A despedida de Edran | `c04-a-edran-hurt` |
| `a_edran_dialogue` | Escolha | · · · · · · Escolhas de diálogo na separação | `c04-a-edran-dialogue` |
| `a_edran_alone` | Cena | · · · · · · Edran continua a investigação sozinho | `c04-a-edran-alone` |
| `a_disease` | Destino condicional | · · · · · · Edran contrai a enfermidade |  |
| `a_cure_choice` | Escolha | · · · · · · O jogador encontra tratamento? | `c04-a-cure-choice` |
| `a_survives` | Destino condicional | · · · · · · Edran é tratado e sobrevive |  |
| `a_dies` | Destino condicional | · · · · · · Edran morre no Ato IV |  |
| `e4_departure` | Cena | · · · · · · Partida de Velária | `c04-e4-departure` |
| `e4_road_conversation` | Cena | · · · · · · O que pode acontecer no Conselho | `c04-e4-road-conversation` |
| `e4_travel_continues` | Cena | · · · · · · A estrada continua | `c04-e4-travel-continues` |
| `e4_arrival` | Cena | · · · · · · Chegada a Eldervar | `c04-e4-arrival` |
| `e4_city` | Cena | · · · · · · A entrada na capital | `c04-e4-city` |
| `e4_arrival_choice` | Escolha | · · · · · · ESCOLHA — O QUE O GUARDIÃO QUER SABER SOBRE ELDERVAR? | `c04-e4-arrival-choice` |
| `e4_arrival_godric` | Opção | · · · · · · Perguntar a Godric sobre a importância política de Eldervar |  |
| `e4_arrival_vesemir` | Opção | · · · · · · Perguntar a Vesemir sobre os representantes do Conselho |  |
| `e4_arrival_observe` | Opção | · · · · · · Não fazer perguntas e apenas observar a cidade |  |
| `e4_hosts` | Cena | · · · · · · Os anfitriões do Sul | `c04-e4-hosts` |
| `e4_evelyne_meeting` | Cena | · · · · · · Encontro com Evelyne Duskryn | `c04-e4-evelyne-meeting` |
| `e4_evelyne_first_choice` | Escolha | · · · · · · ESCOLHA — PRIMEIRA IMPRESSÃO DE EVELYNE | `c04-e4-evelyne-first-choice` |
| `e4_evelyne_intro` | Opção | · · · · · · Apresentar-se formalmente e explicar sua função na expedição |  |
| `e4_evelyne_reserved` | Opção | · · · · · · Manter uma postura reservada e deixar Godric explicar sua presença |  |
| `e4_evelyne_nocthera` | Opção | · · · · · · Demonstrar curiosidade sobre Nocthera e sua Duquesa |  |
| `e4_preparation` | Cena | · · · · · · Preparação para o Conselho | `c04-e4-preparation` |
| `e4_preparation_choice` | Escolha | · · · · · · ESCOLHA — COMO O GUARDIÃO PASSA O TEMPO? | `c04-e4-preparation-choice` |
| `e4_help_godric` | Opção | · · · · · · Ajudar Godric a organizar os registros da investigação |  |
| `e4_talk_vesemir` | Opção | · · · · · · Conversar com Vesemir sobre suas expectativas para o Conselho |  |
| `e4_rest` | Opção | · · · · · · Descansar e aguardar a reunião |  |
| `e4_council_session` | Cena | · · · · · · O Conselho das Coroas | `c04-e4-council-session` |
| `e4_c_open` | Cena | · · · · · · Abertura: por que o Sul convocou o Conselho | `c04-e4-c-open` |
| `e4_c_present` | Cena | · · · · · · A apresentação de Velária | `c04-e4-c-present` |
| `e4_testimony_choice` | **Escolha importante** | · · · · · · ESCOLHA IMPORTANTE — O TESTEMUNHO DO GUARDIÃO | `c04-e4-testimony-choice` |
| `e4_testimony_a` | Opção | · · · · · · Humanizar: ‘Estava pedindo ajuda. A mãe morreu protegendo-a.’ |  |
| `e4_testimony_b` | Opção | · · · · · · Dados frios: ‘Morreu em uma noite e o corpo secou.’ |  |
| `e4_testimony_c` | Opção | · · · · · · Alertar: ‘Seja o que for, matou sem tocar. Pode fazer o mesmo conosco.’ |  |
| `e4_testimony_d` | Opção | · · · · · · Recusar: ‘Godric fala por mim.’ |  |
| `e4_c_positions` | Cena | · · · · · · As posições dos governantes | `c04-e4-c-positions` |
| `e4_c_proposal` | Cena | · · · · · · A proposta imperial: o Auxílio de Caça | `c04-e4-c-proposal` |
| `e4_after` | Cena | · · · · · · Depois da sessão | `c04-e4-after` |
| `e4_garden` | Cena | · · · · · · O jardim: Lysenne | `c04-e4-garden` |
| `e4_garden_choice` | Escolha | · · · · · · ESCOLHA — A PERGUNTA DE LYSENNE | `c04-e4-garden-choice` |
| `e4_garden_a` | Opção | · · · · · · ‘Precisava de ar.’ |  |
| `e4_garden_b` | Opção | · · · · · · ‘Eu não fujo. Só não quero ser visto.’ |  |
| `e4_garden_c` | Opção | · · · · · · Ficar em silêncio |  |
| `e4_orlan` | Cena | · · · · · · Orlan Mereth | `c04-e4-orlan` |
| `e4_alaric_private` | Cena | · · · · · · A audiência privada com Alaric | `c04-e4-alaric-private` |
| `e4_alaric_choice` | **Escolha importante** | · · · · · · ESCOLHA IMPORTANTE — A PERGUNTA DO REI | `c04-e4-alaric-choice` |
| `e4_alaric_a` | Opção | · · · · · · ‘Aceite a ajuda. Eles têm homens e nós não.’ |  |
| `e4_alaric_b` | Opção | · · · · · · ‘Recuse. Quem entra em casa alheia depois não sai.’ |  |
| `e4_alaric_c` | Opção | · · · · · · ‘Não sei. Mas decida olhando para quem vai pagar.’ |  |
| `e4_resolution` | Cena | · · · · · · A resolução do Conselho | `c04-e4-resolution` |
| `e4_res_r1` | Destino condicional | · · · · · · R1 — O Auxílio de Caça Imperial |  |
| `e4_res_r2` | Destino condicional | · · · · · · R2 — A Comissão de Investigação |  |
| `e4_res_r3` | Destino condicional | · · · · · · R3 — A Caça sob Comando do Sul |  |
| `e4_closing` | Cena | · · · · · · Carta de Velária: Edran não voltou | `c04-e4-closing` |
| `sqe_in04_1` | Eco de secundária | · · · · · · Eco de IN-04 — O Veneno do Jardim |  |
| `nocthera_society` | Cena | · · · · · · Nocthera — sociedade mágica | `c04-nocthera-society` |
| `nocthera_outside` | Cena | · · · · · · A magia fora de Nocthera | `c04-nocthera-outside` |
| `sun_church` | Cena | · · · · · · Igreja do Sol Resplandecente | `c04-sun-church` |
| `islands_persecution` | Cena | · · · · · · Perseguição nas Ilhas do Sol Negro | `c04-islands-persecution` |
| `nocthera_stance_open` | Cena | · · · · · · Postura de Evelyne diante da perseguição | `c04-nocthera-stance-open` |
| `sister_council_presence` | Cena | · · · · · · Lysenne no Conselho | `c04-sister-council-presence` |
| `evelyne_guardian` | Cena | · · · · · · Primeira relação com o Guardião | `c04-evelyne-guardian` |
| `e4_vesemir_private` | Cena | · · · · · · Uma conversa reservada com Vesemir | `c04-e4-vesemir-private` |
| `e4_vesemir_choice` | **Escolha importante** | · · · · · · ESCOLHA IMPORTANTE — COMO O GUARDIÃO RESPONDE A VESEMIR? | `c04-e4-vesemir-choice` |
| `e4_vesemir_a` | Opção | · · · · · · A — ‘Porque ainda estava viva. Não podia simplesmente deixá-la morrer.’ |  |
| `e4_vesemir_b` | Opção | · · · · · · B — ‘Eu não sabia se conseguiríamos salvá-la. Só queria tentar.’ |  |
| `e4_vesemir_c` | Opção | · · · · · · C — ‘Não sei. Talvez tenha sido apenas um impulso.’ |  |
| `routeB` | **Rota B** | · · · · · · ROTA B — ACOMPANHAR EDRAN |  |
| `b_godric_vesemir` | Cena | · · · · · · Godric e Vesemir partem sem o Guardião | `c04-b-godric-vesemir` |
| `b_family_choice` | Escolha | · · · · · · ESCOLHA — O QUE O GUARDIÃO PEDE A GODRIC | `c04-b-family-choice` |
| `b_family_a` | Opção | · · · · · · Pedir que escreva à esposa |  |
| `b_family_b` | Opção | · · · · · · Pedir que diga a verdade ao Conselho, mesmo que doa |  |
| `b_family_c` | Opção | · · · · · · Não pedir nada |  |
| `b_journey` | Cena | · · · · · · Continuação da investigação com Edran | `c04-b-journey` |
| `b_salgueira` | Cena | · · · · · · Salgueira | `c04-b-salgueira` |
| `b_salgueira_choice` | Escolha | · · · · · · ESCOLHA — A MENSAGEM DE GODRIC | `c04-b-salgueira-choice` |
| `b_salgueira_a` | Opção | · · · · · · Entregar o que Godric disse e a promessa da carta |  |
| `b_salgueira_b` | Opção | · · · · · · Contar só o que ele disse |  |
| `b_salgueira_c` | Opção | · · · · · · Calar |  |
| `b_unexamined` | Cena | · · · · · · Os locais não examinados | `c04-b-unexamined` |
| `b_night_edran` | Cena | · · · · · · A noite: Edran e o terreno | `c04-b-night-edran` |
| `b_namar` | Cena | · · · · · · A fronteira de Namar | `c04-b-namar` |
| `b_chamada` | Cena | · · · · · · A Chamada | `c04-b-chamada` |
| `b_chamada_choice` | **Escolha importante** | · · · · · · ESCOLHA IMPORTANTE — O HOMEM QUE ANDA PARA O NORTE | `c04-b-chamada-choice` |
| `b_chamada_a` | Opção | · · · · · · Segurá-lo à força |  |
| `b_chamada_b` | Opção | · · · · · · Segui-lo sem interferir |  |
| `b_chamada_c` | Opção | · · · · · · Entregar a Bram |  |
| `b_namar_knows` | Cena | · · · · · · O que Namar sabe | `c04-b-namar-knows` |
| `b_council_news` | Cena | · · · · · · Notícias do Conselho | `c04-b-council-news` |
| `b_res_r1` | Destino condicional | · · · · · · R1 — O Auxílio de Caça Imperial |  |
| `b_res_r2` | Destino condicional | · · · · · · R2 — A Comissão de Investigação |  |
| `b_res_r3` | Destino condicional | · · · · · · R3 — A Caça sob Comando do Sul |  |
| `b_end` | Cena | · · · · · · Fim: o caminho da Caverna Muda | `c04-b-end` |

## Capítulo V — O Silêncio Chama
*Ato II — Primeira Escolha*. Documento: `docs/narrativa/CAP_V.md`.

A doença e a causa ganham corpo. Na Rota A, o corpo de um amigo (Edran); na Rota B, o de um lugar (a Caverna Muda). As duas rotas descobrem por caminhos opostos que a Chamada chama sem nome, e que quem é chamado pelo nome responde ao nome. Traz a dobradiça 2 de cada rota.

| Nó | Tipo | Título | Conteúdo sugerido |
|---|---|---|---|
| `v_routeA` | **Rota A** | · ROTA A — O RETORNO AO SUL |  |
| `v_a_open` | Cena | · · O mandato e a estrada de volta | `c05-v-a-open` |
| `v_a_r1` | Destino condicional | · · · R1 — Os caçadores à frente |  |
| `v_a_r2` | Destino condicional | · · · R2 — A comissão no grupo |  |
| `v_a_r3` | Destino condicional | · · · R3 — A coluna do Sul |  |
| `v_a_estacao` | Cena | · · · A volta à Estação | `c05-v-a-estacao` |
| `v_wren_choice` | Escolha | · · · · ESCOLHA — A PROMESSA A WREN | `c05-v-wren-choice` |
| `v_wren_a` | Opção | · · · · · Prometer trazê-lo de volta |  |
| `v_wren_b` | Opção | · · · · · Dizer que vai tentar |  |
| `v_wren_c` | Opção | · · · · · Não prometer |  |
| `v_a_rastro` | Cena | · · · · O rastro de Edran | `c05-v-a-rastro` |
| `v_a_aurelian` | Cena | · · · · · O Curador | `c05-v-a-aurelian` |
| `v_aurelian_choice` | Escolha | · · · · · · ESCOLHA — O SEGREDO DE AURELIAN | `c05-v-aurelian-choice` |
| `v_aur_a` | Opção | · · · · · · Agradecer e guardar o segredo |  |
| `v_aur_b` | Opção | · · · · · · Perguntar por que a Igreja não cura isto |  |
| `v_aur_c` | Opção | · · · · · · Insistir em levar Edran ao hospital da Igreja |  |
| `v_a_decisao` | Cena | · · · · · · O relógio do mandato | `c05-v-a-decisao` |
| `v_a_dobradica` | **Escolha importante** | · · · · · · ESCOLHA IMPORTANTE — DOBRADIÇA 2: O TEMPO OU O AMIGO | `c05-v-a-dobradica` |
| `v_a_dob_a` | Opção | · · · · · · Ir a Namar com Edran; Godric e Vesemir seguem com o mandato |  |
| `v_a_dob_b` | Opção | · · · · · · Seguir com o mandato; Dunstan e Rhys levam Edran |  |
| `v_a_dob_c` | Opção | · · · · · · Todos vão a Namar |  |
| `v_a_namar` | Cena | · · · · · · Namar | `c05-v-a-namar` |
| `v_a_end` | Cena | · · · · · · Fim: ‘Qual é o seu nome?’ | `c05-v-a-end` |
| `v_routeB` | **Rota B** | · ROTA B — A CAVERNA MUDA |  |
| `v_b_open` | Cena | · · A subida para a serra | `c05-v-b-open` |
| `v_b_r1` | Destino condicional | · · · R1 — A companhia de Corvin Hask |  |
| `v_b_r2` | Destino condicional | · · · R2 — Um batedor da comissão |  |
| `v_b_r3` | Destino condicional | · · · R3 — Soldados do Sul |  |
| `v_b_rhys` | Cena | · · · Rhys alcança os dois | `c05-v-b-rhys` |
| `v_b_cave` | Cena | · · · · A Caverna Muda | `c05-v-b-cave` |
| `v_b_reading_choice` | **Escolha importante** | · · · · · ESCOLHA IMPORTANTE — O QUE O CASULO SIGNIFICA | `c05-v-b-reading-choice` |
| `v_b_reading_a` | Opção | · · · · · · ‘É a toca de um dragão.’ |  |
| `v_b_reading_b` | Opção | · · · · · · ‘Alguma coisa foi impedida de nascer.’ |  |
| `v_b_reading_c` | Opção | · · · · · · ‘Não sabemos: colher amostras e voltar.’ |  |
| `v_b_kaldrun` | Cena | · · · · · Kaldrun na boca da caverna | `c05-v-b-kaldrun` |
| `v_b_kaldrun_choice` | **Escolha importante** | · · · · · · ESCOLHA IMPORTANTE — O CONFRONTO NA BOCA DA CAVERNA | `c05-v-b-kaldrun-choice` |
| `v_b_kal_a` | Opção | · · · · · · Ficar imóvel e deter Rhys |  |
| `v_b_kal_b` | Opção | · · · · · · Recuar devagar, todos juntos |  |
| `v_b_kal_c` | Opção | · · · · · · Aproximar-se de mãos abertas |  |
| `v_b_decisao` | Cena | · · · · · · O acampamento | `c05-v-b-decisao` |
| `v_b_dobradica` | **Escolha importante** | · · · · · · ESCOLHA IMPORTANTE — DOBRADIÇA 2: O QUE FAZER COM O QUE SE DESCOBRIU | `c05-v-b-dobradica` |
| `v_b_dob_a` | Opção | · · · · · · Reportar o local e a leitura ao comando |  |
| `v_b_dob_b` | Opção | · · · · · · Guardar o segredo |  |
| `v_b_dob_c` | Opção | · · · · · · Contar só a Godric e Vesemir, que decidem |  |
| `v_b_chamada2` | Cena | · · · · · · A segunda Chamada | `c05-v-b-chamada2` |
| `v_b_end` | Cena | · · · · · · Fim: o nome que para um homem | `c05-v-b-end` |

## Capítulo VI — A Noite dos Nomes
*Ato II — Primeira Escolha*. Documento: `docs/narrativa/CAP_VI.md`.

Fecha o Ato II. As rotas convergem num acampamento aos pés da serra. Numa noite, a Chamada se intensifica e só um nome detém quem é chamado, mas quem ninguém chama, ninguém segura. O capítulo termina com uma conclusão errada e sólida: o dragão chama gente.

| Nó | Tipo | Título | Conteúdo sugerido |
|---|---|---|---|
| `w_routeA` | **Rota A** | · ROTA A — A SERRA |  |
| `w_a_viagem` | Cena | · · A viagem à serra | `c06-w-a-viagem` |
| `w_a_v1` | Destino condicional | · · · Ir a Namar com Edran |  |
| `w_a_v2` | Destino condicional | · · · Seguir com o mandato |  |
| `w_a_v3` | Destino condicional | · · · Todos a Namar |  |
| `w_a_godric` | Cena | · · · Godric e a ferida | `c06-w-a-godric` |
| `w_routeB` | **Rota B** | · ROTA B — A VOLTA A NAMAR |  |
| `w_b_namar` | Cena | · · Namar | `c06-w-b-namar` |
| `w_b_volta` | Cena | · · · A volta à serra | `c06-w-b-volta` |
| `w_b_reencontro` | Cena | · · · · O reencontro com Godric e Vesemir | `c06-w-b-reencontro` |
| `w_b_re1` | Destino condicional | · · · · · Local reportado |  |
| `w_b_re2` | Destino condicional | · · · · · Segredo guardado |  |
| `w_b_re3` | Destino condicional | · · · · · Contado a Godric e Vesemir |  |
| `w_comum` | Cena | · Os caminhos se encontram | `c06-w-comum` |
| `w_acamp` | Cena | · · O acampamento aos pés da serra | `c06-w-acamp` |
| `w_acamp_r1` | Destino condicional | · · · R1 — Caçadores e turíbulos |  |
| `w_acamp_r2` | Destino condicional | · · · R2 — A comissão |  |
| `w_acamp_r3` | Destino condicional | · · · R3 — A coluna do Sul |  |
| `w_clerigo` | Cena | · · · O clérigo e a curandeira | `c06-w-clerigo` |
| `w_clerigo_choice` | **Escolha importante** | · · · · ESCOLHA IMPORTANTE — O CLÉRIGO E A CURANDEIRA | `c06-w-clerigo-choice` |
| `w_cler_a` | Opção | · · · · · Interceder: ‘Ela cura, e eu respondo por ela.’ |  |
| `w_cler_b` | Opção | · · · · · Deixar Godric argumentar com fatos |  |
| `w_cler_c` | Opção | · · · · · Dizer que ela é da Igreja |  |
| `w_menina` | Cena | · · · · A menina no acampamento | `c06-w-menina` |
| `w_menina_choice` | **Escolha importante** | · · · · · ESCOLHA IMPORTANTE — A PROMESSA A WREN | `c06-w-menina-choice` |
| `w_menina_a` | Opção | · · · · · · Prometer ensiná-la a rastrear |  |
| `w_menina_b` | Opção | · · · · · · Prometer levá-la ao norte um dia |  |
| `w_menina_c` | Opção | · · · · · · Mandá-la de volta, sem prometer |  |
| `w_noite` | Cena | · · · · · A Noite dos Nomes | `c06-w-noite` |
| `w_noite_choice` | **Escolha importante** | · · · · · · ESCOLHA IMPORTANTE — QUEM O GUARDIÃO CHAMA PRIMEIRO | `c06-w-noite-choice` |
| `w_noite_a` | Opção | · · · · · · O amigo (Edran ou Rhys) |  |
| `w_noite_b` | Opção | · · · · · · Os batedores |  |
| `w_noite_c` | Opção | · · · · · · Organizar o acampamento para chamar cada um pelo nome |  |
| `w_kaldrun` | Cena | · · · · · · Kaldrun ao amanhecer | `c06-w-kaldrun` |
| `w_kaldrun_choice` | **Escolha importante** | · · · · · · ESCOLHA IMPORTANTE — O PRIMEIRO CONTATO (ROTA A) | `c06-w-kaldrun-choice` |
| `w_kal_a` | Opção | · · · · · · Ficar imóvel |  |
| `w_kal_b` | Opção | · · · · · · Recuar devagar |  |
| `w_kal_c` | Opção | · · · · · · Aproximar-se de mãos abertas |  |
| `w_kal_rb` | Destino condicional | · · · · · · Rota B — o segundo contato |  |
| `w_fim` | Cena | · · · · · · Fim do Ato II: ‘Amanhã, a toca’ | `c06-w-fim` |

## Capítulo VII — A Última Vigília
*Ato III — Consequências*. Documento: `docs/narrativa/CAP_VII.md`.

Abre o Ato III e traz a dobradiça 3: o destino do protetor. A manhã depois da Noite dos Nomes: o acampamento está convencido de que o dragão chama gente, e a boca da caverna está a poucos passos. O Guardião enfrenta a decisão em que não decidir também é decidir.

| Nó | Tipo | Título | Conteúdo sugerido |
|---|---|---|---|
| `x_manha` | Cena | · A manhã depois | `c07-x-manha` |
| `x_exp_choice` | **Escolha importante** | · · ESCOLHA IMPORTANTE — QUEM ENTRA NA CAVERNA | `c07-x-exp-choice` |
| `x_exp_a` | Opção | · · · Poucos, sem armas pesadas (Godric, Vesemir e um ou dois guias) |  |
| `x_exp_b` | Opção | · · · A força toda |  |
| `x_exp_c` | Opção | · · · Dois grupos: um estuda, outro espera na boca |  |
| `x_ferreiro` | Cena | · · O ferreiro exilado | `c07-x-ferreiro` |
| `x_ferreiro_choice` | Escolha | · · · ESCOLHA — O FERREIRO DRACONIANO | `c07-x-ferreiro-choice` |
| `x_ferr_a` | Opção | · · · · Falar com ele como igual |  |
| `x_ferr_b` | Opção | · · · · Defendê-lo dos soldados |  |
| `x_ferr_c` | Opção | · · · · Ignorá-lo |  |
| `x_descida` | Cena | · · · A descida | `c07-x-descida` |
| `x_runas` | Cena | · · · · As runas dos vigias | `c07-x-runas` |
| `x_guarda` | Cena | · · · · · O que ele guarda | `c07-x-guarda` |
| `x_confronto` | Cena | · · · · · · O confronto | `c07-x-confronto` |
| `x_dobradica` | **Escolha importante** | · · · · · · ESCOLHA IMPORTANTE — DOBRADIÇA 3: O DESTINO DO PROTETOR | `c07-x-dobradica` |
| `x_dob_a` | Opção | · · · · · · Atacar com os caçadores |  |
| `x_dob_b` | Opção | · · · · · · Deixar os caçadores agirem e ficar |  |
| `x_dob_c` | Opção | · · · · · · Interpor-se e chamar Kaldrun pelo nome |  |
| `x_dob_d` | Opção | · · · · · · Convencer a autoridade com os fatos (runas e Godric) |  |
| `x_p1` | Destino condicional | · · · · · · P1 — A morte por engano |  |
| `x_p2` | Destino condicional | · · · · · · P2 — A morte vista |  |
| `x_p3` | Destino condicional | · · · · · · P3 — A morte por escolha |  |
| `x_p4` | Destino condicional | · · · · · · P4 — O ancião vive |  |
| `x_apos` | Cena | · · · · · · A falsa calma | `c07-x-apos` |

## Capítulo VIII — Dias de Falsa Paz
*Ato III — Consequências*. Documento: `docs/narrativa/CAP_VIII.md`.

Seis dias de relativa paz. O sul respira: a Chamada cessou ou enfraqueceu, a febre baixou. O Guardião cura quem pode ser curado, cumpre o que prometeu e conhece melhor as pessoas que vai perder. Cassian chega; Severan marca Salgueira no mapa; a última festa reúne todos na mesma mesa.

| Nó | Tipo | Título | Conteúdo sugerido |
|---|---|---|---|
| `y_regresso` | Cena | · O regresso (dia 1) | `c08-y-regresso` |
| `y_reg_p1` | Destino condicional | · · P1 — Vitória |  |
| `y_reg_p2` | Destino condicional | · · P2 — Vitória fria |  |
| `y_reg_p3` | Destino condicional | · · P3 — O grupo guarda o segredo |  |
| `y_reg_p4` | Destino condicional | · · P4 — Kaldrun vive |  |
| `y_mesa` | Cena | · · Interlúdio: a mesa de mapas | `c08-y-mesa` |
| `y_lago` | Cena | · · · O fundo do lago (dia 2) | `c08-y-lago` |
| `y_lago_choice` | Escolha | · · · · ESCOLHA — QUANTAS FLORES COLHER | `c08-y-lago-choice` |
| `y_lago_a` | Opção | · · · · · Só o necessário |  |
| `y_lago_b` | Opção | · · · · · O máximo possível, para os doentes de Salgueira |  |
| `y_lago_c` | Opção | · · · · · Uma flor a mais para Nerys estudar |  |
| `y_voz` | Cena | · · · · A voz (dia 3) | `c08-y-voz` |
| `y_voz_choice` | **Escolha importante** | · · · · · ESCOLHA IMPORTANTE — A CRIATURA EXPELIDA | `c08-y-voz-choice` |
| `y_voz_a` | Opção | · · · · · · Queimá-la |  |
| `y_voz_b` | Opção | · · · · · · Entregá-la a Godric para estudo |  |
| `y_cassian` | Cena | · · · · · Cassian chega (dia 4) | `c08-y-cassian` |
| `y_cassian_choice` | **Escolha importante** | · · · · · · ESCOLHA IMPORTANTE — O QUE FAZER COM TOBIAS | `c08-y-cassian-choice` |
| `y_cas_a` | Opção | · · · · · · Escondê-lo na Estação |  |
| `y_cas_b` | Opção | · · · · · · Mandá-lo a Namar, sob a proteção de Nythara |  |
| `y_cas_c` | Opção | · · · · · · Não se envolver |  |
| `y_licoes` | Cena | · · · · · · As lições de Wren (dias 4 a 6) | `c08-y-licoes` |
| `y_festa` | Cena | · · · · · · A festa de Salgueira (dia 6) | `c08-y-festa` |
| `y_festa_godric` | Escolha | · · · · · · ESCOLHA — GODRIC E MAREN | `c08-y-festa-godric` |
| `y_fg_a` | Opção | · · · · · · Pedir que ele fique até o fim |  |
| `y_fg_b` | Opção | · · · · · · Deixá-lo ir escrever |  |
| `y_festa_edran` | Escolha | · · · · · · ESCOLHA — O CONVITE DE EDRAN | `c08-y-festa-edran` |
| `y_fe_a` | Opção | · · · · · · Aceitar ver o terreno perto de Trigalva |  |
| `y_fe_b` | Opção | · · · · · · Dizer que não sabe |  |
| `y_fe_c` | Opção | · · · · · · Recusar |  |
| `y_vw` | Cena | · · · · · · Vesemir e Wren | `c08-y-vw` |
| `y_fim` | Cena | · · · · · · Fim: o último dia de paz | `c08-y-fim` |
| `sqe_na08_1` | Eco de secundária | · · · · · · Eco de NA-08 — O Teatro Itinerante |  |
| `sqe_pe13_1` | Eco de secundária | · · · · · · Eco de PE-13 — O Mago do Poço |  |
| `sqe_pe14_2` | Eco de secundária | · · · · · · Eco de PE-14 — O Hospital Sem Nomes |  |
| `sqe_in02_1` | Eco de secundária | · · · · · · Eco de IN-02 — Os Condenados que Sumiram |  |
| `sqe_pe06_1` | Eco de secundária | · · · · · Eco de PE-06 — Quem Conhece o Doente |  |
| `sqe_in01_1` | Eco de secundária | · · · · · Eco de IN-01 — O Desaparecido de Namar |  |

## Capítulo IX — O Norte Não Responde
*Ato III — Consequências*. Documento: `docs/narrativa/CAP_IX.md`.

Fecha o Ato III. A falsa paz se rompe: as migrações recomeçam, outros dragões ancestrais cruzam o céu rumo ao norte e as cartas do Sul ao Império ficam sem resposta. ‘O Norte não responde’ tem dois sentidos: as montanhas geladas e o Império que cala antes de atacar. O capítulo termina quando o último posto de vigia da fronteira deixa de responder.

| Nó | Tipo | Título | Conteúdo sugerido |
|---|---|---|---|
| `z_cor` | Cena | · Os corredores de migração | `c09-z-cor` |
| `z_ponte_choice` | **Escolha importante** | · · ESCOLHA IMPORTANTE — OS ARQUEIROS NA PONTE | `c09-z-ponte-choice` |
| `z_ponte_a` | Opção | · · · Impedir os arqueiros |  |
| `z_ponte_b` | Opção | · · · Ajudar o povo a atravessar, ignorando os dragões |  |
| `z_ponte_c` | Opção | · · · Deixar a autoridade decidir |  |
| `z_terreno` | Cena | · · O terreno vazio | `c09-z-terreno` |
| `z_mercador` | Cena | · · · O mercador de Eldraven | `c09-z-mercador` |
| `z_merc_choice` | Escolha | · · · · ESCOLHA — A INFORMAÇÃO DE PIERS | `c09-z-merc-choice` |
| `z_merc_a` | Opção | · · · · · Pagar |  |
| `z_merc_b` | Opção | · · · · · Ameaçar |  |
| `z_merc_c` | Opção | · · · · · Recusar |  |
| `z_carta` | Cena | · · · · A cartomante (opcional) | `c09-z-carta` |
| `z_carta_choice` | Escolha | · · · · · ESCOLHA — A PERGUNTA A ILSE | `c09-z-carta-choice` |
| `z_carta_a` | Opção | · · · · · · ‘O que Vesemir vai encontrar?’ |  |
| `z_carta_b` | Opção | · · · · · · ‘O que sou eu?’ |  |
| `z_carta_c` | Opção | · · · · · · ‘O que viu atrás do véu?’ |  |
| `z_thalvar` | Cena | · · · · · O que Thalvar tem a dizer | `c09-z-thalvar` |
| `z_th_p34` | Destino condicional | · · · · · · P3 ou P4 |  |
| `z_th_choice` | Escolha | · · · · · · ESCOLHA — THALVAR HOSTIL (P1 OU P2) | `c09-z-th-choice` |
| `z_th_a` | Opção | · · · · · · Pedir perdão sem pedir nada |  |
| `z_th_b` | Opção | · · · · · · Pedir a informação direto |  |
| `z_th_c` | Opção | · · · · · · Deixá-lo |  |
| `z_equipe` | Cena | · · · · · · O conselho da equipe | `c09-z-equipe` |
| `z_ajuda` | **Escolha importante** | · · · · · · ESCOLHA IMPORTANTE — A QUEM PEDIR AJUDA | `c09-z-ajuda` |
| `z_aj_a` | Opção | · · · · · · Alaric e o Sul |  |
| `z_aj_b` | Opção | · · · · · · Evelyne e Nocthera |  |
| `z_aj_c` | Opção | · · · · · · Orruveth e os Picos |  |
| `z_aj_d` | Opção | · · · · · · Aurelian e a dissidência da Igreja |  |
| `z_aj_e` | Opção | · · · · · · Ninguém: preparar Salgueira |  |
| `sqe_pe14_1` | Eco de secundária | · · · · · · Eco de PE-14 — O Hospital Sem Nomes |  |
| `z_reth` | Cena | · · · · · · O Posto de Reth não responde | `c09-z-reth` |
| `sqe_pe01_1` | Eco de secundária | · · · · · · Eco de PE-01 — Os Três Mirantes |  |
| `sqe_in06_1` | Eco de secundária | · · · · · · Eco de IN-06 — O Livro dos Depósitos |  |
| `sqe_hc02_1` | Eco de secundária | · · · · · · Eco de HC-02 — A Matilha Muda |  |
| `sqe_in08_1` | Eco de secundária | · · · · · · Eco de IN-08 — O Mapa Adulterado |  |
| `sqe_ex04_1` | Eco de secundária | · · · · · · Eco de EX-04 — Os Marcos de Arvend |  |
| `sqe_in03_1` | Eco de secundária | · · · · Eco de IN-03 — O Escriturário de Eldraven |  |
| `sqe_pe04_1` | Eco de secundária | · · · Eco de PE-04 — Casas de Passarinho |  |
| `sqe_in05_1` | Eco de secundária | · · · Eco de IN-05 — A Aldeia que Parou de Falar |  |
| `sqe_hc03_1` | Eco de secundária | · · Eco de HC-03 — O Siluro de Elaris |  |
| `sqe_na01_1` | Eco de secundária | · · Eco de NA-01 — A Noiva do Barqueiro |  |

## Capítulo X — O Dia da Brasa
*Ato IV — Ruptura*. Documento: `docs/narrativa/CAP_X.md`.

Abre o Ato IV. O Império cruza a fronteira e o fogo chega às casas. Ponto fixo: Wren morre quando as tropas incendeiam o povoado; Godric perde a filha e Maren o abandona. O jogador não pode impedir, mas o que faz com as horas anteriores e o que vem depois define quem sobrevive, quem o culpa e o que ele carrega. Nota de tom: o ato nunca é mostrado.

| Nó | Tipo | Título | Conteúdo sugerido |
|---|---|---|---|
| `k_vespera` | Cena | · A véspera: onde o Guardião está | `c10-k-vespera` |
| `k_pres_e` | Destino condicional | · · Em Salgueira |  |
| `k_pres_p` | Destino condicional | · · Perto |  |
| `k_pres_l` | Destino condicional | · · Longe |  |
| `k_zofia` | Cena | · · A desertora | `c10-k-zofia` |
| `k_horas` | Cena | · · · As doze horas | `c10-k-horas` |
| `k_horas_choice` | **Escolha importante** | · · · · ESCOLHA IMPORTANTE — AS DOZE HORAS | `c10-k-horas-choice` |
| `k_horas_a` | Opção | · · · · · Evacuar o povoado para a floresta |  |
| `k_horas_b` | Opção | · · · · · Ir ao encontro do Capitão com a ordem escrita |  |
| `k_horas_c` | Opção | · · · · · Emboscar a vanguarda na estrada |  |
| `k_horas_d` | Opção | · · · · · Enviar mensageiros a Eldervar e esperar |  |
| `k_brasa` | Cena | · · · · O Dia da Brasa | `c10-k-brasa` |
| `k_escola` | Cena | · · · · · A escola | `c10-k-escola` |
| `k_escola_choice` | **Escolha importante** | · · · · · · ESCOLHA IMPORTANTE — A ESCOLA | `c10-k-escola-choice` |
| `k_escola_a` | Opção | · · · · · · Entrar atrás de Wren |  |
| `k_escola_b` | Opção | · · · · · · Segurar o portão enquanto o povoado sai |  |
| `k_escola_c` | Opção | · · · · · · Levar Maren, que tenta correr para dentro |  |
| `k_cinzas` | Cena | · · · · · As cinzas | `c10-k-cinzas` |
| `k_teodor` | Cena | · · · · · · O irmão Teodor | `c10-k-teodor` |
| `k_teodor_choice` | **Escolha importante** | · · · · · · ESCOLHA IMPORTANTE — TEODOR | `c10-k-teodor-choice` |
| `k_teo_a` | Opção | · · · · · · Matá-lo |  |
| `k_teo_b` | Opção | · · · · · · Poupá-lo e deixá-lo ir |  |
| `k_teo_c` | Opção | · · · · · · Levá-lo como testemunha, com a ordem de Zofia |  |
| `k_godric` | Cena | · · · · · · Godric e Maren | `c10-k-godric` |
| `k_godric_choice` | Escolha | · · · · · · ESCOLHA — GODRIC E MAREN | `c10-k-godric-choice` |
| `k_gm_a` | Opção | · · · · · · Ficar com Maren e levá-la a salvo |  |
| `k_gm_b` | Opção | · · · · · · Ficar com Godric |  |
| `k_gm_c` | Opção | · · · · · · Seguir a vanguarda |  |
| `k_fim` | Cena | · · · · · · Fim: a fumaça no sul | `c10-k-fim` |
| `sqe_pe01_2` | Eco de secundária | · · · · · · Eco de PE-01 — Os Três Mirantes |  |
| `sqe_pe07_1` | Eco de secundária | · · · · · Eco de PE-07 — O Nome que Quero Ter |  |
| `sqe_pe08_1` | Eco de secundária | · · · · · Eco de PE-08 — O Santuário de Dunstan |  |
| `sqe_na02_1` | Eco de secundária | · · · · Eco de NA-02 — O Sino de Salgueira |  |

## Capítulo XI — O Peso da Ordem
*Ato IV — Ruptura*. Documento: `docs/narrativa/CAP_XI.md`.

Meio do Ato IV. Depois do fogo, cada um carrega uma ordem: a que Severan assinou, a que Konrad obedeceu, a que Godric dá à própria dor, a que Edran dá ao próprio corpo. Do luto à guerra. Resolve o destino de Edran, o que Godric se torna, a ordem escrita nas mãos de Konrad e o cerco de Eldervar.

| Nó | Tipo | Título | Conteúdo sugerido |
|---|---|---|---|
| `m_nomes` | Cena | · A chamada dos nomes | `c11-m-nomes` |
| `m_nomes_choice` | **Escolha importante** | · · ESCOLHA IMPORTANTE — O NOME DE WREN | `c11-m-nomes-choice` |
| `m_nomes_a` | Opção | · · · Chamá-la pelo nome, em voz alta |  |
| `m_nomes_b` | Opção | · · · Pedir que Maren chame e ficar ao lado |  |
| `m_nomes_c` | Opção | · · · Calar |  |
| `m_edran` | Cena | · · O destino de Edran | `c11-m-edran` |
| `m_ed_a` | Destino condicional | · · · Rota A, sem cura: a última corda |  |
| `m_ed_b` | Destino condicional | · · · Rota A, curado, ou Rota B: vivo |  |
| `m_edran_choice` | Escolha | · · · ESCOLHA — O CORPO DE EDRAN (ROTA A, SEM CURA) | `c11-m-edran-choice` |
| `m_edc_a` | Opção | · · · · Queimar o corpo |  |
| `m_edc_b` | Opção | · · · · Enterrá-lo |  |
| `m_godric` | Cena | · · · O que Godric se torna | `c11-m-godric` |
| `m_bau_choice` | Escolha | · · · · ESCOLHA — O BAÚ DOS ARQUIVOS (CORROMPIDO) | `c11-m-bau-choice` |
| `m_bau_a` | Opção | · · · · · Ler antes de deixá-lo ir |  |
| `m_bau_b` | Opção | · · · · · Impedir e queimar o baú |  |
| `m_bau_c` | Opção | · · · · · Deixá-lo ir |  |
| `m_marechal` | Cena | · · · · O Marechal e a ordem | `c11-m-marechal` |
| `m_marechal_choice` | **Escolha importante** | · · · · · ESCOLHA IMPORTANTE — A ORDEM E O MARECHAL | `c11-m-marechal-choice` |
| `m_mar_a` | Opção | · · · · · · Mostrar-lhe em privado |  |
| `m_mar_b` | Opção | · · · · · · Expô-lo diante das tropas |  |
| `m_mar_c` | Opção | · · · · · · Levar a ordem ao Conselho (Alaric e Evelyne) |  |
| `m_cerco` | Cena | · · · · · O cerco de Eldervar | `c11-m-cerco` |
| `m_cer_a` | Destino condicional | · · · · · · 3 ou mais: Eldervar resiste |  |
| `m_cer_b` | Destino condicional | · · · · · · 1 ou 2: rendição negociada |  |
| `m_cer_c` | Destino condicional | · · · · · · 0 ou menos: Eldervar cai |  |
| `m_lysenne` | Cena | · · · · · · A fuga de Lysenne | `c11-m-lysenne` |
| `m_lysenne_choice` | Escolha | · · · · · · ESCOLHA — LYSENNE | `c11-m-lysenne-choice` |
| `m_lys_a` | Opção | · · · · · · Ajudá-la a fugir |  |
| `m_lys_b` | Opção | · · · · · · Persuadi-la a ficar e lutar |  |
| `m_lys_c` | Opção | · · · · · · Avisar Evelyne |  |
| `m_fim` | Cena | · · · · · · Fim: a Grande Caça | `c11-m-fim` |
| `sqe_pe09_1` | Eco de secundária | · · · · · · Eco de PE-09 — As Cartas Devolvidas |  |
| `sqe_pe11_2` | Eco de secundária | · · · · · · Eco de PE-11 — O Dia que Sangrou, de Perto |  |
| `sqe_pe10_1` | Eco de secundária | · · · · · · Eco de PE-10 — O Plano de Ilaria |  |
| `sqe_na11_1` | Eco de secundária | · · · · · · Eco de NA-11 — O Pão de Eldervar |  |
| `sqe_pe12_1` | Eco de secundária | · · · · · Eco de PE-12 — Os Papéis de Zofia |  |
| `sqe_hc05_1` | Eco de secundária | · · · · · Eco de HC-05 — O Contrato Duplo |  |
| `sqe_in07_1` | Eco de secundária | · · · · · Eco de IN-07 — A Carta Forjada |  |
| `sqe_in09_2` | Eco de secundária | · · · · · Eco de IN-09 — Quem Acendeu Salgueira |  |
| `sqe_na10_1` | Eco de secundária | · · · · · Eco de NA-10 — A Pedra de Remendos |  |
| `sqe_pe02_1` | Eco de secundária | · · · · Eco de PE-02 — A Cadeira Vazia |  |
| `sqe_pe03_1` | Eco de secundária | · · · · Eco de PE-03 — As Cartas de Loric |  |
| `sqe_in09_1` | Eco de secundária | · · · · Eco de IN-09 — Quem Acendeu Salgueira |  |
| `sqe_pe01_3` | Eco de secundária | · · Eco de PE-01 — Os Três Mirantes |  |
| `sqe_pe05_2` | Eco de secundária | · · Eco de PE-05 — A Irmã Sem Túmulo |  |
| `sqe_pe08_2` | Eco de secundária | · · Eco de PE-08 — O Santuário de Dunstan |  |

## Capítulo XII — O Caminho ao Norte
*Ato IV — Ruptura*. Documento: `docs/narrativa/CAP_XII.md`.

Fecha o Ato IV. O Guardião deixa o sul em ruínas. Quatro estradas ao norte, cada uma com seus companheiros, seus custos e uma verdade diferente, e a escolha diz quem ele quer ser quando chegar. Termina no Portão de Neve, onde Vesemir ouve primeiro o que vai chamá-lo.

| Nó | Tipo | Título | Conteúdo sugerido |
|---|---|---|---|
| `n_partida` | Cena | · A partida | `c12-n-partida` |
| `n_p4` | Destino condicional | · · P4: o demônio escapa |  |
| `n_caminho` | Cena | · · O caminho ao norte | `c12-n-caminho` |
| `n_caminho_choice` | **Escolha importante** | · · · ESCOLHA IMPORTANTE — O CAMINHO AO NORTE | `c12-n-caminho-choice` |
| `n_cam_a` | Opção | · · · · A Estrada Imperial |  |
| `n_cam_b` | Opção | · · · · A Rota dos Dragões |  |
| `n_cam_c` | Opção | · · · · O Pântano de Nythara |  |
| `n_cam_d` | Opção | · · · · O Caminho das Aldeias |  |
| `n_imperial` | Cena | · · · A Estrada Imperial: a mesa de Cassian | `c12-n-imperial` |
| `n_imp_choice` | Escolha | · · · · ESCOLHA — A OFERTA DE CASSIAN | `c12-n-imp-choice` |
| `n_imp_a` | Opção | · · · · · Aceitar marchar com a Grande Caça |  |
| `n_imp_b` | Opção | · · · · · Recusar e seguir à parte |  |
| `n_imp_c` | Opção | · · · · · Mostrar-lhe o desenho de Wren |  |
| `n_dragoes` | Cena | · · · A Rota dos Dragões: Orruveth | `c12-n-dragoes` |
| `n_dra_choice` | Escolha | · · · · ESCOLHA — O SABER DE ORRUVETH | `c12-n-dra-choice` |
| `n_dra_a` | Opção | · · · · · Aceitar o saber |  |
| `n_dra_b` | Opção | · · · · · Recusar |  |
| `sqe_in11_1` | Eco de secundária | · · · · Eco de IN-11 — O Dragão Caído |  |
| `sqe_ex06_1` | Eco de secundária | · · · · Eco de EX-06 — A Escada de Kharven |  |
| `n_pantano` | Cena | · · · O Pântano de Nythara: as Morvárias | `c12-n-pantano` |
| `n_pan_choice` | Escolha | · · · · ESCOLHA — A DÍVIDA ÀS MORVÁRIAS | `c12-n-pan-choice` |
| `n_pan_a` | Opção | · · · · · Aceitar a lanterna e a dívida |  |
| `n_pan_b` | Opção | · · · · · Recusar a dívida |  |
| `sqe_hc06_1` | Eco de secundária | · · · · Eco de HC-06 — O Gigante de Lama |  |
| `n_aldeias` | Cena | · · · O Caminho das Aldeias: a caravana | `c12-n-aldeias` |
| `sqe_pe02_2` | Eco de secundária | · · · · Eco de PE-02 — A Cadeira Vazia |  |
| `sqe_pe15_1` | Eco de secundária | · · · · Eco de PE-15 — O Barco Sem Bandeira |  |
| `sqe_ex08_1` | Eco de secundária | · · · · Eco de EX-08 — A Rota do Sal |  |
| `sqe_na07_1` | Eco de secundária | · · · · Eco de NA-07 — A Última Colheita |  |
| `sqe_na12_1` | Eco de secundária | · · · · Eco de NA-12 — O Funeral Sem Corpo |  |
| `sqe_na13_1` | Eco de secundária | · · · · Eco de NA-13 — O Menino do Sino |  |
| `n_fogueira` | Cena | · · · A fogueira dos nomes | `c12-n-fogueira` |
| `n_nome_a` | Destino condicional | · · · · O Que Chamou Wren |  |
| `n_nome_b` | Destino condicional | · · · · O Que Poupou |  |
| `n_nome_c` | Destino condicional | · · · · O Carrasco de Brasa |  |
| `n_nome_d` | Destino condicional | · · · · O Procurado |  |
| `n_nome_e` | Destino condicional | · · · · O Sem-Nome |  |
| `n_portao` | Cena | · · · · O Portão de Neve | `c12-n-portao` |
| `n_portao_p4` | Destino condicional | · · · · · P4: Kaldrun no Portão |  |
| `n_fim` | Cena | · · · · · Fim do Ato IV | `c12-n-fim` |
| `sqe_pe07_2` | Eco de secundária | · · · · Eco de PE-07 — O Nome que Quero Ter |  |
| `sqe_pe09_2` | Eco de secundária | · · · · Eco de PE-09 — As Cartas Devolvidas |  |
| `sqe_ex07_1` | Eco de secundária | · · · · Eco de EX-07 — O Mirante dos Mil Nomes |  |
| `sqe_na05_1` | Eco de secundária | · · · · Eco de NA-05 — O Retrato de Quem Não Posou |  |
| `sqe_na08_2` | Eco de secundária | · · · · Eco de NA-08 — O Teatro Itinerante |  |

## Capítulo XIII — Os que Chegaram Antes
*Ato V — Destinos*. Documento: `docs/narrativa/CAP_XIII.md`.

Abre o Ato V. O Guardião entra nas Montanhas Geladas de Althor e descobre que não é o primeiro: centenas de pessoas, chamadas de todo Vhaldoria, esperam em silêncio na neve, de frente para a montanha. A verdade vem: o que o jogador provou, o que errou e quem está chamando.

| Nó | Tipo | Título | Conteúdo sugerido |
|---|---|---|---|
| `o_subida` | Cena | · A subida | `c13-o-subida` |
| `o_lamento` | Cena | · · O lamento dos vigias | `c13-o-lamento` |
| `o_l_p1` | Destino condicional | · · · P1 |  |
| `o_l_p2` | Destino condicional | · · · P2 |  |
| `o_l_p3` | Destino condicional | · · · P3 |  |
| `o_l_p4` | Destino condicional | · · · P4 |  |
| `o_lamento_choice` | Escolha | · · · ESCOLHA — O LAMENTO | `c13-o-lamento-choice` |
| `o_lam_a` | Opção | · · · · Unir a voz ao lamento |  |
| `o_lam_b` | Opção | · · · · Escutar em silêncio |  |
| `o_congregacao` | Cena | · · · A congregação de neve | `c13-o-congregacao` |
| `o_congregacao_choice` | **Escolha importante** | · · · · ESCOLHA IMPORTANTE — OS CHAMADOS | `c13-o-congregacao-choice` |
| `o_con_a` | Opção | · · · · · Libertar todos os que for possível, a noite toda |  |
| `o_con_b` | Opção | · · · · · Libertar só os que alguém conhece |  |
| `o_con_c` | Opção | · · · · · Subir sem parar |  |
| `o_ansel` | Cena | · · · · Ansel Pryce | `c13-o-ansel` |
| `o_ansel_choice` | Escolha | · · · · · ESCOLHA — QUEM CHAMA ANSEL | `c13-o-ansel-choice` |
| `o_ans_a` | Opção | · · · · · · Godric |  |
| `o_ans_b` | Opção | · · · · · · Dunstan (se vivo) |  |
| `o_ans_c` | Opção | · · · · · · Rhys |  |
| `o_ans_d` | Opção | · · · · · · Vesemir |  |
| `o_irma` | Cena | · · · · · A irmã | `c13-o-irma` |
| `o_irma_choice` | **Escolha importante** | · · · · · · ESCOLHA IMPORTANTE — A IRMÃ DE VESEMIR | `c13-o-irma-choice` |
| `o_irm_a` | Opção | · · · · · · Chamá-lo pelo nome e segurá-lo |  |
| `o_irm_b` | Opção | · · · · · · Deixá-lo ouvir |  |
| `o_irm_c` | Opção | · · · · · · Perguntar à criatura quem ela é |  |
| `o_coluna` | Cena | · · · · · · A coluna chega | `c13-o-coluna` |
| `sqe_pe05_1` | Eco de secundária | · · · · · · Eco de PE-05 — A Irmã Sem Túmulo |  |
| `sqe_in10_1` | Eco de secundária | · · · · Eco de IN-10 — A Caravana Sem Condutor |  |
| `sqe_in11_2` | Eco de secundária | · · · Eco de IN-11 — O Dragão Caído |  |
| `sqe_hc07_1` | Eco de secundária | · · Eco de HC-07 — A Cabra-De-Pedra |  |
| `sqe_ex09_1` | Eco de secundária | · · Eco de EX-09 — As Raízes Expostas |  |
| `sqe_ex10_1` | Eco de secundária | · · Eco de EX-10 — A Última Torre de Sinais |  |

## Capítulo XIV — O Devorador de Essência
*Ato V — Destinos*. Documento: `docs/narrativa/CAP_XIV.md`.

Meio do Ato V; contém a dobradiça 5. O confronto: o Guardião enfrenta, na mesma noite, o fogo de Cassian, a voz dos mortos e o dragão demoníaco. É um teste do que ele construiu: as pessoas que o chamam, os nomes que carrega, os que ele salvou. Termina na decisão do que fazer com o que o dragão devorou: devolver, reter, abandonar ou queimar.

| Nó | Tipo | Título | Conteúdo sugerido |
|---|---|---|---|
| `p_pira` | Cena | · A pira dos chamados | `c14-p-pira` |
| `p_pira_choice` | **Escolha importante** | · · ESCOLHA IMPORTANTE — A PIRA | `c14-p-pira-choice` |
| `p_pira_a` | Opção | · · · Chamar os chamados pelo nome, diante da pira |  |
| `p_pira_b` | Opção | · · · Ajudar a queimar |  |
| `p_pira_c` | Opção | · · · Salvar quem puder e deixar o resto |  |
| `p_ultimas` | Cena | · · As palavras antes do Anel | `c14-p-ultimas` |
| `p_anel` | Cena | · · · O Anel | `c14-p-anel` |
| `p_anel_p4` | Destino condicional | · · · · P4: Kaldrun no perímetro |  |
| `p_nomes` | Cena | · · · · Os nomes que te chamam | `c14-p-nomes` |
| `p_nomes_choice` | Escolha | · · · · · ESCOLHA — OS NOMES QUE TE CHAMAM | `c14-p-nomes-choice` |
| `p_nomes_a` | Opção | · · · · · · Responder ao nome de quem perdeu |  |
| `p_nomes_b` | Opção | · · · · · · Esperar que os vivos o chamem |  |
| `p_nomes_c` | Opção | · · · · · · Dizer: ‘Eu não tenho nome. Mas tenho quem me chame.’ |  |
| `p_vesemir` | Cena | · · · · · Vesemir e Danka | `c14-p-vesemir` |
| `p_vesemir_choice` | **Escolha importante** | · · · · · · ESCOLHA IMPORTANTE — VESEMIR | `c14-p-vesemir-choice` |
| `p_ves_a` | Opção | · · · · · · Chamá-lo pelo nome e fazer o ritual com Nerys |  |
| `p_ves_b` | Opção | · · · · · · Deixá-lo ir |  |
| `p_decisao` | Cena | · · · · · · A decisão final (dobradiça 5) | `c14-p-decisao` |
| `p_decisao_choice` | **Escolha importante** | · · · · · · ESCOLHA IMPORTANTE — DOBRADIÇA 5: O QUE FAZER COM O QUE O DRAGÃO DEVOROU | `c14-p-decisao-choice` |
| `p_dec_laco` | Opção | · · · · · · Chamar pelos nomes (Laço; Rota A e B) |  |
| `p_dec_saber` | Opção | · · · · · · Capturar a essência (Saber; só Rota A) |  |
| `p_dec_fuga` | Opção | · · · · · · Partir (Fuga; só Rota B) |  |
| `p_dec_poder` | Opção | · · · · · · O fogo (Poder; Rota A e B) |  |
| `p_fim` | Cena | · · · · · · Fim: o primeiro golpe | `c14-p-fim` |
| `sqe_pe03_2` | Eco de secundária | · · · · · · Eco de PE-03 — As Cartas de Loric |  |
| `sqe_pe11_1` | Eco de secundária | · · · · · · Eco de PE-11 — O Dia que Sangrou, de Perto |  |
| `sqe_ex11_1` | Eco de secundária | · · · · · Eco de EX-11 — A Fonte que Não Congela |  |
| `sqe_na13_2` | Eco de secundária | · · · · · Eco de NA-13 — O Menino do Sino |  |
| `sqe_na16_1` | Eco de secundária | · · · · · Eco de NA-16 — Lanternas para os Mortos |  |
| `sqe_pe04_2` | Eco de secundária | · · · Eco de PE-04 — Casas de Passarinho |  |

## Capítulo XV — A Primeira Fissura
*Ato V — Destinos*. Documento: `docs/narrativa/CAP_XV.md`.

Fecha o Ato V e a primeira campanha. O Devorador de Essência morre e a fissura se abre, em todos os finais. O que muda é como ele morre, para onde vai o que ele devorou e quem fica de pé. Quatro finais, cada um com três variantes, epílogos modulares, o nome que o mundo dá ao Guardião e a herança para as atualizações. Termina com a voz fria: ‘Obrigado.’

| Nó | Tipo | Título | Conteúdo sugerido |
|---|---|---|---|
| `q_morte` | Cena | · A morte do Devorador de Essência | `c15-q-morte` |
| `q_laco` | Cena | · · Laço: ‘Chamar pelos nomes’ (Rota A e B) | `c15-q-laco` |
| `q_laco_a` | Destino condicional | · · · Variante A: os vigias não se juntam (P1/P2) |  |
| `q_laco_b` | Destino condicional | · · · Variante B: os vigias cantam (P3) |  |
| `q_laco_c` | Destino condicional | · · · Variante C: Kaldrun (P4) |  |
| `q_saber` | Cena | · · Saber: ‘Capturar a essência’ (só Rota A) | `c15-q-saber` |
| `q_saber_a` | Destino condicional | · · · Variante A: vigias hostis (P1/P2) |  |
| `q_saber_b` | Destino condicional | · · · Variante B: vigias consentem (P3) |  |
| `q_saber_c` | Destino condicional | · · · Variante C: Kaldrun segura a prisão (P4) |  |
| `q_fuga` | Cena | · · Fuga: ‘Partir’ (só Rota B) | `c15-q-fuga` |
| `q_fuga_a` | Destino condicional | · · · Variante A: vigias ressentidos (P1/P2) |  |
| `q_fuga_b` | Destino condicional | · · · Variante B: vigias respeitam (P3) |  |
| `q_fuga_c` | Destino condicional | · · · Variante C: Kaldrun mata sozinho (P4) |  |
| `q_poder` | Cena | · · Poder: ‘O fogo’ (Rota A e B) | `c15-q-poder` |
| `q_poder_a` | Destino condicional | · · · Variante A: Cassian e a Igreja |  |
| `q_poder_b` | Destino condicional | · · · Variante B: Evelyne (nocthera_ally, evelyne_favor) |  |
| `q_poder_c` | Destino condicional | · · · Variante C: Alaric (cerco resistido) |  |
| `q_fissura` | Cena | · · A fissura | `c15-q-fissura` |
| `q_epilogos` | Cena | · · · Os epílogos (cartas modulares) | `c15-q-epilogos` |
| `q_ep_edran` | Destino condicional | · · · · Edran |  |
| `sqe_pe04_3` | Eco de secundária | · · · · · Eco de PE-04 — Casas de Passarinho |  |
| `q_ep_godric` | Destino condicional | · · · · Godric |  |
| `q_ep_vesemir` | Destino condicional | · · · · Vesemir |  |
| `q_ep_lysenne` | Destino condicional | · · · · Lysenne e Caelith |  |
| `sqe_pe09_3` | Eco de secundária | · · · · · Eco de PE-09 — As Cartas Devolvidas |  |
| `q_ep_nerys` | Destino condicional | · · · · Nerys e Bram |  |
| `sqe_na16_2` | Eco de secundária | · · · · · Eco de NA-16 — Lanternas para os Mortos |  |
| `q_ep_rhys` | Destino condicional | · · · · Rhys |  |
| `sqe_pe07_3` | Eco de secundária | · · · · · Eco de PE-07 — O Nome que Quero Ter |  |
| `q_ep_zofia` | Destino condicional | · · · · Zofia e Konrad |  |
| `q_ep_igreja` | Destino condicional | · · · · Teodor, Aurelian e Cassian |  |
| `sqe_na14_1` | Eco de secundária | · · · · · Eco de NA-14 — O Sacristão que Parou de Acreditar |  |
| `q_ep_salgueira` | Destino condicional | · · · · Maren e Dunstan |  |
| `q_ep_draco` | Destino condicional | · · · · Thalvar, Orruveth e Kaldrun |  |
| `q_ep_mundo` | Destino condicional | · · · · O Sul, o Império, a Igreja, Nocthera, Nythara |  |
| `sqe_pe15_2` | Eco de secundária | · · · · · Eco de PE-15 — O Barco Sem Bandeira |  |
| `sqe_hc01_1` | Eco de secundária | · · · · · Eco de HC-01 — O Javali de Três Sombras |  |
| `sqe_na15_1` | Eco de secundária | · · · · · Eco de NA-15 — A Estalagem dos Nomes Trocados |  |
| `q_ep_selo` | Destino condicional | · · · · O selo |  |
| `q_nome` | Cena | · · · · O nome do Guardião | `c15-q-nome` |
| `q_nome_laco` | Destino condicional | · · · · · Laço |  |
| `q_nome_saber` | Destino condicional | · · · · · Saber |  |
| `q_nome_fuga` | Destino condicional | · · · · · Fuga |  |
| `q_nome_poder` | Destino condicional | · · · · · Poder |  |
| `q_pos` | Cena | · · · · · Pós-créditos: um demônio é encontrado | `c15-q-pos` |
| `q_heranca` | Cena | · · · · · · Herança para as atualizações | `c15-q-heranca` |

