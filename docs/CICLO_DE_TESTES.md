# Ciclo de Testes Completo — Realms of Nocthera 2

Escrito em 08/12/2026 pelo Claude. **Proposta, a confirmar pelo Yuri**: a ordem, as durações, as metas numéricas e a rubrica de
diversão são sugestões. O prompt para executar este ciclo está em `docs/PROMPT_CICLO_DE_TESTES.md`.

## 1. Objetivo

Testar o jogo inteiro, de ponta a ponta, antes de abrir o Grau II ao público: todos os modos, todas as telas, o inventário, a
economia, o servidor, as regras do Firestore, a arte, o áudio, a interface, o desempenho e a segurança. Além do QA, o ciclo
**joga o jogo** como jogadores de perfis diferentes e dá uma nota de diversão para cada modo, com propostas de melhoria.

O ciclo termina com:

1. Um **relatório de bugs** triado por gravidade, cada um com passos para reproduzir e print.
2. Um **relatório de diversão** por modo (nota, o que funciona, o que cansa, o que melhorar).
3. Uma **matriz de cobertura** marcando o que foi testado, o que passou e o que ficou de fora (e por quê).
4. Testes automáticos novos para cada bug corrigido (regressão) e um roteiro de Playwright do caminho principal.

## 2. Escopo

### 2.1 Modos de jogo (Provações e fora delas)

| # | Modo | Rota | Grau | Pontos de atenção |
| --- | --- | --- | --- | --- |
| 1 | Introdução e criação do personagem | `/intro`, `/personagem` | I | 6 raças × 6 classes, linhagem do Draconiano, nomes proibidos, aceite dos termos e idade mínima |
| 2 | Campanha (mapa, cenas, baús, portas, missões) | `/campanha` | I | posição salva, colisão, descanso entre lutas, missões que avançam, cenas e diálogos |
| 3 | Combate básico | `/combate` | I | semente do servidor, idempotência, log de turnos, penalidade de morte |
| 4 | Provação da Caçada 1★–12★ | `/cacada` | I/II | nível mínimo, monstro-chave, subespécies, drops, XP reduzido pelo nível, ouro perdido na derrota |
| 5 | Torre Celestial | `/torre-celestial` | I | XP fixo por andar, sem ouro, sem penalidade, chefes da torre |
| 6 | Torre Invertida (−1 a −100) | `/torre-invertida` | II | 10 chefes (sem arte, silhueta), pontos da Árvore, arena emprestada do Poço |
| 7 | Provação do Guerreiro | `/guerreiro` | I | só emblemas, mecânica única de cada chefe, dificuldades |
| 8 | Batalha Sangrenta | `/batalha-sangrenta` | I | sequência de lutas, recompensa por vitória ou derrota |
| 9 | Chefe Mundial | `/chefe-mundial` | I | dano compartilhado, correio da recompensa, status percentual, 7 chefes (aparência e mecânica pendentes) |
| 10 | Teste de Equipe | `/teste-equipe` | I | grupo, chefe compartilhado, limite de 100 rodadas |
| 11 | Expedição | `/expedicao` | I | tempo real, coleta, materiais do mundo |
| 12 | Labirinto das Raízes (Normal 15 / Infernal 30) | `/labirinto` | II | portas, altar, mercador, HP que passa de sala, corrida diária, sem ranking |
| 13 | Poço sem Fundo | `/poco` | II | corrida infinita, bônus do dia, 12 cartas, ranking com fechamento à 0h de Brasília, caixas de runa |
| 14 | Arena, Arena Ranqueada e Campeonato | `/ranking`, `/api/arena`, `/api/campeonato` | I | PvP assíncrono, temporada, replay |
| 15 | Guilda | `/guilda` | I | criar, entrar, doar, cargos, chat |

### 2.2 Sistemas do personagem

