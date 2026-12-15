# Checklist de lançamento — Realms of Nocthera

Auditoria pré-lançamento feita pelo Claude em 15/12/2026, no branch `claude/zen-wozniak-prymzf` (que contém todo o `main` do GitLab
de 09/12 e mais 50 commits do Modo História). Cobre segurança, parte legal, infraestrutura, web, jogabilidade, UI/UX, desempenho,
arte e áudio. As verificações de jogo seguem as skills do repositório `awesome-gamedev-agent-skills` (`router` → `rpg`,
`save-systems`, `game-ui-ux`, `performance-optimization`, `game-feel`, `audio-design`, `create-game-assets`).

**Tudo aqui é proposta do Claude, a confirmar pelo Yuri.** Nada de código foi alterado nesta auditoria.

## Resultado das verificações automáticas (as mesmas do CI)

| Verificação | Resultado |
| --- | --- |
| `npm run lint` | ✅ passou |
| `npx tsc --noEmit -p .` | ✅ passou |
| `npm test` | ✅ 383 arquivos, 3.121 testes passaram (5 pulados) |
| `npm run build` | ✅ passou (156 páginas) |
| `npm audit --omit=dev --audit-level=moderate` | ❌ **falha**: 1 crítica (`websocket-driver`, via `firebase` → `@firebase/database` → `faye-websocket`) e 1 baixa (`minimatch`, via `firebase-admin`). O CI do GitHub vai ficar vermelho no próximo push. |

Legenda de prioridade: **P0** = não lançar sem resolver · **P1** = resolver antes de abrir ao público · **P2** = pode vir logo depois.

---

## P0 — Bloqueadores

### 1. Termos de Uso e Política de Privacidade estão vazios
- `src/content/termos.ts` e `src/content/privacidade.ts` têm a lista vazia: as páginas `/termos` e `/privacidade` mostram "em elaboração".
- Mesmo assim, o cadastro pede o aceite dos Termos (`VERSAO_DOS_TERMOS = 'provisoria-1'` em `src/rules/termos.ts`): hoje o jogador aceita um texto que não existe.
- A Política precisa cobrir a LGPD: quem é o controlador, contato do encarregado (DPO), quais dados são guardados (e-mail, personagem, extrato, marca curta do IP por 24 h, mensagens do chat, denúncias), base legal, prazo de guarda, com quem se compartilha (Google/Firebase, Cloudflare R2 e Turnstile) e como o titular pede acesso, correção e exclusão.
- Os Termos precisam cobrir: conduta e sanções (já existem no jogo), compras e estorno, moeda virtual sem valor fora do jogo, propriedade dos itens, encerramento de conta, idade mínima.
- **O texto tem de vir de quem responde juridicamente pelo projeto** (o próprio código registra isso). Ao publicar, trocar `VERSAO_DOS_TERMOS` para a data: o servidor passa a pedir o aceite da versão nova.

### 2. ECA Digital (Lei 15.211/2025, em vigor desde 17/03/2026): sorteio pago e menores
- A idade mínima do jogo é **16 anos** (`src/rules/idadeMinima.ts`), então adolescentes de 16 e 17 anos jogam.
- A lei proíbe **caixas de recompensa (loot boxes)** em jogos voltados a crianças e adolescentes ou de acesso provável por eles, e também traz regras para a interação entre usuários (o jogo tem chat Global e de Guilda).
- No jogo, a **gema bruta se compra com Diamantes** (`PRECO_DA_GEMA_BRUTA_EM_DIAMANTES`, `src/rules/gemas.ts:106`) e a **Purificação sorteia** tipo, raridade, habilidade e bônus. Como os Diamantes serão vendidos por dinheiro real, isso se encaixa na definição de caixa de recompensa paga.
- Caminhos possíveis (decisão do Yuri, com orientação jurídica):
  1. subir a idade mínima para 18 anos, com uma verificação de idade mais forte que a data de nascimento digitada (a lei pede mecanismos confiáveis de verificação de idade, não só autodeclaração; confirmar com advogado); ou
  2. tirar todo caminho de dinheiro real para o sorteio: gema bruta só por jogo (Caçada, modos), nunca por Diamantes; revisar também qualquer outro sorteio que se compre com Diamantes.
