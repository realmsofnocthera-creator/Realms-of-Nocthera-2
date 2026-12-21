// ---------------------------------------------------------------- planos: janelas no tempo da voz original (segundos), câmera por chaves
const SH = [];
const shot = (o) => { o.g = new THREE.Group(); o.g.visible = false; scene.add(o.g); SH.push(o); return o; };
const sm = (a, b, t) => smooth(a, b, t);
// chaves de câmera: [[t, [px,py,pz, lx,ly,lz]], ...] com passagem suave entre elas
// spline de Hermite com tangentes pelas vizinhas: a câmera passa pelas chaves sem parar; só para onde há duas chaves iguais (pausa)
const same = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-6);
function ck(t, K) {
  const n = K.length; if (n === 1 || t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1];
  let i = 1; while (t > K[i][0]) i++;
  const [t0, P0] = K[i - 1], [t1, P1] = K[i], h = t1 - t0; if (same(P0, P1)) return P0;
  const tg = (j) => {                              // velocidade na chave j
    const [tj, Pj] = K[j];
    if (j > 0 && same(K[j - 1][1], Pj)) return Pj.map(() => 0);
    if (j < n - 1 && same(K[j + 1][1], Pj)) return Pj.map(() => 0);
    const A = K[Math.max(0, j - 1)], B = K[Math.min(n - 1, j + 1)];
    return Pj.map((_, q) => (B[1][q] - A[1][q]) / (B[0] - A[0]));
  };
  const m0 = tg(i - 1), m1 = tg(i), u = (t - t0) / h, u2 = u * u, u3 = u2 * u;
  const a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, c = -2 * u3 + 3 * u2, d = u3 - u2;
  return P0.map((v, q) => a * v + b * h * m0[q] + c * P1[q] + d * h * m1[q]);
}
// brilho em volta das luzes (lanternas, velas, fogo): um plano aditivo virado para a câmera
const HALOS = [];
const haloT = tex(32, 32, (g) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const r = Math.hypot(x - 15.5, y - 15.5) / 16; const a = Math.max(0, 1 - r) ** 2.2; if (a > .02) { g.fillStyle = `rgba(255,255,255,${(Math.round(a * 6) / 6).toFixed(3)})`; g.fillRect(x, y, 1, 1); } } });
function halo(g, x, y, z, size, color) { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: haloT, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.position.set(x, y, z); m.userData.halo = true; g.add(m); HALOS.push(m); return m; }
const glow = (c, e) => mat(c, { emissive: e });
function seaMesh(g, size, segs, rep, y, z, map, c = 0xffffff) {
  const sea = new THREE.PlaneGeometry(size, size, segs, segs); sea.rotateX(-Math.PI / 2); uvs(sea, rep, rep);
  const m = add(g, sea, lam({ map, color: c }), 0, y, z); const P = sea.attributes.position, base = Array.from(P.array);
  m.userData.wave = (t, a = 1) => { for (let i = 0; i < P.count; i++) { const x = base[i * 3], zz = base[i * 3 + 2]; P.setY(i, a * (.22 * Math.sin(x * .5 + t * 1.6) + .16 * Math.sin(zz * .6 + t * 1.1))); } P.needsUpdate = true; };
  return m;
}
function hand(g, skin, sleeve) {            // mão aberta, palma para cima, dedos para -z
  const h = holder(g); BOX(h, .5, .1, .5, skin, 0, 0, 0);
  for (let i = 0; i < 4; i++) BOX(h, .1, .09, .38, skin, -.18 + i * .12, .01, -.42 + (i === 0 || i === 3 ? .06 : 0));
  BOX(h, .12, .09, .3, skin, .33, .01, -.05).rotation.y = -.6; BOX(h, .62, .62, .7, sleeve, 0, -.05, .58);
  return h;
}
function coin(g, r = .5) {                  // moeda de Seiran: redonda, furo quadrado
  const c = holder(g); const d = CYL(c, r, r, .07, gold(), 0, 0, 0, 12); d.rotation.x = Math.PI / 2;
  const q = CYL(c, r * .82, r * .82, .075, mat(0xb88a2a), 0, 0, 0, 12); q.rotation.x = Math.PI / 2;
  BOX(c, r * .36, r * .36, .1, 0x0c0a08, 0, 0, 0);
  for (const [x, y] of [[0, .6], [0, -.6], [.6, 0], [-.6, 0]]) BOX(c, r * .14, r * .14, .09, mat(0x7a5a1a), x * r, y * r, 0);
  return c;
}
function ship(g, o = {}) {                  // navio: casco, convés, castelo, mastro e vela
  const s = holder(g); const hull = o.hull || 0x4a2f1c;
  BOX(s, 7, 1.3, 2.2, hull, 0, .2, 0); BOX(s, 7.4, .2, 2.6, 0x2c1c10, 0, .9, 0); BOX(s, 2.2, 1.1, 2, 0x5a3a22, 2.4, 1.3, 0);
  if (o.trim) BOX(s, 7.05, .14, 2.25, o.trim, 0, .62, 0);
  BOX(s, .22, 5.5, .22, 0x3a2412, -.6, 3.4, 0);
  const sail = BOX(s, .06, 3, 2.4, o.sail || 0xe6d9b8, -.8, 3.9, 0);
  BOX(s, .2, 2.2, .2, 0x3a2412, 2.6, 2.6, 0).rotation.z = -.5;
  return { s, sail };
}
function stack(p) { const u = p.userData; u.legL.rotation.x = u.legR.rotation.x = -1.45; u.legL.position.y = u.legR.position.y = .44; u.torso.position.y = 1.0; }   // sentado
function tower(g, x, z, h, broken) {
  for (let i = 0; i < h; i++) { const b = CYL(g, 1.2 - i * .05, 1.25 - i * .05, 1, lam({ map: T.stone }), x, .5 + i, z, 8); if (broken && i === h - 1) { b.rotation.z = .35; b.position.x += .4; } }
  if (!broken) CONE(g, 1.4, 1.6, 0x3a3a44, x, h + .8, z, 8);
}
function deadTree(g, x, z, s = 1) { BOX(g, .18 * s, 2.2 * s, .18 * s, 0x2a2420, x, 1.1 * s, z); BOX(g, .1 * s, .9 * s, .1 * s, 0x2a2420, x + .3 * s, 1.8 * s, z).rotation.z = -.8; BOX(g, .1 * s, .7 * s, .1 * s, 0x2a2420, x - .25 * s, 1.5 * s, z).rotation.z = .9; }
function lantern(g, x, y, z, c = 0xffc070, e = 0xaa6a20, s = 1) { BOX(g, .4 * s, .55 * s, .4 * s, glow(c, e), x, y, z); BOX(g, .48 * s, .08 * s, .48 * s, 0x1b1b24, x, y + .32 * s, z); halo(g, x, y, z, 1.6 * s, c); }
function house(g, x, z, h, roof = 0x6a2a2a, lit = true) { BOX(g, 3, h, 3, lam({ map: T.wood }), x, h / 2, z); CONE(g, 2.7, 1.6, roof, x, h + .8, z, 4).rotation.y = Math.PI / 4; if (lit) BOX(g, .5, .5, .06, glow(0xffc070, 0xaa6a20), x, 1.4, z + 1.52); }
function pagoda(g, x, z, n = 4, s = 1) {
  for (let i = 0; i < n; i++) { const w = (2.2 - i * .38) * s, y = i * 1.15 * s; BOX(g, w * .7, .9 * s, w * .7, 0x8a2428, x, y + .45 * s, z); const r = CONE(g, w * .95, .5 * s, 0x1b1b24, x, y + 1.1 * s, z, 4); r.rotation.y = Math.PI / 4; }
  BOX(g, .08 * s, 1.2 * s, .08 * s, GOLD, x, n * 1.15 * s + .6 * s, z);
}
function torii(g, x, z, s = 1) { for (const k of [-1, 1]) CYL(g, .16 * s, .18 * s, 3.4 * s, RED, x + k * 1.3 * s, 1.7 * s, z, 6); BOX(g, 3.8 * s, .26 * s, .3 * s, 0x1b1b24, x, 3.45 * s, z); BOX(g, 3.1 * s, .18 * s, .24 * s, RED, x, 2.9 * s, z); }

