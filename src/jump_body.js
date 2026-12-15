import * as THREE from 'three';

/* ============================================================
   What if everyone on Earth jumped at once?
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
// key, top, big, caption, seconds, scene
const DEFS = [
  ['normal', 'A normal day', '8.2 billion people', 'What if every single one of them\njumped at the exact same time?', 4.0, 'crowd'],
  ['gather', 'Step 1: get everyone together', '65 km square', 'Packed tight, all 8.2 billion\nhumans fit in a square 65 km wide.', 4.6, 'crowd'],
  ['count', 'Everyone jumps in...', '3... 2... 1...', '', 3.3, 'crowd'],
  ['jump', 'Everyone jumps', 'JUMP!', 'All 8.2 billion people push\nthe Earth down at once.', 4.4, 'crowd'],
  ['earth', 'The Earth moves...', '0.00000000000003 m', 'About 3,000× smaller than an atom.\nEarth is 12 trillion times heavier.', 4.6, 'space'],
  ['zoom', 'Zoom in to see it', '×1,000,000,000,000', 'At a trillion times zoom, the\nmovement finally shows up: 3 cm.', 4.6, 'space'],
  ['land', 'Then everyone lands', 'THUD', 'About as much energy as half a\nkiloton of TNT. Mostly just noise.', 4.4, 'crowd'],
  ['back', 'And the Earth?', 'Net change: 0', 'It moves right back.\nNothing happened. At all.', 4.0, 'space'],
  ['home', 'Now everyone goes home', 'Uh oh', '8.2 billion people leave the\nsame spot. Biggest traffic jam ever.', 4.6, 'crowd'],
  ['phones', 'Everyone texts their mom', 'No signal', 'Every cell tower is overloaded.\nNobody can call a ride.', 4.4, 'crowd'],
  ['toilet', 'Bathroom break', '10× to the Moon', 'If 8.2 billion people line up for one\ntoilet, the line reaches the Moon 10×.', 4.4, 'crowd'],
  ['leave', 'Flying everyone home', '~2 years', 'All airlines together fly ~4.5 billion\npeople a year. Do the math.', 4.6, 'crowd'],
  ['end', 'Two years later', 'Home', "The Earth didn't notice a thing.\nYou did.", 4.4, 'crowd'],
];
const STAGES = [];
{ let s = 0; for (const [key, top, big, label, d, scene] of DEFS) { STAGES.push({ key, top, big, label, start: s, dur: d, scene }); s += d; } }
const stage = k => STAGES.find(x => x.key === k);
const st = k => stage(k).start;
function stageIndex(t) { let i = 0; for (let k = 0; k < STAGES.length; k++) if (t >= STAGES[k].start) i = k; return i; }
const stageAt = t => STAGES[stageIndex(t)];
const T_FLASH = st('end') + stage('end').dur;
const T_MORAL = T_FLASH + 0.45;
const DUR = T_MORAL + 4.4;

/* ---------- the shout clip ---------- */
const SHOUT_B64 = "__SHOUT_B64__";
let SHOUT_BUF = null, SHOUT_ENV = null, SHOUT_DUR = 1.33;
const SHOUTS = [
  ['jump', 1.4, 1, true], ['home', 2.0, 1.1, false], ['end', 0.2, 0.62, false],
].map(([k, off, rate, chorus], i) => ({ t: st(k) + off, key: k, i, rate, chorus, end: st(k) + stage(k).dur }));
const shoutLen = sh => Math.min(SHOUT_DUR / sh.rate, sh.end - sh.t);
function shoutAt(t) { for (let i = SHOUTS.length - 1; i >= 0; i--) { const sh = SHOUTS[i]; if (t >= sh.t) return t < sh.t + shoutLen(sh) ? sh : null; } return null; }
function shoutEnv(t) { const sh = shoutAt(t); if (!sh || !SHOUT_ENV || t > sh.t + shoutLen(sh)) return 0; return SHOUT_ENV[clamp(Math.floor((t - sh.t) * sh.rate * 100), 0, SHOUT_ENV.length - 1)] || 0; }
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
renderer.localClippingEnabled = true;
const matCache = {};
const M = c => matCache[c] ??= new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: true });
const G = {
  leg: new THREE.BoxGeometry(0.17, 0.75, 0.2).translate(0, -0.375, 0),
  arm: new THREE.CapsuleGeometry(0.07, 0.42, 3, 6).translate(0, -0.28, 0),
  body: new THREE.CapsuleGeometry(0.25, 0.45, 4, 8),
  head: new THREE.IcosahedronGeometry(0.23, 1),
  eye: new THREE.SphereGeometry(0.04, 8, 6),
  mouth: new THREE.SphereGeometry(0.065, 12, 8),
};
function makePerson(shirt, pants, skin) {
  const g = new THREE.Group();
  const add = (geo, m, x, y, z, parent = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };
  const pivot = (x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); g.add(p); return p; };
  const hipL = pivot(-0.11, 0.78), hipR = pivot(0.11, 0.78);
  add(G.leg, M(pants), 0, 0, 0, hipL); add(G.leg, M(pants), 0, 0, 0, hipR);
  const body = add(G.body, M(shirt), 0, 1.12, 0);
  const shL = pivot(-0.33, 1.38), shR = pivot(0.33, 1.38);
  add(G.arm, M(shirt), 0, 0, 0, shL); add(G.arm, M(shirt), 0, 0, 0, shR);
  const head = add(G.head, M(skin), 0, 1.66, 0);
  add(G.eye, M(0x111111), -0.08, 0.05, 0.2, head); add(G.eye, M(0x111111), 0.08, 0.05, 0.2, head);
  const mouth = add(G.mouth, M(0x2a0a0a), 0, -0.08, 0.2, head); mouth.scale.set(1, 0.45, 0.45);
  const root = new THREE.Group(); g.position.y = -1.0; root.add(g);
  return { root, g, hipL, hipR, shL, shR, head, mouth, body };
}
function pose(p, kind, t, env = 0) {
  const w = Math.sin(t * 9), w2 = Math.sin(t * 11 + 1);
  if (kind === 'stand') {
    p.shL.rotation.set(0.05 * Math.sin(t * 1.3), 0, -0.12); p.shR.rotation.set(-0.05 * Math.sin(t * 1.3), 0, 0.12);
    p.hipL.rotation.set(0, 0, 0); p.hipR.rotation.set(0, 0, 0);
  } else if (kind === 'flail') {
    p.shL.rotation.set(0.6 * w, 0, -2.4 + 0.4 * w2); p.shR.rotation.set(-0.6 * w, 0, 2.4 - 0.4 * w2);
    p.hipL.rotation.set(0.5 * w2, 0, -0.25); p.hipR.rotation.set(-0.5 * w2, 0, 0.25);
  } else if (kind === 'float') {
    p.shL.rotation.set(0.3 * Math.sin(t * 1.7), 0, -1.35 + 0.15 * Math.sin(t * 2)); p.shR.rotation.set(0.3 * Math.sin(t * 1.5 + 1), 0, 1.35 - 0.15 * Math.sin(t * 2.2));
    p.hipL.rotation.set(0.35 * Math.sin(t * 1.3), 0, -0.3); p.hipR.rotation.set(-0.35 * Math.sin(t * 1.4), 0, 0.3);
  } else if (kind === 'sit') {
    p.shL.rotation.set(0.5, 0, -0.25); p.shR.rotation.set(0.5, 0, 0.25);
    p.hipL.rotation.set(-1.5, 0, -0.1); p.hipR.rotation.set(-1.5, 0, 0.1);
  } else if (kind === 'up') {
    p.shL.rotation.set(0, 0, -2.8 + 0.15 * w); p.shR.rotation.set(0, 0, 2.8 - 0.15 * w2);
    p.hipL.rotation.set(0.1, 0, 0); p.hipR.rotation.set(-0.1, 0, 0);
  }
  p.mouth.scale.set(1 + 1.2 * env, 0.3 + 2.0 * env, 0.45);
}
const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const glowSprite = (color, size) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.setScalar(size); return s; };
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
// deep hole: open cylinder painted dark from the inside
function makeShaft(r, depth, top) {
  const geo = new THREE.CylinderGeometry(r, r, depth, 40, 24, true).translate(0, -depth / 2, 0);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), a = new THREE.Color(top), b = new THREE.Color(0x000000), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const k = clamp(-p.getY(i) / 9); c.copy(a).lerp(b, Math.pow(k, 0.7)); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }));
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(r, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }));
  bottom.position.y = -depth + 0.01; m.add(bottom);
  return m;
}

