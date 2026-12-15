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
    if (fbm(v.x * 1.6 + 2, v.y * 1.6 + 5, v.z * 1.6) > 0.56) g -= 0.2;
    for (const [cv, cr] of craters) { const d = v.distanceTo(cv); if (d < cr) g -= 0.12 * (1 - d / cr); else if (d < cr * 1.15) g += 0.06; }
    c.setRGB(g, g, g * 1.02);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}
// Earth geometry; frozen=true gives the icy ball. Also returns land points for city lights.
function earthGeo(frozen) {
  const geo = new THREE.IcosahedronGeometry(1, 40);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    v.set(0, 0, 0); for (let k = 0; k < 3; k++) v.x += p.getX(i + k) / 3, v.y += p.getY(i + k) / 3, v.z += p.getZ(i + k) / 3;
    const n = fbm(v.x * 2.4 + 3, v.y * 2.4, v.z * 2.4) + 0.06 * fbm(v.x * 40, v.y * 40, v.z * 40);
    if (frozen) { c.set(n > 0.52 ? 0xe8f0f8 : 0xb9d6ea); if (Math.abs(v.y) > 0.9) c.set(0xffffff); }
    else { if (n > 0.52) c.set(n > 0.62 ? 0x8a7a4a : 0x4f9a44); else c.set(n > 0.48 ? 0x3a86c8 : 0x1f5fa8); if (Math.abs(v.y) > 0.92) c.set(0xf2f6fa); }
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

/* =====================  field (meters)  ===================== */
const field = new THREE.Scene();
const SKY_DAY = new THREE.Color(0x8ecbff), SKY_NIGHT = new THREE.Color(0x16234d), SKY_DARK = new THREE.Color(0x020309);
field.background = SKY_DAY.clone(); field.fog = new THREE.Fog(SKY_DAY.clone(), 60, 600);
const cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 4000);
const hemi = new THREE.HemisphereLight(0xdff0ff, 0x5a7a4a, 1.2); field.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dd, 2.2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
field.add(sun, sun.target);
const lamp = new THREE.PointLight(0xffc27a, 0, 30); lamp.position.set(0.6, 2.6, 3.6); field.add(lamp);        // keeps the guys visible in the dark
const ventLight = new THREE.PointLight(0xff7a2a, 0, 18); ventLight.position.set(0.6, 0.8, 0.4); field.add(ventLight);
const grassMat = new THREE.MeshStandardMaterial({ color: 0x6fb85e, roughness: 1 });
const frostMat = new THREE.MeshStandardMaterial({ color: 0x6fb85e, roughness: 1 });
const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 1 });
const iceMat = new THREE.MeshStandardMaterial({ color: 0xbfe3f5, roughness: 0.25, metalness: 0.1 });
const leafMat = new THREE.MeshStandardMaterial({ color: 0x3f8a43, roughness: 0.85, flatShading: true });
const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), grassMat); groundMesh.rotation.x = -Math.PI / 2; groundMesh.receiveShadow = true; field.add(groundMesh);
const scenery = new THREE.Group(); field.add(scenery);
{
  const r = rng(12);
  for (let i = 0; i < 40; i++) {
    const a = r() * Math.PI * 1.2 + Math.PI * 0.9, d = 18 + r() * 120;
    const tr = new THREE.Group(), h = 3 + r() * 4;
    tr.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, h, 6).translate(0, h / 2, 0), M(0x6b4a2b)));
    tr.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + r() * 1.4, 0).translate(0, h + 1, 0), leafMat));
    tr.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); scenery.add(tr);
  }
  scenery.traverse(o => { if (o.isMesh) o.castShadow = true; });
}
// star dome + milky way band
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
const mwMat = new THREE.PointsMaterial({ color: 0xbfd0ff, size: 1.8, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
{
  const r = rng(77), n = 4200, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = 0.02 + r() * 0.98, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * s * 1500, u * 1500, Math.sin(a) * s * 1500], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  field.add(new THREE.Points(g, starMat));
  const m = 3600, mp = new Float32Array(m * 3), r2 = rng(901), nrm = new THREE.Vector3(0.5, 0.35, 0.8).normalize(), u1 = new THREE.Vector3().crossVectors(nrm, new THREE.Vector3(0, 1, 0)).normalize(), u2 = new THREE.Vector3().crossVectors(nrm, u1);
  const v = new THREE.Vector3();
  for (let i = 0; i < m; i++) {
    const a = r2() * Math.PI * 2, off = (r2() + r2() + r2() - 1.5) * 0.18;
    v.copy(u1).multiplyScalar(Math.cos(a)).addScaledVector(u2, Math.sin(a)).addScaledVector(nrm, off).normalize();
    if (v.y < 0.03) v.y = 0.03 + r2() * 0.3;
    mp.set([v.x * 1490, v.y * 1490, v.z * 1490], i * 3);
  }
  const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(mp, 3)); field.add(new THREE.Points(g2, mwMat));
}
// the Moon (goes dark), the Sun
const moonMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
const skyMoon = new THREE.Mesh(moonGeo(4), moonMat);
const MOON_POS = new THREE.Vector3(-30, 47, -125); skyMoon.position.copy(MOON_POS); skyMoon.scale.setScalar(8.5); field.add(skyMoon);
const sunDisk = glowSprite(0xfff3b0, 90); sunDisk.material.fog = false; const SUN_POS = new THREE.Vector3(-22, 44, -125); sunDisk.position.copy(SUN_POS); field.add(sunDisk);
const sunCore = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff7d0, fog: false })); sunCore.position.copy(SUN_POS); field.add(sunCore);
// geyser / vent
const vent = new THREE.Group(); field.add(vent);
vent.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0).scale(1, 0.6, 1), M(0x3a2f2a)));
const ventGlow = glowSprite(0xff7a2a, 2.2); ventGlow.position.set(0, 0.25, 0); vent.add(ventGlow);
const steam = Array.from({ length: 9 }, () => { const s = glowSprite(0xdfe8f0, 1); s.material.opacity = 0.35; vent.add(s); return s; });
vent.position.set(0.55, 0.25, -0.9); vent.scale.setScalar(0.8);
// fishing rod
const rod = new THREE.Group();
rod.add(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.03, 2.3, 6).translate(0, 1.15, 0), M(0x8b5a2b)));
rod.add(new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1.6, 4).translate(0, -0.8, 0).translate(0, 2.3, 0), new THREE.MeshBasicMaterial({ color: 0xffffff })));
// people
const hero = makePerson(0xff6b2c, 0x1d3557, 0xf1c27d); field.add(hero.root);
const friend = makePerson(0x4ea8de, 0x333333, 0x8d5524); field.add(friend.root);
friend.g.add(rod); rod.position.set(0.42, 1.0, 0.3); rod.rotation.set(-0.5, 0, -0.75);
const glasses = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.05), M(0x111111)); glasses.position.set(0, 0.05, 0.22); hero.head.add(glasses);
const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.06, 6, 14), M(0xe63946)); scarf.rotation.x = Math.PI / 2; scarf.position.set(0, 1.44, 0); hero.g.add(scarf);
const scarf2 = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.06, 6, 14), M(0x80ed99)); scarf2.rotation.x = Math.PI / 2; scarf2.position.set(0, 1.44, 0); friend.g.add(scarf2);

