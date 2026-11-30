# REALMS OF NOCTHERA — SISTEMAS NARRATIVOS (CONSOLIDADO)

Tabela única, pronta para implementação, de tudo o que os capítulos IV a XV usam: relacionamento, flags, contadores, tendência e herança. Fonte: `CAP_IV.md` a `CAP_XV.md`, as fichas e o `CANONE.md`.

**Legenda:** **[ESTABELECIDO]** já aprovado nos capítulos. **[APROVADO — 29/11/2026]** preenche uma lacuna encontrada na revisão de 29/11/2026 e foi aprovado pelo autor. Nada aqui é mostrado em número ao jogador.

---

## 1. Relacionamento (0 a 50)

**[ESTABELECIDO]** Um valor por personagem importante, oculto. As consequências não são automáticas: cada efeito é definido na cena. A **memória** (flags) é independente do valor.

### 1.1 Valores iniciais (das fichas)

| Valor | Personagens |
|---|---|
| 3 a 6 | Ingvar 3 · Severan 5 · Cassian 5 · Orruveth 5 · Corvin 6 · Thalvar 6 |
| 8 a 10 | Orlan 8 · Caelith 8 · Lucan 8 · Konrad 8 · Zofia 8 · Tamsyn 8 · Ansel 8 · Edran 10 · Hugh 10 · Ilaria 10 · Piers 10 · Lysenne 10 · Tobias 10 · Dunstan 10 · Nerys 10 · Sölva 10 |
| 12 a 15 | Evelyne 12 · Brenna 12 · Ottilie 12 · Maren 12 · Rhys 12 · Bram 12 · Odo 14 · Godric 15 · Alaric 15 · Aurelian 15 · Wren 15 |
| 20 | Vesemir 20 |
| **[APROVADO — 29/11/2026]** | Teodor 10 · As Morvárias 5 · Ilse Corrow 10 |

### 1.2 Magnitudes usadas

Pequena ±1, média ±2, grande ±3 (e +4 só em escolhas de reconhecimento, como falar com Thalvar como igual). Teto 50, piso 0.

### 1.3 Limiares já usados nos capítulos

| Valor | O que destrava |
|---|---|
| 20 | Godric conta de Loric (Cap. VI) |
| 25 | Edran o chama de "Parceiro" (V); Edran segue ao norte (XI); Vesemir e Wren na festa (VIII); Orlan conta o que viu (IV) |
| 30 | Vesemir pode ser salvo (XIV) |
| 35 | Godric "amparado" (XI) |

### 1.4 Faixas, recuperação e interface — **[APROVADO — 29/11/2026]**

- **Faixas:** 0 a 9 reserva; 10 a 19 neutra; 20 a 29 confiança; 30 a 39 vínculo; 40 a 50 laço profundo.
- **Recuperação:** toda relação sobe por gestos; uma **ruptura marcada** (traição declarada, promessa quebrada em momento crítico) **limita o teto a 25**, e a memória permanece.
- **Interface:** só sinais narrativos (gestos, confiança, reserva), nunca o número. Já aprovados: considerações, informações compartilhadas, tarefas confiadas, assuntos pessoais, oferta de ajuda; e o contrário.

---

## 2. Flags e contadores (glossário)

Tipos: **B** booleano; **N** numérico; **E** enumerado.

### 2.1 Conselho e primeiras escolhas

| Flag | Tipo | Nasce | Pesa em |
|---|---|---|---|
| `wren_notebook` | B | IV | V (achar a caverna, poupar um dia) |
| `lucan_notice` | B | IV | Atenção da Igreja a quem simpatiza com a magia |
| `godric_support` | B | IV | Conselho (C+1) |
| `godric_letter` | B | IV | VIII (Maren +2) |
| `edran_hardened` | B | IV | Edran endurece |
| `H` e `C` | N | IV | Resolução do Conselho (R1, R2, R3) |
| `report_dragon` / `report_victims` | B | IV | H+2 / C+2 |

