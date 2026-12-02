# Gemas e Engastes: planejamento completo

Versão de 02/12/2026. **Substitui `GEMAS_PROPOSTA.md`** (a "Lapidação de 3 opções" e as propostas de cor nos encaixes e de pena saem). Este documento junta as
decisões do Yuri de 02/12/2026 (marcadas **[Yuri]**) e as minhas propostas para o que faltava (marcadas **[proposta]**, a confirmar). Todas as tabelas de números foram
calculadas por script e são ponto de partida: o equilíbrio fino fica para a fase de balanceamento.

## 0. O que o Yuri decidiu (resumo)
- **[Yuri]** Toda gema vem de **sorteio**. Ela tem 4 características independentes: **tipo**, **raridade**, **habilidade principal** e **atributos secundários**.
- **[Yuri]** Raridades: Comum, Raro, Muito raro, Épico, Lendário, Mítico e Divino (as que o jogo já usa; **sem Incomum**). Atributos secundários: **0, 1, 1, 2, 3, 4 e 5**.
- **[Yuri]** A raridade **não muda o nível da habilidade** (sempre 1 nível): ela muda **quais habilidades** podem vir (as mais desejáveis saem mais fácil nas raridades altas) e **quantos e quão fortes** são os secundários.
- **[Yuri]** Os encaixes aceitam **qualquer gema**, de qualquer tipo e raridade, em qualquer equipamento.
- **[Yuri]** **Todas** as habilidades entram no gacha (as 61 de armadura e as 30 de assinatura). **Não há Monstros Abissais, afixos nem modos novos**: o que seria dos modos novos vira itens novos ou melhorias dos antigos.
- **[Yuri]** Os 20 monstros 10★–12★ dão a gema bruta. Gema bruta **pode ser comprada** (a purificada, não). Gemas **não ficam presas ao personagem**: tirar é grátis, trocar a qualquer hora, e **podem ser vendidas**.
- **[Yuri]** Pó Prismático, Selo de Fixação e a aba nova do Ferreiro foram aprovados com esses nomes (a aba está em aberto, ver seção 11).

## 1. A gema, em 4 características
1. **Tipo** (sorteado): **Ofensiva, Defensiva, Mágica ou Suporte**. Define de qual lista saem a habilidade principal e os secundários.
2. **Raridade** (sorteada na Purificação): define quantos secundários (0 a 5), a força deles e quais habilidades podem vir.
3. **Habilidade principal** (sorteada, **nunca muda**): uma das 91 (61 de armadura e 30 de assinatura). Vale **1 nível** e soma com os níveis da armadura até o `nivelMaximo`, como já funciona.
4. **Atributos secundários** (sorteados, **trocados na Lapidação**): de 0 a 5, da lista da seção 5.

Exemplo, uma gema **Divina Ofensiva**: *Reforço de Ataque 1* · +40 Força · +2% de crítico · +2% de Vitalidade · +1,5% de dano final · +30 de Vigor.
(Pelas regras abaixo, "Vitalidade" e "Vigor" só aparecem em gema Ofensiva se você aprovar essas duas linhas como Ofensivas; proponho Vitalidade e Vigor como **Defensivos**
e dar à Ofensiva, no lugar, Agilidade e Sorte. Se quiser misturar, é só marcar o bônus com mais de um tipo, como já fiz em vários.)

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

- Cada encaixe aceita qualquer gema. O mesmo equipamento pode repetir a mesma habilidade em encaixes diferentes (o `nivelMaximo` segura o excesso).
- **Pendente:** as armas e armaduras Épicas e Lendárias (que antes tinham 1 e 2 encaixes) mantêm encaixes ou passam a ter 0? (seção 12)
- O número de encaixes **muda os números anteriores**: no máximo, 8 gemas × 5 secundários = **40 atributos** (Mítico) e 11 × 5 = **55** (Divino).
  O Yuri já avisou que isso pede balanceamento geral; a seção 8 traz os tetos que proponho.

## 3. A habilidade principal depende da raridade **[proposta]**
Cada uma das 91 habilidades ganha uma **categoria de desejo**: **T1 básica, T2 útil, T3 forte, T4 cobiçada** (Reforço de Ataque, por exemplo, é T4). Eu classifico as 91 e você revisa.
A chance de cada categoria muda com a raridade da gema. Dentro da categoria, todas valem igual (e só as do **tipo** sorteado entram).

