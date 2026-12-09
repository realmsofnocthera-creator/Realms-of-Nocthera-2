// Arte PROVISÓRIA do Labirinto das Raízes (04/12/2026), feita pelo Claude por código, para o Yuri trocar pela final.
// Gerar: node .claude/skills/pxl-pixel-art/bin/pxl.js build scripts/arte/labirinto.px.js --out /tmp/arte-labirinto
// Instalar: python3 scripts/arte/instalar-labirinto.py /tmp/arte-labirinto  (vira public/images/labirinto/icones/*.webp)
// 18 ícones de 32x32 (34x34 com o contorno), luz de cima à esquerda:
//   salas:   luta, elite, fonte (descanso), altar, mercador, chefe
//   itens:   fragmento-de-raizes, nucleo-de-raizes, seiva-abissal, amago-da-arvore-morta
//   bênçãos: casca-dupla, veu-de-musgo, seiva-amarga, raiz-faminta, broto-persistente, espinho-vivo, olho-do-galho, garra-de-raiz

pal({
  k: "#120a1c",
  // madeira e raiz (escuro -> claro)
  1: "#2a1810", 2: "#4a2c1a", 3: "#6e4526", 4: "#9a6a3a", 5: "#c99a5e",
  // musgo
  a: "#16301a", b: "#2c5a2a", c: "#4f8a3a", d: "#8cc45a", e: "#d6f59a",
  // brasa
  q: "#4a0d10", r: "#8a1a14", R: "#d4401c", f: "#ff8a2a", Y: "#ffd66a",
  // pedra
  s: "#2b2a33", S: "#4a4856", t: "#75728a", T: "#aaa6be",
  // ouro e resina
  o: "#7a4a1c", O: "#c98a2b", u: "#f0b93c", U: "#ffe58a",
  // seiva abissal (roxo)
  v: "#2a0f3a", V: "#5a1f6e", x: "#9a3ab0", X: "#d88aff",
  // aço
  m: "#3a3d4a", M: "#6b7086", n: "#a9aec2", N: "#e6e9f2",
  // osso, sangue, branco
  z: "#e8dcc0", Z: "#b8a888", h: "#9c1c30", H: "#e03c48", w: "#ffffff",
})
ramps("k12345", "kabcde", "kqrRfY", "ksStT", "koOuU", "kvVxX", "kmMnN", "kZz", "khH")

const O = { w: 32, h: 32, outline: "k" }

// ---------------------------------------------------------------------------------------------------------------- salas

sprite("_espada", { w: 32, h: 32 },
  line(9, 22, 26, 5, "n", 3),          // lâmina
  line(9, 21, 25, 5, "N"),             // fio de cima (luz)
  line(10, 23, 26, 7, "M"),            // fio de baixo
  px(27, 4, "N"), px(26, 4, "n"),
  line(6, 18, 13, 25, "O", 2),         // guarda
  line(6, 18, 12, 24, "u"),
  line(4, 27, 8, 23, "3", 2),          // cabo
  line(4, 26, 7, 23, "4"),
  rect(2, 28, 3, 3, "O"), px(2, 28, "U"),   // pomo
)
sprite("sala_luta", O, stamp("_espada", 0, 0), stamp("_espada", 0, 0, { flip: "x" }))

sprite("sala_elite", O,
  // chifres curvos
  poly([9, 12, 4, 8, 2, 2, 6, 5, 11, 9], "4"), poly([4, 8, 2, 2, 4, 5, 7, 9], "5"),
  poly([23, 12, 28, 8, 30, 2, 26, 5, 21, 9], "3"), poly([28, 8, 30, 2, 28, 5, 25, 9], "4"),
  // crânio
  circ(16, 15, 9, "Z"), circ(15, 14, 8, "z"),
  rect(10, 20, 12, 7, "Z"), rect(10, 20, 10, 5, "z"),
  // olhos em brasa
  ellipse(12, 16, 2, 2, "q"), ellipse(20, 16, 2, 2, "q"), px(12, 16, "R"), px(20, 16, "R"), px(11, 15, "f"), px(19, 15, "f"),
  poly([15, 19, 17, 19, 16, 22], "q"),               // nariz
  rect(11, 25, 10, 1, "q"), vline(13, 24, 3, "q"), vline(16, 24, 3, "q"), vline(19, 24, 3, "q"),   // dentes
  px(10, 9, "w"), px(11, 8, "w"),
  shade([22, 6, 10, 22]),
)