### 2.2 Casulo, Kaldrun e a caverna

| Flag | Tipo | Nasce | Pesa em |
|---|---|---|---|
| `cocoon_lair` / `cocoon_prevented` / `cocoon_samples` | B | V | VII (hostilidade ±1); `cocoon_samples` dá a resina |
| `corvin_met` | E (mentiu, calou, verdade) | V | VII: `verdade` conta como relato (+1) e respeito (−1) |
| `kaldrun_bond` | N 0 a 3 | V, VI | VII, XIII, XV |
| `kaldrun_name` | B | VII | VII (opção de chamar o nome) |
| `camp_trust` | N −1 a +1 | VI, VII | VI (organizar os chamados); VII (hostilidade) |
| `church_knows_host` / `church_knows_nerys` | B | V / VI | A Igreja sabe do caso |

### 2.3 Cura e parasita

| Flag | Tipo | Nasce | Pesa em |
|---|---|---|---|
| `rhys_infected` | B | V (Rota B) | VI |
| `promise_wren_edran` | B | V | Peso da morte de Wren *(antes `promise_wren`)* |
| `promise_broken_edran` | B | V | Edran |
| `saber_early` | B | V | Saber |
| `aurelian_secret` | B | V | VI, VIII (a carta que protege Nerys) |
| `cure_for_all` | B | VIII (flor extra ou máximo) | XIV (ritual de Vesemir) |
| `lake_harmed`, `nythara_respect` | B | VIII | Nythara |
| `parasite_kept` | B | VIII | XI (Godric corrompido) |
| `demon_weaker`, `demon_stronger` | N ≥ 0 | VIII, XI, XIII, XIV | Regra em 3.4 |

### 2.4 Promessas e família

| Flag | Tipo | Nasce | Pesa em |
|---|---|---|---|
| `promise_wren_teach` / `promise_wren_north` | B | VI | VIII, X |
| `wren_lessons` | N 0 a 3 | VIII | X (3 = salva três crianças; senão, uma) |
| `wren_tracks` | B | VIII | IX (aviso dos escoteiros) |
| `godric_stayed` | B | VIII | XI |
| `edran_land_invite` | B | VIII | IX, XIV (Fuga) |
| `lysenne_bond` | B | IV (o jardim) | PE-09, XI (a fuga), XII |
| `named_wren` | B | XI | XII (Maren acompanha), nome público |

### 2.5 Aliados, guerra e vozes

| Flag | Tipo | Nasce | Pesa em |
|---|---|---|---|
| `dragons_spared` / `dragon_shot` | N / B | IX | Thalvar; dragão ferido (XIII) |
| `intel_depots` | B | IX | XI (cerco) |
| `south_ready` | N | IX | XI (cerco) |
| `nocthera_ally`, `evelyne_favor` | B / N | IX, XI | XI, XIV, XV (Poder) |
| `draconian_ally` | B | IX | XII (Orruveth) |
| `aurelian_ally` | B | IX | XII, XIV |
| `salgueira_prepared`, `salgueira_evacuated` | B | IX, X | X (sobreviventes) |
| `voices` | E (poucas, algumas, muitas) | XII | XIII, XIV |
| `public_name` | E | XII | XV (tom do nome final) |
| `morvaria_debt`, `demon_nameable` | B | XII | XIV, XV |

### 2.6 Ato IV e V

| Flag | Tipo | Nasce | Pesa em |
|---|---|---|---|
| `first_blood` | B | X | Nome público |
| `teodor_killed` / `teodor_spared` / `teodor_witness` | E | X | XI (Konrad), XIV |
| `outlawed` | B | XI | Nome público ("o Procurado") |
| `read_chest` | B | XI | Pista pequena |
| `danka_truth` | B | XIII | XIV, XV |
| `dragons_trust` | B | XIII | XV (Laço) |
| `mercy_fire` | B | XIV | Nome público ("o Carrasco de Brasa") |
| `voice_lost` | B | XIV | Tranca o final Laço |

