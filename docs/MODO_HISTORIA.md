# Modo História — motor próprio, mapa e cenas

**Data:** 09/12/2026. **Status:** lote 1 no código (motor, servidor, telas e o começo do Capítulo IV). As falas e os números marcados como proposta esperam a aprovação do Yuri.

Base: `docs/implementacao/PLANO_DA_LORE.md`, `ANEXO_A_CAPITULOS.md`, `ANEXO_B_SECUNDARIAS.md` e `docs/narrativa/` (trazidos do branch da narrativa). Pedido do Yuri: o botão **História** (acima de Arena) abre um modo próprio, em estilo **visual novel com point-and-click**, com um **motor novo** (não o do Painel do Mestre) e o progresso salvo no Firestore.

## 1. Como o jogador joga

1. **Mapa do continente (Vhaldoria).** As cinco áreas do cânone: o Sul, o Império de Valdren, o Ducado de Nocthera, o Pântano de Nythara e as Ilhas do Sol Negro. Só o Sul está aberto agora; tocar numa área trancada diz por quê. A área com o objetivo pisca com um "!".
2. **Mapa da região (o Sul).** Costa ao sul, terras altas no noroeste, a floresta de Velária a oeste, o rio, as planícies e os pântanos. As localidades aparecem com um ícone pelo tipo (estação, acampamento, floresta, vila, cidade, pântano, ruína). Trancadas mostram um cadeado e o motivo.
3. **Localidade.** Uma ilustração com **pontos de interesse** (pessoas, objetos, portas, lugares). Um ponto com cena brilha (dourado com "!" na linha principal). Sem cena, o ponto mostra uma **observação** curta (explorar sem gastar nada).
4. **Cena.** Fundo, retrato de quem fala, caixa de texto que aparece letra a letra (um toque completa, o outro avança), **escolhas** (as importantes em vermelho, com o aviso "Escolha importante"), **investigação** (tocar nos objetos da cena para examinar; a cena só segue depois de examinar o mínimo) e **histórico** da cena. Depois de uma escolha que mexe numa relação, aparece "Fulano vai se lembrar disso." (sem número e sem dizer se foi para o bem).
5. **Fim da cena.** "Concluir cena" grava tudo. Ao mudar de capítulo aparece a abertura do capítulo novo. Quando acaba o conteúdo publicado, o objetivo vira "A história segue em breve" (D5) e o progresso fica guardado.

## 2. O motor (código)

| Camada | Onde | O que tem |
|---|---|---|
| Catálogos e conteúdo | `src/rules/historia/` | Tipos, elenco (37 personagens com o valor inicial da tabela 1.1 e a alcunha das fichas), glossário de flags, capítulos, regiões, localidades com pontos, as cenas (`cenas/cap04.ts`) e a liberação (`HISTORIA_LIBERADA`) |
| Motor puro | `src/game/historia/` | `estado.ts` (estado, leitura tolerante, condições, efeitos e as regras do plano 5.4), `cena.ts` (executar a cena, validar o conteúdo, listar todos os caminhos), `visao.ts` (o mapa resolvido que vai para a tela) |
| Servidor | `src/server/historia.ts` | Ler o mapa, mostrar a cena até a próxima decisão, concluir a cena numa transação |
| API | `src/app/api/historia/` | `GET /api/historia`, `POST /api/historia/cena`, `POST /api/historia/cena/concluir` |
| Telas | `src/components/historia/` | `HistoriaScreen` (navegação), `MapasDaHistoria` (continente e região), `CenaDaHistoria` (localidade e cena), `ArteDaHistoria` (arte provisória) |
| Página | `src/app/historia/` | O botão História do Hub agora leva para cá (antes ia para `/campanha`) |

**Cena.** Uma lista de telas: `narracao`, `fala`, `escolha` (2 a 5 opções, condição opcional, efeitos e rótulo para onde vai), `investigar` (pontos sobre a ilustração, cada um com texto e efeitos, e um mínimo), `ramo` (destino condicional e ecos de secundária), `efeito` (pontos fixos), `ir` e `fim`. O texto aceita `{apelido:<npc>}`, que vira o nome que aquele personagem usa para o Guardião naquele momento (Edran: "Novato" abaixo de 25 e "Parceiro" a partir de 25, como no cânone).

**Efeitos e condições:** os do plano (5.4): flag, contador, relação, ruptura, tendência, apelido, morte, rota, capítulo e verbete; condições por flag, relação, rota, capítulo, vivo ou morto, cena vista e "ou". Regras testadas: relação entre 0 e 50 (25 depois de ruptura), tendência das secundárias até +3 por eixo, Saber só conta na Rota A e Fuga só na B (o resto fica guardado), âncora não morre, capítulo só avança, rota só se define uma vez, flag fora do glossário é erro.

**Validação do conteúdo** (roda nos testes, em todas as cenas): rótulos existentes e únicos, flags e personagens nos catálogos, toda escolha com uma opção sempre visível, investigação com mínimo possível, pontos dentro da ilustração, e **todo caminho de toda cena termina**.

## 3. Segurança e Firestore

- O estado narrativo fica em **`historias/{uid}`**, um documento separado do personagem. O personagem vai inteiro para o navegador em várias rotas; a história não: **relações, tendência e contadores nunca saem do servidor** (regra da narrativa). As regras do Firestore já negam tudo que não está liberado, então o cliente não lê esse documento.
- **Durante a cena** o navegador manda as respostas dadas até ali e recebe só os passos já alcançados. Ramos não tomados, condições e efeitos não são enviados (evita spoiler pelo tráfego). Isso é só leitura (1 leitura por decisão, nenhuma gravação).
- **Ao concluir**, o servidor roda a cena de novo a partir do estado salvo, recusa caminho impossível (opção que não existia, investigação abaixo do mínimo, cena fora de ordem ou já vista) e grava tudo numa transação: **uma gravação por cena**. Um código de uso único torna o pedido idempotente (repetir não aplica duas vezes).
- O sistema `historia` entrou na lista de sistemas que o Dono liga e desliga no Painel.

