# Gemas e Engastes: planejamento completo

Versão de 02/12/2026 (revisão 2, com as respostas do Yuri). **Substitui `GEMAS_PROPOSTA.md`.** **[Yuri]** marca decisão do Yuri; **[proposta]** marca sugestão do Claude, a confirmar.
Todas as tabelas de números foram calculadas por script (o pity e o pó, por simulação de 600.000 rolagens por estrela) e são ponto de partida: o equilíbrio fino fica para a fase G6.

## 0. Decisões do Yuri (02/12/2026)
- **[Yuri]** Os **novos modos continuam** no plano (Labirinto, Poço, Salão, Sombra do Apocalipse e Portais). **Só saem os Monstros Abissais** e os afixos deles.
- **[Yuri]** Toda gema vem de **sorteio**, com 4 características independentes: **tipo**, **raridade**, **habilidade principal** e **atributos secundários**.
- **[Yuri]** Raridades: Comum, Raro, Muito raro, Épico, Lendário, Mítico e Divino (**sem Incomum**), com **0, 1, 1, 2, 3, 4 e 5** secundários.
- **[Yuri]** A habilidade principal **vale sempre 1 nível**. A raridade muda **quais habilidades** podem vir (as mais desejáveis ficam mais fáceis nas raridades altas) e os **secundários**.
- **[Yuri]** O **tipo** (Ofensiva, Defensiva, Mágica, Suporte) muda **só a habilidade principal**. **Qualquer bônus secundário pode cair em qualquer gema.**
- **[Yuri]** Qualquer gema encaixa em qualquer encaixe. **Só equipamento Mítico e Divino tem encaixe.** Encaixes: Mítico 8 e Divino 11 (seção 2).
- **[Yuri]** Todas as habilidades entram no gacha. Gema bruta dos 20 monstros 10★–12★ (1 por luta) e da Loja (Diamantes). **Pity: Mítico a cada 100 rolagens e Divino em 400** (100 + 300).
- **[Yuri]** Gemas **não ficam presas** ao personagem: tirar é grátis, trocar a qualquer hora. **Gema purificada vende no Mercado (jogador para jogador)**, e só lá.
- **[Yuri]** Loja (Danificada 10, Bruta 40, Perfeita 250 Diamantes, até 20 por dia de cada), nome **Gemas** para a aba do Ferreiro, Pó Prismático e Selo de Fixação aprovados.
- **[Yuri]** Recalibrar: **habilidade T4 na gema Divina = 25%** e **secundário T4 na Divina = 10%**, com o resto das raridades reajustado (seções 3 e 4).

## 1. A gema, em 4 características
1. **Tipo** (sorteado, 25% cada): **Ofensiva, Defensiva, Mágica ou Suporte**. Só define de qual lista sai a **habilidade principal**.
2. **Raridade** (sorteada na Purificação): quantos secundários (0 a 5), a força deles e a chance das habilidades cobiçadas.
3. **Habilidade principal** (sorteada, **nunca muda**): vale **1 nível** e soma com os níveis da armadura até o `nivelMaximo`, como já funciona.
4. **Atributos secundários** (de 0 a 5, **trocados na Lapidação**): sorteados da lista única de 50 bônus (seção 4), de **qualquer** tipo.

Exemplo, gema **Divina Ofensiva**: *Reforço de Ataque 1* · +40 Força · +2% de crítico · +2% de Vitalidade · +1,5% de dano final · +30 de Vigor.

## 2. Encaixes **[Yuri]**
| Peça | Mítico | Divino |
| --- | --- | --- |
| Arma | 1 | 2 |
| Elmo | 1 | 1 |
| Peitoral | 2 | 3 |
| Luvas | 1 | 1 |
| Perneiras | 2 | 2 |
| Grevas | 1 | 2 |
| **Total** | **8** | **11** |

- Arma e armadura **Épica e Lendária não têm encaixe** (o que estava decidido antes, de Lendária 2 e Épica 1, **sai**).
- O mesmo equipamento pode repetir a mesma habilidade em encaixes diferentes (o `nivelMaximo` segura o excesso).
- No máximo são 8 gemas × 5 secundários = **40 atributos** (Mítico) e 11 × 5 = **55** (Divino). O Yuri já avisou que isso pede balanceamento geral (seção 8).

## 3. A habilidade principal por raridade **[Yuri + proposta]**
Cada habilidade ganha uma **categoria de desejo**: **T1 básica, T2 útil, T3 forte, T4 cobiçada** (o Anexo A tem a minha classificação; você revisa). Dentro da categoria, todas valem igual, e só as do **tipo** sorteado entram.
**[Yuri]** a T4 na gema Divina é **25%**; reajustei as outras raridades para a T4 subir devagar (a Mítica fica em 14%):

| Raridade da gema | T1 básica | T2 útil | T3 forte | T4 cobiçada |
| --- | --- | --- | --- | --- |
| Comum | 70% | 30% | 0% | 0% |
| Raro | 55% | 35% | 10% | 0% |
| Muito raro | 43% | 40% | 16,5% | 0,5% |
| Épico | 27% | 43% | 28% | 2% |
| Lendário | 12% | 34% | 48% | 6% |
| Mítico | 3% | 25% | 58% | 14% |
| Divino | 0% | 15% | 60% | 25% |

