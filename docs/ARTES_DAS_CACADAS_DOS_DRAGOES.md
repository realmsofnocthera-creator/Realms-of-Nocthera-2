# Folha de artes: Caçadas dos Dragões (17/12/2026)

**Pedido do Yuri.** A lista completa do que o modo precisa, para você enviar ou aprovar. Complementa `docs/CACADAS_DOS_DRAGOES.md` (item 6). Todos os nomes de arquivo, tamanhos e textos são **proposta, a confirmar**.

## Resumo

- **Versão completa: 103 arquivos.** **Versão mínima: 45 arquivos** (arquivos genéricos que o código tinge por dragão e por raridade, sem os extras).
- Coluna **Versão**: **M** = vale nas duas versões; **C** = só na completa; **m** = só na mínima (a versão completa troca por arquivos específicos de cada dragão).
- Ordem de pedido sugerida a você: **(1)** folhas parado e ataque dos dois dragões (A1 a A4); **(2)** as duas arenas (B1 e B2); **(3)** as ilustrações dos conjuntos (D, as duas últimas). O resto eu faço como provisório.

| Grupo | Mínimo | Completo |
| --- | ---: | ---: |
| A. Dragões em combate | 4 | 8 |
| B. Arenas | 2 | 4 |
| C. Interface da tela | 11 | 20 |
| D. Equipamentos | 22 | 24 |
| E. Materiais | 6 | 42 |
| F. Efeitos das habilidades | 0 | 5 |
| **Total** | **45** | **103** |

## Especificações comuns
- **Perspectiva 3/4** (quase de cima, de frente), como todos os monstros, heróis e arenas. Referência lateral não serve.
- **Pixel art de pixelagem leve** (sem reduzir demais, para continuar legível), fundo **transparente** (menos arenas e ilustrações), WebP com **até 350 KB** por arquivo (limite do teste de imagens).
- **Paletas:** *Kaldrun*: ouro, âmbar, marfim e branco quente, sombras em marrom-quente, luz de aurora. *Devorador*: carmesim, negro-avermelhado e roxo, com brilhos violeta das almas. As cores de raridade seguem as do jogo (o Divino é branco-pérola `#FFF4D6` com halo dourado).
- **Proibido:** vídeo gerado no ElevenLabs (decisão do Yuri); rostos nítidos nas asas do Devorador (são almas, sem rostos reconhecíveis); qualquer símbolo ou sinal que revele o segredo da Igreja.
- **Onde ficam:** folhas dos dragões em `public/images/cacada/monstros/`, com tempos no `monstrosManifesto.json` (`scripts/monstros/empacotar-grau2.py`); arenas em `public/images/cacada/` e `public/videos/cacada/`; o resto em `src/assets/images/cacada-dragoes/` (um `src/assets/cacadaDragoesUi.ts` as exporta). Os testes têm uma lista do que ainda espera arte.
- **Arte do Claude é provisória** até você mandar a final (regra do projeto); trocar é pôr o arquivo com o mesmo nome e tamanho.

## A. Dragões em combate

| ID | Versão | Arquivo | Tamanho | Quadros | O que desenhar | Onde usa | Quem faz |
| --- | :-: | --- | --- | --- | --- | --- | --- |
| A1 | M | `dragao-kaldrun-parado` | 384×256 por quadro (folha 3072×256) | 8 (120 ms) | Kaldrun de frente em 3/4, de pé na plataforma, respirando e movendo as asas de leve; ouro e marfim, sombras marrom-quente, auréola partida atrás da cabeça. Fundo transparente. | Luta, cartão da dificuldade | Yuri |
| A2 | M | `dragao-kaldrun-ataque` | 384×256 por quadro (folha 4608×256) | 12 (90–150 ms, impacto no quadro 6) | Garra Dourada e sopro sagrado: recua, ergue a asa, golpeia. Mesma pose-base do parado. Fundo transparente. | Luta | Yuri |
| A3 | M | `dragao-devorador-parado` | 384×256 por quadro (folha 3072×256) | 8 (120 ms) | Devorador de frente em 3/4; carmesim e negro, as almas gritando nas asas (sem rostos nítidos humanos conhecidos), brilho roxo no peito. | Luta, cartão da dificuldade | Yuri |
| A4 | M | `dragao-devorador-ataque` | 384×256 por quadro (folha 4608×256) | 12 | Mordida Rubra e Chama Sombria: avança, abre a boca, solta o golpe. Mesma pose-base. | Luta | Yuri |
| A5 | C | `dragao-kaldrun-furia` | 384×256 por quadro | 8 | Mesmo parado, mas enfurecido: escamas rachadas com luz branca por dentro, olhos brancos. | Luta (abaixo de 50% e na Fúria) | Yuri |
| A6 | C | `dragao-devorador-furia` | 384×256 por quadro | 8 | Mesmo parado, enfurecido: veias de brasa, almas mais visíveis, aura roxa. | Luta (abaixo de 50% e na Fúria) | Yuri |
| A7 | C | `retrato-kaldrun` | 96×96 | 1 | Rosto de Kaldrun em close, moldura quadrada limpa. | Seletor, cartão, Forja | Claude (recorte da figura que existe) |
| A8 | C | `retrato-devorador` | 96×96 | 1 | Rosto do Devorador em close. | Seletor, cartão, Forja | Claude (recorte da figura que existe) |

