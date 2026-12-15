import * as THREE from 'three';

/* ============================================================
   What if you jumped into a hole through the Earth?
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
// key, top, big, caption, seconds, [sim minutes start, end], scene
const DEFS = [
  ['normal', 'A normal day', 'Hole: dug', 'A hole straight through the Earth.\n12,742 km deep.', 4.2, null, 'yard'],
  ['jump', 'You jump in', '0 km/h', 'No air in the tunnel,\nso nothing slows you down.', 4.4, null, 'yard'],
  ['map', 'Your route', '42 minutes', 'Down through the center and out\nthe other side. One way: 42 min.', 4.6, null, 'xsec'],
  ['float', '1 minute', 'Weightless', "You're in free fall the whole trip.\nYour snacks float with you.", 4.4, [0.6, 1.4], 'tunnel'],
  ['crust', '2 minutes', 'Crust: done', 'The ground you live on is\nonly about 35 km thick.', 4.2, [1.6, 2.6], 'tunnel'],
  ['mantle', '10 minutes', 'Mantle', 'Rock at up to 3,700 °C.\nSolid, but it slowly flows.', 4.4, [9, 11.5], 'tunnel'],
  ['outcore', '15 minutes', 'Outer core', "Liquid iron. It's what makes\nEarth's magnetic field.", 4.4, [14.5, 17], 'tunnel'],
  ['center', '21 minutes', 'Top speed', '28,500 km/h. Gravity: zero.\nTemperature: about 5,400 °C.', 4.6, [20.6, 21.6], 'tunnel'],
  ['slow', '30 minutes', 'Slowing down', 'Past the center, gravity pulls\nyou back. You slow down.', 4.2, [28, 34], 'xsec'],
  ['arrive', '42 minutes', 'Other side!', "Germany's opposite point: the\nPacific, southeast of New Zealand.", 4.6, [42.0, 42.2], 'ocean'],
  ['grab', '42 minutes', 'Missed', 'You stop for a split second.\nThen you fall back in.', 4.4, [42.2, 42.3], 'ocean'],
  ['back', '84 minutes', 'Back home', 'Same hole, same friend.\nThis time you grab the edge.', 4.8, [84.4, 84.4], 'yard'],
  ['forever', 'If you never grab it', 'Forever', 'No air, no friction. You would\nyo-yo through Earth forever.', 4.4, null, 'xsec'],
];
const STAGES = [];
{ let s = 0; for (const [key, top, big, label, d, sim, sc] of DEFS) { STAGES.push({ key, top, big, label, start: s, dur: d, sim, scene: sc }); s += d; } }
const stage = k => STAGES.find(x => x.key === k);
const st = k => stage(k).start;
function stageIndex(t) { let i = 0; for (let k = 0; k < STAGES.length; k++) if (t >= STAGES[k].start) i = k; return i; }
const stageAt = t => STAGES[stageIndex(t)];
const T_FLASH = st('forever') + stage('forever').dur;
const T_MORAL = T_FLASH + 0.45;
const DUR = T_MORAL + 4.4;
const R_E = 6371, HALF = 42.2, VMAX = 28458; // km, minutes, km/h (uniform-density Earth)
function simTime(t) { const s = stageAt(t); if (!s.sim) return null; return lerp(s.sim[0], s.sim[1], clamp((t - s.start) / s.dur)); }
const phase = tau => Math.PI * tau / HALF;
const radiusAt = tau => R_E * Math.cos(phase(tau));            // signed: + = Germany side
const distHome = tau => R_E * (1 - Math.cos(phase(tau)));
const speedAt = tau => VMAX * Math.abs(Math.sin(phase(tau)));
const gravAt = tau => Math.abs(Math.cos(phase(tau)));

/* ---------- the shout clip ---------- */
const SHOUT_B64 = "__SHOUT_B64__";
let SHOUT_BUF = null, SHOUT_ENV = null, SHOUT_DUR = 1.33;
const SHOUTS = [
  ['jump', 1.45, 1, true], ['mantle', 2.2, 1.25, false], ['center', 1.4, 0.6, false], ['grab', 1.15, 1, true], ['back', 1.1, 1.1, false],
].map(([k, off, rate, echo], i) => ({ t: st(k) + off, key: k, i, rate, echo, end: st(k) + stage(k).dur }));
const shoutLen = sh => Math.min(SHOUT_DUR / sh.rate, sh.end - sh.t);
function shoutAt(t) { for (let i = SHOUTS.length - 1; i >= 0; i--) { const sh = SHOUTS[i]; if (t >= sh.t) return t < sh.t + shoutLen(sh) + (sh.echo ? 0.9 : 0) ? sh : null; } return null; }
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