Atributos e reset; subclasses, tiers e despertar (quando existir); habilidades, maestrias, reforçar e ascender; Alma (cartas e
espaços); emblemas; Forja de armas (984 armas base × categorias, fabricar, evoluir, reforjar, customizar, reciclar); Ferreiro;
armaduras (fabricar, reforjar, orbes, conjuntos Míticos e Divinos, bônus de conjunto só no Divino); Gemas (purificar 1x/10x/50x com
pity, lapidar com Pó e Selo, engastar 8/11 encaixes, derreter em lote, favoritas); Runas (108, 7 raridades, equipar); Árvore dos
Caminhos (6 classes × 3 caminhos × 27 nós, refazer por 100 Diamantes); porta do Grau II (nível 30 + 10 Selos + 40.000 de ouro);
Poder Total; Bestiário; elemento da classe; avatar e perfil público.

### 2.3 Inventário, economia e social

Mochila (filtros, quantidade, itens do Grau II), Resgate, Correio, Mercado (troca entre jogadores, preço atípico), Leilão, Loja,
Loja Premium, VIP e moedas VIP, Check-in, Diário, Missões, Conquistas, Coleção e colecionáveis, Ranking, Chat (denúncia,
moderação), Buscar jogador, Anúncios, extrato (`transactions`) e Painel do Mestre (`/mestre`: jogadores, sanções, revisão,
conteúdo, mapas, tilesets, sistemas liga/desliga, limpeza).

### 2.4 Fora do escopo deste ciclo

Testes de carga com milhares de jogadores reais, pagamento real em produção e qualquer teste contra o banco de produção.

## 3. Ambiente de teste (Fase 0 — bloqueio a resolver primeiro)

**Hoje o jogo só roda com login contra o Firebase real**: não há suporte ao Firebase Emulator Suite (nem `connectAuthEmulator` no
cliente, nem configuração de emuladores no `firebase.json`). A prévia (`/previa/<cena>`, só em desenvolvimento) cobre as telas do
Grau II, mas não Hub, Campanha, Arena, Guilda, Mercado, Loja, Correio e a maioria das telas do Grau I. Sem um ambiente local
com login, o ciclo não consegue jogar de verdade nem testar as regras do Firestore. A Fase 0 resolve isso:

1. **Emuladores**: acrescentar `emulators` (auth, firestore) ao `firebase.json`; no cliente, chamar `connectAuthEmulator` e
   `connectFirestoreEmulator` só quando `NEXT_PUBLIC_USAR_EMULADOR=1`; no servidor o Admin SDK já respeita
   `FIRESTORE_EMULATOR_HOST` e `FIREBASE_AUTH_EMULATOR_HOST`. Turnstile com a chave de teste da Cloudflare. Nunca ligar isso em
   produção (teste que falha se a variável estiver ligada no build de produção).
2. **Script `scripts/teste/semear.mjs`** que cria contas e personagens prontos no emulador, por perfil:

   | Perfil | Para quê |
   | --- | --- |
   | `novato` (nível 1, sem nada) | primeira hora, tutorial, criação |
   | `n10`, `n20` (equipamento coerente com o nível) | meio do Grau I |
   | `n30-portao` (nível 30, 9 Selos, 39.000 de ouro) | limite da porta do Grau II |
   | `n31-grau2` (recém-liberado) | primeiro contato com 10★, Labirinto, Poço, Árvore |
   | `n45`, `n60-endgame` (gemas, runas, árvore cheia) | teto de poder, teto de 80% de redução |
   | `vip`, `pagante` | Loja Premium, VIP, moedas |
   | `mestre` | Painel do Mestre |
   | `sancionado` | conta sancionada, apelação |
   | `guilda-a`, `guilda-b` (5 contas cada) | Guilda, Teste de Equipe, Chefe Mundial, Arena |

3. **Relógio controlado**: todas as funções com data recebem `agora`; nos testes de virada de dia e de semana usar
   `vi.useFakeTimers({ toFake: ['Date'], now })` com horários de Brasília (23h59 → 0h00; domingo → segunda 0h).