## B. Arenas

| ID | Versão | Arquivo | Tamanho | Quadros | O que desenhar | Onde usa | Quem faz |
| --- | :-: | --- | --- | --- | --- | --- | --- |
| B1 | M | `arena-kaldrun` | 1024×1536 (capa) + animação ambiente por código, 8 s | capa + 8 s | Plataforma de ouro e pedra branca sobre nuvens, colunas, vitrais quebrados e luz de aurora; vista 3/4 de cima, igual aos mapas da Caçada. | Luta contra Kaldrun | Yuri (capa); Claude (animação por código) |
| B2 | M | `arena-devorador` | 1024×1536 + animação | capa + 8 s | Plataforma de rocha negra sobre o vazio, brasas, correntes e almas presas em cristais roxos; mesma vista. | Luta contra o Devorador | Yuri (capa); Claude (animação) |
| B3 | C | `arena-kaldrun-fase3` | 1024×1536 (capa) | 1 | A mesma arena rachada, com o ouro escurecendo (abaixo de 25%). | Luta, última fase | Yuri |
| B4 | C | `arena-devorador-fase3` | 1024×1536 (capa) | 1 | A mesma arena com o vazio invadindo as bordas. | Luta, última fase | Yuri |

## C. Interface da tela

| ID | Versão | Arquivo | Tamanho | Quadros | O que desenhar | Onde usa | Quem faz |
| --- | :-: | --- | --- | --- | --- | --- | --- |
| C1 | m | `cabecalho-neutro` | 360×84 (placa) | 1 | Placa larga do topo (nome do dragão, estrela, Entradas), moldura de pedra e metal escuro, sem cor de dragão (a tinta vem por código). | Topo | Claude (provisório) |
| C2 | C | `cabecalho-kaldrun` | 360×84 (placa) | 1 | Mesma placa em ouro e marfim, com a auréola partida. | Topo | Claude (provisório) |
| C3 | C | `cabecalho-devorador` | 360×84 (placa) | 1 | Mesma placa em ferro negro e carmesim, com garras. | Topo | Claude (provisório) |
| C4 | m | `cartao-neutro` | 316×76 | 1 | Moldura do cartão de dificuldade (aberto, bloqueado, vencido e selecionado trocam por código). | Escada de 7 degraus | Claude (provisório) |
| C5 | C | `cartao-kaldrun` | 316×76 | 1 | Moldura dourada. | Escada | Claude (provisório) |
| C6 | C | `cartao-devorador` | 316×76 | 1 | Moldura carmesim. | Escada | Claude (provisório) |
| C7 | m | `aba-acesa` | 84×32 | 1 | Aba genérica acesa (texto por código). | Abas | Claude (provisório) |
| C8 | m | `aba-apagada` | 84×32 | 1 | Aba genérica apagada. | Abas | Claude (provisório) |
| C9 | C | `aba-cacar-acesa` | 84×32 | 1 | Aba "Caçar" acesa, com espada cruzada e garra. | Abas | Claude (provisório) |
| C10 | C | `aba-cacar-apagada` | 84×32 | 1 | Aba "Caçar" apagada. | Abas | Claude (provisório) |
| C11 | C | `aba-forja-acesa` | 84×32 | 1 | Aba "Forja do Dragão" acesa, com bigorna e escama. | Abas | Claude (provisório) |
| C12 | C | `aba-forja-apagada` | 84×32 | 1 | Aba "Forja do Dragão" apagada. | Abas | Claude (provisório) |
| C13 | m | `painel-forja-neutro` | 316×300 (nove fatias) | 1 | Moldura do painel da Forja (lista, prévia e receita), pedra e metal. | Forja | Claude (provisório) |
| C14 | C | `painel-forja-kaldrun` | 316×300 (nove fatias) | 1 | Mesmo painel em ouro e marfim. | Forja | Claude (provisório) |
| C15 | C | `painel-forja-devorador` | 316×300 (nove fatias) | 1 | Mesmo painel em ferro e carmesim. | Forja | Claude (provisório) |
| C16 | M | `seletor-kaldrun` | 72×72 | 1 | Placa do dragão no topo, acesa (retrato por código). | Troca de dragão | Claude (provisório) |
| C17 | M | `seletor-devorador` | 72×72 | 1 | Placa do dragão, acesa. | Troca de dragão | Claude (provisório) |
| C18 | C | `seletor-kaldrun-apagado` | 72×72 | 1 | Placa apagada. | Troca de dragão | Claude (provisório) |
| C19 | C | `seletor-devorador-apagado` | 72×72 | 1 | Placa apagada. | Troca de dragão | Claude (provisório) |
| C20 | M | `selo-vitoria` | 56×56 | 1 | Selo de dificuldade vencida (garra e ✔). | Cartões | Claude (provisório) |
| C21 | M | `selo-varredura` | 56×56 | 1 | Selo de "Varredura liberada" (setas em ciclo). | Cartões | Claude (provisório) |
| C22 | M | `icone-entrada` | 48×48 | 1 | Ícone da Entrada (ingresso com garra), 48×48. | Custo da luta, topo | Claude (provisório) |
| C23 | m | `icone-fragmento-neutro` | 48×48 | 1 | Fragmento de escama, 48×48, para tingir. | Custo da Forja, Troca | Claude (provisório) |
| C24 | C | `icone-fragmento-kaldrun` | 48×48 | 1 | Fragmento dourado de Kaldrun, 48×48. | Forja, Troca | Claude (provisório) |
| C25 | C | `icone-fragmento-devorador` | 48×48 | 1 | Fragmento carmesim do Devorador, 48×48. | Forja, Troca | Claude (provisório) |
| C26 | C | `barra-garantia` | 160×24 | 1 | Barra do contador de garantia (Divino e Mítico), 160×24. | Cartões da 11★ e 12★ | Claude (provisório) |

