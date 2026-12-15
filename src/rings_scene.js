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

/* ---------- ring builder: bands in the local XZ plane, radii in units of Earth radius ---------- */
const RING_BANDS = [];
{
  const r = rng(91); let x = 1.11;
  while (x < 2.35) {
    const w = 0.02 + r() * 0.05, gap = x > 1.93 && x < 2.0;
    const base = gap ? 0.05 : (x < 1.3 ? 0.25 : x < 1.93 ? 0.75 : 0.55) * (0.75 + r() * 0.35);
    RING_BANDS.push([x, Math.min(x + w, 2.35), base, [0xf2e6c9, 0xe8d6b0, 0xd9c7a3, 0xf5efe0][Math.floor(r() * 4)]]);
    x += w;
  }
}
function makeRing(scale, lit) {
  const g = new THREE.Group(), mats = [];
  for (const [a, b, op, col] of RING_BANDS) {
    const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false, fog: false });
    const mesh = new THREE.Mesh(new THREE.RingGeometry(a * scale, b * scale, 256, 1).rotateX(-Math.PI / 2), m);
    mats.push([m, op, new THREE.Color(col)]); g.add(mesh);
  }
  g.userData.mats = mats;
  g.userData.setBright = (f, opMul = 1) => { for (const [m, op, c] of mats) { m.color.copy(c).multiplyScalar(f); m.opacity = op * opMul; } };
  return g;
}

/* =====================  field  ===================== */
const field = new THREE.Scene();
const SKY_DAY = new THREE.Color(0x8ecbff), SKY_NIGHT = new THREE.Color(0x0d1636), SKY_WINTER = new THREE.Color(0xb7c6d4), SKY_EQ = new THREE.Color(0x7cc4ff);
field.background = SKY_DAY.clone(); field.fog = new THREE.Fog(SKY_DAY.clone(), 60, 600);
const cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 40000);
const hemi = new THREE.HemisphereLight(0xdff0ff, 0x5a7a4a, 1.2); field.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dd, 2.2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
field.add(sun, sun.target);
const grassMat = new THREE.MeshStandardMaterial({ color: 0x6fb85e, roughness: 1 });
const sandMat = new THREE.MeshStandardMaterial({ color: 0xe8d39a, roughness: 1 });
const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 1 });
const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000), grassMat); groundMesh.rotation.x = -Math.PI / 2; groundMesh.receiveShadow = true; field.add(groundMesh);
const scenery = new THREE.Group(); field.add(scenery);
const palms = new THREE.Group(); field.add(palms);
{
  const r = rng(12);
  for (let i = 0; i < 46; i++) {
    const a = r() * Math.PI * 2, d = 14 + r() * 110;
    const tr = new THREE.Group(), h = 3 + r() * 4;
    tr.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, h, 6).translate(0, h / 2, 0), M(0x6b4a2b)));
    tr.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + r() * 1.4, 0).translate(0, h + 1, 0), M(0x3f8a43)));
    tr.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); scenery.add(tr);
  }
  for (let i = 0; i < 14; i++) {
    const a = r() * Math.PI * 2, d = 8 + r() * 40, h = 5 + r() * 3, p = new THREE.Group();
    p.add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, h, 6).translate(0, h / 2, 0), M(0x8a6a42)));
    for (let k = 0; k < 6; k++) { const leaf = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.5).translate(1.2, 0, 0), M(0x3c9a4a)); leaf.position.y = h; leaf.rotation.set(0, k * 1.05, -0.35); p.add(leaf); }
    p.rotation.z = (r() - 0.5) * 0.2; p.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); palms.add(p);
  }
  scenery.traverse(o => { if (o.isMesh) o.castShadow = true; });
  palms.traverse(o => { if (o.isMesh) o.castShadow = true; });
}
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
{
  const r = rng(77), n = 4200, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = 0.02 + r() * 0.98, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * s * 20000, u * 20000, Math.sin(a) * s * 20000], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  field.add(new THREE.Points(g, starMat));
}
// sky ring: 1 unit = 10 km, Earth radius 637.1; south is +z, north is -z
const RE = 637.1;
const skyRing = makeRing(RE, false); field.add(skyRing);
const eqLine = new THREE.Mesh(new THREE.TorusGeometry(1100, 2.2, 6, 400), new THREE.MeshBasicMaterial({ color: 0xfff6e0, fog: false })); field.add(eqLine);
function placeSkyRing(latDeg) {
  const phi = latDeg * Math.PI / 180;
  const n = new THREE.Vector3(0, Math.sin(phi), -Math.cos(phi)); // earth axis (north celestial pole)
  skyRing.position.set(0, -RE, 0); skyRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
  eqLine.position.set(0, -RE, 0); eqLine.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
}
const sunDisk = glowSprite(0xfff3b0, 70); sunDisk.material.fog = false; field.add(sunDisk);
const sunCore = new THREE.Mesh(new THREE.SphereGeometry(7, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff7d0, fog: false })); field.add(sunCore);
const SNOWN = 1400, snowPos = new Float32Array(SNOWN * 3), snowSeed = [];
{ const r = rng(55); for (let i = 0; i < SNOWN; i++) snowSeed.push([r() * 30 - 15, r() * 14, r() * 26 - 4, r() * 6.28, 0.8 + r() * 0.8]); }
const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0.95 })); field.add(snow);
const hero = makePerson(0xff6b2c, 0x1d3557, 0xf1c27d); field.add(hero.root);
const friend = makePerson(0x4ea8de, 0x333333, 0x8d5524); field.add(friend.root);
const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.06, 6, 14), M(0xe63946)); scarf.rotation.x = Math.PI / 2; scarf.position.set(0, 1.44, 0); hero.g.add(scarf);
const scarf2 = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.06, 6, 14), M(0x80ed99)); scarf2.rotation.x = Math.PI / 2; scarf2.position.set(0, 1.44, 0); friend.g.add(scarf2);
const shades = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.05), M(0x111111)); shades.position.set(0, 0.05, 0.22); hero.head.add(shades);

