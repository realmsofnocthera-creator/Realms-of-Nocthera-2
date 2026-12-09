# Relatório do Ciclo de Testes — Realms of Nocthera 2

Escrito em 09/12/2026 pelo Claude, a partir do plano `docs/CICLO_DE_TESTES.md` e do prompt `docs/PROMPT_CICLO_DE_TESTES.md`.
Tudo o que muda número, texto ou regra do jogo está marcado como **proposta, a confirmar**. O que foi corrigido são bugs, cada um
com um teste que falhava antes da correção.

**Atualização (09/12/2026, segunda rodada):** a pedido do Yuri ("corrigir todos, com exceção do balanceamento dos monstros"), os
21 bugs abertos foram corrigidos, menos o LEGAL-01, e as propostas que não mexem em monstro entraram no código como **proposta, a
confirmar** (seção 11). BAL-01, BAL-02 e BAL-05 (vida, ataque e dano dos monstros) ficaram de fora, como pedido.

O relatório de diversão (notas por modo, personas, robô e as 15 melhorias) está em `docs/RELATORIO_DE_DIVERSAO.md`.

## 1. Resumo

- **Como foi testado:** o jogo inteiro foi jogado pelo navegador (Playwright), clicando, do nível 1 ao 60: criação, Caçada 1★–12★,
  Torre Celestial, Torre Invertida, Guerreiro, Expedição, Chefe Mundial, Batalha Sangrenta, Teste de Equipe (com duas contas),
  Labirinto, Poço, Subclasse, Grau II, Forja, Armaduras, Gemas, Árvore, Runas, Reforço, Ascensão, Maestrias, Alma, Correio,
  Painel do Mestre e as telas de economia e social. O jogo rodou num build de produção apontado para o **Firebase Emulator**.
  O site publicado estava em manutenção ("FIM DO BETA!"), e o plano proíbe testar contra o banco real.
- **Subida de nível:** do 1 ao 31 jogando (Caçada, Torre, modos); 40, 50 e 60 com o ajuste de XP do Painel do Mestre, porque a
  partir do 31 o personagem não acha onde ganhar XP com o equipamento possível (seção 5). Em cada marco os pontos foram distribuídos
  e os modos do nível foram jogados de novo.
- **Bugs achados:** 31. **Corrigidos neste ciclo: 10** (2 S1, 2 S2, 6 S3), todos com teste de regressão (ou, na dependência,
  com a bateria inteira de novo). **Abertos: 21** (1 S2, que depende do texto legal do Yuri, 8 S3 e 12 S4), mais 14 propostas de
  balanço e de texto.

| Gravidade | Achados | Corrigidos | Abertos |
| --- | --- | --- | --- |
| S1 — perde progresso, recurso ou trava o jogo | 2 | 2 | 0 |
| S2 — função importante quebrada ou risco de segurança | 3 | 2 | 1 (LEGAL-01, texto legal) |
| S3 — funciona errado, com contorno | 14 | 14 | 0 |
| S4 — cosmético, texto, acessibilidade, ruído | 12 | 12 | 0 |

Os números da coluna "Corrigidos" já contam a segunda rodada (seção 11). No primeiro relatório eram 10 corrigidos e 21 abertos.

**Os três piores:**

1. **BUG-PERS-01 (S1, corrigido):** gemas, pity, loja de gemas, Árvore dos Caminhos e gemas engastadas **não eram gravadas no
   Firestore**. A purificação cobrava ouro e gemas brutas e a gema sumia; o nó da Árvore cobrava Fragmentos de Raízes e fechava de
   novo; a gema saía do encaixe. Em produção, todo jogador do Grau II perdia esses recursos.
2. **BUG-LAB-02 (S1, corrigido):** o Labirinto travava no 1º andar com erro 500. O documento ia para o Firestore com `undefined`,
   que o Admin SDK recusa. Os testes não pegavam porque o repositório em memória aceita `undefined`.
3. **BAL-01 (proposta, a confirmar):** com o conjunto Mítico completo do Gravoskar (arma e 5 peças), um Bárbaro **nível 50 perde
   para a 9★ e para a 10★**, e no 60 perde para a 11★ e a 12★. Do nível 15 em diante a Caçada paga 0 XP abaixo da estrela mais alta.
   O Grau II, do jeito que está, não tem um caminho jogável de XP nem de material.

## 2. Ambiente

| Item | Como ficou |
| --- | --- |
| Servidor | `next build` + `next start` (porta 3200) com `NEXT_PUBLIC_USAR_EMULADOR=1` |
| Banco e login | Firebase Emulator (auth 9099, Firestore 8080), com o id de banco do `firebase-applet-config.json` |
| Navegador | Chromium do Playwright, desktop 1280 × 800 e celular 390 × 844 / 450 × 800; prints para o Yuri a `deviceScaleFactor: 2` |
| Contas | `qa.claude@teste.local` (Kaelith, orc Bárbaro, Dono no painel), uma segunda conta para o Teste de Equipe, 8 contas de fuzz e uma conta comum sem personagem |
| Código | branch `claude/sharp-cray-6si1eb`, com o `main` do GitLab trazido (mesmo conteúdo da base; o merge só registra o histórico) |

