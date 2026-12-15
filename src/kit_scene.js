/* =====================  generic scene engine  =====================
   A video supplies DEFS/SHOUT_DEFS/TITLE/MORAL (before) and FX (after):
   FX.env[stageKey]  = per-stage environment (see updateField / updateSpace)
   FX.field[key](t, ls, e) / FX.space[key](t, ls, e) = extra per-frame code
   FX.hud[key](t, ls, a, e)  = extra HUD drawing      FX.bubbles = [[who('h'|'f'), text, key, t0, t1], ...]
   ============================================================ */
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
// variant: 'live' | 'dry' (no oceans) | 'ice'
function earthGeo(variant = 'live') {
  const geo = new THREE.IcosahedronGeometry(1, 40);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    v.set(0, 0, 0); for (let k = 0; k < 3; k++) v.x += p.getX(i + k) / 3, v.y += p.getY(i + k) / 3, v.z += p.getZ(i + k) / 3;
    const n = fbm(v.x * 2.4 + 3, v.y * 2.4, v.z * 2.4) + 0.06 * fbm(v.x * 40, v.y * 40, v.z * 40);
    if (variant === 'ice') { c.set(n > 0.52 ? 0xe8f0f8 : 0xb9d6ea); if (Math.abs(v.y) > 0.9) c.set(0xffffff); }
    else if (variant === 'dry') { if (n > 0.52) c.set(n > 0.62 ? 0xa88a52 : 0x9a8a50); else c.set(n > 0.48 ? 0x8a6a45 : 0x6b4f33); if (Math.abs(v.y) > 0.92) c.set(0xe9e2d0); }
    else { if (n > 0.52) c.set(n > 0.62 ? 0x8a7a4a : 0x4f9a44); else c.set(n > 0.48 ? 0x3a86c8 : 0x1f5fa8); if (Math.abs(v.y) > 0.92) c.set(0xf2f6fa); }
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

/* =====================  field (meters)  ===================== */
const field = new THREE.Scene();
const SKY_COL = { day: new THREE.Color(0x8ecbff), dusk: new THREE.Color(0xf4a261), night: new THREE.Color(0x16234d), dark: new THREE.Color(0x020309) };
field.background = SKY_COL.day.clone(); field.fog = new THREE.Fog(SKY_COL.day.clone(), 60, 600);
const cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 4000);
const hemi = new THREE.HemisphereLight(0xdff0ff, 0x5a7a4a, 1.2); field.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dd, 2.2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
field.add(sun, sun.target);
const lamp = new THREE.PointLight(0xffc27a, 0, 30); lamp.position.set(0.6, 2.6, 3.6); field.add(lamp);
const GROUND = { grass: 0x6fb85e, sand: 0xe8d39a, snow: 0xf4f8fc, rock: 0x7a6f66, ice: 0xbfe3f5, mud: 0x6b5b3a, desert: 0xd9b26f, salt: 0xf2efe6, road: 0x55575c };
const gMat = new THREE.MeshStandardMaterial({ color: 0x6fb85e, roughness: 1 });
const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), gMat); groundMesh.rotation.x = -Math.PI / 2; groundMesh.receiveShadow = true; field.add(groundMesh);
const bedMat = new THREE.MeshStandardMaterial({ color: 0x8a7a5a, roughness: 1 });
const bedMesh = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), bedMat); bedMesh.rotation.x = -Math.PI / 2; bedMesh.receiveShadow = true; field.add(bedMesh);
const wallMat = new THREE.MeshStandardMaterial({ color: 0x8d7a5a, roughness: 1 });
const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(4000, 40), wallMat); field.add(wallMesh);
const seaMat = new THREE.MeshStandardMaterial({ color: 0x2f86c8, roughness: 0.35, metalness: 0.1, transparent: true, opacity: 0.92 });
const seaMesh = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), seaMat); seaMesh.rotation.x = -Math.PI / 2; field.add(seaMesh);
const leafMat = new THREE.MeshStandardMaterial({ color: 0x3f8a43, roughness: 0.85, flatShading: true });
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
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
const mwMat = new THREE.PointsMaterial({ color: 0xbfd0ff, size: 1.8, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
{
  const r = rng(77), n = 4200, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = 0.02 + r() * 0.98, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * s * 1500, u * 1500, Math.sin(a) * s * 1500], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); field.add(new THREE.Points(g, starMat));
  const m = 3600, mp = new Float32Array(m * 3), r2 = rng(901), nrm = new THREE.Vector3(0.5, 0.35, 0.8).normalize(), u1 = new THREE.Vector3().crossVectors(nrm, new THREE.Vector3(0, 1, 0)).normalize(), u2 = new THREE.Vector3().crossVectors(nrm, u1), v = new THREE.Vector3();
  for (let i = 0; i < m; i++) { const a = r2() * Math.PI * 2, off = (r2() + r2() + r2() - 1.5) * 0.18; v.copy(u1).multiplyScalar(Math.cos(a)).addScaledVector(u2, Math.sin(a)).addScaledVector(nrm, off).normalize(); if (v.y < 0.03) v.y = 0.03 + r2() * 0.3; mp.set([v.x * 1490, v.y * 1490, v.z * 1490], i * 3); }
  const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(mp, 3)); field.add(new THREE.Points(g2, mwMat));
}
const moonMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
const skyMoon = new THREE.Mesh(moonGeo(4), moonMat); const MOON_POS = new THREE.Vector3(-30, 47, -125); skyMoon.position.copy(MOON_POS); skyMoon.scale.setScalar(8.5); field.add(skyMoon);
const sunDisk = glowSprite(0xfff3b0, 90); sunDisk.material.fog = false; const SUN_POS = new THREE.Vector3(-22, 44, -125); sunDisk.position.copy(SUN_POS); field.add(sunDisk);
const sunCore = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff7d0, fog: false })); sunCore.position.copy(SUN_POS); field.add(sunCore);
const hero = makePerson(0xff6b2c, 0x1d3557, 0xf1c27d); field.add(hero.root);
const friend = makePerson(0x4ea8de, 0x333333, 0x8d5524); field.add(friend.root);
const props = new THREE.Group(); field.add(props);   // videos add their own stuff here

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
const earthMeshes = {}; for (const v of ['live', 'dry', 'ice']) { earthMeshes[v] = new THREE.Mesh(earthGeo(v), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 })); earth.add(earthMeshes[v]); }
const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.03, 48, 32), new THREE.MeshBasicMaterial({ color: 0x6fb3ff, transparent: true, opacity: 0.12, side: THREE.BackSide })); earthTilt.add(atmo);
const moonS = new THREE.Mesh(moonGeo(5), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 })); space.add(moonS);
const sunBallS = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.MeshBasicMaterial({ color: 0xfff2a0 })); space.add(sunBallS);
const sunGlowS = glowSprite(0xffe08a, 6); space.add(sunGlowS);
const sprops = new THREE.Group(); space.add(sprops);

