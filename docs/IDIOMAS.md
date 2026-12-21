# Idiomas (português e inglês)

Pedido do Yuri em 21/12/2026: traduzir o jogo inteiro para o inglês, com seletor nas Configurações e escolha automática.

## Como funciona

- **O português do código é a fonte e a chave.** `src/idiomas/en/{interface,catalogos,historia}.json` leva cada texto em português ao inglês.
  Valores viram lacunas: `"Nível {0}"` → `"Level {0}"`. O que cai na lacuna também é traduzido, e os números passam ao formato inglês (1.234,5 → 1,234.5).
- `src/idiomas/traduzirTela.ts` traduz o que o React escreve na tela antes de o navegador pintar. Vale para telas, mensagens do servidor, catálogos e o
  registro do combate. **Quem joga em português não baixa dicionário nenhum** e nada muda.
- **Escolha automática:** o primeiro idioma do navegador que o jogo tem; se não tiver nenhum, inglês. O jogador troca em Configurações → Idioma
  (fica guardado no aparelho).
- **Texto escrito por jogador** (nome, chat, descrição) leva `translate="no"` e nunca é traduzido.
- **Nunca meio traduzido:** um padrão curto (`{0} de {1}`) só vale se tudo dentro dele tiver tradução. O que não tem fica inteiro em português.
- **Imagens com texto desenhado** (Eventos: título, 6 faixas, 5 botões, "Novo!", e o atalho do Hub) têm versão em inglês em
  `src/assets/images/eventos/en`, feita por `scripts/idiomas/eventos_em_ingles.py` e ligada em `src/idiomas/en/imagens.ts`. São **provisórias**, até o
  Yuri mandar as dele.
- Efeito de letra a letra: use `traduzir()` antes de cortar o texto (`src/idiomas/traduzir.ts`).
- `{0}º` na chave vira ordinal em inglês: escreva `"{0} place"`, e o 1 aparece como `1st`.

## Texto novo no jogo

1. Escreva em português, como sempre.
2. `node scripts/idiomas/textos.cjs` mostra quantos textos estão sem tradução (`--faltam` lista).
3. Acrescente a linha no JSON da área. O teste `src/idiomas/__tests__` confere as lacunas e a cobertura.

4. Confira a tela em inglês: com `npx next dev -p 3100` ligado, `node scripts/idiomas/auditar.cjs [--prints=<pasta>] [--clicar=25] [cena ...]` lista o
   que apareceu em português e o que foi cortado. Nomes de jogadores aparecem na lista e estão certos.

Para muitos textos: `node scripts/idiomas/lote.cjs separar <area> <pasta>` grava os `.pt`; escreva os `.en` com as mesmas linhas e rode `juntar`.

## Glossário

| Português | Inglês |
| --- | --- |
| Força, Vitalidade, Arcano, Inteligência, Agilidade, Vigor, Sorte | Strength, Vitality, Arcane, Intelligence, Agility, Vigor, Luck |
| Bárbaro, Cavaleiro, Feiticeiro, Bandido, Profeta, Samurai | Barbarian, Knight, Sorcerer, Bandit, Prophet, Samurai |
| Humano, Anão, Elfo, Orc, Vampiro, Draconiano | Human, Dwarf, Elf, Orc, Vampire, Draconian |
| Comum, Incomum, Raro, Muito raro, Épico, Lendário, Mítico, Divino, Danificada | Common, Uncommon, Rare, Very rare, Epic, Legendary, Mythic, Divine, Damaged |
| Sobreescudo, Crítico, golpe, acerto | Overshield, Critical, blow, hit |
| Sangramento, Veneno, Queimadura, Congelamento, Sono, Loucura, Paralisia, Maldição, Podridão Escarlate | Bleed, Poison, Burn, Freeze, Sleep, Madness, Paralysis, Curse, Scarlet Rot |
| Fogo, Gelo, Relâmpago, Terra, Vento, Sagrado, Sombrio | Fire, Ice, Lightning, Earth, Wind, Holy, Shadow |
| Contusão, Corte, Perfuração | Blunt, Slash, Pierce |
| Caçada, Batalha Sangrenta, Torre Celestial, Torre Invertida | Hunt, Bloody Battle, Celestial Tower, Inverted Tower |
| Poço sem Fundo, Labirinto das Raízes, Provação do Guerreiro, Teste de Equipe | Bottomless Pit, Root Labyrinth, Warrior's Trial, Team Trial |
| Chefe Mundial, Incursão, Caçadas dos Dragões, Varredura, Entradas | World Boss, Raid, Dragon Hunts, Sweep, Entries |
| Ferreiro, Forja, fabricar, reforjar, reciclar | Blacksmith, Forge, craft, reforge, salvage |
| Gema bruta, purificar, lapidar, engastar, encaixe, derreter, Pó Prismático | raw gem, purify, cut, socket, socket, melt, Prismatic Dust |
| Cartas da Alma, despertar, refinar, cacos, poeira | Soul Cards, awaken, refine, shards, dust |
| Árvore dos Caminhos, nó, linha, Runas, Emblemas, Maestrias | Tree of Paths, node, row, Runes, Emblems, Masteries |
| Reforço e Ascensão de Habilidade | Skill Enhancement, Skill Ascension |
| Correio, Mochila, Resgate (loja de ouro), resgatar, Mercado, Leilão | Mail, Backpack, Exchange, claim, Market, Auction |
| Avanço de expedição, vaga, selo de busca | expedition Speedup, slot, search seal |
| Escada do Crescimento, marco, degrau | Growth Ladder, milestone, tier |
| Grau II, Selo da Travessia, povo, vocação | Grade II, Seal of the Crossing, people, calling |

| Guardião, cria, Conselho das Coroas, o Sem-Nome | Guardian, cub, Council of Crowns, the Nameless One |
| Ilhas do Sol Negro, Caverna Muda, a Chamada, os chamados | Black Sun Isles, Mute Cave, the Call, the called |
| vigias (dragões), vigias de Namar, Devorador de Essência | watchers, wardens, Essence Devourer (it; Kaldrun é "he") |
| Quieto, Pé-Leve, Seu Guarda, o Calado, o Sem-Sombra | Quiet One, Light-Foot, Mister Guard, the Silent One, the Shadowless One |
| Intendente, mestre-de-porto, sacristão, coroas (moeda) | Quartermaster, harbormaster, sexton, crowns |
| senhor Guardião, meu filho, moço, freguês | sir Guardian, my child, youngster, customer |

Nomes próprios (monstros, lugares, pessoas) não mudam; só o epíteto: "Gravoskar, Titã das Raízes Partidas" → "Gravoskar, Titan of the Broken Roots".


## Revisão de 21/12/2026

- Cerca de 14,5 mil textos em inglês: interface, catálogos e o Modo História inteiro.
- Conferido por programa: lacunas, ortografia (dicionário de inglês), palavras portuguesas esquecidas, "a/an", palavras repetidas e nomes próprios.
- Conferido na tela: 55 cenas da prévia, a página inicial e o login. Não foi lido por uma pessoa nativa.

## O que continua em português

- Termos de Uso, Privacidade e Reembolso: a versão em português é a que vale, e uma tradução precisa de revisão de advogado.
- O painel do Mestre (`/mestre`), que só a equipe usa.
- O que os jogadores e a equipe escrevem: chat, nomes, descrições, anúncios e cartas do correio escritas à mão.
- Os preços continuam em reais.
