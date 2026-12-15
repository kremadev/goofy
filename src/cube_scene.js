/* =====================  space (planet radius = 1)  ===================== */
const space = new THREE.Scene(); space.background = new THREE.Color(0x02030a);
const camS = new THREE.PerspectiveCamera(50, W / H, 0.01, 5000);
const ambS = new THREE.AmbientLight(0xffffff, 0.18); space.add(ambS);
const sunS = new THREE.DirectionalLight(0xfff4e0, 2.8); space.add(sunS, sunS.target);
{
  const r = rng(5150), n = 2500, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * s * 900, u * 900, Math.sin(a) * s * 900], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  space.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false })));
}
const sunGlow = glowSprite(0xfff1c0, 60); space.add(sunGlow);
function hash3(x, y, z) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const f = v => v * v * (3 - 2 * v), xf = f(x - xi), yf = f(y - yi), zf = f(z - zi);
  let v = 0;
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) v += hash3(xi + a, yi + b, zi + c) * (a ? xf : 1 - xf) * (b ? yf : 1 - yf) * (c ? zf : 1 - zf);
  return v;
}
const fbm = (x, y, z) => vnoise(x, y, z) * 0.55 + vnoise(x * 2.1, y * 2.1, z * 2.1) * 0.3 + vnoise(x * 4.3, y * 4.3, z * 4.3) * 0.15;
const HC = 0.806;                // cube half-size for the same volume as a radius-1 sphere
const SEA_R = 0.278, RING = 0.33; // sea radius / habitable edge, as a fraction of the half-size
const planet = new THREE.Group(); space.add(planet);
const pGeo = new THREE.BoxGeometry(2 * HC, 2 * HC, 2 * HC, 60, 60, 60);
const PN = pGeo.attributes.position.count;
const pCube = Float32Array.from(pGeo.attributes.position.array), pSph = new Float32Array(PN * 3);
const colSph = new Float32Array(PN * 3), colLens = new Float32Array(PN * 3), colLava = new Float32Array(PN * 3), colNow = new Float32Array(PN * 3);
{
  const c = new THREE.Color(), v = new THREE.Vector3();
  for (let i = 0; i < PN; i++) {
    v.fromArray(pCube, i * 3); const s = v.clone().normalize(); s.toArray(pSph, i * 3);
    const n = fbm(s.x * 2.2 + 3, s.y * 2.2, s.z * 2.2);
    if (n > 0.5) c.set(n > 0.6 ? 0x8a7a4a : 0x4f9a44); else c.set(n > 0.46 ? 0x3a86c8 : 0x1f5fa8);
    if (Math.abs(s.y) > 0.9) c.set(0xf2f6fa);
    c.toArray(colSph, i * 3);
    // which face? local radius from face center
    const ax = Math.abs(v.x), ay = Math.abs(v.y), az = Math.abs(v.z);
    let u, w; if (ax >= ay && ax >= az) { u = v.y; w = v.z; } else if (ay >= az) { u = v.x; w = v.z; } else { u = v.x; w = v.y; }
    const r = Math.hypot(u, w) / HC, edge = Math.max(Math.abs(u), Math.abs(w)) / HC;
    const nn = fbm(v.x * 6, v.y * 6, v.z * 6);
    if (r < SEA_R) c.set(0x1f5fa8).lerp(new THREE.Color(0x0b2f6b), 1 - r / SEA_R);
    else if (r < SEA_R + 0.012) c.set(0xe8d8a0);
    else if (r < RING) c.set(0x4f9a44);
    else c.set(0x9a7b55).lerp(new THREE.Color(0xb9b2a6), clamp((r - RING) / 0.6)).multiplyScalar(0.85 + 0.25 * nn);
    if (edge > 0.985) c.set(0xd8d3cc);
    c.toArray(colLens, i * 3);
    const l = fbm(s.x * 5, s.y * 5, s.z * 5);
    c.set(l > 0.55 ? 0x2a1208 : l > 0.45 ? 0xb8300a : 0xff7a1a); c.toArray(colLava, i * 3);
  }
  pGeo.setAttribute('color', new THREE.BufferAttribute(colNow, 3));
}
const pMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: false, emissive: 0xff5a10, emissiveIntensity: 0 });
const pMesh = new THREE.Mesh(pGeo, pMat); planet.add(pMesh);
// air puddles over each sea
const airDiscs = new THREE.Group(); planet.add(airDiscs);
{
  const tex = canvasTex(128, 128, (x, w, h) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(140,200,255,0.9)'); g.addColorStop(0.5, 'rgba(120,190,255,0.55)'); g.addColorStop(1, 'rgba(120,190,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (const d of dirs) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(HC * 0.62, 40), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    const n = new THREE.Vector3(...d); m.position.copy(n).multiplyScalar(HC + 0.015); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); airDiscs.add(m);
  }
}
// gravity arrows on the +z face, tilted toward the face center
const arrows = new THREE.Group(); planet.add(arrows);
for (const [f, tilt] of [[0, 0], [0.25, 7.8], [0.5, 16.3], [0.75, 27], [0.97, 44]]) for (const sgn of f ? [1, -1] : [1]) {
  const a = tilt * Math.PI / 180 * sgn, dir = new THREE.Vector3(-Math.sin(a), 0, -Math.cos(a));
  const start = new THREE.Vector3(sgn * f * HC, 0, HC).addScaledVector(dir, -0.24);
  arrows.add(new THREE.ArrowHelper(dir, start, 0.24, 0xffd23f, 0.08, 0.06));
}
const morphM = t => { if (t < st('cube') + 0.6) return 0; if (t < st('collapse') + 0.6) return smooth((t - st('cube') - 0.6) / 2.0); return 1 - smooth((t - st('collapse') - 0.6) / 2.6); };
const seaK = t => smooth((t - st('oceans') - 0.4) / 2.4);
const heatK = t => t < st('collapse') + 0.6 ? 0 : smooth((t - st('collapse') - 0.6) / 2.0) * (1 - 0.35 * smooth((t - st('end')) / 4));
function updateSpace(t) {
  const s = stageAt(t), ls = t - s.start, m = morphM(t), sk = seaK(t), hk = heatK(t);
  const P = pGeo.attributes.position.array;
  const sphereEase = m;
  for (let i = 0; i < PN * 3; i++) { P[i] = lerp(pSph[i], pCube[i], sphereEase); colNow[i] = lerp(lerp(colSph[i], colLens[i], sk), colLava[i], hk); }
  pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true; pGeo.computeVertexNormals();
  pMat.emissiveIntensity = 0.55 * hk;
  airDiscs.visible = t > st('air') + 0.3 && t < st('collapse') + 0.8;
  airDiscs.children.forEach(d => d.material.opacity = smooth((t - st('air') - 0.3) / 1.2) * (1 - smooth((t - st('collapse')) / 0.8)));
  arrows.visible = s.key === 'gravity' && ls > 0.5;
  // orientation
  let rx = 0.42, ry = 0.5 + t * 0.12, rz = 0;
  if (s.key === 'gravity') { rx = 0.12; ry = 0.0; }
  if (s.key === 'sunrise') { rx = 0.1; ry = lerp(0.6, -0.6, smooth((ls - 0.3) / 3.6)); }
  if (s.key === 'collapse') { rx += Math.sin(t * 50) * 0.01 * smooth(ls / 0.5); }
  planet.rotation.set(rx, ry, rz);
  // light
  if (s.key === 'sunrise') { sunS.position.set(-10, 2, 0); ambS.intensity = 0.04; }
  else { sunS.position.set(-6, 4, 7); ambS.intensity = 0.18; }
  sunGlow.position.copy(sunS.position).normalize().multiplyScalar(400);
  const shake = s.key === 'collapse' ? 0.03 * Math.sin(t * 43) : 0;
  camS.position.set(shake, 0.35 + shake, 6.2); camS.lookAt(0, -0.52, 0);
}

