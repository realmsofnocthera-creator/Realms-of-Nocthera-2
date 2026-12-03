# Roadmap do Grau II (níveis 31–60)

Escrito em 02/12/2026 (atualizado em 03/12/2026: Gemas e Poder Total) a partir de `ANALISE_E_GRAU_2.md`, `GRAU_2_MODOS_E_MECANICAS.md`, `GEMAS_E_HABILIDADES_EXCLUSIVAS.md`,
`CONJUNTOS_DE_EQUIPAMENTO.md` e do que já está no código. **A ordem, os tamanhos e tudo marcado "proposta" são sugestão do
Claude, a confirmar pelo Yuri.** As decisões já tomadas pelo Yuri estão nos documentos citados e não mudam aqui.

Regras do roadmap (de `GRAU_2_MODOS_E_MECANICAS.md`): cada mecânica entra **junto com a sua fonte**, nunca antes; texto e nome são
do Yuri (ninguém abre sem aprovação); tudo soma no grupo da regra 1.2.2 (teto de 80% de redução); gancho novo no motor só com o
golden master verde; tela nova carrega sob demanda.

## 1. Onde estamos (feito)

| Área | Estado |
| --- | --- |
| Porta do Grau II | **Feita no servidor**: nível 30 + 10 Selos da Travessia (9★, 10% por vitória) + 40.000 de ouro; `POST/GET /api/character/grau-2`. **Falta a tela** para o jogador liberar. |
| Curva de XP 31–60 | Feita (+6,5% por nível; 362.130 XP do 30 ao 60). `scripts/balanco-xp.mjs` mede. |
| Fundação do motor | Golden master (1.442 lutas) e `modificadoresDeLuta.ts` (transformação pura, sem tocar o motor). |
| Caçada 10★–12★ | 20 monstros no jogo (texto e números a aprovar), **arte provisória**: retratos, ícones (finais, do Yuri), animações parado/ataque (finais, do Yuri), 3 mapas animados por código. |
| Equipamentos 10★–12★ | 40 armas (arte final aprovada), armaduras, conjuntos Míticos e Divinos, bônus de conjunto Divino em PvE, grupo e PvP. |
| Habilidades exclusivas | 20 ícones feitos por código (provisórios); 106 ícones de habilidade no total. As 20 exclusivas dos conjuntos **já valem no combate** (`exclusivasDoGrauII.test.ts`). |
| Chefes | Os 14 do Grau I aprovados como estão; o Chefe Mundial tem nomes, falta aparência e mecânica. |
| Gemas e Engastes | **No código (03/12/2026, ainda sem merge no `main`; nenhum jogador sorteou nada)**: sorteio e Purificação com pity, 7 raridades, Lapidação, encaixes 8/11, 50 bônus secundários (28 na ficha, 14 ganchos no motor, 30 habilidades de assinatura), Loja, drops, Mercado e Mochila com filtros, comparar ao engastar, favoritas e derreter em lote, cores por posição na faixa, simulação de combate com 11 gemas Divinas (`GEMAS_BALANCEAMENTO.md` seção 8). |
| Poder Total | **Todo bônus dá Poder (03/12/2026, proposta a confirmar)**: HP e Defesa das peças, percentuais, gemas, emblemas e conjunto Divino; máximo simulado de 2.416 a 2.447 (`PODER_TOTAL.md`). |

**Não existe ainda**: Árvore dos Caminhos, Runas, Despertar, Afinidades, Cartas Abissais, os 6 modos novos, as 6
expansões dos modos atuais, Rito da Ascensão, marcos 35–60 de classe e a maior parte da qualidade de vida.

## 2. Fases (proposta)

