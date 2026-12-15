import * as THREE from 'three';

/* ============================================================
   What if friction disappeared?
   ?t=12.5  -> still frame at that time     ?clean -> hide buttons
   ============================================================ */
const params = new URLSearchParams(location.search);
const W = 1080, H = 1920;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;
function rng(seed) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* =====================  timeline  ===================== */
const DEFS = [
  ['normal', 'A normal day', 'Friction: ON', 'Just walking over to your friend.', 4.2],
  ['count', 'Friction turns off in...', '3... 2... 1...', '', 3.3],
  ['off', '0 seconds', 'Friction: OFF', 'Your foot slips.\nAnd you just... keep going.', 4.6],
  ['stand', 'Try to stand up', 'Impossible', 'Ice still has a tiny bit of friction.\nThis has zero. No grip at all.', 4.0],
  ['laces', 'Your shoes', 'Laces: untied', 'Knots only hold because of friction.\nEvery knot on Earth comes undone.', 4.2],
  ['cup', 'Your friend', 'Drink: gone', "You can't grip anything. It shoots\nout like a wet bar of soap.", 4.0],
  ['car', 'Cars', 'No brakes', "Tires can't grip. Brakes do nothing.\nIt just keeps gliding.", 4.4],
  ['nails', 'Buildings', 'Nails: out', 'Nails and screws are held in\nby friction. They slide right out.', 4.6],
  ['slope', 'Any hill', 'Everything slides', 'Parked cars, bins, everything\nslides to the bottom.', 4.6],
  ['push', 'One push', '1.5 m/s', "You push off your friend.\nHe hits the post. You don't stop.", 4.4],
  ['away', '1 minute later', '77 m', 'Still sliding. Only the air\nslows you down. Barely.', 4.4],
  ['hour', '1 hour later', '780 m', 'Still sliding.\n7 cm per second. Chilling.', 4.2],
  ['on', 'Friction: back ON', 'You stop.', 'No shoes. No drink.\nNo idea where you are.', 4.6],
];
const STAGES = [];
{ let s = 0; for (const [key, top, big, label, d] of DEFS) { STAGES.push({ key, top, big, label, start: s, dur: d }); s += d; } }
const stage = k => STAGES.find(x => x.key === k);
const st = k => stage(k).start;
function stageIndex(t) { let i = 0; for (let k = 0; k < STAGES.length; k++) if (t >= STAGES[k].start) i = k; return i; }
const stageAt = t => STAGES[stageIndex(t)];
const SI = k => STAGES.indexOf(stage(k));
const CUTS = ['car', 'slope', 'push', 'away', 'hour'];

const T_OFF = st('off');
const HERO_V = 1.1, X_SLIP = -0.6, FOOT = 0.82;
const X_HIT = 2.4 - 0.1 - FOOT;
const T_HIT = T_OFF + (X_HIT - X_SLIP) / HERO_V;
const X_REST = X_HIT + 0.09;
const FX_SIT = X_REST + 2 * FOOT;
const POST_X = FX_SIT + 0.25 + 0.07 + 0.07;
const T_LACE = st('laces') + 0.4, T_SHOE = st('laces') + 1.5;
const T_CUP = st('cup') + 0.8;
const T_NAIL = st('nails') + 0.3;
const T_SLIDE = st('slope') + 0.5;
const T_PUSH = st('push') + 1.3, V_PUSH = 1.5;
const T_ON = st('on') + 0.3;
const T_FLASH = st('on') + stage('on').dur;
const T_MORAL = T_FLASH + 0.45;
const DUR = T_MORAL + 4.4;

/* ---------- the shout clip ---------- */
const SHOUT_B64 = "__SHOUT_B64__";
let SHOUT_BUF = null, SHOUT_ENV = null, SHOUT_DUR = 1.33;
const SHOUTS = [
  ['off', 0.55, 1], ['laces', 1.7, 1], ['cup', 1.05, 1], ['car', 2.0, 1], ['nails', 2.3, 1], ['slope', 2.6, 1], ['hour', 1.0, 0.5], ['on', 1.5, 1],
].map(([k, off, rate], i) => ({ t: st(k) + off, key: k, i, rate, end: st(k) + stage(k).dur }));
const shoutLen = sh => Math.min(SHOUT_DUR / sh.rate, sh.end - sh.t);
function shoutAt(t) { for (let i = SHOUTS.length - 1; i >= 0; i--) { const sh = SHOUTS[i]; if (t >= sh.t) return t < sh.t + shoutLen(sh) ? sh : null; } return null; }
function shoutEnv(t) { const sh = shoutAt(t); if (!sh || !SHOUT_ENV) return 0; return SHOUT_ENV[clamp(Math.floor((t - sh.t) * sh.rate * 100), 0, SHOUT_ENV.length - 1)] || 0; }
async function loadShout() {
  const bytes = Uint8Array.from(atob(SHOUT_B64), c => c.charCodeAt(0));
  const oc = new OfflineAudioContext(1, 1, 48000);
  SHOUT_BUF = await oc.decodeAudioData(bytes.buffer); SHOUT_DUR = SHOUT_BUF.duration;
  const d = SHOUT_BUF.getChannelData(0), w = Math.floor(SHOUT_BUF.sampleRate / 100);
  const env = []; let mx = 0;
  for (let i = 0; i < d.length; i += w) { let a = 0; for (let j = i; j < Math.min(i + w, d.length); j++) a += d[j] * d[j]; const r = Math.sqrt(a / w); env.push(r); mx = Math.max(mx, r); }
  SHOUT_ENV = env.map(v => Math.pow(v / mx, 0.6));
}
const shoutReady = loadShout();

/* =====================  shared  ===================== */
const out = document.getElementById('out');
const ctx = out.getContext('2d');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const matCache = {};
const M = c => matCache[c] ??= new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: true });
const G = {
  leg: new THREE.BoxGeometry(0.17, 0.75, 0.2).translate(0, -0.375, 0),
  sock: new THREE.BoxGeometry(0.17, 0.1, 0.24).translate(0, -0.7, 0.03),
  arm: new THREE.CapsuleGeometry(0.07, 0.42, 3, 6).translate(0, -0.28, 0),
  body: new THREE.CapsuleGeometry(0.25, 0.45, 4, 8),
  head: new THREE.IcosahedronGeometry(0.23, 1),
  eye: new THREE.SphereGeometry(0.04, 8, 6),
  mouth: new THREE.SphereGeometry(0.065, 12, 8),
};
function makePerson(shirt, pants, skin) {
  const g = new THREE.Group(); g.rotation.order = 'YXZ';
  const add = (geo, m, x, y, z, parent = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };
  const pivot = (x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); g.add(p); return p; };
  const hipL = pivot(-0.11, 0.78), hipR = pivot(0.11, 0.78);
  add(G.leg, M(pants), 0, 0, 0, hipL); add(G.leg, M(pants), 0, 0, 0, hipR);
  add(G.sock, M(0xf4f4f4), 0, 0, 0, hipL); add(G.sock, M(0xf4f4f4), 0, 0, 0, hipR);
  const body = add(G.body, M(shirt), 0, 1.12, 0);
  const shL = pivot(-0.33, 1.38), shR = pivot(0.33, 1.38);
  add(G.arm, M(shirt), 0, 0, 0, shL); add(G.arm, M(shirt), 0, 0, 0, shR);
  const head = add(G.head, M(skin), 0, 1.66, 0);
  add(G.eye, M(0x111111), -0.08, 0.05, 0.2, head); add(G.eye, M(0x111111), 0.08, 0.05, 0.2, head);
  const mouth = add(G.mouth, M(0x2a0a0a), 0, -0.08, 0.2, head); mouth.scale.set(1, 0.45, 0.45);
  return { g, hipL, hipR, shL, shR, head, mouth, body };
}
const _q = new THREE.Quaternion(), _v = new THREE.Vector3();
// put a person so their hip point sits at (x, hipY, z), facing `heading`, body leaning by `lean`
function place(p, x, hipY, z, heading, lean) {
  p.g.rotation.set(lean, heading, 0);
  _q.setFromEuler(p.g.rotation); _v.set(0, 0.78, 0).applyQuaternion(_q);
  p.g.position.set(x - _v.x, hipY - _v.y, z - _v.z);
}
function resetLimbs(p) { for (const k of ['hipL', 'hipR', 'shL', 'shR', 'head']) p[k].rotation.set(0, 0, 0); }
function makeCar(color) {
  const g = new THREE.Group();
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  add(new THREE.BoxGeometry(4.2, 0.75, 1.8), M(color), 0, 0.72, 0);
  add(new THREE.BoxGeometry(2.3, 0.62, 1.64), M(0x2b3a4a), -0.25, 1.4, 0);
  add(new THREE.BoxGeometry(2.4, 0.1, 1.72), M(color), -0.25, 1.75, 0);
  const brake = new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff0000, emissiveIntensity: 1.6 });
  add(new THREE.BoxGeometry(0.06, 0.18, 0.4), brake, -2.12, 0.85, 0.6); add(new THREE.BoxGeometry(0.06, 0.18, 0.4), brake, -2.12, 0.85, -0.6);
  const head = new THREE.MeshStandardMaterial({ color: 0xfff6c8, emissive: 0xfff0a0, emissiveIntensity: 0.6 });
  add(new THREE.BoxGeometry(0.06, 0.16, 0.36), head, 2.12, 0.8, 0.6); add(new THREE.BoxGeometry(0.06, 0.16, 0.36), head, 2.12, 0.8, -0.6);
  const wheels = [];
  const wg = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 12).rotateX(Math.PI / 2);
  for (const [x, z] of [[1.3, 0.86], [1.3, -0.86], [-1.3, 0.86], [-1.3, -0.86]]) {
    const w = new THREE.Group(); w.position.set(x, 0.36, z); g.add(w);
    const m = new THREE.Mesh(wg, M(0x1b1b1b)); m.castShadow = true; w.add(m);
    const hub = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.28), M(0xbfc5cc)); w.add(hub);
    wheels.push(w);
  }
  return { g, wheels };
}
const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();