A Fase 0 do plano entrou no código no commit `db12a13`: emuladores no `firebase.json`, `connectAuthEmulator` e
`connectFirestoreEmulator` atrás da variável, CSP que libera o emulador só em desenvolvimento com a variável, e um teste que falha
se a variável chegar ao build de produção (`src/lib/__tests__/usarEmulador.test.ts`). O robô de progressão fica em
`scripts/teste/robo.test.ts`, fora do CI.

**O que não deu para fazer no site publicado:** o site estava em manutenção, e o captcha (Turnstile) não pode ser contornado por
automação. O clique automático no captcha foi recusado e não foi tentado de novo. Por isso o ciclo inteiro rodou no emulador.

## 3. Linha de base (Fase 1)

| Verificação | Resultado |
| --- | --- |
| `npm test` (antes) | 380 arquivos, 2.949 testes, 5 pulados, tudo verde |
| `npm test` (depois das correções) | 386 arquivos, 2.972 testes verdes, 11 pulados (ver a seção 9) |
| `npx tsc --noEmit -p .` | 0 erros |
| `npm run lint` | 0 erros, **mas o lint não lê TypeScript**: o `eslint.config.mjs` só tem o plugin do Next, sem parser de TS; os `.ts` saem como "File ignored because no matching configuration" (ver INFRA-01) |
| `npm audit --omit=dev` (antes) | **1 crítica** (`websocket-driver` ≤ 0.8.2, 8 avisos de negação de serviço) e 1 baixa (`minimatch`) |
| `npm audit --omit=dev` (depois) | 0 vulnerabilidades (SEG-01 corrigido) |
| Golden master | verde (o balanço do motor não mudou neste ciclo) |
| Build | passa |

## 4. Bugs

Formato: ID, gravidade, onde, passos, esperado, obtido, evidência e estado. Os prints ficam em
`/tmp/claude-0/s/739759968805/scratchpad/prints/` (os principais foram enviados ao Yuri no chat).

### 4.1 Corrigidos neste ciclo

| ID | Grav. | Resumo | Commit |
| --- | --- | --- | --- |
| BUG-PERS-01 | S1 | Gemas, pity, loja de gemas, Árvore e gemas engastadas não eram gravadas | `49812e8` |
| BUG-LAB-02 | S1 | `undefined` no documento travava o Labirinto no 1º andar (500) | `a4bc8e4` |
| BUG-LOGIN-01 | S2 | Erro ao carregar o personagem (ou token revogado, 401) abria a criação de personagem | `4d767e2` |
| BUG-NAV-01 | S3 | "Voltar" da Guilda e da Campanha levava a `/hud`, uma página que não existe | `3440be9` |
| BUG-FICHA-01 | S3 | Ficha no Grau II: "Nível máximo" do 30 ao 59 e "Nv. 60/30" | `19b2604` |
| BUG-CM-01 | S3 | Replay do Chefe Mundial mostrava 100 milhões de dano "fantasma" | `88ea08c` |
| BUG-LAB-01 | S3 | Labirinto abria pela URL antes do Grau II e do nível 31 | `d3a051d` |
| BUG-CRIA-01 | S3 | Passo 1 da criação aceitava nome proibido (o servidor recusava só no fim) | `7b15545` |
| BUG-OBS-01 | S3 | A rota do Labirinto devolvia 500 sem registrar o erro no log | `35497ba` |
| SEG-01 | S2 | `websocket-driver` ≤ 0.8.2 com 8 avisos críticos de negação de serviço | `12b9413` |

**BUG-PERS-01 — gemas e Árvore somem (S1, corrigido)**

- **Onde:** `src/server/persistencia/firestore.ts` (`personagemDoFirestore` e `personagemParaFirestore`), `src/game/forja.ts`
  (`lerArmasPersonagem`) e `src/game/armaduraForja.ts` (`lerArmadurasPersonagem`).
- **Causa:** o documento do personagem é regravado inteiro a cada transação (`tx.set` sem `merge`). `gemas`, `pityDeGemas`,
  `lojaDeGemas` e `arvore` não estavam no mapeamento, e a leitura das armas e armaduras descartava o campo `gemas` (os encaixes).
- **Passos:** nível 31, Grau II; abrir um nó da Árvore com 12 Fragmentos de Raízes; abrir um segundo nó; recarregar.
- **Esperado:** 2 nós abertos, 0 pontos livres.
- **Obtido:** o 1º nó some; a tela diz "você tem 1" ponto; os fragmentos foram cobrados duas vezes (30 → 18 → 6). O documento no
  emulador não tinha o campo `arvore`. O mesmo com as gemas purificadas e com a gema engastada na arma Mítica.
- **Correção:** leitura validada (`lerGemasPersonagem`, `lerPityDeGemas`, `lerLojaDeGemas`, `normalizarArvore`,
  `gemasEngastadasDoDocumento`) e gravação com `semUndefined`. Teste de ida e volta em `persistenciaFirestore.test.ts`.
