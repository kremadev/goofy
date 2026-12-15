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
function moonGeo(detail) {
  const geo = new THREE.IcosahedronGeometry(1, detail);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), v = new THREE.Vector3();
  const craters = []; { const r = rng(31); for (let i = 0; i < 26; i++) { const u = r() * 2 - 1, a = r() * 6.28, s = Math.sqrt(1 - u * u); craters.push([new THREE.Vector3(Math.cos(a) * s, u, Math.sin(a) * s), 0.08 + r() * 0.22]); } }
  for (let i = 0; i < p.count; i += 3) {
    v.set(0, 0, 0); for (let k = 0; k < 3; k++) v.x += p.getX(i + k) / 3, v.y += p.getY(i + k) / 3, v.z += p.getZ(i + k) / 3;
    v.normalize();
    let g = 0.78 + 0.18 * (fbm(v.x * 3 + 7, v.y * 3, v.z * 3) - 0.5);
    if (fbm(v.x * 1.6 + 2, v.y * 1.6 + 5, v.z * 1.6) > 0.56) g -= 0.2; // maria
    for (const [cv, cr] of craters) { const d = v.distanceTo(cv); if (d < cr) g -= 0.12 * (1 - d / cr); else if (d < cr * 1.15) g += 0.06; }
    c.setRGB(g, g, g * 1.02);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

/* =====================  field (meters)  ===================== */
const field = new THREE.Scene();
const SKY_DAY = new THREE.Color(0x8ecbff), SKY_NIGHT = new THREE.Color(0x16234d), SKY_DARK = new THREE.Color(0x020309), SKY_SNOW = new THREE.Color(0xc9dbea);
field.background = SKY_DAY.clone(); field.fog = new THREE.Fog(SKY_DAY.clone(), 60, 600);
const cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 4000);
const hemi = new THREE.HemisphereLight(0xdff0ff, 0x5a7a4a, 1.2); field.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dd, 2.2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
field.add(sun, sun.target);
const grassMat = new THREE.MeshStandardMaterial({ color: 0x6fb85e, roughness: 1 });
const sandMat = new THREE.MeshStandardMaterial({ color: 0xe8d39a, roughness: 1 });
const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 1 });
const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), grassMat); groundMesh.rotation.x = -Math.PI / 2; groundMesh.receiveShadow = true; field.add(groundMesh);
// grass tufts + trees for depth
const scenery = new THREE.Group(); field.add(scenery);
{
  const r = rng(12);
  for (let i = 0; i < 40; i++) {
    const a = r() * Math.PI * 1.2 + Math.PI * 0.9, d = 18 + r() * 120;
    const tr = new THREE.Group();
    const h = 3 + r() * 4;
    tr.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, h, 6).translate(0, h / 2, 0), M(0x6b4a2b)));
    tr.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + r() * 1.4, 0).translate(0, h + 1, 0), M(0x3f8a43)));
    tr.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); scenery.add(tr);
  }
  scenery.traverse(o => { if (o.isMesh) o.castShadow = true; });
}
// sea for the beach
const sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ color: 0x2f86c8, roughness: 0.35, metalness: 0.1, transparent: true, opacity: 0.92 }));
sea.rotation.x = -Math.PI / 2; field.add(sea);
const foam = new THREE.Mesh(new THREE.PlaneGeometry(3000, 0.7), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })); foam.rotation.x = -Math.PI / 2; field.add(foam);
// stars dome
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
{
  const r = rng(77), n = 4200, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = 0.02 + r() * 0.98, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * s * 1500, u * 1500, Math.sin(a) * s * 1500], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  field.add(new THREE.Points(g, starMat));
}
// moon in the sky
const skyMoon = new THREE.Mesh(moonGeo(4), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true }));
const MOON_POS = new THREE.Vector3(-30, 47, -125); skyMoon.position.copy(MOON_POS); skyMoon.scale.setScalar(8.5); field.add(skyMoon);
const moonGlow = glowSprite(0xbcd0ff, 60); moonGlow.material.fog = false; moonGlow.position.copy(MOON_POS); field.add(moonGlow);
const poofFlash = glowSprite(0xffffff, 10); poofFlash.material.fog = false; poofFlash.position.copy(MOON_POS); field.add(poofFlash);
const poofBits = Array.from({ length: 14 }, (_, i) => { const s = glowSprite(0xffffff, 3); s.material.fog = false; field.add(s); return s; });
// sun disk for eclipse/day
const sunDisk = glowSprite(0xfff3b0, 70); sunDisk.material.fog = false; const SUN_POS = new THREE.Vector3(-22, 44, -125); sunDisk.position.copy(SUN_POS); field.add(sunDisk);
const sunCore = new THREE.Mesh(new THREE.SphereGeometry(7, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff7d0, fog: false })); sunCore.position.copy(SUN_POS); field.add(sunCore);
// snow
const SNOWN = 1400, snowPos = new Float32Array(SNOWN * 3), snowSeed = [];
{ const r = rng(55); for (let i = 0; i < SNOWN; i++) snowSeed.push([r() * 30 - 15, r() * 14, r() * 26 - 22, r() * 6.28, 0.8 + r() * 0.8]); }
const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0.95 })); field.add(snow);
// telescope
const scope = new THREE.Group();
{
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.3, 14), M(0xf2f2f2)); tube.rotation.set(-0.9, 0, 0.25); tube.position.set(0, 1.45, -0.15); scope.add(tube);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 14), M(0x223355)); lens.position.set(0, 0.67, 0); tube.add(lens);
  for (let i = 0; i < 3; i++) { const a = i * 2.09; const l = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 5), M(0x333333)); l.position.set(Math.cos(a) * 0.25, 0.65, Math.sin(a) * 0.25); l.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); scope.add(l); }
  scope.traverse(o => { if (o.isMesh) o.castShadow = true; });
  field.add(scope);
}
// people
const hero = makePerson(0xff6b2c, 0x1d3557, 0xf1c27d); field.add(hero.root);
const friend = makePerson(0x4ea8de, 0x333333, 0x8d5524); field.add(friend.root);
const glasses = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.05), M(0x111111)); glasses.position.set(0, 0.05, 0.22); hero.head.add(glasses);
const ears = new THREE.Group(); for (const x of [-0.13, 0.13]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 4), M(0x9a6a3a)); e.position.set(x, 0.24, 0); e.rotation.z = -x * 1.2; ears.add(e); } friend.head.add(ears);
const tail = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.5, 5), M(0x5a3a20)); tail.position.set(0, 0.85, -0.25); tail.rotation.x = -2.3; friend.g.add(tail);
const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.06, 6, 14), M(0xe63946)); scarf.rotation.x = Math.PI / 2; scarf.position.set(0, 1.44, 0); hero.g.add(scarf);
const scarf2 = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.06, 6, 14), M(0x80ed99)); scarf2.rotation.x = Math.PI / 2; scarf2.position.set(0, 1.44, 0); friend.g.add(scarf2);

