# Realms of Nocthera 2 — guia para o Claude

RPG online de dark fantasy em Next.js 15 (App Router) + TypeScript + Firebase (Auth, Firestore, Admin SDK),
publicado no Cloud Run. Tudo em português do Brasil: código, comentários, commits e textos do jogo.

## Papel

O Claude atua como desenvolvedor sênior do projeto: propõe, implementa, testa e explica. As decisões de design
são do Yuri (os comentários do código registram "decidido pelo Yuri em DD/MM/AAAA"); números novos entram como
"proposta, a confirmar" até ele aprovar.

## Regras fixas

- O servidor é a fonte da verdade. Nada de regra de jogo em componente React.
- `src/rules/` = dados e regras puras; `src/game/` = funções puras (motor de combate); `src/server/` = transações,
  persistência e validação; `src/components/` = só apresentação.
- Toda operação do personagem é uma transação no Firestore (`src/server/persistencia`).
- Funções que dependem da data recebem `agora = new Date()` como parâmetro; os testes passam a data ou usam
  `vi.useFakeTimers({ toFake: ['Date'], now })`. Nunca escrever teste que depende do relógio real.
- Antes de concluir: `npm run lint`, `npx tsc --noEmit -p .`, `npm test` e, se mexeu em página, `npm run build`
  (é o que o CI roda em `.github/workflows/ci.yml`).
- Dias e semanas seguem o horário de Brasília (as semanas começam na segunda-feira, 0h).

## Repositórios

- **GitLab** (`gitlab.com/realmsofnocthera/realms-of-nocthera`, remoto `gitlab`) é o repositório principal e o mais
  atual. O **GitHub** (`origin`) recebe o mesmo branch de desenvolvimento. Antes de começar, traga o `main` do GitLab
  (`git fetch gitlab main && git merge FETCH_HEAD`): o GitHub chegou a ficar 194 commits atrás.
- O Claude só envia para o branch de desenvolvimento da sessão, nos dois remotos. O `main` é do Yuri.
- O token do GitLab fica guardado no ambiente (o proxy injeta; ninguém vê o valor). Nunca colar token no chat.
- Se o balanço do motor mudar (como no GitLab de 24/11), o golden master falha de propósito: confira que a causa é a
  regra nova e regrave com `UPDATE_GOLDEN=1 npx vitest run src/game/__tests__/goldenMaster.test.ts`.

## Skills de game dev