---

## 3. Contadores de mundo

### 3.1 Resolução do Conselho (Cap. IV)

Soma **H** (caça) e **C** (cautela): relatório (C+1, H+2 ou C+2); testemunho (C+2, 0, H+2 ou 0); apoio de Godric (C+1); pergunta do rei (H+2, C+2 ou 0). Na Rota B, base H+1. **H − C ≥ 2 → R1**; **C − H ≥ 2 → R2**; senão **R3**.

### 3.2 Hostilidade na caverna (Cap. VII)

R1 +3, R3 +2, R2 +1; `cocoon_lair` +1; Tomm perdido +1; local reportado +1; expedição "força toda" +1. Subtrai: `cocoon_prevented`, `camp_trust` ≥ 1, expedição "poucos", `corvin_met` = verdade (respeito). **≥ 4:** a autoridade não recua (P3). **≤ 3:** recua (P4).

### 3.3 Cerco de Eldervar (Cap. XI)

`south_ready` +1, `nocthera_ally` +1, Konrad voltado +2, `intel_depots` +1, ordem ao Conselho +1, Brenna viva +1; −1 pela guarnição imperial de R1. **≥ 3** resiste; **1 ou 2** rendição negociada; **≤ 0** Eldervar cai.

### 3.4 Força do Devorador de Essência — **[APROVADO — 29/11/2026]**

`demon_weaker` e `demon_stronger` já são lançados (queimar parasitas, corpos e chamados; libertar ou não a congregação; os nomes), mas **nenhum capítulo define o efeito**. Regra proposta: **líquido = `demon_weaker` − `demon_stronger`**. **≥ +3:** o clímax custa **uma perda a menos** (por exemplo, o companheiro do Laço-A não morre). **de 0 a +2:** sem efeito. **≤ −1:** o clímax custa **uma perda a mais**.

### 3.5 Vozes

`voices`: **poucas** (o Guardião e até dois companheiros), **algumas** (quatro a sete, ou a lanterna das Morvárias), **muitas** (a caravana). Decide quantos chamados se libertam (XIII, XIV) e se o Laço é possível (três ou mais vozes vivas).

---

## 4. Tendência e finais

### 4.1 Regras

- Quatro contadores ocultos: **Laço, Saber, Fuga, Poder**.
- **Gating de rota:** **Saber só na Rota A; Fuga só na B.** Pontos em um final trancado ficam dormentes.
- **Destaque:** entre os finais disponíveis, o de maior contador vem destacado. Empate: o que recebeu pontos por último. Qualquer disponível pode ser escolhido.
- **Disponibilidade (Cap. XIV):** **Laço:** três vozes vivas, sem `voice_lost`, chamados ainda vivos. **Saber (A):** Godric presente, a resina, e `demon_nameable` ou `danka_truth`. **Fuga (B):** Edran vivo com `edran_land_invite`, ou Lysenne e Caelith presentes. **Poder:** um patrocinador (Cassian, Evelyne ou Alaric). **Rede de segurança:** sem nenhuma, **Poder por omissão**.

### 4.2 Pontos já aprovados (Caps. IX a XIV)

