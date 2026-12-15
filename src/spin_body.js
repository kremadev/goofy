import * as THREE from 'three';

/* ============================================================
   What if Earth stopped spinning for 1 second?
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
// key, top, big, caption, seconds, simulated seconds since the stop, scene
const DEFS = [
  ['normal', 'A normal day', 'Earth: spinning', 'In Germany the ground moves at\n1,076 km/h. You feel nothing.', 4.4, null, 'street'],
  ['count', 'Earth stops spinning in...', '3... 2... 1...', '', 3.3, null, 'street'],
  ['stop', '0.0 seconds', 'Earth: STOPPED', "The ground stops. You don't.\n(shown in slow motion)", 4.4, 0.0, 'street'],
  ['you', '0.1 seconds', '1,076 km/h', 'You fly east at the speed\nthe ground was moving.', 4.6, 0.1, 'street'],
  ['wind', '0.2 seconds', 'Wind: 1,076 km/h', 'The air keeps going too. Strongest\ngust ever measured: 408 km/h.', 4.4, 0.2, 'street'],
  ['boom', '0.3 seconds', 'Sonic boom', 'At the equator the air moves at\n1,670 km/h. Faster than sound.', 4.4, 0.3, 'globe'],
  ['ocean', '0.4 seconds', 'Oceans: sloshing', 'Every ocean keeps moving east and\nslams into west-facing coasts.', 4.6, 0.4, 'globe'],
  ['stuff', '0.5 seconds', 'Everything flies', 'Cars, bins, your dog. Anything\nnot bolted down. 150 m so far.', 4.4, 0.5, 'street'],
  ['buildings', '0.6 seconds', 'Buildings: shaking', 'The foundations stopped.\nThe top floors did not.', 4.4, 0.6, 'street'],
  ['plane', '0.7 seconds', 'Planes: fine?', 'They fly in the air, and the air\nkept moving too. Weirdly fine.', 4.2, 0.7, 'street'],
  ['iss', '0.85 seconds', 'ISS: fine', "It doesn't touch the Earth.\nThe astronauts notice nothing.", 4.0, 0.85, 'globe'],
  ['restart', '1.0 seconds', 'Earth: spinning', 'It starts again. Everything\ngets hit a second time.', 4.6, 1.0, 'street'],
  ['clock', '1 second later', '23:59:60', 'Earth is now 1 second behind.\nEvery clock needs a leap second.', 4.0, null, 'globe'],
  ['after', 'Where you landed', '300 m east', "Cartoon you: in a stranger's garden.\nReal you: would not be okay.", 4.6, null, 'street'],
];
const STAGES = [];
{ let s = 0; for (const [key, top, big, label, d, sim, sc] of DEFS) { STAGES.push({ key, top, big, label, start: s, dur: d, sim, scene: sc }); s += d; } }
const stage = k => STAGES.find(x => x.key === k);
const st = k => stage(k).start;
function stageIndex(t) { let i = 0; for (let k = 0; k < STAGES.length; k++) if (t >= STAGES[k].start) i = k; return i; }
const stageAt = t => STAGES[stageIndex(t)];
const T_STOP = st('stop') + 0.3, T_RESTART = st('restart') + 0.4;
const T_FLASH = st('after') + stage('after').dur;
const T_MORAL = T_FLASH + 0.45;
const DUR = T_MORAL + 4.4;
const V = 299;   // m/s, ground speed at 50°N (Germany)
const SIM_KEYS = STAGES.filter(s => s.sim != null).map(s => [s.start, s.sim]);
function simTime(t) {
  if (t < T_STOP) return 0;
  if (t >= T_RESTART) return 1;
  for (let i = SIM_KEYS.length - 1; i >= 0; i--) if (t >= SIM_KEYS[i][0]) {
    const [t0, s0] = SIM_KEYS[i], next = SIM_KEYS[i + 1];
    if (!next) return s0;
    return lerp(s0, next[1], clamp((t - t0) / (next[0] - t0)));
  }
  return 0;
}
const stopped = t => t >= T_STOP && t < T_RESTART;

/* ---------- the shout clip ---------- */
const SHOUT_B64 = "__SHOUT_B64__";
let SHOUT_BUF = null, SHOUT_ENV = null, SHOUT_DUR = 1.33;
const SHOUTS = [
  ['stop', 0.7, 0.45], ['you', 1.4, 0.5], ['boom', 1.6, 1], ['stuff', 0.8, 0.5], ['buildings', 1.8, 0.5], ['restart', 0.7, 1], ['clock', 1.6, 1], ['after', 1.2, 1],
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
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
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
  // root pivots around the belly so tumbling looks right
  const root = new THREE.Group(); g.position.y = -1.0; root.add(g);
  return { root, g, hipL, hipR, shL, shR, head, mouth, body };
}
function makeDog() {
  const g = new THREE.Group(), C = M(0xc68642), D = M(0x8d5524);
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  add(new THREE.BoxGeometry(0.6, 0.28, 0.28), C, 0, 0.42, 0);
  const head = add(new THREE.BoxGeometry(0.26, 0.24, 0.24), C, 0.38, 0.6, 0);
  add(new THREE.BoxGeometry(0.12, 0.1, 0.14), D, 0.55, 0.56, 0);
  add(new THREE.BoxGeometry(0.06, 0.12, 0.08), D, 0.36, 0.76, 0.09); add(new THREE.BoxGeometry(0.06, 0.12, 0.08), D, 0.36, 0.76, -0.09);
  add(new THREE.SphereGeometry(0.03, 6, 4), M(0x111111), 0.5, 0.65, 0.08); add(new THREE.SphereGeometry(0.03, 6, 4), M(0x111111), 0.5, 0.65, -0.08);
  for (const [x, z] of [[0.22, 0.1], [0.22, -0.1], [-0.22, 0.1], [-0.22, -0.1]]) add(new THREE.BoxGeometry(0.08, 0.3, 0.08).translate(0, -0.15, 0), D, x, 0.3, z);
  const tail = add(new THREE.BoxGeometry(0.22, 0.05, 0.05).translate(-0.11, 0, 0), D, -0.3, 0.5, 0); tail.rotation.z = -0.6;
  const root = new THREE.Group(); g.position.y = -0.42; root.add(g);
  return { root, g, tail, head };
}
function makeCar(color) {
  const g = new THREE.Group();
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  add(new THREE.BoxGeometry(4.2, 0.75, 1.8), M(color), 0, 0.72, 0);
  add(new THREE.BoxGeometry(2.3, 0.62, 1.64), M(0x2b3a4a), -0.25, 1.4, 0);
  add(new THREE.BoxGeometry(2.4, 0.1, 1.72), M(color), -0.25, 1.75, 0);
  const wg = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 12).rotateX(Math.PI / 2);
  for (const [x, z] of [[1.3, 0.86], [1.3, -0.86], [-1.3, 0.86], [-1.3, -0.86]]) add(wg, M(0x1b1b1b), x, 0.36, z);
  const root = new THREE.Group(); g.position.y = -0.9; root.add(g);
  return { root, g };
}
const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const glowSprite = (color, size) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.setScalar(size); return s; };
function makePlane(scale) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.9, 9, 4, 10).rotateZ(Math.PI / 2), M(0xf2f4f7)));
  g.add(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 12), M(0xd5dbe3)));
  g.add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 0.2).translate(-4.6, 1.4, 0), M(0xe63946)));
  g.add(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 4.2).translate(-4.8, 0.2, 0), M(0xd5dbe3)));
  g.scale.setScalar(scale); return g;
}

