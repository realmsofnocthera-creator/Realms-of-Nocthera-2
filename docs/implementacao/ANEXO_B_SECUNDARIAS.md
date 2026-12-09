# ANEXO B — AS 60 MISSÕES SECUNDÁRIAS PARA IMPLEMENTAÇÃO

**Gerado** dos documentos `docs/narrativa/SEC_*.md`, do quadro de desbloqueio (`scripts/narrativa/desbloqueio.py`) e dos ecos da árvore principal, em 09/12/2026. Faz parte de `PLANO_DA_LORE.md`.

**Regras que valem para todas** (detalhes em `docs/narrativa/SECUNDARIAS_PLANO.md`, seção 3): a missão abre no capítulo indicado **depois da cena fixa** dele e fecha ao começar o capítulo seguinte ao último disponível, com a marca "a situação mudou" no diário; cada uma soma no máximo +1 a um contador de tendência e as secundárias somam no máximo +3 por contador; Saber só conta na Rota A; um portão "exige X ≥ N" usa o valor inicial na primeira aparição de X; nenhuma muda um ponto fixo nem é condição única de um final.

**Identificador no Painel:** `sec-` + o código em minúsculas (ex.: `sec-pe-01`). Os textos estão no documento indicado; os efeitos e flags, na linha **Flags** de cada missão.

## Missões de personagem (15)

| Código | Título | Documento | Abre → disponível até | Condição de rota ou acesso | Tendência | Flags | Ecos na campanha | NPCs |
|---|---|---|---|---|---|---|---|---|
| **PE-01** | Os Três Mirantes | `SEC_PERSONAGEM_1.md` | Cap. VIII → Cap. IX | — | Nenhuma. | 3 | Cap. IX — O Posto de Reth; Cap. X — As cinzas; Cap. XI — A chamada dos nomes | SEC-1 |
| **PE-02** | A Cadeira Vazia | `SEC_PERSONAGEM_1.md` | Cap. VII → Cap. IX | Rota B: abre quando Godric volta à Estação | Nenhuma. | 3 | Cap. XI — Godric; Cap. XII — O Caminho das Aldeias | — |
| **PE-03** | As Cartas de Loric | `SEC_PERSONAGEM_1.md` | Cap. VII → Cap. IX | só Rota A | Saber +1 (cartas compartilhadas, só Rota A) ou Laço +1 (cartas queimadas), no máximo um. | 2 | Cap. XI — Godric; Cap. XIV — A decisão final | — |
| **PE-04** | Casas de Passarinho | `SEC_PERSONAGEM_1.md` | Cap. VIII → Cap. IX | — | Nenhuma. | 2 | Cap. IX — O terreno vazio; Cap. XIV — As palavras antes do Anel; Cap. XV — Epílogo de Edran | SEC-2 |
| **PE-05** | A Irmã Sem Túmulo | `SEC_PERSONAGEM_1.md` | Cap. VII → Cap. IX | — | Nenhuma. | 3 | Cap. XIII — A irmã; Cap. XI — A chamada dos nomes | SEC-3 |
| **PE-06** | A Erva da Febre Negra | `SEC_PERSONAGEM_1.md` | Cap. VII → Cap. VIII | só Rota A; fecha no dia 3 do Cap. VIII (o ritual) | Nenhuma. | 3 | Cap. VIII — A voz (a cura) | SEC-4 |
| **PE-07** | O Nome que Quero Ter | `SEC_PERSONAGEM_1.md` | Cap. IV → Cap. XI | Rota B: antes do Cap. VII | Nenhuma. | 2 | Cap. X — O Dia da Brasa; Cap. XII — A fogueira dos nomes; Cap. XV — Epílogo de Rhys | SEC-5 |
| **PE-08** | O Santuário de Dunstan | `SEC_PERSONAGEM_1.md` | Cap. VII → Cap. IX | — | Laço +1 (ficar com Dunstan na noite). Nenhuma nos outros. | 2 | Cap. X — O Dia da Brasa; Cap. XI — A chamada dos nomes | SEC-6 |
| **PE-09** | As Cartas Devolvidas | `SEC_PERSONAGEM_2.md` | Cap. V → Cap. VI | só Rota A | Laço +1 (a carta lida ou a verdade a Evelyne, ou caelith_promise), no máximo um. Fuga não se aplica: a missão é só da Rota A. | 4 | Cap. XI — A fuga de Lysenne; Cap. XII — A fogueira dos nomes; Cap. XV — Epílogo de Lysenne | — |
| **PE-10** | O Plano de Ilaria | `SEC_PERSONAGEM_2.md` | Cap. VIII → Cap. IX | só Rota A | Nenhuma (só south_ready). | 3 | Cap. XI — O cerco | FIG-30 |
| **PE-11** | O Dia que Sangrou, de Perto | `SEC_PERSONAGEM_2.md` | Cap. V → Cap. IX | só Rota A | Saber +1 se as notas vão a Godric; Poder +1 se vão a Evelyne; nenhuma se ficam guardadas. | 3 | Cap. XIV — A decisão final; Cap. XI — A fuga de Lysenne | — |
| **PE-12** | Os Papéis de Zofia | `SEC_PERSONAGEM_2.md` | Cap. X → Cap. XI | antes da cena do Marechal | Poder +1 (Konrad) ou Laço +1 (Sul), no máximo um. | 2 | Cap. XI — O Marechal | — |
| **PE-13** | O Mago do Poço | `SEC_PERSONAGEM_2.md` | Cap. VI → Cap. VIII | fecha no dia 3 do Cap. VIII | Laço +1 (se tobias_ward). Nenhuma nos outros desfechos. | 3 | Cap. VIII — Cassian chega | FIG-31, FIG-32 |
| **PE-14** | O Hospital Sem Nomes | `SEC_PERSONAGEM_2.md` | Cap. VII → Cap. IX | — | Laço +1 (verdade ou "cada família"). Nenhuma na versão do hospital. | 3 | Cap. IX — A quem pedir ajuda; Cap. VIII — Cassian chega | SEC-7 |
| **PE-15** | O Barco Sem Bandeira | `SEC_PERSONAGEM_2.md` | Cap. IX → Cap. XI | — | Laço +1 (Namar). Nenhuma nos outros. | 3 | Cap. XII — O Caminho das Aldeias; Cap. XV — Epílogo do mundo | FIG-33, SEC-8 |

