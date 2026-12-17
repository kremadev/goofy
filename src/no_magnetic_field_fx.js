/* =====================  no magnetic field  ===================== */
const fieldLines = new THREE.Group(); sprops.add(fieldLines);
for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; for (const k of [1.6, 2.3]) { const c = new THREE.EllipseCurve(0, 0, k * 0.55, k * 0.9, 0, Math.PI * 2); const pts = c.getPoints(64).map(p => new THREE.Vector3(p.x + k * 0.55, p.y, 0)); const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x80c8ff, transparent: true, opacity: 0.45 })); l.rotation.y = a; fieldLines.add(l); } }
const wind = (() => { const n = 400, r = rng(17), pos = new Float32Array(n * 3), s = []; for (let i = 0; i < n; i++) s.push([r() * 4 - 2, r() * 4 - 2, r()]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffd27a, size: 0.04 })); m.frustumCulled = false; m.userData = { s, pos, g }; sprops.add(m); return m; })();
function solarWind(t, shield) { const { s, pos, g } = wind.userData; for (let i = 0; i < s.length; i++) { const [y, z, ph] = s[i]; let x = -4 + ((t * 0.8 + ph) % 1) * 8; let yy = y; if (shield) { const d = Math.hypot(x + 0.3, y); if (d < 2.2 && x < 0.5) { yy = y + Math.sign(y || 1) * (2.2 - d) * 1.2; } } pos.set([x, yy, z * 0.3], i * 3); } g.attributes.position.needsUpdate = true; }
const sat = new THREE.Group(); sprops.add(sat);
{ sat.add(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), new THREE.MeshBasicMaterial({ color: 0xdddddd }))); sat.add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.01, 0.1), new THREE.MeshBasicMaterial({ color: 0x3a5a9a }))); }
const leak = Array.from({ length: 30 }, () => { const s = glowSprite(0x9fd6ff, 0.12); sprops.add(s); return s; });
const compass = new THREE.Group(); props.add(compass);
{ compass.add(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.06, 24), M(0xdddddd))); const nd = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.06), M(0xe63946)); nd.position.y = 0.05; compass.add(nd); compass.position.set(-0.2, 1.6, 0.7); compass.rotation.x = 1.1; }
const flock = Array.from({ length: 6 }, () => { const b = new THREE.Group(); b.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.15).translate(-0.25, 0, 0), M(0x222222))); b.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.15).translate(0.25, 0, 0), M(0x222222))); props.add(b); return b; });
const aurora = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(30, 10), new THREE.MeshBasicMaterial({ color: [0x3dff8f, 0x80ffd0, 0xb07dff][i % 3], transparent: true, opacity: 0.25, side: THREE.DoubleSide, fog: false, depthWrite: false })); m.position.set(-20 + i * 8, 22, -60 - i * 4); props.add(m); return m; });
const fridge = new THREE.Group(); props.add(fridge);
{ fridge.add(new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.2, 0.8).translate(0, 1.1, 0), M(0xf4f4f4))); for (let i = 0; i < 4; i++) fridge.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.04).translate(-0.25 + (i % 2) * 0.4, 1.5 + Math.floor(i / 2) * 0.35, 0.42), M([0xe63946, 0xffd23f, 0x2a9d8f, 0xc77dff][i]))); fridge.position.set(1.8, 0, -1.4); fridge.rotation.y = -0.4; }
const phone = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.02), M(0x111111)); props.add(phone);
const SP = (extra = {}) => ({ sp: { earth: { v: 'live', s: 0.7 }, cam: [[0, 0.3, 7.5], [0, -0.2, 0]], ...extra } });
const P = (extra = {}) => ({ sky: 'day', cam: 'level', ...extra });
const FX = {
  env: {
    normal: SP(), gone: SP(), sats: SP(), air: SP(),
    mars: { sp: { earth: { v: 'dry', s: 0.6, atmo: 0.02 }, cam: [[0, 0.3, 7.5], [0, -0.2, 0]] } },
    compass: P({ hero: { pos: [-0.4, 1, 0.5], ry: 0.4, arms: [[-1.4, 0, -0.1], [-1.4, 0, 0.1]], head: [0.4, 0, 0] }, friend: { pos: [1.1, 1, -0.2], ry: -0.4 } }),
    birds: P({ cam: 'sky', hero: {}, friend: {} }),
    aurora: { sky: 'night', skyK: 0.85, lamp: 10, mw: 0.5, cam: 'sky', hero: { pose: 'up' }, friend: {} },
    rad: P({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4, head: [0.4, 0.3, 0] }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'up' } }),
    gps: P({ sky: 'dusk', hero: { pos: [-0.6, 1, 0.2], ry: 0.4, arms: [[-2.6, 0, -0.3], [0, 0, 0.12]], head: [0.2, 0.5, 0] }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'cold' } }),
    flip: P({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'flail' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4 } }),
    fridge: P({ skyCol: 0xcfe8ef, ground: 0xdfe6ea, trees: false, hero: { pos: [-0.6, 1, 0.2], ry: 0.6, pose: 'up' }, friend: { pos: [0.4, 1, -0.4], ry: 0.4 } }),
    end: { sky: 'night', skyK: 0.85, lamp: 12, mw: 0.5, cam: 'sky', hero: {}, friend: {} },
  },
  field: {
    compass: (t, ls) => { compass.visible = true; compass.children[1].rotation.y = ls > 0.5 ? t * 6 : 0; hero.head.getWorldPosition(tmp); compass.position.set(tmp.x + 0.1, tmp.y - 0.6, tmp.z + 0.5); },
    birds: (t) => { flock.forEach((b, i) => { b.visible = true; const a = t * (0.8 + i * 0.2) + i; b.position.set(-1 + Math.cos(a) * (3 + i), 6 + i * 0.6 + Math.sin(a * 1.3), -10 + Math.sin(a) * 3); b.children.forEach((w, j) => w.rotation.z = (j ? -1 : 1) * 0.5 * Math.sin(t * 12 + i)); }); },
    aurora: (t) => { aurora.forEach((m, i) => { m.visible = true; m.material.opacity = 0.2 + 0.12 * Math.sin(t * 1.5 + i); m.position.x = -20 + i * 8 + Math.sin(t * 0.5 + i) * 3; }); },
    gps: () => { phone.visible = true; phone.position.set(-0.85, 2.35, 0.55); },
    fridge: () => { fridge.visible = true; },
    end: (t) => { aurora.forEach((m, i) => { m.visible = true; m.material.opacity = 0.2 + 0.12 * Math.sin(t * 1.5 + i); }); flock.slice(0, 2).forEach((b, i) => { b.visible = true; b.position.set(-3 + ((t + i * 3) % 6), 8 + i, -14); }); },
  },
  space: {
    normal: (t) => { fieldLines.visible = wind.visible = true; solarWind(t, true); fieldLines.rotation.y = t * 0.1; },
    gone: (t, ls) => { const on = ls < 0.9; fieldLines.visible = on; wind.visible = true; solarWind(t, on); },
    sats: (t, ls) => { wind.visible = sat.visible = true; solarWind(t, false); sat.position.set(1.1 * Math.cos(t), 0.4, -1.1 * Math.sin(t)); sat.rotation.z = ls > 2 ? t * 4 : 0; },
    air: (t) => { wind.visible = true; solarWind(t, false); leak.forEach((s, i) => { s.visible = true; const p = (t * 0.3 + i / 30) % 1; s.position.set(0.7 + p * 2.5, Math.sin(i * 2.1) * 0.5 * (1 + p), Math.cos(i * 1.7) * 0.3); s.material.opacity = 1 - p; }); },
    mars: (t) => { wind.visible = true; solarWind(t, false); },
  },
  bubbles: [
    ['h', 'it is spinning', 'compass', 1.0, 2.6], ['f', 'which way home', 'compass', 2.8, 4.2],
    ['h', 'they are lost', 'birds', 1.0, 2.6], ['f', 'same', 'birds', 2.8, 4.2],
    ['h', 'so pretty', 'aurora', 1.0, 2.6], ['f', 'in spain??', 'aurora', 2.8, 4.4],
    ['h', 'am i glowing', 'rad', 1.0, 2.6], ['f', 'no', 'rad', 2.8, 4.2],
    ['h', 'gps says ocean', 'gps', 1.0, 2.7], ['f', 'we are in a park', 'gps', 2.9, 4.3],
    ['f', 'it flips??', 'flip', 2.5, 4.3],
    ['h', 'they still stick', 'fridge', 1.0, 2.6], ['f', 'thank god', 'fridge', 2.8, 4.1],
    ['h', 'lights!', 'end', 1.0, 2.6], ['f', 'birds!', 'end', 2.9, 4.2],
  ],
  hud: {
    normal: (t, ls, a) => { txt('shield: ON', W / 2, 430, 96, { weight: 900, color: '#80ed99', alpha: a }); },
    gone: (t, ls, a) => { txt(ls > 0.9 ? 'shield: OFF' : 'shield: ON', W / 2, 430, 96, { weight: 900, color: ls > 0.9 ? '#ff6b6b' : '#80ed99', alpha: a }); },
    compass: (t, ls, a) => { txt('N? S? E? W?', W / 2, 440, 96, { weight: 900, color: '#ffd23f', alpha: a }); },
    air: (t, ls, a) => { txt('slowly... very slowly', W / 2, 430, 64, { weight: 900, color: '#9fd6ff', alpha: a }); },
    flip: (t, ls, a) => { txt('N ⇄ S', W / 2, 440, 110, { weight: 900, color: '#ffd23f', alpha: a }); },
  },
};
