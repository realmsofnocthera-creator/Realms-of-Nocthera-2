// Pixelagem de uma arma gerada no ElevenLabs (arte provisória de 01/12/2026): tira o fundo, ajusta ao quadrado, reduz, limita as cores, limpa o contorno e sobe 2x para os 192x192 das armas.
// Uso: node scripts/arte/pixelar-arma.cjs <entrada.png> <saida-sem-extensao> [lado=96] [cores=28]
const P = require('../../.claude/skills/codixel/core/pixel.js');

/** Pixela uma imagem (um buffer com uma arma sobre fundo liso): tira o fundo, limita as cores no tamanho cheio, reduz, limpa e põe o contorno. Devolve a tela LADO x LADO. */
/** Tira as ilhas pequenas (poeira solta com menos de `minimo` pixels) de um buffer já reduzido. */
function tirarPoeira(b, minimo = 8) {
  const { w, h } = b;
  const visto = new Uint8Array(w * h);
  for (let i0 = 0; i0 < w * h; i0++) {
    if (visto[i0] || b.px[i0] === 0) continue;
    const pilha = [i0], ilha = [];
    visto[i0] = 1;
    while (pilha.length) {
      const i = pilha.pop(); ilha.push(i);
      const x = i % w, y = (i - x) / w;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = ny * w + nx;
        if (!visto[j] && b.px[j] !== 0) { visto[j] = 1; pilha.push(j); }
      }
    }
    if (ilha.length < minimo) for (const i of ilha) b.px[i] = 0;
  }
  return b;
}

/** Reduz um buffer (cores já limitadas) para nw x nh: um pixel nasce se pelo menos `minimo` da área dele tem desenho, com a cor mais comum entre os pixels cheios.
 * Assim as hastes e as lâminas finas (1 a 2 pixels no tamanho final) não somem, como somem na redução comum. */
function reduzir(b, nw, nh, minimo = 0.22) {
  const saida = new P.Buf(nw, nh);
  const sx = b.w / nw, sy = b.h / nh;
  for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
    const x0 = Math.floor(x * sx), x1 = Math.max(x0 + 1, Math.floor((x + 1) * sx));
    const y0 = Math.floor(y * sy), y1 = Math.max(y0 + 1, Math.floor((y + 1) * sy));
    const cont = new Map(); let cheios = 0, total = 0;
    for (let yy = y0; yy < y1 && yy < b.h; yy++) for (let xx = x0; xx < x1 && xx < b.w; xx++) {
      total++;
      const c = b.px[yy * b.w + xx];
      if (c !== 0) { cheios++; cont.set(c, (cont.get(c) ?? 0) + 1); }
    }
    if (total === 0 || cheios / total < minimo) continue;
    let melhor = 0, n = 0;
    for (const [c, k] of cont) if (k > n) { melhor = c; n = k; }
    saida.px[y * nw + x] = melhor;
  }
  return saida;
}

function pixelarArma(b, LADO = 96, CORES = 28, TOL = 14) {
  b = P.removeBg(b, { tol: TOL });
  b = P.trim(b, 0);
  const q = P.quantize(b, CORES, { dither: false });
  b = q.buf;
  const MARGEM = 4; // sobra espaço em volta para a aura das armas que evoluem
  const f = Math.min((LADO - 2 - 2 * MARGEM) / b.w, (LADO - 2 - 2 * MARGEM) / b.h);
  b = reduzir(b, Math.max(1, Math.round(b.w * f)), Math.max(1, Math.round(b.h * f)));
  b = P.cleanup(b, { tol: 20 });
  b = tirarPoeira(b);
  b = P.smoothEdge(b);
  b = P.outline(b, [26, 15, 20]); // contorno marrom-escuro (a P.col lê [r, g, b])
  const tela = new P.Buf(LADO, LADO);
  tela.sprite(b, Math.floor((LADO - b.w) / 2), Math.floor((LADO - b.h) / 2));
  return tela;
}
module.exports = { pixelarArma, tirarPoeira, P };

if (require.main === module) {
  const [, , entrada, saida, ladoArg, coresArg] = process.argv;
  const LADO = Number(ladoArg || 96), CORES = Number(coresArg || 28);
  const tela = pixelarArma(P.load(entrada), LADO, CORES);
  P.save(tela, saida + '-96.png');
  P.save(tela.scaled(Math.round(192 / LADO)), saida + '-192.png');
  console.log('ok', 'cores', P.colorCount(tela).length);
}
