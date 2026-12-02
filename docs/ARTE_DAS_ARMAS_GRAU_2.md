# Arte das armas do Grau II (10★ a 12★)

Versão de 02/12/2026. **Arte final das armas, aprovada pelo Yuri em 02/12/2026** ("está ótima"). Cobre as **40 armas** Míticas e Divinas dos monstros 10★, 11★ e 12★, nas 6 categorias (240 imagens de 192 x 192).

## Como foi feita
1. **Uma folha por monstro (20 folhas).** Cada uma tem as 6 armas do conjunto num quadro de 3 colunas x 2 linhas: espadão, katana, lança (em cima) e espada e escudo, grimório, cajado (embaixo).
   Gerada no **ElevenLabs** (conector `creative_generate_image`, modelo `gpt-image-2.5-sunburst`, 16:9, 1 variação por folha, 190 créditos cada). O prompt é o mesmo para todos,
   mudando só o tema do monstro (materiais, cores e motivos); fundo azul-marinho liso (#0d1424), sem texto, sem molduras.
2. **Pixelagem** com o `codixel` (`scripts/arte/pixelar-folha.cjs`, que usa `pixelar-arma.cjs`): realce leve de saturação e contraste (Pillow), remoção do fundo liso,
   limite de 28 cores no tamanho cheio, redução para 96 x 96 (um pixel nasce se pelo menos 22% da área dele tem desenho, para as hastes e lâminas finas não sumirem),
   limpeza de pixels soltos e de ilhas pequenas, contorno marrom-escuro e subida 2x (nearest) para 192 x 192. O desenho ocupa 88 x 88 do quadro de 96, com 4 pixels de margem para a aura.
3. **Aura nas armas que evoluem** (`scripts/arte/aura-arma.cjs`): a arma que evolui usa a **mesma arte** da anterior, sem nova imagem, com um halo em pixel e algumas faíscas.
   - 10★ e 11★: a 2ª arma Mítica de cada monstro ganha aura **vermelha** (a cor do Mítico).
   - 12★: a Mítica é a arte base e a Divina ganha aura **branco-pérola e dourada** (a cor do Divino).

## Onde está
- Imagens: `src/assets/images/forja/armas-grau2/<id da arma>-<categoria>.webp` (240 arquivos, ~1,1 MB).
- Ligação: `src/assets/armasGrauII.ts` e `arteDaArma` em `src/assets/armasCriatura.ts` (a arte do Grau II tem prioridade).
- Testes: `src/assets/__tests__/armasGrauII.test.ts` (40 armas x 6 categorias, arquivo existe, é leve, e a arma que evolui tem arquivo diferente).

## Temas das folhas (os prompts mudam só nesta parte)
| Monstro | Tema |
| --- | --- |
| Gravoskar | madeira viva e pedra com musgo, raízes, máscara branca de madeira, seiva âmbar |
| Nythralis | plumas de cinza negra, escamas de obsidiana roxas e rubras, brasas, língua bifurcada |
| Umbrakhaan | massa de sombras violeta, mãos fantasmas, caveiras rachadas |
| Morthalak | verme blindado, espinhos de pedra cinza, boca de presas, podridão carmesim |
| Aurelhion | armadura dourada rachada e vazia, véu cinza, auréola partida, luz fria |
| Nhyssara | quitina azul-pálida, teias congeladas, cristais de gelo |
| Veyranthor | escamas verde-acinzentadas, cinco cabeças de serpente, raios azuis e amarelos |
| Valdrakhor | coroa rachada, correntes quebradas, trapos, ventos turquesa, rosto sem olhos |
| Seraphyel | aço de pérola e ouro, seis asas de penas queimadas, veios de brasa |
| Kragmoor | ferro divino escuro, bigornas e engrenagens, rachaduras de metal derretido |
| Ishvaleth | luas de cristal quebradas, olho que tudo vê, violeta e prata |
| Thyrmakar | azul-esverdeado de mar profundo, escamas e nadadeiras, mandíbulas, raios |
| Vhorgrim | rocha de montanha antiga, líquen, neve, punhos de pedra, runas |
| Nyxarael | véus violeta translúcidos, máscaras sem rosto, fio de prata |
| Cryshanth | escamas glaciais, espinhos de gelo, hálito congelado |
| Zhallurex | engrenagens de latão e prata, relógios rachados, pernas de aranha, areia |
| Morgaroth | pelo negro e ferro, cabeças de cão, fogo infernal, correntes de portão |
| Elythrael | cristal branco e ciano, estilhaços prismáticos, rostos de coro, brilho sagrado |
| Drazhkorath | escamas cinzentas, vidro rachado, brasas de sol morrendo, asas rasgadas |
| Ozrakhael | capa cinzenta, coroa de seis sóis apagados, mármore divino rachado |

## Proveniência e licença (para a declaração de conteúdo gerado por IA, como a da Steam)
- Origem: **gerada por IA** (ElevenLabs, `gpt-image-2.5-sunburst`), sem imagem de referência, e depois processada em pixel por código (`codixel`, MIT, e `pxl`, MIT, da organização).
- Datas e custo: 01/12/2026; 22 gerações (2 pilotos e 20 folhas), cerca de 4.190 créditos (~US$ 0,84).
- Conteúdo pré-gerado e distribuído com o jogo (não há geração durante o jogo).
- Aprovada como final pelo Yuri. Se um dia trocar alguma, basta pôr o arquivo com o mesmo nome e tamanho; os testes avisam se faltar algum.
