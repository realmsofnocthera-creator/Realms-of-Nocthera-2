# REVISÃO COMPLETA DO CÂNONE — 29/11/2026

Relatório da revisão de consistência da primeira campanha (Atos I a V, capítulos I a XV), feita depois da aprovação do Capítulo XV.

---

## 1. Escopo e método

Li, de ponta a ponta, o `CANONE.md`, o `ELENCO.md`, as três partes das fichas, os capítulos IV a XV, os spoilers e a árvore (971 nós). Conferi: **flags** (57 identificadas), **pesos de tendência**, **nomes** (colisões), **cronologia**, **alcançabilidade dos finais por rota**, **pistas pequenas do segredo**, **itens ainda marcados como propostos ou em aberto**, e a **terminologia**. A árvore foi aberta em navegador depois de cada alteração: todos os nós estão ligados e não há erros.

## 2. Resultado

**Não encontrei contradição estrutural grave.** A cronologia fecha, as rotas e os finais são alcançáveis como aprovado, e os pontos fixos (invasão, morte de Wren, fissura em todos os finais) são respeitados. Encontrei **16 problemas de consistência**, todos corrigidos (seção 3), **3 lacunas de sistema** (seção 4) e **colisões de nomes** que dependem de você (seção 5).

---

## 3. Correções aplicadas

| # | Achado | Correção |
|---|---|---|
| 1 | Seções 12, 13 e 14 do cânone descreviam propostas e pendências já resolvidas | Reescritas |
| 2 | Cerca de 40 marcas `[PROPOSTA]` e `[EM ABERTO]` nas seções 1 a 10 já tinham sido decididas nos capítulos | Atualizadas para `[ESTABELECIDO]` ou com a referência da seção |
| 3 | A hierarquia de fontes ainda apontava para a árvore de 25/11 | Aponta para a versão de 29/11 |
| 4 | `promise_wren` (Cap. V, promessa de trazer Edran) se confundia com `promise_wren_teach` e `promise_wren_north` (Cap. VI) | Renomeada para **`promise_wren_edran`** |
| 5 | `wren_lessons` decidia quantas crianças Wren salva (Cap. X), mas nunca fora definida | Definida no Cap. VIII: 0 a 3, uma por lição |
| 6 | `cure_for_all` era exigida no ritual de Vesemir (Cap. XIV) sem origem | Nasce na escolha da flor (Cap. VIII: "o máximo" ou "uma a mais") |
| 7 | A regra de hostilidade citava "Corvin que respeitou o Guardião", sem flag | Passa a ser `corvin_met` = *verdade* |
| 8 | **"O Devorador"** designava Gorthuun (decisão sua) e o dragão demoníaco | Regra: **"o Devorador" é Gorthuun; o dragão é "o Devorador de Essência"** ou "o dragão demoníaco". Corrigido nos capítulos XIV e XV e em 8 trechos da árvore |
| 9 | A árvore mantinha como "em aberto" valores iniciais, magnitudes e limiares do relacionamento | Preenchidos |
| 10 | Na árvore, os destinos de Godric, Vesemir e Edran (Caps. I e II) estavam desatualizados | Atualizados |
| 11 | A árvore não tinha o sistema de tendência nem o glossário de flags | Dois nós de sistema acrescentados |
| 12 | Os capítulos IV a XV ainda diziam "proposta para aprovação" | Marcados como **aprovados** |
| 13 | O `ELENCO.md` não registrava Rhys infectado na Rota B | Registrado |
| 14 | A tabela das dobradiças (9.3) tinha as dobradiças 2 e 4 em capítulos que mudaram | Reposicionadas (2 no Cap. V; 4 nos Caps. IX e X) |
| 15 | Um anacronismo ("telefone") no Cap. IX | Corrigido durante a escrita |
| 16 | "Valeria" e "Base de Pesquisa" na árvore | Já corrigidos para Velária e Estação Ecológica |

---

## 4. Lacunas de sistema (propostas em `SISTEMAS.md`)