### Fase A — Fechar a abertura do Grau II (feita em 02/12/2026)
Objetivo: um jogador de nível 30 consegue, de fato, entrar e jogar o conteúdo que já existe.
1. **Tela de Liberação do Grau II**: feita (Desenvolvimento → Grau II: requisitos, progresso dos selos, botão e confirmação), agora com a **animação de liberação** (o Selo sobe de um clarão, raios e brasas; respeita `prefers-reduced-motion`). Cenas de prévia: `grau2?estado=faltam|pronto|liberado|animando`.
2. **Arte final do Selo da Travessia e do ícone do menu**: aprovada pelo Yuri em 02/12/2026.
3. **XP da Caçada até o nível 60**: já estava feito (`XP_BASE_DA_CACADA` tem os mesmos níveis da `XP_TABLE`; 10★ paga 112, 11★ 197 e 12★ 369 por vitória, conferido nos testes).
4. **Chefes do Grau I**: os 14 (Chefe Semanal I–IV e Chefe de Incursão I–X) foram **aprovados pelo Yuri em 02/12/2026 como estão**; tirei o "(a confirmar)" dos nomes. Os 7 do Chefe Mundial já têm nome (falta aparência e mecânica).
5. **Revisão dos textos e números da 10★, 11★ e 12★**: feita e aprovada em 02/12/2026 (números conferidos contra o código; textos de estado atualizados; tabela de números da 12★ acrescentada).
6. **`npm run build` completo e luta de ponta a ponta**: build passou; a luta real (`/previa/luta?monstro=<id>&e=<estrela>`) roda o motor e mostra os monstros animados no combate, com o mapa da estrela.

### Fase B — Gemas e Engastes (redefinida em 02/12/2026; detalhes em `docs/GEMAS_PLANEJAMENTO.md`)
**Sem Monstros Abissais nem afixos** (decisão do Yuri; os 5 modos novos continuam). Toda gema vem de sorteio: gema bruta dos 20 monstros 10★–12★ (1 por vitória) ou da Loja, **Purificação** (gacha 1x/10x/50x com pity), **Lapidação** com Pó Prismático e Selo de Fixação, encaixes 8 (Mítico) e 11 (Divino).
**Estado (03/12/2026): G0 a G6 feitas no código.** Falta: arte final dos ícones, textos das 30 gemas, as 7 habilidades de coleta (bloqueadas), gemas como recompensa dos modos novos e o merge. Fases G0 (perguntas e classificação: aprovadas em 02/12/2026), G1 (regras e sorteio), G2 (encaixes e ficha), G3 (drop, Loja, Purificação, pity), G4 (Derreter e Lapidar), G5 (Mercado e Mochila), G6 (balanceamento geral).

### Fase C — Árvore dos Caminhos + Labirinto das Raízes
> **Correção (02/12/2026):** os modos novos **continuam** (Labirinto, Poço, Salão, Sombra do Apocalipse e Portais); só saem os Monstros Abissais e os afixos. As Fases C a E voltam com a fonte original, exceto o que dependia de Abissais.
Fonte: modo 1 (caminho ramificado, HP que passa de sala). Mecânica: **Árvore dos Caminhos**, 27 nós por ramo, 486 nós no total.
Entram os 4 pontos da Torre Invertida (Fase E) depois. Texto dos 486 nós é do Yuri: abrir a mecânica só com o texto aprovado
(proposta: entregar por classe, uma de cada vez).

### Fase D — Runas + Poço sem Fundo, e Despertar + Sombra do Apocalipse
> **Fonte a redefinir (02/12/2026):** sem os modos novos; ver nota da Fase C.
- **Poço** (orçamento de rodadas) → **24 Runas de Habilidade**.
- **Sombra do Apocalipse** (Quebra de Barreira) → **12 Despertares de Subclasse** (Tiers 5 e 6, nível 45/55).
  Gancho de Barreira no motor entra aqui.
- Marcos de classe do `ANALISE`: nível 35 Habilidade Especial II, 40 Passiva III, 45 Tier 5, 50 Despertar, 55 Tier 6, 60 Ultimate
  Desperta; **Provação da Linhagem** das raças no 40 e **Rito da Ascensão** (cadeia da Campanha + Eco da classe).

### Fase E — Afinidades + Portais, e Cartas Abissais + Salão das Memórias
> **Fonte a redefinir (02/12/2026):** sem os modos novos; ver nota da Fase C.
- **Portais Dimensionais** (regra do portal e elemento do dia) → **Afinidades Elementais** (níveis 1–10).
- **Salão das Memórias** (restrição de montagem) → **27 Cartas Abissais** e o **10º espaço da Alma** (nível 50).
  Ganchos: sem cura e Ultimate proibida entram aqui.

### Fase F — As 6 expansões dos modos atuais
Torre Invertida (−1 a −100), Provação do Guerreiro 11–15, Teste de Equipe com party de 4 e dificuldade Abismo, os 7 Chefes Mundiais
definitivos com fases, Expedição Abissal (nível 35), Arena por faixa de Grau com temporada mensal. Cada uma já tem a recompensa
definida em `GRAU_2_MODOS_E_MECANICAS.md` seção 10.