- **Verificado pela interface:** 2 nós da Árvore continuam abertos depois de recarregar (print `02-arvore-com-nos-salvos`); 10
  gemas purificadas continuam lá; a gema engastada fica no encaixe 1/1 da Raiz Partida.
- **Pendente para o Yuri:** jogadores que purificaram gemas ou abriram nós em produção antes da correção perderam esses recursos.
  Dá para reconstruir pelo extrato (`transactions`) e devolver pelo Correio. Proposta, a confirmar.
- **Sugestão de prevenção:** um teste que monta um `CharacterDocument` com **todos** os campos opcionais preenchidos e exige que
  `personagemDoFirestore(personagemParaFirestore(c))` devolva todos eles. Assim, um campo novo esquecido no mapeamento quebra o
  teste na hora (proposta).

**BUG-LAB-02 — Labirinto parado no 1º andar (S1, corrigido)**

- **Onde:** `src/server/persistencia/firestore.ts`, `personagemParaFirestore` (`labirinto`, `poco`, `batalhaSangrenta`, `runas`, `campanha`).
- **Passos:** entrar no Labirinto e passar pela primeira porta.
- **Obtido:** `POST /api/labirinto/agir` → 500 (39 vezes no registro do ciclo), corrida presa. Causa: `oferta: undefined` ao passar
  de andar.
- **Correção:** `semUndefined` nesses campos e um teste que procura qualquer `undefined` no documento.

**BUG-LOGIN-01 (S2, corrigido):** se `/api/character/me` falhava (rede, 500) ou o token estava revogado (401, por exemplo depois do
"Entrar de novo" do painel), a tela de login caía no assistente de criação, como se a conta não tivesse personagem. Agora o 401 sai
da sessão e mostra o login; os outros erros mostram "Tentar de novo" e "Sair" (`src/lib/respostaDoPersonagem.ts`,
`src/app/login/page.tsx`).

**BUG-NAV-01 (S3, corrigido):** `GuildaScreen.tsx:190` e `CampanhaScreen.tsx:440` usavam `href="/hud"`. Os dois testes dessas
telas conferiam `/hud`, ou seja, tinham o bug gravado como esperado; foram atualizados. O teste novo
`src/lib/__tests__/linksInternos.test.ts` confere que todo `href`, `push` e `replace` interno aponta para uma rota de `src/app`.

**BUG-FICHA-01 (S3, corrigido):** `FichaHero.tsx` tinha `isMaxLevel = nivel >= 30` e o texto `'Nv. {nivel}/30'`. Agora o teto vem de
`nivelMaximoDoPersonagem` (30 no Grau I, 60 no Grau II). Print `01-ficha-nivel-60`.

**BUG-CM-01 (S3, corrigido):** o replay (`src/lib/cacadaReplay.ts`) calculava o Sobreescudo inicial do monstro pela vida, e o motor
usa `monstro.sobreescudoInicial` quando existe. No Chefe Mundial (vida de 1e9), a luta mostrava "Dano causado 100.007.123" com
"Melhor de hoje 7.172". Afetava também o Chefe Semanal e a Batalha Sangrenta.

**BUG-LAB-01, BUG-CRIA-01, BUG-OBS-01 (S3, corrigidos):** o Labirinto agora diz `aberto: false` e a tela mostra o cadeado com a
mensagem do nível; a criação avisa do nome proibido no passo 1 e desativa o "Continuar" (print `06-criacao-nome-proibido`); a rota
do Labirinto registra o erro interno (`labirinto.erro_interno`) antes de responder 500.

### 4.2 Abertos no primeiro relatório (todos corrigidos na segunda rodada, menos o LEGAL-01; commits na seção 11)

