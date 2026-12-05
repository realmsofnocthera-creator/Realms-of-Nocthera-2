// Arte PROVISÓRIA da Árvore dos Caminhos (05/12/2026), feita pelo Claude por código, para o Yuri trocar pela final.
// Gerar: node .claude/skills/pxl-pixel-art/bin/pxl.js build scripts/arte/arvore.px.js --out /tmp/arte-arvore
// Instalar: python3 scripts/arte/instalar-arvore.py /tmp/arte-arvore  (vira public/images/arvore/*.webp)
// Molduras dos nós (o miolo é escuro, o glifo vai por cima na tela): no_menor (círculo), no_notavel (hexágono), no_modificador (losango),
// no_escolha (placa com encaixe duplo), no_pedra (anel grande com raios). Glifos de 20x20 (g_*): o desenho do que o nó faz.
// Luz de cima à esquerda; os estados (fechado, disponível, aberto) são só filtro e brilho em CSS.

pal({
  k: "#0c0a14",
  s: "#171a2b", S: "#232844", d: "#2f3660",
  o: "#6b4a1c", O: "#b88a2e", u: "#e7c46a", U: "#fff0b8",
  a: "#2a6f86", A: "#6fe3ee", B: "#bfe3ff",
  r: "#8a1a24", R: "#d8453a", f: "#ff9a3a", Y: "#ffe07a",
  g: "#2f6b34", G: "#6bc27a", L: "#c9f5c0",
  m: "#4a4f66", M: "#8a90ae", n: "#c4c9de", N: "#f2f4ff",
  p: "#4a1f6e", P: "#a05ad8", V: "#e0b8ff",
  z: "#e8dcc0", Z: "#b8a888", w: "#ffffff",
})
ramps("koOuU", "ksSd", "kmMnN", "kaAB", "krRfY", "kgGL", "kpPV", "kZz")

// ---------------------------------------------------------------------------------------------------------------- molduras

sprite("no_menor", { w: 32, h: 32, outline: "k" },
  circ(16, 16, 15, "O"), circ(16, 16, 13, "o"), circ(16, 16, 12, "s"),
  clip([0, 0, 32, 14], ring(16, 16, 14, "u")),
  px(8, 7, "U"), px(9, 6, "U"), px(10, 5, "U"),
  circ(16, 16, 9, "S"), circ(16, 16, 8, "s"),
)

sprite("no_notavel", { w: 36, h: 36, outline: "k" },
  poly([18, 1, 33, 9, 33, 27, 18, 35, 3, 27, 3, 9], "O"),
  poly([18, 4, 30, 11, 30, 25, 18, 32, 6, 25, 6, 11], "o"),
  poly([18, 6, 28, 12, 28, 24, 18, 30, 8, 24, 8, 12], "s"),
  line(18, 1, 3, 9, "u"), line(3, 9, 3, 27, "u"), px(18, 1, "U"), px(17, 2, "U"), px(5, 10, "U"),
  poly([18, 9, 25, 13, 25, 23, 18, 27, 11, 23, 11, 13], "S"), poly([18, 10, 24, 14, 24, 22, 18, 26, 12, 22, 12, 14], "s"),
)

sprite("no_modificador", { w: 36, h: 36, outline: "k" },
  poly([18, 1, 35, 18, 18, 35, 1, 18], "A"), poly([18, 4, 32, 18, 18, 32, 4, 18], "a"),
  poly([18, 7, 29, 18, 18, 29, 7, 18], "s"),
  line(18, 1, 1, 18, "B"), px(18, 1, "w"), px(17, 2, "B"), px(2, 17, "B"),
  poly([18, 11, 25, 18, 18, 25, 11, 18], "S"), poly([18, 12, 24, 18, 18, 24, 12, 18], "s"),
)

sprite("no_escolha", { w: 36, h: 36, outline: "k" },
  rect(2, 2, 32, 32, "P"), rect(4, 4, 28, 28, "p"), rect(6, 6, 24, 24, "s"),
  line(3, 2, 33, 2, "V"), line(2, 3, 2, 33, "V"),
  px(2, 2, "k"), px(33, 2, "k"), px(2, 33, "k"), px(33, 33, "k"),
  rect(17, 6, 2, 24, "P"), px(17, 6, "V"),                       // a divisória das duas opções
  rect(8, 8, 8, 20, "S"), rect(20, 8, 8, 20, "S"), rect(9, 9, 6, 18, "s"), rect(21, 9, 6, 18, "s"),
)

