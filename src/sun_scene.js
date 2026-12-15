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

/* =====================  field  ===================== */
const field = new THREE.Scene();
const SKY_DAY = new THREE.Color(0x8ecbff);
field.background = SKY_DAY.clone(); field.fog = new THREE.Fog(SKY_DAY.clone(), 60, 600);
const cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 4000);
const hemi = new THREE.HemisphereLight(0xdff0ff, 0x5a7a4a, 1.2); field.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dd, 2.4); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
field.add(sun, sun.target);
const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshStandardMaterial({ color: 0x7cbf5a, roughness: 1 })); groundMesh.rotation.x = -Math.PI / 2; groundMesh.receiveShadow = true; field.add(groundMesh);
{
  const r = rng(12), g = new THREE.Group();
  for (let i = 0; i < 46; i++) {
    const a = r() * Math.PI * 2, d = 14 + r() * 110, tr = new THREE.Group(), h = 3 + r() * 4;
    tr.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, h, 6).translate(0, h / 2, 0), M(0x6b4a2b)));
    tr.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + r() * 1.4, 0).translate(0, h + 1, 0), M(0x3f8a43)));
    tr.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); g.add(tr);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); field.add(g);
}
const skySun = glowSprite(0xfff1a8, 90); skySun.material.fog = false; skySun.position.set(-34, 46, -160); field.add(skySun);
const skySunCore = new THREE.Mesh(new THREE.SphereGeometry(8, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff8d8, fog: false })); skySunCore.position.copy(skySun.position); field.add(skySunCore);
const hero = makePerson(0xff6b2c, 0x1d3557, 0xf1c27d); field.add(hero.root);
const friend = makePerson(0x4ea8de, 0x333333, 0x8d5524); field.add(friend.root);
const fieldRocket = new THREE.Group();
{
  fieldRocket.add(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 3.4, 16).translate(0, 1.9, 0), M(0xf2f2f2)));
  fieldRocket.add(new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.3, 16).translate(0, 4.25, 0), M(0xe63946)));
  for (let i = 0; i < 3; i++) { const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.7).translate(0, 0.6, 0.75), M(0xe63946)); fin.rotation.y = i * 2.094; fieldRocket.add(fin); }
  const win = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), M(0x6fb3ff)); win.position.set(0, 2.8, 0.56); fieldRocket.add(win);
  fieldRocket.traverse(o => { if (o.isMesh) o.castShadow = true; });
  field.add(fieldRocket);
}

