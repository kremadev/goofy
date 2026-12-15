/* =====================  noise helpers  ===================== */
function hash3(x, y, z) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const f = v => v * v * (3 - 2 * v), xf = f(x - xi), yf = f(y - yi), zf = f(z - zi);
  let v = 0;
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) v += hash3(xi + a, yi + b, zi + c) * (a ? xf : 1 - xf) * (b ? yf : 1 - yf) * (c ? zf : 1 - zf);
  return v;
}
const fbm = (x, y, z) => vnoise(x, y, z) * 0.55 + vnoise(x * 2.1, y * 2.1, z * 2.1) * 0.3 + vnoise(x * 4.3, y * 4.3, z * 4.3) * 0.15;
const RING_BANDS = [];
{ const r = rng(91); let x = 1.25; while (x < 2.3) { const w = 0.02 + r() * 0.05; RING_BANDS.push([x, Math.min(x + w, 2.3), (x < 1.4 ? 0.3 : 0.7) * (0.7 + r() * 0.4), [0xb8a48a, 0x9a8a78, 0xc9b79c, 0x8a7a6a][Math.floor(r() * 4)]]); x += w; } }
function makeRing() {
  const g = new THREE.Group(), mats = [];
  for (const [a, b, op, col] of RING_BANDS) { const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false }); g.add(new THREE.Mesh(new THREE.RingGeometry(a, b, 200, 1).rotateX(-Math.PI / 2), m)); mats.push([m, op]); }
  g.userData.setA = k => mats.forEach(([m, op]) => m.opacity = op * k); return g;
}