1. **Tendência sem pesos antes do Cap. IX.** A regra aprovada diz que o final resulta das escolhas *acumuladas*, mas só do Cap. IX em diante há pontos. Proposta: tabela retroativa para os Caps. IV a VIII.
2. **`demon_weaker` e `demon_stronger`** são lançados em cinco capítulos, mas **nenhum define o efeito**. Proposta: líquido ≥ +3 tira uma perda do clímax; ≤ −1 acrescenta uma.
3. **Faixas, teto de relações rompidas e interface** do relacionamento.

---

## 5. Colisões de nomes (decisão sua)

Nenhum nome foi alterado. Se aprovar, aplico em massa nos documentos e na árvore.

| Grupo | Nomes | Problema | Recomendação |
|---|---|---|---|
| **-ric** | **Alaric** Veyrond (rei), **Konrad** Vorsk (marechal), **Dunstan** Stroud (guardião), **Hugh** Delaval (chanceler), Loric (pai de Godric) | Três deles são lidos quase iguais; Alaric e Konrad têm papéis políticos vizinhos | Konrad → **Konrad Vorsk**; Dunstan → **Dunstan Stroud**; Hugh → **Hugh Delaval**. Alaric fica |
| **Il-** | **Ilse** Corrow (cartomante), **Danka** (irmã de Vesemir), **Ilaria** Veyrond (neta de Alaric) | Três personagens com a mesma sílaba inicial | Danka → **Danka** (o apelido "Vesi" fica) |
| **Wick** | Teodor **Wick**, Odo **Wick**ham | Sobrenome quase igual | Teodor → **Teodor Ames** |
| **B-** | Brenna, Bram, Sölva Hartt, Tomm Brack | Muitos B | Sölva Hartt → **Sölva Hartt** |
| T-, C- | Teodor, Thalvar, Tobias, Tomm, Tamsyn, Tallowmere; Cassian, Corvin, Caelith, Corrow | Muitas iniciais iguais, mas funções bem distintas | Manter |

**Nomes que coincidem com outras obras** (aviso anterior, mantido): **Vesemir** (*The Witcher*), **Lautrec** e **Gorthuun** (*Dark Souls*), **Heliodar** e **Vulkhar** (*Tormenta*). Por ser um jogo comercial, vale decidir se mantém.

---

## 6. Decisões para o autor

1. **Aprovar as propostas de `SISTEMAS.md`:** pesos retroativos, efeito de `demon_weaker`/`demon_stronger`, faixas e teto de relacionamento.
2. **Colisões de nomes** (seção 5): aplicar as recomendações?
3. **Nomes definitivos de Alaric e Severan**, ainda "provisórios" na árvore.
4. **Os nomes que coincidem com outras obras:** manter ou trocar?
5. **A relação de Evelyne com Lysenne**, ainda aberta nas fichas.
6. **Direito de voto do Sul** no Conselho.

---

## 7. Verificação de continuidade

### 7.1 Cronologia

| Marco | Data | Verificação |
|---|---|---|
| Era de Ouro | do aprisionamento de Lautrec até a Prata | consistente |
| Era de Bronze | depois da Prata; presente | consistente |
| O Dia em que Vhaldoria Sangrou | cerca de 1192 D.E.P. (60 anos antes) | Orlan (80 anos) e os Arcebispos o viveram |
| Presente | 1252 D.E.P. | Cassian é imortal; Godric 50, Maren 45, Wren 13 |
| A Igreja | fundada na Prata, em Midgard | os Arcebispos têm mais de mil anos |

### 7.2 Rotas e finais

| Final | Rota A | Rota B | O que exige |
|---|---|---|---|
| **Laço** | sim | sim | três vozes vivas; sem `voice_lost` |
| **Saber** | **sim** | não | Godric presente; a resina; `demon_nameable` ou `danka_truth` |
| **Fuga** | não | **sim** | Edran vivo com `edran_land_invite`, ou Lysenne e Caelith |
| **Poder** | sim | sim | um patrocinador (Cassian, Evelyne ou Alaric) |