4. **Playwright** (já instalado) com celular 450 × 800 e desktop 1280 × 800; prints a `deviceScaleFactor: 2` para o Yuri.
5. **Jogador-robô** (`scripts/teste/robo.test.ts`, fora do CI): joga pelo `characterService` com o repositório em memória,
   avança o relógio 45 s por luta, distribui pontos por uma build da classe, forja quando tem material e registra lutas por nível,
   vitórias por estrela, rodadas por luta, ouro ganho e perdido. Serve para medir ritmo e "paredes" de dificuldade sem clicar.

## 4. Fases do ciclo

Duração estimada para um agente (ou um testador) em tempo integral: **10 a 12 dias úteis**. As fases 2 a 8 podem correr em
paralelo depois da Fase 1.

### Fase 1 — Linha de base automática (0,5 dia)

| Verificação | Comando | Meta |
| --- | --- | --- |
| Lint | `npm run lint` | 0 erros |
| Tipos | `npx tsc --noEmit -p .` | 0 erros |
| Testes | `npm test` | 100% verdes (08/12: 380 arquivos, 2.949 testes, 5 pulados) |
| Golden master | `npx vitest run src/game/__tests__/goldenMaster.test.ts` | verde; se falhar, conferir a causa antes de regravar |
| Build | `npm run build` | passa; anotar o tamanho de cada rota |
| Auditoria | `npm audit --omit=dev --audit-level=moderate` | 0 moderadas ou mais |
| Cobertura | `npx vitest run --coverage` | relatório por pasta; meta proposta ≥ 85% em `src/game` e `src/server` |
| Segredos | gitleaks (como no CI) | 0 achados |

Saída: tabela com os números, os 5 testes pulados explicados e a lista de arquivos de `src/server` e `src/game` com menos cobertura.

### Fase 2 — Servidor e back-end (2 dias)

Para **cada grupo de rotas** em `src/app/api/` (115 rotas em 45 grupos), testar:

1. **Autenticação**: sem token → 401; token de outro usuário não lê nem altera o personagem alheio; token revogado após logout.
2. **Validação**: corpo vazio, tipos errados, números negativos, `NaN`, strings gigantes, ids com `/`, `..`, `__proto__`
   (ver `idsPerigosos.test.ts`); a resposta de erro não vaza pilha nem caminho.
3. **Idempotência**: reenviar o mesmo `combateId` (ou chave equivalente) não aplica a recompensa duas vezes.
4. **Concorrência**: duas requisições simultâneas gastando o mesmo ouro, a mesma gema ou o mesmo material → só uma passa;
   saldo nunca negativo.
5. **Transação**: falha simulada no meio (`setTestPersistenceFailHook`) não deixa estado pela metade.
6. **Extrato**: todo ganho ou gasto de ouro, Diamantes, cartas e emblemas gera `transactions` com saldo antes e depois que bate.
7. **Limites**: rate limit por IP e por conta (429 progressivo), sinais de integridade (ações, ouro e níveis por hora, ritmo de robô).
8. **Sistemas liga/desliga**: cada modo desligado pelo Mestre recusa a ação com mensagem clara.
9. **Datas**: viradas diárias e semanais em horário de Brasília (Poço, Labirinto, Check-in, Diário, Missões, Chefe Semanal,
   compras mensais); ninguém pega a recompensa do dia duas vezes trocando o fuso do aparelho.
10. **Regras do Firestore** (`firestore.rules`, 57 linhas) no emulador: o cliente só cria `users/{uid}`; nada mais é gravável pelo
    cliente; leitura só do próprio documento.
11. **Painel do Mestre**: cada ação só com papel de mestre; ação de dono do projeto só para o dono; tudo fica no log.

### Fase 3 — Modo a modo (3 dias)