/* =====================  space  ===================== */
const space = new THREE.Scene(); space.background = new THREE.Color(0x02030a);
const camS = new THREE.PerspectiveCamera(45, W / H, 0.01, 5000);
space.add(new THREE.AmbientLight(0xffffff, 0.25));
const sunS = new THREE.DirectionalLight(0xfff4e0, 2.8); space.add(sunS);
{
  const r = rng(5150), n = 2500, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * s * 900, u * 900, Math.sin(a) * s * 900], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  space.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false })));
}
const earthTilt = new THREE.Group(); space.add(earthTilt);
const earth = new THREE.Group(); earthTilt.add(earth);
const earthMats = [];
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
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 }); earthMats.push(m);
  earth.add(new THREE.Mesh(geo, m));
  earthTilt.add(new THREE.Mesh(new THREE.SphereGeometry(1.03, 48, 32), new THREE.MeshBasicMaterial({ color: 0x6fb3ff, transparent: true, opacity: 0.12, side: THREE.BackSide })));
}
const spaceRing = makeRing(1, true); earthTilt.add(spaceRing);
const ringShadow = new THREE.Mesh(new THREE.SphereGeometry(1.006, 96, 32, 0, Math.PI * 2, (90 - 42) * Math.PI / 180, 26 * Math.PI / 180), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.68, depthWrite: false }));
earthTilt.add(ringShadow);
const rocket = new THREE.Group();
{
  rocket.add(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 10), M(0xf2f2f2)));
  rocket.add(new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.03, 10).translate(0, 0.05, 0), M(0xe63946)));
  const fl = glowSprite(0xffa040, 0.06); fl.position.y = -0.05; rocket.add(fl);
  earthTilt.add(rocket);
}
const sparksS = Array.from({ length: 16 }, () => { const s = glowSprite(0xfff0c0, 0.03); earthTilt.add(s); return s; });
const sparkSeed = []; { const r = rng(4); for (let i = 0; i < 16; i++) sparkSeed.push(new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize()); }