/* =====================  crowd field (meters)  ===================== */
const field = new THREE.Scene();
const SKY = new THREE.Color(0x8ecbff);
field.background = SKY.clone(); field.fog = new THREE.Fog(SKY.clone(), 45, 320);
const cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 4000);
field.add(new THREE.HemisphereLight(0xdff0ff, 0x5a7a4a, 1.2));
const sun = new THREE.DirectionalLight(0xfff2dd, 2.2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
field.add(sun, sun.target);
const PCOL = [0xe63946, 0x4ea8de, 0xffd23f, 0x80ed99, 0xf15bb5, 0x9b5de5, 0xffffff, 0x2a9d8f, 0xff9f1c, 0x1d3557];
const speckTex = canvasTex(1024, 1024, (x, w, h) => {
  const r = rng(8);
  x.fillStyle = '#3a3f4a'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 26000; i++) { x.fillStyle = '#' + PCOL[Math.floor(r() * PCOL.length)].toString(16).padStart(6, '0'); x.fillRect(r() * w, r() * h, 3, 3); }
  for (let i = 0; i < 12000; i++) { x.fillStyle = ['#f1c27d', '#8d5524', '#c68642', '#5c3a21'][Math.floor(r() * 4)]; x.fillRect(r() * w, r() * h, 2, 2); }
});
speckTex.wrapS = speckTex.wrapT = THREE.RepeatWrapping; speckTex.repeat.set(220, 220);
const groundMat = new THREE.MeshStandardMaterial({ map: speckTex, roughness: 1 });
const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), groundMat); groundMesh.rotation.x = -Math.PI / 2; groundMesh.receiveShadow = true; field.add(groundMesh);
const grassMat = new THREE.MeshStandardMaterial({ color: 0x7cc46b, roughness: 1 });
// instanced crowd
const CROWD = [];
{ const r = rng(42); for (let x = -44; x <= 44; x += 0.85) for (let z = -60; z <= 30; z += 0.85) { const px = x + (r() - 0.5) * 0.4, pz = z + (r() - 0.5) * 0.4; const d = Math.hypot(px, pz); if (d > 46) continue; if (Math.abs(px) < 3.2 && pz > 0.6 && pz < 12) continue; if (Math.hypot(px, pz) < 0.75 || Math.hypot(px - 1.15, pz + 0.4) < 0.7) continue; CROWD.push([px, pz, r() * 6.28, 0.9 + r() * 0.2, r() * 0.25]); } }
const CN = CROWD.length;
const bodyIM = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.21, 0.75, 3, 6).translate(0, 0.85, 0), new THREE.MeshStandardMaterial({ roughness: 0.85, flatShading: true }), CN);
const headIM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.17, 0).translate(0, 1.55, 0), new THREE.MeshStandardMaterial({ roughness: 0.85, flatShading: true }), CN);
{ const c = new THREE.Color(), r = rng(3); for (let i = 0; i < CN; i++) { bodyIM.setColorAt(i, c.set(PCOL[Math.floor(r() * PCOL.length)])); headIM.setColorAt(i, c.set([0xf1c27d, 0x8d5524, 0xc68642, 0xe0ac69, 0x5c3a21][Math.floor(r() * 5)])); } }
bodyIM.castShadow = true; field.add(bodyIM, headIM);
// roads + cars (traffic jam)
const roads = new THREE.Group(); field.add(roads);
const carIMs = [];
{
  const r = rng(77);
  const roadM = M(0x50555c);
  const lanes = [];
  for (const ang of [0.15, 0.15 + Math.PI / 2, 0.15 + Math.PI, 0.15 + 1.5 * Math.PI, 0.9, 0.9 + Math.PI]) {
    const rd = new THREE.Mesh(new THREE.PlaneGeometry(9, 800).translate(0, 400, 0), roadM); rd.rotation.set(-Math.PI / 2, 0, -ang); rd.position.y = 0.03; roads.add(rd);
    lanes.push(ang);
  }
  const N = 1800, carG = new THREE.BoxGeometry(1.8, 1.2, 4.2).translate(0, 0.75, 0);
  const im = new THREE.InstancedMesh(carG, new THREE.MeshStandardMaterial({ roughness: 0.6, flatShading: true }), N);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(); let i = 0;
  for (const ang of lanes) for (let lane = -1; lane <= 1; lane += 2) for (let d = 10; d < 400 && i < N; d += 5.2 + r() * 0.8) {
    const dx = Math.sin(ang), dz = -Math.cos(ang), ox = Math.cos(ang) * lane * 2.2, oz = Math.sin(ang) * lane * 2.2;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -ang); m4.compose(new THREE.Vector3(dx * d + ox, 0, dz * d + oz), q, new THREE.Vector3(1, 1, 1));
    im.setMatrixAt(i, m4); im.setColorAt(i, c.set([0xe63946, 0xf2f2f2, 0x2b2d42, 0x4ea8de, 0xffd23f, 0x80ed99][Math.floor(r() * 6)])); i++;
  }
  im.count = i; roads.add(im); carIMs.push(im);
}
// props
const tower = new THREE.Group();
{
  const mt = M(0xb0b6bd);
  for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 22, 5).translate(0, 11, 0), mt); l.position.set(x, 0, z); l.rotation.set(z * 0.035, 0, -x * 0.035); tower.add(l); }
  for (let y = 2; y < 22; y += 2.4) tower.add(new THREE.Mesh(new THREE.BoxGeometry(1.7 - y * 0.035, 0.08, 1.7 - y * 0.035).translate(0, y, 0), mt));
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.4, 0.12), M(0xeeeeee)); const a = i * 2.09; p.position.set(Math.cos(a) * 0.6, 21, Math.sin(a) * 0.6); p.rotation.y = -a; tower.add(p); }
  tower.children.forEach(m => m.castShadow = true);
  tower.position.set(-5, 0, -9); field.add(tower);
}
const sparks = Array.from({ length: 8 }, () => { const s = glowSprite(0x9fd6ff, 1.4); field.add(s); return s; });
const potty = new THREE.Group();
{
  potty.add(new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.3, 1.2).translate(0, 1.15, 0), M(0x2f6fd1)));
  potty.add(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 12).translate(0, 2.35, 0), M(0xeeeeee)));
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.9, 0.03), M(0x2858b0)); door.position.set(0, 1.05, 0.62); potty.add(door);
  const tex = canvasTex(320, 150, (x, w, h) => { x.fillStyle = '#ffd23f'; x.fillRect(0, 0, w, h); x.fillStyle = '#111'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 40px sans-serif'; x.fillText('QUEUE:', w / 2, 40); x.font = '900 36px sans-serif'; x.fillText('4,100,000 km', w / 2, 100); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.66), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })); sign.position.set(0, 2.9, 0.63); potty.add(sign);
  const pole = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.06).translate(0, 2.4, 0.5), M(0x777777)); potty.add(pole);
  potty.children.forEach(m => m.castShadow = true);
  potty.position.set(2.6, 0, -2.6); potty.rotation.y = -0.35; field.add(potty);
}
const house = new THREE.Group();
{
  const hb = new THREE.Mesh(new THREE.BoxGeometry(8, 4.6, 6).translate(0, 2.3, 0), M(0xf4e1c1)); house.add(hb);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6, 2.8, 4).rotateY(Math.PI / 4).translate(0, 6.0, 0), M(0xa0523d)); roof.scale.set(1, 1, 0.78); house.add(roof);
  for (const x of [-2.4, 2.4]) { const w2 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 0.05), M(0x3d5a80)); w2.position.set(x, 3, 3.02); house.add(w2); }
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.1, 0.05), M(0x7a5230)); door.position.set(0, 1.05, 3.02); house.add(door);
  house.children.forEach(m => { m.castShadow = true; m.receiveShadow = true; });
  house.position.set(0.5, 0, -6.5); field.add(house);
}
const plane = new THREE.Group(); let prop;
{
  const add = (geo, c, x, y, z) => { const o = new THREE.Mesh(geo, M(c)); o.position.set(x, y, z); plane.add(o); return o; };
  add(new THREE.CapsuleGeometry(2.0, 26, 4, 12).rotateZ(Math.PI / 2), 0xf2f4f7, 0, 0, 0);
  add(new THREE.BoxGeometry(5, 0.4, 30), 0xd0d4da, 1, -0.4, 0);
  add(new THREE.BoxGeometry(3.4, 5.5, 0.3).translate(0, 2.75, 0), 0xe63946, -13, 0.8, 0);
  add(new THREE.BoxGeometry(2.6, 0.3, 10), 0xd0d4da, -13, 0.6, 0);
  for (const z of [-6, 6]) add(new THREE.CylinderGeometry(0.9, 0.9, 3.4, 10).rotateZ(Math.PI / 2), 0x9aa3ad, 2, -1.3, z);
  field.add(plane);
}
const hero = makePerson(0xff6b2c, 0x1d3557, 0xf1c27d); field.add(hero.root);
const friend = makePerson(0x4ea8de, 0x333333, 0x8d5524); field.add(friend.root);
const phone = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.17, 0.02), M(0x111111)); phone.position.set(0, -0.58, 0.06); hero.shR.add(phone);
const beard = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), M(0x5a3a20)); beard.scale.set(1.05, 1.5, 1.0); beard.position.set(0, -0.08, 0.05); hero.head.add(beard);
const dust = Array.from({ length: 24 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xd9c9a8, transparent: true, depthWrite: false })); field.add(s); return s; });
const dustSeed = []; { const r = rng(9); for (let i = 0; i < 24; i++) dustSeed.push([r() * 30 - 15, r() * 20 - 18, 2 + r() * 4]); }

