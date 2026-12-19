// Ícones PROVISÓRIOS da Escada do Crescimento (19/12/2026), feitos pelo Claude por código, para o Yuri trocar pela final.
// Gerar: node .claude/skills/pxl-pixel-art/bin/pxl.js build scripts/arte/escada.px.js --out /tmp/arte-escada
// Instalar: python3 scripts/arte/instalar-escada.py /tmp/arte-escada  (vira src/assets/images/eventos/escada-*.webp)
// 12 ícones de 24x24 (26x26 com o contorno), luz de cima à esquerda:
//   caminhos: cacada (pata), nivel (estrela), torre, invertida, labirinto (folha), dragoes (chama), sangrenta (gota), guerreiro (espadas), equipe (dois heróis)
//   estados:  atingido (visto), bloqueado (cadeado), resgatado (taça)

pal({
  k: "#120a1c",
  // bronze/madeira
  1: "#2a1810", 2: "#4a2c1a", 3: "#6e4526", 4: "#9a6a3a", 5: "#c99a5e",
  // musgo
  a: "#16301a", b: "#2c5a2a", c: "#4f8a3a", d: "#8cc45a", e: "#d6f59a",
  // brasa
  q: "#4a0d10", r: "#8a1a14", R: "#d4401c", f: "#ff8a2a", Y: "#ffd66a",
  // pedra
  s: "#2b2a33", S: "#4a4856", t: "#75728a", T: "#aaa6be",
  // ouro
  o: "#7a4a1c", O: "#c98a2b", u: "#f0b93c", U: "#ffe58a",
  // roxo
  v: "#2a0f3a", V: "#5a1f6e", x: "#9a3ab0", X: "#d88aff",
  // aço
  m: "#3a3d4a", M: "#6b7086", n: "#a9aec2", N: "#e6e9f2",
  // sangue
  h: "#9c1c30", H: "#e03c48", w: "#ffffff",
  // azul
  g: "#1c2f5a", G: "#2f5aa8", j: "#5a8fe0", J: "#a8ccff",
})
ramps("k12345", "kabcde", "kqrRfY", "ksStT", "koOuU", "kvVxX", "kmMnN", "khH", "kgGjJ")

const O = { w: 24, h: 24, outline: "k" }

// cacada: pata de fera
sprite("escada_cacada", O,
  ellipse(12, 16, 6, 5, "4"), ellipse(11, 15, 5, 4, "5"), hline(8, 13, 14, "U"),
  ellipse(5, 10, 2, 3, "4"), ellipse(10, 6, 2, 3, "4"), ellipse(15, 6, 2, 3, "3"), ellipse(20, 10, 2, 3, "3"),
  px(4, 9, "5"), px(9, 5, "5"), px(14, 5, "4"), px(19, 9, "4"),
  shade([13, 10, 10, 12]),
)

// nivel: estrela de cinco pontas
sprite("escada_nivel", O,
  poly([12, 1, 15, 8, 23, 9, 17, 14, 19, 22, 12, 18, 5, 22, 7, 14, 1, 9, 9, 8], "u"),
  poly([12, 1, 9, 8, 1, 9, 7, 14, 5, 22, 12, 18], "U"),
  poly([12, 6, 14, 10, 18, 10, 15, 13, 16, 17, 12, 15, 8, 17, 9, 13, 6, 10, 10, 10], "O"),
  shade([13, 12, 10, 12]),
)

// torre: ameias, corpo de pedra, porta e janela
sprite("_torre", O,
  rect(5, 3, 3, 3, "T"), rect(10, 3, 4, 3, "T"), rect(16, 3, 3, 3, "T"),
  rect(5, 6, 14, 3, "t"), rect(7, 9, 10, 12, "t"),
  rect(7, 9, 4, 12, "T"), rect(15, 9, 2, 12, "S"),
  rect(5, 20, 14, 3, "S"), rect(5, 20, 14, 1, "t"),
  rect(10, 16, 4, 5, "s"), circ(12, 16, 2, "s"), rect(10, 16, 4, 1, "s"),
  rect(11, 11, 2, 3, "s"), px(11, 11, "S"),
  hline(8, 15, 8, "S"),
)
sprite("escada_torre", O, stamp("_torre", 0, 0))
sprite("escada_invertida", O, stamp("_torre", 0, 0, { flip: "y" }), recolor({ t: "x", T: "X", S: "V", s: "v" }))