/* =====================  the world (meters)  ===================== */
const scene = new THREE.Scene();
const SKY = new THREE.Color(0x8ecbff), SUNSET = new THREE.Color(0xff9e6b);
scene.background = SKY.clone(); scene.fog = new THREE.Fog(SKY.clone(), 70, 420);
const cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 3000);
const hemi = new THREE.HemisphereLight(0xdff0ff, 0x5a7a4a, 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dd, 2.3); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 80 });
scene.add(sun, sun.target);
const SL = Math.sin(0.157), CL = Math.cos(0.157), HILL_X = -14, HILL_Z = -10.5;
{
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(4000, 900), M(0x7cc46b)); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.01; grass.receiveShadow = true; scene.add(grass);
  // plaza paving with tile lines (so you can SEE the sliding)
  const tc = document.createElement('canvas'); tc.width = tc.height = 256; const x = tc.getContext('2d');
  x.fillStyle = '#d9d0bf'; x.fillRect(0, 0, 256, 256);
  x.fillStyle = '#cfc5b2'; x.fillRect(0, 0, 128, 128); x.fillRect(128, 128, 128, 128);
  x.strokeStyle = '#a99f8c'; x.lineWidth = 6; x.strokeRect(0, 0, 128, 128); x.strokeRect(128, 128, 128, 128); x.strokeRect(128, 0, 128, 128); x.strokeRect(0, 128, 128, 128);
  const tt = new THREE.CanvasTexture(tc); tt.colorSpace = THREE.SRGBColorSpace; tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(1500, 7.5); tt.anisotropy = 8;
  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(3000, 15), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.9 }));
  plaza.rotation.x = -Math.PI / 2; plaza.position.set(-700, 0.004, 4); plaza.receiveShadow = true; scene.add(plaza);
  const rc = document.createElement('canvas'); rc.width = 256; rc.height = 64; const y = rc.getContext('2d');
  y.fillStyle = '#50555c'; y.fillRect(0, 0, 256, 64); y.fillStyle = '#f2f2f2'; y.fillRect(0, 29, 128, 6);
  const rt = new THREE.CanvasTexture(rc); rt.colorSpace = THREE.SRGBColorSpace; rt.wrapS = THREE.RepeatWrapping; rt.repeat.set(500, 1);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(3000, 7), new THREE.MeshStandardMaterial({ map: rt, roughness: 0.9 }));
  road.rotation.x = -Math.PI / 2; road.position.set(-700, 0.006, -7); road.receiveShadow = true; scene.add(road);
  // the hill street
  const hill = new THREE.Group(); hill.position.set(HILL_X, 0, HILL_Z); hill.rotation.x = 0.157; scene.add(hill);
  const hs = new THREE.Mesh(new THREE.BoxGeometry(24, 0.6, 80).translate(0, -0.3, -40), M(0x7cc46b)); hs.receiveShadow = true; hill.add(hs);
  const hr = new THREE.Mesh(new THREE.BoxGeometry(8, 0.04, 80).translate(0, 0.02, -40), M(0x50555c)); hr.receiveShadow = true; hill.add(hr);
  for (const sx of [-4.9, 4.9]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 80).translate(sx, 0.05, -40), M(0xc9c1ae)); sw.receiveShadow = true; hill.add(sw); }
  for (let i = 0; i < 16; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.05, 2), M(0xf2f2f2)); d.position.set(0, 0.03, -2 - i * 5); hill.add(d); }
  // buildings (instanced)
  const r = rng(7), COLS = [0xf4e1c1, 0xe8b4a0, 0xb8c4d6, 0xd8d0f0, 0xf2c57c, 0xc9e4ca, 0xa8dadc, 0xf6bd60];
  const B = [];
  for (let bx = 40; bx > -520; bx -= 7.6) { if (bx > -25 && bx < -3) continue; const w = 5 + r() * 2, h = 5 + r() * 7; B.push([bx, 0, -17.5, w, h, 7, COLS[Math.floor(r() * 8)], true]); }
  for (const sx of [-22.5, -5.5]) for (let s = 4; s < 60; s += 8.5) { const h = 6 + r() * 6; B.push([HILL_X + sx + 14, s * SL - 1.5, HILL_Z - s * CL, 6, h + 1.5, 7.5, COLS[Math.floor(r() * 8)], false]); }
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const bm = new THREE.InstancedMesh(box, new THREE.MeshStandardMaterial({ roughness: 0.85, flatShading: true }), B.length);
  const roofs = B.filter(b => b[7]);
  const rm = new THREE.InstancedMesh(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0), M(0xa0523d), roofs.length);
  const mtx = new THREE.Matrix4(), c = new THREE.Color(), q0 = new THREE.Quaternion();
  B.forEach((b, i) => { mtx.compose(new THREE.Vector3(b[0], b[1], b[2]), q0, new THREE.Vector3(b[3], b[4], b[5])); bm.setMatrixAt(i, mtx); bm.setColorAt(i, c.set(b[6])); });
  roofs.forEach((b, i) => { mtx.compose(new THREE.Vector3(b[0], b[1] + b[4], b[2]), q0, new THREE.Vector3(b[3] * 1.05, 2.2, b[5] * 1.05)); rm.setMatrixAt(i, mtx); });
  // windows
  const WN = []; B.forEach(b => { for (let wy = 1.6; wy < b[4] - 1; wy += 2.4) for (let wx = -b[3] / 2 + 1.1; wx < b[3] / 2 - 0.6; wx += 1.6) WN.push([b[0] + wx, b[1] + wy, b[2] + b[5] / 2 + 0.02]); });
  const wm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.8, 1.1, 0.05), M(0x3d5a80), WN.length);
  WN.forEach((p, i) => { mtx.makeTranslation(p[0], p[1], p[2]); wm.setMatrixAt(i, mtx); });
  bm.castShadow = bm.receiveShadow = rm.castShadow = true; scene.add(bm, rm, wm);
  // trees
  const TR = []; for (let tx = 38; tx > -1100; tx -= 4.6 + r() * 3) { if (tx > -26 && tx < -2) continue; if (tx < -520 && r() < 0.6) continue; TR.push([tx + r(), -12 - r() * 1.5, 0.8 + r() * 0.7]); }
  for (let i = 0; i < 40; i++) TR.push([-560 - r() * 500, 13 + r() * 40, 0.8 + r() * 0.9]);
  const tm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.18, 1.3, 6).translate(0, 0.65, 0), M(0x7a5230), TR.length);
  const lm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0).translate(0, 2, 0), M(0x4caf50), TR.length);
  TR.forEach((p, i) => { mtx.compose(new THREE.Vector3(p[0], 0, p[1]), q0, new THREE.Vector3(p[2], p[2], p[2])); tm.setMatrixAt(i, mtx); lm.setMatrixAt(i, mtx); });
  tm.castShadow = lm.castShadow = true; scene.add(tm, lm);
  // lamp posts along the plaza (the one at POST_X is the one he bonks into)
  const LP = [POST_X]; for (let lx = POST_X - 22; lx > -560; lx -= 22) LP.push(lx);
  LP.forEach((lx, i) => {
    const z = i === 0 ? 0 : -2.9;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 4.2, 8).translate(0, 2.1, 0), M(0x2d3142)); p.position.set(lx, 0, z); p.castShadow = true; scene.add(p);
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfff4c2, emissive: 0xffe08a, emissiveIntensity: 0.5 })); l.position.set(lx, 4.3, z); scene.add(l);
  });
  // a couple of benches
  for (const bx of [-3.5, -40, -66, -95, -130]) {
    const g = new THREE.Group(); g.position.set(bx, 0, -2.7);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.5), M(0x9c6644)); seat.position.y = 0.45; g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 0.06), M(0x9c6644)); back.position.set(0, 0.75, -0.22); g.add(back);
    for (const sx of [-0.8, 0.8]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.45), M(0x2d3142)); lg.position.set(sx, 0.22, 0); g.add(lg); }
    g.children.forEach(m => m.castShadow = true); scene.add(g);
  }
}

