
// ██ CENA: o balcão do agiota em Dornavel, dia 12 de 40 (episódio 1, 113,2 a 137,2 s da voz). +z = para a câmera.
const OFF = SPEC.offset || 0, RATE = SPEC.rate || 1;
const warp = (a) => a * RATE;          // tempo do vídeo -> tempo da voz original

const stage = new Stage($('c')), scene = stage.scene, LAMPS = [];
mood({ sky: [.40, .29, .22], ground: [.16, .11, .08], key: [.20, .15, .10], fog: [.07, .045, .04], fogRange: [9, 30], fill: [.30, .25, .20], keyDir: [-.4, .6, .5] });
scene.background = new THREE.Color(0x120a08);

// luz: duas lanternas de óleo
LAMPS.push({ p: [-2.2, 2.7, -3.2], r: 10, c: [1.5, .88, .38], lamp: [-2.2, 2.7, -3.2] });
LAMPS.push({ p: [-.3, 2.6, -5.2], r: 9, c: [1.0, .6, .28], lamp: [-.3, 2.6, -5.2] });
LAMPS.push({ p: [0, 1.6, 1.5], r: 7, c: [.45, .34, .26] });

const woodT = tex(256, 256, (g) => { rect(g, 0, 0, 256, 256, '#6a4326'); for (let i = 0; i < 8; i++) { rect(g, 0, i * 32, 256, 2, 'rgba(20,10,4,.75)'); shade(g, 0, i * 32 + 2, 256, 30, `rgba(255,200,140,${.04 + rnd() * .08})`, 'rgba(0,0,0,.12)'); } speckle(g, 0, 0, 256, 256, 3200, .3, .12, 2); grime(g, 0, 0, 256, 256, 40, .2); });
const wallT = tex(256, 256, (g) => { rect(g, 0, 0, 256, 256, '#5a4636'); for (let i = 0; i < 8; i++) rect(g, i * 32, 0, 2, 256, 'rgba(15,8,4,.7)'); speckle(g, 0, 0, 256, 256, 4000, .3, .1, 2); grime(g, 0, 0, 256, 256, 60, .25); shade(g, 0, 0, 256, 80, 'rgba(0,0,0,.35)', 'rgba(0,0,0,0)'); });
const floorT = tex(256, 256, (g) => { rect(g, 0, 0, 256, 256, '#3c2a1c'); for (let i = 0; i < 6; i++) { rect(g, 0, i * 43, 256, 2, 'rgba(8,4,2,.9)'); shade(g, 0, i * 43 + 2, 256, 40, 'rgba(255,190,120,.06)', 'rgba(0,0,0,.14)'); } for (let i = 0; i < 4; i++) rect(g, (i * 97 + 30) % 256, 0, 2, 256, 'rgba(8,4,2,.55)'); speckle(g, 0, 0, 256, 256, 3000, .3, .1, 2); });
const posterT = tex(256, 384, (g) => {
  rect(g, 0, 0, 256, 384, '#cdbb92'); speckle(g, 0, 0, 256, 384, 3000, .18, .1, 2); grime(g, 0, 0, 256, 384, 14, .18); rect(g, 10, 10, 236, 364, 'rgba(60,40,20,.0)'); g.strokeStyle = '#4a3622'; g.lineWidth = 5; g.strokeRect(14, 14, 228, 356);
  words(g, 'PROCURA-SE', 128, 56, 34, '#2a1a0e'); words(g, 'LOBO-DE-GELO', 128, 98, 28, '#2a1a0e');
  g.fillStyle = '#e6e8ee'; g.beginPath(); g.moveTo(64, 250); g.lineTo(76, 170); g.lineTo(104, 196); g.lineTo(152, 196); g.lineTo(180, 170); g.lineTo(192, 250); g.lineTo(160, 290); g.lineTo(128, 306); g.lineTo(96, 290); g.closePath(); g.fill(); g.strokeStyle = '#2a1a0e'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#b3262e'; g.beginPath(); g.ellipse(104, 236, 8, 5, 0, 0, 6.3); g.ellipse(152, 236, 8, 5, 0, 0, 6.3); g.fill();
  words(g, '14 CABEÇAS DE GADO', 128, 140, 15, '#4a3622'); words(g, '900 COROAS', 128, 338, 40, '#8a1c24'); });
