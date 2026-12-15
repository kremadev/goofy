import * as THREE from 'three';

/* ============================================================
   What if you were the size of an ant?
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
  ['normal', 'A normal day', 'Size: normal', 'Just chilling in the park\nwith your friend.', 4.0, 'park'],
  ['count', 'You shrink in...', '3... 2... 1...', '', 3.3, 'park'],
  ['shrink', '1 second later', '5 mm tall', "You're the size of an ant.\n350× smaller.", 4.4, 'park'],
  ['shoe', 'Someone left a sneaker', '40 m tall', "That's a 13-story building\nmade of shoe.", 4.4, 'tiny'],
  ['grass', 'The lawn', 'Jungle', 'Every blade of grass is\n20× taller than you.', 4.2, 'tiny'],
  ['strong', 'Lift something', 'Grain of rice', "Small = strong for your size.\nThat's 14× your body weight.", 4.6, 'tiny'],
  ['ant', 'An ant shows up', 'Same size', 'Ants carry up to 50× their weight.\nIt is stronger than you.', 4.4, 'tiny'],
  ['voice', 'Yell for help', '*squeak*', 'Tiny vocal cords = tiny voice.\nNobody can hear you.', 4.2, 'tiny'],
  ['fall', 'Jump off a bench', 'Totally fine', 'At your size air resistance wins.\nYou float down and walk away.', 4.6, 'tiny'],
  ['drop', 'A drop of water', 'Trapped', 'Surface tension is super strong\nat your size. Water grabs you.', 4.6, 'tiny'],
  ['rain', 'It starts raining', 'Incoming', 'Each raindrop weighs 2× you\nand hits at 23 km/h.', 4.4, 'tiny'],
  ['pigeon', 'A pigeon lands', 'Run', 'To a pigeon, you two look\nlike a snack.', 4.6, 'tiny'],
  ['end', 'Your friend', 'Gone', "He's a pigeon's problem now.\nYou're on your own.", 4.4, 'tiny'],
];
const STAGES = [];
{ let s = 0; for (const [key, top, big, label, d, sc] of DEFS) { STAGES.push({ key, top, big, label, start: s, dur: d, scene: sc }); s += d; } }
const stage = k => STAGES.find(x => x.key === k);
const st = k => stage(k).start;
function stageIndex(t) { let i = 0; for (let k = 0; k < STAGES.length; k++) if (t >= STAGES[k].start) i = k; return i; }
const stageAt = t => STAGES[stageIndex(t)];
const T_SHRINK = st('shrink') + 0.15;
const T_FLASH = st('end') + stage('end').dur;
const T_MORAL = T_FLASH + 0.45;
const DUR = T_MORAL + 4.4;
const CUTS = ['shoe', 'strong', 'voice', 'fall', 'drop', 'rain', 'pigeon'];

/* ---------- the shout clip ---------- */
const SHOUT_B64 = "__SHOUT_B64__";
let SHOUT_BUF = null, SHOUT_ENV = null, SHOUT_DUR = 1.33;
const SHOUTS = [
  ['shrink', 2.9, 1], ['shoe', 1.8, 1], ['ant', 2.6, 1], ['voice', 1.0, 2.6], ['fall', 0.7, 0.5], ['drop', 2.0, 1], ['rain', 2.8, 1], ['pigeon', 2.9, 1], ['end', 1.3, 1],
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
  return { g, hipL, hipR, shL, shR, head, mouth, body };
}
function resetPose(p) { for (const k of ['hipL', 'hipR', 'shL', 'shR', 'head']) p[k].rotation.set(0, 0, 0); p.g.rotation.set(0, 0, 0); }
function walkPose(p, t, amt = 1) { const ph = t * 7; p.hipL.rotation.x = 0.5 * Math.sin(ph) * amt; p.hipR.rotation.x = -0.5 * Math.sin(ph) * amt; p.shL.rotation.x = -0.4 * Math.sin(ph) * amt; p.shR.rotation.x = 0.4 * Math.sin(ph) * amt; }
function makeTree() {
  const g = new THREE.Group();
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 1.6, 6).translate(0, 0.8, 0), M(0x7a5230)); tr.castShadow = true; g.add(tr);
  const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3, 0).translate(0, 2.4, 0), M(0x4caf50)); lf.castShadow = true; g.add(lf);
  return g;
}
// one blade of grass, 1 unit tall, bent a bit
const bladeGeo = (() => {
  const g = new THREE.BufferGeometry();
  const v = [], idx = [], N = 5;
  for (let i = 0; i <= N; i++) { const y = i / N, w = 0.5 * (1 - y) + 0.02, bend = 0.25 * y * y; v.push(-w, y, bend, w, y, bend); }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
})();
const bladeMat = new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide });
function grassField(n, place, seed) {
  const r = rng(seed), im = new THREE.InstancedMesh(bladeGeo, bladeMat, n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const [x, z, h, w] = place(r);
    e.set((r() - 0.5) * 0.3, r() * Math.PI * 2, (r() - 0.5) * 0.3); q.setFromEuler(e);
    m.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(w, h, w)); im.setMatrixAt(i, m);
    im.setColorAt(i, c.setHSL(0.26 + r() * 0.07, 0.55, 0.32 + r() * 0.16));
  }
  im.castShadow = true; im.receiveShadow = true; return im;
}
const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();