/* =====================  space  ===================== */
const space = new THREE.Scene(); space.background = new THREE.Color(0x02030a);
const camS = new THREE.PerspectiveCamera(45, W / H, 0.01, 5000);
space.add(new THREE.AmbientLight(0xffffff, 0.35));
const sunLight = new THREE.PointLight(0xfff0d0, 3.0, 0, 0); space.add(sunLight);
{
  const r = rng(5150), n = 2500, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * s * 900, u * 900, Math.sin(a) * s * 900], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  space.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false })));
}
// the Sun (radius 3) at the origin
const SUN_R = 3;
const sunTex = canvasTex(1024, 512, (x, w, h) => {
  const img = x.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const th = i / w * Math.PI * 2, ph = j / h * Math.PI, sx = Math.sin(ph) * Math.cos(th), sy = Math.cos(ph), sz = Math.sin(ph) * Math.sin(th);
    const n = fbm(sx * 9 + 3, sy * 9, sz * 9) * 0.7 + fbm(sx * 30, sy * 30, sz * 30) * 0.3;
    const k = (j * w + i) * 4; img.data[k] = 255; img.data[k + 1] = 150 + 95 * n; img.data[k + 2] = 30 + 90 * n * n; img.data[k + 3] = 255;
  }
  x.putImageData(img, 0, 0);
});
const sunBall = new THREE.Mesh(new THREE.SphereGeometry(SUN_R, 64, 48), new THREE.MeshBasicMaterial({ map: sunTex })); space.add(sunBall);
const sunGlow1 = glowSprite(0xffc040, SUN_R * 4.2); space.add(sunGlow1);
const sunGlow2 = glowSprite(0xff8a20, SUN_R * 9); sunGlow2.material.opacity = 0.55; space.add(sunGlow2);
// planets
const ORB = 40, MERC = 15.5;
function planet(r, col) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 5), new THREE.MeshStandardMaterial({ color: col, flatShading: true, roughness: 0.9 })); space.add(m); return m; }
const earthS = new THREE.Group(); space.add(earthS);
{
  const geo = new THREE.IcosahedronGeometry(1, 20);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    v.set(0, 0, 0); for (let k = 0; k < 3; k++) v.x += p.getX(i + k) / 3, v.y += p.getY(i + k) / 3, v.z += p.getZ(i + k) / 3;
    const n = fbm(v.x * 2.4 + 3, v.y * 2.4, v.z * 2.4);
    if (n > 0.52) c.set(n > 0.62 ? 0x8a7a4a : 0x4f9a44); else c.set(n > 0.48 ? 0x3a86c8 : 0x1f5fa8);
    if (Math.abs(v.y) > 0.92) c.set(0xf2f6fa);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  earthS.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 })));
}
const mercury = planet(0.35, 0x9a8f85);
const circle = (r, col, op) => { const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 256 }, (_, i) => new THREE.Vector3(Math.cos(i / 256 * 6.283) * r, 0, Math.sin(i / 256 * 6.283) * r))), new THREE.LineDashedMaterial({ color: col, dashSize: 0.8, gapSize: 0.6, transparent: true, opacity: op })); l.computeLineDistances(); space.add(l); return l; };
const earthOrbit = circle(ORB, 0x6fb3ff, 0.6), mercOrbit = circle(MERC, 0xbbbbbb, 0.5);
// trajectories: drawn progressively
function pathLine(pts, col) { const g = new THREE.BufferGeometry().setFromPoints(pts); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.95 })); l.userData.n = pts.length; space.add(l); return l; }
const MISS_PTS = []; { // ellipse: aphelion at Earth (x=ORB), perihelion 9 on the far side
  const a = (ORB + 6) / 2, e = (ORB - 6) / (ORB + 6), b = a * Math.sqrt(1 - e * e), c = a * e;
  for (let i = 0; i <= 300; i++) { const th = i / 300 * Math.PI * 2; MISS_PTS.push(new THREE.Vector3(a * Math.cos(th) + c, 0, -b * Math.sin(th))); }
}
const missLine = pathLine(MISS_PTS, 0xff6b6b);
const FALL_PTS = Array.from({ length: 200 }, (_, i) => new THREE.Vector3(ORB * (1 - i / 199) + SUN_R * (i / 199), 0, 0));
const fallLine = pathLine(FALL_PTS, 0xffd23f);
const youDot = glowSprite(0xffffff, 1.6); space.add(youDot);
const velArrow = new THREE.ArrowHelper(new THREE.Vector3(0, 0, -1), new THREE.Vector3(), 10, 0xffd23f, 2.2, 1.4); space.add(velArrow);
const brakeArrow = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(), 10, 0xff6b6b, 2.2, 1.4); space.add(brakeArrow);
// astronaut (person, scaled) with helmet + jetpack
const astro = makePerson(0xff6b2c, 0x1d3557, 0xf1c27d); space.add(astro.root);
const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.35, roughness: 0.1, metalness: 0.2 })); astro.head.add(helmet);
const pack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.22), M(0xdddddd)); pack.position.set(0, 1.25, -0.2); astro.g.add(pack);
const thrust = glowSprite(0x9fd6ff, 1.2); thrust.position.set(0, 1.25, 0.9); astro.g.add(thrust);
const heatGlow = glowSprite(0xff5020, 3.0); astro.g.add(heatGlow); heatGlow.position.set(0, 1.0, 0);
const spaceRocket = fieldRocket.clone(); space.add(spaceRocket);
const flame = glowSprite(0xffa040, 2.2); space.add(flame);
// speed streaks
const STREAKS = 70, streakPos = new Float32Array(STREAKS * 6), streakSeed = [];
{ const r = rng(8); for (let i = 0; i < STREAKS; i++) streakSeed.push([r() * 6.283, 0.3 + r() * 1.6, r()]); }
const streakGeo = new THREE.BufferGeometry(); streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPos, 3));
const streaks = new THREE.LineSegments(streakGeo, new THREE.LineBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.8 })); space.add(streaks);
const flashS = glowSprite(0xffffff, 10); space.add(flashS);