sprite("sala_fonte", O,
  // água que sobe (cura) e brilho
  line(16, 3, 16, 12, "d", 3), line(15, 3, 15, 12, "e"),
  circ(16, 3, 2, "e"), px(16, 2, "w"),
  px(11, 6, "e"), px(21, 8, "d"), px(10, 10, "d"), px(22, 4, "e"),
  // bacia de pedra com musgo
  ellipse(16, 16, 13, 4, "t"), ellipse(16, 16, 11, 3, "c"), ellipse(16, 16, 9, 2, "d"), hline(10, 15, 6, "e"),
  poly([4, 17, 28, 17, 24, 25, 8, 25], "S"), poly([4, 17, 16, 17, 16, 25, 8, 25], "t"),
  rect(13, 25, 6, 3, "S"), rect(9, 28, 14, 3, "s"), rect(9, 28, 7, 1, "S"),
  hline(6, 18, 20, "T"),
  px(7, 20, "b"), px(8, 21, "c"), px(23, 20, "b"), px(10, 29, "b"), px(20, 29, "c"),
)

sprite("sala_altar", O,
  // semente de luz flutuando
  circ(16, 7, 4, "u"), circ(15, 6, 2, "U"), px(14, 5, "w"),
  px(10, 4, "U"), px(22, 6, "u"), px(11, 11, "u"), px(21, 2, "U"),
  // altar de pedra
  rect(5, 14, 22, 4, "T"), rect(5, 14, 22, 1, "w"), rect(5, 17, 22, 1, "t"),
  rect(8, 18, 16, 10, "t"), rect(8, 18, 8, 10, "T"), rect(20, 18, 4, 10, "S"),
  rect(6, 28, 20, 3, "S"), rect(6, 28, 10, 1, "t"),
  // runa
  vline(16, 20, 6, "u"), line(13, 21, 16, 23, "u"), line(19, 21, 16, 23, "u"), px(16, 20, "U"),
  // raízes abraçando
  line(4, 30, 8, 22, "3", 2), line(8, 22, 7, 15, "3"), line(28, 30, 24, 24, "2", 2), line(24, 24, 26, 16, "2"),
  px(4, 29, "4"), px(7, 21, "4"),
)

sprite("sala_mercador", O,
  // saco de couro
  poly([9, 13, 23, 13, 28, 22, 26, 29, 6, 29, 4, 22], "3"),
  poly([9, 13, 16, 13, 16, 29, 6, 29, 4, 22], "4"),
  poly([22, 16, 28, 22, 26, 29, 20, 29], "2"),
  rect(11, 9, 10, 5, "3"), rect(11, 9, 5, 5, "4"),
  hline(10, 13, 12, "O"), hline(10, 14, 12, "o"),       // cordão
  line(20, 13, 25, 9, "O"), px(25, 9, "u"),
  // gotas de resina (a moeda do Labirinto)
  circ(11, 5, 2, "u"), px(10, 4, "U"),
  circ(18, 4, 2, "O"), px(17, 3, "u"),
  circ(16, 22, 3, "u"), circ(15, 21, 1, "U"), px(15, 20, "w"),
  hline(8, 26, 4, "5"),
)