/* =====================  yard (meters)  ===================== */
const yard = new THREE.Scene();
const SKY = new THREE.Color(0x8ecbff);
yard.background = SKY.clone(); yard.fog = new THREE.Fog(SKY.clone(), 40, 220);
const camY = new THREE.PerspectiveCamera(50, W / H, 0.05, 2000);
yard.add(new THREE.HemisphereLight(0xdff0ff, 0x5a7a4a, 1.15));
const sun = new THREE.DirectionalLight(0xfff2dd, 2.3); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 70 });
sun.position.set(9, 21, 13); yard.add(sun, sun.target);
const HOLE_R = 1.1;
let dirtPile;
{
  const sh = new THREE.Shape(); sh.moveTo(-200, -200); sh.lineTo(200, -200); sh.lineTo(200, 200); sh.lineTo(-200, 200); sh.lineTo(-200, -200);
  const hp = new THREE.Path(); hp.absarc(0, 0, HOLE_R, 0, Math.PI * 2, true); sh.holes.push(hp);
  const g = new THREE.Mesh(new THREE.ShapeGeometry(sh, 48), M(0x7cc46b)); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; yard.add(g);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(HOLE_R + 0.06, 0.1, 8, 48), M(0x8d8d8d)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.03; rim.receiveShadow = true; yard.add(rim);
  yard.add(makeShaft(HOLE_R, 60, 0x5a3d22));
  // dirt pile (way too small) + shovel
  dirtPile = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.45, 9).translate(0, 0.225, 0), M(0x6b4a2b)); dirtPile.position.set(2.5, 0, 0.7); dirtPile.castShadow = dirtPile.receiveShadow = true; yard.add(dirtPile);
  const shovel = new THREE.Group();
  shovel.add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 6).translate(0, 0.55, 0), M(0x9c6644)));
  shovel.add(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.03).translate(0, -0.1, 0), M(0x9aa3ad)));
  shovel.position.set(2.45, 0.32, 0.65); shovel.rotation.set(0.15, 0.4, -0.35); shovel.children.forEach(m => m.castShadow = true); yard.add(shovel);
  // sign
  const sign = new THREE.Group();
  sign.add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.2, 0.08).translate(0, 0.6, 0), M(0x7a5230)));
  const tex = canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#f6e7c1'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7a5230'; x.lineWidth = 10; x.strokeRect(0, 0, w, h); x.fillStyle = '#c1121f'; x.font = '900 46px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('DO NOT', w / 2, 42); x.fillText('JUMP', w / 2, 92); });
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 0.04), [M(0x7a5230), M(0x7a5230), M(0x7a5230), M(0x7a5230), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }), M(0x7a5230)]);
  board.position.y = 1.15; sign.add(board); sign.children.forEach(m => m.castShadow = true);
  sign.position.set(1.7, 0, -1.3); sign.rotation.y = -0.25; yard.add(sign);
  // house, fence, trees
  const r = rng(11);
  const house = new THREE.Group();
  const hb = new THREE.Mesh(new THREE.BoxGeometry(9, 5, 6).translate(0, 2.5, 0), M(0xf4e1c1)); house.add(hb);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.6, 3, 4).rotateY(Math.PI / 4).translate(0, 6.5, 0), M(0xa0523d)); roof.scale.set(1, 1, 0.75); house.add(roof);
  for (const x of [-2.6, 0, 2.6]) { const wdw = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.3, 0.05), M(0x3d5a80)); wdw.position.set(x, 3.2, 3.02); house.add(wdw); }
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.1, 0.05), M(0x7a5230)); door.position.set(-0.2, 1.05, 3.02); house.add(door);
  house.children.forEach(m => { m.castShadow = true; m.receiveShadow = true; }); house.position.set(-3, 0, -14); yard.add(house);
  for (let i = 0; i <= 60; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1, 0.06).translate(0, 0.5, 0), M(0xffffff)); p.position.set(-15 + i * 0.5, 0, -8); p.castShadow = true; yard.add(p); }
  for (const yy of [0.35, 0.8]) { const rl = new THREE.Mesh(new THREE.BoxGeometry(30, 0.07, 0.04), M(0xffffff)); rl.position.set(0, yy, -8.05); yard.add(rl); }
  const trunkG = new THREE.CylinderGeometry(0.12, 0.18, 1.3, 6).translate(0, 0.65, 0), leaf = new THREE.IcosahedronGeometry(1, 0).translate(0, 2, 0);
  for (const [x, z, s] of [[-8, -6, 1.5], [7, -6.5, 1.7], [10, -3, 1.3], [-10, -2, 1.4], [13, -10, 1.8], [-14, -11, 1.6]]) { const g2 = new THREE.Group(); g2.add(new THREE.Mesh(trunkG, M(0x7a5230)), new THREE.Mesh(leaf, M(0x4caf50))); g2.children.forEach(m => m.castShadow = true); g2.position.set(x, 0, z); g2.scale.setScalar(s); yard.add(g2); }
  for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), M([0xe63946, 0xffd23f, 0xf15bb5, 0xffffff][i % 4])); f.position.set(-12 + r() * 24, 0.06, -7.4 + r() * 1.2); yard.add(f); }
}
const hero = makePerson(0xff6b2c, 0x1d3557, 0xf1c27d); yard.add(hero.root);
const friend = makePerson(0x4ea8de, 0x333333, 0x8d5524); yard.add(friend.root);
const drips = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 4), new THREE.MeshStandardMaterial({ color: 0x5ab4ff, roughness: 0.2 })); yard.add(m); return m; });