## D. Equipamentos

| ID | Versão | Arquivo | Tamanho | Quadros | O que desenhar | Onde usa | Quem faz |
| --- | :-: | --- | --- | --- | --- | --- | --- |
| D1 | M | `arma-kaldrun-espada-grande` | 96×96 | 1 | Espada grande “Juramento Dourado”: ouro, marfim e âmbar, com runas de luz; 3/4, peça inclinada, mesmo estilo das 40 armas do Grau II. A raridade (Comum a Divino) vira moldura, halo e cor por código. | Forja, mochila, ficha, luta | Claude (provisório) ou Yuri |
| D2 | M | `arma-kaldrun-katana` | 96×96 | 1 | Katana “Fio de Aurora”: ouro, marfim e âmbar, com runas de luz; 3/4, peça inclinada, mesmo estilo das 40 armas do Grau II. A raridade (Comum a Divino) vira moldura, halo e cor por código. | Forja, mochila, ficha, luta | Claude (provisório) ou Yuri |
| D3 | M | `arma-kaldrun-lança` | 96×96 | 1 | Lança “Cravo do Ancião”: ouro, marfim e âmbar, com runas de luz; 3/4, peça inclinada, mesmo estilo das 40 armas do Grau II. A raridade (Comum a Divino) vira moldura, halo e cor por código. | Forja, mochila, ficha, luta | Claude (provisório) ou Yuri |
| D4 | M | `arma-kaldrun-espada-e-escudo` | 96×96 | 1 | Espada e escudo “Baluarte Ancestral”: ouro, marfim e âmbar, com runas de luz; 3/4, peça inclinada, mesmo estilo das 40 armas do Grau II. A raridade (Comum a Divino) vira moldura, halo e cor por código. | Forja, mochila, ficha, luta | Claude (provisório) ou Yuri |
| D5 | M | `arma-kaldrun-grimório` | 96×96 | 1 | Grimório “Cântico do Protetor”: ouro, marfim e âmbar, com runas de luz; 3/4, peça inclinada, mesmo estilo das 40 armas do Grau II. A raridade (Comum a Divino) vira moldura, halo e cor por código. | Forja, mochila, ficha, luta | Claude (provisório) ou Yuri |
| D6 | M | `arma-kaldrun-cajado` | 96×96 | 1 | Cajado “Vigília de Âmbar”: ouro, marfim e âmbar, com runas de luz; 3/4, peça inclinada, mesmo estilo das 40 armas do Grau II. A raridade (Comum a Divino) vira moldura, halo e cor por código. | Forja, mochila, ficha, luta | Claude (provisório) ou Yuri |
| D7 | M | `armadura-kaldrun-elmo` | 96×96 | 1 | Elmo: “Elmo da Vigília Dourada”, ouro, marfim e âmbar, com runas de luz; 3/4. Raridade por código. | Forja, mochila, ficha | Claude (provisório) ou Yuri |
| D8 | M | `armadura-kaldrun-peitoral` | 96×96 | 1 | Peitoral: “Peitoral das Escamas Ancestrais”, ouro, marfim e âmbar, com runas de luz; 3/4. Raridade por código. | Forja, mochila, ficha | Claude (provisório) ou Yuri |
| D9 | M | `armadura-kaldrun-luvas` | 96×96 | 1 | Luvas: “Luvas do Pacto de Pedra”, ouro, marfim e âmbar, com runas de luz; 3/4. Raridade por código. | Forja, mochila, ficha | Claude (provisório) ou Yuri |
| D10 | M | `armadura-kaldrun-perneiras` | 96×96 | 1 | Perneiras: “Perneiras do Guardião”, ouro, marfim e âmbar, com runas de luz; 3/4. Raridade por código. | Forja, mochila, ficha | Claude (provisório) ou Yuri |
| D11 | M | `armadura-kaldrun-botas` | 96×96 | 1 | Botas: “Botas do Passo Firme”, ouro, marfim e âmbar, com runas de luz; 3/4. Raridade por código. | Forja, mochila, ficha | Claude (provisório) ou Yuri |
| D12 | M | `arma-devorador-espada-grande` | 96×96 | 1 | Espada grande “Mordida Voraz”: ferro negro, carmesim e roxo, com almas presas; 3/4, peça inclinada, mesmo estilo das 40 armas do Grau II. A raridade (Comum a Divino) vira moldura, halo e cor por código. | Forja, mochila, ficha, luta | Claude (provisório) ou Yuri |
| D13 | M | `arma-devorador-katana` | 96×96 | 1 | Katana “Corte de Essência”: ferro negro, carmesim e roxo, com almas presas; 3/4, peça inclinada, mesmo estilo das 40 armas do Grau II. A raridade (Comum a Divino) vira moldura, halo e cor por código. | Forja, mochila, ficha, luta | Claude (provisório) ou Yuri |
| D14 | M | `arma-devorador-lança` | 96×96 | 1 | Lança “Ferrão da Fome”: ferro negro, carmesim e roxo, com almas presas; 3/4, peça inclinada, mesmo estilo das 40 armas do Grau II. A raridade (Comum a Divino) vira moldura, halo e cor por código. | Forja, mochila, ficha, luta | Claude (provisório) ou Yuri |
| D15 | M | `arma-devorador-espada-e-escudo` | 96×96 | 1 | Espada e escudo “Escudo Devorador”: ferro negro, carmesim e roxo, com almas presas; 3/4, peça inclinada, mesmo estilo das 40 armas do Grau II. A raridade (Comum a Divino) vira moldura, halo e cor por código. | Forja, mochila, ficha, luta | Claude (provisório) ou Yuri |
| D16 | M | `arma-devorador-grimório` | 96×96 | 1 | Grimório “Livro das Almas Devoradas”: ferro negro, carmesim e roxo, com almas presas; 3/4, peça inclinada, mesmo estilo das 40 armas do Grau II. A raridade (Comum a Divino) vira moldura, halo e cor por código. | Forja, mochila, ficha, luta | Claude (provisório) ou Yuri |
| D17 | M | `arma-devorador-cajado` | 96×96 | 1 | Cajado “Eclipse Rubro”: ferro negro, carmesim e roxo, com almas presas; 3/4, peça inclinada, mesmo estilo das 40 armas do Grau II. A raridade (Comum a Divino) vira moldura, halo e cor por código. | Forja, mochila, ficha, luta | Claude (provisório) ou Yuri |
| D18 | M | `armadura-devorador-elmo` | 96×96 | 1 | Elmo: “Elmo da Fome Eterna”, ferro negro, carmesim e roxo, com almas presas; 3/4. Raridade por código. | Forja, mochila, ficha | Claude (provisório) ou Yuri |
| D19 | M | `armadura-devorador-peitoral` | 96×96 | 1 | Peitoral: “Peitoral das Asas de Almas”, ferro negro, carmesim e roxo, com almas presas; 3/4. Raridade por código. | Forja, mochila, ficha | Claude (provisório) ou Yuri |
| D20 | M | `armadura-devorador-luvas` | 96×96 | 1 | Luvas: “Luvas da Garra Faminta”, ferro negro, carmesim e roxo, com almas presas; 3/4. Raridade por código. | Forja, mochila, ficha | Claude (provisório) ou Yuri |
| D21 | M | `armadura-devorador-perneiras` | 96×96 | 1 | Perneiras: “Perneiras do Predador”, ferro negro, carmesim e roxo, com almas presas; 3/4. Raridade por código. | Forja, mochila, ficha | Claude (provisório) ou Yuri |
| D22 | M | `armadura-devorador-botas` | 96×96 | 1 | Botas: “Botas do Passo Devorador”, ferro negro, carmesim e roxo, com almas presas; 3/4. Raridade por código. | Forja, mochila, ficha | Claude (provisório) ou Yuri |
| D23 | C | `conjunto-kaldrun` | 360×240 | 1 | Ilustração do conjunto completo de Kaldrun (6 peças em pose heroica, sem figura humana conhecida). | Cabeçalho da Forja e prévia | Yuri |
| D24 | C | `conjunto-devorador` | 360×240 | 1 | Ilustração do conjunto completo do Devorador. | Cabeçalho da Forja e prévia | Yuri |