const T2 = {};
T2.ash = tex(32, 32, (g) => { noise(g, 0, 0, 32, 32, 0x4a4848, .12); for (let k = 0; k < 30; k++) px(g, rnd() * 32 | 0, rnd() * 32 | 0, col(0x2a2828), 2, 1); });
T2.grass = tex(32, 32, (g) => { noise(g, 0, 0, 32, 32, 0x4e6a3a, .1); for (let k = 0; k < 40; k++) px(g, rnd() * 32 | 0, rnd() * 32 | 0, col(0x6a8a4a), 1, 2); });
T2.crane = tex(32, 32, (g) => {        // a vela da Garça Branca: o círculo vermelho e a garça
  noise(g, 0, 0, 32, 32, 0xeee6d4, .03); for (let y = 0; y < 32; y += 8) px(g, 0, y, col(0xcfc6b0), 32, 1);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if ((x - 16) ** 2 + (y - 15) ** 2 < 100) px(g, x, y, col(RED));
  for (const [x, y, w, h] of [[14, 9, 2, 2], [15, 11, 1, 6], [13, 16, 6, 3], [9, 15, 5, 1], [19, 14, 4, 1], [15, 19, 1, 4], [17, 19, 1, 4], [16, 8, 3, 1]]) px(g, x, y, col(0xf6f2ea), w, h);
});
// o mapa de Vhaldoria (96 x 64): o Continente a oeste, Seiran a leste, outras terras cortadas pelas bordas
const LAND = [
  [[38, 30, 15], [30, 24, 9], [46, 36, 8], [40, 44, 6], [27, 34, 7], [47, 22, 6]],      // o Continente
  [[72, 24, 4], [76, 30, 5], [73, 37, 3.5], [80, 22, 2.5], [69, 31, 2]],                 // Seiran
  [[90, 6, 12], [80, 2, 8]], [[4, 60, 14], [16, 63, 8]], [[92, 58, 10]], [[-2, 20, 9]], [[60, -2, 7]],
];
const landAt = (x, y) => { let v = -9; for (const blob of LAND) for (const [cx, cy, r] of blob) v = Math.max(v, r - Math.hypot(x - cx, y - cy) + 1.6 * Math.sin(x * .9 + y * .4) * Math.cos(y * .7 - x * .3)); return v; };
T2.map = tex(96, 64, (g) => {
  for (let y = 0; y < 64; y++) for (let x = 0; x < 96; x++) { const v = landAt(x, y); px(g, x, y, v > 0 ? col(0xe2cfa0, .96 + rnd() * .06) : v > -1.2 ? col(0x6a4a2a) : col(0xb8a27a, .95 + rnd() * .06 + .03 * Math.sin(x * .8 + y))); }
  for (const [x, y] of [[33, 22], [36, 21], [31, 27], [44, 26], [42, 33], [74, 27], [77, 31]]) { px(g, x, y + 1, col(0x6a4a2a), 3, 1); px(g, x + 1, y, col(0x6a4a2a)); }
  for (let i = 0; i < 6; i++) px(g, 52 + i * 2, 30 + (i % 2), col(0x8a7350), 1, 1);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; px(g, 86 + Math.round(Math.cos(a) * 4), 50 + Math.round(Math.sin(a) * 4), col(0x6a4a2a)); } px(g, 86, 45, col(RED), 1, 10); px(g, 81, 50, col(0x6a4a2a), 10, 1);
  g.strokeStyle = col(0x4a3218); g.lineWidth = 1; g.strokeRect(.5, .5, 95, 63);
});
const MW = 14, MH = MW * 64 / 96, mx = (u) => (u / 96 - .5) * MW, mz = (v) => (v / 64 - .5) * MH;

// 1 · 0-4.4: Ren arrasta o baú do mar
{
  const s = shot({ id: 'praia', win: [[0, 4.40]], bg: 0xcf8a62, fog: [5, 30], hemi: [0xffd0a0, 0x4a4a52, 1.0], dir: [0xffb878, 1.0, [-3, 5, 4]] });
  const g = s.g; ground(g, 40, 40, T.sand, 6, 0);
  BOX(g, 40, .04, 14, mat(0x3f6e78, { transparent: true, opacity: .8 }), 0, .03, -13);
  const ren = REN(); g.add(ren);
  const chest = holder(g, 0, 0, -5); BOX(chest, 1.1, .6, .7, 0x4a3320, 0, .3, 0); BOX(chest, 1.14, .14, .74, 0x1d1d24, 0, .62, 0); BOX(chest, .22, .22, .06, RED, 0, .45, .37); BOX(chest, .12, .12, .12, GOLD, 0, .72, 0);
  const rope = BOX(g, .05, .05, 3, 0xc9b27a, 0, .85, -3.5);
  for (const [x, z] of [[-4, -8], [3.5, -7], [-2, -12]]) CONE(g, .8, 1.2, 0x55524e, x, .4, z, 5);
  for (const [x, z, r] of [[-2.2, -7, .5], [2.6, -9, .3]]) { const p = BOX(g, 1.4, .18, .3, 0x3a2412, x, .1, z); p.rotation.y = r; }
  s.upd = (t, u) => { const z = -3.2 + u * .9; ren.position.set(0, 0, z); walk(ren, t, 4.5); ren.userData.armL.rotation.x = -1.2; ren.userData.armR.rotation.x = -1.2; chest.position.z = z - 2.4; chest.rotation.y = .1 * Math.sin(t * 3); rope.position.z = z - 1.2; };
  s.cam = (t, u) => ck(u, [[0, [-2.4, .8, 2.8, 0, 1.0, -4.6]], [4.4, [-1.0, .9, 1.4, 0, 1.1, -4.2]]]);
}

// 2 · 4.4-9.56: Edran, aos 45, à janela; a moeda furada na mão
{
  const s = shot({ id: 'velho', win: [[4.40, 9.56]], bg: 0x0c0a10, fog: [3, 12], hemi: [0x6a5440, 0x14100c, .7], dir: [0xffb060, .7, [2, 3, 3]] });
  const g = s.g; ground(g, 12, 12, T.plank, 2, 0);
  BOX(g, 8, 4, .2, lam({ map: T.wood }), 0, 2, -2.4);
  const win = BOX(g, 1.6, 1.6, .05, basic({ color: 0x8ea4c8 }), -1.3, 2.1, -2.28); BOX(g, 1.8, .1, .1, 0x1c130c, -1.3, 2.1, -2.24); BOX(g, .1, 1.8, .1, 0x1c130c, -1.3, 2.1, -2.24);
  BOX(g, 1.8, .12, .3, 0x1c130c, -1.3, 1.25, -2.2);
  const ed = person({ who: 'velho', k: 1.0 }); ed.position.set(.35, 0, -1.4); ed.rotation.y = -.35; g.add(ed);
  BOX(g, 2.2, .1, 1.1, 0x4a2e18, .9, .9, -.4); for (const [x, z] of [[-.1, -.85], [1.9, -.85], [-.1, .05], [1.9, .05]]) BOX(g, .1, .9, .1, 0x3a2412, x, .45, z);
  const map = BOX(g, .7, .03, .5, lam({ map: T2.map }), 1.0, .97, -.3); map.rotation.y = .3;
  CYL(g, .06, .06, .3, 0xe8e0c8, 1.6, 1.1, -.6, 6); const fl = CONE(g, .04, .1, glow(0xffd070, 0xffa040), 1.6, 1.3, -.6, 4); halo(g, 1.6, 1.32, -.6, .7, 0xffb060);
  const shaft = BOX(g, 1.4, .02, 3.2, basic({ color: 0x8ea4c8, transparent: true, opacity: .12, blending: THREE.AdditiveBlending, depthWrite: false }), -1.1, 1.0, -.9); shaft.rotation.set(-.62, .3, 0);
  const cl = new THREE.PointLight(0xffa850, 1.2, 5); cl.position.set(1.6, 1.5, -.5); g.add(cl);
  const c = coin(ed.userData.armR, .07); c.position.set(0, -.72, .08);
  s.upd = (t, u) => { stand(ed, t, 0); ed.userData.armR.rotation.x = -.9; ed.userData.head.rotation.y = .25; cl.intensity = 1.1 + .15 * Math.sin(t * 9) + .1 * Math.sin(t * 23); fl.scale.y = 1 + .2 * Math.sin(t * 17); };
  s.cam = (t, u) => ck(u, [[0, [1.3, 1.8, 2.4, .2, 1.6, -1.5]], [3.2, [.9, 1.85, .9, .25, 1.75, -1.4]], [5.2, [.75, 1.85, .55, .3, 1.78, -1.4]]]);
}

// 3 · 9.56-12.52: título sobre a planície nevada
{
  const s = shot({ id: 'titulo', win: [[9.56, 12.52]], bg: 0x9aa8c0, fog: [6, 40], hemi: [0xdde8f6, 0x5a6678, 1.0], dir: [0xffe0c0, .7, [-4, 3, 2]], snow: true });
  const g = s.g; ground(g, 120, 120, T.snow, 6, 0);
  for (let i = 0; i < 7; i++) { const x = -30 + i * 10 + hash(i) * 4, h = 6 + hash(i + 3) * 8; CONE(g, 6 + hash(i + 1) * 3, h, 0x7a869c, x, h / 2, -34 - hash(i + 2) * 8, 5); CONE(g, 2.4, 2.6, 0xeef2f6, x, h - 1.2, -34 - hash(i + 2) * 8, 5); }
  pine(g, 2.4, -8, 1.6); pine(g, -5, -14, 1.2); pine(g, 6, -18, 1.0);
  s.cam = (t, u) => ck(u, [[0, [0, 1.2, 4, 0, 2.2, -10]], [3, [0, 2.0, 2.5, 0, 2.8, -10]]]);
}