Ordem do sorteio ao purificar: **1) raridade** (seção 5) → **2) tipo** (25% cada) → **3) habilidade principal** (tabela acima) → **4) secundários** (seção 4).

### 3.1 O que entra no sorteio
Das **105 habilidades de armadura** que existem, **24 são exclusivas de conjunto** (as 4 de cada estrela 9★, 10★ e 11★ e as 12 da 12★: Casca de Gravoskar, Coroa de Valdrakhor etc.). **Proponho que elas continuem só nas armaduras** (senão o conjunto perde o valor): ver pergunta 1 da seção 12.
As outras **82** entram no gacha, mais as **30 gemas de assinatura**. Elas entram conforme o motor já as aplica:

| Grupo | Quantas | Quando entram |
| --- | --- | --- |
| Já valem no combate (`motorAtual`) | 57 | no lançamento (T1 15, T2 21, T3 16, T4 5) |
| Precisam de gancho no motor (`ajusteNoMotor`) | 18 | quando o gancho de cada uma for feito |
| Dependem de sistema futuro (coleta etc.) | 7 | quando o sistema existir |
| Gemas de assinatura | 30 | **valem em todos os modos** (decisão do Yuri); cada uma entra quando o gancho dela existe no motor (22 a 24 serão redefinidas sem depender da Barreira: seção 12) |

Com o T4 em 5 das 30 de assinatura e em 6 das 82 de armadura, a lista inteira tem poucas cobiçadas, o que combina com o pedido de que sejam difíceis.

### 3.2 Gema de assinatura já com nome de monstro
As gemas 1 a 9 da lista antiga eram "assinaturas" dos Monstros Abissais; sem eles, elas continuam como habilidades comuns do gacha (os nomes ficam; se você quiser renomear tirando o "Abissal", me diga).

### 3.3 Uma que precisa ser refeita
**Olhar do Abismo** (gema 9: "+3/6/10% de dano contra monstros com afixo") dependia dos afixos que saíram. **Proposta:** "+3/6/10% de dano contra monstros 10★ a 12★".

### 3.4 Categoria vazia e o que descobri na G1 (02/12/2026)
- Quando um tipo não tem habilidade numa categoria, o peso dela **desce para a categoria de baixo mais próxima** (sem T4 na Defensiva, os 25% da Divina vão para T3). Assim a chance do T4 não infla nos tipos que têm poucas T4.
- **Ofensiva e Mágica não têm nenhuma T1**; **Defensiva e Mágica não têm nenhuma T4**. Hoje (só as 57 que o motor aplica) a Divina dá T4 em **25% das gemas Ofensivas e Suporte e em 0% das Defensivas e Mágicas**, ou seja, **≈12,5% no geral**, não 25%. Isso muda quando entrarem as habilidades de gancho e as de assinatura (a Mágica ganha 3 T4 e a Ofensiva, mais 3).
- **Decisão (Yuri, 03/12/2026: "pode fazer"): feito.** Promovidas a T4 a **Bênção Divina** e **Sobrevivente** (Defensiva) e o **Ataque de Dragão** (Mágica). Agora a Divina dá 25% de T4 em todos os tipos.

## 4. Os atributos secundários: 50 bônus **[proposta]**
Lista única de **50 bônus**, de **qualquer** tipo de gema: 8 fracos, 16 médios, 17 fortes e 9 cobiçados. **14 precisam de gancho novo no motor** (os outros já existem; os ganchos entram um por vez, com o golden master verde).

- O valor é sorteado entre o mínimo e o máximo da raridade da gema. O intervalo de cada raridade fica entre o do Raro e o do Divino (**interpolação linear em 6 passos**: Raro, Muito raro, Épico, Lendário, Mítico, Divino).
- **Sem repetição** dentro da mesma gema.
- **[Yuri]** O T4 na Divina é **10%**; o resto, reajustado:

| Raridade da gema | Fracos | Médios | Fortes | Cobiçados |
| --- | --- | --- | --- | --- |
| Raro | 70% | 30% | 0% | 0% |
| Muito raro | 55% | 35% | 10% | 0% |
| Épico | 38% | 40% | 21% | 1% |
| Lendário | 24% | 38% | 35% | 3% |
| Mítico | 12% | 33% | 50% | 5% |
| Divino | 0% | 20% | 70% | 10% |

Numa gema Divina (5 secundários) isso dá, em média, **0,5 bônus cobiçado** por gema.