sprite("no_pedra", { w: 48, h: 48, outline: "k" },
  // raios
  poly([24, 0, 27, 9, 21, 9], "U"), poly([24, 47, 27, 38, 21, 38], "O"),
  poly([0, 24, 9, 21, 9, 27], "u"), poly([47, 24, 38, 21, 38, 27], "O"),
  poly([7, 7, 14, 10, 10, 14], "u"), poly([40, 7, 37, 14, 33, 10], "u"),
  poly([7, 40, 10, 33, 14, 37], "O"), poly([40, 40, 33, 37, 37, 33], "O"),
  circ(24, 24, 18, "O"), circ(24, 24, 16, "o"), circ(24, 24, 15, "u"), circ(24, 24, 13, "o"), circ(24, 24, 12, "s"),
  clip([0, 0, 48, 22], ring(24, 24, 17, "U")),
  circ(24, 24, 9, "S"), circ(24, 24, 8, "s"),
)

// ---------------------------------------------------------------------------------------------------------------- glifos (20x20)

const G = { w: 20, h: 20, outline: "k" }

sprite("g_espada", G,
  line(4, 15, 15, 3, "n", 2), line(4, 14, 14, 3, "N"), px(16, 2, "N"),
  line(2, 11, 8, 17, "O", 2), line(2, 11, 7, 16, "u"),
  line(2, 18, 5, 15, "o", 2), px(1, 19, "O"),
)
sprite("g_escudo", G,
  poly([10, 1, 18, 4, 17, 12, 10, 19, 3, 12, 2, 4], "M"),
  poly([10, 3, 16, 5, 15, 11, 10, 17, 5, 11, 4, 5], "a"),
  poly([10, 3, 10, 17, 5, 11, 4, 5], "A"), line(10, 3, 10, 17, "B"), px(5, 6, "N"), px(5, 7, "N"),
)
sprite("g_coracao", G,
  circ(6, 7, 4, "R"), circ(14, 7, 4, "R"), poly([2, 9, 18, 9, 10, 18], "R"),
  px(5, 5, "Y"), px(6, 5, "Y"), px(4, 6, "f"), poly([10, 9, 18, 9, 10, 18], "r"),
)
sprite("g_raio", G,
  poly([12, 1, 4, 11, 9, 11, 7, 19, 16, 8, 10, 8], "Y"), poly([12, 1, 8, 8, 10, 8], "w"), poly([10, 8, 16, 8, 7, 19, 9, 11], "f"),
)
sprite("g_olho", G,
  poly([1, 10, 6, 5, 14, 5, 19, 10, 14, 15, 6, 15], "n"),
  circ(10, 10, 4, "A"), circ(10, 10, 2, "k"), px(8, 8, "w"), px(9, 8, "w"),
)
sprite("g_chama", G,
  poly([10, 1, 15, 8, 16, 14, 13, 18, 7, 18, 4, 14, 5, 8, 8, 10], "R"),
  poly([10, 6, 13, 11, 13, 15, 10, 17, 7, 15, 7, 11], "f"), poly([10, 11, 12, 14, 10, 16, 8, 14], "Y"),
)
sprite("g_moeda", G,
  circ(10, 10, 8, "O"), circ(10, 10, 6, "u"), circ(10, 10, 4, "O"), rect(9, 7, 2, 6, "U"),
  px(5, 5, "U"), px(6, 4, "U"),
)
sprite("g_gota", G,
  poly([10, 1, 16, 11, 16, 14, 13, 18, 7, 18, 4, 14, 4, 11], "G"),
  poly([10, 4, 14, 12, 13, 16, 10, 17, 7, 16], "g"), px(7, 11, "L"), px(7, 12, "L"), px(8, 14, "L"),
)
sprite("g_estrela", G,
  poly([10, 1, 12, 8, 19, 8, 13, 12, 15, 19, 10, 15, 5, 19, 7, 12, 1, 8, 8, 8], "u"),
  poly([10, 4, 11, 9, 16, 9, 12, 12, 13, 16, 10, 13, 7, 16, 8, 12, 4, 9, 9, 9], "U"),
)
sprite("g_cranio", G,
  circ(10, 9, 7, "z"), rect(6, 13, 8, 5, "z"), circ(7, 9, 2, "k"), circ(13, 9, 2, "k"), px(10, 12, "k"),
  px(7, 16, "k"), px(10, 16, "k"), px(13, 16, "k"), px(5, 5, "w"), px(6, 4, "w"),
)
sprite("g_runa", G,
  line(10, 2, 10, 18, "P", 2), line(10, 6, 16, 3, "P", 2), line(10, 11, 16, 8, "P", 2), line(10, 2, 10, 17, "V"),
  line(4, 14, 10, 18, "P", 2),
)
sprite("g_cadeia", G,
  ring(7, 7, 5, "M"), ring(7, 7, 4, "n"), ring(13, 13, 5, "M"), ring(13, 13, 4, "n"),
  line(9, 9, 11, 11, "N", 2),
)