/* =====================  park (meters)  ===================== */
const park = new THREE.Scene();
park.background = new THREE.Color(0x8ecbff); park.fog = new THREE.Fog(0x8ecbff, 40, 200);
const camP = new THREE.PerspectiveCamera(50, W / H, 0.0004, 1000);
park.add(new THREE.HemisphereLight(0xdff0ff, 0x5a7a4a, 1.15));
const sunP = new THREE.DirectionalLight(0xfff2dd, 2.2); sunP.position.set(6, 14, 8); sunP.castShadow = true;
sunP.shadow.mapSize.set(2048, 2048); Object.assign(sunP.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 }); park.add(sunP);
{
  const g = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), M(0x6fb85e)); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; park.add(g);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(400, 2.2), M(0xd8c9a3)); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.003, -2.6); path.receiveShadow = true; park.add(path);
  const r = rng(12);
  for (let i = 0; i < 16; i++) { const tr = makeTree(); tr.position.set(-30 + i * 4.3 + r() * 2, 0, -7 - r() * 8); tr.scale.setScalar(1 + r() * 0.6); park.add(tr); }
  const bench = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.5), M(0x9c6644)); seat.position.y = 0.45; bench.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 0.06), M(0x9c6644)); back.position.set(0, 0.75, -0.22); bench.add(back);
  for (const sx of [-0.8, 0.8]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.45), M(0x2d3142)); lg.position.set(sx, 0.22, 0); bench.add(lg); }
  bench.children.forEach(m => m.castShadow = true); bench.position.set(2.6, 0, -1.2); park.add(bench);
  // dense grass right around your feet (so you can see it grow when you shrink)
  park.add(grassField(5000, rr => { const a = rr() * Math.PI * 2, d = Math.sqrt(rr()) * 0.5; return [Math.cos(a) * d, Math.sin(a) * d, 0.05 + rr() * 0.07, 0.0035 + rr() * 0.003]; }, 3));
  park.add(grassField(2500, rr => { const a = rr() * Math.PI * 2, d = 0.5 + rr() * 3; return [Math.cos(a) * d, Math.sin(a) * d, 0.05 + rr() * 0.07, 0.005]; }, 4));
}
const heroP = makePerson(0xff6b2c, 0x1d3557, 0xf1c27d); park.add(heroP.g);
const friendP = makePerson(0x4ea8de, 0x333333, 0x8d5524); friendP.g.position.set(1.0, 0, -0.4); friendP.g.rotation.y = -0.7; park.add(friendP.g);
const sparkles = Array.from({ length: 30 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xfff1a8, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); park.add(s); return s; });

