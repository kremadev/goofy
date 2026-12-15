/* =====================  park (meters)  ===================== */
const park = new THREE.Scene();
const SKY = new THREE.Color(0x8ecbff), HAZE = new THREE.Color(0xb7cbdc);
park.background = SKY.clone(); park.fog = new THREE.Fog(SKY.clone(), 70, 420);
const cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 3000);
const hemi = new THREE.HemisphereLight(0xdff0ff, 0x5a7a4a, 1.15); park.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dd, 2.3); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 90 });
park.add(sun, sun.target);
const trees = [], windows = [], flames = [];
const POND = new THREE.Vector3(9, 0, 1.5);
let cake;
{
  const g = new THREE.Mesh(new THREE.PlaneGeometry(1600, 900), M(0x7cc46b)); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; park.add(g);
  const rc = document.createElement('canvas'); rc.width = 256; rc.height = 64; const y = rc.getContext('2d');
  y.fillStyle = '#50555c'; y.fillRect(0, 0, 256, 64); y.fillStyle = '#f2f2f2'; y.fillRect(0, 29, 128, 6);
  const rt = new THREE.CanvasTexture(rc); rt.colorSpace = THREE.SRGBColorSpace; rt.wrapS = THREE.RepeatWrapping; rt.repeat.set(1600 / 6, 1);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(1600, 7), new THREE.MeshStandardMaterial({ map: rt, roughness: 0.9 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, -9); road.receiveShadow = true; park.add(road);
  const r = rng(7), COLS = [0xf4e1c1, 0xe8b4a0, 0xb8c4d6, 0xd8d0f0, 0xf2c57c, 0xc9e4ca, 0xa8dadc, 0xf6bd60];
  const winM = M(0x3d5a80);
  for (let x = -90; x < 120; x += 8) {
    const w2 = 5 + r() * 2.5, h = 5 + r() * 9, z = -22 - r() * 3;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w2, h, 6).translate(0, h / 2, 0), M(COLS[Math.floor(r() * 8)])); b.position.set(x, 0, z); b.castShadow = b.receiveShadow = true; park.add(b);
    for (let wy = 1.6; wy < h - 1; wy += 2.4) for (let wx = -w2 / 2 + 1.1; wx < w2 / 2 - 0.6; wx += 1.6) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.1, 0.05), winM); m.position.set(x + wx, wy, z + 3.03); park.add(m); windows.push({ m, x: x + wx, y: wy, z: z + 3.03, ph: r() * 6 }); }
    const roof = new THREE.Mesh(new THREE.ConeGeometry(w2 * 0.75, 2.2, 4).rotateY(Math.PI / 4).translate(0, 1.1, 0), M(0xa0523d)); roof.position.set(x, h, z); roof.castShadow = true; park.add(roof);
  }
  const trunkG = new THREE.CylinderGeometry(0.12, 0.18, 1.3, 6).translate(0, 0.65, 0), leaf = new THREE.IcosahedronGeometry(1, 0).translate(0, 2, 0);
  for (let x = -60; x < 90; x += 4.6 + r() * 2) { const g2 = new THREE.Group(); g2.add(new THREE.Mesh(trunkG, M(0x7a5230)), new THREE.Mesh(leaf, M(0x4caf50))); g2.children.forEach(m => m.castShadow = true); g2.position.set(x, 0, -14 - r() * 2); g2.scale.setScalar(1.1 + r() * 0.7); park.add(g2); trees.push({ g: g2, ph: r() * 6 }); }
  // pond
  const pond = new THREE.Mesh(new THREE.CircleGeometry(3.2, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x3a8fd0, roughness: 0.2, metalness: 0.1 })); pond.position.copy(POND).setY(0.02); park.add(pond);
  const edge = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.5, 40).rotateX(-Math.PI / 2), M(0x9a8c74)); edge.position.copy(POND).setY(0.025); park.add(edge);
  // picnic table + cake
  const table = new THREE.Group();
  table.add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.07, 0.9).translate(0, 0.75, 0), M(0x9c6644)));
  for (const [x, z] of [[-0.75, -0.35], [0.75, -0.35], [-0.75, 0.35], [0.75, 0.35]]) table.add(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.75, 0.07).translate(x, 0.375, z), M(0x7a5230)));
  table.children.forEach(m => { m.castShadow = true; m.receiveShadow = true; }); table.position.set(-3.2, 0, -1.2); park.add(table);
  cake = new THREE.Group();
  cake.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 20).translate(0, 0.08, 0), M(0xf7d6e0)));
  cake.add(new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.03, 20).translate(0, 0.16, 0), M(0xe5383b)));
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2, cx = Math.cos(a) * 0.12, cz = Math.sin(a) * 0.12;
    cake.add(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 6).translate(cx, 0.21, cz), M([0x4ea8de, 0xffd23f, 0x80ed99, 0xf15bb5, 0xffffff][i])));
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.04, 8).translate(0, 0.02, 0), new THREE.MeshBasicMaterial({ color: 0xffa62b }));
    f.position.set(cx, 0.25, cz); cake.add(f);
    const gl = glowSprite(0xff8c1a, 0.08); gl.position.set(cx, 0.27, cz); cake.add(gl);
    flames.push({ f, gl, ph: i * 1.3 });
  }
  cake.position.set(-3.2, 0.785, -1.2); park.add(cake);
}
function makeCar(color) {
  const g = new THREE.Group();
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  add(new THREE.BoxGeometry(4.2, 0.75, 1.8), M(color), 0, 0.72, 0);
  add(new THREE.BoxGeometry(2.3, 0.62, 1.64), M(0x2b3a4a), -0.25, 1.4, 0);
  add(new THREE.BoxGeometry(2.4, 0.1, 1.72), M(color), -0.25, 1.75, 0);
  const wg = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 12).rotateX(Math.PI / 2);
  for (const [x, z] of [[1.3, 0.86], [1.3, -0.86], [-1.3, 0.86], [-1.3, -0.86]]) add(wg, M(0x1b1b1b), x, 0.36, z);
  return g;
}
const car = makeCar(0xe63946); park.add(car);
const plane = new THREE.Group(); let prop;
{
  const add = (geo, c, x, y, z) => { const o = new THREE.Mesh(geo, M(c)); o.position.set(x, y, z); o.castShadow = true; plane.add(o); return o; };
  add(new THREE.CapsuleGeometry(0.75, 5.2, 4, 10).rotateZ(Math.PI / 2), 0xf2f4f7, 0, 1.6, 0);
  add(new THREE.BoxGeometry(1.6, 0.14, 11), 0xffd23f, 0.4, 1.9, 0);
  add(new THREE.BoxGeometry(1.0, 1.5, 0.12).translate(0, 0.75, 0), 0xe63946, -3.0, 1.9, 0);
  add(new THREE.BoxGeometry(0.9, 0.1, 3.4), 0xffd23f, -3.0, 1.75, 0);
  add(new THREE.BoxGeometry(1.0, 0.45, 1.0), 0x2b3a4a, 0.9, 2.25, 0);
  for (const z of [-0.9, 0.9]) add(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 10).rotateX(Math.PI / 2), 0x1b1b1b, 0.6, 0.3, z);
  add(new THREE.BoxGeometry(0.06, 0.9, 0.06), 0x555555, 0.6, 0.75, 0.9).position.z = 0.9;
  add(new THREE.BoxGeometry(0.06, 0.9, 0.06), 0x555555, 0.6, 0.75, -0.9);
  prop = add(new THREE.BoxGeometry(0.06, 2.2, 0.2), 0x333333, 3.45, 1.6, 0);
  park.add(plane);
}
const hero = makePerson(0xff6b2c, 0x1d3557, 0xf1c27d); park.add(hero.root);
const friend = makePerson(0x4ea8de, 0x333333, 0x8d5524); park.add(friend.root);
const diver = makePerson(0x80ed99, 0x2b2d42, 0xf1c27d); park.add(diver.root);
// cardboard wings on the hero's arms
const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.15, 0.7).translate(0, -0.55, -0.12), M(0xc8a26b)); hero.shL.add(wingL);
const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.15, 0.7).translate(0, -0.55, -0.12), M(0xc8a26b)); hero.shR.add(wingR);
[wingL, wingR].forEach(w => { w.castShadow = true; });
// friend's cap
const cap = new THREE.Group();
{ cap.add(new THREE.Mesh(new THREE.SphereGeometry(0.235, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), M(0xe63946))); const bill = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.03, 0.22), M(0xe63946)); bill.position.set(0, 0.01, 0.25); cap.add(bill); cap.children.forEach(m => m.castShadow = true); park.add(cap); }
// ball
const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 2), M(0xf2f2f2)); ball.castShadow = true; park.add(ball);
const ballGlow = glowSprite(0xffffff, 0.9); park.add(ballGlow);
// leaves for the breeze
const LEAF_N = 60;
const leaves = Array.from({ length: LEAF_N }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.09), new THREE.MeshStandardMaterial({ color: 0x5aa84a, side: THREE.DoubleSide })); park.add(m); return m; });
const leafSeed = []; { const r = rng(66); for (let i = 0; i < LEAF_N; i++) leafSeed.push([r() * 30 - 16, 0.3 + r() * 4, r() * 10 - 8, r() * 6, r()]); }
// birds that flee the shout
const birds = [];
{ const r = rng(12); for (let i = 0; i < 12; i++) { const b = new THREE.Group(); const wg = new THREE.BoxGeometry(0.35, 0.03, 0.12); const l = new THREE.Mesh(wg, M(0x222222)), rr = new THREE.Mesh(wg, M(0x222222)); l.position.x = -0.17; rr.position.x = 0.17; b.add(l, rr); b.add(new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 4), M(0x222222))); park.add(b); birds.push({ b, l, rr, x: -12 + r() * 24, z: -14 - r() * 2, y: 2.4 + r(), vx: r() * 6 - 3, vy: 4 + r() * 3, ph: r() * 6 }); } }
// splash
const drops = Array.from({ length: 30 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 4), new THREE.MeshStandardMaterial({ color: 0x9fd6ff, roughness: 0.2 })); park.add(m); return m; });
const dropSeed = []; { const r = rng(90); for (let i = 0; i < 30; i++) { const a = r() * Math.PI * 2; dropSeed.push([Math.cos(a) * (1 + r() * 2), 4 + r() * 4, Math.sin(a) * (1 + r() * 2)]); } }
// "you can see the air": slow floating motes
const MOTE_N = 700, motePos = new Float32Array(MOTE_N * 3), moteBase = [];
{ const r = rng(321); for (let i = 0; i < MOTE_N; i++) moteBase.push([r() * 44 - 16, r() * 34, r() * 22 - 12, r() * 6]); }
const moteGeo = new THREE.BufferGeometry(); moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 4, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false }));
park.add(motes);
const dizzy = [0, 1, 2].map(() => { const s = glowSprite(0xffd23f, 0.22); park.add(s); return s; });