/* =====================  per-frame  ===================== */
const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), cA = new THREE.Color();
function setSky(col, near, far) { field.background.copy(col); field.fog.color.copy(col); field.fog.near = near; field.fog.far = far; }
function updateField(t) {
  const s = stageAt(t), ls = t - s.start, env = shoutEnv(t), k = s.key;
  const night = k === 'night' || k === 'end';
  groundMesh.material = k === 'equator' ? sandMat : k === 'cold' ? snowMat : grassMat;
  scenery.visible = k !== 'equator'; palms.visible = k === 'equator';
  snow.visible = k === 'cold'; scarf.visible = scarf2.visible = k === 'cold'; shades.visible = k === 'equator';
  skyRing.visible = k !== 'normal'; eqLine.visible = k === 'equator';
  if (k === 'equator') skyRing.visible = false;
  placeSkyRing(k === 'equator' ? 0 : 48.9);
  sunDisk.visible = sunCore.visible = k === 'cold';
  // lighting
  if (night) {
    hemi.color.set(0xc9d6ff); hemi.groundColor.set(0x2a3350); hemi.intensity = 0.75;
    sun.color.set(0xe8e2ff); sun.intensity = 0.9; sun.position.set(6, 18, 14);
    setSky(SKY_NIGHT, 40, 300); starMat.opacity = 0.7; skyRing.userData.setBright(1.05, 1.15);
  } else if (k === 'cold') {
    hemi.color.set(0xdfe8f5); hemi.groundColor.set(0x8090a0); hemi.intensity = 0.9;
    sun.color.set(0xfff0dd); sun.intensity = 0.8; sun.position.set(4, 8, 20);
    setSky(SKY_WINTER, 40, 260); starMat.opacity = 0; skyRing.userData.setBright(0.95, 1);
  } else {
    hemi.color.set(0xdff0ff); hemi.groundColor.set(0x5a7a4a); hemi.intensity = 1.2;
    sun.color.set(0xfff2dd); sun.intensity = 2.2; sun.position.set(-9, 21, 13);
    setSky(k === 'equator' ? SKY_EQ : SKY_DAY, 60, 600); starMat.opacity = 0; skyRing.userData.setBright(1, 0.85);
  }
  // ring grows in during 'sky'
  if (k === 'sky') { const g = smooth((ls - 0.1) / 1.2); skyRing.userData.setBright(1, 0.85 * g); }
  // people (facing south, +z) and camera behind them
  hero.root.position.set(0, 1, 0); hero.root.rotation.set(0, 0.0, 0);
  friend.root.position.set(1.15, 1, 0.4); friend.root.rotation.set(0, 0.0, 0);
  pose(hero, 'stand', t, env); pose(friend, 'stand', t + 1);
  hero.head.rotation.set(-0.1 - 0.3 * env, 0, 0); friend.head.rotation.set(-0.1, 0, 0);
  let pos = [0.6, 1.4, -6.5], look = [0.4, 5.5, 30], fov = 50;
  if (k === 'normal') {
    hero.root.rotation.y = Math.PI - 0.3; friend.root.rotation.y = Math.PI + 0.4; hero.head.rotation.set(-0.05, 0.2, 0); friend.head.rotation.set(-0.05, -0.2, 0);
    pos = [0.8, 1.5, 4.8]; look = [0.5, 1.9, -6];
  } else if (k === 'sky') {
    hero.head.rotation.set(-0.4, 0, 0); friend.head.rotation.set(-0.4, 0, 0);
    if (ls > 1.0) { const a = smooth((ls - 1.0) / 0.3); hero.shL.rotation.z = -2.4 * a; hero.shR.rotation.z = 2.4 * a; }
    const kk = smooth(ls / 4.6); pos = [0.6, lerp(1.4, 1.1, kk), lerp(-5.0, -8.0, kk)]; look = [0.4, lerp(4, 8, kk), 30]; fov = lerp(55, 72, kk);
  } else if (k === 'night') {
    hero.head.rotation.set(-0.35, 0, 0); friend.head.rotation.set(-0.35, 0.3, 0); friend.root.rotation.y = -0.4;
    pos = [0.6, 1.2, -7.5]; look = [0.4, 7.5, 30]; fov = 70;
  } else if (k === 'equator') {
    hero.root.rotation.y = -Math.PI / 2; friend.root.rotation.y = -Math.PI / 2; friend.root.position.set(0.4, 1, 1.15);
    hero.head.rotation.set(-0.8, 0, 0); friend.head.rotation.set(-0.8, 0, 0);
    if (ls > 2.5) { hero.root.rotation.y = -Math.PI / 2 + 2.4; hero.head.rotation.set(-0.1, 0, 0); hero.shR.rotation.set(-0.4, 0, 0.6); }
    pos = [5.2, 1.0, 0.7]; look = [-30, 20, 0.2]; fov = 66;
  } else if (k === 'cold') {
    hero.root.position.x = 0.03 * Math.sin(t * 40); friend.root.position.x = 1.15 + 0.03 * Math.sin(t * 37 + 1);
    hero.root.rotation.y = Math.PI - 0.2; friend.root.rotation.y = Math.PI + 0.3;
    hero.shL.rotation.set(-1.2, 0, 0.6); hero.shR.rotation.set(-1.2, 0, -0.6); friend.shL.rotation.set(-1.2, 0, 0.6); friend.shR.rotation.set(-1.2, 0, -0.6);
    for (let i = 0; i < SNOWN; i++) { const [x, y, z, ph, sp] = snowSeed[i]; snowPos[i * 3] = x + 0.4 * Math.sin(t * 1.3 + ph); snowPos[i * 3 + 1] = ((y - t * sp) % 14 + 14) % 14; snowPos[i * 3 + 2] = z + 0.3 * Math.cos(t + ph); }
    snowGeo.attributes.position.needsUpdate = true;
    sunDisk.position.set(0, 120, 1100); sunCore.position.copy(sunDisk.position);
    pos = [0.5, 1.9, 5.6]; look = [0.5, 3.4, -6];
    // look back over shoulder: the camera faces north, so show sun/ring via second half pan
    if (ls > 2.0) { const a = smooth((ls - 2.0) / 1.0); pos = [lerp(0.5, 0.6, a), lerp(1.9, 1.2, a), lerp(5.6, -6.5, a)]; look = [lerp(0.5, 0.4, a), lerp(3.4, 6.0, a), lerp(-6, 30, a)]; fov = lerp(50, 66, a); }
  } else if (k === 'end') {
    hero.head.rotation.set(-0.35 - 0.2 * env, 0, 0); friend.head.rotation.set(-0.35, 0, 0);
    friend.shL.rotation.z = -0.5; hero.shR.rotation.z = 0.5;
    const kk = smooth(ls / 4.4); pos = [0.6, 1.25, lerp(-7.0, -9.0, kk)]; look = [0.4, 7.0, 30]; fov = 68;
  }
  if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
  cam.up.set(0, 1, 0); cam.position.set(...pos); cam.lookAt(...look);
  sun.target.position.set(0, 0, 0);
}
const TILT = 23.4 * Math.PI / 180;
function sunFrom(elevDeg) { const e = elevDeg * Math.PI / 180; return tmp2.set(-Math.cos(e) * 0.75, Math.sin(e), Math.cos(e) * 0.66).normalize().multiplyScalar(8); }
function updateSpace(t) {
  const s = stageAt(t), ls = t - s.start, k = s.key;
  earthTilt.position.set(0, 0, 0); earthTilt.rotation.set(0, 0, -TILT); earth.rotation.set(0, t * 0.2, 0);
  ringShadow.visible = k === 'shadow'; rocket.visible = k === 'rocket'; sparksS.forEach(sp => sp.visible = false);
  spaceRing.visible = true; spaceRing.scale.setScalar(1); spaceRing.userData.setBright(1, 1);
  // sun in ring-plane frame: elevation above the ring plane, in tilt-local coords
  let elev = 28;
  if (k === 'shadow') elev = -24;
  if (k === 'equinox') elev = lerp(28, 0.4, smooth((ls - 0.6) / 2.4));
  const sd = sunFrom(elev); sunS.position.copy(sd).applyAxisAngle(new THREE.Vector3(0, 0, 1), -TILT);
  // ring brightness ~ how face-on the sunlight hits it
  { const fb = clamp(Math.abs(Math.sin(elev * Math.PI / 180)) / 0.35); spaceRing.userData.setBright(lerp(0.05, 1, fb), lerp(0.3, 1, fb)); }
  if (k === 'ring') {
    const g = smooth((ls - 1.3) / 1.4);
    spaceRing.visible = g > 0.001; spaceRing.scale.setScalar(lerp(0.4, 1, g)); spaceRing.userData.setBright(1, g);
    camS.position.set(0, 2.0, 9.6); camS.lookAt(0, -1.0, 0);
  } else if (k === 'size') {
    camS.position.set(0, 4.2, 8.4); camS.lookAt(0, -0.9, 0);
  } else if (k === 'thin') {
    const a = smooth((ls - 0.3) / 2.6), el = lerp(24, 0.25, a) * Math.PI / 180, d = lerp(9.6, 6.8, a);
    const up = new THREE.Vector3(0, Math.sin(el), Math.cos(el)).multiplyScalar(d).applyAxisAngle(new THREE.Vector3(0, 0, 1), -TILT);
    camS.position.copy(up); camS.up.set(-Math.sin(-TILT) * 0 + Math.sin(TILT), Math.cos(TILT), 0); camS.lookAt(0, -0.9, 0); camS.up.set(0, 1, 0);
    camS.position.copy(up); camS.lookAt(tmp.set(0, -1.0, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), -TILT));
  } else if (k === 'shadow') {
    earthTilt.rotation.set(0.15, 0, -TILT); camS.position.set(-0.5, 2.6, 5.0); camS.lookAt(0, -0.35, 0);
  } else if (k === 'rocket') {
    const p = rocketPath(ls); rocket.position.copy(p);
    const p2 = rocketPath(ls + 0.02); tmp.copy(p2).sub(p).normalize(); rocket.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tmp);
    if (t > CROSS) { const a = t - CROSS; rocket.rotation.z += 0.6 * Math.sin(a * 30) * Math.exp(-a * 2); }
    sparksS.forEach((sp, i) => { const a = (t - CROSS) / 0.9; sp.visible = a > 0 && a < 1; if (sp.visible) { sp.position.copy(rocketPath(2.0)).addScaledVector(sparkSeed[i], 0.12 * a); sp.material.opacity = 1 - a; } });
    const wp = rocket.getWorldPosition(tmp2).clone();
    camS.position.set(wp.x + 0.25, wp.y + 0.15, wp.z + 1.9); camS.lookAt(wp.x - 0.05, wp.y - 0.25, wp.z);
  } else if (k === 'equinox') {
    camS.position.set(0, 2.0, 9.6); camS.lookAt(0, -1.0, 0);
  } else if (k === 'past') {
    earth.rotation.set(0, 1.9 + t * 0.2, 0); camS.position.set(0.4, 2.4, 9.2); camS.lookAt(0, -1.0, 0);
  } else { camS.position.set(0, 2.0, 9.6); camS.lookAt(0, -1.0, 0); }
}
function rocketPath(ls) { // tilt-local; launch at lat 28.5, arcs down through the ring plane
  const u = clamp(ls / 4.6), r = 1.0 + 1.3 * Math.pow(u, 0.8), lat = lerp(28.5, -37, u) * Math.PI / 180, lon = 0.55 + 0.5 * u;
  return new THREE.Vector3(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)).multiplyScalar(r);
}