| # | Bônus | Força | Raro (mín–máx) | Divino (mín–máx) | Motor |
| --- | --- | --- | --- | --- | --- |
| 1 | Força (pts) | Fraco | 8–14 | 36–48 | já existe |
| 2 | Agilidade (pts) | Fraco | 8–14 | 30–42 | já existe |
| 3 | Sorte (pts) | Fraco | 6–10 | 24–34 | já existe |
| 4 | Inteligência (pts) | Fraco | 8–14 | 36–48 | já existe |
| 5 | Arcano (pts) | Fraco | 8–14 | 36–48 | já existe |
| 6 | Vitalidade (pts) | Fraco | 8–14 | 36–48 | já existe |
| 7 | Vigor (pts) | Fraco | 8–14 | 36–48 | já existe |
| 8 | HP máximo (pts) | Fraco | 60–110 | 420–600 | já existe |
| 9 | Força (%) | Médio | 0,5–1 | 2,5–3,5 | já existe |
| 10 | Inteligência (%) | Médio | 0,5–1 | 2,5–3,5 | já existe |
| 11 | Vitalidade (%) | Médio | 0,5–1 | 2,5–3,5 | já existe |
| 12 | Vigor (%) | Médio | 0,5–1 | 2,5–3,5 | já existe |
| 13 | Agilidade (%) | Médio | 0,5–1 | 2,5–3,5 | já existe |
| 14 | HP máximo (%) | Médio | 0,5–1 | 2,5–4 | já existe |
| 15 | Dano físico (%) | Médio | 0,5–1 | 2–3 | já existe |
| 16 | Dano mágico (%) | Médio | 0,5–1 | 2–3 | já existe |
| 17 | Chance de crítico (pts %) | Médio | 0,3–0,6 | 1,5–2,5 | já existe |
| 18 | Chance de aplicar status (pts %) | Médio | 0,5–1 | 2,5–4 | já existe |
| 19 | Dano elemental (%) | Médio | 0,5–1 | 2,5–4 | já existe |
| 20 | Cura recebida (%) | Médio | 1–2 | 6–9 | gancho novo |
| 21 | Sobreescudo no começo da luta (% do HP) | Médio | 0,5–1 | 2,5–4 | já existe |
| 22 | Ouro ganho (%) | Médio | 1–2 | 6–9 | já existe |
| 23 | XP ganho (%) | Médio | 1–2 | 6–9 | já existe |
| 24 | Iniciativa (pts) | Médio | 1–2 | 5–8 | gancho novo |
| 25 | Dano crítico (%) | Forte | 1–2 | 6–9 | já existe |
| 26 | Penetração de defesa (%) | Forte | 0,5–1 | 3–4,5 | gancho novo |
| 27 | Penetração de resistência mágica (%) | Forte | 0,5–1 | 3–4,5 | gancho novo |
| 28 | Dano contra chefes (%) | Forte | 0,5–1 | 2,5–4 | já existe |
| 29 | Dano em alvo com pouca vida (abaixo de 30%) (%) | Forte | 1–2 | 6–9 | já existe |
| 30 | Dano da Habilidade Especial (%) | Forte | 1–2 | 6–9 | já existe |
| 31 | Dano da Ultimate (%) | Forte | 1–2 | 6–9 | já existe |
| 32 | Dano dos status que você aplica (%) | Forte | 1–2 | 6–10 | já existe |
| 33 | Mitigação (%) | Forte | 0,3–0,6 | 1,5–2,5 | já existe |
| 34 | Sobreescudo máximo (%) | Forte | 1–2 | 6–10 | já existe |
| 35 | Redução de dano físico (%) | Forte | 0,5–1 | 2,5–4 | já existe |
| 36 | Redução de dano mágico (%) | Forte | 0,5–1 | 2,5–4 | já existe |
| 37 | Resistência elemental (todos) (%) | Forte | 0,5–1 | 2,5–4 | já existe |
| 38 | Resistência a status (%) | Forte | 1–2 | 6–10 | gancho novo |
| 39 | Redução de dano de crítico (%) | Forte | 1–2 | 6–10 | gancho novo |
| 40 | Cura ao vencer a luta (% do HP) | Forte | 0,5–1 | 3–5 | gancho novo |
| 41 | Redução da recarga da habilidade racial (rodadas) | Forte | 0,1–0,2 | 0,6–1 | gancho novo |
| 42 | Dano final (%) | Cobiçado | 0,3–0,5 | 1,2–2 | gancho novo |
| 43 | Roubo de vida (%) | Cobiçado | 0,2–0,4 | 1–1,8 | já existe |
| 44 | Regeneração por rodada (% do HP) | Cobiçado | 0,1–0,2 | 0,6–1 | gancho novo |
| 45 | Reflexo de dano (%) | Cobiçado | 0,5–1 | 3–5 | já existe |
| 46 | Chance de repetir o golpe com 50% do dano (%) | Cobiçado | 0,3–0,6 | 1,5–2,5 | gancho novo |
| 47 | Chance de +1 rodada nos status que você aplica (%) | Cobiçado | 1–2 | 8–12 | gancho novo |
| 48 | Contador da Especial começa com +1 (% de chance) | Cobiçado | 2–4 | 15–25 | gancho novo |
| 49 | Chance de material raro (Sorte do caçador) (pts %) | Cobiçado | 0,1–0,2 | 0,6–1 | já existe |
| 50 | Chance de ignorar o primeiro golpe recebido (%) | Cobiçado | 1–2 | 6–10 | gancho novo |

## 5. De onde vêm as gemas
**[Yuri]** Cada vitória nos 20 monstros 10★–12★ dá **1 gema bruta** (**proposta:** garantida). O tipo dela depende da estrela:

| Estrela | Danificada | Bruta | Perfeita |
| --- | --- | --- | --- |
| 10★ | 80% | 19,9% | 0,1% |
| 11★ | 60% | 39% | 1% |
| 12★ | 30% | 65% | 5% |