/* =====================  per-frame  ===================== */
const tmp = new THREE.Vector3();
// thick-air throw: v=35 m/s at 35°, baseball drag scaled up for visibility of the arc
const THROW = { x: 0.5, y: 1.9, v: 35, ang: 35 * Math.PI / 180, k: 0.5 * 12.25 * 0.35 * (Math.PI * 0.074 * 0.074 / 4) / 0.145 };
function throwPos(dt) {
  let x = THROW.x, y = THROW.y, vx = THROW.v * Math.cos(THROW.ang), vy = THROW.v * Math.sin(THROW.ang); const h = 0.002;
  for (let s = 0; s < dt; s += h) { if (y <= 0.14) { y = 0.14; break; } const sp = Math.hypot(vx, vy); vx -= THROW.k * sp * vx * h; vy -= (9.81 + THROW.k * sp * vy) * h; x += vx * h; y += vy * h; }
  return [x, Math.max(0.14, y)];
}
const THROW_LAND = (() => { let lo = 0; for (let d = 0; d < 6; d += 0.01) { const [x, y] = throwPos(d); if (y <= 0.14 && d > 0.2) return x; lo = x; } return lo; })();
const flapA = (t, f, amp) => amp * Math.sin(t * f);
function setArms(p, zl, zr, xl = 0, xr = 0) { p.shL.rotation.set(xl, 0, zl); p.shR.rotation.set(xr, 0, zr); }
function setLegs(p, l, r) { p.hipL.rotation.set(l, 0, 0); p.hipR.rotation.set(r, 0, 0); }
function update(t) {
  const s = stageAt(t), ls = t - s.start, env = shoutEnv(t), k = thk(t);
  // air look
  park.fog.color.copy(SKY).lerp(HAZE, k); park.background.copy(park.fog.color);
  park.fog.near = lerp(70, 18, k); park.fog.far = lerp(420, 150, k);
  motes.material.opacity = 0.75 * k;
  for (let i = 0; i < MOTE_N; i++) { const [x, y, z, ph] = moteBase[i]; motePos.set([x + 0.4 * Math.sin(t * 0.3 + ph) + (s.key === 'breeze' ? ((ls * 9 + ph * 3) % 30) - 15 : 0), y + 0.3 * Math.sin(t * 0.4 + ph * 2), z + 0.4 * Math.cos(t * 0.25 + ph)], i * 3); }
  moteGeo.attributes.position.needsUpdate = true;
  // defaults
  hero.root.position.set(0, 1, 0.3); hero.root.rotation.set(0, 0.3, 0); setArms(hero, -0.12, 0.12); setLegs(hero, 0, 0); hero.head.rotation.set(-0.1 - 0.3 * env, 0, 0);
  friend.root.position.set(2.4, 1, -0.5); friend.root.rotation.set(0, -0.7, 0); setArms(friend, -0.12, 0.12); setLegs(friend, 0, 0); friend.head.rotation.set(-0.1, 0, 0);
  hero.mouth.scale.set(1 + 1.2 * env, 0.3 + 2.0 * env, 0.45); friend.mouth.scale.set(1, 0.3, 0.45);
  diver.root.visible = false; wingL.visible = wingR.visible = false; ball.visible = ballGlow.visible = false;
  plane.position.set(-200, 0, -10.5); car.position.set(-200, 0, -7.5);
  drops.forEach(d => d.visible = false); dizzy.forEach(d => d.visible = false);
  birds.forEach(b => { b.b.position.set(b.x, b.y, b.z); b.b.rotation.set(0, b.ph, 0); });
  windows.forEach(w => w.m.position.set(w.x, w.y, w.z));
  trees.forEach(tr => tr.g.rotation.set(0, 0, 0.02 * k * Math.sin(t * 2 + tr.ph)));
  leaves.forEach(l => l.visible = false);
  flames.forEach(fl => { fl.f.scale.setScalar(1); fl.gl.scale.setScalar(0.08); });
  let capOn = true;
  let pos = [1.2, 2.0, 7.6], look = [1.2, 1.0, -0.3];

  if (s.key === 'normal' || s.key === 'count') {
    hero.head.rotation.y = 0.15 * Math.sin(t * 0.9); friend.head.rotation.y = -0.1 * Math.sin(t * 0.7);
  } else if (s.key === 'thick') {
    const look2 = ls > 0.5 ? Math.sin((ls - 0.5) * 2.4) : 0;
    hero.head.rotation.y = 0.6 * look2; friend.head.rotation.y = -0.5 * look2;
    setArms(hero, -0.5 - 0.2 * Math.sin(t * 3), 0.5 + 0.2 * Math.sin(t * 3 + 1), -0.4, -0.4);
    pos = [1.0, 2.0, 7.0];
  } else if (s.key === 'breathe') {
    const w = Math.sin(t * 2.3), w2 = Math.sin(t * 1.7 + 1);
    hero.root.position.x = 0.25 * w; hero.root.rotation.z = 0.14 * w2; hero.root.rotation.y = 0.3 + 0.3 * Math.sin(t * 1.1);
    setArms(hero, -0.5 - 0.3 * w, 0.5 + 0.3 * w2); setLegs(hero, 0.25 * w, -0.25 * w);
    hero.head.rotation.set(-0.1 - 0.3 * env, 0, 0.3 * w2);
    friend.root.rotation.z = -0.08 * Math.sin(t * 1.9); friend.head.rotation.z = 0.2 * Math.sin(t * 2.1);
    hero.head.getWorldPosition(tmp);
    dizzy.forEach((d, i) => { d.visible = true; const a = t * 4 + i * 2.09; d.position.set(tmp.x + Math.cos(a) * 0.35, tmp.y + 0.3 + 0.05 * Math.sin(a * 2), tmp.z + Math.sin(a) * 0.35); });
  } else if (s.key === 'breeze') {
    const w = smooth((ls - 0.3) / 0.8);
    hero.root.rotation.set(0, 0.6, 0.28 * w); hero.root.position.x = -0.15 * w;
    setArms(hero, -0.3, 0.3, -1.9 * w, -1.7 * w); setLegs(hero, -0.3 * w, 0.35 * w);
    friend.root.rotation.set(0, -0.7, 0.2 * w + 0.03 * Math.sin(t * 13) * w); friend.root.position.x = 2.4 + 0.5 * smooth((ls - 1.0) / 2) ;
    setArms(friend, -0.3, 2.6 * smooth((ls - 0.9) / 0.3) * (ls < 2.4 ? 1 : 0.3), 0, 0);
    trees.forEach(tr => tr.g.rotation.set(0, 0, -w * (0.45 + 0.1 * Math.sin(t * 9 + tr.ph))));
    leaves.forEach((l, i) => { const [x, y, z, ph, sp] = leafSeed[i]; l.visible = w > 0.2; l.position.set(((x + ls * (14 + sp * 8)) % 30) - 12, y + Math.sin(t * 3 + ph) * 0.4, z); l.rotation.set(ph + t * 6, ph * 2 + t * 4, 0); });
    if (ls > 0.9) { capOn = false; const c = ls - 0.9; cap.position.set(2.5 + c * 7 + c * c * 3, 2.75 + 2.2 * c - 0.3 * c * c, -0.5 - 0.5 * c); cap.rotation.set(c * 7, c * 3, c * 5); }
  } else if (s.key === 'ball') {
    const tl = 0.9, wind = smooth(ls / 0.5) * (1 - smooth((ls - tl) / 0.15));
    setArms(hero, -0.12, 0.2, 0, ls < tl ? -2.8 * wind : lerp(-2.8, -0.9, smooth((ls - tl) / 0.15)));
    hero.root.rotation.y = Math.PI / 2 - 0.3;
    friend.root.position.set(-1.6, 1, -1.4); friend.root.rotation.set(0, 1.3, 0);
    friend.head.rotation.y = 0.4;
    ball.visible = ballGlow.visible = true;
    if (ls < tl) { hero.shR.updateMatrixWorld(true); ball.position.set(0.3, 2.4, 0.3); }
    else { const [x, y] = throwPos(ls - tl); ball.position.set(x, y, 0.3); }
    ballGlow.position.copy(ball.position);
    pos = [12.5, 4.5, 36]; look = [12.5, 3.4, 0];
  } else if (s.key === 'plane') {
    const v = 25, x = -75 + v * ls;
    const lift = Math.max(0, x + 8), y = 0.05 * Math.pow(lift, 1.6), pitch = lift > 0 ? Math.atan(0.08 * Math.pow(lift, 0.6)) : 0;
    plane.position.set(x, y, -10.5); plane.rotation.set(0, 0, pitch * 0.7); prop.rotation.x = t * 40;
    car.position.set(x - 3, 0, -6.8);
    hero.root.rotation.y = -0.4; friend.root.rotation.y = -0.6;
    hero.head.rotation.y = clamp(-x * 0.03, -0.9, 0.9); friend.head.rotation.y = clamp(-x * 0.03, -0.9, 0.9);
    pos = [5.5, 2.3, 7.5]; look = [-2.5, 3.0, -9];
  } else if (s.key === 'fire') {
    const big = smooth((ls - 0.6) / 0.35);
    flames.forEach(fl => { const fk = 1 + big * (18 + 4 * Math.sin(t * 23 + fl.ph)); fl.f.scale.set(1 + big * 4, fk, 1 + big * 4); fl.gl.scale.setScalar(0.08 + big * (0.7 + 0.1 * Math.sin(t * 17 + fl.ph))); });
    friend.root.position.set(-3.55, 1, -2.25); friend.root.rotation.set(-0.25 * big, 0.15, 0);
    hero.root.position.set(-2.4, 1, -2.1); hero.root.rotation.set(0, -0.2, 0);
    setArms(friend, -0.3 - 1.4 * big, 0.3 + 1.4 * big, -0.6 * big, -0.6 * big);
    setArms(hero, -0.2, 0.2 + 1.2 * big, 0, -1.2 * big);
    friend.mouth.scale.set(1.6, 0.3 + 1.6 * big, 0.45);
    pos = [-2.75, 1.75, 1.4]; look = [-3.05, 1.2, -1.5];
  } else if (s.key === 'sound') {
    hero.root.rotation.y = Math.PI + 0.1;
    setArms(hero, -0.6 - 0.6 * env, 0.6 + 0.6 * env, -0.4, -0.4);
    const cov = smooth((ls - 0.8) / 0.2);
    friend.root.position.set(2.2, 1, -0.6); friend.root.rotation.y = -0.6 + 0.3 * cov;
    setArms(friend, -2.6 * cov, 2.6 * cov, -0.4 * cov, -0.4 * cov);
    const sh = clamp(env * 1.5);
    windows.forEach(w => w.m.position.set(w.x + 0.05 * sh * Math.sin(t * 90 + w.ph), w.y + 0.05 * sh * Math.cos(t * 77 + w.ph), w.z));
    trees.forEach(tr => tr.g.rotation.set(0, 0, 0.08 * sh * Math.sin(t * 40 + tr.ph)));
    const bt = ls - 1.0;
    if (bt > 0) birds.forEach(b => { b.b.position.set(b.x + b.vx * bt, b.y + b.vy * bt, b.z - 2 * bt); const f = Math.sin(t * 30 + b.ph); b.l.rotation.z = 0.7 * f; b.rr.rotation.z = -0.7 * f; });
    pos = [1.0, 1.8, 4.6]; look = [0, 4.2, -20];
  } else if (s.key === 'wings') {
    const g = smooth((ls - 0.2) / 0.6), up = smooth((ls - 0.9) / 0.5), f = ls > 1.8 ? Math.sin((ls - 1.8) * 9) * 0.35 : 0;
    wingL.visible = wingR.visible = g > 0.01; wingL.scale.setScalar(Math.max(0.01, g)); wingR.scale.setScalar(Math.max(0.01, g));
    setArms(hero, lerp(-0.12, -1.5, up) + f, lerp(0.12, 1.5, up) - f);
    hero.root.rotation.y = 0.15;
    friend.head.rotation.y = 0.2;
    pos = [0.9, 2.0, 7.6]; look = [0.9, 1.3, -0.3];
  } else if (s.key === 'fly') {
    wingL.visible = wingR.visible = true;
    const k2 = smooth((ls - 0.5) / 4.1), hx = 4.5 * k2, hy = 1 + 12 * Math.pow(k2, 1.15) + 0.15 * Math.sin(t * 9);
    const f = Math.sin(t * 13) * 0.75;
    hero.root.position.set(hx, hy, 0.3); hero.root.rotation.set(0, 0.2, -0.1 * k2);
    setArms(hero, -1.35 + f, 1.35 - f); setLegs(hero, 0.25 * Math.sin(t * 6), -0.25 * Math.sin(t * 6));
    friend.root.rotation.y = -1.0; friend.head.rotation.x = -0.6 * k2; setArms(friend, -0.2, 2.6 * smooth((ls - 0.8) / 0.4));
    pos = [hx + 1.4, hy + 0.9, 8.2]; look = [hx + 0.3, hy - 0.1, 0];
  } else if (s.key === 'sky') {
    wingL.visible = wingR.visible = true;
    const hx = 6 + 0.25 * ls, hy = 25 + 0.25 * Math.sin(t * 1.5);
    const f = Math.sin(t * 7) * 0.55;
    hero.root.position.set(hx, hy, 0.3); hero.root.rotation.set(0, 0.35, 0);
    setArms(hero, -1.35 + f, 1.35 - f); setLegs(hero, 0.15, -0.15);
    diver.root.visible = true;
    diver.root.position.set(8.0, 33 - 3.0 * ls, -1.2); diver.root.rotation.set(0.25, -0.3 + 0.1 * Math.sin(t), 0.1 * Math.sin(t * 0.8));
    setArms(diver, -2.2, 2.2, -0.3, -0.3); setLegs(diver, 0.4, -0.4); diver.head.rotation.set(0.1, -0.5, 0);
    friend.root.position.set(2.4, -50, -0.5);
    pos = [4.0, 26.6, 8.0]; look = [6.6, 25.0, -0.6];
  } else if (s.key === 'end') {
    const tf = 0.75, hit = tf + Math.sqrt((15 - 0.35) / 4.9);
    let hy, hx = 9, kind = 'fall';
    wingL.visible = wingR.visible = true;
    if (ls < tf) hy = 15 + 0.15 * Math.sin(t * 9);
    else if (ls < hit) hy = 15 - 4.9 * (ls - tf) * (ls - tf);
    else { hy = 0.35 + 0.06 * Math.sin((ls - hit) * 6); kind = 'pond'; }
    hero.root.position.set(hx, hy, POND.z); hero.root.rotation.set(0, 0.5, ls > tf && ls < hit ? 0.3 * Math.sin(t * 5) : 0);
    const f = Math.sin(t * (ls < hit ? 26 : 3)) * (ls < hit ? 0.9 : 0.15);
    if (kind === 'pond') { setArms(hero, -1.45 + f, 1.45 - f); wingL.rotation.x = 0.3; wingR.rotation.x = 0.3; }
    else { setArms(hero, -1.35 + f, 1.35 - f); setLegs(hero, 0.5 * Math.sin(t * 15), -0.5 * Math.sin(t * 15)); }
    friend.root.position.set(5.4, 1, 0.6); friend.root.rotation.y = 0.9; friend.head.rotation.x = ls < hit ? -0.5 : -0.05;
    if (ls > hit) drops.forEach((d, i) => { const dt = ls - hit, [vx, vy, vz] = dropSeed[i], y = 0.3 + vy * dt - 4.9 * dt * dt; d.visible = y > 0; d.position.set(POND.x + vx * dt * 0.8, y, POND.z + vz * dt * 0.8); });
    const cy = Math.max(2.4, hy * 0.85 + 1.0);
    pos = [5.6, cy, 12.0]; look = [8.6, Math.max(0.9, hy * 0.92), POND.z];
  }
  wingL.rotation.x = s.key === 'end' && ls > 2.4 ? 0.3 : 0; wingR.rotation.x = wingL.rotation.x;
  // cap
  if (capOn && !(s.key === 'breeze')) { friend.head.updateMatrixWorld(true); }
  if (capOn) { friend.root.updateMatrixWorld(true); friend.head.getWorldPosition(tmp); cap.position.set(tmp.x, tmp.y + 0.06, tmp.z); cap.rotation.set(friend.root.rotation.x, friend.root.rotation.y + friend.head.rotation.y, friend.root.rotation.z); }
  if (stageIndex(t) > STAGES.indexOf(stage('breeze'))) cap.position.set(0, -50, 0);
  cam.position.set(...pos); cam.lookAt(...look);
  sun.target.position.set(look[0], 0, Math.max(-8, look[2]));
  sun.position.set(sun.target.position.x + 9, 21 + (s.key === 'sky' ? 25 : s.key === 'fly' || s.key === 'end' ? 8 : 0), sun.target.position.z + 13);
  sun.shadow.camera.far = 120;
}

