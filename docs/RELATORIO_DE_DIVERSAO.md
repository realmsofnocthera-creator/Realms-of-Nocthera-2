# Relatório de Diversão — Realms of Nocthera 2

Escrito em 09/12/2026 pelo Claude, junto com `docs/RELATORIO_DO_CICLO_DE_TESTES.md`. **Tudo aqui é proposta, a confirmar pelo
Yuri:** as notas, as leituras das personas e as 15 melhorias. Nenhum número, texto ou regra do jogo foi alterado.

**Como foi feito:** cada modo foi jogado pelo navegador (Playwright), clicando, com a conta de teste no emulador, do nível 1 ao 60.
As personas são quatro jeitos de jogar que o Claude simulou com o mesmo personagem e com os robôs: não são pessoas reais. Por
isso as notas medem o que dá para ver jogando (clareza, desafio, ritmo, recompensa) e não substituem um playtest com jogadores.

## 1. Rubrica

Nota de 1 a 5 em 8 critérios, com a nota final igual à média (seção 6 do plano):
**Clareza** · **Desafio** · **Sensação do combate** · **Decisões** · **Recompensa** · **Variedade** · **Progresso** · **Volta**.
Abaixo de 3 vira melhoria de prioridade alta.

## 2. Notas por modo

| Modo | Cla | Des | Com | Dec | Rec | Var | Pro | Vol | **Nota** |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Poço sem Fundo | 4 | 4 | 3 | 5 | 3 | 5 | 3 | 4 | **3,9** |
| Torre Invertida | 5 | 3 | 3 | 1 | 4 | 3 | 5 | 3 | **3,4** |
| Labirinto das Raízes | 3 | 2 | 3 | 5 | 2 | 5 | 2 | 3 | **3,1** |
| Torre Celestial | 5 | 3 | 3 | 1 | 3 | 2 | 4 | 3 | **3,0** |
| Expedição | 5 | 1 | 1 | 3 | 3 | 3 | 3 | 4 | **2,9** |
| Chefe Mundial | 4 | 3 | 3 | 1 | 3 | 3 | 2 | 4 | **2,9** |
| Caçada (rank baixo, 1★–5★) | 3 | 2 | 3 | 2 | 2 | 2 | 2 | 3 | **2,4** |
| Caçada (rank alto, 6★–12★) | 3 | 1 | 3 | 2 | 1 | 3 | 1 | 2 | **2,0** |
| Teste de Equipe | 2 | 2 | 3 | 2 | 2 | 4 | 2 | 3 | **2,5** |
| Batalha Sangrenta | 4 | 1 | 3 | 2 | 2 | 3 | 1 | 2 | **2,3** |
| Guerreiro | 3 | 1 | 3 | 2 | 2 | 4 | 1 | 2 | **2,3** |
| Gemas (sistema) | 4 | — | — | 4 | 4 | 4 | 3 | 4 | **3,8** |
| Árvore dos Caminhos (sistema) | 4 | — | — | 4 | 2 | 4 | 2 | 3 | **3,2** |
| Forja e Armaduras (sistema) | 3 | — | — | 3 | 3 | 3 | 3 | 3 | **3,0** |

**Os 3 mais divertidos:** Poço sem Fundo (3,9), Gemas (3,8) e Torre Invertida (3,4).
**Os 3 menos divertidos:** Caçada no rank alto (2,0), Batalha Sangrenta e Guerreiro (2,3 cada).

### 2.1 O que funciona e o que cansa, modo a modo

**Poço sem Fundo (3,9).** A escolha de carta entre as lutas ("Escudo Vivo", "Fúria", "Vitalidade", "Pressa", "Olho de Águia",
"Fôlego") é a melhor decisão do jogo: troca de verdade entre defesa e ataque, com a vida que não volta entre lutas. "Bônus do dia"
e o ranking diário dão motivo para voltar. O que cansa: a corrida cai rápido (6 inimigos em 30 rodadas com o Mítico) e o fim
mostra "0 inimigos em 0 rodadas" quando se cai no primeiro (BUG-POCO-01). As runas só saem das caixas do ranking, então quem não
fica no topo não vê a recompensa.