`.claude/skills/` traz as skills do repositório
[awesome-gamedev-agent-skills](https://github.com/realmsofnocthera-creator/awesome-gamedev-agent-skills)
(Apache-2.0, cópia do commit c6ca6c4) que servem para este jogo. O jogo não usa engine (é React/DOM), então as
skills de engine ficaram de fora. Use primeiro o `router`; as mais usadas aqui:

| Tarefa | Skill |
| --- | --- |
| Atributos, XP, dano, itens, raridades, missões | `rpg` |
| Cartas da Alma, efeitos e resolução | `card-game` |
| Modos com sorteio, ondas, runs (Torre, Batalha Sangrenta, novos modos roguelike) | `roguelike`, `procedural-gen` |
| Telas, HUD, menus, acessibilidade | `game-ui-ux`, `input-systems` |
| Sensação do combate, feedback, números na tela | `game-feel`, `audio-design` |
| Dados do personagem e migração de esquema | `save-systems` |
| Comportamento de chefes e monstros | `game-ai`, `ai-behavior-trees-utility-ai` |
| Forja, materiais, receitas | `survival-crafting` |
| Campanha, cenas e diálogos | `dialogue-systems`, `visual-novel`, `level-design` |
| Arte e assets em família (planejar, validar) | `create-game-assets` |
| Desenhar pixel art (ícones, itens, sprites) | `pxl-pixel-art` (o jogo renderiza com `node .claude/skills/pxl-pixel-art/bin/pxl.js build arquivo.px.js`); a skill `codixel` vale quando há imagem de referência para pixelar e animar |
| GDD, documentos de sistema | `game-docs` |
| Arte em colagem de papel (pop-up papercraft): fundos, retratos, monstros, telas | `papercraft` (cópia do commit 30e9aaf do repositório [papercraft](https://github.com/realmsofnocthera-creator/papercraft), MIT; o estilo das artes finais, pedido do Yuri em 14/12/2026) |
| Desempenho (bundle, imagens, leituras no Firestore) | `performance-optimization` |

### Perspectiva e fluxo da arte dos monstros

O jogo usa a perspectiva **3/4 (quase de cima, de frente)** em monstros, heróis e arenas: veja os monstros e mapas que já existem
antes de qualquer arte nova. Referências **laterais** (como as primeiras do 10★) não servem. Fluxo decidido pelo Yuri em
30/11/2026: primeiro o monstro no jogo (texto, status, materiais), depois a imagem no ElevenLabs em 3/4, depois a pixelagem **leve**
(sem reduzir demais, para a arte continuar legível). Monstro sem arte cai na silhueta, e os testes têm uma lista explícita do que
ainda espera arte.

### Print a cada mudança visual

Decisão do Yuri (01/12/2026): **toda mudança que o jogador vê vem com um print**, para ele acompanhar. A prévia renderiza as telas reais com
um personagem de teste, sem login (rota `/previa/<cena>`, só em desenvolvimento, em `src/components/previa/Previa.tsx`):

```bash
npx next dev -p 3100 &                                   # deixe ligado; a 1ª visita de cada rota demora (compila)
node scripts/previa/capturar.cjs <pasta> "livro?e=11" "grau2?estado=pronto" "mochila" "bestiario"
```

Cenas: `gemas?aba=purificar|gemas|lapidar[&gema=g1][&novas=1][&lapidar=g1]`, `resgate` (aba Gemas), `gemas?aba=gemas` (com os filtros de tipo, raridade e habilidade), `ferreiro`, `livro?e=<estrela>`, `bestiario`, `mochila`, `armaduras`, `ficha?pecas=<0-5>&arma=1`, `arma?pecas=<0-5>&base=<id da arma>&cat=<categoria>`, `minha-arma`, `minha-peca`, `perfil?moldura=<id>&cosmeticos=<ids>[&skin=<id>][&aba=titulo|avatar][&titulos=<ids>]` (molduras da loja e títulos), `configuracoes[?entrada=google][&excluir=1][&codigo=<texto>]` (tela de Configurações), `temporada[?quando=antes|aberta|oraculo][&ponto=<id>]` (o Hub da Temporada), `dragoes?dragao=kaldrun|devorador-de-essencia[&aba=cacar|forja][&estado=cedo|meio|tarde][&item=<categoria ou espaço>]` (Caçadas dos Dragões), `luta?monstro=dragao&dragao=<id>&e=6..12` (luta contra um dragão, com a arena de 3 fases), `eventos[?dia=<1-14>]`, `eventos-crescimento?e=7|14&dia=<1-14>[&resgatadas=<n>][&tudo=1][&final=1]`, `eventos-seguir[?abertas=<redes>][&seguidas=<redes>]`, `eventos-recrutamento[?recrutados=<n>][&uso=ok|ja-usou|conta-antiga][&passado=1]` `eventos-gastos[?reais=<n>][&usados=<pontos>][&pendente=1]`, `eventos-escada[?caminho=<id>][&marco=<id>][&eu=<posição>][&resgatado=1][&skins=<ids>]` (Hub de Eventos, Crescimento, Seguir, Recrutamento, Gastos e Escada), `amigos?aba=amigos|pedidos|adicionar[&n=<amigos>]`, `chat` (mensagens com o emblema e a decoração do VIP), `vip?nivel=<0-10>&resgatadas=1[&skin=<id>][&aura=<id>][&efeito=<id>]`, `hub?classe=&skin=&moldura=&vip=<0-10>` (tela inicial com os cosméticos), `luta?...&classe=&aura=&efeito=&skin=` (cosméticos equipados), `grau2?estado=faltam|pronto|liberado|animando`, `labirinto?estado=inicio|portas|portas2|altar|mercador|fim[&d=infernal]`, `provacoes[?nivel=N]`, `luta?monstro=<id>` (inclui `besta-das-raizes` e `viuva-alada`, no mapa do Labirinto), `historia?tela=continente|regiao|local|diario|fim|cena|resumo[&ate=N][&avatar=<id do avatar>][&rota=a|b][&local=<id>][&cena=<id>][&r=<respostas>][&passo=N][&sec=<cenas de missão>]` (Modo História). Ao criar uma tela ou seção nova, acrescente a cena em
`Previa.tsx`. Confira o print antes de enviar, e mande-o ao Yuri (ou diga que a mudança não tem parte visual).

### Arte do Grau II e arte provisória

**Atualização de 04/12/2026:** o Yuri deu como **prontas** as artes do Grau II listadas no parágrafo seguinte (retratos, ícones e mapas
10★–12★, ícones das exclusivas, gemas, armaduras); não estão mais na lista do que falta. O Labirinto das Raízes tem os **mapas** (Normal e
Infernal, vídeo) e os dois **Guardiões** (Besta das Raízes e Viúva Alada, parado e ataque) **do Yuri** (`scripts/labirinto/empacotar-chefes.py`,
`src/assets/mapasDoLabirinto.ts`); os 18 ícones do modo (portas, os 4 itens e as 8 bênçãos) são do Claude, **provisórios**
(`scripts/arte/labirinto.px.js` + `instalar-labirinto.py`). O Labirinto **não tem ranking** e não tem ícone no Hub: os modos novos
ficam nas Provações (decidido pelo Yuri em 04/12/2026).

Histórico (02/12/2026), feitas como provisórias: os 20 retratos e ícones dos monstros 10★–12★ (`scripts/arte/pixelar-monstros.cjs` + `instalar-monstros.py`, folhas do ElevenLabs em 3/4), os 3 mapas da 10★–12★ (capa do ElevenLabs pixelada + animação feita por código em `scripts/arte/animar-mapa.py`; **nunca gerar vídeo no ElevenLabs**, decisão do Yuri em 02/12/2026) e os 20 ícones das habilidades exclusivas (`scripts/arte/icones-exclusivas.py`, por código). As folhas de animação (parado: 8 quadros; ataque: 12) dos 20 monstros são **do Yuri** (02/12/2026), empacotadas por `scripts/monstros/empacotar-grau2.py` (não destrutivo; lê `<id>/idle`, `<id>/ataque` e `tempos.json`). **Nunca gerar vídeo no ElevenLabs.**

As fontes da arte feita pelo Claude ficam em `scripts/arte/*.px.js` (hoje: `grau2.px.js`, com o Selo da Travessia e o
ícone do menu do Grau II, **aprovados como arte final pelo Yuri em 02/12/2026**). Fora esses dois, toda arte feita assim é **provisória** (inclui `gemas.px.js`: ícones das 4 gemas, das gemas brutas, do Pó Prismático, do Selo de Fixação e do encaixe vazio, 02/12/2026) até o Yuri mandar a final: o `pxl-pixel-art` e o
`codixel` vêm dos repositórios `pxl` e `codixel` da organização (MIT).

**Beta Tester (19/12/2026):** o código `BetaTesters` dá 100 Diamantes, o título Beta Tester e a skin **Carrasco Costurado** (`skin-beta-carrasco`). A skin é **do Yuri** (`scripts/beta/skin-carrasco.py` empacota os quadros de 320 x 320 em `public/images/beta/`, `src/assets/betaArteManifesto.json`); a faixa do título é do Claude, feita por código e **provisória** (`scripts/beta/titulo-beta-tester.py`). Detalhes em `docs/CONFIGURACOES.md`.

### Equipamentos do Grau II

A tela de Armaduras tem a aba "G. superior" (bloqueada): **ela é só para os equipamentos do Ranque Mestre, no futuro** (decidido pelo Yuri em 01/12/2026). Os conjuntos 10★ a 12★ ficam
na lista normal. Bônus de conjunto só no Divino (12★); os Míticos (10★ e 11★) não evoluem.

## Documentos

**Entrega em .docx (pedido do Yuri em 02/12/2026):** todo documento de `docs/` que o Claude escrever ou alterar também vai para o Yuri em `.docx` (`pandoc docs/X.md -f gfm -o X.docx`, enviado no chat).

- `docs/ROADMAP_GRAU_2.md` — o roadmap do Grau II (02/12/2026, proposta a confirmar): estado atual, fases A–G, qualidade de vida e decisões pendentes.
- `docs/ANALISE_E_GRAU_2.md` — análise do projeto (30/11/2026) e o plano do Grau 2 (níveis 31–60), modos novos e
  qualidade de vida.
- `docs/CATALOGO_DE_MODOS_E_GRAU_3.md` — 40 modos pesquisados nos jogos mais bem avaliados do gênero, em ondas, e a
  recomendação e o esboço do Grau 3 (61–90).
- `docs/GRAU_2_MODOS_E_MECANICAS.md` — o plano do Grau 2 (v2, decidido pelo Yuri): 6 modos com mecânica única, as 6
  mecânicas novas do personagem (gemas, Árvore dos Caminhos, runas, Despertar, Afinidades, Cartas Abissais) e a
  ordem de construção.
- `docs/GEMAS_E_HABILIDADES_EXCLUSIVAS.md` — as 30 habilidades que só existem como gema.
- `docs/GEMAS_PLANEJAMENTO.md` — o planejamento completo das Gemas e Engastes (02/12/2026): decisões do Yuri (sorteio, 7 raridades, Purificação, Lapidação com Pó, encaixes 8/11), propostas do Claude (50 bônus, tabelas de chance, custos, fases) e as perguntas em aberto. `GEMAS_PROPOSTA.md` é o histórico anterior.
- `docs/GEMAS_BALANCEAMENTO.md` — o balanceamento das gemas por simulação (03/12/2026, proposta a confirmar): chance real com pity, custo até o Mítico e o Divino, economia do Pó, tetos dos bônus e as decisões recomendadas. Código em `src/game/gemasSimulacao.ts`.
- `docs/GEMAS_BONUS_SECUNDARIOS.md` — a lista completa dos 50 bônus secundários com a faixa de cada raridade, sem teto (03/12/2026, proposta a confirmar): regra do Yuri, sorteio do valor (pico com 1%) e as decisões em aberto.
- `docs/CACADA_10_ESTRELAS.md`, `docs/CACADA_11_ESTRELAS.md` e `docs/CACADA_12_ESTRELAS.md` — os monstros 10★ (Primordiais do Abismo), 11★ (Soberanos do Vazio) e 12★ (Divinos Caídos, com a raridade Divino em branco-pérola): já no jogo, sem arte,
  armas e armaduras; textos e números ainda para o Yuri aprovar.
- `docs/CONJUNTOS_DE_EQUIPAMENTO.md` — os conjuntos Míticos e Divinos do Grau II: decisões do Yuri (6 peças, bônus escalonados, passiva única, gema extra) e o que falta decidir.
- `docs/EXEMPLO_EQUIPAMENTOS_GRAVOSKAR.md` — o conjunto de equipamentos Míticos do Gravoskar (10★), o modelo aprovado para os outros monstros; os 4 da 10★ já estão no jogo (sem arte e sem efeito das exclusivas no combate).
- `docs/EXEMPLO_EQUIPAMENTOS_SERAPHYEL.md` — o conjunto Divino do Seraphyel (12★), o modelo aprovado: a Mítica, a Divina, a armadura só Divina e os bônus de conjunto; os 12 da 12★ já estão no jogo (sem arte e sem efeito de combate das exclusivas e das passivas).
- `docs/ARTE_DAS_ARMAS_GRAU_2.md` — a arte FINAL das 40 armas do Grau II (aprovada pelo Yuri em 02/12/2026) (ElevenLabs + pixelagem com o codixel + aura nas que evoluem): como foi feita, onde está e a proveniência.
- `docs/LABIRINTO_DAS_RAIZES.md` — o modo Labirinto das Raízes (03/12/2026): decisões do Yuri (normal 15 andares e Infernal 30, itens, corrida diária, sem gemas exclusivas), o que já está no código, balanceamento e pendências; sem ranking; mapas e Guardiões do Yuri (04/12).
- `docs/MODO_HISTORIA.md` — o Modo História (10/12/2026): visual novel + point-and-click (continente → região → localidade → cena), motor próprio em `src/game/historia/`, estado só no servidor em `historias/{uid}`, os Caps. IV a XV inteiros nas duas rotas, a primeira campanha completa (lotes 1 a 13 aprovados ou liberados), as missões secundárias em lotes (S1: o motor, o Diário e as quatro do Cap. IV nas duas rotas; S2: IN-04, NA-01, NA-04 e PE-07, aprovado; S3: PE-09, PE-11, IN-03, IN-01 e PE-13, aprovado; S4: PE-02, PE-03, PE-05, PE-06, PE-08 e IN-08, aprovado; S5: EX-03, HC-03, NA-09, PE-14 e IN-02, aprovado; S6: EX-02, EX-04, EX-05, HC-02, IN-05, NA-06 e NA-07, aprovado; S7: IN-06, NA-05, NA-08, PE-01, PE-04, PE-10, IN-11 e PE-15, aprovado; S8: PE-12, NA-10, IN-09, IN-07, HC-04 e HC-05, aprovado; S9: EX-06, EX-07, EX-08, NA-11 e NA-14, aprovado; S10: NA-12, NA-13, HC-06, IN-10 e NA-15, aprovado; S11: HC-07, EX-09, EX-10, EX-11 e NA-16, as últimas do plano, aprovado; a revisão de 19/12/2026, com as correções E1–E17 e as propostas a confirmar), as lutas da história na arena (tela `luta`, com replay) e as propostas.
- `docs/LOJA_PREMIUM_PAGAMENTOS.md` — as compras com dinheiro real (15/12/2026): o que já se compra (Vaga Extra, Expansão da Mochila, cosméticos e Conjuntos), o fluxo do Mercado Pago (aviso assinado, valor conferido na API, idempotência), o checklist para abrir ao público e o que falta (os cosméticos já aparecem no jogo desde 15/12/2026).
- `docs/AMIGOS.md` — os Amigos (19/12/2026, proposta a confirmar): botão no Hub, até 50 amigos, pedidos, e chamar para a guilda e para o Teste de Equipe; já no jogo, sem indicador de online.
- `docs/GUILDA_GUERRAS.md` — as Guerras de guilda e o domínio de territórios, nível 5 da guilda (v2, 19/12/2026, com as respostas do Yuri; números a confirmar): inscrição na quarta, batalha no sábado, 8 Territórios do Modo História com bônus e Guarnição, todos os membros lutam, ataques assíncronos no motor da Arena, 1 baú de emblema ao 1º; ainda sem código.
- `docs/CONFIGURACOES.md` — a tela de Configurações (16/12/2026): som, reduzir movimento, privacidade, conta, termos, suporte e exclusão da própria conta; e a pendência dos textos legais, ainda vazios.
- `docs/POLITICAS_LEGAIS.md` — os Termos de Uso, a Política de Privacidade e a de Reembolso (17/12/2026, rascunho escrito pelo Claude a pedido do Yuri, a revisar com advogado): o que cobrem, quem responde pelo jogo (`src/content/identificacao.ts`), as leis citadas, as decisões a confirmar e o inventário dos dados.
- `docs/CACADAS_DOS_DRAGOES.md` — o planejamento das Caçadas dos Dragões da Temporada 0 (17/12/2026, proposta a confirmar): 7 dificuldades (6★ a 12★), curva exponencial, 30 Entradas por dia, 21 materiais por dragão, a Forja do Dragão e equipamentos com habilidades exclusivas; ainda sem código.
- `docs/ARTES_DAS_CACADAS_DOS_DRAGOES.md` — a folha completa das artes das Caçadas dos Dragões (103 arquivos, ou 45 na versão mínima): dragões, arenas, interface, equipamentos, materiais e efeitos, com tamanho, quadros e uso.
- `docs/EVENTOS.md` — os Eventos (19/12/2026, proposta a confirmar): Hub, Crescimento de 7 e 14 dias, Seguir, Recrutamento, Gastos e Escada do Crescimento (corrida por marco, com pódio) já no jogo.
- `docs/TEMPORADA.md` — a Temporada (17/12/2026): as duas mecânicas (Temporada e Passe de temporada de 60 níveis), o botão no Hub, a tela inicial e as decisões em aberto.
- `docs/PODER_TOTAL.md` — o que conta no Poder Total e o Poder máximo hoje (03/12/2026, proposta a confirmar): pesos por bônus e simulação por classe.
- `docs/VIDEOS_VIRAIS_RPG.md` — a pesquisa de vídeos de RPG que viralizam (20/12/2026): a fórmula, o roteiro-modelo e como aplicar ao jogo.
- `docs/VINTE_E_CINCO_INVERNOS_BIBLIA.md` — a bíblia da série de vídeos curtos *Vinte e Cinco Invernos* (21/12/2026, proposta a confirmar): o inverno de 1227 D.E.P., a noite da ponte de Edran e a viúva Hedda Lark, pontos fixos e votos, elenco, arcos, estilo low poly + PS2 e o tempo de render medido; um episódio por vez, 60 a 90 s, voz do ElevenLabs.
- `docs/VINTE_E_CINCO_INVERNOS_HISTORIA_NOVA.md` — a v2 da série (21/12/2026, proposta a confirmar): só o Edran jovem vem do jogo; o samurai Ren Takamine deve 2.400 coroas a um império em 40 dias; a v1 fica como alternativa.
- `docs/VINTE_E_CINCO_INVERNOS_PILOTO.md` — o piloto de 60 s (21/12/2026, proposta a confirmar): narração, tabela de planos, números e produção; fontes em `scripts/videos/vinte-e-cinco-invernos/`.
- `docs/VINTE_E_CINCO_INVERNOS_EPISODIO_1.md` — o episódio 1 definitivo, *A Dívida* (21/12/2026, proposta a confirmar): 2:30, o mundo situado (mapa, Continente, Seiran), narração em 27 frases, tabela de planos, trecho PS2 de 24 s e propostas novas; fontes em `scripts/videos/vinte-e-cinco-invernos/ep1/`.
- `docs/MODELO_DE_AMEACAS.md`, `docs/SEGREDOS_E_CUSTOS.md` — segurança e custos.