/* =====================  per-frame  ===================== */
const tmp = new THREE.Vector3(), cA = new THREE.Color();
const envOf = (k, ls, t) => { const x = FX.env[k]; return typeof x === 'function' ? x(ls, t) : (x || {}); };
const IDX = k => STAGES.findIndex(x => x.key === k);
const dv = (a, b) => a === undefined ? b : a;
function setSky(col, near, far) { field.background.copy(col); field.fog.color.copy(col); field.fog.near = near; field.fog.far = far; }
function applySky(e) {
  const sky = dv(e.sky, 'day');
  if (sky === 'day') { hemi.color.set(0xdff0ff); hemi.groundColor.set(0x5a7a4a); hemi.intensity = 1.2; sun.color.set(0xfff2dd); sun.intensity = 2.2; sun.position.set(9, 21, 13); setSky(e.skyCol ? cA.set(e.skyCol) : SKY_COL.day, 60, 600); starMat.opacity = 0; lamp.intensity = dv(e.lamp, 0); }
  else if (sky === 'dusk') { hemi.color.set(0xffd9b0); hemi.groundColor.set(0x7a5a4a); hemi.intensity = 0.9; sun.color.set(0xff9b55); sun.intensity = 1.6; sun.position.set(-14, 7, 12); setSky(SKY_COL.dusk, 50, 500); starMat.opacity = 0; lamp.intensity = dv(e.lamp, 0); }
  else if (sky === 'grey') { hemi.color.set(0xc9d2dc); hemi.groundColor.set(0x6a7480); hemi.intensity = 1.0; sun.color.set(0xdfe6ee); sun.intensity = 0.7; sun.position.set(9, 21, 13); setSky(cA.set(e.skyCol ?? 0x8e9aa8), 25, 220); starMat.opacity = 0; lamp.intensity = dv(e.lamp, 0); }
  else { const k = dv(e.skyK, sky === 'dark' ? 0.95 : 0.5); hemi.color.set(0x8fa6ff); hemi.groundColor.set(0x1a2230); hemi.intensity = lerp(0.55, 0.16, k); sun.color.set(0xb8c8ff); sun.intensity = lerp(1.1, 0.03, k); sun.position.set(-12, 22, -14); cA.copy(SKY_COL.night).lerp(SKY_COL.dark, k); setSky(cA, 40, 260); starMat.opacity = lerp(0.45, 1, k); lamp.intensity = dv(e.lamp, 14); }
}
const CAMS = {
  sky: (ls, d) => [[lerp(2.4, 1.6, smooth(ls / d)), 1.3, 7.4], [-0.9, 3.6, -8]],
  level: () => [[1.0, 1.6, 6.0], [0.3, 2.0, -6]],
  low: () => [[1.0, 1.1, 6.0], [0.3, 1.0, -6]],
  wide: () => [[3.5, 3.6, 12], [0, 1.6, -6]],
  high: () => [[1.2, 6.0, 9.0], [0.3, 0.5, -4]],
};
function coldArms(p) { p.shL.rotation.set(-1.2, 0, 0.6); p.shR.rotation.set(-1.2, 0, -0.6); }
function placePerson(p, c, base, t, env, ph) {
  p.root.visible = c.vis !== false;
  p.root.position.set(...(c.pos || base.pos)); p.root.rotation.set(0, dv(c.ry, base.ry), 0);
  const pn = c.pose || 'stand'; pose(p, pn === 'cold' ? 'stand' : pn, t + ph, env); if (pn === 'cold') coldArms(p);
  if (c.arms) { p.shL.rotation.set(...c.arms[0]); p.shR.rotation.set(...c.arms[1]); }
  const h = c.head || base.head; p.head.rotation.set(h[0] - (c.talk ? 0.3 * env : 0), h[1], h[2] || 0);
}
function updateField(t) {
  const s = stageAt(t), ls = t - s.start, env = shoutEnv(t), k = s.key, e = envOf(k, ls, t);
  applySky(e); if (e.fog) { field.fog.near = e.fog[0]; field.fog.far = e.fog[1]; }
  const g = e.ground ?? 'grass'; gMat.color.set(typeof g === 'number' ? g : GROUND[g]);
  groundMesh.visible = g !== 'none'; groundMesh.position.set(0, 0, e.beachZ !== undefined ? e.beachZ + 2000 : 0);
  bedMesh.visible = wallMesh.visible = e.bedY !== undefined;
  if (e.bedY !== undefined) { bedMesh.position.y = e.bedY; bedMat.color.set(e.bedCol ?? 0x8a7a5a); wallMesh.position.set(0, e.bedY / 2, e.beachZ ?? -10); wallMesh.scale.y = -e.bedY / 40; wallMat.color.set(e.wallCol ?? 0x8d7a5a); }
  seaMesh.visible = e.sea !== undefined && e.sea !== null; if (seaMesh.visible) { seaMesh.position.set(0, e.sea, e.beachZ !== undefined ? e.beachZ - 2000 : 0); seaMat.color.set(e.seaCol ?? 0x2f86c8); seaMat.opacity = e.seaOp ?? 0.92; }
  scenery.visible = e.trees !== false; leafMat.color.set(e.leaf ?? 0x3f8a43);
  sunDisk.visible = sunCore.visible = !!e.sunDisk; skyMoon.visible = !!e.moon; moonMat.color.set(e.moonDark ? 0x07080d : 0xffffff);
  mwMat.opacity = e.mw ?? 0;
  const camSpec = e.cam ?? 'level';
  const [pos, look] = typeof camSpec === 'string' ? CAMS[camSpec](ls, s.dur) : (typeof camSpec === 'function' ? camSpec(ls, t) : camSpec);
  const skyLook = (typeof camSpec === 'string' && camSpec === 'sky') || e.up;
  const hb = skyLook ? { pos: [0, 1, 0], ry: 0.9, head: [-0.45, 0.3, 0] } : { pos: [0, 1, 0], ry: 0.25, head: [-0.1, 0, 0] };
  const fb = skyLook ? { pos: [1.15, 1, -0.4], ry: 0.5, head: [-0.45, 0.4, 0] } : { pos: [1.15, 1, -0.4], ry: -0.5, head: [-0.1, 0, 0] };
  placePerson(hero, { talk: true, ...(e.hero || {}) }, hb, t, env, 0); placePerson(friend, e.friend || {}, fb, t, 0, 1);
  props.children.forEach(o => o.visible = false);
  FX.field[k]?.(t, ls, e);
  cam.up.set(0, 1, 0); cam.position.set(...pos); cam.lookAt(...look); sun.target.position.set(0, 0, -2);
}
function updateSpace(t) {
  const s = stageAt(t), ls = t - s.start, k = s.key, e = envOf(k, ls, t), sp = e.sp || {}, ea = sp.earth || {};
  camS.up.set(0, 1, 0);
  earthPos.position.set(...(ea.pos || [0, 0, 0])); earthPos.scale.setScalar(ea.s ?? 1);
  earthTilt.rotation.set(0, 0, -(ea.tilt ?? 23.4) * Math.PI / 180); earth.rotation.set(0, t * (ea.spin ?? 0.25), 0);
  for (const v in earthMeshes) earthMeshes[v].visible = v === (ea.v || 'live');
  earthPos.visible = ea.hide !== true; atmo.material.opacity = ea.atmo ?? 0.12;
  const am = sp.amb || [0x7f93c9, 0.6]; ambS.color.set(am[0]); ambS.intensity = am[1];
  const sn = sp.sun || [2.8, [-6, 3, 6]]; sunS.intensity = sn[0]; sunS.position.set(...sn[1]);
  moonS.visible = !!sp.moon; if (sp.moon) { moonS.position.set(...sp.moon.pos); moonS.scale.setScalar(sp.moon.s ?? 0.27); }
  sunBallS.visible = sunGlowS.visible = !!sp.sunBall; if (sp.sunBall) { sunBallS.position.set(...sp.sunBall.pos); sunBallS.scale.setScalar(sp.sunBall.r ?? 1); sunBallS.material.color.set(sp.sunBall.col ?? 0xfff2a0); sunGlowS.position.copy(sunBallS.position); sunGlowS.scale.setScalar((sp.sunBall.r ?? 1) * 6); sunGlowS.material.opacity = sp.sunBall.glow ?? 1; }
  sprops.children.forEach(o => o.visible = false);
  FX.space[k]?.(t, ls, e);
  const [cp, cl] = sp.cam || [[0, 0.3, 6.8], [0, -0.45, 0]];
  camS.position.set(...cp); camS.lookAt(...cl);
}