/* =====================  tiny world (units = your height is 1.8)  ===================== */
const tiny = new THREE.Scene();
const TSKY = new THREE.Color(0xa8d8ff), RAINSKY = new THREE.Color(0x8a9bb0);
tiny.background = TSKY.clone(); tiny.fog = new THREE.Fog(TSKY.clone(), 150, 900);
const camT = new THREE.PerspectiveCamera(50, W / H, 0.05, 6000);
const hemiT = new THREE.HemisphereLight(0xe6f4ff, 0x6a5a3a, 1.1); tiny.add(hemiT);
const sunT = new THREE.DirectionalLight(0xfff2dd, 2.3); sunT.castShadow = true;
sunT.shadow.mapSize.set(2048, 2048); Object.assign(sunT.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 400 }); tiny.add(sunT, sunT.target);
{
  const dc = document.createElement('canvas'); dc.width = dc.height = 256; const x = dc.getContext('2d'), r = rng(8);
  x.fillStyle = '#7d6a48'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) { x.fillStyle = `hsl(${30 + r() * 15},${25 + r() * 20}%,${30 + r() * 25}%)`; x.beginPath(); x.arc(r() * 256, r() * 256, 1 + r() * 4, 0, 7); x.fill(); }
  const dt = new THREE.CanvasTexture(dc); dt.colorSpace = THREE.SRGBColorSpace; dt.wrapS = dt.wrapT = THREE.RepeatWrapping; dt.repeat.set(120, 80);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(1200, 800), new THREE.MeshStandardMaterial({ map: dt, roughness: 1 })); g.rotation.x = -Math.PI / 2; g.position.x = 100; g.receiveShadow = true; tiny.add(g);
  // grass jungle: thick on both sides of the dirt path, a few stragglers on it
  tiny.add(grassField(3200, rr => { let z = (rr() - 0.5) * 140; if (Math.abs(z) < 6) z += Math.sign(z || 1) * 6; const x2 = -70 + rr() * 260; return [x2, z - 8, 18 + rr() * 30, 1.6 + rr() * 1.6]; }, 21));
  tiny.add(grassField(60, rr => [-40 + rr() * 200, (rr() - 0.5) * 9, 10 + rr() * 22, 1.2 + rr()], 22));
  // big "grass" region near the grass stage so the jungle hugs the path
  tiny.add(grassField(240, rr => [4 + rr() * 22, (rr() < 0.5 ? -1 : 1) * (2.6 + rr() * 6), 20 + rr() * 26, 1.4 + rr() * 1.5], 23));
  // pebbles (sand grains)
  const pg = new THREE.IcosahedronGeometry(1, 0), pm = new THREE.InstancedMesh(pg, M(0x9e9a92), 260), mm = new THREE.Matrix4(), qq = new THREE.Quaternion(), r2 = rng(5);
  for (let i = 0; i < 260; i++) { const s = 0.3 + r2() * r2() * 2.5; qq.setFromEuler(new THREE.Euler(r2() * 3, r2() * 3, r2() * 3)); mm.compose(new THREE.Vector3(-60 + r2() * 220, s * 0.4, (r2() - 0.5) * 50), qq, new THREE.Vector3(s, s * 0.7, s)); pm.setMatrixAt(i, mm); }
  pm.castShadow = pm.receiveShadow = true; tiny.add(pm);
}
// the giant sneaker (30 cm long, 12 cm tall in real life = 105 × 42 units)
{
  const sh = new THREE.Group(); sh.position.set(-12, 0, -52); sh.rotation.y = 0.25; tiny.add(sh);
  const add = (geo, c, x, y, z) => { const m = new THREE.Mesh(geo, M(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; sh.add(m); return m; };
  add(new THREE.BoxGeometry(105, 8, 40), 0xf4f4f4, 0, 4, 0);
  add(new THREE.BoxGeometry(95, 26, 36), 0x2b2d42, -3, 21, 0);
  add(new THREE.BoxGeometry(40, 14, 34), 0x2b2d42, 38, 13, 0);
  add(new THREE.BoxGeometry(30, 10, 37), 0xff6b2c, -10, 16, 0);
  add(new THREE.BoxGeometry(28, 10, 30), 0x1b1b1b, -30, 38, 0);
  for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(2, 2, 30), 0xffffff, -2 + i * 7, 34.5 - i * 1.6, 0).rotation.z = 0.2;
}
// rice grain
const rice = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshStandardMaterial({ color: 0xfaf6ea, roughness: 0.5 }));
rice.scale.set(1.3, 0.48, 0.48); rice.castShadow = true; tiny.add(rice);
// the ant
function makeAnt() {
  const g = new THREE.Group(), C = new THREE.MeshStandardMaterial({ color: 0x3a1f12, roughness: 0.35, metalness: 0.1 });
  const seg = (r, x, y, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), C); m.position.set(x, y, 0); m.scale.set(sx, sy, sz); m.castShadow = true; g.add(m); return m; };
  const head = seg(0.36, -0.95, 0.75, 1.1, 0.95, 1); seg(0.3, -0.35, 0.68, 1.6, 0.8, 0.85); seg(0.55, 0.65, 0.78, 1.35, 0.95, 1);
  const legs = [];
  for (const sx of [-0.55, -0.3, -0.05]) for (const s of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(sx, 0.65, 0.15 * s); g.add(p);
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.9, 5).translate(0, -0.45, 0), C); a.rotation.x = -s * 0.9; p.add(a); legs.push({ p, s });
  }
  for (const s of [-1, 1]) { const an = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.8, 4).translate(0, 0.4, 0), C); an.position.set(-1.1, 0.95, 0.12 * s); an.rotation.set(s * 0.4, 0, 0.9); g.add(an); }
  for (const s of [-1, 1]) { const mdb = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.35, 5).rotateZ(Math.PI / 2), C); mdb.position.set(-1.33, 0.62, 0.09 * s); g.add(mdb); }
  const eyeM = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.1 });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), eyeM); e.position.set(-1.05, 0.85, 0.27 * s); g.add(e); }
  return { g, legs, head };
}
const ant = makeAnt(); tiny.add(ant.g);
// the bench (45 cm tall in real life = 157 units)
{
  const B = M(0x9c6644), L = M(0x2d3142);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(160, 8, 60), B); seat.position.set(140, 157, 0); seat.castShadow = seat.receiveShadow = true; tiny.add(seat);
  for (const [x, z] of [[66, -26], [66, 26]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(8, 157, 8), L); l.position.set(x, 78.5, z); l.castShadow = true; tiny.add(l); }
}
// water drop
const drop = new THREE.Mesh(new THREE.SphereGeometry(1.5, 32, 20), new THREE.MeshStandardMaterial({ color: 0x9fd8ff, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.55, depthWrite: false }));
drop.position.set(78, 1.15, 0.4); drop.scale.set(1, 0.78, 1); tiny.add(drop);
const dropHi = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })); dropHi.position.set(77.4, 2.0, 1.4); dropHi.scale.set(1, 0.6, 0.4); tiny.add(dropHi);
// raindrops (2 mm = 0.7 units), shown in slow motion
const RAIN = [];
{
  const r = rng(61), geo = new THREE.SphereGeometry(0.4, 12, 8), mat = new THREE.MeshStandardMaterial({ color: 0xb8e2ff, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.7 });
  const ringM = () => new THREE.MeshBasicMaterial({ color: 0xdff3ff, transparent: true, opacity: 0, depthWrite: false });
  const add = (x, z, tl) => { const d = new THREE.Mesh(geo, mat); d.scale.set(1, 1.25, 1); tiny.add(d); const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 6, 30), ringM()); ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.1, z); tiny.add(ring); RAIN.push({ d, ring, x, z, tl }); };
  for (let i = 0; i < 26; i++) add(84 + r() * 18, -10 + r() * 14, st('rain') + 0.3 + r() * 4.0);
  add(97.6, -0.6, st('rain') + 2.5);   // the one that gets you
}
// the pigeon (30 cm tall = 105 units)
function makePigeon() {
  const g = new THREE.Group(), body = new THREE.MeshStandardMaterial({ color: 0x8d99ae, roughness: 0.75, flatShading: true });
  const dark = M(0x5c677d), pink = M(0xd98c8c);
  const b = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), body); b.scale.set(36, 26, 22); b.position.y = 52; b.castShadow = true; g.add(b);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(30, 4, 18), dark); tail.position.set(38, 46, 0); tail.rotation.z = 0.35; tail.castShadow = true; g.add(tail);
  const wings = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(4, 62, 18 * s); g.add(p); const w = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), dark); w.scale.set(30, 8, 14); w.position.set(6, 0, 10 * s); w.castShadow = true; p.add(w); return { p, s }; });
  const legs = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(0, 30, 8 * s); g.add(p); const l = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.2, 30, 6).translate(0, -15, 0), pink); l.castShadow = true; p.add(l); for (const a of [-0.5, 0, 0.5]) { const toe = new THREE.Mesh(new THREE.BoxGeometry(12, 1.6, 1.6).translate(-6, 0, 0), pink); toe.position.y = -29.5; toe.rotation.y = a; p.add(toe); } return p; });
  const head = new THREE.Group(); g.add(head);
  const hm = new THREE.Mesh(new THREE.SphereGeometry(11, 14, 10), body); hm.castShadow = true; head.add(hm);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(10, 3.2, 8, 20), new THREE.MeshStandardMaterial({ color: 0x5aa37a, roughness: 0.3, metalness: 0.5 })); ring.rotation.y = Math.PI / 2; ring.position.x = 5; head.add(ring);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(2.6, 10, 8).rotateZ(Math.PI / 2), M(0x3d3d3d)); beak.position.x = -14; head.add(beak);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(2.2, 8, 6), M(0xff8c1a)); e.position.set(-5, 3, 8.5 * s); head.add(e); const p2 = new THREE.Mesh(new THREE.SphereGeometry(1.1, 6, 4), M(0x111111)); p2.position.set(-6, 3, 9.6 * s); head.add(p2); }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(8, 11, 1, 10), body); neck.castShadow = true; g.add(neck);
  return { g, wings, legs, head, neck };
}
const pigeon = makePigeon(); tiny.add(pigeon.g);
const NECK_BASE = new THREE.Vector3(-22, 66, 0);
const hero = makePerson(0xff6b2c, 0x1d3557, 0xf1c27d); tiny.add(hero.g);
const friend = makePerson(0x4ea8de, 0x333333, 0x8d5524); tiny.add(friend.g);

