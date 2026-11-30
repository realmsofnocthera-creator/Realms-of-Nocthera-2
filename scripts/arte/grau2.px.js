// Arte provisória do Grau II (30/11/2026), para o Yuri trocar pela arte final.
// Gerar: node .claude/skills/pxl-pixel-art/bin/pxl.js build scripts/arte/grau2.px.js --out /tmp/arte
pal({
  k: "#3a1f0e", d: "#7a4a1c", m: "#c98a2b", g: "#f0b93c", l: "#ffe58a", w: "#fff6c8", e: "#4a2810",
  W: "#f5f3e0", B: "#9cc4e0",
})

ramps("kdmglw")

// Selo da Travessia: moeda dourada com a seta dupla da subida, 32x32 (sobe 5x para 160x160, como o Bilhete)
sprite("selo_da_travessia", { w: 32, h: 32, selout: "k" },
  circ(16, 16, 14, "d"),
  circ(16, 16, 13, "m"),
  ring(16, 16, 11, "d"),
  circ(15, 15, 10, "g"),
  circ(14, 13, 6, "l"),
  ring(16, 16, 10, "m"),
  // seta dupla (duas pontas empilhadas): a Travessia para o Grau II
  poly([16, 6, 24, 15, 20, 15, 16, 11, 12, 15, 8, 15], "e"),
  poly([16, 13, 24, 22, 20, 22, 16, 18, 12, 22, 8, 22], "e"),
  // brilhos
  px(25, 8, "w"), px(24, 8, "w"), px(25, 7, "w"), px(25, 9, "w"), px(26, 8, "w"),
  px(7, 24, "w"), px(6, 24, "l"), px(8, 24, "l"), px(7, 23, "l"), px(7, 25, "l"))

// Ícone do menu "Grau II": emblema branco no estilo dos outros (seta para cima, estrelas e órbita), 64x64
sprite("icone_grau_2", { w: 64, h: 64 },
  // órbita atrás da seta (azul claro, como o brilho dos outros emblemas)
  ellipse(32, 38, 29, 9, "B", true),
  ellipse(32, 38, 28, 8, "B", true),
  // seta dupla central, na frente
  poly([32, 4, 48, 24, 40, 24, 32, 14, 24, 24, 16, 24], "W"),
  poly([32, 22, 48, 42, 40, 42, 32, 32, 24, 42, 16, 42], "W"),
  // base em losango
  poly([32, 60, 23, 50, 32, 44, 41, 50], "W"),
  // estrelas de quatro pontas
  poly([10, 8, 11, 12, 15, 13, 11, 14, 10, 18, 9, 14, 5, 13, 9, 12], "W"),
  poly([54, 6, 55, 10, 59, 11, 55, 12, 54, 16, 53, 12, 49, 11, 53, 10], "W"),
  poly([56, 48, 57, 51, 60, 52, 57, 53, 56, 56, 55, 53, 52, 52, 55, 51], "W"))