// 4 · 12.52-16.96 e 21.96-23.9: o mapa de Vhaldoria, maior que a mesa
{
  const s = shot({ id: 'mapa', win: [[12.52, 16.96], [21.96, 23.90]], bg: 0x0e0906, fog: [9, 24], hemi: [0x8a6a48, 0x1a120c, .7], dir: [0xffc080, .8, [2, 6, 3]] });
  const g = s.g;
  BOX(g, 9, .4, 6, lam({ map: T.wood }), 0, -.22, 0);
  const mg = new THREE.PlaneGeometry(MW, MH); mg.rotateX(-Math.PI / 2); add(g, mg, lam({ map: T2.map }), 0, .005, 0);
  const pin = (u, v, name) => { const p = holder(g, mx(u), 0, mz(v)); CYL(p, .03, .03, .5, 0xd8d4c8, 0, .25, 0, 4); BOX(p, .16, .16, .16, RED, 0, .52, 0); const l = sign(p, name, 0x2a1a0e, 0xe6d6ac, .26, 0, .82, 0, 0, 2); l.rotation.x = -.6; p.visible = false; return p; };
  s.pins = [pin(40, 44.5, 'DORNAVEL'), pin(33, 24, 'ARVEND')];
  const lab = (u, v, str, h = .45) => { const m = sign(g, str, 0x4a3218, null, h, mx(u), .02, mz(v), 0, 2); m.rotation.x = -Math.PI / 2; return m; };
  lab(38, 31, 'O CONTINENTE', .42); lab(75, 42, 'SEIRAN', .42); lab(60, 34, 'MAR', .3);
  const cand = []; for (const [x, z] of [[-3.8, 2.2], [3.9, -2.1]]) { CYL(g, .12, .12, .5, 0xe8e0c8, x, .25, z, 6); cand.push(CONE(g, .06, .16, glow(0xffd070, 0xffa040), x, .58, z, 4)); halo(g, x, .62, z, 1.2, 0xffb060); }
  const L1 = new THREE.PointLight(0xffa850, 1.4, 9); L1.position.set(-3.8, 1.2, 2.2); g.add(L1);
  const L2 = new THREE.PointLight(0xffa850, 1.0, 9); L2.position.set(3.9, 1.2, -2.1); g.add(L2);
  s.upd = (t) => { L1.intensity = 1.3 + .2 * Math.sin(t * 8); L2.intensity = .9 + .2 * Math.sin(t * 7 + 1); s.pins[0].visible = t > 15.9; s.pins[1].visible = t > 16.25; for (const p of s.pins) p.scale.setScalar(.8 + .2 * Math.sin(t * 3)); };
  const D = [mx(40), mz(40)], S = [mx(75), mz(31)];
  s.cam = (t) => t < 20 ? ck(t, [[12.52, [mx(38), 2.2, mz(30) + .9, mx(38), 0, mz(30)]], [15.2, [0, 12.5, 6.2, 0, 0, -.3]], [15.6, [0, 12.5, 6.2, 0, 0, -.3]], [16.96, [D[0], 4.2, D[1] + 2.6, D[0], 0, D[1] - .3]]])
    : ck(t, [[21.96, [D[0], 4.2, D[1] + 2.6, D[0], 0, D[1] - .3]], [23.9, [S[0], 3.6, S[1] + 2.4, S[0], 0, S[1] - .2]]]);
}

// 5 · 16.96-21.96: as cicatrizes do Dia em que Vhaldoria Sangrou
{
  const s = shot({ id: 'cicatriz', win: [[16.96, 21.96]], bg: 0x4a3a3a, fog: [5, 32], hemi: [0xb8a0a0, 0x2a2024, .9], dir: [0xffc0a0, .7, [-4, 4, 2]], snow: true });
  const g = s.g; ground(g, 80, 80, T2.ash, 5, 0);
  for (let i = 0; i < 14; i++) { const z = -2 - i * 2.2, x = .6 * Math.sin(i * .9); const r = BOX(g, .5 + .2 * hash(i), .06, 2.4, glow(RED, 0x8a1418), x, .02, z); r.rotation.y = .3 * Math.sin(i * 1.7); }
  for (let i = 0; i < 18; i++) { const z = -2 - i * 1.6, sd = i % 2 ? 1 : -1; const b = BOX(g, .8, .6 + hash(i) * .6, .8, lam({ map: T.stone }), sd * (1.6 + hash(i + 4) * 4), .3, z); b.rotation.y = hash(i) * 2; }
  tower(g, -4.5, -14, 6, true); tower(g, 5.5, -22, 4, true);
  for (let i = 0; i < 6; i++) deadTree(g, (i % 2 ? 1 : -1) * (3 + hash(i + 8) * 5), -6 - i * 3.5, 1 + hash(i) * .4);
  const mk = holder(g, 1.7, 0, -5); BOX(mk, 1.4, 1.2, .3, lam({ map: T.stone }), 0, .6, 0); sign(mk, '1227', 0xe8e0d0, null, .38, 0, .7, .16, 0, 2);
  const rl = new THREE.PointLight(0xff3a24, 1.2, 8); rl.position.set(0, .6, -6); g.add(rl); for (let i = 0; i < 5; i++) halo(g, .6 * Math.sin(i * 1.8), .3, -2 - i * 4.4, 2.2, 0xff3020);
  s.upd = (t) => { rl.intensity = 1.0 + .3 * Math.sin(t * 2.2); };
  s.cam = (t, u) => ck(u, [[0, [-.6, 1.4, 1.5, .8, .8, -6]], [2.6, [.2, 1.6, -1.2, 1.2, .9, -7]], [5, [0, 3.6, -2.5, 0, .4, -16]]]);
}

// 6 · 23.9-27.68: Seiran, do outro lado do mar
{
  const s = shot({ id: 'seiran', win: [[23.90, 27.68]], bg: 0xe0906a, fog: [10, 60], hemi: [0xffd8b0, 0x3a3a5a, 1.0], dir: [0xffb080, 1.0, [-5, 4, -3]] });
  const g = s.g; const sea = seaMesh(g, 120, 30, 18, 0, -20, T.sea, 0xd8c0b0);
  for (const [x, z, r, h, c] of [[-14, -40, 10, 7, 0x4e6a3a], [12, -46, 12, 9, 0x4a6040], [26, -60, 9, 6, 0x3e5a38], [-30, -62, 9, 5, 0x3e5a38]]) CONE(g, r, h, c, x, h / 2 - .4, z, 6);
  CONE(g, 13, 16, 0x8a8aa8, 2, 7.6, -80, 6); CONE(g, 4.4, 5, 0xf2f2f8, 2, 13.4, -80, 6);
  pagoda(g, -12, -36, 5, 1.3); pagoda(g, 13, -40, 3, 1.0);
  torii(g, 0, -14, 1.3);
  for (let i = 0; i < 8; i++) lantern(g, -6 + i * 1.7, .7 + .2 * Math.sin(i), -9 - (i % 3) * 2, 0xffb060, 0xcc5a20, .7);
  const sun = add(g, new THREE.CylinderGeometry(5, 5, .1, 12), basic({ color: 0xfff0c0, fog: false }), 18, 10, -95); sun.rotation.x = Math.PI / 2;
  s.upd = (t) => sea.userData.wave(t, .7);
  s.cam = (t, u) => ck(u, [[0, [-6, 2.4, 6, 0, 3.2, -30]], [3.8, [3, 2.0, 2, 0, 3.4, -30]]]);
}

// 7 · 27.68-33.2: Ren Takamine, samurai de Seiran
{
  const s = shot({ id: 'ren', win: [[27.68, 33.20]], bg: 0xb8705a, fog: [6, 36], hemi: [0xffc8a0, 0x3a3a4a, 1.0], dir: [0xffb070, 1.0, [-3, 4, 4]] });
  const g = s.g; const sea = seaMesh(g, 90, 24, 14, -.6, -10, T.sea, 0xd8b8a8);
  for (let i = 0; i < 8; i++) BOX(g, 2.6, .14, .5, lam({ map: T.plank }), 0, .1, 2 - i * .55);
  for (const x of [-1.2, 1.2]) for (let i = 0; i < 3; i++) { CYL(g, .12, .12, 1.6, 0x3a2412, x, -.3, 1.6 - i * 1.6, 6); }
  lantern(g, 1.2, .9, -1.2, 0xffb060, 0xcc5a20, .7);
  const ren = REN(); ren.position.set(0, .17, -1); g.add(ren);
  const sh = ship(g, { trim: 0xe8e2d4, sail: 0xe8e2d4 }); sh.s.position.set(-6, -.4, -14); sh.s.rotation.y = .4;
  s.upd = (t, u) => { sea.userData.wave(t, .6); stand(ren, t, 0); ren.userData.head.rotation.y = .1 * Math.sin(t * .6); };
  s.cam = (t) => ck(t, [[27.68, [.4, 1.5, 2.6, 0, 1.4, -1]], [29.9, [.25, 1.82, .5, 0, 1.78, -1]], [30.5, [-1.1, 1.15, .4, -.3, 1.0, -1.0]], [31.6, [-1.15, 1.1, .3, -.3, .98, -1.0]], [32.3, [.2, 1.82, .4, 0, 1.78, -1]], [33.2, [.18, 1.82, .3, 0, 1.78, -1]]]);
}