| Raridade da gema | T1 básica | T2 útil | T3 forte | T4 cobiçada |
| --- | --- | --- | --- | --- |
| Comum | 70% | 30% | 0% | 0% |
| Raro | 55% | 35% | 10% | 0% |
| Muito raro | 40% | 40% | 18% | 2% |
| Épico | 25% | 40% | 28% | 7% |
| Lendário | 10% | 30% | 40% | 20% |
| Mítico | 0% | 15% | 45% | 40% |
| Divino | 0% | 5% | 35% | 60% |

Ordem do sorteio ao purificar: **1) raridade** (tabela da seção 6) → **2) tipo** (25% cada) → **3) habilidade principal** (tabela acima) → **4) secundários** (seção 5).

## 4. Os atributos secundários: 50 bônus **[proposta]**
São **50 bônus**: 18 servem à Ofensiva, 18 à Mágica, 19 à Defensiva e 16 ao Suporte (vários servem a mais de um tipo). Por força:
8 fracos, 16 médios, 17 fortes e 9 cobiçados. **14 precisam de gancho novo no motor** (os demais já existem); os ganchos entram um por vez, com o golden master verde.

- **O que vale em cada raridade:** quanto mais alta a raridade da gema, maior a chance dos bônus fortes **e** maior o valor. O valor é sorteado entre o mínimo e o máximo; o intervalo de cada
  raridade fica entre o do Raro e o do Divino (**interpolação linear em 6 passos**: Raro, Muito raro, Épico, Lendário, Mítico, Divino).
- **Sem repetição** na mesma gema. Só entram bônus do **tipo** da gema.

| Raridade | Fracos | Médios | Fortes | Cobiçados |
| --- | --- | --- | --- | --- |
| Raro | 70% | 30% | 0% | 0% |
| Muito raro | 55% | 35% | 10% | 0% |
| Épico | 35% | 40% | 22% | 3% |
| Lendário | 20% | 35% | 35% | 10% |
| Mítico | 8% | 27% | 40% | 25% |
| Divino | 0% | 15% | 45% | 40% |