/* =====================  ground (meters)  ===================== */
const ground = new THREE.Scene();
const SKY = new THREE.Color(0x8ecbff), DARK = new THREE.Color(0x0b1030), BLACK = new THREE.Color(0x02030a);
ground.background = SKY.clone(); ground.fog = new THREE.Fog(SKY.clone(), 60, 500);
const camG = new THREE.PerspectiveCamera(50, W / H, 0.05, 8000);
const hemiG = new THREE.HemisphereLight(0xdff0ff, 0x5a7a4a, 1.15); ground.add(hemiG);
const sunG = new THREE.DirectionalLight(0xfff2dd, 2.4); sunG.castShadow = true;
sunG.shadow.mapSize.set(2048, 2048); Object.assign(sunG.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
ground.add(sunG, sunG.target);
const flatG = new THREE.Group(); ground.add(flatG);
const groundMat = new THREE.MeshStandardMaterial({ color: 0x7cc46b, roughness: 0.95 });
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), groundMat); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; flatG.add(g); }
const sea = new THREE.Mesh(new THREE.PlaneGeometry(2000, 4000), new THREE.MeshStandardMaterial({ color: 0x1f6fb2, roughness: 0.3, metalness: 0.1 })); sea.rotation.x = -Math.PI / 2; sea.position.set(-1008, 0.03, 0); flatG.add(sea);
const sand = new THREE.Mesh(new THREE.PlaneGeometry(9, 4000), M(0xe8d8a0)); sand.rotation.x = -Math.PI / 2; sand.position.set(-3.5, 0.02, 0); sand.receiveShadow = true; flatG.add(sand);
const crowd = [];
{
  const r = rng(77), SH = [0xe63946, 0x4ea8de, 0xffd23f, 0x80ed99, 0xf15bb5, 0x9b5de5, 0xffffff, 0x2a9d8f], SK = [0xf1c27d, 0x8d5524, 0xc68642, 0xe0ac69, 0x5c3a21];
  for (let i = 0; i < 46; i++) { const p = makePerson(SH[Math.floor(r() * 8)], [0x1d3557, 0x333333, 0x6b4a2b][Math.floor(r() * 3)], SK[Math.floor(r() * 5)]); p.root.position.set(-7 + r() * 14, 1, -4 - r() * 34); p.root.rotation.y = r() * 6.28; flatG.add(p.root); crowd.push({ p, ph: r() * 6 }); }
  const umb = [0xe63946, 0xffd23f, 0x4ea8de];
  for (let i = 0; i < 6; i++) { const u = new THREE.Group(); u.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6).translate(0, 1.1, 0), M(0xffffff))); u.add(new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.5, 10).translate(0, 2.3, 0), M(umb[i % 3]))); u.position.set(-6 + r() * 8, 0, -6 - r() * 26); u.children.forEach(m => m.castShadow = true); flatG.add(u); }
}
const rocks = [];
{ const r = rng(19); for (let i = 0; i < 90; i++) { const s = 0.15 + r() * 0.6; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), M(0x8a7a6a)); m.position.set(18 + r() * 60, s * 0.4, -14 + r() * 18); m.rotation.set(r() * 3, r() * 3, 0); m.castShadow = true; flatG.add(m); rocks.push(m); } }
const STAR_N = 1500, starPos = new Float32Array(STAR_N * 3);
{ const r = rng(404); for (let i = 0; i < STAR_N; i++) { const u = r() * 0.95 + 0.05, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); starPos.set([Math.cos(a) * s * 3000, u * 3000, Math.sin(a) * s * 3000], i * 3); } }
const starGeo = new THREE.BufferGeometry(); starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starsG = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); ground.add(starsG);
const peak = new THREE.Mesh(new THREE.BoxGeometry(600, 600, 600, 1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xb4aca0, roughness: 1, flatShading: true })); peak.receiveShadow = true; ground.add(peak);
const peakRocks = new THREE.Group(); peak.add(peakRocks);
{ const r = rng(23); for (let i = 0; i < 260; i++) { const s = 0.2 + r() * 0.9, f = Math.floor(r() * 3), m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), M(0x8f877c)); const p = [300 - r() * 40, 300 - r() * 40]; const pos = [0, 0, 0]; pos[f] = 300; pos[(f + 1) % 3] = p[0]; pos[(f + 2) % 3] = p[1]; m.position.set(...pos); m.castShadow = true; peakRocks.add(m); } }
const flag = new THREE.Group();
{
  flag.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 6).translate(0, 1.2, 0), M(0xdddddd)));
  const tex = canvasTex(160, 100, (x, w, h) => { x.fillStyle = '#e63946'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '900 60px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('#1', w / 2, h / 2 + 3); });
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.56), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide })); cloth.position.set(0.47, 2.1, 0); flag.add(cloth);
  flag.children.forEach(m => m.castShadow = true); ground.add(flag);
}
const hero = makePerson(0xff6b2c, 0x1d3557, 0xf1c27d); ground.add(hero.root);
const friend = makePerson(0x4ea8de, 0x333333, 0x8d5524); ground.add(friend.root);
const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 14), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.3, roughness: 0.05, metalness: 0.2, depthWrite: false })); hero.head.add(helmet);
const ballG = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 2), M(0xffffff)); ballG.castShadow = true; ground.add(ballG);
const sweat = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), new THREE.MeshStandardMaterial({ color: 0x9fd6ff, roughness: 0.2 })); ground.add(m); return m; });
const TH_WALK = 16 * Math.PI / 180, TH_THIN = 30 * Math.PI / 180;
const tmp = new THREE.Vector3();
function walkLegs(p, t, sp = 6, amp = 0.55) { const w = Math.sin(t * sp); p.hipL.rotation.set(amp * w, 0, 0); p.hipR.rotation.set(-amp * w, 0, 0); p.shL.rotation.set(-0.5 * w, 0, -0.1); p.shR.rotation.set(0.5 * w, 0, 0.1); }
function updateGround(t) {
  const s = stageAt(t), ls = t - s.start, env = shoutEnv(t);
  const space_ = s.key === 'edge' || s.key === 'corner';
  flatG.visible = !space_; peak.visible = space_; flag.visible = s.key === 'corner';
  friend.root.visible = s.key === 'beach'; ballG.visible = s.key === 'walk'; helmet.visible = space_;
  sweat.forEach(d => d.visible = false);
  let sky = SKY.clone(), starA = 0;
  hero.root.rotation.set(0, 0, 0); pose(hero, 'stand', t, env); hero.head.rotation.set(-0.1 - 0.3 * env, 0, 0);
  hero.mouth.scale.set(1 + 1.2 * env, 0.3 + 2.0 * env, 0.45);
  let pos, look, roll = 0;
  sunG.intensity = 2.4; hemiG.intensity = 1.15;
  if (s.key === 'beach') {
    groundMat.color.set(0x7cc46b);
    hero.root.position.set(0.6, 1, 0.6); hero.root.rotation.y = 0.35;
    friend.root.position.set(2.3, 1, -0.4); friend.root.rotation.y = -0.6; pose(friend, 'stand', t + 1);
    crowd.forEach(c => { c.p.head.rotation.y = 0.4 * Math.sin(t * 0.8 + c.ph); c.p.shR.rotation.z = 0.12 + (c.ph > 4 ? 0.3 * Math.abs(Math.sin(t * 3 + c.ph)) * 3 : 0); });
    pos = [1.6, 2.3, 8.2]; look = [0.2, 1.1, -3];
  } else if (s.key === 'walk' || s.key === 'thin') {
    const thin = s.key === 'thin', th = thin ? TH_THIN : TH_WALK;
    groundMat.color.set(thin ? 0x8a7a6a : 0x8fae5a);
    if (thin) { sky = SKY.clone().lerp(DARK, smooth(ls / 3.5)); starA = smooth((ls - 1.2) / 2); }
    const hx = (thin ? 40 : 30) + 0.35 * ls;
    hero.root.position.set(hx, 1, 0.2); hero.root.rotation.set(0, Math.PI / 2, 0);
    // lean into the "hill": tilt toward +x by the gravity angle (+ exhaustion)
    hero.root.rotation.z = 0; hero.root.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), -(th * 0.9 + (thin ? 0.25 : 0.05)));
    walkLegs(hero, t, thin ? 3 : 5, thin ? 0.35 : 0.5);
    hero.mouth.scale.set(1 + 1.2 * env, (thin ? 0.9 + 0.5 * Math.abs(Math.sin(t * 4)) : 0.3) + 2.0 * env, 0.45);
    if (!thin) { const bt = Math.max(0, ls - 0.4); const bx = hx + 1.2 - 0.5 * 9.8 * Math.sin(TH_WALK) * 0.55 * bt * bt; ballG.position.set(bx, 0.2, 0.9); ballG.rotation.z = (hx + 1.2 - bx) / 0.2; }
    hero.head.getWorldPosition(tmp);
    sweat.forEach((d, i) => { const ph = (ls * 1.5 + i * 0.29) % 1; d.visible = true; d.position.set(tmp.x + Math.sin(i * 2.1) * 0.22 - ph * 0.3, tmp.y + 0.15 - ph * 0.9, tmp.z + Math.cos(i * 1.7) * 0.2); });
    roll = thin ? th : th * smooth((ls - 1.3) / 1.0);
    pos = [hx - 0.6, 2.0, 7.2]; look = [hx + 0.8, 1.1, 0];
  } else if (s.key === 'edge') {
    sky = BLACK.clone(); starA = 1; sunG.intensity = 3.0; hemiG.intensity = 0.35;
    peak.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 1).normalize(), new THREE.Vector3(0, 1, 0)); peak.position.set(0, -300 * Math.SQRT2, 0);
    hero.root.position.set(0, 0.27, 0); hero.root.rotation.set(0, Math.PI / 2 + 0.2 * Math.sin(t * 0.5) * 0, 0);
    pose(hero, 'sit', t, env); hero.hipL.rotation.set(-0.5, 0, -0.95); hero.hipR.rotation.set(-0.5, 0, 0.95);
    hero.shL.rotation.set(0, 0, -0.5 - 0.8 * env); hero.shR.rotation.set(0, 0, 0.5 + 0.8 * env);
    hero.head.rotation.set(-0.1 - 0.3 * env, -0.8, 0);
    pos = [4.8, 1.4, 4.2]; look = [0, 0.15, 0];
  } else if (s.key === 'corner') {
    sky = BLACK.clone(); starA = 1; sunG.intensity = 3.0; hemiG.intensity = 0.35;
    peak.quaternion.setFromUnitVectors(new THREE.Vector3(1, 1, 1).normalize(), new THREE.Vector3(0, 1, 0)); peak.position.set(0, -300 * Math.sqrt(3), 0);
    hero.root.position.set(0, 1.0, 0); hero.root.rotation.set(0, 0.5, 0);
    const plant = smooth((ls - 0.5) / 0.5);
    flag.position.set(0.45, lerp(1.2, 0, plant), -0.15); flag.rotation.set(0, 0.3, 0);
    hero.shR.rotation.set(-1.2 * (1 - plant) - 0.2, 0, 0.3); hero.shL.rotation.set(0, 0, -2.6 * smooth((ls - 1.4) / 0.4) + 0.2 * Math.sin(t * 8) * smooth((ls - 1.4) / 0.4));
    pos = [2.6, 1.9, 5.4]; look = [0.2, 1.0, 0];
  }
  ground.background.copy(sky); ground.fog.color.copy(sky);
  ground.fog.far = s.key === 'edge' || s.key === 'corner' ? 9000 : 500;
  starsG.material.opacity = starA;
  hemiG.color.set(starA > 0.5 ? 0x8899aa : 0xdff0ff);
  camG.up.set(Math.sin(roll), Math.cos(roll), 0);
  camG.position.set(...pos); camG.lookAt(...look);
  sunG.target.position.set(look[0], 0, look[2]); sunG.position.set(look[0] + 9, 21, look[2] + 13);
}