/* =====================  space  ===================== */
const space = new THREE.Scene(); space.background = new THREE.Color(0x02030a);
const camS = new THREE.PerspectiveCamera(45, W / H, 0.01, 5000);
space.add(new THREE.AmbientLight(0xffffff, 0.25));
const sunS = new THREE.DirectionalLight(0xfff4e0, 2.8); sunS.position.set(-6, 3, 6); space.add(sunS);
{
  const r = rng(5150), n = 2500, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * s * 900, u * 900, Math.sin(a) * s * 900], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  space.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false })));
}
const earthPos = new THREE.Group(); space.add(earthPos);   // translation
const earthTilt = new THREE.Group(); earthPos.add(earthTilt); // axial tilt
const earth = new THREE.Group(); earthTilt.add(earth);      // spin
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
  earthTilt.add(new THREE.Mesh(new THREE.SphereGeometry(1.03, 48, 32), new THREE.MeshBasicMaterial({ color: 0x6fb3ff, transparent: true, opacity: 0.12, side: THREE.BackSide })));
}
const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.7, 8), new THREE.MeshBasicMaterial({ color: 0xff5050 })); earthTilt.add(axis);
const refAxis = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -1.6, 0), new THREE.Vector3(0, 1.6, 0)]), new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.08, gapSize: 0.06, transparent: true, opacity: 0.7 }));
refAxis.computeLineDistances(); earthPos.add(refAxis);
const moonS = new THREE.Mesh(moonGeo(5), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, transparent: true })); moonS.scale.setScalar(0.27); space.add(moonS);
const ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 128 }, (_, i) => new THREE.Vector3(Math.cos(i / 128 * 6.283) * 2.6, 0, Math.sin(i / 128 * 6.283) * 2.6))), new THREE.LineDashedMaterial({ color: 0xbfc6d6, dashSize: 0.12, gapSize: 0.1, transparent: true, opacity: 0.8 }));
ring.computeLineDistances(); space.add(ring);
const sunPath = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 200 }, (_, i) => { const a = -0.5 + i / 200; return new THREE.Vector3(-40 + Math.cos(a) * 40, 0, Math.sin(a) * 40); })), new THREE.LineBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.5 }));
space.add(sunPath);
const bary = glowSprite(0xff4040, 0.35); space.add(bary);
const baryCore = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff3030, depthTest: false })); baryCore.renderOrder = 5; space.add(baryCore);
const sunGlowS = glowSprite(0xffe08a, 30); sunGlowS.position.set(-34, 8, -40); space.add(sunGlowS);
const flag = new THREE.Group();
{
  const tex = canvasTex(380, 200, (x, w, h) => {
    for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#c8102e'; x.fillRect(0, i * h / 13, w, h / 13 + 1); }
    x.fillStyle = '#0a3161'; x.fillRect(0, 0, w * 0.4, h * 7 / 13);
    x.fillStyle = '#fff'; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { x.beginPath(); x.arc(12 + c * 23, 11 + r * 21, 3.5, 0, 6.28); x.fill(); }
  });
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.48, 12, 4), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.8 }));
  cloth.position.set(0.47, 0.5, 0); flag.add(cloth);
  flag.add(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.6, 8).translate(0, 0, 0), M(0xdddddd)));
  flag.add(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.92, 6).rotateZ(Math.PI / 2).translate(0.46, 0.74, 0), M(0xdddddd)));
  space.add(flag);
}