**Purificação (o gacha) [Yuri]:** cada rolagem purifica **1 gema bruta** e custa ouro (Danificada 500, Bruta 2.000, Perfeita 5.000). As opções **1x, 10x e 50x** purificam essa quantidade de uma vez, sem bônus escondido.

**Chance de cada raridade [proposta]:** (o exemplo do Yuri para a Danificada tinha Raro 10%; deixei 22% para a curva descer do Comum ao Divino; diga se quer outro valor)

| Raridade | Danificada | Bruta | Perfeita |
| --- | --- | --- | --- |
| Comum | 65% | 40% | 25% |
| Raro | 22% | 30% | 28% |
| Muito raro | 9% | 17% | 24% |
| Épico | 2,9% | 9% | 14% |
| Lendário | 1% | 3,5% | 7% |
| Mítico | 0,1% | 0,45% | 1,5% |
| Divino | 0% | 0,05% | 0,5% |

**Pity [Yuri]:** a cada **100** rolagens sem Mítico (ou melhor), a seguinte é **Mítica garantida**. A **Divina garantida** vem com **400 rolagens sem Divino** (100 + 300). Eu li como **dois contadores independentes**; cada um zera quando sai a raridade dele, por sorte ou pelo pity, e a Divina tem prioridade se os dois vencerem na mesma rolagem.
Resultado nas simulações (gema bruta dos drops de cada estrela):

| Estrela | Rolagens por Mítico+ (com pity) | Rolagens por Divino (com pity) | Pó médio por rolagem |
| --- | --- | --- | --- |
| 10★ | 86 | 391 | 5.25 |
| 11★ | 82 | 381 | 5.99 |
| 12★ | 75 | 356 | 7.21 |

Ou seja: **por causa do pity de 100, o jogador passa a ter uma Mítica a cada ~80 rolagens e uma Divina a cada ~370**, quase igual para qualquer estrela. Isso é bem mais generoso que o gacha "natural" (sem pity seria 1 Mítica a cada 220 a 551 rolagens). Com 1 gema por luta, são ~80 lutas por Mítica.
Se achar que ficou fácil, a alavanca é o pity (150 e 600, por exemplo) ou a chance da Mítica nas tabelas. **A tela mostra todas as chances e o contador do pity.**

## 6. Derreter e Lapidar
**Derreter [Yuri]:** só gema **purificada**, e rende **Pó Prismático**. Pó **não cai de monstros**.

| Raridade | Pó ao derreter |
| --- | --- |
| Comum | 1 |
| Raro | 3 |
| Muito raro | 5 |
| Épico | 20 |
| Lendário | 60 |
| Mítico | 120 |
| Divino | 250 |

**Lapidar [Yuri]:** troca **todos** os secundários de uma vez (nunca a habilidade principal) e custa **Pó + ouro**. Dá para **travar** secundários com **Selo de Fixação** (cai dos 8 monstros 11★ e 12★), e cada travado multiplica o custo (pó e ouro). Pode travar no máximo todos menos 1. O **Selo de Fixação [proposta]**: 5% por vitória na 11★ e 8% na 12★.

**Custos [proposta]:** o pó médio por rolagem subiu para **7,2** na 12★ (por causa do pity), então aumentei o custo em Pó para o jogador continuar precisando derreter bastante:

| Gema | Secundários | Pó | Ouro | Gemas derretidas (drop da 12★) |
| --- | --- | --- | --- | --- |
| Raro | 1 | 20 | 2.000 | ≈ 3 |
| Muito raro | 1 | 40 | 4.000 | ≈ 6 |
| Épico | 2 | 110 | 10.000 | ≈ 15 |
| Lendário | 3 | 300 | 25.000 | ≈ 42 |
| Mítico | 4 | 720 | 60.000 | ≈ 100 |
| Divino | 5 | 1700 | 150.000 | ≈ 236 |

Com travas (multiplica Pó e ouro; os Selos são à parte):

| Travados | Multiplicador de Pó e de ouro | Selos de Fixação |
| --- | --- | --- |
| 0 | ×1 | 0 |
| 1 | ×2 | 1 |
| 2 | ×4 | 3 |
| 3 | ×8 | 9 |
| 4 | ×16 | 27 |

## 7. Equilíbrio **[proposta]**
- **Tudo soma no grupo da regra 1.2.2** (teto de 80% de redução). Os bônus de gema entram num grupo **"Gemas"** com teto próprio (inicial, a discutir): dano final +12%, dano crítico +40%, chance de crítico +15 pts, roubo de vida +8%, mitigação +10%, regeneração +4% por rodada, reflexo de dano +20%.
- **Pontos de atributo** de gema entram nos atributos efetivos; proponho **antes** dos bônus em % (o % incide sobre o total).
- **Calibrar por simulação** o "tudo no máximo" (11 encaixes Divinos × 5 secundários, T4 incluso) contra os monstros 12★ e os chefes antes de liberar. Alavancas, em ordem: tetos, valores Divinos, chance dos T4, pity.