/* ---------- people ---------- */
const hero = makePerson(0xff6b2c, 0x1d3557, 0xf1c27d); scene.add(hero.g);
const friend = makePerson(0x4ea8de, 0x333333, 0x8d5524); scene.add(friend.g);
const cupGeo = new THREE.CylinderGeometry(0.06, 0.05, 0.17, 12);
const cupHeld = new THREE.Mesh(cupGeo, M(0xe63946)); cupHeld.position.set(0, -0.6, 0.05); friend.shR.add(cupHeld);
const cupFree = new THREE.Mesh(cupGeo, M(0xe63946)); cupFree.castShadow = true; scene.add(cupFree);
const NPC = [];
{ const r = rng(31), SH = [0x2a9d8f, 0xe9c46a, 0x9b5de5, 0xf15bb5, 0x00bbf9, 0x90be6d, 0xe76f51], SK = [0xf1c27d, 0x8d5524, 0xc68642, 0xffdbac, 0xe0ac69];
  for (let i = 0; i < 7; i++) { const p = makePerson(SH[i], 0x333333, SK[i % 5]); p.base = [-64 - i * 4.6 - r() * 2, 1.0 + r() * 3.6, r() * 6.28, r()]; scene.add(p.g); NPC.push(p); } }

/* ---------- shoes with laces ---------- */
const shoes = [0, 1].map(i => {
  const g = new THREE.Group();
  const sole = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.05, 0.33), M(0xf4f4f4)); sole.position.set(0, -0.045, 0.04); g.add(sole);
  const up = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.3), M(i ? 0x111111 : 0x111111)); up.position.set(0, 0.035, 0.03); g.add(up);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.205, 0.04, 0.12), M(0xff6b2c)); stripe.position.set(0, 0.03, -0.02); g.add(stripe);
  const bow = new THREE.Group(); bow.position.set(0, 0.1, 0.09); g.add(bow);
  const loopG = new THREE.TorusGeometry(0.04, 0.009, 5, 12);
  const loops = [-1, 1].map(s => { const m = new THREE.Mesh(loopG, M(0xffffff)); m.position.set(s * 0.04, 0.0, 0); m.rotation.set(Math.PI / 2, 0, s * 0.4); bow.add(m); return m; });
  const ends = [-1, 1].map(s => { const piv = new THREE.Group(); piv.position.set(s * 0.01, 0, 0); bow.add(piv); const m = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.09).translate(0, 0, 0.045), M(0xffffff)); piv.add(m); piv.rotation.y = s * 0.5; return piv; });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  scene.add(g); return { g, loops, ends, bow };
});

/* ---------- the snack kiosk ---------- */
const KX = 6.4, KZ = -1.4;
const planks = [], kNails = [];
const kiosk = { roof: new THREE.Group(), beams: [], boards: [] };
{
  const r = rng(99), WOOD = [0xc08552, 0xb5764a, 0xcc9466, 0xa86b3c];
  const addPlank = (x, z, axis, sign, w) => {
    const piv = new THREE.Group(); piv.position.set(x, 0, z); scene.add(piv);
    const geo = axis === 'x' ? new THREE.BoxGeometry(w, 2.1, 0.05) : new THREE.BoxGeometry(0.05, 2.1, w);
    const m = new THREE.Mesh(geo.translate(0, 1.05, 0), M(WOOD[Math.floor(r() * 4)])); m.castShadow = m.receiveShadow = true; piv.add(m);
    const normal = axis === 'x' ? new THREE.Vector3(0, 0, sign) : new THREE.Vector3(sign, 0, 0);
    const p = { piv, axis, sign, normal, delay: 0.9 + r() * 0.9, x, z }; planks.push(p);
    for (const ny of [0.5, 1.8]) {
      const n = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.1, 5), M(0x6c757d));
      const base = new THREE.Vector3(x, ny, z).addScaledVector(normal, 0.03);
      n.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal); n.position.copy(base); scene.add(n);
      kNails.push({ m: n, base, normal, delay: 0.1 + r() * 0.5, spin: r() * 6 });
    }
  };
  for (let i = 0; i < 9; i++) addPlank(KX - 1.0 + i * 0.25, KZ - 0.8, 'x', -1, 0.24);
  for (let i = 0; i < 6; i++) { addPlank(KX - 1.12, KZ - 0.62 + i * 0.25, 'z', -1, 0.24); addPlank(KX + 1.12, KZ - 0.62 + i * 0.25, 'z', 1, 0.24); }
  for (const by of [0.5, 1.8]) { const b = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.08), M(0x8d5b34)); b.position.set(KX, by, KZ - 0.72); b.castShadow = true; scene.add(b); kiosk.beams.push({ m: b, y: by, d: 1.0 + r() * 0.5 }); }
  for (const [by, h] of [[0.25, 0.22], [0.5, 0.22], [0.75, 0.22], [1.0, 0.06]]) {
    const b = new THREE.Mesh(h > 0.1 ? new THREE.BoxGeometry(2.3, h, 0.05) : new THREE.BoxGeometry(2.4, 0.06, 0.5), M(h > 0.1 ? WOOD[Math.floor(r() * 4)] : 0xf6f1e9));
    b.position.set(KX, by, KZ + (h > 0.1 ? 0.8 : 0.65)); b.castShadow = true; scene.add(b); kiosk.boards.push({ m: b, y: by, z: b.position.z, d: 0.8 + r() * 0.8, flat: h < 0.1 });
  }
  // roof + awning + sign
  const roof = kiosk.roof; roof.position.set(KX, 2.1, KZ); scene.add(roof);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.12, 2.1), M(0xe63946)); slab.position.y = 0.06; slab.castShadow = true; roof.add(slab);
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 0.7), M(i % 2 ? 0xffffff : 0xe63946)); s.position.set(-1.12 + i * 0.45, -0.12, 1.3); s.rotation.x = 0.35; roof.add(s); }
  const sc = document.createElement('canvas'); sc.width = 512; sc.height = 128; const x = sc.getContext('2d');
  x.fillStyle = '#ffd23f'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#1b1b1b'; x.font = '900 86px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SNACKS', 256, 68);
  const stx = new THREE.CanvasTexture(sc); stx.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.45), new THREE.MeshStandardMaterial({ map: stx })); sign.position.set(0, 0.42, 1.0); roof.add(sign);
  const sb = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.5, 0.04), M(0x1b1b1b)); sb.position.set(0, 0.42, 0.97); roof.add(sb);
}

/* ---------- cars ---------- */
const carRoad = makeCar(0xe63946); scene.add(carRoad.g);
const hillThings = [];
{
  const add = (o, x, s0, kind) => { scene.add(o.g || o); hillThings.push({ o: o.g || o, wheels: o.wheels || [], x, s0, kind }); };
  add(makeCar(0x4ea8de), HILL_X - 2.0, 6, 'car');
  add(makeCar(0xf2c57c), HILL_X + 2.0, 13, 'car');
  add(makeCar(0x90be6d), HILL_X - 2.0, 22, 'car');
  const binG = new THREE.CylinderGeometry(0.3, 0.26, 0.95, 10).translate(0, 0.475, 0);
  for (const [x, s] of [[-4.9, 2.5], [4.9, 8], [-4.9, 16], [4.9, 19]]) { const b = new THREE.Mesh(binG, M(0x2a9d8f)); b.castShadow = true; const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 10), M(0x1d6f66)); lid.position.y = 0.97; b.add(lid); add(b, HILL_X + x, s, 'bin'); }
}