/* =====================  tunnel (meters, you fall with the camera)  ===================== */
const tunnel = new THREE.Scene();
const camU = new THREE.PerspectiveCamera(58, W / H, 0.05, 300);
const TR = 3.2;
const rockTex = canvasTex(256, 256, (x, w, h) => {
  const r = rng(31);
  x.fillStyle = '#888'; x.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 8) { const v = 110 + Math.floor(r() * 70); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, y, w, 4 + r() * 6); }
  for (let i = 0; i < 160; i++) { const v = 60 + Math.floor(r() * 150); x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.ellipse(r() * w, r() * h, 3 + r() * 14, 2 + r() * 6, 0, 0, Math.PI * 2); x.fill(); }
  for (let i = 0; i < 18; i++) { x.fillStyle = 'rgba(255,255,255,0.8)'; x.fillRect(0, r() * h, w, 1.5); }
});
rockTex.wrapS = rockTex.wrapT = THREE.RepeatWrapping; rockTex.repeat.set(5, 6);
const wallMat = new THREE.MeshStandardMaterial({ map: rockTex, emissiveMap: rockTex, color: 0x8a7458, emissive: 0x000000, roughness: 1, side: THREE.BackSide });
const wall = new THREE.Mesh(new THREE.CylinderGeometry(TR, TR, 90, 40, 1, true), wallMat); tunnel.add(wall);
tunnel.background = new THREE.Color(0x000000); tunnel.fog = new THREE.Fog(0x000000, 5, 42);
const hemiU = new THREE.HemisphereLight(0xffffff, 0x553322, 0.9); tunnel.add(hemiU);
const keyU = new THREE.DirectionalLight(0xffffff, 1.6); tunnel.add(keyU, keyU.target);
const glowU = new THREE.PointLight(0xff7a1a, 0, 30, 1.2); glowU.position.set(0, -8, 0); tunnel.add(glowU);
const fallHero = makePerson(0xff6b2c, 0x1d3557, 0xf1c27d); fallHero.root.traverse(o => o.castShadow = false); tunnel.add(fallHero.root);
const snacks = [];
{
  const chipTex = canvasTex(128, 160, (x, w, h) => { x.fillStyle = '#e63946'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23f'; x.fillRect(0, 50, w, 60); x.fillStyle = '#7a1018'; x.font = '900 34px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CHIPS', w / 2, 82); });
  const chip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.08), [M(0xe63946), M(0xe63946), M(0xe63946), M(0xe63946), new THREE.MeshStandardMaterial({ map: chipTex, roughness: 0.6 }), M(0xe63946)]);
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 12), new THREE.MeshStandardMaterial({ color: 0x2a9d8f, metalness: 0.6, roughness: 0.3 }));
  const phone = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.32, 0.02), M(0x111111));
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M(0xffd23f));
  [[chip, 0.95, 0.55, 0.5], [can, -0.8, 1.0, 0.4], [phone, 0.6, -0.5, 0.7], [cap, -0.7, -0.35, -0.6]].forEach(([m, x, y, z], i) => { tunnel.add(m); snacks.push({ m, x, y, z, ph: i * 1.7 }); });
}
const STREAK_N = 260, streakBase = [];
{ const r = rng(55); for (let i = 0; i < STREAK_N; i++) { const a = r() * Math.PI * 2, rr = 1.4 + r() * 1.7; streakBase.push([Math.cos(a) * rr, r() * 50, Math.sin(a) * rr, 0.5 + r()]); } }
const streakPos = new Float32Array(STREAK_N * 6), streakGeo = new THREE.BufferGeometry(); streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPos, 3));
const streaks = new THREE.LineSegments(streakGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
tunnel.add(streaks);
// layer look by distance from Earth's center (km)
const LAYERS = [ // r_top, wall color, emissive, emissive intensity, fog
  [6371, 0x8a7458, 0x000000, 0.0, 0x050403],
  [6336, 0x7a3a22, 0xff3a10, 0.25, 0x1a0602],
  [3480, 0x8a2a10, 0xff4a10, 0.75, 0x3a0a02],
  [3470, 0xff8a2a, 0xff7a1a, 1.0, 0x5a2200],
  [1220, 0xffd27a, 0xffe0a0, 1.15, 0x7a5a20],
];
const cA = new THREE.Color(), cB = new THREE.Color();
function layerLook(r) {
  r = Math.abs(r);
  // mantle glow rises with depth
  if (r > 6336) return { col: LAYERS[0][1], em: LAYERS[0][2], ei: 0, fog: LAYERS[0][4] };
  if (r > 3480) { const k = clamp((6336 - r) / (6336 - 3480)); return { col: LAYERS[1][1], em: LAYERS[1][2], ei: lerp(0.25, 0.8, k), fog: LAYERS[2][4], k }; }
  if (r > 1220) return { col: LAYERS[3][1], em: LAYERS[3][2], ei: 1.0, fog: LAYERS[3][4] };
  return { col: LAYERS[4][1], em: LAYERS[4][2], ei: 1.15, fog: LAYERS[4][4] };
}
function lookMix(r) {
  // blend across boundaries over ~120 km so changes are smooth
  const a = layerLook(r - 60), b = layerLook(r + 60);
  const out = { col: new THREE.Color(), em: new THREE.Color(), ei: (a.ei + b.ei) / 2, fog: new THREE.Color() };
  out.col.set(a.col).lerp(cB.set(b.col), 0.5); out.em.set(a.em).lerp(cB.set(b.em), 0.5); out.fog.set(a.fog).lerp(cB.set(b.fog), 0.5);
  return out;
}
// visual scroll: integrate a speed that grows with the real speed
const T_TUN0 = st('float'), T_TUN1 = st('slow');
function scrollAt(t) {
  let s = 0; const dt = 1 / 60;
  for (let x = T_TUN0; x < Math.min(t, T_TUN1); x += dt) { const tau = simTime(x) ?? 0; s += dt * (2.0 + 26 * Math.pow(speedAt(tau) / VMAX, 0.8)); }
  return s;
}

/* =====================  cross-section (km)  ===================== */
const xsec = new THREE.Scene(); xsec.background = new THREE.Color(0x03040c);
const camX = new THREE.PerspectiveCamera(45, W / H, 10, 2e6);
xsec.add(new THREE.AmbientLight(0xffffff, 0.35));
const sunX = new THREE.DirectionalLight(0xffffff, 2.6); sunX.position.set(-4, 2, -3); xsec.add(sunX);
{
  const r = rng(5150), n = 2500, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * s * 8e5, u * 8e5, Math.sin(a) * s * 8e5], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  xsec.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false })));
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
const clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);   // keeps the back half (z <= 0)
{
  const geo = new THREE.IcosahedronGeometry(R_E, 24);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    v.set(0, 0, 0); for (let k = 0; k < 3; k++) v.x += p.getX(i + k) / 3, v.y += p.getY(i + k) / 3, v.z += p.getZ(i + k) / 3;
    const n = fbm(v.x * 0.00027 + 3, v.y * 0.00027, v.z * 0.00027);
    // keep the top (Germany) on land and the bottom (antipode) in the ocean
    const top = v.y > R_E * 0.93, bot = v.y < -R_E * 0.9;
    if (top) c.set(0x4f9a44); else if (bot) c.set(0x1f5fa8); else if (n > 0.52) c.set(n > 0.6 ? 0x8a7a4a : 0x4f9a44); else c.set(n > 0.48 ? 0x3a86c8 : 0x1f5fa8);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  xsec.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9, clippingPlanes: [clipPlane], side: THREE.DoubleSide })));
  const flat = (c) => new THREE.MeshBasicMaterial({ color: c });
  const ring = (r0, r1, c, z) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 128, 1), flat(c)); m.position.z = z; xsec.add(m); return m; };
  ring(6371 - 140, 6371, 0x7a5a3a, 2);           // crust (drawn thicker so you can see it)
  ring(4900, 6371 - 140, 0xb8401a, 3);
  ring(3480, 4900, 0xd8561c, 4);                   // lower mantle
  ring(1220, 3480, 0xff9a2a, 5);                   // outer core
  const ic = new THREE.Mesh(new THREE.CircleGeometry(1220, 64), flat(0xffe08a)); ic.position.z = 6; xsec.add(ic);
}
const tube = new THREE.Mesh(new THREE.BoxGeometry(140, 2 * R_E + 200, 4), new THREE.MeshBasicMaterial({ color: 0x0a0a0a })); tube.position.z = 9; xsec.add(tube);
const trail = new THREE.Mesh(new THREE.BoxGeometry(70, 1, 4).translate(0, -0.5, 0), new THREE.MeshBasicMaterial({ color: 0xffd23f })); trail.position.set(0, R_E + 100, 12); xsec.add(trail);
const youDot = glowSprite(0xff6b2c, 1700); youDot.position.z = 20; xsec.add(youDot);
const youCore = new THREE.Mesh(new THREE.CircleGeometry(170, 24), new THREE.MeshBasicMaterial({ color: 0xffffff })); youCore.position.z = 22; xsec.add(youCore);