## 8. Mercado e Loja
- **Gema purificada vende no Mercado** (jogador para jogador, que já existe: nível 10, ouro **ou** Diamantes à escolha do vendedor, sem taxa, anúncio de 7 dias). Entra como **categoria nova "Gema"**; a **gema equipada não pode ser vendida** (tira primeiro, é grátis). **Gema bruta** não é vendável entre jogadores (só a Loja a vende).
- **Loja:** gema bruta em Diamantes (Danificada 10, Bruta 40, Perfeita 250; até 20 por dia de cada). As **chances da Purificação ficam visíveis** e a idade mínima (`idadeMinima`) segue valendo.
- **Atenção [proposta]:** o Mercado e a Loja juntos permitem comprar poder com Diamantes. É o que o Yuri pediu; o teto de gemas e a simulação de equilíbrio (G6) são o que protegem o jogo.

## 9. Dados e código (resumo)
- `src/rules/gemas.ts`: tipos, raridades, tabelas de chance, as 50 definições de bônus, custos, pity, derretimento; testes de distribuição com semente.
- **Personagem:** `gemas: Record<id, { tipo, raridade, habilidadeId, secundarios: [{ bonusId, valor }] }>`, `gachaGemas: { semMitico, semDivino }`; no `inventario`: brutas (3 tipos), `po-prismatico`, `selo-de-fixacao`.
- **Equipamento:** `engastes: (gemaId | null)[]` em cada arma e peça (encaixes pela tabela da seção 2). **Sem migração** (campo ausente = sem gemas).
- **Servidor** (uma transação por operação, com idempotência e extrato): `comprarGemaBruta`, `purificarGemas(tipo, quantidade)`, `derreterGema`, `lapidarGema(travados)`, `engastarGema`, `desengastarGema`; mais a categoria `gema` no Mercado. A semente do sorteio é gravada no servidor.
- **Ficha:** `calcularFichaEquipamento` soma as gemas aos níveis de habilidade e aos atributos antes dos tetos.

## 10. Telas
- **Ferreiro, aba nova "Gemas"** com 3 áreas: **Purificar** (1x/10x/50x, chances e contador do pity), **Lapidar** (secundários com cadeado e custo ao vivo) e **Derreter**.
- **Detalhe da arma e da peça:** os encaixes e o antes/depois ao engastar. **Ficha:** habilidades "nível 6/7 (4 da armadura + 2 de gema)". **Mochila:** gemas com filtros por tipo, raridade e habilidade. **Loja e Mercado:** gema bruta e gema purificada.
- Cenas de prévia: `gemas`, `purificar`, `lapidar`, `engaste`, com print a cada passo.

## 11. Fases de construção **[proposta]**
| Fase | Entrega | Print |
| --- | --- | --- |
| G0 | ~~Aprovar as perguntas e a classificação~~ **feito em 02/12/2026** | (documento) |
| G1 | `rules/gemas.ts`, tabelas e sorteio com semente, testes de distribuição | (testes) |
| G2 | Personagem, encaixes por peça (8 e 11), engastar e tirar, soma na ficha e na ficha de combate (ganchos novos um a um) | Detalhe da peça e da arma, Ficha |
| G3 | Drop de gema bruta nos 20 monstros, Loja, Purificação 1x/10x/50x, pity e tela de chances | Aba Gemas: Purificar |
| G4 | Derreter, Pó Prismático, Lapidação com travas e Selo de Fixação (drop 11★ e 12★) | Aba Gemas: Lapidar e Derreter |
| G5 | Mercado de gemas e Mochila com filtros | Mercado, Mochila |
| G6 | **Balanceamento geral** por simulação, ajuste de custos, tetos e pity | relatório |

## 12. Decisões finais e o que resta (02/12/2026)
**[Yuri] aprovado:**
1. As **24 exclusivas de conjunto** ficam **só nas armaduras**.
2. **Pity com dois contadores** independentes (Mítico em 100, Divino em 400).
3. Pontos de atributo da gema somam **antes** dos bônus em %.
4. **Classificação** das habilidades (Anexos A e B) aprovada.
5. **Tetos** do grupo "Gemas" (seção 7) aprovados como ponto de partida.
6. **Olhar do Abismo** vira "+% de dano contra monstros 10★–12★".
7. **Gema bruta não é vendável** entre jogadores.
8. **Gemas como recompensa dos modos novos:** decidir quando formos construí-los.
9. **As habilidades das gemas (inclusive as 30 de assinatura) valem em TODOS os modos**, nenhuma é exclusiva de um modo.
10. **As 30 habilidades de assinatura só podem cair como habilidade principal**, nunca como atributo secundário (os secundários saem só da lista de 50 bônus).

**Consequência da decisão 9 [a tratar na G2]:** Quebra-Barreira (22), Janela de Ouro (23) e Ruptura Elemental (24) dependiam da Barreira/Sobreescudo da Sombra do Apocalipse. Para valerem em qualquer modo, **proponho** redefini-las sem depender da Barreira: efeito igual contra **qualquer monstro com Sobreescudo/escudo** (quebra mais rápido) e, **contra alvo sem escudo**, um bônus fixo menor (ex.: Quebra-Barreira: +dano contra alvo com mais de 50% de vida). Os números entram como "proposta, a confirmar" quando formos implementar. Cada gema assinatura é então ativada **conforme o gancho dela existe no motor**, e não por modo.

## Anexo A: classificação das 82 habilidades de armadura do gacha **[proposta]**
T1 23 · T2 27 · T3 26 · T4 6. Tipo: Ofensiva (ataque físico e especiais), Mágica (ataques elementais e acúmulo de status), Defensiva (resistências, vida, esquiva) e Suporte (ambiente, adições, coleta).