## Contratos de caça (7)

| Código | Título | Documento | Abre → disponível até | Condição de rota ou acesso | Tendência | Flags | Ecos na campanha | NPCs |
|---|---|---|---|---|---|---|---|---|
| **HC-01** | O Javali de Três Sombras | `SEC_CONTRATOS.md` | Cap. IV → Cap. VI | — | Laço +1 (passou ou levada). Nenhuma na morte. | 5 | Cap. XV — Epílogo do mundo | — |
| **HC-02** | A Matilha Muda | `SEC_CONTRATOS.md` | Cap. VII → Cap. IX | — | Saber +1 (seguida; só conta na Rota A). Nenhuma nos outros. | 5 | Cap. IX — O conselho da equipe | — |
| **HC-03** | O Siluro de Elaris | `SEC_CONTRATOS.md` | Cap. VII → Cap. IX | — | Laço +1 (cabo movido). Nenhuma nos outros. | 5 | Cap. IX — Os corredores de migração | — |
| **HC-04** | A Fera Queimada de Reth | `SEC_CONTRATOS.md` | Cap. X → Cap. XII | — | Laço +1 (floresta). Nenhuma nos outros. | 5 | — | — |
| **HC-05** | O Contrato Duplo | `SEC_CONTRATOS.md` | Cap. X → Cap. XII | — | Poder +1 (Império) ou Laço +1 (Eldervar), no máximo um. Nenhuma nos outros. | 6 | Cap. XI — O Marechal | — |
| **HC-06** | O Gigante de Lama | `SEC_CONTRATOS.md` | Cap. XII → só ele | só no Caminho das Aldeias ou do Pântano | Laço +1 (atravessado ou lanternas). Nenhuma na morte. | 5 | Cap. XII — O Pântano de Nythara | — |
| **HC-07** | A Cabra-de-Pedra | `SEC_CONTRATOS.md` | Cap. XIII → só ele | só na Estrada Imperial ou na Rota dos Dragões | Poder +1 (caçada) ou Laço +1 (afugentada ou escondida), no máximo um. | 5 | Cap. XIII — A subida | — |

