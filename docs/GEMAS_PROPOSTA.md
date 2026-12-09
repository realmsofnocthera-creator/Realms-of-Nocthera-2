# Gemas e Engastes: propostas do Claude

> **Substituído em 02/12/2026 por `docs/GEMAS_PLANEJAMENTO.md`**, depois que o Yuri definiu o sistema (sorteio, 7 raridades, Purificação e Lapidação com Pó). Mantido só como histórico.

Versão de 02/12/2026. **Tudo aqui é proposta, a confirmar pelo Yuri.** Parte do que o Yuri já decidiu em `GRAU_2_MODOS_E_MECANICAS.md` (seção 3) e
`GEMAS_E_HABILIDADES_EXCLUSIVAS.md` (as 30 gemas exclusivas) e **não muda aqui**: a gema carrega **1 habilidade e vale 1 nível**, soma com os
níveis da armadura até o `nivelMaximo`, os encaixes são Arma Lendária 2 / Mítica 3 e Armadura Épica 1 / Mítica 2 por peça, o equipamento Divino
ganha **1 encaixe extra** em cada peça e na arma, e a **Gema Bruta** vira gema na **Lapidação** (3 opções, escolhe 1).

## 1. O que já existe no código e ajuda
- As **habilidades de armadura** (`habilidadesArmadura.ts`, 106 no total, 58 com nível máximo 3) e o `somarHabilidades` que já limita pelo `nivelMaximo`:
  a gema entra como mais uma fonte nessa soma, sem tocar o motor de combate. O golden master continua verde (sem gema, nada muda).
- As **20 exclusivas dos conjuntos** (Sentença de Aurelhion, Coroa de Valdrakhor etc.) **já valem no combate**. Elas são **só de armadura** e **não são gemas**:
  as 30 gemas exclusivas são outra lista. Proponho chamar as primeiras de **"exclusivas de conjunto"** e as segundas de **"gemas de assinatura"**, para ninguém confundir.

## 2. Números: quantos encaixes, de verdade
| Equipamento | Encaixes |
| --- | --- |
| Arma Mítica / Divina | 3 / 4 |
| Cada peça de armadura Mítica / Divina | 2 / 3 |
| **Total, tudo Mítico** (arma + 5 peças) | **13** |
| **Total, tudo Divino** (arma + 5 peças; a 12★ só tem armadura Divina) | **19** |

Com 19 níveis em cima dos 12 a 13 do conjunto, quase toda habilidade escolhida chega ao máximo. O risco não é "poder demais" numa habilidade (o
`nivelMaximo` segura) e sim **todo mundo chegar à mesma build**. Duas propostas para evitar isso, **escolha uma**:

- **A. Encaixes com cor (recomendada).** Cada habilidade é **Ofensiva, Defensiva ou Utilitária**. A arma só aceita Ofensiva; a armadura aceita Defensiva e Utilitária; o
  **encaixe extra do Divino é Prismático** (aceita qualquer uma). Resultado: a build precisa de decisões (os 5 a 8 encaixes defensivos da armadura brigam
  entre si) e o jogador sempre tem um "encaixe livre" que é a escolha mais interessante. Eu classifico as 61 habilidades aplicadas e as 30 de assinatura e o Yuri revisa a lista.
- **B. Sem cor, mas com teto.** Qualquer gema em qualquer encaixe, e um **teto de 10 níveis de gema** no total (de 13 ou 19 encaixes). Mais simples, menos tática.

## 3. Como se consegue
**Gema Bruta** tem raridade (Rara, Épica, Lendária, Mítica) e só define de qual lista a Lapidação sorteia.
| Fonte | Bruta | Chance (proposta) |
| --- | --- | --- |
| Monstro Abissal 10★ | Épica ou menos | 8% por vitória (≈ 1 a cada 12 lutas) |
| Monstro Abissal 11★ | Épica a Lendária | 10% por vitória |
| Monstro Abissal 12★ | Lendária a Mítica | 12% por vitória |
| Ápice semanal | 1 garantida da raridade da estrela | semanal |
| Gemas de assinatura | direto da meta de cada modo (a lista de 30) | primeira garantida, as outras repetíveis |

**Enquanto os modos novos não existem:** só entram na Lapidação as 30 habilidades "normais" (as 61 de armadura) e as 9 de assinatura dos Abissais. As 21 gemas dos
outros 5 modos ficam **fora do sorteio** até o modo sair (cada mecânica entra junto com a fonte, a regra do roadmap).