| Habilidade | Tipo | Categoria | Nível máx. | Situação |
| --- | --- | --- | --- | --- |
| Desempenho Máximo | Ofensiva | T4 | 3 | já vale no combate |
| Exploração de Fraqueza | Ofensiva | T4 | 3 | já vale no combate |
| Olho Crítico | Ofensiva | T4 | 7 | já vale no combate |
| Reforço Crítico | Ofensiva | T4 | 3 | precisa de gancho |
| Reforço de Ataque | Ofensiva | T4 | 7 | já vale no combate |
| Poder Máximo | Suporte | T4 | 5 | já vale no combate |
| Bloqueio | Defensiva | T3 | 5 | precisa de gancho |
| Bênção Divina | Defensiva | T3 | 5 | já vale no combate |
| Reforço de Defesa | Defensiva | T3 | 7 | já vale no combate |
| Reforço de Vida | Defensiva | T3 | 3 | já vale no combate |
| Sobrevivente | Defensiva | T3 | 3 | já vale no combate |
| Ataque de Dragão | Mágica | T3 | 6 | já vale no combate |
| Ataque de Fogo | Mágica | T3 | 6 | já vale no combate |
| Ataque de Gelo | Mágica | T3 | 6 | já vale no combate |
| Ataque de Raio | Mágica | T3 | 6 | já vale no combate |
| Ataque de Água | Mágica | T3 | 6 | já vale no combate |
| Bombardeiro | Mágica | T3 | 5 | já vale no combate |
| Agitador | Ofensiva | T3 | 7 | já vale no combate |
| Brilho Crítico | Ofensiva | T3 | 3 | precisa de gancho |
| Coalescência | Ofensiva | T3 | 3 | já vale no combate |
| Heroísmo | Ofensiva | T3 | 7 | já vale no combate |
| Indignação | Ofensiva | T3 | 5 | já vale no combate |
| Ladrão de Vigor | Ofensiva | T3 | 5 | precisa de gancho |
| Poder de Diablos | Ofensiva | T3 | 3 | já vale no combate |
| Quebra-parte | Ofensiva | T3 | 3 | já vale no combate |
| Saque Crítico | Ofensiva | T3 | 3 | precisa de gancho |
| Aura Gélida | Suporte | T3 | 4 | precisa de gancho |
| Chama Restauradora | Suporte | T3 | 3 | precisa de gancho |
| Frenesi | Suporte | T3 | 3 | precisa de gancho |
| Fulgor Crítico | Suporte | T3 | 4 | precisa de gancho |
| Ressuscitar | Suporte | T3 | 1 | precisa de gancho |
| Surto de Vigor | Suporte | T3 | 3 | precisa de gancho |
| Aumento de Regeneração | Defensiva | T2 | 3 | já vale no combate |
| Bateria | Defensiva | T2 | 5 | precisa de gancho |
| Espancador | Defensiva | T2 | 1 | já vale no combate |
| Extensor de Agilidade | Defensiva | T2 | 3 | já vale no combate |
| Resistência a Dragão | Defensiva | T2 | 3 | já vale no combate |
| Resistência a Fogo | Defensiva | T2 | 3 | já vale no combate |
| Resistência a Gelo | Defensiva | T2 | 3 | já vale no combate |
| Resistência a Raio | Defensiva | T2 | 3 | já vale no combate |
| Resistência a Água | Defensiva | T2 | 3 | já vale no combate |
| Velocidade de Regeneração | Defensiva | T2 | 3 | precisa de gancho |
| Ataque de Explosão | Mágica | T2 | 4 | já vale no combate |
| Ataque de Paralisia | Mágica | T2 | 4 | já vale no combate |
| Ataque de Sono | Mágica | T2 | 4 | já vale no combate |
| Ataque de Veneno | Mágica | T2 | 4 | já vale no combate |
| Atordoante | Ofensiva | T2 | 5 | já vale no combate |
| Bloqueio Ofensivo | Ofensiva | T2 | 3 | precisa de gancho |
| Fortificar | Ofensiva | T2 | 1 | precisa de gancho |
| No Ar | Ofensiva | T2 | 1 | já vale no combate |
| Adição de Explosão | Suporte | T2 | 1 | já vale no combate |
| Adição de Paralisia | Suporte | T2 | 1 | já vale no combate |
| Adição de Sono | Suporte | T2 | 1 | já vale no combate |
| Adição de Veneno | Suporte | T2 | 1 | já vale no combate |
| Artesanato | Suporte | T2 | 5 | já vale no combate |
| Aumento de Bloqueio | Suporte | T2 | 1 | já vale no combate |
| Polimento Protetor | Suporte | T2 | 1 | precisa de gancho |
| Reforço Não Elemental | Suporte | T2 | 1 | já vale no combate |
| Regeneração Veloz | Suporte | T2 | 1 | precisa de gancho |
| Pouso Seguro | Defensiva | T1 | 1 | precisa de gancho |
| Resistência a Atordoamento | Defensiva | T1 | 3 | já vale no combate |
| Resistência a Eflúvios | Defensiva | T1 | 3 | já vale no combate |
| Resistência a Explosão | Defensiva | T1 | 3 | já vale no combate |
| Resistência a Flagelo | Defensiva | T1 | 3 | já vale no combate |
| Resistência a Paralisia | Defensiva | T1 | 3 | já vale no combate |
| Resistência a Sangramento | Defensiva | T1 | 3 | já vale no combate |
| Resistência a Sono | Defensiva | T1 | 3 | já vale no combate |
| Resistência a Veneno | Defensiva | T1 | 3 | já vale no combate |
| Antifrio | Suporte | T1 | 1 | já vale no combate |
| Antivento | Suporte | T1 | 5 | já vale no combate |
| Bloqueio de Calor | Suporte | T1 | 1 | já vale no combate |
| Botânica | Suporte | T1 | 4 | depende de sistema futuro |
| Caçador de Mel | Suporte | T1 | 1 | depende de sistema futuro |
| Cientista | Suporte | T1 | 1 | depende de sistema futuro |
| Detector | Suporte | T1 | 1 | depende de sistema futuro |
| Entomologista | Suporte | T1 | 3 | já vale no combate |
| Especialista em Eflúvios | Suporte | T1 | 1 | já vale no combate |
| Geologia | Suporte | T1 | 3 | depende de sistema futuro |
| Mestre de Coleta | Suporte | T1 | 1 | depende de sistema futuro |
| Mobilidade Aquática/Polar | Suporte | T1 | 3 | já vale no combate |
| Resistência a Tremor | Suporte | T1 | 3 | já vale no combate |
| Sorte do Forrageador | Suporte | T1 | 1 | depende de sistema futuro |

