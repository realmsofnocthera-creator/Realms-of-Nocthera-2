// Aura das armas que evoluem (arte provisória de 01/12/2026): a mesma arma pixelada, com um halo em volta e algumas faíscas.
// 'mitico': halo vermelho (#E5484D) e brasas; 'divino': halo branco-pérola (#FFF4D6), dourado por fora, e estrelas de quatro pontas.
const { P } = require('./pixelar-arma.cjs');

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; // a P.col lê [r, g, b], não texto
const CORES_TEXTO = {
  mitico: { forte: '#FF6B6B', medio: '#C93A44', fraco: '#7A2230', faisca: '#FFD0C8' },
  divino: { forte: '#FFF4D6', medio: '#F3D98A', fraco: '#B8934A', faisca: '#FFFFFF' },
};
const CORES = Object.fromEntries(Object.entries(CORES_TEXTO).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).map(([n, h]) => [n, hex(h)]))]));
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

/** Devolve uma cópia da tela com o halo atrás da arma. `raio` em pixels da tela de 96 (3 a 5 funcionam bem). */
function auraArma(tela, tipo, raio = 4) {
  const c = CORES[tipo];
  const { w, h } = tela;
  const solido = (x, y) => x >= 0 && y >= 0 && x < w && y < h && tela.px[y * w + x] !== 0;
  // distância (em passos de 8 vizinhos, aproximando um círculo) de cada pixel vazio ao desenho
  const dist = new Int16Array(w * h).fill(-1);
  const fila = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (solido(x, y)) { dist[y * w + x] = 0; fila.push([x, y]); }
  for (let i = 0; i < fila.length; i++) {
    const [x, y] = fila[i], d = dist[y * w + x];
    if (d >= raio) continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || dist[ny * w + nx] !== -1) continue;
      // o passo diagonal conta 1 só quando a diagonal ainda cabe no raio (halo mais redondo)
      dist[ny * w + nx] = d + 1;
      fila.push([nx, ny]);
    }
  }
  const saida = new P.Buf(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = dist[y * w + x];
    if (d <= 0) continue;
    const limiar = BAYER[y % 4][x % 4];
    // faixas planas, com ponteado só na borda entre uma e outra
    const t = d / (raio + 1);
    let cor = null;
    if (t <= 0.34) cor = c.forte;
    else if (t <= 0.5) cor = limiar < 8 ? c.forte : c.medio;
    else if (t <= 0.67) cor = c.medio;
    else if (t <= 0.84) cor = limiar < 7 ? c.medio : c.fraco;
    else cor = limiar < 4 ? c.fraco : null;
    if (cor) saida.pset(x, y, cor);
  }
  saida.sprite(tela, 0, 0);
  // faíscas: estrelas de 4 pontas (divino) ou brasas (mítico), em posições vazias e fixas pelo tamanho da tela
  const pontos = [[0.14, 0.2], [0.86, 0.12], [0.9, 0.62], [0.1, 0.78]];
  for (const [fx, fy] of pontos) {
    const x = Math.round(fx * w), y = Math.round(fy * h);
    if (solido(x, y) || solido(x + 1, y) || solido(x - 1, y) || solido(x, y + 1) || solido(x, y - 1)) continue;
    if (tipo === 'divino') {
      saida.pset(x, y, c.faisca);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) saida.pset(x + dx, y + dy, c.forte);
    } else {
      saida.pset(x, y, c.faisca); saida.pset(x + 1, y, c.forte);
    }
  }
  return saida;
}
module.exports = { auraArma };

if (require.main === module) {
  const [, , entrada, saida, tipo, raio] = process.argv;
  const tela = P.load(entrada);
  const r = auraArma(tela, tipo || 'divino', Number(raio || 4));
  P.save(r, saida + '-96.png');
  P.save(r.scaled(2), saida + '-192.png');
  console.log('ok');
}