/* =====================  motion  ===================== */
function heroX(t) {
  const k = stageIndex(t);
  if (k >= SI('on')) return -(780 + 0.066 * clamp(t - st('on'), 0, 0.3));
  if (k >= SI('hour')) return -(780 + 0.066 * (t - st('hour')));
  if (k >= SI('away')) return -(77 + 1.1 * (t - st('away')));
  if (t >= T_PUSH) return X_REST - V_PUSH * (t - T_PUSH);
  if (t < T_HIT) return X_SLIP + HERO_V * (t - T_OFF);
  return X_HIT + (X_REST - X_HIT) * smooth((t - T_HIT) / 0.3);
}
const sitLegs = lean => -Math.PI / 2 - lean + 0.05;
function poseHero(t) {
  const s = stageAt(t), key = s.key, env = shoutEnv(t), ls = t - s.start;
  resetLimbs(hero);
  let sit = t < T_OFF ? 0 : smooth((t - T_OFF) / 0.42);
  const bump = t >= T_OFF && t < T_OFF + 0.5 ? Math.sin(Math.PI * (t - T_OFF) / 0.5) : 0;
  const phase = t * HERO_V / 0.7 * Math.PI, wa = t < T_OFF ? 1 : 0;
  let lean = lerp(0, -0.25, sit) - 0.45 * bump, lift = 0;
  if (key === 'hour') lean = -1.05;
  if (key === 'on') { lean = lerp(-1.05, -0.25, smooth((t - T_ON - 0.2) / 0.5)); sit *= 1 - smooth((t - (st('on') + 1.1)) / 0.8); lean *= sit; }
  if (key === 'stand' && ls > 0.2) { const p = ((ls - 0.2) % 1.3) / 1.3; lift = p < 0.55 ? Math.sin(Math.PI * p / 0.55) * 0.2 : 0; }
  const hipY = lerp(0.78 + 0.03 * Math.abs(Math.sin(phase)) * wa, 0.15, sit) + lift + 0.08 * bump;
  place(hero, heroX(t), hipY, 0, Math.PI / 2, lean);
  const legs = sitLegs(lean);
  hero.hipL.rotation.x = lerp(0.45 * Math.sin(phase) * wa, legs, sit) + 0.5 * bump;
  hero.hipR.rotation.x = lerp(-0.45 * Math.sin(phase) * wa, legs, sit) - 0.9 * bump;
  hero.hipL.rotation.z = -0.1 * sit; hero.hipR.rotation.z = 0.1 * sit;
  hero.shL.rotation.x = lerp(-0.4 * Math.sin(phase) * wa, 0.55, sit) - 2.6 * bump;
  hero.shR.rotation.x = lerp(0.4 * Math.sin(phase) * wa, 0.55, sit) - 2.6 * bump;
  hero.shL.rotation.z = -0.1 - 0.5 * bump; hero.shR.rotation.z = 0.1 + 0.5 * bump;
  hero.head.rotation.x = -0.1 - 0.25 * env;
  if (key === 'stand') { const fl = lift > 0 ? 0 : 1; hero.shL.rotation.x = lift > 0 ? 0.25 : -1.8 + 0.8 * Math.sin(t * 13); hero.shR.rotation.x = lift > 0 ? 0.25 : -1.8 + 0.8 * Math.sin(t * 13 + 2); hero.shL.rotation.z = -0.3 - 0.6 * fl; hero.shR.rotation.z = 0.3 + 0.6 * fl; hero.hipL.rotation.z -= 0.25 * fl * Math.abs(Math.sin(t * 6)); hero.hipR.rotation.z += 0.25 * fl * Math.abs(Math.sin(t * 6)); }
  if (key === 'laces') { hero.head.rotation.x = 0.5 - 0.25 * env; hero.shL.rotation.x = 0.4; hero.shR.rotation.x = 0.4; if (t > T_SHOE) { hero.shL.rotation.x = -1.2; hero.shR.rotation.x = -1.2; } }
  if (key === 'cup') hero.head.rotation.y = -0.15;
  if (key === 'car') { hero.head.rotation.y = 0.9; hero.head.rotation.x -= 0.1; }
  if (key === 'nails') hero.head.rotation.y = 0.35;
  if (key === 'push') {
    const w = smooth((ls - 0.3) / 0.8) * (1 - smooth((t - T_PUSH) / 0.12));
    hero.hipL.rotation.x -= 0.75 * w; hero.hipR.rotation.x -= 0.75 * w;
    hero.shL.rotation.x = 0.55 - 1.6 * w; hero.shR.rotation.x = 0.55 - 1.6 * w;
    if (t > T_PUSH) { hero.shL.rotation.x = -2.2 + 0.4 * Math.sin(t * 9); hero.shR.rotation.x = -2.2 + 0.4 * Math.sin(t * 9 + 1); hero.shL.rotation.z = -0.5; hero.shR.rotation.z = 0.5; }
  }
  if (key === 'away') { hero.shL.rotation.x = -2.5 + 0.5 * Math.sin(t * 9); hero.shR.rotation.x = -2.5 + 0.5 * Math.sin(t * 9 + 1.3); hero.shL.rotation.z = -0.45; hero.shR.rotation.z = 0.45; hero.head.rotation.y = 0.5 * Math.sin(t * 2); }
  if (key === 'hour' || (key === 'on' && t < T_ON + 0.2)) { hero.shL.rotation.x = -2.95; hero.shR.rotation.x = -2.95; hero.shL.rotation.z = -0.55; hero.shR.rotation.z = 0.55; hero.head.rotation.x = 0.35 - 0.25 * env; }
  if (key === 'on' && t >= T_ON + 0.2) {
    const up = smooth((t - (st('on') + 1.1)) / 0.8);
    hero.shL.rotation.x = lerp(0.3, 0, up); hero.shR.rotation.x = lerp(0.3, 0, up);
    hero.shL.rotation.z = -0.15 - 0.5 * up * (t > st('on') + 2.2 ? 1 : 0); hero.shR.rotation.z = 0.15 + 0.5 * up * (t > st('on') + 2.2 ? 1 : 0);
    if (t > st('on') + 2.2) hero.head.rotation.y = 0.7 * Math.sin((t - st('on') - 2.2) * 2.6);
  }
  hero.mouth.scale.set(1 + 1.2 * env, 0.3 + 2.0 * env, 0.45);
}
function friendX(t) {
  if (t < T_HIT) return 2.4;
  let x = lerp(2.4, FX_SIT, smooth((t - T_HIT) / 0.4));
  if (t > T_PUSH) x += Math.min(0.07, V_PUSH * (t - T_PUSH)) - 0.03 * smooth((t - T_PUSH - 0.05) / 0.2);
  return x;
}
function poseFriend(t) {
  const s = stageAt(t), key = s.key, ls = t - s.start;
  resetLimbs(friend);
  const fk = t < T_HIT ? 0 : smooth((t - T_HIT) / 0.4);
  const fb = t >= T_HIT && t < T_HIT + 0.4 ? Math.sin(Math.PI * (t - T_HIT) / 0.4) : 0;
  let lean = lerp(0, -0.25, fk) + 0.5 * fb, lift = 0;
  if (key === 'stand' && ls > 0.6) { const p = ((ls - 0.6) % 1.5) / 1.5; lift = p < 0.5 ? Math.sin(Math.PI * p / 0.5) * 0.14 : 0; }
  place(friend, friendX(t), lerp(0.78, 0.15, fk) + lift, 0, -Math.PI / 2, lean);
  const legs = sitLegs(lean);
  friend.hipL.rotation.x = lerp(0, legs, fk) - 0.6 * fb; friend.hipR.rotation.x = lerp(0, legs, fk) - 0.9 * fb;
  friend.hipL.rotation.z = -0.1 * fk; friend.hipR.rotation.z = 0.1 * fk;
  friend.shL.rotation.x = lerp(0, 0.55, fk) - 2.4 * fb; friend.shR.rotation.x = lerp(-0.7, -1.1, fk);
  friend.shL.rotation.z = -0.1; friend.shR.rotation.z = 0.15;
  // wave hello
  if (t > 1.0 && t < 3.0) { const w = smooth((t - 1.0) / 0.25) * (1 - smooth((t - 2.75) / 0.25)); friend.shL.rotation.x = -2.6 * w; friend.shL.rotation.z = -0.3 - 0.35 * Math.sin(t * 14) * w; }
  // gravity-style balancing once friction is gone (standing still needs no friction... if you don't move)
  if (t >= T_OFF && t < T_HIT) { const b = smooth((t - T_OFF) / 0.3); friend.shL.rotation.x = -1.6 * b + Math.sin(t * 12) * b; friend.shL.rotation.z = -0.8 * b; friend.shR.rotation.z = 0.15 + 0.5 * b; friend.g.rotation.z = 0.06 * Math.sin(t * 7) * b; }
  if (key === 'stand') { friend.shL.rotation.x = lift > 0 ? 0.25 : -1.5 + 0.7 * Math.sin(t * 11); friend.shL.rotation.z = -0.6; }
  if (key === 'cup') {
    if (t < T_CUP) { const sq = smooth((t - T_CUP + 0.25) / 0.25); friend.shR.rotation.x = -1.1 - 0.15 * sq; }
    else { const d = smooth((t - T_CUP - 0.25) / 0.3); friend.shR.rotation.x = -1.25 - 1.3 * d; friend.shL.rotation.x = 0.55 - 3.0 * d; friend.shL.rotation.z = -0.3 * d; friend.shR.rotation.z = 0.3 * d; friend.head.rotation.x = -0.4 * d; }
  }
  if (t > T_CUP && key !== 'cup') { friend.shR.rotation.x = 0.55; }
  if (key === 'car') friend.head.rotation.y = -0.9;
  if (key === 'nails') friend.head.rotation.y = -0.6;
  if (key === 'push') {
    const w = smooth((ls - 0.3) / 0.8) * (1 - smooth((t - T_PUSH) / 0.12));
    friend.hipL.rotation.x -= 0.75 * w; friend.hipR.rotation.x -= 0.75 * w;
    if (t > T_PUSH + 0.07) { const o = Math.exp(-(t - T_PUSH - 0.07) * 3); friend.head.rotation.x = -0.6 * o; friend.shL.rotation.x = -2.0 * (1 - o) - 0.4; friend.shL.rotation.z = -0.6; }
  }
  cupHeld.visible = t < T_CUP;
}
// snapshots (computed once from the deterministic poses)
const SHOE_SNAP = [], CUP_SNAP = {};
function snapshots() {
  poseHero(T_SHOE); hero.g.updateMatrixWorld(true);
  [hero.hipL, hero.hipR].forEach((h, i) => { SHOE_SNAP[i] = { p: h.localToWorld(new THREE.Vector3(0, -0.7, 0.04)), q: h.getWorldQuaternion(new THREE.Quaternion()) }; });
  poseFriend(T_CUP - 0.001); friend.g.updateMatrixWorld(true);
  CUP_SNAP.p = cupHeld.getWorldPosition(new THREE.Vector3());
}
snapshots();
const CUP_V = new THREE.Vector3(-0.9, 3.4, 1.3), CUP_TLAND = (() => { const y0 = CUP_SNAP.p.y - 0.06; return (CUP_V.y + Math.sqrt(CUP_V.y ** 2 + 2 * 9.8 * y0)) / 9.8; })();
const _e = new THREE.Euler();
function updateShoes(t) {
  const k = stageIndex(t);
  shoes.forEach((sh, i) => {
    sh.g.visible = k <= SI('car');
    const un = smooth((t - T_LACE) / 0.8);
    sh.loops.forEach(l => l.scale.setScalar(Math.max(0.001, 1 - un)));
    sh.ends.forEach((e, j) => { e.rotation.y = (j ? 1 : -1) * (0.5 + 1.1 * un); e.rotation.x = -0.6 * un; e.scale.z = 1 + 1.4 * un; });
    if (t < T_SHOE) {
      const h = i ? hero.hipR : hero.hipL;
      h.localToWorld(sh.g.position.set(0, -0.7, 0.04)); h.getWorldQuaternion(sh.g.quaternion);
    } else {
      const tau = t - T_SHOE, dir = i ? -1 : 1, f = smooth(tau / 0.3);
      sh.g.position.copy(SHOE_SNAP[i].p).add(_v.set(0.12 * tau, 0, dir * 0.55 * tau));
      sh.g.position.y = lerp(SHOE_SNAP[i].p.y, 0.07, f);
      _q.setFromEuler(_e.set(0, (dir > 0 ? 0 : Math.PI) + 0.9 * tau * dir, 0));
      sh.g.quaternion.copy(SHOE_SNAP[i].q).slerp(_q, f);
    }
  });
}
function updateCup(t) {
  cupFree.visible = t >= T_CUP && stageIndex(t) <= SI('car');
  if (!cupFree.visible) return;
  const tau = t - T_CUP;
  if (tau < CUP_TLAND) {
    cupFree.position.copy(CUP_SNAP.p).addScaledVector(CUP_V, tau); cupFree.position.y -= 4.9 * tau * tau;
    cupFree.rotation.set(tau * 9, 0, tau * 5);
  } else {
    const ts = tau - CUP_TLAND;
    cupFree.position.copy(CUP_SNAP.p).addScaledVector(CUP_V, CUP_TLAND); cupFree.position.x += CUP_V.x * ts; cupFree.position.z += CUP_V.z * ts;
    cupFree.position.y = 0.06; cupFree.rotation.set(Math.PI / 2, ts * 3, 0, 'YXZ');
  }
}
function updateKiosk(t) {
  const a = t - T_NAIL;
  kNails.forEach(n => {
    const k1 = smooth((a - n.delay) / 0.25), k2 = smooth((a - n.delay - 0.25) / 0.45);
    n.m.position.copy(n.base).addScaledVector(n.normal, 0.35 * k1 + 0.25 * k2);
    n.m.position.y = lerp(n.base.y + 0.12 * Math.sin(Math.PI * k1), 0.02, k2);
    if (k1 > 0) { n.m.quaternion.setFromUnitVectors(_v.set(0, 1, 0), n.normal); n.m.rotateX(k2 * (1.57 + n.spin)); }
  });
  planks.forEach(p => {
    const tt = a - p.delay, k = tt < 0 ? 0 : Math.min(1, 0.5 * 9.8 * tt * tt / 1.6), k2 = smooth((tt - 0.55) / 1.4);
    const ang = k * Math.PI / 2 * 0.98;
    if (p.axis === 'x') { p.piv.rotation.x = -ang * -p.sign * -1; p.piv.rotation.x = p.sign < 0 ? -ang : ang; p.piv.position.z = p.z + p.sign * 0.5 * k2; }
    else { p.piv.rotation.z = p.sign > 0 ? -ang : ang; p.piv.position.x = p.x + p.sign * 0.5 * k2; }
  });
  kiosk.beams.forEach(b => { const tt = a - b.d; b.m.position.y = tt < 0 ? b.y : Math.max(0.06, b.y - 4.9 * tt * tt); });
  kiosk.boards.forEach(b => { const tt = a - b.d, k = smooth(tt / 0.5); b.m.position.y = tt < 0 ? b.y : Math.max(b.flat ? 0.04 : 0.03, b.y - 4.9 * tt * tt); b.m.rotation.x = b.flat ? 0 : -Math.PI / 2 * k; b.m.position.z = b.z + 0.7 * smooth((tt - 0.3) / 1.2); });
  const tr = a - 1.6, rk = tr < 0 ? 0 : Math.min(1, 4.9 * tr * tr / 1.95);
  kiosk.roof.position.set(KX + 0.9 * smooth((tr - 0.5) / 1.5), 2.1 - 1.95 * rk, KZ + 0.4 * smooth((tr - 0.5) / 1.5));
  kiosk.roof.rotation.z = -0.12 * rk;
}
function updateHill(t) {
  const a = 9.8 * SL, tau = Math.max(0, t - T_SLIDE);
  const vis = stageIndex(t) >= SI('slope') - 1 && stageIndex(t) <= SI('slope');
  hillThings.forEach(h => {
    h.o.visible = vis;
    const tb = Math.sqrt(2 * h.s0 / a);
    let s, flat = 0;
    if (tau < tb) s = h.s0 - 0.5 * a * tau * tau; else { s = 0; flat = a * tb * (tau - tb); }
    if (s > 0) { h.o.position.set(h.x, s * SL, HILL_Z - s * CL); h.o.rotation.set(h.kind === 'car' ? 0.157 : 0.157, h.kind === 'car' ? -Math.PI / 2 : 0, 0); }
    else { h.o.position.set(h.x, 0, HILL_Z + flat); h.o.rotation.set(0, h.kind === 'car' ? -Math.PI / 2 : 0, 0); }
    if (h.kind === 'bin' && tau > 0) h.o.rotation.y = tau * 0.8;
    // wheels don't turn: no friction, nothing makes them roll
  });
}
function updateCarRoad(t) {
  const on = stageAt(t).key === 'car', ls = t - st('car');
  carRoad.g.visible = on;
  carRoad.g.position.set(-11 + 4.6 * ls, 0, -5.4);
  carRoad.g.rotation.y = -0.22 * ls;
  carRoad.wheels.forEach(w => w.rotation.z = -ls * 30);   // driver flooring it, wheels spin, goes nowhere faster
}
function updateNPC(t) {
  const on = stageAt(t).key === 'away';
  NPC.forEach((p, i) => {
    p.g.visible = on; if (!on) return;
    resetLimbs(p);
    const [x, z, h, ph] = p.base;
    place(p, x + 0.25 * Math.sin(t * 0.3 + ph * 6), 0.15, z, h + 0.1 * t, -0.25);
    p.hipL.rotation.x = p.hipR.rotation.x = sitLegs(-0.25); p.hipL.rotation.z = -0.1; p.hipR.rotation.z = 0.1;
    p.shL.rotation.x = i % 2 ? -2.3 + 0.5 * Math.sin(t * 8 + i) : 0.55; p.shR.rotation.x = i % 3 ? 0.55 : -2.3 + 0.5 * Math.sin(t * 8 + i);
  });
}

