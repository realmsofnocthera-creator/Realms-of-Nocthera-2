# Revisão do Modo História: erros e melhorias

**Data:** 19/12/2026. **Autor:** Claude (revisão pedida pelo Yuri). **Status:** diagnóstico. Nada foi alterado no jogo; as
correções e os números novos são **proposta, a confirmar**.

## Como a revisão foi feita

- Leitura do motor (`src/game/historia/`), do servidor (`src/server/historia.ts`), das rotas (`src/app/api/historia/`),
  das telas (`src/components/historia/`) e do conteúdo (`src/rules/historia/`: 213 cenas, 18 localidades, 141 pontos,
  347 flags, 60 missões, ~61 mil palavras).
- Os testes do modo: 171 passam.
- **Simulação da campanha inteira**, do prólogo ao fim do Cap. XV, com o próprio motor:
  - 1.500 partidas com escolhas aleatórias, metade das vezes indo a uma missão secundária;
  - 800 jogando só a linha principal;
  - 800 fazendo todas as missões;
  - jogadas "gulosas", que escolhem sempre o que mais sobe a relação com um personagem;
  - o caminho fixo das duas rotas, olhando o mapa capítulo a capítulo.
- Um limite teórico de cada relação: a soma de todos os ganhos possíveis até cada capítulo.
- Prints da prévia (`/previa/historia`) num celular de 450 × 800.

**O que está bom.**
- O servidor é a fonte da verdade e nenhum spoiler vaza no tráfego.
- Cada cena é gravada numa transação só.
- Em 3.100 partidas não houve nenhum travamento nem erro, e todas chegaram ao fim.
- Todo falante (88) tem retrato de papel com expressões, e todo arquivo existe.
- Todo fundo tem imagem, e todo avatar tem retrato do guardião.
- A arte das localidades e das cenas é bonita, e o texto tem qualidade.

---

## 1. Erros

### 1.1 Críticos: conteúdo que nunca aparece

**E1. O Edran nunca chega a 25 de relação, então nunca vira "Parceiro".**
- A relação começa em 10 e, somando todo ganho possível, para em **24**, na Rota A e na Rota B.
- Por isso:
  - as 17 falas com `{apelido:edran}` dizem sempre "Novato" (`src/game/historia/estado.ts:108`);
  - "Parceiro. (fecha os olhos) Serve?" nunca aparece (`cenas/cap05a.ts:373`);
  - a escritura em nome dos dois, `edran_deed_shared`, nunca acontece (`secundarias/pe04.ts:65`);
  - no Cap. XI ele nunca vai ao norte com você, `edran_destino = norte` (`cenas/cap11.ts:112`);
  - os ramos "Edran presente" dos Caps. XIII a XV que dependem disso estão mortos.
- O comentário da PE-06 diz que, com duas memórias, o limiar cai para 20. Isso só vale no ritual do Cap. VIII; o apelido
  continua preso em 25.
- **Correção:** subir os ganhos do Edran (por exemplo, +1 em duas cenas do Cap. IV ou V), baixar o limiar para 24, ou
  levar a regra da PE-06 para `apelidoDoGuardiao`. Decisão do Yuri.

**E2. O final do Saber (o final da Rota A) é praticamente impossível.**
- Saiu **0 vezes em 3.100 partidas**.
- Ele exige o Godric com 35 ou mais no Cap. X (`cenas/cap10.ts:307`, que grava `godric_amparado`).
- Escolhendo sempre o melhor para o Godric **só na linha principal**, o máximo é **32**.
- Só passa quem faz as missões secundárias certas **e** acerta todas as escolhas dele: cheguei a 36 assim.
- Por isso `godric_destino = amparado` também nunca apareceu nas partidas aleatórias.
- **Correção:** baixar o limite para cerca de 30, ou dar mais pontos ao Godric na linha principal. Decisão do Yuri.

**E3. Outras condições impossíveis.**
- IN-06, opção "Pagar, com a ajuda de Piers" (`secundarias/in06.ts:29`): pede Piers 15 ou mais, e o máximo é 13.
- O ramo "Parceiro" do fim do Cap. V (Rota A) pede Edran 25, e o máximo é 24 (o mesmo de E1).

### 1.2 Graves: o jogador fica preso ou vê algo quebrado

**E4. Tela em branco ao fim do Cap. XII (todo jogador passa).**
- Ao concluir "O Portão de Neve" (`c12-portao`, linha principal), o Caminho ao Norte some do mapa, porque é visível só
  até o Cap. XII.