const winT = tex(256, 256, (g) => { shade(g, 0, 0, 256, 256, '#7f93b8', '#c8d4e8'); for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(rnd() * 256, rnd() * 256, 3, 3); } rect(g, 0, 0, 256, 12, '#1c130c'); rect(g, 0, 244, 256, 12, '#1c130c'); rect(g, 0, 0, 12, 256, '#1c130c'); rect(g, 244, 0, 12, 256, '#1c130c'); rect(g, 122, 0, 12, 256, '#1c130c'); rect(g, 0, 122, 256, 12, '#1c130c'); });
const slab = (b, x0, z0, x1, z1, y, nu = 6, nv = 6) => b.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], nu, nv);
const wood = mat({ map: woodT, baked: true }), woodDark = mat({ map: woodT, tint: '#8a6a52', baked: true }), wallM = mat({ map: wallT, baked: true });

// sala
const floor = slab(new Build(), -5, -7, 5, 3, 0, 14, 10).mesh(wetMat(stage, floorT, { metres: 3, wet: .55 }), scene, { lamps: LAMPS, amb: .9 }); stage.dry.push(floor);
{ const b = new Build();
  b.quad([-5, 0, -7], [5, 0, -7], [5, 3.6, -7], [-5, 3.6, -7], 12, 6); b.quad([-5, 0, 3], [-5, 0, -7], [-5, 3.6, -7], [-5, 3.6, 3], 10, 6); b.quad([5, 0, -7], [5, 0, 3], [5, 3.6, 3], [5, 3.6, -7], 10, 6);
  b.quad([-5, 3.6, -7], [5, 3.6, -7], [5, 3.6, 3], [-5, 3.6, 3], 10, 8);
  b.mesh(wallM, scene, { lamps: LAMPS, amb: .8 });
  const bm = new Build(); for (let i = -4; i <= 4; i += 2) bm.box(.3, .3, 10, i, 3.45, -2); for (const x of [-4.8, 4.8]) bm.box(.4, 3.6, .4, x, 1.8, -6.8); bm.mesh(woodDark, scene, { lamps: LAMPS, amb: .8 });
  // balcão
  const c = new Build(); c.box(6.4, 1.0, .9, 0, .5, -3.4); c.mesh(wood, scene, { lamps: LAMPS, amb: .9 });
  slab(new Build(), -3.3, -3.9, 3.3, -2.9, 1.04, 10, 3).mesh(woodDark, scene, { lamps: LAMPS, amb: .95 });
  // prateleiras e caixas de moedas
  const sh = new Build(); for (const y of [1.2, 2.0, 2.8]) sh.box(5.6, .08, .5, 0, y, -6.6); for (let j = 0; j < 5; j++) for (const y of [1.2, 2.0]) { sh.ink('#5a4028').box(.8, .5, .42, -2.4 + j * 1.2, y + .3, -6.6).ink('#d9a93a').box(.84, .06, .46, -2.4 + j * 1.2, y + .58, -6.6); sh.ink('#fff'); }
  sh.mesh(mat({ map: woodT, baked: true }), scene, { lamps: LAMPS, amb: .9 });
  // janela e cartaz
  new Build().quad([-4.6, 1.2, -6.93], [-3.0, 1.2, -6.93], [-3.0, 2.8, -6.93], [-4.6, 2.8, -6.93]).mesh(mat({ map: winT, glow: .9, unlit: true }), scene);
  const post = new Build(); post.quad([3.2, 1.2, -6.93], [4.6, 1.2, -6.93], [4.6, 3.2, -6.93], [3.2, 3.2, -6.93]); const posterM = mat({ map: posterT, glow: .22 }); post.mesh(posterM, scene);
  // lanternas
  for (const l of LAMPS) if (l.lamp) new Build().ink('#ffb860').box(.2, .3, .2, l.lamp[0], l.lamp[1], l.lamp[2]).mesh(mat({ glow: 1, unlit: true }), scene);
}
// a espada: Yukimori sobre o balcão
const sword = group(scene, -.9, 1.12, -3.3); sword.rotation.y = .25;
{ new Build().ink('#17171f').box(1.22, .07, .09, 0, 0, 0).ink('#b3262e').box(.34, .085, .095, -.76, 0, 0).ink('#d9a93a').box(.04, .13, .13, -.58, 0, 0).ink('#b3262e').box(.05, .075, .095, .62, 0, 0).mesh(mat({ env: .7, glow: .18 }), sword); }
const bag = group(scene, 1.2, 1.04, -3.4); new Build().ink('#7a5a30').ball(.28, .22, .24, 8, 5).mesh(mat({ map: woodT, glow: .1 }), bag);

