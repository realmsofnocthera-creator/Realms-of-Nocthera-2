
// ---------------------------------------------------------------- neve e chuva (um conjunto cada, seguem a câmera)
const flakes = new THREE.InstancedMesh(new THREE.BoxGeometry(.07, .07, .07), basic({ color: 0xffffff, fog: false }), 220); flakes.frustumCulled = false; scene.add(flakes);
const drops = new THREE.InstancedMesh(new THREE.BoxGeometry(.025, .7, .025), basic({ color: 0xb8c8e0, fog: false, transparent: true, opacity: .6 }), 260); drops.frustumCulled = false; scene.add(drops);
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _q2 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), .25);
function snowAt(T0, cp) {
  for (let i = 0; i < 220; i++) { const y = cp.y - 2 + 6 - (((T0 * (1.1 + hash(i + 1) * .7) + hash(i + 7) * 6) % 6) + 6) % 6; const x = cp.x + (hash(i) - .5) * 14 + .3 * Math.sin(T0 * .9 + i), z = cp.z - 1.5 - hash(i + 3) * 12; flakes.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q, _s)); }
  flakes.instanceMatrix.needsUpdate = true;
}
function rainAt(T0, cp) {
  for (let i = 0; i < 260; i++) { const y = cp.y - 3 + 8 - (((T0 * (9 + hash(i + 1) * 4) + hash(i + 7) * 8) % 8) + 8) % 8; const x = cp.x + (hash(i) - .5) * 16 + y * .25, z = cp.z - 1 - hash(i + 3) * 14; drops.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q2, _s)); }
  drops.instanceMatrix.needsUpdate = true;
}

// luz: céu baixo (preenche as sombras), sol forte com sombra e uma luz de contorno do lado oposto
const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1), sun = new THREE.DirectionalLight(0xffffff, 1), rim = new THREE.DirectionalLight(0xffffff, .5);
scene.add(hemi, sun, sun.target, rim, rim.target);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
const SC = sun.shadow.camera; SC.near = .5; SC.far = 80;
scene.traverse((o) => {
  if (!o.isMesh || o.isInstancedMesh || o.userData.halo) return;
  const m = Array.isArray(o.material) ? o.material[0] : o.material;
  const lit = !m.isMeshBasicMaterial; o.receiveShadow = lit; o.castShadow = lit && !m.transparent;
});
const _d = new THREE.Vector3(), _look = new THREE.Vector3();

// ---------------------------------------------------------------- legendas, título, nomes e cartão final (tempo da voz original)
const CARDS = SPEC.cards || [];
const NAMES = SPEC.names || [];
const capEl = document.getElementById('cap'), endEl = document.getElementById('end'), titEl = document.getElementById('title'), nameEl = document.getElementById('name');
const vis = (el, v) => { el.style.visibility = v ? 'visible' : 'hidden'; };

function renderAt(tl) {
  const t = (tl + OFF) * RATE;
  let cur = null;
  for (const s of SH) { const on = s.win.some(([a, b]) => t >= a && t < b); s.g.visible = on; if (on) cur = s; }
  if (!cur) cur = SH[SH.length - 1];
  const w0 = cur.win.find(([a, b]) => t >= a && t < b); const uu = t - (w0 ? w0[0] : 0);
  cur.upd && cur.upd(t, uu);
  const bg = cur.bgc != null ? cur.bgc : cur.bg, fg = cur.fogc || cur.fog;
  scene.background = new THREE.Color(bg); scene.fog.color.set(bg); scene.fog.near = fg[0]; scene.fog.far = fg[1];
  hemi.color.set(cur.hemi[0]); hemi.groundColor.set(cur.hemi[1]); hemi.intensity = .55 * (cur.hint != null ? cur.hint : cur.hemi[2]);
  const c = cur.cam(t, uu); camera.position.set(c[0] + .03 * Math.sin(t * .9), c[1] + .02 * Math.sin(t * 1.3), c[2]); camera.lookAt(c[3], c[4], c[5]);
  // o sol acompanha o ponto para onde a câmera olha, e a caixa da sombra cobre a ação
  _look.set(c[3], 0, c[5]); _d.set(...cur.dir[2]).normalize();
  sun.color.set(cur.dir[0]); sun.intensity = 1.9 * cur.dir[1]; sun.target.position.copy(_look); sun.position.copy(_look).addScaledVector(_d, 30);
  const S = cur.shs || 9; SC.left = -S; SC.right = S; SC.top = S; SC.bottom = -S; SC.updateProjectionMatrix();
  rim.color.set(cur.hemi[0]); rim.intensity = .6 * cur.hemi[2]; rim.target.position.copy(_look); rim.position.copy(_look).add(_d.set(-cur.dir[2][0], cur.dir[2][1] * .6, -cur.dir[2][2]).normalize().multiplyScalar(20));
  if (SPEC.dbg) { camera.position.set(...SPEC.dbg.slice(0, 3)); camera.lookAt(...SPEC.dbg.slice(3)); }
  camera.updateMatrixWorld();
  for (const h of HALOS) h.quaternion.copy(camera.quaternion);
  flakes.visible = !!cur.snow; if (cur.snow) snowAt(t, camera.position);
  drops.visible = !!cur.rain; if (cur.rain) rainAt(t, camera.position);
  renderer.render(scene, camera);
  const end = SPEC.endcard && t >= SPEC.endcard;
  const card = CARDS.find((k) => t >= k.t0 && t < k.t1);
  if (card && !end) { capEl.innerHTML = card.html; vis(capEl, true); } else vis(capEl, false);
  vis(endEl, end);
  const ti = SPEC.titleAt; const ton = ti && t >= ti[0] && t < ti[1]; vis(titEl, ton); if (ton) titEl.style.opacity = Math.min(1, (t - ti[0]) * 3, (ti[1] - t) * 3).toFixed(3);
  const nm = NAMES.find((n) => t >= n.t0 && t < n.t1);
  if (nm) { nameEl.children[0].textContent = nm.a; nameEl.children[1].textContent = nm.b; vis(nameEl, true); nameEl.style.opacity = Math.min(1, (t - nm.t0) * 4, (nm.t1 - t) * 4).toFixed(3); } else vis(nameEl, false);
}
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
renderAt(window.__hfThreeTime || 0);
</script>
</div>
</body></html>