/* =====================  space  ===================== */
const space = new THREE.Scene(); space.background = new THREE.Color(0x02030a);
const camS = new THREE.PerspectiveCamera(45, W / H, 0.0001, 5000);
space.add(new THREE.AmbientLight(0xffffff, 0.25));
const sunS = new THREE.DirectionalLight(0xfff4e0, 2.8); sunS.position.set(-6, 3, 6); space.add(sunS);
{
  const r = rng(5150), n = 2500, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * s * 900, u * 900, Math.sin(a) * s * 900], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  space.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false })));
}
function hash3(x, y, z) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const f = v => v * v * (3 - 2 * v), xf = f(x - xi), yf = f(y - yi), zf = f(z - zi);
  let v = 0;
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) v += hash3(xi + a, yi + b, zi + c) * (a ? xf : 1 - xf) * (b ? yf : 1 - yf) * (c ? zf : 1 - zf);
  return v;
}
const fbm = (x, y, z) => vnoise(x, y, z) * 0.55 + vnoise(x * 2.1, y * 2.1, z * 2.1) * 0.3 + vnoise(x * 4.3, y * 4.3, z * 4.3) * 0.15;
const earth = new THREE.Group(); space.add(earth);
{
  const geo = new THREE.IcosahedronGeometry(1, 40);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    v.set(0, 0, 0); for (let k = 0; k < 3; k++) v.x += p.getX(i + k) / 3, v.y += p.getY(i + k) / 3, v.z += p.getZ(i + k) / 3;
    const n = fbm(v.x * 2.4 + 3, v.y * 2.4, v.z * 2.4) + 0.06 * fbm(v.x * 40, v.y * 40, v.z * 40);
    if (n > 0.52) c.set(n > 0.62 ? 0x8a7a4a : 0x4f9a44); else c.set(n > 0.48 ? 0x3a86c8 : 0x1f5fa8);
    if (Math.abs(v.y) > 0.92) c.set(0xf2f6fa);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  earth.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 })));
  const atm = new THREE.Mesh(new THREE.SphereGeometry(1.03, 48, 32), new THREE.MeshBasicMaterial({ color: 0x6fb3ff, transparent: true, opacity: 0.12, side: THREE.BackSide })); earth.add(atm);
}
const crowdDot = glowSprite(0xff9f1c, 0.18); crowdDot.position.set(0.25, 0.62, 0.75).normalize().multiplyScalar(1.004); earth.add(crowdDot);

