// Arte PROVISÓRIA do Poço sem Fundo e das Runas (07/12/2026), feita pelo Claude por código, para o Yuri trocar pela final.
// Gerar: node .claude/skills/pxl-pixel-art/bin/pxl.js build scripts/arte/poco.px.js --out /tmp/arte-poco
// Instalar: python3 scripts/arte/instalar-poco.py /tmp/arte-poco
// 12 cartas (24x24), 1 caixa de runa fechada e aberta (32x32), 24 efeitos de runa (16x16) e 7 molduras de raridade (32x32). Luz de cima à esquerda.

pal({
  k: "#0c0a14",
  w: "#ffffff", n: "#c4c9de", m: "#8a90ae", M: "#4a4f66", s: "#232844",
  r: "#8a1a24", R: "#d8453a", f: "#ff9a3a", y: "#ffe07a",
  a: "#2a6f86", A: "#6fe3ee", B: "#bfe3ff", b: "#2f5fb0",
  g: "#1c6a3a", G: "#4cc26a", h: "#b6f2a0",
  p: "#4a1f6e", P: "#a05ad8", V: "#e0b8ff",
  o: "#6a3f1c", O: "#b8772c", t: "#e8b25a",
})
ramps("kmMnw", "krRfy", "kaAB", "kgGh", "kpPV")

// ---------- as 12 cartas (24x24) ----------
sprite("carta_furia", { w: 24, h: 24, outline: "k" },
  poly([12, 2, 17, 8, 19, 14, 17, 20, 12, 22, 7, 20, 5, 14, 7, 9, 9, 12, 10, 6], "R"),
  poly([12, 8, 15, 13, 15, 18, 12, 21, 9, 18, 9, 14, 11, 12], "f"),
  poly([12, 13, 14, 16, 13, 19, 11, 19, 10, 16], "y"))

sprite("carta_olho-de-aguia", { w: 24, h: 24, outline: "k" },
  poly([2, 12, 8, 6, 16, 6, 22, 12, 16, 18, 8, 18], "n"),
  poly([4, 12, 9, 8, 15, 8, 20, 12, 15, 16, 9, 16], "w"),
  circ(12, 12, 4, "y"), circ(12, 12, 3, "O"), circ(12, 12, 1, "k"), px(11, 11, "w"),
  line(2, 12, 8, 6, "m"), line(22, 12, 16, 6, "m"))

sprite("carta_golpe-letal", { w: 24, h: 24, outline: "k" },
  poly([19, 2, 22, 2, 22, 5, 11, 16, 8, 13], "n"),
  poly([19, 2, 22, 5, 11, 16, 10, 15], "w"),
  line(6, 11, 13, 18, "O", 3), line(3, 20, 8, 15, "o", 2),
  poly([4, 3, 5, 6, 8, 7, 5, 8, 4, 11, 3, 8, 0, 7, 3, 6], "R"), px(4, 7, "y"))

sprite("carta_perfuracao", { w: 24, h: 24, outline: "k" },
  poly([13, 3, 21, 3, 21, 14, 17, 21, 13, 14], "M"),
  poly([13, 3, 17, 3, 17, 21, 13, 14], "m"),
  line(2, 12, 17, 12, "n", 2), poly([17, 9, 23, 12, 17, 15], "w"), line(2, 11, 8, 11, "w"),
  px(22, 12, "y"), px(20, 10, "f"), px(20, 14, "f"))

sprite("carta_vitalidade", { w: 24, h: 24, outline: "k" },
  poly([12, 21, 3, 12, 3, 7, 7, 4, 12, 8, 17, 4, 21, 7, 21, 12], "R"),
  poly([12, 21, 3, 12, 3, 7, 7, 4, 12, 8], "f"),
  poly([12, 20, 5, 12, 5, 8, 7, 6, 12, 10], "R"),
  rect(11, 9, 3, 8, "w"), rect(8, 12, 9, 3, "w"), rect(11, 12, 3, 3, "h"))

sprite("carta_couraca", { w: 24, h: 24, outline: "k" },
  poly([6, 3, 18, 3, 21, 8, 19, 12, 17, 21, 7, 21, 5, 12, 3, 8], "m"),
  poly([6, 3, 12, 3, 12, 21, 7, 21, 5, 12, 3, 8], "n"),
  poly([9, 3, 15, 3, 15, 7, 12, 9, 9, 7], "s"), line(12, 9, 12, 20, "M"), line(7, 13, 17, 13, "M"),
  px(6, 5, "w"), px(7, 6, "w"))

sprite("carta_sede", { w: 24, h: 24, outline: "k" },
  poly([12, 2, 18, 12, 19, 17, 15, 21, 9, 21, 5, 17, 6, 12], "R"),
  poly([12, 2, 6, 12, 5, 17, 9, 21, 12, 21], "f"),
  poly([12, 5, 8, 13, 8, 17, 10, 19, 12, 19], "R"),
  poly([9, 14, 11, 14, 10, 18], "w"), poly([13, 14, 15, 14, 14, 18], "w"), px(9, 11, "y"))

sprite("carta_escudo-vivo", { w: 24, h: 24, outline: "k" },
  poly([4, 4, 20, 4, 20, 13, 12, 22, 4, 13], "a"),
  poly([4, 4, 12, 4, 12, 22, 4, 13], "A"),
  poly([7, 7, 17, 7, 17, 12, 12, 18, 7, 12], "b"), poly([7, 7, 12, 7, 12, 18, 7, 12], "B"),
  px(6, 6, "w"), px(12, 3, "B"), px(2, 8, "A"), px(21, 8, "A"), px(12, 1, "B"))