### Fase G — Calibração e lançamento (proposta, antes de abrir ao público)
Simulação do "melhor caso" empilhando gemas + runas + afinidades + árvore + cartas contra o teto de 80%; painel de economia no Mestre
(ouro criado e destruído por fonte); Playwright do caminho principal; revisão de desempenho do `/hub` e da ficha.

## 3. Qualidade de vida (trilho paralelo, não depende das fases)

Ordenado por ganho para o jogador versus custo (proposta). Todas valem para o Grau I e o Grau II.

| # | Melhoria | Quando entra |
| --- | --- | --- |
| 1 | **Velocidade do combate** 1×/2×/4×/pular, lembrada por modo | já na Fase A/B |
| 2 | **Central do Dia** (tudo que zera hoje + "resgatar tudo") | Fase A/B |
| 3 | **Varredura** (3 estrelas libera vitória instantânea) e **lutar várias vezes** 1×/5×/10× na Caçada | Fase B |
| 4 | **Comparar item**, **travar item**, destruir em lote | Fase B (junto das gemas) |
| 5 | **Conjuntos salvos** (arma, armadura, emblemas, cartas num preset) | Fase C |
| 6 | **Poder de Combate** e **prévia da luta** (chance estimada de vitória, 20 simulações no servidor) | Fase C |
| 7 | Mostrar a **chance de cada material** antes de lutar; Contratos de Investigação | Fase B |
| 8 | Torre: "subir até perder"; Guerreiro: mostrar a mecânica antes e dica depois da derrota | Fase F |
| 9 | Notificações (PWA/Web Push), **calendário de eventos** no Hub | Fase D |
| 10 | Arena: replay 2×/4×, ficha do adversário, ranking por classe; Mercado: histórico de preço e busca | Fase F |
| 11 | Guildas: chat, registro de doações, cargos; Teste de Equipe: "procurar grupo" | Fase F |
| 12 | Tutorial guiado 1–15 e **Próximo objetivo** no Hub; desbloqueios explicados | antes do lançamento |
| 13 | Acessibilidade: tamanho de fonte, alto contraste, `prefers-reduced-motion` | contínuo |

## 4. Novos sistemas de apoio (propostas do `ANALISE`, ainda não decididas)

Familiares, Refúgio, Cerco de guilda, Eclipse, Pacto Sombrio (afixos semanais iguais para todos) e temporadas. **Nenhum está
decidido**: o Yuri escolhe se algum entra e em qual fase (candidatos naturais: Pacto Sombrio na Fase F junto da Batalha
Sangrenta, Cerco na Fase F junto das Guildas).

## 5. Arte e conteúdo pendentes (não bloqueiam código)

- Final dos 20 retratos 10★–12★ e dos 3 mapas (hoje provisórios, ElevenLabs em 3/4 + pixelagem leve; **nunca gerar vídeo no ElevenLabs**).
- Ícones das 20 habilidades exclusivas e 10 das demais; arte de armaduras Míticas/Divinas e da aba "G. superior" (só Ranque Mestre, futuro).
- Texto e nome: 30 gemas, 24 runas, 486 nós, 12 Despertares, 27 cartas, 7 chefes definitivos.

## 6. Riscos

1. **Poder demais por empilhar** → script de balanço "melhor caso" antes de cada PR e a Fase G.
2. **Texto do Yuri como gargalo** (≈590 entradas) → entregar por lotes e abrir cada mecânica quando o lote fecha.
3. **Ganchos no motor** (Barreira, Espelhado, Vampírico, sem cura, Ultimate proibida) → um por vez, golden master verde, nunca antes do modo que usa.
4. **Telas pesadas** (`/hub` 441 kB, ficha 432 kB) → carregamento sob demanda e acompanhamento no CI.
5. **Arte provisória virar definitiva por esquecimento** → a seção "Arte provisória" do `CLAUDE.md` é a lista de verdade.

## 7. Decisões que preciso do Yuri para começar

1. Confirmar a **ordem das fases** (sugestão: A → B → C → D → E → F → G).
2. Quais **sistemas de apoio** da seção 4 entram, se algum.
3. Se a **QoL 1–3** (velocidade, Central do Dia, Varredura) sobe para antes da Fase B.
4. A fonte das mecânicas que dependiam dos Abissais (Árvore, Runas, Despertar, Afinidades, Cartas Abissais).