/* =====================  field  ===================== */
const field = new THREE.Scene();
const SKY_DAY = new THREE.Color(0x8ecbff), SKY_NIGHT = new THREE.Color(0x0a1230), SKY_DAWN = new THREE.Color(0xff9a6a), SKY_POLE = new THREE.Color(0xcfe3f2);
field.background = SKY_DAY.clone(); field.fog = new THREE.Fog(SKY_DAY.clone(), 60, 600);
const cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 4000);
const hemi = new THREE.HemisphereLight(0xdff0ff, 0x5a7a4a, 1.2); field.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dd, 2.2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 90 });
field.add(sun, sun.target);
const grassMat = new THREE.MeshStandardMaterial({ color: 0x6fb85e, roughness: 1 });
const sandMat = new THREE.MeshStandardMaterial({ color: 0xe8d39a, roughness: 1 });
const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 1 });
const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), grassMat); groundMesh.rotation.x = -Math.PI / 2; groundMesh.receiveShadow = true; field.add(groundMesh);
const trees = new THREE.Group(), palms = new THREE.Group(); field.add(trees, palms);
const PALM_SEED = [];
{
  const r = rng(12);
  for (let i = 0; i < 46; i++) {
    const a = r() * Math.PI * 2, d = 14 + r() * 110, tr = new THREE.Group(), h = 3 + r() * 4;
    tr.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, h, 6).translate(0, h / 2, 0), M(0x6b4a2b)));
    tr.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + r() * 1.4, 0).translate(0, h + 1, 0), M(0x3f8a43)));
    tr.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); trees.add(tr);
  }
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI * 2, d = 6 + r() * 40, h = 5 + r() * 3, p = new THREE.Group();
    p.add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, h, 6).translate(0, h / 2, 0), M(0x8a6a42)));
    for (let k = 0; k < 6; k++) { const leaf = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.5).translate(1.2, 0, 0), M(0x3c9a4a)); leaf.position.y = h; leaf.rotation.set(0, k * 1.05, -0.35); p.add(leaf); }
    p.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); palms.add(p); PALM_SEED.push([p.position.clone(), 0.3 + r() * 0.8, r() * 6.28]);
  }
  for (const g of [trees, palms]) g.traverse(o => { if (o.isMesh) o.castShadow = true; });
}
const holdTree = new THREE.Group();
{ holdTree.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 4.5, 8).translate(0, 2.25, 0), M(0x6b4a2b))); holdTree.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.7, 0).translate(0, 5.3, 0), M(0x3f8a43))); holdTree.traverse(o => { if (o.isMesh) o.castShadow = true; }); field.add(holdTree); }
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
{
  const r = rng(77), n = 3000, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = 0.02 + r() * 0.98, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * s * 1500, u * 1500, Math.sin(a) * s * 1500], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  field.add(new THREE.Points(g, starMat));
}
const skySun = glowSprite(0xfff1a8, 80); skySun.material.fog = false; field.add(skySun);
const skySunCore = new THREE.Mesh(new THREE.SphereGeometry(7, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff8d8, fog: false })); field.add(skySunCore);
// sand/pebbles flying up at the equator
const SANDN = 500, sandPos = new Float32Array(SANDN * 3), sandSeed = [];
{ const r = rng(55); for (let i = 0; i < SANDN; i++) sandSeed.push([r() * 30 - 15, r() * 26 - 20, r() * 3, 0.6 + r() * 1.2]); }
const sandGeo = new THREE.BufferGeometry(); sandGeo.setAttribute('position', new THREE.BufferAttribute(sandPos, 3));
const sandPts = new THREE.Points(sandGeo, new THREE.PointsMaterial({ color: 0xd9c28a, size: 0.08 })); field.add(sandPts);
const hero = makePerson(0xff6b2c, 0x1d3557, 0xf1c27d); field.add(hero.root);
const friend = makePerson(0x4ea8de, 0x333333, 0x8d5524); field.add(friend.root);
const crowd = [];
{
  const r = rng(33), shirts = [0xe63946, 0x2a9d8f, 0xe9c46a, 0x8338ec, 0x3a86ff, 0xff006e, 0x06d6a0, 0xf77f00], skins = [0xf1c27d, 0x8d5524, 0xc68642, 0xe0ac69, 0xffdbac];
  for (let i = 0; i < 34; i++) { const p = makePerson(shirts[i % 8], 0x333333, skins[i % 5]); const a = r() * 6.28, d = 1.4 + Math.sqrt(r()) * 7; p.root.userData.base = [Math.cos(a) * d, Math.sin(a) * d - 2.5, r() * 6.28]; field.add(p.root); crowd.push(p); }
}
const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.06, 6, 14), M(0xe63946)); scarf.rotation.x = Math.PI / 2; scarf.position.set(0, 1.44, 0); hero.g.add(scarf);
const bed = new THREE.Group();
{ bed.add(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.4, 2.2).translate(0, 0.2, 0), M(0x8b5a2b))); bed.add(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.15, 2.1).translate(0, 0.47, 0), M(0xffffff))); bed.add(new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.12, 1.3).translate(0, 0.58, 0.35), M(0x4ea8de))); bed.add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.14, 0.35).translate(0, 0.6, -0.8), M(0xf2f2f2))); bed.traverse(o => { if (o.isMesh) o.castShadow = true; }); field.add(bed); }

/* =====================  space  ===================== */
const space = new THREE.Scene(); space.background = new THREE.Color(0x02030a);
const camS = new THREE.PerspectiveCamera(45, W / H, 0.01, 5000);
space.add(new THREE.AmbientLight(0xffffff, 0.3));
const sunS = new THREE.DirectionalLight(0xfff4e0, 2.8); sunS.position.set(-6, 2, 6); space.add(sunS);
{
  const r = rng(5150), n = 2500, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * s * 900, u * 900, Math.sin(a) * s * 900], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  space.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false })));
}
const earthTilt = new THREE.Group(); space.add(earthTilt); earthTilt.rotation.z = -0.18;
const earthSquash = new THREE.Group(); earthTilt.add(earthSquash);
const earth = new THREE.Group(); earthSquash.add(earth);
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
}
const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.04, 48, 32), new THREE.MeshBasicMaterial({ color: 0x6fb3ff, transparent: true, opacity: 0.14, side: THREE.BackSide })); earthSquash.add(atmo);
const waterBulge = new THREE.Mesh(new THREE.SphereGeometry(1.0, 64, 48), new THREE.MeshStandardMaterial({ color: 0x2f7fd0, roughness: 0.3, transparent: true, opacity: 0.85 })); earthSquash.add(waterBulge);
const eqLine = new THREE.Mesh(new THREE.TorusGeometry(1.015, 0.012, 6, 128), new THREE.MeshBasicMaterial({ color: 0xffd23f })); eqLine.rotation.x = Math.PI / 2; earthSquash.add(eqLine);
const spinArrows = [];
for (let i = 0; i < 3; i++) { const a = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 10), new THREE.MeshBasicMaterial({ color: 0xffd23f })); earthTilt.add(a); spinArrows.push(a); }
const ringE = makeRing(); earthTilt.add(ringE);
const SPRAYN = 900, sprayPos = new Float32Array(SPRAYN * 3), spraySeed = [];
{ const r = rng(17); for (let i = 0; i < SPRAYN; i++) spraySeed.push([r() * 6.283, r(), (r() - 0.5) * 0.12, 0.5 + r()]); }
const sprayGeo = new THREE.BufferGeometry(); sprayGeo.setAttribute('position', new THREE.BufferAttribute(sprayPos, 3));
const sprayMat = new THREE.PointsMaterial({ color: 0x9fd6ff, size: 0.035, transparent: true, opacity: 0.9 });
const spray = new THREE.Points(sprayGeo, sprayMat); earthTilt.add(spray);