/* =====================  space  ===================== */
const space = new THREE.Scene(); space.background = new THREE.Color(0x02030a);
const camS = new THREE.PerspectiveCamera(45, W / H, 0.01, 5000);
const ambS = new THREE.AmbientLight(0x7f93c9, 0.6); space.add(ambS);
const sunS = new THREE.DirectionalLight(0xfff4e0, 2.8); sunS.position.set(-6, 3, 6); space.add(sunS);
{
  const r = rng(5150), n = 2500, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * s * 900, u * 900, Math.sin(a) * s * 900], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  space.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false })));
}
const earthPos = new THREE.Group(); space.add(earthPos);
const earthTilt = new THREE.Group(); earthPos.add(earthTilt);
const earth = new THREE.Group(); earthTilt.add(earth);
const earthLive = new THREE.Mesh(earthGeo(false), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 }));
const earthIce = new THREE.Mesh(earthGeo(true), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.6 }));
earth.add(earthLive, earthIce);
const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.03, 48, 32), new THREE.MeshBasicMaterial({ color: 0x6fb3ff, transparent: true, opacity: 0.12, side: THREE.BackSide })); earthTilt.add(atmo);
// city lights
const cityMat = new THREE.PointsMaterial({ color: 0xffd98a, size: 3, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false });
{
  const r = rng(404), pts = []; let tries = 0;
  while (pts.length < 520 * 3 && tries++ < 20000) { const u = r() * 2 - 1, a = r() * 6.283, s = Math.sqrt(1 - u * u), x = Math.cos(a) * s, y = u, z = Math.sin(a) * s; if (fbm(x * 2.4 + 3, y * 2.4, z * 2.4) > 0.53 && Math.abs(y) < 0.8) pts.push(x * 1.012, y * 1.012, z * 1.012); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3)); earth.add(new THREE.Points(g, cityMat));
}
// sun (space)
const SUNP = new THREE.Vector3(-1.5, 2.4, 0);
const sunBall = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.MeshBasicMaterial({ color: 0xfff2a0 })); sunBall.position.copy(SUNP); space.add(sunBall);
const sunGlowS = glowSprite(0xffe08a, 6); sunGlowS.position.copy(SUNP); space.add(sunGlowS);
const photon = glowSprite(0xfff6c0, 0.7); space.add(photon);
const trail = Array.from({ length: 7 }, () => { const s = glowSprite(0xffe08a, 0.4); space.add(s); return s; });
// plan B
const alpha = new THREE.Group(); space.add(alpha);
alpha.add(glowSprite(0xfff1c0, 2.4)); alpha.add(new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff })));
const planLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)]), new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.12, gapSize: 0.1, transparent: true, opacity: 0.55 })); space.add(planLine);
const voyager = new THREE.Group();
voyager.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.1), M(0xcccccc)));
{ const dish = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.06, 12).rotateX(Math.PI / 2), M(0xf2f2f2)); dish.position.set(0.1, 0, 0); voyager.add(dish); }
voyager.add(glowSprite(0xffffff, 0.35)); space.add(voyager);

