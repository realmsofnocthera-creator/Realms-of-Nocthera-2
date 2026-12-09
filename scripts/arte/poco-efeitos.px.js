// Arte PROVISÓRIA dos 24 efeitos de Runa (07/12/2026), feita pelo Claude por código, para o Yuri trocar pela final.
// Gerar: node .claude/skills/pxl-pixel-art/bin/pxl.js build scripts/arte/poco-efeitos.px.js --out /tmp/arte-poco-efeitos
// Instalar: python3 scripts/arte/instalar-poco.py /tmp/arte-poco /tmp/arte-poco-efeitos
// 16x16, luz de cima à esquerda. Ataque Básico: azul-gelo e prata. Especial: estrela dourada. Ultimate: chama vermelha.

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

const estrela = (extra = []) => [poly([8, 1, 10, 6, 15, 8, 10, 10, 8, 15, 6, 10, 1, 8, 6, 6], "y"), poly([8, 3, 9, 7, 13, 8, 9, 9, 8, 13, 7, 9, 3, 8, 7, 7], "f"), px(8, 7, "w"), px(8, 8, "w"), ...extra]
const chama = (extra = []) => [poly([8, 1, 12, 6, 13, 10, 11, 14, 5, 14, 3, 10, 5, 6, 7, 8], "R"), poly([8, 6, 10, 9, 10, 12, 8, 14, 6, 12, 6, 9], "f"), px(8, 11, "y"), ...extra]
const ef = (id, ...itens) => sprite("efeito_" + id, { w: 16, h: 16, outline: "k" }, ...itens)