/* =====================  HUD  ===================== */
function drawHUD(t) {
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
  if (t >= T_FLASH) {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    const a1 = smooth((t - T_MORAL) / 0.35), a2 = smooth((t - T_MORAL - 0.45) / 0.35);
    txt('Moral of the story:', W / 2, 880 - (1 - a1) * 20, 64, { weight: 600, color: '#111', stroke: false, alpha: a1 });
    txt('never cube a planet.', W / 2, 990 - (1 - a2) * 20, 96, { weight: 900, color: '#111', stroke: false, alpha: a2 });
    return;
  }
  const s = stageAt(t), ls = t - s.start, showA = smooth((ls - 0.5) / 0.3);
  if (s.scene === 'space') {
    if (s.key === 'oceans') { planet.updateMatrixWorld(true); const best = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(d => new THREE.Vector3(...d).multiplyScalar(HC).applyMatrix4(planet.matrixWorld)).sort((a, b) => b.z - a.z)[0]; const p = toScreen(best, camS); if (p) marker(p, 'a sea', smooth((ls - 2.4) / 0.3), '#7fd8ff', 1); }
    if (s.key === 'gravity') { const p = toScreen(hp.set(0.97 * HC, 0, HC).applyMatrix4(planet.matrixWorld), camS); if (p) marker(p, '45°', smooth((ls - 1.2) / 0.3), '#ffd23f', 1); const p2 = toScreen(hp.set(0, 0, HC).applyMatrix4(planet.matrixWorld), camS); if (p2) marker(p2, 'level', smooth((ls - 0.8) / 0.3), '#80ed99', -1); }
    if (s.key === 'cube' || s.key === 'oceans' || s.key === 'air') { planet.updateMatrixWorld(true); }
    if (s.key === 'air') { const p = toScreen(hp.set(HC, HC, HC).applyMatrix4(planet.matrixWorld), camS); if (p) marker(p, 'no air', smooth((ls - 1.6) / 0.3), '#ff9f9f', 1); }
  } else {
    headBubble(friend, camG, 'kinda crowded', st('beach') + 0.8, st('beach') + 2.4, t);
    headBubble(hero, camG, 'everyone lives here now', st('beach') + 2.5, st('beach') + 4.3, t);
    headBubble(hero, camG, 'why is it uphill', st('walk') + 0.3, st('walk') + 1.5, t);
    headBubble(hero, camG, 'air pls', st('thin') + 0.6, st('thin') + 2.0, t);
    headBubble(hero, camG, 'the view tho', st('edge') + 0.4, st('edge') + 1.7, t);
    headBubble(hero, camG, 'best view on earth', st('corner') + 2.0, st('corner') + 3.8, t);
    if (s.key === 'walk' && ls > 1.6) {
      const a = smooth((ls - 1.6) / 0.3);
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#ffd23f'; ctx.fillStyle = '#ffd23f'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(880, 520); ctx.lineTo(880, 700); ctx.stroke(); ctx.beginPath(); ctx.moveTo(850, 690); ctx.lineTo(910, 690); ctx.lineTo(880, 740); ctx.closePath(); ctx.fill(); ctx.restore();
      txt('gravity', 880, 480, 46, { weight: 900, color: '#ffd23f', alpha: a });
      const pb = toScreen(ballG.position, camG); if (pb) marker(pb, 'your ball', smooth((ls - 2.4) / 0.3), '#ffffff', -1);
    }
    if (s.key === 'beach') { const p = toScreen(hp.set(-3, 0.3, 0), camG); if (p) marker(p, 'the sea', smooth((ls - 0.4) / 0.3) * (1 - smooth((ls - 2.6) / 0.3)), '#7fd8ff', -1); }
    if (s.key === 'edge') { const p = toScreen(hp.set(-3, 0.05, 0), camG); if (p) marker(p, 'the edge', smooth((ls - 0.6) / 0.3) * (1 - smooth((ls - 1.9) / 0.3)), '#ffd23f', -1); }
  }
  txt('What if Earth was', W / 2, 190, 66, { weight: 800 });
  txt('a cube?', W / 2, 268, 66, { weight: 800 });
  // BOMBOCLAT
  const sh = shoutAt(t);
  if (sh) {
    const age = t - sh.t, len = shoutLen(sh), pop = 1 + 0.35 * Math.max(0, 1 - age / 0.12), fade = 1 - smooth((age - (len - 0.25)) / 0.25);
    const slow = sh.rate < 0.7, squeak = sh.rate > 1.3;
    ctx.save(); ctx.translate(W / 2 + Math.sin(t * 61) * 4, 1065); ctx.rotate((sh.i % 2 ? 1 : -1) * 0.05);
    if (slow) ctx.scale(1.15, 0.85);
    if (sh.silent) { txt('bombocl...', 0, -20, 96, { weight: 900, color: '#9aa', alpha: fade }); txt('(no air = no sound)', 0, 60, 46, { weight: 800, color: '#ccc', alpha: fade }); }
    else txt(slow ? 'BOOOMBOOOCLAAAT...' : squeak ? 'bombo... clat...' : 'BOMBOCLAT!', 0, 0, (squeak ? 76 : 100) * pop, { weight: 900, color: slow ? '#ff9f9f' : squeak ? '#ffffff' : '#ffd23f', alpha: fade, maxW: slow ? 820 : 980 });
    ctx.restore();
  }
  // captions
  const a = smooth(ls / 0.18), off = (1 - a) * 22;
  txt(s.top, W / 2, 1190 + off, 56, { weight: 700, color: '#eee', alpha: a });
  const bigCol = s.key === 'normal' || s.key === 'end' ? '#80ed99' : s.key === 'thin' || s.key === 'collapse' ? '#ff6b6b' : '#ffd23f';
  txt(s.big, W / 2, 1300 + off, 124, { weight: 900, color: bigCol, alpha: a });
  s.label.split('\n').forEach((line, i) => line && txt(line, W / 2, 1412 + i * 64 + off, 52, { weight: 700, alpha: a }));
  const cut = t0 => { if (t > t0 - 0.25 && t < t0) { ctx.fillStyle = `rgba(0,0,0,${smooth((t - t0 + 0.25) / 0.25)})`; ctx.fillRect(0, 0, W, H); } if (t >= t0 && t < t0 + 0.35) { ctx.fillStyle = `rgba(0,0,0,${1 - smooth((t - t0) / 0.35)})`; ctx.fillRect(0, 0, W, H); } };
  ['gravity', 'beach', 'thin', 'edge', 'corner', 'sunrise', 'collapse'].forEach(k => cut(st(k)));
  if (t > T_FLASH - 0.5) { ctx.fillStyle = `rgba(255,255,255,${smooth((t - T_FLASH + 0.5) / 0.5)})`; ctx.fillRect(0, 0, W, H); }
}