/* ---------- camera ---------- */
function camStage(s, t) {
  const hx = heroX(t);
  switch (s.key) {
    case 'normal': case 'count': return [[hx + 0.3, 1.8, 6.5], [hx + 1.8, 0.9, 0]];
    case 'off': return [[1.0, 1.9, 6.8], [1.6, 0.6, 0]];
    case 'stand': return [[2.2, 1.45, 4.6], [2.35, 0.45, 0]];
    case 'laces': return [[1.25, 0.95, 2.0], [2.35, 0.12, 0.05]];
    case 'cup': return [[1.9, 1.7, 5.4], [2.4, 0.95, 0.4]];
    case 'car': return [[1.8, 2.2, 7.8], [0.6, 0.8, -4.8]];
    case 'nails': return [[3.4, 2.5, 6.9], [6.2, 0.9, -1.3]];
    case 'slope': return [[HILL_X, 2.0, 1.2], [HILL_X, 3.4, -22]];
    case 'push': return [[0.9, 1.9, 6.4], [1.3, 0.55, 0]];
    case 'away': return [[hx + 2.6, 1.6, 4.6], [hx - 0.4, 0.6, 0]];
    default: return [[hx + 2.8, 1.35, 4.3], [hx - 0.6, 0.75, -1]];
  }
}
function updateCam(t) {
  const i = stageIndex(t), s = STAGES[i];
  let [p, l] = camStage(s, t);
  if (i > 0 && !CUTS.includes(s.key)) {
    const prev = STAGES[i - 1], [p0, l0] = camStage(prev, s.start), k = smooth((t - s.start) / 0.6);
    p = p0.map((v, j) => lerp(v, p[j], k)); l = l0.map((v, j) => lerp(v, l[j], k));
  }
  const shake = (t > T_HIT && t < T_HIT + 0.3 ? 0.03 : 0) + (t > T_ON && t < T_ON + 0.25 ? 0.04 : 0) + (s.key === 'nails' && t > st('nails') + 1.8 && t < st('nails') + 2.3 ? 0.04 : 0);
  cam.position.set(p[0] + Math.sin(t * 47) * shake, p[1] + Math.sin(t * 39) * shake, p[2]);
  cam.lookAt(l[0], l[1], l[2]);
  // sun / shadows follow what we're looking at
  sun.target.position.set(l[0], 0, l[2]);
  const dusk = s.key === 'hour' || s.key === 'on';
  if (dusk) { sun.position.set(l[0] - 18, 7, l[2] + 10); sun.color.set(0xffb27a); sun.intensity = 2.0; scene.background.copy(SUNSET); hemi.intensity = 0.8; }
  else { sun.position.set(l[0] + 9, 21, l[2] + 13); sun.color.set(0xfff2dd); sun.intensity = 2.3; scene.background.copy(SKY); hemi.intensity = 1.15; }
  scene.fog.color.copy(scene.background);
}
function update(t) {
  poseHero(t); poseFriend(t);
  friend.g.visible = stageIndex(t) <= SI('push');
  hero.g.updateMatrixWorld(true);
  updateShoes(t); updateCup(t); updateKiosk(t); updateHill(t); updateCarRoad(t); updateNPC(t); updateCam(t);
}