| Cap. | Escolha | Efeito |
|---|---|---|
| IX | Alaric | Laço +2 |
| IX | Evelyne | Poder +2 |
| IX | Orruveth e os Picos | Saber +2, Fuga +1 |
| IX | Aurelian | Laço +1, Saber +1 |
| IX | Preparar Salgueira | Laço +1 |
| X | Emboscar a vanguarda | Poder +1 |
| X | Matar Teodor | Poder +1 |
| X | Teodor testemunha | Laço +1, Saber +1 |
| X | Seguir a vanguarda | Poder +1, Fuga +1 |
| XI | Chamar Wren | Laço +1 |
| XI | Lysenne: ajudar / ficar e lutar / avisar | Fuga +1 / Laço +1 / Poder +1 |
| XII | Estrada Imperial | Poder +2 |
| XII | Rota dos Dragões | A: Saber +2; B: Laço +1, Fuga +1 |
| XII | Pântano | B: Fuga +2; A: Saber +1, Laço +1 |
| XII | Caminho das Aldeias | Laço +2 |
| XII | Orruveth: aceitar / recusar | Saber +1 / Fuga +1 |
| XIII | Congregação: todos / conhecidos / subir | Laço +2 / Saber +1 e Laço +1 / Fuga +1 |
| XIII | Vesemir: segurar / ouvir / perguntar | Laço +1 / Saber +1 / Saber +1 |
| XIV | Pira: chamar / queimar | Laço +1 / Poder +1 |
| XIV | Nomes: esperar os vivos | Laço +1 |

### 4.3 Pesos retroativos dos Caps. IV a VIII — **[APROVADO — 29/11/2026]**

**Lacuna:** nenhum capítulo anterior ao IX lança tendência, apesar da regra aprovada de que o final resulta das escolhas **acumuladas**. Proposta:

| Cap. | Escolha | Efeito |
|---|---|---|
| IV | Relatório: dragão / vítimas | Poder +1 / Laço +1 |
| IV | Testemunho: humanizar / dados / alertar / recusar | Laço +1 / Saber +1 / Poder +1 / Fuga +1 |
| IV | Pergunta do rei: ajuda / recusar / honesto | Poder +1 / Laço +1 / Saber +1 |
| IV | Jardim: "Eu não fujo, só não quero ser visto" | Fuga +1 |
| IV | Chamada (B): segurar / seguir | Laço +1 / Saber +1 |
| V | Casulo: toca / impedido / amostras | Poder +1 / Laço +1 / Saber +1 |
| V | Kaldrun: imóvel ou mãos abertas | Laço +1 |
| V | Dobradiça 2A: Namar com Edran / mandato / todos | Laço +2 / Poder +1 / Saber +2 |
| V | Dobradiça 2B: reportar / segredo / só a Godric | Poder +1 / Fuga +1 / Saber +1 |
| V | Aurelian: segredo / perguntar / hospital | Laço +1 / Saber +1 / Poder +1 |
| VI | Clérigo: interceder / Godric / mentir | Laço +1 / Saber +1 / Poder +1 |
| VI | Wren: ensinar / norte | Laço +1 / Fuga +1 |
| VI | Noite: amigo / batedores / organizar | Laço +1 / Laço +1 / Laço +2 |
| VII | Expedição: poucos / força | Saber +1 / Poder +1 |
| VII | Thalvar: como igual / defender | Saber +1 / Laço +1 |
| VII | Confronto: P1 / P2 / P3 / P4 | Poder +2 / Fuga +2 / Laço +1 e Saber +1 / Laço +2 |
| VIII | Flor: necessário / máximo / extra | Laço +1 / Laço +2 / Saber +1 |
| VIII | Parasita: queimar / Godric | Laço +1 / Saber +2 |
| VIII | Tobias: esconder / Namar / não se envolver | Laço +2 / Laço +1 e Fuga +1 / Fuga +1 |

**Balanceamento:** o **Laço** recebe mais pontos (é o caminho humano, mais frequente). Para o jogador de **Poder** ou **Fuga** não ficar sem peso, os valores acima já dão a esses finais ao menos uma opção por capítulo.

---

## 5. Herança (para as 8 atualizações)

**[ESTABELECIDO]** Passam adiante: **final e variante**; quem vive, morre ou partiu; **relacionamentos (0 a 50)**; estado do mundo (guerra, Sul, Igreja e magia, Nocthera, Nythara, selo); **alcunhas** por grupo e nome público; **dívidas** (`morvaria_debt`, `evelyne_favor`) e promessas; **conhecimentos** (`demon_nameable`, `danka_truth`, `read_chest`). Os governantes e o Guardião persistem.