| ID | Grav. | Onde | O que acontece | Proposta |
| --- | --- | --- | --- | --- |
| LEGAL-01 | S2 (para o lançamento) | `/termos`, `/privacidade` | Os textos dizem "em elaboração"; o aceite legal da criação aponta para eles | Texto final antes de abrir ao público (decisão do Yuri) |
| BUG-EQUIPE-01 | S3 | `TesteEquipeScreen.tsx`; o servidor grava `party.ultimoResultado` (`testeEquipe.ts:354`) | Quem não é o líder não vê a luta nem o resultado, nem recarregando | A tela de todos os membros mostra o último resultado da party |
| BUG-FIM-01 | S3 | `TelaDeFimDeLuta.tsx:200-206`; `GuerreiroScreen` e Torre não passam `telaDeFim` | Na derrota do Guerreiro e da Torre, "Tentar novamente / Voltar à cidade" aparecem pintados no vídeo, sem clique | Usar os botões reais, como na Caçada |
| BUG-UI-01 | S3 | Loja Premium no celular (390 px) | A página estoura a largura (rolagem lateral) | Quebrar a grade dos pacotes em 1 coluna |
| BUG-FORJA-01 | S3 | Forja | O pop-up da arma fabricada não tem "Equipar"; a aba "Minhas" não equipa; é preciso ir à Ficha | Botão "Equipar" nos dois lugares |
| BUG-LAB-03 | S3 | Labirinto, fim da corrida | "Você caiu no Labirinto. (0 andares)" e "Itens desta corrida: —" depois de passar 4 andares | Contar andares sem luta (altar, mercador) e mostrar os itens ganhos |
| BUG-UI-02 | S3 | Resultado da luta | As caixas de XP e Ouro aparecem vazias durante a animação; número flutuante colado na vida ("+1353494/3494") | Mostrar os valores desde o início; afastar o número flutuante |
| BUG-A11Y-01 | S3 | Resultado do Guerreiro | Não tem `role="dialog"` (leitor de tela não anuncia) | Igualar à Caçada |
| BUG-UI-03 | S3 | Celular, várias telas | Alvos de toque menores que 44 px (setas do livro da Caçada, × das gemas); a fonte pixel some com acentos em tamanho pequeno ("Faltam gemas brutas" nas Gemas) | Mínimo de 44 px e fonte maior nos rótulos pequenos |
| BUG-UI-04 | S4 | Luta | "Pular para o fim" fica coberto pela animação de entrada (canvas por cima): o toque não chega ao botão nos primeiros segundos | Botão acima do canvas ou liberar após a entrada |
| BUG-HUD-01 | S4 | `HudHeader.tsx:27-38` | No nível 60 o Hub mostra a barra de XP "0/27,7K" | Mostrar "Máx." no teto do Grau (precisa de texto novo: proposta) |
| BUG-POCO-01 | S4 | Poço, fim da corrida | Ao cair no 1º inimigo aparece "0 inimigos em 0 rodadas" | Contar as rodadas da luta perdida |
| BUG-MESTRE-01 | S4 | Painel do Mestre, ajuste | `selo-da-travessia` dá "Material desconhecido" (não dá para ajudar um jogador no portão do Grau II) | Aceitar os itens do Grau II e das gemas |
| BUG-MESTRE-02 | S4 | Painel do Mestre, ajuste | XP dado no nível máximo continua acumulando | Recusar ou avisar no teto |
| BUG-INT-01 | S4 | Sinais de integridade | "Muito ouro em uma hora" dispara com o presente do próprio Mestre (falso positivo) | Não contar o que veio do Correio do Mestre |
| BUG-OBS-02 | S4 | Console de todo jogador | `GET /api/mestre/eu` → 403 no console a cada carga do Menu | Só perguntar quando a conta tem papel, ou responder 200 com `papel: null` |
| BUG-CSP-01 | S4 | CSP | Bloqueia o `cleardot.gif` do Google (erro no console) | Liberar o host ou ignorar |
| BUG-UI-05 | S4 | Labirinto | A tela usa outro visual (texto simples, sem as molduras de pixel art das outras telas) | Igualar ao kit das Provações |
| BUG-UI-06 | S4 | Mapas e lutas | Alguns sprites de monstro ficam cortados na borda da arena | Ajustar a caixa do sprite |
| BUG-A11Y-02 | S4 | Distribuição de atributos | Botões + e − têm só ícone (o `aria-label` existe, mas o texto visível não) | OK para leitor de tela; conferir contraste no celular |
| INFRA-01 | S4 | `eslint.config.mjs` | O lint não lê `.ts`/`.tsx` (sem `typescript-eslint`); só o `tsc` pega erro de tipo | Acrescentar `typescript-eslint` com regras mínimas |

### 4.3 Propostas de balanço, regra e texto (a confirmar; o que entrou no código está na seção 11)

