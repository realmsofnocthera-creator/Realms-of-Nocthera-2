// Arte provisória dos bônus de conjunto Divino (01/12/2026): as marcas de peça (cheia e vazia) e o emblema do conjunto, no branco-pérola (#FFF4D6) da raridade Divino.
// Gerar: node .claude/skills/pxl-pixel-art/bin/pxl.js build scripts/arte/conjunto.px.js --out /tmp/arte
pal({
  k: "#1b1408", o: "#8a6a2e", h: "#d9b55a", y: "#f3d98a", P: "#FFF4D6", w: "#ffffff", s: "#d8cdb0", t: "#a99d80",
  d: "#2a3550", e: "#3d4b6b", n: "#16203a",
})
ramps("kohyPw")

// Marca de peça equipada: um losango de pérola com borda dourada, 16x16
sprite("marca_cheia", { w: 16, h: 16, selout: "k" },
  poly([8, 0, 15, 8, 8, 15, 1, 8], "h"),
  poly([8, 2, 13, 8, 8, 13, 3, 8], "s"),
  poly([8, 3, 12, 8, 8, 12, 4, 8], "P"),
  poly([7, 4, 7, 8, 5, 8], "w"),
  px(10, 9, "w"))

// Marca de peça que falta: o mesmo losango vazio, escuro e sem brilho (o estado também se lê pela forma, não só pela cor)
sprite("marca_vazia", { w: 16, h: 16, selout: "n" },
  poly([8, 0, 15, 8, 8, 15, 1, 8], "e"),
  poly([8, 2, 13, 8, 8, 13, 3, 8], "n"),
  poly([8, 3, 12, 8, 8, 12, 4, 8], "d"))

// Emblema do conjunto: um anel dourado com seis pérolas (as seis peças) em volta de uma estrela de quatro pontas, 32x32
sprite("emblema_conjunto", { w: 32, h: 32, selout: "k" },
  ring(16, 16, 13, "h"),
  ring(16, 16, 12, "y"),
  circ(16, 16, 10, "n"),
  poly([16, 6, 18, 14, 26, 16, 18, 18, 16, 26, 14, 18, 6, 16, 14, 14], "P"),
  poly([16, 9, 17, 14, 16, 16, 15, 14], "w"),
  circ(16, 3, 2, "P"), circ(27, 9, 2, "P"), circ(27, 22, 2, "P"), circ(16, 29, 2, "P"), circ(5, 22, 2, "P"), circ(5, 9, 2, "P"))