/* =====================  2D overlay  ===================== */
const F = "system-ui,-apple-system,'Segoe UI',Roboto,Ubuntu,'Noto Sans','DejaVu Sans',sans-serif";
function txt(s, x, y, size, { weight = 800, color = '#fff', stroke = true, align = 'center', alpha = 1, maxW = 980 } = {}) {
  ctx.save(); ctx.globalAlpha = clamp(alpha);
  ctx.font = `${weight} ${size}px ${F}`;
  const w = ctx.measureText(s).width;
  if (w > maxW) { size = size * maxW / w; ctx.font = `${weight} ${size}px ${F}`; }
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (stroke) { ctx.lineWidth = size * 0.17; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y); ctx.restore();
}
const proj = new THREE.Vector3();
function toScreen(v) { proj.copy(v).project(cam); return proj.z > 1 ? null : [(proj.x + 1) / 2 * W, (1 - proj.y) / 2 * H]; }
function marker(s, label, alpha, color = '#ffd23f') {
  ctx.save(); ctx.globalAlpha = clamp(alpha); ctx.strokeStyle = color; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(s[0], s[1], 16, 0, Math.PI * 2); ctx.stroke();
  ctx.font = `900 46px ${F}`;
  const w = ctx.measureText(label).width;
  const dir = s[0] + 110 + w < W - 20 ? 1 : s[0] - 110 - w > 20 ? -1 : 0;
  ctx.beginPath(); ctx.moveTo(s[0] + 14 * dir, s[1] - 16); ctx.lineTo(s[0] + 90 * dir, s[1] - 90); ctx.stroke();
  ctx.restore();
  if (dir) txt(label, s[0] + 100 * dir, s[1] - 112, 46, { weight: 900, color, alpha, align: dir > 0 ? 'left' : 'right' });
  else txt(label, clamp(s[0], w / 2 + 20, W - w / 2 - 20), s[1] - 116, 46, { weight: 900, color, alpha });
}
function bubble(text, x, y, alpha) {
  ctx.save(); ctx.globalAlpha = clamp(alpha); ctx.font = `800 40px ${F}`;
  const w = ctx.measureText(text).width + 44, h = 70, bx = clamp(x - w / 2, 40, W - 24 - w), by = y - h - 34, tx = clamp(x, bx + 30, bx + w - 30);
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(bx, by, w, h, 22); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tx - 14, by + h - 2); ctx.lineTo(clamp(x, bx, bx + w), y - 6); ctx.lineTo(tx + 14, by + h - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillRect(tx - 12, by + h - 8, 24, 8);
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, bx + w / 2, by + h / 2 + 1);
  ctx.restore();
}
const hp = new THREE.Vector3();
function headBubble(p, text, t0, t1, t) {
  if (t < t0 || t > t1 || !p.g.visible) return;
  p.head.getWorldPosition(hp); hp.y += 0.4; const s = toScreen(hp);
  if (s && s[1] > 430) bubble(text, s[0], s[1], smooth((t - t0) / 0.12) * (1 - smooth((t - t1 + 0.2) / 0.2)));
}
function drawHUD(t) {
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
  if (t >= T_FLASH) {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    const a1 = smooth((t - T_MORAL) / 0.35), a2 = smooth((t - T_MORAL - 0.45) / 0.35);
    txt('Moral of the story:', W / 2, 880 - (1 - a1) * 20, 64, { weight: 600, color: '#111', stroke: false, alpha: a1 });
    txt('respect friction.', W / 2, 990 - (1 - a2) * 20, 104, { weight: 900, color: '#111', stroke: false, alpha: a2 });
    return;
  }
  const s = stageAt(t), ls = t - s.start, showA = smooth((ls - 0.5) / 0.3);
  // speech bubbles + markers
  headBubble(friend, 'yo!', 1.2, 2.8, t);
  headBubble(friend, 'BRO-', T_HIT + 0.05, T_HIT + 1.4, t);
  headBubble(friend, 'my drink!!', T_CUP + 0.35, T_CUP + 2.4, t);
  headBubble(friend, 'OW', T_PUSH + 0.1, T_PUSH + 1.4, t);
  headBubble(hero, 'heeelp', st('away') + 0.8, st('away') + 3.2, t);
  headBubble(hero, 'this is fine', st('hour') + 0.4, st('hour') + 0.95, t);
  headBubble(hero, 'this is fine', st('hour') + 3.7, st('hour') + 4.2, t);
  headBubble(hero, '...where am I', st('on') + 3.0, st('on') + 4.6, t);
  if (s.key === 'laces' && t > T_LACE + 0.2 && t < T_SHOE + 0.2) { const p = toScreen(shoes[1].g.position); if (p) marker(p, 'laces', smooth((t - T_LACE - 0.2) / 0.3)); }
  if (s.key === 'laces' && t > T_SHOE + 0.6) { const p = toScreen(shoes[0].g.position); if (p) marker(p, 'bye shoes', smooth((t - T_SHOE - 0.6) / 0.3), '#ff9f1c'); }
  if (s.key === 'cup' && t > T_CUP + 0.15 && t < T_CUP + 1.6) { const p = toScreen(cupFree.position); if (p) marker(p, 'drink', smooth((t - T_CUP - 0.15) / 0.2), '#ff9f1c'); }
  if (s.key === 'car' && ls > 0.6) { hp.copy(carRoad.g.position); hp.y += 2.1; const p = toScreen(hp); if (p) bubble('NO BRAKES!!', p[0], p[1], smooth((ls - 0.6) / 0.15)); }
  if (s.key === 'nails' && t > T_NAIL + 0.2 && t < T_NAIL + 1.5) { const p = toScreen(kNails[3].m.position); if (p) marker(p, 'nails', smooth((t - T_NAIL - 0.2) / 0.2)); }
  if (s.key === 'slope' && ls > 0.9 && ls < 3.4) { hp.copy(hillThings[1].o.position); hp.y += 1.8; const p = toScreen(hp); if (p) marker(p, 'parked car', smooth((ls - 0.9) / 0.3) * (1 - smooth((ls - 3.1) / 0.3))); }
  // title
  txt('What if friction', W / 2, 190, 70, { weight: 800 });
  txt('disappeared?', W / 2, 270, 70, { weight: 800 });
  // friction badge
  {
    const on = t < T_OFF || t >= T_ON, label = on ? 'FRICTION: ON' : 'FRICTION: OFF', col = on ? '#80ed99' : '#7df9ff';
    ctx.save(); ctx.font = `900 40px ${F}`; const w = ctx.measureText(label).width + 56;
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, 335, w, 64, 32); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke(); ctx.restore();
    txt(label, W / 2, 368, 40, { weight: 900, color: col, stroke: false });
  }
  // countdown numbers
  if (s.key === 'count') {
    const k = Math.floor(ls / 1.05);
    if (k < 3) { const a = ls - k * 1.05; txt(String(3 - k), W / 2, 760, 300 * (1 + 0.3 * Math.max(0, 1 - a / 0.15)), { weight: 900, color: '#ffd23f', alpha: 1 - smooth((a - 0.8) / 0.25) }); }
  }
  // BOMBOCLAT
  const sh = shoutAt(t);
  if (sh) {
    const age = t - sh.t, len = shoutLen(sh), pop = 1 + 0.35 * Math.max(0, 1 - age / 0.12), fade = 1 - smooth((age - (len - 0.25)) / 0.25);
    const slow = sh.rate < 0.7, big = sh.key === 'on';
    ctx.save(); ctx.translate(W / 2 + Math.sin(t * 61) * (big ? 12 : 4), 1065); ctx.rotate((sh.i % 2 ? 1 : -1) * 0.05);
    if (slow) ctx.scale(1.15, 0.85);
    txt(slow ? 'BOOOMBOOOCLAAAT...' : 'BOMBOCLAT!', 0, 0, (big ? 150 : 96) * pop, { weight: 900, color: big ? '#ff3b3b' : slow ? '#ffb27a' : '#ffd23f', alpha: fade, maxW: 960 });
    ctx.restore();
  }
  // captions
  const a = smooth(ls / 0.18), off = (1 - a) * 22;
  txt(s.top, W / 2, 1190 + off, 56, { weight: 700, color: '#eee', alpha: a });
  const bigCol = s.key === 'normal' || s.key === 'on' ? '#80ed99' : s.key === 'off' ? '#7df9ff' : '#ffd23f';
  txt(s.big, W / 2, 1300 + off, 124, { weight: 900, color: bigCol, alpha: a });
  s.label.split('\n').forEach((line, i) => line && txt(line, W / 2, 1412 + i * 64 + off, 52, { weight: 700, alpha: a }));
  // transitions
  const cut = t0 => { if (t > t0 - 0.25 && t < t0) { ctx.fillStyle = `rgba(0,0,0,${smooth((t - t0 + 0.25) / 0.25)})`; ctx.fillRect(0, 0, W, H); } if (t >= t0 && t < t0 + 0.35) { ctx.fillStyle = `rgba(0,0,0,${1 - smooth((t - t0) / 0.35)})`; ctx.fillRect(0, 0, W, H); } };
  CUTS.forEach(k => cut(st(k)));
  if (t > T_OFF && t < T_OFF + 0.3) { ctx.fillStyle = `rgba(160,240,255,${0.6 * (1 - (t - T_OFF) / 0.3)})`; ctx.fillRect(0, 0, W, H); }
  if (t > T_ON && t < T_ON + 0.25) { ctx.fillStyle = `rgba(160,255,180,${0.5 * (1 - (t - T_ON) / 0.25)})`; ctx.fillRect(0, 0, W, H); }
  if (t > T_FLASH - 0.5) { ctx.fillStyle = `rgba(255,255,255,${smooth((t - T_FLASH + 0.5) / 0.5)})`; ctx.fillRect(0, 0, W, H); }
}