// pessoas
const ren = person({ top: '#2b3f6b', hair: '#15121a', style: 'short', pants: '#5c6068', skin: '#d4a47a', moods: ['focus', 'grit', 'shock', 'calm'], head: 1.0 }, scene); ren.g.position.set(-2.5, 0, -2.4); ren.g.rotation.y = 1.0;
// quimono: gola cruzada clara, faixa escura; e o chapéu de palha
new Build().ink('#d8d4c8').beam([-.115, .50, .095], [.025, .26, .14], .04, .02).beam([.115, .50, .095], [-.02, .29, .138], .04, .02).ink('#1b1b24').box(.39, .085, .28, 0, .07, 0).ink('#d8d4c8').box(.05, .07, .02, .07, .07, .142).mesh(mat({ map: CLOTH }), ren.torso);
{ const H = ren.H, hat = new Build().ink('#c9a45c'); hat.at(0, .96 * H, -.04 * H).tube(1.4 * H, .08 * H, .44 * H, 14); hat.ink('#a8843c').at(0, .94 * H, -.04 * H).tube(1.42 * H, 1.4 * H, .03 * H, 14); hat.mesh(mat({ map: CLOTH }), ren.head, { crease: 60 }); }
const bal = person({ top: '#6a3a5a', hair: '#1c1814', style: 'short', pants: '#2a1a24', skin: '#d9a07c', moods: ['smug', 'calm'], build: 1.45, head: 1.08, badge: true }, scene); bal.g.position.set(1.5, 0, -4.35); bal.g.rotation.y = -.25; bal.setMood('smug');

// ------------------------------------------------------------ HUD
const air = new Sprites(300, scene);
const btn1 = makePrompt($('prompt'), '○ vender a espada · 600'), btn2 = makePrompt($('prompt2'), '△ caçar o lobo · 900');
$('radar').style.display = 'none'; $('stars').style.display = 'none';
makeTitle($('title'), SPEC.title); $('sub').textContent = SPEC.sub; fitText($('sub'), 900);
// legendas: o mesmo sistema do trecho low poly
const CARDS = SPEC.cards ? SPEC.cards.slice() : [];
if (!SPEC.cards) for (const L of SPEC.narr) {
  const ws = L.text.split(/\s+/); const groups = []; let cur = [];
  for (const w of ws) { const n = cur.concat(w); if (cur.length && (n.length > 3 || n.join(' ').replace(/\*/g, '').length > 20)) { groups.push(cur); cur = [w]; } else cur = n; }
  if (cur.length) groups.push(cur);
  const tot = groups.reduce((a, g) => a + g.join(' ').length + 3, 0); let t = L.t0, emph = false;
  for (const g of groups) { const d = (L.t1 - L.t0) * (g.join(' ').length + 3) / tot; CARDS.push({ t0: t, t1: t + d, html: g.map((w) => { const on = w.startsWith('*') || emph; if (w.startsWith('*')) emph = true; if (w.endsWith('*')) emph = false; const x = w.replace(/\*/g, ''); return on ? `<b>${x}</b>` : x; }).join(' ') }); t += d; }
}
const capEl = $('cap');

