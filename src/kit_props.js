/* =====================  shared props  ===================== */
function makeHouse(wall = 0xe9d8a6, roof = 0xb5483a, w = 6, h = 5, d = 6) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), M(wall)));
  g.add(new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 2.4, 4).rotateY(Math.PI / 4).translate(0, h + 1.2, 0), M(roof)));
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 0.1).translate(0, 1.0, d / 2 + 0.02), M(0x5a3a20)); g.add(door);
  for (const x of [-1.8, 1.8]) g.add(new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.1).translate(x, 3.0, d / 2 + 0.02), M(0x9fd6ff)));
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function makeCar(col = 0xd62828) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 1.8).translate(0, 0.75, 0), M(col)));
  g.add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 1.6).translate(-0.2, 1.55, 0), M(0xcfe6f5)));
  for (const x of [-1.4, 1.4]) for (const z of [-0.95, 0.95]) g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 12).rotateX(Math.PI / 2).translate(x, 0.38, z), M(0x1a1a1a)));
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function makeToilet() {
  const g = new THREE.Group(), w = M(0xf4f4f4);
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.7).translate(0, 0.2, 0.05), w));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.22, 0.12, 16).translate(0, 0.46, 0.08), w));
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55, 0.2).translate(0, 0.65, -0.28), w));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 16).translate(0, 0.53, 0.08), M(0x4ea8de)));
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function makeRocket(col = 0xe63946, s = 1) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 3.2, 16).translate(0, 1.6, 0), M(0xf2f2f2)));
  g.add(new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.2, 16).translate(0, 3.8, 0), M(col)));
  for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.5).translate(0.62, 0.45, 0), M(col)); const p = new THREE.Group(); p.rotation.y = i * 2.094; p.add(f); g.add(p); }
  g.scale.setScalar(s); g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
// falling rain / spray streaks around a centre; call rainUpdate(obj, t, cx, cy, cz, level)
function makeRain(n = 1400, seed = 9) {
  const r = rng(seed), pos = new Float32Array(n * 6), seeds = []; for (let i = 0; i < n; i++) seeds.push([r() * 30 - 15, r() * 16, r() * 28 - 24, 0.7 + r() * 0.6]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xc8d8e8, transparent: true, opacity: 0.55, fog: false }));
  m.frustumCulled = false; m.userData = { seeds, pos, geo }; return m;
}
function rainUpdate(m, t, cx, base) {
  const { seeds, pos, geo } = m.userData;
  for (let i = 0; i < seeds.length; i++) { const [x, y, z, sp] = seeds[i], yy = ((y - t * 22 * sp) % 16 + 16) % 16 + base; pos.set([cx + x, yy, z, cx + x - 0.15, yy + 0.9, z], i * 6); }
  geo.attributes.position.needsUpdate = true;
}