## Anexo B: as 30 gemas de assinatura **[proposta]**
| # | Gema de assinatura | Tipo | Categoria |
| --- | --- | --- | --- |
| 1 | Couraça Abissal | Defensiva | T3 |
| 2 | Pele de Obsidiana | Defensiva | T3 |
| 3 | Garra Rasgante | Ofensiva | T3 |
| 4 | Veneno Abissal | Mágica | T3 |
| 5 | Brasa Voraz | Mágica | T3 |
| 6 | Mordida Congelante | Mágica | T3 |
| 7 | Véu das Sombras | Defensiva | T2 |
| 8 | Coração de Magma | Defensiva | T3 |
| 9 | Olhar do Abismo (redesenhar, ver 3.3) | Ofensiva | T2 |
| 10 | Seiva Vital | Defensiva | T2 |
| 11 | Casca Viva | Defensiva | T3 |
| 12 | Raiz Profunda | Defensiva | T2 |
| 13 | Floresta Eterna | Defensiva | T3 |
| 14 | Pressa Fatal | Ofensiva | T3 |
| 15 | Ritmo Furioso | Ofensiva | T3 |
| 16 | Golpe de Misericórdia | Ofensiva | T3 |
| 17 | Sede de Velocidade | Suporte | T2 |
| 18 | Concentração Total | Ofensiva | T4 |
| 19 | Derradeiro | Ofensiva | T4 |
| 20 | Mestre das Rodadas | Defensiva | T3 |
| 21 | Memória Perfeita | Suporte | T3 |
| 22 | Quebra-Barreira | Ofensiva | T3 |
| 23 | Janela de Ouro | Ofensiva | T3 |
| 24 | Ruptura Elemental | Mágica | T4 |
| 25 | Marca do Apocalipse | Suporte | T3 |
| 26 | Prisma Elemental | Mágica | T4 |
| 27 | Escudo Prismático | Defensiva | T3 |
| 28 | Eco Elemental | Mágica | T4 |
| 29 | Fenda Estável | Suporte | T3 |
| 30 | Dimensão Própria | Suporte | T2 |

## Anexo C: o que muda nos outros documentos
- `ROADMAP_GRAU_2.md`: a Fase B vira este planejamento; as Fases C, D e E (os novos modos e as mecânicas) **voltam ao plano com a fonte original**; sem Abissais, o antigo "modo 3" some e as mecânicas do personagem continuam em fases separadas.
- `GRAU_2_MODOS_E_MECANICAS.md`: sem **Monstros Abissais e afixos**. As "gemas de Abissais" da seção 3 dele ficam obsoletas.
- `GEMAS_E_HABILIDADES_EXCLUSIVAS.md`: as 30 viram habilidades principais possíveis; as fontes por Abissal e por modo ficam substituídas pelo gacha.

## 13. Estado do motor (02/12/2026)

- **Tudo no motor:** as 18 habilidades de armadura com `ajusteNoMotor` **já eram aplicadas** (a marca `situacao` estava desatualizada e foi corrigida), as **30 gemas de assinatura** e os **14 bônus de gancho** agora têm efeito no combate. Entram no sorteio: **75 habilidades de armadura + 30 de assinatura + os 50 bônus**.
- **Fora do sorteio:** as **7 habilidades de coleta** (dependem de um sistema de coleta/mundo que o jogo ainda não tem).
- **Como o motor lê:** as gemas viajam no mesmo mapa `habilidadesArmadura` do equipamento, com chaves `gema-<nome>` (nível 1–3) e `bonus:<id>` (valor somado). Código em `src/game/combate/gemasCombate.ts` (funções puras, com testes).
- **Dano das gemas** é um grupo multiplicativo próprio ("Gemas"), separado da regra 1.2.2. **Tetos do grupo** (aprovados): dano final +12%, dano crítico +40%, chance de crítico +15 pts, roubo de vida +8%, mitigação +10%, regeneração +4%/rodada, reflexo +20%.
- **Falta (G2):** engastar/tirar, somar as gemas equipadas no mapa da ficha (com os tetos) e informar `estrelaDoMonstro` nas Caçadas (Olhar do Abismo).