- Conferir com advogado também a **classificação indicativa** (ClassInd/Ministério da Justiça) a exibir no site.

### 3. `npm audit` de produção quebrando o CI
- `npm audit fix` resolve as duas (só muda o `package-lock.json`). Rodar, passar os testes e o build, e publicar.
- O risco real da crítica é baixo no navegador (são DoS de servidor WebSocket), mas o CI vermelho esconde o próximo problema de verdade.

### 4. Pagamento com dinheiro real ainda não existe
- `src/server/compras.ts`: o único provedor é o de teste (`PAGAMENTOS_MODO=teste`). Sem ele, nada pode ser comprado, o que é seguro.
- **Se o lançamento for sem loja paga:** deixar a Loja VIP desligada no Painel (Sistemas) e esconder botões de compra.
- **Se for com loja paga**, falta: provedor real (Mercado Pago/Pix, Stripe etc.), aviso do provedor (webhook) com assinatura conferida no servidor, ligar o fluxo de estorno que já existe ao provedor, nota fiscal, preço final com impostos, termos de compra, e o direito de arrependimento do CDC (art. 49) para compras pela internet. Rever o "Abuso de estorno" do `MODELO_DE_AMEACAS.md`.
- `docs/ITENS_PAGOS_PARA_ARTE.md`: 30 itens pagos ainda sem arte; o **Passe do Iniciante não tem os benefícios definidos**; as skins só existem para o Samurai.

### 5. Domínio próprio e tela de login do Google
- O projeto Firebase é o gerado pelo AI Studio (`gen-lang-client-0756716853`); o popup do login com Google mostra **`gen-lang-client-0756716853.firebaseapp.com`**, o que parece golpe para o jogador.
- Falta: domínio próprio no Cloud Run, `authDomain` no domínio do jogo, o domínio na lista de domínios autorizados do Firebase Auth, e a `apiKey` restrita aos domínios do jogo (recomendação que já está em `SEGREDOS_E_CUSTOS.md`).
- Vale considerar um projeto Google Cloud próprio do jogo (faturamento, acessos e cotas separados do AI Studio) antes de ter jogadores; migrar depois é bem mais caro.

---

## P1 — Antes de abrir ao público

### Web e SEO (robots.txt e companhia)
Nada disto existe hoje em `src/app/`:
- [ ] **`robots.ts`** (gera o `/robots.txt`): liberar `/`, `/termos`, `/privacidade`; bloquear `/api/`, `/mestre`, `/previa`, `/hub` e as telas do jogo (só têm sentido logado).
- [ ] **`sitemap.ts`** (gera `/sitemap.xml`) com as páginas públicas, e `metadataBase` com o domínio no `layout.tsx`.
- [ ] **`not-found.tsx`**: hoje o 404 é o padrão do Next, em inglês ("This page could not be found").
- [ ] **`error.tsx` e `global-error.tsx`**: hoje um erro no navegador vira tela branca, sem "tentar de novo" nem volta ao Hub.
- [ ] **`manifest.ts`** (nome, ícones, cor de fundo): permite "adicionar à tela inicial" e é a base para notificações no futuro.
- [ ] **Imagem de compartilhamento** (`opengraph-image`): o `openGraph` não tem imagem, então o link no WhatsApp/Discord sai sem figura.
- [ ] **Descrição do site**: `layout.tsx` e `metadata.json` ainda dizem "RPG online de dark fantasy - Base do projeto e regras do jogo." (texto da fase de base). O `package.json` ainda se chama `ai-studio-applet`.
- [ ] `noindex` nas páginas do jogo (via `robots` em `metadata`), além do `robots.txt`.
- [ ] Página de **créditos** no site: as fontes (Cinzel, Press Start 2P, Silkscreen; licença OFL) e o pixelfx (MIT) pedem o aviso junto do que é distribuído; hoje ele só está no `NOTICE.md` do repositório.