| # | Bônus | Tipos | Força | Raro (mín–máx) | Divino (mín–máx) | Motor |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Força (pts) | Ofensiva | Fraco | 8–14 | 36–48 | já existe |
| 2 | Agilidade (pts) | Ofensiva, Suporte | Fraco | 8–14 | 30–42 | já existe |
| 3 | Sorte (pts) | Ofensiva, Suporte | Fraco | 6–10 | 24–34 | já existe |
| 4 | Inteligência (pts) | Mágica | Fraco | 8–14 | 36–48 | já existe |
| 5 | Arcano (pts) | Mágica | Fraco | 8–14 | 36–48 | já existe |
| 6 | Vitalidade (pts) | Defensiva | Fraco | 8–14 | 36–48 | já existe |
| 7 | Vigor (pts) | Defensiva | Fraco | 8–14 | 36–48 | já existe |
| 8 | HP máximo (pts) | Defensiva | Fraco | 60–110 | 420–600 | já existe |
| 9 | Força (%) | Ofensiva | Médio | 0,5–1 | 2,5–3,5 | já existe |
| 10 | Inteligência (%) | Mágica | Médio | 0,5–1 | 2,5–3,5 | já existe |
| 11 | Vitalidade (%) | Defensiva | Médio | 0,5–1 | 2,5–3,5 | já existe |
| 12 | Vigor (%) | Defensiva | Médio | 0,5–1 | 2,5–3,5 | já existe |
| 13 | Agilidade (%) | Ofensiva, Suporte | Médio | 0,5–1 | 2,5–3,5 | já existe |
| 14 | HP máximo (%) | Defensiva | Médio | 0,5–1 | 2,5–4 | já existe |
| 15 | Dano físico (%) | Ofensiva | Médio | 0,5–1 | 2–3 | já existe |
| 16 | Dano mágico (%) | Mágica | Médio | 0,5–1 | 2–3 | já existe |
| 17 | Chance de crítico (pts %) | Ofensiva, Mágica | Médio | 0,3–0,6 | 1,5–2,5 | já existe |
| 18 | Chance de aplicar status (pts %) | Ofensiva, Mágica, Suporte | Médio | 0,5–1 | 2,5–4 | já existe |
| 19 | Dano elemental (%) | Mágica | Médio | 0,5–1 | 2,5–4 | já existe |
| 20 | Cura recebida (%) | Defensiva, Suporte | Médio | 1–2 | 6–9 | gancho novo |
| 21 | Sobreescudo no começo da luta (% do HP) | Defensiva, Suporte | Médio | 0,5–1 | 2,5–4 | já existe |
| 22 | Ouro ganho (%) | Suporte | Médio | 1–2 | 6–9 | já existe |
| 23 | XP ganho (%) | Suporte | Médio | 1–2 | 6–9 | já existe |
| 24 | Iniciativa (pts) | Suporte | Médio | 1–2 | 5–8 | gancho novo |
| 25 | Dano crítico (%) | Ofensiva, Mágica | Forte | 1–2 | 6–9 | já existe |
| 26 | Penetração de defesa (%) | Ofensiva | Forte | 0,5–1 | 3–4,5 | gancho novo |
| 27 | Penetração de resistência mágica (%) | Mágica | Forte | 0,5–1 | 3–4,5 | gancho novo |
| 28 | Dano contra chefes (%) | Ofensiva, Mágica | Forte | 0,5–1 | 2,5–4 | já existe |
| 29 | Dano em alvo com pouca vida (abaixo de 30%) (%) | Ofensiva | Forte | 1–2 | 6–9 | já existe |
| 30 | Dano da Habilidade Especial (%) | Ofensiva, Mágica | Forte | 1–2 | 6–9 | já existe |
| 31 | Dano da Ultimate (%) | Ofensiva, Mágica | Forte | 1–2 | 6–9 | já existe |
| 32 | Dano dos status que você aplica (%) | Mágica, Suporte | Forte | 1–2 | 6–10 | já existe |
| 33 | Mitigação (%) | Defensiva | Forte | 0,3–0,6 | 1,5–2,5 | já existe |
| 34 | Sobreescudo máximo (%) | Defensiva | Forte | 1–2 | 6–10 | já existe |
| 35 | Redução de dano físico (%) | Defensiva | Forte | 0,5–1 | 2,5–4 | já existe |
| 36 | Redução de dano mágico (%) | Defensiva | Forte | 0,5–1 | 2,5–4 | já existe |
| 37 | Resistência elemental (todos) (%) | Defensiva | Forte | 0,5–1 | 2,5–4 | já existe |
| 38 | Resistência a status (%) | Defensiva, Suporte | Forte | 1–2 | 6–10 | gancho novo |
| 39 | Redução de dano de crítico (%) | Defensiva | Forte | 1–2 | 6–10 | gancho novo |
| 40 | Cura ao vencer a luta (% do HP) | Defensiva, Suporte | Forte | 0,5–1 | 3–5 | gancho novo |
| 41 | Redução da recarga da habilidade racial (rodadas) | Suporte, Mágica | Forte | 0,1–0,2 | 0,6–1 | gancho novo |
| 42 | Dano final (%) | Ofensiva, Mágica | Cobiçado | 0,3–0,5 | 1,2–2 | gancho novo |
| 43 | Roubo de vida (%) | Ofensiva | Cobiçado | 0,2–0,4 | 1–1,8 | já existe |
| 44 | Regeneração por rodada (% do HP) | Defensiva | Cobiçado | 0,1–0,2 | 0,6–1 | gancho novo |
| 45 | Reflexo de dano (%) | Defensiva | Cobiçado | 0,5–1 | 3–5 | já existe |
| 46 | Chance de repetir o golpe com 50% do dano (%) | Ofensiva, Mágica | Cobiçado | 0,3–0,6 | 1,5–2,5 | gancho novo |
| 47 | Chance de +1 rodada nos status que você aplica (%) | Suporte, Mágica | Cobiçado | 1–2 | 8–12 | gancho novo |
| 48 | Contador da Especial começa com +1 (% de chance) | Ofensiva, Mágica, Suporte | Cobiçado | 2–4 | 15–25 | gancho novo |
| 49 | Chance de material raro (Sorte do caçador) (pts %) | Suporte | Cobiçado | 0,1–0,2 | 0,6–1 | já existe |
| 50 | Chance de ignorar o primeiro golpe recebido (%) | Defensiva | Cobiçado | 1–2 | 6–10 | gancho novo |