/* =====================  per-frame  ===================== */
const tmp = new THREE.Vector3(), cA = new THREE.Color();
function setSky(col, near, far) { field.background.copy(col); field.fog.color.copy(col); field.fog.near = near; field.fog.far = far; }
function nightLights(k) { // k: 0 = moonlit night, 1 = pitch dark
  hemi.color.set(0x8fa6ff); hemi.groundColor.set(0x1a2230); hemi.intensity = lerp(0.55, 0.16, k);
  sun.color.set(0xb8c8ff); sun.intensity = lerp(1.1, 0.04, k); sun.position.set(-12, 22, -14);
  cA.copy(SKY_NIGHT).lerp(SKY_DARK, k); setSky(cA, 40, 260);
  starMat.opacity = lerp(0.45, 1, k);
}
function dayLights(col = SKY_DAY) {
  hemi.color.set(0xdff0ff); hemi.groundColor.set(0x5a7a4a); hemi.intensity = 1.2;
  sun.color.set(0xfff2dd); sun.intensity = 2.2; sun.position.set(9, 21, 13);
  setSky(col, 60, 600); starMat.opacity = 0;
}
function updateField(t) {
  const s = stageAt(t), ls = t - s.start, env = shoutEnv(t), k = s.key;
  const night = ['normal', 'poof', 'dark', 'stars', 'wolf', 'end'].includes(k);
  groundMesh.material = k === 'tides' ? sandMat : k === 'seasons' ? snowMat : grassMat;
  scenery.visible = k !== 'tides'; sea.visible = foam.visible = k === 'tides';
  scope.visible = k === 'stars'; glasses.visible = k === 'eclipse'; ears.visible = tail.visible = k === 'wolf';
  scarf.visible = scarf2.visible = k === 'seasons'; snow.visible = k === 'seasons';
  sunDisk.visible = sunCore.visible = k === 'eclipse';
  // moon
  let moonA = 0;
  if (k === 'normal') moonA = 1;
  if (k === 'poof') moonA = t < POOF ? 1 : 0;
  skyMoon.visible = moonGlow.visible = moonA > 0;
  if (k === 'poof' && t < POOF) { const w = smooth((t - POOF + 0.35) / 0.35); skyMoon.scale.set(8.5 * (1 + 0.25 * w), 8.5 * (1 - 0.5 * w), 8.5); skyMoon.position.copy(MOON_POS).add(tmp.set(Math.sin(t * 90) * 0.6 * w, 0, 0)); }
  else { skyMoon.scale.setScalar(8.5); skyMoon.position.copy(MOON_POS); }
  poofFlash.visible = k === 'poof' && t >= POOF && t < POOF + 0.9;
  if (poofFlash.visible) { const a = (t - POOF) / 0.9; poofFlash.scale.setScalar(20 + 90 * Math.sqrt(a)); poofFlash.material.opacity = 1 - a; }
  poofBits.forEach((b, i) => { const a = (t - POOF) / 1.4; b.visible = k === 'poof' && a > 0 && a < 1; if (b.visible) { const ang = i / 14 * 6.283; b.position.copy(MOON_POS).add(tmp.set(Math.cos(ang) * a * 40, Math.sin(ang) * a * 40, 0)); b.material.opacity = 1 - a; b.scale.setScalar(4 * (1 - a) + 1); } });
  // lights
  if (night) {
    let dk = 0;
    if (k === 'poof') dk = 0.75 * smooth((t - POOF - 0.3) / 1.8);
    if (k === 'dark' || k === 'stars' || k === 'end') dk = 0.75;
    if (k === 'wolf') dk = 0.05;
    if (k === 'dark') dk = 0.75 + 0.15 * smooth((ls - 0.5) / 1.5);
    nightLights(dk);
    if (k === 'stars') starMat.opacity = 1;
  } else dayLights(k === 'seasons' ? SKY_SNOW : SKY_DAY);
  if (k === 'eclipse') { sun.position.set(-10, 20, -16); }
  // people
  hero.root.position.set(0, 1, 0); hero.root.rotation.set(0, 0.25, 0); hero.root.visible = true;
  friend.root.position.set(1.15, 1, -0.4); friend.root.rotation.set(0, -0.5, 0); friend.root.visible = true;
  pose(hero, 'stand', t, env); pose(friend, 'stand', t + 1);
  hero.head.rotation.set(-0.1 - 0.3 * env, 0, 0); friend.head.rotation.set(-0.1, 0, 0);
  let pos = [0.9, 1.5, 4.6], look = [-0.6, 3.6, -8];
  if (k === 'normal') { hero.head.rotation.set(-0.45, 0.3, 0); friend.head.rotation.set(-0.45, 0.4, 0); hero.root.rotation.y = 0.9; friend.root.rotation.y = 0.5; pos = [lerp(2.4, 1.6, smooth(ls / 4.4)), 1.3, 7.4]; look = [-0.9, 3.6, -8]; }
  else if (k === 'poof') {
    hero.root.rotation.y = 0.9; friend.root.rotation.y = 0.5; hero.head.rotation.set(-0.45 - 0.3 * env, 0.3, 0); friend.head.rotation.set(-0.45, 0.4, 0);
    if (t > POOF) { const a = smooth((t - POOF) / 0.3); hero.shL.rotation.z = -1.0 - 1.4 * a; hero.shR.rotation.z = 1.0 + 1.4 * a; friend.shL.rotation.z = -2.6 * a; friend.shR.rotation.z = 2.6 * a; }
    pos = [1.6, 1.3, 7.4]; look = [-0.9, 3.6, -8];
  }
  else if (k === 'dark') { pose(hero, 'flail', t * 0.4, env); hero.root.rotation.y = 0.2 + 0.6 * Math.sin(t * 1.3); pos = [1.0, 1.6, 6.4]; look = [-0.1, 2.4, -8]; }
  else if (k === 'stars') {
    scope.position.set(1.0, 0, -0.5); scope.rotation.set(0, 0.6, 0);
    friend.root.position.set(1.3, 1, -0.05); friend.root.rotation.set(0, Math.PI + 0.4, 0); friend.head.rotation.set(-0.4, 0, 0);
    hero.root.rotation.y = 0.6; hero.head.rotation.set(-0.5, 0, 0);
    friend.shL.rotation.set(-1.4, 0, -0.2); friend.shR.rotation.set(-1.4, 0, 0.2);
    if (ls > 1.4 && ls < 3.4) { friend.root.rotation.y = 0.2; friend.head.rotation.set(-0.1, 0, 0); pose(friend, 'up', t, 0); friend.root.position.y = 1 + Math.abs(Math.sin(t * 9)) * 0.25; }
    pos = [lerp(2.6, 2.0, smooth(ls / 4.4)), 1.4, 6.6]; look = [0.2, 3.6, -8];
  }
  else if (k === 'tides') {
    const shoreZ = -9 - 0.8 * Math.sin(ls * 1.6);
    sea.position.set(0, 0.04, shoreZ - 1500); foam.position.set(0, 0.05, shoreZ);
    hero.root.rotation.y = Math.PI; friend.root.rotation.y = Math.PI - 0.3; hero.head.rotation.set(0, 0, 0);
    pos = [1.6, 2.3, 7.0]; look = [0.3, 0.9, -14];
  }
  else if (k === 'eclipse') {
    hero.root.rotation.y = 0.9; friend.root.rotation.y = 0.2; hero.head.rotation.set(-0.45, 0.3, 0);
    friend.head.rotation.set(-0.1, -0.7, 0); friend.shR.rotation.set(-0.3, 0, 0.3);
    if (ls > 2.6) { hero.head.rotation.set(-0.45 + 0.05 * Math.sin(t * 3), 0.3, 0); hero.shR.rotation.set(-1.2, 0, 0.6); }
    pos = [1.8, 1.3, 7.2]; look = [-0.8, 3.4, -8];
  }
  else if (k === 'wolf') {
    friend.root.position.set(0.8, 1, -0.6); friend.root.rotation.set(0, 0.05, 0);
    if (ls < 2.6) { friend.head.rotation.set(-0.8, 0, 0); pose(friend, 'stand', t, 0); friend.shL.rotation.z = -0.6; friend.shR.rotation.z = 0.6; }
    else { friend.head.rotation.set(0.35, 0, 0); friend.shL.rotation.set(0.2, 0, -0.05); friend.shR.rotation.set(0.2, 0, 0.05); }
    hero.root.position.set(-1.0, 1, 0.2); hero.root.rotation.y = 0.5; hero.head.rotation.set(-0.1, 0.4, 0);
    pos = [1.0, 1.75, 3.4]; look = [0.75, 1.95, -6];
  }
  else if (k === 'seasons') {
    hero.root.position.x = 0.03 * Math.sin(t * 40); friend.root.position.x = 1.15 + 0.03 * Math.sin(t * 37 + 1);
    hero.shL.rotation.set(-1.2, 0, 0.6); hero.shR.rotation.set(-1.2, 0, -0.6); friend.shL.rotation.set(-1.2, 0, 0.6); friend.shR.rotation.set(-1.2, 0, -0.6);
    for (let i = 0; i < SNOWN; i++) { const [x, y, z, ph, sp] = snowSeed[i]; snowPos[i * 3] = x + 0.4 * Math.sin(t * 1.3 + ph); snowPos[i * 3 + 1] = ((y - t * sp) % 14 + 14) % 14; snowPos[i * 3 + 2] = z + 0.3 * Math.cos(t + ph); }
    snowGeo.attributes.position.needsUpdate = true;
    pos = [1.0, 1.6, 6.0]; look = [0.3, 2.0, -6];
  }
  else if (k === 'end') {
    hero.root.rotation.y = 0.9; friend.root.rotation.y = 0.5; hero.head.rotation.set(-0.45 - 0.2 * env, 0.3, 0); friend.head.rotation.set(-0.45, 0.4, 0);
    hero.root.position.set(0.2, 1, 0.3); friend.root.position.set(1.0, 1, -0.4);
    pos = [lerp(1.6, 2.3, smooth(ls / 4.4)), 1.3, 7.4]; look = [-0.9, 3.6, -8];
  }
  if (k !== 'tides') { sea.position.y = -50; }
  cam.up.set(0, 1, 0); cam.position.set(...pos); cam.lookAt(...look);
  sun.target.position.set(0, 0, -2);
}
function updateSpace(t) {
  const s = stageAt(t), ls = t - s.start, k = s.key;
  earthPos.position.set(0, 0, 0); earthTilt.rotation.set(0, 0, -23.4 * Math.PI / 180); earth.rotation.set(0, t * 0.25, 0);
  axis.visible = refAxis.visible = k === 'tilt'; ring.visible = k === 'orbit'; sunPath.visible = false; sunGlowS.visible = k === 'orbit';
  moonS.visible = false; bary.visible = baryCore.visible = false; flag.visible = k === 'flag';
  camS.up.set(0, 1, 0);
  if (k === 'orbit') {
    earthPos.position.set(0, 0, -0.6 + 0.12 * ls); ring.position.copy(earthPos.position); ring.rotation.set(0.25, 0, 0.08);
    camS.position.set(1.6, 2.6, 8.8); camS.lookAt(0, -1.0, 0);
  } else if (k === 'wobble') {
    const B = new THREE.Vector3(0, 0.15, 0), STOP = 2.4, th = Math.min(ls, STOP) * 2.6 + 0.9;
    earthPos.position.set(B.x - 0.733 * Math.cos(th), B.y - 0.733 * Math.sin(th), 0);
    bary.position.copy(B); baryCore.position.copy(B); bary.visible = baryCore.visible = ls < STOP + 0.6; bary.material.opacity = baryCore.material.opacity = 1;
    moonS.visible = ls < STOP; moonS.position.set(B.x + 2.2 * Math.cos(th), B.y + 2.2 * Math.sin(th), 0); moonS.material.opacity = 0.4; moonS.rotation.set(0, t, 0);
    camS.position.set(0, -0.2, 12.5); camS.lookAt(0, -1.0, 0);
  } else if (k === 'flag') {
    earthPos.position.set(1.5, -0.05, -7); flag.position.set(0, 0.2 + 0.05 * Math.sin(t), 0); flag.rotation.set(0.3 * Math.sin(t * 0.7), t * 0.5, 0.25 + 0.2 * Math.sin(t * 0.5));
    camS.position.set(0, 0, 4.6); camS.lookAt(0, 0.1, 0);
  } else if (k === 'tilt') {
    earthTilt.rotation.z = -tiltDeg(ls) * Math.PI / 180;
    camS.position.set(0, 0.3, 8.8); camS.lookAt(0, -0.25, 0);
  } else { camS.position.set(0, 0.3, 5.6); camS.lookAt(0, -0.55, 0); }
}
function tiltDeg(ls) { const a = smooth((ls - 1.0) / 0.8); return 23.4 + a * (16 * Math.sin((ls - 1.0) * 2.3) + 5 * Math.sin((ls - 1.0) * 5.1)); }