ef("sede", poly([8, 2, 12, 9, 12, 12, 10, 14, 6, 14, 4, 12, 4, 9], "R"), poly([8, 2, 4, 9, 4, 12, 6, 14, 8, 14], "f"), px(6, 9, "w"), px(6, 10, "w"))
ef("impeto", poly([8, 2, 14, 8, 11, 8, 8, 5, 5, 8, 2, 8], "A"), poly([8, 7, 14, 13, 11, 13, 8, 10, 5, 13, 2, 13], "a"), px(8, 3, "w"))
ef("perfurante", line(2, 13, 11, 4, "n", 2), poly([11, 1, 15, 1, 15, 5, 12, 5], "w"), px(14, 2, "A"), line(2, 12, 6, 8, "m"), px(2, 14, "M"))
ef("elemental", circ(8, 8, 6, "s"), poly([8, 2, 14, 8, 8, 8], "f"), poly([14, 8, 8, 14, 8, 8], "A"), poly([8, 14, 2, 8, 8, 8], "G"), poly([2, 8, 8, 2, 8, 8], "P"), circ(8, 8, 1, "w"))
ef("contagio", circ(8, 8, 5, "g"), circ(8, 8, 4, "G"), px(6, 7, "k"), px(10, 7, "k"), px(7, 11, "k"), px(9, 11, "k"), hline(7, 10, 3, "k"), px(5, 5, "h"), px(2, 3, "G"), px(13, 3, "G"), px(13, 13, "g"))
ef("escudo", poly([3, 2, 13, 2, 13, 8, 8, 14, 3, 8], "b"), poly([3, 2, 8, 2, 8, 14, 3, 8], "A"), px(5, 4, "w"), px(6, 4, "w"), hline(8, 3, 4, "B"))
ef("executor", poly([3, 1, 13, 1, 13, 4, 9, 8, 9, 12, 7, 12, 7, 8, 3, 4], "n"), poly([3, 1, 8, 1, 7, 8, 3, 4], "w"), rect(6, 11, 4, 3, "O"), px(5, 14, "R"), px(10, 14, "R"))
ef("ritmo", poly([2, 9, 7, 3, 7, 7, 14, 7, 14, 11, 7, 11, 7, 14], "A"), poly([2, 9, 7, 3, 7, 7, 7, 11, 7, 14], "B"), px(4, 8, "w"))
ef("curto-e", ...estrela(), poly([10, 11, 15, 11, 12, 15], "R"))
ef("longo-e", ...estrela(), rect(10, 13, 6, 2, "G"), rect(12, 11, 2, 6, "G"))
ef("eco", poly([7, 3, 9, 7, 13, 8, 9, 9, 7, 13, 5, 9, 1, 8, 5, 7], "y"), px(7, 8, "w"), ring(8, 8, 5, "f"), ring(8, 8, 7, "O"))
ef("corte", poly([13, 1, 15, 3, 5, 13, 3, 13, 3, 11], "n"), poly([13, 1, 15, 3, 14, 4, 12, 2], "w"), poly([9, 1, 11, 3, 3, 11, 2, 10], "m"), poly([8, 11, 10, 11, 9, 14, 7, 14], "R"), px(9, 12, "f"), px(12, 12, "R"), px(13, 14, "R"))
ef("barreira", poly([3, 2, 13, 2, 13, 8, 8, 14, 3, 8], "o"), poly([3, 2, 8, 2, 8, 14, 3, 8], "O"), poly([8, 4, 9, 7, 12, 8, 9, 9, 8, 12, 7, 9, 4, 8, 7, 7], "y"))
ef("purga", ...estrela(), rect(2, 12, 5, 2, "h"), px(3, 11, "G"), px(14, 3, "A"), px(13, 2, "B"))
ef("fenda", poly([8, 1, 11, 6, 9, 8, 12, 14, 8, 10, 6, 15, 7, 9, 4, 6], "y"), poly([8, 1, 7, 6, 8, 8, 6, 15, 7, 9, 5, 6], "w"), px(2, 2, "f"), px(14, 14, "f"))
ef("reverb", circ(8, 8, 3, "y"), circ(8, 8, 1, "w"), ring(8, 8, 6, "f"), px(14, 5, "A"), px(14, 6, "A"), px(13, 5, "A"), px(13, 4, "A"))
ef("curto-u", ...chama(), poly([10, 11, 15, 11, 12, 15], "A"))
ef("longo-u", ...chama(), rect(10, 13, 6, 2, "G"), rect(12, 11, 2, 6, "G"))
ef("renasc", poly([8, 14, 2, 8, 2, 5, 4, 3, 8, 6, 12, 3, 14, 5, 14, 8], "R"), poly([8, 14, 2, 8, 2, 5, 4, 3, 8, 6], "f"), poly([8, 1, 10, 4, 6, 4], "y"), px(8, 8, "w"))
ef("quebra", poly([2, 2, 8, 2, 7, 6, 9, 9, 6, 14, 2, 8], "b"), poly([14, 2, 9, 2, 10, 6, 12, 8, 9, 14, 14, 8], "A"), line(8, 1, 7, 15, "k"), px(8, 8, "y"), px(7, 8, "y"))
ef("grito", poly([2, 5, 6, 5, 11, 2, 11, 14, 6, 11, 2, 11], "n"), poly([2, 5, 6, 5, 6, 11, 2, 11], "m"), ring(12, 8, 3, "R"), ring(12, 8, 5, "f"))
ef("vontade", poly([8, 14, 3, 9, 3, 6, 5, 4, 8, 7, 11, 4, 13, 6, 13, 9], "r"), poly([8, 1, 11, 6, 12, 9, 10, 13, 6, 13, 4, 9, 5, 6, 7, 8], "R"), poly([8, 6, 9, 9, 8, 12, 7, 9], "y"))
ef("aniquilar", poly([8, 0, 10, 5, 15, 3, 12, 7, 16, 9, 11, 10, 12, 15, 8, 12, 4, 15, 5, 10, 0, 9, 4, 7, 1, 3, 6, 5], "R"), poly([8, 3, 9, 6, 12, 5, 10, 8, 12, 10, 9, 10, 8, 12, 7, 10, 4, 10, 6, 8, 4, 5, 7, 6], "f"), circ(8, 8, 2, "y"), px(8, 8, "w"))
ef("tempestade", ellipse(8, 5, 6, 3, "M"), ellipse(7, 4, 4, 2, "m"), poly([9, 7, 6, 11, 8, 11, 6, 15, 11, 10, 9, 10, 11, 7], "y"), px(7, 4, "n"), px(7, 11, "w"))