sprite("sala_chefe", O,
  // coroa de raízes com olho em brasa
  poly([4, 27, 4, 12, 9, 18, 12, 6, 16, 15, 20, 6, 23, 18, 28, 12, 28, 27], "3"),
  poly([4, 27, 4, 12, 9, 18, 12, 6, 16, 15, 16, 27], "4"),
  line(4, 12, 4, 27, "5"), line(12, 6, 12, 14, "5"),
  rect(4, 23, 24, 5, "2"), rect(4, 23, 24, 1, "4"), rect(4, 27, 24, 1, "1"),
  // gemas
  ellipse(16, 20, 3, 3, "q"), ellipse(16, 20, 2, 2, "R"), px(16, 20, "Y"), px(15, 19, "f"),
  circ(8, 22, 1, "c"), circ(24, 22, 1, "c"), px(8, 21, "e"), px(24, 21, "d"),
  // musgo
  px(5, 24, "c"), px(10, 25, "b"), px(21, 24, "c"), px(26, 25, "b"),
  px(12, 5, "d"), px(20, 5, "c"), px(4, 11, "d"), px(28, 11, "c"),
)

// ---------------------------------------------------------------------------------------------------------------- itens

sprite("item_fragmento-de-raizes", O,
  // pedaço de raiz retorcida, pontas quebradas
  line(5, 25, 26, 7, "3", 6),
  line(5, 23, 25, 6, "4", 2),
  line(7, 22, 24, 7, "5"),
  line(8, 28, 27, 11, "2", 2),
  line(14, 18, 10, 9, "3", 3), line(13, 17, 9, 9, "4"),      // galho
  line(18, 16, 24, 22, "2", 2),
  poly([2, 24, 6, 20, 8, 28, 4, 29], "4"), px(3, 25, "5"), px(5, 27, "2"),   // ponta quebrada
  poly([26, 3, 30, 7, 28, 12, 24, 6], "4"), px(27, 5, "5"),
  // musgo
  px(12, 18, "c"), px(13, 17, "d"), px(19, 13, "c"), px(20, 12, "b"), px(9, 22, "b"),
)

sprite("item_nucleo-de-raizes", O,
  // núcleo verde vivo
  circ(16, 16, 9, "c"), circ(15, 15, 7, "d"), circ(14, 13, 4, "e"), px(12, 11, "w"), px(13, 11, "w"),
  clip((x, y) => x + y > 34, circ(16, 16, 9, "b"), circ(15, 15, 7, "c")),
  // raízes envolvendo
  line(3, 8, 10, 12, "3", 2), line(10, 12, 18, 25, "3", 2), line(18, 25, 28, 28, "3", 2),
  line(29, 6, 22, 11, "2", 2), line(22, 11, 11, 23, "2", 2), line(11, 23, 4, 29, "2", 2),
  line(3, 7, 10, 11, "4"), line(10, 11, 17, 23, "4"),
  line(16, 4, 16, 9, "3", 2), px(15, 4, "4"),
  glow("e", { r: 3, strength: 0.4 }),
)

sprite("item_seiva-abissal", O,
  // frasco com seiva roxa que brilha
  rect(13, 2, 6, 4, "4"), rect(13, 2, 3, 4, "5"),          // rolha
  rect(12, 6, 8, 5, "T"), rect(13, 6, 2, 5, "w"),          // gargalo
  circ(16, 20, 10, "t"),
  circ(16, 21, 9, "V"), circ(16, 22, 8, "x"), circ(14, 20, 4, "X"),
  rect(7, 13, 18, 4, "t"), rect(8, 15, 16, 3, "V"),
  ellipse(16, 15, 7, 1, "x"),                             // superfície
  px(11, 18, "w"), px(10, 20, "w"), px(11, 19, "X"),       // reflexo
  px(19, 24, "X"), px(15, 26, "X"), px(21, 21, "X"),       // bolhas
  clip((x, y) => x > 19, circ(16, 21, 9, "v"), circ(16, 22, 8, "V")),
  px(21, 21, "X"), px(19, 24, "X"),
)