/* =====================  per-frame  ===================== */
const tmp = new THREE.Vector3(), cA = new THREE.Color();
function setSky(col, near, far) { field.background.copy(col); field.fog.color.copy(col); field.fog.near = near; field.fog.far = far; }
// sun position for a day phase (0..1): 0 = sunrise east, 0.25 = noon, 0.5 = sunset, >0.5 = night
function daySky(ph) {
  const a = ph * Math.PI * 2, el = Math.sin(a); // elevation factor
  skySun.position.set(Math.cos(a) * 260, el * 180 + 10, -250); skySunCore.position.copy(skySun.position);
  skySun.visible = skySunCore.visible = el > -0.05;
  const day = smooth((el + 0.1) / 0.35), dawn = Math.max(0, 1 - Math.abs(el) / 0.25) * 0.8;
  cA.copy(SKY_NIGHT).lerp(SKY_DAY, day).lerp(SKY_DAWN, dawn * 0.6); setSky(cA, 60, 600);
  hemi.intensity = lerp(0.18, 1.2, day); sun.intensity = lerp(0.05, 2.2, day); starMat.opacity = 1 - day;
  sun.position.set(Math.cos(a) * 20, Math.max(2, el * 22), 6);
}
function updateField(t) {
  const s = stageAt(t), ls = t - s.start, env = shoutEnv(t), k = s.key;
  const snowy = k === 'pole' || k === 'end';
  groundMesh.material = k === 'equator' ? sandMat : snowy ? snowMat : grassMat;
  trees.visible = !snowy && k !== 'equator'; palms.visible = k === 'equator'; holdTree.visible = k === 'germany';
  sandPts.visible = k === 'equator'; bed.visible = k === 'sleep'; scarf.visible = snowy;
  crowd.forEach(p => p.root.visible = snowy);
  hemi.color.set(0xdff0ff); hemi.groundColor.set(0x5a7a4a); sun.color.set(0xfff2dd); starMat.opacity = 0;
  skySun.visible = skySunCore.visible = false;
  if (k === 'sunrise') daySky(0.02 + ls / 2.2);
  else if (k === 'sleep') daySky(0.25 + ls / 1.6);
  else { hemi.intensity = 1.2; sun.intensity = 2.2; sun.position.set(-9, 21, 13); setSky(snowy ? SKY_POLE : SKY_DAY, 60, 600);
    if (k === 'normal' || k === 'germany') { skySun.visible = skySunCore.visible = true; skySun.position.set(-50, 70, -220); skySunCore.position.copy(skySun.position); } }
  hero.root.position.set(0, 1, 0); hero.root.rotation.set(0, 0.3, 0);
  friend.root.position.set(1.2, 1, -0.3); friend.root.rotation.set(0, -0.4, 0);
  pose(hero, 'stand', t, env); pose(friend, 'stand', t + 1);
  hero.head.rotation.set(-0.1, 0, 0); friend.head.rotation.set(-0.1, 0, 0);
  let pos = [0.9, 1.6, 6.0], look = [0.3, 2.0, -6], roll = 0;
  if (k === 'normal') {
    hero.root.rotation.y = 0.5; hero.shR.rotation.set(-0.2, 0, 0.4);
    pos = [lerp(1.4, 0.9, smooth(ls / 4.2)), 1.6, 6.0]; look = [0.2, 2.2, -6];
  } else if (k === 'sunrise') {
    hero.head.rotation.set(-0.35, 0, 0); friend.head.rotation.set(-0.35, 0, 0);
    hero.root.rotation.y = Math.PI; friend.root.rotation.y = Math.PI;
    pos = [0.6, 1.3, 7.5]; look = [0.2, 6, -20];
  } else if (k === 'equator') {
    const lift = ls < 1.0 ? 0 : 0.5 * 2.2 * Math.pow(ls - 1.0, 2);
    hero.root.position.y = 1 + lift; friend.root.position.y = 1 + lift * 0.85;
    pose(hero, 'flail', t, env); pose(friend, 'flail', t + 0.7, 0);
    hero.root.rotation.set(0.3 * Math.sin(t * 2), 0.3, 0.4 * Math.sin(t * 1.5)); friend.root.rotation.set(0.4 * Math.sin(t * 1.7), -0.4, 0.3 * Math.sin(t * 2.2));
    palms.children.forEach((p, i) => { const [b, sp, ph] = PALM_SEED[i]; const l = ls < 1.6 ? 0 : 0.5 * sp * 2.4 * Math.pow(ls - 1.6, 2); p.position.set(b.x, l, b.z); p.rotation.set(l * 0.05 * Math.sin(ph), 0, l * 0.06 * Math.cos(ph)); });
    for (let i = 0; i < SANDN; i++) { const [x, z, d, sp] = sandSeed[i]; const l = ls < d * 0.5 + 0.6 ? 0 : sp * 2.5 * Math.pow(ls - d * 0.5 - 0.6, 2); sandPos.set([x, 0.05 + l, z], i * 3); }
    sandGeo.attributes.position.needsUpdate = true;
    const camUp = Math.min(lift, 6) * 0.8;
    pos = [0.9, 1.5 + camUp * 0.6, 7.0]; look = [0.4, 2.4 + camUp, -6];
  } else if (k === 'germany') {
    // effective "down" points south (+x on screen); hero slides, friend hugs a tree
    holdTree.position.set(1.6, 0, -0.6);
    friend.root.position.set(1.25, 1, -0.6); friend.root.rotation.set(0, Math.PI / 2, -0.55);
    friend.shL.rotation.set(-1.5, 0, -0.3); friend.shR.rotation.set(-1.5, 0, 0.3);
    const sl = ls < 0.8 ? 0 : 0.5 * 1.6 * Math.pow(ls - 0.8, 2);
    hero.root.position.set(-1.2 + sl, 1, 0.4); hero.root.rotation.set(0, Math.PI / 2, -0.55); pose(hero, 'flail', t * 1.3, env);
    pos = [lerp(0.8, 2.2, smooth(ls / 4.6)), 1.7, 6.6]; look = [lerp(0.5, 2.4, smooth(ls / 4.6)), 1.6, -6]; roll = -0.35 * smooth((ls - 0.3) / 1.0);
  } else if (k === 'pole') {
    crowd.forEach((p, i) => { const [x, z, ph] = p.root.userData.base; p.root.position.set(x, 1, z); p.root.rotation.set(0, ph, 0); pose(p, 'stand', t + ph, 0); p.shL.rotation.z = -0.2; });
    hero.root.position.set(0, 1, 1.6); friend.root.position.set(1.0, 1, 1.3); hero.root.rotation.y = 0.2; friend.root.rotation.y = -0.3;
    hero.shL.rotation.set(-1.2, 0, 0.6); hero.shR.rotation.set(-1.2, 0, -0.6);
    pos = [lerp(0.6, 1.4, smooth(ls / 4.4)), lerp(2.4, 4.0, smooth(ls / 4.4)), lerp(7.0, 9.5, smooth(ls / 4.4))]; look = [0.3, 1.0, -3];
  } else if (k === 'sleep') {
    bed.position.set(0, 0, 0); bed.rotation.y = 0.0;
    const up = Math.floor(ls / 0.8) % 2 === 1; // up every time the "day" restarts
    hero.root.position.set(0, up ? 1.0 : 1.62, up ? 0.9 : -0.25); hero.root.rotation.set(up ? 0 : -Math.PI / 2, 0, 0);
    if (up) { pose(hero, 'flail', t, env); }
    friend.root.visible = false;
    pos = [2.6, 2.6, 4.6]; look = [0, 0.8, 0];
  } else if (k === 'end') {
    crowd.forEach((p, i) => { const [x, z, ph] = p.root.userData.base; p.root.position.set(x * 0.6, 1, z * 0.6 + 1); p.root.rotation.set(0, ph, 0); pose(p, 'stand', t + ph, 0); p.shL.rotation.set(-1.2, 0, 0.6); p.shR.rotation.set(-1.2, 0, -0.6); });
    hero.root.position.set(0, 1, 2.8); friend.root.position.set(0.9, 1, 2.6); hero.root.rotation.y = 0.15;
    hero.head.rotation.set(-0.1 - 0.2 * env, 0, 0); hero.shL.rotation.set(-1.2, 0, 0.6); hero.shR.rotation.set(-1.2, 0, -0.6);
    pos = [0.5, lerp(2.4, 3.0, smooth(ls / 4.0)), lerp(8.6, 9.6, smooth(ls / 4.0))]; look = [0.3, 1.3, -2];
  }
  cam.position.set(...pos); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(...look);
  sun.target.position.set(0, 0, 0);
}
function updateSpace(t) {
  const s = stageAt(t), ls = t - s.start, k = s.key;
  let spinRate = 0.25;
  if (k === 'spin') spinRate = lerp(0.25, 6, smooth((ls - 1.0) / 1.2));
  else spinRate = 6;
  // integrate-free: rotation as a function of time
  earth.rotation.y = 0.25 * t + (t > st('spin') + 1.0 ? 5.75 * Math.max(0, t - st('spin') - 1.6) + 2.2 * smooth(clamp((t - st('spin') - 1.0) / 0.6)) : 0);
  earthSquash.scale.set(1, 1, 1); waterBulge.visible = false; eqLine.visible = k === 'spin' || k === 'problem';
  spinArrows.forEach(a => a.visible = k === 'spin' || k === 'problem'); ringE.visible = false; spray.visible = false;
  atmo.material.opacity = 0.14;
  spinArrows.forEach((a, i) => { const ang = -earth.rotation.y * 0.15 + i * 2.094 + t * 1.5; a.position.set(Math.cos(ang) * 1.07, 0, -Math.sin(ang) * 1.07); a.rotation.set(Math.PI / 2, 0, 0); a.rotation.set(0, 0, 0); a.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tmp.set(-Math.sin(ang), 0, -Math.cos(ang))); });
  let pos = [0, 0.3, 8.5], look = [0, -0.2, 0];
  if (k === 'oceans' || k === 'air') {
    const g = k === 'oceans' ? smooth((ls - 0.4) / 2.6) : 1;
    waterBulge.visible = true; waterBulge.scale.set(1.0 + 0.09 * g, 1.0 - 0.25 * g, 1.0 + 0.09 * g); waterBulge.material.opacity = 0.85;
    spray.visible = true; sprayMat.color.set(k === 'oceans' ? 0x9fd6ff : 0xdff3ff); sprayMat.opacity = k === 'oceans' ? 0.9 * smooth((ls - 2.0) / 0.6) : 0.8;
    for (let i = 0; i < SPRAYN; i++) { const [a0, ph, y, sp] = spraySeed[i]; const u = ((ph + t * 0.35 * sp) % 1); const r = 1.1 + u * 1.8; const a = a0 - u * 1.5 - t * 0.4; sprayPos.set([Math.cos(a) * r, y * (1 + u), -Math.sin(a) * r], i * 3); }
    sprayGeo.attributes.position.needsUpdate = true;
    if (k === 'air') atmo.material.opacity = lerp(0.14, 0.02, smooth(ls / 3.0));
    pos = [0, 1.4, 8.4]; look = [0, -1.1, 0];
  } else if (k === 'squish') {
    const g = smooth((ls - 0.4) / 2.2);
    earthSquash.scale.set(1 + 0.28 * g, 1 - 0.32 * g, 1 + 0.28 * g); waterBulge.visible = false;
    spray.visible = true; sprayMat.color.set(0x9a8a78); sprayMat.opacity = smooth((ls - 1.8) / 0.6);
    for (let i = 0; i < SPRAYN; i++) { const [a0, ph, y, sp] = spraySeed[i]; const u = ((ph + t * 0.3 * sp) % 1); const r = 1.3 + u * 1.2; const a = a0 - u * 1.2 - t * 0.4; sprayPos.set([Math.cos(a) * r, y * 0.6, -Math.sin(a) * r], i * 3); }
    sprayGeo.attributes.position.needsUpdate = true; atmo.material.opacity = 0.02;
    pos = [0, 1.4, 8.4]; look = [0, -1.1, 0];
  } else if (k === 'rings') {
    earthSquash.scale.set(1.28, 0.68, 1.28); ringE.visible = true; ringE.userData.setA(smooth((ls - 0.3) / 1.4)); ringE.scale.setScalar(1.0); atmo.material.opacity = 0.02;
    pos = [0, 2.2, 8.0]; look = [0, -1.1, 0];
  } else if (k === 'problem') { pos = [0, 0.3, 9.0]; look = [0, 0.35, 0]; }
  camS.up.set(0, 1, 0); camS.position.set(...pos); camS.lookAt(...look);
}