// 8 · 33.2-39.28: a Garça Branca, o navio do tributo
{
  const s = shot({ id: 'garca', win: [[33.20, 39.28]], bg: 0x9aaab8, fog: [8, 50], hemi: [0xe8f0f8, 0x3a4a5a, 1.1], dir: [0xfff0d8, .9, [-4, 6, 4]] });
  const g = s.g; const sea = seaMesh(g, 120, 30, 18, 0, -10, T.sea);
  const sh = ship(g, { hull: 0xe6e0d0, trim: RED, sail: lam({ map: T2.crane }) }); sh.s.rotation.y = Math.PI / 2;
  sh.sail.material = lam({ map: T2.crane }); sh.sail.scale.set(1, 1.2, 1.3);
  const crates = []; for (let i = 0; i < 4; i++) crates.push(BOX(sh.s, .6, .6, .6, 0x5a3a22, -2.2 + i * .7, 1.3, 0));
  BOX(sh.s, .25, .25, .62, RED, -1.5, 1.3, 0);
  const ren = REN(); ren.scale.setScalar(.9); ren.position.set(1.6, 1.0, .3); ren.rotation.y = -Math.PI / 2; sh.s.add(ren);
  for (const [x, z] of [[-20, -30], [24, -40]]) CONE(g, 6, 4, 0x6a7a80, x, 1, z, 5);
  s.upd = (t, u) => { sea.userData.wave(t); sh.s.position.set(-3 + u * .8, .1 * Math.sin(t * 1.3), -8); sh.s.rotation.z = .04 * Math.sin(t * 1.1); stand(ren, t, 0); };
  s.cam = (t, u) => ck(u, [[0, [6, 2.6, 4, -3, 2.4, -8]], [3.5, [2, 3.2, 3, -1, 2.6, -8]], [6.1, [0, 5, 6, 0, 2.2, -8]]]);
}

// 9 · 39.28-45.84: a tempestade parte o navio; a tripulação se salva; a carga afunda
{
  const s = shot({ id: 'tempestade', win: [[39.28, 45.84]], bg: 0x141a24, fog: [5, 30], hemi: [0x6a7890, 0x101218, .7], dir: [0xa0b0d0, .5, [-3, 6, 3]], rain: true });
  const g = s.g; const sea = seaMesh(g, 100, 30, 16, 0, -10, T.sea, 0x6a7a88);
  const bow = holder(g, 0, 0, -10), stern = holder(g, 0, 0, -10);
  BOX(bow, 3.4, 1.3, 2.2, 0xd8d2c4, 1.8, .2, 0); BOX(bow, 3.6, .2, 2.6, 0x2c1c10, 1.8, .9, 0); BOX(bow, 2.2, 1.1, 2, 0x5a3a22, 2.4, 1.3, 0); BOX(bow, 3.4, .12, 2.25, RED, 1.8, .62, 0);
  BOX(stern, 3.4, 1.3, 2.2, 0xd8d2c4, -1.8, .2, 0); BOX(stern, 3.6, .2, 2.6, 0x2c1c10, -1.8, .9, 0); BOX(stern, 3.4, .12, 2.25, RED, -1.8, .62, 0);
  const mast = BOX(stern, .22, 5.5, .22, 0x3a2412, -.6, 3.4, 0); const sail = BOX(stern, .06, 3, 2.4, lam({ map: T2.crane }), -.8, 3.9, 0);
  const crates = []; for (let i = 0; i < 5; i++) crates.push(BOX(g, .6, .6, .6, 0x5a3a22, -1 + i * .5, .6, -10 + (i % 2) * .6));
  const boat = holder(g, 5, 0, -4); BOX(boat, 2, .4, .9, 0x5a3a22, 0, .1, 0); for (let i = 0; i < 4; i++) { BOX(boat, .22, .5, .22, [0x6a6f78, 0x4a3a2c, 0x5a5a6a, 0x2b3f6b][i], -.7 + i * .45, .55, 0); BOX(boat, .2, .2, .2, 0xd2a06e, -.7 + i * .45, .9, 0); }
  // embaixo d'água: o baú do tributo afundando
  const under = holder(g, 0, -30, -6); const ch = holder(under); BOX(ch, 1.1, .6, .7, 0x4a3320, 0, .3, 0); BOX(ch, 1.14, .14, .74, 0x1d1d24, 0, .62, 0); BOX(ch, .22, .22, .06, RED, 0, .45, .37);
  const bub = []; for (let i = 0; i < 14; i++) bub.push(BOX(under, .08, .08, .08, basic({ color: 0xa8d0d8 }), 0, 0, 0));
  BOX(under, 40, .2, 40, 0x1a2a2a, 0, -4, 0);
  s.upd = (t, u) => {
    sea.userData.wave(t, 2.2);
    const br = sm(41.0, 42.4, t);
    bow.position.set(br * 1.2, -br * 1.4 + .3 * Math.sin(t * 2), -10); bow.rotation.set(0, 0, br * .55 + .1 * Math.sin(t * 1.6));
    stern.position.set(-br * 1.0, -br * 1.6 + .3 * Math.sin(t * 2 + 1), -10); stern.rotation.set(0, 0, -br * .5 + .1 * Math.sin(t * 1.4));
    crates.forEach((c, i) => { c.position.y = .6 + .3 * Math.sin(t * 2 + i) - br * (1 + i * .3) - sm(42.4, 44.5, t) * 2; c.rotation.z = br * (i - 2) * .3; });
    boat.position.set(5 - sm(42.7, 44.3, t) * 2.5, .3 + .3 * Math.sin(t * 1.8), -4); boat.visible = t > 42.6;
    const flash = Math.max(0, 1 - Math.abs(t - 40.5) * 6) + Math.max(0, 1 - Math.abs(t - 41.4) * 5) + Math.max(0, 1 - Math.abs(t - 43.6) * 7);
    const uw = t > 44.36; under.visible = uw; sea.visible = !uw; bow.visible = stern.visible = !uw;
    s.bgc = uw ? 0x0a2a32 : flash > .3 ? 0xd8e0f0 : 0x141a24; s.fogc = uw ? [1, 9] : [5, 30]; s.hint = uw ? .8 : .7 + flash * 1.6; s.rain = !uw;
    ch.position.y = 2 - (t - 44.36) * 1.3; ch.rotation.set(.3 * Math.sin(t), t * .3, .2);
    bub.forEach((b, i) => { const y = ((t * 1.6 + hash(i) * 6) % 6) - 2; b.position.set((hash(i + 3) - .5) * 1.6, y, (hash(i + 5) - .5) * 1.2); });
  };
  s.cam = (t) => t > 44.36 ? ck(t, [[44.36, [1.6, 1.6, 3.2, 0, .6, 0]], [45.84, [1.0, .4, 2.6, 0, -.6, 0]]].map(([a, c]) => [a, [c[0], c[1] - 30, c[2] - 6, c[3], c[4] - 30, c[5] - 6]]))
    : t > 42.6 ? ck(t, [[42.6, [9, 2.4, 2, 4, .8, -4]], [44.36, [8, 2.0, 1, 3, .8, -4]]])
      : ck(t, [[39.28, [-5, 3, 4, 0, 2, -10]], [41.0, [-2, 2.6, 3, 0, 1.8, -10]], [42.6, [-1, 2.0, 2, 0, .8, -10]]]);
}

// 10 · 45.84-51.32: o ábaco; o selo vermelho marca 2.400
{
  const s = shot({ id: 'abaco', win: [[45.84, 51.32]], bg: 0x1a1210, fog: [4, 14], hemi: [0x6a5038, 0x201410, .8], dir: [0xffb060, .9, [2, 4, 3]] });
  const g = s.g; BOX(g, 8, .3, 5, 0x6a4326, 0, -.15, 0);
  const frame = holder(g, -.9, .55, -.2); frame.rotation.x = -.5;
  BOX(frame, 2.2, .12, .5, 0x3a2412, 0, .62, 0); BOX(frame, 2.2, .12, .5, 0x3a2412, 0, -.62, 0); BOX(frame, .12, 1.3, .5, 0x3a2412, -1.1, 0, 0); BOX(frame, .12, 1.3, .5, 0x3a2412, 1.1, 0, 0); BOX(frame, 2.1, .06, .1, 0x3a2412, 0, .2, 0);
  const beads = [];
  for (let r = 0; r < 6; r++) { const x = -.85 + r * .34; BOX(frame, .04, 1.2, .04, 0x1b1208, x, 0, 0); for (let b = 0; b < 4; b++) { const m = BOX(frame, .24, .16, .24, RED, x, 0, 0); m.userData = { r, b }; beads.push(m); } }
  const paper = holder(g, 1.4, .02, .5); BOX(paper, 1.6, .02, 1.1, lam({ map: T.paper }), 0, 0, 0); const num = sign(paper, '2.400', 0x2a1a0e, null, .34, 0, .03, -.15, 0, 2); num.rotation.x = -Math.PI / 2;
  const mark = BOX(paper, .5, .02, .5, RED, .4, .025, .25); mark.visible = false;
  const stamp = holder(g, 1.8, 2, .75); BOX(stamp, .5, .16, .5, RED, 0, 0, 0); BOX(stamp, .2, .5, .2, 0x3a2412, 0, .33, 0);
  const lamp = BOX(g, .5, .7, .5, glow(0xffc070, 0xaa6a20), -2.8, .4, -1.6);
  s.upd = (t, u) => {
    for (const m of beads) { const { r, b } = m.userData; m.position.y = .5 - b * .17 - sm(0, 1.7, u - r * .12) * .2; }
    const st = sm(48.0, 48.35, t) - sm(48.6, 49.2, t); stamp.position.y = lerp(2, .2, st); mark.visible = t > 48.33;
  };
  s.cam = (t) => ck(t, [[45.84, [-1.6, 2.2, 3.6, -.8, .6, -.3]], [47.9, [-.4, 2.0, 2.8, -.2, .6, -.2]], [48.2, [1.5, 2.4, 2.2, 1.5, 0, .4]], [51.32, [1.4, 1.8, 1.6, 1.4, 0, .4]]]);
}