## Investigações (11)

| Código | Título | Documento | Abre → disponível até | Condição de rota ou acesso | Tendência | Flags | Ecos na campanha | NPCs |
|---|---|---|---|---|---|---|---|---|
| **IN-01** | O Desaparecido de Namar | `SEC_INVESTIGACOES.md` | Cap. VI → Cap. VII | — | Laço +1 (chamado de volta). Nenhuma nos outros. | 3 | Cap. VIII — A voz (a cura) | FIG-8, FIG-9 |
| **IN-02** | Os Condenados que Sumiram | `SEC_INVESTIGACOES.md` | Cap. VII → Cap. IX | — | Nenhuma. | 2 | Cap. VIII — Cassian chega | FIG-10 |
| **IN-03** | O Escriturário de Eldraven | `SEC_INVESTIGACOES.md` | Cap. V → Cap. VIII | — | Poder +1 (acobertar). Nenhuma nos outros. | 4 | Cap. IX — O mercador de Eldraven | FIG-11, FIG-14 |
| **IN-04** | O Veneno do Jardim | `SEC_INVESTIGACOES.md` | Cap. IV → Cap. VI | só Rota A | Laço +1 (Alaric decide). Nenhuma nos outros. | 4 | Cap. IV — Depois da sessão do Conselho | FIG-15, FIG-18 |
| **IN-05** | A Aldeia que Parou de Falar | `SEC_INVESTIGACOES.md` | Cap. VII → Cap. IX | — | Laço +1 (nomes). Nenhuma nos outros. | 4 | Cap. IX — O terreno vazio | FIG-19, FIG-20 |
| **IN-06** | O Livro dos Depósitos | `SEC_INVESTIGACOES.md` | Cap. VIII → Cap. IX | — | Poder +1 (Brenna). Nenhuma nos outros. | 5 | Cap. IX — O Posto de Reth | FIG-21 |
| **IN-07** | A Carta Forjada | `SEC_INVESTIGACOES.md` | Cap. X → Cap. XII | — | Poder +1 (Konrad) ou Laço +1 (Alaric), no máximo um. | 5 | Cap. XI — O Marechal | FIG-22 |
| **IN-08** | O Mapa Adulterado | `SEC_INVESTIGACOES.md` | Cap. VII → Cap. VIII | — | Saber +1 (privado; só conta na Rota A). Nenhuma nos outros. | 4 | Cap. IX — O conselho da equipe | FIG-23, FIG-24 |
| **IN-09** | Quem Acendeu Salgueira | `SEC_INVESTIGACOES.md` | Cap. X → Cap. XI | par excludente com PE-12 | Poder +1 (Konrad) ou Laço +1 (Alaric), no máximo um. | 6 | Cap. XI — Godric; Cap. XI — O Marechal | — |
| **IN-10** | A Caravana Sem Condutor | `SEC_INVESTIGACOES.md` | Cap. XII → Cap. XIII | só nas estradas do norte | Laço +1 (copiar nomes). Nenhuma nos outros. | 6 | Cap. XIII — A congregação | — |
| **IN-11** | O Dragão Caído | `SEC_INVESTIGACOES.md` | Cap. IX → Cap. XI | só se dragon_shot | Laço +1 (curado). Nenhuma nos outros. | 4 | Cap. XII — A Rota dos Dragões; Cap. XIII — O lamento dos vigias | FIG-25, FIG-26 |

## Missões de exploração (11)

