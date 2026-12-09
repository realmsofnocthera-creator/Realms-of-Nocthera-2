# Roadmap do Grau II (níveis 31–60)

Escrito em 02/12/2026 (atualizado em 08/12/2026: Poço sem Fundo e Runas; em 06/12/2026: Árvore dos Caminhos e Labirinto; antes, em 03/12/2026: Gemas e Poder Total) a partir de `ANALISE_E_GRAU_2.md`, `GRAU_2_MODOS_E_MECANICAS.md`, `GEMAS_E_HABILIDADES_EXCLUSIVAS.md`,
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
| Poder Total | **Todo bônus dá Poder (03/12/2026, proposta a confirmar)**: HP e Defesa das peças, percentuais, gemas, emblemas e conjunto Divino; máximo simulado de 2.416 a 2.447 sem a Árvore. **Desde 05/12/2026 a Árvore também conta**: ganchos pesam 12 (Modificador), 7 (condicional) e 20 (Pedra angular), e a redução de dano só conta até o teto de 80% (decidido pelo Yuri); no melhor caso a Árvore soma de +527 a +552 por classe (≈ +22%, máximo de 2.943 a 2.998; `ARVORE_MELHOR_CASO.md`). |
| Labirinto das Raízes | **No código (03–04/12/2026)**: Normal (15 andares) e Infernal (30), itens, corrida diária, mapas e os 2 Guardiões do Yuri; ícones provisórios; sem ranking. Os itens (Fragmento, Núcleo, Seiva, Âmago) são a moeda da Árvore. |
| Árvore dos Caminhos | **Feita nas 6 classes (05–06/12/2026)**: 3 Caminhos × 27 nós por classe, 60 pontos (2 por nível de 31 a 60), servidor com transação (abrir nó, refazer por 100 Diamantes), 100% dos ganchos no motor (lotes 1–7, golden master verde), Poder e simulação do melhor caso, e a tela como seção do Desenvolvimento (abaixo de Maestrias), no kit da Forja, testada no navegador (prévia `/previa/arvore`). Ícones e glifos **provisórios** (`scripts/arte/arvore.px.js`). A ficha mostra os bônus de gema e os ganchos com nome legível. |
| Poço sem Fundo + Runas | **Feito (07–08/12/2026)**: corrida infinita com bônus do dia, 12 cartas, ranking do dia com fechamento à 0h de Brasília e caixas de runa por posição; tela no modelo dos outros modos (saguão com o fundo do Yuri, luta direto no mapa do Poço, escolha de carta, próxima luta); 108 Runas com 7 raridades (equipar, inventário com cópias, tela de Runas); **as 24 runas valem no combate** (gatilhos da Especial e da Ultimate nas 6 classes, golden master sem mudança), **Poder das runas** (pesos aprovados) e o **selo da runa na luta**. Arte final do Yuri (mapa, fundo, pódio, medalhas); ícones de cartas, caixa, efeitos e molduras **provisórios**, feitos por código. |

**Não existe ainda**: Despertar, Afinidades, Cartas Abissais, os 6 modos novos, as 6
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
> **Estado (06/12/2026): quase fechada.** Feitos: Labirinto, Árvore (regras, servidor, motor, Poder, simulação, tela, ícones provisórios) nas 6 classes. **Falta:** teste com login no jogo real (cobrança dos materiais e gravação), a tabela habilidade × peça não lista os bônus da Árvore, os textos dos 486 nós seguem como rascunho do Claude até o Yuri aprovar (só o Cavaleiro está aprovado), arte final dos nós, Sala de Evento, relíquias e regra VIP do Labirinto, e os 4 pontos da Torre Invertida (Fase E/F).
> **Correção (02/12/2026):** os modos novos **continuam** (Labirinto, Poço, Salão, Sombra do Apocalipse e Portais); só saem os Monstros Abissais e os afixos. As Fases C a E voltam com a fonte original, exceto o que dependia de Abissais.
Fonte: modo 1 (caminho ramificado, HP que passa de sala). Mecânica: **Árvore dos Caminhos**, 27 nós por ramo, 486 nós no total.
Entram os 4 pontos da Torre Invertida (Fase E) depois. Texto dos 486 nós é do Yuri: abrir a mecânica só com o texto aprovado
(proposta: entregar por classe, uma de cada vez).

### Fase D — Runas + Poço sem Fundo (feitos), e Despertar + Sombra do Apocalipse (falta)
> **Fonte a redefinir (02/12/2026):** sem os modos novos; ver nota da Fase C.
- **Poço sem Fundo** (**feito em 07–08/12/2026**; redesenhado em 06/12/2026: corrida infinita com bônus do dia e cartas; ver `POCO_SEM_FUNDO.md`) → **108 Runas** com raridade, 2 por habilidade, da classe e das subclasses, em caixas do ranking diário.
- **Sombra do Apocalipse** (Quebra de Barreira) → **12 Despertares de Subclasse** (Tiers 5 e 6, nível 45/55).
  Gancho de Barreira no motor entra aqui.
- Marcos de classe do `ANALISE`: nível 35 Habilidade Especial II, 40 Passiva III, 45 Tier 5, 50 Despertar, 55 Tier 6, 60 Ultimate
  Desperta; **Provação da Linhagem** das raças no 40 e **Rito da Ascensão** (cadeia da Campanha + Eco da classe).