### Segurança
- [ ] **Clickjacking:** o `frame-ancestors` só vai no CSP se `CSP_FRAME_ANCESTORS` estiver definida (`next.config.ts`), por causa do AI Studio. Em produção, fora do AI Studio, deixar `'self'` como padrão (ou definir a variável no Cloud Run).
- [ ] **Segundo fator no Painel do Mestre:** o próprio `MODELO_DE_AMEACAS.md` marca "antes do beta aberto". Quem entra no painel dá qualquer coisa a qualquer um.
- [ ] **Limite de requisições só em memória** (`src/server/rateLimit.ts`): vale por instância e some ao reiniciar. Para o lançamento: teto de instâncias (3, como no `SEGREDOS_E_CUSTOS.md`), e considerar Cloud Armor na frente ou um contador compartilhado.
- [ ] **Firebase App Check** não é usado: sem ele, qualquer script com a `apiKey` pública fala com o Firebase Auth. Avaliar ligar.
- [ ] **Turnstile:** só liga com `TURNSTILE_SITE_KEY` e `TURNSTILE_SECRET_KEY` no Cloud Run; confirmar que estão lá (o `.env.example` nem cita essas variáveis, nem `PAGAMENTOS_MODO`, `EXTRATO_SO_AVISA` e `TURNSTILE_HOSTNAMES`; e ainda traz o `GEMINI_API_KEY` do AI Studio, que o jogo não usa).
- [ ] **Regras publicadas:** conferir que o `firestore.rules` do repositório é o que está publicado no banco (não deu para conferir daqui: o Firebase não está logado nesta sessão).
- ✅ Já está bom: todas as 118 rotas de API passam por login (`verifyAuthToken` ou as cascas `rotaDoMestre`, `rotaDeGemas`, `rotaDaArvore`), exceto `/api/status`, que é público de propósito; regras do Firestore negam tudo por padrão e o cliente nunca grava personagem nem extrato; ledger com conferência de saldo; idempotência; semente do servidor; IP pelo fim do `X-Forwarded-For`; login que não revela se o e-mail existe; chat com filtro, bloqueio, denúncia e silêncio; gitleaks e CodeQL no CI.

### LGPD na prática
- [ ] O jogador **não consegue pedir a exclusão nem a exportação dos próprios dados**: as duas coisas existem só no Painel do Mestre (`/api/mestre/jogadores/[uid]/excluir` e `/exportar`). No mínimo, um canal claro na Política (e-mail) com prazo; melhor, um botão "Excluir minha conta" na tela da conta que use a mesma função do servidor (com confirmação e prazo de arrependimento).

### Operação (o que acontece quando der problema)
- [ ] **Deploy sem passar pelos testes:** o `cloudbuild.yaml` publica a cada push no `main` e não roda teste nenhum. O `main` mora no GitLab, que **não tem `.gitlab-ci.yml`**; o CI está só no GitHub. Confirmar qual repositório dispara o Cloud Build e pôr lint + tipos + testes + build antes do `gcloud run deploy` (no próprio `cloudbuild.yaml` ou num CI do GitLab).
- [ ] **Rastreio de erros:** não há nada que avise de erro no navegador nem de pico de erro 500 (o log estruturado existe, mas ninguém é avisado). Criar alertas no Cloud Logging para `level=ERROR`, para a linha "sem registro" do extrato e para 5xx; considerar Error Reporting ou Sentry no cliente.
- [ ] **Verificação de disponibilidade** (Uptime check do Cloud Monitoring) avisando por e-mail.
- [ ] **Backup:** o script `scripts/configurar-backup-firestore.sh` existe; confirmar que o agendamento está ativo e **testar uma restauração** num banco novo antes do lançamento (o próprio script diz que a rotina completa "fecha na Etapa 9").
- [ ] Teto de instâncias e alerta de orçamento (`SEGREDOS_E_CUSTOS.md`, seções 2 e 3): confirmar que foram feitos.
- [ ] Plano de volta atrás: anotar como voltar para a revisão anterior do Cloud Run e como ligar a manutenção pelo Painel (a tela `/manutencao` já existe).
- [ ] Canal de suporte e de avisos ao jogador (e-mail de contato, Discord ou página de status), FAQ e notas de atualização.