/* =====================  street (meters)  ===================== */
const street = new THREE.Scene();
const SKY = new THREE.Color(0x8ecbff);
street.background = SKY.clone(); street.fog = new THREE.Fog(SKY.clone(), 70, 420);
const camT = new THREE.PerspectiveCamera(50, W / H, 0.05, 5000);
street.add(new THREE.HemisphereLight(0xdff0ff, 0x5a7a4a, 1.15));
const sun = new THREE.DirectionalLight(0xfff2dd, 2.3); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 80 });
street.add(sun, sun.target);
const buildings = [], trees = [];
{
  const g = new THREE.Mesh(new THREE.PlaneGeometry(1600, 800), M(0x7cc46b)); g.rotation.x = -Math.PI / 2; g.position.x = 200; g.receiveShadow = true; street.add(g);
  const rc = document.createElement('canvas'); rc.width = 256; rc.height = 64; const y = rc.getContext('2d');
  y.fillStyle = '#50555c'; y.fillRect(0, 0, 256, 64); y.fillStyle = '#f2f2f2'; y.fillRect(0, 29, 128, 6);
  const rt = new THREE.CanvasTexture(rc); rt.colorSpace = THREE.SRGBColorSpace; rt.wrapS = THREE.RepeatWrapping; rt.repeat.set(1600 / 6, 1);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(1600, 7), new THREE.MeshStandardMaterial({ map: rt, roughness: 0.9 })); road.rotation.x = -Math.PI / 2; road.position.set(200, 0.01, -7); road.receiveShadow = true; street.add(road);
  const wc = document.createElement('canvas'); wc.width = wc.height = 128; const w = wc.getContext('2d');
  w.fillStyle = '#c9c1ae'; w.fillRect(0, 0, 128, 128); w.strokeStyle = '#a99f8c'; w.lineWidth = 4; w.strokeRect(0, 0, 128, 128);
  const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(1600 / 1.5, 2);
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(1600, 3), new THREE.MeshStandardMaterial({ map: wt, roughness: 0.9 })); walk.rotation.x = -Math.PI / 2; walk.position.set(200, 0.012, -2); walk.receiveShadow = true; street.add(walk);
  const r = rng(7), COLS = [0xf4e1c1, 0xe8b4a0, 0xb8c4d6, 0xd8d0f0, 0xf2c57c, 0xc9e4ca, 0xa8dadc, 0xf6bd60];
  const winM = M(0x3d5a80);
  for (let x = -40; x < 360; x += 7.5) {
    const w2 = 5 + r() * 2.5, h = 5 + r() * 9, z = -17 - r() * 3;
    const piv = new THREE.Group(); piv.position.set(x, 0, z); street.add(piv);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w2, h, 6).translate(0, h / 2, 0), M(COLS[Math.floor(r() * 8)])); b.castShadow = b.receiveShadow = true; piv.add(b);
    for (let wy = 1.6; wy < h - 1; wy += 2.4) for (let wx = -w2 / 2 + 1.1; wx < w2 / 2 - 0.6; wx += 1.6) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.1, 0.05), winM); m.position.set(wx, wy, 3.02); piv.add(m); }
    const roof = new THREE.Mesh(new THREE.ConeGeometry(w2 * 0.75, 2.2, 4).rotateY(Math.PI / 4).translate(0, 1.1, 0), M(0xa0523d)); roof.position.y = h; roof.castShadow = true; piv.add(roof);
    buildings.push({ piv, roof, h, ph: r() * 6, fly: r() < 0.5, fr: r() });
  }
  const trunkG = new THREE.CylinderGeometry(0.12, 0.18, 1.3, 6).translate(0, 0.65, 0), leaf = new THREE.IcosahedronGeometry(1, 0).translate(0, 2, 0);
  for (let x = -30; x < 360; x += 4.6 + r() * 2) { const g2 = new THREE.Group(); g2.add(new THREE.Mesh(trunkG, M(0x7a5230)), new THREE.Mesh(leaf, M(0x4caf50))); g2.children.forEach(m => m.castShadow = true); g2.position.set(x, 0, -11 - r() * 2); g2.scale.setScalar(0.9 + r() * 0.7); street.add(g2); trees.push({ g: g2, ph: r() * 6 }); }
  // the stranger's garden, 300 m east
  const GX = 299;
  for (let i = 0; i <= 24; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.06).translate(0, 0.45, 0), M(0xffffff)); p.position.set(GX - 6 + i * 0.5, 0, 4.2); p.castShadow = true; street.add(p); }
  for (const yy of [0.3, 0.7]) { const rl = new THREE.Mesh(new THREE.BoxGeometry(12, 0.07, 0.04), M(0xffffff)); rl.position.set(GX, yy, 4.15); street.add(rl); }
  const bedC = [0xe63946, 0xffd23f, 0xf15bb5, 0x9b5de5];
  for (let i = 0; i < 18; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 4), M(bedC[i % 4])); f.position.set(GX - 5 + i * 0.6, 0.25, 3.5); street.add(f); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.25, 4).translate(0, 0.12, 0), M(0x2d6a4f)); s.position.set(GX - 5 + i * 0.6, 0, 3.5); street.add(s); }
}
// garden gnome
const gnome = new THREE.Group();
{
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.3, 8).translate(0, 0.15, 0), M(0x1d4ed8)); gnome.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), M(0xf1c27d)); head.position.y = 0.38; gnome.add(head);
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 8).rotateX(Math.PI), M(0xffffff)); beard.position.set(0, 0.29, 0.06); gnome.add(beard);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 8), M(0xe63946)); hat.position.y = 0.6; gnome.add(hat);
  gnome.children.forEach(m => m.castShadow = true); gnome.position.set(297.6, 0, 1.6); gnome.rotation.y = 0.5; gnome.scale.setScalar(1.4); street.add(gnome);
}
const hero = makePerson(0xff6b2c, 0x1d3557, 0xf1c27d); street.add(hero.root);
const friend = makePerson(0x4ea8de, 0x333333, 0x8d5524); street.add(friend.root);
const dog = makeDog(); street.add(dog.root);
const plane = makePlane(2); street.add(plane);
// everything loose that gets flung east (x0, z, base height, speed factor, arc height, flip turns, axis, final angle)
const LOOSE = [];
{
  const addL = (o, x0, z, base, f, h, turns, axis, fin, yaw = 0) => { LOOSE.push({ o, x0, z, base, f, h, turns, axis, fin, yaw }); };
  addL(friend.root, 2.4, -0.4, 1.0, 0.996, 2.0, 2, 'z', -Math.PI / 2, -0.6);
  addL(dog.root, -1.3, 1.0, 0.42, 1.002, 1.6, 3, 'z', 0, 0.2);
  for (const [x, c] of [[-6, 0xe63946], [6.5, 0xf2c57c], [16, 0x90be6d]]) { const car = makeCar(c); street.add(car.root); addL(car.root, x, -5.3, 0.9, 0.992 + (x % 3) * 0.002, 0.9, 1, 'x', Math.PI); }
  const binG = new THREE.CylinderGeometry(0.3, 0.26, 0.95, 10).translate(0, -0.475 + 0.475, 0);
  for (const x of [-3.2, 4.2, 10]) { const b = new THREE.Mesh(binG, M(0x2a9d8f)); b.castShadow = true; const rt = new THREE.Group(); rt.add(b); street.add(rt); addL(rt, x, -3.1, 0.48, 0.997, 1.4, 2, 'z', -Math.PI / 2); }
  const bench = new THREE.Group();
  { const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.5), M(0x9c6644)); seat.position.y = 0.0; bench.add(seat); const back = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 0.06), M(0x9c6644)); back.position.set(0, 0.3, -0.22); bench.add(back); for (const sx of [-0.8, 0.8]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.45), M(0x2d3142)); lg.position.set(sx, -0.23, 0); bench.add(lg); } bench.children.forEach(m => m.castShadow = true); }
  street.add(bench); addL(bench, -7.5, -2.6, 0.45, 0.994, 1.2, 1, 'z', Math.PI);
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 2), M(0xf2f2f2)); ball.castShadow = true; street.add(ball); addL(ball, 1.0, 1.8, 0.14, 1.004, 2.8, 4, 'z', 0);
}
// leaves torn off the trees (they travel with the air, so they float around you)
const LEAF_N = 70;
const leaves = Array.from({ length: LEAF_N }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.08), new THREE.MeshStandardMaterial({ color: 0x5aa84a, side: THREE.DoubleSide })); street.add(m); return m; });
const leafSeed = []; { const r = rng(66); for (let i = 0; i < LEAF_N; i++) leafSeed.push([r() * 16 - 6, 0.3 + r() * 4, r() * 10 - 9, r() * 6, r()]); }
// dizzy stars
const dizzy = [0, 1, 2].map(() => { const s = glowSprite(0xffd23f, 0.22); street.add(s); return s; });

