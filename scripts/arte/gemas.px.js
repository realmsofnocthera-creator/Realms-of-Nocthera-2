// Arte PROVISÓRIA das Gemas e Engastes (Grau II, 02/12/2026), para o Yuri trocar pela arte final.
// Gerar: node .claude/skills/pxl-pixel-art/bin/pxl.js build scripts/arte/gemas.px.js --out /tmp/arte-gemas
// Quatro formatos (um por tipo) e sete cores (uma por raridade, as mesmas das molduras do jogo): 28 ícones de gema, 32x32.
//   ofensiva = cristal pontudo (lâmina)   defensiva = hexágono achatado (escudo)
//   mágica   = gota redonda (orbe)        suporte   = losango com cruz (coração/cura)

pal({
  k: "#120a1c",
  // ofensiva (rubi)
  s: "#5a1020", d: "#9c1f35", m: "#d6384a", l: "#ff7a7a", h: "#ffe0d6",
  // defensiva (safira)
  S: "#10265a", D: "#1f4a9c", M: "#3a7ad6", L: "#7ab8ff", H: "#e0f0ff",
  // mágica (ametista)
  1: "#35155a", 2: "#6a2a9c", 3: "#a04ad6", 4: "#d08aff", 5: "#f6e0ff",
  // suporte (esmeralda)
  a: "#0f3d2a", b: "#1c7a4a", c: "#35b868", e: "#7aeaa0", f: "#defff0",
  // pedra bruta e neutros
  g: "#3b3a46", G: "#5d5b6b", j: "#8b889c", J: "#c4c1d2", w: "#ffffff",
  // ouro, cera e pó
  o: "#7a4a1c", O: "#c98a2b", y: "#f0b93c", Y: "#ffe58a",
  r: "#8a1c2c", R: "#c8323c", q: "#ff6a6a",
})
ramps("kdmlh", "SDMLH", "12345", "abcef", "kgGjJw", "koOyY", "krRq")