| Código | Título | Documento | Abre → disponível até | Condição de rota ou acesso | Tendência | Flags | Ecos na campanha | NPCs |
|---|---|---|---|---|---|---|---|---|
| **EX-01** | O Observatório da Era de Ouro | `SEC_EXPLORACAO.md` | Cap. IV → Cap. IX | — | Saber +1 (se levou ou copiou; só conta na Rota A). Nenhuma no outro. | 2 | — | — |
| **EX-02** | A Gruta das Lanternas | `SEC_EXPLORACAO.md` | Cap. VII → Cap. IX | — | Laço +1 (nomeada). Nenhuma nos outros. | 3 | — | — |
| **EX-03** | O Cemitério de Navios | `SEC_EXPLORACAO.md` | Cap. VII → Cap. IX | — | Laço +1 (cartas). Nenhuma nos outros. | 3 | — | FIG-27 |
| **EX-04** | Os Marcos de Arvend | `SEC_EXPLORACAO.md` | Cap. VII → Cap. IX | — | Saber +1 (Godric; só conta na Rota A). Nenhuma nos outros. | 3 | Cap. IX — O conselho da equipe | — |
| **EX-05** | A Capela Selada | `SEC_EXPLORACAO.md` | Cap. VII → Cap. IX | — | Saber +1 (copiado; só conta na Rota A). Nenhuma nos outros. | 3 | — | — |
| **EX-06** | A Escada de Kharven | `SEC_EXPLORACAO.md` | Cap. X → Cap. XII | — | Laço +1 (abrigo). Nenhuma nos outros. | 4 | Cap. XII — A Rota dos Dragões | FIG-28 |
| **EX-07** | O Mirante dos Mil Nomes | `SEC_EXPLORACAO.md` | Cap. X → Cap. XII | — | Laço +1 (assinado ou copiado). Nenhuma no deixado. | 2 | Cap. XII — A fogueira dos nomes | — |
| **EX-08** | A Rota do Sal | `SEC_EXPLORACAO.md` | Cap. X → Cap. XII | — | Laço +1 (dividido ou levados). Nenhuma no tomado. | 5 | Cap. XII — O Caminho das Aldeias | — |
| **EX-09** | As Raízes Expostas | `SEC_EXPLORACAO.md` | Cap. XIII → só ele | só na Rota dos Dragões ou no Caminho das Aldeias | Saber +1 (amostra, só Rota A). Nenhuma nos outros. | 3 | Cap. XIII — A subida | — |
| **EX-10** | A Última Torre de Sinais | `SEC_EXPLORACAO.md` | Cap. XIII → só ele | só na Estrada Imperial | Poder +1 (Norte) ou Laço +1 (resto), no máximo um. | 4 | Cap. XIII — A subida | FIG-29 |
| **EX-11** | A Fonte Que Não Congela | `SEC_EXPLORACAO.md` | Cap. XIII → Cap. XIV | fecha antes do Anel | Laço +1 (dormir ao lado). Nenhuma nos outros. | 3 | Cap. XIV — Os nomes que o chamam | — |

## Missões narrativas independentes (16)