### Testes de ponta a ponta
- [ ] **Nenhum teste no navegador do caminho principal** (cadastro → criar personagem → luta → recompensa → loja). O roadmap (Fase G) prevê Playwright; o Chromium e o Playwright já estão no ambiente.
- [ ] **Teste com login no jogo real** de Poço, Runas e Árvore (cobrança, gravação, caixa no Correio): `ROADMAP_GRAU_2.md` seção 8, item 4, diz que até agora foi só prévia, testes e build.
- [ ] **Modo História fora do `main`:** os 50 commits do Modo História estão só no branch de desenvolvimento. Decidir se entra no lançamento; se entrar, merge e teste com login.
- [ ] **Beta fechado** antes de abrir: o modelo de ameaças pede para "calibrar os tetos no beta" (ações, ouro e níveis por hora da detecção de anomalias).

### Transparência dos sorteios
- [ ] A Purificação mostra a garantia (Mítico em 63, Divino em 280) mas **não mostra a chance de cada raridade**: a tabela `CHANCE_DA_RARIDADE_NA_PURIFICACAO` (`src/rules/gemas.ts:90`) só é usada no servidor. Pôr um "?" com a tabela, como a Lapidação já tem ("Chances reais"). Vale para todo sorteio do jogo (drops, baús, caixas de runa). É exigência das lojas de aplicativo e boa prática que o jogador cobra.

### Economia e balanceamento (skill `rpg`)
- [ ] **Painel de economia** no Mestre (ouro e Diamantes criados e destruídos por fonte, por dia): não existe. Sem ele, inflação e exploits só aparecem quando já estragaram a economia. O extrato (`transactions`) já tem os dados.
- [ ] **Simulação do "melhor caso"** empilhando gemas + runas + Árvore contra o teto de 80% de redução (Fase G do roadmap).
- [ ] **195 marcações "a confirmar"** nos dados do jogo (`src/rules`, `src/game`, `src/server`); as que mais têm: `habilidadesArmadura.ts` (20), `testeEquipe.ts` (8), `colecionaveis.ts` (5), `poderTotal.ts`, `materiais.ts`, `leilao.ts`, `cacada.ts` (4 cada). Aprovar ou ajustar antes de abrir, porque mudar recompensa depois que o jogador já ganhou gera reclamação e compensação.
- [ ] Textos ainda em rascunho do Claude: 486 nós da Árvore (só o Cavaleiro aprovado), 24 runas, 12 cartas do Poço, 30 gemas.

### Conteúdo e arte que o jogador vai ver
- [ ] **Torre Invertida:** 10 chefes sem arte (aparecem como silhueta), arena reaproveitando o mapa do Poço, carta do livro, fundo e ícone provisórios (`ROADMAP_GRAU_2.md` seção 5). Opção: deixar a Torre Invertida desligada no lançamento.
- [ ] **Chefe Mundial:** os 7 definitivos têm nome, mas falta aparência e mecânica.
- [ ] **Ícones provisórios** (feitos por código): 18 do Labirinto, 20 das habilidades exclusivas, nós da Árvore, cartas do Poço, caixa de runa, 24 efeitos, 7 molduras, gemas. Decidir quais ficam no lançamento.
- [ ] Música gerada com IA do Google (`docs/CREDITOS_AUDIO.md`): guardar os MP3 originais e a prova da conta, como o documento já pede.

---

## P2 — Jogabilidade e qualidade de vida (logo depois, ou antes se der)

Itens do próprio roadmap e das skills, ordenados por ganho para o jogador:

