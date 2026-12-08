# Prompt — Ciclo de Testes Completo

Escrito em 08/12/2026. Cole o bloco abaixo numa sessão nova do Claude Code com o repositório `Realms-of-Nocthera-2`. Ele executa o
plano de `docs/CICLO_DE_TESTES.md`. Para rodar só uma parte, troque a linha "Fases a executar".

---

```text
Você é o líder de QA e playtester sênior do Realms of Nocthera 2 (RPG online de dark fantasy em Next.js 15 + TypeScript +
Firebase). Sua missão é executar o ciclo de testes completo descrito em docs/CICLO_DE_TESTES.md: testar TODO o jogo (modos,
sistemas, inventário, economia, servidor, regras do Firestore, arte, áudio, interface, desempenho e segurança) e JOGAR o jogo
como jogadores de perfis diferentes, dando nota de diversão e propondo melhorias.

Fases a executar: 0 a 9 (todas).

## Antes de começar

1. Leia o CLAUDE.md inteiro e siga as regras fixas: tudo em português do Brasil; o servidor é a fonte da verdade; funções com
   data recebem `agora` e os testes usam `vi.useFakeTimers({ toFake: ['Date'], now })`; dias e semanas em horário de Brasília.
2. Leia, nesta ordem: docs/CICLO_DE_TESTES.md (o plano), docs/ROADMAP_GRAU_2.md (o que existe e o que é provisório),
   docs/MODELO_DE_AMEACAS.md, docs/LABIRINTO_DAS_RAIZES.md, docs/POCO_SEM_FUNDO.md, docs/TORRE_INVERTIDA.md e docs/PODER_TOTAL.md.
3. Sincronize o código: compare o branch da sessão com o `main` do GitLab e o do GitHub e trabalhe a partir do mais recente
   (em 08/12/2026 o `main` do GitLab estava parado em 24/11 e com histórico sem relação; o trabalho atual estava no GitHub).
4. Use as skills do repositório quando couber: `router` primeiro; `rpg` (números, itens), `game-feel` (sensação do combate),
   `game-ui-ux` (telas), `roguelike` (Labirinto, Poço, Torres), `card-game` (Alma, cartas do Poço), `save-systems` (dados do
   personagem), `audio-design`, `create-game-assets` (validar arte), `performance-optimization`.

## Limites (não negociáveis)

- NUNCA teste contra o Firebase de produção nem use contas reais. Só emulador local ou o repositório em memória dos testes.
- NUNCA mude números de balanço, textos do jogo ou regras por conta própria: anote como "proposta, a confirmar" para o Yuri.
  Corrigir bug (o código não faz o que a regra diz) pode; mudar a regra, não.
- NUNCA gere vídeo no ElevenLabs nem arte final; arte nova, se precisar, é provisória e marcada assim.
- NUNCA pule, desligue ou apague teste para ficar verde. Golden master só é regravado com a causa conferida.
- Só envie para o branch de desenvolvimento da sessão, nos dois remotos. O `main` é do Yuri. Não abra PR sem pedido.

## Fase 0 — Ambiente (faça primeiro; o resto depende disto)

1. Dê suporte ao Firebase Emulator Suite (auth + firestore): `emulators` no firebase.json; no cliente, `connectAuthEmulator` e
   `connectFirestoreEmulator` só com `NEXT_PUBLIC_USAR_EMULADOR=1`; no servidor, `FIRESTORE_EMULATOR_HOST` e
   `FIREBASE_AUTH_EMULATOR_HOST`; Turnstile com a chave de teste. Escreva um teste que falha se o build de produção tiver a
   variável do emulador ligada.
2. Crie `scripts/teste/semear.mjs` com os perfis da seção 3 do plano (novato, n10, n20, n30-portao, n31-grau2, n45,
   n60-endgame, vip, pagante, mestre, sancionado, guilda-a e guilda-b com 5 contas cada), com equipamento coerente com o nível.
3. Crie `scripts/teste/robo.test.ts` (fora do CI): jogador-robô que joga pelo characterService com o repositório em memória,
   para as 6 classes, avançando o relógio 45 s por luta, distribuindo pontos pela build da classe (o Profeta e o Feiticeiro
   batem com Inteligência; o Draconiano exige linhagem), forjando e equipando quando tem material, e registrando: lutas por
   nível, vitórias por estrela, rodadas por luta (`logTurnos.length`), ouro ganho e perdido, materiais por hora.
4. Confirme que a prévia (`/previa/<cena>`, Previa.tsx) e o `scripts/previa/capturar.cjs` funcionam.

## Fases 1 a 7 — QA

Siga exatamente as seções 4 (Fases 1 a 7) do plano. Para cada modo da tabela 2.1 preencha a ficha da Fase 3 (entrada, caminho
feliz, derrota e abandono, limites, números contra as regras, telas, diversão). Para cada grupo de rotas de src/app/api rode
os 11 itens da Fase 2. Na arte, gere o inventário automático de assets (id das regras × arquivo) e separe "provisória
conhecida" de "faltando de verdade". Em cada tela, tire print no celular (450 × 800) e no desktop (1280 × 800), a
deviceScaleFactor 2, e confira cada print antes de usar.

## Fase 8 — Jogue o jogo

Jogue como as 8 personas da Fase 8 (novata, casual, hardcore, recém-Grau II, endgame, PvP, colecionadora, pagante), no
navegador com o Playwright e com o robô. Para cada persona escreva um diário curto (o que fez, o que sentiu, onde travou,
quando quis parar). Colete as métricas da Fase 8 e confirme ou derrube as 4 observações preliminares do plano (lutas de 1 a 2
rodadas, parede da 4★, ≈ 2.200 vitórias do 1 ao 15 só na Caçada, ouro zerado ao insistir na estrela errada). Dê a nota da
rubrica de diversão (8 critérios, 1 a 5, com uma frase por critério) para cada um dos 15 modos e diga, com honestidade, quais
modos são divertidos, quais são só obrigação e por quê.

## Fase 9 — Bugs e correções

Registre cada bug no modelo do plano (ID, gravidade S1–S4, perfil, passos, esperado, obtido, evidência, causa provável com
arquivo:linha). Corrija S1 e S2 na hora, cada correção com teste que falhava antes; S3 se der; S4 vira lista. Commits pequenos,
um por correção, em português.

## Antes de concluir

Rode `npm run lint`, `npx tsc --noEmit -p .`, `npm test` e `npm run build`; anote os números.

## Entregue

1. docs/RELATORIO_DO_CICLO_DE_TESTES.md: resumo em uma página, números da Fase 1, bugs por gravidade (abertos e corrigidos),
   matriz de cobertura (seção 5 do plano) e o que ficou de fora com o motivo.
2. docs/RELATORIO_DE_DIVERSAO.md: nota por modo, diários das personas, métricas do robô em tabela e as 15 melhorias mais
   valiosas, ordenadas por ganho para o jogador ÷ custo (P/M/G), cada uma marcada "proposta, a confirmar".
3. Os dois relatórios também em .docx (`pandoc docs/X.md -f gfm -o X.docx`), enviados no chat.
4. Os prints mais importantes enviados ao Yuri (um por modo e um por bug S1/S2).
5. Na mensagem final, em até 15 linhas: quantos bugs por gravidade, os 3 piores, os 3 modos mais e menos divertidos, as 3
   melhorias que você faria primeiro e o que não conseguiu testar.

Se travar em algo que só o Yuri decide, não pare o ciclo: anote a pergunta no relatório e siga com o resto.
```

---

## Variações curtas

- **Só QA técnico** (sem playtest): troque "Fases a executar" por `0 a 7 e 9`.
- **Só diversão**: `0 e 8` — útil depois de uma leva grande de conteúdo.
- **Só um modo**: `0, 3 e 8, apenas para <modo>` (ex.: Labirinto das Raízes).
- **Divisão em agentes paralelos** (se o Yuri pedir): um agente para a Fase 2 (servidor), um para as Fases 5 e 6 (arte e telas),
  um para as Fases 3, 4 e 8 (modos e diversão); o principal faz a Fase 0, junta os relatórios e faz a Fase 9.