// 11 · 51.32-57.16: duas semanas depois, chega a Contadora do Império
{
  const s = shot({ id: 'porto', win: [[51.32, 57.16]], bg: 0x8a6a6a, fog: [8, 40], hemi: [0xe0c0b0, 0x3a3a4a, 1.0], dir: [0xffb890, .8, [-5, 5, 4]], snow: true });
  const g = s.g; ground(g, 80, 80, T.cobble, 4, 0);
  BOX(g, 80, .1, 40, mat(0x3a6070), 0, -.4, -26);
  for (let i = 0; i < 6; i++) house(g, -16 + i * 6.4, 6 + hash(i) * 2, 3 + hash(i + 2), 0x6a2a2a);
  for (let i = 0; i < 10; i++) BOX(g, 2.4, .16, .6, lam({ map: T.plank }), 0, .1, -6 - i * .62);
  const imp = ship(g, { hull: 0x1b1b22, trim: RED, sail: 0x4a1a1e }); imp.s.position.set(3, -.3, -10); imp.s.rotation.y = Math.PI / 2;
  for (let i = 0; i < 5; i++) lantern(imp.s, -2.6 + i * 1.3, 1.6, 1.2, 0xff7050, 0xcc2a20, .7);
  const plank = BOX(g, 1.0, .08, 3.2, 0x5a3a22, 1.6, .5, -9.4); plank.rotation.z = .25; plank.rotation.y = 0;
  const setsu = person({ who: 'setsu', hat: 'court', skirt: true }); g.add(setsu);
  const abacus = holder(setsu.userData.armL, 0, -.66, .1); BOX(abacus, .1, .3, .45, 0x3a2412, 0, 0, 0); for (let i = 0; i < 3; i++) BOX(abacus, .13, .06, .06, RED, 0, -.08 + i * .08, .1);
  for (const x of [-.8, .8]) { const gd = person({ who: 'ren', face: 'setsu', hat: 'straw' }); gd.position.set(x, 0, -9.5); gd.scale.setScalar(.95); g.add(gd); s['g' + x] = gd; }
  s.upd = (t, u) => { const k = sm(0, 4.2, u); setsu.position.set(0, 0, lerp(-9.2, -4.0, k)); setsu.rotation.y = 0; if (k < 1) walk(setsu, t, 4); else stand(setsu, t, 1); setsu.userData.armL.rotation.x = -.6; for (const x of [-.8, .8]) { const gd = s['g' + x]; gd.position.z = lerp(-10.2, -5.0, k); if (k < 1) walk(gd, t + x, 4); else stand(gd, t, x); } };
  s.cam = (t, u) => ck(u, [[0, [-4, 3, 2, 1, 1.5, -9]], [3.5, [-1.6, 1.8, -.8, 0, 1.6, -4.4]], [5.84, [-.6, 1.85, -2.2, 0, 1.75, -4.0]]]);
}

// 12 · 57.16-61.52: quarenta dias; cada dia de atraso, mais dez coroas
{
  const s = shot({ id: 'prazo', win: [[57.16, 61.52]], bg: 0x120d0a, fog: [4, 16], hemi: [0x6a5038, 0x1a120e, .7], dir: [0xffa850, 1.0, [1, 3, 4]] });
  const g = s.g; BOX(g, 7.4, 5.2, .3, lam({ map: T.plank }), 0, 2.4, -.2);
  const notch = [];
  for (let i = 0; i < 40; i++) { const x = -3 + (i % 8) * .86, y = 3.6 - ((i / 8) | 0) * .62; notch.push(BOX(g, .3, .46, .06, 0xc9a870, x, y, 0)); }
  const plus = sign(g, '+10 POR DIA', RED, 0xe9dcc0, .5, 0, 4.4, .1, 0, 2); plus.visible = false;
  s.upd = (t, u) => { notch.forEach((m, i) => { const done = sm(0, 1.6, u) * 40 > i; m.material = done ? mat(RED) : mat(0xc9a870); m.scale.y = done ? .5 : 1; }); plus.visible = t > 59.2; plus.scale.setScalar(1 + .06 * Math.sin(t * 6)); };
  s.cam = (t, u) => ck(u, [[0, [-.8, 2.9, 10.5, 0, 2.6, 0]], [4.36, [.4, 2.2, 8.4, 0, 2.0, 0]]]);
}

// 13 · 61.52-69.36: Hana, de penhor na corte
{
  const s = shot({ id: 'corte', win: [[61.52, 69.36]], bg: 0x8a98ac, fog: [5, 34], hemi: [0xdbe4f2, 0x5a5a68, 1.0], dir: [0xffe6c8, .8, [-2, 5, 3]], snow: true });
  const g = s.g; ground(g, 60, 60, T.snow, 6, 0);
  for (const x of [-2.4, 2.4]) { BOX(g, .5, 5, .5, 0x8a2428, x, 2.5, -6); BOX(g, .7, .3, .7, 0x1b1b24, x, .15, -6); }
  BOX(g, 7, .45, .7, 0x1b1b24, 0, 5.2, -6); BOX(g, 6, .3, .5, 0x8a2428, 0, 4.6, -6);
  CONE(g, 4.6, 1.6, 0x23232f, 0, 6.2, -6, 4).rotation.y = Math.PI / 4;
  const dL = BOX(g, 2.2, 4.2, .12, lam({ map: T.shoji }), -1.1, 2.2, -6.2), dR = BOX(g, 2.2, 4.2, .12, lam({ map: T.shoji }), 1.1, 2.2, -6.2);
  for (let i = 0; i < 3; i++) { const w = 14 - i * 3.2, y = 3 + i * 3; BOX(g, w * .8, 3, w * .4, 0x8a2428, 0, y - 1.5 + 1.5, -18); const r = CONE(g, w * .7, 1.8, 0x1b1b24, 0, y + 1.6, -18, 4); r.rotation.y = Math.PI / 4; r.scale.z = .55; }
  for (const x of [-4, 4]) { BOX(g, .8, 3.2, .8, 0x55524e, x, 1.6, -6); lantern(g, x, 3.6, -6, 0xffc070, 0xaa6a20, 1); }
  const hana = person({ who: 'hana', skirt: true, sash: RED, k: .86 }); hana.position.set(0, 0, -4.4); g.add(hana);
  const gL = person({ who: 'setsu', face: 'setsu', hat: 'court' }); gL.position.set(-1.5, 0, -5.2); g.add(gL);
  s.upd = (t, u) => { stand(hana, t, 3); stand(gL, t, 1); const back = sm(65.6, 67.6, t); hana.position.z = lerp(-4.4, -6.8, back); hana.rotation.y = back > 0 ? Math.PI * sm(65.6, 66.2, t) : .25 * Math.sin(u * .9); if (back > 0 && back < 1) walk(hana, t, 4); gL.position.z = lerp(-5.2, -7.0, back); const cl = sm(67.6, 69.0, t); dL.position.x = lerp(-3.3, -1.1, cl); dR.position.x = lerp(3.3, 1.1, cl); hana.visible = cl < .9; gL.visible = cl < .9; };
  s.cam = (t) => ck(t, [[61.52, [-1.4, .9, .6, 0, 1.2, -4.4]], [64.8, [.1, 1.45, -2.6, 0, 1.5, -4.4]], [65.6, [.1, 1.5, -2.5, 0, 1.5, -4.4]], [69.36, [0, 3.2, 8, 0, 4.2, -12]]]);
}