/* =====================  HUD  ===================== */
function drawHUD(t) {
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
  if (t >= T_FLASH) {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    const a1 = smooth((t - T_MORAL) / 0.35), a2 = smooth((t - T_MORAL - 0.45) / 0.35);
    txt('Moral of the story:', W / 2, 880 - (1 - a1) * 20, 64, { weight: 600, color: '#111', stroke: false, alpha: a1 });
    txt('Appreciate the Moon.', W / 2, 990 - (1 - a2) * 20, 84, { weight: 900, color: '#111', stroke: false, alpha: a2 });
    return;
  }
  const s = stageAt(t), ls = t - s.start, k = s.key, showA = smooth((ls - 0.5) / 0.3);
  if (s.scene === 'field') {
    headBubble(friend, cam, 'nice moon tonight', st('normal') + 0.8, st('normal') + 2.3, t);
    headBubble(hero, cam, "eh it's whatever", st('normal') + 2.5, st('normal') + 4.2, t);
    headBubble(friend, cam, 'bro what did you do', st('poof') + 2.5, st('poof') + 4.1, t);
    headBubble(hero, cam, "i can't see my hands", st('dark') + 1.2, st('dark') + 2.8, t);
    headBubble(friend, cam, 'where are you', st('dark') + 2.9, st('dark') + 4.3, t);
    headBubble(friend, cam, 'BEST NIGHT EVER', st('stars') + 1.5, st('stars') + 3.4, t);
    headBubble(hero, cam, "where's the wave", st('tides') + 1.6, st('tides') + 3.6, t);
    headBubble(hero, cam, 'any minute now', st('eclipse') + 1.0, st('eclipse') + 2.5, t);
    headBubble(friend, cam, "it's not coming", st('eclipse') + 2.7, st('eclipse') + 4.2, t);
    headBubble(friend, cam, 'awoo?', st('wolf') + 0.9, st('wolf') + 2.3, t);
    headBubble(friend, cam, "guess i'll get a job", st('wolf') + 2.6, st('wolf') + 4.1, t);
    headBubble(hero, cam, "it's JULY??", st('seasons') + 1.0, st('seasons') + 2.8, t);
    headBubble(hero, cam, 'i miss it', st('end') + 2.4, st('end') + 4.3, t);
    if (k === 'normal') { const p = toScreen(MOON_POS, cam); if (p) marker(p, 'the Moon', showA, '#ffd23f', 1); }
    if (k === 'poof' && t > POOF + 0.9) { const p = toScreen(MOON_POS, cam); if (p) marker(p, '???', smooth((t - POOF - 0.9) / 0.3), '#ff6b6b', 1); }
    if (k === 'eclipse') { const p = toScreen(SUN_POS, cam); if (p) marker(p, 'waiting for the Moon', showA, '#ffd23f', 0); }
    if (k === 'tides') {
      const a = smooth((ls - 0.9) / 0.3), g = smooth((ls - 1.2) / 0.8), base = 690, x1 = 360, x2 = 720;
      ctx.save(); ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.roundRect(190, 400, 700, 370, 30); ctx.fill();
      ctx.fillStyle = '#4ea8de'; ctx.fillRect(x1 - 60, base - 210, 120, 210);
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(x2 - 60, base - 210 * lerp(1, 0.33, g), 120, 210 * lerp(1, 0.33, g));
      ctx.restore();
      txt('tide size', W / 2, 445, 46, { weight: 900, alpha: a });
      txt('with Moon', x1, base + 36, 40, { weight: 800, alpha: a }); txt('without', x2, base + 36, 40, { weight: 800, color: '#ffd23f', alpha: a });
    }
    if (k === 'seasons') { const a = smooth((ls - 0.6) / 0.3); txt('JULY', 860, 470, 70, { weight: 900, color: '#ff6b6b', alpha: a }); txt('-25 °C', 860, 550, 56, { weight: 900, color: '#9fd6ff', alpha: a }); }
  } else {
    if (k === 'orbit') {
      const p = toScreen(ring.localToWorld(tmp.set(1.3, 0, 2.25)), camS); if (p) marker(p, "Moon's orbit: empty", showA, '#bfc6d6', 1);
      const p2 = toScreen(tmp.set(-3.2, -0.4, 1.8), camS); if (p2) txt('← to the Sun', 230, 780, 44, { weight: 800, color: '#ffd23f', alpha: smooth((ls - 1.2) / 0.3) });
    }
    if (k === 'wobble') {
      const STOP = 2.4;
      if (ls < STOP) { const p = toScreen(bary.position, camS); if (p) marker(p, 'shared center', smooth((ls - 0.4) / 0.3), '#ff6b6b', 1); txt('BEFORE', W / 2, 430, 64, { weight: 900, color: '#bfc6d6', alpha: smooth(ls / 0.2) });
        const pm = toScreen(moonS.position, camS); if (pm && pm[1] > 380) txt('Moon (ghost)', pm[0], pm[1] - 60, 38, { weight: 800, color: '#bfc6d6', alpha: 0.9 }); }
      else txt('NOW: no wobble', W / 2, 430, 64, { weight: 900, color: '#80ed99', alpha: smooth((ls - STOP) / 0.2) });
    }
    if (k === 'flag') { const p = toScreen(flag.position, camS); if (p) marker(p, 'ok then', smooth((ls - 2.4) / 0.3), '#ffffff', -1); }
    if (k === 'tilt') {
      const d = tiltDeg(ls), sh = d > 40 || d < 8;
      txt('tilt: ' + d.toFixed(1) + '°', W / 2, 395, 84, { weight: 900, color: sh ? '#ff6b6b' : '#ffd23f', alpha: smooth(ls / 0.25) });
    }
  }
  txt('What if the Moon', W / 2, 190, 64, { weight: 800 });
  txt('disappeared?', W / 2, 268, 64, { weight: 800 });
  const sh = shoutAt(t);
  if (sh) {
    const age = t - sh.t, len = shoutLen(sh), pop = 1 + 0.35 * Math.max(0, 1 - age / 0.12), fade = 1 - smooth((age - (len - 0.25)) / 0.25);
    const slow = sh.rate < 0.7, big = sh.key === 'poof';
    ctx.save(); ctx.translate(W / 2 + Math.sin(t * 61) * (big ? 12 : 4), 1065); ctx.rotate((sh.i % 2 ? 1 : -1) * 0.05);
    if (slow) ctx.scale(1.15, 0.85);
    txt(slow ? 'BOOOMBOOOCLAAAT...' : 'BOMBOCLAT!', 0, 0, (big ? 140 : 96) * pop, { weight: 900, color: big ? '#ff3b3b' : slow ? '#ff9f9f' : '#ffd23f', alpha: fade, maxW: slow ? 820 : 980 });
    ctx.restore();
  }
  const a = smooth(ls / 0.18), off = (1 - a) * 22;
  txt(s.top, W / 2, 1190 + off, 56, { weight: 700, color: '#eee', alpha: a });
  const bigCol = k === 'normal' || k === 'end' || k === 'stars' || k === 'orbit' ? '#80ed99' : k === 'poof' || k === 'wolf' || k === 'seasons' || k === 'eclipse' ? '#ff6b6b' : '#ffd23f';
  txt(s.big, W / 2, 1300 + off, 124, { weight: 900, color: bigCol, alpha: a });
  s.label.split('\n').forEach((line, i) => line && txt(line, W / 2, 1412 + i * 64 + off, 50, { weight: 700, alpha: a }));
  const cut = t0 => { if (t > t0 - 0.25 && t < t0) { ctx.fillStyle = `rgba(0,0,0,${smooth((t - t0 + 0.25) / 0.25)})`; ctx.fillRect(0, 0, W, H); } if (t >= t0 && t < t0 + 0.35) { ctx.fillStyle = `rgba(0,0,0,${1 - smooth((t - t0) / 0.35)})`; ctx.fillRect(0, 0, W, H); } };
  ['dark', 'orbit', 'wobble', 'tides', 'eclipse', 'wolf', 'flag', 'tilt', 'seasons', 'end'].forEach(kk => cut(st(kk)));
  if (k === 'poof' && t > POOF && t < POOF + 0.25) { ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - (t - POOF) / 0.25)})`; ctx.fillRect(0, 0, W, H); }
  if (t > T_FLASH - 0.5) { ctx.fillStyle = `rgba(255,255,255,${smooth((t - T_FLASH + 0.5) / 0.5)})`; ctx.fillRect(0, 0, W, H); }
}