sprite("item_amago-da-arvore-morta", O,
  // coração de madeira carbonizada com veios de brasa
  poly([16, 29, 4, 17, 4, 9, 9, 4, 14, 6, 16, 9, 18, 6, 23, 4, 28, 9, 28, 17], "1"),
  poly([16, 29, 4, 17, 4, 9, 9, 4, 14, 6, 16, 9, 16, 29], "2"),
  line(6, 9, 10, 6, "3"), px(7, 8, "3"),
  // veios
  line(16, 10, 16, 26, "R"), line(16, 14, 10, 10, "R"), line(16, 18, 23, 11, "R"), line(16, 21, 8, 16, "r"), line(16, 23, 22, 19, "r"),
  px(16, 16, "Y"), px(16, 17, "f"), px(15, 16, "f"), px(17, 15, "f"), px(12, 12, "f"), px(21, 13, "f"),
  // raízes mortas saindo
  line(4, 12, 1, 6, "1"), line(28, 12, 31, 6, "1"), line(16, 29, 14, 31, "1"),
  glow("Yf", { r: 3, strength: 0.5 }),
)

// ---------------------------------------------------------------------------------------------------------------- bênçãos

sprite("bencao_casca-dupla", O,
  // escudo de casca em duas camadas
  poly([4, 4, 28, 4, 28, 16, 16, 30, 4, 16], "2"),
  poly([7, 7, 25, 7, 25, 16, 16, 26, 7, 16], "4"),
  poly([7, 7, 16, 7, 16, 26, 7, 16], "5"),
  // veios da casca
  vline(11, 9, 8, "3"), vline(16, 8, 15, "3"), vline(21, 9, 8, "3"), vline(13, 17, 4, "3"), vline(19, 17, 4, "3"),
  hline(4, 4, 24, "3"), line(4, 4, 4, 16, "3"),
  px(9, 9, "c"), px(23, 12, "c"), px(22, 13, "b"),
)

sprite("bencao_veu-de-musgo", O,
  // véu (capuz) de musgo que escorre
  poly([16, 2, 26, 9, 29, 22, 26, 30, 6, 30, 3, 22, 6, 9], "c"),
  poly([16, 2, 6, 9, 3, 22, 6, 30, 16, 30], "d"),
  ellipse(16, 17, 6, 8, "a"), ellipse(16, 18, 4, 6, "k"),
  px(14, 17, "e"), px(18, 17, "e"),                       // olhos
  line(9, 9, 15, 4, "e"),
  // fios que escorrem
  vline(7, 26, 5, "b"), vline(12, 27, 4, "b"), vline(21, 27, 4, "b"), vline(25, 25, 6, "b"),
  px(8, 13, "e"), px(24, 12, "b"), px(26, 18, "b"),
)

sprite("bencao_seiva-amarga", O,
  // gota de seiva âmbar com espinho
  poly([16, 2, 24, 16, 24, 22, 20, 28, 12, 28, 8, 22, 8, 16], "O"),
  poly([16, 2, 8, 16, 8, 22, 12, 28, 16, 28], "u"),
  ellipse(13, 18, 2, 4, "U"), px(12, 15, "w"), px(12, 16, "w"),
  poly([18, 22, 23, 20, 22, 26], "o"),
  // espinho atravessando
  line(2, 30, 13, 19, "3", 2), line(2, 29, 12, 19, "4"),
  line(22, 9, 29, 2, "3", 2), px(30, 1, "5"), px(29, 2, "4"),
)

sprite("bencao_raiz-faminta", O,
  // raiz-serpente retorcida com boca de presas e uma gota de vida
  line(2, 30, 7, 25, "3", 4), line(7, 25, 6, 19, "3", 4), line(6, 19, 10, 14, "3", 3),
  line(2, 28, 6, 24, "4"), line(5, 23, 5, 19, "4"), line(5, 18, 9, 14, "4"),
  px(4, 27, "2"), px(7, 21, "2"),
  ellipse(18, 12, 10, 7, "3"), ellipse(17, 11, 8, 5, "4"), hline(12, 7, 8, "5"),
  line(14, 5, 12, 1, "3"), line(20, 5, 23, 1, "3"), px(12, 1, "4"),         // raízes na cabeça
  poly([15, 13, 29, 9, 29, 19, 16, 16], "q"),                                 // boca aberta
  px(18, 13, "z"), px(21, 12, "z"), px(24, 11, "z"), px(27, 10, "z"),          // presas de cima
  px(19, 16, "z"), px(22, 17, "z"), px(25, 18, "z"), px(28, 18, "z"),          // de baixo
  px(14, 9, "Y"), px(13, 9, "f"),                                             // olho
  circ(25, 26, 3, "H"), poly([24, 23, 26, 23, 25, 20], "H"), px(24, 25, "w"),
  px(10, 16, "c"), px(8, 26, "b"),
)

