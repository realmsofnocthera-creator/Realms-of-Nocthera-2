// Arte PROVISÓRIA das Runas de Habilidade (06/12/2026), feita pelo Claude por código, para o Yuri trocar pela final.
// Gerar: node .claude/skills/pxl-pixel-art/bin/pxl.js build scripts/arte/runas.px.js --out /tmp/arte-runas
// Instalar: python3 scripts/arte/instalar-runas.py /tmp/arte-runas  (vira public/images/runas/*.webp)
// Uma pedra de runa neutra por habilidade (a cor da raridade vem de uma moldura em CSS): básico = golpe, especial = estrela, ultimate = chama.
// O ícone do menu é a pedra com a marca da runa. Luz de cima à esquerda.

pal({
  k: "#0c0a14",
  s: "#171a2b", S: "#232844", d: "#2f3660",
  m: "#4a4f66", M: "#8a90ae", n: "#c4c9de", N: "#f2f4ff",
  a: "#2a6f86", A: "#6fe3ee", B: "#bfe3ff",
  r: "#8a1a24", R: "#d8453a", f: "#ff9a3a", Y: "#ffe07a",
  p: "#4a1f6e", P: "#a05ad8", V: "#e0b8ff",
})
ramps("kmMnN", "ksSd", "kaAB", "krRfY", "kpPV")

// A pedra: tábua com os cantos cortados, borda clara em cima e à esquerda, miolo escuro.
const pedra = (miolo) => [
  poly([5, 1, 23, 1, 27, 5, 27, 23, 23, 27, 5, 27, 1, 23, 1, 5], "M"),
  poly([6, 3, 22, 3, 25, 6, 25, 22, 22, 25, 6, 25, 3, 22, 3, 6], miolo),
  hline(5, 2, 17, "n"), vline(2, 5, 17, "n"), px(3, 3, "N"),
  hline(6, 25, 16, "m"), vline(25, 7, 16, "m"),
]

sprite("runa_basico", { w: 28, h: 28, outline: "k" },
  ...pedra("s"),
  line(8, 20, 20, 8, "A", 3), line(8, 19, 19, 8, "B"), px(21, 7, "N"), px(7, 21, "a"), px(8, 21, "a"),
)

sprite("runa_especial", { w: 28, h: 28, outline: "k" },
  ...pedra("s"),
  poly([14, 6, 16, 12, 22, 14, 16, 16, 14, 22, 12, 16, 6, 14, 12, 12], "Y"),
  poly([14, 8, 15, 12, 20, 14, 15, 15, 14, 20, 13, 15, 8, 14, 13, 12], "f"), px(14, 13, "N"), px(14, 14, "N"),
)

sprite("runa_ultimate", { w: 28, h: 28, outline: "k" },
  ...pedra("s"),
  poly([14, 5, 19, 12, 21, 18, 18, 22, 10, 22, 7, 18, 8, 12, 12, 14], "R"),
  poly([14, 10, 17, 15, 17, 19, 14, 21, 11, 19, 11, 15], "f"), poly([14, 15, 15, 18, 14, 20, 13, 18], "Y"),
)

sprite("runa_menu", { w: 28, h: 28, outline: "k" },
  ...pedra("p"),
  line(14, 6, 14, 22, "V", 2), line(14, 10, 20, 7, "P", 2), line(14, 15, 20, 12, "P", 2), line(8, 19, 14, 22, "P", 2),
  px(13, 6, "N"),
)
