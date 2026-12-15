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
  const pole = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.06).translate(0, 2.6, 0.62), M(0x777777)); potty.add(pole);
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
  const end = s.key === 'end';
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
  else if (s.key === 'gather') { const k = smooth(ls / 3.8); pos = [lerp(0.9, 0, k), lerp(1.9, 160, k), lerp(4.6, 60, k)]; look = [0, 0, lerp(-2, -20, k)]; }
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
    const px = -160 + 75 * ls;
    plane.position.set(px, 55 + 4 * ls, -35); plane.rotation.set(0, 0, 0.08);
    hero.head.rotation.set(-0.7, 0.2, 0); friend.head.rotation.set(-0.7, -0.2, 0);
    pos = [1.0, 1.4, 4.6]; look = [-1, 9, -12];
  }
  else if (end) {
    hero.root.position.set(0.5, 1, -1.6); hero.root.rotation.set(0, 0, 0);
    hero.shL.rotation.set(0, 0, -0.35); hero.shR.rotation.set(0, 0, 0.35); hero.head.rotation.set(0.15, 0, 0);
    pos = [1.0, 2.0, 5.2]; look = [0.5, 1.9, -3];
  }
  cam.up.set(...up); cam.position.set(...pos); cam.lookAt(...look);
  sun.target.position.set(0, 0, -2); sun.position.set(9, 21, 13);
}
function updateSpace(t) {
  const s = stageAt(t), ls = t - s.start;
  earth.rotation.set(0.25, -0.35 + t * 0.03, 0);
  if (s.key === 'zoom') {
    const k = smooth(clamp((ls - 0.2) / 3.4)), d = 1.004 + 3.2 * Math.pow(10, -4.2 * k);
    crowdDot.updateMatrixWorld(true); crowdDot.getWorldPosition(tmp);
    const n = tmp.clone().normalize();
    camS.position.copy(n).multiplyScalar(d).add(new THREE.Vector3(0, 0.0, 0)); camS.up.set(0, 1, 0); camS.lookAt(tmp);
  } else { camS.position.set(0, 0.25, 4.0); camS.up.set(0, 1, 0); camS.lookAt(0, -0.28, 0); }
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
    headBubble(hero, cam, 'i jumped for nothing', st('end') + 1.4, st('end') + 3.4, t);
    if (s.key === 'gather') { const p = toScreen(hp.set(0, 1.9, 0), cam); if (p) marker(p, 'you', smooth((ls - 2.6) / 0.3), '#ff9f1c', 1); }
    if (s.key === 'jump' && t > LAUNCH + PEAK_T * SLOW) txt('*freeze frame*', W / 2, 420, 52, { weight: 800, color: '#fff', alpha: smooth((t - LAUNCH - PEAK_T * SLOW) / 0.3) });
    if (s.key === 'home') { const p = toScreen(hp.set(0, 1, -40), cam); if (p) marker(p, 'everyone', showA, '#ffd23f', 1); }
    if (s.key === 'leave') { const p = toScreen(plane.position, cam); if (p && p[0] > 80 && p[0] < W - 80) marker(p, 'seats: 300', smooth((ls - 1.0) / 0.3), '#ffffff', 1); }
    if (s.key === 'toilet') { const p = toScreen(hp.set(2.6, 2.4, -2.6), cam); if (p) marker(p, 'the only toilet', smooth((ls - 2.3) / 0.3), '#7fd8ff', -1); }
    if (s.key === 'phones') { const p = toScreen(hp.set(-5, 21, -9), cam); if (p) marker(p, 'dying', smooth((ls - 1.0) / 0.3), '#9fd6ff', 1); }
  } else {
    if (s.key === 'earth') {
      const p = toScreen(hp.set(0, 1.0, 0).applyMatrix4(earth.matrixWorld), camS);
      if (p) { const a = smooth((ls - 0.8) / 0.3); marker(p, 'moved this much:', a, '#ffd23f', 1); txt('(not visible)', p[0] + 100, p[1] - 50, 40, { weight: 800, color: '#ccc', align: 'left', alpha: a }); }
    }
    if (s.key === 'back') { const p = toScreen(hp.set(0, 1.0, 0).applyMatrix4(earth.matrixWorld), camS); if (p) marker(p, 'moved back', showA, '#80ed99', 1); }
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