/* =====================  per-frame  ===================== */
const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
function updateField(t) {
  const s = stageAt(t), ls = t - s.start, env = shoutEnv(t), k = s.key;
  hero.root.visible = k === 'normal'; fieldRocket.visible = k === 'normal';
  hero.root.position.set(0, 1, 0); hero.root.rotation.set(0, 0.35, 0);
  friend.root.position.set(1.2, 1, -0.3); friend.root.rotation.set(0, -0.4, 0);
  pose(hero, 'stand', t, env); pose(friend, 'stand', t + 1);
  hero.head.rotation.set(-0.1, 0, 0); friend.head.rotation.set(-0.1, 0, 0);
  fieldRocket.position.set(-2.1, 0, -2.6);
  let pos = [0.9, 1.6, 6.0], look = [-0.5, 2.3, -6];
  if (k === 'normal') {
    hero.shR.rotation.set(-0.3, 0, 0.5); hero.shL.rotation.z = -0.3;
    if (ls > 2.4) { hero.root.rotation.y = -0.8; hero.head.rotation.set(-0.45, -0.3, 0); hero.shL.rotation.set(-2.6, 0, 0); }
    pos = [lerp(1.4, 0.9, smooth(ls / 4.2)), 1.6, 6.4]; look = [-0.6, 2.4, -6];
  } else if (k === 'end') {
    friend.root.position.set(0.3, 1, 0); friend.root.rotation.set(0, 0.2, 0);
    friend.head.rotation.set(-0.5, -0.4, 0);
    if (ls > 2.0) { friend.head.rotation.set(0, 0.25 * Math.sin(t * 3), 0); friend.shL.rotation.set(0, 0, -0.5); friend.shR.rotation.set(0, 0, 0.5); }
    pos = [lerp(0.6, 1.0, smooth(ls / 4.4)), 1.5, lerp(4.8, 5.6, smooth(ls / 4.4))]; look = [-0.2, 2.2, -6];
  }
  cam.up.set(0, 1, 0); cam.position.set(...pos); cam.lookAt(...look);
  sun.position.set(-12, 22, 10); sun.target.position.set(0, 0, 0);
}
function setDraw(line, f) { line.geometry.setDrawRange(0, Math.max(2, Math.floor(line.userData.n * clamp(f)))); }
function astroAt(p, yaw = 0) { astro.root.visible = true; astro.root.position.copy(p); astro.root.rotation.set(0, yaw, 0); astro.root.scale.setScalar(0.22); }
// hero distance from the sun during the close-up stages
function heroDist(t) {
  const keys = [[st('bored'), 34], [st('hot'), 17], [st('melt'), 12], [st('speed'), 7], [st('splash'), 4.6], [HIT, SUN_R]];
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) { const [ta, da] = keys[i], [tb, db] = keys[i + 1]; if (t <= tb) return lerp(da, db, (t - ta) / (tb - ta)); }
  return SUN_R;
}
function updateSpace(t) {
  const s = stageAt(t), ls = t - s.start, k = s.key, env = shoutEnv(t);
  const earthAng = 0.15 * (t - st('launch'));
  earthS.position.set(ORB, 0, 0); earthS.rotation.y = t * 0.4; earthS.scale.setScalar(1.1);
  mercury.position.set(Math.cos(t * 0.3 + 2.4) * MERC, 0, -Math.sin(t * 0.3 + 2.4) * MERC);
  earthOrbit.visible = mercOrbit.visible = ['problem', 'miss', 'fall', 'sun'].includes(k);
  missLine.visible = k === 'miss'; fallLine.visible = k === 'fall';
  youDot.visible = false; velArrow.visible = brakeArrow.visible = false;
  astro.root.visible = false; thrust.visible = false; heatGlow.visible = false; helmet.material.color.set(0xcfe8ff);
  spaceRocket.visible = flame.visible = false; streaks.visible = false; flashS.visible = false;
  sunBall.visible = sunGlow1.visible = sunGlow2.visible = true; sunBall.rotation.y = t * 0.05;
  camS.up.set(0, 1, 0); camS.fov = 45;
  if (k === 'launch') {
    const u = smooth((ls - 0.6) / 3.6), surf = new THREE.Vector3(ORB, 1.1, 0);
    spaceRocket.visible = flame.visible = true; spaceRocket.scale.setScalar(0.18);
    spaceRocket.position.copy(surf).add(tmp.set(0, u * 5, 0)); spaceRocket.rotation.set(0, 0, 0);
    flame.position.copy(spaceRocket.position).add(tmp.set(0, -0.15, 0)); flame.scale.setScalar(0.9 + 0.3 * Math.sin(t * 40));
    camS.position.set(ORB + 1.2, 1.1 + u * 5 - 0.2, 4.6); camS.lookAt(ORB, 1.1 + u * 5 + 0.7, 0);
  } else if (k === 'problem') {
    const a = smooth((ls - 0.3) / 0.6);
    youDot.visible = true; youDot.position.set(ORB, 0.5, 0);
    velArrow.visible = a > 0.01; velArrow.position.set(ORB, 0.5, 0); velArrow.setDirection(tmp.set(0, 0, -1)); velArrow.setLength(Math.max(0.1, 12 * a), 2.4, 1.6);
    camS.up.set(-1, 0, 0); camS.position.set(12, 80, 0.01); camS.lookAt(12, 0, 0);
  } else if (k === 'miss') {
    const u = smooth((ls - 0.3) / 3.9), i = Math.floor(u * 300);
    setDraw(missLine, u); youDot.visible = true; youDot.position.copy(MISS_PTS[Math.min(i, 300)]).add(tmp.set(0, 0.5, 0));
    camS.up.set(-1, 0, 0); camS.position.set(12, 80, 0.01); camS.lookAt(12, 0, 0);
  } else if (k === 'brake') {
    const P = new THREE.Vector3(ORB - 4, 0, 0); camS.position.set(P.x + 2.2, 0.55, P.z - 1.0); camS.lookAt(P.x, 0.15, P.z);
    astroAt(P, Math.PI); thrust.visible = ls > 0.8; thrust.scale.setScalar(1.0 + 0.3 * Math.sin(t * 35));
    thrust.position.set(0, 1.25, -0.9);
    brakeArrow.visible = ls > 1.0; brakeArrow.position.copy(P).add(tmp.set(0, 0.25, 0)); brakeArrow.setDirection(tmp.set(0, 0, 1)); brakeArrow.setLength(1.4 * smooth((ls - 1.0) / 0.6) + 0.01, 0.35, 0.22);
    astro.shL.rotation.set(-1.4, 0, 0); astro.shR.rotation.set(-1.4, 0, 0);
  } else if (k === 'fall') {
    const u = smooth((ls - 0.3) / 3.9);
    setDraw(fallLine, u); youDot.visible = true; youDot.position.copy(FALL_PTS[Math.min(199, Math.floor(u * 199))]).add(tmp.set(0, 0.5, 0));
    camS.up.set(-1, 0, 0); camS.position.set(12, 80, 0.01); camS.lookAt(12, 0, 0);
  } else if (['bored', 'hot', 'melt', 'speed', 'splash'].includes(k)) {
    const d = heroDist(t), P = new THREE.Vector3(d, 0, 0);
    astroAt(P, -Math.PI / 2 + 0.5); astro.root.rotation.z = 0.2 * Math.sin(t * 0.8); astro.root.rotation.x = 0.15 * Math.sin(t * 0.6);
    if (k === 'bored') { pose(astro, 'stand', t, 0); astro.shL.rotation.set(-0.6, 0, -0.4); astro.shR.rotation.set(-0.6, 0, 0.4); astro.head.rotation.set(0, 0.3 * Math.sin(t), 0); }
    else pose(astro, 'flail', t * (k === 'hot' ? 0.5 : 1.2), env);
    const heat = k === 'hot' ? 0.25 : k === 'melt' ? 0.6 : k === 'speed' || k === 'splash' ? 1 : 0;
    heatGlow.visible = heat > 0; heatGlow.material.opacity = heat; heatGlow.scale.setScalar(2 + 2 * heat);
    helmet.material.color.setRGB(0.81 + 0.19 * heat, 0.91 - 0.5 * heat, 1 - 0.8 * heat);
    const back = k === 'splash' ? 1.8 : 1.4;
    camS.position.set(d + back, 0.42, 0.0); camS.lookAt(d - 3, k === 'bored' || k === 'hot' ? -0.25 : -0.75, 0.25);
    if (k === 'speed' || k === 'splash') {
      streaks.visible = true;
      for (let i = 0; i < STREAKS; i++) { const [ang, rad, ph] = streakSeed[i]; const z = ((ph - t * 3.0) % 1 + 1) % 1, x = d - 2 + z * 5, len = 0.6;
        streakPos.set([x, Math.sin(ang) * rad * 0.6 + 0.2, Math.cos(ang) * rad * 0.6, x + len, Math.sin(ang) * rad * 0.6 + 0.2, Math.cos(ang) * rad * 0.6], i * 6); }
      streakGeo.attributes.position.needsUpdate = true;
      camS.position.x += 0.02 * Math.sin(t * 50); camS.position.y += 0.02 * Math.sin(t * 47);
    }
    if (k === 'splash' && t > HIT) { astro.root.visible = false; streaks.visible = false; flashS.visible = t < HIT + 1.0; flashS.position.set(SUN_R + 0.1, 0.1, 0); const a = (t - HIT) / 1.0; flashS.scale.setScalar(1 + 6 * a); flashS.material.opacity = 1 - a; }
  } else if (k === 'sun') {
    youDot.visible = false;
    camS.up.set(-1, 0, 0); camS.position.set(12, 80, 0.01); camS.lookAt(12, 0, 0);
  }
  camS.updateProjectionMatrix();
}