| ID | Onde | O que o teste mostrou | Proposta |
| --- | --- | --- | --- |
| BAL-01 | Caçada 9★–12★ | Bárbaro Mítico (Raiz Partida + 5 peças do Gravoskar): nível 31 perde 4/4 na 10★; nível 40 perde 8/8; nível 50 perde para a 9★ (Oryndrak 799/1480 no fim) e a 10★ (Gravoskar 3465/3964); nível 60 perde para a 11★ e a 12★. Vida do herói: 621 (31), 655 (40), 694 (50), 734 (60) | Rever a vida por nível e a defesa das peças Míticas, ou baixar a vida e o ataque da 9★–10★; simular por classe com o robô antes de mexer |
| BAL-02 | Grau II, materiais | As peças Míticas do Gravoskar pedem material do próprio Gravoskar, que nem com elas cai: o caminho é circular | A 10★ precisa ser vencível com o equipamento da 9★, ou um material de entrada vir de outro modo |
| BAL-03 | XP da Caçada | +2 XP por luta na 1★; do 15 em diante, 3★ e abaixo pagam 0; no 31, 5★, 6★ e 9★ pagam 0. Robô: 6.000 lutas (75 h) e nenhuma classe passou do 19 só caçando | Faixa de "XP cheio" maior, ou piso de XP por luta vencida |
| BAL-04 | Batalha Sangrenta e Subclasse | Fácil (monstros 5★) perde no nível 20; a Subclasse pede 30 Fragmentos de Alma, que só saem dela: bloqueio em cadeia | Fragmentos também na Torre ou nas missões, ou Fácil com monstros 3★–4★ |
| BAL-05 | Guerreiro I | Perde no nível 12: chefe com 1.110 de vida contra 70 do herói | Rever a vida do 1º chefe |
| BAL-06 | Labirinto Normal | No 31 com equipamento 3★: o andar 5 tem uma única porta, Elite (Morthalak, 3.494 de vida), e mata | Nunca uma única porta Elite; sempre uma alternativa |
| BAL-07 | Árvore dos Caminhos | 1º nó custa 12 Fragmentos de Raízes, o 3º 15; o Labirinto dá 1 por andar numa corrida por dia | Mais fragmentos por andar, ou o Poço e a Torre Invertida também darem |
| BAL-08 | Forja, atributo da arma | A arma do Bárbaro sai com atributo inútil: Inteligência +6 na 3★; Arcano +125 na Mítica Raiz Partida (atributo fixo da árvore) | Atributo ligado à classe de quem forja, ou reforja que troque o atributo |
| BAL-09 | Torre Invertida | É a única fonte boa de XP no Grau II (120 a 600 por andar); no nível 60 ainda mostra "XP +120" | Trocar o XP por outra recompensa no teto |
| BAL-10 | Caçada, livro | O monstro-chave fica na última página do livro: o robô fez 100 lutas na 1★ sem achá-lo | Destacar o monstro-chave ou abrir o livro nele quando a estrela seguinte está trancada |
| BAL-11 | Limite de contas | 3 contas por rede em 24 h barra a 4ª; operadoras com CGNAT põem muita gente atrás do mesmo IP | Subir o limite ou exigir e-mail verificado em vez de bloquear |
| TXT-01 | `src/rules/labirinto.ts:38-41` | Os itens do Labirinto dizem "Será usado na Árvore dos Caminhos", e a Árvore já usa | "Usado na Árvore dos Caminhos" |
| TXT-02 | Loja Premium | "As compras serão ligadas em breve" | Decidir antes do lançamento |
| TXT-03 | Teste de Equipe | Sem texto do resultado para os membros (ver BUG-EQUIPE-01) | Texto do resultado para todos |

## 5. O que o jogo mostrou em cada faixa

| Faixa | Como subiu | Observação |
| --- | --- | --- |
| 1–10 | Caçada 1★–3★, Torre Celestial (12 andares, chefe Rikk) | Tutorial ok; +2 XP por luta na 1★ cansa; monstro-chave escondido |
| 10–20 | Caçada 3★–5★ com o equipamento 3★ completo | No 15, a 4★ dá 0/3 vitórias e a 3★ paga 0 XP: **zona morta** (BAL-03) |
| 20–30 | Expedição, Batalha Sangrenta (derrota), Subclasse Berserker (via Correio do Mestre) | Subclasse travada sem Fragmentos de Alma (BAL-04) |
| 30–31 | Grau II liberado com 10 Selos e 40 mil de ouro; animação "Você atravessou!" | Ok |
| 31 | Torre Invertida (10 andares, chefe Orvakhul), Poço (6 inimigos), Labirinto (andar 5), Árvore, Gemas, Runas | A Torre Invertida é o único XP bom; a 10★ é invencível (BAL-01) |
| 40, 50, 60 | Ajuste de XP pelo Painel do Mestre | 11★ e 12★ abrem e carregam a luta; todas perdidas |

## 6. Matriz de cobertura

✅ passou · ⚠️ passou com achado · ❌ falhou (bug) · — não testado