1. **Velocidade do combate 1×/2×/4×/pular** (não existe): num RPG em que se luta centenas de vezes, é a primeira coisa que o jogador pede (`game-feel`: animação que não se pode acelerar parece lentidão).
2. **"Próximo objetivo" no Hub** e tutorial guiado 1–15 (roadmap QoL 12, marcado "antes do lançamento"): o `TutorialGuia` existe, o "Próximo objetivo" não. Com mais de 30 telas e modos, o jogador novo se perde.
3. **Central do Dia** (tudo que zera hoje) e **Varredura / lutar várias vezes** na Caçada (não existem).
4. **Prévia da luta e Poder recomendado** de cada conteúdo (o Poder Total já soma tudo; falta mostrar).
5. **Notificações** (PWA/Web Push) e calendário de eventos.

## UI/UX e acessibilidade (skill `game-ui-ux`)

- [ ] **Texto pequeno no celular:** boa parte dos textos usa `text-[2cqw]` a `text-[2.4cqw]` (mais de 250 usos). Num celular de 450 px de largura isso dá ~9 px; num de 360 px, ~7 px, em fonte pixel e em maiúsculas. A skill recomenda no mínimo 18 px a 1080p no PC e opção de aumentar até 200%. Proposta: piso com `max(…cqw, 11px)` e uma opção de tamanho de texto (QoL 13 do roadmap).
- [ ] Na aba Purificar das Gemas, o texto do rodapé passa por cima da moldura (visto no print da prévia).
- [ ] 37 `<img>` sem `alt` e 45 `div`/`span` com `onClick` (não funcionam pelo teclado nem por leitor de tela).
- [ ] Raridade indicada só por cor em alguns lugares: somar o nome ou um ícone (daltonismo).
- [ ] Efeitos com clarão (Grau II, golpes): manter no máximo 3 clarões por segundo e respeitar o "reduzir movimento" (já usado em 34 arquivos).

## Desempenho (skill `performance-optimization`)

- [ ] JS no primeiro carregamento: `/personagem` 636 kB, `/historia` 600 kB, `/resgate` e `/armaduras` 524 kB, `/hub` 512 kB (o roadmap registrava 441 kB no `/hub`: cresceu). Carregar sob demanda as seções que não aparecem na primeira tela, e acompanhar o tamanho no CI.
- [ ] Cache longo (`immutable`) só existe para `/videos`; pôr também em `/audio` e `/images` (se os nomes tiverem versão, como os vídeos).
- [ ] Medir num celular intermediário real (frame e memória numa sessão de 15 minutos), não só no computador.
- ✅ Já está bom: imagens em WebP/AVIF no tamanho de uso, vídeos AV1 pequenos, música baixada uma faixa por vez.

## Dados do personagem (skill `save-systems`)

- ✅ O servidor é a autoridade, cada operação é uma transação e o cliente nunca grava o personagem.
- [ ] Guardar um documento de personagem real de cada versão publicada como fixture e carregá-lo nos testes a cada mudança de esquema (a skill recomenda; protege contra quebrar contas antigas num patch).

---

## Ordem sugerida

1. Esta semana: `npm audit fix`; `robots.ts`, `sitemap.ts`, `not-found.tsx`, `error.tsx`, `manifest.ts`, descrição e imagem de compartilhamento; `frame-ancestors`; testes no `cloudbuild.yaml`; tabela de chances da Purificação. (O Claude pode fazer todos.)
2. Com advogado: Termos, Política de Privacidade, ECA Digital (idade mínima × sorteio pago × chat) e classificação indicativa.
3. Infra: domínio próprio e `authDomain`, alertas, uptime, teste de restauração do backup, teto de instâncias, segundo fator do Mestre.
4. Decidir o que entra no lançamento: loja paga, Modo História, Torre Invertida e Chefe Mundial com arte provisória ou desligados.
5. Beta fechado com o Playwright do caminho principal, calibração dos tetos e da economia; depois, abertura.

Fonte da lei citada: Lei 15.211/2025 (ECA Digital), sancionada em 17/09/2025, em vigor desde 17/03/2026, fiscalizada pela ANPD
(Decreto 12.622/2025). Isto não é aconselhamento jurídico.