**Torre Invertida (3,4).** Clara ("Um andar por vez, sem voltar. A Vida volta ao máximo a cada andar") e com progresso bem
visível: a coluna de andares, o próximo chefe ("Orvakhul no andar −10, faltam 9") e o próximo ponto da Árvore. É a única fonte de
XP que funciona no Grau II. Falta decisão: é só "Descer". O chefe a cada 10 andares paga bem (2.000 de ouro e 600 de XP).

**Torre Celestial (3,0).** Mesma clareza, recompensa de XP fixa; cansa por ser igual à Torre Invertida sem os chefes únicos.
Na derrota, os botões aparecem pintados no vídeo e não clicam (BUG-FIM-01): a persona novata ficou presa.

**Labirinto das Raízes (3,1).** A ideia é ótima (portas, altar, mercador, vida que passa de sala), com as melhores decisões ao lado
do Poço. O que derruba a nota: estava travado no 1º andar (BUG-LAB-02, corrigido); no andar 5 houve uma única porta, Elite, que
mata (BAL-06); o resumo diz "(0 andares)" e "Itens desta corrida: —" (BUG-LAB-03); e a tela não usa o visual de pixel art das
outras (BUG-UI-05). Uma corrida por dia, e perder cedo sem ganhar nada é frustrante.

**Expedição (2,9).** Simples e honesta ("Ela nunca falha"), boa para quem joga pouco: 3 vagas, coleta e Avanços. Não tem desafio
nem combate, o que está certo para um modo de fundo; a nota baixa vem da rubrica, não de defeito.

**Chefe Mundial (2,9).** Ranking e tempo restante dão vontade de voltar. A luta mostrava 100 milhões de dano fantasma
(BUG-CM-01, corrigido). Falta decisão (não há o que escolher) e ver o próprio impacto no chefe.

**Caçada, rank baixo (2,4).** É o coração do jogo e o que mais cansa: +2 XP por luta na 1★, o monstro-chave escondido na última
página do livro (100 lutas do robô sem achá-lo) e, do nível 15 em diante, 0 XP abaixo da estrela mais alta. O robô em memória
fez 6.000 lutas (75 h a 45 s cada) e nenhuma classe passou do 19.

**Caçada, rank alto (2,0).** As telas carregam bem, os monstros têm nome e arte. Mas com o conjunto Mítico completo o herói perde
para a 9★ no nível 50 e para a 10★ do 31 ao 60, e a 6★ paga 0 XP no 31. O jogador não tem para onde ir.

**Teste de Equipe (2,5).** Convite, aceite, "pronto" e início funcionaram com duas contas. Mas quem não é o líder não vê a luta nem
o resultado (BUG-EQUIPE-01): metade do grupo fica sem saber o que aconteceu.

**Batalha Sangrenta e Guerreiro (2,3).** Mecânicas próprias interessantes, mas a primeira dificuldade já é uma parede: derrota
no nível 20 na Batalha (monstros 5★) e no 12 no Guerreiro (chefe com 1.110 de vida contra 70 do herói). Os Fragmentos de Alma da
Subclasse só saem da Batalha, e o bloqueio vira cadeia (BAL-04).