sprite("bencao_broto-persistente", O,
  // broto que nasce da terra
  rect(4, 25, 24, 6, "2"), rect(4, 25, 24, 1, "3"), px(8, 27, "1"), px(19, 28, "1"), px(24, 26, "3"),
  line(16, 25, 16, 10, "c", 2), line(15, 24, 15, 11, "d"),
  poly([16, 14, 5, 8, 7, 4, 13, 6], "c"), poly([16, 14, 7, 4, 9, 6], "d"), line(6, 6, 15, 13, "e"),
  poly([16, 11, 27, 5, 26, 10, 20, 13], "b"), poly([16, 11, 27, 5, 22, 9], "c"),
  px(16, 8, "e"), px(16, 9, "d"),
  px(10, 17, "e"), px(23, 18, "d"), px(25, 14, "e"), px(7, 13, "d"),   // brilhos de cura
)

sprite("bencao_espinho-vivo", O,
  // anel de espinhos (devolve o dano)
  ring(16, 16, 10, "3"), ring(16, 16, 9, "4"), ring(16, 16, 8, "3"),
  poly([15, 2, 17, 2, 16, -1], "5"), poly([15, 6, 17, 6, 16, 0], "4"),
  poly([26, 15, 26, 17, 32, 16], "4"),
  poly([15, 26, 17, 26, 16, 32], "3"),
  poly([6, 15, 6, 17, 0, 16], "4"),
  poly([23, 7, 25, 9, 29, 3], "4"), poly([7, 23, 9, 25, 3, 29], "3"),
  poly([25, 23, 23, 25, 29, 29], "3"), poly([9, 7, 7, 9, 3, 3], "5"),
  // gota de sangue no meio
  circ(16, 17, 3, "H"), poly([15, 14, 17, 14, 16, 11], "H"), px(15, 16, "w"),
  px(12, 8, "c"), px(22, 23, "b"),
)

sprite("bencao_olho-do-galho", O,
  // olho dourado num nó de madeira
  ellipse(16, 16, 14, 10, "2"), ellipse(15, 15, 13, 9, "3"),
  ellipse(16, 16, 10, 6, "1"),
  ellipse(16, 16, 9, 5, "z"), ellipse(16, 16, 5, 5, "u"), ellipse(16, 16, 3, 4, "O"),
  rect(15, 13, 2, 7, "k"), px(14, 14, "w"), px(13, 14, "U"),
  line(3, 12, 8, 8, "4"), line(24, 24, 29, 20, "2"),
  line(2, 18, 0, 22, "3"), line(30, 14, 31, 10, "3"),
  px(9, 9, "c"), px(23, 23, "b"),
)

sprite("bencao_garra-de-raiz", O,
  // três garras de raiz saindo do chão
  rect(3, 26, 26, 5, "2"), rect(3, 26, 26, 1, "3"),
  poly([5, 27, 9, 27, 9, 14, 5, 4, 7, 14], "3"), line(6, 24, 6, 13, "4"), line(6, 13, 5, 5, "5"),
  poly([13, 27, 19, 27, 18, 10, 16, 1, 14, 10], "4"), line(15, 25, 15, 9, "5"), px(16, 2, "5"),
  poly([23, 27, 27, 27, 25, 14, 27, 4, 22, 14], "3"), line(24, 24, 24, 14, "4"), line(24, 14, 26, 6, "4"),
  shade([18, 0, 14, 27], 1, 0.5),
  px(7, 22, "c"), px(17, 18, "b"), px(25, 20, "c"),
)

sheet("labirinto", ["sala_*", "item_*", "bencao_*"], { pad: 2 })