/* =====================  HUD  ===================== */
function drawHUD(t) {
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
  if (t >= T_FLASH) {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    const a1 = smooth((t - T_MORAL) / 0.35), a2 = smooth((t - T_MORAL - 0.45) / 0.35);
    txt('Moral of the story:', W / 2, 880 - (1 - a1) * 20, 64, { weight: 600, color: '#111', stroke: false, alpha: a1 });
    txt(MORAL, W / 2, 990 - (1 - a2) * 20, 84, { weight: 900, color: '#111', stroke: false, alpha: a2 });
    return;
  }
  const s = stageAt(t), ls = t - s.start, k = s.key, a = smooth(ls / 0.18), off = (1 - a) * 22, showA = smooth((ls - 0.5) / 0.3), e = envOf(k, ls, t);
  if (s.scene === 'field') for (const [who, text, key, t0, t1] of FX.bubbles) if (key === k) headBubble(who === 'h' ? hero : friend, cam, text, s.start + t0, s.start + t1, t);
  FX.hud[k]?.(t, ls, showA, e);
  txt(TITLE[0], W / 2, 190, 64, { weight: 800 }); txt(TITLE[1], W / 2, 268, 64, { weight: 800 });
  const sh = shoutAt(t);
  if (sh) {
    const age = t - sh.t, len = shoutLen(sh), pop = 1 + 0.35 * Math.max(0, 1 - age / 0.12), fade = 1 - smooth((age - (len - 0.25)) / 0.25);
    const slow = sh.rate < 0.7, big = sh.i === 0;
    ctx.save(); ctx.translate(W / 2 + Math.sin(t * 61) * (big ? 12 : 4), 1065); ctx.rotate((sh.i % 2 ? 1 : -1) * 0.05);
    if (slow) ctx.scale(1.15, 0.85);
    txt(slow ? 'BOOOMBOOOCLAAAT...' : 'BOMBOCLAT!', 0, 0, (big ? 140 : 96) * pop, { weight: 900, color: big ? '#ff3b3b' : slow ? '#ff9f9f' : '#ffd23f', alpha: fade, maxW: slow ? 820 : 980 });
    ctx.restore();
  }
  txt(s.top, W / 2, 1190 + off, 56, { weight: 700, color: '#eee', alpha: a });
  txt(s.big, W / 2, 1300 + off, s.big.length > 13 ? 104 : 124, { weight: 900, color: { g: '#80ed99', r: '#ff6b6b', y: '#ffd23f' }[s.col || 'y'], alpha: a });
  s.label.split('\n').forEach((line, i) => line && txt(line, W / 2, 1412 + i * 64 + off, 50, { weight: 700, alpha: a }));
  const cut = t0 => { if (t > t0 - 0.25 && t < t0) { ctx.fillStyle = `rgba(0,0,0,${smooth((t - t0 + 0.25) / 0.25)})`; ctx.fillRect(0, 0, W, H); } if (t >= t0 && t < t0 + 0.35) { ctx.fillStyle = `rgba(0,0,0,${1 - smooth((t - t0) / 0.35)})`; ctx.fillRect(0, 0, W, H); } };
  STAGES.slice(1).forEach(x => cut(x.start));
  if (t > T_EVENT - 0.05 && t < T_EVENT + 0.2) { ctx.fillStyle = `rgba(255,255,255,${0.55 * (1 - (t - T_EVENT) / 0.25)})`; ctx.fillRect(0, 0, W, H); }
  if (t > T_FLASH - 0.5) { ctx.fillStyle = `rgba(255,255,255,${smooth((t - T_FLASH + 0.5) / 0.5)})`; ctx.fillRect(0, 0, W, H); }
}