/* =====================  HUD  ===================== */
function arrow(x, y, dx, dy, col, a, lw = 14) {
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx * 0.82, y + dy * 0.82); ctx.stroke();
  const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L; ctx.beginPath(); ctx.moveTo(x + dx, y + dy); ctx.lineTo(x + dx - ux * 46 - uy * 30, y + dy - uy * 46 + ux * 30); ctx.lineTo(x + dx - ux * 46 + uy * 30, y + dy - uy * 46 - ux * 30); ctx.closePath(); ctx.fill(); ctx.restore();
}
function drawHUD(t) {
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
  if (t >= T_FLASH) {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    const a1 = smooth((t - T_MORAL) / 0.35), a2 = smooth((t - T_MORAL - 0.45) / 0.35);
    txt('Moral of the story:', W / 2, 880 - (1 - a1) * 20, 64, { weight: 600, color: '#111', stroke: false, alpha: a1 });
    txt('24 hours is perfect.', W / 2, 990 - (1 - a2) * 20, 84, { weight: 900, color: '#111', stroke: false, alpha: a2 });
    return;
  }
  const s = stageAt(t), ls = t - s.start, k = s.key, showA = smooth((ls - 0.5) / 0.3);
  if (s.scene === 'field') {
    headBubble(friend, cam, 'days are so long', st('normal') + 0.6, st('normal') + 2.1, t);
    headBubble(hero, cam, 'i could fix that', st('normal') + 2.3, st('normal') + 4.0, t);
    headBubble(friend, cam, 'GOOD MORNING?', st('sunrise') + 0.3, st('sunrise') + 1.6, t);
    headBubble(hero, cam, 'good night??', st('sunrise') + 1.8, st('sunrise') + 3.0, t);
    headBubble(friend, cam, 'not letting go', st('germany') + 1.4, st('germany') + 3.2, t);
    headBubble(hero, cam, "it's crowded", st('pole') + 1.6, st('pole') + 3.6, t);
    headBubble(hero, cam, 'brb, waking up', st('sleep') + 1.6, st('sleep') + 2.4, t);
    headBubble(hero, cam, 'i miss 24 hours', st('end') + 2.4, st('end') + 3.9, t);
    if (k === 'sunrise') { const hr = Math.floor(clamp(ls / 4.4) * 120); const hh = String(6 + Math.floor(hr / 60)).padStart(2, '0'), mm = String(hr % 60).padStart(2, '0'); txt(hh + ':' + mm, W / 2, 430, 84, { weight: 900, color: '#ffd23f', alpha: 1 }); }
    if (k === 'germany') { const a = smooth((ls - 0.6) / 0.3); arrow(W / 2 - 230, 540, 420, 40, '#ff6b6b', a); txt('new "down"', W / 2, 470, 54, { weight: 900, color: '#ff6b6b', alpha: a }); }
    if (k === 'equator' && ls > 2.0) txt('gravity: lost', W / 2, 430, 64, { weight: 900, color: '#ff6b6b', alpha: smooth((ls - 2.0) / 0.3) });
    if (k === 'pole') txt('gravity: normal ✓', W / 2, 430, 60, { weight: 900, color: '#80ed99', alpha: showA });
    if (k === 'sleep') { const up = Math.floor(ls / 0.8) % 2 === 1; txt(up ? 'ALARM' : 'zzz', W / 2, 430, 84, { weight: 900, color: up ? '#ff6b6b' : '#9fd6ff', alpha: 1 }); }
  } else {
    if (k === 'problem') {
      const a = smooth((ls - 0.6) / 0.3), g = smooth((ls - 0.8) / 1.2), x0 = 170, maxW = 740;
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.roundRect(130, 380, 820, 330, 28); ctx.fill();
      ctx.fillStyle = '#80ed99'; ctx.fillRect(x0, 470, maxW * (28.4 / 40) * g, 56);
      ctx.fillStyle = '#ff6b6b'; ctx.fillRect(x0, 610, maxW * g, 56); ctx.restore();
      txt('orbit speed: 28,400 km/h', W / 2, 440, 42, { weight: 800, color: '#80ed99', alpha: a });
      txt('equator now: 40,000 km/h', W / 2, 580, 42, { weight: 800, color: '#ff6b6b', alpha: a });
    }
    if (k === 'spin') { const p = toScreen(earthTilt.localToWorld(tmp.set(1.05, 0, 0.3)), camS); if (p) marker(p, 'equator', showA, '#ffd23f', -1); }
    if (k === 'rings') txt('we already did this one', W / 2, 430, 50, { weight: 900, color: '#ffd23f', alpha: smooth((ls - 1.6) / 0.3) });
  }
  txt('What if a day', W / 2, 190, 64, { weight: 800 });
  txt('was only 1 hour?', W / 2, 268, 64, { weight: 800 });
  const sh = shoutAt(t);
  if (sh) {
    const age = t - sh.t, len = shoutLen(sh), pop = 1 + 0.35 * Math.max(0, 1 - age / 0.12), fade = 1 - smooth((age - (len - 0.25)) / 0.25);
    const slow = sh.rate < 0.7, big = sh.key === 'spin';
    ctx.save(); ctx.translate(W / 2 + Math.sin(t * 61) * (big ? 12 : 4), 1065); ctx.rotate((sh.i % 2 ? 1 : -1) * 0.05);
    if (slow) ctx.scale(1.15, 0.85);
    txt(slow ? 'BOOOMBOOOCLAAAT...' : 'BOMBOCLAT!', 0, 0, (big ? 140 : 96) * pop, { weight: 900, color: big ? '#ff3b3b' : slow ? '#ff9f9f' : '#ffd23f', alpha: fade, maxW: slow ? 820 : 980 });
    ctx.restore();
  }
  const a = smooth(ls / 0.18), off = (1 - a) * 22;
  txt(s.top, W / 2, 1190 + off, 56, { weight: 700, color: '#eee', alpha: a });
  const bigCol = ['normal', 'pole', 'rings'].includes(k) ? '#80ed99' : ['problem', 'equator', 'germany', 'sleep', 'squish'].includes(k) ? '#ff6b6b' : '#ffd23f';
  txt(s.big, W / 2, 1300 + off, s.big.length > 13 ? 104 : 124, { weight: 900, color: bigCol, alpha: a, maxW: 1000 });
  s.label.split('\n').forEach((line, i) => line && txt(line, W / 2, 1412 + i * 64 + off, 50, { weight: 700, alpha: a }));
  const cut = t0 => { if (t > t0 - 0.25 && t < t0) { ctx.fillStyle = `rgba(0,0,0,${smooth((t - t0 + 0.25) / 0.25)})`; ctx.fillRect(0, 0, W, H); } if (t >= t0 && t < t0 + 0.35) { ctx.fillStyle = `rgba(0,0,0,${1 - smooth((t - t0) / 0.35)})`; ctx.fillRect(0, 0, W, H); } };
  STAGES.slice(1).forEach(x => cut(x.start));
  if (t > T_FLASH - 0.5) { ctx.fillStyle = `rgba(255,255,255,${smooth((t - T_FLASH + 0.5) / 0.5)})`; ctx.fillRect(0, 0, W, H); }
}