/* =====================  per-frame  ===================== */
const LAUNCH = st('jump') + 1.4, SLOW = 1.6, PEAK_T = 0.2857;
function jumpY(t, ph = 0) {
  t -= ph * 0.12;
  if (t < st('jump') + 1.0) return 0;
  if (t < LAUNCH) return -0.14 * Math.sin(Math.PI * clamp((t - st('jump') - 1.0) / 0.4));
  if (t < st('land')) { const tau = Math.min((t - LAUNCH) / SLOW, PEAK_T); return 2.8 * tau - 4.9 * tau * tau; }
  const tau = PEAK_T + (t - st('land')) / SLOW; const y = 2.8 * tau - 4.9 * tau * tau;
  if (y > 0) return y;
  const after = t - st('land') - 0.457; return after < 0.4 ? -0.08 * Math.sin(Math.PI * after / 0.4) : 0;
}
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
function setCrowd(t, mode) {
  const show = mode !== 'none'; bodyIM.visible = headIM.visible = show; if (!show) return;
  for (let i = 0; i < CN; i++) {
    const [x, z, rot, sc, ph] = CROWD[i];
    let y = jumpY(t, ph), rx = x, rz = z, ry = rot;
    if (mode === 'leave') { rx = x + Math.sin(rot) * 0.15 * Math.sin(t * 2 + ph * 20); }
    q4.setFromAxisAngle(Y, ry + (mode === 'leave' ? 0.3 * Math.sin(t + ph * 30) : 0));
    s4.set(1, sc * (y < -0.02 ? 1 + y * 1.2 : 1), 1);
    m4.compose(v4.set(rx, Math.max(0, y), rz), q4, s4); bodyIM.setMatrixAt(i, m4); headIM.setMatrixAt(i, m4);
  }
  bodyIM.instanceMatrix.needsUpdate = true; headIM.instanceMatrix.needsUpdate = true;
}
const tmp = new THREE.Vector3();
function updateField(t) {
  const s = stageAt(t), ls = t - s.start, env = shoutEnv(t);
  const end = s.key === 'end'; field.fog.near = 45; field.fog.far = 320;
  groundMesh.material = end ? grassMat : groundMat;
  setCrowd(t, end ? 'none' : (s.key === 'home' || s.key === 'leave') ? 'leave' : 'jump');
  roads.visible = s.key === 'home'; tower.visible = s.key === 'phones' || s.key === 'normal' || s.key === 'count' || s.key === 'jump'; potty.visible = s.key === 'toilet';
  house.visible = end; plane.visible = s.key === 'leave'; beard.visible = end; phone.visible = s.key === 'phones';
  sparks.forEach(sp => sp.visible = false); dust.forEach(d => d.visible = false);
  const jy = jumpY(t, 0.05), jyF = jumpY(t, 0.15);
  hero.root.position.set(0, 1 + Math.max(0, jy), 0); hero.root.rotation.set(0, 0.25, 0);
  friend.root.position.set(1.15, 1 + Math.max(0, jyF), -0.4); friend.root.rotation.set(0, -0.5, 0);
  friend.root.visible = !end;
  const inAir = jy > 0.02;
  pose(hero, inAir ? 'up' : 'stand', t, env); pose(friend, jyF > 0.02 ? 'up' : 'stand', t + 1);
  hero.head.rotation.set(-0.1 - 0.3 * env, 0, 0); friend.head.rotation.set(-0.1, 0, 0);
  if (jy < -0.02) { hero.root.position.y = 1 + jy; hero.hipL.rotation.x = hero.hipR.rotation.x = -0.6 * (-jy / 0.14); hero.shL.rotation.x = hero.shR.rotation.x = 0.8; }
  let pos = [0.9, 1.9, 4.6], look = [0.5, 1.3, -2], up = [0, 1, 0];
  if (s.key === 'normal') { pos = [0.9, 1.9, 4.6]; look = [0.5, 1.3, -2]; }
  else if (s.key === 'gather') { const k = smooth(ls / 3.8); field.fog.far = lerp(320, 2500, k); field.fog.near = lerp(45, 400, k); pos = [lerp(0.9, 0, k), lerp(1.9, 160, k), lerp(4.6, 60, k)]; look = [0, 0, lerp(-2, -20, k)]; }
  else if (s.key === 'count') { pos = [0.9, 1.7, 4.4]; look = [0.4, 1.5, -2]; }
  else if (s.key === 'jump') { pos = [1.0, 1.35, 4.4]; look = [0.4, 1.75, -3]; }
  else if (s.key === 'land') {
    const shake = ls > 0.45 && ls < 1.6 ? 0.09 * (1 - (ls - 0.45) / 1.15) : 0;
    pos = [1.0 + Math.sin(t * 61) * shake, 1.4 + Math.sin(t * 47) * shake, 4.4]; look = [0.4, 1.6, -3];
    if (ls > 0.45) dust.forEach((d, i) => { const k = (ls - 0.45) / 3, [x, z, sz] = dustSeed[i]; d.visible = true; d.position.set(x * (0.6 + k), 0.4 + k * 1.5, z); d.scale.setScalar(sz * (0.6 + k)); d.material.opacity = 0.75 * (1 - smooth(k)); });
  }
  else if (s.key === 'home') { const k = smooth(ls / 4.6); pos = [10 + 10 * k, 38 + 6 * k, 34]; look = [0, 0, -10]; }
  else if (s.key === 'phones') {
    const raise = smooth((ls - 0.3) / 0.4);
    hero.shR.rotation.set(-1.3 * raise, 0, 0.15); hero.head.rotation.set(0.25 * raise, 0, 0);
    friend.shL.rotation.set(-2.6 * smooth((ls - 0.8) / 0.4), 0, -0.2);
    sparks.forEach((sp, i) => { const on = Math.sin(t * 20 + i * 2.7) > 0.4; sp.visible = on; sp.position.set(-5 + Math.sin(i * 1.9) * 0.9, 20.5 + Math.cos(i * 2.3) * 0.8, -9 + Math.cos(i) * 0.6); });
    pos = [1.6, 1.6, 4.2]; look = [-1.6, 4.5, -6];
  }
  else if (s.key === 'toilet') {
    hero.root.rotation.y = -0.4; hero.root.position.x = 0.1 * Math.sin(t * 9); hero.hipL.rotation.x = 0.15 * Math.sin(t * 12); hero.hipR.rotation.x = -0.15 * Math.sin(t * 12);
    pos = [1.3, 2.1, 5.0]; look = [1.4, 1.8, -2.4];
  }
  else if (s.key === 'leave') {
    const px = -46 + 10 * ls;
    plane.position.set(px, 82 + 3 * ls, -95); plane.rotation.set(0, 0, 0.08);
    hero.head.rotation.set(-0.7, 0.2, 0); friend.head.rotation.set(-0.7, -0.2, 0);
    pos = [1.0, 1.4, 4.6]; look = [-1, 14, -14];
  }
  else if (end) {
    hero.root.position.set(0.5, 1, -1.6); hero.root.rotation.set(0, 0, 0);
    hero.shL.rotation.set(0, 0, -0.35); hero.shR.rotation.set(0, 0, 0.35); hero.head.rotation.set(0.15, 0, 0);
    pos = [1.0, 1.7, 3.0]; look = [0.5, 1.55, -2];
  }
  cam.up.set(...up); cam.position.set(...pos); cam.lookAt(...look);
  sun.target.position.set(0, 0, -2); sun.position.set(9, 21, 13);
}
function updateSpace(t) {
  const s = stageAt(t), ls = t - s.start;
  earth.rotation.set(0.25, -0.35 + t * 0.03, 0);
  crowdDot.visible = s.key !== 'zoom' || ls < 1.0;
  if (s.key === 'zoom') {
    const k = smooth(clamp((ls - 0.2) / 3.4)), d = 1.004 + 3.2 * Math.pow(10, -4.2 * k);
    crowdDot.updateMatrixWorld(true); crowdDot.getWorldPosition(tmp);
    const n = tmp.clone().normalize();
    camS.position.copy(n).multiplyScalar(d).add(new THREE.Vector3(0, 0.0, 0)); camS.up.set(0, 1, 0); camS.lookAt(tmp);
  } else { camS.position.set(0, 0.3, 5.6); camS.up.set(0, 1, 0); camS.lookAt(0, -0.55, 0); }
}