/* =====================  HUD  ===================== */
function drawHUD(t) {
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
  if (t >= T_FLASH) {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    const a1 = smooth((t - T_MORAL) / 0.35), a2 = smooth((t - T_MORAL - 0.45) / 0.35);
    txt('Moral of the story:', W / 2, 880 - (1 - a1) * 20, 64, { weight: 600, color: '#111', stroke: false, alpha: a1 });
    txt('Saturn got lucky.', W / 2, 990 - (1 - a2) * 20, 84, { weight: 900, color: '#111', stroke: false, alpha: a2 });
    return;
  }
  const s = stageAt(t), ls = t - s.start, k = s.key, showA = smooth((ls - 0.5) / 0.3);
  if (s.scene === 'field') {
    headBubble(friend, cam, 'kinda boring sky', st('normal') + 0.7, st('normal') + 2.2, t);
    headBubble(hero, cam, 'needs more stuff', st('normal') + 2.4, st('normal') + 4.0, t);
    headBubble(hero, cam, 'WHAT is that', st('sky') + 1.2, st('sky') + 2.8, t);
    headBubble(friend, cam, 'our rings bro', st('sky') + 3.0, st('sky') + 4.4, t);
    headBubble(friend, cam, 'who needs streetlights', st('night') + 1.2, st('night') + 3.2, t);
    headBubble(hero, cam, "that's it??", st('equator') + 2.7, st('equator') + 4.2, t);
    headBubble(hero, cam, 'i hate rings now', st('cold') + 0.6, st('cold') + 2.0, t);
    headBubble(hero, cam, 'worth it', st('end') + 2.4, st('end') + 4.2, t);
    if (k === 'equator') { const p = toScreen(tmp.set(-550, 952 - RE, 0), cam); if (p) marker(p, 'the rings', showA, '#ffd23f', 1); }
    if (k === 'cold' && ls > 2.8) { const p = toScreen(sunDisk.position, cam); if (p) marker(p, 'sun, behind the rings', smooth((ls - 2.9) / 0.3), '#ffd23f', 0); }
  } else {
    if (k === 'size') {
      const a = smooth((ls - 0.5) / 0.4);
      const c = toScreen(earthTilt.localToWorld(tmp.set(0, 0, 0)), camS), e = toScreen(earthTilt.localToWorld(tmp.set(2.35, 0, 0)), camS), f = toScreen(earthTilt.localToWorld(tmp.set(1.0, 0, 0)), camS);
      if (c && e) {
        ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(lerp(c[0], e[0], smooth((ls - 0.5) / 1.0)), lerp(c[1], e[1], smooth((ls - 0.5) / 1.0))); ctx.stroke();
        ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(c[0], c[1], 9, 0, 6.3); ctx.fill(); ctx.restore();
        txt('15,000 km', (c[0] + e[0]) / 2 + 30, (c[1] + e[1]) / 2 - 50, 52, { weight: 900, color: '#ffd23f', alpha: smooth((ls - 1.4) / 0.3) });
        if (f) txt('Earth: 6,371 km', W / 2, 430, 46, { weight: 800, color: '#9fd6ff', alpha: smooth((ls - 2.2) / 0.3) });
      }
    }
    if (k === 'thin' && ls > 3.0) txt('edge-on: basically invisible', W / 2, 430, 50, { weight: 900, color: '#ffd23f', alpha: smooth((ls - 3.0) / 0.3) });
    if (k === 'shadow') { const p = toScreen(earthTilt.localToWorld(tmp.set(-0.15, Math.sin(0.55), Math.cos(0.55) * 0.95)), camS); if (p) marker(p, 'ring shadow', showA, '#ff6b6b', 1); }
    if (k === 'rocket' && t > CROSS + 0.2) { const p = toScreen(rocket.getWorldPosition(tmp), camS); if (p) marker(p, 'dented', smooth((t - CROSS - 0.2) / 0.3), '#ff6b6b', 1); }
    if (k === 'equinox') txt(ls < 1.0 ? 'normal day' : 'equinox', W / 2, 430, 60, { weight: 900, color: ls < 1.0 ? '#80ed99' : '#ffd23f', alpha: 1 });
    if (k === 'past') txt('466,000,000 years ago', W / 2, 430, 62, { weight: 900, color: '#ffd23f', alpha: showA });
  }
  txt('What if Earth had', W / 2, 190, 64, { weight: 800 });
  txt('rings like Saturn?', W / 2, 268, 64, { weight: 800 });
  const sh = shoutAt(t);
  if (sh) {
    const age = t - sh.t, len = shoutLen(sh), pop = 1 + 0.35 * Math.max(0, 1 - age / 0.12), fade = 1 - smooth((age - (len - 0.25)) / 0.25);
    const slow = sh.rate < 0.7, big = sh.key === 'ring';
    ctx.save(); ctx.translate(W / 2 + Math.sin(t * 61) * (big ? 12 : 4), 1065); ctx.rotate((sh.i % 2 ? 1 : -1) * 0.05);
    if (slow) ctx.scale(1.15, 0.85);
    txt(slow ? 'BOOOMBOOOCLAAAT...' : 'BOMBOCLAT!', 0, 0, (big ? 140 : 96) * pop, { weight: 900, color: big ? '#ff3b3b' : slow ? '#ff9f9f' : '#ffd23f', alpha: fade, maxW: slow ? 820 : 980 });
    ctx.restore();
  }
  const a = smooth(ls / 0.18), off = (1 - a) * 22;
  txt(s.top, W / 2, 1190 + off, 56, { weight: 700, color: '#eee', alpha: a });
  const bigCol = k === 'normal' || k === 'cold' || k === 'rocket' || k === 'shadow' ? '#ff6b6b' : k === 'sky' || k === 'night' || k === 'end' ? '#80ed99' : '#ffd23f';
  txt(s.big, W / 2, 1300 + off, 124, { weight: 900, color: bigCol, alpha: a });
  s.label.split('\n').forEach((line, i) => line && txt(line, W / 2, 1412 + i * 64 + off, 50, { weight: 700, alpha: a }));
  const cut = t0 => { if (t > t0 - 0.25 && t < t0) { ctx.fillStyle = `rgba(0,0,0,${smooth((t - t0 + 0.25) / 0.25)})`; ctx.fillRect(0, 0, W, H); } if (t >= t0 && t < t0 + 0.35) { ctx.fillStyle = `rgba(0,0,0,${1 - smooth((t - t0) / 0.35)})`; ctx.fillRect(0, 0, W, H); } };
  ['ring', 'size', 'thin', 'sky', 'night', 'equator', 'shadow', 'cold', 'rocket', 'equinox', 'past', 'end'].forEach(kk => cut(st(kk)));
  if (k === 'rocket' && t > CROSS && t < CROSS + 0.2) { ctx.fillStyle = `rgba(255,255,255,${0.5 * (1 - (t - CROSS) / 0.2)})`; ctx.fillRect(0, 0, W, H); }
  if (t > T_FLASH - 0.5) { ctx.fillStyle = `rgba(255,255,255,${smooth((t - T_FLASH + 0.5) / 0.5)})`; ctx.fillRect(0, 0, W, H); }
}