/* =====================  ocean (meters)  ===================== */
const ocean = new THREE.Scene();
const OSKY = new THREE.Color(0x9fc4e4);
ocean.background = OSKY.clone(); ocean.fog = new THREE.Fog(OSKY.clone(), 30, 260);
const camO = new THREE.PerspectiveCamera(50, W / H, 0.05, 2000);
ocean.add(new THREE.HemisphereLight(0xe6f2ff, 0x1d4e7a, 1.2));
const sunO = new THREE.DirectionalLight(0xfff0d8, 2.2); sunO.position.set(-8, 18, 10); sunO.castShadow = true;
sunO.shadow.mapSize.set(1024, 1024); Object.assign(sunO.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 50 }); ocean.add(sunO, sunO.target);
const waterGeo = new THREE.PlaneGeometry(260, 260, 72, 72).rotateX(-Math.PI / 2);
const waterBase = Float32Array.from(waterGeo.attributes.position.array);
const water = new THREE.Mesh(waterGeo, new THREE.MeshStandardMaterial({ color: 0x1f6fb2, roughness: 0.35, metalness: 0.1, flatShading: true })); water.receiveShadow = true; ocean.add(water);
const PIPE_TOP = 1.2, PIPE_R = 1.3;
{
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(PIPE_R + 0.12, PIPE_R + 0.2, 6, 36, 1, true).translate(0, PIPE_TOP - 3, 0), new THREE.MeshStandardMaterial({ color: 0xa3a3a3, roughness: 0.9, side: THREE.FrontSide })); pipe.castShadow = pipe.receiveShadow = true; ocean.add(pipe);
  const lip = new THREE.Mesh(new THREE.RingGeometry(PIPE_R, PIPE_R + 0.12, 36).rotateX(-Math.PI / 2), M(0xb5b5b5)); lip.position.y = PIPE_TOP; ocean.add(lip);
  const shaft = makeShaft(PIPE_R, 60, 0x555555); shaft.position.y = PIPE_TOP; ocean.add(shaft);
  // weed/stain ring at the waterline
  const stain = new THREE.Mesh(new THREE.CylinderGeometry(PIPE_R + 0.19, PIPE_R + 0.2, 0.35, 36, 1, true), M(0x3e6b3a)); stain.position.y = 0.05; ocean.add(stain);
  const tex = canvasTex(256, 96, (x, w, h) => { x.fillStyle = '#ffd23f'; x.fillRect(0, 0, w, h); x.fillStyle = '#111'; x.font = '900 40px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TO GERMANY', w / 2, 34); x.font = '800 26px sans-serif'; x.fillText('12,742 km', w / 2, 72); });
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.36), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
  const dir = new THREE.Vector3(-0.48, 0, 0.88).normalize();
  plaque.position.copy(dir.clone().multiplyScalar(PIPE_R + 0.165)).setY(0.72); plaque.rotation.y = Math.atan2(dir.x, dir.z); ocean.add(plaque);
  const ship = new THREE.Group();
  ship.add(new THREE.Mesh(new THREE.BoxGeometry(22, 3, 5).translate(0, 1, 0), M(0x2b2d42)));
  ship.add(new THREE.Mesh(new THREE.BoxGeometry(6, 3.5, 4).translate(-6, 4.2, 0), M(0xf2f2f2)));
  ship.add(new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 3, 8).translate(-5, 7.5, 0), M(0xe63946)));
  ship.position.set(-70, 0, -150); ship.rotation.y = 0.3; ocean.add(ship);
}
const oHero = makePerson(0xff6b2c, 0x1d3557, 0xf1c27d); ocean.add(oHero.root);
const gull = new THREE.Group(); let gullWL, gullWR, gullHead;
{
  const W1 = M(0xf7f7f7);
  gull.add(new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8).scale(1.5, 0.9, 0.9), W1));
  gullHead = new THREE.Group(); gullHead.position.set(0.22, 0.13, 0); gull.add(gullHead);
  gullHead.add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), W1));
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 6).rotateZ(-Math.PI / 2), M(0xffb703)); beak.position.set(0.12, -0.01, 0); gullHead.add(beak);
  for (const z of [-0.05, 0.05]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), M(0x111111)); e.position.set(0.05, 0.03, z * 1.3); gullHead.add(e); }
  const wg = new THREE.BoxGeometry(0.22, 0.02, 0.42).translate(0, 0, 0.21);
  gullWL = new THREE.Mesh(wg, M(0xbfc6cf)); gullWL.position.set(0, 0.06, 0.08); gull.add(gullWL);
  gullWR = new THREE.Mesh(wg, M(0xbfc6cf)); gullWR.position.set(0, 0.06, -0.08); gullWR.rotation.y = Math.PI; gull.add(gullWR);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.12), M(0x333333)); tail.position.set(-0.26, 0.02, 0); gull.add(tail);
  for (const z of [-0.05, 0.05]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.14, 4).translate(0, -0.07, 0), M(0xffb703)); l.position.set(0, -0.1, z); gull.add(l); }
  gull.children.forEach(m => m.castShadow = true); gull.scale.setScalar(1.6); ocean.add(gull);
}