/* =====================  HUD  ===================== */
function drawHUD(t) {
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
  if (t >= T_FLASH) {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    const a1 = smooth((t - T_MORAL) / 0.35), a2 = smooth((t - T_MORAL - 0.45) / 0.35);
    txt('Moral of the story:', W / 2, 880 - (1 - a1) * 20, 64, { weight: 600, color: '#111', stroke: false, alpha: a1 });
    txt("Earth won't notice your jump.", W / 2, 990 - (1 - a2) * 20, 84, { weight: 900, color: '#111', stroke: false, alpha: a2 });
    return;
  }
  const s = stageAt(t), ls = t - s.start, showA = smooth((ls - 0.5) / 0.3);
  if (s.scene === 'crowd') {
    headBubble(friend, cam, 'why is everyone here', st('normal') + 0.8, st('normal') + 2.4, t);
    headBubble(hero, cam, 'for the video', st('normal') + 2.5, st('normal') + 3.9, t);
    headBubble(hero, cam, 'my mom said no', st('phones') + 1.6, st('phones') + 3.2, t);
    headBubble(friend, cam, 'no signal bro', st('phones') + 0.6, st('phones') + 1.6, t);
    headBubble(hero, cam, 'i need to pee', st('toilet') + 0.5, st('toilet') + 2.1, t);
    headBubble(hero, cam, 'i jumped for nothing', st('end') + 2.3, st('end') + 4.2, t);
    if (s.key === 'gather') { const p = toScreen(hp.set(0, 1.9, 0), cam); if (p) marker(p, 'you', smooth((ls - 2.6) / 0.3), '#ff9f1c', 1); }
    if (s.key === 'jump' && t > LAUNCH + PEAK_T * SLOW) txt('*freeze frame*', W / 2, 420, 52, { weight: 800, color: '#fff', alpha: smooth((t - LAUNCH - PEAK_T * SLOW) / 0.3) });
    if (s.key === 'home') { const p = toScreen(hp.set(0, 1, -40), cam); if (p) marker(p, 'everyone', showA, '#ffd23f', 1); }
    if (s.key === 'leave') { const p = toScreen(plane.position, cam); if (p && p[0] > 80 && p[0] < W - 80) marker(p, 'seats: 300', smooth((ls - 1.0) / 0.3), '#ffffff', -1); }
    if (s.key === 'toilet') { const p = toScreen(hp.set(2.6, 2.4, -2.6), cam); if (p) marker(p, 'the only toilet', smooth((ls - 2.3) / 0.3), '#7fd8ff', -1); }
    if (s.key === 'phones') { const p = toScreen(hp.set(-5, 21, -9), cam); if (p) marker(p, 'dying', smooth((ls - 1.0) / 0.3), '#9fd6ff', 1); }
  } else {
    if (s.key === 'earth') {
      const p = toScreen(hp.set(0.3, -0.35, 0.89).normalize(), camS);
      if (p) { const a = smooth((ls - 0.8) / 0.3); marker(p, 'moved this much:', a, '#ffd23f', -1); txt('(not visible)', p[0] - 100, p[1] - 50, 40, { weight: 800, color: '#ccc', align: 'right', alpha: a }); }
    }
    if (s.key === 'back') { const p = toScreen(hp.set(0.8, -0.2, 0.56).normalize(), camS); if (p) marker(p, 'moved back', showA, '#80ed99', 1); }
    if (s.key === 'zoom') {
      const k = smooth(clamp((ls - 0.2) / 3.4)), e = Math.floor(k * 12 + 1e-6);
      const zstr = '×' + (10 ** Math.min(e, 12)).toLocaleString('en-US');
      txt('zoom ' + zstr, W / 2, 430, 66, { weight: 900, color: '#ffd23f', alpha: smooth(ls / 0.2) });
      if (ls > 3.7) {
        const a = smooth((ls - 3.7) / 0.25);
        ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#fff'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(300, 640); ctx.lineTo(780, 640); ctx.stroke(); ctx.strokeStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(300, 760); ctx.lineTo(780, 760); ctx.stroke(); ctx.restore();
        txt('before', 290, 640, 44, { weight: 800, color: '#fff', align: 'right', alpha: a }); txt('after', 290, 760, 44, { weight: 800, color: '#ffd23f', align: 'right', alpha: a });
        txt('3 cm', 830, 700, 60, { weight: 900, color: '#ffd23f', align: 'left', alpha: a });
      }
    }
  }
  txt('What if everyone on Earth', W / 2, 190, 64, { weight: 800 });
  txt('jumped at the same time?', W / 2, 268, 64, { weight: 800 });
  if (s.key === 'count') {
    const kk = Math.floor(ls / 1.05);
    if (kk < 3) { const a = ls - kk * 1.05; txt(String(3 - kk), W / 2, 760, 300 * (1 + 0.3 * Math.max(0, 1 - a / 0.15)), { weight: 900, color: '#ffd23f', alpha: 1 - smooth((a - 0.8) / 0.25) }); }
  }
  const sh = shoutAt(t);
  if (sh) {
    const age = t - sh.t, len = shoutLen(sh), pop = 1 + 0.35 * Math.max(0, 1 - age / 0.12), fade = 1 - smooth((age - (len - 0.25)) / 0.25);
    const slow = sh.rate < 0.7, chorus = sh.chorus;
    ctx.save(); ctx.translate(W / 2 + Math.sin(t * 61) * (chorus ? 14 : 4), 1065); ctx.rotate((sh.i % 2 ? 1 : -1) * 0.05);
    if (slow) ctx.scale(1.15, 0.85);
    txt(slow ? 'BOOOMBOOOCLAAAT...' : 'BOMBOCLAT!', 0, 0, (chorus ? 150 : 96) * pop, { weight: 900, color: chorus ? '#ff3b3b' : slow ? '#ff9f9f' : '#ffd23f', alpha: fade, maxW: slow ? 820 : 980 });
    ctx.restore();
    if (chorus) txt('(× 8.2 billion)', W / 2, 965, 52, { weight: 900, color: '#fff', alpha: fade });
  }
  const a = smooth(ls / 0.18), off = (1 - a) * 22;
  txt(s.top, W / 2, 1190 + off, 56, { weight: 700, color: '#eee', alpha: a });
  const bigCol = s.key === 'normal' || s.key === 'end' || s.key === 'back' ? '#80ed99' : s.key === 'home' || s.key === 'phones' || s.key === 'land' ? '#ff6b6b' : '#ffd23f';
  txt(s.big, W / 2, 1300 + off, s.key === 'earth' ? 96 : 124, { weight: 900, color: bigCol, alpha: a });
  s.label.split('\n').forEach((line, i) => line && txt(line, W / 2, 1412 + i * 64 + off, 52, { weight: 700, alpha: a }));
  const cut = t0 => { if (t > t0 - 0.25 && t < t0) { ctx.fillStyle = `rgba(0,0,0,${smooth((t - t0 + 0.25) / 0.25)})`; ctx.fillRect(0, 0, W, H); } if (t >= t0 && t < t0 + 0.35) { ctx.fillStyle = `rgba(0,0,0,${1 - smooth((t - t0) / 0.35)})`; ctx.fillRect(0, 0, W, H); } };
  ['count', 'earth', 'land', 'back', 'home', 'phones', 'toilet', 'leave', 'end'].forEach(k => cut(st(k)));
  if (s.key === 'land' && ls > 0.45 && ls < 0.7) { ctx.fillStyle = `rgba(255,255,255,${0.5 * (1 - (ls - 0.45) / 0.25)})`; ctx.fillRect(0, 0, W, H); }
  if (t > T_FLASH - 0.5) { ctx.fillStyle = `rgba(255,255,255,${smooth((t - T_FLASH + 0.5) / 0.5)})`; ctx.fillRect(0, 0, W, H); }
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
function toScreen(v, c) { proj.copy(v).project(c); return proj.z > 1 ? null : [(proj.x + 1) / 2 * W, (1 - proj.y) / 2 * H]; }
function marker(s, label, alpha, color = '#ffd23f', side = 0) {
  ctx.save(); ctx.globalAlpha = clamp(alpha); ctx.strokeStyle = color; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(s[0], s[1], 16, 0, Math.PI * 2); ctx.stroke();
  ctx.font = `900 46px ${F}`;
  const w = ctx.measureText(label).width;
  let dir = s[0] + 110 + w < W - 20 ? 1 : s[0] - 110 - w > 20 ? -1 : 0;
  if (side) dir = side;
  ctx.beginPath(); ctx.moveTo(s[0] + 14 * dir, s[1] - 16); ctx.lineTo(s[0] + 90 * dir, s[1] - 90); ctx.stroke();
  ctx.restore();
  if (dir) txt(label, s[0] + 100 * dir, s[1] - 112, 46, { weight: 900, color, alpha, align: dir > 0 ? 'left' : 'right' });
  else txt(label, clamp(s[0], w / 2 + 20, W - w / 2 - 20), s[1] - 116, 46, { weight: 900, color, alpha });
}
function bubble(text, x, y, alpha) {
  y = Math.min(y, 1110);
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
function headBubble(p, cam, text, t0, t1, t) {
  if (t < t0 || t > t1) return;
  p.head.getWorldPosition(hp); hp.y += 0.45; const s = toScreen(hp, cam);
  if (s && s[1] > 430 && s[0] > 0 && s[0] < W) bubble(text, s[0], s[1], smooth((t - t0) / 0.12) * (1 - smooth((t - t1 + 0.2) / 0.2)));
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
  const noiseShot = (time, dur, type, f, q, peak, atk = 0.01, b = white, dest = comp) => { const n = src(b, true), fl = biq(type, f, q), g = gain(0.0001); env(g, time, peak, Math.min(atk, dur / 2), dur); n.connect(fl); fl.connect(g); g.connect(dest); n.start(time, (time * 7.3) % 2); n.stop(time + atk + dur + 0.1); return fl; };
  const tone = (time, f, dur, peak, type = 'sine', f1 = null, dest = comp) => { const o = ac.createOscillator(), g = gain(0.0001); o.type = type; o.frequency.setValueAtTime(f, time); if (f1) o.frequency.exponentialRampToValueAtTime(f1, time + dur); env(g, time, peak, 0.01, dur); o.connect(g); g.connect(dest); o.start(time); o.stop(time + dur + 0.05); };
  const thump = (time, amt, f0 = 95, f1 = 30, d = 0.45) => { const o = ac.createOscillator(), g = gain(0.0001); o.frequency.setValueAtTime(f0, time); o.frequency.exponentialRampToValueAtTime(f1, time + d * 0.7); env(g, time, amt, 0.01, d); o.connect(g); g.connect(comp); o.start(time); o.stop(time + d + 0.05); };
  const bird = tt => { const o = ac.createOscillator(), g = gain(0.0001); o.type = 'triangle'; o.frequency.setValueAtTime(2600, tt); o.frequency.exponentialRampToValueAtTime(1900, tt + 0.12); env(g, tt, 0.03, 0.01, 0.12); o.connect(g); g.connect(comp); o.start(tt); o.stop(tt + 0.2); };
  // crowd murmur (huge)
  { const n = src(brown, true), bp = biq('bandpass', 420, 0.6), g = gain(0); n.connect(bp); bp.connect(g); g.connect(comp);
    const segs = [[0, st('earth')], [st('land'), st('back')], [st('home'), st('end')]];
    for (const [a, b] of segs) { g.gain.setTargetAtTime(0.32, at(a), 0.2); g.gain.setTargetAtTime(0, at(b - 0.2), 0.05); }
    n.start(at(0)); n.stop(at(T_FLASH)); }
  for (let x = 0.2; x < st('earth') - 0.3; x += 0.05 + r() * 0.06) noiseShot(at(x), 0.06, 'bandpass', 400 + r() * 900, 5, 0.03, 0.01);
  for (let k = 0; k < 3; k++) tone(at(st('count') + k * 1.05), k === 2 ? 1320 : 880, 0.18, 0.12, 'square');
  // gather: rising whoosh as camera flies up
  { const fl = noiseShot(at(st('gather') + 0.2), 3.6, 'bandpass', 250, 0.8, 0.25, 1.6); fl.frequency.exponentialRampToValueAtTime(1600, at(st('gather') + 3.8)); }
  // jump: whoosh, then freeze-frame record scratch
  noiseShot(at(LAUNCH), 0.5, 'bandpass', 900, 1, 0.4, 0.02);
  { const tf = LAUNCH + PEAK_T * SLOW; tone(at(tf), 900, 0.25, 0.2, 'sawtooth', 200); }
  // space: hum + tiny 'pip'
  const hum = (a, b) => { const n = src(brown, true), lp = biq('lowpass', 150), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.2, at(a), 0.2); g.gain.setTargetAtTime(0, at(b - 0.15), 0.05); n.start(at(a)); n.stop(at(b + 0.2)); };
  hum(st('earth'), st('land')); hum(st('back'), st('home'));
  tone(at(st('earth') + 0.9), 2200, 0.05, 0.05, 'sine');
  // zoom: whoosh steps for each power of ten
  for (let e = 1; e <= 12; e++) { const x = st('zoom') + 0.2 + 3.4 * (e / 12); tone(at(x - 0.02), 300 + e * 70, 0.08, 0.05, 'triangle'); }
  { const fl = noiseShot(at(st('zoom') + 0.2), 3.4, 'bandpass', 200, 0.8, 0.25, 1.5); fl.frequency.exponentialRampToValueAtTime(3000, at(st('zoom') + 3.6)); }
  tone(at(st('zoom') + 3.75), 660, 0.4, 0.12, 'triangle'); tone(at(st('zoom') + 3.85), 990, 0.5, 0.1, 'triangle');
  // land: THUD
  { const h = st('land') + 0.45; thump(at(h), 1.0, 70, 22, 1.6); noiseShot(at(h), 1.6, 'lowpass', 900, 0.7, 0.8, 0.005, brown); for (let i = 0; i < 20; i++) noiseShot(at(h + 0.05 + r() * 1.2), 0.08, 'bandpass', 600 + r() * 1500, 2, 0.06, 0.005); }
  // back: sad trombone-ish
  [392, 370, 349, 311].forEach((f, i) => tone(at(st('back') + 0.9 + i * 0.4), f, i === 3 ? 0.9 : 0.35, 0.08, 'sawtooth'));
  // home: honking
  for (let x = st('home') + 0.2; x < st('phones') - 0.1; x += 0.15 + r() * 0.25) tone(at(x), 380 + r() * 260, 0.18 + r() * 0.2, 0.04, 'square');
  // phones: error beeps + static
  for (let i = 0; i < 6; i++) { tone(at(st('phones') + 0.8 + i * 0.55), 950, 0.12, 0.07, 'sine'); tone(at(st('phones') + 0.95 + i * 0.55), 620, 0.2, 0.07, 'sine'); }
  for (let x = st('phones') + 0.3; x < st('toilet') - 0.1; x += 0.09) noiseShot(at(x), 0.05, 'highpass', 4000, 0.7, 0.04, 0.002);
  // toilet: door latch + sigh
  thump(at(st('toilet') + 0.3), 0.2, 300, 120, 0.08); tone(at(st('toilet') + 3.0), 400, 0.8, 0.06, 'triangle', 200);
  // leave: jet flyover
  { const fl = noiseShot(at(st('leave')), 4.4, 'bandpass', 500, 0.6, 0.4, 1.8); fl.frequency.exponentialRampToValueAtTime(180, at(st('leave') + 4.4)); }
  // end: birds, calm
  for (let tt = st('end') + 0.3; tt < T_FLASH - 0.3; tt += 0.7 + r() * 0.5) bird(at(tt));
  // shouts
  for (const sh of SHOUTS) {
    if (!buf) break;
    const reps = sh.chorus ? Array.from({ length: 12 }, (_, i) => [i * 0.012 + r() * 0.03, 0.97 + r() * 0.08, 0.28 - i * 0.012]) : [[0, 1, 0.95]];
    for (const [d, rt, gv] of reps) { const s = src(buf); s.playbackRate.value = sh.rate * rt; const g = gain(gv); s.connect(g); g.connect(comp); s.start(at(sh.t + d)); s.stop(at(sh.end)); }
  }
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
    rec.onstop = () => { const name = `everyone_jumps.${mime.includes('mp4') ? 'mp4' : 'webm'}`; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(chunks, { type: mime })); a.download = name; a.click(); statusEl.textContent = `saved ${name}`; };
    rec.start(250);
  }
  mode = record ? 'rec' : 'play';
}
function finish() { if (rec && rec.state !== 'inactive') rec.stop(); rec = null; mode = null; ac.close(); ac = null; playBtn.disabled = recBtn.disabled = false; }
playBtn.onclick = () => start(false); recBtn.onclick = () => start(true);
function frame(t) { const sc = stageAt(Math.min(t, T_FLASH - 0.001)).scene; if (sc === 'space') { updateSpace(t); renderer.render(space, camS); } else { updateField(t); renderer.render(field, cam); } drawHUD(t); }
function loop() {
  requestAnimationFrame(loop);
  if (window.__exporting) return;
  const t = Math.max(0, FIXED_T ?? (mode && ac ? ac.currentTime - T0 : 0));
  frame(t);
  if (mode) { statusEl.textContent = `${mode === 'rec' ? '● REC' : '▶'} ${t.toFixed(1)} / ${DUR.toFixed(1)}s`; if (t > DUR + 0.2) finish(); }
}
loop();
window.__louder = { buildAudio, DUR, frame, shoutReady, STAGES };
