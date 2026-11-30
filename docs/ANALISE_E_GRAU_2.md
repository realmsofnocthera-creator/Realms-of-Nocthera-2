# Realms of Nocthera 2 — Análise do projeto e plano do Grau 2

Versão de 30/11/2026, feita sobre o `main` (commit `8170d12`, PR #184). Tudo o que é número aqui é
**proposta, a confirmar pelo Yuri**.

---

> **Atualização de 30/11/2026, depois de conectar o GitLab.** A análise abaixo foi escrita sobre o `main` do GitHub, que estava
> 18 dias atrás do GitLab (194 commits). Reconferido sobre o `main` do GitLab: **(5) Next.js** já está na 15.5.29 e o
> `npm audit` dá 0 vulnerabilidades (resolvido por lá); **(3) a passiva do Orc continua sem efeito no combate**;
> os dois testes corrigidos (Passes e Campeonato) **continuam precisando da correção** (o GitLab não mexeu neles); o
> `combat.ts` tem 5.258 linhas. Os números do golden master e as 2.501 provas passam sobre o código do GitLab.

## 1. Estado do projeto

### 1.1 Saúde técnica (rodado nesta sessão)

| Verificação | Resultado |
| --- | --- |
| `npm ci` | ok (1.153 pacotes) |
| `npx tsc --noEmit` | ok, zero erros |
| `npm run lint` | ok, zero avisos |
| `npm test` | **3 falhas em 2.017 testes** no `main` (corrigidas no branch, ver 1.2) |
| `npm run build` | ok, 119 páginas |
| `npm audit --omit=dev` | 6 vulnerabilidades (1 baixa, 5 moderadas), nenhuma alta: o CI passa |

A base está boa para um jogo deste tamanho: 240 arquivos de teste, regras puras separadas do servidor, toda
escrita no servidor dentro de transação, Firestore fechado para o cliente (`firestore.rules` nega tudo por
padrão), limite de requisições, extrato de moedas, fila de revisão anti-trapaça, feature flags por sistema e
painel do Mestre com conteúdo versionado. É uma arquitetura de jogo online feita do jeito certo.

### 1.2 Problemas encontrados

**Corrigidos neste branch**

1. **Testes com bomba-relógio** (`passes.test.ts`, 2 testes). O Passe é comprado em 27/10/2026, mas o combate e a
   Forja leem a hora real; depois de 26/11 o Passe "venceu" e o teste passou a falhar. O CI do `main` ficaria
   vermelho no próximo push. Correção: o relógio do teste fica congelado no dia da compra.
2. **Teste instável** (`campeonato.test.ts`). Procurava uma luta da 1ª rodada em que o lado A venceu; como o
   resultado sai do sorteio do combate, às vezes não existia. Correção: pega o perdedor de qualquer luta.

**A corrigir (proposta)**

3. **Passiva do Orc não existe no combate.** "Instinto de Guerra" (abaixo de 30% de HP: +10% de dano físico e +10%
   de Defesa Física) aparece na criação do personagem, mas nenhum código lê `instintoDeGuerraAbaixo30Hp`. O jogador
   Orc está sem a passiva racial. Também falta conferir a fraqueza do Vampiro à luz solar.
4. **28 comentários "aguardando sistema de efeitos"** em `races.ts` que já não são verdade (as raciais ativas
   estão em `src/game/combate/racial.ts`). Limpar para não enganar quem lê.
5. **Next.js 15.5.28 → 15.5.29**: corrige 3 avisos moderados (SVG no otimizador de imagem, cookie HttpOnly em rota
   Edge, injeção de resposta em self-hosted; este último pega o Cloud Run). `npm audit fix` resolve o resto
   (fast-xml-parser, glob, minimatch).
6. **Arquivos gigantes**: `src/game/combat.ts` tem 5.206 linhas e `src/server/characterService.ts` 3.207. Antes de
   pôr o Grau 2 em cima deles, dividir: combate por fase (iniciativa, ataque, efeitos, desfecho) e o serviço por
   modo (cada provação no seu arquivo, como já é feito em `src/server/arena.ts`).
7. **Peso das telas**: `/hub` carrega 441 kB de JavaScript na primeira visita, `/personagem` 432 kB. Os catálogos
   (`armasCatalogo`, `armadurasCatalogo`, `materiais`) provavelmente vão para o navegador inteiros. Mandar só o que
   a tela mostra (pela API ou com `import()` sob demanda). No celular isso pesa.
8. **Dívida de conteúdo**: 66 marcações "proposta / a confirmar", 7 chefes do Chefe Mundial, os chefes semanais de
   guilda e os 10 chefes da Incursão ainda **provisórios**, 17 benefícios VIP "em breve". Fechar isso antes do
   Grau 2, senão o Grau 2 nasce em cima de placeholder.
9. **Sem teste de ponta a ponta.** Há 2.017 testes de unidade e de servidor, mas nenhum que abra o navegador. Um
   punhado de testes Playwright (login → criar personagem → lutar na Caçada → forjar) pegaria quebras de tela.
10. Pequenos: `package.json` ainda se chama `ai-studio-applet`; o `TODO` de `danoBase.ts:36` (cargas de passivas
    das outras classes).

### 1.3 Leitura de game design

O jogo já tem **muito** sistema para o nível 30: Caçada (1★–9★), Torre (300 andares), Guerreiro (10
dificuldades), Batalha Sangrenta, Teste de Equipe, Chefe Mundial, Expedição, Campanha, Arena, Arena ranqueada,
Campeonato, Guildas (Incursão, Pesquisa, Chefe semanal), Forja de armas e armaduras, Cartas da Alma,
Colecionáveis, Emblemas, Maestrias, Conquistas, Mercado, Leilão, Loja, VIP e Passes.

Riscos de design que valem atenção:

- **Excesso de moedas e materiais.** Ouro, Diamantes, Essência de Soberano, Moedas VIP, selos de busca (4
  qualidades), cacos e poeira de alma, fragmentos de subclasse, Fragmentos de Memória, Pedras da Recordação,
  orbes de armadura, chaves e selos do abismo, materiais de Caçada e de mundo. Para o jogador novo é muita coisa.
  No Grau 2, **não criar moeda nova**: reaproveitar as que existem com um degrau acima (ver 2.4).
- **Rotina diária longa.** Contando as provações com limite por dia, dá para passar 40+ minutos só "batendo
  ponto". Isso pede Varredura e "lutar várias vezes" (ver seção 4).
- **Mercado sem taxa.** Ouro só entra no jogo e quase não sai. O Leilão tira ouro, mas é 5 dias por semana.
  Sugestão: taxa de 5% na venda ou um custo de anúncio, e um painel no Mestre com ouro total criado e destruído
  por dia.
- **Curva de XP até o 30** soma ~34.600 XP. Não há um script que mostre "minutos por nível" com o XP real de cada
  modo. A skill `rpg` recomenda criar esse script antes de abrir o 31–60 (ver 2.1).

---

## 2. Grau 2 — níveis 31 a 60

### 2.1 Progressão central

- **Rito da Ascensão (porta do Grau 2).** No nível 30 o jogador não sobe sozinho: faz uma cadeia de missões da
  Campanha que termina na **Provação da Ascensão**, um chefe da própria classe ("o Eco do que você poderia ser").
  Vencer libera o 31. É o momento de história do Grau 2, como a transcendência do Ragnarok Online.
- **Tabela de XP 31–60.** Ponto de partida: `xp(L) = round(4200 × 1,055^(L − 30))`, que vai de 4.431 no 31 a
  ~19.800 no 59 (~20.900 no 60). Ajustar pelos minutos por nível (alvo: 45–60 min no 31, 2–3 h no 59), medidos com um script de
  balanço que roda em cada PR, como a skill `rpg` descreve.
- **Atributos**: mantém 3 pontos por nível. A cada 5 níveis do Grau 2, 1 **Ponto de Ascensão** (6 no total) para
  uma árvore pequena por classe (ver abaixo).
- **Classes (marcos novos)**
  - 35: Habilidade especial II (variação da especial que já existe, não uma 6ª barra de habilidade).
  - 40: Passiva III.
  - 45: Subclasse Tier 5 (`SUBCLASSE_TIER_MAX` passa de 4 para 6).
  - 50: **Despertar da subclasse**: a subclasse ganha uma mecânica própria (o Berserker entra em Frenesi; o
    Bastião reflete dano; o Inquisidor marca hereges…).
  - 55: Subclasse Tier 6.
  - 60: **Ultimate Desperta** (evolução da ultimate do 30, não uma nova).
- **Raças**: no 40, a **Provação da Linhagem**, uma missão por raça que desperta a habilidade racial (Fúria Orc
  II, Sopro Dracônico com a linhagem escolhida, Drenar Sangue em área…).
- **Árvore de Ascensão** (6 pontos, 3 ramos por classe, como um mini tabuleiro Paragon do Diablo IV): escolhas
  laterais, não poder bruto. Por exemplo, Cavaleiro: "Muralha" (mais Sobreescudo), "Carga" (iniciativa) ou
  "Juramento" (cura de aliado na party).

### 2.2 Conteúdo novo para 31–60

| Modo | Grau 1 hoje | Grau 2 (proposta) |
| --- | --- | --- |
| **Caçada** | 1★–9★, ranque baixo e alto | **Ranque Mestre 10★–12★** (nível 31/40/50). Espécies novas + versões **Abissais** das antigas (como o Master Rank e os monstros temperados do Monster Hunter). Monstro abissal tem 1 afixo sorteado (Enfurecido, Blindado, Vampírico, Espelhado…). |
| **Forja** | árvore até Mítico, armadura nível 0–30 | Ramos novos das árvores com materiais 10★–12★, armadura até o nível 50 e **Engastes**: 1–3 encaixes em arma/armadura para **Gemas** de efeito (como as joias do Monster Hunter e as runas do Diablo). Gemas vêm de monstros abissais. |
| **Torre Celestial** | 300 andares | **Torre Invertida**: andares −1 a −300 descendo no Abismo, chefe a cada 10. O mesmo código com outra tabela. |
| **Guerreiro** | 10 dificuldades (Tarô) | Dificuldades 11–15: os Arcanos Maiores invertidos, cada chefe com a mecânica "ao contrário". |
| **Batalha Sangrenta** | 5 dificuldades | **Pesadelo** e **Carnificina**, com afixos semanais iguais para todos (ver 3.1, Pacto Sombrio). |
| **Teste de Equipe** | 3 jogadores, 6 dificuldades | Party de 4 e a dificuldade **Abismo**, que exige papéis (tanque, cura, dano) com chefes de mecânica de grupo. |
| **Chefe Mundial** | 7 chefes provisórios | Trocar os provisórios pelos definitivos e fazer chefes com **fases** (ao cair a 66% e 33% muda a mecânica). Uma vez por semana, o **Soberano Corrompido**, com ranking separado para o Grau 2. |
| **Expedição** | 2–12 h, nunca falha | Expedições **Abissais** (nível 35) com 1 escolha no meio ("seguir pela ponte ou pelo pântano?") que muda a recompensa. |
| **Campanha** | mapas e cenas | Ato II: o mundo abaixo das raízes de Yggdrasil (o Abismo), feito no editor do Mestre que já existe. |
| **Arena** | lista + ranqueada + Campeonato | **Faixa por Grau**: quem está no 31–60 não cai contra quem está no 1–30. Temporada mensal com molduras. |
| **Guildas** | Incursão, Pesquisa, Chefe semanal | **Cerco** (ver 3.1) e ramos de Pesquisa nível 11–15. |
| **Cartas da Alma** | 54 cartas, 9 espaços | +27 cartas "Abissais" e o 10º espaço (Alma Desperta) no nível 50. |
| **Maestrias** | 100 níveis | Sem mudança no teto. Novas trilhas: Ascensão e Abismo. |

### 2.3 O que os jogos mais bem avaliados do gênero fazem e vale trazer

O Realms é um RPG de combate automático com camada de coleção e de caça. As referências mais próximas:

| Jogo | Sistema | Como entra no Realms |
| --- | --- | --- |
| Monster Hunter (World, Rise, Wilds) | Master Rank, monstros temperados, investigações, joias | Ranque Mestre, monstros Abissais com afixo, **Contratos de Investigação** (missões curtas com condição: "vença em 8 rodadas" → recompensa melhor), Engastes |
| Diablo IV / Immortal | Paragon, Nightmare Dungeons com afixos, Helltide, temporadas | Árvore de Ascensão, Pacto Sombrio (afixos), Eclipse (evento de mundo), **Temporadas** de 2–3 meses com passe gratuito |
| Path of Exile | Ligas temporárias, mapas com modificadores | A temporada traz 1 mecânica nova que depois entra no jogo base se fizer sucesso |
| Shakes & Fidget | Hellevator (evento de descida com cartões-chave), Submundo (base que os outros atacam), Fortaleza, mascotes, Hall da Fama | Torre Invertida como evento, **Refúgio** (ver 3.1), **Familiares** |
| AFK Journey / AFK Arena | Dream Realm (chefe diário com ranking), Labirinto Arcano (roguelike com relíquias), Guild Duel, baú de ociosidade | O Chefe Mundial já é o "Dream Realm". Falta o **roguelike** (Labirinto das Raízes) e o **baú de ociosidade** |
| Lost Ark | Refino com "pena" (energia do artesão garante o sucesso depois de X falhas) | Pena em todo sorteio que trava progresso (refino das Cartas da Alma, estrelas de colecionáveis, Engastes) |
| Tibia | Bestiário com charms | As maestrias de bestiário já existem; dar **Amuletos do Bestiário** (pontos gastos em efeitos contra uma classificação de monstro) |
| Ragnarok Online | Transcendência / rebirth | O Rito da Ascensão |
| Darkest Dungeon | Estresse e aflições | Inspiração para a Vigília (3.1) |

Fontes da pesquisa: [Plarium, alternativas ao AFK Arena 2026](https://plarium.com/en/blog/best-afk-arena-alternatives/),
[Pocket Gamer, AFK Journey](https://www.pocketgamer.com/afk-journey/review/),
[Pocket Gamer.biz, evolução dos sistemas de idle RPG](https://www.pocketgamer.biz/game-analysis-the-evolution-of-idle-rpg-systems),
[Shakes & Fidget, Hellevator 2026](https://home.sfgame.net/en/blog/dev-blog/its-time-for-the-next-hellevator),
[Shakes & Fidget, retrospectiva 2025](https://home.sfgame.net/en/blog/dev-blog/recap-2025). O resto vem do
conhecimento dos jogos citados.

### 2.4 Economia do Grau 2 (sem moeda nova)

- Materiais 10★–12★ entram na tabela de raridades que já existe.
- Selos de busca: um quinto selo só se o Buscar ganhar colecionáveis do Grau 2. Se não, nada.
- Diamantes continuam sendo a moeda premium; Essência de Soberano continua sendo do Chefe Mundial.
- **Gemas** e **Pontos de Ascensão** são itens/progresso, não moedas de loja.

---

## 3. Modos novos autênticos

> O catálogo completo (40 modos, ondas de lançamento e o Grau 3) está em `docs/CATALOGO_DE_MODOS_E_GRAU_3.md`.

### 3.1 Propostas

1. **Labirinto das Raízes** (roguelike, nível 31). Uma corrida por semana, com a mesma semente para todos: o
   jogador desce 15 salas escolhendo o caminho (luta, elite, fonte de cura, altar, mercador). O HP passa de uma
   sala para a outra (como na Batalha Sangrenta) e cada altar dá uma **Bênção das Raízes**, um efeito que vale só
   naquela corrida ("seus críticos aplicam Sangramento"). Ranking semanal pela sala mais funda. Usa o motor de
   combate atual; é o modo que mais falta no jogo (o AFK Journey tem o Labirinto Arcano, o Hades e o Slay the
   Spire vivem disso). Skill: `roguelike`.
2. **Pacto Sombrio** (sistema, não modo). Antes de entrar na Caçada, na Torre ou na Batalha Sangrenta, o jogador
   pode aceitar até 5 maldições ("monstros com +20% de HP", "sem cura", "o chefe começa com Fúria"). Cada uma
   soma % de recompensa. É o sistema de Calor do Hades. Dá dificuldade infinita sem criar conteúdo novo.
3. **Eclipse de Nocthera** (evento de mundo, quinzenal, 48 h). A noite cai sobre o servidor: Vampiros perdem a
   fraqueza solar, todo monstro ganha o afixo Eclipse e aparece uma barra **comunitária** (todos os jogadores
   somam vitórias) com degraus de recompensa para todos. Dá identidade ao jogo e usa a lore.
4. **Sombras de Nocthera** (PvE assíncrono contra jogadores). Toda semana, os 50 primeiros da Arena viram
   "Sombras": cópias da ficha deles que os outros caçam como monstro, com recompensa. Quem vira Sombra ganha um
   título e uma parte das recompensas de quem perde para ela.
5. **Familiares** (nível 31). Na Caçada, um monstro derrotado pode deixar um **Ovo**. O Familiar dá 1 passiva e 1
   ação a cada 4 rodadas, sobe de nível com XP próprio e tem estrelas. Como o Palico do Monster Hunter e os
   mascotes do Shakes & Fidget, preso à Caçada, que é o coração do jogo.
6. **Refúgio** (base, nível 35). Um castelo em ruínas que o jogador reconstrói: oficinas que produzem materiais
   de mundo enquanto ele está fora (o baú de ociosidade), uma cripta onde guarda uma "guarnição" (a ficha +
   Familiar) que outros jogadores atacam uma vez por dia (o Submundo do Shakes & Fidget).
7. **Cerco à Cidadela** (guildas, Grau 2). Mapa de 12 territórios; toda semana as guildas atacam e defendem
   territórios com lutas automáticas dos membros. Território dá bônus de XP/ouro para a guilda. É a Guerra de
   Guildas que falta.
8. **Vigília** (modo de resistência, nível 40). Uma luta sem fim contra ondas que ficam mais fortes; a cada 5
   ondas o jogador escolhe: sair com o que juntou ou continuar arriscando tudo. Fica no ranking a onda mais alta
   de cada classe.

### 3.2 Atualizações dos modos atuais (Grau 1)

- **Caçada**: "Lutar várias vezes" (1×/5×/10×) para estrelas já vencidas; Contratos de Investigação; mostrar a
  chance de cada material antes de lutar.
- **Torre Celestial**: botão "subir até perder" (luta andar após andar sozinha até a primeira derrota).
- **Guerreiro**: mostrar a mecânica do chefe (a carta de Tarô) antes da luta e uma dica depois da derrota.
- **Batalha Sangrenta**: escolher 1 de 3 bênçãos entre as ondas (o roguelike em pequeno).
- **Teste de Equipe**: party por convite de guilda e "procurar grupo" (fila automática por teste e
  dificuldade).
- **Chefe Mundial**: os chefes definitivos e uma tela com o seu melhor dano da semana e o seu lugar no ranking.
- **Expedição**: notificação de "expedição pronta" e "mandar de novo a mesma".
- **Arena**: replay em 2×/4×, ver a ficha do adversário antes de atacar, e o ranking por classe.
- **Campeonato**: assistir à chave ao vivo, com as lutas aparecendo a cada 5 minutos.
- **Guildas**: chat da guilda, registro de doações da Pesquisa e cargos com permissão (oficial pode convidar).
- **Cartas da Alma e Colecionáveis**: pena no refino e nas estrelas; filtros por efeito.
- **Mercado**: histórico de preço (já existe `mercadoPrecos`, falta mostrar) e busca por nome.
- **Raças**: implementar a passiva do Orc (1.2-3).

---

## 4. Qualidade de vida e melhorias gerais

**Tempo do jogador**

1. **Varredura**: vencer uma vez com 3 estrelas libera a vitória instantânea naquele conteúdo, gastando a mesma
   tentativa. Corta a rotina diária pela metade sem dar recompensa grátis.
2. **Central do Dia**: uma tela única com tudo o que zera hoje (tentativas, chaves, missões diárias, check-in,
   expedições prontas, Correio) e um botão "resgatar tudo".
3. **Fila de lutas**: na Caçada e na Arena, lutas seguidas com o resumo no fim (XP, ouro, materiais).
4. **Velocidade do combate**: 1×, 2×, 4× e "pular", lembrado por modo. Hoje só existe o "pular para o fim" na
   Caçada.

**Personagem e itens**

5. **Conjuntos salvos** (loadouts): arma, armadura, emblemas e cartas da alma num preset, trocado com 1 clique.
6. **Comparar item**: setas verdes e vermelhas mostrando o que muda ao equipar.
7. **Travar item** contra venda, destruição e Mercado, e **destruir em lote** por raridade.
8. **Poder de Combate**: um número só que resume a ficha, para o jogador saber se está pronto para um conteúdo.
9. **Prévia da luta**: "chance estimada de vitória" simulando a luta 20 vezes no servidor (o motor é puro, dá
   para fazer).

**Primeira hora e retenção**

10. **Tutorial guiado** do nível 1 ao 15 e um widget **Próximo objetivo** no Hub ("Vença o monstro-chave da 2★
    para liberar a 3★").
11. **Desbloqueios explicados**: card trancado mostra o nível e o que libera.
12. **Notificações** (PWA + Web Push): expedição pronta, chaves recarregadas, Leilão começando, Campeonato.
13. **Calendário de eventos** no Hub (Leilão, Campeonato, Eclipse, fim da semana da Arena).

**Acessibilidade e técnica**

14. Tamanho de fonte, alto contraste e `prefers-reduced-motion` (reduzir animações e tremor de tela).
15. Diminuir o JavaScript do Hub e da ficha (1.2-7) e converter o resto das imagens para WebP (o script
    `scripts/otimizar-imagens.mjs` já existe).
16. Testes Playwright de ponta a ponta para o caminho principal (1.2-9).
17. Painel de economia no Mestre (ouro criado e destruído por dia, por fonte), para equilibrar o Grau 2 com dados.

---

## 5. Ordem sugerida

1. **Estabilizar (1–2 semanas)**: Orc, Next 15.5.29, limpar comentários, dividir `combat.ts` e
   `characterService.ts`, script de balanço de XP, testes Playwright.
2. **Fechar o Grau 1 (2–3 semanas)**: chefes definitivos (Chefe Mundial, semanal, Incursão), propostas
   pendentes, Varredura, Central do Dia, velocidade do combate.
3. **Grau 2, parte 1**: Rito da Ascensão, XP 31–60, marcos 35/40, Caçada 10★, Torre Invertida −1 a −100,
   Familiares, Labirinto das Raízes.
4. **Grau 2, parte 2**: 11★–12★, Engastes e Gemas, subclasse Tier 5–6 e Despertar, Refúgio, Cerco, Eclipse,
   Pacto Sombrio, temporadas.
