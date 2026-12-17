/* =====================  no clouds  ===================== */
function puff(x, y, z, s = 1) { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }); for (let i = 0; i < 5; i++) g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(2 + (i % 3) * 0.8, 0).translate(i * 2.2 - 4.4, (i % 2) * 0.8, 0), m)); g.position.set(x, y, z); g.scale.setScalar(s); props.add(g); return g; }
const clouds = [puff(-14, 20, -40), puff(8, 24, -50, 1.3), puff(22, 18, -35), puff(-2, 28, -60, 1.5), puff(-24, 26, -55, 1.2)];
const rainP = (() => { const n = 900, r = rng(4), pos = new Float32Array(n * 6), s = []; for (let i = 0; i < n; i++) s.push([r() * 30 - 15, r() * 16, r() * 20 - 18]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xc8d8e8, transparent: true, opacity: 0.55 })); m.frustumCulled = false; m.userData = { s, pos, g }; props.add(m); return m; })();
function rainFall(t, k = 1) { const { s, pos, g } = rainP.userData; for (let i = 0; i < s.length; i++) { const [x, y, z] = s[i], yy = ((y - t * 18) % 16 + 16) % 16; pos.set([x, yy, z, x - 0.1, yy + 0.7 * k, z], i * 6); } g.attributes.position.needsUpdate = true; }
const lake = new THREE.Mesh(new THREE.CircleGeometry(6, 32).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x3a86c8, roughness: 0.3 })); props.add(lake);
const plane = new THREE.Group(); props.add(plane);
{ plane.add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 6, 12).rotateZ(Math.PI / 2), M(0xf2f2f2))); plane.add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 7), M(0xdddddd))); plane.add(new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, 0.1).translate(-2.8, 0.7, 0), M(0xe63946))); }
const bottle = new THREE.Group(); props.add(bottle);
{ bottle.add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.5, 12, 1, true), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.4, side: THREE.DoubleSide }))); const w = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 12).translate(0, -0.2, 0), new THREE.MeshStandardMaterial({ color: 0x3a86c8 })); bottle.add(w); }
const thermo = new THREE.Group(); props.add(thermo);
{ thermo.add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.6, 8).translate(0, 0.8, 0), M(0xffffff))); thermo.add(new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), M(0xe63946))); thermo.position.set(2.2, 0.3, -1); }
const tree = (x, z) => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 3, 6).translate(0, 1.5, 0), M(0x6b4a2b))); g.add(new THREE.Mesh(new THREE.ConeGeometry(1.2, 3, 7).translate(0, 3.6, 0), M(0x2f6b3a))); g.position.set(x, 0, z); props.add(g); return g; };
const xmas = [tree(2.5, -2), tree(-3.5, -4)];
const P = (extra = {}) => ({ sky: 'day', cam: 'level', ...extra });
const FX = {
  env: {
    normal: P({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4, head: [-0.4, 0.2, 0] }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, head: [-0.4, 0, 0] }, cam: 'sky' }),
    gone: P({ cam: 'sky', hero: { pose: 'flail' }, friend: { pose: 'flail' } }),
    rain: P({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4, arms: [[-2.6, 0, -0.5], [-2.6, 0, 0.5]], head: [-0.4, 0, 0] }, friend: { pos: [0.9, 1, -0.3], ry: -0.4 } }),
    sun: P({ sunDisk: true, ground: 0xb8a860, hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'flail' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'sit' } }),
    night: { sky: 'night', skyK: 0.9, lamp: 10, mw: 0.8, cam: 'level', hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'cold' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'cold' } },
    overall: { sp: { earth: { v: 'live', s: 1 }, sun: [3.4, [-6, 3, 6]], cam: [[0, 0.3, 6.8], [0, -0.45, 0]] } },
    snow: P({ skyCol: 0xa8c8e8, ground: 0x8a9a6a, trees: false, hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'cold' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, head: [-0.4, 0, 0] } }),
    fog: P({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4 }, friend: { pos: [0.9, 1, -0.3], ry: -0.4 } }),
    sunset: { sky: 'dusk', sunDisk: true, cam: 'sky', hero: {}, friend: {} },
    pilots: P({ cam: [[0, 2, 10], [0, 8, -30]], hero: { vis: false }, friend: { vis: false } }),
    rivers: (ls) => P({ cam: [[0, 4, 10], [0, 0, -4]], ground: 0x8a9a5a, hero: { pos: [-2, 1, 3], ry: 0.4, pose: 'cold' }, friend: { pos: [2, 1, 2.6], ry: -0.4 } }),
    water: P({ ground: 0xb8a860, hero: { pos: [-0.6, 1, 0.2], ry: 0.4, arms: [[-2.6, 0, -0.3], [0, 0, 0.12]] }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'flail' } }),
    end: { sky: 'night', skyK: 0.9, lamp: 12, mw: 0.9, cam: 'sky', hero: {}, friend: {} },
  },
  field: {
    normal: () => { clouds.forEach(c => { c.visible = true; c.scale.setScalar(1); }); },
    gone: (t, ls) => { clouds.forEach((c, i) => { c.visible = true; c.scale.setScalar(Math.max(0.01, 1 - smooth((ls - 0.9 - i * 0.08) / 0.4))); }); },
    rain: () => {},
    sun: () => { thermo.visible = true; thermo.children[0].scale.y = 0.9; },
    night: () => { thermo.visible = true; thermo.children[0].scale.y = 0.2; },
    snow: () => { xmas.forEach(x => x.visible = true); },
    pilots: (t, ls) => { plane.visible = true; plane.position.set(lerp(-20, 20, ls / 4.4), 10, -30); },
    rivers: (t, ls) => { lake.visible = true; lake.position.set(0, 0.03, -4); lake.scale.setScalar(Math.max(0.1, 1 - smooth(ls / 4))); },
    water: (t, ls) => { bottle.visible = true; hero.head.getWorldPosition(tmp); bottle.position.set(tmp.x - 0.3, tmp.y + 0.2, tmp.z + 0.2); bottle.children[1].scale.y = Math.max(0.05, 1 - ls / 3); },
  },
  space: {},
  bubbles: [
    ['h', 'that one is a dog', 'normal', 0.8, 2.5], ['f', 'that one is a cat', 'normal', 2.7, 4.2],
    ['h', 'umbrella time?', 'rain', 1.0, 2.6], ['f', 'never again', 'rain', 2.8, 4.2],
    ['h', 'so hot', 'sun', 1.0, 2.5], ['f', 'no shade', 'sun', 2.7, 4.2],
    ['h', 'brrr', 'night', 1.0, 2.5], ['f', 'so many stars', 'night', 2.7, 4.2],
    ['f', 'where is snow', 'snow', 1.0, 2.6], ['h', 'not coming', 'snow', 2.8, 4.2],
    ['h', 'i can see far', 'fog', 1.0, 2.6], ['f', 'nice', 'fog', 2.8, 4.2],
    ['h', 'the lake...', 'rivers', 1.0, 2.6], ['f', 'its a puddle', 'rivers', 2.8, 4.2],
    ['h', 'last sip', 'water', 2.4, 4.0],
    ['h', 'pretty stars', 'end', 1.0, 2.6], ['f', 'thirsty though', 'end', 2.9, 4.2],
  ],
  hud: {
    normal: (t, ls, a) => { txt('☁ 67%', W / 2, 440, 110, { weight: 900, color: '#ffffff', alpha: a }); },
    gone: (t, ls, a) => { txt('☁ ' + Math.round(lerp(67, 0, smooth((ls - 0.9) / 0.6))) + '%', W / 2, 440, 110, { weight: 900, color: '#ff6b6b', alpha: a }); },
    rain: (t, ls, a) => { txt('rain: 0 mm', W / 2, 440, 96, { weight: 900, color: '#9fd6ff', alpha: a }); },
    sun: (t, ls, a) => { txt('☀ more sun', W / 2, 440, 96, { weight: 900, color: '#ffd23f', alpha: a }); },
    night: (t, ls, a) => { txt('heat → space', W / 2, 440, 96, { weight: 900, color: '#9fd6ff', alpha: a }); },
    overall: (t, ls, a) => { txt('a few °C warmer?', W / 2, 430, 72, { weight: 900, color: '#ff6b6b', alpha: a }); },
    snow: (t, ls, a) => { txt('❄ 0', W / 2, 440, 110, { weight: 900, color: '#ffffff', alpha: a }); },
    water: (t, ls, a) => { txt('water left: ' + Math.max(0, Math.round(100 - ls * 30)) + '%', W / 2, 440, 76, { weight: 900, color: '#ff6b6b', alpha: a }); },
  },
};