## 4. Conteúdo do lote 1

| Cena | Onde | O que acontece |
|---|---|---|
| O que aconteceu em Velária | Estação, portão | Resumo do Ato I (narração) e o início do Capítulo IV |
| Convocação e relatório (`e4a`) | Estação, sala de Godric | A carta do rei; investigação da mesa |
| Decisão de ampliar a investigação (`e4b`) | Estação, mesa da equipe | Vesemir e Edran discordam |
| A menina e a cria preservada (`e4_wren`) | Estação, sala da cria | Investigação da sala; escolha de Wren (+2 / +3 e `wren_notebook` / Maren +1 e Vesemir +1) |
| Fechando o relatório (`e4_report`) | Estação, sala de Godric | **Escolha importante:** C+1 / H+2, Poder +1 / C+2, Laço +1 |
| No acampamento (`choice1`) | Acampamento | **Escolha importante:** Rota A ou Rota B (na B, H+1 de base) |
| A despedida de Edran (Rota A) | Acampamento, Edran | Reconhecer o trabalho / frio / prometer voltar |
| Godric e Vesemir partem (Rota B) | Acampamento | O pedido a Godric (`godric_letter` / Godric +2 e C+1 / nada) |

Depois disso, "A história segue em breve". Também há observações para explorar na estação, no acampamento e na floresta de Velária.

**Proposta, a confirmar pelo Yuri:**
- As **falas** de todas as cenas (a árvore e o `CAP_IV.md` trazem o que acontece, não o diálogo).
- O **prólogo** resume o Ato I em narração, em vez de cenas completas dos Caps. I a III. Se o Yuri quiser o Ato I jogável, ele entra como cenas novas antes do Cap. IV (o motor já serve).
- Flags novas: `edran_despedida` (promessa, fria, reconheceu; o `CAP_V.md` lê as três), `wren_ressentida`, `viu_marcas_da_cria`, `leu_carta_de_alaric`.
- Os números da despedida de Edran (+2, −2, +1), que a árvore não fixa.

## 5. Decisões do plano (D1 a D8) como ficaram

| # | Como ficou |
|---|---|
| D1 nome | O Guardião não tem nome: nas cenas fala como "Você"; os outros o chamam pela alcunha |
| D2 raça e vocação | Texto neutro (sem variantes por enquanto) |
| D3 mundo | Campanha pessoal: o estado do mundo é de cada personagem |
| D4 código ou Painel | **Mudou (decisão do Yuri):** tudo em código, motor próprio, sem o Painel |
| D5 liberação | `HISTORIA_LIBERADA` no código (sobe a cada lote); depois pode ir para a configuração do Painel |
| D6 secundárias | Ainda não implementadas (próximo lote) |
| D7 nomes de Alaric e Severan | Usados como estão no cânone (ainda provisórios) |
| D8 Ato I publicado | O modo novo não lê nada da campanha antiga; quem entra começa do prólogo |

## 6. Arte que falta (toda a atual é provisória, desenhada por código)

- **Mapa do continente** de Vhaldoria (as cinco áreas, com a costa e os mares).
- **Mapa do Sul** com as localidades (Estação, Acampamento, Floresta de Velária, Salgueira, Eldervar, Charcos de Namar, Altos de Kharven).
- **Ilustrações das localidades**, em 3/4, 16:9, com espaço para os pontos: Estação de Velária (pátio), Acampamento, Floresta de Velária; depois Salgueira, Eldervar, Charcos de Namar.
- **Fundos das cenas:** sala de Godric, sala da cria, o prólogo (floresta à noite).
- **Retratos** (busto, com 2 ou 3 expressões): Godric, Vesemir, Edran, Wren, Maren primeiro; depois a corte do Sul, Nocthera, o Império, Nythara e as Ilhas.
- Ícones dos tipos de localidade e dos pontos de interesse.

## 7. Próximos passos (propostos)

1. O Yuri lê e aprova as falas e os números do lote 1 (e decide sobre o Ato I).
2. **Lote 2:** o resto do Capítulo IV nas duas rotas (Eldervar e o Conselho com a regra R1/R2/R3; Salgueira, Namar e a Chamada), abrindo Eldervar, Salgueira e os Charcos no mapa.
3. **Diário:** as missões principais e o códex (verbetes) numa aba do modo.
4. **Secundárias** (Anexo B): janelas por capítulo, perdas e ecos.
5. **Lutas da história na arena:** quando uma cena pedir combate, ele acontece na arena com replay visual (como na Caçada), nunca só em texto.
6. Arte final (seção 6), começando pelos retratos do núcleo e pela Estação.

## 8. Prévia (prints)

`/previa/historia?tela=continente|regiao|local|cena|resumo&ate=<cenas jogadas>&rota=a|b&local=<id>&cena=<id>&r=<respostas>&passo=N`. O estado vem de um caminho fixo pelo Cap. IV (`src/game/historia/roteiroDeTeste.ts`). Ex.: `historia?tela=cena&cena=c04-e4-wren&ate=3&r=corpo.marcas` (a escolha de Wren, depois da investigação). Respostas de cenas diferentes vão separadas por vírgula; os pontos examinados numa investigação, por ponto (`.`).