/* =====================  per-frame  ===================== */
const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
function updatePark(t) {
  const s = stageAt(t), env = shoutEnv(t);
  const k = smooth((t - T_SHRINK) / 2.4), sc = Math.exp(Math.log(1 / 350) * k);
  resetPose(heroP); resetPose(friendP);
  heroP.g.scale.setScalar(sc); friendP.g.scale.setScalar(sc);
  heroP.g.rotation.y = 0.35;
  heroP.mouth.scale.set(1 + 1.2 * env, 0.3 + 2.0 * env, 0.45); heroP.head.rotation.x = -0.1 - 0.25 * env;
  if (s.key === 'normal') { heroP.shR.rotation.x = -0.4; friendP.shL.rotation.z = -0.3; }
  if (s.key === 'count') { const n = smooth((t - s.start) / 0.6); heroP.shL.rotation.z = -0.6 * n; heroP.shR.rotation.z = 0.6 * n; heroP.head.rotation.x = 0.3 * n; }
  if (t > T_SHRINK) { heroP.shL.rotation.z = -1.2 - 0.3 * Math.sin(t * 9); heroP.shR.rotation.z = 1.2 + 0.3 * Math.sin(t * 9); friendP.shL.rotation.z = -1.0; friendP.shR.rotation.z = 1.0; }
  // sparkles around you while shrinking
  sparkles.forEach((sp, i) => { const a = i * 2.39 + t * 3, rr = 0.6 * sc + 0.02, on = t > T_SHRINK && t < T_SHRINK + 2.8; sp.visible = on; sp.position.set(Math.cos(a) * rr, (0.2 + (i % 6) * 0.3) * sc, Math.sin(a) * rr); sp.scale.setScalar(0.18 * sc + 0.0003); });
  // camera shrinks with you
  const cs = Math.max(sc, 1 / 350);
  const p0 = s.key === 'normal' ? [-1.2, 1.6, 4.6] : [-1.0, 1.5, 3.9];
  camP.position.set(p0[0] * cs, 0.9 * cs + (p0[1] - 0.9) * cs, p0[2] * cs);
  camP.lookAt(0.35 * cs, 0.9 * cs, 0);
}
function heroState(t) {
  const s = stageAt(t), ls = t - s.start;
  switch (s.key) {
    case 'shoe': return { x: -16 + 1.1 * ls, z: 1, walk: 1 };
    case 'grass': return { x: 9 + 1.1 * ls, z: 0, walk: 1 };
    case 'strong': case 'ant': case 'voice': return { x: 28, z: 0, walk: 0 };
    case 'fall': return { x: 63, z: 0, walk: 0 };
    case 'drop': return { x: 74 + 2.1 * smooth(ls / 1.3), z: 0.4, walk: ls < 1.3 ? 1 : 0 };
    case 'rain': return { x: 96, z: 0.5, walk: 0 };
    default: return { x: 106, z: 1.0, walk: 0 };
  }
}
let pigeonBeak = new THREE.Vector3();
function updateTiny(t) {
  const s = stageAt(t), ls = t - s.start, env = shoutEnv(t), key = s.key;
  // ---- hero ----
  resetPose(hero); resetPose(friend);
  const hs = heroState(t);
  hero.g.position.set(hs.x, 0, hs.z); hero.g.rotation.y = Math.PI / 2 - 0.5;
  if (hs.walk) { walkPose(hero, t); hero.g.rotation.y = Math.PI / 2 - 0.2; }
  hero.head.rotation.x = -0.1 - 0.25 * env;
  hero.mouth.scale.set(1 + 1.2 * env, 0.3 + 2.0 * env, 0.45);
  if (key === 'shoe' || key === 'grass') hero.head.rotation.x = -0.6 - 0.2 * env;
  // rice
  rice.visible = key === 'strong' || key === 'ant';
  rice.position.set(30.2, 0.45, 0.4); rice.rotation.set(0, 0.3, 0);
  if (key === 'strong') {
    const lift = smooth((ls - 1.0) / 0.8);
    hero.g.rotation.y = Math.PI / 2 - 0.9;
    hero.shL.rotation.x = -lerp(1.2, 3.0, lift); hero.shR.rotation.x = -lerp(1.2, 3.0, lift); hero.shL.rotation.z = 0.15; hero.shR.rotation.z = -0.15;
    hero.hipL.rotation.x = -0.3 * (1 - lift); hero.hipR.rotation.x = -0.3 * (1 - lift);
    hero.g.position.x = 29.3;
    hero.g.updateMatrixWorld(true);
    rice.position.set(lerp(30.2, 29.3, smooth((ls - 0.6) / 0.4)), lerp(0.45, 2.75, lift), lerp(0.4, 0, smooth((ls - 0.6) / 0.4)));
    rice.rotation.set(0, lerp(0.3, 0, lift), 0.05 * Math.sin(t * 5) * lift);
  }
  // ant
  ant.g.visible = key === 'ant';
  if (key === 'ant') {
    hero.g.position.x = 29.3; hero.g.rotation.y = Math.PI / 2 - 0.9;
    const arrive = smooth(ls / 1.6), grab = smooth((ls - 2.0) / 0.4), leave = smooth((ls - 2.6) / 1.6);
    let ax = lerp(46, 30.9, arrive), heading = 0;
    if (ls > 2.6) { heading = Math.PI * smooth((ls - 2.6) / 0.5); ax = 30.9 + 10 * smooth((ls - 3.0) / 1.4); }
    ant.g.position.set(ax, 0, 0.1); ant.g.rotation.y = heading;
    const walking = ls < 1.6 || ls > 2.6;
    ant.legs.forEach((l, i) => { l.p.rotation.z = walking ? 0.5 * Math.sin(t * 16 + i * 2.1) : 0.1 * Math.sin(t * 30 + i); });
    ant.g.updateMatrixWorld(true);
    // rice: over your head, then the ant takes it
    const holdArms = 1 - grab;
    hero.shL.rotation.x = -lerp(0.3, 3.0, holdArms); hero.shR.rotation.x = -lerp(0.3, 3.0, holdArms);
    if (ls > 2.4) { hero.shL.rotation.x = -1.6 + 0.4 * Math.sin(t * 10); hero.shR.rotation.x = -1.4 + 0.4 * Math.sin(t * 10 + 1); }
    const inMouth = ant.g.localToWorld(tmp.set(-1.9, 1.0, 0));
    rice.position.set(lerp(29.3, inMouth.x, grab), lerp(2.75, inMouth.y, grab), lerp(0, inMouth.z, grab));
    rice.rotation.set(0, heading + Math.PI / 2 * grab, 0);
  }
  if (key === 'voice') {
    hero.g.rotation.y = Math.PI / 2 - 1.1;
    const y = smooth((ls - 0.6) / 0.3);
    hero.shL.rotation.z = -1.9 * y; hero.shR.rotation.z = 1.9 * y; hero.head.rotation.x = -0.4 * y - 0.25 * env;
  }
  // fall from the bench: drifts down like a dust bunny
  if (key === 'fall') {
    const k = clamp((ls - 0.6) / 3.0), y = 161 * (1 - (k < 0.9 ? k / 0.97 : lerp(0.928, 1, (k - 0.9) / 0.1)));
    const land = ls > 3.6;
    hero.g.position.set(63 - 3.5 * k, Math.max(0, ls < 0.6 ? 161 : y), 0.5 * Math.sin(k * 6));
    hero.g.rotation.y = Math.PI / 2 - 1.1 + (land ? 0 : 0.5 * Math.sin(t * 1.5));
    if (!land && ls > 0.5) { hero.shL.rotation.z = -1.5 + 0.3 * Math.sin(t * 6); hero.shR.rotation.z = 1.5 - 0.3 * Math.sin(t * 6); hero.hipL.rotation.z = -0.3; hero.hipR.rotation.z = 0.3; }
    if (land) { const th = smooth((ls - 3.8) / 0.3); hero.shR.rotation.x = -1.6 * th; hero.shR.rotation.z = 0.3 * th; }
  }
  // the water drop grabs you
  drop.visible = dropHi.visible = key === 'drop';
  if (key === 'drop') {
    const stuck = ls > 1.3;
    const wob = stuck ? Math.sin(t * 9) : 0;
    drop.scale.set(1 + 0.06 * wob, 0.78 - 0.05 * wob, 1 + 0.04 * Math.sin(t * 7));
    if (stuck) { hero.g.rotation.y = Math.PI / 2 - 0.2 + 0.25 * Math.sin(t * 5); hero.shR.rotation.x = -1.4; hero.shL.rotation.x = 0.5 + 0.5 * Math.sin(t * 12); hero.shL.rotation.z = -0.8; hero.hipL.rotation.x = 0.4 * Math.sin(t * 9); hero.g.rotation.z = 0.1 * Math.sin(t * 6); }
  }
  // rain
  const rainOn = key === 'rain';
  tiny.background.copy(TSKY).lerp(RAINSKY, rainOn ? smooth(ls / 0.8) : key === 'pigeon' || key === 'end' ? 0.35 : 0);
  tiny.fog.color.copy(tiny.background);
  RAIN.forEach((r, i) => {
    const dt = r.tl - t, vis = rainOn && dt > 0 && dt < 3;
    r.d.visible = vis; r.d.position.set(r.x, 0.4 + dt * 28, r.z);
    const a = t - r.tl; r.ring.material.opacity = rainOn && a > 0 && a < 0.8 ? 0.8 * (1 - a / 0.8) : 0; r.ring.scale.setScalar(0.3 + a * (i === RAIN.length - 1 ? 7 : 4));
  });
  if (rainOn) {
    const hit = t - RAIN[RAIN.length - 1].tl;
    hero.head.rotation.x = -0.6; hero.shL.rotation.z = -0.5; hero.shR.rotation.z = 0.5;
    if (hit > 0) { const k = smooth(hit / 0.35); hero.g.position.x = 96 - 1.8 * k; hero.g.position.y = 0.6 * Math.sin(Math.PI * clamp(hit / 0.35)); hero.g.rotation.order = 'YXZ'; hero.g.rotation.x = -1.45 * k; hero.g.position.y += 0.25 * k; hero.shL.rotation.z = -1.4; hero.shR.rotation.z = 1.4; }
  }
  // friend tags along
  const fOn = !['voice', 'fall', 'drop'].includes(key) && !(key === 'end');
  friend.g.visible = fOn || key === 'end';
  const fx = { shoe: hs.x + 2.0, grass: hs.x + 2.3, strong: 26.2, ant: 26.2, rain: 99, pigeon: 109 }[key] ?? hs.x + 2;
  friend.g.position.set(fx, 0, key === 'shoe' ? 2.4 : 1.6); friend.g.rotation.y = -Math.PI / 2 + 0.6;
  if (key === 'shoe' || key === 'grass') { walkPose(friend, t + 0.3); friend.g.rotation.y = Math.PI / 2 - 0.2; friend.head.rotation.x = -0.5; }
  if (key === 'strong' || key === 'ant') { friend.g.rotation.y = 0.9; friend.shL.rotation.z = key === 'ant' && ls > 2.4 ? -1.2 : -0.2; friend.shR.rotation.z = key === 'ant' && ls > 2.4 ? 1.2 : 0.2; }
  if (key === 'rain') { friend.shL.rotation.x = -2.6; friend.shR.rotation.x = -2.6; friend.g.rotation.y = -0.4; }
  // pigeon
  const pOn = key === 'pigeon' || key === 'end';
  pigeon.g.visible = pOn;
  if (pOn) {
    const lp = key === 'pigeon' ? ls : stage('pigeon').dur + ls;
    const walkIn = smooth(lp / 1.6), fly = smooth((lp - 3.8) / 2.5);
    pigeon.g.position.set(lerp(190, 136, walkIn) + 200 * fly * fly, 2.5 * Math.abs(Math.sin(lp * 6)) * (lp < 1.6 ? 1 : 0) + 260 * fly * fly, -14 - 120 * fly * fly);
    pigeon.g.rotation.set(0, 0.15, 0);
    pigeon.legs.forEach((l, i) => { l.rotation.z = lp < 1.6 ? 0.35 * Math.sin(lp * 9 + i * Math.PI) : fly * 0.9; });
    pigeon.wings.forEach(w => { w.p.rotation.x = -w.s * (lp > 3.6 ? 0.2 + 0.9 * Math.abs(Math.sin(lp * 8)) : 0.05); });
    // head: rest -> peck at your friend -> back up
    const peck = smooth((lp - 1.9) / 0.6) * (1 - smooth((lp - 2.9) / 0.6));
    pigeon.g.updateMatrixWorld(true);
    const rest = pigeon.g.localToWorld(tmp.set(-36, 92, 0));
    const tgt = tmp2.set(109 + 14, 4, 1.6);
    const hp = rest.clone().lerp(tgt, peck);
    pigeon.head.position.copy(pigeon.g.worldToLocal(hp.clone()));
    pigeon.head.rotation.set(0, 0, -0.9 * peck);
    const nb = NECK_BASE, hd = pigeon.head.position, mid = nb.clone().add(hd).multiplyScalar(0.5);
    pigeon.neck.position.copy(mid); pigeon.neck.scale.set(1, nb.distanceTo(hd), 1);
    pigeon.neck.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), hd.clone().sub(nb).normalize());
    pigeon.g.updateMatrixWorld(true);
    pigeonBeak = pigeon.head.localToWorld(new THREE.Vector3(-18, -2, 0));
    if (lp > 2.45) { friend.g.position.copy(pigeonBeak).add(new THREE.Vector3(0, -2.2, 0)); friend.g.rotation.set(0, 0.8, 0.25 * Math.sin(t * 4)); friend.shL.rotation.z = -2.4 + 0.4 * Math.sin(t * 9); friend.shR.rotation.z = 2.4 - 0.4 * Math.sin(t * 9); friend.hipL.rotation.x = 0.5 * Math.sin(t * 8); friend.hipR.rotation.x = -0.5 * Math.sin(t * 8); }
    hero.g.rotation.y = 1.9; hero.head.rotation.x = -0.5 - 0.25 * env;
    if (lp > 2.4) { hero.shL.rotation.x = -2.6; hero.shR.rotation.x = -2.6 + 0.4 * Math.sin(t * 10); }
  }
  // ---- camera ----
  const hx = hero.g.position.x, hy = hero.g.position.y;
  let pos, look;
  switch (key) {
    case 'shoe': pos = [hx + 5, 1.0, 9]; look = [hx - 6, 16, -40]; break;
    case 'grass': pos = [hx - 3.5, 1.1, 5]; look = [hx + 3, 6, -2]; break;
    case 'strong': pos = [27.5, 2.2, 6.4]; look = [29.4, 1.5, 0]; break;
    case 'ant': pos = [28.4, 2.2, 6.8]; look = [31.2, 1.4, 0]; break;
    case 'voice': { const k = smooth((ls - 1.2) / 2.6); pos = [lerp(29, 40, k), lerp(1.8, 70, k), lerp(4.2, 110, k)]; look = [28, lerp(1.2, 30, k), 0]; break; }
    case 'fall': pos = [hx + 5, hy + 1.4, 11]; look = [hx, Math.max(0.8, hy - 1.2), 0]; break;
    case 'drop': pos = [74.5, 2.3, 6.2]; look = [77, 1.0, 0]; break;
    case 'rain': pos = [92, 2.4, 9.5]; look = [97, 4.5, -2]; break;
    case 'pigeon': pos = [96, 7, 52]; look = [118, 34, -6]; break;
    default: { const lp = stage('pigeon').dur + ls; pos = [101, 1.4, 6.5]; look = [lerp(108, 150, smooth(ls / 1.5)), lerp(4, 30, smooth(ls / 1.5)), -6]; }
  }
  const shake = key === 'rain' && t > RAIN[RAIN.length - 1].tl && t < RAIN[RAIN.length - 1].tl + 0.4 ? 0.1 : key === 'pigeon' && ls < 1.6 ? 0.05 * Math.abs(Math.sin(ls * 6)) : 0;
  camT.position.set(pos[0] + Math.sin(t * 40) * shake, pos[1] + Math.sin(t * 33) * shake, pos[2]);
  camT.lookAt(...look);
  sunT.target.position.set(hx, 0, 0); sunT.position.set(hx + 40, 120, 60);
  if (key === 'fall') { sunT.target.position.set(hx, 0, 0); sunT.shadow.camera.updateProjectionMatrix(); }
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
function headBubble(p, cam, text, t0, t1, t) {
  if (t < t0 || t > t1 || !p.g.visible) return;
  p.head.getWorldPosition(hp); hp.y += 0.45 * p.g.scale.x; const s = toScreen(hp, cam);
  if (s && s[1] > 430 && s[0] > 0 && s[0] < W) bubble(text, s[0], s[1], smooth((t - t0) / 0.12) * (1 - smooth((t - t1 + 0.2) / 0.2)));
}
function drawHUD(t) {
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
  if (t >= T_FLASH) {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    const a1 = smooth((t - T_MORAL) / 0.35), a2 = smooth((t - T_MORAL - 0.45) / 0.35);
    txt('Moral of the story:', W / 2, 880 - (1 - a1) * 20, 64, { weight: 600, color: '#111', stroke: false, alpha: a1 });
    txt('never shrink near pigeons.', W / 2, 990 - (1 - a2) * 20, 92, { weight: 900, color: '#111', stroke: false, alpha: a2 });
    return;
  }
  const s = stageAt(t), ls = t - s.start, showA = smooth((ls - 0.5) / 0.3);
  if (s.scene === 'park') {
    headBubble(friendP, camP, 'nice weather', 1.0, 2.9, t);
    headBubble(friendP, camP, 'bro??', st('shrink') + 2.9, st('shrink') + 4.3, t);
  } else {
    headBubble(friend, camT, 'bro is that a shoe', st('shoe') + 0.7, st('shoe') + 2.6, t);
    headBubble(friend, camT, 'flex', st('strong') + 2.4, st('strong') + 4.4, t);
    headBubble(hero, camT, 'HEY!', st('ant') + 2.7, st('ant') + 4.2, t);
    headBubble(hero, camT, 'wheee', st('fall') + 1.0, st('fall') + 2.6, t);
    headBubble(hero, camT, 'help', st('drop') + 3.2, st('drop') + 4.4, t);
    headBubble(friend, camT, 'BRO', st('pigeon') + 2.9, st('pigeon') + 4.4, t);
    if (s.key === 'strong' && ls > 0.6 && ls < 2.0) { const p = toScreen(rice.position, camT); if (p) marker(p, 'rice', smooth((ls - 0.6) / 0.25)); }
    if (s.key === 'ant' && ls > 0.5 && ls < 2.3) { ant.head.getWorldPosition(hp); const p = toScreen(hp, camT); if (p) marker(p, 'an ant', smooth((ls - 0.5) / 0.25), '#ff9f1c'); }
    if (s.key === 'voice' && ls > 2.4) { hero.head.getWorldPosition(hp); const p = toScreen(hp, camT); if (p) marker(p, 'you', smooth((ls - 2.4) / 0.25), '#ff9f1c'); }
    if (s.key === 'rain' && ls > 0.6 && ls < 2.4) { const r = RAIN[RAIN.length - 1]; const p = toScreen(r.d.position, camT); if (p && r.d.visible) marker(p, '4 mg of water', smooth((ls - 0.6) / 0.25), '#b8e2ff'); }
    if (s.key === 'end' && ls > 0.6) { const p = toScreen(friend.g.getWorldPosition(hp), camT); if (p) marker(p, 'your friend', smooth((ls - 0.6) / 0.25), '#4ea8de'); }
  }
  // title
  txt('What if you were', W / 2, 190, 70, { weight: 800 });
  txt('the size of an ant?', W / 2, 270, 70, { weight: 800 });
  // countdown numbers
  if (s.key === 'count') {
    const k = Math.floor(ls / 1.05);
    if (k < 3) { const a = ls - k * 1.05; txt(String(3 - k), W / 2, 760, 300 * (1 + 0.3 * Math.max(0, 1 - a / 0.15)), { weight: 900, color: '#ffd23f', alpha: 1 - smooth((a - 0.8) / 0.25) }); }
  }
  // size badge
  if (s.scene === 'tiny' || t > T_SHRINK) {
    const sc = s.scene === 'tiny' ? 1 / 350 : Math.exp(Math.log(1 / 350) * smooth((t - T_SHRINK) / 2.4));
    const mm = 1800 * sc, label = mm >= 100 ? `height: ${(mm / 1000).toFixed(2)} m` : `height: ${mm.toFixed(mm < 10 ? 1 : 0)} mm`;
    ctx.save(); ctx.font = `900 40px ${F}`; const w = ctx.measureText(label).width + 56;
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, 335, w, 64, 32); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#ffd23f'; ctx.stroke(); ctx.restore();
    txt(label, W / 2, 368, 40, { weight: 900, color: '#ffd23f', stroke: false });
  }
  // BOMBOCLAT (squeaky version when you're tiny and yelling)
  const sh = shoutAt(t);
  if (sh) {
    const age = t - sh.t, len = shoutLen(sh), pop = 1 + 0.35 * Math.max(0, 1 - age / 0.12), fade = 1 - smooth((age - (len - 0.25)) / 0.25);
    const squeak = sh.rate > 1.5, slow = sh.rate < 0.7, big = sh.key === 'end';
    ctx.save(); ctx.translate(W / 2 + Math.sin(t * 61) * (big ? 12 : 4), 1065); ctx.rotate((sh.i % 2 ? 1 : -1) * 0.05);
    if (slow) ctx.scale(1.15, 0.85);
    if (squeak) txt('bombaclat (squeak)', 0, 0, 40 * pop, { weight: 700, color: '#ffffff', alpha: fade });
    else txt(slow ? 'BOOOMBOOOCLAAAT...' : 'BOMBOCLAT!', 0, 0, (big ? 150 : 96) * pop, { weight: 900, color: big ? '#ff3b3b' : slow ? '#b8e2ff' : '#ffd23f', alpha: fade, maxW: 960 });
    ctx.restore();
  }
  // captions
  const a = smooth(ls / 0.18), off = (1 - a) * 22;
  txt(s.top, W / 2, 1190 + off, 56, { weight: 700, color: '#eee', alpha: a });
  const bigCol = s.key === 'normal' || s.key === 'fall' ? '#80ed99' : s.key === 'end' || s.key === 'pigeon' ? '#ff6b6b' : '#ffd23f';
  txt(s.big, W / 2, 1300 + off, 124, { weight: 900, color: bigCol, alpha: a });
  s.label.split('\n').forEach((line, i) => line && txt(line, W / 2, 1412 + i * 64 + off, 52, { weight: 700, alpha: a }));
  if (s.key === 'rain') txt('(slow motion)', W / 2, 1560, 40, { weight: 700, color: '#ddd', alpha: a });
  // transitions
  const cut = t0 => { if (t > t0 - 0.25 && t < t0) { ctx.fillStyle = `rgba(0,0,0,${smooth((t - t0 + 0.25) / 0.25)})`; ctx.fillRect(0, 0, W, H); } if (t >= t0 && t < t0 + 0.35) { ctx.fillStyle = `rgba(0,0,0,${1 - smooth((t - t0) / 0.35)})`; ctx.fillRect(0, 0, W, H); } };
  CUTS.forEach(k => cut(st(k)));
  if (t > T_SHRINK && t < T_SHRINK + 0.3) { ctx.fillStyle = `rgba(255,240,170,${0.55 * (1 - (t - T_SHRINK) / 0.3)})`; ctx.fillRect(0, 0, W, H); }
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
  const tone = (time, f, dur, peak, type = 'sine', f1 = null) => { const o = ac.createOscillator(), g = gain(0.0001); o.type = type; o.frequency.setValueAtTime(f, time); if (f1) o.frequency.exponentialRampToValueAtTime(f1, time + dur); env(g, time, peak, 0.01, dur); o.connect(g); g.connect(comp); o.start(time); o.stop(time + dur + 0.05); };
  const thump = (time, amt, f0 = 95, f1 = 30, d = 0.45) => { const o = ac.createOscillator(), g = gain(0.0001); o.frequency.setValueAtTime(f0, time); o.frequency.exponentialRampToValueAtTime(f1, time + d * 0.7); env(g, time, amt, 0.01, d); o.connect(g); g.connect(comp); o.start(time); o.stop(time + d + 0.05); };
  // park ambience + birds
  { const n = src(brown, true), lp = biq('lowpass', 600), g = gain(0.05); n.connect(lp); lp.connect(g); g.connect(comp); n.start(at(0)); n.stop(at(T_FLASH)); }
  for (let i = 0; i < 8; i++) { const tt = at(0.4 + i * 0.85 + r() * 0.3); const o = ac.createOscillator(), g = gain(0.0001); o.type = 'triangle'; o.frequency.setValueAtTime(2600, tt); o.frequency.exponentialRampToValueAtTime(1900, tt + 0.12); env(g, tt, 0.03, 0.01, 0.12); o.connect(g); g.connect(comp); o.start(tt); o.stop(tt + 0.2); }
  // countdown
  for (let k = 0; k < 3; k++) tone(at(st('count') + k * 1.05), k === 2 ? 1320 : 880, 0.18, 0.12, 'square');
  // shrink: magic shimmer + rising zip
  tone(at(T_SHRINK), 200, 2.4, 0.25, 'sine', 4200);
  { const fl = noiseShot(at(T_SHRINK), 2.4, 'bandpass', 500, 3, 0.15, 0.3); fl.frequency.exponentialRampToValueAtTime(9000, at(T_SHRINK + 2.4)); }
  for (let i = 0; i < 14; i++) tone(at(T_SHRINK + i * 0.17), 1500 + (i * 397) % 2500, 0.25, 0.05, 'sine');
  // tiny world: everything sounds huge and low (wind in the grass)
  { const n = src(white, true), bp = biq('bandpass', 250, 0.5), g = gain(0); n.connect(bp); bp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.08, at(st('shoe')), 0.5); g.gain.setTargetAtTime(0, at(T_FLASH - 0.2), 0.1); n.start(at(st('shoe'))); n.stop(at(T_FLASH)); }
  // shoe reveal "dun dun"
  thump(at(st('shoe') + 0.5), 0.6, 70, 40, 0.8); thump(at(st('shoe') + 1.1), 0.6, 60, 30, 1.0);
  // tiny footsteps
  for (const k of ['shoe', 'grass']) for (let tt = 0.2; tt < stage(k).dur - 0.2; tt += 0.45) tone(at(st(k) + tt), 3200, 0.03, 0.04, 'square');
  // rice lift: grunt-ish + "ding"
  noiseShot(at(st('strong') + 1.0), 0.4, 'bandpass', 300, 2, 0.12, 0.05); tone(at(st('strong') + 1.85), 1568, 0.6, 0.12);
  // ant: clicking legs + snatch
  for (let tt = 0.0; tt < 1.6; tt += 0.07) tone(at(st('ant') + tt), 5200 + r() * 800, 0.01, 0.03, 'square');
  for (let tt = 2.6; tt < 4.3; tt += 0.07) tone(at(st('ant') + tt), 5200 + r() * 800, 0.01, 0.03, 'square');
  { const fl = noiseShot(at(st('ant') + 2.0), 0.3, 'bandpass', 900, 2, 0.15, 0.02); fl.frequency.exponentialRampToValueAtTime(3000, at(st('ant') + 2.3)); }
  // voice: zoom out whoosh
  { const fl = noiseShot(at(st('voice') + 1.2), 2.6, 'bandpass', 2000, 1, 0.12, 0.6); fl.frequency.exponentialRampToValueAtTime(200, at(st('voice') + 3.8)); }
  // fall: gentle floaty whistle + soft landing
  { const o = ac.createOscillator(), g = gain(0); o.type = 'sine'; o.frequency.setValueAtTime(900, at(st('fall') + 0.6)); o.frequency.exponentialRampToValueAtTime(500, at(st('fall') + 3.6)); o.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.05, at(st('fall') + 0.6), 0.3); g.gain.setTargetAtTime(0, at(st('fall') + 3.6), 0.1); o.start(at(st('fall') + 0.5)); o.stop(at(st('fall') + 4)); }
  tone(at(st('fall') + 3.62), 1200, 0.05, 0.08, 'triangle'); tone(at(st('fall') + 3.95), 1320, 0.25, 0.1); tone(at(st('fall') + 4.1), 1760, 0.35, 0.1);
  // drop: bloop + wobbles
  tone(at(st('drop') + 1.3), 300, 0.25, 0.3, 'sine', 900);
  for (let i = 0; i < 6; i++) tone(at(st('drop') + 1.7 + i * 0.45), 420 + (i % 3) * 60, 0.18, 0.12, 'sine', 300);
  // rain: every drop lands like a boulder
  RAIN.forEach((rd, i) => { const big = i === RAIN.length - 1; thump(at(rd.tl), big ? 1.0 : 0.35, big ? 120 : 160, 40, big ? 0.5 : 0.22); noiseShot(at(rd.tl), big ? 0.5 : 0.18, 'bandpass', 1300, 0.8, big ? 0.5 : 0.15, 0.003); });
  { const n = src(white, true), lp = biq('lowpass', 1500), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.06, at(st('rain')), 0.4); g.gain.setTargetAtTime(0.02, at(st('pigeon')), 0.3); g.gain.setTargetAtTime(0, at(T_FLASH - 0.2), 0.1); n.start(at(st('rain'))); n.stop(at(T_FLASH)); }
  // pigeon: earthquake footsteps, coo, peck, wing flaps
  for (let i = 0; i < 6; i++) thump(at(st('pigeon') + 0.05 + i * 0.26), 0.7, 70, 28, 0.35);
  for (const c of [1.7, 3.4]) { const o = ac.createOscillator(), g = gain(0.0001), lfo = ac.createOscillator(), lg = gain(18); o.type = 'triangle'; o.frequency.setValueAtTime(260, at(st('pigeon') + c)); o.frequency.linearRampToValueAtTime(190, at(st('pigeon') + c + 0.7)); lfo.frequency.value = 22; lfo.connect(lg); lg.connect(o.frequency); env(g, at(st('pigeon') + c), 0.3, 0.08, 0.7); o.connect(g); g.connect(comp); o.start(at(st('pigeon') + c)); lfo.start(at(st('pigeon') + c)); o.stop(at(st('pigeon') + c + 0.9)); lfo.stop(at(st('pigeon') + c + 0.9)); }
  thump(at(st('pigeon') + 2.45), 0.8, 300, 90, 0.12); noiseShot(at(st('pigeon') + 2.45), 0.1, 'highpass', 2000, 0.7, 0.3);
  for (let i = 0; i < 10; i++) noiseShot(at(st('pigeon') + 3.6 + i * 0.18), 0.12, 'lowpass', 700, 0.7, 0.5, 0.02);
  // shouts
  for (const sh of SHOUTS) { if (!buf) break; const s = src(buf); s.playbackRate.value = sh.rate; const g = gain(sh.key === 'end' ? 1.3 : sh.rate > 1.5 ? 0.3 : 0.9); s.connect(g); g.connect(comp); s.start(at(sh.t)); s.stop(at(sh.end)); }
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
    rec.onstop = () => { const name = `ant_size.${mime.includes('mp4') ? 'mp4' : 'webm'}`; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(chunks, { type: mime })); a.download = name; a.click(); statusEl.textContent = `saved ${name}`; };
    rec.start(250);
  }
  mode = record ? 'rec' : 'play';
}
function finish() { if (rec && rec.state !== 'inactive') rec.stop(); rec = null; mode = null; ac.close(); ac = null; playBtn.disabled = recBtn.disabled = false; }
playBtn.onclick = () => start(false); recBtn.onclick = () => start(true);
function frame(t) {
  if (stageAt(t).scene === 'park') { updatePark(t); renderer.render(park, camP); }
  else { updateTiny(t); renderer.render(tiny, camT); }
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