**Gemas (3,8).** O melhor sistema novo: purificar ×1/×10/×50 é satisfatório, o pity aparece na tela ("Mítico garantido em 90
purificações"), os filtros por tipo, raridade, habilidade e bônus funcionam e o engaste na arma é direto. Estava perdendo tudo ao
gravar (BUG-PERS-01, corrigido). No celular os rótulos "Faltam gemas brutas" ficam pequenos demais.

**Árvore dos Caminhos (3,2).** Bonita e clara (linhas, pontos, custo em material). A recompensa por nó é pequena (Força +1%) para
o custo (12 a 15 Fragmentos, um dia de Labirinto por nó).

**Forja e Armaduras (3,0).** Forjar a Mítica 10★ (Raiz Partida, dano 144) e fechar o conjunto do Gravoskar foi o momento mais
recompensador do ciclo. Atrapalha: o atributo da arma sai inútil para a classe (Arcano +125 no Bárbaro) e não há "Equipar" na
Forja (BUG-FORJA-01, BAL-08).

## 3. Diários das personas

**Bia, novata no celular (nível 1 a 12).** Criou a conta, leu o aviso de idade e aceitou os termos. Tentou um nome com palavra
proibida e só descobriu no último passo (corrigido: agora avisa no passo 1). O tutorial explicou a Caçada. Venceu muitas lutas na
1★ e achou que "+2 XP" não muda nada. Demorou a descobrir que o monstro-chave estava na página 2. Na Torre Celestial perdeu
e ficou numa tela com "Tentar novamente" que não clica; recarregou a página. Pontos fracos para ela: alvos de toque pequenos e a
Loja Premium com rolagem lateral.

**Rafa, caçador de números (nível 12 a 31).** Forjou e montou o conjunto 3★, distribuiu tudo em Força. No 15 viu a 4★ derrotá-lo 3
vezes e a 3★ pagar 0 XP: parou. A Batalha Sangrenta no Fácil o derrotou no 20, e a Subclasse pedia 30 Fragmentos que só saem dela.
Só destravou com presentes do Mestre. Gostou do Grau II ("Você atravessou!") e da Torre Invertida, que finalmente pagava XP.

**Duda, jogadora social (Teste de Equipe, Guilda, Chefe Mundial).** Convidou a segunda conta para o Teste de Equipe; a outra
pessoa aceitou, ficou pronta e não viu nada da luta. Na Guilda, o "Voltar" a levou para uma página de erro (corrigido). O Mercado
pediu e-mail confirmado. O Chefe Mundial com ranking foi o que mais a fez querer voltar.

**Teo, veterano do Grau II (nível 31 a 60).** Fez o Poço todo dia e adorou as cartas. Purificou 10 gemas, engastou a melhor e abriu
dois nós da Árvore, e tudo sumiu ao recarregar (corrigido neste ciclo). Com o Mítico completo perdeu na 10★ no 31, no 40 e no 50,
e para a 9★ no 50. No 60 testou a 11★ e a 12★: perdeu as duas. A ficha dizia "Nível máximo" desde o 30 (corrigido). Conclusão
dele: o fim de jogo existe na tela, mas não dá para jogar.

## 4. Métricas do robô

**Robô em memória** (`scripts/teste/robo.test.ts`, 6 classes, 6.000 lutas cada, 45 s por luta):

| Classe | Raça | Nível final | Lutas até o 10 | Ouro ganho | Ouro perdido | Chaves |
| --- | --- | --- | --- | --- | --- | --- |
| Bandido | Vampiro | 19 | 215 (2,7 h) | 476.463 | 45.700 | 1–4 |
| Bárbaro | Orc | 17 | 215 (2,7 h) | 494.687 | 31.000 | 1–3 |
| Cavaleiro | Humano | 18 | 205 (2,6 h) | 496.053 | 32.050 | 1–3 |
| Feiticeiro | Elfo | 19 | 215 (2,7 h) | 533.706 | 42.850 | 1–4 |
| Profeta | Humano | 19 | 215 (2,7 h) | 533.002 | 34.650 | 1–4 |
| Samurai | Anão | 19 | 215 (2,7 h) | 498.632 | 39.100 | 1–4 |

**Robô de cliques** (Playwright, pela interface, nível 2 ao 31):

| Estrela | Lutas | Vitórias | XP por luta | Tempo por luta |
| --- | --- | --- | --- | --- |
| 1★ | 104 | 100% | 1,6 | 8,8 s |
| 2★ | 2 | 100% | 2,0 | 8,6 s |
| 3★ | 35 | 100% | 5,9 | 8,6 s |
| 4★ | 4 | 25% | 0 | 8,9 s |
| 5★ | 9 | 100% | 0 (nível 15+) | 8,6 s |
| 6★ (nível 31) | 4 | 100% | 0 | — |
| 9★ (nível 50) | 2 | 0% | — | — |
| 10★ (níveis 31, 40, 50) | 10 | 0% | — | — |
| 11★ e 12★ (nível 60) | 2 | 0% | — | — |

Leitura: a parede da 4★ e a falta de XP abaixo da estrela mais alta aparecem nos dois robôs; o rank alto é uma parede inteira.

## 5. As 15 melhorias (proposta, a confirmar)

Esforço: **P** pequeno (horas), **M** médio (1 a 3 dias), **G** grande (uma semana ou mais).

| # | Melhoria | Por quê | Esforço |
| --- | --- | --- | --- |
| 1 | **Rebalancear a 9★–12★ com simulação por classe** (vida do herói por nível, defesa das peças Míticas, vida e ataque dos monstros) | Com o conjunto Mítico o herói perde até no nível 60: o Grau II não é jogável (BAL-01, BAL-02) | G |
| 2 | **Piso de XP por vitória** (ou faixa de "XP cheio" maior) na Caçada | Do 15 em diante a Caçada paga 0; o robô não passa do 19 em 75 h (BAL-03) | P |
| 3 | **Mostrar o resultado do Teste de Equipe a todos os membros** | Metade do grupo não vê a luta (BUG-EQUIPE-01) | M |
| 4 | **Botões reais na tela de derrota** do Guerreiro e da Torre | O jogador fica preso (BUG-FIM-01) | P |
| 5 | **Destacar o monstro-chave** e abrir o livro nele quando a estrela seguinte está trancada | 100 lutas sem achá-lo (BAL-10) | P |
| 6 | **Fragmentos de Alma também fora da Batalha Sangrenta** (Torre, missões) ou Fácil com monstros 3★–4★ | Bloqueio em cadeia da Subclasse (BAL-04) | P |
| 7 | **Labirinto sem porta única Elite** e com resumo certo de andares e itens | Corrida diária perdida sem escolha (BAL-06, BUG-LAB-03) | P |
| 8 | **Atributo da arma ligado à classe** de quem forja, ou reforja que troque o atributo | Arcano +125 num Bárbaro (BAL-08) | M |
| 9 | **"Equipar" no pop-up da Forja e na aba Minhas** | Hoje é preciso ir à Ficha (BUG-FORJA-01) | P |
| 10 | **Mais Fragmentos de Raízes** (por andar, no Poço ou na Torre Invertida) | Um nó da Árvore por dia de Labirinto (BAL-07) | P |
| 11 | **Prévia de chance antes da luta** ("Poder recomendado" e a chance estimada) | O jogador não sabe por que perde nem qual estrela cabe a ele | M |
| 12 | **Recompensa visível no Poço para quem não fica no topo** (uma caixa de runa por marco de inimigos) | As runas só saem do ranking | M |
| 13 | **Interface do celular:** alvos de 44 px, rótulos maiores nas Gemas, Loja Premium em 1 coluna, visual do Labirinto igual ao kit | BUG-UI-01, BUG-UI-03, BUG-UI-05 | M |
| 14 | **Devolver pelo Correio o que os jogadores perderam com o BUG-PERS-01** (pelo extrato) | Quem purificou gemas ou abriu nós em produção perdeu os recursos | M |
| 15 | **Painel do Mestre com os itens do Grau II** e sinal de ouro que ignora o Correio do Mestre | BUG-MESTRE-01, BUG-INT-01 | P |

**Estado em 09/12/2026 (segunda rodada):** já estão no código as melhorias 2 (piso de XP de 25%), 3, 4, 5, 7, 9, 13 e 15, a 10
(2 Fragmentos de Raízes por andar) e a 6 em parte (a Loja vende 50 Fragmentos de Alma por mês, eram 20). Os números novos são
proposta, a confirmar. Ficaram para o Yuri a 1 (balanço dos monstros, fora do pedido), a 8 (atributo da arma, decisão de design),
a 11 e a 12 (recompensas novas) e a 14 (devolver recursos em produção). Detalhes na seção 11 do relatório do ciclo de testes.

**As 3 que o Claude faria primeiro:** a 1 (rebalancear o rank alto, porque sem ela o Grau II não tem jogo), a 2 (piso de XP, pequena
e destrava a progressão inteira) e a 3 (resultado do Teste de Equipe para todos, porque o modo social hoje não funciona para metade
do grupo).