## 5. De onde vêm as gemas
**[Yuri]** Cada vitória nos 20 monstros 10★–12★ dá gema bruta (**1 por luta**). **[Yuri]** O tipo da bruta depende da estrela:
| Estrela | Danificada | Bruta | Perfeita |
| --- | --- | --- | --- |
| 10★ | 80% | 19,9% | 0,1% |
| 11★ | 60% | 39% | 1% |
| 12★ | 30% | 65% | 5% |

**[proposta]** Dá **1 gema bruta garantida por vitória** (o Yuri disse que "1 gema a cada luta é bom"; se você preferir sorteio, é só trocar o garantido por uma chance). Também **vende-se gema bruta**
na Loja (preços e limite diário na seção 12).

## 6. Purificação (o gacha) **[Yuri + proposta]**
Cada **rolagem** purifica **1 gema bruta**. As opções **1x, 10x e 50x** purificam essa quantidade de uma vez (só comodidade, sem bônus escondido).
**Custo [Yuri]:** a bruta mais ouro (Danificada 500, Bruta 2.000, Perfeita 5.000 por rolagem).

### Chance de cada raridade ao purificar (proposta)

| Raridade | Danificada | Bruta | Perfeita |
| --- | --- | --- | --- |
| Comum | 65% | 40% | 25% |
| Raro | 22% | 30% | 28% |
| Muito raro | 9% | 17% | 24% |
| Épico | 2.9% | 9% | 14% |
| Lendário | 1% | 3.5% | 7% |
| Mítico | 0.1% | 0.45% | 1.5% |
| Divino | 0% | 0.05% | 0.5% |

(O exemplo do Yuri para a Danificada tinha Raro 10%; deixei **22%** para a curva ficar decrescente do Comum ao Divino. Se você queria 10% mesmo, é só dizer e eu redistribuo.)

**Pity [Yuri]:** a cada **500** rolagens sem Mítico (ou melhor), a próxima é **Mítica garantida**; depois **1.000** rolagens sem Divino, a próxima é **Divina garantida**.
Eu li como **dois contadores independentes**, e cada um zera quando sai a raridade dele, por sorte ou pelo pity (ver pergunta 1, seção 12). Média sem pity:

| Estrela | Mítico ou melhor por rolagem | Divino por rolagem | Rolagens por Mítico (média) | Rolagens por Divino (média) |
| --- | --- | --- | --- | --- |
| 10★ | 0.182% | 0.0105% | 551 | 9569 |
| 11★ | 0.275% | 0.0245% | 364 | 4082 |
| 12★ | 0.455% | 0.0575% | 220 | 1739 |

A **tela mostra todas as chances e o contador do pity** (nada escondido).

## 7. Derreter e Lapidar
**Derreter [Yuri]:** só gema **purificada**, e dá **Pó Prismático**. Pó **não cai de monstros**.

| Raridade | Pó ao derreter |
| --- | --- |
| Comum | 1 |
| Raro | 3 |
| Muito raro | 5 |
| Épico | 20 |
| Lendário | 60 |
| Mítico | 120 |
| Divino | 250 |

**Quanto pó cada rolagem rende, em média, se o jogador derreter tudo [proposta, para não ficar fácil lapidar]:**

| Gema bruta | Pó médio por rolagem (se derreter tudo) |
| --- | --- |
| Danificada | 3.06 |
| Bruta | 6.71 |
| Perfeita | 12.34 |
| Média de um drop da 10★ | 3.80 |
| Média de um drop da 11★ | 4.58 |
| Média de um drop da 12★ | 5.90 |

**Lapidar [Yuri]:** troca **todos** os secundários de uma vez (nunca a habilidade principal), custa **Pó Prismático + ouro**. Dá para **travar** secundários com **Selo de Fixação** (cai dos 8 monstros 11★ e 12★), e cada travado
**multiplica o custo**. Pode travar no máximo todos menos 1.

