// Arte de teste (01/12/2026): "Queda do Serafim", o espadão Divino do Seraphyel (12★). Provisória, até o Yuri mandar a final.
// Gerar: node .claude/skills/pxl-pixel-art/bin/pxl.js build scripts/arte/espadao-queda-do-serafim.px.js --out /tmp/arte
pal({
  k: "#1a0f14",                                   // contorno
  P: "#FFF4D6", w: "#ffffff", s: "#d8cdb0", t: "#a99d80", u: "#7d7460",   // aço de pérola (luz → sombra)
  o: "#8a6a2e", h: "#d9b55a", y: "#f3d98a",       // ouro
  r: "#d6451f", f: "#ff8a2a", F: "#ffd27a",       // brasa da Queda
  g: "#4a2a22", G: "#2d1814",                     // couro do punho
})
ramps("kutsPw", "koyh")

const o = 9   // a lâmina começa neste x (a guarda sai para os lados, com as asas fora da lâmina)

// Metade esquerda do espadão em pé (a ponta para baixo), espelhada pelo mx; depois gira 45°: punho no canto de cima, ponta no de baixo
sprite("espadao", { w: 36, h: 96, mx: true, outline: "k", rot: 45 },
  // lâmina: reta até y=66 e depois afunila até a ponta; borda de aço claro e miolo de pérola
  poly([o + 2, 28, 17, 28, 17, 95, o + 2, 66], "t"),
  poly([o + 3, 29, 17, 29, 17, 93, o + 3, 66], "s"),
  poly([o + 4, 30, 17, 30, 17, 90, o + 4, 64], "P"),
  vline(17, 28, 66, "P"),
  poly([o + 2, 30, o + 3, 30, o + 3, 64, o + 2, 64], "u"),
  vline(o + 5, 32, 28, "w"),
  // o veio da brasa: a Queda corre pelo centro da lâmina (laranja, com o miolo claro)
  poly([14, 32, 17, 32, 17, 84, 15, 78], "r"),
  poly([15, 33, 17, 33, 17, 80, 16, 76], "f"),
  vline(17, 34, 44, "F"), vline(16, 36, 30, "F"),
  // penas de ouro no fio, como as asas queimadas
  poly([o + 1, 34, o + 3, 36, o + 1, 38], "h"), poly([o + 1, 46, o + 3, 48, o + 1, 50], "h"),
  poly([o + 2, 58, o + 4, 60, o + 2, 62], "h"), px(o + 1, 35, "y"), px(o + 1, 47, "y"), px(o + 2, 59, "y"),
  // guarda: a barra de ouro e três penas de cada lado (as seis asas), em camadas, caindo para fora
  rect(9, 21, 9, 6, "h"), rect(9, 21, 9, 1, "y"), rect(9, 26, 9, 1, "o"),
  poly([2, 18, 11, 21, 11, 24, 4, 23], "y"), poly([2, 18, 4, 23, 3, 21], "h"),
  poly([0, 23, 11, 25, 11, 29, 2, 28], "h"), poly([0, 23, 2, 28, 1, 26], "o"),
  poly([2, 28, 11, 29, 11, 33, 6, 35], "o"), poly([3, 29, 11, 30, 11, 32, 6, 33], "h"),
  vline(11, 21, 12, "k"),
  // gema da guarda
  poly([16, 22, 18, 24, 16, 26, 14, 24], "P"), px(16, 23, "w"),
  // punho de couro, com tiras de ouro
  rect(12, 8, 6, 14, "g"), vline(13, 9, 12, "G"), rect(12, 11, 6, 1, "o"), rect(12, 15, 6, 1, "o"), rect(12, 19, 6, 1, "o"),
  // pomo: uma pérola presa em ouro
  rect(11, 4, 7, 4, "h"), circ(15, 3, 3, "P"), px(14, 2, "w"), rect(11, 6, 7, 1, "o"))