/* =====================  audio  ===================== */
function noiseBuf(ac, sec, brown) {
  const n = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  const r = rng(brown ? 3 : 4); let last = 0;
  for (let i = 0; i < n; i++) { const w = r() * 2 - 1; if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; }
  return b;
}
function buildAudio(ac, T0, dests, buf = SHOUT_BUF) {
  const at = s => T0 + Math.max(0, s);
  const r = rng(2024);
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 10; comp.attack.value = 0.002; comp.release.value = 0.25;
  const master = ac.createGain(); master.gain.value = 0.85; comp.connect(master); dests.forEach(d => master.connect(d));
  const white = noiseBuf(ac, 3, false), brown = noiseBuf(ac, 4, true);
  const src = (b, loop) => { const s = ac.createBufferSource(); s.buffer = b; s.loop = !!loop; return s; };
  const biq = (type, f, q = 1) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const gain = v => { const g = ac.createGain(); g.gain.value = v; return g; };
  const env = (g, time, peak, atk, rel) => { g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(peak, time + atk); g.gain.exponentialRampToValueAtTime(0.0001, time + atk + rel); };
  const noiseShot = (time, dur, type, f, q, peak, atk = 0.01, b = white) => { const n = src(b, true), fl = biq(type, f, q), g = gain(0.0001); env(g, time, peak, Math.min(atk, dur / 2), dur); n.connect(fl); fl.connect(g); g.connect(comp); n.start(time, (time * 7.3) % 2); n.stop(time + atk + dur + 0.1); return fl; };
  const tone = (time, f, dur, peak, type = 'sine', f1 = null, dest = comp) => { const o = ac.createOscillator(), g = gain(0.0001); o.type = type; o.frequency.setValueAtTime(f, time); if (f1) o.frequency.exponentialRampToValueAtTime(f1, time + dur); env(g, time, peak, 0.01, dur); o.connect(g); g.connect(dest); o.start(time); o.stop(time + dur + 0.05); };
  const thump = (time, amt, f0 = 95, f1 = 30, d = 0.45) => { const o = ac.createOscillator(), g = gain(0.0001); o.frequency.setValueAtTime(f0, time); o.frequency.exponentialRampToValueAtTime(f1, time + d * 0.7); env(g, time, amt, 0.01, d); o.connect(g); g.connect(comp); o.start(time); o.stop(time + d + 0.05); };
  const whistle = (time, f0, f1, d, peak = 0.12) => { const o = ac.createOscillator(), g = gain(0.0001), lfo = ac.createOscillator(), lg = gain(f0 * 0.02); o.type = 'sine'; o.frequency.setValueAtTime(f0, time); o.frequency.exponentialRampToValueAtTime(f1, time + d); lfo.frequency.value = 7; lfo.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(peak, time + 0.03); g.gain.setValueAtTime(peak, time + d * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, time + d + 0.05); o.connect(g); g.connect(comp); o.start(time); lfo.start(time); o.stop(time + d + 0.1); lfo.stop(time + d + 0.1); };
  const clang = (time, f, peak = 0.12, d = 1.2) => { for (const [m, a] of [[1, 1], [2.76, 0.5], [5.4, 0.3], [8.9, 0.15]]) tone(time, f * m, d / m ** 0.3, peak * a, 'sine'); };
  // music bed: bouncy bass
  { const mus = gain(0.11), lp = biq('lowpass', 1100); mus.connect(lp); lp.connect(comp);
    const N = [65.4, 0, 98, 0, 110, 0, 98, 82.4, 87.3, 0, 130.8, 0, 110, 0, 98, 73.4];
    for (let i = 0, tt = 0.1; tt < T_FLASH - 0.3; i++, tt += 0.27) { const f = N[i % 16]; if (!f) continue; const ff = tt >= T_OFF && tt < T_ON ? f * 1.5 : f; tone(at(tt), ff, 0.22, 0.9, 'triangle', null, mus); if (i % 4 === 0) tone(at(tt), ff * 4, 0.08, 0.15, 'square', null, mus); }
    mus.gain.setValueAtTime(0.11, at(st('hour'))); mus.gain.linearRampToValueAtTime(0.05, at(st('hour') + 0.5)); }
  // ambience
  { const n = src(brown, true), lp = biq('lowpass', 500), g = gain(0.05); n.connect(lp); lp.connect(g); g.connect(comp); n.start(at(0)); n.stop(at(st('hour'))); }
  for (let i = 0; i < 7; i++) { const tt = at(0.5 + i * 0.85 + r() * 0.3); const o = ac.createOscillator(), g = gain(0.0001); o.type = 'triangle'; o.frequency.setValueAtTime(2600, tt); o.frequency.exponentialRampToValueAtTime(1900, tt + 0.12); env(g, tt, 0.03, 0.01, 0.12); o.connect(g); g.connect(comp); o.start(tt); o.stop(tt + 0.2); }
  // footsteps
  for (let tt = 0.2; tt < T_OFF - 0.1; tt += 0.7 / HERO_V) { thump(at(tt), 0.18, 140, 70, 0.08); noiseShot(at(tt), 0.04, 'highpass', 3000, 0.7, 0.05); }
  // countdown
  for (let k = 0; k < 3; k++) tone(at(st('count') + k * 1.05), k === 2 ? 1320 : 880, 0.18, 0.12, 'square');
  // friction OFF: shimmer + slide whistle + butt thud
  tone(at(T_OFF), 300, 0.7, 0.4, 'sine', 60); noiseShot(at(T_OFF), 0.6, 'highpass', 5000, 0.7, 0.12, 0.05);
  whistle(at(T_OFF + 0.02), 1500, 380, 0.45);
  thump(at(T_OFF + 0.45), 0.8, 110, 40, 0.3);
  // hit the friend
  thump(at(T_HIT), 0.6, 140, 60, 0.2); whistle(at(T_HIT + 0.05), 1100, 300, 0.35, 0.1); thump(at(T_HIT + 0.4), 0.8, 100, 38, 0.3);
  // stand attempts
  for (let k = 0; k < 3; k++) { const tt = st('stand') + 0.2 + k * 1.3; noiseShot(at(tt + 0.1), 0.25, 'bandpass', 900, 1.2, 0.12, 0.08); whistle(at(tt + 0.72), 900, 420, 0.25, 0.08); thump(at(tt + 0.98), 0.45, 100, 45, 0.2); }
  // laces: zzzip + shoes off
  for (const o of [0.0, 0.35]) { const fl = noiseShot(at(T_LACE + o), 0.28, 'bandpass', 1200, 4, 0.25, 0.02); fl.frequency.exponentialRampToValueAtTime(4500, at(T_LACE + o + 0.28)); }
  whistle(at(T_SHOE), 500, 1400, 0.4, 0.1);
  // cup
  tone(at(T_CUP), 700, 0.12, 0.35, 'sine', 180); noiseShot(at(T_CUP), 0.1, 'bandpass', 1500, 1, 0.2);
  whistle(at(T_CUP + 0.02), 600, 1500, 0.35, 0.08);
  tone(at(T_CUP + CUP_TLAND), 1900, 0.06, 0.2, 'triangle'); tone(at(T_CUP + CUP_TLAND + 0.08), 1500, 0.05, 0.12, 'triangle');
  // car: engine revving (wheels spinning) + horn
  { const o = ac.createOscillator(), lp = biq('lowpass', 600), g = gain(0); o.type = 'sawtooth'; o.frequency.setValueAtTime(70, at(st('car'))); o.frequency.linearRampToValueAtTime(140, at(st('car') + 1.2)); o.connect(lp); lp.connect(g); g.connect(comp);
    g.gain.setTargetAtTime(0.18, at(st('car')), 0.2); g.gain.setTargetAtTime(0, at(st('car') + 4.1), 0.08); o.start(at(st('car'))); o.stop(at(st('nails') + 0.3)); }
  for (const h of [1.1, 1.6, 3.2]) for (const f of [415, 523]) tone(at(st('car') + h), f, 0.32, 0.09, 'square');
  // nails pinging out, planks clattering, roof crash
  kNails.forEach((n, i) => { if (i % 3 === 0) tone(at(T_NAIL + n.delay), 2200 + (i * 137) % 1400, 0.12, 0.05, 'sine'); });
  planks.forEach((p, i) => { if (i % 2 === 0) { const tl = T_NAIL + p.delay + Math.sqrt(2 * 1.6 / 9.8); thump(at(tl), 0.25, 220, 90, 0.12); noiseShot(at(tl), 0.08, 'bandpass', 1400, 1.5, 0.08); } });
  { const tr = T_NAIL + 1.6 + Math.sqrt(1.95 * 2 / 9.8); thump(at(tr), 0.9, 120, 35, 0.5); noiseShot(at(tr), 0.5, 'lowpass', 2500, 0.7, 0.35); }
  // hill: rumble + bins clanging
  { const n = src(brown, true), lp = biq('lowpass', 120), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp);
    g.gain.setTargetAtTime(0.5, at(T_SLIDE), 0.8); g.gain.setTargetAtTime(0, at(st('push') - 0.1), 0.08); n.start(at(st('slope'))); n.stop(at(st('push') + 0.3)); }
  for (const o of [0.4, 1.3, 2.1, 3.0]) clang(at(T_SLIDE + o), 300 + o * 60, 0.05, 0.4);
  // push: boing + bonk on the post
  { const o = ac.createOscillator(), g = gain(0.0001); o.type = 'sine'; o.frequency.setValueAtTime(140, at(T_PUSH)); o.frequency.exponentialRampToValueAtTime(520, at(T_PUSH + 0.25)); env(g, at(T_PUSH), 0.25, 0.01, 0.35); const lfo = ac.createOscillator(), lg = gain(40); lfo.frequency.value = 18; lfo.connect(lg); lg.connect(o.frequency); o.connect(g); g.connect(comp); o.start(at(T_PUSH)); lfo.start(at(T_PUSH)); o.stop(at(T_PUSH + 0.5)); lfo.stop(at(T_PUSH + 0.5)); }
  clang(at(T_PUSH + 0.06), 410, 0.16, 1.4);
  // sliding away: wind
  { const n = src(white, true), bp = biq('bandpass', 400, 0.6), g = gain(0); n.connect(bp); bp.connect(g); g.connect(comp);
    g.gain.setTargetAtTime(0.06, at(T_PUSH), 0.4); g.gain.setTargetAtTime(0.09, at(st('away')), 0.2); g.gain.setTargetAtTime(0.03, at(st('hour')), 0.2); g.gain.setTargetAtTime(0, at(T_ON), 0.05); n.start(at(T_PUSH)); n.stop(at(T_ON + 0.5)); }
  // sunset crickets
  for (let tt = st('hour') + 0.2; tt < T_FLASH - 0.2; tt += 0.42) for (let k = 0; k < 3; k++) tone(at(tt + k * 0.045), 4400, 0.025, 0.025, 'sine');
  // friction ON: hard stop
  thump(at(T_ON), 0.9, 120, 40, 0.35); { const fl = noiseShot(at(T_ON), 0.3, 'bandpass', 2400, 2, 0.25, 0.01); fl.frequency.exponentialRampToValueAtTime(300, at(T_ON + 0.3)); }
  noiseShot(at(st('on') + 1.1), 0.5, 'bandpass', 700, 0.8, 0.1, 0.2);
  // shouts
  for (const sh of SHOUTS) { if (!buf) break; const s = src(buf); s.playbackRate.value = sh.rate; const g = gain(sh.key === 'on' ? 1.3 : 0.9); s.connect(g); g.connect(comp); s.start(at(sh.t)); s.stop(at(sh.end)); }
  master.gain.setValueAtTime(0.85, at(T_FLASH - 0.01)); master.gain.setValueAtTime(0, at(T_FLASH)); master.gain.setValueAtTime(0.85, at(T_MORAL + 0.3));
  for (const f of [880, 1320]) tone(at(T_MORAL + 0.35), f, 1.8, 0.25);
}