| Área | Desktop | Celular | Servidor | Observação |
| --- | --- | --- | --- | --- |
| Login, sessão, revogação | ⚠️ | ✅ | ✅ | BUG-LOGIN-01 corrigido |
| Criação (aceite, idade, nome, 5 passos) | ⚠️ | ✅ | ✅ | BUG-CRIA-01 corrigido; data em formato do navegador |
| Hub, Menu, Ficha | ⚠️ | ✅ | — | BUG-FICHA-01 corrigido; BUG-HUD-01 aberto |
| Atributos (distribuir, limpar, resetar) | ✅ | ✅ | ✅ | |
| Caçada 1★–5★ | ⚠️ | ✅ | ✅ | BAL-03, BAL-10 |
| Caçada 6★–12★ (rank alto) | ⚠️ | ✅ | ✅ | Telas ok; derrotas (BAL-01) |
| Torre Celestial | ⚠️ | ✅ | ✅ | BUG-FIM-01 |
| Torre Invertida | ✅ | ✅ | ✅ | 10 andares; BUG-UI-04 |
| Guerreiro | ⚠️ | — | ✅ | BUG-FIM-01, BUG-A11Y-01, BAL-05 |
| Expedição (vagas, Avanços, coleta, Maestria) | ✅ | ✅ | ✅ | |
| Chefe Mundial | ⚠️ | ✅ | ✅ | BUG-CM-01 corrigido |
| Batalha Sangrenta | ⚠️ | ✅ | ✅ | BAL-04 |
| Teste de Equipe (2 contas) | ❌ | — | ✅ | BUG-EQUIPE-01 |
| Labirinto Normal | ❌→✅ | ✅ | ✅ | BUG-LAB-01/02 corrigidos; BUG-LAB-03, BAL-06 |
| Labirinto Infernal | — | ✅ (tela) | — | Exige vencer o Normal (não aconteceu) |
| Poço sem Fundo e cartas | ⚠️ | ✅ | ✅ | BUG-POCO-01 |
| Subclasse | ✅ | — | ✅ | |
| Grau II (portão e animação) | ✅ | ✅ | ✅ | BUG-MESTRE-01 |
| Forja (fabricar, Mítica 10★, encaixe) | ⚠️ | — | ✅ | BUG-FORJA-01, BAL-08 |
| Armaduras (fabricar, equipar, conjunto Gravoskar) | ✅ | ✅ | ✅ | |
| Gemas (purificar ×10, filtros, engastar) | ❌→✅ | ⚠️ | ✅ | BUG-PERS-01 corrigido; BUG-UI-03 |
| Gemas (lapidar, derreter) | — | — | ✅ (testes) | Sem Pó e sem Selo no personagem |
| Árvore dos Caminhos | ❌→✅ | ✅ | ✅ | BUG-PERS-01 corrigido; BAL-07 |
| Runas | ✅ (tela vazia) | — | — | Runas só saem das caixas do ranking do Poço (fecha à 0h) |
| Reforço e Ascensão de Habilidade | ✅ | — | ✅ | Reforço 0 → 1 ok; Ascensão trancada (pede Reforço 30) |
| Maestrias | ✅ | — | ✅ | |
| Alma | ✅ (vazia) | — | — | Sem cartas |
| Correio (presente do Mestre, coleta) | ✅ | — | ✅ | |
| Mochila, Resgate, Loja | ✅ | ✅ | ✅ | |
| Loja Premium, VIP | ⚠️ | ❌ | — | Compras desligadas; BUG-UI-01 |
| Mercado, Leilão | ⚠️ | ✅ | — | Exige e-mail verificado (o emulador não verifica) |
| Guilda, Campanha | ❌→✅ | ✅ | — | BUG-NAV-01 corrigido; Campanha "ainda não começou" |
| Ranking, Missões, Conquistas, Coleção, Bestiário, Buscar, Anúncios | ✅ | ✅ | — | |
| Ferreiro (reforja) | ⚠️ | — | — | Só a fala de entrada; reforja não testada pela interface |
| Arena e Campeonato | — | — | — | Precisa de vários jogadores com personagem; ficou para o beta |
| Chat (denúncia, moderação) | — | — | — | Não testado neste ciclo |
| Painel do Mestre (busca, ajuste, Correio, fila, sessão de 30 min) | ⚠️ | — | ✅ | BUG-MESTRE-01/02, BUG-INT-01 |
| Concorrência e idempotência | — | — | ✅ | Seção 7 |
| Autorização | — | — | ✅ | Seção 7 |
| Regras do Firestore no emulador | — | — | — | Não rodadas com `@firebase/rules-unit-testing`; ficou para o próximo ciclo |
| Áudio | — | — | — | Navegador sem som |

## 7. Servidor, concorrência e segurança

Todos no emulador, com o token da conta de teste, por HTTP direto.

| Teste | Resultado |
| --- | --- |
| 10 purificações ×1 ao mesmo tempo com 5 gemas brutas | 5 × 200 e 5 × 400 "Gemas brutas insuficientes"; −10.000 de ouro; 15 gemas; pity 15. Correto |
| 12 compras de 10 Garras Lodosas ao mesmo tempo (limite mensal 50) | 5 × 200 e 7 × 400 "limite deste item"; exatamente 50 itens e 7.500 de ouro. Correto |
| 6 Caçadas ao mesmo tempo com o mesmo `combateId` | Todas 200 com o mesmo resultado; o ouro subiu **uma vez** (+215). Repetir depois: 200, sem pagar. Correto |
| Conta comum chamando `/api/mestre/eu`, `jogadores`, `log`, `correio` | 403 "Acesso restrito aos Mestres" |
| Loja com quantidade −5 | 400 "Quantidade inválida" |
| Conta sem personagem em `/api/gemas/purificar` | 404 "Personagem não encontrado" |
| Painel: sessão do Mestre mais velha que 30 min | Pede "Entrar de novo" (e revoga as outras sessões; foi o que expôs o BUG-LOGIN-01) |
| Sinais de integridade | "Ritmo regular demais" pegou o robô de cliques (funciona); "Muito ouro em uma hora" deu falso positivo (BUG-INT-01); "Muitas contas na mesma rede" barrou a 4ª conta |

## 8. Personas e robô

Resumo aqui; detalhes no relatório de diversão.

- **Robô em memória (6 classes, 6.000 lutas cada, 45 s por luta = 75 h):** nível final 17 a 19; o nível 10 chega com cerca de 215
  lutas (2,7 h); ouro ganho de 476 a 534 mil, perdido de 31 a 46 mil; chaves 1–3 ou 1–4. Ninguém chega ao 20 só com a Caçada.
- **Robô de cliques (Playwright):** 154 lutas pela interface do nível 2 ao 31, 151 vitórias, 8,6 s por luta com "Pular para o fim".
  XP por luta: 1,6 (1★), 2,0 (2★), 5,9 (3★), 0 (4★ e 5★ no nível 15+).