// Cada formato é desenhado com as chaves de uma cor (s d m l h = sombra, escuro, médio, claro, brilho) e depois trocado pela cor da raridade.
const RARIDADES = {
  comum:     ["#2e2e36", "#5b5b66", "#8c8c98", "#bcbcc8", "#f0f0f6"],
  raro:      ["#0f3d1c", "#23762f", "#4cb857", "#8ee69a", "#e2ffe6"],
  muitoRaro: ["#10265a", "#1f4f9c", "#4b8de6", "#8ec2ff", "#e6f3ff"],
  epico:     ["#35155a", "#6a2a9c", "#a860e0", "#d8a2ff", "#f8e8ff"],
  lendario:  ["#5a3208", "#a8620f", "#eca02c", "#ffd06a", "#fff2c4"],
  mitico:    ["#5a0f1c", "#9c1c30", "#e03c48", "#ff8080", "#ffe2dc"],
  divino:    ["#7a6c58", "#c4b496", "#f2e6c8", "#fffaea", "#ffffff"],
}
const TIPOS = {
  ofensiva: [
    // cristal pontudo: ponta alta, corpo estreito, luz da esquerda
    poly([16, 2, 22, 11, 21, 22, 16, 30, 11, 22, 10, 11], "m"),
    poly([16, 2, 10, 11, 11, 22, 16, 30], "l"),
    poly([16, 2, 22, 11, 21, 22, 16, 30], "d"),
    poly([16, 2, 16, 30, 21, 22, 22, 11], "d"),
    poly([16, 5, 13, 11, 14, 20, 16, 24], "h"),
    poly([16, 2, 13, 11, 16, 12, 19, 11], "l"),
    poly([21, 22, 16, 30, 17, 24], "s"),
    px(13, 9, "w"), px(13, 10, "w"), px(14, 14, "h"),
  ],
  defensiva: [
    // hexágono achatado de escudo: faces bem marcadas
    poly([9, 6, 23, 6, 29, 16, 23, 26, 9, 26, 3, 16], "m"),
    poly([9, 6, 23, 6, 20, 11, 12, 11], "l"),
    poly([9, 6, 12, 11, 3, 16], "m"),
    poly([23, 6, 29, 16, 20, 11], "d"),
    poly([3, 16, 12, 11, 12, 21, 9, 26], "m"),
    poly([12, 11, 20, 11, 20, 21, 12, 21], "h"),
    poly([20, 11, 29, 16, 23, 26, 20, 21], "d"),
    poly([12, 21, 20, 21, 23, 26, 9, 26], "s"),
    px(10, 8, "w"), px(11, 8, "w"), px(14, 14, "w"),
  ],
  magica: [
    // gota/orbe redondo: círculo com ponta para cima e um brilho forte
    circ(16, 19, 11, "m"),
    poly([16, 2, 22, 11, 10, 11], "m"),
    circ(16, 19, 11, "m"),
    poly([16, 2, 10, 11, 12, 13], "l"),
    circ(14, 17, 8, "l"),
    circ(13, 16, 5, "h"),
    poly([16, 2, 22, 11, 20, 12], "d"),
    poly([23, 17, 26, 21, 23, 27, 18, 29, 24, 24], "s"),
    poly([22, 22, 17, 29, 12, 29], "d"),
    px(11, 13, "w"), px(12, 13, "w"), px(11, 14, "w"), px(24, 9, "w"), px(25, 8, "w"), px(25, 10, "w"), px(26, 9, "w"),
  ],
  suporte: [
    // losango largo com uma cruz de cura gravada no meio
    poly([16, 3, 29, 16, 16, 29, 3, 16], "m"),
    poly([16, 3, 3, 16, 16, 16], "l"),
    poly([16, 3, 29, 16, 16, 16], "m"),
    poly([3, 16, 16, 29, 16, 16], "d"),
    poly([29, 16, 16, 29, 16, 16], "s"),
    rect(13, 8, 6, 16, "d"), rect(8, 13, 16, 6, "d"),
    rect(14, 9, 4, 14, "h"), rect(9, 14, 14, 4, "h"),
    rect(15, 10, 2, 12, "w"), rect(10, 15, 12, 2, "w"),
    px(8, 11, "w"), px(9, 10, "w"),
  ],
}
for (const [tipo, itens] of Object.entries(TIPOS)) {
  sprite("gema_" + tipo + "_base", { w: 32, h: 32, outline: "k" }, ...itens)
  for (const [raridade, chaves] of Object.entries(RARIDADES)) {
    const [A_, B_, C_, D_, E_] = chaves
    sprite("gema_" + tipo + "_" + raridade, { base: "gema_" + tipo + "_base", swap: { s: A_, d: B_, m: C_, l: D_, h: E_ } })
  }
}

// As três gemas brutas: a pedra ainda dentro da casca, pelo estado em que veio.
sprite("gema_bruta", { w: 32, h: 32, outline: "k" },
  poly([6, 14, 11, 6, 21, 5, 27, 12, 26, 23, 18, 28, 8, 25], "G"),
  poly([6, 14, 11, 6, 21, 5, 16, 14], "j"),
  poly([11, 6, 21, 5, 18, 8, 12, 9], "J"),
  poly([27, 12, 26, 23, 18, 28, 20, 18], "g"),
  poly([6, 14, 16, 14, 8, 25], "g"),
  // o cristal que aparece pela rachadura
  poly([13, 15, 19, 14, 21, 20, 16, 24, 12, 21], "e"),
  poly([13, 15, 19, 14, 16, 18], "f"),
  px(14, 16, "w"))
sprite("gema_danificada", { w: 32, h: 32, outline: "k" },
  poly([6, 15, 11, 8, 20, 7, 26, 13, 25, 23, 17, 27, 8, 24], "g"),
  poly([6, 15, 11, 8, 20, 7, 15, 15], "G"),
  poly([25, 23, 17, 27, 19, 19], "k"),
  // rachaduras e um pedaço faltando
  line(14, 8, 16, 14, "k"), line(16, 14, 13, 19, "k"), line(13, 19, 15, 26, "k"), line(16, 14, 21, 17, "k"),
  poly([22, 7, 26, 13, 23, 12], "_"),
  px(10, 13, "j"), px(11, 13, "j"), px(9, 19, "G"))