/* =====================  per-frame  ===================== */
const tmp = new THREE.Vector3(), cA = new THREE.Color();
const IDX = k => STAGES.findIndex(x => x.key === k);
function setSky(col, near, far) { field.background.copy(col); field.fog.color.copy(col); field.fog.near = near; field.fog.far = far; }
function nightLights(k, lampI) {
  hemi.color.set(0x8fa6ff); hemi.groundColor.set(0x1a2230); hemi.intensity = lerp(0.55, 0.16, k);
  sun.color.set(0xb8c8ff); sun.intensity = lerp(1.1, 0.03, k); sun.position.set(-12, 22, -14);
  cA.copy(SKY_NIGHT).lerp(SKY_DARK, k); setSky(cA, 40, 260);
  starMat.opacity = lerp(0.45, 1, k); lamp.intensity = lampI;
}
function dayLights() {
  hemi.color.set(0xdff0ff); hemi.groundColor.set(0x5a7a4a); hemi.intensity = 1.2;
  sun.color.set(0xfff2dd); sun.intensity = 2.2; sun.position.set(9, 21, 13);
  setSky(SKY_DAY, 60, 600); starMat.opacity = 0; lamp.intensity = 0;
}
const fmtClock = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const weekDay = ls => 1 + 6 * smooth(ls / 3.4);
const weekTemp = ls => lerp(15, -3, smooth(ls / 3.6));
const yearDay = ls => lerp(7, 365, smooth((ls - 0.3) / 3.2));
const yearTemp = ls => lerp(-3, -100, smooth((ls - 0.3) / 3.2));
function updateField(t) {
  const s = stageAt(t), ls = t - s.start, env = shoutEnv(t), k = s.key, i = stageIndex(t);
  const isDay = k === 'normal' || k === 'wait' || (k === 'dark' && t < BLACK);
  // lights
  if (isDay) dayLights();
  else {
    const dk = { dark: 0.95, stars: 0.8, week: 0.9, plants: 0.95, year: 0.95, vent: 0.95, end: 0.85 }[k] ?? 0.9;
    nightLights(dk, k === 'dark' ? 5 + 9 * smooth((t - BLACK - 0.5) / 1.5) : k === 'stars' || k === 'end' ? 12 : 16);
  }
  ventLight.intensity = k === 'vent' ? 24 * smooth(ls / 0.5) : 0;
  // ground, trees
  groundMesh.material = isDay || k === 'dark' || k === 'stars' ? grassMat : k === 'week' ? frostMat : k === 'year' ? iceMat : snowMat;
  if (k === 'week') frostMat.color.set(0x6fb85e).lerp(new THREE.Color(0xf4f8fc), smooth(ls / 3.6));
  leafMat.color.set(0x3f8a43); if (i === IDX('plants')) leafMat.color.lerp(cA.set(0x6b4a2b), smooth((ls - 0.6) / 2.4)); else if (i > IDX('plants')) leafMat.color.set(0x6b4a2b);
  // sky objects
  sunDisk.visible = sunCore.visible = k === 'normal' || k === 'wait' || (k === 'dark' && t < BLACK);
  skyMoon.visible = k === 'stars'; moonMat.color.set(0x07080d);
  mwMat.opacity = k === 'stars' || k === 'end' ? 0.55 : k === 'dark' && t > BLACK ? 0.3 : 0;
  // props
  glasses.visible = k === 'wait'; scarf.visible = scarf2.visible = i >= IDX('week'); rod.visible = k === 'year';
  vent.visible = k === 'vent';
  if (k === 'vent') steam.forEach((sp, n) => { const a = ((t * 0.7 + n / 9) % 1); sp.position.set(0.12 * Math.sin(t * 3 + n), 0.3 + a * 3.8, 0.1 * Math.cos(n)); sp.scale.setScalar(0.6 + a * 1.6); sp.material.opacity = 0.4 * (1 - a); });
  // people
  hero.root.position.set(0, 1, 0); hero.root.rotation.set(0, 0.25, 0);
  friend.root.position.set(1.15, 1, -0.4); friend.root.rotation.set(0, -0.5, 0);
  pose(hero, 'stand', t, env); pose(friend, 'stand', t + 1);
  hero.head.rotation.set(-0.1 - 0.3 * env, 0, 0); friend.head.rotation.set(-0.1, 0, 0);
  let pos = [0.9, 1.5, 4.6], look = [-0.6, 3.6, -8];
  const SKYCAM = [lerp(2.4, 1.6, smooth(ls / 4.4)), 1.3, 7.4], SKYLOOK = [-0.9, 3.6, -8];
  const cold = () => { hero.shL.rotation.set(-1.2, 0, 0.6); hero.shR.rotation.set(-1.2, 0, -0.6); friend.shL.rotation.set(-1.2, 0, 0.6); friend.shR.rotation.set(-1.2, 0, -0.6); };
  if (k === 'normal') { hero.head.rotation.set(-0.45, 0.3, 0); friend.head.rotation.set(-0.45, 0.4, 0); hero.root.rotation.y = 0.9; friend.root.rotation.y = 0.5; pos = SKYCAM; look = SKYLOOK; }
  else if (k === 'wait') {
    hero.head.rotation.set(-0.35, 0.3, 0); friend.head.rotation.set(-0.45, 0.4, 0); hero.root.rotation.y = 0.9; friend.root.rotation.y = 0.5;
    hero.shL.rotation.set(0, 0, -0.9); hero.shR.rotation.set(0, 0, 0.9); pos = SKYCAM; look = SKYLOOK;
  }
  else if (k === 'dark') {
    hero.root.rotation.y = 0.9; friend.root.rotation.y = 0.5; hero.head.rotation.set(-0.45, 0.3, 0); friend.head.rotation.set(-0.45, 0.4, 0);
    if (t > BLACK) { const a = smooth((t - BLACK) / 0.25); hero.shL.rotation.z = -1.0 - 1.4 * a; hero.shR.rotation.z = 1.0 + 1.4 * a; friend.shL.rotation.z = -2.6 * a; friend.shR.rotation.z = 2.6 * a; hero.head.rotation.x = -0.45 - 0.3 * env; }
    pos = [1.6, 1.3, 7.4]; look = SKYLOOK;
  }
  else if (k === 'stars') {
    friend.root.position.set(1.3, 1, -0.05); friend.root.rotation.set(0, Math.PI + 0.4, 0); friend.head.rotation.set(-0.4, 0, 0);
    hero.root.rotation.y = 0.6; hero.head.rotation.set(-0.5, 0, 0);
    if (ls > 1.2 && ls < 3.6) { friend.root.rotation.y = 0.2; friend.head.rotation.set(-0.1, 0, 0); pose(friend, 'up', t, 0); friend.root.position.y = 1 + Math.abs(Math.sin(t * 9)) * 0.25; }
    pos = [lerp(2.6, 2.0, smooth(ls / 4.4)), 1.4, 6.6]; look = [0.2, 3.6, -8];
  }
  else if (k === 'week') {
    hero.root.position.x = 0.03 * Math.sin(t * 40); friend.root.position.x = 1.15 + 0.03 * Math.sin(t * 37 + 1); cold();
    pos = [1.0, 1.6, 6.0]; look = [0.3, 2.0, -6];
  }
  else if (k === 'plants') {
    cold(); friend.head.rotation.set(0.3, 0.4, 0); hero.head.rotation.set(0.25, -0.3, 0); hero.root.rotation.y = 0.5; friend.root.rotation.y = -0.2;
    pos = [1.0, 1.6, 6.0]; look = [0.3, 2.0, -6];
  }
  else if (k === 'year') {
    hero.root.rotation.y = 0.5; friend.root.rotation.set(0, -0.2, 0); friend.head.rotation.set(0.3, 0, 0);
    friend.shR.rotation.set(-0.9, 0, 0.3); friend.shL.rotation.set(-0.9, 0, -0.3); hero.shL.rotation.set(-1.2, 0, 0.6); hero.shR.rotation.set(-1.2, 0, -0.6);
    rod.rotation.z = -0.75 + 0.05 * Math.sin(t * 1.5);
    pos = [1.0, 1.6, 6.0]; look = [0.3, 2.0, -6];
  }
  else if (k === 'vent') {
    hero.root.position.set(-0.3, 1, 0.3); hero.root.rotation.y = 0.9; friend.root.position.set(1.7, 1, 0.1); friend.root.rotation.y = -0.9;
    hero.shL.rotation.set(-1.4, 0, 0.2); hero.shR.rotation.set(-1.4, 0, -0.2); friend.shL.rotation.set(-1.4, 0, 0.2); friend.shR.rotation.set(-1.4, 0, -0.2);
    pos = [1.0, 1.4, 6.0]; look = [0.3, 2.3, -6];
  }
  else if (k === 'end') {
    hero.root.rotation.y = 0.9; friend.root.rotation.y = 0.5; hero.head.rotation.set(-0.45 - 0.2 * env, 0.3, 0); friend.head.rotation.set(-0.45, 0.4, 0);
    hero.root.position.set(0.2, 1, 0.3); friend.root.position.set(1.0, 1, -0.4);
    pos = [lerp(1.6, 2.3, smooth(ls / 4.4)), 1.3, 7.4]; look = SKYLOOK;
  }
  cam.up.set(0, 1, 0); cam.position.set(...pos); cam.lookAt(...look);
  sun.target.position.set(0, 0, -2);
}
const spaceEarth = th => tmp.set(SUNP.x + 3.4 * Math.cos(th), SUNP.y + 3.4 * Math.sin(th), 0);
let PLAN_P = 0;
function updateSpace(t) {
  const s = stageAt(t), ls = t - s.start, k = s.key;
  camS.up.set(0, 1, 0); earthTilt.rotation.set(0, 0, -23.4 * Math.PI / 180); earth.rotation.set(0, t * 0.25, 0);
  earthPos.scale.setScalar(1);
  sunBall.visible = sunGlowS.visible = k === 'off' || k === 'orbit'; photon.visible = false; trail.forEach(x => x.visible = false);
  alpha.visible = planLine.visible = voyager.visible = k === 'plan';
  earthIce.visible = k === 'cold' || k === 'plan'; earthLive.visible = !earthIce.visible;
  cityMat.opacity = k === 'orbit' ? 1 : 0; ambS.intensity = k === 'off' ? 0.25 : (k === 'cold' || k === 'plan') ? 1.5 : 0.6; ambS.color.set(k === 'cold' || k === 'plan' ? 0xb8cbef : 0x7f93c9); sunS.intensity = k === 'off' ? 2.8 : 0;
  atmo.material.opacity = k === 'cold' || k === 'plan' ? 0.05 : 0.12;
  if (k === 'off' || k === 'orbit') {
    const th = k === 'off' ? -0.5 + 0.03 * ls : -0.5 + 0.04 * ls;
    earthPos.position.copy(spaceEarth(th)); earthPos.scale.setScalar(0.8);
    sunS.position.copy(SUNP).sub(earthPos.position).setLength(10);
    const lit = k === 'off' ? 1 - smooth((t - SWITCH) / 0.25) : 0;
    sunBall.material.color.set(0x241a14).lerp(cA.set(0xfff2a0), lit); sunGlowS.material.opacity = lit; sunGlowS.scale.setScalar(6 * (0.6 + 0.4 * lit));
    if (k === 'off') {
      const p = (t - SWITCH - 0.1) / 2.6; PLAN_P = p;
      if (p > 0 && p < 1) { photon.visible = true; photon.position.lerpVectors(SUNP, earthPos.position, p); trail.forEach((x, n) => { x.visible = true; x.position.lerpVectors(SUNP, earthPos.position, clamp(p - (n + 1) * 0.035, 0, 1)); x.material.opacity = 1 - (n + 1) / 8; }); }
    }
    camS.position.set(0, 0, 14); camS.lookAt(0, 0, 0);
  } else if (k === 'cold') {
    earthPos.position.set(0, 0, 0); camS.position.set(0, 0.3, 6.8); camS.lookAt(0, -0.45, 0);
  } else if (k === 'plan') {
    const E = new THREE.Vector3(-1.5, -0.2, 0), A = new THREE.Vector3(1.6, 2.3, 0);
    earthPos.position.copy(E); earthPos.scale.setScalar(0.5); alpha.position.copy(A);
    planLine.geometry.setFromPoints([E, A]); planLine.computeLineDistances();
    PLAN_P = clamp(smooth((ls - 0.6) / 3.4), 0, 1); voyager.position.lerpVectors(E, A, 0.08 + 0.89 * PLAN_P); voyager.rotation.z = Math.atan2(A.y - E.y, A.x - E.x);
    camS.position.set(0, 0, 14); camS.lookAt(0, 0, 0);
  }
}