**[proposta]** Custo sem trava, por raridade da gema:

| Gema | Pó (sem trava) | Ouro | Quantas gemas derretidas (drop da 12★) | Secundários |
| --- | --- | --- | --- | --- |
| Raro | 15 | 2.000 | ≈ 3 | 1 |
| Muito raro | 30 | 4.000 | ≈ 5 | 1 |
| Épico | 80 | 10.000 | ≈ 14 | 2 |
| Lendário | 220 | 25.000 | ≈ 37 | 3 |
| Mítico | 520 | 60.000 | ≈ 88 | 4 |
| Divino | 1200 | 150.000 | ≈ 203 | 5 |

Com travas (multiplica o pó e o ouro; os Selos são separados):

| Travados | Multiplicador de Pó e de ouro | Selos de Fixação |
| --- | --- | --- |
| 0 | ×1 | 0 |
| 1 | ×2 | 1 |
| 2 | ×4 | 3 |
| 3 | ×8 | 9 |
| 4 | ×16 | 27 |

Leitura: lapidar uma Épica custa o pó de ~14 gemas derretidas, uma Divina ~200. Como o jogador também **gasta gemas brutas na Purificação**, o pó nunca "sobra" fácil. Se ainda ficar fácil, o ajuste é só nos custos (uma tabela).

**Selo de Fixação [proposta]:** cai com 5% por vitória na 11★ e 8% na 12★ (1 por queda).

## 8. Equilíbrio **[proposta]**
- **Tudo soma no grupo da regra 1.2.2** (teto de 80% de redução). Os % de dano e de resistência das gemas ficam num grupo **"Gemas"** com teto próprio (valores iniciais para discutir):
  dano final +12%, dano crítico +40%, chance de crítico +15 pts, roubo de vida +8%, mitigação +10%, regeneração +4% por rodada, reflexo de dano +20%.
- **Pontos de atributo** de gema entram nos atributos efetivos, depois da Customização e antes dos Cartas da Alma (a ordem exata sai na implementação).
- **Calibrar com simulação** o "tudo no máximo" (11 encaixes Divinos × 5 secundários) contra os monstros 12★ e os chefes, antes de liberar. Se passar, abaixo estão as alavancas, em ordem: tetos, valores Divinos, chance de bônus cobiçado.

## 9. Mercado e Loja
- **Gemas purificadas** podem ser **vendidas**. O jogo já tem o **Mercado** (jogador para jogador) e o **Leilão** (sorteado pelo jogo, nada Mítico); proponho o **Mercado**, em ouro, com taxa igual à dos outros itens.
  Gema **bruta** não é vendável entre jogadores (para a Loja não virar atalho de compra e revenda).
- **Loja:** gema bruta com **Diamantes**. Preços e limite diário na seção 12. As **chances da Purificação ficam visíveis** e a idade mínima do jogo (já existe `idadeMinima`) segue valendo.

## 10. Dados e código (resumo)
- `src/rules/gemas.ts`: tipos, raridades, tabelas de chance, as 50 definições de bônus, custos, pity, derretimento. Tudo com testes de distribuição (milhares de sorteios com semente).
- **Personagem:** `gemas: Record<id, { tipo, raridade, habilidadeId, secundarios: [{ bonusId, valor }] }>`, `gachaGemas: { semMitico, semDivino }`, e no `inventario`: gemas brutas (3 tipos) e `po-prismatico`, `selo-de-fixacao`.
- **Equipamento:** `engastes: (gemaId | null)[]` em cada arma e peça; o número de encaixes vem da raridade e da peça (tabela da seção 2). **Sem migração**: o campo ausente é "sem gemas".
- **Servidor** (uma transação por operação, com idempotência e extrato): `comprarGemaBruta`, `purificarGemas(tipo, quantidade)`, `derreterGema`, `lapidarGema(travados)`, `engastarGema`, `desengastarGema`, mais `venderGema` no Mercado.
  Semente do sorteio gravada no servidor (o cliente não decide).
- **Ficha:** `calcularFichaEquipamento` soma as gemas aos níveis de habilidade e aos atributos antes dos tetos.