Verificado: **nenhum jogador fica sem final** (rede de segurança: Poder por omissão). O Guardião não morre em nenhum. A fissura abre em todos.

### 7.3 Pistas pequenas do segredo da Igreja

| Pista | Onde | Estado |
|---|---|---|
| Orlan desconfia de "quem escreve a história" | Cap. IV | plantada |
| Tamsyn: "Nythara já viu" | Cap. IV | plantada |
| Lucan só omite | Caps. IV, VII | plantada |
| Turíbulos de brasa | Caps. V, VI, VIII, X | plantada |
| Aurelian não dorme | Cap. V | plantada (falso positivo) |
| Os corpos dos condenados somem antes da pira | Cap. VIII (Tobias) | plantada |
| Baú com selo dos Arquivos; Godric recebe textos úteis demais | Cap. XI | plantada |
| Cassian insiste em queimar antes | Caps. XIII, XIV | plantada |
| "Obrigado", o mensageiro que sorri | Cap. XV | plantada |
| Registro de custódia dos corpos com o selo dos arquivos | — | **a plantar** nas atualizações |
| Duas cópias do mesmo texto com datas diferentes por um ano | — | **a plantar** |
| Caligrafia antiga igual à atual | — | **a plantar** |
| Ottilie ausente quando Aurelian cura | — | **a plantar** |
| Detalhe demais sobre eventos de mil anos atrás | — | **a plantar** |

---

## 8. Sinopse dos 15 capítulos

| Cap. | Título | Em uma linha |
|---|---|---|
| I | Chegada e Descoberta | O Guardião chega à Estação de Velária; emboscada; primeira missão |
| II | Os Rastros do Desconhecido | Expedição; um pesquisador some; uma silhueta gigantesca |
| III | O Último dos Seus | A cria que murcha |
| IV | Conselho das Coroas | Wren, o relatório; **A** Eldervar e o Auxílio de Caça; **B** Namar e a Chamada |
| V | O Silêncio Chama | **A** Edran amarrado a um carvalho; **B** a Caverna Muda e Kaldrun; o princípio do nome |
| VI | A Noite dos Nomes | Os chamados se levantam; Tomm, que ninguém chama; a promessa a Wren |
| VII | A Última Vigília | Dobradiça 3: a morte por engano, a morte vista, a morte por escolha ou o ancião vive |
| VIII | Dias de Falsa Paz | A cura; Cassian chega; Tobias; as lições de Wren; a festa |
| IX | O Norte Não Responde | A ponte; Ilse; os dragões vão vigiar; a escolha de aliados; Reth |
| X | O Dia da Brasa | A invasão; Wren volta à escola; Teodor |
| XI | O Peso da Ordem | O luto; Edran; Godric; Konrad e a ordem; o cerco; Lysenne |
| XII | O Caminho ao Norte | Quatro estradas; os nomes que te dão; o Portão de Neve |
| XIII | Os Que Chegaram Antes | O lamento dos vigias; a congregação; Ansel; Danka |
| XIV | O Devorador de Essência | A pira; os nomes que te chamam; Vesemir; a decisão final |
| XV | A Primeira Fissura | Quatro finais; "Obrigado"; o demônio encontrado |

---

## 9. Próximos passos recomendados

1. **Decidir** os itens da seção 6.
2. **Ler o restante do código** (monstros, chefes, armas, emblemas), que pode ter mais lore.
3. **Planejar as 8 atualizações**, a começar pelo mapa de pistas a plantar e pela missão do demônio encontrado.
4. **Implementar os sistemas** de `SISTEMAS.md`.

---

## 10. Decisões do autor (29/11/2026)

Nomes trocados e sistemas aprovados conforme a seção 27 de `CANONE.md`. A relação Evelyne–Lysenne foi decidida (seção 27 do `CANONE.md`). Resta decidir: nomes de Alaric e Severan e o voto do Sul.