/* =====================  HUD  ===================== */
function drawHUD(t) {
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
  if (t >= T_FLASH) {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    const a1 = smooth((t - T_MORAL) / 0.35), a2 = smooth((t - T_MORAL - 0.45) / 0.35);
    txt('Moral of the story:', W / 2, 880 - (1 - a1) * 20, 64, { weight: 600, color: '#111', stroke: false, alpha: a1 });
    txt('Never unplug the Sun.', W / 2, 990 - (1 - a2) * 20, 84, { weight: 900, color: '#111', stroke: false, alpha: a2 });
    return;
  }
  const s = stageAt(t), ls = t - s.start, k = s.key, showA = smooth((ls - 0.5) / 0.3);
  if (s.scene === 'field') {
    headBubble(friend, cam, 'nice sun today', st('normal') + 0.8, st('normal') + 2.3, t);
    headBubble(hero, cam, "it's ok i guess", st('normal') + 2.5, st('normal') + 4.2, t);
    headBubble(hero, cam, 'so warm. so cozy', st('wait') + 0.4, st('wait') + 2.2, t);
    headBubble(friend, cam, 'what could go wrong', st('wait') + 2.4, st('wait') + 4.0, t);
    headBubble(hero, cam, 'who turned it off??', st('dark') + 1.6, st('dark') + 3.0, t);
    headBubble(friend, cam, 'was it you', st('dark') + 3.0, st('dark') + 4.1, t);
    headBubble(friend, cam, 'STARS!!', st('stars') + 1.3, st('stars') + 2.8, t);
    headBubble(hero, cam, 'where is the moon', st('stars') + 2.8, st('stars') + 4.3, t);
    headBubble(hero, cam, "it's kinda chilly", st('week') + 0.6, st('week') + 2.4, t);
    headBubble(friend, cam, 'put on a hat', st('week') + 2.5, st('week') + 4.2, t);
    headBubble(friend, cam, 'the plants died', st('plants') + 0.7, st('plants') + 2.4, t);
    headBubble(hero, cam, 'rip salad', st('plants') + 2.6, st('plants') + 4.2, t);
    headBubble(friend, cam, 'ice fishing!', st('year') + 0.4, st('year') + 2.2, t);
    headBubble(hero, cam, 'caught nothing', st('year') + 2.7, st('year') + 4.3, t);
    headBubble(hero, cam, 'free heat??', st('vent') + 0.8, st('vent') + 2.4, t);
    headBubble(friend, cam, "it's tiny but ok", st('vent') + 2.5, st('vent') + 4.2, t);
    headBubble(hero, cam, 'cold but pretty', st('end') + 1.0, st('end') + 2.6, t);
    headBubble(friend, cam, 'just cold', st('end') + 2.7, st('end') + 4.2, t);
    if (k === 'normal') { const p = toScreen(SUN_POS, cam); if (p) marker(p, 'the Sun', showA, '#ffd23f', 1); }
    if (k === 'wait') {
      const rem = 499 * (1 - smooth((ls - 0.3) / 3.6)), a = smooth((ls - 0.2) / 0.3);
      txt('sunlight still on its way', W / 2, 395, 44, { weight: 800, color: '#eee', alpha: a });
      txt(fmtClock(rem), W / 2, 480, 112, { weight: 900, color: '#ffd23f', alpha: a });
    }
    if (k === 'stars' && ls > 0.5) { const p = toScreen(MOON_POS, cam); if (p && p[1] > 330) marker(p, 'Moon: lights off', showA, '#bfc6d6', 1); }
    if (k === 'week' || k === 'year') {
      const d = k === 'week' ? weekDay(ls) : yearDay(ls), tp = k === 'week' ? weekTemp(ls) : yearTemp(ls), a = smooth(ls / 0.3);
      txt('day ' + Math.round(d), W / 2, 410, 64, { weight: 900, color: '#eee', alpha: a });
      txt(tp.toFixed(0) + ' °C', W / 2, 500, 100, { weight: 900, color: tp < 0 ? '#9fd6ff' : '#ffd23f', alpha: a });
    }
    if (k === 'plants') { const a = smooth((ls - 0.3) / 0.3); txt('Oxygen in the air', W / 2, 410, 48, { weight: 800, color: '#eee', alpha: a }); txt('still 21%', W / 2, 500, 100, { weight: 900, color: '#80ed99', alpha: a }); }
    if (k === 'vent') {
      const a = smooth((ls - 0.5) / 0.4), g = smooth((ls - 0.9) / 1.0);
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.roundRect(110, 380, 860, 250, 28); ctx.fill();
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(160, 460, 760 * g, 44); ctx.fillStyle = '#ff6b6b'; ctx.fillRect(160, 560, Math.max(3, 760 * 0.00027 * g), 44); ctx.restore();
      txt('Sunlight: 174,000 TW', 160, 430, 38, { weight: 800, color: '#ffd23f', align: 'left', alpha: a });
      txt('Earth core heat: ~47 TW', 160, 535, 38, { weight: 800, color: '#ff6b6b', align: 'left', alpha: a });
    }
  } else {
    if (k === 'off') {
      txt('not to scale', W / 2, 1135, 34, { weight: 700, color: '#aaa', alpha: 0.9 });
      if (t > SWITCH) txt('SUN: OFF', W / 2, 410, 96, { weight: 900, color: '#ff6b6b', alpha: smooth((t - SWITCH) / 0.2) });
      if (PLAN_P > 0 && PLAN_P < 1) { const p = toScreen(photon.position, camS); if (p) marker(p, 'last light', 1, '#ffd23f', 1); }
    }
    if (k === 'orbit') {
      txt('dead Sun', 292, 760, 40, { weight: 800, color: '#bfc6d6', alpha: showA });
      txt('30 km/s', 790, 1030, 56, { weight: 900, color: '#ffd23f', alpha: showA });
    }
    if (k === 'cold') { const tp = lerp(-100, -237, smooth(ls / 3.4)); txt(tp.toFixed(0) + ' °C', W / 2, 410, 96, { weight: 900, color: '#9fd6ff', alpha: smooth(ls / 0.3) }); }
    if (k === 'plan') {
      const a = smooth((ls - 0.3) / 0.3);
      txt('year ' + Math.round(PLAN_P * 74800).toLocaleString('en-US'), W / 2, 420, 84, { weight: 900, color: '#ffd23f', alpha: a });
      const pa = toScreen(alpha.position, camS); if (pa) txt('Alpha Centauri', pa[0] - 60, pa[1] + 80, 44, { weight: 800, color: '#fff3c0', alpha: a });
      const pe = toScreen(earthPos.position, camS); if (pe) txt('Earth', pe[0], pe[1] + 110, 44, { weight: 800, color: '#9fd6ff', alpha: a });
    }
  }
  txt('What if the Sun', W / 2, 190, 64, { weight: 800 });
  txt('turned off?', W / 2, 268, 64, { weight: 800 });
  const sh = shoutAt(t);
  if (sh) {
    const age = t - sh.t, len = shoutLen(sh), pop = 1 + 0.35 * Math.max(0, 1 - age / 0.12), fade = 1 - smooth((age - (len - 0.25)) / 0.25);
    const slow = sh.rate < 0.7, big = sh.key === 'dark';
    ctx.save(); ctx.translate(W / 2 + Math.sin(t * 61) * (big ? 12 : 4), 1065); ctx.rotate((sh.i % 2 ? 1 : -1) * 0.05);
    if (slow) ctx.scale(1.15, 0.85);
    txt(slow ? 'BOOOMBOOOCLAAAT...' : 'BOMBOCLAT!', 0, 0, (big ? 140 : 96) * pop, { weight: 900, color: big ? '#ff3b3b' : slow ? '#ff9f9f' : '#ffd23f', alpha: fade, maxW: slow ? 820 : 980 });
    ctx.restore();
  }
  const a = smooth(ls / 0.18), off = (1 - a) * 22;
  txt(s.top, W / 2, 1190 + off, 56, { weight: 700, color: '#eee', alpha: a });
  const bigCol = ['normal', 'end', 'stars', 'orbit', 'plants'].includes(k) ? '#80ed99' : ['dark', 'off', 'week', 'year'].includes(k) ? '#ff6b6b' : '#ffd23f';
  txt(s.big, W / 2, 1300 + off, s.big.length > 13 ? 104 : 124, { weight: 900, color: k === 'plants' ? '#ff6b6b' : bigCol, alpha: a });
  s.label.split('\n').forEach((line, i) => line && txt(line, W / 2, 1412 + i * 64 + off, 50, { weight: 700, alpha: a }));
  const cut = t0 => { if (t > t0 - 0.25 && t < t0) { ctx.fillStyle = `rgba(0,0,0,${smooth((t - t0 + 0.25) / 0.25)})`; ctx.fillRect(0, 0, W, H); } if (t >= t0 && t < t0 + 0.35) { ctx.fillStyle = `rgba(0,0,0,${1 - smooth((t - t0) / 0.35)})`; ctx.fillRect(0, 0, W, H); } };
  STAGES.slice(1).forEach(x => cut(x.start));
  if (t > BLACK && t < BLACK + 0.2) { ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - (t - BLACK) / 0.2)})`; ctx.fillRect(0, 0, W, H); }
  if (t > T_FLASH - 0.5) { ctx.fillStyle = `rgba(255,255,255,${smooth((t - T_FLASH + 0.5) / 0.5)})`; ctx.fillRect(0, 0, W, H); }
}
