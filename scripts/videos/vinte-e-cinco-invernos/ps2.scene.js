
// ██ CENA: o balcão do agiota em Dornavel. 12 s (35 a 47 s do piloto). +z = para a câmera.
const OFF = SPEC.offset || 0;
const WARP = SPEC.warp || [[0, 0], [1000, 1000]];
const warp = (a) => { for (let i = 1; i < WARP.length; i++) if (a <= WARP[i][0]) return WARP[i - 1][1] + (a - WARP[i - 1][0]) / (WARP[i][0] - WARP[i - 1][0]) * (WARP[i][1] - WARP[i - 1][1]); return WARP[WARP.length - 1][1]; };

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
  words(g, '900 COROAS', 128, 338, 40, '#8a1c24'); });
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
const bal = person({ top: '#6a3a5a', hair: '#1c1814', style: 'short', pants: '#2a1a24', skin: '#d9a07c', moods: ['smug', 'calm'], build: 1.45, head: 1.08, badge: true }, scene); bal.g.position.set(1.5, 0, -4.35); bal.g.rotation.y = -.25; bal.setMood('smug');

// ------------------------------------------------------------ HUD
const air = new Sprites(300, scene);
const btn1 = makePrompt($('prompt'), '○ vender a espada'), btn2 = makePrompt($('prompt2'), '△ caçar o lobo');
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
function pose(t) {
  const g = warp(t + OFF);
  // câmera: desliza do plano geral para a espada, para o rosto de Ren e para o cartaz
  const K = (a) => kf(g, a);
  const px = K([[35, 2.9], [38, -.1], [40.4, -.1], [41.6, .3], [43.5, .3], [44.9, 1.9], [47, 2.4]]), py = K([[35, 1.55], [38, 1.75], [40.4, 1.75], [41.6, 1.68], [43.5, 1.68], [44.9, 1.9], [47, 2.0]]), pz = K([[35, 2.6], [38, -.9], [40.4, -.9], [41.6, -.9], [43.5, -.9], [44.9, -2.0], [47, -2.8]]);
  const lx = K([[35, -1.4], [38, -.95], [40.4, -.95], [41.6, -2.4], [43.5, -2.4], [44.9, 3.8], [47, 3.9]]), ly = K([[35, 1.2], [38, 1.08], [40.4, 1.08], [41.6, 1.62], [43.5, 1.62], [44.9, 2.2], [47, 2.2]]), lz = K([[35, -3.0], [38, -3.3], [40.4, -3.3], [41.6, -2.3], [43.5, -2.3], [44.9, -6.9], [47, -6.9]]);
  const C = stage.cam; C.position.set(px + .03 * wob(g, 53, 71, 97), py + .02 * wob(g, 61, 83, 101), pz); look.set(lx, ly, lz); C.up.set(0, 1, 0); C.lookAt(look); C.rotateZ(.012 * Math.sin(g * .8));
  C.fov = kf(g, [[35, 50], [38, 46], [40.4, 46], [41.6, 38], [43.5, 38], [44.9, 44], [47, 48]]); C.updateProjectionMatrix();
  POSE.idle(ren, g, 0); POSE.idle(bal, g, 2);
  ren.setMood(g < 41.4 ? 'focus' : g < 43.7 ? 'grit' : 'calm');
  ren.head.rotation.set(.18 * smooth(38, 40, g), -.5 + .1 * Math.sin(g * .7), 0);
  bal.head.rotation.set(0, .25 + .15 * Math.sin(g * .6), 0);
  sword.rotation.y = .25 + .02 * Math.sin(g * .5);
  lampsNear(LAMPS, 0, -3.5);
  air.begin(); lampGlow(LAMPS, air);
  for (let k = 0; k < 40; k++) { const u = mod(g * .06 + hash(k), 1); air.put(0, -3 + hash(k, 2) * 6 + .3 * Math.sin(g * .5 + k), .3 + u * 2.8, -6 + hash(k, 3) * 7, .06 + .05 * hash(k, 4), 1, .85, .6, .35 * Math.sin(u * Math.PI)); }
  air.end();
}
function hud(t) {
  const ga = t + OFF, g = warp(ga);
  const on = (el, v) => { el.style.visibility = v ? 'visible' : 'hidden'; };
  on($('title'), true); on($('sub'), true);
  const pulse = 1 + .05 * Math.sin(g * 6);
  btn1 && (btn1.style.transform = `scale(${pulse})`);
  on($('prompt'), true);
  const o2 = g >= 44.0; on($('prompt2'), o2); if (o2 && btn2) btn2.style.transform = `scale(${1 + .05 * Math.sin(g * 6 + 1.5)})`;
  const k = $('title'); k.style.transform = `scale(${1 + .012 * Math.sin(g * 3)})`;
  const card = CARDS.find((c) => ga >= c.t0 && ga < c.t1);
  if (card) { capEl.innerHTML = card.html; capEl.style.visibility = 'visible'; } else capEl.style.visibility = 'hidden';
}
function renderAt(t) { stage.render(t, pose, { ghost: .24 }); hud(t); }
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
renderAt(window.__hfThreeTime || 0);
</script>
</div>
</body></html>