const look = new V3();
// spline de Hermite: a câmera passa pelas chaves sem parar em cada uma
function herm(t, K) {
  const n = K.length, same = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-6); if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1];
  let i = 1; while (t > K[i][0]) i++; const [t0, P0] = K[i - 1], [t1, P1] = K[i], h = t1 - t0;
  const tg = (j) => { const P = K[j][1]; if ((j > 0 && same(K[j - 1][1], P)) || (j < n - 1 && same(K[j + 1][1], P))) return P.map(() => 0); const A = K[Math.max(0, j - 1)], B = K[Math.min(n - 1, j + 1)]; return P.map((_, q) => (B[1][q] - A[1][q]) / (B[0] - A[0])); };
  const m0 = tg(i - 1), m1 = tg(i), u = (t - t0) / h, u2 = u * u, u3 = u2 * u;
  return P0.map((v, q) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * m0[q] + (-2 * u3 + 3 * u2) * P1[q] + (u3 - u2) * h * m1[q]);
}
function pose(t) {
  const g = warp(t + OFF);
  // planos: geral (113,2), a espada (114,5), o rosto de Ren (117), Baldur aponta (123,4), o cartaz (125,4), geral com a escolha (132,4)
  const KEYS = [[113.24, [2.9, 1.55, 2.6, -1.4, 1.2, -3.0, 50]], [114.4, [2.6, 1.6, 2.0, -1.2, 1.15, -3.1, 50]], [114.9, [-.1, 1.95, -.5, -.95, 1.1, -3.3, 46]], [116.9, [-.25, 1.85, -.9, -.95, 1.1, -3.3, 46]],
    [117.4, [.3, 1.68, -.9, -2.4, 1.62, -2.3, 38]], [123.0, [-.2, 1.66, -1.3, -2.4, 1.62, -2.3, 34]], [123.6, [-.6, 1.8, .4, 1.5, 1.6, -4.35, 46]], [125.1, [-.2, 1.85, .0, 1.8, 1.8, -4.6, 44]],
    [125.7, [1.9, 1.9, -2.0, 3.9, 2.2, -6.9, 44]], [131.9, [2.6, 2.05, -3.5, 3.9, 2.2, -6.9, 40]], [132.7, [-.6, 1.85, 2.0, -2.1, 1.3, -2.9, 52]], [137.2, [-.9, 1.8, 1.3, -2.1, 1.3, -2.9, 50]]];
  const V = herm(g, KEYS);
  const C = stage.cam; C.position.set(V[0] + .03 * wob(g, 53, 71, 97), V[1] + .02 * wob(g, 61, 83, 101), V[2]); look.set(V[3], V[4], V[5]); C.up.set(0, 1, 0); C.lookAt(look); C.rotateZ(.012 * Math.sin(g * .8));
  C.fov = V[6]; C.updateProjectionMatrix();
  POSE.idle(ren, g, 0); POSE.idle(bal, g, 2);
  ren.setMood(g < 117.0 ? 'focus' : g < 119.7 ? 'grit' : g < 121.7 ? 'shock' : g < 123.4 ? 'grit' : 'calm');
  ren.head.rotation.set(.18 * smooth(114.5, 116, g) - .18 * smooth(117, 118, g), -.5 + .1 * Math.sin(g * .7) + .55 * smooth(123.4, 124.6, g), 0);
  const pt = smooth(123.5, 124.4, g) - smooth(131.5, 132.6, g);
  bal.g.rotation.y = -.25 + .85 * pt; bal.arm.L.sh.rotation.set(-.4 * pt, 0, .12 + 1.3 * pt); bal.arm.L.el.rotation.set(-.25 + .2 * pt, 0, 0);
  bal.head.rotation.set(0, .25 + .15 * Math.sin(g * .6) + .5 * pt, 0); bal.setMood(g > 132.4 ? 'calm' : 'smug');
  sword.rotation.y = .25 + .02 * Math.sin(g * .5);
  lampsNear(LAMPS, 0, -3.5);
  air.begin(); lampGlow(LAMPS, air);
  for (let q = 0; q < 40; q++) { const u = mod(g * .06 + hash(q), 1); air.put(0, -3 + hash(q, 2) * 6 + .3 * Math.sin(g * .5 + q), .3 + u * 2.8, -6 + hash(q, 3) * 7, .06 + .05 * hash(q, 4), 1, .85, .6, .35 * Math.sin(u * Math.PI)); }
  air.end();
}
function hud(t) {
  const g = warp(t + OFF);
  const on = (el, v) => { el.style.visibility = v ? 'visible' : 'hidden'; };
  on($('title'), true); on($('sub'), true);
  const o1 = g >= 132.36, o2 = g >= 134.84; on($('prompt'), o1); on($('prompt2'), o2);
  if (o1 && btn1) btn1.style.transform = `scale(${1 + .05 * Math.sin(g * 6)})`;
  if (o2 && btn2) btn2.style.transform = `scale(${1 + .05 * Math.sin(g * 6 + 1.5)})`;
  $('title').style.transform = `scale(${1 + .012 * Math.sin(g * 3)})`;
  const card = CARDS.find((c) => g >= c.t0 && g < c.t1);
  if (card) { capEl.innerHTML = card.html; capEl.style.visibility = 'visible'; } else capEl.style.visibility = 'hidden';
}
function renderAt(t) { stage.render(t, pose, { ghost: .24 }); hud(t); }
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
renderAt(window.__hfThreeTime || 0);
</script>
</div>
</body></html>