| Código | Título | Documento | Abre → disponível até | Condição de rota ou acesso | Tendência | Flags | Ecos na campanha | NPCs |
|---|---|---|---|---|---|---|---|---|
| **NA-01** | A Noiva do Barqueiro | `SEC_NARRATIVAS_1.md` | Cap. IV → Cap. VI | — | Laço +1 (casa na água ou passarela). Nenhuma nos outros. | 3 | Cap. IX — Os corredores de migração | SEC-9, SEC-10 |
| **NA-02** | O Sino de Salgueira | `SEC_NARRATIVAS_1.md` | Cap. IV → Cap. VIII | — | Nenhuma. | 3 | Cap. X — As doze horas | SEC-11 |
| **NA-03** | A Dívida do Estalajadeiro | `SEC_NARRATIVAS_1.md` | Cap. IV → Cap. VI | — | Nenhuma. | 2 | — | FIG-34 |
| **NA-04** | A Herdeira do Moinho | `SEC_NARRATIVAS_1.md` | Cap. IV → Cap. VI | — | Laço +1 (compra ou um ano). Nenhuma nos outros. | 4 | — | FIG-35, FIG-36 |
| **NA-05** | O Retrato de Quem Não Posou | `SEC_NARRATIVAS_1.md` | Cap. VIII → Cap. IX | — | Nenhuma. | 3 | Cap. XII — A fogueira dos nomes | SEC-12 |
| **NA-06** | O Julgamento do Cão | `SEC_NARRATIVAS_1.md` | Cap. VII → Cap. IX | — | Laço +1 (exposto ou discreto). Nenhuma na condenação. | 3 | — | FIG-37 |
| **NA-07** | A Última Colheita | `SEC_NARRATIVAS_1.md` | Cap. VII → Cap. IX | — | Laço +1 (colhido). Nenhuma nos outros. | 2 | Cap. XII — O Caminho das Aldeias | SEC-13 |
| **NA-08** | O Teatro Itinerante | `SEC_NARRATIVAS_1.md` | Cap. VIII → só ele | só no dia da festa | Nenhuma. | 3 | Cap. VIII — A festa; Cap. XII — A fogueira dos nomes | SEC-14 |
| **NA-09** | O Jogo de Dados com a Morte | `SEC_NARRATIVAS_2.md` | Cap. VII → Cap. IX | — | Nenhuma. | 3 | — | FIG-1, FIG-2 |
| **NA-10** | A Pedra de Remendos | `SEC_NARRATIVAS_2.md` | Cap. X → Cap. XII | — | Poder +1 (devolvido a Konrad) ou Laço +1 (abrigado ou testemunha), no máximo um. | 4 | Cap. XI — O Marechal | SEC-15 |
| **NA-11** | O Pão de Eldervar | `SEC_NARRATIVAS_2.md` | Cap. X → Cap. XII | só Rota A | Laço +1 (para todos). Nenhuma nos outros. | 2 | Cap. XI — O cerco | FIG-3 |
| **NA-12** | O Funeral Sem Corpo | `SEC_NARRATIVAS_2.md` | Cap. XI → Cap. XII | abre depois da chamada dos nomes | Laço +1 (dois ritos ou só Namar). Nenhuma na bênção. | 3 | Cap. XII — O Caminho das Aldeias | FIG-4 |
| **NA-13** | O Menino do Sino | `SEC_NARRATIVAS_2.md` | Cap. XI → Cap. XII | abre depois da chamada dos nomes | Laço +1 (na caravana ou acalmado). Nenhuma nos outros. | 4 | Cap. XII — O Caminho das Aldeias; Cap. XIV — Os nomes que o chamam | SEC-16 |
| **NA-14** | O Sacristão Que Parou de Acreditar | `SEC_NARRATIVAS_2.md` | Cap. X → Cap. XII | — | Laço +1 (fica ou testemunho). Nenhuma na partida. | 3 | Cap. XV — Epílogo da Igreja | FIG-5 |
| **NA-15** | A Estalagem dos Nomes Trocados | `SEC_NARRATIVAS_2.md` | Cap. XII → Cap. XIII | só nas estradas do norte | Nenhuma. | 3 | Cap. XV — Epílogo do mundo | FIG-6 |
| **NA-16** | Lanternas para os Mortos | `SEC_NARRATIVAS_2.md` | Cap. XIII → só ele | exige Bram na caravana, a lanterna das Morvárias ou a lanterna da gruta (EX-02) | Laço +1 (por Wren, Kaldrun ou Edran). Nenhuma por ninguém. | 5 | Cap. XIV — Os nomes que o chamam; Cap. XV — Epílogo de Nerys e Namar | FIG-7 |

## Abertura por capítulo

| Capítulo | Abrem (depois da cena fixa) |
|---|---|
| Cap. IV | EX-01, HC-01, IN-04, NA-01, NA-02, NA-03, NA-04, PE-07 |
| Cap. V | IN-03, PE-09, PE-11 |
| Cap. VI | IN-01, PE-13 |
| Cap. VII | EX-02, EX-03, EX-04, EX-05, HC-02, HC-03, IN-02, IN-05, IN-08, NA-06, NA-07, NA-09, PE-02, PE-03, PE-05, PE-06, PE-08, PE-14 |
| Cap. VIII | IN-06, NA-05, NA-08, PE-01, PE-04, PE-10 |
| Cap. IX | IN-11, PE-15 |
| Cap. X | EX-06, EX-07, EX-08, HC-04, HC-05, IN-07, IN-09, NA-10, NA-11, NA-14, PE-12 |
| Cap. XI | NA-12, NA-13 |
| Cap. XII | HC-06, IN-10, NA-15 |
| Cap. XIII | EX-09, EX-10, EX-11, HC-07, NA-16 |
| Cap. XIV | — |