Para **cada modo da tabela 2.1**, seguir o mesmo roteiro e preencher uma ficha:

1. **Entrada**: requisitos (nível, chave, Grau, ingresso diário); mensagem quando falta algo.
2. **Caminho feliz**: jogar uma corrida/luta inteira com o perfil certo; conferir recompensas na tela, no inventário e no extrato.
3. **Derrota e abandono**: perder, fechar a aba no meio, voltar; conferir penalidade (ou ausência dela) e o estado ao voltar.
4. **Limites**: último andar, ranking no empate, recompensa do 1º lugar, corrida diária já feita, fechar à 0h.
5. **Números**: comparar o que a tela mostra com o que as regras dizem (XP, ouro, chance de drop, dano).
6. **Telas**: celular e desktop; print de cada estado (início, meio, fim, erro).
7. **Diversão**: nota da rubrica (seção 6) e anotações.

Checagens específicas por modo:

- **Caçada**: todas as 12 estrelas com e sem chave; XP cheio até `niveisCheios`; drops raros com semente fixa; subespécies.
- **Campanha**: colisão do mapa, baús que não reabrem, portas, missões em cadeia, posição salva ao sair.
- **Torre Celestial / Invertida**: andar seguinte só depois do atual; chefes a cada faixa; pontos da Árvore entregues uma vez.
- **Guerreiro**: mecânica de cada chefe descrita antes e acontecendo na luta.
- **Batalha Sangrenta**: HP entre lutas, recompensa parcial.
- **Chefe Mundial**: dano somado de vários jogadores, correio no fim, quem não lutou não recebe.
- **Teste de Equipe**: 2 a 4 jogadores, alguém sai no meio, limite de 100 rodadas.
- **Expedição**: tempo real com relógio controlado, coleta antes da hora recusada.
- **Labirinto**: Normal e Infernal, todas as salas (portas, altar, mercador, Guardiões), itens que só existem dentro da corrida.
- **Poço**: cartas acumulando, bônus do dia, ranking do dia e caixas de runa por posição no fechamento.
- **Arena**: adversário com build extrema, empate, temporada mudando.
- **Guilda**: criar com nome proibido, doar mais do que tem, expulsar, líder sai.

### Fase 4 — Sistemas do personagem e inventário (2 dias)

- **Criação**: as 36 combinações de raça e classe (+ 5 linhagens do Draconiano) criam e lutam; bônus racial aplicado.
- **Atributos**: distribuir, resetar, pontos por nível (3), teto.
- **Equipar e desequipar** arma, armaduras, emblemas, cartas e runas: o status volta exatamente ao anterior (bug clássico de
  modificadores; ver skill `rpg`).
- **Forja e Ferreiro**: fabricar sem material, sem ouro, evoluir consumindo a anterior, reforja com custo crescente (teto 200%),
  customizar só nas raridades permitidas, reciclar devolvendo o certo.
- **Gemas**: pity (10x e 50x), chance real contra a tabela (simulação com 100.000 sorteios em `gemasSimulacao.ts`), lapidar, encaixes
  8/11, derreter favorita recusado, engastar comparando.
- **Runas, Árvore, Poder Total**: abrir nó sem material, refazer por 100 Diamantes, Poder atualiza na hora, teto de 80% de redução.
- **Porta do Grau II**: 9 Selos, 39.999 de ouro, nível 29 → recusa; tudo certo → libera uma única vez e cobra uma vez.
- **Mochila, Resgate, Correio**: itens do Grau II aparecem com ícone e nome; filtros; resgatar duas vezes; correio expirado.
- **Mercado e Leilão**: vender item equipado, comprar o próprio anúncio, preço atípico, cancelar anúncio devolve o item.
- **Loja, Loja Premium, VIP**: comprar sem saldo, limite mensal, recompensa VIP diária uma vez, item cosmético aplicado.

### Fase 5 — Arte e áudio (1,5 dia)