## 9. Commits deste ciclo e verificação final

Branch `claude/sharp-cray-6si1eb` (enviado para o GitHub; o `main` é do Yuri):

1. `db12a13` Fase 0: emulador e robô
2. `4d767e2` BUG-LOGIN-01
3. `7b15545` BUG-CRIA-01
4. `d3a051d` BUG-LAB-01
5. `88ea08c` BUG-CM-01
6. `a4bc8e4` BUG-LAB-02 (S1)
7. `48929bd` merge do `main` do GitLab (sem mudança de código)
8. `49812e8` BUG-PERS-01 (S1)
9. `19b2604` BUG-FICHA-01
10. `3440be9` BUG-NAV-01
11. `35497ba` BUG-OBS-01
12. `12b9413` SEG-01: `npm audit fix` (websocket-driver 0.8.3, minimatch 11.0.12, websocket-extensions 0.3.0)

Verificação final (o que o CI roda), em 09/12/2026:

| Verificação | Resultado |
| --- | --- |
| `npm run lint` | 0 erros |
| `npx tsc --noEmit -p .` | 0 erros |
| `npm test` | 386 arquivos (385 verdes, 1 pulado: o robô, fora do CI) e 2.972 testes verdes, 11 pulados (os 5 de antes e os 6 do robô) |
| `npm run build` | compilou |

Nenhum teste foi pulado, desligado ou apagado para ficar verde. Dois testes antigos (Guilda e Campanha) conferiam o link quebrado
`/hud` e foram corrigidos para `/hub`, junto com o bug.

## 10. O que ficou de fora e por quê

- **Site publicado:** em manutenção; e o captcha não pode ser contornado. Nada foi testado contra o banco de produção.
- **Arena, Arena Ranqueada, Campeonato, Chat, Guilda com membros, Chefe Semanal:** precisam de vários jogadores reais ao mesmo tempo.
- **Lapidar e derreter gemas pela interface, Labirinto Infernal, Runas equipadas, Ascensão:** exigem recursos que o personagem não
  conseguiu ganhar jogando (Pó, Selo, vitória no Normal, caixas do Poço, Reforço 30). As regras têm testes automáticos verdes.
- **Regras do Firestore** com `@firebase/rules-unit-testing` e **áudio:** próximo ciclo.
- **Viradas de dia e de semana** no emulador: só pelos testes automáticos existentes (com `vi.useFakeTimers`).

## 11. Segunda rodada de correções (09/12/2026)

Pedido do Yuri: corrigir todos os bugs e aplicar as propostas, **menos o balanceamento dos monstros**. Cada correção tem um teste que
falhava antes, num commit pequeno, no branch `claude/sharp-cray-6si1eb`. Nenhum teste foi pulado, desligado ou apagado. Os prints
das mudanças visuais foram enviados ao Yuri no chat.

### 11.1 Bugs corrigidos

| ID | Grav. | O que mudou | Commit |
| --- | --- | --- | --- |
| BUG-EQUIPE-01 | S3 | Os membros da party veem a luta e o resultado do Teste de Equipe (também cobre o TXT-03) | `989d8c5e` |
| BUG-FIM-01 | S3 | A derrota do Guerreiro e da Torre ganha botões de verdade ("Continuar") em vez dos pintados no vídeo | `71a8fab2` |
| BUG-A11Y-01 | S3 | O resultado do Guerreiro é um `role="dialog"`, anunciado ao leitor de tela | `bb82002b` |
| BUG-LAB-03 | S3 | O fim do Labirinto conta os andares sem luta (altar, mercador) e mostra as bênçãos e os itens | `7daaf67b` |
| BUG-FORJA-01 | S3 | "Equipar" direto no pop-up da Forja e na aba Minhas | `4f8bf938` |
| BUG-UI-01 | S3 | A Loja Premium não rola para o lado no celular | `b183ead9` |
| BUG-UI-02 | S3 | As caixas de XP e Ouro do resultado já vêm preenchidas; o número do escudo sai de cima da vida | `71b5d917` |
| BUG-UI-03 | S3 | Alvos de toque de 44 px (setas do livro, × das gemas) e texto pixel legível nas Gemas | `9ab7eb8c` |
| BUG-HUD-01 | S4 | A barra de XP do Hub mostra o teto do Grau em vez de "0/27,7K" (texto "Máx.": proposta, a confirmar) | `5937220d` |
| BUG-POCO-01 | S4 | O fim do Poço conta as rodadas da luta perdida | `6a606e37` |
| BUG-MESTRE-01 e 02 | S4 | O ajuste do Painel aceita os itens do Grau II e das gemas, e recusa XP no nível máximo | `c572ccdd` |
| BUG-INT-01 | S4 | O ouro resgatado do Correio do Mestre não conta para "Muito ouro em uma hora" | `9c5e629c` |
| BUG-OBS-02 | S4 | O atalho do Mestre não gera mais 403 no console de todo jogador | `3e1d373d` |
| BUG-CSP-01 | S4 | A CSP libera o `cleardot.gif` do Firestore | `6d387128` |
| BUG-UI-04 | S4 | Contador de turnos, 2× e "Pular para o fim" ficam acima da animação de entrada e funcionam durante ela | `95ceb2c5` |
| BUG-UI-05 | S4 | O Labirinto usa o cabeçalho de pergaminho das Provações (título, voltar e ficha do jogador) | `e3162e5a` |
| BUG-UI-06 | S4 | O monstro cabe inteiro na arena em tela deitada (antes 149 de 149 cortados em 1280 × 720) | `5c619232`, `535e2168` |
| BUG-A11Y-02 | S4 | O + e o − dos atributos têm 44 px de área de toque na largura (na altura não cabe: as linhas ficam a 36 px) | `816dae2d` |
| INFRA-01 | S4 | O lint lê TypeScript (`typescript-eslint` com regras mínimas e `react-hooks`); 62 imports e variáveis sem uso limpos | `1ddf0e52` |
| TXT-01 | — | Os itens do Labirinto dizem "Usado na Árvore dos Caminhos" | `a8d154ed` |