## 4. Lapidação (o jogo de escolha)
1. Gasta **1 Gema Bruta + ouro** (Rara 5.000, Épica 15.000, Lendária 40.000, Mítica 100.000; proposta) e mostra **3 habilidades** da raridade.
2. O jogador **escolhe 1** ou **troca as opções**. Trocar custa ouro crescente (**1×, 2×, 4×, 8×** o valor base; zera ao escolher).
3. **Travar 1 das 3** antes de trocar (as outras duas mudam): dá controle sem remover o acaso. Proposta recomendada.
4. **Dia de sorte garantido:** a cada 10 Lapidações sem uma gema que o jogador **marcou como desejada**, a próxima oferece a desejada. Evita a frustração de 30 tentativas.

## 5. Engastar, tirar, fundir, destruir
- **Engastar:** grátis, na Forja (ou no detalhe da peça). A gema fica **ligada ao personagem**.
- **Tirar:** custa um pouco de ouro (2.000) e **a gema volta intacta** (nada se perde). A ideia é o jogador trocar de build sem medo; o custo evita o vai-e-volta toda luta.
- **Fundir:** 3 gemas iguais da mesma raridade viram **1 Gema Bruta da raridade seguinte** (já decidido).
- **Destruir:** devolve **Cacos de Gema**; **10 Cacos** compram 1 troca de opções na Lapidação (um segundo uso para os repetidos).
- **Mercado:** **nada é vendável** no lançamento (Bruta nem lapidada), porque dinheiro real e ouro aqui não podem comprar poder. Rever depois, com dados de economia.

## 6. Como fica no código (uma transação por operação)
- **Personagem:** `gemas: Record<id, { habilidadeId, raridade, ordem }>` (a Bruta vira contador no `inventario`). **Item:** `engastes: (gemaId | null)[]` no documento da arma e da peça.
- **Servidor** (`src/server/`): `lapidarGema`, `trocarOpcoesDaLapidacao`, `engastarGema`, `desengastarGema`, `fundirGemas`, `destruirGema`, todas com idempotência e extrato de ouro.
  As 3 opções são sorteadas no servidor com semente guardada (o cliente não decide).
- **Regras** (`src/rules/gemas.ts`): lista de gemas, categorias (Ofensiva/Defensiva/Utilitária/Prismática), custos e chances.
- **Ficha:** `fichaDeEquipamento` junta os níveis das gemas aos da armadura **antes** do `somarHabilidades`; sem gema o resultado é idêntico.
- **Migração:** nenhuma (o campo ausente é "sem gemas").
- **Testes:** soma com limite, categoria do encaixe, sorteio com semente, "dia de sorte", fundir, transação repetida (mesmo `combateId`), e o golden master inalterado.

## 7. Telas
- **Forja → aba Gemas:** bolsa (filtro por categoria e raridade), Lapidação (as 3 opções com o efeito de cada nível e o botão de trocar), Fusão.
- **Detalhe da arma e da peça:** os encaixes (cor, aberto ou com a gema) e, ao engastar, **o antes e o depois** do bônus total da habilidade.
- **Ficha:** o resumo das habilidades já mostra "nível 6/7 (4 da armadura + 2 de gema)".
- **Prévia:** cenas `gemas`, `lapidacao` e `engaste?...`, com print a cada passo (regra do Yuri).

## 8. Fases de construção
| Fase | Entrega | Depende de |
| --- | --- | --- |
| G1 | Dados, inventário, engastar/tirar, soma na ficha, tela de encaixes; gemas dadas pelo Mestre para teste | nada |
| G2 | Gema Bruta nos Abissais (afixos visíveis), Lapidação, troca/trava/dia de sorte, Fusão e Cacos | afixos dos Abissais |
| G3 | As 9 gemas de assinatura (uma por espécie Abissal) | G2 |
| G4 | As 21 gemas dos outros modos, uma a uma, **junto de cada modo** | os modos |

## 9. O que preciso que o Yuri decida
1. **Cor dos encaixes (A) ou teto (B)?** Recomendo A.
2. **Tirar a gema** é grátis, custa pouco (2.000, recomendado) ou destrói?
3. Os **custos e as chances** das seções 3 e 4 (são só um ponto de partida; calibro depois por simulação).
4. **Travar 1 das 3 opções** e o **"dia de sorte" a cada 10** entram?
5. O **Mercado** fica fechado para gemas no lançamento (recomendado)?
6. A lista de gemas **aprovada em `GEMAS_E_HABILIDADES_EXCLUSIVAS.md`** (nomes e números das 30) pode seguir como está?
7. Sigo com a **G1 agora**, enquanto o Yuri decide o resto?