## 6. Lacunas que o autor ainda precisa decidir

1. **Pesos retroativos** (4.3) e **efeito de `demon_weaker`/`demon_stronger`** (3.4).
2. **Faixas, teto de relações rompidas e interface** (1.4).
3. **Valores iniciais** de Teodor, Morvárias e Ilse.

---

## 6. Flags de missões secundárias

Fonte: `SEC_PERSONAGEM_1.md` (aprovado) e `SEC_PERSONAGEM_2.md` (proposta). Mesmas regras: ocultas, sem valor mostrado ao jogador; tendência por missão ≤ +1 e total ≤ +3 por contador.

| Missão | Flags (onde nascem → onde pesam) |
|---|---|
| PE-01 | `wren_mirantes`, `light_code`, `wren_hope` → Caps. IX, X, XI |
| PE-02 | `godric_came`, `maren_chair`, `maren_lied_to` → Caps. XI, XII |
| PE-03 | `loric_letters_shared`, `loric_letters_burned` → Caps. XI, XIV |
| PE-04 | `edran_deed`, `edran_deed_shared` → Caps. IX, XIV, XV |
| PE-05 | `danka_grave`, `danka_named`, `danka_stone` → Caps. XI, XIII |
| PE-06 | `edran_known` (0 a 3), `widow_jar`, `edran_told_jar` → Cap. VIII, epílogo |
| PE-07 | `rhys_name`, `rhys_known` → Caps. X, XII, epílogo |
| PE-08 | `dunstan_lied`, `dunstan_obeyed` → Caps. X, XI |
| PE-09 *(proposta)* | `lysenne_letter`, `caelith_promise`, `evelyne_told_truth` → Caps. XI, XII, XV |
| PE-10 *(proposta)* | `ilaria_visit`, `ilaria_list`, `south_ready` +1 → Cap. XI |
| PE-11 *(proposta)* | `orlan_field`, `orlan_glass`, `orlan_notes` → Caps. XI, XIV |
| PE-12 *(proposta)* | `zofia_papers`, `zofia_arrested` → Cap. XI; par excludente com IN-09 |
| PE-13 *(proposta)* | `tobias_ward`, `tobias_book`, `seen_by_church` → Cap. VIII |
| PE-14 *(proposta)* | `hospital_names`, `hospital_truth`, `aurelian_told_cure` → Caps. VIII, IX |
| PE-15 *(proposta)* | `mage_families_namar`, `solva_smuggle`, `ingvar_notes` → Caps. XII, epílogo |
| NA-01 *(proposta)* | `river_home`, `river_bridge`, `bride_landed` → Cap. IX |
| NA-02 *(proposta)* | `bell_restored`, `bell_hidden`, `bell_pattern` → Caps. X, XI |
| NA-03 *(proposta)* | `ghost_gone`, `ghost_guest` → nenhum |
| NA-04 *(proposta)* | `mill_buyout`, `mill_year`, `mill_sold`, `mill_stay` → Cap. XI |
| NA-05 *(proposta)* | `portrait_face`, `portrait_faceless`, `portrait_none` → Cap. XII, epílogo |
| NA-06 *(proposta)* | `dog_cleared`, `dog_quiet`, `dog_condemned` → Caps. X, XI |
| NA-07 *(proposta)* | `farmer_grain`, `farmer_left` → Caps. XI, XII |
| NA-08 *(proposta)* | `legend_true`, `legend_heroic`, `legend_soft` → Caps. VIII, XII |
| NA-09 *(proposta)* | `dice_exposed`, `dice_won`, `dice_paid` → nenhum |
| NA-10 *(proposta)* | `soldier_sheltered`, `soldier_witness`, `soldier_returned`, `soldier_hanged` → Cap. XI, IN-09 |
| NA-11 *(proposta)* | `siege_morale`, `siege_requisition` → Cap. XI |
| NA-12 *(proposta)* | `funeral_voice`, `funeral_namar`, `funeral_church` → Cap. XII (`voices` +1) |
| NA-13 *(proposta)* | `bellboy_anchored`, `bellboy_nerys`, `bellboy_calmed` → Caps. XII, XIV (`voices` +1) |
| NA-14 *(proposta)* | `sacristan_stays`, `sacristan_testimony`, `sacristan_left` → epílogo da Igreja |
| NA-15 *(proposta)* | `inn_name`, `inn_blank`, `inn_chosen` → epílogo do mundo |
| NA-16 *(proposta)* | `lantern_wren`, `lantern_kaldrun`, `lantern_edran`, `lantern_none` → Cap. XIV, epílogo de Namar (`voices` +1) |
| PE-09 *(aprovada)* | `evelyne_mill` → epílogo de Lysenne (Laço) |
| IN-01 *(proposta)* | `in01_clues`, `namar_called`, `namar_lost` → Cap. VIII |
| IN-02 *(proposta)* | `in02_clues`, `condemned_report` → Cap. VIII |
| IN-03 *(proposta)* | `in03_clues`, `piers_exposed`, `piers_covered`, `piers_handed` → Cap. IX |
| IN-04 *(proposta)* | `in04_clues`, `poison_alaric`, `poison_accident`, `poison_blame` → Cap. IV |
| IN-05 *(proposta)* | `in05_clues`, `in05_wool`, `in05_names`, `in05_move` → Cap. IX |
| IN-06 *(proposta)* | `in06_clues`, `depots_brenna`, `depots_alaric`, `depots_rumor`, `depots_kept` → Cap. IX |
| IN-07 *(proposta)* | `in07_clues`, `forger_konrad`, `forger_alaric`, `forger_free`, `forger_burned` → Cap. XI |
| IN-08 *(proposta)* | `in08_clues`, `map_restored`, `map_hidden`, `map_private` → Cap. IX |
| IN-09 *(proposta)* | `in09_clues`, `named_burners`, `burners_*` → Cap. XI; par excludente com PE-12 |
| IN-10 *(proposta)* | `in10_clues`, `caravan_names`, `caravan_supplies`, `caravan_followed`, `caravan_burned`, `caravan_left` → Cap. XIII |
| IN-11 *(proposta)* | `in11_clues`, `dragon_healed`, `dragon_mercy`, `dragon_left` → Caps. XII, XIII |
| EX-01 a EX-11 *(proposta)* | `exNN_found` (0 a 3) e: `observatory_diary`, `gruta_lantern`, `gruta_named`, `ships_letters`, `ships_diary`, `marks_godric`, `marks_thalvar`, `chapel_copied`, `chapel_buried`, `kharven_shelter`, `kharven_led`, `kharven_bone`, `ex07_wren_name`, `salt_caches`, `salt_shared`, `salt_caravan`, `salt_taken`, `roots_rest`, `roots_sample`, `tower_kept`, `tower_north`, `tower_south`, `fount_rested`, `fount_drunk` → Caps. IX, XII, XIII, XIV |
| HC-01 a HC-07 *(proposta)* | `hcNN_clues` (0 a 2) e: `boar_killed`, `boar_passed`, `boar_led`, `wolves_killed`, `wolves_guarded`, `wolves_followed`, `siluro_killed`, `siluro_moved`, `siluro_waited`, `stag_mercy`, `stag_led`, `stag_bait`, `bear_empire`, `bear_south`, `bear_burned`, `bear_spared`, `giant_crossed`, `giant_lanterns`, `giant_killed`, `goat_hunted`, `goat_driven`, `goat_hidden`; contador `eco_spared` (0 a 7) → epílogo do mundo |