## E. Materiais

| ID | Versão | Arquivo | Tamanho | Quadros | O que desenhar | Onde usa | Quem faz |
| --- | :-: | --- | --- | --- | --- | --- | --- |
| E1 | C | `material-kaldrun-comum-a` | 96×96 | 1 | Escama de Ouro Gasta (Comum, tipo A: couro e escama); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E2 | C | `material-kaldrun-comum-b` | 96×96 | 1 | Garra Cega (Comum, tipo B: garra, presa e chifre); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E3 | C | `material-kaldrun-comum-c` | 96×96 | 1 | Pó Dourado (Comum, tipo C: núcleo, olho e essência); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E4 | C | `material-kaldrun-raro-a` | 96×96 | 1 | Escama Polida (Raro, tipo A: couro e escama); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E5 | C | `material-kaldrun-raro-b` | 96×96 | 1 | Garra do Protetor (Raro, tipo B: garra, presa e chifre); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E6 | C | `material-kaldrun-raro-c` | 96×96 | 1 | Brasa de Âmbar (Raro, tipo C: núcleo, olho e essência); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E7 | C | `material-kaldrun-muito-raro-a` | 96×96 | 1 | Placa Ancestral (Muito raro, tipo A: couro e escama); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E8 | C | `material-kaldrun-muito-raro-b` | 96×96 | 1 | Presa Dourada (Muito raro, tipo B: garra, presa e chifre); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E9 | C | `material-kaldrun-muito-raro-c` | 96×96 | 1 | Lágrima de Sol (Muito raro, tipo C: núcleo, olho e essência); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E10 | C | `material-kaldrun-epico-a` | 96×96 | 1 | Couraça do Ancião (Épico, tipo A: couro e escama); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E11 | C | `material-kaldrun-epico-b` | 96×96 | 1 | Olho do Ancião (Épico, tipo B: garra, presa e chifre); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E12 | C | `material-kaldrun-epico-c` | 96×96 | 1 | Fragmento de Auréola (Épico, tipo C: núcleo, olho e essência); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E13 | C | `material-kaldrun-lendario-a` | 96×96 | 1 | Escama Lendária de Kaldrun (Lendário, tipo A: couro e escama); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E14 | C | `material-kaldrun-lendario-b` | 96×96 | 1 | Garra da Vigília (Lendário, tipo B: garra, presa e chifre); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E15 | C | `material-kaldrun-lendario-c` | 96×96 | 1 | Coração de Âmbar (Lendário, tipo C: núcleo, olho e essência); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E16 | C | `material-kaldrun-mitico-a` | 96×96 | 1 | Escama Mítica da Aurora (Mítico, tipo A: couro e escama); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E17 | C | `material-kaldrun-mitico-b` | 96×96 | 1 | Chifre Sagrado (Mítico, tipo B: garra, presa e chifre); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E18 | C | `material-kaldrun-mitico-c` | 96×96 | 1 | Núcleo da Aurora (Mítico, tipo C: núcleo, olho e essência); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E19 | C | `material-kaldrun-divino-a` | 96×96 | 1 | Escama Ancestral (Divino, tipo A: couro e escama); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E20 | C | `material-kaldrun-divino-b` | 96×96 | 1 | Presa do Último Juramento (Divino, tipo B: garra, presa e chifre); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E21 | C | `material-kaldrun-divino-c` | 96×96 | 1 | Essência Ancestral (Divino, tipo C: núcleo, olho e essência); dourado; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E22 | C | `material-devorador-comum-a` | 96×96 | 1 | Escama Carmesim (Comum, tipo A: couro e escama); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E23 | C | `material-devorador-comum-b` | 96×96 | 1 | Garra Rubra (Comum, tipo B: garra, presa e chifre); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E24 | C | `material-devorador-comum-c` | 96×96 | 1 | Cinza Faminta (Comum, tipo C: núcleo, olho e essência); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E25 | C | `material-devorador-raro-a` | 96×96 | 1 | Escama Rachada (Raro, tipo A: couro e escama); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E26 | C | `material-devorador-raro-b` | 96×96 | 1 | Garra Faminta (Raro, tipo B: garra, presa e chifre); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E27 | C | `material-devorador-raro-c` | 96×96 | 1 | Brasa Roxa (Raro, tipo C: núcleo, olho e essência); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E28 | C | `material-devorador-muito-raro-a` | 96×96 | 1 | Placa Devorada (Muito raro, tipo A: couro e escama); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E29 | C | `material-devorador-muito-raro-b` | 96×96 | 1 | Presa Roxa (Muito raro, tipo B: garra, presa e chifre); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E30 | C | `material-devorador-muito-raro-c` | 96×96 | 1 | Lágrima de Sangue (Muito raro, tipo C: núcleo, olho e essência); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E31 | C | `material-devorador-epico-a` | 96×96 | 1 | Couraça Voraz (Épico, tipo A: couro e escama); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E32 | C | `material-devorador-epico-b` | 96×96 | 1 | Olho de Brasa (Épico, tipo B: garra, presa e chifre); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E33 | C | `material-devorador-epico-c` | 96×96 | 1 | Fragmento de Eclipse (Épico, tipo C: núcleo, olho e essência); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E34 | C | `material-devorador-lendario-a` | 96×96 | 1 | Escama Lendária do Devorador (Lendário, tipo A: couro e escama); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E35 | C | `material-devorador-lendario-b` | 96×96 | 1 | Garra do Banquete (Lendário, tipo B: garra, presa e chifre); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E36 | C | `material-devorador-lendario-c` | 96×96 | 1 | Coração Voraz (Lendário, tipo C: núcleo, olho e essência); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E37 | C | `material-devorador-mitico-a` | 96×96 | 1 | Escama Mítica do Eclipse (Mítico, tipo A: couro e escama); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E38 | C | `material-devorador-mitico-b` | 96×96 | 1 | Chifre da Fome (Mítico, tipo B: garra, presa e chifre); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E39 | C | `material-devorador-mitico-c` | 96×96 | 1 | Núcleo do Eclipse (Mítico, tipo C: núcleo, olho e essência); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E40 | C | `material-devorador-divino-a` | 96×96 | 1 | Escama Devorada (Divino, tipo A: couro e escama); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E41 | C | `material-devorador-divino-b` | 96×96 | 1 | Presa do Último Banquete (Divino, tipo B: garra, presa e chifre); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E42 | C | `material-devorador-divino-c` | 96×96 | 1 | Essência Devorada (Divino, tipo C: núcleo, olho e essência); carmesim; detalhe e brilho crescem com a raridade (o Mítico e o Divino têm luz própria). | Forja, drops, mochila | Claude (provisório) por troca de paleta de 6 desenhos-base |
| E43 | m | `base-kaldrun-a` | 96×96 | 1 | Desenho-base A (couro e escama) de Kaldrun; as 7 raridades saem dele por troca de paleta e, no mínimo, por tinta em código. | Forja, drops, mochila | Claude (provisório) |
| E44 | m | `base-kaldrun-b` | 96×96 | 1 | Desenho-base B (garra, presa e chifre) de Kaldrun; as 7 raridades saem dele por troca de paleta e, no mínimo, por tinta em código. | Forja, drops, mochila | Claude (provisório) |
| E45 | m | `base-kaldrun-c` | 96×96 | 1 | Desenho-base C (núcleo, olho e essência) de Kaldrun; as 7 raridades saem dele por troca de paleta e, no mínimo, por tinta em código. | Forja, drops, mochila | Claude (provisório) |
| E46 | m | `base-devorador-a` | 96×96 | 1 | Desenho-base A (couro e escama) de Devorador; as 7 raridades saem dele por troca de paleta e, no mínimo, por tinta em código. | Forja, drops, mochila | Claude (provisório) |
| E47 | m | `base-devorador-b` | 96×96 | 1 | Desenho-base B (garra, presa e chifre) de Devorador; as 7 raridades saem dele por troca de paleta e, no mínimo, por tinta em código. | Forja, drops, mochila | Claude (provisório) |
| E48 | m | `base-devorador-c` | 96×96 | 1 | Desenho-base C (núcleo, olho e essência) de Devorador; as 7 raridades saem dele por troca de paleta e, no mínimo, por tinta em código. | Forja, drops, mochila | Claude (provisório) |