/* =====================  playback / recording  ===================== */
const statusEl = document.getElementById('status');
const playBtn = document.getElementById('play'), recBtn = document.getElementById('rec');
const FIXED_T = params.has('t') ? parseFloat(params.get('t')) : null;
if (params.has('clean')) document.body.classList.add('clean');
let ac = null, T0 = 0, mode = null, rec = null, chunks = [], mime = '';
async function start(record) {
  if (mode) return;
  playBtn.disabled = recBtn.disabled = true;
  await shoutReady;
  ac = new AudioContext({ sampleRate: 48000 }); await ac.resume();
  const dests = [ac.destination]; let streamDest = null;
  if (record) { streamDest = ac.createMediaStreamDestination(); dests.push(streamDest); }
  T0 = ac.currentTime + 0.4; buildAudio(ac, T0, dests);
  if (record) {
    const vs = out.captureStream(30);
    const stream = new MediaStream([...vs.getVideoTracks(), ...streamDest.stream.getAudioTracks()]);
    mime = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
    rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 16e6, audioBitsPerSecond: 192000 });
    chunks = []; rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = () => { const name = `no_friction.${mime.includes('mp4') ? 'mp4' : 'webm'}`; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(chunks, { type: mime })); a.download = name; a.click(); statusEl.textContent = `saved ${name}`; };
    rec.start(250);
  }
  mode = record ? 'rec' : 'play';
}
function finish() { if (rec && rec.state !== 'inactive') rec.stop(); rec = null; mode = null; ac.close(); ac = null; playBtn.disabled = recBtn.disabled = false; }
playBtn.onclick = () => start(false); recBtn.onclick = () => start(true);
function frame(t) {
  update(t);
  renderer.render(scene, cam);
  drawHUD(t);
}
function loop() {
  requestAnimationFrame(loop);
  if (window.__exporting) return;
  const t = Math.max(0, FIXED_T ?? (mode && ac ? ac.currentTime - T0 : 0));
  frame(t);
  if (mode) { statusEl.textContent = `${mode === 'rec' ? '● REC' : '▶'} ${t.toFixed(1)} / ${DUR.toFixed(1)}s`; if (t > DUR + 0.2) finish(); }
}
loop();
window.__louder = { buildAudio, DUR, frame, shoutReady, STAGES };