- A tela volta para essa localidade, que não existe mais (`HistoriaScreen.tsx:181`), e mostra só o topo, sem título,
  até o jogador tocar em voltar.
- O mesmo acontece ao concluir a IN-03 (Eldraven some) e a PE-15 (Dornavel some).
- **Correção:** depois de concluir, se a localidade sumiu, voltar para o mapa da região (ou para a localidade do
  objetivo).

**E5. Concluir uma cena de novo após falha de rede trava a cena.**
- Cada clique em "Concluir cena" gera um código novo (`HistoriaScreen.tsx:91`, `crypto.randomUUID()`).
- Se a rede cai depois que o servidor gravou, a nova tentativa recebe "Essa cena não está disponível agora".
- O mapa não atualiza e continua mostrando a cena. O jogador só sai disso recarregando a página.
- O código de uso único, que existe para isso, fica sem efeito.
- **Correção:** gerar o código uma vez ao abrir a cena e reaproveitá-lo nas tentativas. Na resposta "indisponível",
  recarregar a visão.

**E6. Texto de "trancada" errado na Rota B.** Eldervar fica trancada do Cap. V ao X com "O Conselho das Coroas espera em
Eldervar…" (`mundo.ts:191`), mas o Conselho já aconteceu no Cap. IV.

**E7. Opções trancadas ilegíveis** (visto no print do Cap. XIV). A caixa usa outra fonte, sem serifa, porque falta o
`font-serif` (`CenaDaHistoria.tsx:241`). Ela é semitransparente sobre a arte, e o texto some no fundo.

### 1.3 Menores

- **E8. Concordância.** "Edran e Wren **vai** se lembrar" deveria ser "vão", nos dois lugares: na cena
  (`CenaDaHistoria.tsx:200`) e no resumo (`HistoriaScreen.tsx:219`).
- **E9. Hífen quebrando.** "protegendo-" numa linha e "a" na outra (print do Conselho). Usar o hífen que não quebra
  (U+2011) nos pronomes ligados ao verbo, ou `white-space: nowrap` neles.