## F. Efeitos das habilidades

| ID | Versão | Arquivo | Tamanho | Quadros | O que desenhar | Onde usa | Quem faz |
| --- | :-: | --- | --- | --- | --- | --- | --- |
| F1 | C | `efeito-escamas-kaldrun` | 256×256 por quadro | 8–12 | Escudo de escamas douradas girando (12 quadros, 256×256). | Escamas do Protetor / Sobreescudo | Claude (provisório) |
| F2 | C | `efeito-muralha-kaldrun` | 256×256 por quadro | 8–12 | Muralha de luz que sobe (12 quadros, 256×256). | Juramento Final | Claude (provisório) |
| F3 | C | `efeito-devorar` | 256×256 por quadro | 8–12 | Vórtice roxo que puxa o brilho do jogador (12 quadros, 256×256). | Devorar Essência | Claude (provisório) |
| F4 | C | `efeito-fome` | 256×256 por quadro | 8–12 | Aura de brasa que cresce com os acúmulos (8 quadros, 256×256). | Fome | Claude (provisório) |
| F5 | C | `efeito-banquete` | 256×256 por quadro | 8–12 | Explosão carmesim com almas (12 quadros, 256×256). | Banquete Final | Claude (provisório) |

## Onde cada arte aparece
- **Hub da Temporada → botão do dragão → tela das Caçadas:** cabeçalho (C1–C3), seletor (C16–C19), abas (C7–C12), cartões (C4–C6, C20, C21), Entradas (C22), barra de garantia (C26).
- **Luta:** dragão parado, ataque e fúria (A1–A6), arena e fase 3 (B1–B4), efeitos (F1–F5), armas equipadas (D).
- **Forja do Dragão:** painel (C13–C15), conjunto (D, ilustrações), peças (D), materiais (E), Fragmentos (C23–C25).
- **Mochila, ficha e drops:** equipamentos (D) e materiais (E).