// 14 · 69.36-75: Edran aos 20, rastreador das Planícies de Arvend, sem um tostão
{
  const s = shot({ id: 'estrada', win: [[69.36, 75.00]], bg: 0xaab7c8, fog: [5, 26], hemi: [0xdde8f6, 0x5a6678, 1.1], dir: [0xfff0e0, .7, [3, 6, 2]], snow: true });
  const g = s.g; ground(g, 60, 60, T.snow, 6, 0);
  for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (4 + hash(i) * 8), z = -2 - i * 1.2; pine(g, x, z, .8 + hash(i + 9) * .6); }
  for (let i = 0; i < 10; i++) BOX(g, 1.6, .02, 1.2, 0xc3cfdd, 0, .02, -i * 3 - 1);
  const ed = EDRAN(); g.add(ed);
  s.upd = (t, u) => { const k = sm(0, 4.3, u); ed.position.set(0, 0, lerp(-10, -3.6, k)); ed.rotation.y = 0; if (u < 4.3) walk(ed, t, 6); else { stand(ed, t, 0); const sh = sm(4.35, 4.8, u); ed.userData.armL.rotation.z = -.8 * sh; ed.userData.armR.rotation.z = .8 * sh; ed.userData.armL.rotation.x = ed.userData.armR.rotation.x = -.3 * sh; } };
  s.cam = (t, u) => ck(u, [[0, [.2, 1.3, .2, 0, 1.4, -6]], [4.3, [.15, 1.75, -1.8, 0, 1.72, -3.6]], [5.64, [.1, 1.78, -2.3, 0, 1.75, -3.6]]]);
}

// 15 · 75-81.32: a última moeda: da mão de Ren para a de Edran, e vinte e cinco invernos depois
{
  const s = shot({ id: 'moeda', win: [[75.00, 81.32]], bg: 0xaab7c8, fog: [5, 26], hemi: [0xdde8f6, 0x5a6678, 1.1], dir: [0xfff0e0, .8, [3, 6, 2]], snow: true });
  const g = s.g; const road = holder(g); ground(road, 60, 60, T.snow, 6, 0);
  for (let i = 0; i < 16; i++) pine(road, (i % 2 ? 1 : -1) * (4 + hash(i) * 6), -2 - i * 1.4, 1);
  const ren = REN(); ren.position.set(-.8, 0, -5); ren.rotation.y = Math.PI / 2 + .25; road.add(ren);
  const ed = EDRAN(); ed.position.set(.8, 0, -5); ed.rotation.y = -Math.PI / 2 - .25; road.add(ed);
  const macro = holder(g, 0, 0, 0); const hy = hand(macro, 0xe0ac80, 0x6b4a2f); hy.position.set(0, 0, 0);
  const old = holder(g, 0, 0, 0); const ho = hand(old, 0xc8946c, 0x2f3e34);
  const c = coin(g, .2);
  const room = holder(g); BOX(room, 30, 30, .2, 0x120c08, 0, 0, -6);
  const cl = new THREE.PointLight(0xffa850, 2.0, 6); cl.position.set(.8, 1.2, .8); room.add(cl);
  s.upd = (t, u) => {
    const ph = t < 77.25 ? 0 : t < 79.72 ? 1 : 2;
    road.visible = ph === 0; macro.visible = ph === 1; old.visible = ph === 2; room.visible = ph === 2;
    s.bgc = ph === 2 ? 0x0c0806 : ph === 1 ? 0x9aa8bc : 0xaab7c8; s.hint = ph === 2 ? .35 : 1.1; s.snow = ph === 0; s.fogc = ph === 2 ? [3, 14] : [5, 26];
    if (ph === 0) { stand(ren, t, 0); stand(ed, t, 2); const k = sm(75.6, 76.6, t); ren.userData.armR.rotation.x = -1.3 * k; ed.userData.armL.rotation.x = -1.1 * sm(76.0, 76.9, t); c.position.set(-.05, 1.25, -4.75); c.scale.setScalar(.35); c.rotation.set(0, t * 3, 0); c.visible = k > .6; }
    else if (ph === 1) { c.visible = true; c.scale.setScalar(1); const f = sm(77.25, 78.6, t); c.position.set(0, lerp(1.6, .14, f), lerp(-.3, -.1, f)); c.rotation.set(f > .98 ? Math.PI / 2 : t * 9, f > .98 ? 0 : t * 2, 0); }
    else { c.visible = true; c.scale.setScalar(1); c.position.set(0, .14, -.1); c.rotation.set(Math.PI / 2, 0, 0); cl.intensity = 1.8 + .25 * Math.sin(t * 9); }
  };
  s.cam = (t) => t < 77.25 ? ck(t, [[75, [-1.7, 1.8, -3.5, .7, 1.7, -5]], [77.25, [-1.0, 1.5, -3.6, 0, 1.3, -4.9]]]) : t < 79.72 ? ck(t, [[77.25, [.4, 1.5, .9, 0, .4, -.2]], [79.72, [.3, 1.2, .7, 0, .1, -.15]]]) : ck(t, [[79.72, [.3, 1.2, .7, 0, .1, -.15]], [81.32, [.2, .9, .6, 0, .1, -.15]]]);
}

// 16 · 81.32-84.2: um contrato de caça paga 25; 84.2-89.32: noventa e seis contratos
{
  const s = shot({ id: 'quadro', win: [[81.32, 84.20]], bg: 0x2a3446, fog: [5, 20], hemi: [0x9fb0cc, 0x3a3a48, .9], dir: [0xffd8a0, .9, [2, 4, 4]] });
  const g = s.g; ground(g, 30, 30, T.cobble, 4, 0);
  for (const x of [-2.2, 2.2]) BOX(g, .3, 3.6, .3, 0x3a2412, x, 1.8, -.6);
  BOX(g, 5.2, 2.6, .2, lam({ map: T.wood }), 0, 2.2, -.7);
  for (const [x, y, r] of [[-1.7, 2.6, .1], [-1.5, 1.7, -.08], [1.7, 1.8, .12], [1.55, 2.8, -.1]]) { const p = BOX(g, .9, 1.1, .03, 0xcdbf9a, x, y, -.58); p.rotation.z = r; }
  const big = BOX(g, 1.9, 2.1, .04, lam({ map: T.paper }), 0, 2.2, -.55);
  sign(g, '25', 0x2a1a0e, null, 1.0, 0, 2.5, -.52); CYL(g, .36, .36, .05, gold(), 0, 1.6, -.5, 8).rotation.x = Math.PI / 2;
  CYL(g, .2, .2, .04, RED, .55, 1.15, -.5, 8).rotation.x = Math.PI / 2;
  s.upd = (t) => { big.rotation.z = .03 * Math.sin(t * 2); };
  s.cam = (t, u) => ck(u, [[0, [-2, 1.6, 5.5, 0, 2.1, -.5]], [2.88, [-.2, 2.1, 3.4, 0, 2.1, -.5]]]);
}
{
  const s = shot({ id: 'noventa', win: [[84.20, 89.32]], bg: 0x8a98ae, fog: [6, 30], hemi: [0xc8d4e8, 0x3a3a48, 1.0], dir: [0xffe8c8, .9, [2, 6, 4]], snow: true });
  const g = s.g; ground(g, 40, 40, T.snow, 6, 0);
  const st = []; for (let i = 0; i < 96; i++) st.push(coinStack(g, .01, -5.5 + (i % 12), -3 - ((i / 12) | 0), .26));
  const l96 = sign(g, '96', 0xffffff, 0x14141c, 2.0, 0, 3.6, -9, 0, 3); const l2 = sign(g, '2 POR DIA', RED, 0xe9dcc0, .7, 0, 2.3, -9, 0, 2);
  s.upd = (t, u) => { st.forEach((m, i) => { const k = clamp((u / 2.6) * 96 - i, 0, 1); const h = .12 + .34 * k; m.scale.y = k > 0 ? h : .001; m.position.y = k > 0 ? h / 2 : -1; }); l96.visible = u > 1.4; l2.visible = t > 87.1; };
  s.cam = (t, u) => ck(u, [[0, [-1, 7.5, 2, 0, 0, -6.5]], [2.9, [1.2, 6.2, 1.2, 0, 0, -6.5]], [5.12, [0, 4.4, 3.4, 0, 1.4, -5]]]);
}

// 17 · 89.32-91.44: era impossível; e ele sabia
{
  const s = shot({ id: 'penhasco', win: [[89.32, 91.44]], bg: 0x141c30, fog: [6, 60], hemi: [0x5a6a9a, 0x14141e, .8], dir: [0xb0c0e8, .7, [-3, 5, -4]], snow: true });
  const g = s.g; BOX(g, 8, 6, 8, lam({ map: T.snow, color: 0x8a96b8 }), 0, -3, 0);
  BOX(g, 200, .1, 200, mat(0x1e3040), 0, -14, -40);
  const moon = add(g, new THREE.CylinderGeometry(3, 3, .1, 12), basic({ color: 0xe8ecf8, fog: false }), -10, 14, -70); moon.rotation.x = Math.PI / 2;
  const ren = REN(); ren.position.set(0, 0, -3.4); ren.rotation.y = Math.PI; g.add(ren);
  s.upd = (t) => stand(ren, t, 0);
  s.cam = (t, u) => ck(u, [[0, [1.2, 1.4, 1.5, 0, 1.0, -8]], [2.12, [.6, 1.6, .2, 0, 1.0, -8]]]);
}