### 11.2 Propostas aplicadas (números novos: proposta, a confirmar)

| ID | O que mudou | Número novo | Commit |
| --- | --- | --- | --- |
| BAL-03 | A trava contra farm da Caçada para num piso: a luta vencida nunca paga 0 | Piso de 25% do XP da luta, e no mínimo 1 (`CACADA_XP_PISO_PERCENTUAL`) | `e3bd4104` |
| BAL-04 | A Loja já vendia Fragmentos de Alma (1.000 de ouro), mas só 20 por mês; a Subclasse pede 45 (30 + 15). O limite sobe | 50 por mês (`LIMITE_MENSAL_DE_FRAGMENTOS_DE_ALMA`) | `b4d9f273` |
| BAL-06 | O andar de Elite do Labirinto tem duas portas: a Elite e uma luta comum, em ordem sorteada pela semente | — | `bdc66449` |
| BAL-07 | Mais Fragmentos de Raízes no Labirinto Normal | 2 por andar (era 1) e 3 na Elite (era 2) | `044e83e3` |
| BAL-09 | No nível máximo, a Torre Invertida mostra "XP: nível máximo" em vez de prometer "XP +120" | — | `cecfa5a4` |
| BAL-10 | O livro da Caçada abre no monstro-chave que falta vencer, e o aviso de estrela trancada diz o nome dele ("Vença Urso Gigante, o monstro-chave da 1★") | — | `9f88a758` |

Prévias novas para os prints: `luta?…&abertura=1`, `atributos`, `torre-invertida?…&nivel=N`, `labirinto?estado=elite` e
`livro?nivel=N&chaves=1,2` (listadas no `CLAUDE.md`).

### 11.3 O que não foi feito, e por quê

| ID | Por quê | O que o Yuri precisa decidir |
| --- | --- | --- |
| BAL-01, BAL-02, BAL-05 | Balanceamento dos monstros: fora do pedido | Continuam como proposta (seção 4.3). Sem eles, o Grau II segue sem um caminho vencível na 10★ |
| BAL-04 (a parte da Batalha Sangrenta Fácil) | Trocar os monstros 5★ por 3★–4★ é balanço de monstro | Se a Fácil deve usar monstros mais fracos |
| BAL-03 (a parte maior) | O XP da Caçada é "curto" de propósito (5% da base da estrela). O piso tira o "0 XP", mas não faz da Caçada o caminho de subir | Se a Caçada deve dar XP de verdade no Grau II ou se outro modo cumpre esse papel |
| BAL-08 | O atributo sorteado entre 6, com nova chance na reforja, é uma decisão de design de 24/11/2026; a evolução herda o atributo, e foi por isso que a Mítica do Bárbaro saiu com Arcano | Se o atributo deve seguir a classe de quem forja |
| BAL-09 (a recompensa) | Só o texto mudou; trocar o XP por outra recompensa no teto é um número novo de economia | O que a Torre Invertida dá no nível máximo |
| BAL-11 | O limite de 3 contas por rede é uma defesa contra contas falsas; mudar é decisão de segurança | Subir o limite, ou trocar o bloqueio por e-mail verificado (as operadoras com CGNAT põem muita gente no mesmo IP) |
| TXT-02 | "As compras serão ligadas em breve" só muda quando os pagamentos forem ligados | Quando ligar as compras |
| LEGAL-01 | Termos de Uso e Política de Privacidade são texto jurídico (LGPD, menores de idade, compras). O Claude não escreve texto legal no lugar de um advogado | O texto final, do Yuri ou de um advogado, antes de abrir ao público |

### 11.4 Verificação final da segunda rodada

| Verificação | Resultado |
| --- | --- |
| `npm run lint` (agora lendo TypeScript) | 0 problemas |
| `npx tsc --noEmit -p .` | 0 erros |
| `npm test` | 397 arquivos verdes (1 pulado: o robô, fora do CI) e 3.018 testes verdes, 11 pulados (os mesmos de antes) |
| `npm run build` | compilou |