// labirinto: folha
sprite("escada_labirinto", O,
  poly([3, 20, 4, 10, 10, 3, 20, 2, 21, 12, 15, 19, 8, 21], "c"),
  poly([3, 20, 4, 10, 10, 3, 14, 3, 9, 10, 8, 21], "d"),
  poly([14, 3, 20, 2, 21, 12, 15, 19, 14, 11], "b"),
  line(3, 21, 18, 6, "a"), line(7, 15, 12, 15, "b"), line(10, 11, 14, 11, "b"),
  px(5, 12, "e"), px(7, 8, "e"), px(10, 5, "e"),
)

// dragoes: chama
sprite("escada_dragoes", O,
  poly([12, 1, 16, 7, 20, 11, 20, 17, 16, 22, 8, 22, 4, 17, 4, 12, 8, 8, 9, 13, 11, 9], "R"),
  poly([12, 8, 15, 12, 17, 15, 16, 19, 12, 21, 8, 19, 7, 15, 10, 13, 11, 10], "f"),
  poly([12, 13, 14, 16, 13, 19, 11, 19, 10, 16], "Y"),
  px(11, 3, "f"), px(9, 9, "f"),
  shade([14, 8, 8, 14]),
)

// sangrenta: gota
sprite("escada_sangrenta", O,
  poly([12, 1, 18, 11, 19, 16, 16, 21, 12, 22, 8, 21, 5, 16, 6, 11], "H"),
  poly([12, 1, 6, 11, 5, 16, 8, 21, 12, 22, 10, 14], "h"),
  poly([8, 12, 10, 8, 10, 12, 9, 15], "w"),
  shade([14, 12, 8, 10]),
)

// guerreiro: duas espadas cruzadas
sprite("_espada24", { w: 24, h: 24 },
  line(5, 17, 19, 3, "n", 2), line(5, 16, 18, 3, "N"),
  line(5, 20, 8, 17, "O", 2), line(3, 17, 7, 21, "u", 2),
  px(2, 21, "O"), px(3, 20, "u"),
)
sprite("escada_guerreiro", O, stamp("_espada24", 0, 0), stamp("_espada24", 0, 0, { flip: "x" }))

// equipe: dois heróis lado a lado
sprite("_heroi", { w: 12, h: 18 },
  circ(6, 4, 3, "5"), circ(5, 3, 2, "U"),
  poly([1, 17, 2, 9, 5, 8, 7, 8, 10, 9, 11, 17], "G"), poly([1, 17, 2, 9, 5, 8, 6, 17], "j"),
  rect(5, 8, 2, 4, "J"),
)
sprite("escada_equipe", O, stamp("_heroi", 1, 5), stamp("_heroi", 11, 5), shade([14, 8, 10, 14]))

// estados
sprite("escada_atingido", O,
  poly([2, 13, 6, 9, 10, 14, 18, 4, 22, 8, 10, 21], "c"),
  poly([2, 13, 6, 9, 10, 14, 10, 21], "d"),
  poly([18, 4, 22, 8, 10, 21, 10, 14], "b"),
  px(6, 11, "e"), px(7, 12, "e"),
)
sprite("escada_bloqueado", O,
  rect(7, 3, 10, 10, "t"), rect(10, 6, 4, 7, "k"), rect(8, 4, 2, 9, "T"),
  rect(4, 11, 16, 11, "O"), rect(4, 11, 16, 3, "u"), rect(4, 11, 4, 11, "U"), rect(17, 11, 3, 11, "o"),
  circ(12, 16, 2, "o"), rect(11, 17, 2, 4, "o"), px(11, 15, "O"),
)
sprite("escada_resgatado", O,
  poly([5, 2, 19, 2, 18, 11, 14, 15, 10, 15, 6, 11], "u"),
  poly([5, 2, 12, 2, 11, 15, 10, 15, 6, 11], "U"),
  poly([12, 2, 19, 2, 18, 11, 14, 15, 12, 15], "O"),
  ring(5, 6, 3, "O"), ring(19, 6, 3, "O"),
  rect(11, 15, 2, 4, "O"), rect(7, 19, 10, 3, "o"), rect(7, 19, 10, 1, "u"),
  px(8, 4, "w"), px(8, 5, "U"),
)