// 18 · 91.44-96.88: Baldur Hesk, o agiota, e os 20% a cada 10 dias
{
  const s = shot({ id: 'agiota', win: [[91.44, 96.88]], bg: 0x14100e, fog: [4, 16], hemi: [0xa07850, 0x3a2a20, 1.1], dir: [0xffa850, 1.0, [2, 4, 4]] });
  const g = s.g; ground(g, 20, 20, T.plank, 2, 0);
  BOX(g, 14, 6, .3, lam({ map: T.wood }), 0, 3, -5); BOX(g, .3, 6, 10, lam({ map: T.wood }), -6, 3, 0); BOX(g, .3, 6, 10, lam({ map: T.wood }), 6, 3, 0);
  BOX(g, 5.4, 1.1, 1.3, 0x3a2412, 0, .55, -2.4); BOX(g, 5.6, .14, 1.5, 0x5a3a1c, 0, 1.15, -2.4);
  const bal = person({ who: 'baldur', w: 1.55, k: 1.0 }); bal.position.set(0, 0, -3.9); g.add(bal);
  for (const x of [-2.6, -1.6, 2.2]) { BOX(g, .6, .2, .5, 0x3a2a1c, x, 1.32, -2.4); BOX(g, .66, .06, .56, GOLD, x, 1.44, -2.4); }
  const bag = BOX(g, .5, .46, .4, 0x7a5a30, 0, 1.4, -2.2);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { BOX(g, 1.1, .7, .9, 0x4a3320, -4.2 + j * 1.5, .35 + i * .72, -4.4); BOX(g, 1.14, .14, .94, GOLD, -4.2 + j * 1.5, .78 + i * .72, -4.4); }
  lantern(g, 2.8, 2.6, -3.4);
  const board = holder(g, 0, 3.4, -4.7); BOX(board, 3.8, 1.9, .1, 0x1b1b22, 0, 0, 0); sign(board, '20%', RED, null, 1.0, -.7, .25, .08, 0, 3); sign(board, '10 DIAS', 0xf0e6c8, null, .42, .1, -.5, .08, 0, 2);
  s.upd = (t, u) => { stand(bal, t, 4); bal.userData.armR.rotation.x = -.9 * sm(.2, 1.2, u) + .6 * sm(2.4, 3.0, u); bag.position.z = lerp(-2.7, -2.0, sm(.8, 3.0, u)); board.visible = t > 94.6; };
  s.cam = (t) => t < 94.8 ? ck(t, [[91.44, [-1.4, 2.3, 2.8, 0, 1.85, -3.9]], [94.8, [.4, 2.35, -.6, 0, 1.85, -3.9]]]) : ck(t, [[94.8, [1.2, 2.8, 2.4, -.2, 3.2, -4.7]], [96.88, [0, 3.0, 1.5, -.2, 3.2, -4.7]]]);
}

// 19 · 96.88-101.56: juro sobre juro: a dívida passa do dobro
{
  const s = shot({ id: 'dobra', win: [[96.88, 101.56]], bg: 0x161a26, fog: [6, 26], hemi: [0x8090b0, 0x2a2a3a, .9], dir: [0xffd8a0, 1.0, [2, 6, 4]] });
  const g = s.g; ground(g, 40, 40, T.cobble, 4, 0);
  coinStack(g, 2.4, -1.6, -5, .55); const Rr = coinStack(g, 2.4, 1.6, -5, .55);
  sign(g, '2400', 0xffffff, 0x14141c, .8, -1.6, 3.4, -4.6, 0, 3);
  const lab = sign(g, '4977', 0xffffff, 0x14141c, .8, 1.6, 6.4, -4.6, 0, 3);
  const days = ['DIA 10', 'DIA 20', 'DIA 30', 'DIA 40'].map((d) => { const m = sign(g, d, RED, 0xe9dcc0, .5, 1.6, 0, -4.3, 0, 2); m.visible = false; return m; });
  const H = [2.4, 2.88, 3.456, 4.147, 4.977];
  s.upd = (t, u) => { const v = u * 3.4 / 4.68; let h = H[0]; for (let i = 0; i < 4; i++) h = lerp(h, H[i + 1], sm(.35 + i * .65, .7 + i * .65, v)); Rr.scale.y = h; Rr.position.y = h / 2; lab.position.y = h + .9; days.forEach((m, i) => { m.visible = v > .35 + i * .65 && v < .35 + (i + 1) * .65 + .2; m.position.y = h * .5 + 1.2; }); };
  s.cam = (t, u) => ck(u, [[0, [0, 2.2, 3.5, 0, 2.0, -5]], [4.68, [0, 3.6, 9.5, 0, 3.4, -5]]]);
}

// 20 · 101.56-106.16: Ren recusa e sai para a neve; 106.16-108.72: dorme sentado no gelo
{
  const s = shot({ id: 'recusa', win: [[101.56, 106.16]], bg: 0x1a2238, fog: [5, 26], hemi: [0x6a7aa8, 0x1a1a2c, .9], dir: [0x9ab0e0, .6, [-3, 6, 3]], snow: true });
  const g = s.g; ground(g, 60, 60, T.snow, 6, 0, 0x8a96b8);
  for (let i = 0; i < 5; i++) { house(g, -5, -2 - i * 4, 3 + hash(i)); house(g, 5, -2 - i * 4 - 2, 3 + hash(i + 4)); }
  BOX(g, 1.6, .02, 2.4, glow(0xc08040, 0x6a3a10), 0, .02, 2.2); lantern(g, -3.3, 2.6, -1.0);
  const ren = REN(); ren.rotation.y = Math.PI; g.add(ren); const ed = EDRAN(); ed.rotation.y = Math.PI; g.add(ed);
  s.upd = (t, u) => { ren.position.set(-.2, 0, 1.4 - u * 1.3); walk(ren, t, 4); ed.position.set(1.0, 0, 1.6 - sm(1.6, 4.6, u) * 3.6); if (u > 1.6) walk(ed, t, 4.4); else stand(ed, t, 1); ren.userData.head.rotation.y = 0; };
  s.cam = (t, u) => ck(u, [[0, [.4, 1.7, 3.6, 0, 1.4, -2]], [4.6, [.3, 1.9, 3.2, 0, 1.3, -6]]]);
}
{
  const s = shot({ id: 'neve', win: [[106.16, 108.72]], bg: 0x141c34, fog: [4, 20], hemi: [0x4a5a8a, 0x1a1a2c, .8], dir: [0x8aa0d8, .6, [-3, 6, 3]], snow: true });
  const g = s.g; ground(g, 40, 40, T.snow, 6, 0, 0x6a78a0);
  const ren = person({ who: 'ren', face: 'rensleep', sash: 0x1b1b24, hat: 'straw', sword: true }); g.add(ren); ren.position.set(0, 0, -4); ren.rotation.y = .3;
  const u0 = ren.userData; stack(ren); u0.armL.rotation.x = -.5; u0.armR.rotation.x = -.5; u0.head.rotation.x = .6;
  BOX(g, .18, .12, .18, glow(RED, 0xaa1a20), 1.4, .08, -3.4); halo(g, 1.4, .15, -3.4, .9, 0xff4020);
  const emL = new THREE.PointLight(0xff5a34, .5, 3); emL.position.set(1.4, .5, -3.4); g.add(emL);
  const ed = EDRAN(); ed.position.set(2.8, 0, -7); ed.rotation.y = -2.6; g.add(ed);
  for (let i = 0; i < 8; i++) pine(g, (i % 2 ? 1 : -1) * (4 + hash(i + 3) * 5), -3 - i * 1.6, 1 + hash(i) * .5);
  s.upd = (t) => { stand(ed, t, 1); emL.intensity = .45 + .15 * Math.sin(t * 7); };
  s.cam = (t, u) => ck(u, [[0, [-1.6, .7, -1.2, 0, .9, -4]], [2.56, [-.5, 1.5, -1.0, 0, .9, -4]]]);
}

