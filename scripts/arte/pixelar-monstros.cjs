// Pixelagem LEVE dos monstros do Grau II (10★ a 12★) a partir de uma folha gerada no ElevenLabs (arte provisória de 02/12/2026).
// Fluxo decidido pelo Yuri (30/11/2026): imagem 3/4 no ElevenLabs, depois pixelagem leve (sem reduzir demais).
// Cada célula da folha vira o RETRATO (altura da estrela, fundo transparente) e o ÍCONE de 64 x 64 (o busto, recortado do retrato).
// Uso: node scripts/arte/pixelar-monstros.cjs <folha.png> <colunas> <linhas> <altura> <pasta-de-saida> id1 id2 ...
// Imprime o tamanho de cada retrato ("'id': [largura, altura],") para colar em TAMANHO_DA_ARTE (src/lib/cacadaArte.ts).
const fs = require('fs');
const { tirarPoeira, P } = require('./pixelar-arma.cjs');
const [, , entrada, colsArg, linhasArg, alturaArg, pasta, ...ids] = process.argv;
const COLS = Number(colsArg), LINHAS = Number(linhasArg), ALTURA = Number(alturaArg);
const LARGURA_MAX = Number(process.env.LARGURA_MAX || 270), CORES = Number(process.env.CORES || 40), TOL = Number(process.env.TOL || 18);
fs.mkdirSync(pasta, { recursive: true });

/** Reduz com a cor mais comum de cada bloco (sem misturar cores): pixel nasce se o bloco tem pelo menos `minimo` de desenho. */
function reduzir(b, nw, nh, minimo = 0.4) {
  const s = new P.Buf(nw, nh), sx = b.w / nw, sy = b.h / nh;
  for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
    const x0 = Math.floor(x * sx), x1 = Math.max(x0 + 1, Math.floor((x + 1) * sx));
    const y0 = Math.floor(y * sy), y1 = Math.max(y0 + 1, Math.floor((y + 1) * sy));
    const cont = new Map(); let cheios = 0, total = 0;
    for (let yy = y0; yy < y1 && yy < b.h; yy++) for (let xx = x0; xx < x1 && xx < b.w; xx++) {
      total++; const c = b.px[yy * b.w + xx];
      if (c !== 0) { cheios++; cont.set(c, (cont.get(c) ?? 0) + 1); }
    }
    if (!total || cheios / total < minimo) continue;
    let m = 0, n = 0; for (const [c, k] of cont) if (k > n) { m = c; n = k; }
    s.px[y * nw + x] = m;
  }
  return s;
}

/** O fundo que ficou preso dentro do desenho (entre as pernas, os braços): manchas grandes e lisas da cor do fundo viram transparentes. */
function tirarFundoFechado(b, [r0, g0, b0], tol) {
  const { w, h } = b, visto = new Uint8Array(w * h);
  const perto = (i) => { const c = b.px[i]; if (c === 0) return false; const r = c & 255, g = (c >>> 8) & 255, bl = (c >>> 16) & 255; return Math.abs(r - r0) + Math.abs(g - g0) + Math.abs(bl - b0) <= tol * 2; };
  for (let i0 = 0; i0 < w * h; i0++) {
    if (visto[i0] || !perto(i0)) continue;
    const pilha = [i0], ilha = []; visto[i0] = 1;
    while (pilha.length) {
      const i = pilha.pop(); ilha.push(i); const x = i % w, y = (i - x) / w;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const j = ny * w + nx; if (!visto[j] && perto(j)) { visto[j] = 1; pilha.push(j); } }
    }
    if (ilha.length >= Number(process.env.FUNDO_MIN || 60)) for (const i of ilha) b.px[i] = 0;
  }
  return b;
}

const folha = P.load(entrada);
const cw = Math.floor(folha.w / COLS), ch = Math.floor(folha.h / LINHAS);
ids.forEach((id, i) => {
  let b = P.crop(folha, (i % COLS) * cw, Math.floor(i / COLS) * ch, cw, ch);
  const fundo = P.unpack(b.px[0]);
  b = P.removeBg(b, { tol: TOL });
  b = tirarFundoFechado(b, fundo, TOL + 10);
  b = P.trim(b, 0);
  b = P.quantize(b, CORES, { dither: false }).buf;
  const f = Math.min(ALTURA / b.h, LARGURA_MAX / b.w);
  b = reduzir(b, Math.max(1, Math.round(b.w * f)), Math.max(1, Math.round(b.h * f)));
  b = P.cleanup(b, { tol: 20 });
  b = tirarPoeira(b, 10);
  b = P.smoothEdge(b);
  b = P.outline(b, [20, 12, 24]);
  b = P.trim(b, 0);
  P.save(b, `${pasta}/retrato-${id}.png`);
  // ícone: o busto (recorte quadrado do retrato), 64 x 64. ICONES="id:fx,fy,fw;..." (frações da largura e da altura do retrato; fw = lado / largura)
  const cfg = Object.fromEntries((process.env.ICONES || '').split(';').filter(Boolean).map((t) => { const [k, v] = t.split(':'); return [k, v.split(',').map(Number)]; }));
  const [fx, fy, fw] = cfg[id] || [0.2, 0, 0.6];
  const lado = Math.max(8, Math.min(Math.round(b.w * fw), b.h, b.w));
  const cx = Math.max(0, Math.min(b.w - lado, Math.round(b.w * fx))), cy = Math.max(0, Math.min(b.h - lado, Math.round(b.h * fy)));
  let ic = P.crop(b, cx, cy, lado, lado);
  const g = 64 / lado;
  ic = reduzir(ic, 64, 64, 0.3);
  const tela = new P.Buf(64, 64);
  tela.sprite(ic, Math.floor((64 - ic.w) / 2), Math.floor((64 - ic.h) / 2));
  P.save(tela, `${pasta}/icone-${id}.png`);
  console.log(`  '${id}': [${b.w}, ${b.h}],`, 'cores', P.colorCount(b).length);
});