/* =====================  HUD  ===================== */
function drawHUD(t) {
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
  if (t >= T_FLASH) {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    const a1 = smooth((t - T_MORAL) / 0.35), a2 = smooth((t - T_MORAL - 0.45) / 0.35);
    txt('Moral of the story:', W / 2, 880 - (1 - a1) * 20, 64, { weight: 600, color: '#111', stroke: false, alpha: a1 });
    txt('The Sun is hard to hit.', W / 2, 990 - (1 - a2) * 20, 84, { weight: 900, color: '#111', stroke: false, alpha: a2 });
    return;
  }
  const s = stageAt(t), ls = t - s.start, k = s.key, showA = smooth((ls - 0.5) / 0.3);
  if (s.scene === 'field') {
    headBubble(friend, cam, 'so hot today', st('normal') + 0.6, st('normal') + 2.0, t);
    headBubble(hero, cam, "i'm gonna go check it out", st('normal') + 2.2, st('normal') + 4.1, t);
    headBubble(friend, cam, 'bro?', st('end') + 2.4, st('end') + 4.3, t);
    if (k === 'normal') { const p = toScreen(skySun.position, cam); if (p) marker(p, 'the Sun', showA, '#ffd23f', 0); }
  } else {
    if (k === 'launch' && ls > 2.0) { const p = toScreen(spaceRocket.position, camS); if (p) marker(p, 'you', smooth((ls - 2.0) / 0.3), '#ffffff', 1); }
    if (k === 'problem') { 
      const ps = toScreen(tmp.set(0, 0, 0), camS); if (ps) marker(ps, 'Sun', showA, '#ffd23f', -1);
      const pe = toScreen(tmp.set(ORB, 1, 0), camS); if (pe) marker(pe, 'Earth (you)', showA, '#9fd6ff', 1); }
    if (k === 'miss' && ls > 2.2) { const p = toScreen(tmp.set(-6, 0, 0), camS); if (p) marker(p, 'missed!', smooth((ls - 2.2) / 0.3), '#ff6b6b', 1); }
    if (k === 'brake' && ls > 1.4) txt('cancel ~90% of your speed', W / 2, 430, 50, { weight: 900, color: '#ff6b6b', alpha: smooth((ls - 1.4) / 0.3) });
    if (k === 'fall') { const day = Math.round(65 * smooth((ls - 0.3) / 3.9)); txt('day ' + day, W / 2, 430, 72, { weight: 900, color: '#ffd23f', alpha: 1 }); }
    if (k === 'bored') headBubble(astro, camS, 'are we there yet', st('bored') + 0.8, st('bored') + 3.6, t);
    if (k === 'hot') { headBubble(astro, camS, "it's getting warm", st('hot') + 0.8, st('hot') + 3.6, t); const p = toScreen(mercury.position, camS); if (p && p[1] > 330) marker(p, 'Mercury', showA, '#ddd', 1); }
    if (k === 'melt') headBubble(astro, camS, 'HOT HOT HOT', st('melt') + 0.9, st('melt') + 3.8, t);
    if (k === 'speed') { const kmh = Math.round(lerp(1.3, 2.22, smooth(ls / 3.4)) * 100) / 100; txt(kmh.toFixed(2) + ' million km/h', W / 2, 430, 64, { weight: 900, color: '#ffd23f', alpha: 1 }); }
    if (k === 'sun') { const p = toScreen(tmp.set(SUN_R, 0, 0), camS); if (p) marker(p, 'you were here', showA, '#ffffff', 1); txt('change: 0%', W / 2, 430, 64, { weight: 900, color: '#80ed99', alpha: smooth((ls - 1.4) / 0.3) }); }
  }
  txt('What if you fell', W / 2, 190, 64, { weight: 800 });
  txt('into the Sun?', W / 2, 268, 64, { weight: 800 });
  const sh = shoutAt(t);
  if (sh) {
    const age = t - sh.t, len = shoutLen(sh), pop = 1 + 0.35 * Math.max(0, 1 - age / 0.12), fade = 1 - smooth((age - (len - 0.25)) / 0.25);
    const slow = sh.rate < 0.7, big = sh.key === 'splash';
    ctx.save(); ctx.translate(W / 2 + Math.sin(t * 61) * (big ? 12 : 4), 1065); ctx.rotate((sh.i % 2 ? 1 : -1) * 0.05);
    if (slow) ctx.scale(1.15, 0.85);
    txt(slow ? 'BOOOMBOOOCLAAAT...' : 'BOMBOCLAT!', 0, 0, (big ? 140 : 96) * pop, { weight: 900, color: big ? '#ff3b3b' : slow ? '#ff9f9f' : '#ffd23f', alpha: fade, maxW: slow ? 820 : 980 });
    ctx.restore();
  }
  const a = smooth(ls / 0.18), off = (1 - a) * 22;
  txt(s.top, W / 2, 1190 + off, 56, { weight: 700, color: '#eee', alpha: a });
  const bigCol = ['miss', 'brake', 'melt', 'splash'].includes(k) ? '#ff6b6b' : ['launch', 'sun', 'end'].includes(k) ? '#80ed99' : '#ffd23f';
  txt(s.big, W / 2, 1300 + off, s.big.length > 13 ? 104 : 124, { weight: 900, color: bigCol, alpha: a, maxW: 1000 });
  s.label.split('\n').forEach((line, i) => line && txt(line, W / 2, 1412 + i * 64 + off, 50, { weight: 700, alpha: a }));
  const cut = t0 => { if (t > t0 - 0.25 && t < t0) { ctx.fillStyle = `rgba(0,0,0,${smooth((t - t0 + 0.25) / 0.25)})`; ctx.fillRect(0, 0, W, H); } if (t >= t0 && t < t0 + 0.35) { ctx.fillStyle = `rgba(0,0,0,${1 - smooth((t - t0) / 0.35)})`; ctx.fillRect(0, 0, W, H); } };
  ['launch', 'problem', 'brake', 'fall', 'bored', 'sun', 'end'].forEach(kk => cut(st(kk)));
  if (k === 'melt' || k === 'speed' || k === 'splash') { const h = k === 'melt' ? 0.12 : 0.22; ctx.fillStyle = `rgba(255,120,30,${h + 0.05 * Math.sin(t * 9)})`; ctx.fillRect(0, 0, W, H); }
  if (k === 'splash' && t > HIT && t < HIT + 0.5) { ctx.fillStyle = `rgba(255,255,255,${1 - (t - HIT) / 0.5})`; ctx.fillRect(0, 0, W, H); }
  if (t > T_FLASH - 0.5) { ctx.fillStyle = `rgba(255,255,255,${smooth((t - T_FLASH + 0.5) / 0.5)})`; ctx.fillRect(0, 0, W, H); }
}