// 21 · 108.72-113.24: doze dias depois: 300 coroas; faltam 2.100
{
  const s = shot({ id: 'fogueira', win: [[108.72, 113.24]], bg: 0x0c0e18, fog: [3, 16], hemi: [0x3a4060, 0x100c0c, .6], dir: [0x8090c0, .3, [-3, 5, 2]], snow: true });
  const g = s.g; ground(g, 30, 30, T.snow, 6, 0, 0x5a6080);
  for (let i = 0; i < 10; i++) pine(g, Math.cos(i * .63 + .3) * (6 + hash(i) * 2), Math.sin(i * .63 + .3) * (6 + hash(i) * 2) - 6, 1.1);
  const fire = holder(g, 0, 0, -3); for (let i = 0; i < 5; i++) { const l = BOX(fire, .12, .12, .9, 0x3a2412, 0, .06, 0); l.rotation.y = i * 1.26; }
  const fl = [CONE(fire, .32, .9, glow(0xff8a2a, 0xff5a10), 0, .5, 0, 5), CONE(fire, .2, .6, glow(0xffd060, 0xffa020), .1, .4, .05, 5), CONE(fire, .14, .5, glow(RED, 0xaa1a10), -.12, .35, -.05, 4)];
  const FL = new THREE.PointLight(0xff8a3a, 2.2, 9); FL.position.set(0, 1, -3); g.add(FL); const fh = halo(g, 0, .7, -3, 2.6, 0xff9a40);
  const ren = REN(); ren.position.set(-1.3, 0, -3.2); ren.rotation.y = Math.PI / 2 - .3; stack(ren); g.add(ren);
  const ed = EDRAN(); ed.position.set(1.3, 0, -3.0); ed.rotation.y = -Math.PI / 2 + .3; stack(ed); g.add(ed);
  const pile = holder(g, 0, 0, -1.9); for (let i = 0; i < 12; i++) { const c = CYL(pile, .09, .09, .03, gold(), (hash(i) - .5) * .4, .02 + (i % 4) * .03, (hash(i + 2) - .5) * .3, 8); }
  const l300 = sign(g, '300', 0xffffff, 0x14141c, .6, 0, 2.7, -5.2, 0, 3); const lf = sign(g, 'FALTAM 2.100', 0xffffff, RED, .3, 0, 2.05, -5.2, 0, 2);
  s.upd = (t, u) => { FL.intensity = 2 + .5 * Math.sin(t * 11) + .3 * Math.sin(t * 27); fl.forEach((f, i) => { f.scale.y = 1 + .25 * Math.sin(t * (13 + i * 4) + i); }); fh.scale.setScalar(1 + .12 * Math.sin(t * 11)); l300.visible = t > 110.1; lf.visible = t > 111.5; ren.userData.head.rotation.x = .2; ed.userData.head.rotation.x = .2; };
  s.cam = (t, u) => ck(u, [[0, [0, 1.3, 2.4, 0, .9, -3]], [4.52, [0, 1.6, .6, 0, 1.0, -2.6]]]);
}

// ---------------------------------------------------------------- parte final (depois do trecho PS2)
// 22 · 137.2-144.4: A ou B
{
  const s = shot({ id: 'voto', win: [[137.20, 144.40]], bg: 0x0a0c16, fog: [6, 24], hemi: [0x5a6a9a, 0x14141e, .8], dir: [0xffd8c0, 1.0, [0, 6, 5]] });
  const g = s.g; ground(g, 40, 40, T.cobble, 4, -.01, 0x4a4a58);
  const A = holder(g, -1.45, 0, -6), B = holder(g, 1.45, 0, -6);
  CYL(A, .8, 1.0, .8, 0x55524e, 0, .4, 0, 8); CYL(B, .8, 1.0, .8, 0x55524e, 0, .4, 0, 8);
  const sw = holder(A, 0, 1.3, 0); sw.scale.setScalar(.7); sw.rotation.z = Math.PI / 2 - .5; BOX(sw, .1, 2.3, .06, 0xd6dce6, 0, .35, 0); BOX(sw, .18, .08, .18, GOLD, 0, -.8, 0); BOX(sw, .1, .7, .1, RED, 0, -1.2, 0);
  const wolf = holder(B, 0, .8, 0); wolf.scale.setScalar(.62);
  BOX(wolf, 1.8, .85, .7, 0xdfe6ee, 0, .75, 0); BOX(wolf, .7, .6, .6, 0xdfe6ee, 1.1, 1.1, 0); BOX(wolf, .4, .3, .5, 0xcfd8e2, 1.55, 1.0, 0);
  for (const [x, z] of [[-.6, -.22], [-.6, .22], [.6, -.22], [.6, .22]]) BOX(wolf, .2, .6, .2, 0xcfd8e2, x, .3, z);
  CONE(wolf, .12, .3, 0xdfe6ee, 1.05, 1.5, -.18, 4); CONE(wolf, .12, .3, 0xdfe6ee, 1.05, 1.5, .18, 4);
  BOX(wolf, .9, .2, .2, 0xdfe6ee, -1.2, .9, 0).rotation.z = -.3;
  for (const z of [-.14, .14]) BOX(wolf, .08, .08, .06, basic({ color: RED, fog: false }), 1.43, 1.18, z);
  sign(g, 'A', 0xffffff, null, 1.1, -1.45, 4.2, -6, 0, 3); sign(g, 'B', 0xffffff, null, 1.1, 1.45, 4.2, -6, 0, 3);
  const la = sign(g, '600', GOLD, null, .5, -1.45, 3.3, -6, 0, 3), lb = sign(g, '900', GOLD, null, .5, 1.45, 3.3, -6, 0, 3);
  s.upd = (t) => { sw.rotation.y = t * .9; wolf.rotation.y = -.5 + .3 * Math.sin(t * .8); la.scale.setScalar(t > 139.2 && t < 141.0 ? 1.25 : 1); lb.scale.setScalar(t > 141.0 && t < 142.9 ? 1.25 : 1); };
  s.cam = (t) => ck(t, [[137.2, [0, 2.4, 1.8, 0, 2.3, -6]], [139.2, [-.9, 2.2, -1.6, -1.45, 2.0, -6]], [140.9, [-.9, 2.2, -1.8, -1.45, 2.0, -6]], [141.4, [.9, 2.2, -1.6, 1.45, 2.0, -6]], [142.9, [.9, 2.2, -1.8, 1.45, 2.0, -6]], [144.4, [0, 2.5, 1.6, 0, 2.3, -6]]]);
}

// 23 · 144.4-146.16: Dornavel; 146.16 até o fim: as Planícies de Arvend, e o lobo
{
  const s = shot({ id: 'dornavel', win: [[144.40, 146.16]], bg: 0xb86a58, fog: [8, 40], hemi: [0xffc890, 0x3a3a4a, 1.0], dir: [0xffb070, .9, [-5, 5, 4]] });
  const g = s.g; ground(g, 80, 80, T.cobble, 4, 0);
  BOX(g, 80, .1, 40, mat(0x3a6070), 0, -.2, -34);
  for (let i = 0; i < 7; i++) house(g, -12 + i * 4 + hash(i) * 1.5, -9 - hash(i + 5) * 3, 2.4 + hash(i + 2) * 1.2);
  for (const [x, z, sc] of [[-6, -22, 1], [3, -26, 1.3], [10, -20, .9]]) { const sh = ship(g); sh.s.position.set(x, 0, z); sh.s.scale.setScalar(sc); }
  for (const x of [-3, 3]) { BOX(g, .16, 2.6, .16, 0x2a1a0e, x, 1.3, -5); lantern(g, x, 2.7, -5, 0xffc070, 0xcc7a20, 1.2); }
  s.cam = (t, u) => ck(u, [[0, [-3, 1.6, 2, 0, 2.2, -12]], [1.76, [1, 1.9, .8, 0, 2.2, -12]]]);
  const s2 = shot({ id: 'arvend', win: [[146.16, 999]], bg: 0x2a3a5a, fog: [8, 44], hemi: [0x8aa0d0, 0x2a2a3c, .9], dir: [0xcfd8f0, .7, [-4, 6, 3]], snow: true });
  const h = s2.g; ground(h, 100, 100, T.snow, 6, 0, 0x8e9ab8);
  BOX(h, 24, 3, 8, 0x8e9ab8, 4, 1.5, -24).rotation.y = .1;
  for (let i = 0; i < 5; i++) { const x = -9 + i * 4.4 + hash(i) * 1.2, z = -9 - hash(i + 3) * 8, hh = 3 + hash(i + 1) * 2; BOX(h, 1.2, hh, .9, 0x6e6c72, x, hh / 2, z).rotation.y = hash(i) * .5; }
  const ren = REN(), ed = EDRAN(); ren.position.set(-.5, 0, -4); ed.position.set(.7, 0, -4.4); ren.rotation.y = Math.PI; ed.rotation.y = Math.PI; h.add(ren); h.add(ed);
  const wolf = holder(h, 5, 3, -24); wolf.scale.setScalar(.9); wolf.rotation.y = Math.PI * 1.1;
  BOX(wolf, 1.8, .85, .7, 0xdfe6ee, 0, .75, 0); BOX(wolf, .7, .6, .6, 0xdfe6ee, 1.1, 1.1, 0);
  for (const z of [-.14, .14]) BOX(wolf, .08, .08, .06, basic({ color: RED, fog: false }), 1.43, 1.18, z);
  halo(wolf, 1.5, 1.18, 0, 1.4, 0xff2010);
  const wl = new THREE.PointLight(0xff3a24, .8, 6); wl.position.set(4, 4.3, -23); h.add(wl);
  s2.upd = (t, u) => { const k = Math.min(u, 3.2); walk(ren, t, 4); walk(ed, t, 4.4); ren.position.z = -4 - k * .7; ed.position.z = -4.4 - k * .7; if (u > 3.2) { stand(ren, t, 0); stand(ed, t, 1); } };
  s2.cam = (t, u) => ck(u, [[0, [-2.4, .9, 1.2, 2, 2.2, -14]], [3.5, [0, 1.4, .4, 2, 2.2, -14]], [6, [.2, 1.5, .2, 2.5, 2.4, -14]]]);
}