## 14. G2, o servidor (02/12/2026)

- **O que existe:** comprar gema bruta (Diamantes, 20 por estado por dia), purificar (1, 10 ou 50, com pity), derreter em Pó, lapidar (com travas e Selos), engastar e tirar. Cada uma é uma transação (`src/server/gemas.ts`, rotas em `/api/gemas/*`); as regras puras estão em `src/game/gemasPersonagem.ts`.
- **Onde ficam as coisas:** gema bruta, Pó Prismático e Selo de Fixação são itens do inventário (`gema-bruta-danificada`, `gema-bruta`, `gema-bruta-perfeita`, `po-prismatico`, `selo-de-fixacao`). As gemas purificadas ficam em `gemas` no personagem (até 300) e o encaixe guarda os ids em `gemas` da arma ou da peça. O pity e a loja do dia ficam em `pityDeGemas` e `lojaDeGemas`.
- **Encaixes:** Mítico e Divino (arma 1/2, elmo 1/1, peitoral 2/3, luvas 1/1, perneiras 2/2, botas 1/2; 8 e 11 no total). O espaço que o jogo chama de **botas** era "grevas" nas regras; corrigido.
- **Gema só vale se estiver engastada no que está equipado.** A habilidade principal soma 1 nível (junto com as das peças, até o máximo) e os secundários entram no mapa de habilidades como `bonus:<id>`.
- **Equipamento com gema não recicla** (tire as gemas antes). Engastar e tirar são de graça (proposta, a confirmar).
- **Descoberta importante:** 27 dos 50 bônus secundários estavam marcados como "o motor já aplica", mas **não tinham nenhum efeito** (só existia um equivalente em armaduras ou no personagem). Agora todos têm: os de atributo, HP, dano %, resistência, Sobreescudo, XP, ouro e material raro entram na ficha; os de combate (dano elemental, da Especial, da Ultimate, contra alvo com pouca vida, redução de dano físico/mágico, dano dos status) o motor lê; "dano contra chefes" soma na maestria de chefes. Um teste confere que **cada um dos 50 tem efeito**.
- **Tetos novos (proposta, a confirmar na G6):** além dos 7 aprovados, cada bônus ganhou um teto para 11 encaixes cheios não estourarem o jogo (ex.: dano físico e mágico +25%, dano elemental +20%, atributo % +15%, XP e ouro +20%). Estão em `TETOS_DO_GRUPO_GEMAS`.
- **Drops:** cada vitória na Caçada 10★ a 12★ dá 1 gema bruta (estado por estrela) e, na 11★ e 12★, 5% e 8% de Selo de Fixação. **Olhar do Abismo** já funciona: o monstro de Caçada leva a estrela no combate.

## 15. G2, as telas (02/12/2026)

- **Onde se engasta:** na **Forja** (aba "Minhas", ao escolher a arma) e em **Armaduras** (aba "Minhas", ao escolher a peça), no quadro "Encaixes". Só armas e peças Míticas (8 encaixes) e Divinas (11) têm encaixes; só vale a gema engastada no que está equipado. A tela de Gemas aponta para os dois lugares.
- **Tela de Gemas** (`/gemas`): abas "Purificar" (×1, ×10, ×50, com a garantia de Mítico e Divino à vista) e "Minhas gemas" (filtro Todas/Livres/Engastadas, detalhe, Lapidar com travas e Derreter com confirmação).
- **Loja de gemas** (decidido pelo Yuri em 02/12/2026): fica no **Resgate**, na aba "Gemas" (gemas brutas por Diamantes, limite diário). Saiu da tela de Gemas.
- **Arte (provisória, `scripts/arte/gemas.px.js`):** quatro formatos, um por tipo (ofensiva = cristal pontudo, defensiva = hexágono, mágica = gota, suporte = losango com cruz), e sete cores, uma por raridade (cinza, verde, azul, roxo, laranja-ouro, vermelho, branco-pérola): 28 ícones. A moldura do slot continua na cor da raridade.

### Ajustes de 02/12/2026 (Yuri)

- **Menu:** as Gemas ficam no Hub do Ferreiro, como o 3º card, abaixo de Armadura (no lugar do antigo "Cosmético, em breve", que foi renomeado).
- **Tela de Gemas:** as abas são Purificar, Minhas gemas e **Lapidar**. A Lapidação acontece só na aba Lapidar (escolhe a gema, trava os bônus, vê o custo e o "antes" depois de lapidar); no detalhe da gema há o atalho "Lapidar esta gema".
- **Ficha do personagem:** ao tocar num equipamento (aba Equipamentos), o pop-up tem duas abas, **Item** e **Gemas**, e a segunda engasta e tira gemas do item escolhido (só Míticos e Divinos têm encaixes). A Forja e Armaduras continuam com o quadro Encaixes.