### Fase E — Afinidades + Portais, e Cartas Abissais + Salão das Memórias
> **Estado (08/12/2026):** a parte 1 (Afinidades + Portais) começou: lote E1 feito (regras e funções puras, testes); E2 a E4 e o plano em `AFINIDADES_E_PORTAIS.md`. A parte 2 (Cartas Abissais + Salão) vem depois.
> **Fonte a redefinir (02/12/2026):** sem os modos novos; ver nota da Fase C.
- **Portais Dimensionais** (regra do portal e elemento do dia) → **Afinidades Elementais** (níveis 1–10).
- **Salão das Memórias** (restrição de montagem) → **27 Cartas Abissais** e o **10º espaço da Alma** (nível 50).
  Ganchos: sem cura e Ultimate proibida entram aqui.

### Fase F — As 6 expansões dos modos atuais
Torre Invertida (−1 a −100; **regras, servidor e tela prontos, ver `docs/TORRE_INVERTIDA.md`**; falta a arte, ver seção 5), Provação do Guerreiro 11–15, Teste de Equipe com party de 4 e dificuldade Abismo, os 7 Chefes Mundiais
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
| 5 | **Conjuntos salvos** (arma, armadura, emblemas, cartas num preset); depois a Árvore também entra no preset | adiado (pedido do Yuri em 05/12/2026) |
| 6 | **Poder de Combate** = o Poder Total, que já soma tudo (inclusive a Árvore) e se atualiza ao abrir ou refazer nós: **feito (06/12/2026)**, com teste. Falta a **prévia da luta** (chance estimada de vitória, 20 simulações no servidor) e o **Poder recomendado** de cada conteúdo | parcial |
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
- Ícones das cartas do Poço, caixa de runa, 24 efeitos e 7 molduras (provisórios, por código).
- **Torre Invertida (08/12/2026), tudo provisório ou ausente:**
  - **10 chefes sem arte** (retrato, parado de 8 quadros e ataque de 12): Orvakhul, Myrrhakai, Gorthenak, Ilvharanza, Zeruthal, Khazdorun, Vaeloth, Sorrathyn, Ulmarkhaan e Nocthyrel. Hoje caem na silhueta. Fluxo: ElevenLabs em 3/4, pixelagem leve, folhas do Yuri (nunca vídeo).
  - **Arena de luta própria** (hoje reusa o mapa do Poço): 1 mapa por faixa de andares (−1 a −33, −34 a −66, −67 a −100) ou um por chefe, no mesmo formato dos mapas do Labirinto.
  - **Carta do livro das Provações**: provisória (a da Torre Celestial virada e tingida de violeta); falta a final.
  - **Fundo, cenários e ícone da tela**: provisórios (os da Torre Celestial virados e tingidos por filtro de cor); faltam os próprios.
  - **Ícone do ponto da Árvore** nas recompensas (hoje um ícone genérico de árvore).
  - Ícone e carta da prova no Hub, se o Yuri quiser.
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

## 8. Próximos passos (08/12/2026, proposta a confirmar)

**Torre Invertida: o que falta (pedem o Yuri)**
0. Aprovar habilidades e números dos 10 chefes e o XP e ouro por andar; mandar a arte (seção 5): retratos e folhas dos chefes, mapas de arena e carta do livro. Depois: missões, conquistas e ranking da Torre, se ele quiser.

**Curto prazo: fechar o que ficou aberto**
1. **Decisões das runas** (pedem o Yuri): escolha de elemento da Elemental e da Tempestade (hoje só dão dano a mais; precisa de tela), se a Purga também tira Veneno, Queimadura e Sangramento, e se o Ímpeto conta "sem ser atingido" (como está) ou "sem errar".
2. **Textos e nomes** das 24 runas, das 12 cartas do Poço e da tela do Poço (provisórios).
3. **Mercado negociar runas** (hoje só gemas).
4. **Teste com login no jogo real** do Poço, das Runas e da Árvore (cobrança, gravação, caixa no Correio): até aqui só prévia, testes e build.
5. **Merge no `main`**: Gemas, Árvore, Labirinto, Poço e Runas seguem na branch de desenvolvimento; nenhum jogador usou nada. É o momento de decidir quando abrir.

**Médio prazo: a Fase D que falta**
6. **Sombra do Apocalipse e os 12 Despertares de Subclasse** (Tiers 5 e 6, níveis 45/55), com o gancho de Barreira no motor. É a próxima mecânica grande de classe e reaproveita o padrão que a Árvore e as Runas criaram (ids no mapa do motor, golden master verde, Poder).
7. **Marcos de classe 35–60**: Especial II, Passiva III, Despertar, Ultimate Desperta, Provação da Linhagem e Rito da Ascensão.

**Depois**
8. **Fase E** (Afinidades + Portais, Cartas Abissais + Salão das Memórias), **Fase F** (6 expansões dos modos atuais) e **Fase G** (calibração "melhor caso" com gemas + runas + árvore, painel de economia, Playwright, desempenho).

**Qualidade de vida em paralelo** (seção 3): a mais barata e de maior ganho agora é a **prévia da luta** com o Poder recomendado de cada conteúdo, porque o Poder já soma tudo (gemas, árvore e runas).

**Pendências de arte** que não bloqueiam código: ícones finais do Poço e das runas, arte final dos nós da Árvore e dos ícones do Labirinto.