1. **Inventário automático de assets**: script que cruza cada id de `src/rules` (monstros, armas, armaduras, gemas, runas, cartas,
   nós, chefes, itens) com o asset correspondente e lista: tem arte final / provisória / silhueta / nada. Comparar com a lista
   explícita dos testes que "ainda esperam arte".
2. **Pendências conhecidas** (`ROADMAP_GRAU_2.md` seção 5): 10 chefes da Torre Invertida sem arte, arena própria da Torre
   Invertida, carta e fundo provisórios, ícones provisórios do Labirinto, Poço, Runas e Árvore, aparência dos 7 Chefes Mundiais.
3. **Regras de estilo**: perspectiva 3/4 em monstros, heróis e arenas (nada lateral); pixel inteiro, sem anti-serrilhado; contorno;
   paleta coerente por família; animação parado com 8 quadros e ataque com 12; nenhum vídeo gerado no ElevenLabs.
4. **Legibilidade**: ícone reconhecível a 32 px no celular; raridades distinguíveis também sem cor (forma, moldura ou texto).
5. **Peso**: imagens acima de 300 KB, formatos (WebP), `otimizar-imagens.mjs`.
6. **Áudio**: música do menu fora da luta e troca na luta (volta ao sair); volumes em decibéis; nada estoura; sem repetição
   cansativa de efeitos; botão de silenciar lembrado; créditos em `CREDITOS_AUDIO.md` batendo com os arquivos.

### Fase 6 — Interface, acessibilidade, desempenho e compatibilidade (1,5 dia)

- **Telas**: 49 páginas em 360, 450, 768, 1280 e 2560 px de largura; nada cortado, nada sobreposto, safe area no celular.
- **Toque e teclado**: alvos de pelo menos 44 px; foco visível; `Esc` fecha modal; nada depende de passar o mouse.
- **Textos**: português do Brasil, ortografia, termos iguais em todo o jogo (ex.: "Diamantes", "Selos da Travessia"), números
  compactos corretos, nenhum texto em inglês esquecido.
- **Estados**: carregando, vazio, erro de rede, sessão expirada, manutenção (`/manutencao`), conta sancionada.
- **Acessibilidade**: contraste AA, `prefers-reduced-motion` respeitado em todas as animações (não só no Grau II), leitores de tela
  nos botões principais.
- **Desempenho**: Lighthouse no celular para `/hub`, `/personagem`, `/cacada`, `/mochila`; tamanho do JS por rota no build;
  leituras do Firestore por abertura de tela; tempo de resposta das rotas de luta (meta proposta: p95 < 800 ms).
- **Navegadores**: Chrome Android, Safari iOS, Firefox e Edge desktop.

### Fase 7 — Segurança (1 dia)

Seguir `docs/MODELO_DE_AMEACAS.md` item por item e marcar coberto / não coberto. Testar: alterar a requisição no navegador (semente,
dano, recompensa), repetir requisição gravada, chamar rota de mestre sem papel, multicontas na mesma rede (`CONTAS_POR_IP = 3`),
troca entre as mesmas contas no Mercado, chat com HTML e links, upload de imagem malformada no editor do Mestre, cabeçalhos de
segurança (CSP, frame-ancestors), segredos no repositório.

### Fase 8 — Playtest e diversão (2,5 dias)

**Personas** (cada uma joga uma sessão roteirizada e escreve um diário curto):

| Persona | Sessão | Pergunta principal |
| --- | --- | --- |
| Novata total | primeira hora a partir do `/intro` | entendo o que fazer sem ajuda? quando foi a primeira vitória boa? |
| Casual (30 min/dia) | 5 "dias" com relógio controlado | tenho algo de valor para fazer em 30 min? a Central do Dia faz falta? |
| Hardcore | do nível 1 ao 30 com o jogador-robô + 2 h manuais | onde estão as paredes? quantas lutas por nível? |
| Recém-Grau II | `n31-grau2`, 3 h | o Grau II parece um jogo novo ou mais do mesmo? |
| Endgame | `n60-endgame` | ainda há objetivo? o poder quebrou algum modo? |
| PvP | Arena, 20 lutas | as builds são variadas ou há uma dominante? |
| Colecionadora | Bestiário, Coleção, Conquistas | a coleção motiva? dá para ver o que falta? |
| Pagante / VIP | Loja Premium, VIP | o que se compra é justo? algo vira "pagar para ganhar"? |