/* =====================  HUD extras  ===================== */
function drawHUD(t) {
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
  if (t >= T_FLASH) {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    const a1 = smooth((t - T_MORAL) / 0.35), a2 = smooth((t - T_MORAL - 0.45) / 0.35);
    txt('Moral of the story:', W / 2, 880 - (1 - a1) * 20, 64, { weight: 600, color: '#111', stroke: false, alpha: a1 });
    txt('flapping is not a flight plan.', W / 2, 990 - (1 - a2) * 20, 84, { weight: 900, color: '#111', stroke: false, alpha: a2 });
    return;
  }
  const s = stageAt(t), ls = t - s.start, showA = smooth((ls - 0.5) / 0.3);
  // bubbles
  headBubble(friend, cam, 'nice day', 0.8, 2.6, t);
  headBubble(hero, cam, 'why is the air... thick', st('thick') + 1.2, st('thick') + 3.2, t);
  headBubble(hero, cam, 'hehehehe', st('breathe') + 0.3, st('breathe') + 1.5, t);
  headBubble(friend, cam, 'bro u good', st('breathe') + 1.5, st('breathe') + 2.6, t);
  headBubble(friend, cam, 'MY HAT', st('breeze') + 1.0, st('breeze') + 2.4, t);
  headBubble(friend, cam, 'is it racing that car', st('plane') + 2.9, st('plane') + 4.5, t);
  headBubble(friend, cam, 'happy birthd- AAA', st('fire') + 0.9, st('fire') + 2.6, t);
  headBubble(hero, cam, 'my eyebrows', st('fire') + 2.7, st('fire') + 4.3, t);
  headBubble(hero, cam, 'trust me', st('wings') + 1.3, st('wings') + 2.7, t);
  headBubble(friend, cam, 'bro no', st('wings') + 2.8, st('wings') + 4.3, t);
  headBubble(hero, cam, 'IM FLYING', st('fly') + 1.0, st('fly') + 2.3, t);
  headBubble(diver, cam, 'this is so slow', st('sky') + 0.9, st('sky') + 2.7, t);
  headBubble(hero, cam, 'same', st('sky') + 2.8, st('sky') + 4.1, t);
  headBubble(hero, cam, 'glub', st('end') + 2.7, st('end') + 3.5, t);
  headBubble(friend, cam, 'bro...', st('end') + 3.6, st('end') + 4.8, t);
  // markers
  if (s.key === 'thick') { const p = toScreen(hp.set(-1.5, 3.2, 1.5), cam); if (p) marker(p, 'that\'s air', smooth((ls - 1.2) / 0.3) * (1 - smooth((ls - 3.6) / 0.3)), '#ffffff', -1); }
  if (s.key === 'ball') {
    const p = toScreen(hp.set(THROW_LAND, 0.2, 0.3), cam);
    const lk = smooth((ls - 2.2) / 0.3);
    if (p) marker(p, '25 m', lk, '#ffd23f', -1);
    txt('normal air: 80 m →', W - 40, 1060, 50, { weight: 900, color: '#80ed99', align: 'right', alpha: lk });
    const pb = toScreen(ball.position, cam); if (pb && ls < 2.2) marker(pb, 'ball', smooth((ls - 0.3) / 0.3), '#ffffff', 1);
  }
  if (s.key === 'plane') { const p = toScreen(hp.copy(car.position).setY(1.8), cam); if (p && p[0] > 40 && p[0] < W - 40) marker(p, 'car: 90 km/h', smooth((ls - 1.4) / 0.3) * (1 - smooth((ls - 3.6) / 0.3)), '#ffd23f'); }
  if (s.key === 'wings') { wingR.getWorldPosition(hp); hp.y -= 0.2; hp.x += 0.5; const p = toScreen(hp, cam); if (p) marker(p, 'cardboard', smooth((ls - 0.9) / 0.3) * (1 - smooth((ls - 2.6) / 0.3)), '#c8a26b', 1); }
  // title + air badge
  txt('What if air was', W / 2, 190, 66, { weight: 800 });
  txt('10× thicker?', W / 2, 268, 66, { weight: 800 });
  {
    const k = thk(t), lab = k > 0.5 ? 'air: 12 kg/m³' : 'air: 1.2 kg/m³';
    ctx.save(); ctx.font = `900 40px ${F}`; const w = ctx.measureText(lab).width + 50; ctx.fillStyle = k > 0.5 ? 'rgba(229,56,59,0.9)' : 'rgba(0,0,0,0.5)';
    ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, 322, w, 64, 32); ctx.fill(); ctx.restore();
    txt(lab, W / 2, 355, 40, { weight: 900, color: '#fff', stroke: false });
  }
  // countdown
  if (s.key === 'count') {
    const kk = Math.floor(ls / 1.05);
    if (kk < 3) { const a = ls - kk * 1.05; txt(String(3 - kk), W / 2, 760, 300 * (1 + 0.3 * Math.max(0, 1 - a / 0.15)), { weight: 900, color: '#ffd23f', alpha: 1 - smooth((a - 0.8) / 0.25) }); }
  }
  // BOMBOCLAT
  const sh = shoutAt(t);
  if (sh) {
    const age = t - sh.t, len = shoutLen(sh), pop = 1 + 0.35 * Math.max(0, 1 - age / 0.12), fade = 1 - smooth((age - (len - 0.25)) / 0.25);
    const slow = sh.rate < 0.7, big = sh.big;
    ctx.save(); ctx.translate(W / 2 + Math.sin(t * 61) * (big ? 16 : 4), 1065); ctx.rotate((sh.i % 2 ? 1 : -1) * 0.05);
    if (slow) ctx.scale(1.15, 0.85);
    txt(slow ? 'BOOOMBOOOCLAAAT...' : 'BOMBOCLAT!', 0, 0, (big ? 150 : 96) * pop, { weight: 900, color: big ? '#ff3b3b' : slow ? '#ff9f9f' : '#ffd23f', alpha: fade, maxW: slow ? 820 : 980 });
    ctx.restore();
  }
  // captions
  const a = smooth(ls / 0.18), off = (1 - a) * 22;
  txt(s.top, W / 2, 1190 + off, 56, { weight: 700, color: '#eee', alpha: a });
  const bigCol = s.key === 'normal' ? '#80ed99' : s.key === 'end' || s.key === 'fire' ? '#ff6b6b' : s.key === 'fly' ? '#80ed99' : '#ffd23f';
  txt(s.big, W / 2, 1300 + off, 124, { weight: 900, color: bigCol, alpha: a });
  s.label.split('\n').forEach((line, i) => line && txt(line, W / 2, 1412 + i * 64 + off, 52, { weight: 700, alpha: a }));
  // transitions
  const cut = t0 => { if (t > t0 - 0.25 && t < t0) { ctx.fillStyle = `rgba(0,0,0,${smooth((t - t0 + 0.25) / 0.25)})`; ctx.fillRect(0, 0, W, H); } if (t >= t0 && t < t0 + 0.35) { ctx.fillStyle = `rgba(0,0,0,${1 - smooth((t - t0) / 0.35)})`; ctx.fillRect(0, 0, W, H); } };
  ['ball', 'plane', 'fire', 'sound', 'wings', 'sky', 'end'].forEach(k => cut(st(k)));
  if (t > T_THICK && t < T_THICK + 0.35) { ctx.fillStyle = `rgba(150,200,255,${0.6 * (1 - (t - T_THICK) / 0.35)})`; ctx.fillRect(0, 0, W, H); }
  if (t > T_NORM && t < T_NORM + 0.35) { ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - (t - T_NORM) / 0.35)})`; ctx.fillRect(0, 0, W, H); }
  if (t > T_FLASH - 0.5) { ctx.fillStyle = `rgba(255,255,255,${smooth((t - T_FLASH + 0.5) / 0.5)})`; ctx.fillRect(0, 0, W, H); }
}
