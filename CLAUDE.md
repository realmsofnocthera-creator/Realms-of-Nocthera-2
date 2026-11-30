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
| Arte e assets em família | `create-game-assets` |
| GDD, documentos de sistema | `game-docs` |
| Desempenho (bundle, imagens, leituras no Firestore) | `performance-optimization` |

## Documentos

- `docs/ANALISE_E_GRAU_2.md` — análise do projeto (30/11/2026) e o plano do Grau 2 (níveis 31–60), modos novos e
  qualidade de vida.
- `docs/CATALOGO_DE_MODOS_E_GRAU_3.md` — 40 modos pesquisados nos jogos mais bem avaliados do gênero, em ondas, e a
  recomendação e o esboço do Grau 3 (61–90).
- `docs/GRAU_2_MODOS_E_MECANICAS.md` — o plano do Grau 2 (v2, decidido pelo Yuri): 6 modos com mecânica única, as 6
  mecânicas novas do personagem (gemas, Árvore dos Caminhos, runas, Despertar, Afinidades, Cartas Abissais) e a
  ordem de construção.
- `docs/GEMAS_E_HABILIDADES_EXCLUSIVAS.md` — as 30 habilidades que só existem como gema.
- `docs/MODELO_DE_AMEACAS.md`, `docs/SEGREDOS_E_CUSTOS.md` — segurança e custos.