sprite("gema_perfeita", { w: 32, h: 32, outline: "k" },
  poly([8, 13, 12, 6, 20, 6, 25, 12, 24, 22, 17, 28, 9, 24], "G"),
  poly([8, 13, 12, 6, 20, 6, 16, 14], "J"),
  poly([12, 6, 20, 6, 18, 9, 13, 9], "w"),
  poly([25, 12, 24, 22, 17, 28, 19, 18], "j"),
  // o cristal quase inteiro e limpo, com a luz do centro
  poly([12, 13, 20, 13, 22, 19, 16, 25, 10, 19], "f"),
  poly([12, 13, 20, 13, 16, 17], "w"),
  poly([10, 19, 16, 17, 16, 25], "e"),
  poly([22, 19, 16, 17, 16, 25], "c"),
  px(13, 11, "w"), px(24, 8, "w"), px(25, 7, "w"), px(25, 9, "w"), px(26, 8, "w"), px(24, 8, "w"))

// Pó Prismático: um monte de pó que muda de cor, em um frasco pequeno de vidro.
sprite("po_prismatico", { w: 32, h: 32, outline: "k" },
  // rolha
  rect(13, 3, 6, 4, "o"), rect(13, 3, 6, 1, "O"),
  // gargalo e frasco
  rect(14, 7, 4, 3, "J"),
  poly([14, 9, 18, 9, 25, 15, 26, 25, 22, 29, 10, 29, 6, 25, 7, 15], "J"),
  poly([14, 9, 17, 9, 12, 15, 8, 16, 8, 24, 10, 28], "w"),
  // o pó, em camadas de cor
  poly([8, 21, 24, 21, 25, 25, 22, 28, 10, 28, 7, 25], "3"),
  poly([8, 21, 16, 18, 24, 21], "4"),
  poly([8, 23, 14, 23, 11, 28, 8, 25], "M"),
  poly([18, 23, 24, 23, 23, 27, 20, 28], "c"),
  poly([14, 22, 18, 22, 17, 28, 14, 28], "y"),
  px(12, 21, "h"), px(19, 20, "w"), px(15, 19, "Y"), px(21, 19, "e"))

// Selo de Fixação: um selo de cera com uma chave pequena, para travar o bônus que você quer manter.
sprite("selo_de_fixacao", { w: 32, h: 32, selout: "k" },
  circ(16, 16, 14, "r"),
  circ(16, 16, 13, "R"),
  ring(16, 16, 11, "r"),
  circ(15, 14, 9, "q"),
  circ(16, 16, 9, "R"),
  ring(16, 16, 9, "r"),
  // cadeado: argola e corpo
  ring(16, 13, 4, "Y"), ring(16, 13, 3, "Y"),
  rect(8, 14, 16, 1, "_"),
  rect(11, 15, 10, 8, "y"),
  rect(11, 15, 10, 1, "Y"),
  rect(11, 22, 10, 1, "O"),
  rect(15, 17, 2, 3, "o"),
  px(15, 20, "o"), px(16, 20, "o"),
  px(7, 7, "w"), px(8, 7, "q"), px(7, 8, "q"))

// O engaste: uma cavidade vazia de metal escuro com a borda dourada, onde a gema assenta (a raridade pinta a borda na tela).
sprite("encaixe_vazio", { w: 32, h: 32, outline: "k" },
  poly([10, 4, 22, 4, 29, 12, 16, 29, 3, 12], "O"),
  poly([11, 7, 21, 7, 26, 12, 16, 25, 6, 12], "o"),
  poly([13, 9, 19, 9, 23, 12, 16, 22, 9, 12], "g"),
  poly([13, 9, 19, 9, 16, 13], "k"),
  poly([10, 4, 22, 4, 20, 6, 12, 6], "Y"),
  px(5, 12, "Y"), px(4, 12, "y"))