/* =====================  globe (km)  ===================== */
const globe = new THREE.Scene(); globe.background = new THREE.Color(0x03040c);
const camG = new THREE.PerspectiveCamera(50, W / H, 1, 2e6);
globe.add(new THREE.AmbientLight(0xffffff, 0.3));
const sunG = new THREE.DirectionalLight(0xffffff, 2.6); sunG.position.set(-4, 2, 3); globe.add(sunG);
{
  const r = rng(5150), n = 2500, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * s * 8e5, u * 8e5, Math.sin(a) * s * 8e5], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  globe.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false })));
}
const R_E = 6371;
function hash3(x, y, z) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const f = v => v * v * (3 - 2 * v), xf = f(x - xi), yf = f(y - yi), zf = f(z - zi);
  let v = 0;
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) v += hash3(xi + a, yi + b, zi + c) * (a ? xf : 1 - xf) * (b ? yf : 1 - yf) * (c ? zf : 1 - zf);
  return v;
}
const fbm = (x, y, z) => vnoise(x, y, z) * 0.55 + vnoise(x * 2.1, y * 2.1, z * 2.1) * 0.3 + vnoise(x * 4.3, y * 4.3, z * 4.3) * 0.15;
const isLand = v => fbm(v.x * 0.00027 + 3, v.y * 0.00027, v.z * 0.00027) > 0.52;
const earth = new THREE.Group(); globe.add(earth);
{
  const geo = new THREE.IcosahedronGeometry(R_E, 24);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    v.set(0, 0, 0); for (let k = 0; k < 3; k++) v.x += p.getX(i + k) / 3, v.y += p.getY(i + k) / 3, v.z += p.getZ(i + k) / 3;
    const n = fbm(v.x * 0.00027 + 3, v.y * 0.00027, v.z * 0.00027);
    if (Math.abs(v.y) > R_E * 0.88) c.set(0xf4f7fb); else if (n > 0.52) c.set(n > 0.6 ? 0x8a7a4a : 0x4f9a44); else c.set(n > 0.48 ? 0x3a86c8 : 0x1f5fa8);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  earth.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 })));
}
const atmo = new THREE.Mesh(new THREE.SphereGeometry(R_E * 1.04, 64, 40), new THREE.MeshBasicMaterial({ color: 0x7ec8ff, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false }));
globe.add(atmo);
// air streaks: the atmosphere keeps spinning while the ground is stopped
const AIR_N = 1600, airLat = [], airLon = [], airR = [];
{ const r = rng(4242); for (let i = 0; i < AIR_N; i++) { airLat.push(Math.asin(r() * 1.9 - 0.95)); airLon.push(r() * Math.PI * 2); airR.push(R_E * (1.012 + r() * 0.03)); } }
const airPos = new Float32Array(AIR_N * 3), airGeo = new THREE.BufferGeometry(); airGeo.setAttribute('position', new THREE.BufferAttribute(airPos, 3));
const airPts = new THREE.Points(airGeo, new THREE.PointsMaterial({ color: 0xdff6ff, size: 2.6, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
globe.add(airPts);
// sonic boom ring along the equator
const boomRing = new THREE.Mesh(new THREE.TorusGeometry(R_E * 1.01, 60, 8, 128), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
boomRing.rotation.x = Math.PI / 2; globe.add(boomRing);
// ocean sloshing: water particles + splash rings on west-facing coasts
const OC_N = 1400, ocBase = [];
{ const r = rng(77), v = new THREE.Vector3(); while (ocBase.length < OC_N) { const u = r() * 1.7 - 0.85, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); v.set(Math.cos(a) * s, u, Math.sin(a) * s).multiplyScalar(R_E); if (!isLand(v)) ocBase.push([Math.asin(u), a, r()]); } }
const ocPos = new Float32Array(OC_N * 3), ocGeo = new THREE.BufferGeometry(); ocGeo.setAttribute('position', new THREE.BufferAttribute(ocPos, 3));
const ocPts = new THREE.Points(ocGeo, new THREE.PointsMaterial({ color: 0x7fd8ff, size: 3, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
earth.add(ocPts);
const splashes = [];
{
  const r = rng(91), v = new THREE.Vector3(), w = new THREE.Vector3();
  let tries = 0;
  while (splashes.length < 26 && tries++ < 20000) {
    const u = r() * 1.6 - 0.8, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    v.set(Math.cos(a) * s, u, Math.sin(a) * s).multiplyScalar(R_E);
    // east = increasing longitude in our spin direction (earth spins +y): ocean here, land a bit east
    const a2 = a - 0.05; w.set(Math.cos(a2) * s, u, Math.sin(a2) * s).multiplyScalar(R_E);
    if (!isLand(v) && isLand(w)) {
      const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 6, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      const g = new THREE.Group(); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), w.clone().normalize()); g.add(m); m.position.z = R_E * 1.003; earth.add(g);
      splashes.push({ m, ph: r() });
    }
  }
}
// ISS
const ISS_R = R_E + 410;
const orbitLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 200 }, (_, i) => { const a = i / 199 * Math.PI * 2; return new THREE.Vector3(Math.cos(a) * ISS_R, Math.sin(a) * ISS_R * 0.3, Math.sin(a) * ISS_R * 0.95); })), new THREE.LineDashedMaterial({ color: 0x7df9ff, dashSize: 300, gapSize: 200, transparent: true, opacity: 0.8 }));
orbitLine.computeLineDistances(); globe.add(orbitLine);
const issObj = new THREE.Group();
{
  issObj.add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 1.6), M(0xd5dbe3)));
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.6, 2.4), M(0x2b4a8b)); p.position.x = 1.2 * s; issObj.add(p); }
  issObj.scale.setScalar(260); globe.add(issObj);
}
const issOrbitPos = a => new THREE.Vector3(Math.cos(a) * ISS_R, Math.sin(a) * ISS_R * 0.3, Math.sin(a) * ISS_R * 0.95);
// "you are here" pin (Germany-ish, 50°N)
const pin = glowSprite(0xff6b2c, 900); globe.add(pin);
const PIN_LAT = 50 * Math.PI / 180, PIN_LON = 0.9;