## 11. Telas
- **Ferreiro, aba nova** (nome em aberto; sugestão: **"Gemas"**) com 3 áreas: **Purificar** (1x/10x/50x, chances e contador do pity), **Lapidar** (secundários com cadeado, custo ao vivo) e **Derreter**.
- **Detalhe da arma e da peça:** os encaixes (vazios ou com a gema) e o antes/depois do bônus total ao engastar. **Ficha:** habilidades "nível 6/7 (4 da armadura + 2 de gema)".
- **Mochila:** guia de gemas com filtros por tipo, raridade e habilidade. **Loja e Mercado:** gema bruta e gema purificada.
- Cenas de prévia: `gemas`, `purificar`, `lapidar`, `engaste`, com print a cada passo.

## 12. Perguntas que ainda preciso fechar
1. **Pity:** dois contadores independentes (Mítico+ a cada 500; Divino a cada 1.000, cada um zerando ao sair a sua raridade)? Ou Mítico em 500 e Divino em 1.500 contando de uma vez?
2. **Equipamentos Épicos e Lendários:** mantêm encaixes (Arma Lendária 2, Armadura Épica 1)? Ou só Mítico e Divino têm encaixe, e o resto fica sem?
3. **Tipo das gemas e os bônus de exemplo** (a nota da seção 1): Vitalidade e Vigor ficam como Defensivos, ou também podem vir em gema Ofensiva?
4. **Venda:** vale o **Mercado** (jogador para jogador, em ouro), e não o Leilão do jogo? E a gema **bruta** não é vendável entre jogadores?
5. **Loja:** preço e limite da gema bruta em Diamantes. Proposta: Danificada 10, Bruta 40, Perfeita 250 Diamantes, **no máximo 20 por dia de cada**; Perfeita fora da Loja se preferir.
6. **Nome da aba nova** do Ferreiro. Sugestão: **Gemas** (ou "Lapidário", "Forja de Gemas").
7. **Pontos de atributo** (Força +40 etc.): somam antes ou depois dos bônus % de atributo? Proponho **antes** (o % incide sobre o total).
8. **Aprovar a categoria de desejo** das 91 habilidades (T1 a T4): eu mando a lista inteira na primeira entrega.
9. **Os tetos da seção 8**: servem como ponto de partida?

## 13. Fases de construção **[proposta]**
| Fase | Entrega | Print |
| --- | --- | --- |
| G0 | Aprovação das perguntas 1 a 9 e da lista de 91 habilidades por categoria | (documento) |
| G1 | `rules/gemas.ts`, tabelas e sorteio com semente, testes de distribuição (nenhuma tela) | (testes) |
| G2 | Personagem, inventário, encaixes por peça (tabela 8/11), engastar e tirar, soma na ficha e na ficha de combate (ganchos novos um a um) | Detalhe da peça e da arma, Ficha |
| G3 | Drop de gema bruta nos 20 monstros, Loja de gemas brutas, Purificação 1x/10x/50x, pity e tela de chances | Aba Gemas: Purificar |
| G4 | Derreter, Pó Prismático, Lapidação com travas e Selos de Fixação (drop 11★ e 12★) | Aba Gemas: Lapidar e Derreter |
| G5 | Mercado de gemas, Mochila e filtros | Mercado, Mochila |
| G6 | **Balanceamento geral** por simulação (tudo no máximo contra 12★ e chefes), ajuste de custos e tetos | relatório |

## 14. O que isso muda nos outros documentos
- `GRAU_2_MODOS_E_MECANICAS.md` e `ROADMAP_GRAU_2.md`: **não há Abissais nem afixos de monstro**; a Fase B do roadmap vira esta (G0 a G6).
- Os 6 modos novos (Labirinto, Poço, Salão, Sombra, Portais e os Abissais) **saem do plano como modos**. As mecânicas que dependiam deles
  (Árvore dos Caminhos, Runas, Despertar, Afinidades, Cartas Abissais) **precisam de uma fonte nova**: itens novos ou melhorias dos modos atuais. Fica para o próximo planejamento.
- `GEMAS_E_HABILIDADES_EXCLUSIVAS.md`: a lista de **30 gemas** vale como habilidades principais; as **fontes por modo** ficam obsoletas (agora tudo vem do gacha).