/* =====================  per-frame  ===================== */
const tmp = new THREE.Vector3();
let camYUp = new THREE.Vector3(0, 1, 0);
function updateYard(t) {
  const s = stageAt(t), ls = t - s.start, env = shoutEnv(t);
  // friend: stands looking at the hole
  friend.root.position.set(-3.3, 1.0, -0.5); friend.root.rotation.set(0, 0.95, 0);
  pose(friend, 'stand', t + 2);
  friend.head.rotation.set(-0.15, 0.1 * Math.sin(t * 0.8), 0);
  let pos = [-1.2, 2.3, 7.8], look = [-0.5, 0.75, 0], up = [0, 1, 0];
  drips.forEach(d => d.visible = false);
  if (s.key === 'normal') {
    hero.root.position.set(-1.9, 1.0, 0.6); hero.root.rotation.set(0, 0.55, 0); pose(hero, 'stand', t);
    hero.head.rotation.set(-0.1, 0.25 * Math.sin(t * 0.9), 0);
    pos = [-1.0, 2.4, 7.6]; look = [0.1, 0.65, 0];
  } else if (s.key === 'jump') {
    const turn = smooth(ls / 0.6);
    let x = -1.9, y = 1.0, z = lerp(0.6, 0, smooth((ls - 1.1) / 0.6)), rz = 0, kind = 'stand';
    if (ls > 1.05 && ls < 1.35) { y = 1.0 - 0.15 * Math.sin(Math.PI * (ls - 1.05) / 0.3); }
    if (ls >= 1.35) { const ta = ls - 1.35; x = lerp(-1.9, 0, smooth(ta / 0.5)); y = 1.0 + 4.0 * ta - 4.9 * ta * ta; rz = -0.4 * smooth(ta / 0.6); kind = ta > 0.35 ? 'up' : 'flail'; }
    hero.root.position.set(x, y, z); hero.root.rotation.set(0, lerp(0.55, Math.PI / 2, turn), rz);
    pose(hero, kind, t, env);
    if (ls < 1.05) hero.shL.rotation.z = -0.12 - 0.25 * smooth((ls - 0.7) / 0.3), hero.shR.rotation.z = 0.12 + 0.25 * smooth((ls - 0.7) / 0.3);
    hero.head.rotation.set(-0.1 - 0.3 * env, 0, 0);
    friend.shR.rotation.set(-1.4 * smooth((ls - 1.3) / 0.3), 0, 0.2);
    if (ls < 1.9) { pos = [-1.2, 2.3, 7.8]; look = [-0.6, 0.8, 0]; }
    else { pos = [0.25, 6.0, 0.55]; look = [0, -20, 0]; up = [0, 0, -1]; }
  } else if (s.key === 'back') {
    const tp = 1.9; let x = 0, y, kind = 'up', sit = 0;
    if (ls < tp) { y = 1.7 - 4.9 * (ls - tp) * (ls - tp); }
    else { const k = smooth((ls - tp) / 0.7); x = lerp(0, -1.6, k); y = lerp(1.7, 0.37, k) + 0.5 * Math.sin(Math.PI * k); sit = k; kind = k > 0.6 ? 'sit' : 'up'; }
    hero.root.position.set(x, y, 0.4 * sit); hero.root.rotation.set(0, 0.3 * sit, 0);
    pose(hero, kind, t, env);
    hero.head.rotation.set(-0.1 - 0.3 * env, sit > 0.9 ? 0.3 * Math.sin(t * 2) : 0, 0);
    friend.head.rotation.set(-0.2, -0.2, 0);
    // dripping wet
    if (ls > tp) drips.forEach((d, i) => { const ph = ((ls * 1.3 + i * 0.37) % 1); hero.root.getWorldPosition(tmp); d.visible = true; d.position.set(tmp.x + Math.sin(i * 2.3) * 0.3, tmp.y + 0.6 - ph * 1.0, tmp.z + Math.cos(i * 1.9) * 0.25 + 0.05); });
    pos = [-1.0, 2.4, 7.6]; look = [-0.6, 0.85, 0];
  }
  camY.up.set(...up);
  camY.position.set(...pos); camY.lookAt(...look);
}
function updateTunnel(t) {
  const s = stageAt(t), ls = t - s.start, tau = simTime(t) ?? 0, env = shoutEnv(t);
  const r = radiusAt(tau), L = lookMix(r), v = speedAt(tau) / VMAX;
  wallMat.color.copy(L.col); wallMat.emissive.copy(L.em); wallMat.emissiveIntensity = L.ei;
  tunnel.background.copy(L.fog); tunnel.fog.color.copy(L.fog);
  glowU.color.copy(L.em); glowU.intensity = L.ei * 6;
  hemiU.groundColor.copy(L.em.r + L.em.g > 0 ? L.em : new THREE.Color(0x553322));
  const sc = scrollAt(t);
  rockTex.offset.y = -sc / 15;
  // streaks rush upward, longer when faster
  const len = 0.3 + 3.5 * v;
  streaks.material.opacity = 0.25 + 0.5 * v;
  streaks.material.color.set(L.ei > 0.5 ? 0xffe0b0 : 0xffffff);
  for (let i = 0; i < STREAK_N; i++) { const [x, y0, z, f] = streakBase[i], y = ((y0 + sc * f * 1.4) % 50) - 25; streakPos.set([x, y, z, x, y - len * f, z], i * 6); }
  streakGeo.attributes.position.needsUpdate = true;
  // you, floating
  const shake = s.key === 'center' ? 0.04 : 0.01 * v;
  fallHero.root.position.set(Math.sin(t * 0.7) * 0.15, Math.sin(t * 0.9) * 0.1, 0);
  fallHero.root.rotation.set(0.25 * Math.sin(t * 0.5), 0.35 + 0.5 * Math.sin(t * 0.3), 0.2 * Math.sin(t * 0.6));
  pose(fallHero, s.key === 'center' || s.key === 'mantle' ? 'flail' : 'float', t, env);
  fallHero.head.rotation.set(-0.1 - 0.3 * env, 0.2 * Math.sin(t * 0.8), 0);
  snacks.forEach(sn => { sn.m.position.set(sn.x + 0.1 * Math.sin(t * 0.8 + sn.ph), sn.y + 0.12 * Math.sin(t * 0.6 + sn.ph), sn.z + 0.1 * Math.cos(t * 0.7 + sn.ph)); sn.m.rotation.set(t * 0.6 + sn.ph, t * 0.8 + sn.ph * 2, t * 0.4); });
  // camera hangs just below you, looking up
  const cp = [1.35 + Math.sin(t * 47) * shake, -1.9 + Math.sin(t * 39) * shake, 2.1];
  camU.position.set(...cp); camU.lookAt(0, 0.35, 0);
  keyU.position.set(cp[0] + 1, cp[1] + 2, cp[2] + 2); keyU.target.position.set(0, 0, 0);
}
function updateXsec(t) {
  const s = stageAt(t), ls = t - s.start;
  let tau = 0;
  trail.visible = false;
  if (s.key === 'map') {
    tau = 0; const k = smooth((ls - 0.7) / 2.6);
    trail.visible = true; trail.scale.y = Math.max(1, k * (2 * R_E + 200));
  } else if (s.key === 'slow') tau = simTime(t);
  else if (s.key === 'forever') tau = ls * 30;
  const y = radiusAt(tau);
  youDot.position.set(0, y, 20); youCore.position.set(0, y, 22);
  const pulse = 1 + 0.12 * Math.sin(t * 8);
  youDot.scale.setScalar(1700 * pulse);
  const cz = s.key === 'forever' ? 41000 : 41000;
  camX.position.set(6500, 1500, cz); camX.lookAt(0, -3000, 0);
}
function updateOcean(t) {
  const s = stageAt(t), ls = t - s.start, env = shoutEnv(t);
  // waves
  const p = waterGeo.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) { const x = waterBase[i], z = waterBase[i + 2]; p[i + 1] = 0.16 * Math.sin(x * 0.35 + t * 1.3) + 0.12 * Math.sin(z * 0.45 + t * 0.9 + x * 0.1) + 0.05 * Math.sin((x + z) * 1.1 + t * 2.1); }
  waterGeo.attributes.position.needsUpdate = true; waterGeo.computeVertexNormals();
  // you: rise in slow motion, stop for a split second, fall back
  const tp = st('grab') + 0.35, dt = t - tp;
  const y = dt < 0 ? 2.05 - 0.38 * dt * dt : 2.05 - 4.9 * dt * dt;
  oHero.root.visible = y > -3;
  oHero.root.position.set(0, y, 0); oHero.root.rotation.set(0, -0.35, 0);
  pose(oHero, 'up', t, env);
  oHero.head.rotation.set(-0.1 - 0.3 * env, 0, 0);
  if (s.key === 'grab' && ls < 1.0) { const k = smooth(ls / 0.3); oHero.shR.rotation.set(0, 0, lerp(2.8, 1.25, k) + 0.1 * Math.sin(t * 20) * k); oHero.root.rotation.y = lerp(-0.35, -0.7, k); }
  if (s.key === 'arrive' && dt > -0.8 && dt < 0) oHero.head.rotation.y = 0.5 * Math.sin(t * 3);
  // seagull: flies in, lands on the rim, pecks your hand
  const land = st('arrive') + 1.6, LP = new THREE.Vector3(0.95, PIPE_TOP + 0.17, -0.85);
  const fk = clamp((t - (land - 1.4)) / 1.4);
  if (t < land) { gull.position.set(lerp(-9, LP.x, smooth(fk)), lerp(5, LP.y, fk * fk), lerp(-6, LP.z, smooth(fk))); const f = Math.sin(t * 18); gullWL.rotation.x = -0.6 * f; gullWR.rotation.x = 0.6 * f; gull.rotation.y = -0.6; }
  else { gull.position.copy(LP); gullWL.rotation.x = 0.0; gullWR.rotation.x = 0.0; gull.rotation.y = 2.3; }
  gull.visible = t > land - 1.4;
  gullHead.rotation.z = 0; gullHead.position.x = 0.22;
  if (s.key === 'grab' && ls > 0.25 && ls < 0.75) { const pk = Math.sin(Math.PI * (ls - 0.25) / 0.5 * 3); gullHead.rotation.z = -0.5 * Math.max(0, pk); gullHead.position.x = 0.22 + 0.05 * Math.max(0, pk); }
  if (s.key === 'arrive' && t > land) gullHead.rotation.y = 0.3 * Math.sin(t * 2.2);
  // camera
  let pos = [-3.4, 2.6, 6.2], look = [0, 1.35, 0], up = [0, 1, 0];
  if (s.key === 'grab') { if (ls < 1.15) { pos = [-2.6, 2.5, 4.9]; look = [0.2, 1.6, -0.2]; } else { pos = [0.3, 7.0, 0.7]; look = [0, -20, 0]; up = [0, 0, -1]; } }
  camO.up.set(...up); camO.position.set(...pos); camO.lookAt(...look);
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
const fmtInt = n => Math.round(n).toLocaleString('en-US');
function fmtTime(m) { const sec = Math.round(m * 60), h = Math.floor(sec / 3600), mm = Math.floor(sec / 60) % 60, ss = sec % 60; return (h ? h + ':' + String(mm).padStart(2, '0') : String(mm)) + ':' + String(ss).padStart(2, '0'); }
function readout(tau, alpha) {
  const x0 = 120, x1 = W - 120, y0 = 330, h = 168;
  ctx.save(); ctx.globalAlpha = clamp(alpha); ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, h, 26); ctx.fill(); ctx.restore();
  const row = (lab, val, x, y, col = '#fff') => { txt(lab, x, y, 34, { weight: 700, color: '#bbb', stroke: false, align: 'left', alpha }); txt(val, x, y + 46, 48, { weight: 900, color: col, stroke: false, align: 'left', alpha }); };
  row('time', fmtTime(tau), x0 + 40, y0 + 40);
  row('from home', fmtInt(distHome(tau)) + ' km', x0 + 470, y0 + 40);
  ctx.save(); ctx.globalAlpha = 0; ctx.restore();
  const sp = speedAt(tau), gr = gravAt(tau);
  txt(`speed ${fmtInt(sp / 10) === '0' ? '0' : fmtInt(Math.round(sp / 10) * 10)} km/h   ·   gravity ${gr.toFixed(2)} g`, W / 2, y0 + h + 40, 40, { weight: 800, color: '#ffd23f', alpha });
}
function drawHUD(t) {
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
  if (t >= T_FLASH) {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    const a1 = smooth((t - T_MORAL) / 0.35), a2 = smooth((t - T_MORAL - 0.45) / 0.35);
    txt('Moral of the story:', W / 2, 880 - (1 - a1) * 20, 64, { weight: 600, color: '#111', stroke: false, alpha: a1 });
    txt('always grab the edge.', W / 2, 990 - (1 - a2) * 20, 92, { weight: 900, color: '#111', stroke: false, alpha: a2 });
    return;
  }
  const s = stageAt(t), ls = t - s.start, showA = smooth((ls - 0.5) / 0.3);
  if (s.scene === 'yard') {
    headBubble(friend, camY, 'bro who dug this', st('normal') + 0.7, st('normal') + 2.3, t);
    headBubble(hero, camY, "me. don't ask", st('normal') + 2.4, st('normal') + 4.0, t);
    headBubble(hero, camY, 'see u in 42 min', st('jump') + 0.1, st('jump') + 1.15, t);
    headBubble(friend, camY, 'NO WAIT', st('jump') + 1.25, st('jump') + 1.88, t);
    headBubble(friend, camY, 'bro you were gone 84 min', st('back') + 2.5, st('back') + 3.6, t);
    headBubble(hero, camY, 'new zealand is wet', st('back') + 3.6, st('back') + 4.8, t);
    if (s.key === 'normal') { const p = toScreen(hp.copy(dirtPile.position).setY(0.4), camY); if (p) marker(p, 'all the dirt', smooth((ls - 1.0) / 0.3), '#ff9f1c', -1); }
  } else if (s.scene === 'tunnel') {
    if (s.key === 'float') { const p = toScreen(snacks[0].m.position, camU); if (p) marker(p, 'your snacks', showA * (1 - smooth((ls - 3.2) / 0.3)), '#80ed99', -1); }
    headBubble(fallHero, camU, 'kinda warm in here', st('mantle') + 0.6, st('mantle') + 2.1, t);
    headBubble(fallHero, camU, 'is that iron', st('outcore') + 1.0, st('outcore') + 3.4, t);
    headBubble(fallHero, camU, 'wheee', st('float') + 0.6, st('float') + 1.8, t);
  } else if (s.scene === 'xsec') {
    if (s.key === 'map') {
      const pg = toScreen(hp.set(0, R_E, 30), camX); if (pg) marker(pg, 'you (Germany)', showA, '#ff9f1c', 1);
      const pp = toScreen(hp.set(0, -R_E, 30), camX); if (pp) marker(pp, 'Pacific Ocean', smooth((ls - 2.6) / 0.3), '#7fd8ff', 1);
      const pc = toScreen(hp.set(0, 0, 30), camX); if (pc) marker(pc, 'center', smooth((ls - 1.6) / 0.3), '#ffffff', -1);
    } else {
      const p = toScreen(youDot.position, camX); if (p) marker(p, 'you', showA, '#ff9f1c', 1);
    }
    if (s.key === 'forever') { const n = Math.floor(ls * 30 / HALF); txt(`trips: ${n}`, W / 2, 420, 84, { weight: 900, color: '#ffd23f', alpha: smooth(ls / 0.3) }); }
  } else if (s.scene === 'ocean') {
    if (s.key === 'arrive') { const p = toScreen(gull.position, camO); if (p && t > st('arrive') + 1.7) marker(p, 'local seagull', smooth((ls - 1.7) / 0.3) * (1 - smooth((ls - 3.0) / 0.25)), '#ffffff', 1); }
    headBubble(oHero, camO, 'made it!', st('arrive') + 3.6, st('arrive') + 4.6, t);
    headBubble(oHero, camO, 'NOOO', st('grab') + 0.5, st('grab') + 1.1, t);
  }
  // title
  txt('What if you jumped into a', W / 2, 190, 66, { weight: 800 });
  txt('hole through the Earth?', W / 2, 268, 66, { weight: 800 });
  // stats
  const tau = simTime(t);
  if (tau != null && s.scene !== 'yard') readout(tau, smooth(ls / 0.25));
  if (s.key === 'back') readout(84.4, smooth((ls - 2.2) / 0.3) * 0 + 0);
  // BOMBOCLAT
  const sh = shoutAt(t);
  if (sh) {
    const age = t - sh.t, len = shoutLen(sh), pop = 1 + 0.35 * Math.max(0, 1 - age / 0.12), fade = 1 - smooth((age - (len - 0.25)) / 0.25);
    const slow = sh.rate < 0.7, big = sh.key === 'grab';
    if (age < len) {
      ctx.save(); ctx.translate(W / 2 + Math.sin(t * 61) * (big ? 12 : 4), 1065); ctx.rotate((sh.i % 2 ? 1 : -1) * 0.05);
      if (slow) ctx.scale(1.15, 0.85);
      txt(slow ? 'BOOOMBOOOCLAAAT...' : 'BOMBOCLAT!', 0, 0, (big ? 140 : 96) * pop, { weight: 900, color: big ? '#ff3b3b' : slow ? '#ff9f9f' : '#ffd23f', alpha: fade, maxW: 960 });
      ctx.restore();
    }
    if (sh.echo) for (let k = 1; k <= 2; k++) { const ea = age - k * 0.4; if (ea > 0 && ea < len) { const a = (1 - smooth((ea - (len - 0.3)) / 0.3)) * (k === 1 ? 0.55 : 0.3); txt('bomboclat...', W / 2, 1065 - 110 * k, 64 - 12 * k, { weight: 900, color: '#ffd23f', alpha: a }); } }
  }
  // captions
  const a = smooth(ls / 0.18), off = (1 - a) * 22;
  txt(s.top, W / 2, 1190 + off, 56, { weight: 700, color: '#eee', alpha: a });
  const bigCol = s.key === 'normal' || s.key === 'back' ? '#80ed99' : s.key === 'grab' || s.key === 'center' ? '#ff6b6b' : '#ffd23f';
  txt(s.big, W / 2, 1300 + off, 124, { weight: 900, color: bigCol, alpha: a });
  s.label.split('\n').forEach((line, i) => line && txt(line, W / 2, 1412 + i * 64 + off, 52, { weight: 700, alpha: a }));
  // transitions
  const cut = t0 => { if (t > t0 - 0.25 && t < t0) { ctx.fillStyle = `rgba(0,0,0,${smooth((t - t0 + 0.25) / 0.25)})`; ctx.fillRect(0, 0, W, H); } if (t >= t0 && t < t0 + 0.35) { ctx.fillStyle = `rgba(0,0,0,${1 - smooth((t - t0) / 0.35)})`; ctx.fillRect(0, 0, W, H); } };
  ['map', 'float', 'mantle', 'outcore', 'center', 'slow', 'arrive', 'back', 'forever'].forEach(k => cut(st(k)));
  if (s.key === 'jump' && ls > 1.88 && ls < 2.1) { ctx.fillStyle = `rgba(0,0,0,${0.6 * (1 - (ls - 1.88) / 0.22)})`; ctx.fillRect(0, 0, W, H); }
  if (s.key === 'center' && ls > 1.35 && ls < 1.7) { ctx.fillStyle = `rgba(255,240,200,${0.6 * (1 - (ls - 1.35) / 0.35)})`; ctx.fillRect(0, 0, W, H); }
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
  const bird = tt => { const o = ac.createOscillator(), g = gain(0.0001); o.type = 'triangle'; o.frequency.setValueAtTime(2600, tt); o.frequency.exponentialRampToValueAtTime(1900, tt + 0.12); env(g, tt, 0.03, 0.01, 0.12); o.connect(g); g.connect(comp); o.start(tt); o.stop(tt + 0.2); };
  // yard ambience
  const yardAmb = (a, b) => { const n = src(brown, true), lp = biq('lowpass', 500), g = gain(0.06); n.connect(lp); lp.connect(g); g.connect(comp); n.start(at(a)); n.stop(at(b)); for (let tt = a + 0.4; tt < b - 0.3; tt += 0.8 + r() * 0.5) bird(at(tt)); };
  yardAmb(0, st('map')); yardAmb(st('back'), st('forever'));
  // jump: hop + falling whoosh into the hole
  thump(at(st('jump') + 1.35), 0.4, 160, 70, 0.15);
  { const fl = noiseShot(at(st('jump') + 1.7), 2.5, 'bandpass', 900, 1.2, 0.3, 0.4); fl.frequency.exponentialRampToValueAtTime(180, at(st('jump') + 4.2)); }
  // map: soft swoosh + line drawing
  { const fl = noiseShot(at(st('map') + 0.7), 2.6, 'bandpass', 300, 1, 0.15, 0.8); fl.frequency.exponentialRampToValueAtTime(1600, at(st('map') + 3.3)); }
  tone(at(st('map') + 3.4), 660, 0.5, 0.1); tone(at(st('map') + 3.55), 990, 0.6, 0.08);
  // tunnel: rushing roar that follows your speed
  {
    const n = src(white, true), bp = biq('bandpass', 300, 0.7), g = gain(0); n.connect(bp); bp.connect(g); g.connect(comp);
    const rum = src(brown, true), lp = biq('lowpass', 120), g2 = gain(0); rum.connect(lp); lp.connect(g2); g2.connect(comp);
    for (let x = T_TUN0; x < T_TUN1; x += 0.1) { const v = speedAt(simTime(x) ?? 0) / VMAX; bp.frequency.setValueAtTime(250 + 1500 * v, at(x)); g.gain.setValueAtTime(0.06 + 0.22 * v, at(x)); g2.gain.setValueAtTime(0.3 + 0.6 * v, at(x)); }
    g.gain.setValueAtTime(0, at(T_TUN1)); g2.gain.setValueAtTime(0, at(T_TUN1));
    n.start(at(T_TUN0)); n.stop(at(T_TUN1 + 0.1)); rum.start(at(T_TUN0)); rum.stop(at(T_TUN1 + 0.1));
  }
  // heat crackles in mantle + core
  for (let x = st('mantle'); x < T_TUN1; x += 0.07 + r() * 0.12) noiseShot(at(x), 0.04, 'highpass', 3000, 0.7, 0.05 + r() * 0.05, 0.002);
  // magnetic hum in the outer core
  { const o = ac.createOscillator(), g = gain(0); o.type = 'sawtooth'; o.frequency.value = 55; const lp = biq('lowpass', 300); o.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.08, at(st('outcore') + 0.2), 0.4); g.gain.setTargetAtTime(0, at(st('center')), 0.1); o.start(at(st('outcore'))); o.stop(at(st('center') + 0.5)); }
  // center: whoosh-boom past the middle
  { const c = st('center') + 1.35; thump(at(c), 0.8, 90, 30, 0.9); noiseShot(at(c), 1.2, 'lowpass', 2500, 0.7, 0.5, 0.01); }
  // slow: falling tone
  tone(at(st('slow') + 0.4), 440, 3.4, 0.08, 'triangle', 180);
  // ocean: waves + gulls
  {
    const n = src(brown, true), lp = biq('lowpass', 600), g = gain(0.0); n.connect(lp); lp.connect(g); g.connect(comp);
    for (let x = st('arrive'); x < st('back'); x += 0.1) g.gain.setValueAtTime(0.25 + 0.2 * Math.sin(x * 1.3), at(x));
    g.gain.setValueAtTime(0, at(st('back'))); n.start(at(st('arrive'))); n.stop(at(st('back') + 0.1));
  }
  for (const o of [0.6, 1.0, 2.6, 4.0]) { tone(at(st('arrive') + o), 1300, 0.25, 0.05, 'sawtooth', 900); tone(at(st('arrive') + o + 0.28), 1200, 0.3, 0.04, 'sawtooth', 850); }
  { const fl = noiseShot(at(st('arrive') + 2.6), 1.0, 'bandpass', 200, 1, 0.25, 0.6); fl.frequency.exponentialRampToValueAtTime(1200, at(st('arrive') + 3.8)); }
  for (const o of [0.32, 0.48, 0.64]) tone(at(st('grab') + o), 1800, 0.04, 0.15, 'square', 900); // peck peck peck
  { const fl = noiseShot(at(st('grab') + 0.9), 3.0, 'bandpass', 1200, 1, 0.3, 0.2); fl.frequency.exponentialRampToValueAtTime(150, at(st('grab') + 4)); }
  // back home: pop out + plop + drips
  { const fl = noiseShot(at(st('back') + 0.6), 1.3, 'bandpass', 200, 1, 0.3, 0.8); fl.frequency.exponentialRampToValueAtTime(1500, at(st('back') + 1.9)); }
  thump(at(st('back') + 2.55), 0.5, 140, 50, 0.25);
  for (let i = 0; i < 8; i++) tone(at(st('back') + 2.7 + i * 0.25 + r() * 0.1), 1600 + r() * 500, 0.06, 0.04, 'sine', 600);
  // forever: whoosh back and forth
  for (let k = 0; k < 4; k++) { const tt = st('forever') + k * (HALF / 30); const fl = noiseShot(at(tt + 0.1), HALF / 30 - 0.1, 'bandpass', 300, 1, 0.22, HALF / 60); fl.frequency.exponentialRampToValueAtTime(1500, at(tt + HALF / 60)); fl.frequency.exponentialRampToValueAtTime(300, at(tt + HALF / 30)); }
  // shouts (+ echoes down the hole)
  for (const sh of SHOUTS) {
    if (!buf) break;
    const reps = sh.echo ? [[0, 0.95], [0.4, 0.4], [0.8, 0.18]] : [[0, sh.key === 'grab' ? 1.3 : 0.9]];
    for (const [d, gv] of reps) { const s = src(buf); s.playbackRate.value = sh.rate * (d ? 0.97 : 1); const g = gain(gv); const lp = biq('lowpass', d ? 2200 : 18000); s.connect(lp); lp.connect(g); g.connect(comp); s.start(at(sh.t + d)); s.stop(at(Math.min(sh.end, sh.t + d + SHOUT_DUR / sh.rate + 0.05))); }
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
    rec.onstop = () => { const name = `hole_through_earth.${mime.includes('mp4') ? 'mp4' : 'webm'}`; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(chunks, { type: mime })); a.download = name; a.click(); statusEl.textContent = `saved ${name}`; };
    rec.start(250);
  }
  mode = record ? 'rec' : 'play';
}
function finish() { if (rec && rec.state !== 'inactive') rec.stop(); rec = null; mode = null; ac.close(); ac = null; playBtn.disabled = recBtn.disabled = false; }
playBtn.onclick = () => start(false); recBtn.onclick = () => start(true);
function frame(t) {
  const sc = stageAt(t).scene;
  if (t >= T_FLASH) { updateXsec(t); renderer.render(xsec, camX); }
  else if (sc === 'tunnel') { updateTunnel(t); renderer.render(tunnel, camU); }
  else if (sc === 'xsec') { updateXsec(t); renderer.render(xsec, camX); }
  else if (sc === 'ocean') { updateOcean(t); renderer.render(ocean, camO); }
  else { updateYard(t); renderer.render(yard, camY); }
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
