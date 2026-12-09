// Arte provisória da raridade Divino (01/12/2026): o item-base "Essência do Serafim Caído", em branco-pérola (#FFF4D6) com halo dourado.
// Gerar: node .claude/skills/pxl-pixel-art/bin/pxl.js build scripts/arte/divino.px.js --out /tmp/arte
pal({
  k: "#3b2a14", o: "#8a6a2e", h: "#d9b55a", y: "#f3d98a", P: "#FFF4D6", w: "#ffffff", s: "#d8cdb0", t: "#a99d80",
})

ramps("kohyPw")

// Essência: uma lágrima de luz (gota pontuda) em branco-pérola, com halo dourado e quatro brilhos, 32x32 (sobe 5x para 160x160)
sprite("essencia_divina", { w: 32, h: 32, selout: "k" },
  // halo: um anel dourado fino e raios curtos (sem disco cheio, para a gota brilhar sozinha)
  ring(16, 17, 14, "h"),
  ring(16, 17, 13, "y"),
  poly([16, 0, 17, 4, 15, 4], "y"),
  poly([30, 17, 26, 18, 26, 16], "y"),
  poly([2, 17, 6, 18, 6, 16], "y"),
  poly([16, 31, 17, 28, 15, 28], "y"),
  // a gota: ponta fina em cima, barriga embaixo
  poly([16, 2, 21, 12, 25, 19, 22, 26, 16, 29, 10, 26, 7, 19, 11, 12], "t"),
  poly([16, 3, 20, 12, 24, 19, 21, 25, 16, 28, 11, 25, 8, 19, 12, 12], "s"),
  poly([16, 4, 19, 12, 23, 19, 20, 24, 16, 27, 12, 24, 9, 19, 13, 12], "P"),
  // reflexo e brilho interno
  poly([13, 14, 15, 9, 15, 18, 12, 22, 11, 19], "w"),
  px(19, 23, "w"), px(20, 22, "w"), px(18, 24, "w"),
  // brilhos de quatro pontas
  poly([27, 4, 28, 7, 31, 8, 28, 9, 27, 12, 26, 9, 23, 8, 26, 7], "w"),
  poly([4, 24, 5, 26, 7, 27, 5, 28, 4, 30, 3, 28, 1, 27, 3, 26], "w"))