/* =====================  per-frame  ===================== */
const tmp = new THREE.Vector3();
const heroX = t => V * simTime(t);
function looseState(L, t) {
  const tau = simTime(t);
  const x = L.x0 + V * tau * L.f;
  if (tau <= 0) return { x: L.x0, y: L.base, rot: 0, land: false };
  if (tau < 0.5) { const k = tau / 0.5; return { x, y: L.base + L.h * Math.sin(Math.PI * k) + 0.4 * Math.sin(Math.PI * k), rot: -k * (L.turns * 2 * Math.PI) + k * L.fin, land: false }; }
  return { x, y: L.axis === 'x' ? 0.9 : L.fin === 0 ? L.base : 0.28, rot: L.fin, land: true };
}
function updateStreet(t) {
  const s = stageAt(t), tau = simTime(t), env = shoutEnv(t), on = stopped(t);
  const jolt = t > T_RESTART ? Math.exp(-(t - T_RESTART) * 6) * Math.sin((t - T_RESTART) * 30) : 0;
  // ----- hero -----
  const hx = heroX(t);
  let hy = 1.0, rot = 0, lying = false;
  if (tau > 0 && tau < 0.5) { const k = tau / 0.5; hy = 1.0 + 2.4 * Math.sin(Math.PI * k); rot = -k * (4 * Math.PI + Math.PI / 2); }
  else if (tau >= 0.5) { hy = 0.28; rot = -Math.PI / 2; lying = true; }
  let sitUp = 0;
  if (s.key === 'after') sitUp = smooth((t - st('after') - 0.5) / 0.8);
  if (t > T_RESTART) hy += 0.5 * Math.max(0, jolt);
  hero.root.position.set(hx, lerp(hy, 0.37, sitUp), 0.6 * (tau > 0 ? 1 : 0) * smooth(tau / 0.2));
  hero.root.rotation.set(0, -0.25 * (1 - smooth(tau / 0.1)), lerp(rot, 0, sitUp));
  const flail = on || (t >= T_RESTART && s.key === 'restart') ? 1 : 0;
  hero.shL.rotation.set(-0.3 * flail + Math.sin(t * 11) * 0.9 * flail, 0, -0.15 - 1.4 * flail + 0.4 * Math.sin(t * 9) * flail);
  hero.shR.rotation.set(-0.3 * flail + Math.sin(t * 11 + 2) * 0.9 * flail, 0, 0.15 + 1.4 * flail - 0.4 * Math.sin(t * 9 + 1) * flail);
  hero.hipL.rotation.set(0.6 * Math.sin(t * 7) * flail - 1.5 * sitUp, 0, -0.3 * flail);
  hero.hipR.rotation.set(-0.6 * Math.sin(t * 7) * flail - 1.5 * sitUp, 0, 0.3 * flail);
  if (s.key === 'after') { hero.shL.rotation.set(0.4, 0, -0.2); hero.shR.rotation.set(0.4, 0, 0.2); }
  hero.head.rotation.set(-0.1 - 0.3 * env, s.key === 'after' ? 0.4 * Math.sin(t * 3) : 0, s.key === 'after' ? 0.15 * Math.sin(t * 5) : 0);
  hero.mouth.scale.set(1 + 1.2 * env, 0.3 + 2.0 * env, 0.45);
  // dizzy stars
  hero.head.getWorldPosition(tmp);
  dizzy.forEach((d, i) => { d.visible = s.key === 'after' && sitUp > 0.6; const a = t * 4 + i * 2.09; d.position.set(tmp.x + Math.cos(a) * 0.35, tmp.y + 0.3 + 0.05 * Math.sin(a * 2), tmp.z + Math.sin(a) * 0.35); });
  // ----- everything else that flies -----
  LOOSE.forEach(L => {
    const q = looseState(L, t);
    L.o.position.set(q.x, q.y + (t > T_RESTART ? 0.4 * Math.max(0, jolt) : 0), L.z);
    L.o.rotation.set(L.axis === 'x' ? q.rot : 0, L.yaw * (1 - smooth(tau / 0.1)) + (q.land || tau <= 0 ? 0 : 0.6 * tau), L.axis === 'z' ? q.rot : 0);
  });
  // friend arms + legs flail too
  friend.shL.rotation.set(Math.sin(t * 10) * 0.9 * flail, 0, -0.2 - 1.3 * flail); friend.shR.rotation.set(Math.sin(t * 10 + 2) * 0.9 * flail, 0, 0.2 + 1.3 * flail);
  friend.hipL.rotation.x = 0.5 * Math.sin(t * 8) * flail; friend.hipR.rotation.x = -0.5 * Math.sin(t * 8) * flail;
  friend.head.rotation.x = -0.1;
  dog.tail.rotation.y = 0.6 * Math.sin(t * (on ? 30 : 12));
  // ----- trees bend in the 1,076 km/h wind, buildings sway -----
  const wind = on ? smooth((t - T_STOP) / 0.5) : 0;
  trees.forEach(tr => tr.g.rotation.set(0, 0, -wind * (0.55 + 0.12 * Math.sin(t * 9 + tr.ph))));
  const sway = on ? smooth((t - T_STOP) / 0.8) : t > T_RESTART ? Math.exp(-(t - T_RESTART) * 1.5) : 0;
  const roofT = s.key === 'buildings' ? smooth((t - s.start - 0.5) / 2.6) : stageIndex(t) > STAGES.indexOf(stage('buildings')) ? 1 : 0;
  buildings.forEach(b => {
    const sgn = t > T_RESTART ? 1 : -1;
    b.piv.rotation.z = sgn * sway * (0.035 + 0.02 * Math.sin(t * 6 + b.ph));
    if (b.fly) { b.roof.position.set(roofT * (4 + b.fr * 10), b.h + roofT * (1 - roofT) * 8 * (0.5 + b.fr) - roofT * b.h * 0.0, 0); b.roof.rotation.z = -roofT * (1 + b.fr * 3); }
  });
  // leaves: stripped from the trees, they travel with the air (and you)
  leaves.forEach((l, i) => {
    const [x, y, z, ph, sp] = leafSeed[i];
    l.visible = tau > 0.18 && t < T_RESTART + 0.5;
    l.position.set(hx + x + Math.sin(t * (1 + sp) + ph) * 0.6, y + Math.sin(t * 1.3 + ph) * 0.3 - (t > T_RESTART ? (t - T_RESTART) * 4 : 0), z);
    l.rotation.set(ph + t * (2 + sp * 3), ph * 2 + t * 1.5, 0);
  });
  // plane: flying in the air, so it keeps its airspeed. fine.
  plane.visible = s.key === 'plane';
  plane.position.set(hx - 20 + (t - st('plane')) * 7, 45, -60);
  // gnome only matters at the end
  // ----- camera -----
  let pos, look;
  const lookHy = 0.9 + 0.45 * (hy - 1.0);
  if (tau <= 0 && t < T_RESTART) { pos = [-1.6, 1.7, 6.8]; look = [0.9, 0.6, -0.5]; }
  else if (s.key === 'wind') { pos = [hx - 3.0, 1.8, 7.0]; look = [hx + 1.5, 1.9, -5]; }
  else if (s.key === 'buildings') { pos = [hx - 1.5, 2.6, 9.5]; look = [hx + 2.5, 5.5, -16]; }
  else if (s.key === 'plane') { const k = smooth((t - s.start) / 0.8) * (1 - smooth((t - s.start - 3.2) / 0.6)); pos = [hx - 2.2, 1.9, 7.2]; look = [lerp(hx + 1.0, plane.position.x, k), lerp(lookHy, 45, k), lerp(-0.6, -60, k)]; }
  else if (s.key === 'after') { pos = [hx - 1.4, 2.4, 6.6]; look = [hx + 0.4, 0.5, 0.5]; }
  else { pos = [hx - 2.2, 1.9, 7.2]; look = [hx + 1.0, lookHy, -0.6]; }
  const shake = (t > T_STOP && t < T_STOP + 0.5 ? 0.06 * (1 - (t - T_STOP) / 0.5) : 0) + (t > T_RESTART && t < T_RESTART + 0.6 ? 0.1 * (1 - (t - T_RESTART) / 0.6) : 0) + (s.key === 'buildings' ? 0.015 : 0);
  camT.position.set(pos[0] + Math.sin(t * 40) * shake, pos[1] + Math.sin(t * 33) * shake, pos[2]);
  camT.lookAt(look[0], look[1], look[2]);
  sun.target.position.set(look[0], 0, Math.max(-8, look[2]));
  sun.position.set(sun.target.position.x + 9, 21, sun.target.position.z + 13);
}
const EARTH_W = 0.25;   // visual spin speed
function earthAngle(t) { return t < T_STOP ? t * EARTH_W : t < T_RESTART ? T_STOP * EARTH_W : T_STOP * EARTH_W + (t - T_RESTART) * EARTH_W; }
function updateGlobe(t) {
  const s = stageAt(t), ls = t - s.start, tau = simTime(t);
  earth.rotation.y = earthAngle(t);
  // pin: you are here
  const pl = new THREE.Vector3(Math.cos(PIN_LAT) * Math.cos(PIN_LON), Math.sin(PIN_LAT), -Math.cos(PIN_LAT) * Math.sin(PIN_LON)).multiplyScalar(R_E * 1.01);
  pin.position.copy(pl.applyAxisAngle(new THREE.Vector3(0, 1, 0), earth.rotation.y)); pin.visible = s.key === 'clock';
  // air streaks keep going around while the ground is stopped
  const airOn = s.key === 'boom' || s.key === 'ocean' ? 1 : 0;
  airPts.material.opacity = 0.75 * airOn;
  if (airOn) {
    const drift = (t - T_STOP) * 0.35;
    for (let i = 0; i < AIR_N; i++) { const lat = airLat[i], lon = airLon[i] + earth.rotation.y + drift * Math.cos(lat) * (1 + 0.2 * (i % 5)), r = airR[i]; airPos.set([Math.cos(lat) * Math.cos(lon) * r, Math.sin(lat) * r, -Math.cos(lat) * Math.sin(lon) * r], i * 3); }
    airGeo.attributes.position.needsUpdate = true;
  }
  // sonic boom ring
  const bk = s.key === 'boom' ? (ls - 1.2) : -1;
  boomRing.material.opacity = bk > 0 ? 0.9 * Math.exp(-bk * 1.2) * (0.6 + 0.4 * Math.sin(bk * 20)) : 0;
  boomRing.scale.setScalar(1 + (bk > 0 ? bk * 0.02 : 0));
  // oceans
  const oc = s.key === 'ocean' ? 1 : 0;
  ocPts.material.opacity = 0.9 * oc;
  if (oc) {
    for (let i = 0; i < OC_N; i++) { const [lat, lon, ph] = ocBase[i], lo = lon - 0.05 * (((ls * 0.5 + ph) % 1)), r = R_E * 1.004; ocPos.set([Math.cos(lat) * Math.cos(lo) * r, Math.sin(lat) * r, Math.cos(lat) * Math.sin(lo) * r], i * 3); }
    ocGeo.attributes.position.needsUpdate = true;
  }
  splashes.forEach(sp => { const k = ((ls * 0.7 + sp.ph) % 1); sp.m.scale.setScalar(60 + k * 500); sp.m.material.opacity = oc ? 0.9 * (1 - k) * smooth((ls - 0.6) / 0.5) : 0; });
  // ISS keeps orbiting like nothing happened
  const issOn = s.key === 'iss';
  orbitLine.visible = issObj.visible = issOn;
  issObj.position.copy(issOrbitPos(0.4 + ls * 0.12)); issObj.rotation.y = ls * 0.12;
  // camera
  let pos = [-8000, 12000, 34000], look = [0, -5200, 0];
  if (s.key === 'boom') { pos = [0, 4500, 30000]; look = [0, -3600, 0]; }
  if (s.key === 'ocean') { pos = [-6000, 9000, 27000]; look = [0, -3000, 0]; }
  if (s.key === 'iss') { pos = [-4500, 9000, 26000]; look = [1500, -2800, 1500]; }
  if (s.key === 'clock') { pos = [0, 14000, 30000]; look = [0, -2600, 0]; }
  camG.position.set(...pos); camG.lookAt(...look);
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
  if (t < t0 || t > t1) return;
  p.head.getWorldPosition(hp); hp.y += 0.45; const s = toScreen(hp, camT);
  if (s && s[1] > 430 && s[0] > 0 && s[0] < W) bubble(text, s[0], s[1], smooth((t - t0) / 0.12) * (1 - smooth((t - t1 + 0.2) / 0.2)));
}
function drawHUD(t) {
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
  if (t >= T_FLASH) {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    const a1 = smooth((t - T_MORAL) / 0.35), a2 = smooth((t - T_MORAL - 0.45) / 0.35);
    txt('Moral of the story:', W / 2, 880 - (1 - a1) * 20, 64, { weight: 600, color: '#111', stroke: false, alpha: a1 });
    txt('hold on to something.', W / 2, 990 - (1 - a2) * 20, 92, { weight: 900, color: '#111', stroke: false, alpha: a2 });
    return;
  }
  const s = stageAt(t), ls = t - s.start, showA = smooth((ls - 0.5) / 0.3);
  if (s.scene === 'street') {
    headBubble(friend, 'nice day huh', 1.0, 2.9, t);
    headBubble(friend, 'BROOO', st('you') + 0.6, st('you') + 3.4, t);
    headBubble(hero, 'WHYYY', st('stuff') + 2.6, st('stuff') + 4.2, t);
    headBubble(friend, 'bro...', st('after') + 2.6, st('after') + 4.4, t);
    if (s.key === 'stuff') { dog.head.getWorldPosition(hp); const p = toScreen(hp, camT); if (p) marker(p, 'your dog', showA * (1 - smooth((ls - 2.4) / 0.2)), '#ff9f1c'); }
    if (s.key === 'buildings') { const b = buildings.find(b => b.fly && b.piv.position.x > heroX(t) + 1); if (b) { b.roof.getWorldPosition(hp); const p = toScreen(hp, camT); if (p) marker(p, 'roof: leaving', showA); } }
    if (s.key === 'plane') { const p = toScreen(plane.position, camT); if (p) marker(p, 'plane: chilling', showA * smooth((ls - 0.9) / 0.3)); }
    if (s.key === 'after') { const p = toScreen(hp.copy(gnome.position).setY(0.8), camT); if (p) marker(p, 'garden gnome', smooth((ls - 1.2) / 0.3), '#80ed99'); }
  } else {
    if (s.key === 'iss') { const p = toScreen(issObj.position, camG); if (p) marker(p, 'ISS', showA); }
    if (s.key === 'boom') { const p = toScreen(hp.set(R_E * 0.72, 0, R_E * 0.72), camG); if (p) marker(p, 'equator', showA, '#ffffff'); }
    if (s.key === 'ocean') { const sp = splashes.find(x => { x.m.getWorldPosition(hp); return hp.z > 3000; }); if (sp) { sp.m.getWorldPosition(hp); const p = toScreen(hp, camG); if (p) marker(p, 'coast', showA, '#7fd8ff'); } }
    if (s.key === 'clock') { const p = toScreen(pin.position, camG); if (p) marker(p, 'you (somewhere)', showA, '#ff9f1c'); }
  }
  // title
  txt('What if Earth stopped', W / 2, 190, 66, { weight: 800 });
  txt('spinning for 1 second?', W / 2, 268, 66, { weight: 800 });
  // 1-second clock bar
  const tau = simTime(t);
  if (t >= T_STOP - 0.2 && t < st('clock')) {
    const x0 = 140, x1 = W - 140, y = 360;
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x0, y, x1 - x0, 26);
    ctx.fillStyle = stopped(t) ? '#ff6b6b' : '#80ed99'; ctx.fillRect(x0, y, (x1 - x0) * tau, 26);
    ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.strokeRect(x0, y, x1 - x0, 26); ctx.restore();
    txt(`${tau.toFixed(2)} s`, W / 2, y + 66, 44, { weight: 900, color: stopped(t) ? '#ff6b6b' : '#80ed99' });
  }
  // countdown numbers
  if (s.key === 'count') {
    const k = Math.floor(ls / 1.05);
    if (k < 3) { const a = ls - k * 1.05; txt(String(3 - k), W / 2, 760, 300 * (1 + 0.3 * Math.max(0, 1 - a / 0.15)), { weight: 900, color: '#ffd23f', alpha: 1 - smooth((a - 0.8) / 0.25) }); }
  }
  // leap-second clock
  if (s.key === 'clock') {
    const sec = ls < 0.9 ? '58' : ls < 1.8 ? '59' : ls < 3.1 ? '60' : '00', hh = ls < 3.1 ? '23:59:' : '00:00:';
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.beginPath(); ctx.roundRect(W / 2 - 300, 560, 600, 170, 30); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = sec === '60' ? '#ffd23f' : '#fff'; ctx.stroke(); ctx.restore();
    txt(hh + sec, W / 2, 648, 120, { weight: 900, color: sec === '60' ? '#ffd23f' : '#fff', stroke: false });
  }
  // BOMBOCLAT
  const sh = shoutAt(t);
  if (sh) {
    const age = t - sh.t, len = shoutLen(sh), pop = 1 + 0.35 * Math.max(0, 1 - age / 0.12), fade = 1 - smooth((age - (len - 0.25)) / 0.25);
    const slow = sh.rate < 0.7, big = sh.key === 'after';
    ctx.save(); ctx.translate(W / 2 + Math.sin(t * 61) * (big ? 12 : 4), 1065); ctx.rotate((sh.i % 2 ? 1 : -1) * 0.05);
    if (slow) ctx.scale(1.15, 0.85);
    txt(slow ? 'BOOOMBOOOCLAAAT...' : 'BOMBOCLAT!', 0, 0, (big ? 150 : 96) * pop, { weight: 900, color: big ? '#ff3b3b' : slow ? '#ff9f9f' : '#ffd23f', alpha: fade, maxW: 960 });
    ctx.restore();
  }
  // captions
  const a = smooth(ls / 0.18), off = (1 - a) * 22;
  txt(s.top, W / 2, 1190 + off, 56, { weight: 700, color: '#eee', alpha: a });
  const bigCol = s.key === 'normal' || s.key === 'restart' ? '#80ed99' : s.key === 'stop' ? '#ff6b6b' : '#ffd23f';
  txt(s.big, W / 2, 1300 + off, 124, { weight: 900, color: bigCol, alpha: a });
  s.label.split('\n').forEach((line, i) => line && txt(line, W / 2, 1412 + i * 64 + off, 52, { weight: 700, alpha: a }));
  // transitions
  const cut = t0 => { if (t > t0 - 0.25 && t < t0) { ctx.fillStyle = `rgba(0,0,0,${smooth((t - t0 + 0.25) / 0.25)})`; ctx.fillRect(0, 0, W, H); } if (t >= t0 && t < t0 + 0.35) { ctx.fillStyle = `rgba(0,0,0,${1 - smooth((t - t0) / 0.35)})`; ctx.fillRect(0, 0, W, H); } };
  ['boom', 'stuff', 'iss', 'restart', 'clock', 'after'].forEach(k => cut(st(k)));
  if (t > T_STOP && t < T_STOP + 0.3) { ctx.fillStyle = `rgba(255,120,120,${0.55 * (1 - (t - T_STOP) / 0.3)})`; ctx.fillRect(0, 0, W, H); }
  if (t > T_RESTART && t < T_RESTART + 0.3) { ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - (t - T_RESTART) / 0.3)})`; ctx.fillRect(0, 0, W, H); }
  if (s.key === 'boom' && ls > 1.2 && ls < 1.5) { ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - (ls - 1.2) / 0.3)})`; ctx.fillRect(0, 0, W, H); }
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
  const noiseShot = (time, dur, type, f, q, peak, atk = 0.01, b = white, dest = comp) => { const n = src(b, true), fl = biq(type, f, q), g = gain(0.0001); env(g, time, peak, Math.min(atk, dur / 2), dur); n.connect(fl); fl.connect(g); g.connect(dest); n.start(time, (time * 7.3) % 2); n.stop(time + atk + dur + 0.1); return fl; };
  const tone = (time, f, dur, peak, type = 'sine', f1 = null, dest = comp) => { const o = ac.createOscillator(), g = gain(0.0001); o.type = type; o.frequency.setValueAtTime(f, time); if (f1) o.frequency.exponentialRampToValueAtTime(f1, time + dur); env(g, time, peak, 0.01, dur); o.connect(g); g.connect(dest); o.start(time); o.stop(time + dur + 0.05); };
  const thump = (time, amt, f0 = 95, f1 = 30, d = 0.45) => { const o = ac.createOscillator(), g = gain(0.0001); o.frequency.setValueAtTime(f0, time); o.frequency.exponentialRampToValueAtTime(f1, time + d * 0.7); env(g, time, amt, 0.01, d); o.connect(g); g.connect(comp); o.start(time); o.stop(time + d + 0.05); };
  // world bus: muffled during the slow second
  const world = gain(1), muff = biq('lowpass', 18000); world.connect(muff); muff.connect(comp);
  muff.frequency.setValueAtTime(18000, at(T_STOP - 0.01)); muff.frequency.exponentialRampToValueAtTime(900, at(T_STOP + 0.4));
  muff.frequency.setValueAtTime(900, at(T_RESTART - 0.01)); muff.frequency.exponentialRampToValueAtTime(18000, at(T_RESTART + 0.15));
  // street ambience + birds
  { const n = src(brown, true), lp = biq('lowpass', 500), g = gain(0.06); n.connect(lp); lp.connect(g); g.connect(world); n.start(at(0)); n.stop(at(T_FLASH)); }
  for (let i = 0; i < 7; i++) { const tt = at(0.5 + i * 0.9 + r() * 0.3); const o = ac.createOscillator(), g = gain(0.0001); o.type = 'triangle'; o.frequency.setValueAtTime(2600, tt); o.frequency.exponentialRampToValueAtTime(1900, tt + 0.12); env(g, tt, 0.03, 0.01, 0.12); o.connect(g); g.connect(world); o.start(tt); o.stop(tt + 0.2); }
  for (let i = 0; i < 6; i++) { const tt = at(st('after') + 0.8 + i * 0.6 + r() * 0.2); const o = ac.createOscillator(), g = gain(0.0001); o.type = 'triangle'; o.frequency.setValueAtTime(2800, tt); o.frequency.exponentialRampToValueAtTime(2000, tt + 0.12); env(g, tt, 0.03, 0.01, 0.12); o.connect(g); g.connect(comp); o.start(tt); o.stop(tt + 0.2); }
  // countdown
  for (let k = 0; k < 3; k++) tone(at(st('count') + k * 1.05), k === 2 ? 1320 : 880, 0.18, 0.12, 'square');
  // THE STOP: huge braking crunch
  thump(at(T_STOP), 1.0, 70, 25, 0.9); noiseShot(at(T_STOP), 0.9, 'lowpass', 1800, 0.7, 0.6, 0.005);
  { const fl = noiseShot(at(T_STOP), 1.2, 'bandpass', 2500, 3, 0.25, 0.01); fl.frequency.exponentialRampToValueAtTime(200, at(T_STOP + 1.2)); }
  // slow-mo pad + heartbeat
  { const g = gain(0); for (const f of [110, 130.8, 164.8, 196]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; const lp = biq('lowpass', 500); o.connect(lp); lp.connect(g); o.start(at(T_STOP)); o.stop(at(T_RESTART + 0.1)); }
    g.connect(comp); g.gain.setTargetAtTime(0.025, at(T_STOP + 0.3), 0.8); g.gain.setTargetAtTime(0, at(T_RESTART), 0.05); }
  for (let tt = T_STOP + 0.6; tt < T_RESTART; tt += 1.1) { thump(at(tt), 0.35, 70, 40, 0.18); thump(at(tt + 0.22), 0.25, 70, 40, 0.16); }
  // flying whoosh (you)
  { const fl = noiseShot(at(st('you') + 0.2), 4.2, 'bandpass', 300, 0.8, 0.22, 1.0); fl.frequency.exponentialRampToValueAtTime(1200, at(st('you') + 4)); }
  // wind roar
  { const n = src(white, true), bp = biq('bandpass', 500, 0.5), g = gain(0); n.connect(bp); bp.connect(g); g.connect(comp);
    g.gain.setTargetAtTime(0.35, at(st('wind') + 0.1), 0.4); g.gain.setTargetAtTime(0, at(st('boom')), 0.08); n.start(at(st('wind'))); n.stop(at(st('boom') + 0.3)); }
  for (let i = 0; i < 5; i++) noiseShot(at(st('wind') + 0.5 + i * 0.75), 0.3, 'bandpass', 1500 + i * 300, 2, 0.08, 0.05);
  // sonic boom: N-wave double crack
  { const b = st('boom') + 1.2; thump(at(b), 1.0, 90, 30, 0.6); noiseShot(at(b), 0.25, 'lowpass', 3000, 0.7, 0.8, 0.002); thump(at(b + 0.14), 0.9, 90, 30, 0.6); noiseShot(at(b + 0.14), 0.25, 'lowpass', 3000, 0.7, 0.7, 0.002); }
  // oceans: big swell + crashes
  { const n = src(brown, true), lp = biq('lowpass', 700), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.9, at(st('ocean')), 0.4); g.gain.setTargetAtTime(0, at(st('stuff') - 0.1), 0.1); n.start(at(st('ocean'))); n.stop(at(st('stuff') + 0.3)); }
  for (let i = 0; i < 4; i++) noiseShot(at(st('ocean') + 0.8 + i * 0.9), 0.7, 'lowpass', 1200, 0.7, 0.3, 0.05);
  // stuff: clatter + car alarm
  for (let i = 0; i < 8; i++) thump(at(st('stuff') + 0.3 + i * 0.45 + r() * 0.2), 0.3, 200, 80, 0.12);
  for (let i = 0; i < 10; i++) tone(at(st('stuff') + 1.0 + i * 0.3), i % 2 ? 900 : 700, 0.28, 0.05, 'square');
  { const b = st('stuff') + 2.0; for (const o of [0, 0.18]) { tone(at(b + o), 520, 0.1, 0.12, 'sawtooth', 380); } } // dog bark
  // buildings: creaks + rumble
  for (let i = 0; i < 5; i++) { tone(at(st('buildings') + 0.4 + i * 0.8), 120 + i * 15, 0.6, 0.06, 'sawtooth', 80); }
  { const n = src(brown, true), lp = biq('lowpass', 90), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.7, at(st('buildings')), 0.3); g.gain.setTargetAtTime(0, at(st('plane')), 0.2); n.start(at(st('buildings'))); n.stop(at(st('plane') + 0.5)); }
  // plane: calm hum + seatbelt ding
  { const fl = noiseShot(at(st('plane') + 0.3), 3.6, 'bandpass', 250, 0.8, 0.18, 1.0); }
  for (const [o, f] of [[2.0, 988], [2.25, 784]]) tone(at(st('plane') + o), f, 0.9, 0.12, 'sine');
  // ISS beeps
  for (let i = 0; i < 4; i++) tone(at(st('iss') + 0.6 + i * 0.7), 1760, 0.08, 0.06, 'sine');
  // RESTART: second hit
  thump(at(T_RESTART), 1.0, 80, 25, 0.8); noiseShot(at(T_RESTART), 0.8, 'lowpass', 2200, 0.7, 0.6, 0.005);
  for (let i = 0; i < 9; i++) thump(at(T_RESTART + 0.15 + i * 0.12 + r() * 0.1), 0.35, 180, 70, 0.15);
  // clock: ticks + leap ding
  for (let i = 0; i < 4; i++) tone(at(st('clock') + i * 0.9), i === 2 ? 1500 : 2200, 0.05, 0.12, 'square');
  tone(at(st('clock') + 1.8), 1046, 1.2, 0.15); tone(at(st('clock') + 1.8), 1568, 1.2, 0.08);
  // shouts
  for (const sh of SHOUTS) { if (!buf) break; const s = src(buf); s.playbackRate.value = sh.rate; const g = gain(sh.key === 'after' ? 1.3 : 0.9); s.connect(g); g.connect(comp); s.start(at(sh.t)); s.stop(at(sh.end)); }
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
    rec.onstop = () => { const name = `earth_stops_spinning.${mime.includes('mp4') ? 'mp4' : 'webm'}`; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(chunks, { type: mime })); a.download = name; a.click(); statusEl.textContent = `saved ${name}`; };
    rec.start(250);
  }
  mode = record ? 'rec' : 'play';
}
function finish() { if (rec && rec.state !== 'inactive') rec.stop(); rec = null; mode = null; ac.close(); ac = null; playBtn.disabled = recBtn.disabled = false; }
playBtn.onclick = () => start(false); recBtn.onclick = () => start(true);
function frame(t) {
  if (stageAt(t).scene === 'globe' && t < T_FLASH) { updateGlobe(t); renderer.render(globe, camG); }
  else { updateStreet(t); renderer.render(street, camT); }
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