**Métricas a coletar** (robô + sessões manuais):

- tempo e número de lutas até a primeira vitória, até o nível 10, 20, 30, 45 e 60;
- taxa de vitória por estrela da Caçada com equipamento coerente (meta proposta: 70–90% no nível mínimo, 95%+ oito níveis acima);
- **rodadas por luta** (meta proposta: mediana de 4 a 8 nas lutas comuns e 8 a 15 nos chefes; luta de 1 rodada não tem tensão);
- ouro e materiais por hora em cada modo, e quanto custa cada passo (forja, gemas, árvore): a economia fecha?
- decisões significativas por minuto (escolher porta, carta, habilidade, alvo) em cada modo;
- quanto tempo até a recompensa seguinte "valer a pena";
- abandono: em que tela a persona desistiu ou ficou perdida.

**Observações preliminares para confirmar** (rodada curta do jogador-robô em 08/12/2026, personagem **sem equipamento**,
só Caçada, build de atributos simples por classe — não representa um jogador real):

1. As lutas terminaram em **1 a 2 rodadas** (mediana), tanto nas vitórias quanto nas derrotas: ou o herói vence de uma vez, ou
   morre de uma vez. Confirmar com equipamento; se repetir, é a primeira coisa a mexer na sensação do combate.
2. Taxa de vitória de **100% de 1★ a 3★** e de **0% na 4★** (nível 12–15) para Bárbaro, Cavaleiro, Feiticeiro e Profeta; Bandido e
   Samurai pararam na 3★. Parede abrupta, sem faixa intermediária. Esperado sem forja, mas a transição precisa ser avisada
   (Poder recomendado, prévia de chance).
3. Só com Caçada, foram **cerca de 2.200 vitórias do nível 1 ao 15** (5% do XP do nível por vitória): ≈ 27 h de luta a 45 s cada.
   Medir com Campanha, Missões e Diário somados.
4. Insistir na estrela errada **zera o ouro** (perda por morte a cada derrota): o robô ganhou ≈ 79.000 de ouro e terminou com 86.

**Rubrica de diversão** (nota de 1 a 5 por modo, com uma frase de justificativa em cada critério):

| Critério | 1 | 5 |
| --- | --- | --- |
| Clareza | não sei o que fazer nem por que perdi | sei o objetivo, as regras e o motivo da derrota |
| Desafio | trivial ou impossível | difícil mas justo, melhoro jogando |
| Sensação do combate | números passando sem peso | impacto, ritmo, feedback claro (ver skill `game-feel`) |
| Decisões | nenhuma escolha real | escolhas com troca de verdade |
| Recompensa | não sinto que ganhei nada | recompensa visível, desejada e no ritmo certo |
| Variedade | igual a outro modo | mecânica própria |
| Progresso | não vejo avanço | barra, marco ou desbloqueio a cada sessão |
| Volta | nenhum motivo para voltar amanhã | quero voltar (diária, ranking, meta) |

Nota final do modo = média; abaixo de 3 vira item de melhoria com prioridade alta no relatório.

### Fase 9 — Triagem, correção e regressão (contínua; fecho em 1 dia)

**Gravidade**:

| Nível | Definição | Exemplo | Prazo proposto |
| --- | --- | --- | --- |
| S1 Crítico | perde progresso, duplica recurso, falha de segurança, jogo não abre | recompensa aplicada duas vezes; ler personagem alheio | corrigir antes de qualquer outra coisa |
| S2 Alto | modo ou sistema não funciona ou dá número errado | drop com chance diferente da tabela | neste ciclo |
| S3 Médio | funciona com atrito; tela quebrada em um tamanho | botão cortado em 360 px | neste ciclo, se der |
| S4 Baixo | texto, cosmético, sugestão | erro de ortografia | lista para depois |

**Modelo de bug**:

```
ID: BUG-<área>-<nº>     Gravidade: S1–S4     Área: modo/sistema/tela
Perfil e ambiente: <perfil semeado>, celular 450×800, emulador
Passos: 1. … 2. … 3. …
Esperado: …            Obtido: …
Evidência: print/vídeo, resposta da API, documento do Firestore
Causa provável: <arquivo:linha>      Teste de regressão: <arquivo de teste>
```

Toda correção vem com teste que falhava antes; no fim, rodar de novo a Fase 1 inteira e o roteiro de Playwright.

## 5. Matriz de cobertura

Planilha (ou tabela em `docs/`) com uma linha por item e as colunas **Funcional, Back-end, Interface, Arte, Áudio, Diversão,
Segurança, Desempenho**, cada célula com ✅ passou / ⚠️ passou com ressalva / ❌ falhou / — não se aplica / ⏳ não testado (com o
motivo). Linhas: as 15 entradas da seção 2.1, os sistemas da 2.2, as telas da 2.3 e as 49 páginas de `src/app`.

## 6. Critérios

**Entrada**: Fase 0 pronta (emulador, perfis semeados, robô); Fase 1 verde.

**Saída** (proposta):

- 0 bugs S1 e 0 S2 abertos;
- todos os modos com ficha preenchida e nota de diversão;
- matriz de cobertura sem ⏳ nos modos e sistemas (só pode sobrar em itens justificados);
- lint, tipos, testes, golden master e build verdes depois das correções;
- roteiro de Playwright do caminho principal (criar → Campanha → Caçada → Forja → equipar → Torre → Grau II) passando.

## 7. Entregáveis

1. `docs/RELATORIO_DO_CICLO_DE_TESTES.md` (+ `.docx` para o Yuri): resumo, números da Fase 1, bugs por gravidade, matriz.
2. `docs/RELATORIO_DE_DIVERSAO.md` (+ `.docx`): nota por modo, diários das personas, métricas do robô e as 15 melhorias mais
   valiosas, cada uma com custo estimado (P/M/G) e marcada "proposta, a confirmar".
3. Pasta de prints (por modo e estado) enviada ao Yuri.
4. Código: suporte ao emulador, `semear.mjs`, `robo.test.ts`, roteiro de Playwright, testes de regressão.

## 8. Riscos

| Risco | Mitigação |
| --- | --- |
| Testar sem querer no Firebase real | emulador obrigatório; teste que falha se o build de produção tiver a variável do emulador |
| Robô não representar um jogador | usar o robô para ritmo e paredes, e as personas para clareza e diversão |
| Mudar balanço sem aprovação | o ciclo só **propõe** números; nada de regra nova sem o Yuri; golden master só regravado com causa conferida |
| Arte provisória confundida com bug | inventário de assets separa "provisória conhecida" de "faltando de verdade" |
| Ciclo grande demais | fases paralelas; S1/S2 primeiro; o resto vira lista |

## 9. Cronograma sugerido

| Dia | Fases |
| --- | --- |
| 1–2 | Fase 0 (emulador, perfis, robô) e Fase 1 |
| 3–4 | Fase 2 (servidor) em paralelo com o início da Fase 5 (inventário de assets) |
| 5–7 | Fases 3 e 4 (modos, sistemas, inventário) |
| 8 | Fases 6 e 7 (interface, desempenho, segurança) |
| 9–10 | Fase 8 (personas e diversão) |
| 11–12 | Fase 9 (correções, regressão, relatórios finais) |