sprite("carta_eco-elemental", { w: 24, h: 24, outline: "k" },
  ring(12, 12, 10, "A"), ring(12, 12, 7, "P"), circ(12, 12, 4, "f"), circ(12, 12, 2, "y"), px(11, 11, "w"),
  px(12, 2, "w"), px(2, 12, "w"), px(22, 12, "w"), px(12, 22, "w"))

sprite("carta_pressa", { w: 24, h: 24, outline: "k" },
  poly([13, 2, 5, 13, 11, 13, 9, 22, 19, 9, 13, 9, 16, 2], "y"),
  poly([13, 2, 5, 13, 11, 13, 10, 18, 12, 13, 9, 9], "w"),
  line(2, 7, 6, 7, "A"), line(1, 11, 4, 11, "A"), line(2, 17, 7, 17, "A"))

sprite("carta_folego", { w: 24, h: 24, outline: "k" },
  rect(4, 2, 16, 2, "O"), rect(4, 20, 16, 2, "O"),
  poly([6, 4, 18, 4, 18, 7, 13, 12, 18, 17, 18, 20, 6, 20, 6, 17, 11, 12, 6, 7], "B"),
  poly([8, 5, 16, 5, 12, 10], "y"), poly([9, 19, 15, 19, 12, 15], "y"),
  line(12, 12, 12, 15, "t"), px(7, 6, "w"))

sprite("carta_segunda-chance", { w: 24, h: 24, outline: "k" },
  ellipse(12, 3, 5, 2, "y"), ellipse(12, 3, 3, 1, "k"),
  poly([12, 21, 4, 13, 4, 10, 7, 7, 12, 11, 17, 7, 20, 10, 20, 13], "R"),
  poly([12, 21, 4, 13, 4, 10, 7, 7, 12, 11], "f"),
  rect(11, 10, 3, 8, "w"), rect(8, 12, 9, 3, "w"), rect(11, 12, 3, 3, "y"))

// ---------- a caixa de runa (32x32) ----------
const baseCaixa = [
  rect(3, 12, 26, 16, "o"), rect(3, 12, 26, 3, "O"), rect(3, 12, 3, 16, "O"),
  rect(3, 26, 26, 2, "k"),
  rect(14, 12, 4, 16, "m"), rect(14, 12, 2, 16, "n"),
  rect(3, 18, 26, 2, "M"), rect(3, 18, 26, 1, "m"),
]
sprite("caixa-runa", { w: 32, h: 32, outline: "k" },
  ...baseCaixa,
  poly([3, 12, 6, 5, 26, 5, 29, 12], "O"), poly([3, 12, 6, 5, 16, 5, 16, 12], "t"),
  rect(14, 5, 4, 7, "m"), rect(14, 5, 2, 7, "n"),
  rect(13, 16, 6, 6, "y"), rect(14, 17, 4, 4, "O"), px(15, 18, "k"), px(16, 18, "k"), rect(15, 19, 2, 1, "k"))

sprite("caixa-runa_aberta", { w: 32, h: 32, outline: "k" },
  poly([5, 12, 8, 3, 24, 3, 27, 12], "o"), poly([7, 11, 9, 5, 23, 5, 25, 11], "s"),
  poly([8, 12, 16, 4, 24, 12], "A"), poly([12, 12, 16, 7, 20, 12], "w"),
  px(10, 3, "B"), px(22, 2, "B"), px(16, 1, "w"), px(6, 6, "A"),
  rect(3, 12, 26, 16, "o"), rect(3, 12, 26, 3, "k"), rect(3, 12, 3, 16, "O"),
  rect(14, 12, 4, 16, "m"), rect(14, 12, 2, 16, "n"),
  rect(3, 18, 26, 2, "M"), rect(3, 26, 26, 2, "k"))

// ---------- as 7 molduras de raridade (32x32): um aro com cantos reforçados, miolo vazio ----------
const RARIDADES = {
  comum:     ["#2e2e36", "#5b5b66", "#8c8c98", "#bcbcc8", "#f0f0f6"],
  raro:      ["#0f3d1c", "#23762f", "#4cb857", "#8ee69a", "#e2ffe6"],
  muitoRaro: ["#10265a", "#1f4f9c", "#4b8de6", "#8ec2ff", "#e6f3ff"],
  epico:     ["#35155a", "#6a2a9c", "#a860e0", "#d8a2ff", "#f8e8ff"],
  lendario:  ["#5a3208", "#a8620f", "#eca02c", "#ffd06a", "#fff2c4"],
  mitico:    ["#5a0f1c", "#9c1c30", "#e03c48", "#ff8080", "#ffe2dc"],
  divino:    ["#7a6c58", "#c4b496", "#f2e6c8", "#fffaea", "#ffffff"],
}
for (const [nome, c] of Object.entries(RARIDADES)) {
  sprite("moldura_" + nome, { w: 32, h: 32 },
    rect(0, 0, 32, 32, "#" + "000000"), rect(1, 1, 30, 30, "_"), rect(0, 0, 32, 32, "_"),
    box(0, 0, 32, 32, c[0]), box(1, 1, 30, 30, c[2]), box(2, 2, 28, 28, c[1]),
    hline(1, 1, 30, c[3]), vline(1, 1, 30, c[3]),
    rect(0, 0, 5, 5, c[2]), rect(27, 0, 5, 5, c[2]), rect(0, 27, 5, 5, c[2]), rect(27, 27, 5, 5, c[2]),
    rect(1, 1, 3, 3, c[3]), rect(28, 1, 3, 3, c[1]), rect(1, 28, 3, 3, c[1]), rect(28, 28, 3, 3, c[0]),
    px(1, 1, c[4]), px(2, 1, c[4]), px(1, 2, c[4]))
}
