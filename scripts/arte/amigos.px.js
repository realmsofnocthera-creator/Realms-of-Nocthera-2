// Ícone do botão de Amigos no topo do Hub (19/12/2026, do Claude, provisório): dois bustos lado a lado, no mesmo aço dos ícones do topo.
pal({ k: "#1b1630", a: "#b9bac8", A: "#8a8ba0", S: "#5d5e78", w: "#e9eaf2" })
ramps("kSAaw")

sprite("amigos", { w: 48, h: 46, outline: "k" },
  // o de trás (mais escuro)
  ellipse(33, 38, 13, 11, "A"),
  circ(33, 15, 7, "A"),
  light([30, 12, 4, 4], 1, 1),
  rect(0, 38, 48, 8, "_"),
  // o da frente
  ellipse(15, 41, 14, 12, "a"),
  circ(15, 18, 8, "a"),
  light([12, 15, 5, 5], 1, 1),
  shade([18, 20, 6, 6], 1, 1),
  rect(0, 42, 48, 4, "_"),
  shade([20, 36, 10, 6], 1, 1))