- **E10. Aspas retas.** As falas e opções usam aspas retas ("), em vez de aspas tipográficas (“ ”).
- **E11. Erro errado sem personagem.** Abrir uma cena sem personagem lança `Error` comum, e a rota devolve 500 em vez
  de 404 (`mostrarCenaDaHistoria`).
- **E12. Ponto que nunca aparece.** "Morro do lampião" (`mundo.ts:152`) não tem cena nem observação, então nunca aparece,
  apesar de estar na lista de arte da S7.
- **E13. Pontos sobrepostos.** No Acampamento, a Carroça de viagem e "Godric e Vesemir" se sobrepõem na tela. No mapa do
  Sul, a Ponte de Avelorn e a Bacia de Elaris ficam encostadas.
- **E14. O chat flutuante aparece na História.** A lista `SEM_CHAT` (`ChatFlutuante.tsx:20`) esconde o chat na
  `/campanha` antiga, mas não na `/historia`. O botão do chat pode cobrir o palco e as escolhas.
- **E15. "Capítulo I" no prólogo.** O topo mostra "Capítulo I · Chegada e Descoberta" no prólogo, que é um resumo do
  Ato I. Depois, a abertura pula direto para o Capítulo IV.
- **E16. Inconsistências pequenas no motor:**
  - `semFlag` trata 0 como "sem flag", e `flag` sem limite trata 0 como "tem";
  - a tendência secundária com `n` negativo pode ficar abaixo de 0 na memória, mas volta para 0 ao reler o documento;
  - um comentário em `inimigos.ts` ("Cap. X: os batedores…") ficou sem a entrada correspondente.
- **E17. Documentação.**
  - O `CLAUDE.md` diz que o lote S11 está "a confirmar"; o `MODO_HISTORIA.md` diz "aprovado".
  - O status no topo de `MODO_HISTORIA.md` é um único parágrafo gigante e difícil de ler.

---

## 2. Problemas de design

### 2.1 O mapa e o mundo

**D1. O mapa abre quase tudo de uma vez e nunca fecha.**

| Capítulo | Abertas (Rota A) | Com alguma cena | Abertas (Rota B) |
|---|---|---|---|
| I e IV | 2 | 1 | 2 |
| V | **9** | 7 | **10** |
| VI | 12 | 9 | 10 |
| VIII | 12 | 5 | 10 |
| XI | 14 | 7 | 13 |
| XIII a XV | 12 | **4** | 11 (3 com cena) |

- Logo depois da primeira escolha, o jogador sai de 2 lugares para quase o Sul inteiro.
- Isso acontece ao mesmo tempo em que o Diário enche de missões (D7).
- No fim, 8 das 12 localidades abertas não têm nada para fazer: a Estação, a Floresta, o Acampamento, a Estrada para
  Eldervar, a Serra, os Charcos…

**D2. A Estação Ecológica e a Floresta estão cheias e vazias desde o começo.**
- No prólogo, a Estação tem 5 pontos e só 1 tem cena; a Floresta abre com 3 pontos e **nenhuma cena**.
- Do Cap. V ao XV, a Estação fica com 6 pontos e quase sempre 0 cenas.

**D3. O mundo nunca muda.**
- Cada localidade tem uma descrição, um fundo e observações fixos, e o motor não tem como trocá-los conforme o estado.
- Resultado: **34 pontos repetem o mesmo texto por 6 a 13 capítulos**, e vários contradizem a história:
  - Salgueira queima no Cap. X e a Wren pode morrer ali, mas até o Cap. XV a descrição continua "A família de Godric mora
    aqui";
  - a casa dos Hawkins tem "Cheiro de pão… o caderno de Wren";
  - a escola tem "a lição de ontem: os nomes dos pássaros";
  - a Caravana do Curador continua montada, e o fundo continua o da vila intacta;
  - a Estação diz "Godric quase não sai daqui", com ele no norte ou trabalhando para a Igreja;
  - o Acampamento diz "Tudo pronto para Eldervar", do Cap. IV ao XV;
  - Eldervar diz "a fila para entrar não acaba nunca", durante o cerco;
  - as tendas do Mandato e a forja do Thalvar continuam na Serra até o fim.
- 26 cenas usam o mesmo fundo `vila`, inclusive para Salgueira queimada.

**D4. Lugares somem e voltam a trancar sem regra clara.**
- A Estrada do Sul, a Bacia de Elaris, Dornavel e o Caminho ao Norte somem quando a janela fecha.
- Os Altos de Kharven aparecem trancados desde o prólogo, abrem só nos Caps. X a XII e voltam a trancar com "por
  enquanto".
- Já os lugares vazios ficam abertos para sempre.

**D5. 4 das 5 regiões do continente estão trancadas para sempre** (condição "capítulo ≥ 99", `mundo.ts:22–46`). O mapa
do continente é um toque a mais toda vez que se abre o modo.

**D6. 11 pontos nunca têm cena na campanha inteira; são só decoração.** São eles: o quadro de avisos, a árvore marcada, a
clareira da cria, o poço da vila, o marco da estrada, a cabeceira da ponte, as hortas pisadas, a margem de Elaris, a
estrada de Reth, o farol de Dornavel e o Morro do lampião (E12).

### 2.2 Missões secundárias

**D7. Missões demais abertas ao mesmo tempo.**
- No Cap. VIII da Rota A, o Diário tem **32 missões abertas** numa lista enorme, sem filtro por lugar nem por urgência.
- As missões se perdem em silêncio. O aviso "O tempo está acabando" só aparece no último capítulo da janela.

**D8. O Diário manda ir a lugares onde não há o que ver.**
- A NA-02 aponta para Salgueira, trancada nos Caps. IV e V da Rota A; a PE-07 tem o mesmo problema.
- A NA-09 e a PE-04 dividem o ponto com outra missão e ficam escondidas atrás dela, enquanto o Diário diz "disponível".

### 2.3 Escolhas, consequências e finais

**D9. A decisão final quase nunca é uma escolha.**
- O Poder sai em cerca de metade das partidas aleatórias, porque é a rede de segurança.
- No caminho fixo da prévia, a "escolha importante" do Cap. XIV tem uma única opção aberta.

**D10. 42% das escolhas não têm consequência.**
- 145 das 347 flags são gravadas e nunca lidas: `rhys_infected`, `church_knows_host`, `godric_obcecado`,
  `alaric_capturado`, `quem_chamou_ansel`, `nome_final`, `campanha_concluida`, `edran_queimado`…
- Se estão guardadas para a campanha 2, tudo bem, mas hoje o jogador não sente efeito nenhum.
- Sugestão: marcar no glossário quais flags são "para o futuro".

**D11. Não dá para jogar de novo.**
- São 2 rotas, 4 finais com 3 variantes cada e 60 missões, mas há um único progresso, sem recomeçar e sem Novo Jogo+.
- Quem joga só a linha principal vê 79 das 213 cenas; quem faz tudo vê 172.

**D12. O fim da campanha não tem fechamento.**
- Depois dos epílogos, o objetivo vira "A primeira campanha terminou".
- Não há resumo do que o jogador fez, créditos de verdade, conquista, título nem recompensa no resto do jogo.
- A flag `campanha_concluida` não é lida por nada.

### 2.4 Lutas

**D13. As lutas não têm peso.**
- O resultado nunca muda nada, nem contra o Devorador: perder ou ganhar dá no mesmo texto, e não há recompensa.
- Toda luta usa o mapa da Caçada 9★ (`CenaDaHistoria.tsx:159`), seja num cais, na neve ou numa escola.
- Os 16 inimigos são silhuetas, e a arena em pixel destoa das cenas em papel.
- A dificuldade segue o nível do personagem, então a javalina e o Devorador ficam quase iguais. Os multiplicadores
  vão de 0,8 a 2,0 de vida, e só a força e a inteligência sobem.

### 2.5 Ritmo e navegação

**D14. Andar pelo mapa cansa.**
- Na linha principal, 60 de ~80 cenas seguintes ficam na mesma localidade, e de 6 a 10 vezes no mesmo ponto. Mesmo
  assim, cada cena termina com:
  1. "Concluir cena";
  2. a janela "Cena concluída", com o botão "Continuar";
  3. a volta à localidade;
  4. procurar o ponto que brilha;
  5. tocar nele de novo.
- 19 cenas têm até 6 telas, e 39 das 105 cenas principais (37%) são só leitura.
- Quando a próxima cena fica em outro lugar (cerca de 20 vezes por rota), são mais 3 toques.
- A tira do **Objetivo** mostra o lugar, mas não é clicável, embora o servidor já mande o id da localidade.
- O modo sempre abre no continente, e não onde o jogador parou.

**D15. A história acelera justo no clímax.**
- O Cap. IV tem 27 cenas principais (as duas rotas somadas); os Caps. XIII a XV juntos têm 14.
- O Cap. XV não tem nenhuma escolha: é leitura e 5 lutas.
- Os epílogos são uma cena de 153 telas (1.088 palavras) sem interação.

**D16. O Ato I virou 6 linhas de narração.** A morte da cria, o centro emocional, é contada e não jogada. O jogador entra
no Conselho sem laço com ninguém.

### 2.6 Outros

**D17. Linguagem técnica na tela.** O jogador lê "Rota A / Rota B" no topo, em vez de um nome dentro da história (por
exemplo, "O caminho do Conselho" e "O caminho do campo").

**D18. A rota antiga `/campanha` continua no ar.** Ela não aparece no Hub, mas abre pelo endereço. Decidir se sai.

---

## 3. Telas

- **T1. Ordem invertida.** As opções ficam acima da pergunta, e a caixa da pergunta é grande e quase vazia.
- **T2. Espaço desperdiçado.**
  - Na cena, o palco reserva 140 px para um topo que não existe ali (`CenaDaHistoria.tsx:26`), o que deixa faixas
    pretas nos lados e embaixo.
  - Nos mapas, metade da tela fica vazia, o que contraria o pedido de "primeiro na vertical".
- **T3. Os mapas destoam do resto.** O continente e o Sul são polígonos lisos feitos por código, enquanto as localidades
  e cenas estão em papel. Há nomes cortados nas bordas, como "Serra da Caverna Muda".
- **T4. Pontos fora do lugar.** Os pontos da localidade são comprimidos para caber no palco (`noPalco`) e nem sempre
  caem no desenho certo. Em Eldervar, o "Jardim" fica nas casas, e não no jardim do canto de cima.
- **T5. O Diário em outro estilo.** Caixas roxas de pixel, enquanto o topo e as cenas são de papel.
- **T6. Faltam recursos comuns de visual novel:**
  - avançar com Espaço ou Enter e modo automático;
  - pular o texto já lido e escolher a velocidade do texto;
  - voltar uma fala e ver o histórico entre cenas.
- **T7. Progresso perdido.**
  - O X sai da cena sem confirmar, e o meio da cena não é salvo, nem no navegador.
  - Se a história não carrega, só aparece a mensagem, sem botão de tentar de novo.
- **T8. Acessibilidade.**
  - A caixa de texto não é focável pelo teclado.
  - O texto novo não é anunciado ao leitor de tela (falta `aria-live`).
  - O `animate-pulse` dos pontos e a digitação letra a letra ignoram `prefers-reduced-motion`.
- **T9. A dica "O seu caminho" revela a mecânica escondida.** Ela mostra qual opção bate com a tendência e entrega um
  número que o plano diz ser oculto. Vale decidir se fica.

---

## 4. Código e testes

- **C1. Os testes não cobrem o que importa.**
  - Eles validam cada cena a partir de **um** estado e jogam dois caminhos fixos.
  - Não conferem se cada final é alcançável em cada rota, se cada limite de relação pode ser atingido, nem se cada
    localidade tem tela depois de concluir uma cena.
  - Foi isso que deixou passar E1, E2, E3 e E4.
  - `caminhosDaCena` para em 500 caminhos, e nas investigações sempre examina tudo.
  - **Proposta:** testes de alcance com o método desta revisão: partidas sorteadas com semente fixa, mais o limite
    teórico das relações.
- **C2. Atualizar o conteúdo pode quebrar quem está no meio de uma cena.** As respostas guardadas no navegador deixam de
  valer ("Essa escolha não existe…"), e a única saída é sair da cena. Sugestão: nessa resposta, recomeçar a cena
  sozinho.
- **C3. Saves frágeis.** Uma flag removida do glossário some do save sem aviso (`historiaDoDocumento`), e `versao: 1`
  não tem migração. Renomear o id de uma cena faz quem já a viu poder vê-la de novo.
- **C4. Cada escolha é uma ida ao servidor.**
  - Cada escolha reenvia a cena inteira e faz uma leitura no Firestore.
  - O custo está bem (0,3 ms e ~30 KB por visão), mas no celular cada toque espera a rede.
  - Sugestão: mandar só os passos novos, e mandar de uma vez os trechos sem decisão.
- **C5. Uma leitura sobrando.** A conclusão lê o personagem só para conferir que ele existe.
- **C6. Faltam ferramentas de suporte no Painel do Mestre.** Não há como ver ou reiniciar a história de um jogador, nem
  corrigir um estado quebrado.

---

## 5. Melhorias propostas

Números e regras novas são **proposta, a confirmar**.

### 5.1 Mapa e mundo
1. **Abrir os lugares aos poucos**: 1 ou 2 localidades novas por vez, puxadas pela história, com a localidade nova
   chegando com uma animação ou um aviso.
2. **Fechar ou acinzentar lugares sem nada**, ou mostrar "nada de novo aqui" já no mapa, sem precisar entrar.
3. **Mundo que muda com o estado**: dar ao motor descrição, observação, fundo e pontos condicionais. Por exemplo,
   `variantes: [{ condicao, descricao, fundo }]`, para Salgueira queimada, a Estação sem o Godric, Eldervar no cerco e a
   Serra sem o Mandato.
4. **Tirar o passo do continente** enquanto só o Sul estiver aberto, abrindo direto na região.
5. **Mapas em papel**, no mesmo estilo das localidades, desenhados na vertical.
6. **Dar cena (ou tirar) aos 11 pontos decorativos.** Uma observação que muda por capítulo já ajuda.

### 5.2 Navegação e ritmo
7. **Objetivo clicável**, levando direto à localidade e ao ponto.
8. **Encadear cenas seguidas no mesmo ponto** ("Continuar" já abre a próxima), sem voltar ao mapa.
9. **Abrir onde o jogador parou**, ou no objetivo.
10. **Juntar cenas curtas**: as de até 6 telas e só de leitura viram parte da cena anterior ou da seguinte.
11. **Reequilibrar o ritmo**: menos cenas no Cap. IV e mais escolhas nos Caps. XIII a XV. Dividir os epílogos em partes,
    com uma escolha ou um momento de pausa.

### 5.3 Visual novel
12. **Teclado e controles**: Espaço ou Enter para avançar, modo automático, pular texto lido e velocidade do texto
    (salva nas preferências).
13. **Histórico entre cenas** ("O que aconteceu até aqui") e um **"Anteriormente…"** ao voltar depois de dias.
14. **Salvar o meio da cena** no navegador (as respostas dadas), para retomar se fechar o app, e confirmar antes de sair.
15. **Pré-carregar** o próximo fundo e os próximos retratos.
    - Hoje são 39 MB de arte, com fundos de 900 × 1600 de ~250 KB, carregados só na hora.
    - O servidor já sabe quem fala nos passos seguintes.
16. **Som.** O jogo já tem motor de áudio (`src/lib/audio/motor.ts`) e os bipes de voz da campanha antiga
    (`src/lib/vozBip.ts`), mas a História não tem música, efeitos nem voz.
    - Sugestão: música por capítulo ou por localidade.
    - Um som na escolha importante e no "vai se lembrar".
    - Bipes de voz por personagem.
17. **Aba "Personagens" no Diário.** São 88 falantes, e o jogador perde o fio. Mostrar retrato, alcunha e uma linha
    sobre cada um, sem números.
18. **Resumo de fim de capítulo**: as escolhas importantes do capítulo e, depois da campanha, uma tela com o que o
    jogador decidiu (sem números ocultos).

### 5.4 Escolhas e finais
19. **Corrigir E1, E2 e E3**, e garantir por teste que **cada final pode ser alcançado em cada rota**, inclusive jogando
    só a linha principal.
20. **Mostrar mais o efeito das escolhas**: ler parte das 145 flags sem uso em ecos curtos (uma fala, uma observação no
    mapa, um verbete) e marcar as que são para o futuro.
21. **Recomeçar a história** (do zero ou de um capítulo), ou um Novo Jogo+ que guarda os verbetes. Com isso, os 4
    finais valem a pena.
22. **Fechamento da campanha**: créditos, um título ou moldura de perfil por final, uma conquista por final e talvez um
    cosmético da História.
23. **Dar nome às rotas** na tela, no lugar de "Rota A / Rota B".

### 5.5 Missões
24. **No máximo 6 a 8 missões abertas ao mesmo tempo.** As outras entram quando abre vaga ou quando o jogador passa pelo
    lugar.
25. **Diário com filtro por lugar e por urgência**, e com o aviso de tempo um capítulo antes do fim da janela.
26. **Não listar como disponível** uma missão cujo lugar está trancado ou cujo ponto está ocupado; mostrar "ainda não"
    com o motivo.

### 5.6 Lutas
27. **Dar peso à luta.** Algumas opções:
    - a vitória abre uma opção ou uma fala;
    - a derrota custa algo pequeno (uma relação, um item da história);
    - ou, no mínimo, textos diferentes para vitória e derrota.
28. **Arena própria da História** (a `CombateCacada` já aceita `mapa`), uma por região, em papel.
29. **Arte dos inimigos**, começando pelo Devorador e pelo ancião, no fluxo do Yuri.
30. **Curva de dificuldade**: as lutas do Ato V mais difíceis que as das missões, e um aviso de "luta difícil".

### 5.7 Técnico e suporte
31. **Testes de alcance** (C1) no CI.
32. **Recomeçar a cena sozinho** quando o conteúdo mudou (C2), e migração de versão do documento (C3).
33. **Painel do Mestre**: ver o capítulo, a rota e as cenas vistas de um jogador, e reiniciar a história dele.
34. **Medir onde o jogador para**: cenas abandonadas, escolhas mais tomadas e tempo por cena, sem dados pessoais. Isso
    serve para balancear os números ocultos.
35. **Esconder o chat na História** (E14) e decidir o destino da `/campanha` antiga (D18).

---

## 6. Ordem sugerida

| Ordem | O quê | Quem decide |
|---|---|---|
| 1 | Erros claros: E4 (tela em branco), E5 (tentar de novo), E6, E7, E8, E9, E11, E12, E14 | Claude corrige |
| 2 | Objetivo clicável, encadear cenas no mesmo ponto, abrir onde parou (melhorias 7 a 9) | Claude propõe e corrige |
| 3 | Testes de alcance (C1) | Claude |
| 4 | Números do Edran e do Godric (E1, E2, E3) e o Poder como padrão (D9) | **Yuri** |
| 5 | Abertura do mapa aos poucos e mundo que muda (D1 a D4, melhorias 1 a 3) | **Yuri**, depois Claude |
| 6 | Limite de missões abertas e Diário com filtros (D7, D8) | **Yuri** |
| 7 | Peso das lutas, arena da História e fechamento da campanha (D12, D13) | **Yuri** |
| 8 | Recomeçar a história e Novo Jogo+ (D11) | **Yuri** |
| 9 | Recursos de visual novel, som, aba Personagens e acessibilidade | Claude propõe |
